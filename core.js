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
let editing=-1,deskDraft=null
function wireModel(r,high){
 assertP(/^[A-Za-z0-9 ._()\-\u3400-\u9fff]{1,48}$/.test(r.name),'Use a short provider name without special symbols')
 assertP(['OUR','SHA','BEN'].includes(r.mode),'Select fee allocation')
 let q={advanced:true,name:r.name,r:opt(r.rate,4),f:opt(r.fixed),bp:opt(r.pct),min:opt(r.floor),max:r.ceiling===''?1e12:opt(r.ceiling),mid:opt(high&&r.midMax!==''?r.midMax:r.mid),recv:opt(high&&r.recvMax!==''?r.recvMax:r.recv),mode:r.mode,t:+r.days}
 assertP(q.r>=5000&&q.r<=200000&&q.bp<=2000&&q.min<=q.max&&String(r.days)!==''&&Number.isInteger(q.t)&&q.t>=0&&q.t<=60,'Check rate (0.5–20), fee bounds, percentage (0–20%) and transit days')
 assertP(q.mid>=opt(r.mid)&&q.recv>=opt(r.recv),'Upper bounds must be at least the lower bounds')
 return q
}
function assess(p,r){
 if(typeof isCMU72==='function'&&isCMU72(s))return {r,reason:'CMU international tuition uses the official Flywire portal.'}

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
 let all=(s.offers||[]).filter(r=>(r.kind==='Course simulation')===!!s.examples).map(r=>assess(p,r))
 let metric=(a,b)=>p.budget?b.net-a.net:a.cost-b.cost
 let ok=all.filter(x=>!x.reason).sort((a,b)=>(s.fast?a.soon.localeCompare(b.soon):0)||metric(a,b))
 let best=ok[0],v=ok.find(x=>x.q.name===s.pick)||best
 snapshot={p:v?.pp||p,all,ok,best,v}
 let html='<section class="hero"><div class="tag">'+(s.examples?'COURSE SIMULATION':'SOURCED ESTIMATES')+'</div><h1>'+(best?esc(best.q.name):'No eligible quote')+'</h1>'+esc(s.schoolKey||'Set recipient in Quote desk')+' · '+(s.fast?'Earliest possible final credit':'High-charge scenario ranking')+'<br><button onclick="go(\'rates\')">Manage quotes →</button></section><section>'+flag('fast','Rank by earliest final credit',s.fast)+'<p>Both fee endpoints must meet the deadline. Plans use high charges. Recheck every future transfer. Calendar dates are estimates.</p>'
 for(let x of [...ok,...all.filter(x=>x.reason)]){
 let r=x.r
 html+='<article class="'+(x===v?'active':'')+'"><h2>'+esc(r.name)+'</h2><small>'+esc(r.kind)+' · '+link(r.source,'Rate source')+' · '+link(r.feeSource,'Fee source')+'</small><p>Observed '+esc(r.observed||r.stamp)+' → review by '+esc(r.expiry)+' (device local time). Provider expiry: '+esc(r.validUntil||'unknown · no rate lock')+'. Review time is not a price guarantee.</p><p>'+esc(r.rate)+' CNY/'+currency()+' · '+esc(r.mode)+' · fixed ¥'+esc(r.fixed)+' + '+esc(r.pct)+'% (min '+esc(r.floor)+', max '+esc(r.ceiling||'uncapped')+') · transit '+esc(r.days)+' weekdays · cutoff '+esc(r.cutoff)+' Beijing</p><p>Intermediary '+currency()+' '+esc(r.mid||'?')+'–'+esc(r.midMax||r.mid||'?')+' · receiving '+currency()+' '+esc(r.recv||'?')+'–'+esc(r.recvMax||r.recv||'?')+'</p>'
 if(+r.benchmark>0)html+='<p>Reference '+esc(r.benchmark)+' · '+esc(r.benchDate)+' · indicative gap '+((r.rate/r.benchmark-1)*100).toFixed(2)+'% (publication times may differ, already reflected in rate)</p>'
 else html+='<small>No matched reference observation</small>'
 if(x.rows){
 let l=x.low
 html+='<div class="pair">'+tile('Low charges','¥'+money(l.cost),'Net '+currency()+' '+money(l.net))+tile('High charges','¥'+money(x.cost),'Net '+currency()+' '+money(x.net))+'</div><p>Earliest final credit '+x.soon+' · latest start '+x.start+' · '+x.rows.length+' transfers · added fees ¥'+money(x.fees)+' · '+(x.rows.at(-1).date>String(r.expiry).slice(0,10)?'refresh required before final transfer':'recheck before sending')+'</p>'
 if(r.validUntil&&x.rows.at(-1).date>=r.validUntil.slice(0,10))html+='<p class="warn">Provider validity may end before execution. Refresh the quote.</p>'
 if(x.ranged)html+='<p class="warn">Uncertain deductions. '+(p.budget?'Delivery depends on actual fees.':'Using the low plan could leave '+currency()+' '+money(Math.max(0,p.amount-l.rows.reduce((a,z)=>a+price(z.gross,x.q).net,0)))+' unpaid at the high endpoint.')+' Actual fees may exceed either estimate.</p>'
 }
 html+=x.reason?'<p class="warn">'+esc(x.reason)+'</p>':'<button data-route="'+esc(x.q.name)+'">'+(x===v?'Selected':'Use this plan')+'</button>'
 html+='</article>'
 }
 if(v)html+='<h2>High-charge plan · '+esc(v.q.name)+'</h2><div class="scroll"><table><tr><th>Send</th><th>Gross '+currency()+'</th><th>Deduct '+currency()+'</th><th>Net '+currency()+'</th><th>Added CNY</th><th>Total CNY</th><th>Arrive</th><th>Credit</th></tr>'+v.rows.map(a=>'<tr>'+[a.date,money(a.gross),money(a.deduction),money(a.net),money(a.fee),money(a.pay),a.arrive,a.credit].map(z=>'<td>'+z+'</td>').join('')+'</tr>').join('')+'</table></div>'
 out.innerHTML=html+'</section>'
 $('fast').onchange=e=>{s.fast=e.target.checked;s.pick='';render()}
 out.querySelectorAll('[data-route]').forEach(e=>e.onclick=()=>{s.pick=e.dataset.route;s.checks=[];render()})
}
function mode(m){if(!usdOnly()&&m!=='sourced')return notify('Original examples use USD. Create a USD example task instead.') ;s.advanced=m!=='classic';s.examples=m==='sample';s.pick='';s.checks=[];editing=-1;deskDraft=null;render()}
function exampleTask(){
 if(book.list.length>=100)return notify('Workspace task limit reached')
 let data={...clone(defaults),amount:10000,single:20000,daily:20000}
 book.list.push({name:'USD 10,000 · course example',data});loadTask(book.list.length-1);samples()
}
function samples(){if(!usdOnly())return notify('Create a USD example task instead') ;
 let name='Northlake University',list=[['Route A','7.18','150','25',''],['Route B','7.22','0','0',''],['Route C','7.15','250','0','40']]
 s.offers=[...(s.offers||[]).filter(r=>r.kind!=='Course simulation'),...list.map(([n,rate,fixed,mid,midMax])=>({...baseQuote(),name:n,rate,fixed,mid,midMax,recv:'0',school:name,eligible:true,available:true,kind:'Course simulation',stamp:'2026-12-08T00:00',expiry:'2026-12-12T00:00'}))]
 s.schoolKey=name;mode('sample');go('compare')
}
const quoteFields={name:'Provider / product',school:'Accepted recipient label',source:'Rate source · HTTPS',feeSource:'Fee schedule · HTTPS',stamp:'Observation · local time',expiry:'Review by · local time',validUntil:'Provider expiry · blank if no guarantee',rate:'Sell rate · CNY per USD',benchmark:'Reference CNY/USD · optional',benchDate:'Reference source / date',fixed:'Fixed + wire charges · CNY',pct:'Variable fee · % of converted gross',floor:'Variable minimum · CNY',ceiling:'Variable maximum · blank = none',mid:'Intermediary · USD lower',midMax:'Upper · blank = same',recv:'Receiving bank · USD lower',recvMax:'Upper · blank = same',days:'Transit working days',cutoff:'Bank cutoff · Beijing time'}
function readQuote(){let r={};for(let k in quoteFields)r[k]=val('q'+k);return {...r,kind:val('qkind'),mode:val('qmode'),eligible:$('qeligible').checked,available:$('qavailable').checked,bounds:$('qbounds').checked}}
function editQuote(i){editing=i;deskDraft=i<0?null:clone(s.offers[i]);refreshStudio();$('editor').scrollIntoView()}
function scopeKey(){return JSON.stringify([s.budget,...[s.budget?s.b:s.amount,s.budget?0:s.paid,s.single,s.daily].map(Number),s.split])}
function saveQuote(){
 let r=readQuote();if(deskDraft?.follow&&$('follow5')?.checked){r.follow=deskDraft.follow;r.feeFingerprint=deskDraft.feeFingerprint||''}r.scope=scopeKey()
 if(!Number.isFinite(Date.parse(r.stamp))||!r.name||!r.school||!safeUrl(r.source)||!Number.isFinite(Date.parse(r.expiry))||Date.parse(r.stamp)>=Date.parse(r.expiry))return notify('Enter provider, recipient, HTTPS source and valid observation / review times.')
 s.offers??=[]
 if(editing>=s.offers.length)return notify('Reopen this quote before saving')
 if(s.offers.some((a,i)=>i!==editing&&a.name===r.name))return notify('Use a unique route name')
 if(editing<0)s.offers.push(r);else s.offers[editing]=r
 s.schoolKey=r.school;mode('sourced');notify('Saved. Incomplete quotes remain excluded. Open Compare routes.')
}
async function bankFeed(){if(!usdOnly())return notify('Import the matching currency in Market pulse.');
 let task=s,e=$('feedState');e.textContent='Reading official Bank of China pages…'
 try{let a=await request('boc');if(s!==task||!e.isConnected)return
 let r={...baseQuote(),name:'Bank of China online',school:s.schoolKey||'',source:a.url,feeSource:a.tariff,stamp:localTime(new Date(a.stamp)),expiry:localTime(new Date(Date.now()+3600000)),rate:a.rate,kind:'Public tariff estimate',pct:'',floor:'',days:''}
 if(a.fees)Object.assign(r,{fixed:a.fixed,pct:a.pct,floor:a.floor,ceiling:a.ceiling})
 editing=(s.offers||[]).findIndex(x=>x.name===r.name);deskDraft=r;refreshStudio();$('feedState').textContent='Loaded spot sell rate '+a.rate+' at '+a.stamp+'. '+(a.fees?'Published online base tariff parsed. Confirm promotions and other charges.':'Tariff unavailable. Enter verified fees manually.')+' Review in one hour is an app reminder only. Complete the draft below.';await benchmark()
 }catch(err){e.textContent=err.message}
}
async function benchmark(){
 try{let r=await fetch('https://api.frankfurter.dev/v2/rates?base='+currency()+'&quotes=CNY',{signal:AbortSignal.timeout(9000)}),[x]=await r.json();if(x.quote!=='CNY'||x.base!==currency()||!(x.rate>0))throw Error();$('qbenchmark').value=x.rate;$('qbenchDate').value='Frankfurter · published '+x.date+' · retrieved '+new Date().toISOString()}catch{notify('Reference unavailable. No value substituted.')}}
