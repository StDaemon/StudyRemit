"""Store encrypted receipts inside the owning account."""

import base64
import hashlib
import secrets

from .errors import require
from .storage import log, rows

MAX_RECEIPT_SIZE = 4 * 1024 * 1024 + 512
MAX_ACCOUNT_SIZE = 64 * 1024 * 1024 + 512
RECEIPT_TYPE = "application/octet-stream"


def handle(connection, operation, data, name):
    if operation == "files":
        return rows(
            connection,
            "SELECT id,filename,mime,digest,length(content) AS size,created "
            "FROM receipts WHERE owner=? ORDER BY created DESC",
            name,
        )
    if operation == "upload":
        return upload(connection, data, name)

    receipt_id = data["id"]
    receipt = connection.execute(
        "SELECT * FROM receipts WHERE id=? AND owner=?", (receipt_id, name)
    ).fetchone()
    require(receipt, "Receipt unavailable", 404)
    log(connection, name, "receipt " + operation)
    if operation == "removeFile":
        connection.execute("DELETE FROM receipts WHERE id=? AND owner=?", (receipt_id, name))
        return {}
    return {
        "content": base64.b64encode(receipt["content"]).decode(),
        "mime": receipt["mime"],
        "digest": receipt["digest"],
    }


def upload(connection, data, name):
    content = base64.b64decode(data["content"], validate=True)
    require(0 < len(content) <= MAX_RECEIPT_SIZE, "Maximum 4 MiB")
    require(content.startswith(b"SR7!") and len(content) > 48, "Encrypted receipt required")
    log(connection, name, "encrypted receipt uploaded")
    used = connection.execute(
        "SELECT coalesce(sum(length(content)),0) FROM receipts WHERE owner=?", (name,)
    ).fetchone()[0]
    require(used + len(content) <= MAX_ACCOUNT_SIZE, "64 MiB account limit")

    receipt_id = secrets.token_hex(16)
    digest = hashlib.sha256(content).hexdigest()
    connection.execute(
        "INSERT INTO receipts(id,owner,filename,mime,digest,content) VALUES(?,?,?,?,?,?)",
        (receipt_id, name, data["filename"][:120], RECEIPT_TYPE, digest, content),
    )
    return {"id": receipt_id, "digest": digest}
