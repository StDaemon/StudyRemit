"""Offline integrity checks for the public catalogue and trusted quote dispatch."""
import json
import re
import unittest
from unittest.mock import patch
from urllib.parse import urlsplit

from backend import server
from backend.config import PROJECT_ROOT
from backend.markets import enquiries


CATALOG = PROJECT_ROOT / 'data/catalog'


def read(name):
    return json.loads((CATALOG / name).read_text(encoding='utf-8'))


class CatalogTest(unittest.TestCase):
    def check_link(self, url):
        parts = urlsplit(url)
        self.assertEqual(parts.scheme, 'https', url)
        self.assertTrue(parts.hostname and not parts.username and not parts.password, url)

    def test_campus_and_policy_coverage(self):
        sources = read('sources.json')
        schools = read('universities.json')
        ids = {s['schoolId'] for s in schools}
        self.assertEqual(len(schools), len(ids))
        self.assertEqual(len(ids), sources['universityCount'])
        self.assertEqual(ids, set(enquiries.POLICIES))
        self.assertEqual(ids, {p.stem for p in (CATALOG / 'programs').glob('*.json')})
        self.assertEqual({s['schoolId'] for s in schools if s['rank'] == 100}, {'purdue', 'ucd'})
        for s in schools:
            key = s['schoolId']
            self.assertRegex(key, r'^[a-z0-9-]+$')
            self.assertTrue(s['zh'] and s['name'] and s['city'] and s['country'])
            self.assertTrue(1 <= s['rank'] <= sources['maxRank'])
            self.check_link(s['home'])
            policy = enquiries.POLICIES[key]
            self.check_link(policy['url'])
            for field in ('campusId', 'currency'):
                self.assertEqual(policy[field], s[field], key)
            self.assertTrue(not policy['exclusive'] or policy['channels'], key)
            self.assertTrue('provider' not in policy or key == 'cmu')

    def test_channel_choices_match_school_policy(self):
        for key, policy in enquiries.POLICIES.items():
            channels = policy['channels']
            self.assertEqual(len(channels), len(set(channels)), key)
            self.assertTrue(all(name.strip() and len(name) <= 64 for name in channels), key)
        self.assertEqual(enquiries.POLICIES['mcgill']['channels'], ['Convera', 'PayMyTuition'])
        self.assertTrue(enquiries.POLICIES['mcgill']['exclusive'])
        self.assertIn('UnionPay App', enquiries.POLICIES['hkust']['channels'])
        self.assertIn('EasyTransfer', enquiries.POLICIES['nottingham']['channels'])

    def test_programmes_and_source_links(self):
        ids = set()
        for key in enquiries.POLICIES:
            path = f'programs/{key}.json'
            self.assertEqual(server.STATIC_ASSETS['catalog/' + path], 'application/json')
            rows = read(path)
            self.assertTrue(rows, key)
            for row in rows:
                self.assertTrue(row['id'] and row['id'] not in ids, row)
                ids.add(row['id'])
                self.assertTrue(0 < len(row['name'].strip()) <= 600, row)
                self.assertFalse(re.search('<[^>]+>', row['name']), row)
                self.assertIn(row['level'], ('bachelor','master','phd','other'))
                self.check_link(row['url'])
        self.assertNotIn('catalog/../study.sqlite', server.STATIC_ASSETS)

    @patch.object(enquiries, 'cmu_quote')
    def test_quote_dispatch_is_bound_to_the_published_recipient(self, cmu):
        request = dict(schoolId='cmu', campusId='pittsburgh', currency='USD', amount='1234.50')
        for wrong in [dict(schoolId='unknown'), dict(campusId='doha'), dict(currency='SGD'),
                      dict(amount='0.001'), dict(schoolId={})]:
            with self.assertRaises(ValueError):
                enquiries.school_quote(None, {**request, **wrong})
        manual = enquiries.school_quote(None, dict(
            schoolId='sydney', campusId='main', currency='AUD', amount='1000.55', url='https://example.org/'
        ))
        self.assertEqual(manual['mode'], 'manual')
        self.assertEqual(manual['amount'], 100055)
        self.assertEqual(manual['options'], [])
        self.assertIn('Flywire', manual['channels'])
        self.assertEqual(urlsplit(manual['url']).hostname, 'www.sydney.edu.au')
        cmu.assert_not_called()
        self.assertIs(enquiries.school_quote(None, request), cmu.return_value)
        cmu.assert_called_once_with(None, '1234.50')
