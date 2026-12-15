const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

const source = fs.readFileSync(require.resolve('../../frontend/js/planning/quotes'), 'utf8')
const context = vm.createContext({ URL, pages: {} })
vm.runInContext(source.slice(0, source.indexOf('const profileFields=')), context)

const now = Date.parse('2027-01-03T12:00Z')
const task = { schoolKey: 'Northlake', offers: [{ name: 'Wire' }] }
const quote = {
  name: 'Wire', school: 'Northlake', rate: '7.15', days: '2', cutoff: '15:00',
  stamp: '2027-01-03T11:00Z', expiry: '2027-01-03T13:00Z', validUntil: '',
  source: 'https://example.org/quote', mode: 'SHA', fixed: '0', pct: '0',
  floor: '0', ceiling: '', mid: '5', midMax: '20', recv: '0', recvMax: '',
  bounds: true, eligible: true, available: true,
}
const check = (edits, step = 2) => context.quoteProblem({ ...quote, ...edits }, step, task, 0, now)

assert.equal(check({}), null)
assert.equal(check({ mid: '', recv: '' }, 0), null)
assert.equal(context.quoteProblem(quote, 0, task, -1, now)[0], 'name')
assert.equal(context.quoteProblem(quote, 2, task, 0, Date.parse(quote.expiry))[0], 'expiry')
for (const [field, value] of Object.entries({
  name: 'Bank<>', school: 'Wrong', rate: '7.00002', days: '1.5', cutoff: '25:00',
  source: 'http://example.org', feeSource: 'javascript:void(0)', stamp: '2027-01-03T12:01Z',
  expiry: '', validUntil: '2027-01-03T11:59Z', benchmark: '0', fixed: '', pct: '20.01',
  floor: '', mid: '', recv: '', midMax: '4.99', recvMax: '-1',
  mode: 'unknown', bounds: false, eligible: false, available: false,
})) {
  assert.equal(check({ [field]: value })[0], field)
}
assert.equal(check({ floor: '12', ceiling: '11' })[0], 'ceiling')
assert.equal(context.wireModel(quote, true).mid, 2000)
assert.equal(context.wireModel(quote, false).mid, 500)
