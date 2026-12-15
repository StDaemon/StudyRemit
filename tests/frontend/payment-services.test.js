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

const split={rows:[{stage:3},{stage:1},{stage:0}]}
assert.equal(currentTransfer(split),1,'Open the first incomplete transfer')
transferPages.set(split,2)
assert.equal(currentTransfer(split),2,'Reapplying the balance must not move the selected transfer')
assert.equal(currentTransfer({rows:[{stage:3},{stage:3}]}),1)
assert.equal(currentTransfer({rows:[{stage:0}]}),0)
assert.deepEqual(Object.keys(split),['rows'],'Pagination state must not enter the saved plan')
const navigationIcon=()=>'',navigationChevron=''
assert.equal(ledgerList(['a','b'],2),'ab')
assert.ok(ledgerList(['a','b','c'],2).includes('<div>ab</div><div hidden>c</div>'))
const firstPage={hidden:false},lastPage={hidden:true},previous={disabled:true},next={disabled:false},counter={}
const pager={dataset:{current:'0'},querySelector:selector=>selector==='span'?counter:null,
 firstElementChild:previous,lastElementChild:next,parentElement:{children:[firstPage,lastPage,{}]}}
next.parentElement=previous.parentElement=pager
turnLedgerList(next,1)
assert.equal(counter.textContent,'2 / 2')
assert.ok(firstPage.hidden&&!lastPage.hidden&&next.disabled&&!previous.disabled)
turnLedgerList(previous,-1)
assert.ok(!firstPage.hidden&&lastPage.hidden&&!next.disabled&&previous.disabled)

const messages=[]
const money=value=>(value/100).toFixed(2),label72=en=>en
let fileTask='ready',accept=true
let renders=0, saves=0, currentQuote=true, destination, snapshot, values={}
let s={amount:'10000.25',paid:25,pick:'Prior route',budget:false,
 ledger:{goal:997525,initial:2500,budget:false,rows:[
  {stage:2,actual:100000,spent:70000,charges:200,pay:70000,fee:200},
  {stage:3,actual:500000,spent:3350000,charges:500,pay:3349500,fee:400}
 ]}}
function assertP(condition,message){assert.ok(condition,message)}
function notify(message){messages.push(message)}
function confirm(){return accept}
function currency(){return 'USD'}
function recipientScope(task){return task.programId}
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
assert.equal(s.paid,0,'Saving progress alone must leave the invoice unchanged')
let row=s.ledger.rows[0]
transferDrafts.set(row,{fields:{net0:'10000'}})
const before=JSON.stringify(row)
for (const invalid of [
 {net0:''},{net0:'0'},{net0:'10000.01'},{net0:'1.234'},{spent0:'0'},{fees0:'90000'},
 {actualDate0:'2027-01-16'},{actualDate0:'2026-02-30'},{stage0:'Provider confirmed'}
]){
 const valid=values
 values={...valid,...invalid}
 record5(0,true)
 assert.equal(JSON.stringify(row),before,'Rejected edits are atomic')
 assert.equal(s.paid,0)
 values=valid
}
accept=false
record5(0,true)
assert.equal(s.paid,0,'Cancelled balance update must preserve manual edits')
assert.equal(JSON.stringify(row),before)
assert.equal(transferDrafts.get(row).fields.net0,'10000','A rejected save preserves the pending draft')
accept=true
row.file='receipt-id'
fileTask='failed'
values.net0='9900.05'
record5(0,true)
assert.equal(transferDrafts.has(row),false,'A confirmed save retires the draft for this transfer')
assert.equal(row.file,'receipt-id','A failed library fetch cannot detach an existing receipt')
assert.equal(s.paid,9900.05)
assert.equal(totals(s.ledger).gap,9995)
values.net0='10000'
record5(0,true)
assert.equal(s.paid,10000,'Corrected posting replaces its previous amount')
assert.equal(totals(s.ledger).gap,0)
const covered=JSON.stringify(row)
s.ledger.ccy='HKD'
record5(0,true)
assert.match(messages.at(-1),/currency has changed/)
assert.equal(JSON.stringify(row),covered)
s.ledger.ccy='USD'
s.budget=true
record5(0,true)
assert.equal(JSON.stringify(row),covered)
s.budget=false
s.ledger.recipient={schoolKey:'CMU',programId:'mscs'}
s.schoolKey='CMU'
s.programId='other'
values.net0='9800'
record5(0,true)
assert.match(messages.at(-1),/another school or programme/)
assert.equal(JSON.stringify(row),covered)
assert.equal(s.paid,10000)
s.programId='mscs'
record5(0,true)
assert.equal(s.paid,9800)
values.net0='10000.01'
record5(0)
assert.equal(totals(s.ledger).gap,-1,'Actual overpayment can still be recorded')
applyCredit()
assert.match(messages.at(-1),/exceeds the invoice/)
assert.equal(s.paid,9800)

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
