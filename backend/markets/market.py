"""Public observations only. No account identifiers are sent to providers."""
import datetime as dt,html,json,re,ssl,urllib.request,os,time,threading,concurrent.futures as cf
from contextlib import closing
from . import direct_fx, mainland, retail
from .alerts import check_alerts
from .feeds import BOC,TARIFF
CCY='USD GBP EUR AUD CAD HKD SGD'.split()
CN=dict(zip('美元 英镑 欧元 澳大利亚元 加拿大元 港币 新加坡元'.split(),CCY))
K='https://www.kylc.com/bank/rmbfx.html?ccy=usd'
F='https://api.frankfurter.dev/v2/rates?'
FEES={'中国银行':TARIFF,'中国农业银行':'https://www.abchina.com/cn/PersonalServices/Forex/','招商银行':'https://www.cmbchina.com/PersonalBank/GB/Page/standfee.htm','中国建设银行':'https://m1.ccb.com/chn/2016-08/22/article_2021122215120781239.shtml'}
HTTP_TIMEOUT=30
def ssl_context():
    ctx=ssl.create_default_context()
    if os.path.isfile('/etc/ssl/cert.pem'):ctx.load_verify_locations('/etc/ssl/cert.pem')
    return ctx

def get(url):
    request=urllib.request.Request(url, headers={'User-Agent':'StudyRemit/5 educational rate monitor'})
    with urllib.request.urlopen(request,timeout=HTTP_TIMEOUT,context=ssl_context()) as r:b=r.read(5000000)
    try:return b.decode()
    except UnicodeDecodeError:return b.decode('gb18030','replace')
def plain(s):return re.sub(r'\s+','',html.unescape(re.sub('<[^>]*>','',s)))
def cells(s):return [plain(x) for x in re.findall(r'<td\b[^>]*>(.*?)</td>',s,re.S|re.I)]
def row(bank,c,rate,date,url,kind,**kw):
    dt.date.fromisoformat(date[:10])
    rate=float(rate)
    if not .1<rate<30:raise ValueError('Unexpected units')
    return dict(bank=bank,c=c,rate=round(rate,8),date=date,url=url,kind=kind,**kw)
def banks():
    page=get(K);out=[]
    for c in CCY:
        m=re.search(r'id="bank_rate_'+c.lower()+r'"(.*?)</table>',page,re.S)
        if not m or 'hui_sell' not in m[1]:continue
        for tr in re.findall(r'<tr\b[^>]*>(.*?)</tr>',m[1],re.S):
            a=cells(tr)
            if len(a)<6 or not re.fullmatch(r'[0-9.]+',a[3]):continue
            try:out.append(row(a[0],c,a[3],a[5],K,'KYLC · secondary sell'))
            except ValueError:pass
    return out
def official():
    page=get(BOC);out=[]
    headers=re.findall(r'<th\b[^>]*>\s*([^<]+?)\s*</th>',page)
    for tr in re.findall(r'<tr\b[^>]*>(.*?)</tr>',page,re.S):
        a=cells(tr)
        if not a or a[0] not in CN:continue
        stamp=a[headers.index('发布日期')].replace('/','-')
        stamp=stamp[:10]+'T'+(stamp[10:] or a[headers.index('发布时间')])+'+08:00'
        dt.datetime.fromisoformat(stamp)
        out.append(row('中国银行',CN[a[0]],float(a[headers.index('现汇卖出价')])/100,stamp,BOC,'BOC · official sell'))
    return out
