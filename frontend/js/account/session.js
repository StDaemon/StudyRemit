let user=null,register=false,ready=false,dirty=false,busy=false,timer,last='',viewId=0
const auth=$('auth')
if(location.protocol==='https:')$('authPolicy').hidden=false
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
$('submitAuth').disabled=false
$('switchAuth').disabled=false
function showSyncIssue(message=''){$('sync').textContent=message}
window.syncPortfolio=()=>{
 if(!ready)return
 book.list[book.id].data=clone(s)
 dirty=JSON.stringify(book)!==last
 if(dirty){clearTimeout(timer);timer=setTimeout(flush,350)}
}
async function flush(){
 if(!ready||busy||!dirty)return
 busy=true;let payload=JSON.stringify(book)
 try{let r=await request('save',{book:JSON.parse(payload),rev:user.rev});user.rev=r.rev;last=payload;dirty=JSON.stringify(book)!==last;showSyncIssue();if(dirty)setTimeout(flush,10)}
 catch(e){dirty=true;showSyncIssue('Save failed. '+e.message)}
 finally{busy=false}
}
window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=''}})
async function signOut(){await flush();if((dirty||busy)&&!confirm('Unsaved edits may be lost. Sign out anyway?'))return
 try{await request('logout');dirty=false;busy=false;location.reload()}catch(e){notify(e.message)}}
async function action(op,data){try{await request(op,data);refreshStudio();notify('Saved')}catch(e){notify(e.message)}}
function admin(j){
 const accounts=j.users.map(x=>{
  const change=x.admin?'':'<button class="soft contextual" onclick="if(confirm(\'Change account access and end its sessions?\'))action(\'toggle\',{target:\''+x.name+'\'})">'+(x.enabled?'Disable':'Enable')+'</button>'
  return '<tr><td data-verbatim>'+esc(x.name)+'</td><td>'+x.total+'</td><td>'+(x.admin?'Administrator':x.enabled?'Enabled':'Disabled')+'</td><td>'+change+'</td></tr>'
 }).join('')
 const filter='<label>Filter accounts<input type="search" oninput="for(let r of document.querySelectorAll(\'#accounts tr\'))r.hidden=!r.cells[0].textContent.toLowerCase().includes(this.value.toLowerCase())"></label>'
 const events=table5(['Account','UTC','Action'],j.audit.map(x=>['<span data-verbatim>'+esc(x.actor)+'</span>',esc(x.created),esc(x.action)]))
 return mini('Accounts',filter+'<div class="scroll"><table><thead><tr><th>Account</th><th>Tasks</th><th>Access</th><th></th></tr></thead><tbody id="accounts">'+accounts+'</tbody></table></div>')+
  disclosure('admin-log','Activity log',events)+disclosure('admin-integrity','Database integrity','<strong>'+(j.integrity==='ok'?'Passed':esc(j.integrity))+'</strong>')
}
function accountSettings(){
 const options=settingsDestinations.filter(([key])=>pages[key]).map(([key,label,icon])=>`<li>
  <button type="button" onclick="navigateWorkspace('${key}')">
   ${navigationIcon(icon)}<span>${label}</span>${navigationIcon(navigationChevron)}
  </button>
 </li>`).join('')
 return `<section class="settings-content">
  <dl class="settings-identity"><dt>Username</dt><dd data-verbatim>${esc(user.name)}</dd></dl>
  <ul class="settings-options">${options}</ul>
 </section>`
}
async function security7(revoke=false){
 const id=viewId
 panel.innerHTML='<p>Loading…</p>'
 try{
  const state=await request(revoke?'endOthers':'security')
  if(id!==viewId||page!=='security7'||!ready)return
  panel.innerHTML=mini('Sessions','<strong>'+state.count+' active sessions</strong>'+button5('Sign out other sessions','security7(true)')+button5('Enable browser notifications','enableAlerts()',true))+
   disclosure('security-activity','Recent activity',table5(['UTC','Action'],state.events.map(event=>[esc(event.created),esc(event.action)])))
 }catch(error){if(id===viewId&&page==='security7')panel.textContent=error.message}
}
window.extraView=()=>{
 const id=++viewId,currentPage=page
 if(page==='settings'){panel.innerHTML=accountSettings();return true}
 if(page==='security7'){security7();return true}
 if(page==='links'){panel.innerHTML=connections();return true}
 if(!['team','admin'].includes(page))return false
 const openThreads=[...panel.querySelectorAll('details[id^="family-thread-"][open]')].map(detail=>detail.id)
 let op=page==='team'?'inbox':'admin';panel.textContent='Loading…'
 request(op).then(j=>{
  if(id!==viewId||page!==currentPage)return
  panel.innerHTML=op==='admin'?admin(j):team(j.cards)
  for(const key of openThreads){const thread=$(key);if(thread)thread.open=true}
 }).catch(e=>{if(id===viewId&&page===currentPage)panel.textContent=e.message})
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
