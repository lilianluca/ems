"""Tests for the heat pump forecast, against the examples in docs/vypocty/tepelne-cerpadlo.md."""

import numpy as np
import pandas as pd
import pytest

from src.appliances.heat_pump import cop_at, generate_heat_pump_forecast

COPS = (2.5, 4.1, 4.9, 6.3)
STEP = pd.Timedelta(minutes=15)


def _forecast(temps: pd.Series, times: pd.DatetimeIndex, extra_heat_kw: float = 0.0) -> pd.Series:
    return generate_heat_pump_forecast(
        temps,
        times,
        heat_loss_kw=3.0,
        indoor_temp_c=20.0,
        design_outdoor_temp_c=-12.0,
        cops=COPS,
        max_heat_power_kw=2.3,
        extra_heat_kw=extra_heat_kw,
    )


def _at_temperature(temp_c: float, extra_heat_kw: float = 0.0) -> float:
    times = pd.date_range("2026-01-15", periods=1, freq=STEP, tz="UTC")
    return float(_forecast(pd.Series([temp_c], index=times), times, extra_heat_kw).iloc[0])


def _day_kwh(low: float, high: float, extra_heat_kw: float = 0.0) -> float:
    """Sum the electricity of a day coldest at 4:00 and warmest at 16:00 [kWh]."""
    times = pd.date_range("2026-01-15", periods=96, freq=STEP, tz="UTC")
    hours = np.arange(96) / 4
    temps = (low + high) / 2 - (high - low) / 2 * np.cos(2 * np.pi * (hours - 4) / 24)
    return float(_forecast(pd.Series(temps, index=times), times, extra_heat_kw).sum() / 4)


@pytest.mark.parametrize(
    ("temp_c", "electricity_kw"),
    [(-12, 0.92), (-7, 0.825), (0, 0.38), (7, 0.15), (13, 0.03), (18, 0.0)],
)
def test_electricity_at_an_outdoor_temperature(temp_c: float, electricity_kw: float) -> None:
    """The table in the document, including the cap at -12 °C and no heating at 18 °C."""
    assert _at_temperature(temp_c) == pytest.approx(electricity_kw, abs=0.005)


def test_cop_interpolates_and_holds_beyond_the_declared_points() -> None:
    """Between the points in a straight line, past them the outermost value."""
    result = cop_at(np.array([-20.0, -7.0, 0.0, 12.0, 30.0]), COPS)
    assert result == pytest.approx([2.5, 2.5, 3.744, 6.3, 6.3], abs=0.001)


@pytest.mark.parametrize(
    ("low", "high", "kwh"),
    [(-10, -2, 17.2), (-3, 3, 9.2), (2, 12, 3.9), (8, 18, 1.1), (15, 28, 0.0)],
)
def test_electricity_over_a_day(low: float, high: float, kwh: float) -> None:
    """The daily table: coldest at 4:00, warmest at 16:00."""
    assert _day_kwh(low, high) == pytest.approx(kwh, abs=0.05)


# Heat a water heater for three people with COP 4.27 takes from a heated room,
# see the example in docs/vypocty/ohrev-vody.md.
WATER_HEATER_HEAT_KW = 0.233


@pytest.mark.parametrize(
    ("low", "high", "kwh"),
    [(-10, -2, 18.5), (-3, 3, 10.8), (2, 12, 5.0), (8, 18, 1.7), (15, 28, 0.0)],
)
def test_a_water_heater_in_the_house_adds_to_the_heating(
    low: float, high: float, kwh: float
) -> None:
    """The table of the water heater standing in a heated room."""
    assert _day_kwh(low, high, WATER_HEATER_HEAT_KW) == pytest.approx(kwh, abs=0.05)


def test_heat_taken_from_the_house_counts_only_while_heating() -> None:
    """Below the balance temperature it adds up; above it nobody misses it."""
    assert _at_temperature(7, WATER_HEATER_HEAT_KW) == pytest.approx(0.201, abs=0.001)
    assert _at_temperature(15, WATER_HEATER_HEAT_KW) == 0
    assert _at_temperature(20, WATER_HEATER_HEAT_KW) == 0


def test_heat_taken_from_the_house_cannot_exceed_the_pump() -> None:
    """At -12 °C the pump already runs flat out, so nothing more is drawn."""
    assert _at_temperature(-12, WATER_HEATER_HEAT_KW) == _at_temperature(-12)


def test_steps_past_the_weather_forecast_take_the_last_known_temperature() -> None:
    """The load forecast reaches further than the weather forecast does."""
    times = pd.date_range("2026-01-15", periods=4, freq=STEP, tz="UTC")
    forecast = _forecast(pd.Series([0.0, 7.0], index=times[:2]), times)
    assert forecast.iloc[3] == pytest.approx(forecast.iloc[1])
    assert forecast.iloc[1] == pytest.approx(0.15, abs=0.005)


def test_no_temperature_means_no_electricity() -> None:
    """Without any forecast there is no telling how much the pump heats."""
    times = pd.date_range("2026-01-15", periods=4, freq=STEP, tz="UTC")
    empty = pd.Series(dtype=float, index=pd.DatetimeIndex([], tz="UTC"))
    assert _forecast(empty, times).sum() == 0
    # A forecast that only starts later leaves the earlier steps unknown.
    later = pd.Series([0.0], index=times[2:3])
    assert _forecast(later, times).iloc[0] == 0


def test_a_house_without_a_heat_loss_needs_no_heating() -> None:
    """The default of a new site."""
    times = pd.date_range("2026-01-15", periods=1, freq=STEP, tz="UTC")
    forecast = generate_heat_pump_forecast(
        pd.Series([-5.0], index=times),
        times,
        heat_loss_kw=0.0,
        indoor_temp_c=20.0,
        design_outdoor_temp_c=-12.0,
        cops=COPS,
        max_heat_power_kw=2.3,
    )
    assert forecast.iloc[0] == 0
