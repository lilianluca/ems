from typing import Annotated

from fastapi import APIRouter, Depends, status

from src.core.responses import errors
from src.devices.dependencies import DeviceServiceDep
from src.devices.models import (
    BatteryDevice,
    Device,
    HeatPumpDevice,
    PVDevice,
    WaterHeaterDevice,
)
from src.devices.schemas import (
    BatteryDeviceCreate,
    BatteryDeviceRead,
    BatteryDeviceUpdate,
    BatteryHealthRead,
    BatteryStateRead,
    DeviceRead,
    HeatPumpDeviceCreate,
    HeatPumpDeviceRead,
    HeatPumpDeviceUpdate,
    PVDeviceCreate,
    PVDeviceRead,
    PVDeviceUpdate,
    WaterHeaterDeviceCreate,
    WaterHeaterDeviceRead,
    WaterHeaterDeviceUpdate,
)
from src.sites.dependencies import require_site_role
from src.sites.enums import SiteRole
from src.users.models import User

router = APIRouter(prefix="/sites/{site_id}/devices", tags=["devices"])


@router.post(
    "/pv",
    response_model=PVDeviceRead,
    status_code=status.HTTP_201_CREATED,
    responses=errors(401, 403, 404, 422),
)
async def create_pv_device(
    site_id: int,
    payload: PVDeviceCreate,
    _member: Annotated[User, Depends(require_site_role(SiteRole.OWNER, SiteRole.MANAGER))],
    device_service: DeviceServiceDep,
) -> PVDevice:
    """Create a new photovoltaic (solar panel) device for a specific site."""
    return await device_service.create_pv_device(
        site_id=site_id,
        name=payload.name,
        installed_power_kwp=payload.installed_power_kwp,
        inverter_power_kw=payload.inverter_power_kw,
        tilt_degrees=payload.tilt_degrees,
        azimuth_degrees=payload.azimuth_degrees,
        commissioned_on=payload.commissioned_on,
    )


@router.patch(
    "/pv/{device_id}", response_model=PVDeviceRead, responses=errors(401, 403, 404, 409, 422)
)
async def update_pv_device(
    site_id: int,
    device_id: int,
    payload: PVDeviceUpdate,
    _member: Annotated[User, Depends(require_site_role(SiteRole.OWNER, SiteRole.MANAGER))],
    device_service: DeviceServiceDep,
) -> PVDevice:
    """Update an existing photovoltaic (solar panel) device for a specific site."""
    return await device_service.update_pv_device(
        device_id=device_id,
        name=payload.name,
        installed_power_kwp=payload.installed_power_kwp,
        inverter_power_kw=payload.inverter_power_kw,
        tilt_degrees=payload.tilt_degrees,
        azimuth_degrees=payload.azimuth_degrees,
        commissioned_on=payload.commissioned_on,
    )


@router.post(
    "/battery",
    response_model=BatteryDeviceRead,
    status_code=status.HTTP_201_CREATED,
    responses=errors(401, 403, 404, 422),
)
async def create_battery_device(
    site_id: int,
    payload: BatteryDeviceCreate,
    _member: Annotated[User, Depends(require_site_role(SiteRole.OWNER, SiteRole.MANAGER))],
    device_service: DeviceServiceDep,
) -> BatteryDevice:
    """Create a new battery energy storage device for a specific site."""
    return await device_service.create_battery_device(
        site_id=site_id,
        name=payload.name,
        capacity_kwh=payload.capacity_kwh,
        max_charge_power_kw=payload.max_charge_power_kw,
        max_discharge_power_kw=payload.max_discharge_power_kw,
        min_state_of_charge=payload.min_state_of_charge,
        max_state_of_charge=payload.max_state_of_charge,
        round_trip_efficiency=payload.round_trip_efficiency,
        cycle_life=payload.cycle_life,
        commissioned_on=payload.commissioned_on,
    )


@router.patch(
    "/battery/{device_id}",
    response_model=BatteryDeviceRead,
    responses=errors(401, 403, 404, 409, 422),
)
async def update_battery_device(
    site_id: int,
    device_id: int,
    payload: BatteryDeviceUpdate,
    _member: Annotated[User, Depends(require_site_role(SiteRole.OWNER, SiteRole.MANAGER))],
    device_service: DeviceServiceDep,
) -> BatteryDevice:
    """Update an existing battery energy storage device for a specific site."""
    return await device_service.update_battery_device(
        device_id=device_id,
        name=payload.name,
        capacity_kwh=payload.capacity_kwh,
        max_charge_power_kw=payload.max_charge_power_kw,
        max_discharge_power_kw=payload.max_discharge_power_kw,
        min_state_of_charge=payload.min_state_of_charge,
        max_state_of_charge=payload.max_state_of_charge,
        round_trip_efficiency=payload.round_trip_efficiency,
        cycle_life=payload.cycle_life,
        commissioned_on=payload.commissioned_on,
    )


@router.post(
    "/heat-pump",
    response_model=HeatPumpDeviceRead,
    status_code=status.HTTP_201_CREATED,
    responses=errors(401, 403, 404, 422),
)
async def create_heat_pump_device(
    site_id: int,
    payload: HeatPumpDeviceCreate,
    _member: Annotated[User, Depends(require_site_role(SiteRole.OWNER, SiteRole.MANAGER))],
    device_service: DeviceServiceDep,
) -> HeatPumpDevice:
    """Create a new heat pump device for a specific site."""
    return await device_service.create_heat_pump_device(
        site_id=site_id,
        name=payload.name,
        cop_at_minus_7c=payload.cop_at_minus_7c,
        cop_at_2c=payload.cop_at_2c,
        cop_at_7c=payload.cop_at_7c,
        cop_at_12c=payload.cop_at_12c,
        max_heat_power_kw=payload.max_heat_power_kw,
    )


