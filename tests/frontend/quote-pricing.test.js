const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const {price,detailed}=require('../../frontend/js/planning/calculator')
let p={today:'2026-12-08',due:'2026-12-18',amount:1000000,single:2000000,daily:2000000,post:2,pad:1,h:[],accept:true,split:true}
let q={r:71800,f:15000,bp:0,min:0,max:1e12,mid:2500,recv:0,mode:'SHA',t:3}
assert.equal(detailed(p,q).cost,7212950)
assert.equal(detailed(p,{...q,r:72200,f:0,mid:0}).cost,7220000)
for(let [mid,cost] of [[0,7175000],[4000,7203600]])assert.equal(detailed(p,{...q,r:71500,f:25000,mid}).cost,cost)
assert.equal(price(1000000,{...q,mode:'OUR'}).net,1000000)
assert.equal(price(1000000,{...q,mode:'OUR'}).fee,32950)
assert.equal(price(1000000,{...q,mode:'BEN'}).fee,0)
assert.equal(price(1000000,{...q,mode:'BEN'}).net,995410)
assert.equal(price(100,{...q,bp:10,min:5000,max:26000}).fee,20000)
assert.equal(price(10000000,{...q,bp:10,min:5000,max:26000}).fee,41000)
for(let mode of ['OUR','SHA','BEN'])for(let amount=1;amount<3000000;amount+=17311){
 let r={...q,mode,bp:10,min:5000,max:26000},a=detailed({...p,amount,single:600000,daily:800000},r)
 assert.equal(a.net,amount)
 assert.equal(detailed({...p,amount:a.cost,budget:true,single:600000,daily:800000},r).net,amount)
}
let ctx={assert,assertP:assert.ok};vm.createContext(ctx)
let js=fs.readFileSync(require.resolve('../../frontend/js/planning/quotes'),'utf8')
vm.runInContext(js.slice(js.indexOf('function checkCodes'),js.indexOf('let vaultKey'))+`
checkCodes({bic:'DEUTDEFF',aba:'021000021',iban:'GB82 WEST 1234 5698 7654 32',sort:'12-34-56'})
for(let x of [{aba:'021000022'},{iban:'GB83 WEST 1234 5698 7654 32'},{bic:'bad'},{sort:'12'}])assert.throws(()=>checkCodes(x))
assert.equal(reference({template:'{name}/{id}',student:'Test',sid:'42'}),'Test/42')
assert.throws(()=>reference({template:'{code}'}))
`,ctx)
console.log('P0 examples, allocation, round trips and identifier checks passed')
// Run the browser's eligibility rules with a fixed clock and no network.
const src=js.slice(js.indexOf('const safeUrl'),js.indexOf('function renderAdvanced'))+js.slice(js.indexOf('function scopeKey'),js.indexOf('function saveQuote'))
vm.runInNewContext(src+`
let s={examples:true,schoolKey:'Demo'}
let r={...baseQuote(),kind:'Course simulation',school:'Demo',name:'Route C',rate:'7.15',mid:'0',midMax:'40',recv:'0',fixed:'250',eligible:true,available:true,stamp:'2026-12-08T00:00',expiry:'2026-12-12T00:00'}
assert.equal(assess(p,r).cost,7203600)
assert.equal(assess(p,r).low.cost,7175000)
for(let changes of [{mid:''},{recv:''},{midMax:'-1'},{school:'Other'},{eligible:false},{available:false},{expiry:'2026-12-07'},{validUntil:'2026-12-07'}])assert.ok(assess(p,{...r,...changes}).reason)
s.examples=false
r={...r,kind:'Manual estimate',source:'https://example.org',stamp:'2020-01-01',expiry:'2099-01-01',scope:scopeKey(),bounds:true}
assert.ok(assess({...p,due:'2099-01-01'},r).rows)
for(let changes of [{source:'javascript:bad'},{scope:'stale'},{bounds:false}])assert.ok(assess(p,{...r,...changes}).reason)
`,{assert,p,detailed,URL})
console.log('Eligibility, missing charges, expiry, scope changes and source checks passed')
