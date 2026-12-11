"""StudyRemit local classroom server. Python 3.9+, standard library."""
import os, sqlite3, json, hashlib, secrets, hmac, time, re, webbrowser, sys
from pathlib import Path
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from http.cookies import SimpleCookie
from contextlib import closing
ROOT=Path(__file__).resolve().parent
DB=Path(os.environ.get('STUDY_DB',ROOT/'data'/'study.sqlite'))
PUBLIC_HOST=os.environ.get('RENDER_EXTERNAL_HOSTNAME','').lower()
STATIC_ASSETS={
    'index.html': 'text/html',
    **dict.fromkeys(('studio.css','cloud.css','core.css','suite.css','desk.css','navigation.css'), 'text/css'),
    **dict.fromkeys((
        'engine.js','ui.js','studio.js','core.js','suite.js','navigation.js',
        'desk.js','plus7.js','messages71.js','locale71.js','china72.js','cloud.js',
    ), 'text/javascript'),
    'assets/Geist-Variable.woff2': 'font/woff2',
    'assets/mark.svg': 'image/svg+xml',
}
if PUBLIC_HOST and not re.fullmatch(r'[a-z0-9-]+(?:\.[a-z0-9-]+)+',PUBLIC_HOST):
    raise ValueError('Invalid public hostname')
if os.environ.get('RENDER') and not PUBLIC_HOST:
    raise ValueError('Missing Render public hostname')
def connect():
    c=sqlite3.connect(DB,timeout=10)
    c.row_factory=sqlite3.Row
    c.execute('PRAGMA foreign_keys=ON')
    return c
def init():
    DB.parent.mkdir(parents=True,exist_ok=True)
    with closing(connect()) as c:
        c.executescript((ROOT/'schema.sql').read_text())
def require(ok,msg='Invalid request',code=400):
    if not ok: raise ValueError(msg,code)
def digest(x):return hashlib.sha256(x.encode()).hexdigest()
def password(p,s):return hashlib.pbkdf2_hmac('sha256',p.encode(),bytes.fromhex(s),600000).hex()
def rows(c,q,*args):return [dict(r) for r in c.execute(q,args)]
def log(c,u,a):c.execute('INSERT INTO audit(actor,action) VALUES(?,?)',(u,a))
def validbook(b):
    require(isinstance(b,dict) and isinstance(b.get('list'),list) and 0<len(b['list'])<=100 and type(b.get('id')) is int and 0<=b['id']<len(b['list']))
    for t in b['list']:
        require(isinstance(t,dict) and isinstance(t.get('name'),str) and 0<len(t['name'])<=80)
        d=t.get('data')
        require(isinstance(d,dict) and d.get('ccy','USD') in ('USD','GBP','EUR','AUD','CAD','HKD','SGD'))
        require(isinstance(d,dict) and isinstance(d.get('checks'),list) and len(d['checks'])<=5 and all(type(x) is bool or x is None for x in d['checks']))
        for k in 'today due h'.split():require(isinstance(d.get(k),str))
        for k in 'amount paid b single daily post pad wire'.split():require(type(d.get(k)) in (int,float,str) and len(str(d[k]))<32)
        for k in 'split a0 a1 a2 budget cut'.split():require(type(d.get(k)) is bool)
        require(all(isinstance(d.get(k,''),str) for k in ('pick','ref')))