def tariff(bank):
    url=FEES[bank];t=plain(get(url))
    patterns={
    '中国银行':r'跨境汇款[（(]电汇[）)].{0,40}?([\d.]+)‰.{0,18}?最低收取(\d+)元.{0,18}?最高收取(\d+)元.{0,70}?非港澳台地区人民币(\d+)元',
    '中国农业银行':r'汇款金额的(千分之一)（最低(\d+)元，最高(\d+)元），邮电费(\d+)元',
    '招商银行':r'向境外银行账户汇款.{0,65}?([\d.]+)[％%]，最低人民币(\d+)元，最高(\d+)元；汇款通讯费为人民币(\d+)元',
    '中国建设银行':r'收费标准：手续费（汇款本金的([\d.]+)[％%]，最低(\d+)元，最高(\d+)元）及电报费（(\d+)元'}
    m=re.search(patterns[bank],t)
    if not m:raise ValueError('Tariff format unavailable')
    a,b,c,d=m.groups()
    pct=.1 if a=='千分之一' else float(a)/(10 if bank=='中国银行' else 1)
    if not 0<=pct<=5 or not 0<=int(b)<=int(c)<=10000 or int(d)>2000:raise ValueError()
    return dict(pct=str(pct),floor=b,ceiling=c,fixed=d,url=url,note={'中国建设银行':'2016 article · historical only, verify current tariff','中国银行':'Personal online · non-HK/Macao/Taiwan wire','招商银行':'Online professional edition · existing FX balance','中国农业银行':'Personal international wire · verify channel'}[bank])
def walk(x):
    if isinstance(x,dict):
        if 'comparisonTable' in x:yield x['comparisonTable']
        for y in x.values():yield from walk(y)
    elif isinstance(x,list):
        for y in x:yield from walk(y)
def wise(c):
    url='https://wise.com/gb/currency-converter/cny-to-'+c.lower()+'-rate'
    m=re.search(r'<script[^>]*id="__NEXT_DATA__"[^>]*>(.*?)</script>',get(url),re.S)
    out=[]
    for t in walk(json.loads(m[1])):
        if not t or t.get('sourceCurrency')!='CNY' or t.get('targetCurrency')!=c:continue
        for q in t['quotes']:
            if any(q.get(k) is None for k in ['rate','fees','receivedAmount','dateCollected']) or not q['rate']:continue
            out.append(row(q['name'],c,1/q['rate'],q['dateCollected'],url,'Wise comparison · exact sample only',amount=t['sendAmount'],fee=q['fees'],net=q['receivedAmount']))
    return out
def history():
    start=dt.date.today()-dt.timedelta(days=96)
    url=F+'from='+str(start)+'&base=CNY&quotes='+','.join(CCY)
    return [row('Frankfurter',x['quote'],1/x['rate'],x['date'],url,'Daily reference') for x in json.loads(get(url)) if x['base']=='CNY' and x['quote'] in CCY and x['rate']>0]
# Bank names, not merchant names or generic FX references, identify the
# institution. A page without an automated feed is available for manual entry.
RETAIL_BANKS = {
    'BOC': {'bank':'中国银行', 'en':'Bank of China', 'url':BOC},
    'ICBC': {'bank':'中国工商银行', 'en':'ICBC', 'url':'https://icbc.com.cn/column/1438058341489590354.html'},
    'ABC': {'bank':'中国农业银行', 'en':'Agricultural Bank of China', 'url':'https://ewealth.abchina.com.cn/ForeignExchange/'},
    'CCB': {'bank':'中国建设银行', 'en':'China Construction Bank', 'url':retail.CCB_PAGE},
    'CMB': {'bank':'招商银行', 'en':'China Merchants Bank', 'url':retail.CMB_PAGE},
    'CITIC': {'bank':'中信银行', 'en':'China CITIC Bank', 'url':direct_fx.CITIC_PAGE},
    'CIB': {'bank':'兴业银行', 'en':'Industrial Bank', 'url':direct_fx.CIB_PAGE},
    'HZBANK': {'bank':'杭州银行', 'en':'Bank of Hangzhou', 'url':direct_fx.HZBANK_PAGE},
    'HSBC China': {'bank':'汇丰中国', 'en':'HSBC China', 'url':mainland.HSBC_PAGE},
}
JOBS={'BOC':(official,900),'HSBC China':(mainland.hsbc,1800),**retail.JOBS,**direct_fx.JOBS,
      'Bank comparison':(banks,1800),'History':(history,21600)}
