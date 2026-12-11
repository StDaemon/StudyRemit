"""SQLite connection setup and storage helpers."""

import sqlite3
from contextlib import closing
from pathlib import Path

from .config import DEFAULT_DB

DB = DEFAULT_DB
SCHEMA_PATH = Path(__file__).with_name("schema.sql")


def connect():
    connection = sqlite3.connect(DB, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys=ON")
    return connection


def init():
    DB.parent.mkdir(parents=True, exist_ok=True)
    with closing(connect()) as connection:
        connection.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))


def rows(connection, statement, *parameters):
    return [dict(row) for row in connection.execute(statement, parameters)]


def log(connection, username, action):
    connection.execute("INSERT INTO audit(actor,action) VALUES(?,?)", (username, action))
