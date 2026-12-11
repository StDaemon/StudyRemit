"""Create a private SQLite backup with active sessions removed."""
import datetime
import os
import sqlite3
from contextlib import closing

from backend import storage


def main():
    os.umask(0o077)
    if not storage.DB.exists():
        raise SystemExit('Start the server first.')
    timestamp = datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')
    target = storage.DB.with_name(f'backup-{timestamp}.sqlite')
    with closing(storage.connect()) as source, closing(sqlite3.connect(target)) as backup:
        source.backup(backup)
        backup.execute('DELETE FROM sessions')
        backup.commit()
        backup.execute('VACUUM')
        if backup.execute('PRAGMA integrity_check').fetchone()[0] != 'ok':
            raise SystemExit(f'Backup integrity check failed: {target}')
    print(target)


if __name__ == '__main__':
    main()
