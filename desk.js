// Workspace navigation, overview, independent school directory and reconciliation tools.
pages.alerts='◌ Alerts'
const groups6=[
 ['Workspace',[['home','Overview','M3 3h7v8H3z M14 3h7v5h-7z M3 15h7v6H3z M14 12h7v9h-7z'],['portfolio','Payments','M3 6h18v14H3z M7 6V3h10v3 M3 11h18'],['ledger','Settlement','M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6M9 12h6M9 16h3'],['budgets','Budgets','M4 5h15v4M4 5v15h17V9H4M21 13h-6v4h6'],['calendar','Calendar','M3 5h18v16H3z M7 3v4m10-4v4M3 10h18M7 14h3m4 0h3']]],
 ['Rates & planning',[['markets','Market pulse','M3 18l5-7 5 4 8-11M15 4h6v6'],['compare','Compare routes','M3 7h17l-4-4M21 17H4l4 4'],['rates','Quote desk','M4 3h16v18H4zM8 8h8M8 12h8M8 16h4'],['portals','Portal totals','M4 5h16v14H4zM4 9h16M8 14h7'],['lab','Scenario lab','M3 8h5m4 0h9M3 16h9m4 0h5M8 5h4v6H8zM12 13h4v6h-4z']]],
 ['People & records',[['team','Family review','M8 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-2a6 6 0 0 1 12 0v2M16 5a4 4 0 0 1 0 7m1 3q5 1 5 6'],['schools','School library','M2 9l10-6 10 6H2M5 12v6m7-6v6m7-6v6M2 21h20'],['vault','Recipient vault','M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3'],['guide','Branch guide','M4 4h7l1 2 1-2h7v16h-7l-1 1-1-1H4zM12 6v14'],['folder','Checklist','M3 6l2 2 4-4m3 2h9M3 13l2 2 4-4m3 2h9M3 20l2 2 4-4m3 2h9']]],
 ['Settings',[['alerts','Alerts','M4 17h16l-2-4V9a6 6 0 1 0-12 0v4zM10 20q2 3 4 0'],['links','Connections','M10 14l4-4M9 8l3-3a5 5 0 0 1 7 7l-3 3M15 16l-3 3a5 5 0 0 1-7-7l3-3'],['admin','Administration','M12 3l8 3v6q0 6-8 10-8-4-8-10V6zM8 12l3 3 5-6']]]
]
const icon6=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"/></svg>'
const brand6='<div class="brand"><i>↗</i>StudyRemit</div>'
const titles6=Object.fromEntries(groups6.flatMap(g=>g[1].map(([k,n])=>[k,n])))
let schools6=[],edit6=0,schoolsLoaded6=false
try{document.body.classList.toggle('dark',localStorage.getItem('theme6')==='dark')}catch{}
function theme6(){document.body.classList.toggle('dark');try{localStorage.setItem('theme6',document.body.classList.contains('dark')?'dark':'light')}catch{}}
function globe6(){
 let lines='',dots=''
 for(let i=1;i<9;i++)lines+='<ellipse cx="202" cy="137" rx="'+(i*14)+'" ry="114"/>'
 for(let i=-5;i<=5;i++){let y=i*20,w=Math.sqrt(114**2-y*y);lines+='<path d="M'+(202-w)+' '+(137+y)+'q'+w+' '+(26-i*3)+' '+(2*w)+' 0"/>'}
 for(let [x,y] of [[74,163],[323,101],[216,78]])dots+='<circle cx="'+x+'" cy="'+y+'" r="12" fill="#6af0c2" opacity=".19"/><circle cx="'+x+'" cy="'+y+'" r="4.5" fill="#baffdf"/>'
 return '<svg class="globe" aria-hidden="true" viewBox="0 0 400 270"><g transform="rotate(-24 202 137)" stroke="#81dccb" stroke-width=".8" opacity=".38" fill="none"><circle cx="202" cy="137" r="114"/>'+lines+'</g><path d="M74 163Q169 -19 323 101" fill="none" stroke="#9dffcf" stroke-width="2"/><path d="M74 163Q150 219 323 101M216 78Q308 85 340 190" fill="none" stroke="#cdfff2" stroke-dasharray="4 6"/>'+dots+'<path d="M197 53l23 2-19 12 3-9z" fill="white"/></svg>'
}
$('loginRoute').innerHTML=globe6()+'<div class="routeLabels">CNY　 →　 USD　 GBP　 EUR　 AUD　 CAD　 HKD　 SGD</div>'
function chrome6(){
 let rail=$('rail'),pos=rail.scrollTop
 rail.innerHTML=brand6+'<button class="close6" onclick="document.body.classList.remove(\'menuOpen\')">Close menu ×</button>'+groups6.map(([g,items])=>'<p>'+g+'</p>'+items.filter(([k])=>pages[k]).map(([k,n,d])=>'<button '+(page===k?'aria-current="page" class="on"':'')+' onclick="go(\''+k+'\')">'+icon6(d)+n+'</button>').join('')).join('')+'<button onclick="theme6()">◐　Switch theme</button><small>LOCAL DEMO　 /　 7.2</small>'
 rail.scrollTop=pos
 $('toolbar').innerHTML='<div class="line"><div><small class="eyebrow">PAYMENT WORKSPACE　 /　 CNY → '+currency()+'</small><h1>'+titles6[page]+'</h1></div><div class="picker"><select aria-label="Payment task" onchange="loadTask(this.value)">'+book.list.map((t,i)=>'<option value="'+i+'" '+(i===book.id?'selected':'')+'>'+esc(t.name)+'</option>').join('')+'</select>'+button5('＋ New payment','addTask()')+'</div></div>'
 updateBell6()
}
document.querySelector('header').insertAdjacentHTML('afterbegin','<button id="menu6" aria-label="Toggle navigation" onclick="document.body.classList.toggle(\'menuOpen\')">☰ Menu</button>')
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('menuOpen')})
function addTask(){
 let d=$('modal6');d.innerHTML='<form id="new6"><h2>New payment</h2><p>Use a separate task for each invoice or living allowance.</p>'+field('title6','Payment name','Spring tuition','text','required maxlength="64"')+select('cc6','Destination currency',currencies,currency())+select('purpose6','Purpose',['Tuition','Living expenses'],'Tuition')+field('due6','Recipient deadline',iso(new Date(Date.now()+30*86400000)),'date','required')+field('amount6','Invoice in destination currency or living budget in CNY','','number','required min="0.01" max="9999999" step="0.01"')+'<button type="submit">Create payment</button> <button type="button" class="soft" onclick="$(\'modal6\').close()">Cancel</button></form>'
 d.showModal();$('new6').onsubmit=e=>{e.preventDefault();try{
 let budget=val('purpose6')==='Living expenses',amount=val('amount6'),due=val('due6')
 create5(val('title6'),val('cc6'));Object.assign(s,{budget,due,[budget?'b':'amount']:amount});save();loadTask(book.id);d.close()
 }catch(err){notify(err.message)}}
}
function lockSession6(){
 ready=false;lockVault();$('modal6').close();panel.innerHTML='';$('result').textContent='';document.body.classList.add('locked');$('authError').textContent='Session changed or expired. Please sign in again.'
}
async function heartbeat6(){
 if(!ready)return
 try{let r=await request('pulse');if(r.rev!==user.rev&&!busy)statusText('Another tab saved changes. Reload before editing.',true)}
 catch(e){if(ready)statusText('Connection interrupted. Check server.',true)}
 if(ready)setTimeout(heartbeat6,30000)
}
function activeAlerts6(){
 let watches=book.list.flatMap((t,i)=>(t.data.watches||[]).map(w=>({...w,i})))
 return marketData.alerts.map(a=>({...a,w:watches.find(w=>w.id===a.watch)})).filter(a=>a.w)
}
function updateBell6(){let n=activeAlerts6().filter(a=>!a.opened).length;$('bell6').textContent=n?'Alerts · '+n:'Alerts'}
async function readAlert6(i){try{let a=activeAlerts6()[i];await request('readAlert',{watch:a.watch,stamp:a.stamp});await pull5();refreshStudio()}catch(e){notify(e.message)}}
function alertsPage6(){
 let a=activeAlerts6(),items=book.list.flatMap((t,i)=>(t.data.watches||[]).map(w=>[esc(t.name),esc(w.bank),esc(w.c),esc(w.side+' or equal to '+w.target),button5('Manage','loadTask('+i+');go("markets")',true)]))
 return mini('Rate alerts',button5('Set a target','go("markets")')+button5('Enable browser notices','enableAlerts()',true)+'<p>Matches are recorded while the server runs. Browser notices also need an open signed-in tab.</p>'+table5(['Payment','Source','Currency','Target',''],items))+mini('Recent matches',a.map((x,i)=>milestone(esc(x.w.bank)+' · CNY '+moneyRate6(x.rate)+' / '+esc(x.w.c),esc(book.list[x.w.i].name)+' · '+esc(x.stamp)+' '+(x.opened?'Read':button5('Mark read','readAlert6('+i+')')))).join('')||'No matching observations yet.')
}
const moneyRate6=x=>Number(x).toFixed(4)
function overview6(){
 let v=snapshot?.v,l=s.ledger,c=currency(),t=l?totals(l):null,covered=!s.budget&&+s.amount>0&&+s.paid>=+s.amount
 let title=v?'¥'+money(v.cost):covered?'Invoice covered':'Plan your payment'
 let sub=v?'Estimated spending for <b>'+c+' '+money(v.net)+'</b> net via '+esc(v.q.name):covered?'Check the posted amount against the final statement.':'Enter payment details and verified limits, then choose an eligible quote.'
 let hero='<section class="hero principal">'+globe6()+'<div class="heroCopy"><div class="tag">'+(!s.advanced||s.examples?'COURSE SIMULATION':'PAYMENT ESTIMATE')+'　 /　 '+esc(book.list[book.id].name)+'</div><h1>'+title+'</h1><p>'+sub+'</p>'+button5(covered?'View settlement →':'Review payment →',covered?'go("ledger")':'go("compare")')+'</div></section>'
 let metrics='<div class="tiles">'+tile('Recipient deadline',esc(s.due),v?'Latest start '+v.start:'Confirm school instructions')+tile('Expected final credit',v?v.rows.at(-1).credit:'—',v?v.rows.length+(v.rows.length===1?' planned transfer':' planned transfers'):'No active schedule')+tile('Effective CNY / '+c,v?moneyRate6(v.cost/v.net):'—',v?'Includes ¥'+money(v.fees)+' added charges':'Includes modeled fees')+'</div>'
 let progress=l?Math.min(100,100*t.posted/l.goal):covered?100:0
 let steps=l?l.rows.slice(0,5).map((r,i)=>'<li><span>'+esc(r.date)+'</span><b>Transfer '+(i+1)+'</b><small>'+esc(stages[r.stage])+'</small></li>').join(''):v?[[shift(v.start,-1,snapshot.p.h),'Prepare documents'],[v.start,'Start transfers'],[v.rows.at(-1).credit,'Confirm school credit']].map(([d,n])=>'<li><span>'+d+'</span><b>'+n+'</b></li>').join(''):''
 let side=mini('Payment progress','<div class="progress6"><strong>'+Math.round(progress)+'%</strong><span>'+(l?c+' '+money(t.posted)+' posted · '+esc(l.route):covered?'Invoice marked covered':'Start tracking in Settlement')+'</span></div>'+track(progress)+'<ol class="timeline6">'+steps+'</ol>'+button5('Open settlement','go("ledger")',true))
 let routes=snapshot?.ok||[]
 return hero+metrics+'<div class="pair"><section id="overviewFx6"></section>'+side+'</div>'+mini('Route decision',decision6(routes)+button5('Compare routes','go("compare")')+button5('Explore scenarios','go("lab")',true))+mini('Next steps',button5('Check documents','go("guide")',true)+button5('Review budget','go("budgets")',true)+button5('Invite family review','go("team")',true))
}
function updateOverviewMarket6(){
 let e=$('overviewFx6');if(!e)return
 let c=currency(),f=marketData.feeds.History,rows=(f?.data||[]).filter(x=>x.c===c).sort((a,b)=>a.date.localeCompare(b.date)).slice(-30),last=rows.at(-1)
 e.innerHTML='<div class="line"><h2>Reference rate</h2><small>CNY / '+c+'</small></div>'
 if(last){let delta=100*(last.rate/rows[0].rate-1)
 e.innerHTML+='<strong>'+moneyRate6(last.rate)+'</strong> <span class="pill">'+(delta>0?'+':'')+delta.toFixed(2)+'%</span><p class="muted">Frankfurter · '+rows.length+' observations through '+esc(last.date)+(freshFeed(f)?'':' · stale')+'</p>'+plot6(rows)}
 else e.innerHTML+='<p>Waiting for dated reference observations. The offline course example remains available.</p>'
 e.innerHTML+=button5('Explore market →','go("markets")',true)
}
function plot6(rows){
 let rates=rows.map(x=>x.rate),lo=Math.min(...rates),hi=Math.max(...rates),pad=(hi-lo||.01)*.12,start=Date.parse(rows[0].date||rows[0].stamp),end=Date.parse(rows.at(-1).date||rows.at(-1).stamp)
 let pts=rows.map(x=>[66+510*(Date.parse(x.date||x.stamp)-start)/(end-start||1),174-150*(x.rate-lo+pad)/(hi-lo+2*pad)])
 let grid=Array.from({length:5},(_,i)=>'<path d="M66 '+(24+i*37.5)+'H576" stroke="currentColor" opacity=".12"/><text x="0" y="'+(29+i*37.5)+'">'+(hi+pad-i*(hi-lo+2*pad)/4).toFixed(4)+'</text>').join('')
 return '<svg class="plot6" viewBox="0 0 600 212" role="img" aria-label="Historical rates from '+moneyRate6(lo)+' to '+moneyRate6(hi)+'"><defs><linearGradient id="shade6" x2="0" y2="1"><stop stop-color="#16b795" stop-opacity=".30"/><stop offset="1" stop-color="#16b795" stop-opacity="0"/></linearGradient></defs>'+grid+'<polygon points="66,174 '+pts.join(' ')+' '+pts.at(-1)[0]+',174" fill="url(#shade6)"/><polyline points="'+pts.join(' ')+'" stroke="#0baf91" fill="none" stroke-width="3" stroke-linejoin="round"/>'+pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===pts.length-1?5:3)+'" fill="#0baf91"><title>'+esc(rows[i].date||rows[i].stamp)+' · '+rows[i].rate+'</title></circle>').join('')+'<text x="66" y="203">'+iso(new Date(start))+'</text><text text-anchor="end" x="576" y="203">'+iso(new Date(end))+'</text></svg>'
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
 d.innerHTML='<form id="school6"><h2>'+(edit6?'Edit school':'Save school')+'</h2>'+field('n6','School or campus',x.name)+select('c6','Default currency',currencies,x.currency)+field('u6','Official public instructions · HTTPS',x.url,'url')+field('p6','Reference template · placeholders only',x.pattern||'{name} / {id} / {invoice}')+'<p>Available placeholders: {name}, {id}, {invoice}, {code}. Keep personal details in the encrypted vault.</p><button>Save school</button> <button type="button" class="soft" onclick="$(\'modal6\').close()">Cancel</button><p id="schoolError6" role="alert"></p></form>'
 d.showModal();$('school6').onsubmit=async e=>{e.preventDefault();try{schools6=await request('saveSchool',{id:edit6,name:val('n6'),currency:val('c6'),url:val('u6'),pattern:val('p6')});d.close();refreshStudio()}catch(err){$('schoolError6').textContent=err.message}}
}
async function deleteSchool6(id){if(!confirm('Remove this saved school? Existing payment tasks stay unchanged.'))return;try{schools6=await request('deleteSchool',{id});refreshStudio()}catch(e){notify(e.message)}}
function schoolView6(){
 return mini('School directory','<p>Personal templates stay in your account when a payment is deleted. Check the campus, invoice currency and current instructions before use.</p>'+button5('＋ Save school','schoolForm6()')+button5('New payment without a template','addTask()',true)+field('filter6','Search by institution or currency','','search','oninput="filterSchools6()"'))+'<div id="schoolsGrid6">'+allSchools6().map((x,i)=>'<section data-index="'+esc(x.name+' '+x.currency)+'"><span class="pill">'+(x.id?'My school':x.builtin?'Public directory':'Legacy · save a copy')+'</span><h2>'+esc(x.name)+'</h2>'+link(x.url,'Payment instructions ↗')+select('dest6'+i,'Invoice currency',currencies,x.currency)+button5('Create payment','useSchool6('+i+')')+button5(x.id?'Edit':'Save a copy','schoolForm6('+i+')',true)+(x.id?button5('Delete','deleteSchool6('+x.id+')',true):'')+'</section>').join('')+'</div>'
}
function filterSchools6(){for(let e of $('schoolsGrid6').children)e.hidden=!e.dataset.index.toLowerCase().includes(val('filter6').toLowerCase())}
function budgetChart6(){
 let b=s.planBudget;if(!b)return mini('Plan your term','Enter funding and spending below. Save the budget to compare the plan with payments already recorded.')
 let parts=[['Tuition',b.tuition,'#10967e'],['Living expenses',b.monthly*b.months,'#4977d2'],['Other',b.extra,'#d39b43']],sum=parts.reduce((a,x)=>a+x[1],0)
 return mini('Planned allocation','<div class="stack6">'+parts.map(([n,v,k])=>'<i title="'+n+'" style="background:'+k+';width:'+100*v/(sum||1)+'%"></i>').join('')+'</div><div class="line">'+parts.map(([n,v,k])=>'<span><i class="dot6" style="background:'+k+'"></i>'+n+'　<b>¥'+money(v)+'</b></span>').join('')+'</div>')
}
function ledgerHead6(){
 let l=s.ledger;if(!l)return ''
 let counts=stages.map((_,i)=>l.rows.filter(x=>x.stage===i).length)
 return mini('Transfer status','<div class="stages6">'+stages.map((n,i)=>'<div><small>'+esc(n)+'</small><strong>'+counts[i]+'</strong></div>').join('')+'</div>'+button5('Export reconciliation CSV','exportLedger6()',true)+button5('Receipts ↓',"document.getElementById('upload5').scrollIntoView({block:'center'})",true))
}
function exportLedger6(){
 let rows=[['transfer','stage','currency','planned_credit','event_date','expected_net','posted','net_variance','planned_cny','spent_cny','cost_variance_cny','planned_fees_cny','fees_cny','fee_variance_cny','receipt_linked'],...s.ledger.rows.map((r,i)=>[i+1,stages[r.stage],currency(),r.credit,r.dateActual||'',moneyRaw(r.net),r.stage===3?moneyRaw(r.actual):'',r.stage===3?moneyRaw(r.actual-r.net):'',moneyRaw(r.pay),r.stage?moneyRaw(r.spent):'',r.stage?moneyRaw(r.spent-r.pay):'',moneyRaw(r.fee),r.stage?moneyRaw(r.charges):'',r.stage?moneyRaw(r.charges-r.fee):'',r.file?'yes':'no'])]
 if(cn7){rows[0]=['汇款序号','进度','币种','预计到账日','实际操作日期','预计净到账','已入账','到账差额','预计支出_CNY','实际支出_CNY','支出差额_CNY','预计费用_CNY','实际费用_CNY','费用差额_CNY','已关联回执'];for(const row of rows.slice(1)){row[1]=local71(row[1]);row[14]=local71(row[14])}}
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\r\n')],{type:'text/csv'}));a.download='StudyRemit-reconciliation.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function decorateLedger6(){
 if(!s.ledger)return
 s.ledger.rows.forEach((r,i)=>{
 let section=$('stage'+i).closest('section');section.classList.add('transfer6')
 if(r.stage) section.querySelector('h2').insertAdjacentHTML('afterend','<div class="delta6">Spending variance ¥'+money(r.spent-r.pay)+'　·　Fee variance ¥'+money(r.charges-r.fee)+'</div>')
 if(r.file){let f=fileList.find(x=>x.id===r.file);section.insertAdjacentHTML('beforeend',f?button5('Download linked receipt · '+f.filename,"fileOp('download','"+f.id+"')",true):'<p class="warn">Linked file unavailable. Select a replacement.</p>')}
 let sync=()=>{let n=stages.indexOf($('stage'+i).value);$('spent'+i).disabled=$('fees'+i).disabled=n===0;$('net'+i).disabled=n!==3}
 $('stage'+i).onchange=sync;sync()
 })
}
function deskView6(){
 if(page==='insight7'){panel.innerHTML=lab7();calc7();return true}
 if(page==='security7'){security7();return true}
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
 return '<div class="controls61"><label>Rank by <select id="sort61" onchange="refresh61()"><option value="cost">Lowest effective cost</option><option value="time">Earliest credit</option></select></label><label>Arrival cushion <select id="buffer61" onchange="refresh61()">'+[0,1,2,3,5,7].map(n=>'<option value="'+n+'">'+n+' calendar days</option>').join('')+'</select></label></div><div id="rank61">'+decisionRows6(routes,0,'cost')+'</div><p>Based on modeled charges and expected dates. Premium compares CNY per net unit among routes meeting your cushion. Sorting does not change your selected plan. Verify the final quote before paying.</p>'
}
function refresh61(){
 $('rank61').innerHTML=decisionRows6(snapshot.ok,Number(val('buffer61')),val('sort61'))
}
function decisionRows6(routes,buffer,order){
 const now=new Date(),day=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 const rows=rankRoutes6(routes,s.due,day,buffer,order),fits=rows.filter(r=>r.fit),first=fits[0]
 if(!rows.length)return 'No comparable amounts.'
 const summary=first?'<strong>'+esc(first.x.q.name)+'</strong> · '+(order==='time'?'Earliest expected credit':'Lowest modeled unit cost')+' · '+fits.length+'/'+rows.length+' meet timing':'No route meets this timing. Review the schedule before proceeding.'
 return '<div class="summary61" role="status">'+summary+'</div><div class="grid61">'+rows.map(({x,credit,slack,lead,unit,gap,fit})=>'<article><small>'+(fit?'ON SCHEDULE':lead<0?'START DATE PASSED':'CHECK TIMING')+(snapshot.v===x?' · SELECTED':'')+'</small><h3>'+esc(x.q.name)+'</h3><strong>¥'+money(x.cost)+'</strong> → '+currency()+' '+money(x.net)+'<p>'+moneyRate6(unit)+' CNY / '+currency()+' · '+(gap===null?'Outside ranking':gap===0?'Lowest unit cost':'+'+(gap<0.01?'&lt;0.01':gap.toFixed(2))+'% premium')+'</p><div>Modeled charges　¥'+money(x.fees)+'</div><div>Start by　'+esc(x.start)+'</div><div>Expected credit　'+esc(credit||'—')+'</div><b>'+(Number.isFinite(slack)?Math.abs(slack)+' days '+(slack<0?'late':'to spare'):'Verify deadline')+'</b></article>').join('')+'</div>'
}
