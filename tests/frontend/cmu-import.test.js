const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {shift}=require('../../frontend/js/planning/calculator')
const src=fs.readFileSync(require.resolve('../../frontend/js/planning/cmu-quotes'),'utf8')
const localTime=date=>new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16)
const {copiedTotals73,collectQuote73,liveQuote73,cmuMatches73,cmuPortalCandidate73,selectedCMURouteCurrent73}=vm.runInNewContext(
 'const cn7=true;'+src+';({copiedTotals73,collectQuote73,liveQuote73,cmuMatches73,cmuPortalCandidate73,selectedCMURouteCurrent73})',
 {shift,localTime}
)
const fixture=require('../../backend/markets/cmu_samples.json').find(q=>q.amount===1000000)
const displayed=fixture.options.map(x=>x.method+'\nCNY '+(x.pay/100).toFixed(2)).join('\n')
const pairs=copiedTotals73(displayed)
assert.equal(pairs.length,5)
const entries=Array.from({length:6},()=>['',''])
for(const [i,v] of pairs)entries[i]=[(v/100).toString(),'']
entries[0][1]='0.00'
const collect=(official='USD 10,000',confirmed=true,expiry='')=>collectQuote73('10000',official,entries,confirmed,expiry,Date.now())
const q=collect()
assert.equal(q.options[0].pay,6784100)
assert.equal(q.options.find(x=>x.method===3).pay-q.options[0].pay,73100)
assert.equal(q.options.find(x=>x.method===0).fee,0)
assert.equal(q.options.find(x=>x.method===2).fee,null)
assert.throws(()=>collect('USD 100'));assert.throws(()=>collect(undefined,false))
assert.throws(()=>collect(undefined,true,'2001-01-01T10:00'))
assert.equal(copiedTotals73('支付宝\nCNY 100\nCNY 120').length,0)
entries[0][1]='9999999';assert.throws(()=>collect())

// Use local calendar dates because checkout expiry is displayed in local time.
const now=new Date(2027,0,4,10).getTime()
const expiry=new Date(2027,0,6,0).getTime()
const task={schoolKey:'Carnegie Mellon University (Pittsburgh)',ccy:'USD',amount:'12000',paid:'2000',
 today:'2027-01-04',due:'2027-01-15',single:'10000',daily:'10000',h:'',post:2,pad:1,split:true}
const p={...task,amount:1000000,single:1000000,daily:1000000,h:[]}
const option={method:0,pay:6784100,fee:null}
const quote={source:'manual',observed:now-10000,until:expiry,net:1000000,options:[option],
 checks:{0:{transit:2,post:2,pad:1,checkedAt:now}}}
task.cmuCheckout73=quote
const route=(changes={},differentQuote=quote,actualTask=task,time=now)=>
 cmuPortalCandidate73(actualTask,differentQuote,differentQuote.options[0],0,{...p,...changes},time)
const plan=route()
assert.equal(plan.reason,'')
assert.equal(plan.exactPortal,true)
assert.equal(plan.cost,6784100)
assert.equal(plan.net,1000000)
assert.equal(plan.fees,null)
assert.equal(plan.rows.length,1)
assert.equal(plan.rows[0].pay,6784100)
assert.equal(plan.rows[0].fee,null)
assert.equal(plan.rows[0].gross,null)
assert.equal(plan.rows[0].deduction,null)
assert.equal(plan.rows[0].date,'2027-01-05')
assert.equal(plan.rows[0].arrive,'2027-01-07')
assert.equal(plan.rows[0].credit,'2027-01-11')
assert.ok(selectedCMURouteCurrent73(plan,task,now))
assert.ok(!selectedCMURouteCurrent73(plan,task,expiry))
assert.ok(!selectedCMURouteCurrent73(plan,{...task,paid:'3000'},now))
assert.ok(!selectedCMURouteCurrent73(plan,{...task,daily:'9999.99'},now))
assert.ok(!selectedCMURouteCurrent73(plan,{...task,post:3},now))
assert.ok(!cmuMatches73({...task,schoolKey:'Carnegie Mellon University (Qatar)'},1000000))
assert.ok(!cmuMatches73({...task,schoolKey:'Another University'},1000000))
assert.ok(!cmuMatches73({...task,ccy:'GBP'},1000000))
assert.ok(!cmuMatches73({...task,budget:true},1000000))
assert.equal(route({amount:999999}).reason,'amount')
assert.equal(route({daily:999999}).reason,'limits')
assert.equal(route({daily:0}).pendingLimits,true)
assert.equal(route({daily:0}).rows,undefined)
assert.equal(route({daily:0,single:999999}).pendingLimits,false)
assert.equal(route({daily:0},quote,task,expiry).pendingLimits,undefined)
assert.equal(route({single:999999}).reason,'limits')
assert.equal(route({post:3}).reason,'timing')
assert.equal(route({pad:4}).reason,'timing')
assert.equal(route({}, {...quote,checks:{}}).reason,'timing')
assert.equal(route({}, {...quote,checks:{0:{...quote.checks[0],transit:61}}}).reason,'timing')
assert.equal(route({}, {...quote,until:null}).reason,'timing')
assert.equal(route({}, {...quote,until:null,checks:{0:{...quote.checks[0],unknownExpiry:true}}}).reason,'')
assert.equal(route({},quote,task,expiry).reason,'expiry')
assert.equal(route({cut:true},{...quote,until:new Date(2027,0,4,12).getTime()}).reason,'expirySchedule')
assert.equal(route({h:['2027-01-04','2027-01-05']}).reason,'expirySchedule')
assert.equal(route({due:'2027-01-07'}).reason,'deadline')
const live=liveQuote73({recipient:'CMU',country:'CN',currency:'USD',amount:1000000,observed:(now-10000)/1000,options:[
 {method:'Debit card',net:1000000,pay:6784100,fee:'0',expiry:new Date(expiry).toISOString()},
 {method:'Unknown fee',net:1000000,pay:6790000,fee:null,expiry:new Date(expiry).toISOString()},
 {method:'Wrong amount',net:900000,pay:1,fee:'0',expiry:new Date(expiry).toISOString()},
 {method:'Invalid expiry',net:1000000,pay:1,fee:'0',expiry:'invalid'}
]})
assert.equal(live.options.length,2)
assert.equal(live.options[0].fee,0)
assert.equal(live.options[1].fee,null)
assert.equal(live.options[0].until,expiry)
console.log('CMU import, exact single-payment planning, fee disclosure and quote revalidation passed.')
