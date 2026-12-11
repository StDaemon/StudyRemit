"""Real loopback HTTP checks in a temporary database. No production credentials."""
import base64,hashlib,http.client,json,tempfile,threading,unittest,datetime,time
from pathlib import Path
from contextlib import closing
from html.parser import HTMLParser
from backend import server, storage
class Quiet(server.Handler):
 def log_message(self,*a):pass
class Release(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
    cls.tmp=tempfile.TemporaryDirectory();cls.old=storage.DB;storage.DB=Path(cls.tmp.name)/'qa.sqlite';storage.init()
    cls.http=server.StudyServer(('127.0.0.1',0),Quiet)
    cls.thread=threading.Thread(target=cls.http.serve_forever,daemon=True);cls.thread.start()
    cls.cookies={}
    for user in ('student','reviewer'):cls.request(user,'register',name=user,password='temporary-test-only')
 @classmethod
 def tearDownClass(cls):
    cls.http.shutdown();cls.http.server_close();cls.thread.join();storage.DB=cls.old;cls.tmp.cleanup()
 @classmethod
 def request(cls,user,op,code=200,**data):
    port=cls.http.server_port;c=http.client.HTTPConnection('127.0.0.1',port,timeout=5)
    c.request('POST','/api/'+op,json.dumps({'actor':user,**data}),{'Origin':f'http://127.0.0.1:{port}','X-Study':'1','Cookie':cls.cookies.get(user,'')})
    r=c.getresponse();body=json.loads(r.read())
    if r.getheader('Set-Cookie'):cls.cookies[user]=r.getheader('Set-Cookie').split(';')[0]
    c.close()
    if r.status!=code:raise AssertionError((op,r.status,body))
    return body
 def test_templates(self):
    q=self.request;d=dict(name='Test School',currency='GBP',url='https://example.org/pay',pattern='{id}')
    i=q('student','saveSchool',**d)[0]['id']
    q('student','saveSchool',409,**d)
    self.assertFalse(q('reviewer','schools'))
    q('reviewer','deleteSchool',404,id=i)
    q('reviewer','saveSchool',404,id=i,**d)
    d['currency']='CAD';self.assertEqual(q('student','saveSchool',id=i,**d)[0]['currency'],'CAD')
    d['url']='javascript:invalid';q('student','saveSchool',400,**d)
    self.assertFalse(q('student','deleteSchool',id=i))
 def test_pdf_roundtrip(self):
    q=self.request;b=b'SR7!'+bytes(80)
    i=q('student','upload',filename='sample.pdf',content=base64.b64encode(b).decode())['id']
    q('reviewer','download',404,id=i);r=q('student','download',id=i)
    self.assertEqual(hashlib.sha256(b).hexdigest(),r['digest']);self.assertEqual(base64.b64decode(r['content']),b)
    q('student','removeFile',id=i);q('student','download',404,id=i)
 def test_security7(self):
    q=self.request
    self.assertEqual(q('student','endOthers')['count'],1)
    self.assertTrue(any(x['action']=='revoked other sessions' for x in q('student','security')['events']))
    q('student','upload',400,filename='plain.pdf',content=base64.b64encode(b'%PDF-'+bytes(80)).decode())
 def test_review(self):
    q=self.request;q('student','share',target='reviewer',note='Masked plan')
    i=q('reviewer','inbox')['cards'][0]['id'];q('reviewer','reply',id=i,note='Checked')
    q('reviewer','decide',id=i,status='Approved',checks=[True]*3)
    item=q('student','inbox')['cards'][0];self.assertEqual(item['decision']['status'],'Approved');self.assertEqual(item['comments'][0]['body'],'Checked')
    q('student','revoke',id=i);self.assertFalse(q('reviewer','inbox')['cards'])
 def test_alert_read_isolation(self):
    q=self.request
    with closing(storage.connect()) as c,c:c.execute("INSERT INTO alerts(owner,watch,stamp,rate) VALUES('student','w','d',7)")
    q('reviewer','readAlert',watch='w',stamp='d')
    self.assertFalse(q('student','markets')['alerts'][0]['opened'])
    q('student','readAlert',watch='w',stamp='d')
    self.assertTrue(q('student','markets')['alerts'][0]['opened'])
 def test_assets(self):
    class PageAssets(HTMLParser):
        def __init__(self):
            super().__init__()
            self.paths = set()

        def handle_starttag(self, tag, attributes):
            attrs = dict(attributes)
            path = attrs.get('src') if tag == 'script' else (
                attrs.get('href') if tag == 'link' and attrs.get('rel') in ('stylesheet', 'icon', 'preload') else None
            )
            if path and path.startswith('/') and not path.startswith('//'):
                self.paths.add(path)

    def get(path):
        with closing(http.client.HTTPConnection('127.0.0.1', self.http.server_port, timeout=5)) as connection:
            connection.request('GET', path)
            response = connection.getresponse()
            return response.status, response.getheader('Content-Type').split(';')[0], response.read()

    status, mime, home = get('/')
    self.assertEqual((status, mime), (200, 'text/html'))
    assets = PageAssets()
    assets.feed(home.decode())
    self.assertTrue(assets.paths)

    cases=[
        ('/js/workspace/navigation.js',200,'text/javascript'),
        ('/styles/navigation.css',200,'text/css'),
        ('/assets/Geist-Variable.woff2',200,'font/woff2'),
        ('/server.py',404,None),
        ('/data/study.sqlite',404,None),
        ('/backend/schema.sql',404,None),
        ('/styles/../backend/schema.sql',404,None),
    ]
    cases.extend((path, 200, None) for path in sorted(assets.paths - {case[0] for case in cases}))
    for path, code, expected_mime in cases:
        with self.subTest(path=path):
            status, mime, body = get(path)
            self.assertEqual(status, code)
            if expected_mime:
                self.assertEqual(mime, expected_mime)
            if code == 200:
                self.assertTrue(body)
 def test_session_guard(self):
    self.request('student','pulse');self.request('student','pulse',409,actor='reviewer');self.request('anonymous','pulse',401)
if __name__=='__main__':unittest.main()
