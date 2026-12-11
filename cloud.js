let user=null,register=false,ready=false,dirty=false,busy=false,timer,last='',viewId=0
const auth=$('auth')
function notify(t){let e=$('notice')||document.body.appendChild(document.createElement('div'));e.id='notice';e.textContent=t;clearTimeout(e.timer);e.timer=setTimeout(()=>e.remove(),6000)}
async function request(op,data={}){
 let r=await fetch('/api/'+op,{method:'POST',headers:{'Content-Type':'application/json','X-Study':'1'},body:JSON.stringify({...data,actor:user?.name})})
 let j=await r.json()
 if(!r.ok){if(user&&(r.status===401||j.error?.startsWith('Account changed')))lockSession6();throw Error(j.error||'Request failed')}
 return j
}
$('switchAuth').onclick=()=>{register=!register;$('authTitle').textContent=register?'Create account':'Sign in';$('submitAuth').textContent=$('authTitle').textContent+' →';$('switchAuth').textContent=register?'Back to sign in':'Create account';$('password').autocomplete=register?'new-password':'current-password';$('authError').textContent=''}
auth.onsubmit=async e=>{e.preventDefault();$('submitAuth').disabled=true
 try{await request(register?'register':'login',{name:$('username').value,password:$('password').value});$('password').value='';dirty=false;busy=false;location.reload()}catch(e){$('authError').textContent=e.message;$('submitAuth').disabled=false}}
