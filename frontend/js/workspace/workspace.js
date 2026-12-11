const pages={home:'◫　Overview',compare:'⇄　Compare routes',lab:'⌁　Scenario lab',calendar:'▦　Calendar',folder:'▤　Recipient & tasks',portfolio:'◈　All payments'}
let page='home',month='',shock=0,book={id:0,list:[{name:'Spring tuition',data:s}]}
const clone=x=>JSON.parse(JSON.stringify(x))
const panel=document.createElement('div');$('result').before(panel)
function loadTask(i){
 window.lockVault?.();if(typeof wiseLive!=='undefined'){wiseLive=null;wiseHtml='';wiseSeq++;chartKey=''}
 book.id=+i;s=clone(book.list[i].data)
 for(let k in fields){let e=$('l'+k).querySelector('input');if(e.type==='checkbox')e.checked=s[k];else e.value=s[k]??''}
 $('refcode').value=s.ref??'NLU-0042 / SPRING 2027';$('verified').checked=false;$('msg').textContent='';month='';render()
}
function addLegacyTask(){
 let name=prompt('Name this fictional payment','Fall tuition')
 if(!name?.trim())return
 book.list.push({name:name.trim().slice(0,48),data:clone(defaults)});loadTask(book.list.length-1);go('compare')
}
function removeTask(i){if(book.list.length<2||!confirm('Delete this saved task?'))return;book.list.splice(i,1);loadTask(i<book.id?book.id-1:Math.min(book.id,book.list.length-1))}
function go(k){
 if(page==='rates'&&k!=='rates')resetQuoteEditor()
 if(page!=='compare'&&k==='compare')document.querySelector('.compare-inputs-toggle').setAttribute('aria-expanded','false')
 page=k;month=''
 if(s.advanced&&!s.examples)render()
 else refreshStudio()
 window.scrollTo(0,0)
}
const tile=(label,value,detail='')=>`<section><small>${label}</small><strong>${value}</strong>${detail?`<small>${detail}</small>`:''}</section>`
const track=n=>'<div class="track"><div class="fill" style="width:'+n+'%"></div></div>'
const milestone=(a,b)=>'<div class="event"><b>'+a+'</b><br>'+b+'</div>'
const disclosure=(id,label,body)=>`<details class="workspace-details" id="${id}"><summary>${label}</summary><div class="details-content">${body}</div></details>`
function revealSection(id,field){
 const section=$(id)
 section.open=true
 if(field)$(field)?.focus()
 else section.querySelector('summary').focus()
}
const printSections=new Map()
window.addEventListener('beforeprint',()=>{
 const selectors=page==='compare'?'#compare-schedule,#cmu-schedule':
  page==='insight7'?'#report-assumptions,#report-batches,#report-sensitivity,#report-plan':''
 if(!selectors)return
 for(const details of document.querySelectorAll(selectors)){
  printSections.set(details,details.open)
  details.open=true
 }
})
window.addEventListener('afterprint',()=>{
 for(const [details,wasOpen] of printSections)details.open=wasOpen
 printSections.clear()
})
function home({v,ok,p,best}){
 let done=s.checks.filter(Boolean).length*20,last=v.rows.at(-1),delta=v.cost-best.cost
 const planned=tile('First transfer',v.start,v.rows.length+' transfers planned')
   +tile('Final credit',last.credit,'Due '+p.due)
   +tile('Effective CNY / '+currency(),(v.cost/v.net).toFixed(4),'Includes ¥'+money(v.fees)+' added charges')
 const max=Math.max(...ok.map(route=>p.budget?route.net:route.cost))
 const routes=ok.map(route=>{
   const amount=p.budget?route.net:route.cost
   return '<div class="line"><b>'+esc(route.q.name)+'</b>'+money(amount)+'</div>'+track(100*amount/max)
 }).join('')
 const difference=p.budget?'Delivery gap vs first · '+currency()+' '+money(best.net-v.net):'Cost vs first · ¥'+money(delta)
 return `<section class="hero"><h2>Estimated spending</h2><strong class="key-figure">¥${money(v.cost)}</strong>
   <p class="data-facts">${currency()} ${money(v.net)} · ${esc(v.q.name)}</p>
   <button class="primary" onclick="go('compare')">Edit payment</button></section>
   <div class="tiles">${planned}</div><div class="pair">
   <section><h2>Route comparison</h2>${routes}${milestone('First ranked option · '+esc(best.q.name),difference)}
   <button onclick="go('lab')">Exchange rate sensitivity</button></section>
   <section><h2>Payment readiness</h2><div class="progress6"><strong>${done}%</strong></div>${track(done)}
   <button onclick="go('folder')">Open checklist</button></section></div>
   <section><div class="line"><h2>Upcoming milestones</h2><button onclick="go('calendar')">View calendar</button></div>
   ${milestone(shift(v.start,-1,p.h),'Prepare documents')}${milestone(v.start,'Begin transfers')}
   ${milestone(last.credit,'Verify school credit')}</section>`
}
function lab({p,v}){
 let calc=n=>solve({...p,accept:true},{...v.q,r:Math.round(v.q.r*(1+n/100))})
 let y=calc(shock),metric=x=>p.budget?x.net:x.cost,unit=p.budget?''+currency()+' ':'¥',points=Array.from({length:21},(_,i)=>calc(i-10)),vals=points.filter(x=>x.rows).map(metric)
 let lo=Math.min(...vals),hi=Math.max(...vals),Y=x=>170-135*(metric(x)-lo)/(hi-lo||1)
 const grid=[35,80,125,170].map(row=>`<path d="M40 ${row} H500" fill="none"/>`).join('')
 const marks=points.map((route,i)=>{
   if(!route.rows)return ''
   const x=40+i*23,y=Y(route),previous=points[i-1]
   const line=previous?.rows?`<line class="plot-line" x1="${x-23}" y1="${Y(previous)}" x2="${x}" y2="${y}"/>`:''
   return `${line}<circle class="plot-point${route.late?' is-late':''}" cx="${x}" cy="${y}" r="${i===shock+10?7:3}">
     <title>${i-10}% · ${unit}${money(metric(route))}</title></circle>`
 }).join('')
 const totals=y.rows?'<div class="tiles">'+tile('Scenario rate',(y.q.r/10000).toFixed(4),'CNY / '+currency())
   +tile(p.budget?'Net credit':'Spending',unit+money(metric(y)),'Change '+unit+money(metric(y)-metric(v)))
   +tile('Transfers',y.rows.length,y.late?'Misses deadline':'Start by '+y.start)+'</div>':esc(y.reason)
 const outcomes=[.5,.75,1,1.25,1.5,2].map(factor=>{
   const daily=Math.round(p.daily*factor),route=solve({...p,daily,accept:true},y.q)
   return [money(daily),route.rows?.length||'—',route.start||'—',esc(route.reason||(route.late?'Too late':'On time'))]
 })
 const legend=points.some(route=>route.rows&&route.late)?'<p class="chart-legend"><i aria-hidden="true"></i>Misses deadline</p>':''
 return `<section><h2>Exchange rate sensitivity</h2><p class="data-facts">${esc(v.q.name)}</p>
   <label class="scenario-slider">Rate change <span id="shockValue" aria-hidden="true">${shock}%</span>
   <input type="range" min="-10" max="10" value="${shock}" aria-valuetext="${shock}%" oninput="shock=+this.value;updateLab(this)"></label>
   <div id="analysis">${totals}<svg viewBox="0 0 540 215" role="img" aria-label="Estimated amount by exchange rate">
   <text x="10" y="18">${unit}${money(hi)}</text><text x="10" y="188">${unit}${money(lo)}</text>
   <text x="30" y="209">−10%</text><text x="262" y="209">0%</text><text x="480" y="209">+10%</text>
   ${grid}${marks}</svg>${legend}
   ${disclosure('scenario-limits','Daily transfer limits',table5(['Daily '+currency(),'Transfers','Start by','Outcome'],outcomes))}</div></section>`
}
function updateLab(slider){
 const updated=document.createElement('div')
 updated.innerHTML=lab(snapshot)
 $('shockValue').textContent=shock+'%'
 slider.setAttribute('aria-valuetext',shock+'%')
 const limitsOpen=$('scenario-limits').open
 $('analysis').replaceChildren(...updated.querySelector('#analysis').childNodes)
 $('scenario-limits').open=limitsOpen
}
function moveMonth(n){
 const date=new Date(month+'-01T00:00Z')
 date.setUTCMonth(date.getUTCMonth()+n)
 month=iso(date).slice(0,7)
 refreshStudio()
 $(n<0?'previousMonth':'nextMonth')?.focus()
}
function calendar(current){
 const schedule=calendarSchedule(current?.p,current?.v)
 if(!schedule)return ''
 month=month||(schedule.start||schedule.due||today5()).slice(0,7)
 const events={},add=(date,text,category='')=>{
  if(date)(events[date]??=[]).push('<span class="'+category+'">'+text+'</span>')
 }
 add(schedule.due,'Due','due');add(schedule.prepare,'Prepare');schedule.closures.forEach(date=>add(date,'Closed','due'))
 schedule.rows.forEach((row,i)=>{add(row.date,'Send '+(i+1));add(row.credit,'Credit '+(i+1),'credit')})
 let d=new Date(month+'-01T00:00Z'),cells='<div></div>'.repeat((d.getUTCDay()+6)%7)
 while(iso(d).startsWith(month)){cells+='<div class="day">'+d.getUTCDate()+(events[iso(d)]||[]).join('')+'</div>';d.setUTCDate(d.getUTCDate()+1)}
 const weekdays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=>'<small>'+day+'</small>').join('')
 return '<section><div class="line calendar-controls"><button type="button" id="previousMonth" aria-label="Previous month" onclick="moveMonth(-1)">'+navigationIcon('m14 6-6 6 6 6')+'</button>'+
  '<strong>'+month+'</strong><button type="button" id="nextMonth" aria-label="Next month" onclick="moveMonth(1)">'+navigationIcon('m10 6 6 6-6 6')+'</button></div>'+
  '<div class="month">'+weekdays+cells+'</div></section>'+
  disclosure('calendar-transfers','Transfer schedule','<p class="data-facts">'+esc(schedule.route)+'</p>'+
   schedule.rows.map((row,i)=>{
   const amount=Number.isFinite(row.gross)?'Gross '+schedule.ccy+' '+money(row.gross):'Net credit '+schedule.ccy+' '+money(row.net)
   return milestone('Transfer '+(i+1)+' · '+esc(row.date),'Pay ¥'+money(row.pay)+' · '+amount+(row.credit?' · Estimated school credit '+esc(row.credit):''))
  }).join(''))+
  disclosure('calendar-exports','Export schedule','<div class="action-row"><button onclick="downloadPlan(true)">Export ICS</button><button onclick="downloadPlan(false)">Export CSV</button></div>')
}
function downloadPlan(ics){
 const schedule=calendarSchedule(snapshot?.p,snapshot?.v)
 if(!schedule)return
 const amount=value=>Number.isFinite(value)?(value/100).toFixed(2):''
 const c=schedule.ccy.toLowerCase()
 let lines=['send,gross_'+c+',pay_cny,arrival,credit,expected_net_'+c,...schedule.rows.map(row=>[row.date,amount(row.gross),amount(row.pay),row.arrive,row.credit,amount(row.net)].join(','))]
 if(cn7)lines[0]='汇出日期,汇出金额_'+schedule.ccy+',人民币支出,到达日期,学校入账日期,预计净到账_'+schedule.ccy
 if(ics){let stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',events=[[schedule.due,'Credit deadline'],[schedule.prepare,'Prepare documents'],...schedule.rows.flatMap((row,i)=>[[row.date,'Transfer '+(i+1)],[row.credit,'Verify credit '+(i+1)]])].filter(([date])=>date)
 lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//StudyRemit//Demo//EN',...events.flatMap(([d,t],i)=>['BEGIN:VEVENT','UID:'+stamp+i+'@studyremit.demo','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+d.replace(/-/g,''),'SUMMARY:StudyRemit '+(cn7?'演示':'DEMO')+' - '+local71(t),'BEGIN:VALARM','ACTION:DISPLAY',(cn7?'DESCRIPTION:核对 StudyRemit 演示日程':'DESCRIPTION:Review StudyRemit demo milestone'),'TRIGGER:-P1D','END:VALARM','END:VEVENT']),'END:VCALENDAR']}
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics?'':'\uFEFF',lines.join('\r\n')+'\r\n'],{type:ics?'text/calendar':'text/csv'}));a.download='StudyRemit-demo.'+(ics?'ics':'csv');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function calendarSchedule(p,v){
 const ledger=s.ledger
 if(ledger?.rows?.length)return {route:ledger.route,ccy:ledger.ccy||currency(),start:ledger.rows[0].date,due:ledger.due,prepare:ledger.prepare,closures:ledger.closures||[],rows:ledger.rows}
 if(!v?.rows?.length)return null
 const closures=p.h||[]
 const rows=v.rows.map(row=>({...row,net:row.net??(Number.isFinite(v.q?.d)?row.gross-v.q.d:null)}))
 return {route:v.q?.name,ccy:currency(),start:v.start,due:p.due,prepare:shift(v.start,-1,closures),closures,rows}
}
let renderedTask
window.refreshStudio=()=>{
 const opened=renderedTask===s&&document.body.dataset.page===page
  ? [...panel.querySelectorAll('.workspace-details[open]')].map(details=>details.id)
  : []
 renderedTask=s
 renderWorkspace()
 for(const id of opened){const details=$(id);if(details instanceof HTMLDetailsElement)details.open=true}
}
function renderWorkspace(){
 document.body.dataset.page=page
 chrome6()
 if(window.coreView?.())return
 if(window.extraView?.())return
 if(page==='calendar'&&s.ledger?.rows.length){
  panel.innerHTML=calendar(snapshot)
  return
 }
 if(page==='portfolio'){
  const tasks=book.list.map((task,index)=>{
   const data=task.data,ledger=data.ledger
   const status=ledger?totals(ledger).gap<=0?'Fully credited':'Tracking in progress':'Plan not confirmed'
   const amount=data.budget?'CNY '+esc(data.b):currency(data)+' '+esc(data.amount)
   return '<article class="workspace-row context-region"><div><h2 data-verbatim>'+esc(task.name)+'</h2><p class="data-facts">'+amount+' · '+esc(ledger?.due||data.due)+' · '+status+'</p></div>'+
    '<div class="action-row">'+button5('Open','loadTask('+index+');go("home")',true)+
    (book.list.length>1?button5('Delete','removeTask('+index+')',true,true):'')+'</div></article>'
  }).join('')
  panel.innerHTML=tasks+disclosure('portfolio-demo','Demo payments',button5('Add demo payment','demo7()',true))
  return
 }
 panel.innerHTML=['compare','folder'].includes(page)?'':snapshot?.v?({home,lab,calendar}[page])(snapshot):'<section><h2>Review payment settings</h2>'+esc($('result').querySelector('h1')?.textContent||$('result').textContent)+'<p><button onclick="go(\'compare\')">Check routes and constraints →</button></p></section>'
}
