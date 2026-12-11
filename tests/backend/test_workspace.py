import unittest,tempfile,json,io
from pathlib import Path
from types import SimpleNamespace
from backend import server, storage
class Wire:
    def __init__(self,data):self.rfile=io.BytesIO(data);self.wfile=io.BytesIO()
    def makefile(self,*a):return self.rfile
    def sendall(self,b):self.wfile.write(b)
class Handler(server.Handler):
    def log_message(self,*a):pass
class Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp=tempfile.TemporaryDirectory();cls.old=storage.DB;storage.DB=Path(cls.tmp.name)/'test.db';storage.init()
    @classmethod
    def tearDownClass(cls):storage.DB=cls.old;cls.tmp.cleanup()
    def call(self,op,actor='',code=200,origin='http://127.0.0.1:8765',**data):
        body=json.dumps(dict(actor=actor,**data)).encode()
        cookie=self.cookies.get(actor,'')
        w=Wire(('POST /api/'+op+' HTTP/1.0\r\nHost: 127.0.0.1:8765\r\nOrigin: '+origin+'\r\nX-Study: 1\r\nCookie: '+cookie+'\r\nContent-Length: '+str(len(body))+'\r\n\r\n').encode()+body)
        Handler(w,('127.0.0.1',1),SimpleNamespace(server_port=8765))
        h,b=w.wfile.getvalue().split(b'\r\n\r\n',1)
        self.assertEqual(int(h.split()[1]),code,b)
        for line in h.decode().splitlines():
            if line.startswith('Set-Cookie:'):
                self.assertIn('HttpOnly',line);self.assertIn('SameSite=Strict',line)
                self.cookies[data.get('name',actor)]=line.split(': ',1)[1].split(';')[0]
        return json.loads(b)
    def test_full_workflow(self):
        self.cookies={};q=self.call;pw='fictional-pass-123'
        q('state',code=401);q('register',code=403,origin='https://example.org',name='bad',password=pw)
        for n in ['alice','bob','eve']:q('register',name=n,password=pw)
        self.assertEqual(q('state','alice')['admin'],1)
        q('login',name='alice',password='incorrect-pass',code=403)
        q('admin','bob',403)
        d=dict(today='2026-12-08',due='2026-12-18',h='',checks=[],amount=24000,paid=0,b=175000,single=10000,daily=8000,post=2,pad=1,wire='',split=True,a0=True,a1=True,a2=True,budget=False,cut=False)
        b={'id':0,'list':[dict(name='tuition',data=d)]}
        q('save','alice',book=b,rev=0);q('save','alice',409,book=b,rev=0)
        q('save','alice',400,book={},rev=1)
        self.assertEqual(q('state','alice')['book'],b);self.assertIsNone(q('state','bob')['book'])
        q('share','alice',target='bob',note='Review plan')
        i=q('inbox','bob')['cards'][0]['id']
        q('reply','eve',403,id=i,note='denied');q('revoke','bob',403,id=i)
        q('reply','bob',id=i,note='Reviewed')
        self.assertEqual(q('inbox','alice')['cards'][0]['comments'][0]['body'],'Reviewed')
        q('revoke','alice',id=i);self.assertEqual(q('inbox','bob')['cards'],[])
        q('toggle','alice',target='bob');q('state','bob',401);q('login',name='bob',password=pw,code=403)
        q('toggle','alice',target='bob');q('login',name='bob',password=pw)
        self.assertEqual(q('admin','alice')['integrity'],'ok')
        q('logout','alice');q('state','alice',401);q('login',name='alice',password=pw)
        self.assertEqual(q('state','alice')['book'],b)
if __name__=='__main__':unittest.main()
