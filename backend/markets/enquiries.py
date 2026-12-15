"""Authenticated live enquiries for quotes, bank rates and holidays."""

import json
import time
from pathlib import Path

from .. import workspace
from ..errors import require
from . import feeds, mainland, market

OPERATIONS = frozenset(("wise", "cmuQuote", "schoolQuote", "boc", "holidays"))
POLICIES = json.loads(
    (Path(__file__).resolve().parents[2] / "data/catalog/payment-policies.json").read_text(encoding="utf8")
)


def enquiry(connection, operation, data, token):
    state, _ = workspace.api(connection, "state", data, token)
    if operation in ("wise", "cmuQuote", "schoolQuote"):
        require(state["name"] == data.get("actor"), "Reload account", 409)
    # Release the write lock before calling external providers.
    connection.commit()

    if operation == "schoolQuote":
        return school_quote(connection, data)
    if operation == "cmuQuote":
        mainland.tuition_cents(data.get("amount", ""))
        return cmu_quote(connection, data["amount"])
    if operation == "wise":
        try:
            return market.wise_quote(data["c"], data["amount"], data["side"])
        except Exception as error:
            raise ValueError(
                "Wise could not quote this amount or corridor. Check the input and retry. No sample was substituted.",
                502,
            ) from error
    try:
        if operation == "boc":
            return feeds.boc()
        return feeds.holidays(int(data["year"]))
    except Exception as error:
        raise ValueError("Public feed unavailable or format changed. Use a dated manual observation.", 502) from error


def school_quote(connection, data):
    """Resolve a known campus and currency before selecting a provider."""
    key = data.get("schoolId")
    policy = POLICIES.get(key) if isinstance(key, str) else None
    require(policy and data.get("campusId") == policy["campusId"], "Unknown school or campus")
    require(data.get("currency") == policy["currency"], "Check invoice currency")
    amount = data.get("amount")
    cents = mainland.tuition_cents(amount)
    if policy.get("provider") == "cmu-flywire":
        return cmu_quote(connection, amount)
    # A payment guide is not an offer. No user-supplied URLs or account
    # details are sent to a third party.
    return {
        "mode": "manual", "schoolId": key, "campusId": policy["campusId"],
        "currency": policy["currency"], "amount": cents, "options": [],
        "url": policy["url"], "channels": policy["channels"],
    }


def cmu_quote(connection, amount):
    message = "Flywire public quote unavailable. Open the CMU portal for a current total."
    try:
        status = connection.execute(
            "SELECT attempted,error FROM feeds WHERE name='CMU Flywire USD 10000'"
        ).fetchone()
        if status and "provider access denied" in status["error"] and time.time() - status["attempted"] < 86_400:
            raise ValueError(message)
        return mainland.cmu_quote(amount)
    except Exception as error:
        raise ValueError(message, 503) from error