function desk(){
 let r=deskDraft||{...baseQuote(),school:s.schoolKey||''}
 return '<section class="hero"><div class="tag">CNY → '+currency()+'　 /　 '+(!s.advanced?'ORIGINAL DEMO':s.examples?'COURSE EXAMPLES':'SOURCED ESTIMATES')+'</div><h1>Quote desk</h1>Compare like-for-like costs. Missing fees stay unknown.<br><button onclick="mode(\'classic\')">Original demo</button> <button onclick="samples()">Apply A / B / C to this task</button> <button onclick="exampleTask()">New USD 10,000 example</button> <button onclick="mode(\'sourced\')">Use sourced quotes</button></section><section>'+field('schoolKey','Active school or recipient · exact label',s.schoolKey)+'<button onclick="s.schoolKey=val(\'schoolKey\');s.pick=\'\';render()">Set recipient</button> <button onclick="go(\'compare\')">Compare routes →</button><p>Changing recipient filters the offers. Confirm permissions with the institution. Original demo uses its own fictional policy.</p>'+(s.offers||[]).map((a,i)=>milestone(esc(a.name)+' · '+esc(a.school),esc(a.kind)+' '+(a.kind==='Course simulation'?'':'<button onclick="editQuote('+i+')">Edit</button> ')+'<button class="soft" onclick="if(confirm(\'Delete quote?\')){s.offers.splice('+i+',1);editing=-1;deskDraft=null;render()}">Delete</button>')).join('')+'</section><section id="editor"><h2>Provider observation</h2><button onclick="editQuote(-1)">New manual quote</button> <button onclick="bankFeed()">Import Bank of China</button> <button onclick="benchmark()">Attach reference FX</button><p id="feedState" role="status"></p><p>Import replaces the unsaved form. Bank of China publishes a spot selling rate per 100 USD and a base tariff. Confirm the actual channel, transit, fee allocation and deductions. Other providers require a dated manual quote.</p><div class="formgrid">'+select('qkind','Evidence',['Manual estimate','Public tariff estimate','User checked provider quote'],r.kind)+select('qmode','Charge model',['SHA','OUR','BEN'],r.mode)+Object.entries(quoteFields).map(([k,t])=>field('q'+k,t.replace('USD',currency()),r[k],['stamp','expiry','validUntil'].includes(k)?'datetime-local':k==='cutoff'?'time':'text')).join('')+'</div><p>SHA deducts third-party fees. OUR adds their converted cost to sender charges. BEN deducts all charges from principal. Enter only fees not already included. Confirm the provider follows this model. Blank lower charges exclude the quote.</p>'+(r.follow?flag('follow5','Follow the published sell rate until review expiry. Manual rate edits are ignored while linked.',true):'')+flag('qbounds','I checked both deductions. Each blank upper bound means a known fixed amount.',r.bounds)+flag('qeligible','Recipient accepts this route',r.eligible)+flag('qavailable','Corridor, amount, per-transfer pricing and payment method checked',r.available)+'<button onclick="saveQuote()">Save and use sourced mode</button></section>'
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
let vaultKey=null,profiles=[],profileIndex=-1,salt=null,lockedTimer
const encode=b=>{let t='';for(let x of new Uint8Array(b))t+=String.fromCharCode(x);return btoa(t)},decode=t=>Uint8Array.from(atob(t),x=>x.charCodeAt(0)),utf=new TextEncoder()
window.lockVault=()=>{clearTimeout(lockedTimer);vaultKey=null;profiles=[];profileIndex=-1;salt=null;editing=-1;deskDraft=null}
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
 s.box={salt:encode(seed),iv:encode(iv),cipher:encode(cipher)};profiles=next;profileIndex=-1;save();refreshStudio()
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
 if(!vaultKey)return '<section class="hero"><div class="tag">PRIVATE RECIPIENTS　 /　 AES-256-GCM</div><h1>School vault</h1>Separate encrypted profiles for this payment task. Use fictional details. The vault locks after ten minutes.</section><section>'+field('pass',s.box?'Vault passphrase':'Choose a separate passphrase · 10+ characters','','password','autocomplete="off"')+'<button onclick="unlock()">'+(s.box?'Unlock':'Create vault')+'</button><p>The first saved profile creates the vault. There is no passphrase recovery. Task names, quotes, shared notes and the legacy demo checklist are outside the vault.</p></section>'
 let v=profiles[profileIndex]||{school:s.schoolKey,source:s.schoolURL,template:s.pattern||'{name} / {id} / {invoice}'}
 return '<section><div class="line"><h2>Encrypted recipients</h2><button onclick="lockVault();refreshStudio()">Lock</button></div>'+profiles.map((r,i)=>milestone(esc(r.school)+' · •••• '+esc((r.account||r.iban).slice(-4)),'Last checked '+esc(r.checked)+' · '+link(r.source,'Instructions')+' <button onclick="profileIndex='+i+';refreshStudio()">Open</button> <button onclick="if(confirm(\'Use this school label outside the vault to filter quotes?\')){s.schoolKey=profiles['+i+'].school;s.pick=\'\';render();go(\'rates\')}">Use label</button> <button class="soft" onclick="if(confirm(\'Delete encrypted profile?\'))storeProfiles(profiles.filter((_,j)=>j!=='+i+'))">Delete</button>')).join('')+'<button onclick="profileIndex=-1;refreshStudio()">New recipient</button></section><section><h2>Instructions and payment reference</h2><p>Only supply applicable identifiers. Format and checksum checks cannot establish ownership. Independently contact the bursar if anything changes. Unsaved edits clear when leaving this view.</p><div class="formgrid" oninput="invalidate()">'+Object.entries(profileFields).map(([k,t])=>field('v'+k,t,v[k],'text','autocomplete="off" maxlength="240"')).join('')+'</div><div onchange="invalidate()">'+flag('once','One-time identifier · never save the code',v.once)+'</div>'+flag('checkedNow','I independently checked this invoice, account and reference',false)+'<button onclick="saveProfile()">Validate & encrypt</button> <button onclick="generateRef()">Generate reference</button> <button onclick="copySecure()">Copy verified reference</button><pre id="preview"></pre></section>'
}
const glossary=[['Beneficiary','收款人','Match the legal name exactly.'],['Remittance reference','汇款附言','Use the current invoice identifier.'],['Correspondent bank','中转行','Ask about deductions during routing.'],['SWIFT / BIC','银行识别码','Identifies an institution or branch.'],['ABA / IBAN / sort code','美国路由号 / 国际银行账号 / 英国清算代码','Use only the identifiers required by the destination.'],['OUR / SHA / BEN','汇款人承担 / 共同分担 / 收款人承担','Confirm actual deductions and any extra full-credit charge.'],['Posting','学校入账','A bank receipt alone is insufficient.']]
function guide(){
 let g=s.guide||{},bank=g.bank||snapshot?.v?.q.name||'Other',channel=g.channel||'Branch',purpose=g.purpose||(s.budget?'Living expenses':'Tuition')
 let items=['Check current '+bank+' instructions and route eligibility','Identity document and proof of lawful funds','Official recipient instructions, account and reference','Confirm charge allocation, transfer limits and local cutoff',purpose==='Tuition'?'Tuition invoice, enrolment / admission evidence and student identifier':'Confirm personal recipient ownership and living-expense evidence',channel==='Branch'?'Confirm appointment, opening hours, originals and required copies':'Confirm online access, upload formats and submission deadline',g.agent?'Confirm representative ID, relationship proof and signed authorization':'Confirm payer identity matches required records',/china|中行/i.test(bank)?'Check BOC electronic tariff applicability, wire charges and local concessions':'Ask this provider for a dated fee breakdown and receipt tracking link','Retain receipt and separately check final credit']
 if(/bank of china|中行|中国银行/i.test(bank))items.push('Confirm whether the published online tariff applies to this branch, account tier and currency. Ask for the wire charge separately.')
 else if(/flywire|convera/i.test(bank))items.push('Start from the school portal. Verify the payment identifier, expiry and accepted funding account for this invoice.')
 else if(/wise/i.test(bank))items.push('Confirm origin eligibility, funding method, recipient restrictions and quote expiry directly with the provider.')
 if(g.custom)items.push(...g.custom.split('\n').map(t=>t.trim()).filter(Boolean))
 return '<section><h2>Counter assistant · CNY → '+currency()+'</h2><p>Preparation prompts, subject to the actual provider requirements. Keep regulated FX eligibility separate from transfer limits. Never divide payments to bypass controls.</p><div class="formgrid">'+field('gb','Bank / provider',bank)+select('gc','Channel',['Branch','Online'],channel)+select('gp','Purpose',['Tuition','Living expenses'],purpose)+field('gh','Hours / appointment notes',g.hours)+field('gu','Official guide or tracker · HTTPS',g.url)+'</div><label>Additional institution-specific requirements · one per line<textarea id="gcustom" maxlength="1400">'+esc(g.custom||'')+'</textarea></label>'+flag('ga','Representative acting for payer',g.agent)+'<button onclick="saveGuide()">Build / update checklist</button> '+link(g.url,'Official instructions')+'<p>Changing the scenario resets these checks.</p></section><section><h2>'+esc(bank)+' · '+esc(channel)+' · '+esc(purpose)+'</h2>'+items.map((t,i)=>'<label><input type="checkbox" '+(g.done?.[i]?'checked':'')+' onchange="tickGuide('+i+',this.checked)">'+esc(t)+'</label>').join('')+'</section><section><h2>English / 中文</h2>'+glossary.map(a=>milestone(a[0]+' · '+a[1],a[2])).join('')+'</section>'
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
const toolsBox=document.createElement('section');$('inputs').after(toolsBox)
window.coreView=()=>{
 $('reminder').innerHTML=reminderText()
 for(let k of ['a0','a1','a2','wire'])$('l'+k).hidden=!!s.advanced
 toolsBox.innerHTML='<button onclick="go(\'rates\')">Quote desk →</button> <button onclick="go(\'markets\')">Market pulse</button> <button onclick="go(\'schools\')">New currency</button>'+field('year','Public holiday year',s.due.slice(0,4))+'<button onclick="importDays()">Preview CN / US dates</button><p id="holidayStatus"></p><small>Nager.Date coverage varies. Merge is optional. Verify school closures and bank holidays. Shared calendar excludes weekends.</small>'
 if(page!=='vault'&&vaultKey)lockVault()
 if(suiteView())return true
 if(['rates','vault','guide'].includes(page)){panel.innerHTML=({rates:desk,vault,guide}[page])();return true}
 return false
}
function reminderText(){
 if(s.ledger){
  let t=totals(s.ledger),next=s.ledger.rows.find(r=>r.stage<3)
  let text=t.gap<=0?'Tracked target covered. Verify the final statement.':!next?'Shortfall after posting: '+currency()+' '+money(t.gap):next.stage===0?'Next planned transfer · '+esc(next.date):'Awaiting recipient credit · expected '+esc(next.credit)
  return '<div class="notice">'+text+'　'+button5('Review settlement','go("ledger")')+' '+button5('Calendar','go("calendar")')+'</div>'
 }

 if(!s.budget&&Number(s.amount)>0&&Number(s.paid)>=Number(s.amount))return '<div class="notice">Invoice covered · check the final statement in Settlement.</div>'
 if(!snapshot?.v)return '<div class="notice">No actionable schedule. Check dates, recipient permissions and limits. Ask the provider about permitted options or contact the school about an extension.</div>'
 let {p,v}=snapshot,prep=shift(v.start,-1,p.h),today=p.today
 let title=today>=v.start?'First transfer due · verify before sending':today>=prep?'Prepare documents now':'Prepare by '+prep
 return '<div class="notice"><b>'+title+'</b>　·　'+(s.advanced?(s.examples?'Course simulation':'Sourced estimate'):'Original simulation')+'　·　Planning date '+today+'　·　Confirm final credit by '+p.due+'　<button onclick="go(\'rates\')">Quote desk</button> <button onclick="go(\'calendar\')">Calendar</button></div>'
}
// Reassess open sourced plans on expiry or Beijing date/cutoff changes.
let lastClock=''
setInterval(()=>{
 if(!window.coreView||!s.advanced||s.examples||document.body.classList.contains('locked'))return
 let now=Date.now(),bj=new Date(now+28800000).toISOString(),key=bj.slice(0,10)+(s.offers||[]).map(r=>[now>=Date.parse(r.expiry),now>=Date.parse(r.validUntil),now>=Date.parse(r.stamp),bj.slice(11,16)>=r.cutoff].join()).join()
 if(lastClock&&key!==lastClock){
  if(['home','compare','calendar','lab','links'].includes(page))render()
  else $('reminder').textContent='Time or quote status changed. Reopen Compare routes before relying on this plan.'
 }
 lastClock=key
},10000)