def api(c,op,d,token):
    now=int(time.time());c.execute('BEGIN IMMEDIATE')
    c.execute('DELETE FROM sessions WHERE expires<=?',(now,))
    if op in ('register','login'):
        n=d.get('name','').strip().lower();p=d.get('password','')
        require(re.fullmatch('[a-z0-9_.-]{3,32}',n) and isinstance(p,str) and 10<=len(p)<=128,'Use a 3–32 character username and a 10–128 character password.')
        r=c.execute('SELECT * FROM users WHERE name=?',(n,)).fetchone()
        if op=='register':
            require(not r,'Username unavailable')
            salt=secrets.token_hex(16)
            admin=not PUBLIC_HOST and not c.execute('SELECT 1 FROM users').fetchone()
            c.execute('INSERT INTO users(name,salt,hash,admin) VALUES(?,?,?,?)',(n,salt,password(p,salt),admin))
        else:
            require(r and r['enabled'] and hmac.compare_digest(password(p,r['salt']),r['hash']),'Invalid login or disabled account',403)
        key=secrets.token_urlsafe(32)
        c.execute('DELETE FROM sessions WHERE token=?',(digest(token),))
        c.execute('INSERT INTO sessions VALUES(?,?,?)',(digest(key),n,now+28800))
        log(c,n,op);return {'ok':True},key
    u=c.execute('SELECT users.* FROM users JOIN sessions ON users.name=sessions.owner WHERE token=? AND enabled=1',(digest(token),)).fetchone()
    require(u,'Sign in again',401);n=u['name']
    if op!='state':require(d.get('actor')==n,'Account changed. Reload.',409)
    if op in ('security','endOthers'):
        if op=='endOthers':
            c.execute('DELETE FROM sessions WHERE owner=? AND token<>?',(n,digest(token)))
            log(c,n,'revoked other sessions')
        return dict(count=c.execute('SELECT count(*) FROM sessions WHERE owner=?',(n,)).fetchone()[0],events=rows(c,'SELECT created,action FROM audit WHERE actor=? ORDER BY id DESC LIMIT 100',n)),None
    if op=='logout':log(c,n,'logout')
    if op=='pulse':return {'rev':u['rev']},None
    if op=='logout':
        c.execute('DELETE FROM sessions WHERE token=?',(digest(token),));return {},''
    if op=='state':
        tasks=[dict(name=r['title'],data=json.loads(r['payload'])) for r in c.execute('SELECT * FROM tasks WHERE owner=? ORDER BY position',(n,))]
        return dict(name=n,admin=u['admin'],rev=u['rev'],book=dict(id=u['active'],list=tasks) if tasks else None),None
    if op=='save':
        require(d.get('rev')==u['rev'],'Another tab updated this workspace. Export your copy before reloading.',409)
        b=d['book'];validbook(b)
        c.execute('DELETE FROM tasks WHERE owner=?',(n,))
        c.executemany('INSERT INTO tasks VALUES(?,?,?,?)',[(n,i,t['name'],json.dumps(t['data'])) for i,t in enumerate(b['list'])])
        c.execute('UPDATE users SET rev=rev+1,active=? WHERE name=?',(b['id'],n))
        log(c,n,'workspace saved');return {'rev':u['rev']+1},None
    if op=='share':
        target=d['target'].strip().lower();note=d['note'].strip()
        require(target!=n and c.execute('SELECT 1 FROM users WHERE name=? AND enabled=1',(target,)).fetchone(),'Choose another active local username')
        require(0<len(note)<=1400)
        c.execute('INSERT INTO shares(owner,recipient,summary) VALUES(?,?,?)',(n,target,note));log(c,n,'shared snapshot');return {},None
    if op in ('reply','revoke'):
        i=d['id'];r=c.execute('SELECT * FROM shares WHERE id=?',(i,)).fetchone()
        require(r and n in (r['owner'],r['recipient']),'Access denied',403)
        if op=='revoke':
            require(n==r['owner'],'Owner only',403);c.execute('DELETE FROM shares WHERE id=?',(i,))
        else:
            note=d['note'].strip();require(0<len(note)<=600)
            c.execute('INSERT INTO comments(share_id,author,body) VALUES(?,?,?)',(i,n,note))
        log(c,n,op);return {},None
    if op=='inbox':
        cards=rows(c,'SELECT * FROM shares WHERE owner=? OR recipient=? ORDER BY id DESC',n,n)
        for card in cards:
            card['decision']=next(iter(rows(c,'SELECT * FROM decisions WHERE share_id=?',card['id'])),None)
            card['comments']=rows(c,'SELECT author,body,created FROM comments WHERE share_id=? ORDER BY id',card['id'])
        return {'cards':cards},None
    if op in ('admin','toggle'):
        require(u['admin'],'Administrator only',403)
        if op=='toggle':
            t=d['target'];require(c.execute('UPDATE users SET enabled=1-enabled WHERE name=? AND admin=0',(t,)).rowcount==1)
            c.execute('DELETE FROM sessions WHERE owner=?',(t,));log(c,n,'changed account status: '+t)
        return dict(users=rows(c,'SELECT name,admin,enabled,rev,(SELECT count(*) FROM tasks WHERE owner=name) AS total FROM users ORDER BY name'),audit=rows(c,'SELECT * FROM audit ORDER BY id DESC LIMIT 80'),integrity=c.execute('PRAGMA quick_check').fetchone()[0]),None
    import services
    return services.handle(c,op,d,n,u['admin']),None
class StudyServer(ThreadingHTTPServer):
    # The workspace loads its scripts, styles and font in parallel.
    request_queue_size=64

