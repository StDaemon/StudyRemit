// P0 workspace. The original walkthrough remains independently reproducible.
Object.assign(pages,{rates:'◉　Quote desk',vault:'▣　School vault',guide:'☑　Branch guide'})
const safeUrl=x=>{try{let u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
const link=(x,t)=>safeUrl(x)?'<a target="_blank" rel="noreferrer" href="'+esc(safeUrl(x))+'">'+esc(t)+'</a>':'No verified link'
const localTime=(d=new Date())=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
const val=k=>$(k).value.trim()
const field=(k,t,v='',type='text',extra='')=>'<label>'+t+'<input id="'+k+'" type="'+type+'" value="'+esc(v??'')+'" '+extra+'></label>'
const flag=(k,t,b)=>'<label><input type="checkbox" id="'+k+'" '+(b?'checked':'')+'>'+t+'</label>'
const select=(k,t,values,v)=>'<label>'+t+'<select id="'+k+'">'+values.map(x=>'<option value="'+esc(x)+'" '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'
const assertP=(b,t)=>{if(!b)throw Error(t)}
const opt=(v,n=2)=>{assertP(new RegExp('^\\d{1,6}(\\.\\d{1,'+n+'})?$').test(String(v)),'Missing or invalid amount. Enter zero only when confirmed.');return Math.round(+v*10**n)}
const baseQuote=()=>({name:'',rate:'',fixed:'',pct:'0',floor:'0',ceiling:'',mid:'',midMax:'',recv:'',recvMax:'',mode:'SHA',days:'3',source:'',stamp:localTime(),expiry:'',validUntil:'',school:'',eligible:false,available:false,kind:'Manual estimate',benchmark:'',benchDate:'',cutoff:'15:00',feeSource:''})
let editing=-1,deskDraft=null,quoteEditorOpen=false
function wireModel(r,high){
 assertP(/^[A-Za-z0-9 ._()\-\u3400-\u9fff]{1,48}$/.test(r.name),'Use a short provider name without special symbols')
 assertP(['OUR','SHA','BEN'].includes(r.mode),'Select fee allocation')
 let q={advanced:true,name:r.name,r:opt(r.rate,4),f:opt(r.fixed),bp:opt(r.pct),min:opt(r.floor),max:r.ceiling===''?1e12:opt(r.ceiling),mid:opt(high&&r.midMax!==''?r.midMax:r.mid),recv:opt(high&&r.recvMax!==''?r.recvMax:r.recv),mode:r.mode,t:+r.days}
 assertP(q.r>=5000&&q.r<=200000&&q.bp<=2000&&q.min<=q.max&&String(r.days)!==''&&Number.isInteger(q.t)&&q.t>=0&&q.t<=60,'Check rate (0.5–20), fee bounds, percentage (0–20%) and transit days')
 assertP(q.mid>=opt(r.mid)&&q.recv>=opt(r.recv),'Upper bounds must be at least the lower bounds')
 return q
}
function assess(p,r){
 if(typeof isCMU72==='function'&&isCMU72(s)&&!s.budget&&!s.examples)return {r,reason:'CMU international tuition uses the official Flywire portal.'}

 try{
 if(r.follow)r=linked5(r)
 let demo=r.kind==='Course simulation'
 assertP(demo===!!s.examples,'Different data mode')
 assertP(demo||safeUrl(r.source),'Missing HTTPS source')
 let now=demo?Date.parse(p.today+'T12:00:00'):Date.now()
 assertP(Date.parse(r.stamp)<=now&&now<Date.parse(r.expiry),'Outside observation / review window')
 assertP(r.school&&r.school===s.schoolKey,'Recipient mismatch · confirm exact school label')
 assertP(!r.validUntil||now<Date.parse(r.validUntil),'Provider quote expired')
 assertP(demo||r.bounds,'Confirm whether deductions are fixed or bounded')
 assertP(demo||r.scope===scopeKey(),'Payment details changed · reopen quote and reconfirm applicability')
 assertP(r.eligible&&r.available,'Verify school acceptance and corridor availability')
 assertP(/^([01]\d|2[0-3]):[0-5]\d$/.test(r.cutoff),'Check Beijing cutoff')
 let beijing=new Date(Date.now()+28800000).toISOString()
 let pp={...p,accept:true,today:demo?p.today:[p.today,beijing.slice(0,10)].sort().at(-1)}
 pp.cut=p.cut||(!demo&&pp.today===beijing.slice(0,10)&&beijing.slice(11,16)>=r.cutoff)
 let low=detailed(pp,wireModel(r,false)),x=detailed(pp,wireModel(r,true))
 if(!x.rows||!low.rows)return {r,reason:x.reason||low.reason}
 let ranged=x.q.mid!==low.q.mid||x.q.recv!==low.q.recv
 return {...x,r,low,ranged,pp,reason:x.late||low.late?'Insufficient working days at one or both endpoints':''}
 }catch(e){return {r,reason:e.message}}
}
function renderAdvanced(p,out){
 if(typeof renderCMUComparison73==='function'&&!s.budget&&!s.examples&&(isCMU72(s)||cmuTuitionTask73(s)))return renderCMUComparison73(p,out)
 let all=(s.offers||[]).filter(r=>(r.kind==='Course simulation')===!!s.examples).map(r=>assess(p,r))
 let metric=(a,b)=>p.budget?b.net-a.net:a.cost-b.cost
 let ok=all.filter(x=>!x.reason).sort((a,b)=>(s.fast?a.soon.localeCompare(b.soon):0)||metric(a,b))
 let best=ok[0],v=ok.find(x=>x.q.name===s.pick)||best
 snapshot={p:v?.pp||p,all,ok,best,v}
 const c=currency()
 const renderRoute=(x,i)=>{
  const r=x.r
  const source=[esc(r.kind),r.source&&link(r.source,'Rate source'),r.feeSource&&link(r.feeSource,'Fee source')].filter(Boolean).join(' · ')
  const terms='<p>'+source+'</p><p>Observed '+esc(r.observed||r.stamp)+' · Review by '+esc(r.expiry)+' · Provider expiry '+esc(r.validUntil||'Undisclosed')+'</p>'+
   '<p>'+esc(r.rate)+' CNY/'+c+' · '+esc(r.mode)+' · Fixed ¥'+esc(r.fixed||'—')+' + '+esc(r.pct||'—')+'% (min ¥'+esc(r.floor||'—')+', max '+esc(r.ceiling||'Uncapped')+') · '+esc(r.days)+' transit weekdays · Beijing cutoff '+esc(r.cutoff)+'</p>'+
   '<p>Intermediary deduction '+c+' '+esc(r.mid||'?')+'–'+esc(r.midMax||r.mid||'?')+' · Receiving bank deduction '+c+' '+esc(r.recv||'?')+'–'+esc(r.recvMax||r.recv||'?')+'</p>'+
   (+r.benchmark>0?'<p>Reference '+esc(r.benchmark)+' · '+esc(r.benchDate)+' · Rate gap '+((r.rate/r.benchmark-1)*100).toFixed(2)+'%</p>':'')+
   (x.rows?'<p>Total fees ¥'+money(x.fees)+' · '+(x.rows.at(-1).date>String(r.expiry).slice(0,10)?'refresh required before final transfer':'recheck before sending')+'</p>':'')
  const timing=x.rows?'<p>Net credit '+c+' '+money(x.net)+' · '+x.rows.length+(x.rows.length===1?' transfer':' transfers')+' · Start by '+x.start+' · Estimated school credit '+x.rows.at(-1).credit+'</p>':''
  const warning=x.rows&&r.validUntil&&x.rows.at(-1).date>=r.validUntil.slice(0,10)?'<p class="warn">Refresh the quote before the provider’s expiry.</p>':''
  const range=x.ranged?'<p class="warn">Uncertain deductions. '+(p.budget?'Delivery depends on actual fees.':'Using the low plan could leave '+c+' '+money(Math.max(0,p.amount-x.low.rows.reduce((sum,row)=>sum+price(row.gross,x.q).net,0)))+' unpaid at the high endpoint.')+' Actual deductions may exceed the estimate.</p>':''
  const cost=x.rows?'<strong>¥'+(x.ranged?money(x.low.cost)+'–¥':'')+money(x.cost)+'</strong>':''
  const selectRoute=x.reason?'<p class="warn">'+esc(x.reason)+'</p>':x===v?'<p class="data-facts">Selected</p>':'<button data-route="'+esc(x.q.name)+'">Use this plan</button>'
  return '<article class="'+(x===v?'active':'')+'"><div class="line"><h3 data-verbatim>'+esc(r.name)+'</h3>'+cost+'</div>'+
   timing+warning+range+selectRoute+disclosure('route-terms-'+i,'Quote terms',terms)+'</article>'
 }
 let html='<section><div class="line"><h2>Eligible routes</h2>'+button5('Manage quotes','go("rates")',true)+'</div>'+
  (ok.length>1?flag('fast','Sort by earliest credit',s.fast):'')+(ok.length?ok.map(renderRoute).join(''):'<p>No eligible quote.</p>')
 const unavailable=all.filter(x=>x.reason)
 if(unavailable.length)html+=disclosure('unavailable-routes','Unavailable routes',unavailable.map((x,i)=>renderRoute(x,ok.length+i)).join(''))
 if(v)html+=disclosure('compare-schedule','Transfer schedule','<p class="data-facts">Plan at upper fee estimate · '+esc(v.q.name)+'</p>'+
  table5(['Send','Gross '+c,'Deduct '+c,'Net '+c,'Added CNY','Total CNY','Arrive','Credit'],v.rows.map(row=>[row.date,money(row.gross),money(row.deduction),money(row.net),money(row.fee),money(row.pay),row.arrive,row.credit])))
 out.innerHTML=html+'</section>'
 if($('fast'))$('fast').onchange=e=>{s.fast=e.target.checked;s.pick='';render()}
 out.querySelectorAll('[data-route]').forEach(e=>e.onclick=()=>{s.pick=e.dataset.route;s.checks=[];render()})
}
function mode(m){
 if(m!=='sourced'&&isCMU72(s))return notify('Create a separate demo payment to use simulated routes.')
 if(m!=='sourced'&&!usdOnly())return notify('Original examples use USD. Create a USD example task instead.')
 s.advanced=m!=='classic';s.examples=m==='sample';s.pick='';s.checks=[];resetQuoteEditor();render()
}
function exampleTask(){
 if(book.list.length>=100)return notify('Workspace task limit reached')
 let data={...clone(defaults),amount:10000,single:20000,daily:20000}
 book.list.push({name:'USD 10,000 · course example',data});loadTask(book.list.length-1);samples()
}
function samples(){if(!usdOnly())return notify('Create a USD example task instead') ;
 if(isCMU72(s))return notify('Create a separate demo payment to use simulated routes.')
 let name='Northlake University',list=[['Route A','7.18','150','25',''],['Route B','7.22','0','0',''],['Route C','7.15','250','0','40']]
 s.offers=[...(s.offers||[]).filter(r=>r.kind!=='Course simulation'),...list.map(([n,rate,fixed,mid,midMax])=>({...baseQuote(),name:n,rate,fixed,mid,midMax,recv:'0',school:name,eligible:true,available:true,kind:'Course simulation',stamp:'2026-12-08T00:00',expiry:'2026-12-12T00:00'}))]
 s.schoolKey=name;mode('sample');go('compare')
}
const quoteFields={name:'Provider / product',school:'Recipient name',source:'Rate source · HTTPS',feeSource:'Fee schedule · HTTPS',stamp:'Observation · local time',expiry:'Review by · local time',validUntil:'Provider expiry · blank if no guarantee',rate:'Sell rate · CNY per USD',benchmark:'Reference CNY/USD · optional',benchDate:'Reference source / date',fixed:'Fixed + wire charges · CNY',pct:'Variable fee · % of converted gross',floor:'Variable minimum · CNY',ceiling:'Variable maximum · blank = none',mid:'Intermediary · USD lower',midMax:'Intermediary maximum (blank if fixed)',recv:'Receiving bank · USD lower',recvMax:'Receiving bank maximum (blank if fixed)',days:'Transit working days',cutoff:'Bank cutoff · Beijing time'}
function readQuote(){let r={};for(let k in quoteFields)r[k]=val('q'+k);return {...r,kind:val('qkind'),mode:val('qmode'),eligible:$('qeligible').checked,available:$('qavailable').checked,bounds:$('qbounds').checked}}
function resetQuoteEditor(){editing=-1;deskDraft=null;quoteEditorOpen=false}
function editQuote(i,draft=null){
 editing=i;deskDraft=draft||(i<0?null:clone(s.offers[i]));quoteEditorOpen=true
 if(page==='rates')refreshStudio()
 else go('rates')
 $('editor').querySelector('h2').focus()
}
function closeQuoteEditor(){
 resetQuoteEditor()
 refreshStudio()
 $('add-quote').focus()
}
function removeQuote(i){
 if(!confirm('Delete quote?'))return
 s.offers.splice(i,1);resetQuoteEditor();render()
}
function scopeKey(){return JSON.stringify([s.budget,...[s.budget?s.b:s.amount,s.budget?0:s.paid,s.single,s.daily].map(Number),s.split])}
function saveQuote(){
 let r=readQuote();if(deskDraft?.follow&&$('follow5')?.checked){r.follow=deskDraft.follow;r.feeFingerprint=deskDraft.feeFingerprint||''}r.scope=scopeKey()
 if(!r.name||!r.school){
  $(r.name?'qschool':'qname').focus()
  return notify('Enter a provider and recipient.')
 }
 if(!safeUrl(r.source)||!Number.isFinite(Date.parse(r.stamp))||!Number.isFinite(Date.parse(r.expiry))||Date.parse(r.stamp)>=Date.parse(r.expiry)){
  revealSection('quote-evidence',safeUrl(r.source)?'qexpiry':'qsource')
  return notify('Enter an HTTPS source and valid observation and review times.')
 }
 if(r.school!==s.schoolKey){$('qschool').focus();return notify('The quote recipient must match the payment recipient.')}
 s.offers??=[]
 if(editing>=s.offers.length)return notify('Reopen this quote before saving')
 if(s.offers.some((a,i)=>i!==editing&&a.name===r.name))return notify('Use a unique route name')
 if(editing<0)s.offers.push(r);else s.offers[editing]=r
 mode('sourced');navigateWorkspace('compare')
 notify('Quote saved.')
}
async function bankFeed(){if(!usdOnly())return notify('Import the matching currency from Exchange rates.');
 let task=s,e=$('feedState');e.textContent='Reading official Bank of China pages…'
 try{let a=await request('boc');if(s!==task||!e.isConnected)return
 let r={...baseQuote(),name:'Bank of China online',school:s.schoolKey||'',source:a.url,feeSource:a.tariff,stamp:localTime(new Date(a.stamp)),expiry:localTime(new Date(Date.now()+3600000)),rate:a.rate,kind:'Public tariff estimate',pct:'',floor:'',days:''}
 if(a.fees)Object.assign(r,{fixed:a.fixed,pct:a.pct,floor:a.floor,ceiling:a.ceiling})
 editQuote((s.offers||[]).findIndex(x=>x.name===r.name),r)
 $('feedState').textContent='Loaded spot sell rate '+a.rate+' at '+a.stamp+'. '+(a.fees?'Published online base tariff parsed. Confirm promotions and other charges.':'Tariff unavailable. Enter verified fees manually.')+' Review again in one hour. The provider sets the rate expiry.'
 await benchmark()
 }catch(err){e.textContent=err.message}
}
async function benchmark(){
 const target=$('qbenchmark'),c=currency()
 try{let r=await fetch('https://api.frankfurter.dev/v2/rates?base='+c+'&quotes=CNY',{signal:AbortSignal.timeout(9000)}),[x]=await r.json();if(!target?.isConnected)return;if(x.quote!=='CNY'||x.base!==c||!(x.rate>0))throw Error();target.value=x.rate;$('qbenchDate').value='Frankfurter · published '+x.date+' · retrieved '+new Date().toISOString()}catch{if(target?.isConnected)notify('Reference unavailable. No value substituted.')}}
function desk(){
 if(quoteEditorOpen)return quoteEditor(deskDraft||{...baseQuote(),school:s.schoolKey||''})
 const offers=s.offers||[]
 const rows=offers.map((quote,i)=>{
  const reason=snapshot?.all?.find(entry=>entry.r?.name===quote.name)?.reason
  const detail=[esc(quote.kind),quote.rate&&esc(quote.rate)+' CNY / '+currency(),quote.school!==s.schoolKey&&esc(quote.school)].filter(Boolean).join(' · ')
  return '<article class="workspace-row context-region"><div><h3 data-verbatim>'+esc(quote.name)+'</h3><div class="data-facts">'+detail+'</div>'+
   (reason?'<div class="warn">'+esc(reason)+'</div>':'')+'</div><div class="action-row">'+
   button5('Delete','removeQuote('+i+')',true,true)+
   (quote.kind==='Course simulation'?'':button5('Edit','editQuote('+i+')',true))+'</div></article>'
 }).join('')
 return '<section><div class="line"><h2>Saved quotes</h2><button type="button" id="add-quote" class="primary" onclick="editQuote(-1)">Add quote</button></div>'+
  (s.schoolKey?'<p class="data-facts" data-verbatim>'+esc(s.schoolKey)+'</p>':'')+
  (rows||'<p>No quotes for this payment.</p>')+
  '<div class="action-row">'+(offers.length?button5('Compare routes','go("compare")',true):'')+
  ((!s.advanced||s.examples)&&offers.some(quote=>quote.kind!=='Course simulation')?button5('Use saved quotes','mode("sourced");go("compare")',true):'')+
  (isCMU72(s)?button5('Open portal quotes','go("portals")',true):'')+'</div></section>'+
  disclosure('quote-recipient','Payment recipient',field('schoolKey','Recipient name',s.schoolKey)+
   button5('Set recipient','setPaymentRecipient(val("schoolKey"));render()'))+
  disclosure('quote-demo','Demo quotes','<div class="action-row">'+button5('Use built-in demo','mode("classic");go("compare")',true)+
   button5('Use sample quotes','samples()',true)+button5('Create USD 10,000 demo','exampleTask()',true)+'</div>')
}
function quoteEditor(r){
 const grid=(...keys)=>'<div class="formgrid">'+keys.map(k=>field('q'+k,quoteFields[k].replace('USD',currency()),r[k],
  ['stamp','expiry','validUntil'].includes(k)?'datetime-local':k==='cutoff'?'time':'text')).join('')+'</div>'
 return '<section id="editor"><div class="line"><h2 tabindex="-1">'+(editing<0?'Add quote':'Edit quote')+'</h2>'+
  button5('Back to saved quotes','closeQuoteEditor()',true)+'</div>'+
  grid('name','school','rate','days')+
  (r.follow?flag('follow5','Follow the published sell rate until review expiry. Manual rate edits are ignored while linked.',true):'')+
  disclosure('quote-evidence','Source and validity (required)',
   select('qkind','Quote source',['Manual estimate','Public tariff estimate','User checked provider quote'],r.kind)+
   grid('source','stamp','expiry','validUntil','cutoff')+
   button5('Import Bank of China','bankFeed()',true))+'<p id="feedState" role="status"></p>'+
  disclosure('quote-fees','Fees and deductions',
   select('qmode','Fee allocation',['SHA','OUR','BEN'],r.mode)+
   '<p class="data-facts">SHA deducts third-party fees from the transfer. OUR adds them to the sender’s cost. BEN deducts all fees from the transfer.</p>'+
   grid('fixed','pct','floor','ceiling','mid','midMax','recv','recvMax','feeSource')+
   flag('qbounds','I verified both deductions. A blank upper limit means a fixed amount.',r.bounds))+
  disclosure('quote-checks','Route eligibility',flag('qeligible','Recipient accepts this route',r.eligible)+
   flag('qavailable','I checked the currency pair, amount, per-transfer fees and payment method',r.available))+
  disclosure('quote-reference','Reference exchange rate',grid('benchmark','benchDate')+button5('Add reference rate','benchmark()',true))+
  '<div class="action-row section-actions"><button type="button" class="primary" onclick="saveQuote()">Save quote</button></div></section>'
}
const profileFields={school:'School / recipient label',legal:'Beneficiary legal name',address:'Beneficiary address',account:'Account number',bank:'Bank name',bankAddress:'Bank address',bic:'SWIFT / BIC',aba:'ABA routing number',iban:'IBAN',sort:'UK sort code',source:'Official instructions · HTTPS',student:'Student name',sid:'Student ID',invoice:'Invoice number',token:'Payment identifier',template:'Reference template · {name} {id} {invoice} {code}'}
function checkCodes(v){
 const clean=x=>(x||'').replace(/[ -]/g,'').toUpperCase(),a=clean(v.aba),b=clean(v.bic),i=clean(v.iban),k=clean(v.sort)
 if(b)assertP(/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(b),'BIC must have 8 or 11 valid characters')
 if(a)assertP(/^\d{9}$/.test(a)&&+a>0&&[...a].reduce((t,n,j)=>t+n*[3,7,1][j%3],0)%10===0,'Invalid ABA length or checksum')
 if(k)assertP(/^\d{6}$/.test(k),'Sort code requires six digits')
 if(i){assertP(/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(i),'Invalid IBAN format')
 let digits=(i.slice(4)+i.slice(0,4)).replace(/[A-Z]/g,x=>String(x.charCodeAt(0)-55))
 assertP([...digits].reduce((n,d)=>(n*10+Number(d))%97,0)===1,'Invalid IBAN checksum')}
}
function reference(v){
 let map={name:v.student,id:v.sid,invoice:v.invoice,code:v.token}
 let result=v.template.replace(/\{([^}]+)\}/g,(_,k)=>{assertP(Object.hasOwn(map,k)&&map[k],'Missing reference field: '+k);return map[k]})
 assertP(result.trim()&&!/[{}]/.test(result),'Check reference template')
 return result
}
let vaultKey=null,profiles=[],profileIndex=-1,salt=null,lockedTimer,profileEditorOpen=false
const encode=b=>{let t='';for(let x of new Uint8Array(b))t+=String.fromCharCode(x);return btoa(t)},decode=t=>Uint8Array.from(atob(t),x=>x.charCodeAt(0)),utf=new TextEncoder()
window.lockVault=()=>{clearTimeout(lockedTimer);vaultKey=null;profiles=[];profileIndex=-1;profileEditorOpen=false;salt=null;resetQuoteEditor()}
async function unlock(){
 let pass=$('pass').value,task=s
 try{assertP(pass.length>=10,'Use at least ten characters');let box=s.box,seed=box?decode(box.salt):crypto.getRandomValues(new Uint8Array(16))
 let raw=await crypto.subtle.importKey('raw',utf.encode(pass),'PBKDF2',false,['deriveKey'])
 let key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:seed,iterations:600000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 let data=box?JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(box.iv)},key,decode(box.cipher)))):[]
 if(task!==s||page!=='vault')return
 vaultKey=key;salt=seed;profiles=data;lockedTimer=setTimeout(()=>{lockVault();refreshStudio()},600000);refreshStudio()
 }catch(e){notify('Cannot unlock. Check your separate passphrase and browser support.')}}
