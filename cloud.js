let user=null,register=false,ready=false,dirty=false,busy=false,timer,last='',viewId=0
const auth=$('auth')
const accountMenu=$('account-menu')
accountMenu.addEventListener('click',e=>{
 if(e.target.closest('.account-actions button')){
  accountMenu.open=false
  accountMenu.querySelector('summary').focus()
 }
})
document.addEventListener('click',e=>{
 if(accountMenu.open&&!accountMenu.contains(e.target))accountMenu.open=false
})
accountMenu.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&accountMenu.open){accountMenu.open=false;accountMenu.querySelector('summary').focus()}
})
function notify(t){
 let e=$('notice')
 if(!e){
  e=document.createElement('div')
  e.id='notice'
  e.setAttribute('role','status')
  document.body.append(e)
 }
 e.textContent=t
 clearTimeout(e.timer)
 e.timer=setTimeout(()=>e.remove(),6000)
}
async function request(op,data={}){
 let r=await fetch('/api/'+op,{method:'POST',headers:{'Content-Type':'application/json','X-Study':'1'},body:JSON.stringify({...data,actor:user?.name})})
 let j=await r.json()
 if(!r.ok){if(user&&(r.status===401||j.error?.startsWith('Account changed')))lockSession6();throw Error(j.error||'Request failed')}
 return j
}
$('switchAuth').onclick=()=>{
 register=!register
 const label=register?'Create account':'Sign in'
 $('authTitle').textContent=label
 $('submitAuth').textContent=label
 $('switchAuth').textContent=register?'Back to sign in':'Create account'
 $('password').autocomplete=register?'new-password':'current-password'
 if(register)$('password').setAttribute('aria-describedby','passwordHelp')
 else $('password').removeAttribute('aria-describedby')
 $('passwordHelp').hidden=!register
 $('authError').textContent=''
}
auth.onsubmit=async e=>{e.preventDefault();$('submitAuth').disabled=true
 try{await request(register?'register':'login',{name:$('username').value,password:$('password').value});$('password').value='';dirty=false;busy=false;location.reload()}catch(e){$('authError').textContent=e.message;$('submitAuth').disabled=false}}
function statusText(t,bad=false){$('sync').textContent=t;$('sync').className=bad?'bad':''}
window.syncPortfolio=()=>{
 if(!ready)return
 book.list[book.id].data=clone(s)
 dirty=JSON.stringify(book)!==last
 if(!dirty&&!busy)statusText('Saved');if(dirty){statusText('Saving…');clearTimeout(timer);timer=setTimeout(flush,350)}
}
async function flush(){
 if(!ready||busy||!dirty)return
 busy=true;let payload=JSON.stringify(book)
 try{let r=await request('save',{book:JSON.parse(payload),rev:user.rev});user.rev=r.rev;last=payload;dirty=JSON.stringify(book)!==last;statusText(dirty?'Saving…':'Saved');if(dirty)setTimeout(flush,10)}
 catch(e){dirty=true;statusText('Save failed. '+e.message,true)}
 finally{busy=false}
}
window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=''}})
async function signOut(){await flush();if((dirty||busy)&&!confirm('Unsaved edits may be lost. Sign out anyway?'))return
 try{await request('logout');dirty=false;busy=false;location.reload()}catch(e){notify(e.message)}}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(book,null,2)],{type:'application/json'}));a.download='StudyRemit-workspace.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
async function restore(file){if(!file||file.size>450000)return notify('Choose a workspace JSON below 450 KB')
 try{let b=JSON.parse(await file.text());if(!confirm('Replace all your tasks with this backup? Export your current data first.'))return
 await flush();if(busy||dirty)throw Error('Finish saving before importing')
 let r=await request('save',{book:b,rev:user.rev});user.rev=r.rev;location.reload()}catch(e){notify(e.message)}}