@router.patch(
    "/heat-pump/{device_id}",
    response_model=HeatPumpDeviceRead,
    responses=errors(401, 403, 404, 409, 422),
)
async def update_heat_pump_device(
    site_id: int,
    device_id: int,
    payload: HeatPumpDeviceUpdate,
    _member: Annotated[User, Depends(require_site_role(SiteRole.OWNER, SiteRole.MANAGER))],
    device_service: DeviceServiceDep,
) -> HeatPumpDevice:
    """Update an existing heat pump device for a specific site."""
    return await device_service.update_heat_pump_device(
        site_id=site_id,
        device_id=device_id,
        name=payload.name,
        cop_at_minus_7c=payload.cop_at_minus_7c,
        cop_at_2c=payload.cop_at_2c,
        cop_at_7c=payload.cop_at_7c,
        cop_at_12c=payload.cop_at_12c,
        max_heat_power_kw=payload.max_heat_power_kw,
    )


@router.post(
    "/water-heater",
    response_model=WaterHeaterDeviceRead,
    status_code=status.HTTP_201_CREATED,
    responses=errors(401, 403, 404, 422),
)
async def create_water_heater_device(
    site_id: int,
    payload: WaterHeaterDeviceCreate,
    _member: Annotated[User, Depends(require_site_role(SiteRole.OWNER, SiteRole.MANAGER))],
    device_service: DeviceServiceDep,
) -> WaterHeaterDevice:
    """Create a new heat pump water heater for a specific site."""
    return await device_service.create_water_heater_device(
        site_id=site_id,
        name=payload.name,
        cop=payload.cop,
        heat_power_kw=payload.heat_power_kw,
        in_heated_space=payload.in_heated_space,
    )


@router.patch(
    "/water-heater/{device_id}",
    response_model=WaterHeaterDeviceRead,
    responses=errors(401, 403, 404, 409, 422),
)
async def update_water_heater_device(
    site_id: int,
    device_id: int,
    payload: WaterHeaterDeviceUpdate,
    _member: Annotated[User, Depends(require_site_role(SiteRole.OWNER, SiteRole.MANAGER))],
    device_service: DeviceServiceDep,
) -> WaterHeaterDevice:
    """Update an existing heat pump water heater for a specific site."""
    return await device_service.update_water_heater_device(
        site_id=site_id,
        device_id=device_id,
        name=payload.name,
        cop=payload.cop,
        heat_power_kw=payload.heat_power_kw,
        in_heated_space=payload.in_heated_space,
    )


@router.get(
    "/battery/{device_id}/state",
    response_model=BatteryStateRead | None,
    responses=errors(401, 403, 404, 409, 422),
)
async def get_battery_state(
    site_id: int,
    device_id: int,
    _member: Annotated[
        User, Depends(require_site_role(SiteRole.OWNER, SiteRole.MANAGER, SiteRole.VIEWER))
    ],
    device_service: DeviceServiceDep,
) -> BatteryStateRead | None:
    """Read the most recent state of charge of a battery.

    Answers `null` until a state has been recorded for the battery.
    """
    return await device_service.get_battery_state(site_id=site_id, device_id=device_id)


@router.get(
    "/battery/{device_id}/health",
    response_model=BatteryHealthRead,
    responses=errors(401, 403, 404, 409, 422),
)
async def get_battery_health(
    site_id: int,
    device_id: int,
    _member: Annotated[
        User, Depends(require_site_role(SiteRole.OWNER, SiteRole.MANAGER, SiteRole.VIEWER))
    ],
    device_service: DeviceServiceDep,
) -> BatteryHealthRead:
    """Read how worn a battery is, from the cycles it has been through."""
    return await device_service.get_battery_health(site_id=site_id, device_id=device_id)


@router.get("", response_model=list[DeviceRead], responses=errors(401, 403, 404, 422))
async def list_devices(
    site_id: int,
    _member: Annotated[
        User, Depends(require_site_role(SiteRole.OWNER, SiteRole.MANAGER, SiteRole.VIEWER))
    ],
    device_service: DeviceServiceDep,
) -> list[Device]:
    """List all devices for a specific site."""
    return await device_service.list_devices_for_site(site_id)


@router.get("/{device_id}", response_model=DeviceRead, responses=errors(401, 403, 404, 422))
async def get_device(
    site_id: int,
    device_id: int,
    _member: Annotated[
        User, Depends(require_site_role(SiteRole.OWNER, SiteRole.MANAGER, SiteRole.VIEWER))
    ],
    device_service: DeviceServiceDep,
) -> Device:
    """Retrieve a device by its ID for a specific site."""
    return await device_service.get_device(device_id)


@router.delete(
    "/{device_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses=errors(401, 403, 404, 422),
)
async def delete_device(
    site_id: int,
    device_id: int,
    _member: Annotated[User, Depends(require_site_role(SiteRole.OWNER, SiteRole.MANAGER))],
    device_service: DeviceServiceDep,
) -> None:
    """Delete a device by its ID for a specific site."""
    await device_service.delete_device(device_id)
