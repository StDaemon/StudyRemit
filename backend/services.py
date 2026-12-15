"""Feature operations for observations, school templates and receipts."""

import json
from pathlib import Path

from . import library, receipts, reviews
from .errors import require
from .markets import alerts, market
from .storage import rows

CMU_SAMPLES_PATH = Path(__file__).with_name("markets") / "cmu_samples.json"


def handle(connection, operation, data, name, admin):
    if operation == "cmuSamples":
        return json.loads(CMU_SAMPLES_PATH.read_text(encoding="utf-8"))
    if operation in ("schools", "saveSchool", "deleteSchool", "readAlert"):
        return library.library(connection, operation, data, name)
    if operation in ("markets", "refresh"):
        if operation == "refresh":
            require(admin, "Administrator only", 403)
            market.wake.set()
        alerts.check_alerts(connection, market.JOBS)
        return {
            "feeds": alerts.observations(connection, market.JOBS),
            "bankSources": {
                key: {**bank, "automatic": key in market.JOBS}
                for key, bank in market.RETAIL_BANKS.items()
            },
            "alerts": rows(
                connection,
                "SELECT a.*, EXISTS(SELECT 1 FROM dismissed_alerts d WHERE d.owner=a.owner "
                "AND d.watch=a.watch AND d.stamp=a.stamp) AS opened FROM alerts a "
                "WHERE a.owner=? ORDER BY created DESC LIMIT 100",
                name,
            ),
        }
    if operation == "series":
        return rows(
            connection,
            "SELECT stamp,rate FROM ticks WHERE feed=? AND bank=? AND ccy=? ORDER BY stamp DESC,seen DESC LIMIT 5000",
            data["feed"], data["bank"], data["c"],
        )
    if operation == "decide":
        return reviews.decide(connection, name, data)
    if operation in ("files", "upload", "download", "removeFile"):
        return receipts.handle(connection, operation, data, name)
    require(False, "Unknown action", 404)
