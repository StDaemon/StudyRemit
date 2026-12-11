import re,json,urllib.request,datetime as dt,ssl,os
from decimal import Decimal
BOC='https://www.boc.cn/sourcedb/whpj/'
TARIFF='https://www.boc.cn/ebanking/service/cs1/200905/t20090506_990712.html'
def read(url):
    ctx=ssl.create_default_context()
    if os.path.isfile('/etc/ssl/cert.pem'):ctx.load_verify_locations('/etc/ssl/cert.pem')
    with urllib.request.urlopen(url,timeout=15,context=ctx) as r:
        return r.read(2500000).decode('utf-8')
def boc():
    html=read(BOC)
    headers=re.findall(r'<th\b[^>]*>\s*([^<]+?)\s*</th>',html)
    row=next(x for x in re.findall(r'<tr\b[^>]*>(.*?)</tr>',html,re.S) if re.search(r'<td[^>]*>\s*美元\s*</td>',x))
    cells=re.findall(r'<td\b[^>]*>\s*([^<]+?)\s*</td>',row)
    rate=Decimal(cells[headers.index('现汇卖出价')])/100
    stamp=cells[headers.index('发布日期')].replace('/','-')
    if len(stamp)==10:stamp+=' '+cells[headers.index('发布时间')]
    dt.datetime.strptime(stamp,'%Y-%m-%d %H:%M:%S')
    if not 1<rate<20:raise ValueError()
    out=dict(rate=str(rate),stamp=stamp.replace(' ','T')+'+08:00',url=BOC,tariff=TARIFF,fees=False)
    try:
        text=re.sub(r'\s+','',''.join(re.split('<[^>]*>',read(TARIFF))))
        match=re.search(r'跨境汇款[（(]电汇[）)].{0,40}?(\d+(?:\.\d+)?)‰.{0,18}?最低收取(\d+)元.{0,18}?最高收取(\d+)元.{0,70}?非港澳台地区人民币(\d+)元',text)
        if match:
            a,b,c,d=match.groups();out.update(fees=True,pct=str(Decimal(a)/10),floor=b,ceiling=c,fixed=d)
    except Exception:pass
    return out
def holidays(year):
    if not 2000<=year<=2099:raise ValueError()
    out={}
    for country in ['US','CN']:
        try:
            items=json.loads(read(f'https://date.nager.at/api/v3/PublicHolidays/{year}/{country}'))
            out[country]=sorted({str(dt.date.fromisoformat(x['date'])) for x in items if x['global'] and x['countryCode']==country and x['date'].startswith(str(year))})
        except Exception:out[country]=[]
    return out
