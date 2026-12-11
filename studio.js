const pages={home:'◫　Overview',compare:'⇄　Compare routes',lab:'⌁　Scenario lab',calendar:'▦　Calendar',folder:'▤　Recipient & tasks',portfolio:'◈　All payments'}
let page='home',month='',shock=0,book={id:0,list:[{name:'Spring tuition',data:s}]}
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const clone=x=>JSON.parse(JSON.stringify(x))
const panel=document.createElement('div');$('result').before(panel)
function loadTask(i){
 window.lockVault?.();if(typeof wiseLive!=='undefined'){wiseLive=null;wiseHtml='';wiseSeq++;chartKey=''}
 book.id=+i;s=clone(book.list[i].data)
 for(let k in fields){let e=$('l'+k).querySelector('input');if(e.type==='checkbox')e.checked=s[k];else e.value=s[k]}
 $('refcode').value=s.ref??'NLU-0042 / SPRING 2027';$('verified').checked=false;$('msg').textContent='';month='';render()
}
function addLegacyTask(){
 let name=prompt('Name this fictional payment','Fall tuition')
 if(!name?.trim())return
 book.list.push({name:name.trim().slice(0,48),data:clone(defaults)});loadTask(book.list.length-1);go('compare')
}
function removeTask(i){if(book.list.length<2||!confirm('Delete this saved task?'))return;book.list.splice(i,1);loadTask(i<book.id?book.id-1:Math.min(book.id,book.list.length-1))}
function go(k){document.body.classList.remove('menuOpen');page=k;month='';if(s.advanced&&!s.examples)render();else refreshStudio();window.scrollTo(0,0)}
const tile=(a,b,c)=>'<section><small>'+a+'</small><strong>'+b+'</strong><small>'+c+'</small></section>'
const track=n=>'<div class="track"><div class="fill" style="width:'+n+'%"></div></div>'
const milestone=(a,b)=>'<div class="event"><b>'+a+'</b><br>'+b+'</div>'
function home({v,ok,p,best}){
 let done=s.checks.filter(Boolean).length*20,last=v.rows.at(-1),delta=v.cost-best.cost
 return '<section class="hero"><div class="tag">SELECTED PLAN　 /　 '+v.q.name.toUpperCase()+'</div><h1>¥'+money(v.cost)+'</h1>Estimated spending to deliver '+currency()+' '+money(v.net)+'<br><button onclick="go(\'compare\')">Edit payment　→</button></section><div class="tiles">'+tile('First transfer',v.start,v.rows.length+' transfers planned')+tile('Final credit',last.credit,'Due '+p.due)+tile('Effective CNY / '+currency()+'',(v.cost/v.net).toFixed(4),'Includes ¥'+money(v.fees)+' added charges')+'</div><div class="pair"><section><h2>Route comparison</h2><p class="muted">'+(p.budget?'Net '+currency()+' · higher is better':'Total CNY · lower is better')+' · eligible routes only</p>'+ok.map(x=>'<div class="line"><b>'+x.q.name+'</b>'+money(p.budget?x.net:x.cost)+'</div>'+track(100*(p.budget?x.net:x.cost)/Math.max(...ok.map(y=>p.budget?y.net:y.cost)))).join('')+milestone('First ranked option · '+best.q.name,p.budget?'Delivery gap vs first · '+currency()+' '+money(best.net-v.net):'Cost vs first · ¥'+money(delta))+'<button onclick="go(\'lab\')">Stress-test rates ↗</button></section><section><h2>Payment readiness</h2><div class="ring" style="background:conic-gradient(#7664ef '+done+'%,var(--line) 0)"><b>'+done+'%</b></div><p>'+s.checks.filter(Boolean).length+' of 5 manual checks complete</p><button onclick="go(\'folder\')">Open checklist →</button></section></div><section><div class="line"><h2>Upcoming milestones</h2><button onclick="go(\'calendar\')">View calendar</button></div>'+milestone(shift(v.start,-1,p.h),'Prepare documents and verify instructions')+milestone(v.start,'Begin transfers · confirm a fresh quote')+milestone(last.credit,'Check recipient posting independently')+'</section>'
}
function lab({p,v}){
 let calc=n=>solve({...p,accept:true},{...v.q,r:Math.round(v.q.r*(1+n/100))})
 let y=calc(shock),metric=x=>p.budget?x.net:x.cost,unit=p.budget?''+currency()+' ':'¥',points=Array.from({length:21},(_,i)=>calc(i-10)),vals=points.filter(x=>x.rows).map(metric)
 let lo=Math.min(...vals),hi=Math.max(...vals),Y=x=>170-135*(metric(x)-lo)/(hi-lo||1)
 return '<section><h2>Exchange rate sensitivity</h2><p>'+v.q.name+' · hypothetical changes to the selected rate. Fees and limits stay fixed. This is not a forecast.</p><label>Rate change　<b>'+shock+'%</b><input type="range" min="-10" max="10" value="'+shock+'" oninput="shock=+this.value;updateLab()"></label><div id="analysis">'+analysis()+'</div></section>'
 function analysis(){return (y.rows?'<div class="tiles">'+tile('Scenario rate',(y.q.r/10000).toFixed(4),'CNY / '+currency()+'')+tile(p.budget?'Delivery':'Spending',unit+money(metric(y)),'Change '+unit+money(metric(y)-metric(v)))+tile('Transfers',y.rows.length,y.late?'Misses deadline':'Starts '+y.start)+'</div>':esc(y.reason))+'<svg viewBox="0 0 540 215" role="img" aria-label="Modeled amount across rate changes"><g fill="currentColor" font-size="12"><text x="10" y="18">'+unit+money(hi)+'</text><text x="10" y="188">'+unit+money(lo)+'</text><text x="30" y="209">−10%</text><text x="262" y="209">0%</text><text x="480" y="209">+10%</text></g>'+[35,80,125,170].map(y=>'<path d="M40 '+y+' H500" stroke="#97a1bb" opacity=".3"/>').join('')+points.map((x,i)=>!x.rows?'':(i&&points[i-1].rows?'<line x1="'+(17+i*23)+'" y1="'+Y(points[i-1])+'" x2="'+(40+i*23)+'" y2="'+Y(x)+'" stroke="#7866ef" stroke-width="3"/>':'')+'<circle cx="'+(40+i*23)+'" cy="'+Y(x)+'" r="'+(i===shock+10?7:3)+'" fill="'+(x.late?'#e98a35':i===shock+10?'#12b69a':'#7866ef')+'"><title>'+(i-10)+'% · '+money(metric(x))+'</title></circle>').join('')+'</svg><small>Orange points miss the deadline. Hover a point for its value.</small><h2>Daily limit stress test</h2><div class="scroll"><table><tr><th>Daily '+currency()+'</th><th>Transfers</th><th>Start by</th><th>Outcome</th></tr>'+[.5,.75,1,1.25,1.5,2].map(f=>{let daily=Math.round(p.daily*f),x=solve({...p,daily,accept:true},y.q);return '<tr><td>'+money(daily)+'</td><td>'+(x.rows?.length||'—')+'</td><td>'+(x.start||'—')+'</td><td>'+(x.reason||(x.late?'Too late':'On time'))+'</td></tr>'}).join('')+'</table></div><small>Illustrative limits at the scenario rate. Verify actual permissions with the bank.</small>'}
}
function updateLab(){let tmp=document.createElement('div');tmp.innerHTML=lab(snapshot);$('analysis').innerHTML=tmp.querySelector('#analysis').innerHTML}
function moveMonth(n){let d=new Date(month+'-01T00:00Z');d.setUTCMonth(d.getUTCMonth()+n);month=iso(d).slice(0,7);refreshStudio()}
function calendar({p,v}){
 month=month||v.start.slice(0,7)
 let events={},add=(d,t,c='')=>(events[d]??=[]).push('<span class="'+c+'">'+t+'</span>')
 add(p.due,'Deadline','due');add(shift(v.start,-1,p.h),'Prepare');p.h.forEach(d=>add(d,'Closed','due'))
 v.rows.forEach((a,i)=>{add(a.date,'Send '+(i+1));add(a.credit,'Credit '+(i+1),'credit')})
 let d=new Date(month+'-01T00:00Z'),cells='<div></div>'.repeat((d.getUTCDay()+6)%7)
 while(iso(d).startsWith(month)){cells+='<div class="day">'+d.getUTCDate()+(events[iso(d)]||[]).join('')+'</div>';d.setUTCDate(d.getUTCDate()+1)}
 return '<section><div class="line"><button onclick="moveMonth(-1)">←</button><strong>'+month+'</strong><button onclick="moveMonth(1)">→</button></div><br><div class="month">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>'<small>'+x+'</small>').join('')+cells+'</div><p>Estimated credit dates · '+v.q.name+'</p><button onclick="downloadPlan(true)">Export calendar .ics</button> <button onclick="downloadPlan(false)">Export schedule .csv</button></section>'+v.rows.map((a,i)=>milestone('Transfer '+(i+1)+' · '+a.date,'Pay ¥'+money(a.pay)+' → gross '+currency()+' '+money(a.gross)+' · expected credit '+a.credit)).join('')
}
function downloadPlan(ics){
 let {v,p}=snapshot,lines=['send,gross_'+currency().toLowerCase()+',pay_cny,arrival,credit',...v.rows.map(a=>[a.date,(a.gross/100).toFixed(2),(a.pay/100).toFixed(2),a.arrive,a.credit].join(','))]
 if(cn7)lines[0]='汇出日期,汇出金额_'+currency()+',人民币支出,到达日期,学校入账日期'
 if(ics){let stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',events=[[p.due,'Credit deadline'],[shift(v.start,-1,p.h),'Prepare documents'],...v.rows.flatMap((a,i)=>[[a.date,'Transfer '+(i+1)],[a.credit,'Verify credit '+(i+1)]])]
 lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//StudyRemit//Demo//EN',...events.flatMap(([d,t],i)=>['BEGIN:VEVENT','UID:'+stamp+i+'@studyremit.demo','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+d.replace(/-/g,''),'SUMMARY:StudyRemit '+(cn7?'演示':'DEMO')+' - '+local71(t),'BEGIN:VALARM','ACTION:DISPLAY',(cn7?'DESCRIPTION:核对 StudyRemit 演示日程':'DESCRIPTION:Review StudyRemit demo milestone'),'TRIGGER:-P1D','END:VALARM','END:VEVENT']),'END:VCALENDAR']}
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics?'':'\uFEFF',lines.join('\r\n')+'\r\n'],{type:ics?'text/calendar':'text/csv'}));a.download='StudyRemit-demo.'+(ics?'ics':'csv');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
window.refreshStudio=()=>{
 document.body.dataset.page=page
 chrome6()
 if(window.coreView?.())return
 if(window.extraView?.())return
 panel.innerHTML=page==='portfolio'?book.list.map((x,i)=>'<section><h2>'+esc(x.name)+'</h2>'+esc(x.data.due)+' · '+(x.data.budget?'CNY budget '+esc(x.data.b):currency(x.data)+' invoice '+esc(x.data.amount))+track(x.data.checks.filter(Boolean).length*20)+'<button onclick="loadTask('+i+');go(\'home\')">Open</button> <button class="soft" onclick="removeTask('+i+')">Delete</button></section>').join(''):['compare','folder'].includes(page)?'':snapshot?.v?({home,lab,calendar}[page])(snapshot):'<section><h2>Review payment settings</h2>'+esc($('result').querySelector('h1')?.textContent||$('result').textContent)+'<p><button onclick="go(\'compare\')">Check routes and constraints →</button></p></section>'
}
