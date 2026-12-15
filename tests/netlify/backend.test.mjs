import assert from 'node:assert/strict'
import test from 'node:test'
import { runWithDatabase } from '../../netlify/lib/backend.mjs'

test('SQLite changes persist and concurrent saves keep the workspace revision consistent', async () => {
  let snapshot
  let version = 0
  const store = {
    async getWithMetadata() {
      return snapshot ? { data: snapshot, etag: String(version) } : null
    },
    async set(_key, blob, conditions) {
      const data = await blob.arrayBuffer()
      if (snapshot ? conditions.onlyIfMatch !== String(version) : !conditions.onlyIfNew) {
        return { modified: false }
      }
      snapshot = data
      return { modified: true, etag: String(++version) }
    },
  }

  function request(operation, body = {}, token = '') {
    return runWithDatabase(store, {
      path: '/api/' + operation,
      body: JSON.stringify(body),
      cookie: 'sr7=' + token,
    }, 'studyremit.netlify.app')
  }

  const password = 'Fictional deployment test'
  const accounts = await Promise.all([
    request('register', { name: 'fixture01', password }),
    request('register', { name: 'fixture02', password }),
  ])
  assert.deepEqual(accounts.map(result => result.status), [200, 200])
  assert.notEqual(accounts[0].cookie, accounts[1].cookie)
  assert.equal((await request('state', {}, accounts[1].cookie)).data.name, 'fixture02')

  const { data: state } = await request('state', {}, accounts[0].cookie)
  assert.equal(state.admin, 0)
  const check = { actor: state.name, schoolId: 'hku', campusId: 'main', currency: 'HKD', amount: '9500' }
  const lookup = await request('schoolQuote', check, accounts[0].cookie)
  assert.equal(lookup.status, 200)
  assert.equal(lookup.data.mode, 'manual')
  assert.equal(lookup.data.amount, 950000)
  assert.deepEqual(lookup.data.channels, ['Alipay','WeChat Pay'])
  const markets = await request('markets', { actor:state.name }, accounts[0].cookie)
  assert.equal(markets.status, 200)
  const { bankSources } = markets.data
  for (const id of ['CMB','CCB','CITIC','CIB','HZBANK','BOC','HSBC China']) {
    assert.equal(bankSources[id].automatic, true)
    assert.equal(new URL(bankSources[id].url).protocol, 'https:')
  }
  assert.equal(bankSources.ICBC.automatic, false)
  assert.equal(bankSources.ABC.automatic, false)
  assert.equal(bankSources['Bank comparison'], undefined)
  assert.equal((await request('schoolQuote', check, accounts[1].cookie)).status, 409)
  assert.equal((await request('schoolQuote', check)).status, 401)
  const data = {
    schoolId: 'hku', schoolKey: 'The University of Hong Kong', campusId: 'main', ccy: 'HKD',
    programName: 'Master of Finance', programId: 'hku-232fad1750',
    today: '2026-12-08', due: '2026-12-18', h: '', amount: 1000, paid: 0, b: 1000,
    single: 1000, daily: 1000, post: 2, pad: 1, wire: '', checks: [],
    a0: true, a1: true, a2: false, split: true, cut: false, budget: false,
  }
  const updates = await Promise.all(['First edit', 'Second edit'].map(name =>
    request('save', {
      actor: state.name,
      rev: state.rev,
      book: { id: 0, list: [{ name, data }] },
    }, accounts[0].cookie),
  ))
  assert.deepEqual(updates.map(result => result.status).sort(), [200, 409])
  const winner = updates.findIndex(result => result.status === 200)

  await request('logout', { actor: state.name }, accounts[0].cookie)
  assert.equal((await request('state', {}, accounts[0].cookie)).status, 401)
  const session = await request('login', { name: state.name, password })
  assert.equal(session.status, 200)
  const persisted = await request('state', {}, session.cookie)
  assert.equal(persisted.data.rev, state.rev + 1)
  assert.equal(persisted.data.book.list[0].name, ['First edit', 'Second edit'][winner])
  assert.deepEqual(persisted.data.book.list[0].data, data)

  const other = await request('login', { name: state.name, password })
  const changed = await request('changePassword', {
    actor: state.name, currentPassword: password, newPassword: password + '-new',
  }, session.cookie)
  assert.equal(changed.status, 200)
  assert.notEqual(changed.cookie, session.cookie)
  assert.equal((await request('state', {}, other.cookie)).status, 401)
  assert.deepEqual((await request('state', {}, changed.cookie)).data.book, persisted.data.book)
})
