"""Read-only tuition enquiries and public mainland bank observations."""
import datetime as dt
import json
import re
import ssl
import time
import urllib.request
from decimal import Decimal
from pathlib import Path

HSBC_PAGE='https://www.services.cn-banking.hsbc.com.cn/PublicContent/common/rate/zh/exchange-rates.html'
HSBC_API='https://www.services.cn-banking.hsbc.com.cn/mobile/channel/digital-proxy/cnyTransfer/ratesInfo/remittanceRate'
CMU_PAGE='https://www.cmu.edu/sfs/billing/payments/flywire/'
CMU_PORTAL='https://www.flywire.com/pay/cmu'
OFFERS='https://payment.flywire.com/payex/offers'

def hsbc():
    from . import market
    body=json.loads(market.get(HSBC_API))
    if body.get('responseCode')!='000':raise ValueError('Bank source unavailable')
    data=body['data']
    return [market.row('汇丰中国',r['exchangeRateCurrency'],1/float(r['transferSellingRate']),
                       data['lastUpdateDate'],HSBC_PAGE,'HSBC China · official TT sell')
            for r in data['counterForRepeatingBlock'] if r['exchangeRateCurrency'] in market.CCY]

def tuition_cents(value):
    if not re.fullmatch(r'\d{1,7}(\.\d{1,2})?',str(value)):
        raise ValueError('Invalid tuition amount')
    cents=int(Decimal(str(value))*100)
    if cents<=0:raise ValueError('Tuition must be positive')
    return cents

def parse_offers(body, cents, now):
    choices=[]
    for item in body['single']:
        pay=item['price']; receive=item['purchase']
        if pay['currency']['code']!='CNY' or receive['currency']['code']!='USD':continue
        if any(x['currency']['subunit_to_unit']!=100 for x in (pay,receive)):continue
        if type(receive['value'])!=int or receive['value']!=cents or type(pay['value'])!=int or pay['value']<=0:continue
        expiry=item.get('frozen_expires_at')
        if not expiry or dt.datetime.fromisoformat(expiry.replace('Z','+00:00')).timestamp()<=now:continue
        rate=item.get('exchange_rate')
        choices.append(dict(method=str(item['name']),pay=pay['value'],net=cents,
                            rate=round(1/rate,8) if isinstance(rate,(int,float)) and rate>0 else None,
                            effective=round(pay['value']/cents,8),fee='0' if item.get('fees')==0 else None,
                            expiry=expiry))
    if not choices:raise ValueError('No valid amount-matched CNY offer')
    return dict(recipient='CMU',country='CN',currency='USD',amount=cents,observed=int(now),
                options=sorted(choices,key=lambda x:x['pay']),url=CMU_PORTAL)

def cmu_quote(value):
    cents=tuition_cents(value)
    req=urllib.request.Request(OFFERS,json.dumps({'amount':cents,'country':'CN','recipient':'CMU','locale':'en'}).encode(),
          headers={'Content-Type':'application/json','Accept':'application/json'})
    ctx=ssl.create_default_context()
    if Path('/etc/ssl/cert.pem').is_file():ctx.load_verify_locations('/etc/ssl/cert.pem')
    with urllib.request.urlopen(req,timeout=18,context=ctx) as response:
        body=json.loads(response.read(2000000))
    return parse_offers(body,cents,time.time())
