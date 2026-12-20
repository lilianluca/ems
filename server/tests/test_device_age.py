"""Tests for how long a device has been in service."""

from datetime import date

import pytest

from src.devices.age import years_in_service


def test_a_device_commissioned_today_is_new() -> None:
    """No days in service, no age."""
    assert years_in_service(date(2026, 12, 20), date(2026, 12, 20)) == 0.0


def test_a_year_is_365_days() -> None:
    """A year with a leap day in it comes out a day longer than one."""
    assert years_in_service(date(2025, 1, 1), date(2026, 1, 1)) == pytest.approx(1.0)
    assert years_in_service(date(2027, 12, 20), date(2028, 12, 20)) == pytest.approx(366 / 365)


def test_a_date_still_to_come_counts_as_new() -> None:
    """Nothing ages before it goes into service."""
    assert years_in_service(date(2027, 1, 1), date(2026, 12, 20)) == 0.0
