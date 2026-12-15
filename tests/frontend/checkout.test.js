const assert = require('node:assert/strict')
const { test } = require('node:test')
const fs = require('node:fs')
const vm = require('node:vm')
const { randomUUID } = require('node:crypto')
const { shift, detailed } = require('../../frontend/js/planning/calculator')

const read = file => fs.readFileSync(require.resolve('../../frontend/js/'+file),'utf8')
const quotes = read('planning/quotes')
const services = read('workspace/payment-services')
const now = new Date(2027,0,4,10).getTime()
const school = { schoolId:'test', campusId:'west', programId:'ms', schoolKey:'Test University',
  ccy:'AUD', amount:'12000', paid:'2000', single:'10000', daily:'10000', post:2, pad:1,
  advanced:true, examples:false, budget:false, due:'2027-01-15', today:'2027-01-04', h:'', split:true }
const fields = { provider:'Convera',method:'Debit card',pay:'45000',net:'10000',fee:'',transit:'2',
  url:'https://example.org/payment',at:'2027-01-04T09:50',exp:'2027-01-06T00:00',checked:true }
function simulate(changes={},policy={channels:['Convera'],exclusive:true}){
  const s={...school,...changes}
  class Clock extends Date { static now(){return now} }
  const context=vm.createContext({ Date:Clock, crypto:{randomUUID}, URL, shift, detailed, pages:{}, s,
    schoolPolicy:()=>policy, cn7:false, save(){}, render(){}, navigateWorkspace(){}, snapshot:null })
  vm.runInContext(
    quotes.slice(0,quotes.indexOf('const profileFields='))+
    read('planning/cmu-quotes')+
    services.slice(0,services.indexOf('function create5'))+
    services.slice(services.indexOf('const stages='),services.indexOf('function ledgerPage'))+
    services.slice(services.indexOf('function ticketProblem')),context)
  const p=()=>({...s,h:[],amount:Math.round((s.budget?+s.b:s.amount-s.paid)*100),single:s.single*100,daily:s.daily*100})
  return {
    context,s,
    add(changes={}){context.saveTicket({...fields,...changes},-1)},
    route(){return context.ticketRoute(s,s.tickets[0],0,p(),now)},
    compare(){context.renderAdvanced(p());return context.snapshot},
  }
}

test('a checkout is one intact, selectable total in both comparison and the ledger',async()=>{
  const {compareRoutes}=await import('../../frontend/src/routes.mjs')
  const {context,s,add,compare}=simulate()
  add()
  add({method:'Bank',pay:'45100.25',fee:'0',transit:'1'})
  let result=compare()
  const {rows}=compareRoutes(result,false,'time')
  assert.equal(rows.length,2)
  assert.equal(rows[0].route.fees,0)
  assert.equal(rows[0].delta,10025)
  assert.equal(rows[1].route.fees,null)
  assert.equal(rows[1].selected,false)
  s.pick=rows[1].key
  result=compare()
  assert.equal(result.v.cost,4500000)
  assert.equal(result.v.net,1000000)
  assert.equal(result.v.start,'2027-01-05')
  assert.equal(result.v.rows[0].credit,'2027-01-11')
  assert.ok(context.freezePlan())
  assert.equal(s.ledger.rows.length,1)
  assert.equal(s.ledger.rows[0].fee,null)
  assert.equal(s.ledger.goal,1000000)
  assert.equal(s.ledger.portalQuote.source,'ticket')
  assert.equal(s.ledger.source,fields.url)
  s.single='9999.99'
  assert.equal(context.selectedTicketCurrent(result.v,s),false)
  s.single='10000'
  s.tickets[0].pay++
  assert.equal(context.selectedTicketCurrent(result.v,s),false)
  assert.equal(s.ledger.rows[0].pay,4500000)
  assert.equal(s.ledger.initial,200000)
  s.programId='different-program'
  let warning
  context.notify=text=>{warning=text}
  context.applyCredit()
  assert.match(warning,/another school or programme/)
  assert.equal(s.ledger.recipient.programId,'ms')
  assert.equal(s.paid,'2000')
})