async function storeProfiles(next){
 let task=s,key=vaultKey,seed=salt,iv=crypto.getRandomValues(new Uint8Array(12))
 let cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,utf.encode(JSON.stringify(next)))
 assertP(task===s&&key===vaultKey,'Unlock this task again')
 s.box={salt:encode(seed),iv:encode(iv),cipher:encode(cipher)};profiles=next;profileIndex=-1;profileEditorOpen=false;save();refreshStudio()
}
function readProfile(){return Object.fromEntries(Object.keys(profileFields).map(k=>[k,val('v'+k)]))}
async function saveProfile(){
 try{let v=readProfile();checkCodes(v)
 assertP(v.school&&v.legal&&v.bank&&(v.account||v.iban)&&safeUrl(v.source),'Enter school, legal name, bank, account or IBAN, and HTTPS instructions')
 assertP($('checkedNow').checked,'Independently verify the current instructions first')
 v.once=$('once').checked;v.checked=new Date().toISOString()
 if(v.once)v.token=''
 let next=profiles.slice();next[profileIndex<0?next.length:profileIndex]=v
 await storeProfiles(next);notify('Encrypted profile saved. Reopen it to prepare a fresh reference.')
 }catch(e){notify(e.message)}
}
function invalidate(){if($('checkedNow'))$('checkedNow').checked=false;if($('preview'))$('preview').textContent=''}
function generateRef(){
 try{let v=readProfile();checkCodes(v);assertP($('checkedNow').checked,'Recheck the current invoice and bank details first')
 if($('once').checked)assertP(v.token&&v.template.includes('{code}'),'Enter a fresh one-time identifier and include {code}')
 $('preview').textContent=reference(v)
 }catch(e){notify(e.message)}
}
async function copySecure(){
 let t=$('preview').textContent;if(!t||!$('checkedNow').checked)return notify('Verify and generate first')
 try{await navigator.clipboard.writeText(t);if($('once').checked)$('vtoken').value='';invalidate();notify('Copied. Verify again before another use.')}catch{notify('Select the preview and copy manually. Clear one-time identifiers after use.')}}
