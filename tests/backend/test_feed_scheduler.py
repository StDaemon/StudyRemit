import json, sqlite3, tempfile, unittest
from pathlib import Path
from unittest.mock import patch
from contextlib import closing
from backend import storage
from backend.markets import market

class AutomaticRefresh(unittest.TestCase):
    def test_due_cache_failure_and_recovery(self):
        with tempfile.TemporaryDirectory() as tmp:
            db_path=Path(tmp)/'test.db'
            def connect():
                db=sqlite3.connect(db_path)
                db.row_factory=sqlite3.Row
                return db
            with closing(connect()) as db:
                db.executescript(storage.SCHEMA_PATH.read_text(encoding='utf-8'))
            def state():
                with closing(connect()) as db:
                    return dict(db.execute('select * from feeds').fetchone())
            outcomes=iter([{'pct':2.2},None,{'pct':2.3}])
            with patch.dict(market.JOBS,{'test merchant':(lambda:next(outcomes),86400)},clear=True):
                def cycle(t):
                    with patch.object(market.time,'time',return_value=t):
                        return market.refresh_due(connect)
                self.assertEqual(cycle(100000),['test merchant'])
                self.assertEqual(cycle(100050),[])
                self.assertEqual(cycle(186400),['test merchant'])
                self.assertTrue(state()['error'])
                self.assertEqual(state()['success'],100000)
                self.assertEqual(json.loads(state()['payload'])['pct'],2.2)
                self.assertEqual(cycle(187299),[])
                self.assertEqual(cycle(187300),['test merchant'])
                self.assertEqual(state()['error'],'')
                self.assertEqual(json.loads(state()['payload'])['pct'],2.3)
