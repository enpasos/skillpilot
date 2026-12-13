# SPDX-License-Identifier: Apache-2.0
"""Forecast from distinct, still valid canonical unit completions on main."""

from datetime import datetime, timedelta
from math import ceil

from progress_products import MONTHS

# Same limits as progress_dashboard.pace and forecast. Keep the report independent
# of the server entry point and verify agreement in the test suite.
MINIMUM_ITEMS, MINIMUM_DAYS, REACH = 10, 2, 10


def unit_forecast(history, now, zone):
    """Each point contains the commit time, expected unit IDs and passed unit IDs."""
    def pending(reason, sample=0):
        return {"label": "Noch keine Prognose", "reason": reason, "sample": sample}

    scope, seen, first = None, set(), {}
    for stamp, expected, done in history:
        if stamp > now or not done <= expected:
            return pending("Die Messwerte passen nicht zum aktuellen Stand.")
        if scope != expected:
            # A change in membership, even at constant size, starts a new baseline.
            scope, baseline = expected, len(done)
            first.clear()
        else:
            for unit in done - seen:
                first[unit] = datetime.fromtimestamp(stamp, zone).date()
        seen.update(done)

    if not scope:
        return pending("Für die erwarteten Einheiten fehlt ein verlässlicher Ausgangsstand.")

    # Restoring a pass never creates a second completion or a second working day.
    # Losses among the baseline units also reduce the rate of net progress.
    dates = [day for unit, day in first.items() if unit in done]
    sample = min(len(dates), max(0, len(done) - baseline))
    remaining = len(scope) - len(done)
    if not remaining:
        return {"label": "Alle Einheiten geprüft", "sample": sample,
                "reason": "Für die Lernwege und Kursangebote gelten eigene Nachweise."}
    if sample < MINIMUM_ITEMS or len(set(dates)) < MINIMUM_DAYS:
        return pending(f"Für eine Schätzung brauchen wir bei gleichem Umfang mindestens {MINIMUM_ITEMS} "
                       f"neue Abschlüsse an mindestens {MINIMUM_DAYS} Tagen.", sample)
    if remaining > REACH * sample:
        return pending(f"Das Tempo aus {sample} Abschlüssen reicht für eine Schätzung der "
                       f"{remaining} offenen Einheiten noch nicht aus.", sample)

    today = datetime.fromtimestamp(now, zone).date()
    elapsed = (today - min(dates)).days + 1
    finish = today + timedelta(days=ceil(remaining * elapsed / sample))
    return {"label": f"{MONTHS[finish.month - 1]} {finish.year}", "sample": sample,
            "reason": f"{sample} zusätzliche Einheiten in {elapsed} Kalendertagen einschließlich Pausen. "
                      f"Noch {remaining} offen."}