test('checkout requires verified same amount, school, program, policy, timing and limits',()=>{
  const {context,add,s,route,compare}=simulate()
  for(const invalid of [{fee:'45000.01'},{net:'9999.99'},{pay:'0'},{provider:'Other'},
    {url:'https://example.org/pay?token=xxx'},{url:'http://example.org'},
    {checked:false},{at:'2027-01-04T11:00'},{exp:'2027-01-04T10:00'},{transit:''},{transit:'1.5'}]){
    assert.throws(()=>add(invalid))
  }
  add({fee:'75.55'})
  assert.equal(route().fees,7555)
  assert.equal(route().cost,4500000)
  for(const [key,value] of Object.entries({schoolId:'test2',campusId:'east',schoolKey:'Another school',programId:'mba',
    ccy:'HKD',paid:'2000.01',single:'9999',daily:'9999',due:'2027-01-05'})){
    const saved=s[key]; s[key]=value
    assert.ok(route().reason,key)
    s[key]=saved
  }
  assert.ok(context.assess({},{}).reason.includes('approved'))
  assert.ok(compare().ok.length===1)
  s.examples=true
  assert.equal(compare().all.length,0)
  s.examples=false
  s.tickets[0].until=now
  assert.equal(compare().ok.length,0)
  s.tickets.push({name:'historic',fee:'possibly bundled',checked:true})
  assert.equal(compare().ok.length,0)
  assert.equal(compare().all.length,2)
})

test('fixed budget compares exact CNY totals by the highest net credit',()=>{
  const {add,compare}=simulate({budget:true,b:'45000',schoolId:'',campusId:'',programId:''})
  assert.throws(()=>add({pay:'44999.99'}))
  add({net:'9500',provider:'A'})
  add({net:'9700',provider:'B'})
  const result=compare()
  assert.equal(result.best.net,970000)
  assert.equal(result.best.cost,4500000)
  assert.equal(result.best.left,0)
})

test('catalogue IDs take precedence over CMU name matches and Pittsburgh campus rules',()=>{
  const {context}=simulate()
  const legacy={schoolKey:'CMU',ccy:'USD'}
  assert.equal(context.cmuTuitionTask73(legacy),true)
  assert.equal(context.cmuTuitionTask73({...legacy,schoolId:'different'}),false)
  assert.equal(context.cmuTuitionTask73({...legacy,schoolId:'cmu',campusId:'qatar'}),false)
  assert.equal(context.cmuTuitionTask73({...legacy,schoolId:'cmu',campusId:'pittsburgh'}),true)
  assert.equal(context.cmuTuitionTask73({...legacy,schoolKey:'CMU (Australia)'}),false)
  const identified={...legacy,schoolId:'cmu',campusId:'pittsburgh',programId:'mscs'}
  const candidate=context.cmuPortalCandidate73(identified,
    {scope:context.recipientScope({...identified,programId:'other'}),net:1000000},
    {pay:6920000,method:0},0,{},now)
  assert.equal(candidate.reason,'recipient')
})

test('bank principal estimates retain decimal precision and stay outside route ranking',async()=>{
  const {bankEstimates,paymentTarget}=await import('../../frontend/src/routes.mjs')
  const quote={c:'HKD',bank:'A',rate:0.92825,date:'2027-01-04T09:30:00+08:00'}
  const rows=bankEstimates([quote,{...quote,bank:'B',rate:0.92123},
    {...quote,reference:true},{...quote,c:'USD'},{...quote,date:''},{...quote,rate:0}], 'HKD',10000000,false)
  assert.deepEqual(rows.map(r=>r.estimate),[9212300,9282500])
  assert.equal(bankEstimates([quote],'HKD',2000,false)[0].estimate,1857)
  assert.equal(bankEstimates([quote],'HKD',1000000,true)[0].estimate,Math.floor(1000000/0.92825))
  assert.equal(paymentTarget({...school,amount:'100.05',paid:'99.99'}),6)
  assert.equal(paymentTarget({...school,budget:true,b:'100.05'}),10005)
})

