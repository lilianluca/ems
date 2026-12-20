"""How much of its capacity a battery has left, from its use and its age.

Pure arithmetic, like `battery_model`. Capacity fades two ways, added together:
linearly with use, by the amount the manufacturer's cycle life implies, and
linearly with time, by a fixed share a year. The datasheet gives the first; the
second is our estimate from home batteries measured in the field, since no
datasheet quotes it. See docs/vypocty/zdravi-baterie.md.
"""

from dataclasses import dataclass

# The state of health a cycle life is quoted to: "6000 cycles to 80 %". The
# battery keeps working below it; this is where the industry calls it worn out.
END_OF_LIFE_HEALTH = 0.8

# Share of the rated capacity a battery loses a year to time alone, used or not.
# Home batteries measured over eight years lost 2-3 points a year in all
# (Figgener et al., Nature Energy 2024); about 0.75 of that is cycling at a
# typical 200-250 cycles a year, which leaves 1.2-2.3 for time.
CALENDAR_FADE_PER_YEAR = 0.015


@dataclass(frozen=True)
class BatteryHealth:
    """A battery's wear and the capacity it has left."""

    equivalent_full_cycles: float
    state_of_health: float
    effective_capacity_kwh: float


def battery_health(
    *, discharged_kwh: float, capacity_kwh: float, cycle_life: float, years_in_service: float
) -> BatteryHealth:
    """Work out a battery's health from the energy it has delivered and its age.

    Partial discharges add up: two that each deliver half the rated capacity
    count as one full cycle. Each cycle then costs the same share of capacity,
    reaching `END_OF_LIFE_HEALTH` at `cycle_life` cycles and carrying on past it.
    Each year in service costs `CALENDAR_FADE_PER_YEAR` on top.
    """
    cycles = discharged_kwh / capacity_kwh
    cycle_fade = (1.0 - END_OF_LIFE_HEALTH) * cycles / cycle_life
    calendar_fade = CALENDAR_FADE_PER_YEAR * years_in_service
    state_of_health = max(0.0, 1.0 - cycle_fade - calendar_fade)
    return BatteryHealth(
        equivalent_full_cycles=cycles,
        state_of_health=state_of_health,
        effective_capacity_kwh=capacity_kwh * state_of_health,
    )


def years_to_end_of_life(
    *, state_of_health: float, cycle_life: float, cycles_per_year: float
) -> float:
    """How long until the battery reaches `END_OF_LIFE_HEALTH` at the given pace.

    Time wears it even when idle, so there is always an answer: at most
    0.2 / `CALENDAR_FADE_PER_YEAR` years for a new battery nobody uses.
    """
    fade_per_year = (
        1.0 - END_OF_LIFE_HEALTH
    ) * cycles_per_year / cycle_life + CALENDAR_FADE_PER_YEAR
    return max(0.0, state_of_health - END_OF_LIFE_HEALTH) / fade_per_year
