"""Exercise the API dispatcher used by both the loopback server and Netlify."""

import json
import tempfile
import unittest
from contextlib import closing
from pathlib import Path

from backend import server, storage


class Accounts(unittest.TestCase):
    username = "student"
    password = "sample-password"
    new_password = "新的测试密码-0123456"

    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.addCleanup(setattr, storage, "DB", storage.DB)
        storage.DB = Path(temporary.name) / "test.sqlite"
        storage.init()

    def request(self, operation, token="", status=200, **data):
        code, result, cookie = server.dispatch_api(
            "/api/" + operation,
            json.dumps({"actor": self.username, **data}).encode(),
            "sr7=" + token,
        )
        self.assertEqual(code, status, result)
        if status != 200:
            self.assertIsNone(cookie)
        return result, cookie

    def test_field_validation(self):
        for operation in ("register", "login"):
            for name in (None, [], {}, 1234, "ab", "school@host", "a" * 33):
                self.request(operation, status=400, name=name, password=self.password)
            for password in (None, ["x"] * 11, 12345, "a" * 9, "b" * 129):
                self.request(operation, status=400, name=self.username, password=password)
        _, token = self.request("register", name=" Student ", password=self.password)
        self.assertEqual(self.request("state", token)[0]["name"], self.username)
        self.request("register", status=400, name=self.username, password=self.password)

    def test_password_rotation_keeps_workspace_and_other_accounts(self):
        credentials = dict(name=self.username, password=self.password)
        _, first = self.request("register", **credentials)
        _, second = self.request("login", **credentials)
        _, other = self.request("register", name="other", password=self.password)
        payment = dict(
            today="2026-12-08", due="2026-12-18", h="", checks=[], amount=24000,
            paid=0, b=175000, single=10000, daily=8000, post=2, pad=1, wire="",
            split=True, a0=True, a1=True, a2=True, budget=False, cut=False,
        )
        book = {"id": 0, "list": [{"name": "Tuition", "data": payment}]}
        self.request("save", first, rev=0, book=book)
        state, _ = self.request("state", first)
        self.assertEqual(self.request("security", first)[0]["count"], 2)

        result, updated = self.request(
            "changePassword", first, currentPassword=self.password, newPassword=self.new_password,
        )
        self.assertEqual(result, {"ok": True})
        self.assertTrue(updated)
        self.assertNotIn(updated, (first, second))
        for revoked in (first, second):
            self.request("state", revoked, 401)
        security, _ = self.request("security", updated)
        self.assertEqual(security["count"], 1)
        self.assertEqual(security["events"][0]["action"], "changed password")
        self.assertEqual(self.request("state", updated)[0], state)
        self.assertEqual(self.request("state", other)[0]["name"], "other")
        self.request("login", status=403, **credentials)
        _, login = self.request("login", name=self.username, password=self.new_password)
        self.assertEqual(self.request("state", login)[0], state)

    def test_failed_change_preserves_sessions_and_password(self):
        credentials = dict(name=self.username, password=self.password)
        _, token = self.request("register", **credentials)
        change = dict(currentPassword=self.password, newPassword=self.new_password)
        self.request("changePassword", status=401, **change)
        self.request("changePassword", token, 409, actor="someone_else", **change)
        for current in (None, ["x"] * 10, "wrong-password"):
            self.request("changePassword", token, 403, currentPassword=current, newPassword=self.new_password)
        for new in (None, 1234567890, "short", "x" * 129, self.password):
            self.request("changePassword", token, 400, currentPassword=self.password, newPassword=new)
        security, _ = self.request("security", token)
        self.assertEqual(security["count"], 1)
        self.assertEqual([event["action"] for event in security["events"]], ["register"])
        with closing(storage.connect()) as connection, connection:
            connection.execute("UPDATE sessions SET expires=0")
        self.request("changePassword", token, 401, **change)
        self.request("login", **credentials)
