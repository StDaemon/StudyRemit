from urllib.parse import urlsplit
import re
CODES='USD GBP EUR AUD CAD HKD SGD'.split()
def check(v,message,status=400):
    if not v:raise ValueError(message,status)
def library(c,op,d,n):
    if op=='readAlert':
        c.execute('INSERT OR IGNORE INTO dismissed_alerts SELECT owner,watch,stamp FROM alerts WHERE owner=? AND watch=? AND stamp=?',(n,d['watch'],d['stamp']))
        return {}
    if op=='deleteSchool':
        check(c.execute('DELETE FROM school_templates WHERE owner=? AND id=?',(n,d['id'])).rowcount,'Template unavailable',404)
    if op=='saveSchool':
        name=d.get('name','').strip();cc=d.get('currency');url=d.get('url','').strip();pattern=d.get('pattern','').strip()
        u=urlsplit(url)
        check(0<len(name)<=90 and cc in CODES and u.scheme=='https' and u.hostname and not u.username and not u.password and len(url)<=600,'Use a school name, supported currency and public HTTPS link')
        check(len(pattern)<=180 and not re.search('[{}]',re.sub(r'\{(name|id|invoice|code)\}','',pattern)),'Use only {name}, {id}, {invoice} or {code}')
        check(not c.execute('SELECT 1 FROM school_templates WHERE owner=? AND name=? AND currency=? AND id<>?',(n,name,cc,d.get('id') or 0)).fetchone(),'This name and currency already exist. Edit that entry instead.',409)
        if d.get('id'):
            check(c.execute('UPDATE school_templates SET name=?,currency=?,url=?,pattern=?,updated=CURRENT_TIMESTAMP WHERE owner=? AND id=?',(name,cc,url,pattern,n,d['id'])).rowcount,'Template unavailable',404)
        else:c.execute('INSERT INTO school_templates(owner,name,currency,url,pattern) VALUES(?,?,?,?,?)',(n,name,cc,url,pattern))
    return [dict(r) for r in c.execute('SELECT id,name,currency,url,pattern,updated FROM school_templates WHERE owner=? ORDER BY name COLLATE NOCASE',(n,))]
