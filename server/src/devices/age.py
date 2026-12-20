"""How long a device has been in service, for the models of how it ages.

Shared by the PV panels and the battery, so both count a year the same way. See
docs/vypocty/fve-vyroba.md and docs/vypocty/zdravi-baterie.md.
"""

from datetime import date, datetime

from src.core.timerange import PRAGUE_TZ

# Leap days are left out, as in the battery's cycling pace: ten years come out
# 2.5 days too old, about 0.01 % of a battery's capacity.
DAYS_PER_YEAR = 365


def local_today() -> date:
    """Today's date in the Czech calendar the rest of the system plans by."""
    return datetime.now(PRAGUE_TZ).date()


def years_in_service(commissioned_on: date, today: date) -> float:
    """Years from commissioning to `today`; none for a date still to come."""
    return max(0, (today - commissioned_on).days) / DAYS_PER_YEAR