function vault(){
 if(!vaultKey)return '<section>'+field('pass',s.box?'Vault passphrase':'New vault passphrase (10 or more characters)','','password','autocomplete="off"')+'<button onclick="unlock()">'+(s.box?'Unlock':'Create vault')+'</button><p class="warn">Use fictional details. Lost passphrases cannot be recovered.</p></section>'
 let v=profiles[profileIndex]||{school:s.schoolKey,source:s.schoolURL,template:s.pattern||'{name} / {id} / {invoice}'}
 if(!profileEditorOpen)return '<section><div class="line"><h2>Encrypted recipients</h2><button onclick="lockVault();refreshStudio()">Lock</button></div>'+profiles.map((r,i)=>milestone(esc(r.school)+' · •••• '+esc((r.account||r.iban).slice(-4)),'Last checked '+esc(r.checked)+' · '+link(r.source,'Instructions')+' <button onclick="openProfile('+i+')">Open</button> <button onclick="if(confirm(\'Use this school label outside the vault to filter quotes?\')){s.schoolKey=profiles['+i+'].school;s.pick=\'\';render();go(\'rates\')}">Use label</button> <button class="soft" onclick="if(confirm(\'Delete encrypted profile?\'))storeProfiles(profiles.filter((_,j)=>j!=='+i+'))">Delete</button>')).join('')+(profiles.length?'':'<p>No saved recipients.</p>')+'<button onclick="openProfile(-1)">New recipient</button></section>'
 return '<section id="vault-editor"><div class="line"><h2 tabindex="-1">Instructions and payment reference</h2>'+button5('Back to recipients','profileEditorOpen=false;refreshStudio()',true)+'</div><div class="formgrid" oninput="invalidate()">'+Object.entries(profileFields).map(([k,t])=>field('v'+k,t,v[k],'text','autocomplete="off" maxlength="240"')).join('')+'</div><div onchange="invalidate()">'+flag('once','One-time identifier · never save the code',v.once)+'</div>'+flag('checkedNow','I verified the invoice, bank account and payment reference',false)+'<button onclick="saveProfile()">Validate & encrypt</button> <button onclick="generateRef()">Generate reference</button> <button onclick="copySecure()">Copy verified reference</button><pre id="preview"></pre></section>'
}
function openProfile(i){
 profileIndex=i;profileEditorOpen=true;refreshStudio()
 $('vault-editor').querySelector('h2').focus()
}

