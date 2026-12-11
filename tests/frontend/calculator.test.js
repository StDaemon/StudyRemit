const {solve,quotes,shift}=require('../../frontend/js/planning/calculator'),assert=require('node:assert/strict')
let p={today:'2026-12-08',due:'2026-12-18',amount:2400000,single:1000000,daily:800000,post:2,pad:1,h:[],accept:true,split:true}
let run=(a={},q=quotes[0])=>solve({...p,...a},q),n=0
function eq(a,b){assert.deepEqual(a,b);n++}
let x=run()
eq(x.cost,17274000);eq(x.rows.map(a=>a.date),['2026-12-08','2026-12-09','2026-12-10']);eq(x.rows[2].credit,'2026-12-17')
eq(run({},quotes[1]).cost,17328000)
eq(run({cut:true}).late,true);eq(run({split:false}).reason,'Multiple transfers prohibited')
eq(run({h:['2026-12-14']}).late,true)
eq(run({today:'2026-12-12'}).reason.includes('expired'),true)
eq(run({},quotes[2]).reason.includes('Unknown'),true)
eq(run({accept:false}).rows,undefined)
eq(run({budget:true,amount:x.cost}).net,p.amount)
eq(run({single:400000}).rows.length,6)
eq(run({daily:0}).rows,undefined)
eq(run({amount:10000},{...quotes[2],d:2000}).cost,94920)
eq(shift('2026-12-14',-1,[]),'2026-12-11')
for(let amount=1;amount<5000000;amount+=7919){
 let a=run({amount});eq(a.net,amount);eq(run({budget:true,amount:a.cost}).net,amount)
}
console.log(n+' assertions passed')
