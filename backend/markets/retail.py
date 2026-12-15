"""Mainland personal FX rates. No customer or invoice data enter these requests."""

import datetime as dt
import json
import re
import xml.etree.ElementTree as ET


CMB_PAGE = 'https://fx.cmbchina.com/hq/'
CMB_API = 'https://fx.cmbchina.com/api/v1/fx/rate'
CCB_PAGE = 'https://www.ccb.com/cn/forex/indexv3.html'
CCB_API = 'https://www.ccb.com/cn/home/news/jshckpj_new.xml'
CCB_CURRENCIES = {
    '840': 'USD', '826': 'GBP', '978': 'EUR', '036': 'AUD',
    '124': 'CAD', '344': 'HKD', '702': 'SGD',
}


def _rates(source, bank, page, units, date_format, records):
    from . import market

    rows = []
    for currency, buy, sell, day, clock in records:
        if currency not in market.CCY or not all(re.fullmatch(r'\d+(?:\.\d+)?', str(v)) for v in (buy, sell)):
            continue
        if not 0 < float(buy) <= float(sell):
            continue
        try:
            if source == 'CCB' and not re.fullmatch(r'\d{8} \d{6}', f'{day} {clock}'):
                continue
            stamp = dt.datetime.strptime(f'{day} {clock}', date_format)
            rows.append(market.row(bank, currency, float(sell) / units,
                                   stamp.isoformat() + '+08:00', page, source + ' · official TT sell'))
        except ValueError:
            # A single missing publication time or out-of-range rate need not
            # suppress other currencies from the same bank.
            continue
    if not rows:
        raise ValueError('No valid ' + source + ' sell rates')
    return rows


def cmb():
    from . import market

    data = json.loads(market.get(CMB_API))
    if data.get('returnCode') != 'SUC0000':
        raise ValueError('CMB rates unavailable')
    # rthOfr is the bank's TT sell price per 100 units. rtcOfr is cash.
    return _rates('CMB', '招商银行', CMB_PAGE, 100, '%Y年%m月%d日 %H:%M:%S', (
        (market.CN.get(row.get('ccyNbr')), row.get('rthBid'), row.get('rthOfr'),
         row.get('ratDat'), row.get('ratTim'))
        for row in data['body']
    ))


def ccb():
    from . import market

    root = ET.fromstring(market.get(CCB_API))
    # CCB publishes personal spot settlement (11100102) directly per unit,
    # with CNY as the quote currency (156). Exclude other currency pairs.
    if root.tag != 'ReferencePriceSettlements' or root.findtext('ExRt_Ctlg_ID') != '11100102':
        raise ValueError('Unexpected CCB rate table')
    return _rates('CCB', '中国建设银行', CCB_PAGE, 1, '%Y%m%d %H%M%S', (
        (CCB_CURRENCIES.get(row.findtext('Ofrd_Ccy_CcyCd')), row.findtext('BidRateOfCcy'),
         row.findtext('OfrRateOfCcy'), row.findtext('LstPr_Dt'), row.findtext('LstPr_Tm'))
        for row in root.findall('ReferencePriceSettlement')
        if row.findtext('Ofr_Ccy_CcyCd') == '156'
    ))


JOBS = {'CCB': (ccb, 900), 'CMB': (cmb, 900)}