for c in CCY:JOBS['Wise '+c]=(lambda c=c:wise(c),3600)
for b in FEES:JOBS['Fee '+b]=(lambda b=b:tariff(b),86400)
wake=threading.Event()
def refresh(connect,name):
    now=int(time.time())
    try:
        data=JOBS[name][0]()
        if not data:raise ValueError('Empty source')
        payload=json.dumps(data,allow_nan=False)
        with closing(connect()) as db,db:
            db.execute('INSERT OR REPLACE INTO feeds VALUES(?,?,?,?,?)',(name,now,now,payload,''))
            if isinstance(data,list):
                db.executemany('INSERT OR IGNORE INTO ticks VALUES(?,?,?,?,?,?)',[(name,x['bank'],x['c'],x['date'],x['rate'],now) for x in data])
                db.execute('DELETE FROM ticks WHERE seen<?',(now-100*86400,))
    except Exception as e:
        with closing(connect()) as db,db:
            db.execute("INSERT INTO feeds VALUES(?,?,0,'null',?) ON CONFLICT(name) DO UPDATE SET attempted=excluded.attempted,error=excluded.error",(name,now,'HTTP '+str(e.code)+' · provider access denied' if getattr(e,'code',0) in (401,403) else type(e).__name__+' · unavailable or source format changed'))
def refresh_due(connect, now=None, force=False, limit=None):
    now = time.time() if now is None else now
    with closing(connect()) as db:
        previous = {r['name']:r for r in db.execute('SELECT name, attempted, error FROM feeds')}
    due = []
    for name, (_, interval) in JOBS.items():
        old = previous.get(name)
        wait = 300 if force else min(900, interval) if old and old['error'] else interval
        if old and 'provider access denied' in old['error']: wait=max(interval,86400)
        if not old or now - old['attempted'] >= wait:
            due.append(name)
    if limit is not None:
        # Keep the official sell rates current even when a batch of slower
        # references is overdue. Hold one slot for the oldest other source.
        due.sort(key=lambda name: previous[name]["attempted"] if name in previous else 0)
        if limit > 1:
            priority = [name for name in due if name in RETAIL_BANKS][:limit-1]
            due = priority + [name for name in due if name not in priority]
        due = due[:limit]
    with cf.ThreadPoolExecutor(8 if limit else 4) as pool:
        list(pool.map(lambda name:refresh(connect, name), due))
    with closing(connect()) as db, db:
        check_alerts(db, JOBS)
    return due

def loop(connect):
    while True:
        try:
            force = wake.is_set()
            wake.clear()
            refresh_due(connect, force=force)
        except Exception as e:
            print('Market refresh failed',type(e).__name__,flush=True)
        wake.wait(60)
def start(connect):threading.Thread(target=loop,args=(connect,),daemon=True).start()
def wise_quote(c,amount,side):
    import decimal
    if c not in CCY or side not in ('sourceAmount','targetAmount') or not re.fullmatch(r'\d{1,8}(\.\d{1,2})?',str(amount)) or decimal.Decimal(amount)<=0:raise ValueError('Invalid enquiry')
    body=json.dumps({'sourceCurrency':'CNY','targetCurrency':c,side:float(amount)}).encode()
    ctx=ssl.create_default_context()
    if os.path.isfile('/etc/ssl/cert.pem'):ctx.load_verify_locations('/etc/ssl/cert.pem')
    req=urllib.request.Request('https://api.wise.com/2026Q4/quotes',body,{'Content-Type':'application/json','Accept':'application/json'})
    with urllib.request.urlopen(req,context=ctx,timeout=15) as r:j=json.load(r)
    if j['sourceCurrency']!='CNY' or j['targetCurrency']!=c or j['rate']<=0:raise ValueError()
    options=[]
    for a in j['paymentOptions']:
        if a.get('disabled') or a.get('sourceCurrency')!='CNY' or a.get('targetCurrency')!=c:continue
        if abs(float(a[side])-float(amount))>.011:continue
        fee=a.get('price',{}).get('total',{}).get('value',{})
        options.append(dict(method=a.get('payIn','Unknown'),payout=a.get('payOut','Unknown'),pay=a['sourceAmount'],net=a['targetAmount'],fee=fee.get('label','Unknown'),arrival=a.get('estimatedDelivery','Unknown')))
    return dict(options=options,rate=1/j['rate'],created=j.get('createdTime'),expires=j.get('expirationTime'),rateExpiry=j.get('rateExpirationTime'),c=c)

