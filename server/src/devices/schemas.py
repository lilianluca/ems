from datetime import datetime
from typing import Annotated, Literal

from pydantic import Field, model_validator

from src.core.schemas import APIBaseModel
from src.devices.enums import DeviceType


class PVDeviceCreate(APIBaseModel):
    """Photovoltaic (solar panel) device creation schema."""

    name: str = Field(min_length=1, max_length=255)
    installed_power_kwp: float = Field(gt=0)
    inverter_power_kw: float = Field(gt=0)
    tilt_degrees: float = Field(ge=0, le=90)
    azimuth_degrees: float = Field(ge=0, lt=360)


class BatteryDeviceCreate(APIBaseModel):
    """Battery energy storage device creation schema."""

    name: str = Field(min_length=1, max_length=255)
    capacity_kwh: float = Field(gt=0)
    max_charge_power_kw: float = Field(gt=0)
    max_discharge_power_kw: float = Field(gt=0)
    # Fractions rather than percentages: this is what the optimiser computes with.
    min_state_of_charge: float = Field(default=0.1, ge=0, lt=1)
    max_state_of_charge: float = Field(default=1.0, gt=0, le=1)
    round_trip_efficiency: float = Field(default=0.9, gt=0, le=1)
    # Full cycles until capacity has faded to 80 %, as a datasheet quotes it.
    cycle_life: int = Field(default=6000, gt=0)

    @model_validator(mode="after")
    def validate_state_of_charge_range(self) -> BatteryDeviceCreate:
        """Reject a range that cannot hold any energy."""
        if self.min_state_of_charge >= self.max_state_of_charge:
            raise ValueError("minStateOfCharge must be lower than maxStateOfCharge.")
        return self


class PVDeviceRead(APIBaseModel):
    """Photovoltaic (solar panel) device read schema."""

    id: int
    site_id: int
    name: str
    type: Literal[DeviceType.PV]
    installed_power_kwp: float
    inverter_power_kw: float
    tilt_degrees: float
    azimuth_degrees: float
    created_at: datetime


class PVDeviceUpdate(APIBaseModel):
    """Photovoltaic (solar panel) device update schema."""

    name: str | None = Field(default=None, min_length=1, max_length=255)
    installed_power_kwp: float | None = Field(default=None, gt=0)
    inverter_power_kw: float | None = Field(default=None, gt=0)
    tilt_degrees: float | None = Field(default=None, ge=0, le=90)
    azimuth_degrees: float | None = Field(default=None, ge=0, lt=360)


class BatteryDeviceRead(APIBaseModel):
    """Battery energy storage device read schema."""

    id: int
    site_id: int
    name: str
    type: Literal[DeviceType.BATTERY]
    capacity_kwh: float
    max_charge_power_kw: float
    max_discharge_power_kw: float
    min_state_of_charge: float
    max_state_of_charge: float
    round_trip_efficiency: float
    cycle_life: int
    created_at: datetime


class BatteryDeviceUpdate(APIBaseModel):
    """Battery energy storage device update schema."""

    name: str | None = Field(default=None, min_length=1, max_length=255)
    capacity_kwh: float | None = Field(default=None, gt=0)
    max_charge_power_kw: float | None = Field(default=None, gt=0)
    max_discharge_power_kw: float | None = Field(default=None, gt=0)
    min_state_of_charge: float | None = Field(default=None, ge=0, lt=1)
    max_state_of_charge: float | None = Field(default=None, gt=0, le=1)
    round_trip_efficiency: float | None = Field(default=None, gt=0, le=1)
    cycle_life: int | None = Field(default=None, gt=0)


class HeatPumpDeviceCreate(APIBaseModel):
    """Heat pump device creation schema."""

    name: str = Field(min_length=1, max_length=255)
    cop_at_minus_7c: float = Field(gt=0)
    cop_at_2c: float = Field(gt=0)
    cop_at_7c: float = Field(gt=0)
    cop_at_12c: float = Field(gt=0)
    max_heat_power_kw: float = Field(gt=0)


class HeatPumpDeviceRead(APIBaseModel):
    """Heat pump device read schema."""

    id: int
    site_id: int
    name: str
    type: Literal[DeviceType.HEAT_PUMP]
    cop_at_minus_7c: float
    cop_at_2c: float
    cop_at_7c: float
    cop_at_12c: float
    max_heat_power_kw: float
    created_at: datetime


class HeatPumpDeviceUpdate(APIBaseModel):
    """Heat pump device update schema."""

    name: str | None = Field(default=None, min_length=1, max_length=255)
    cop_at_minus_7c: float | None = Field(default=None, gt=0)
    cop_at_2c: float | None = Field(default=None, gt=0)
    cop_at_7c: float | None = Field(default=None, gt=0)
    cop_at_12c: float | None = Field(default=None, gt=0)
    max_heat_power_kw: float | None = Field(default=None, gt=0)


class WaterHeaterDeviceCreate(APIBaseModel):
    """Water heater device creation schema."""

    name: str = Field(min_length=1, max_length=255)
    cop: float = Field(gt=0)
    heat_power_kw: float = Field(gt=0)
    in_heated_space: bool = False


class WaterHeaterDeviceRead(APIBaseModel):
    """Water heater device read schema."""

    id: int
    site_id: int
    name: str
    type: Literal[DeviceType.WATER_HEATER]
    cop: float
    heat_power_kw: float
    in_heated_space: bool
    created_at: datetime


class WaterHeaterDeviceUpdate(APIBaseModel):
    """Water heater device update schema."""

    name: str | None = Field(default=None, min_length=1, max_length=255)
    cop: float | None = Field(default=None, gt=0)
    heat_power_kw: float | None = Field(default=None, gt=0)
    in_heated_space: bool | None = None


DeviceRead = Annotated[
    PVDeviceRead | BatteryDeviceRead | HeatPumpDeviceRead | WaterHeaterDeviceRead,
    Field(discriminator="type"),
]


class BatteryStateRead(APIBaseModel):
    """The most recently recorded state of charge of a battery."""

    device_id: int
    measured_at: datetime
    state_of_charge_kwh: float
    # A fraction of the capacity the battery still has, so it compares directly
    # with the charge bounds.
    state_of_charge: float
    # The setpoint the battery runs from `measured_at` on; both zero when idle.
    charge_kw: float
    discharge_kw: float


class BatteryHealthRead(APIBaseModel):
    """How worn a battery is, from the cycles it has been through.

    `years_to_end_of_life` is how long the recent pace of cycling takes to reach
    80 % health. It is None for a battery with under a day of history or one that
    is not being cycled, and an upper bound otherwise: ageing with time alone is
    not modelled.
    """

    device_id: int
    equivalent_full_cycles: float
    state_of_health: float
    effective_capacity_kwh: float
    years_to_end_of_life: float | None
