// Workspace exports, calendar and email handoff, and family review.
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(book,null,2)],{type:'application/json'}));a.download='StudyRemit-workspace.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
async function restore(file){if(!file||file.size>450000)return notify('Choose a workspace JSON below 450 KB')
 try{let b=JSON.parse(await file.text());if(!confirm('Replace all your tasks with this backup? Export your current data first.'))return
 await flush();if(busy||dirty)throw Error('Finish saving before importing')
 let r=await request('save',{book:b,rev:user.rev});user.rev=r.rev;location.reload()}catch(e){notify(e.message)}}
function summary(schedule){
 if(!schedule)return cn7?'暂无合格方案，请核对缴费条件。':'No eligible plan. Please review the payment constraints.'
 const {route,ccy,rows,start,due}=schedule
 const amount='CNY '+money(rows.reduce((sum,row)=>sum+row.pay,0))+' → '+ccy+' '+money(rows.reduce((sum,row)=>sum+row.net,0))
 const title=(cn7?'StudyRemit 缴费计划':'StudyRemit payment plan')+' · '+book.list[book.id].name
 const credit=rows.at(-1).credit||'—'
 const dates=cn7?rows.length+' 笔汇款 · 启动 '+start+' · 预计到账 '+credit:rows.length+' transfers · start '+start+' · expected credit '+credit
 return [title,route+' · '+amount,dates+(due?(cn7?' · 截止 ':' · due ')+due:''),cn7?'请核实报价和截止日期。':'Verify the quote and deadline.'].join('\n')
}

function connections(){
 const paymentSchedule=calendarSchedule(snapshot?.p,snapshot?.v)
 const date=paymentSchedule?.start,enc=encodeURIComponent
 const next=date?iso(new Date(Date.parse(date)+86400000)):''
 const title=enc(cn7?'核对学费汇款':'Review tuition transfer')
 const plan=summary(paymentSchedule)
 const schedule=date?
  '<div class="action-row"><a class="action" target="_blank" rel="noreferrer" href="https://calendar.google.com/calendar/render?action=TEMPLATE&text='+title+'&dates='+date.replace(/-/g,'')+'/'+next.replace(/-/g,'')+'">Google Calendar</a>'+
  '<a class="action" target="_blank" rel="noreferrer" href="https://outlook.live.com/calendar/0/deeplink/compose?subject='+title+'&startdt='+date+'&enddt='+next+'&allday=true">Outlook</a>'+
  '<button onclick="downloadPlan(true)">Export ICS</button></div>':'<p class="muted">Select an eligible payment plan first.</p>'
 const files='<div class="action-row">'+(date?'<button onclick="downloadPlan(false)">Export CSV</button>':'')+
  '<button onclick="backup()">Export JSON</button></div><label>Restore tasks from JSON<input type="file" accept=".json" onchange="restore(this.files[0])"></label><small>Exports are unencrypted.</small>'
 return mini('Workspace files',files)+
  disclosure('files-calendar','Calendar export',schedule)+
  disclosure('files-email','Email draft','<pre data-verbatim>'+esc(plan)+'</pre><a class="action" href="mailto:?subject='+enc(cn7?'StudyRemit 缴费方案':'StudyRemit payment plan')+'&body='+enc(plan)+'">Open email app</a>')+
  disclosure('files-rate','Reference rate','<p class="data-facts">Frankfurter · '+currency()+'/CNY</p><button class="primary" onclick="fetchRate()">Fetch rate</button><div id="fx" role="status"></div>')
}
async function fetchRate(){
 let e=$('fx');e.textContent='Fetching rate…'
 try{let r=await fetch('https://api.frankfurter.dev/v2/rates?base='+currency()+'&quotes=CNY',{signal:AbortSignal.timeout(10000),credentials:'omit'});if(!r.ok)throw Error()
 let [x]=await r.json();if(x.base!==currency()||x.quote!=='CNY'||!(Number(x.rate)>0)||!/^\d{4}-\d\d-\d\d$/.test(x.date))throw Error()
 const compared=s.advanced?(snapshot?.ok||[]).filter(a=>!a.exactPortal).map(a=>a.q):quotes
 e.innerHTML='<strong>1 '+currency()+' = '+Number(x.rate).toFixed(4)+' CNY</strong><small>'+esc(x.date)+'</small>'+
  (compared.length?table5(['Provider','Rate difference'],compared.map(q=>[esc(q.name),((q.r/10000/x.rate-1)*100).toFixed(2)+'%'])):'')+
  '<p class="muted">Reference only. Fees and quote dates may differ.</p>'
 }catch{e.textContent='Reference rate unavailable.'}
}
function team(cards){
 const form='<label>Recipient username<input id="target" autocomplete="off"></label>'+
  '<label>Snapshot text<textarea id="note" rows="5" maxlength="1400">'+esc(local71(masked5()))+'</textarea></label>'+
  '<p class="muted">Remove personal details before sharing.</p>'+
  '<button class="primary" onclick="action(\'share\',{target:$(\'target\').value,note:$(\'note\').value})">Share snapshot</button>'
 const threads=cards.map(c=>{
  const comments=c.comments.map(m=>milestone('<span data-verbatim>'+esc(m.author)+'</span> · '+esc(m.created)+' UTC','<span data-verbatim>'+esc(m.body)+'</span>')).join('')
  const revoke=c.owner===user.name?
   '<button class="soft contextual" onclick="if(confirm(\'Remove this snapshot and its comments? Recipients may keep copies.\'))action(\'revoke\',{id:'+c.id+'})">Revoke</button>':''
  const label='<span data-verbatim>'+esc(c.owner)+' → '+esc(c.recipient)+'</span> · '+esc(c.created)+' UTC · '+(c.decision?esc(c.decision.status):'Waiting for review')
  return '<article class="context-region">'+disclosure('family-thread-'+c.id,label,
   '<pre data-verbatim>'+esc(c.summary)+'</pre>'+reviewUI(c)+comments+
   '<label>Comment<input maxlength="600" id="reply'+c.id+'"></label><div class="action-row">'+
   '<button onclick="action(\'reply\',{id:'+c.id+',note:$(\'reply'+c.id+'\').value})">Post comment</button>'+revoke+'</div>')+'</article>'
 }).join('')
 return '<section><div class="line"><h2>Shared snapshots</h2>'+button5('New snapshot','revealSection("family-share","target")')+'</div>'+
  (threads||'<p>No snapshots yet.</p>')+'</section>'+disclosure('family-share','Share for review',form)
}
