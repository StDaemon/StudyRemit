"""Account registration, password checks and session management."""

import hashlib
import hmac
import re
import secrets

from .config import PUBLIC_HOST
from .errors import require
from .storage import log, rows


def token_hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


def password_hash(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), 600_000).hex()


def _valid_password(password):
    return isinstance(password, str) and 10 <= len(password) <= 128


def _matches_password(user, password):
    return hmac.compare_digest(password_hash(password, user["salt"]), user["hash"])


def _issue_session(connection, name, now, action):
    new_token = secrets.token_urlsafe(32)
    connection.execute(
        "INSERT INTO sessions VALUES(?,?,?)",
        (token_hash(new_token), name, now + 28_800),
    )
    log(connection, name, action)
    return {"ok": True}, new_token


def open_session(connection, operation, data, token, now):
    name = data.get("name")
    password = data.get("password")
    require(
        isinstance(name, str)
        and re.fullmatch("[a-zA-Z0-9_.-]{3,32}", name.strip())
        and _valid_password(password),
        "Use a 3–32 character username and a 10–128 character password.",
    )
    name = name.strip().lower()
    user = connection.execute("SELECT * FROM users WHERE name=?", (name,)).fetchone()
    if operation == "register":
        require(not user, "Username unavailable")
        salt = secrets.token_hex(16)
        admin = not PUBLIC_HOST and not connection.execute("SELECT 1 FROM users").fetchone()
        connection.execute(
            "INSERT INTO users(name,salt,hash,admin) VALUES(?,?,?,?)",
            (name, salt, password_hash(password, salt), admin),
        )
    else:
        require(
            user and user["enabled"] and _matches_password(user, password),
            "Invalid login or disabled account",
            403,
        )

    connection.execute("DELETE FROM sessions WHERE token=?", (token_hash(token),))
    return _issue_session(connection, name, now, operation)


def change_password(connection, user, data, now):
    current = data.get("currentPassword")
    new = data.get("newPassword")
    require(_valid_password(new), "Use a 10–128 character password.")
    require(
        _valid_password(current) and _matches_password(user, current),
        "Current password is incorrect",
        403,
    )
    require(new != current, "Choose a different password.")
    name = user["name"]
    salt = secrets.token_hex(16)
    connection.execute(
        "UPDATE users SET salt=?,hash=? WHERE name=?",
        (salt, password_hash(new, salt), name),
    )
    connection.execute("DELETE FROM sessions WHERE owner=?", (name,))
    return _issue_session(connection, name, now, "changed password")


def current_user(connection, token):
    user = connection.execute(
        "SELECT users.* FROM users JOIN sessions ON users.name=sessions.owner "
        "WHERE token=? AND enabled=1",
        (token_hash(token),),
    ).fetchone()
    require(user, "Sign in again", 401)
    return user


def close_session(connection, username, token):
    log(connection, username, "logout")
    connection.execute("DELETE FROM sessions WHERE token=?", (token_hash(token),))


def security(connection, username, token, revoke_others):
    if revoke_others:
        connection.execute(
            "DELETE FROM sessions WHERE owner=? AND token<>?",
            (username, token_hash(token)),
        )
        log(connection, username, "revoked other sessions")
    return {
        "count": connection.execute("SELECT count(*) FROM sessions WHERE owner=?", (username,)).fetchone()[0],
        "events": rows(
            connection,
            "SELECT created,action FROM audit WHERE actor=? ORDER BY id DESC LIMIT 100",
            username,
        ),
    }


def administration(connection, user, data, change_access):
    require(user["admin"], "Administrator only", 403)
    if change_access:
        target = data["target"]
        require(
            connection.execute(
                "UPDATE users SET enabled=1-enabled WHERE name=? AND admin=0", (target,)
            ).rowcount == 1
        )
        connection.execute("DELETE FROM sessions WHERE owner=?", (target,))
        log(connection, user["name"], "changed account status: " + target)

    return {
        "users": rows(
            connection,
            "SELECT name,admin,enabled,rev,(SELECT count(*) FROM tasks WHERE owner=name) "
            "AS total FROM users ORDER BY name",
        ),
        "audit": rows(connection, "SELECT * FROM audit ORDER BY id DESC LIMIT 80"),
        "integrity": connection.execute("PRAGMA quick_check").fetchone()[0],
    }
