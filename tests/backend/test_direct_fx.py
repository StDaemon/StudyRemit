import io
import json
import unittest
from unittest.mock import patch

from backend.markets import direct_fx, market


CIB_PAGE = """日期： 2026年12月15日 星期二 02:10:20
colModel:[
    {name:'currencyName'}, {name:'currencyCode'}, {name:'currUnit'},
    {name:'ifxBuyPrice'}, {name:'ifxSalePrice'}, {name:'cashBuyPrice'}, {name:'cashSalePrice'}
]"""
CIB_CELL = ['美元', 'USD', '100.00', '666.00', '671.14', '661.02', '671.01']
CITIC_ROW = dict(curName='美元', quotePriceDate='2026年12月15日', quotePriceTime='02:10:20',
                 cstexcBuyPrice='668.26', cstexcSellPrice='671.53')
HZBANK_PAGE = """<table class="whpj">
<tr><th>货币种类</th><th>交易币单位</th><th>基本币</th>
    <th>银行买入价</th><th>银行卖出价</th><th>更新日期</th></tr>
<tr><td>港币HKD</td><td>100</td><td>人民币</td>
    <td>85.20900</td><!--<td>85.20900</td>--><td>85.73600</td>
    <!--<td>Unused</td>--><td>2026-12-15 02:53:28</td></tr>
</table>"""


class DirectRates(unittest.TestCase):
    def citic(self, *items, code='AAAAAAA'):
        body = dict(retCode=code, content=dict(resultList=items))
        with patch.object(market, 'get', return_value=json.dumps(body)) as get:
            rows = direct_fx.citic()
            get.assert_called_once_with(direct_fx.CITIC_DATA)
            return rows

    def cib(self, *cells, page=CIB_PAGE):
        body = dict(rows=[dict(cell=cell) for cell in cells])
        with patch.object(direct_fx.urllib.request, 'build_opener') as opener:
            session = opener.return_value
            session.open.side_effect = [
                io.BytesIO(page.encode()), io.BytesIO(json.dumps(body).encode()),
            ]
            rows = direct_fx.cib()
            self.assertEqual([call.args[0] for call in session.open.call_args_list],
                             [direct_fx.CIB_PAGE, direct_fx.CIB_DATA])
            return rows

    def test_citic_uses_per_currency_customer_buying_cost_and_timestamp(self):
        usd, hkd = self.citic(CITIC_ROW, dict(CITIC_ROW, curName='日元'),
                              dict(CITIC_ROW, curName='港币', quotePriceTime='02:11:03',
                                   cstexcSellPrice='85.668', cstexcBuyPrice='85.283'))
        self.assertEqual((usd['bank'], usd['c'], usd['rate']), ('中信银行', 'USD', 6.7153))
        self.assertEqual(usd['date'], '2026-12-15T02:10:20+08:00')
        self.assertEqual(usd['url'], direct_fx.CITIC_PAGE)
        self.assertEqual((hkd['c'], hkd['rate'], hkd['date']),
                         ('HKD', 0.85668, '2026-12-15T02:11:03+08:00'))

    def test_citic_does_not_rank_invalid_quotes(self):
        with self.assertRaises(ValueError):
            self.citic(CITIC_ROW, code='FAIL')
        for changes in [dict(quotePriceTime='27:14:00'), dict(cstexcSellPrice='660'),
                        dict(cstexcSellPrice='NaN'), dict(cstexcSellPrice='0')]:
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                self.citic(dict(CITIC_ROW, **changes))

    def test_cib_uses_fx_sell_column_and_matching_currency(self):
        usd, = self.cib(CIB_CELL, ['欧元', *CIB_CELL[1:]], ['日元', 'JPY', *CIB_CELL[2:]])
        self.assertEqual((usd['bank'], usd['c'], usd['rate']), ('兴业银行', 'USD', 6.7114))
        self.assertEqual(usd['date'], '2026-12-15T02:10:20+08:00')
        self.assertEqual(usd['url'], direct_fx.CIB_PAGE)

    def test_cib_rejects_unit_changes_or_unrecognised_table(self):
        with self.assertRaises(ValueError):
            self.cib(['美元', 'USD', '1.00', *CIB_CELL[3:]])
        for page in [CIB_PAGE.replace('ifxSalePrice', 'cashSalePrice'),
                     CIB_PAGE.replace('02:10:20', '')]:
            with self.subTest(page=page), self.assertRaises(ValueError):
                self.cib(CIB_CELL, page=page)

    def test_hzbank_ignores_hidden_columns_and_requires_cny(self):
        with patch.object(market, 'get', return_value=HZBANK_PAGE):
            hkd, = direct_fx.hzbank()
            self.assertEqual((hkd['bank'], hkd['c'], hkd['rate']), ('杭州银行', 'HKD', 0.85736))
            self.assertEqual(hkd['date'], '2026-12-15T02:53:28+08:00')
            self.assertEqual(hkd['url'], direct_fx.HZBANK_PAGE)
        with patch.object(market, 'get', return_value=HZBANK_PAGE.replace('人民币', '美元')):
            self.assertEqual(direct_fx.hzbank(), [])

    def test_hzbank_does_not_fallback_to_another_price_or_unit(self):
        for page in [HZBANK_PAGE.replace('银行卖出价', '现钞卖出价'),
                     HZBANK_PAGE.replace('100', '1')]:
            with patch.object(market, 'get', return_value=page), self.assertRaises(ValueError):
                direct_fx.hzbank()
