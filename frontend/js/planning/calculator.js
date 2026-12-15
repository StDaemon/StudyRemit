// Money in cents. Rates in basis points of CNY per USD.
const quotes=[
 {name:'Campus Direct',r:71900,f:6000,d:0,t:3},
 {name:'Express Education',r:72200,f:0,d:0,t:1},
 {name:'International Wire',r:71600,f:9000,d:null,t:3}]
const iso=d=>d.toISOString().slice(0,10)
function shift(s,n,h){
 let d=new Date(s+'T00:00Z')
 while(n){d.setUTCDate(d.getUTCDate()+Math.sign(n));if(d.getUTCDay()%6&&!h.includes(iso(d)))n-=Math.sign(n)}
 return iso(d)
}
function solve(p,q){
 if(q.advanced)return detailed(p,q)
 const fail=reason=>({reason,q})
 if(!p.accept)return fail('Route unavailable under recipient policy')
 if(p.today>'2026-12-11')return fail('Snapshot expired · refresh required')
 if(q.d===null)return fail('Unknown deduction · excluded from ranking')
 let cap=Math.min(p.single,p.daily),room=p.daily,day=0,rows=[],cost=0,net=0,left=p.amount
 if(!left)return fail('Nothing outstanding')
 if(!cap||cap<=q.d)return fail('Limit cannot cover a positive delivery')
 while(left>0){
 if(room<=q.d){room=p.daily;day++}
 let gross=Math.min(room,cap,p.budget?Math.floor((left-q.f)*10000/q.r):left+q.d)
 if(gross<=q.d)break
 if(rows.length&&!p.split){if(p.budget)break;return fail('Multiple transfers prohibited')}
 if(rows.length>=500)return fail('Demo capacity exceeded · review manually')
 let pay=Math.ceil(gross*q.r/10000)+q.f
 rows.push({day,gross,pay});room-=gross;net+=gross-q.d;cost+=pay;left-=p.budget?pay:gross-q.d
 }
 if(!rows.length)return fail('Budget too small')
 // An unused budget remainder can advance the loop without funding a transfer.
 day=rows.at(-1).day
 let move=(s,n)=>shift(s,n,p.h),due=move(move(p.due,1),-1),last=move(due,-q.t-p.post-p.pad)
 let earliest=move(move(p.today,-1),1)
 if(p.cut&&earliest===p.today)earliest=move(earliest,1)
 let dates=[last]
 for(let i=1;i<=day;i++)dates.unshift(move(dates[0],-1))
 for(let a of rows){a.date=dates[a.day];a.arrive=move(a.date,q.t);a.credit=move(a.arrive,p.post)}
 return {q,rows,cost,net,left,start:dates[0],late:dates[0]<earliest,soon:move(earliest,day+q.t+p.post),fees:q.f*rows.length}
}
if(typeof module!=='undefined')module.exports={solve,quotes,shift}

// A provider quote contains integer cents and a rate scaled by 10,000.
// SHA deducts third-party charges, OUR adds their CNY equivalent,
// BEN deducts both types from principal. These are explicit model assumptions.
function price(g,q){
 const base=Math.ceil(g*q.r/10000),variable=Math.min(q.max,Math.max(q.min,Math.ceil(base*q.bp/10000)))
 const bank=q.f+variable,third=q.mid+q.recv
 const fee=q.mode==='BEN'?0:bank+(q.mode==='OUR'?Math.ceil(third*q.r/10000):0)
 const deduction=q.mode==='OUR'?0:third+(q.mode==='BEN'?Math.ceil(bank*10000/q.r):0)
 return {gross:g,pay:base+fee,net:g-deduction,fee,deduction,base}
}
function lastTrue(hi,predicate){
 let lo=0
 while(lo<hi){let m=Math.floor((lo+hi+1)/2);if(predicate(m))lo=m;else hi=m-1}
 return lo
}
function detailed(p,q){
 const fail=reason=>({q,reason})
 if(!p.accept)return fail('School or route not confirmed')
 let left=p.amount,room=p.daily,day=0,rows=[],cost=0,net=0,fees=0
 if(!p.daily||!p.single)return fail('Positive limits required')
 while(left>0){
  let cap=Math.min(room,p.single),g=cap
  if(p.budget)g=lastTrue(cap,n=>price(n,q).pay<=left)
  else if(price(cap,q).net>=left)g=lastTrue(cap,n=>price(n,q).net<left)+1
  let a=price(g,q)
  if(!g||a.net<=0){
   if(room<p.daily){room=p.daily;day++;continue}
   if(p.budget&&rows.length)break
   return fail('Insufficient budget or capacity after deductions')
  }
  if(rows.length&&!p.split){if(p.budget)break;return fail('Recipient prohibits multiple transfers')}
  if(rows.length>=500)return fail('Over 500 transfers · manual review')
  rows.push({...a,day});room-=g;cost+=a.pay;fees+=a.fee;net+=a.net;left-=p.budget?a.pay:a.net
 }
 if(!rows.length)return fail('No balance')
 day=rows.at(-1).day
 const move=(d,n)=>shift(d,n,p.h),due=move(move(p.due,1),-1),last=move(due,-q.t-p.post-p.pad)
 let first=move(move(p.today,-1),1)
 if(p.cut&&first===p.today)first=move(first,1)
 let start=move(last,-day),late=start<first,soon=move(first,day+q.t+p.post)
 for(let a of rows){a.date=move(start,a.day);a.arrive=move(a.date,q.t);a.credit=move(a.arrive,p.post)}
 return {q,rows,cost,net,fees,left,start,late,soon}
}
if(typeof module!=='undefined')Object.assign(module.exports,{price,detailed})
