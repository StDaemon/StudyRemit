const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm'),{detailed}=require('../../frontend/js/planning/calculator')
let src=fs.readFileSync(require.resolve('../../frontend/js/workspace/payment-services'),'utf8')
let ctx={assert};vm.createContext(ctx)
vm.runInContext(src.slice(src.indexOf('function totals('),src.indexOf('function record5('))+`
let l={goal:20000,rows:[{stage:3,actual:9800,spent:72000,charges:500,pay:71000,fee:400},{stage:2,actual:10000,spent:70000,charges:200,pay:70000,fee:200},{stage:0}]}
assert.deepEqual(totals(l),{posted:9800,spent:142000,fees:700,delta:1000,feeDelta:100,gap:10200})
l.rows[1].stage=3;assert.equal(totals(l).gap,200)
`,ctx)
for(let r of [66700,86900,72600,44100,46700,8590,51500]){
 let p={today:'2026-12-08',due:'2027-01-20',amount:1000000,single:600000,daily:800000,post:2,pad:1,h:[],accept:true,split:true}
 for(let mode of ['SHA','OUR','BEN']){
 let q={r,f:15000,bp:10,min:5000,max:26000,mid:2500,recv:500,mode,t:3}
 let x=detailed(p,q);assert.equal(x.net,p.amount);assert.equal(detailed({...p,amount:x.cost,budget:true},q).net,p.amount)
 }}
console.log('Settlement and seven-currency allocation checks passed')
