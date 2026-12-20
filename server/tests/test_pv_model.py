"""Tests for the PV generation forecast, against the examples in docs/vypocty/fve-vyroba.md."""

import pandas as pd
import pvlib
import pytest

from src.simulation.pv_model import (
    aged_power_kwp,
    label_radiation_by_step_start,
    simulate_pv_generation,
)

PRAGUE = (50.0755, 14.4378)
STEP = pd.Timedelta(minutes=15)
# The array of site 2: 10 kWp, 8 kW inverter, 35° tilt, facing south.
ARRAY = {"installed_power_kwp": 10.0, "inverter_power_kw": 8.0, "tilt_degrees": 35.0}
LOCATION = pvlib.location.Location(*PRAGUE, tz="UTC", altitude=250)


def _open_meteo_day(date: str, temp_c: float) -> pd.DataFrame:
    """Build a clear Prague day labelled the way Open-Meteo labels it.

    The value at T is the mean of the 15 minutes before T, stood in for by the
    clear sky at their middle. One extra step covers the day's last quarter.
    """
    local = pd.date_range(f"{date} 00:00", periods=97, freq=STEP, tz="Europe/Prague")
    times = local.tz_convert("UTC")
    clear_sky = LOCATION.get_clearsky(times - STEP / 2, model="ineichen")
    clear_sky.index = times
    return clear_sky[["ghi", "dni", "dhi"]].assign(temp_air=temp_c)


def _generation(weather: pd.DataFrame, inverter_power_kw: float = 8.0) -> pd.Series:
    aligned = label_radiation_by_step_start(weather, STEP).iloc[:-1]
    array = ARRAY | {"inverter_power_kw": inverter_power_kw}
    return simulate_pv_generation(aligned, *PRAGUE, **array, azimuth_degrees=180.0, step=STEP)


def _at(series: pd.Series, date: str, time: str) -> float:
    return float(series.loc[pd.Timestamp(f"{date} {time}", tz="Europe/Prague")])


def test_radiation_moves_to_the_step_it_averages() -> None:
    """12:15 is the mean of 12:00 to 12:15; temperature stays at its instant."""
    times = pd.date_range("2026-06-21 12:00", periods=3, freq=STEP, tz="UTC")
    weather = pd.DataFrame(
        {"ghi": [1.0, 2.0, 3.0], "dni": [4.0, 5.0, 6.0], "dhi": [7.0, 8.0, 9.0]}, index=times
    ).assign(temp_air=[20.0, 21.0, 22.0])

    aligned = label_radiation_by_step_start(weather, STEP)

    assert aligned["ghi"].tolist()[:2] == [2.0, 3.0]
    assert aligned["dhi"].tolist()[:2] == [8.0, 9.0]
    assert aligned["ghi"].isna().iloc[-1]
    assert aligned["temp_air"].tolist() == [20.0, 21.0, 22.0]


def test_one_step_in_june() -> None:
    """21 June, 13:00 to 13:15 at 25 °C: 980 W/m² on the panels, 7.43 kW."""
    generation = _generation(_open_meteo_day("2026-06-21", 25.0))
    assert _at(generation, "2026-06-21", "13:00") == pytest.approx(7.43, abs=0.01)


@pytest.mark.parametrize(
    ("date", "temp_c", "kwh", "peak_kw"),
    [
        ("2026-06-21", 25.0, 61.2, 7.43),
        ("2026-03-21", 10.0, 53.5, 7.56),
        ("2026-12-21", 0.0, 33.2, 6.17),
    ],
)
def test_clear_day(date: str, temp_c: float, kwh: float, peak_kw: float) -> None:
    """The clear-sky days of the documentation's table."""
    generation = _generation(_open_meteo_day(date, temp_c))
    assert generation.sum() * STEP.total_seconds() / 3600 == pytest.approx(kwh, abs=0.05)
    assert generation.max() == pytest.approx(peak_kw, abs=0.01)


@pytest.mark.parametrize(
    ("years", "kwp", "kwh"),
    [(0, 10.0, 61.2), (1, 9.95, 60.9), (5, 9.75, 59.7), (10, 9.5, 58.1), (25, 8.75, 53.5)],
)
def test_ageing_panels(years: int, kwp: float, kwh: float) -> None:
    """The documentation's ageing table: 21 June, clear sky, 0.5 % a year."""
    aged = aged_power_kwp(10.0, years)
    aligned = label_radiation_by_step_start(_open_meteo_day("2026-06-21", 25.0), STEP).iloc[:-1]
    array = ARRAY | {"installed_power_kwp": aged}
    generation = simulate_pv_generation(aligned, *PRAGUE, **array, azimuth_degrees=180.0, step=STEP)

    assert aged == pytest.approx(kwp)
    assert generation.sum() * STEP.total_seconds() / 3600 == pytest.approx(kwh, abs=0.05)


def test_a_clipping_inverter_hides_part_of_the_ageing() -> None:
    """With a 6 kW inverter ten years cost 2.4 % on 21 June instead of 5 %."""
    aligned = label_radiation_by_step_start(_open_meteo_day("2026-06-21", 25.0), STEP).iloc[:-1]

    def day_kwh(kwp: float) -> float:
        array = ARRAY | {"installed_power_kwp": kwp, "inverter_power_kw": 6.0}
        generation = simulate_pv_generation(
            aligned, *PRAGUE, **array, azimuth_degrees=180.0, step=STEP
        )
        return generation.sum() * STEP.total_seconds() / 3600

    assert day_kwh(10.0) == pytest.approx(56.35, abs=0.01)
    assert day_kwh(aged_power_kwp(10.0, 10)) == pytest.approx(54.98, abs=0.01)


def test_nothing_at_night() -> None:
    """The panels make nothing before sunrise and after sunset."""
    generation = _generation(_open_meteo_day("2026-06-21", 25.0))
    assert _at(generation, "2026-06-21", "02:00") == 0.0
    assert _at(generation, "2026-06-21", "23:45") == 0.0


def test_cloud_cuts_generation() -> None:
    """Radiation at 30 % of the clear sky leaves 19.6 kWh of 61.2."""
    weather = _open_meteo_day("2026-06-21", 25.0)
    weather[["ghi", "dni", "dhi"]] *= 0.3
    generation = _generation(weather)
    assert generation.sum() * STEP.total_seconds() / 3600 == pytest.approx(19.6, abs=0.05)


def test_inverter_clips_its_output() -> None:
    """A 5 kW inverter never delivers more than 5 kW."""
    generation = _generation(_open_meteo_day("2026-06-21", 25.0), inverter_power_kw=5.0)
    assert generation.max() == pytest.approx(5.0)


def test_morning_generation_comes_a_quarter_earlier() -> None:
    """The step at 7:00 gets the radiation of 7:00 to 7:15, not of 6:45 to 7:00."""
    generation = _generation(_open_meteo_day("2026-06-21", 25.0))
    assert _at(generation, "2026-06-21", "07:00") == pytest.approx(0.97, abs=0.01)
    assert _at(generation, "2026-06-21", "19:00") == pytest.approx(0.81, abs=0.01)
