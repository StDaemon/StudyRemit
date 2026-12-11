import base64,datetime as dt,json,sqlite3,time,unittest
from unittest.mock import patch
from pathlib import Path
from backend import services, storage
from backend.markets import market
class Plus(unittest.TestCase):
 def setUp(self):
    self.db=sqlite3.connect(':memory:');self.db.row_factory=sqlite3.Row
    self.db.execute('PRAGMA foreign_keys=ON')
    self.db.executescript(storage.SCHEMA_PATH.read_text(encoding='utf-8'))
    for n in ('a','b','c'):self.db.execute('INSERT INTO users(name,salt,hash,admin) VALUES(?,?,?,0)',(n,'',''))
 def tearDown(self):self.db.close()
 def call(self,op,n='a',**kw):return services.handle(self.db,op,kw,n,False)
 def test_receipt_isolation(self):
    data=base64.b64encode(b'SR7!'+bytes(60)).decode()
    i=self.call('upload',filename='demo.pdf',content=data)['id']
    self.assertEqual(self.call('download',id=i)['content'],data)
    self.assertEqual(self.call('files','b'),[])
    for op in ('download','removeFile'):
        with self.assertRaises(ValueError):self.call(op,'b',id=i)
    with self.assertRaises(ValueError):self.call('upload',filename='bad.pdf',content='YWJj')
    self.call('removeFile',id=i);self.assertFalse(self.call('files'))
 def test_approval(self):
    self.db.execute("INSERT INTO shares(owner,recipient,summary) VALUES('a','b','snapshot')")
    for n in ('a','c'):
        with self.assertRaises(ValueError):self.call('decide',n,id=1,status='Approved',checks=[True]*3)
    with self.assertRaises(ValueError):self.call('decide','b',id=1,status='Approved',checks=[True,True,False])
    self.call('decide','b',id=1,status='Approved',checks=[True]*3)
    with self.assertRaises(ValueError):self.call('decide','b',id=1,status='Changes requested',checks=[False]*3)
    self.db.execute('DELETE FROM shares');self.assertEqual(self.db.execute('SELECT count(*) FROM decisions').fetchone()[0],0)
 def test_alerts(self):
    t=int(time.time());stamp=str(dt.date.today())
    w=dict(feed='BOC',bank='Test',c='USD',side='below',target=7,id='watch')
    self.db.execute('INSERT INTO tasks VALUES(?,?,?,?)',('a',0,'test',json.dumps(dict(watches=[w]))))
    rows=[dict(bank='Test',c='USD',rate=6.8,date=stamp)]
    self.db.execute('INSERT INTO feeds VALUES(?,?,?,?,?)',('BOC',t,t,json.dumps(rows),'failed'))
    self.assertFalse(self.call('markets')['alerts'])
    self.db.execute("UPDATE feeds SET error=''")
    for _ in range(2):self.assertEqual(len(self.call('markets')['alerts']),1)
    self.assertFalse(self.call('markets','b')['alerts'])
    with self.assertRaises(ValueError):self.call('refresh')
 def test_tariff_fails_closed(self):
    with patch.object(market,'get',return_value='new layout'):
        for b in market.FEES:
            with self.assertRaises(ValueError):market.tariff(b)
 def test_bank_column(self):
    page='<table id="bank_rate_usd"><th>hui_sell</th><tr><td>Example</td><td>6</td><td>5</td><td>7.12</td><td>8</td><td>2026-01-01</td></tr></table>'
    with patch.object(market,'get',return_value=page):self.assertEqual(market.banks()[0]['rate'],7.12)
 def test_failed_refresh(self):
    import tempfile,contextlib
    with tempfile.TemporaryDirectory() as tmp:
        def connect():return sqlite3.connect(Path(tmp)/'cache.db')
        with contextlib.closing(connect()) as db:db.executescript(storage.SCHEMA_PATH.read_text(encoding='utf-8'))
        with patch.dict(market.JOBS,{'test':(lambda:[dict(bank='A',c='GBP',date='2026-01-01',rate=8)],1)}):market.refresh(connect,'test')
        with patch.dict(market.JOBS,{'test':(lambda:[],1)}):market.refresh(connect,'test')
        with contextlib.closing(connect()) as db:
            data,error=db.execute('SELECT payload,error FROM feeds').fetchone()
            self.assertTrue(error);self.assertEqual(json.loads(data)[0]['rate'],8)
if __name__=='__main__':unittest.main()
