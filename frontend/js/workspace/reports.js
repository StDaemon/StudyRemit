function vol7(r){
 if(r.length<3)return '<p>Volatility requires three observations.</p>'
 const x=r.slice(1).map((v,i)=>Math.log(v/r[i])),avg=x.reduce((a,b)=>a+b,0)/x.length
 const sd=Math.sqrt(x.reduce((a,b)=>a+(b-avg)**2,0)/(x.length-1))
 return '<div class="summary61">Period change '+((r.at(-1)/r[0]-1)*100).toFixed(2)+'% · Sample log volatility '+(100*sd).toFixed(3)+'% per observation</div>'
}
function stress7(amount,rate,fee,budget,n,shock){
 const rows=Array.from({length:n},(_,i)=>{
 const units=(Math.floor(Math.round(amount*100)/n)+(i<Math.round(amount*100)%n?1:0))/100
 const price=rate*(1+shock/100*(n===1?0:i/(n-1)))
 return {units,price,cost:Math.round(units*price*100)+Math.round(fee*100)}
 })
 const total=rows.reduce((a,r)=>a+r.cost,0)
 return {rows,total,left:Math.round(budget*100)-total,delta:total-Math.round(amount*rate*100)-Math.round(fee*100)}
}
function demo7(){
 if(book.list.length>=100)return notify('Task limit reached')
 const data={...clone(defaults),ccy:'USD',advanced:false,examples:true}
 book.list.push({name:'DEMO · Northlake tuition',data})
 loadTask(book.list.length-1)
 go('home')
}
function lab7(){
 const v=snapshot?.v
 const rate=v?.exactPortal?'':v?((v.cost-v.fees)/v.net).toFixed(6):1
 const fee=v?.exactPortal?'':v?Number((v.fees/100/v.rows.length).toFixed(2)):0
 const inputs=[['Foreign amount · '+currency(),v?v.net/100:10000],['Initial CNY rate',rate],['Fee per purchase',fee],
  ['Budget CNY',s.b||175000],['Purchases (1–12)',3],['Final rate change (%)',5]]
 return mini('FX purchase simulation','<div id="report7"></div>'+
  disclosure('report-assumptions','FX purchase assumptions','<div class="formgrid" oninput="calc7()">'+inputs.map(([label,value],i)=>field('param7'+i,label,value,'number','step="any"')).join('')+'</div>'+
   '<p>The model applies the same fee to each purchase and changes the rate in equal steps.</p>')+
  disclosure('report-plan','Original payment plan',decision6(snapshot?.ok||[]))+
  '<div class="action-row">'+button5('Print / Save PDF','print()',true)+button5('Add demo payment','demo7()',true)+'</div>')
}
function calc7(){
 const p=Array.from({length:6},(_,i)=>val('param7'+i)),[a,r,f,b,n,h]=p.map(Number),el=$('report7')
 if(snapshot?.v?.exactPortal&&(!p[1]||!p[2])){
  $('report-assumptions').open=true
  el.textContent='Enter a rate and fee per purchase to simulate a split. Checkout quotes apply to one payment.'
  return
 }
 if(p.includes('')||![a,r,f,b,n,h].every(Number.isFinite)||a<n/100||a>1e7||r<=0||r>1000||f<0||f>1e6||b<0||b>1e10||n<1||n>12||!Number.isInteger(n)||Math.abs(h)>90||[a,f,b].some(x=>Math.abs(x*100-Math.round(x*100))>1e-5)){el.textContent='Check inputs. Use cents, 1–12 purchases and ±90% maximum change.';return}
 const t=stress7(a,r,f,b,n,h)
 const open=[...el.querySelectorAll('details[open]')].map(details=>details.id)
 const sensitivity=[-10,-5,0,5,10].map(z=>{
  const q=stress7(a,r,f,b,n,z)
  return '<div class="bar7">'+z+'% · ¥'+money(q.total)+' · '+(q.left<0?'Shortfall':'Remaining')+' ¥'+money(Math.abs(q.left))+
   '<i class="'+(q.left<0?'is-shortfall':'')+'" style="width:'+Math.min(100,100*q.total/Math.max(1,b*100))+'%"></i></div>'
 }).join('')
 el.innerHTML='<p class="data-facts"><span data-verbatim>'+esc(paymentName(book.list[book.id]))+'</span> · Simulation only</p>'+
  '<div class="tiles">'+tile('Scenario total','¥'+money(t.total),'')+tile('Budget remaining','¥'+money(t.left),t.left<0?'Over budget':'Within budget')+
   tile('Difference vs buying now','¥'+money(t.delta),'')+'</div>'+
  disclosure('report-batches','Purchase batches',table5(['Batch',currency(),'CNY rate','Cost CNY'],t.rows.map((x,i)=>[i+1,x.units.toFixed(2),x.price.toFixed(5),money(x.cost)])))+
  disclosure('report-sensitivity','Budget sensitivity',sensitivity)
 for(const id of open)$(id).open=true
}
function feeAlerts7(feeds){
 for(const [name,f] of Object.entries(feeds)){
  if(!(name.startsWith('Fee ')||['Stripe HK merchant','Airwallex HK business'].includes(name))||!freshFeed(f)||!f.data)continue
  const k='tariff7:'+name,now=JSON.stringify(f.data),old=localStorage.getItem(k)
  localStorage.setItem(k,now)
  if(old&&old!==now){
   const msg=name+' · Tariff changed. Recheck your quote.'
   notify(msg)
   if(sessionStorage.getItem('srNotify')==='yes'&&window.Notification?.permission==='granted')new Notification('StudyRemit',{body:msg})
  }
 }
}
