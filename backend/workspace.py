"""Workspace tasks, role checks and family review operations."""

import json
import time

from . import accounts, reviews, services
from .errors import require
from .storage import log


def validbook(book):
    require(
        isinstance(book, dict)
        and isinstance(book.get("list"), list)
        and 0 < len(book["list"]) <= 100
        and type(book.get("id")) is int
        and 0 <= book["id"] < len(book["list"])
    )
    for task in book["list"]:
        require(isinstance(task, dict) and isinstance(task.get("name"), str) and 0 < len(task["name"]) <= 80)
        data = task.get("data")
        require(isinstance(data, dict) and data.get("ccy", "USD") in ("USD", "GBP", "EUR", "AUD", "CAD", "HKD", "SGD"))
        checks = data.get("checks")
        require(isinstance(checks, list) and len(checks) <= 5 and all(type(item) is bool or item is None for item in checks))
        for key in ("today", "due", "h"):
            require(isinstance(data.get(key), str))
        for key in ("amount", "paid", "b", "single", "daily", "post", "pad", "wire"):
            require(type(data.get(key)) in (int, float, str) and len(str(data[key])) < 32)
        for key in ("split", "a0", "a1", "a2", "budget", "cut"):
            require(type(data.get(key)) is bool)
        require(all(isinstance(data.get(key, ""), str) for key in ("pick", "ref")))
        for key, limit in (("schoolId", 80), ("campusId", 80), ("programId", 160), ("programName", 600)):
            value = data.get(key, "")
            require(isinstance(value, str) and len(value) <= limit)


def state(connection, user):
    name = user["name"]
    tasks = [
        {"name": row["title"], "data": json.loads(row["payload"])}
        for row in connection.execute("SELECT * FROM tasks WHERE owner=? ORDER BY position", (name,))
    ]
    return {
        "name": name,
        "admin": user["admin"],
        "rev": user["rev"],
        "book": {"id": user["active"], "list": tasks} if tasks else None,
    }


def save_book(connection, user, data):
    require(
        data.get("rev") == user["rev"],
        "Another tab updated this workspace. Export your copy before reloading.",
        409,
    )
    book = data["book"]
    validbook(book)
    name = user["name"]
    connection.execute("DELETE FROM tasks WHERE owner=?", (name,))
    connection.executemany(
        "INSERT INTO tasks VALUES(?,?,?,?)",
        [(name, index, task["name"], json.dumps(task["data"])) for index, task in enumerate(book["list"])],
    )
    connection.execute("UPDATE users SET rev=rev+1,active=? WHERE name=?", (book["id"], name))
    log(connection, name, "workspace saved")
    return {"rev": user["rev"] + 1}


def api(connection, operation, data, token):
    connection.execute("BEGIN IMMEDIATE")
    now = int(time.time())
    connection.execute("DELETE FROM sessions WHERE expires<=?", (now,))
    if operation in ("register", "login"):
        return accounts.open_session(connection, operation, data, token, now)

    user = accounts.current_user(connection, token)
    name = user["name"]
    if operation != "state":
        require(data.get("actor") == name, "Account changed. Reload.", 409)
    if operation == "state":
        return state(connection, user), None
    if operation == "pulse":
        return {"rev": user["rev"]}, None
    if operation in ("security", "endOthers"):
        return accounts.security(connection, name, token, operation == "endOthers"), None
    if operation == "changePassword":
        return accounts.change_password(connection, user, data, now)
    if operation == "logout":
        accounts.close_session(connection, name, token)
        return {}, ""
    if operation == "save":
        return save_book(connection, user, data), None
    if operation == "share":
        return reviews.share(connection, name, data), None
    if operation in ("reply", "revoke"):
        return reviews.update_share(connection, operation, name, data), None
    if operation == "inbox":
        return reviews.inbox(connection, name), None
    if operation in ("admin", "toggle"):
        return accounts.administration(connection, user, data, operation == "toggle"), None
    return services.handle(connection, operation, data, name, user["admin"]), None