class Handler(BaseHTTPRequestHandler):
    def send(self,status,data,mime='application/json',cookie=None):
        body=data if isinstance(data,bytes) else json.dumps(data).encode()
        if mime.startswith(('text/', 'application/json')):mime+='; charset=utf-8'
        self.send_response(status);self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','no-store');self.send_header('X-Frame-Options','DENY')
        self.send_header('X-Content-Type-Options','nosniff');self.send_header('Referrer-Policy','no-referrer')
        self.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://api.frankfurter.dev; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
        if cookie is not None:self.send_header('Set-Cookie','sr7='+cookie+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+('28800' if cookie else '0')+('; Secure' if PUBLIC_HOST else ''))
        self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
    def hostok(self):return self.headers.get('Host','').lower()==(PUBLIC_HOST or '127.0.0.1:'+str(self.server.server_port))
    def do_GET(self):
        if self.path=='/healthz':return self.send(200,{'ok':True})
        f=self.path.lstrip('/') or 'index.html'
        if not self.hostok() or f not in STATIC_ASSETS:return self.send(404,{})
        body=(ROOT/f).read_bytes()
        if PUBLIC_HOST and f=='index.html':
            body=body.replace(b'id="authPolicy" hidden',b'id="authPolicy"')
        self.send(200,body,STATIC_ASSETS[f])
    def do_POST(self):
        try:
            require(self.hostok() and self.headers.get('Origin')==('https://' if PUBLIC_HOST else 'http://')+self.headers['Host'] and self.headers.get('X-Study')=='1','Invalid origin',403)
            size=int(self.headers.get('Content-Length','0'));require(0<size<=(5800000 if self.path=='/api/upload' else 500000))
            d=json.loads(self.rfile.read(size));require(isinstance(d,dict))
            cookie=SimpleCookie(self.headers.get('Cookie','')).get('sr7')
            with closing(connect()) as c,c:
                op=self.path.removeprefix('/api/')
                if op in ('wise','cmuQuote'):
                    import market
                    state,_=api(c,'state',d,cookie.value if cookie else '')
                    require(state['name']==d.get('actor'),'Reload account',409)
                    c.commit()
                    if op=='cmuQuote':
                        import mainland
                        mainland.tuition_cents(d.get('amount',''))
                    try:
                        if op=='cmuQuote':
                            status=c.execute("SELECT attempted,error FROM feeds WHERE name='CMU Flywire USD 10000'").fetchone()
                            if status and 'provider access denied' in status['error'] and time.time()-status['attempted']<86400:
                                return self.send(503,{'error':'Flywire public quote unavailable. Open the CMU portal for a current total.'})
                            result=mainland.cmu_quote(d['amount'])
                        else:
                            result=market.wise_quote(d['c'],d['amount'],d['side'])
                    except Exception:
                        if op=='cmuQuote':return self.send(503,{'error':'Flywire public quote unavailable. Open the CMU portal for a current total.'})
                        return self.send(502,{'error':'Wise could not quote this amount or corridor. Check the input and retry. No sample was substituted.'})
                    key=None
                elif op in ('boc','holidays'):
                    import feeds
                    state,_=api(c,'state',d,cookie.value if cookie else '')
                    c.commit()
                    try:result=feeds.boc() if op=='boc' else feeds.holidays(int(d['year']))
                    except Exception:return self.send(502,{'error':'Public feed unavailable or format changed. Use a dated manual observation.'})
                    key=None
                else:result,key=api(c,op,d,cookie.value if cookie else '')
            self.send(200,result,cookie=key)
        except ValueError as e:
            if len(e.args)==2:self.send(e.args[1],{'error':e.args[0]})
            else:self.send(400,{'error':'Invalid input'})
        except (KeyError,TypeError,AttributeError,OverflowError):self.send(400,{'error':'Invalid input'})
        except Exception:self.send(500,{'error':'Database or server error'})
if __name__=='__main__':
    os.umask(0o077);init()
    import market;market.start(connect)
    http=StudyServer(('0.0.0.0' if PUBLIC_HOST else '127.0.0.1',int(os.environ.get('PORT') or os.environ.get('STUDY_PORT','8782'))),Handler)
    url='http://127.0.0.1:%d/'%http.server_port
    print('StudyRemit:',url,'  Stop with Ctrl+C',flush=True)
    if '--no-browser' not in sys.argv:webbrowser.open(url)
    try:http.serve_forever()
    except KeyboardInterrupt:pass
