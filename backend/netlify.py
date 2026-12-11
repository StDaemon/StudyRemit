"""Run one request or feed refresh against the function's SQLite snapshot."""

import json
import sys
from contextlib import closing

from . import storage
from .markets import market
from .server import dispatch_api


def main():
    request = json.load(sys.stdin)
    if request.get("health"):
        with closing(storage.connect()) as connection:
            connection.execute("SELECT 1").fetchone()
        print('{"ok":true}')
        return

    storage.init()
    if request.get("refresh"):
        market.HTTP_TIMEOUT = 10
        refreshed = market.refresh_due(storage.connect, limit=4)
        print(json.dumps({"refreshed": len(refreshed)}))
        return

    status, data, cookie = dispatch_api(
        request["path"], request["body"], request["cookie"]
    )
    print(json.dumps({"status": status, "data": data, "cookie": cookie}))


if __name__ == "__main__":
    main()
