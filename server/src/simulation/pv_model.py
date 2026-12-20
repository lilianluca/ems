import pandas as pd
import pvlib

# PVWatts coefficients. pvlib has no default for the temperature coefficient;
# -0.004 sits in the range it suggests for crystalline silicon modules.
GAMMA_PDC = -0.004  # temperature coefficient of power [1/°C]
ETA_INV_NOM = 0.96  # nominal efficiency of the inverter (pvlib default)
DC_LOSSES = 0.10  # DC-side losses: cables, soiling, mismatch (without inverter!)

RADIATION_COLUMNS = ["ghi", "dni", "dhi"]

# Share of their power panels lose a year: the median of nearly 2000 measured
# rates (Jordan & Kurtz 2013), in line with NREL's 0.48 % for cooler climates.
DEGRADATION_PER_YEAR = 0.005


def aged_power_kwp(installed_power_kwp: float, years_in_service: float) -> float:
    """Peak power of panels that have lost `DEGRADATION_PER_YEAR` each year.

    Only the panels age; the inverter keeps its limit, so one that used to clip
    clips less and hides part of the loss.
    """
    return installed_power_kwp * max(0.0, 1 - DEGRADATION_PER_YEAR * years_in_service)


def label_radiation_by_step_start(weather: pd.DataFrame, step: pd.Timedelta) -> pd.DataFrame:
    """Move each radiation value to the step it is the mean of.

    Open-Meteo labels a radiation mean with the end of the period it averages:
    12:15 is the mean of 12:00 to 12:15. Everything else in the system labels a
    step with its start, so the value belongs to the 12:00 step. Temperature is
    a reading at the instant itself and stays where it is. A step whose mean
    lies past the end of the weather is left without radiation.
    """
    moved = weather[RADIATION_COLUMNS].shift(freq=-step).reindex(weather.index)
    aligned = weather.copy()
    aligned[RADIATION_COLUMNS] = moved
    return aligned


def simulate_pv_generation(
    weather: pd.DataFrame,
    latitude: float,
    longitude: float,
    installed_power_kwp: float,
    inverter_power_kw: float,
    tilt_degrees: float,
    azimuth_degrees: float,
    step: pd.Timedelta,
) -> pd.Series:
    """Simulate PV AC power output using the PVWatts model.

    `weather` is indexed by step start, with the radiation of each row being
    the mean over that step (see `label_radiation_by_step_start`).
    """
    times = weather.index

    # The sun at the middle of the step stands for the whole step, the moment
    # the radiation mean is centred on.
    middle = times + step / 2
    solar_position = pvlib.solarposition.get_solarposition(middle, latitude, longitude)
    solar_position.index = times

    dni_extra = pvlib.irradiance.get_extra_radiation(middle)
    dni_extra.index = times

    total_irradiance = pvlib.irradiance.get_total_irradiance(
        surface_tilt=tilt_degrees,
        surface_azimuth=azimuth_degrees,
        solar_zenith=solar_position["apparent_zenith"],
        solar_azimuth=solar_position["azimuth"],
        dni=weather["dni"],
        ghi=weather["ghi"],
        dhi=weather["dhi"],
        dni_extra=dni_extra,
        model="perez",
    )

    poa_global = total_irradiance["poa_global"]

    cell_temperature = pvlib.temperature.faiman(
        poa_global=poa_global,
        temp_air=weather["temp_air"],
    )

    pdc0_w = installed_power_kwp * 1000  # kWp → W
    dc_power_w = pvlib.pvsystem.pvwatts_dc(
        effective_irradiance=poa_global,
        temp_cell=cell_temperature,
        pdc0=pdc0_w,
        gamma_pdc=GAMMA_PDC,
    )

    dc_power_w = dc_power_w * (1 - DC_LOSSES)

    inverter_pdc0_w = (inverter_power_kw * 1000) / ETA_INV_NOM
    ac_power_w = pvlib.inverter.pvwatts(
        pdc=dc_power_w,
        pdc0=inverter_pdc0_w,
        eta_inv_nom=ETA_INV_NOM,
    )

    ac_power_kw = ac_power_w / 1000
    return ac_power_kw.clip(lower=0).fillna(0)
