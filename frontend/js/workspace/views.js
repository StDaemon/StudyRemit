// Workspace navigation, overview, independent school directory and reconciliation tools.
Object.assign(pages,{alerts:'Alerts',settings:'Settings',security7:'Account security'})
const groups6=[
 ['Payments',[
  ['home','Overview','M3 3h7v8H3z M14 3h7v5h-7z M3 15h7v6H3z M14 12h7v9h-7z'],
  ['portfolio','All payments','M3 6h18v14H3z M7 6V3h10v3 M3 11h18'],
  ['ledger','Settlement','M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6M9 12h6M9 16h3'],
  ['calendar','Calendar','M3 5h18v16H3z M7 3v4m10-4v4M3 10h18M7 14h3m4 0h3'],
  ['budgets','Budgets','M4 5h15v4M4 5v15h17V9H4M21 13h-6v4h6']
 ],'M4 6h16v13H4zM4 10h16m-12 5h3'],
 ['Rates and quotes',[
  ['compare','Compare routes','M3 7h17l-4-4M21 17H4l4 4'],
  ['rates','Fee estimates','M4 3h16v18H4zM8 8h8M8 12h8M8 16h4'],
  ['portals','Checkout quotes','M4 5h16v14H4zM4 9h16M8 14h7'],
  ['markets','Exchange rates','M3 18l5-7 5 4 8-11M15 4h6v6'],
  ['lab','Scenario comparison','M3 8h5m4 0h9M3 16h9m4 0h5M8 5h4v6H8zM12 13h4v6h-4z'],
  ['insight7','FX purchase report','M3 20V4M3 20H21M6 15l5-7 4 4 6-8']
 ],'M3 8h18l-4-4M21 16H3l4 4'],
 ['People and records',[
  ['team','Family review','M8 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-2a6 6 0 0 1 12 0v2M16 5a4 4 0 0 1 0 7m1 3q5 1 5 6'],
  ['schools','School library','M2 9l10-6 10 6H2M5 12v6m7-6v6m7-6v6M2 21h20'],
  ['vault','Recipient vault','M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3'],
  ['guide','Branch guide','M4 4h7l1 2 1-2h7v16h-7l-1 1-1-1H4zM12 6v14'],
  ['folder','Checklist','M3 6l2 2 4-4m3 2h9M3 13l2 2 4-4m3 2h9M3 20l2 2 4-4m3 2h9']
 ],'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M3 21v-2a6 6 0 0 1 12 0v2M17 5a4 4 0 0 1 0 7m1 3a5 5 0 0 1 3 4v2']
]
pages.insight7='FX purchase report'
const settingsDestinations=[
 ['security7','Account security','M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3'],
 ['links','Backup and export','M4 13v7h16v-7m-8 3V4m-4 4 4-4 4 4'],
 ['admin','Administration','M12 3l8 3v6q0 6-8 10-8-4-8-10V6zM8 12l3 3 5-6']
]
const titles6=Object.fromEntries([...groups6.flatMap(group=>group[1]),...settingsDestinations,['settings','Settings'],['alerts','Alerts']])
let schools6=[],edit6=0,schoolsLoaded6=false
try{document.body.classList.toggle('dark',localStorage.getItem('theme6')==='dark')}catch{}
function theme6(){document.body.classList.toggle('dark');try{localStorage.setItem('theme6',document.body.classList.contains('dark')?'dark':'light')}catch{}}
async function heartbeat6(){
 if(!ready)return
 try{
  const r=await request('pulse')
  if(!busy&&r.rev!==user.rev)showSyncIssue('Another tab saved changes. Reload before editing.')
  else if(!busy&&!dirty)showSyncIssue()
 }
 catch(e){if(ready)showSyncIssue('Connection interrupted. Check server.')}
 if(ready)setTimeout(heartbeat6,30000)
}
function activeAlerts6(){
 let watches=book.list.flatMap((t,i)=>(t.data.watches||[]).map(w=>({...w,i})))
 return marketData.alerts.map(a=>({...a,w:watches.find(w=>w.id===a.watch)})).filter(a=>a.w)
}
async function readAlert6(i){try{let a=activeAlerts6()[i];await request('readAlert',{watch:a.watch,stamp:a.stamp});await pull5();refreshStudio()}catch(e){notify(e.message)}}
function alertsPage6(){
 const alerts=activeAlerts6()
 const items=book.list.flatMap((t,i)=>(t.data.watches||[]).map(w=>[esc(t.name),esc(w.bank),esc(w.c),esc(w.side+' or equal to '+w.target),button5('Manage','loadTask('+i+');openMarketAlerts()',true)]))
 return '<section><div class="line"><h2>Triggered alerts</h2>'+button5('Set a target','openMarketAlerts()')+'</div>'+
  (alerts.map((x,i)=>milestone(esc(x.w.bank)+' · CNY '+moneyRate6(x.rate)+' / '+esc(x.w.c),esc(book.list[x.w.i].name)+' · '+esc(x.stamp)+' '+(x.opened?'Read':button5('Mark read','readAlert6('+i+')')))).join('')||'<p>No alerts triggered.</p>')+'</section>'+
  disclosure('alert-targets','Rate alerts',(items.length?table5(['Payment','Source','Currency','Target',''],items):'<p>No alert targets yet.</p>')+button5('Enable browser notifications','enableAlerts()',true))
}
const moneyRate6=x=>Number(x).toFixed(4)
function plot6(rows){
 let rates=rows.map(x=>x.rate),lo=Math.min(...rates),hi=Math.max(...rates),pad=(hi-lo||.01)*.12,start=Date.parse(rows[0].date||rows[0].stamp),end=Date.parse(rows.at(-1).date||rows.at(-1).stamp)
 let pts=rows.map(x=>[66+510*(Date.parse(x.date||x.stamp)-start)/(end-start||1),174-150*(x.rate-lo+pad)/(hi-lo+2*pad)])
 let grid=Array.from({length:5},(_,i)=>'<path d="M66 '+(24+i*37.5)+'H576" stroke="currentColor" opacity=".12"/><text x="0" y="'+(29+i*37.5)+'">'+(hi+pad-i*(hi-lo+2*pad)/4).toFixed(4)+'</text>').join('')
 return '<svg class="plot6" viewBox="0 0 600 212" role="img" aria-label="Historical rates from '+moneyRate6(lo)+' to '+moneyRate6(hi)+'">'+grid+'<polyline class="plot-line" points="'+pts.join(' ')+'" fill="none" stroke-width="2" stroke-linejoin="round"/>'+pts.map(([x,y],i)=>'<circle class="plot-point" cx="'+x+'" cy="'+y+'" r="'+(i===pts.length-1?5:3)+'" ><title>'+esc(rows[i].date||rows[i].stamp)+' · '+rows[i].rate+'</title></circle>').join('')+'<text x="66" y="203">'+iso(new Date(start))+'</text><text text-anchor="end" x="576" y="203">'+iso(new Date(end))+'</text></svg>'
}
async function loadSchools6(){try{schools6=await request('schools');schoolsLoaded6=true;if(page==='schools')refreshStudio();else publishWorkspace()}catch(e){notify(e.message)}}
function allSchools6(){
 let old=book.list.flatMap(t=>(t.data.templates||[]).map(([name,currency,url,pattern])=>({name,currency,url,pattern}))).filter(x=>!schools6.some(y=>x.name===y.name&&x.currency===y.currency))
 return [...schools6,...old,...universities6]
}
function schoolForm6(i=-1){
 let x=allSchools6()[i]||{currency:currency(),pattern:'{name} / {id} / {invoice}'},d=$('modal6');edit6=x.id||0
 d.innerHTML='<form id="school6"><h2>'+(edit6?'Edit school':'Save school')+'</h2>'+field('n6','School or campus',x.name)+select('c6','Default currency',currencies,x.currency)+field('u6','Official public instructions · HTTPS',x.url,'url')+field('p6','Reference template · placeholders only',x.pattern||'{name} / {id} / {invoice}')+'<p>Use {name}, {id}, {invoice} or {code}. Keep personal details in the recipient vault.</p><button>Save school</button> <button type="button" class="soft" onclick="$(\'modal6\').close()">Cancel</button><p id="schoolError6" role="alert"></p></form>'
 d.showModal();$('school6').onsubmit=async e=>{e.preventDefault();try{schools6=await request('saveSchool',{id:edit6,name:val('n6'),currency:val('c6'),url:val('u6'),pattern:val('p6')});d.close();refreshStudio()}catch(err){$('schoolError6').textContent=err.message}}
}
async function deleteSchool6(id){if(!confirm('Remove this saved school? Existing payment tasks stay unchanged.'))return;try{schools6=await request('deleteSchool',{id});refreshStudio()}catch(e){notify(e.message)}}
function budgetChart6(){
 let b=s.planBudget;if(!b)return ''
 let parts=[['Tuition',b.tuition,'allocation-tuition'],['Living expenses',b.monthly*b.months,'allocation-living'],['Other',b.extra,'allocation-other']],sum=parts.reduce((a,x)=>a+x[1],0)
 return disclosure('budget-allocation','Planned allocation','<div class="stack6" aria-hidden="true">'+parts.map(([,v,k])=>'<i class="'+k+'" style="width:'+100*v/(sum||1)+'%"></i>').join('')+'</div><div class="line">'+parts.map(([n,v,k])=>'<span><i class="dot6 '+k+'"></i>'+n+'　<b>¥'+money(v)+'</b></span>').join('')+'</div>')
}
function ledgerHead6(){
 let l=s.ledger;if(!l)return ''
 let counts=stages.map((_,i)=>l.rows.filter(x=>x.stage===i).length)
 const t=totals(l)
 return '<div class="tiles">'+
  tile('Spending variance · CNY',money(t.delta))+tile('Added fees · CNY',t.fees===null?'Undisclosed':money(t.fees),feeVarianceText(t.feeDelta))+'</div>'+
  '<div class="stages6">'+stages.map((n,i)=>'<div><small>'+esc(n)+'</small><strong>'+counts[i]+'</strong></div>').join('')+'</div>'+button5('Export reconciliation CSV','exportLedger6()',true)
}
function exportLedger6(){
 const amount=value=>Number.isFinite(value)?moneyRaw(value):''
 const c=s.ledger.ccy||currency()
 let rows=[['transfer','stage','currency','planned_credit','event_date','expected_net','posted','net_variance','planned_cny','spent_cny','cost_variance_cny','planned_fees_cny','fees_cny','fee_variance_cny','receipt_linked'],...s.ledger.rows.map((r,i)=>{
  const feeVariance=Number.isFinite(r.charges)&&Number.isFinite(r.fee)?r.charges-r.fee:null
  return [i+1,stages[r.stage],c,r.credit,r.dateActual||'',moneyRaw(r.net),r.stage===3?moneyRaw(r.actual):'',r.stage===3?moneyRaw(r.actual-r.net):'',moneyRaw(r.pay),r.stage?moneyRaw(r.spent):'',r.stage?moneyRaw(r.spent-r.pay):'',amount(r.fee),r.stage?amount(r.charges):'',r.stage?amount(feeVariance):'',r.file?'yes':'no']
 })]
 if(cn7){rows[0]=['汇款序号','进度','币种','预计到账日','实际操作日期','预计净到账','已入账','到账差额','预计支出_CNY','实际支出_CNY','支出差额_CNY','预计费用_CNY','实际费用_CNY','费用差额_CNY','已关联回执'];for(const row of rows.slice(1)){row[1]=local71(row[1]);row[14]=local71(row[14])}}
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\r\n')],{type:'text/csv'}));a.download='StudyRemit-reconciliation.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function deskView6(){
 if(page==='insight7'){panel.innerHTML=lab7();calc7();return true}
 if(page==='alerts'){panel.innerHTML=alertsPage6();return true}
 return false
}

// Decision model. Compare delivered units even when the transfer sizes differ.
function rankRoutes6(routes,due,day,buffer,order){
 const days=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000)
 const rows=routes.filter(x=>x.net>0&&Number.isFinite(x.cost/x.net)&&x.cost>0).map(x=>{
  const credit=x.rows.at(-1)?.credit,slack=days(due,credit),lead=days(x.start,day)
  return {x,credit,slack,lead,unit:x.cost/x.net,fit:lead>=0&&slack>=buffer}
 })
 const eligible=rows.filter(r=>r.fit),best=Math.min(...eligible.map(r=>r.unit))
 return rows.map(r=>({...r,gap:r.fit?(r.unit/best-1)*100:null})).sort((a,b)=>Number(b.fit)-Number(a.fit)||(order==='time'?b.slack-a.slack:0)||a.unit-b.unit||b.slack-a.slack)
}
function decision6(routes){
 if(!routes.length)return '<p>No eligible routes. Check dates, limits and missing fees.</p>'
 return '<div class="controls61"><label>Sort by <select id="sort61" onchange="refresh61()"><option value="cost">Lowest cost per unit</option><option value="time">Earliest credit</option></select></label><label>Days before deadline <select id="buffer61" onchange="refresh61()">'+[0,1,2,3,5,7].map(n=>'<option value="'+n+'">'+n+(n===1?' calendar day':' calendar days')+'</option>').join('')+'</select></label></div><div id="rank61">'+decisionRows6(routes,0,'cost')+'</div>'
}
function refresh61(){
 $('rank61').innerHTML=decisionRows6(snapshot.ok,Number(val('buffer61')),val('sort61'))
}
function decisionRows6(routes,buffer,order){
 const now=new Date(),currentDay=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 const day=(!s.advanced||s.examples)&&s.today?s.today:currentDay
 const rows=rankRoutes6(routes,s.due,day,buffer,order),fits=rows.filter(r=>r.fit),first=fits[0]
 if(!rows.length)return 'No comparable amounts.'
 const summary=first?fits.length+' / '+rows.length+' routes on schedule':'No route meets this timing.'
 return '<div class="summary61" role="status">'+summary+'</div><div class="grid61">'+rows.map(({x,credit,slack,lead,unit,gap,fit})=>{
  const days=Math.abs(slack),timing=Number.isFinite(slack)?days+(days===1?' day ':' days ')+(slack<0?'late':'to spare'):'Verify deadline'
  const status=[lead<0?'Start date passed':fit?'':'Check deadline',snapshot.v===x?'Selected':''].filter(Boolean).join(' · ')
  const relative=gap>0?' · +'+(gap<0.01?'&lt;0.01':gap.toFixed(2))+'% vs lowest':''
  const fees=x.fees==null?'Fee undisclosed':'Estimated fees　¥'+money(x.fees)
  return '<article><h3>'+esc(x.q.name)+'</h3><strong>¥'+money(x.cost)+'</strong> → '+currency()+' '+money(x.net)+'<p>'+moneyRate6(unit)+' CNY / '+currency()+relative+'</p><div>'+fees+'</div><div>Start by　'+esc(x.start)+'</div><div>Expected credit　'+esc(credit||'—')+'</div><b>'+timing+'</b>'+(status?'<p>'+status+'</p>':'')+'</article>'
 }).join('')+'</div>'
}
