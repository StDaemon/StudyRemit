"""Evaluate saved exchange-rate targets against fresh observations."""

import datetime as dt
import json
import time

from ..storage import rows


def observations(connection, jobs):
    results = {}
    for record in rows(connection, "SELECT * FROM feeds"):
        name = record["name"]
        record["data"] = json.loads(record.pop("payload"))
        record["interval"] = jobs.get(name, (None, 900))[1]
        results[name] = record
    return results


def check_alerts(connection, jobs):
    feeds = observations(connection, jobs)
    now = time.time()
    for task in connection.execute("SELECT owner,payload FROM tasks"):
        try:
            for watch in json.loads(task["payload"]).get("watches", []):
                feed = feeds.get(watch["feed"])
                if not feed or feed["error"] or now - feed["success"] > 2 * feed["interval"]:
                    continue
                matching = (
                    row for row in feed["data"]
                    if row["bank"] == watch["bank"] and row["c"] == watch["c"]
                )
                latest = max(matching, key=lambda row: row["date"], default=None)
                if not latest or not 0 <= (dt.date.today() - dt.date.fromisoformat(latest["date"][:10])).days <= 4:
                    continue
                rate = latest["rate"]
                target = float(watch["target"])
                reached = rate <= target if watch["side"] == "below" else rate >= target
                if reached:
                    connection.execute(
                        "INSERT OR IGNORE INTO alerts(owner,watch,stamp,rate) VALUES(?,?,?,?)",
                        (task["owner"], watch["id"], latest["date"], rate),
                    )
        except (KeyError, TypeError, ValueError, AttributeError):
            continue