const glossary=[['Beneficiary','收款人','Match the legal name exactly.'],['Remittance reference','汇款附言','Use the current invoice identifier.'],['Correspondent bank','中转行','Ask about deductions during routing.'],['SWIFT / BIC','银行识别码','Identifies an institution or branch.'],['ABA / IBAN / sort code','美国路由号 / 国际银行账号 / 英国清算代码','Use only the identifiers required by the destination.'],['OUR / SHA / BEN','汇款人承担 / 共同分担 / 收款人承担','Confirm actual deductions and any extra full-credit charge.'],['Posting','学校入账','A bank receipt alone is insufficient.']]
function guide(){
 let g=s.guide||{},bank=g.bank||snapshot?.v?.q.name||'Other',channel=g.channel||'Branch',purpose=g.purpose||(s.budget?'Living expenses':'Tuition')
 let items=['Check current '+bank+' instructions and route eligibility','Identity document and proof of lawful funds','Official recipient instructions, account and reference','Confirm charge allocation, transfer limits and local cutoff',purpose==='Tuition'?'Tuition invoice, enrolment / admission evidence and student identifier':'Confirm personal recipient ownership and living-expense evidence',channel==='Branch'?'Confirm appointment, opening hours, originals and required copies':'Confirm online access, upload formats and submission deadline',g.agent?'Confirm representative ID, relationship proof and signed authorization':'Confirm payer identity matches required records',/china|中行/i.test(bank)?'Check BOC electronic tariff applicability, wire charges and local concessions':'Ask this provider for a dated fee breakdown and receipt tracking link','Retain receipt and separately check final credit']
 if(/bank of china|中行|中国银行/i.test(bank))items.push('Confirm whether the published online tariff applies to this branch, account tier and currency. Ask for the wire charge separately.')
 else if(/flywire|convera/i.test(bank))items.push('Start from the school portal. Verify the payment identifier, expiry and accepted funding account for this invoice.')
 else if(/wise/i.test(bank))items.push('Confirm origin eligibility, funding method, recipient restrictions and quote expiry directly with the provider.')
 if(g.custom)items.push(...g.custom.split('\n').map(t=>t.trim()).filter(Boolean))
 return '<section><h2>'+esc(bank)+' · '+esc(channel)+' · '+esc(purpose)+'</h2>'+items.map((t,i)=>'<label><input type="checkbox" '+(g.done?.[i]?'checked':'')+' onchange="tickGuide('+i+',this.checked)">'+esc(t)+'</label>').join('')+'</section>'
  +disclosure('guide-options','Payment requirements','<p>Confirm requirements with the provider. Never split a payment to bypass limits.</p><div class="formgrid">'+field('gb','Bank / provider',bank)+select('gc','Channel',['Branch','Online'],channel)+select('gp','Purpose',['Tuition','Living expenses'],purpose)+field('gh','Hours / appointment notes',g.hours)+field('gu','Official guide or tracker · HTTPS',g.url)+'</div><label>Additional institution-specific requirements · one per line<textarea id="gcustom" maxlength="1400">'+esc(g.custom||'')+'</textarea></label>'+flag('ga','Representative acting for payer',g.agent)+'<button onclick="saveGuide()">Update checklist</button> '+link(g.url,'Official instructions'))
  +disclosure('guide-terms','Banking terms',glossary.map(a=>milestone(a[0]+' · '+a[1],a[2])).join(''))
}
function saveGuide(){s.guide={custom:val('gcustom'),bank:val('gb'),channel:val('gc'),purpose:val('gp'),hours:val('gh'),url:val('gu'),agent:$('ga').checked,done:[]};save();refreshStudio()}
function tickGuide(i,b){if(!s.guide)saveGuide();s.guide.done[i]=b;save();refreshStudio()}
async function importDays(){
 let task=s,year=Number(val('year')),el=$('holidayStatus');el.textContent='Checking public holiday coverage…'
 try{let j=await request('holidays',{year});if(task!==s||!el.isConnected)return
 el.textContent=['CN','US'].map(k=>k+': '+(j[k].join(', ')||'unavailable')).join(' / ')
 let days=[...j.CN,...j.US];if(days.length&&confirm('Merge returned nationwide dates into shared closures? Check both calendars and add missing bank or school closures manually.')){
 s.h=[...new Set([...s.h.split(',').map(x=>x.trim()).filter(Boolean),...days])].sort().join(',');$('lh').querySelector('input').value=s.h;s.pick='';s.checks=[];render()}
 }catch(e){el.textContent=e.message}
}
const toolsBox=document.createElement('div')
$('inputs').querySelector('.details-content').append(toolsBox)
window.coreView=()=>{
 $('reminder').innerHTML=page==='home'?reminderText():''
 for(let k of ['a0','a1','a2','wire'])$('l'+k).hidden=!!s.advanced
 toolsBox.innerHTML='<div class="action-row holiday-options">'+field('year','Public holiday year',s.due.slice(0,4))+
  '<button type="button" onclick="importDays()">Preview CN / US dates</button></div><p id="holidayStatus"></p><small>Verify bank and school closures before adding dates from Nager.Date.</small>'
 if(page!=='vault'&&vaultKey)lockVault()
 if(page==='lab'&&snapshot?.v?.exactPortal){
  panel.innerHTML='<section data-verbatim><p>'+label72(
   'The selected Flywire quote covers one exact payment. Change the amount or method at checkout to see a new total.',
   '所选 Flywire 报价对应一笔固定金额的付款。若变更金额或方式，请在官网重新报价。')+'</p>'+
   button5(label72('Back to route comparison','返回渠道比价'),'go("compare")',true)+'</section>'
  return true
 }
 if(suiteView())return true
 if(['rates','vault','guide'].includes(page)){panel.innerHTML=({rates:desk,vault,guide}[page])();return true}
 return false
}
function reminderText(){
 if(s.ledger){
  const ledger=s.ledger,t=totals(ledger),next=ledger.rows.find(row=>row.stage<3)
  let text='Amount still due '+(ledger.ccy||currency())+' '+money(t.gap)
  if(t.gap<=0)text='Tracked amount credited. Check the final statement.'
  else if(next?.stage===0&&next.date)text='Next transfer · '+esc(next.date)
  else if(next?.credit)text='Expected credit · '+esc(next.credit)
  return '<div class="notice"><strong>'+text+'</strong> '+button5('Calendar','go("calendar")',true)+'</div>'
 }

 if(!s.budget&&Number(s.amount)>0&&Number(s.paid)>=Number(s.amount))return '<div class="notice">Invoice paid. Check the final statement.</div>'
 if(!snapshot?.v)return ''
 let {p,v}=snapshot,prep=shift(v.start,-1,p.h),today=p.today
 let title=today>v.start?'First transfer date passed · '+v.start:today===v.start?'First transfer due · '+v.start:today>=prep?'Prepare documents':'Prepare by '+prep
 return '<div class="notice"><strong>'+title+'</strong> '+button5('Calendar','go("calendar")',true)+'</div>'
}
// Reassess open sourced plans on expiry or Beijing date/cutoff changes.
let lastClock=''
setInterval(()=>{
 if(!window.coreView||!s.advanced||s.examples||document.body.classList.contains('locked'))return
 let now=Date.now(),bj=new Date(now+28800000).toISOString(),key=bj.slice(0,10)+(s.offers||[]).map(r=>[now>=Date.parse(r.expiry),now>=Date.parse(r.validUntil),now>=Date.parse(r.stamp),bj.slice(11,16)>=r.cutoff].join()).join()
 if(Array.isArray(s.cmuCheckout73?.options)){
  const quote=s.cmuCheckout73
  key+='|'+localTime(new Date(now)).slice(0,10)+(quote.options||[]).map(option=>currentCMUOption73(quote,option,now)).join()
 }
 if(lastClock&&key!==lastClock){
  if(['home','compare','calendar','lab','links'].includes(page))render()
 }
 lastClock=key
},10000)
