import datetime
import json
import unittest
from unittest.mock import patch
from backend.markets import mainland, market
from backend.services import CMU_SAMPLES_PATH

class MainlandQuotes(unittest.TestCase):
    def test_supported_amounts(self):
        for value in ['0','1e4','12.345','-1','10000000','nan',None]:
            with self.assertRaises(ValueError):mainland.tuition_cents(value)
        self.assertEqual(mainland.tuition_cents('10000.01'),1000001)

    def test_provider_units_currency_and_expiry(self):
        simple=lambda val,c:{'value':val,'currency':{'code':c,'subunit_to_unit':100}}
        base={'name':'test','price':simple(6784100,'CNY'),'purchase':simple(1000000,'USD'),
              'fees':0,'exchange_rate':0.15,'frozen_expires_at':'2026-12-11T20:00:00Z'}
        now=datetime.datetime(2026,12,11,19,tzinfo=datetime.timezone.utc).timestamp()
        invalid=[dict(base,price=simple(1,'EUR')),dict(base,purchase=simple(10000,'USD')),
                 dict(base,frozen_expires_at='2026-12-11T18:00:00Z')]
        result=mainland.parse_offers({'single':[base,*invalid]},1000000,now)
        self.assertEqual(len(result['options']),1)
        self.assertEqual(result['options'][0]['effective'],6.7841)
        with self.assertRaises(ValueError):mainland.parse_offers({'single':invalid},1000000,now)

    def test_real_sample_sanitized(self):
        examples=json.loads(CMU_SAMPLES_PATH.read_text(encoding='utf-8'))
        self.assertEqual([x['amount'] for x in examples],[10000,1000000])
        for sample in examples:
            self.assertTrue(sample['archive'])
            self.assertTrue(all(x['net']==sample['amount'] for x in sample['options']))
            self.assertNotIn('frozen_id',str(sample))
        self.assertNotEqual(examples[0]['options'][0]['effective'],examples[1]['options'][0]['effective'])

    def test_hsbc_sell_direction(self):
        body={'responseCode':'000','data':{'lastUpdateDate':'2026-12-11','counterForRepeatingBlock':[
              {'exchangeRateCurrency':'USD','transferSellingRate':'0.15','transferBuyingRate':'0.16'},
              {'exchangeRateCurrency':'JPY','transferSellingRate':'22'}]}}
        with patch.object(market,'get',return_value=json.dumps(body)):
            rows=mainland.hsbc()
        self.assertEqual(len(rows),1)
        self.assertAlmostEqual(rows[0]['rate'],1/.15)
