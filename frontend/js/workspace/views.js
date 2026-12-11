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
  ['rates','Quotes','M4 3h16v18H4zM8 8h8M8 12h8M8 16h4'],
  ['portals','Portal totals','M4 5h16v14H4zM4 9h16M8 14h7'],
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
const accountPages=new Set(['settings','security7','admin'])
let schools6=[],edit6=0,schoolsLoaded6=false
try{document.body.classList.toggle('dark',localStorage.getItem('theme6')==='dark')}catch{}
function theme6(){document.body.classList.toggle('dark');try{localStorage.setItem('theme6',document.body.classList.contains('dark')?'dark':'light')}catch{}}
function chrome6(){
 workspaceNavigation(groups6, page)
 const options = accountPages.has(page) ? [] : book.list.map((task, index) => {
  const builtIn = index === 0 && task.name === 'Spring tuition' && !task.data.advanced && task.data.today === defaults.today && task.data.due === defaults.due
  const label = builtIn && typeof local71 === 'function' ? local71(task.name) : task.name
  return `<option data-verbatim value="${index}" ${index === book.id ? 'selected' : ''}>${esc(label)}</option>`
 })
 $('toolbar').innerHTML = `<div class="line">
  <h1 tabindex="-1">${titles6[page]}</h1>
  ${options.length ? `<div class="picker">
   <select aria-label="Payment task" onchange="loadTask(this.value)">${options.join('')}</select>
   <button type="button" class="${['home','portfolio'].includes(page)?'primary':'soft'}" onclick="addTask()">${navigationIcon('M12 5v14M5 12h14')}<span>New payment</span></button>
  </div>` : ''}
 </div>`
 renderPaymentNext()
 updateAlertCount()
}
function renderPaymentNext(){
 const step=$('payment-next'),result=$('result')
 step.hidden=true
 result.hidden=false
 if(page!=='compare')return

 const balance=s.budget?Number(s.b):Number(s.amount)-Number(s.paid)
 if(!s.budget&&Number(s.amount)>0&&balance<=0)return

 if(s.advanced&&!s.examples){
  const missing=[]
  if(!s.schoolKey)missing.push(['lschoolKey','School or recipient'])
  if(!(balance>0))missing.push(s.budget?['lb','Budget · CNY']:['lamount','Invoice amount'])
  if(!s.due)missing.push(['ldue','Credit deadline'])
  if(!(Number(s.single)>0&&Number(s.daily)>0))
   missing.push([Number(s.single)>0?'ldaily':'lsingle','Verified per-transfer and daily limits'])
  if(missing.length){
   result.hidden=true
   result.before(step)
   step.hidden=false
   step.innerHTML=mini('Complete payment details',
    '<ul>'+missing.map(([,label])=>'<li>'+label+'</li>').join('')+'</ul>'+
    button5('Edit payment details','openPaymentDetails("'+missing[0][0]+'")'))
   return
  }
  if(!isCMU72(s)&&!(s.offers||[]).some(quote=>quote.kind!=='Course simulation')){
   result.hidden=true
   result.before(step)
   step.hidden=false
   step.innerHTML=mini('Add a quote for this payment',button5('Manage quotes','go("rates")'))
   return
  }
 }
 if(!snapshot?.v)return
 result.after(step)
 step.hidden=false
 step.innerHTML='<div class="action-row">'+
  (s.ledger?button5('View payment tracking','navigateWorkspace("ledger")'):
   '<button class="primary" type="button" onclick="startTrackingPlan()">Confirm and start tracking</button>')+
  button5('Print or save as PDF','print()',true)+'</div>'
}
function openPaymentDetails(label){
 document.querySelector('.compare-inputs-toggle').setAttribute('aria-expanded','true')
 const advanced=$(label).closest('details')
 if(advanced)advanced.open=true
 $(label).querySelector('input').focus()
}
function addTask(){
 const dialog=$('modal6')
 const schools=allSchools6()
 dialog.innerHTML='<form id="new6"><h2>New payment</h2>'+
  field('title6','Payment name',local71('Spring tuition'),'text','required maxlength="64"')+
  field('recipient6','School or recipient','','text','list="schools6List" maxlength="120" autocomplete="off"')+
  '<datalist id="schools6List">'+[...new Set(schools.map(x=>x.name))].map(name=>'<option value="'+esc(name)+'">').join('')+'</datalist>'+
  select('cc6','Recipient currency',currencies,currency())+
  select('purpose6','Purpose',['Tuition','Living expenses'],'Tuition')+
  field('due6','Credit deadline',iso(new Date(Date.now()+30*86400000)),'date','required')+
  field('amount6','Invoice amount · '+currency(),'','number','required min="0.01" max="9999999" step="0.01"')+
  '<div class="action-row"><button type="submit">Create payment</button><button type="button" class="soft">Cancel</button></div></form>'
 const form=$('new6')
 const updateAmountLabel=()=>{
  $('amount6').labels[0].firstChild.textContent=val('purpose6')==='Living expenses'?'Budget · CNY':'Invoice amount · '+val('cc6')
 }
 $('recipient6').addEventListener('change',()=>{
  const school=schools.find(x=>x.name===val('recipient6'))
  if(school){
   $('cc6').value=school.currency
   updateAmountLabel()
  }
 })
 $('cc6').addEventListener('change',updateAmountLabel)
 $('purpose6').addEventListener('change',updateAmountLabel)
 form.querySelector('button[type="button"]').onclick=()=>dialog.close()
 form.onsubmit=e=>{
  e.preventDefault()
  try{
   const budget=val('purpose6')==='Living expenses',amount=val('amount6'),due=val('due6')
   const recipient=val('recipient6'),c=val('cc6')
   const school=schools.find(x=>x.name===recipient&&x.currency===c)
   create5(val('title6'),c,school?.url||'',recipient,school?.pattern||'',{budget,due,[budget?'b':'amount']:amount})
   dialog.close()
  }catch(err){notify(err.message)}
 }
 dialog.showModal()
}
function lockSession6(){
 ready=false;lockVault();$('modal6').close();panel.innerHTML='';$('result').textContent='';document.body.classList.add('locked');$('authError').textContent='Session changed or expired. Please sign in again.'
}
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
function updateAlertCount(){
 const count=activeAlerts6().filter(alert=>!alert.opened).length
 const badge=$('account-alert-count')
 badge.textContent=count?'· '+count:''
 badge.hidden=count===0
}
async function readAlert6(i){try{let a=activeAlerts6()[i];await request('readAlert',{watch:a.watch,stamp:a.stamp});await pull5();refreshStudio()}catch(e){notify(e.message)}}
function alertsPage6(){
 const alerts=activeAlerts6()
 const items=book.list.flatMap((t,i)=>(t.data.watches||[]).map(w=>[esc(t.name),esc(w.bank),esc(w.c),esc(w.side+' or equal to '+w.target),button5('Manage','loadTask('+i+');go("markets");revealSection("market-history","targetRate")',true)]))
 return '<section><div class="line"><h2>Triggered alerts</h2>'+button5('Set a target','go("markets");revealSection("market-history","targetRate")')+'</div>'+
  (alerts.map((x,i)=>milestone(esc(x.w.bank)+' · CNY '+moneyRate6(x.rate)+' / '+esc(x.w.c),esc(book.list[x.w.i].name)+' · '+esc(x.stamp)+' '+(x.opened?'Read':button5('Mark read','readAlert6('+i+')')))).join('')||'<p>No alerts triggered.</p>')+'</section>'+
  disclosure('alert-targets','Rate alerts',(items.length?table5(['Payment','Source','Currency','Target',''],items):'<p>No alert targets yet.</p>')+button5('Enable browser notifications','enableAlerts()',true))
}
const moneyRate6=x=>Number(x).toFixed(4)
function overview6(){
 let v=snapshot?.v,l=s.ledger,c=l?.ccy||currency(),t=l?totals(l):null,covered=!s.budget&&+s.amount>0&&+s.paid>=+s.amount
 const schedule=calendarSchedule(snapshot?.p,v)
 const cost=schedule?.rows.reduce((sum,row)=>sum+row.pay,0)
 const net=schedule?.rows.reduce((sum,row)=>sum+row.net,0)
 const title=l?'Tracked plan cost':v?(!s.advanced||s.examples?'Simulated cost':'Estimated cost'):covered?'Invoice paid':'No eligible quote'
 const total=schedule?'<strong class="key-figure">¥'+money(cost)+'</strong>':''
 const detail=schedule?'<p class="data-facts">Net credit '+c+' '+money(net)+' · '+esc(schedule.route)+'</p>':''
 let hero='<section class="hero principal"><div class="heroCopy"><h2>'+title+'</h2>'+total+detail+button5(l||covered?'View payment tracking':v?'Compare routes':'Payment details',l||covered?'go("ledger")':'go("compare")')+'</div></section>'
 let metrics='<div class="tiles">'+tile('Credit deadline',esc(schedule?.due||s.due),'')+tile('Expected final credit',esc(schedule?.rows.at(-1).credit||'—'),'')+tile('All-in CNY / '+c,net>0?moneyRate6(cost/net):'—','')+'</div>'
 let progress=l?Math.min(100,100*t.posted/l.goal):covered?100:0
 let steps=l?l.rows.slice(0,5).map((r,i)=>'<li><span>'+esc(r.date)+'</span><b>Transfer '+(i+1)+'</b><small>'+esc(stages[r.stage])+'</small></li>').join(''):v?[[shift(v.start,-1,snapshot.p.h),'Prepare documents'],[v.start,'Start transfers'],[v.rows.at(-1).credit,'Confirm school credit']].map(([d,n])=>'<li><span>'+d+'</span><b>'+n+'</b></li>').join(''):''
 let status=l||covered?mini('Payment progress','<div class="progress6"><strong>'+Math.round(progress)+'%</strong>'+(l?'<span>'+c+' '+money(t.posted)+' credited</span>':'')+'</div>'+track(progress)):''
 return hero+metrics+status+
  (steps?disclosure('overview-milestones','Upcoming milestones','<ol class="timeline6">'+steps+'</ol>'):'')+
  disclosure('overview-reference','Reference rate','<div id="overviewFx6"></div>')
}
function updateOverviewMarket6(){
 let e=$('overviewFx6');if(!e)return
 let c=currency(),f=marketData.feeds.History,rows=(f?.data||[]).filter(x=>x.c===c).sort((a,b)=>a.date.localeCompare(b.date)).slice(-30),last=rows.at(-1)
 e.innerHTML='<p class="data-facts">CNY / '+c+'</p>'
 if(last){let delta=100*(last.rate/rows[0].rate-1)
 e.innerHTML+='<strong>'+moneyRate6(last.rate)+'</strong> <span class="pill">'+(delta>0?'+':'')+delta.toFixed(2)+'%</span><p class="data-facts">Frankfurter · '+esc(last.date)+(freshFeed(f)?'':' · stale')+'</p>'+plot6(rows)}
 else e.innerHTML+='<p>No dated reference rates.</p>'
 e.innerHTML+=button5('Exchange rates','go("markets")',true)
}
function plot6(rows){
 let rates=rows.map(x=>x.rate),lo=Math.min(...rates),hi=Math.max(...rates),pad=(hi-lo||.01)*.12,start=Date.parse(rows[0].date||rows[0].stamp),end=Date.parse(rows.at(-1).date||rows.at(-1).stamp)
 let pts=rows.map(x=>[66+510*(Date.parse(x.date||x.stamp)-start)/(end-start||1),174-150*(x.rate-lo+pad)/(hi-lo+2*pad)])
 let grid=Array.from({length:5},(_,i)=>'<path d="M66 '+(24+i*37.5)+'H576" stroke="currentColor" opacity=".12"/><text x="0" y="'+(29+i*37.5)+'">'+(hi+pad-i*(hi-lo+2*pad)/4).toFixed(4)+'</text>').join('')
 return '<svg class="plot6" viewBox="0 0 600 212" role="img" aria-label="Historical rates from '+moneyRate6(lo)+' to '+moneyRate6(hi)+'">'+grid+'<polyline class="plot-line" points="'+pts.join(' ')+'" fill="none" stroke-width="2" stroke-linejoin="round"/>'+pts.map(([x,y],i)=>'<circle class="plot-point" cx="'+x+'" cy="'+y+'" r="'+(i===pts.length-1?5:3)+'" ><title>'+esc(rows[i].date||rows[i].stamp)+' · '+rows[i].rate+'</title></circle>').join('')+'<text x="66" y="203">'+iso(new Date(start))+'</text><text text-anchor="end" x="576" y="203">'+iso(new Date(end))+'</text></svg>'
}
async function loadSchools6(){try{schools6=await request('schools');schoolsLoaded6=true;if(page==='schools')refreshStudio()}catch(e){notify(e.message)}}
function allSchools6(){
 let builtin=schools5.map(([name,currency,url])=>({name,currency,url,builtin:true}))
 let old=book.list.flatMap(t=>(t.data.templates||[]).map(([name,currency,url,pattern])=>({name,currency,url,pattern}))).filter(x=>!schools6.some(y=>x.name===y.name&&x.currency===y.currency))
 return [...schools6,...builtin,...old]
}
function useSchool6(i){let x=allSchools6()[i];try{create5(x.name,val('dest6'+i),x.url,x.name,x.pattern||'')}catch(e){notify(e.message)}}
function schoolForm6(i=-1){
 let x=allSchools6()[i]||{currency:currency(),pattern:'{name} / {id} / {invoice}'},d=$('modal6');edit6=x.id||0
 d.innerHTML='<form id="school6"><h2>'+(edit6?'Edit school':'Save school')+'</h2>'+field('n6','School or campus',x.name)+select('c6','Default currency',currencies,x.currency)+field('u6','Official public instructions · HTTPS',x.url,'url')+field('p6','Reference template · placeholders only',x.pattern||'{name} / {id} / {invoice}')+'<p>Use {name}, {id}, {invoice} or {code}. Keep personal details in the recipient vault.</p><button>Save school</button> <button type="button" class="soft" onclick="$(\'modal6\').close()">Cancel</button><p id="schoolError6" role="alert"></p></form>'
 d.showModal();$('school6').onsubmit=async e=>{e.preventDefault();try{schools6=await request('saveSchool',{id:edit6,name:val('n6'),currency:val('c6'),url:val('u6'),pattern:val('p6')});d.close();refreshStudio()}catch(err){$('schoolError6').textContent=err.message}}
}
async function deleteSchool6(id){if(!confirm('Remove this saved school? Existing payment tasks stay unchanged.'))return;try{schools6=await request('deleteSchool',{id});refreshStudio()}catch(e){notify(e.message)}}
function schoolView6(){
 const rows=allSchools6().map((x,i)=>'<section data-index="'+esc(x.name+' '+x.currency)+'"><div class="workspace-row"><div><h2 data-verbatim>'+esc(x.name)+'</h2><span class="data-facts">'+esc(x.currency)+'</span></div>'+
  button5('Create payment','useSchool6('+i+')')+'</div>'+
  disclosure('school-details-'+i,'School details',link(x.url,'Payment instructions')+select('dest6'+i,'Invoice currency',currencies,x.currency)+
   '<div class="action-row">'+button5(x.id?'Edit':'Save a copy','schoolForm6('+i+')',true)+
   (x.id?button5('Delete','deleteSchool6('+x.id+')',true,true):'')+'</div>')+'</section>')
 return '<section><div class="line">'+field('filter6','School or currency','','search','oninput="filterSchools6()"')+button5('Add school','schoolForm6()')+'</div></section>'+
  '<div id="schoolsGrid6">'+rows.join('')+'</div><p id="schoolsEmpty6" hidden>No matching schools.</p>'
}
function filterSchools6(){
 const query=val('filter6').toLowerCase(),rows=[...$('schoolsGrid6').children]
 for(const row of rows)row.hidden=!row.dataset.index.toLowerCase().includes(query)
 $('schoolsEmpty6').hidden=rows.some(row=>!row.hidden)
}
function budgetChart6(){
 let b=s.planBudget;if(!b)return ''
 let parts=[['Tuition',b.tuition,'allocation-tuition'],['Living expenses',b.monthly*b.months,'allocation-living'],['Other',b.extra,'allocation-other']],sum=parts.reduce((a,x)=>a+x[1],0)
 return disclosure('budget-allocation','Planned allocation','<div class="stack6" aria-hidden="true">'+parts.map(([,v,k])=>'<i class="'+k+'" style="width:'+100*v/(sum||1)+'%"></i>').join('')+'</div><div class="line">'+parts.map(([n,v,k])=>'<span><i class="dot6 '+k+'"></i>'+n+'　<b>¥'+money(v)+'</b></span>').join('')+'</div>')
}
function ledgerHead6(){
 let l=s.ledger;if(!l)return ''
 let counts=stages.map((_,i)=>l.rows.filter(x=>x.stage===i).length)
 const t=totals(l)
 return disclosure('ledger-reconcile','Reconciliation','<div class="tiles">'+
  tile('Spending variance · CNY',money(t.delta))+tile('Added fees · CNY',t.fees===null?'Undisclosed':money(t.fees),feeVarianceText(t.feeDelta))+'</div>'+
  '<div class="stages6">'+stages.map((n,i)=>'<div><small>'+esc(n)+'</small><strong>'+counts[i]+'</strong></div>').join('')+'</div>'+button5('Export reconciliation CSV','exportLedger6()',true))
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
function decorateLedger6(){
 if(!s.ledger)return
 s.ledger.rows.forEach((r,i)=>{
 const details=$('stage'+i).closest('details').querySelector('.details-content')
 if(r.stage){
  const feeVariance=Number.isFinite(r.charges)&&Number.isFinite(r.fee)?r.charges-r.fee:null
  details.insertAdjacentHTML('afterbegin','<div class="delta6">Spending variance ¥'+money(r.spent-r.pay)+'　·　'+feeVarianceText(feeVariance)+'</div>')
 }
 if(r.file){let f=fileList.find(x=>x.id===r.file);details.insertAdjacentHTML('beforeend',f?button5('Download linked receipt · '+f.filename,"fileOp('download','"+f.id+"')",true):'<p class="warn">Linked file unavailable. Select a replacement.</p>')}
 let sync=()=>{let n=stages.indexOf($('stage'+i).value);$('spent'+i).disabled=$('fees'+i).disabled=n===0;$('net'+i).disabled=n!==3}
 $('stage'+i).onchange=sync;sync()
 })
}
function deskView6(){
 if(page==='insight7'){panel.innerHTML=lab7();calc7();return true}
 if(page==='home'){panel.innerHTML=overview6();updateOverviewMarket6();return true}
 if(page==='schools'){panel.innerHTML=schoolView6();return true}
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