XE='https://www.xe.com/en-us/currencyconverter/convert/?Amount=1&From=USD&To=CNY'
def xe():
    match=re.search(r'<script[^>]*id="__NEXT_DATA__"[^>]*>(.*?)</script>',get(XE),re.S)
    data=json.loads(match[1])['props']['pageProps']['initialRatesData']
    stamp=dt.datetime.fromtimestamp(data['timestamp']/1000,dt.timezone.utc).isoformat()
    r=data['rates']
    return [row('Xe',c,r['CNY']/r[c],stamp,XE,'Mid-market reference only',reference=True) for c in CCY if c in r]
def unionpay():
    today=dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).date()
    for offset in range(4):
        d=today-dt.timedelta(days=offset)
        try:
            data=json.loads(get('https://www.unionpayintl.com/upload/jfimg/'+d.strftime('%Y%m%d')+'.json'))['exchangeRateJson']
            out=[row('UnionPay',a['transCur'],a['rateData'],str(d),'https://www.unionpayintl.com/cn/rate/','Card base rate · issuer fees excluded',reference=True) for a in data if a['baseCur']=='CNY' and a['transCur'] in CCY]
            if out:return out
        except Exception:continue
    return []
JOBS.update({'Xe':(xe,1800),'UnionPay':(unionpay,21600)})

def ecb7():
    import xml.etree.ElementTree as ET
    url='https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml'
    day=ET.fromstring(get(url)).find('.//*[@time]')
    rates={x.get('currency'):float(x.get('rate')) for x in day}
    rates['EUR']=1
    return [row('ECB',c,rates['CNY']/rates[c],day.get('time'),url,'Central bank cross reference',reference=True) for c in CCY if c in rates]

def canada7():
    url='https://www.bankofcanada.ca/valet/observations/group/FX_RATES_DAILY/json?recent=5'
    for day in reversed(json.loads(get(url))['observations']):
        rates={k[2:5]:float(v['v']) for k,v in day.items() if k.startswith('FX') and k.endswith('CAD') and v.get('v')}
        rates['CAD']=1
        if rates.get('CNY'):
            return [row('Bank of Canada',c,rates[c]/rates['CNY'],day['d'],url,'Central bank cross reference',reference=True) for c in CCY if c in rates]
    return []
JOBS.update({'ECB':(ecb7,21600),'Bank of Canada':(canada7,21600)})

BOCHK_URL = 'https://www.bochk.com/whk/rates/exchangeRatesHKD/exchangeRatesHKD-input.action?lang=en'

def bochk_rates():
    page = get(BOCHK_URL)
    headers = [plain(x) for x in re.findall(r'<th>(.*?)</th>', page, re.S)]
    if headers[:3] != ['Currency', 'CustomerSell', 'CustomerBuy']:
        raise ValueError('Rate columns changed')
    stamp = re.search(r'last updated at HK Time:\s*(\d{4}/\d{2}/\d{2} \d{2}:\d{2}:\d{2})', page)
    if not stamp:
        raise ValueError('Missing quote timestamp')
    published = stamp[1].replace('/', '-').replace(' ', 'T') + '+08:00'
    quotes = {}
    for tr in re.findall(r'<tr[^>]*>(.*?)</tr>', page, re.S):
        values = cells(tr)
        if len(values)==3 and all(re.fullmatch(r'[0-9]+(?:\.[0-9]+)?', n) for n in values[1:]):
            quotes[values[0]] = tuple(map(float, values[1:]))
    hkd_per_cny = quotes['CNY'][0]
    quotes['HKD'] = (1, 1)
    return [row('BOC Hong Kong', c, quotes[c][1]/hkd_per_cny, published,
                BOCHK_URL, 'HKD T/T cross · sell CNY, buy destination · excludes fees',
                reference=True) for c in CCY if c in quotes]

JOBS['BOC Hong Kong'] = (bochk_rates, 1800)

MU_SOURCE = 'https://www.bom.mu/markets/foreign-exchange/indicative-exchange-rate'
MU_BANKS = {'abc.png':'ABC Banking Corporation', 'absa_logo_badge_rgb_passion_png.png':'Absa Mauritius',
            'afbl.jpg':'AfrAsia Bank', 'baro.jpg':'Bank of Baroda Mauritius','bankofchina.jpg':'Bank of China Mauritius',
            'bankone_0.jpg':'Bank One Mauritius','patronus.png':'Banque Patronus','bcpm.jpg':'BCP Bank Mauritius'}
