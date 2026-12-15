import json
import unittest
from unittest.mock import patch

from backend.markets import market, retail


CMB_ROW = {
    'ccyNbr': '港币', 'rthBid': '85.287', 'rthOfr': '85.629', 'rtcOfr': '86.000',
    'ratDat': '2026年12月15日', 'ratTim': '02:52:10',
}
CCB_TABLE = """<ReferencePriceSettlements>
    <ExRt_Ctlg_ID>11100102</ExRt_Ctlg_ID>
    <ReferencePriceSettlement>
        <Ofrd_Ccy_CcyCd>036</Ofrd_Ccy_CcyCd><Ofr_Ccy_CcyCd>156</Ofr_Ccy_CcyCd>
        <BidRateOfCcy>4.3101</BidRateOfCcy><OfrRateOfCcy>4.3403</OfrRateOfCcy>
        <OfrRateOfCash>4.3526</OfrRateOfCash>
        <LstPr_Dt>20261215</LstPr_Dt><LstPr_Tm>024808</LstPr_Tm>
    </ReferencePriceSettlement>
</ReferencePriceSettlements>"""


class RetailRates(unittest.TestCase):
    def test_cmb_tt_sell_per_hundred(self):
        payload = {'returnCode': 'SUC0000', 'body': [
            CMB_ROW, dict(CMB_ROW, ccyNbr='日元'), dict(CMB_ROW, ccyNbr='美元', rthOfr='--'),
        ]}
        with patch.object(market, 'get', return_value=json.dumps(payload)) as fetch:
            quote, = retail.cmb()
        fetch.assert_called_once_with(retail.CMB_API)
        self.assertEqual((quote['bank'], quote['c'], quote['rate']), ('招商银行', 'HKD', 0.85629))
        self.assertEqual(quote['date'], '2026-12-15T02:52:10+08:00')
        self.assertEqual(quote['url'], retail.CMB_PAGE)

    def test_cmb_rejects_failure_invalid_time_spread_and_units(self):
        for code, changes in [('ERR', {}), ('SUC0000', {'ratTim': '25:00:00'}),
                              ('SUC0000', {'rthBid': '88'}), ('SUC0000', {'rthBid': '0.85', 'rthOfr': '0.86'})]:
            payload = {'returnCode': code, 'body': [dict(CMB_ROW, **changes)]}
            with self.subTest(changes=changes), patch.object(market, 'get', return_value=json.dumps(payload)):
                with self.assertRaises(ValueError):
                    retail.cmb()

    def test_ccb_tt_sell_per_unit(self):
        with patch.object(market, 'get', return_value=CCB_TABLE) as fetch:
            quote, = retail.ccb()
        fetch.assert_called_once_with(retail.CCB_API)
        self.assertEqual((quote['bank'], quote['c'], quote['rate']), ('中国建设银行', 'AUD', 4.3403))
        self.assertEqual(quote['date'], '2026-12-15T02:48:08+08:00')
        self.assertEqual(quote['url'], retail.CCB_PAGE)

    def test_ccb_rejects_unknown_table_pair_units_and_malformed_fields(self):
        for old, new in [('11100102', '11100109'), ('156', '840'), ('4.3403', '434.03'),
                         ('024808', '0248'), ('20261215', '20261232'), ('OfrRateOfCcy', 'Other')]:
            with self.subTest(field=old), patch.object(market, 'get', return_value=CCB_TABLE.replace(old, new)):
                with self.assertRaises(ValueError):
                    retail.ccb()
