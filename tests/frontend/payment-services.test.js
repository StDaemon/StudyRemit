const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm'),{detailed}=require('../../frontend/js/planning/calculator')
let src=fs.readFileSync(require.resolve('../../frontend/js/workspace/payment-services'),'utf8')
const ctx=vm.createContext({assert})
const amountSource=src.slice(src.indexOf('const amount5='),src.indexOf('const usdOnly='))
const settlementSource=src.slice(src.indexOf('const stages='),src.indexOf('function ledgerPage('))
vm.runInContext(amountSource+settlementSource+`
let l={goal:20000,rows:[{stage:3,actual:9800,spent:72000,charges:500,pay:71000,fee:400},{stage:2,actual:10000,spent:70000,charges:200,pay:70000,fee:200},{stage:0}]}
assert.deepEqual(totals(l),{posted:9800,spent:142000,fees:700,delta:1000,feeDelta:100,gap:10200})
l.rows[1].stage=3;assert.equal(totals(l).gap,200)
l.rows[1].fee=null
assert.equal(totals(l).fees,700)
assert.equal(totals(l).feeDelta,null)
l.rows[1].charges=null
assert.equal(totals(l).fees,null)
assert.equal(totals(l).delta,1000)

const messages=[], creditedInput={value:''}
let renders=0, saves=0, currentQuote=true, destination, snapshot, values={}
let s={amount:'10000.25',paid:25,pick:'Prior route',budget:false,
 ledger:{goal:997525,initial:2500,budget:false,rows:[
  {stage:2,actual:100000,spent:70000,charges:200,pay:70000,fee:200},
  {stage:3,actual:500000,spent:3350000,charges:500,pay:3349500,fee:400}
 ]}}
function assertP(condition,message){assert.ok(condition,message)}
function notify(message){messages.push(message)}
function confirm(){return true}
function currency(){return 'USD'}
function $(id){assert.equal(id,'lpaid');return {querySelector:()=>creditedInput}}
function render(){renders++}
function refreshStudio(){}
function save(){saves++}
function shift(){return '2027-01-08'}
function today5(){return '2027-01-15'}
function val(key){return values[key]||''}
function selectedCMURouteCurrent73(){return currentQuote}
function navigateWorkspace(page){destination=page}

applyCredit()
assert.equal(s.paid,5025)
assert.equal(creditedInput.value,5025)
assert.equal(s.pick,'')
assert.equal(renders,1)
applyCredit()
assert.equal(s.paid,5025,'Applying the same postings twice must not increase credit')
s.amount='10000.26'
applyCredit()
assert.match(messages.at(-1),/Invoice changed/)
assert.equal(s.paid,5025)

s={amount:10000,paid:0,budget:false}
snapshot={p:{due:'2027-01-20',h:['2027-01-18']},v:{
 exactPortal:true,portalQuote:{source:'manual',url:'https://www.flywire.com/pay/cmu'},q:{name:'Flywire',f:100,d:null},
 rows:[{date:'2027-01-09',arrive:'2027-01-10',credit:'2027-01-11',pay:6700000,net:1000000,gross:null,fee:null}]
}}
startTrackingPlan()
assert.equal(saves,1)
assert.equal(destination,'ledger')
assert.equal(s.ledger.rows[0].fee,null,'An undisclosed estimate must not fall back to the provider fee')
assert.equal(s.ledger.rows[0].gross,null)
assert.equal(s.ledger.rows[0].arrive,'2027-01-10')
assert.equal(s.ledger.prepare,'2027-01-08')
assert.equal(s.ledger.due,'2027-01-20')
assert.notEqual(s.ledger.portalQuote,snapshot.v.portalQuote)

values={stage0:'Provider confirmed',actualDate0:'2027-01-12',spent0:'67010',fees0:''}
record5(0)
assert.equal(s.ledger.rows[0].charges,null)
assert.equal(totals(s.ledger).posted,0)
assert.equal(totals(s.ledger).delta,1000)
assert.equal(totals(s.ledger).feeDelta,null)
values={...values,stage0:'Recipient posted',fees0:'0',net0:'10000'}
record5(0)
assert.equal(s.ledger.rows[0].charges,0)
assert.equal(totals(s.ledger).posted,1000000)
assert.equal(totals(s.ledger).feeDelta,null)

currentQuote=false
const tracked=s.ledger
assert.equal(freezePlan(),false)
assert.equal(s.ledger,tracked)
assert.match(messages.at(-1),/quote no longer matches the payment or has expired/)
`,ctx)
for(let r of [66700,86900,72600,44100,46700,8590,51500]){
 let p={today:'2026-12-08',due:'2027-01-20',amount:1000000,single:600000,daily:800000,post:2,pad:1,h:[],accept:true,split:true}
 for(let mode of ['SHA','OUR','BEN']){
 let q={r,f:15000,bp:10,min:5000,max:26000,mid:2500,recv:500,mode,t:3}
 let x=detailed(p,q);assert.equal(x.net,p.amount);assert.equal(detailed({...p,amount:x.cost,budget:true},q).net,p.amount)
 }}
console.log('Settlement and seven-currency allocation checks passed')