function summary(){let v=snapshot?.v;if(cn7)return v?'StudyRemit 模拟 · '+book.list[book.id].name+'\n'+v.q.name+' · CNY '+money(v.cost)+' → '+currency()+' '+money(v.net)+'\n'+v.rows.length+' 笔汇款 · 启动 '+v.start+' · 预计到账 '+v.rows.at(-1).credit+' · 截止 '+s.due+'\n请核实汇率和截止日期。':'暂无合格方案，请核对缴费条件。';return v?'StudyRemit simulation · '+book.list[book.id].name+'\n'+v.q.name+' · CNY '+money(v.cost)+' → '+currency()+' '+money(v.net)+'\n'+v.rows.length+' transfers · start '+v.start+' · expected credit '+v.rows.at(-1).credit+' · due '+s.due+'\nPlanning only. Verify rates and deadlines.':'No eligible plan. Please review the payment constraints.'}
async function action(op,data){try{await request(op,data);refreshStudio();notify('Saved')}catch(e){notify(e.message)}}
function connections(){
 const date=snapshot?.v?.start,enc=encodeURIComponent
 const next=date?iso(new Date(Date.parse(date)+86400000)):''
 const title=enc(cn7?'核对学费汇款':'Review tuition transfer')
 const plan=summary()
 const schedule=date?
  '<div class="action-row"><a class="action" target="_blank" rel="noreferrer" href="https://calendar.google.com/calendar/render?action=TEMPLATE&text='+title+'&dates='+date.replace(/-/g,'')+'/'+next.replace(/-/g,'')+'">Google Calendar</a>'+
  '<a class="action" target="_blank" rel="noreferrer" href="https://outlook.live.com/calendar/0/deeplink/compose?subject='+title+'&startdt='+date+'&enddt='+next+'&allday=true">Outlook</a>'+
  '<button onclick="downloadPlan(true)">Export ICS</button></div>':'<p class="muted">Select an eligible payment plan first.</p>'
 return '<div class="pair">'+
  mini('Reference rate', '<p class="muted">Frankfurter · '+currency()+'/CNY</p><button class="primary" onclick="fetchRate()">Fetch rate</button><div id="fx" role="status"></div>')+
  mini('Calendar export',schedule)+
  mini('Email draft','<pre data-verbatim>'+esc(plan)+'</pre><a class="action" href="mailto:?subject='+enc(cn7?'StudyRemit 缴费方案':'StudyRemit payment plan')+'&body='+enc(plan)+'">Open email app</a>')+
  mini('Backup and export','<div class="action-row">'+(date?'<button onclick="downloadPlan(false)">Export CSV</button>':'')+
  '<button onclick="backup()">Export JSON</button></div><label>Restore tasks from JSON<input type="file" accept=".json" onchange="restore(this.files[0])"></label><small>Exports are unencrypted.</small>')+'</div>'
}
async function fetchRate(){
 let e=$('fx');e.textContent='Fetching rate…'
 try{let r=await fetch('https://api.frankfurter.dev/v2/rates?base='+currency()+'&quotes=CNY',{signal:AbortSignal.timeout(10000),credentials:'omit'});if(!r.ok)throw Error()
 let [x]=await r.json();if(x.base!==currency()||x.quote!=='CNY'||!(Number(x.rate)>0)||!/^\d{4}-\d\d-\d\d$/.test(x.date))throw Error()
 const compared=s.advanced?(snapshot?.ok||[]).map(a=>a.q):quotes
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
  return '<article class="context-region"><div class="line"><h3 data-verbatim>'+esc(c.owner)+' → '+esc(c.recipient)+'</h3><small>'+esc(c.created)+' UTC</small></div>'+
   '<pre data-verbatim>'+esc(c.summary)+'</pre>'+reviewUI(c)+comments+
   '<label>Comment<input maxlength="600" id="reply'+c.id+'"></label><div class="action-row">'+
   '<button onclick="action(\'reply\',{id:'+c.id+',note:$(\'reply'+c.id+'\').value})">Post comment</button>'+revoke+'</div></article>'
 }).join('')
 return mini('Share for review',form)+'<section><div class="line"><h2>Shared snapshots</h2><button class="soft" onclick="refreshStudio()">Refresh</button></div>'+
  (threads||'<p class="muted">No snapshots yet.</p>')+'</section>'
}
function admin(j){
 const accounts=j.users.map(x=>{
  const change=x.admin?'':'<button class="soft contextual" onclick="if(confirm(\'Change account access and end its sessions?\'))action(\'toggle\',{target:\''+x.name+'\'})">'+(x.enabled?'Disable':'Enable')+'</button>'
  return '<tr><td data-verbatim>'+esc(x.name)+'</td><td>'+x.total+'</td><td>'+(x.admin?'Administrator':x.enabled?'Enabled':'Disabled')+'</td><td>'+change+'</td></tr>'
 }).join('')
 const filter='<label>Filter accounts<input type="search" oninput="for(let r of document.querySelectorAll(\'#accounts tr\'))r.hidden=!r.cells[0].textContent.toLowerCase().includes(this.value.toLowerCase())"></label>'
 const events=table5(['Account','UTC','Action'],j.audit.map(x=>['<span data-verbatim>'+esc(x.actor)+'</span>',esc(x.created),esc(x.action)]))
 return mini('Accounts',filter+'<div class="scroll"><table><thead><tr><th>Account</th><th>Tasks</th><th>Access</th><th></th></tr></thead><tbody id="accounts">'+accounts+'</tbody></table></div>')+
  mini('Activity log',events)+mini('Database integrity','<strong>'+(j.integrity==='ok'?'Passed':esc(j.integrity))+'</strong>')
}
window.extraView=()=>{
 const id=++viewId,currentPage=page
 if(page==='links'){panel.innerHTML=connections();return true}
 if(!['team','admin'].includes(page))return false
 let op=page==='team'?'inbox':'admin';panel.textContent='Loading…'
 request(op).then(j=>{if(id===viewId&&page===currentPage)panel.innerHTML=op==='admin'?admin(j):team(j.cards)}).catch(e=>{if(id===viewId&&page===currentPage)panel.textContent=e.message})
 return true
}
async function start(){
 if(location.protocol==='file:'){$('authError').textContent='Start server.py and open http://127.0.0.1:8782/ to sign in.';return}
 try{user=await request('state');pages.team='◎　Family room';pages.links='↗　Connections';if(user.admin)pages.admin='▥　Database'
 if(user.book){book=user.book;last=JSON.stringify(book)}
 $('identity').textContent=user.name
 ready=true;loadTask(book.id);document.body.classList.remove('locked');pull5();loadSchools6();heartbeat6()
 }catch(e){if(e.message!=='Sign in again')$('authError').textContent=e.message}
}
start()
