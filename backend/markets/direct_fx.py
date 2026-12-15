"""Official foreign currency selling rates from mainland banks."""
import datetime as dt
import json
import re
import urllib.request


CITIC_PAGE = 'https://www.citicbank.com/common/financialnews/news/202408/t20240829_3716.html'
CITIC_DATA = 'https://etrade.citicbank.com/portalweb/cms/getForeignExchRate.htm'
CIB_PAGE = 'https://personalbank.cib.com.cn/pers/main/pubinfo/ifxQuotationQuery.do'
CIB_DATA = (
    'https://personalbank.cib.com.cn/pers/main/pubinfo/ifxQuotationQuery/list'
    '?dataSet.rows=80&dataSet.page=1&dataSet.sidx=&dataSet.sord=asc'
)
HZBANK_PAGE = 'https://www.hzbank.com.cn/hzyh/gjyw/bjfw24/whpj/index.html'


def _stamp(day, clock):
    published = dt.datetime.strptime(f'{day} {clock}', '%Y年%m月%d日 %H:%M:%S')
    return published.isoformat() + '+08:00'


def _sell(buy, sell, unit):
    # These tables quote CNY per 100 units. Never substitute a cash rate.
    if float(unit) != 100 or not 0 < float(buy) <= float(sell):
        raise ValueError('Unexpected quotation unit or spread')
    return float(sell) / 100


def citic():
    from . import market

    payload = json.loads(market.get(CITIC_DATA))
    if payload.get('retCode') != 'AAAAAAA':
        raise ValueError('CITIC rate query failed')
    quotes = []
    for item in payload['content']['resultList']:
        currency = market.CN.get(item['curName'])
        if currency:
            rate = _sell(item['cstexcBuyPrice'], item['cstexcSellPrice'], 100)
            stamp = _stamp(item['quotePriceDate'], item['quotePriceTime'])
            quotes.append(market.row('中信银行', currency, rate, stamp, CITIC_PAGE,
                                     'CITIC · official TT sell'))
    return quotes


def cib():
    from . import market

    # The public table loads its rows in a second request in the same anonymous
    # session. This opener and its cookies live only for this one refresh.
    session = urllib.request.build_opener(
        urllib.request.HTTPSHandler(context=market.ssl_context()),
        urllib.request.HTTPCookieProcessor(),
    )
    session.addheaders = [('User-Agent', 'StudyRemit/5 educational rate monitor')]
    timeout = min(6, market.HTTP_TIMEOUT)
    with session.open(CIB_PAGE, timeout=timeout) as response:
        page = response.read(500000).decode('utf-8')
    date = re.search(r'日期：\s*(\d{4}年\d{1,2}月\d{1,2}日)\s+星期.\s+(\d{2}:\d{2}:\d{2})', page)
    columns = re.search(r'colModel:\s*\[(.*?)\]', page, re.S)
    fields = re.findall(r"name:\s*'([^']+)'", columns[1]) if columns else []
    if not date or fields[:5] != ['currencyName', 'currencyCode', 'currUnit', 'ifxBuyPrice', 'ifxSalePrice']:
        raise ValueError('Industrial Bank timestamp or columns missing')
    stamp = _stamp(*date.groups())
    with session.open(CIB_DATA, timeout=timeout) as response:
        payload = json.loads(response.read(500000))
    quotes = []
    for item in payload['rows']:
        name, currency, unit, buy, sell = item['cell'][:5]
        if currency in market.CCY and market.CN.get(name) == currency:
            quotes.append(market.row('兴业银行', currency, _sell(buy, sell, unit),
                                     stamp, CIB_PAGE, 'CIB · official TT sell'))
    return quotes


def hzbank():
    from . import market

    # The published table includes disabled cells inside HTML comments.
    page = re.sub(r'<!--.*?-->', '', market.get(HZBANK_PAGE), flags=re.S)
    table = re.search(r'<table\b[^>]*class="whpj"[^>]*>(.*?)</table>', page, re.S)
    if not table:
        raise ValueError('Missing Bank of Hangzhou table')
    headings = re.findall(r'<th\b[^>]*>(.*?)</th>', table[1], re.S)
    if list(map(market.plain, headings)) != ['货币种类', '交易币单位', '基本币', '银行买入价', '银行卖出价', '更新日期']:
        raise ValueError('Bank of Hangzhou rate columns changed')
    quotes = []
    for tr in re.findall(r'<tr\b[^>]*>(.*?)</tr>', table[1], re.S):
        cells = market.cells(tr)
        if len(cells) != 6 or cells[2] != '人民币':
            continue
        currency = cells[0][-3:]
        if currency in market.CCY:
            stamp = dt.datetime.strptime(cells[5], '%Y-%m-%d%H:%M:%S').isoformat() + '+08:00'
            quotes.append(market.row('杭州银行', currency, _sell(cells[3], cells[4], cells[1]),
                                     stamp, HZBANK_PAGE, 'Bank of Hangzhou · official sell'))
    return quotes


JOBS = {'CITIC': (citic, 900), 'CIB': (cib, 900), 'HZBANK': (hzbank, 900)}
