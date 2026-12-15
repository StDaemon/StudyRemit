const formatter = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const money = cents => Number.isFinite(cents) ? formatter.format(cents / 100) : '—'
export const routeKey = route => route.ticketId || (route.exactPortal ? 'cmu:' + route.optionIndex : route.q.name)
export const credit = route => route.rows.at(-1).credit
const paymentNames = new Map([
  ['Alipay','支付宝'],['WeChat Pay','微信支付'],['UnionPay App','云闪付'],['HSBC','汇丰银行'],
])
export const providerLabel = (name, zh) => zh ? paymentNames.get(name) || name : name
export function ticketLabel(ticket, model) {
  if (!ticket?.provider) return ticket?.name
  const name = model.zh ? providerLabel(ticket.provider,true)
    : model.bankSources.find(bank=>bank.bank===ticket.provider)?.en || ticket.provider
  return [name,ticket.method].filter(Boolean).join(' · ')
}
export const paymentTarget = task => task.budget ? Math.round(+task.b*100) :
  Math.max(0,Math.round(+task.amount*100)-Math.round(+task.paid*100))

// Feeds use up to eight decimals in CNY per unit of foreign currency.
// Purchase amounts round to cents; a fixed budget can never be exceeded.
export function bankEstimates(banks, ccy, target, budget) {
  if (!Number.isSafeInteger(target) || target<=0) return []
  const scale=100000000n, cents=BigInt(target)
  const rows = (banks||[]).filter(row=>row.c===ccy && Number.isFinite(row.rate) && row.rate>=0.00000001 &&
    row.bank && Number.isFinite(Date.parse(row.date)) && !row.reference && !row.amount)
    .map(row=>{
      const rate=BigInt(Math.round(row.rate*Number(scale)))
      const estimate=Number(budget ? cents*scale/rate : (cents*rate+scale/2n)/scale)
      return {...row,estimate}
    }).sort((a,b)=>a.rate-b.rate)
  return rows.map(row=>({...row,delta:Math.abs(row.estimate-rows[0].estimate)}))
}

// Rank only routes accepted by the calculator. The comparison baseline must
// not move with the user's selection or with a change in display order.
export function compareRoutes(snapshot, budget, order) {
  if (!snapshot) return { rows: [], pending: [], excluded: [] }
  const { ok, all, v } = snapshot
  const metric = x => budget ? -x.net : x.cost
  const minimum = Math.min(...ok.map(metric))
  const byValue = (a,b) => metric(a)-metric(b)
  const sorted = [...ok].sort((a,b) => order === 'time'
    ? (a.soon || credit(a)).localeCompare(b.soon || credit(b)) || byValue(a,b)
    : byValue(a,b))
  // Checkout prices whose transfer limits have yet to be checked are never
  // eligible plans. Their separate price comparison has its own baseline.
  const pending = all.filter(route=>route.pendingLimits).sort(byValue)
  return {
    pending:pending.map(route=>({
      route, key:routeKey(route), delta:metric(route)-metric(pending[0])
    })),
    rows: sorted.map(route => ({
      route, key: routeKey(route), selected: route === v,
      delta: metric(route) - minimum, unit: (route.cost / route.net).toFixed(4),
    })),
    excluded: all.filter(route => !route.pendingLimits && !ok.includes(route)),
  }
}

export function missingField(task, demo) {
  if (demo) return ''
  if (!task.schoolKey) return 'lschoolKey'
  if (!(Number(task.budget ? task.b : task.amount) > 0)) return task.budget ? 'lb' : 'lamount'
  if (!task.due) return 'ldue'
  if (!(Number(task.single) > 0)) return 'lsingle'
  if (!(Number(task.daily) > 0)) return 'ldaily'
  return ''
}
