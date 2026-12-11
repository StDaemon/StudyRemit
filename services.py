import base64,hashlib,json,secrets,time,datetime as dt
import market
def require(ok,msg='Invalid request',status=400):
    if not ok:raise ValueError(msg,status)
def records(c,q,*a):return [dict(x) for x in c.execute(q,a)]
def observations(c):
    out={}
    for r in records(c,'SELECT * FROM feeds'):
        r['data']=json.loads(r.pop('payload'));r['interval']=market.JOBS.get(r['name'],(None,900))[1];out[r['name']]=r
    return out
def check_alerts(c):
    f=observations(c);now=time.time()
    for task in c.execute('SELECT owner,payload FROM tasks'):
        try:
            for w in json.loads(task['payload']).get('watches',[]):
                src=f.get(w['feed'])
                if not src or src['error'] or now-src['success']>2*src['interval']:continue
                x=max((a for a in src['data'] if a['bank']==w['bank'] and a['c']==w['c']),key=lambda a:a['date'],default=None)
                if not x or not 0<=(dt.date.today()-dt.date.fromisoformat(x['date'][:10])).days<=4:continue
                if (x['rate']<=float(w['target']) if w['side']=='below' else x['rate']>=float(w['target'])):
                    c.execute('INSERT OR IGNORE INTO alerts(owner,watch,stamp,rate) VALUES(?,?,?,?)',(task['owner'],w['id'],x['date'],x['rate']))
        except (KeyError,TypeError,ValueError,AttributeError):continue
def handle(c,op,d,n,admin):
    if op=='cmuSamples':
        from pathlib import Path
        return json.loads(Path(__file__).with_name('cmu_samples.json').read_text())
    if op in ('schools','saveSchool','deleteSchool','readAlert'):
        from library import library
        return library(c,op,d,n)
    if op in ('markets','refresh'):
        if op=='refresh':
            require(admin,'Administrator only',403);market.wake.set()
        check_alerts(c)
        return dict(feeds=observations(c),alerts=records(c,'SELECT a.*, EXISTS(SELECT 1 FROM dismissed_alerts d WHERE d.owner=a.owner AND d.watch=a.watch AND d.stamp=a.stamp) AS opened FROM alerts a WHERE a.owner=? ORDER BY created DESC LIMIT 100',n))
    if op=='series':
        return records(c,'SELECT stamp,rate FROM ticks WHERE feed=? AND bank=? AND ccy=? ORDER BY stamp DESC,seen DESC LIMIT 5000',d['feed'],d['bank'],d['c'])
    if op=='decide':
        i=d['id'];r=c.execute('SELECT recipient FROM shares WHERE id=?',(i,)).fetchone()
        require(r and r[0]==n,'Only the invited reviewer can decide',403)
        a=d['status'];checks=d['checks']
        require(a in ('Approved','Changes requested') and isinstance(checks,list) and len(checks)==3 and all(type(x) is bool for x in checks))
        require(a!='Approved' or all(checks),'Complete all three review checks')
        require(not c.execute('SELECT 1 FROM decisions WHERE share_id=?',(i,)).fetchone(),'Already reviewed. Share a new snapshot.',409)
        c.execute('INSERT INTO decisions(share_id,reviewer,status,checks) VALUES(?,?,?,?)',(i,n,a,json.dumps(checks)))
        c.execute('INSERT INTO audit(actor,action) VALUES(?,?)',(n,'snapshot '+str(i)+' '+a));return {}
    if op=='files':return records(c,'SELECT id,filename,mime,digest,length(content) AS size,created FROM receipts WHERE owner=? ORDER BY created DESC',n)
    if op=='upload':
        b=base64.b64decode(d['content'],validate=True);require(0<len(b)<=4*1024*1024+512,'Maximum 4 MiB')
        require(b.startswith(b'SR7!') and len(b)>48,'Encrypted receipt required')
        mime='application/octet-stream'
        c.execute("INSERT INTO audit(actor,action) VALUES(?,?)",(n,'encrypted receipt uploaded'))
        require(c.execute('SELECT coalesce(sum(length(content)),0) FROM receipts WHERE owner=?',(n,)).fetchone()[0]+len(b)<=64*1024*1024+512,'64 MiB account limit')
        i=secrets.token_hex(16);h=hashlib.sha256(b).hexdigest()
        c.execute('INSERT INTO receipts(id,owner,filename,mime,digest,content) VALUES(?,?,?,?,?,?)',(i,n,d['filename'][:120],mime,h,b))
        return dict(id=i,digest=h)
    if op in ('download','removeFile'):
        r=c.execute('SELECT * FROM receipts WHERE id=? AND owner=?',(d['id'],n)).fetchone()
        require(r,'Receipt unavailable',404)
        c.execute('INSERT INTO audit(actor,action) VALUES(?,?)',(n,'receipt '+op))
        if op=='removeFile':
            c.execute('DELETE FROM receipts WHERE id=? AND owner=?',(d['id'],n));return {}
        return dict(content=base64.b64encode(r['content']).decode(),mime=r['mime'],digest=r['digest'])
    require(False,'Unknown action',404)