MU_CURRENCIES = {'U.S.A':'USD','U.K':'GBP','EMU':'EUR','AUSTRALIA':'AUD','CANADA':'CAD','HONGKONG':'HKD','SINGAPORE':'SGD'}

def mauritius_rates():
    page = get(MU_SOURCE)
    stamp = re.search(r'Date:(\d{2}\.\d{2}\.\d{4})',plain(page))
    if not stamp: raise ValueError('Missing publication date')
    day = dt.datetime.strptime(stamp[1],'%d.%m.%Y').date().isoformat()
    output = []
    for block in re.split(r'<div class="views-row views-row-\d+',page)[1:]:
        logo = re.search(r'/banks/([^"?]+)',block)
        if not logo or logo[1] not in MU_BANKS: continue
        quotes = {}
        for tr in re.findall(r'<tr\b[^>]*>(.*?)</tr>',block,re.S):
            values = {k:plain(v) for k,v in re.findall(r'<td class="(field-[\w-]+)"[^>]*>(.*?)</td>',tr,re.S)}
            quotes[values.get('field-curr-code')] = values
        buy = quotes.get('CHINA',{}).get('field-buy-tt','')
        if not re.fullmatch(r'\d+(?:\.\d+)?',buy) or float(buy)<=0: continue
        for country, currency in MU_CURRENCIES.items():
            sell = quotes.get(country,{}).get('field-sell-ttddtc','')
            if re.fullmatch(r'\d+(?:\.\d+)?',sell) and float(sell)>0:
                output.append(row(MU_BANKS[logo[1]],currency,float(sell)/float(buy),day,MU_SOURCE,
                                  'Mauritius TT cross · indicative · fees unknown',reference=True))
    return output

STRIPE_HK = 'https://stripe.com/en-hk/payments/pricing'
def stripe_fees():
    page = plain(get(STRIPE_HK))
    rules = {}
    for method,label in [('domestic','persuccessfultransactionfordomesticcards'),('alipay','Alipay'),('wechat','WeChatPay')]:
        match = re.search(r'(\d+(?:\.\d+)?)%\+HK\$(\d+(?:\.\d+)?)'+label,page,re.I)
        if not match: raise ValueError('Missing method tariff')
        rules[method] = {'pct':float(match[1]), 'fixed':float(match[2])}
    for name,label in [('international','forinternationalcards'),('conversion','ifcurrencyconversionisrequired')]:
        match = re.search(r'\+(\d+(?:\.\d+)?)%'+label,page,re.I)
        if not match:raise ValueError('Missing card supplement')
        rules[name]=float(match[1])
    return {'rules':rules,'url':STRIPE_HK,'currency':'HKD'}
JOBS.update({'Mauritius retail TT':(mauritius_rates,21600),'Stripe HK merchant':(stripe_fees,86400)})

AIRWALLEX_HK = 'https://www.airwallex.com/hk/pricing'
def airwallex_hk():
    markup = re.sub(r'<(script|style)\b[^>]*>.*?</\1>', '', get(AIRWALLEX_HK), flags=re.S|re.I)
    text = plain(markup)
    patterns = {
        'fx_floor': r'From([\d.]+)%aboveinterbankexchangerates',
        'swift': r'SWIFTtransfersto\d+\+countriesHK\$([\d.]+)[–-]([\d.]+)/transfer\(SHAandOUR\)',
        'domestic': r'DomesticCardsVisa,Mastercard,.{1,100}?([\d]+\.[\d]+)%\+HK\$([\d.]+)',
        'international': r'InternationalCardsVisa,Mastercard,.{1,120}?([\d]+\.[\d]+)%\+HK\$([\d.]+)'
    }
    data={'url':AIRWALLEX_HK}
    for key,pattern in patterns.items():
        match=re.search(pattern,text,re.I)
        if not match:raise ValueError('Tariff structure changed')
        data[key]=[float(v) for v in match.groups()]
    return data
JOBS['Airwallex HK business']=(airwallex_hk,86400)

JOBS['CMU Flywire USD 10000']=(lambda:mainland.cmu_quote('10000'),1800)
