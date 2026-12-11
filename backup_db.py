"""Local operator backup. Keep copies private and outside submission ZIP."""
import sqlite3,datetime,os
from server import DB,connect,closing
os.umask(0o077)
if not DB.exists():raise SystemExit('Start the server first.')
target=DB.with_name('backup-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')+'.sqlite')
with closing(connect()) as src,closing(sqlite3.connect(target)) as dst:
    src.backup(dst)
    dst.execute('DELETE FROM sessions');dst.commit();dst.execute('VACUUM')
    assert dst.execute('PRAGMA integrity_check').fetchone()[0]=='ok'
print(target)