test('official bank rates match the institution and currency, discard stale or duplicate observations',()=>{
  const now=Date.now()
  const quote={bank:'招商银行',c:'USD',rate:7.16,date:new Date(now-360000).toISOString()}
  const current={...quote,rate:7.18,date:new Date(now-60000).toISOString()}
  const feed={success:now/1000,interval:900,data:[quote,current,{...quote,c:'HKD',rate:0.85}]}
  const other=bank=>({...current,bank,rate:7.08})
  const bankSources=Object.fromEntries(['招商银行','中信银行','兴业银行','中国建设银行','中国银行','杭州银行'].map((bank,i)=>['f'+i,{bank,automatic:true}]))
  const feeds={
    f0:feed,
    f1:{...feed,error:'timeout',data:[other('中信银行')]},
    f2:{...feed,success:now/1000-2000,data:[other('兴业银行')]},
    f3:{...feed,data:[{...other('中国建设银行'),date:new Date(now-5*86400000).toISOString()}]},
    f4:{...feed,data:[{...other('中国银行'),reference:true},{...other('中国银行'),amount:100}]},
    f5:{...feed,data:[{...other('杭州银行'),date:new Date(now+3600000).toISOString()}]},
    'Bank comparison':{...feed,data:[other('招商银行')]},
  }
  const context=vm.createContext({marketData:{feeds,bankSources}})
  vm.runInContext(services.slice(services.indexOf('function freshFeed'),services.indexOf('const key5=')),context)
  const rows=context.bankRates('USD')
  assert.equal(rows.length,1)
  assert.equal(rows[0].rate,current.rate)
  assert.equal(context.bankRates('HKD')[0].rate,0.85)
  bankSources.f0.bank='Different bank'
  assert.equal(context.bankRates('USD').length,0)
})

test('principal deltas are measured against the best amount, including budget mode and ties',async()=>{
  const {bankEstimates,ticketLabel}=await import('../../frontend/src/routes.mjs')
  const quotes=[1.2,1,1].map((rate,i)=>({bank:'test'+i,c:'HKD',rate,date:'2026-12-14'}))
  assert.deepEqual(bankEstimates(quotes,'HKD',10000,false).map(q=>q.delta),[0,0,2000])
  assert.deepEqual(bankEstimates(quotes,'HKD',10000,true).map(q=>q.delta),[0,0,1667])
  assert.equal(ticketLabel({provider:'Alipay',method:'A'},{zh:true}),'支付宝 · A')
  assert.equal(ticketLabel({provider:'招商银行'},{zh:false,bankSources:[{bank:'招商银行',en:'China Merchants Bank'}]}),'China Merchants Bank')
})

test('unverified limits allow price comparison only, with no date or plan to freeze',async()=>{
  const {compareRoutes}=await import('../../frontend/src/routes.mjs')
  const {context,s,add,compare}=simulate({single:0,daily:0})
  add({pay:'45100.25'})
  add({pay:'45000'})
  const snapshot=compare()
  const {pending,rows,excluded}=compareRoutes(snapshot,false,'value')
  assert.deepEqual(Array.from(pending,x=>x.delta),[0,10025])
  assert.equal(excluded.length+rows.length,0)
  assert.equal(snapshot.v,undefined)
  assert.equal(snapshot.best,undefined)
  assert.equal(pending[0].route.rows,undefined)
  assert.equal(context.selectedTicketCurrent(pending[0].route,s),false)
  context.notify=()=>{}
  assert.equal(context.freezePlan(),false)
  assert.equal(s.ledger,undefined)
  s.pick=pending[1].key
  s.daily=10000
  assert.equal(compareRoutes(compare(),false).pending.length,2)
  s.single=10000
  const complete=compare()
  assert.equal(complete.v.cost,4510025)
  assert.equal(complete.ok.length,2)
  assert.equal(compareRoutes(complete,false).pending.length,0)
  assert.equal(context.freezePlan(),true)
})

test('deferring a limit cannot hide invalid checkout totals or override known limits',async()=>{
  const {compareRoutes}=await import('../../frontend/src/routes.mjs')
  const {s,add,compare}=simulate({single:0,daily:0})
  add()
  for (const [key,value] of Object.entries({single:9999,daily:9999,due:'2027-01-05',paid:2100,programId:'other',ccy:'HKD'})){
    const original=s[key]
    s[key]=value
    const {pending,excluded}=compareRoutes(compare(),false)
    assert.equal(pending.length,0,key)
    assert.equal(excluded.length,1,key)
    if(key==='due')assert.equal(excluded[0].issue,'deadline')
    s[key]=original
  }
  s.tickets[0].until=now
  assert.equal(compareRoutes(compare(),false).pending.length,0)
})

test('same-budget quotes rank by net credit before verification',async()=>{
  const {compareRoutes}=await import('../../frontend/src/routes.mjs')
  const {add,compare}=simulate({budget:true,b:45000,single:0,daily:0,schoolId:'',campusId:'',programId:''})
  add({net:'9200',provider:'A'})
  add({net:'9500.99',provider:'B'})
  const result=compareRoutes(compare(),true)
  assert.deepEqual(Array.from(result.pending,x=>[x.route.net,x.delta]),[[950099,0],[920000,30099]])
  assert.equal(result.rows.length,0)
})