function statusText(t,bad=false){$('sync').textContent=t;$('sync').className=bad?'bad':''}
window.syncPortfolio=()=>{
 if(!ready)return
 book.list[book.id].data=clone(s)
 dirty=JSON.stringify(book)!==last
 if(!dirty&&!busy)statusText('Saved · v'+user.rev);if(dirty){statusText('Saving…');clearTimeout(timer);timer=setTimeout(flush,350)}
}
async function flush(){
 if(!ready||busy||!dirty)return
 busy=true;let payload=JSON.stringify(book)
 try{let r=await request('save',{book:JSON.parse(payload),rev:user.rev});user.rev=r.rev;last=payload;dirty=JSON.stringify(book)!==last;statusText(dirty?'Saving…':'Saved · v'+user.rev);if(dirty)setTimeout(flush,10)}
 catch(e){dirty=true;statusText('Unsaved · '+e.message,true)}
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
async function action(op,data){try{await request(op,data);refreshStudio();notify('Updated')}catch(e){notify(e.message)}}
function connections(){
 let v=snapshot?.v,d=v?.start,enc=encodeURIComponent
 let next=d?new Date(Date.parse(d)+86400000).toISOString().slice(0,10):''
 let title=enc(cn7?'StudyRemit 演示 · 核对学费汇款':'StudyRemit demo · review tuition transfer')
 return '<section class="hero"><div class="tag">CONNECTED TOOLS</div><h1>Take your plan with you.</h1>Nothing is sent automatically. Review each draft in the destination app.</section><div class="pair"><section><h2>Reference FX · Frankfurter</h2><p>Request the latest available '+currency()+'/CNY reference rate. Only the currency pair is requested. Your simulated quotes remain unchanged.</p><button onclick="fetchRate()">Fetch reference rate</button><div id="fx"></div></section><section><h2>Calendar handoff</h2>'+(v?'<p>Open a first-transfer event draft for '+d+'. Only the generic title and date are passed.</p><a class="action" target="_blank" rel="noreferrer" href="https://calendar.google.com/calendar/render?action=TEMPLATE&text='+title+'&dates='+d.replace(/-/g,'')+'/'+next.replace(/-/g,'')+'">Google Calendar ↗</a> <a class="action" target="_blank" rel="noreferrer" href="https://outlook.live.com/calendar/0/deeplink/compose?subject='+title+'&startdt='+d+'&enddt='+next+'&allday=true">Outlook ↗</a><p><button onclick="downloadPlan(true)">Full schedule · Apple / ICS</button></p>':'Select an eligible plan first.')+'</section></div><div class="pair"><section><h2>Email draft</h2><pre>'+esc(summary())+'</pre><a class="action" href="mailto:?subject='+enc(cn7?'StudyRemit 缴费方案':'StudyRemit plan')+'&body='+enc(summary())+'">Open email app</a></section><section><h2>Excel & backup</h2>'+(v?'<button onclick="downloadPlan(false)">Schedule CSV</button> ':'')+'<button onclick="backup()">Export tasks JSON</button><label>Restore tasks from JSON · replaces this account’s tasks only<input type="file" accept=".json" onchange="restore(this.files[0])"></label><small>Exports are unencrypted. Messages and credentials are excluded.</small></section></div>'
}
async function fetchRate(){
 let e=$('fx');e.textContent='Connecting…'
 try{let r=await fetch('https://api.frankfurter.dev/v2/rates?base='+currency()+'&quotes=CNY',{signal:AbortSignal.timeout(10000),credentials:'omit'});if(!r.ok)throw Error()
 let [x]=await r.json();if(x.base!==currency()||x.quote!=='CNY'||!(Number(x.rate)>0)||!/^\d{4}-\d\d-\d\d$/.test(x.date))throw Error()
 e.innerHTML='<strong>1 '+currency()+' = '+Number(x.rate).toFixed(4)+' CNY</strong><p>Reference date '+esc(x.date)+' · indicative only</p>'+(s.advanced?(snapshot?.ok||[]).map(x=>x.q):quotes).map(q=>esc(q.name)+' vs reference '+((q.r/10000/x.rate-1)*100).toFixed(2)+'%').join('<br>')+'<p>Different dates and fee bases. These gaps are not realized savings.</p>'
 }catch{e.textContent='Reference unavailable. Check connectivity. Simulated planning still works.'}
}
function team(cards){
 return '<section><h2>Request family review</h2><p>The default draft omits names, account details and references. Review any text you add. Approval applies only to this snapshot and never executes payment. Only the text below is shared with another account on this server. Changes to your plan stay private. Revoking removes the thread, but cannot recall copies.</p><label>Recipient username<input id="target"></label><textarea id="note" rows="5" maxlength="1400">'+esc(local71(masked5()))+'</textarea><button onclick="action(\'share\',{target:$(\'target\').value,note:$(\'note\').value})">Share snapshot</button> <button class="soft" onclick="refreshStudio()">Refresh inbox</button></section>'+(!cards.length?'<section>No conversations yet. Register a second account to try the family workflow.</section>':'')+cards.map(c=>'<section><span class="pill">'+esc(c.owner)+' → '+esc(c.recipient)+'</span> '+c.created+' UTC<pre data-verbatim>'+esc(c.summary)+'</pre>'+reviewUI(c)+c.comments.map(m=>milestone(esc(m.author)+' · '+m.created+' UTC','<span data-verbatim>'+esc(m.body)+'</span>')).join('')+'<input maxlength="600" id="reply'+c.id+'" placeholder="Add a comment"><button onclick="action(\'reply\',{id:'+c.id+',note:$(\'reply'+c.id+'\').value})">Comment</button> '+(c.owner===user.name?'<button class="soft" onclick="if(confirm(\'Remove snapshot and comments?\'))action(\'revoke\',{id:'+c.id+'})">Revoke</button>':'')+'</section>').join('')
}
function admin(j){
 return '<div class="tiles">'+tile('Accounts',j.users.length,'Local identities')+tile('Payment tasks',j.users.reduce((a,x)=>a+x.total,0),'Across accounts')+tile('SQLite health',esc(j.integrity),'PRAGMA quick_check')+'</div><section><h2>Access management</h2><input placeholder="Filter username" oninput="for(let r of document.querySelectorAll(\'#accounts tr\'))r.hidden=!r.textContent.toLowerCase().includes(this.value.toLowerCase())"><div class="scroll"><table><thead><tr><th>Account</th><th>Tasks</th><th>Revision</th><th>Access</th></tr></thead><tbody id="accounts">'+j.users.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+x.total+'</td><td>'+x.rev+'</td><td>'+(x.admin?'Administrator':'<button onclick="if(confirm(\'Change account access and end its sessions?\'))action(\'toggle\',{target:\''+x.name+'\'})">'+(x.enabled?'Disable':'Enable')+'</button>')+'</td></tr>').join('')+'</tbody></table></div></section><section><h2>Activity log · latest 80</h2>'+j.audit.map(x=>milestone(esc(x.actor)+' · '+x.created+' UTC',esc(x.action))).join('')+'</section>'
}
window.extraView=()=>{
 let id=++viewId
 if(page==='links'){panel.innerHTML=connections();return true}
 if(!['team','admin'].includes(page))return false
 let op=page==='team'?'inbox':'admin';panel.textContent='Loading…'
 request(op).then(j=>{if(id===viewId)panel.innerHTML=op==='admin'?admin(j):team(j.cards)}).catch(e=>{if(id===viewId)panel.textContent=e.message})
 return true
}
async function start(){
 if(location.protocol==='file:'){$('authError').textContent='Start server.py and open http://127.0.0.1:8782/ to sign in.';return}
 try{user=await request('state');pages.team='◎　Family room';pages.links='↗　Connections';if(user.admin)pages.admin='▥　Database'
 if(user.book){book=user.book;last=JSON.stringify(book)}
 $('identity').textContent=user.name+' · '+(user.admin?'Administrator':'Student')+' / LOCAL DEMO'
 statusText('SQLite · v'+user.rev);ready=true;loadTask(book.id);document.body.classList.remove('locked');pull5();loadSchools6();heartbeat6()
 }catch(e){if(e.message!=='Sign in again')$('authError').textContent=e.message}
}
start()
