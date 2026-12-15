const assert = require('node:assert/strict')
const { test } = require('node:test')
const { solve, detailed } = require('../../frontend/js/planning/calculator')

test('account fields match the Python rules and distinguish confirmation from sign-in', async () => {
  const { validateCredentials } = await import('../../frontend/src/account.mjs')
  const password = 'a'.repeat(10)
  assert.equal(validateCredentials(' test-user_1.2 ', password), '')
  assert.equal(validateCredentials('mail@address', password), 'name')
  assert.equal(validateCredentials('test', password, ''), 'match')
  assert.equal(validateCredentials('test', password, password), '')
  assert.equal(validateCredentials('test', '🔒'.repeat(9)), 'password')
  assert.equal(validateCredentials('test', 'a'.repeat(129)), 'password')
})

test('cost and delivery differences are independent of selection and speed order', async () => {
  const { compareRoutes, money, missingField } = await import('../../frontend/src/routes.mjs')
  const first = { q: { name: 'A' }, cost: 17274000, net: 2400000, soon:'2026-12-17' }
  const second = { q: { name: 'B' }, cost: 17328000, net: 2400000, soon:'2026-12-15' }
  const invalid = { q: { name: 'C' }, cost: 1, reason: 'Unknown deduction' }
  const model = { v: first, ok: [second, first], all: [invalid, first, second] }
  const result = compareRoutes(model, false, 'time')
  assert.deepEqual(result.rows.map(r => [r.key,r.delta,r.selected]), [['B',54000,false],['A',0,true]])
  assert.deepEqual(result.excluded,[invalid])
  assert.equal(compareRoutes(model, false, 'value').rows[0].route, first)
  first.net = 1000000
  second.net = 986944
  assert.equal(compareRoutes(model, true, 'value').rows[1].delta,13056)
  assert.equal(money(null),'—')
  assert.equal(money(0),'0.00')
  assert.equal(missingField({schoolKey:'A',amount:1,due:'2027-01-05',single:0},false),'lsingle')
})

test('unspendable cents never add a phantom transfer day to a budget', () => {
  const p = { budget:true, accept:true, single:2000000, daily:2000000, split:false, amount:7106000,
    h:[], today:'2026-12-08', due:'2026-12-18', post:2, pad:1 }
  const q = {r:72000,f:0,t:1,d:0,mode:'SHA',bp:0,min:0,max:1e12,mid:0,recv:0}
  for (const route of [detailed(p,q), solve({...p,daily:986944},q)]) {
    assert.equal(route.net,986944)
    assert.equal(route.left,3)
    assert.equal(route.rows.length,1)
    assert.equal(route.soon,'2026-12-11')
    assert.equal(route.start,'2026-12-14')
    assert.equal(route.rows[0].credit,'2026-12-17')
  }
})
