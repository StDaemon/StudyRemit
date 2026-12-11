"""Share payment snapshots, comments and decisions between accounts."""

import json

from .errors import require
from .storage import log, rows


def share(connection, name, data):
    target = data["target"].strip().lower()
    note = data["note"].strip()
    require(
        target != name and connection.execute(
            "SELECT 1 FROM users WHERE name=? AND enabled=1", (target,)
        ).fetchone(),
        "Choose another active local username",
    )
    require(0 < len(note) <= 1400)
    connection.execute("INSERT INTO shares(owner,recipient,summary) VALUES(?,?,?)", (name, target, note))
    log(connection, name, "shared snapshot")
    return {}


def update_share(connection, operation, name, data):
    share_id = data["id"]
    card = connection.execute("SELECT * FROM shares WHERE id=?", (share_id,)).fetchone()
    require(card and name in (card["owner"], card["recipient"]), "Access denied", 403)
    if operation == "revoke":
        require(name == card["owner"], "Owner only", 403)
        connection.execute("DELETE FROM shares WHERE id=?", (share_id,))
    else:
        note = data["note"].strip()
        require(0 < len(note) <= 600)
        connection.execute("INSERT INTO comments(share_id,author,body) VALUES(?,?,?)", (share_id, name, note))
    log(connection, name, operation)
    return {}


def inbox(connection, name):
    cards = rows(connection, "SELECT * FROM shares WHERE owner=? OR recipient=? ORDER BY id DESC", name, name)
    for card in cards:
        share_id = card["id"]
        card["decision"] = next(iter(rows(connection, "SELECT * FROM decisions WHERE share_id=?", share_id)), None)
        card["comments"] = rows(
            connection, "SELECT author,body,created FROM comments WHERE share_id=? ORDER BY id", share_id
        )
    return {"cards": cards}


def decide(connection, name, data):
    share_id = data["id"]
    share = connection.execute("SELECT recipient FROM shares WHERE id=?", (share_id,)).fetchone()
    require(share and share[0] == name, "Only the invited reviewer can decide", 403)
    status = data["status"]
    checks = data["checks"]
    require(
        status in ("Approved", "Changes requested")
        and isinstance(checks, list)
        and len(checks) == 3
        and all(type(check) is bool for check in checks)
    )
    require(status != "Approved" or all(checks), "Complete all three review checks")
    require(
        not connection.execute("SELECT 1 FROM decisions WHERE share_id=?", (share_id,)).fetchone(),
        "Already reviewed. Share a new snapshot.",
        409,
    )
    connection.execute(
        "INSERT INTO decisions(share_id,reviewer,status,checks) VALUES(?,?,?,?)",
        (share_id, name, status, json.dumps(checks)),
    )
    log(connection, name, f"snapshot {share_id} {status}")
    return {}
