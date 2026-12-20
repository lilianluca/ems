"""Tests for the battery ageing model, against docs/vypocty/zdravi-baterie.md.

Every case uses inputs whose answer can be worked out by hand.
"""

import pytest

from src.devices.battery_health import BatteryHealth, battery_health, years_to_end_of_life


def _health(discharged_kwh: float, years: float = 0.0, cycle_life: float = 6000) -> BatteryHealth:
    """Health of a 10 kWh battery."""
    return battery_health(
        discharged_kwh=discharged_kwh,
        capacity_kwh=10.0,
        cycle_life=cycle_life,
        years_in_service=years,
    )


def test_a_new_battery_is_in_full_health() -> None:
    """Nothing delivered, no time passed, nothing lost."""
    health = _health(0.0)

    assert health.equivalent_full_cycles == pytest.approx(0.0)
    assert health.state_of_health == pytest.approx(1.0)
    assert health.effective_capacity_kwh == pytest.approx(10.0)


def test_partial_discharges_add_up_to_full_cycles() -> None:
    """Two discharges of 5 kWh from a 10 kWh battery are one cycle."""
    assert _health(5.0 + 5.0).equivalent_full_cycles == pytest.approx(1.0)


def test_the_cycle_life_ends_at_eighty_percent() -> None:
    """That is what "6000 cycles" on a datasheet means, with no time passed."""
    assert _health(6000 * 10.0).state_of_health == pytest.approx(0.8)


def test_an_idle_battery_still_ages() -> None:
    """Ten years on a shelf cost 15 % of capacity."""
    health = _health(0.0, years=10.0)

    assert health.state_of_health == pytest.approx(0.85)
    assert health.effective_capacity_kwh == pytest.approx(8.5)


def test_a_year_of_evenings() -> None:
    """6 kWh a day for a year: 0.73 % from 219 cycles plus 1.5 % from time."""
    health = _health(6.0 * 365, years=1.0)

    assert health.equivalent_full_cycles == pytest.approx(219.0)
    assert health.state_of_health == pytest.approx(0.9777)
    assert health.effective_capacity_kwh == pytest.approx(9.777)


@pytest.mark.parametrize(
    ("years", "state_of_health"),
    [(3, 0.9331), (5, 0.8885), (9, 0.7993), (10, 0.7770)],
)
def test_health_over_the_years(years: int, state_of_health: float) -> None:
    """The documentation's table: 219 cycles a year, year after year."""
    health = _health(2190.0 * years, years=years)

    assert health.state_of_health == pytest.approx(state_of_health, abs=1e-4)


def test_health_never_goes_below_zero() -> None:
    """Far past any real lifetime the model bottoms out rather than going negative."""
    assert _health(1e9, years=100.0).state_of_health == 0.0


def test_outlook_of_a_two_year_old_battery() -> None:
    """400 cycles in two years, 219 in the last: (95.67 % - 80 %) / 2.23 % a year."""
    health = _health(4000.0, years=2.0)
    years = years_to_end_of_life(
        state_of_health=health.state_of_health, cycle_life=6000, cycles_per_year=219.0
    )

    assert health.state_of_health == pytest.approx(0.95667, abs=1e-5)
    assert years == pytest.approx(7.03, abs=0.01)


def test_outlook_of_a_three_month_old_battery() -> None:
    """60 cycles in 90 days, a pace of 243 a year: about 8.4 years."""
    health = _health(600.0, years=90 / 365)
    years = years_to_end_of_life(
        state_of_health=health.state_of_health, cycle_life=6000, cycles_per_year=60 * 365 / 90
    )

    assert health.state_of_health == pytest.approx(0.9943, abs=1e-4)
    assert years == pytest.approx(8.41, abs=0.01)


def test_an_idle_battery_has_an_outlook() -> None:
    """Time alone takes a new battery to 80 % in 0.2 / 0.015 = 13.3 years."""
    years = years_to_end_of_life(state_of_health=1.0, cycle_life=6000, cycles_per_year=0.0)

    assert years == pytest.approx(13.33, abs=0.01)


@pytest.mark.parametrize(
    ("cycle_life", "state_of_health", "outlook"),
    [(6000, 0.9777, 7.97), (3000, 0.9704, 5.76)],
)
def test_the_cycle_life_matters_less_with_time(
    cycle_life: int, state_of_health: float, outlook: float
) -> None:
    """Half the cycle life after a year of evenings costs about a quarter of the outlook."""
    health = _health(2190.0, years=1.0, cycle_life=cycle_life)
    years = years_to_end_of_life(
        state_of_health=health.state_of_health, cycle_life=cycle_life, cycles_per_year=219.0
    )

    assert health.state_of_health == pytest.approx(state_of_health, abs=1e-4)
    assert years == pytest.approx(outlook, abs=0.01)


def test_a_battery_past_its_end_of_life_has_no_years_left() -> None:
    """The outlook stops at zero instead of counting backwards."""
    years = years_to_end_of_life(state_of_health=0.75, cycle_life=6000, cycles_per_year=200.0)

    assert years == 0.0
