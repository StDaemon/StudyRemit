"""Authenticated live enquiries for quotes, bank rates and holidays."""

import time

from .. import workspace
from ..errors import require
from . import feeds, mainland, market

OPERATIONS = frozenset(("wise", "cmuQuote", "boc", "holidays"))


def enquiry(connection, operation, data, token):
    state, _ = workspace.api(connection, "state", data, token)
    if operation in ("wise", "cmuQuote"):
        require(state["name"] == data.get("actor"), "Reload account", 409)
    # Release the write lock before calling external providers.
    connection.commit()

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
