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
const checkoutPolicy=task=>!task.budget&&task.schoolId&&typeof schoolPolicy==='function'?schoolPolicy(task.schoolId,task):null
const requiresCheckout=task=>!task.examples&&!!checkoutPolicy(task)?.exclusive
function assess(p,r){
 if(typeof isCMU72==='function'&&isCMU72(s)&&!s.budget&&!s.examples)return {r,reason:'CMU international tuition uses the official Flywire portal.'}
 if(requiresCheckout(s))return {r,reason:label72('Use an approved school checkout.','请使用学校指定的缴费平台。')}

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
function renderAdvanced(p){
 if(typeof renderCMUComparison73==='function'&&!s.budget&&!s.examples&&(isCMU72(s)||cmuTuitionTask73(s)))return renderCMUComparison73(p)
 let all=(s.offers||[]).filter(r=>(r.kind==='Course simulation')===!!s.examples).map(r=>assess(p,r))
 if(!s.examples&&Array.isArray(s.tickets)){
  const now=Date.now()
  for(const [index,ticket] of s.tickets.entries())all.push(ticketRoute(s,ticket,index,p,now))
 }
 let metric=(a,b)=>p.budget?b.net-a.net:a.cost-b.cost
 let ok=all.filter(x=>!x.reason).sort((a,b)=>(s.fast?a.soon.localeCompare(b.soon):0)||metric(a,b))
 let best=ok[0],v=ok.find(x=>(x.ticketId||x.q.name)===s.pick)||best
 snapshot={p:v?.pp||p,all,ok,best,v}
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
// The task object survives switching between payments. Drafts never enter the saved book.
const taskQuoteDrafts=new WeakMap()
function quoteDrafts(){
 const task=book.list[book.id]
 if(!taskQuoteDrafts.has(task))taskQuoteDrafts.set(task,new Map())
 return taskQuoteDrafts.get(task)
}
const quoteDraftKey=i=>i<0?'':s.offers?.[i]?.name
const portalOnly=()=>isCMU72(s)||requiresCheckout(s)
function editQuote(i,draft=null){
 if(portalOnly())return navigateWorkspace('portals')
 if(!s.schoolKey){
  go('rates')
  revealSection('quote-recipient','schoolKey')
  return notify('Enter the payment recipient first.')
 }
 const key=quoteDraftKey(i)
 if(key===undefined)return notify('Reopen this quote before saving')
 const saved=draft||quoteDrafts().get(key)||(i<0?null:{...s.offers[i],step:0,linked:true})
 // Blank charges are unknown. Only user input or an imported tariff can supply a zero.
 deskDraft={...baseQuote(),school:s.schoolKey,pct:'',floor:'',days:'',cutoff:'',step:0,linked:true,...saved}
 if(saved?.scope!==scopeKey()||saved?.school!==s.schoolKey){
  Object.assign(deskDraft,{step:0,eligible:false,available:false,bounds:false})
 }
 deskDraft.scope=scopeKey()
 editing=i
 quoteEditorOpen=true
 if(draft)quoteDrafts().set(key,deskDraft)
 if(page==='rates')refreshStudio()
 else go('rates')
 $('editor').querySelector('h2').focus()
}
function closeQuoteEditor(discard=false){
 if(discard)quoteDrafts().delete(quoteDraftKey(editing))
 resetQuoteEditor()
 refreshStudio()
 $('add-quote')?.focus()
}
function removeQuote(i){
 if(!confirm('Delete quote?'))return
 quoteDrafts().delete(quoteDraftKey(i))
 s.offers.splice(i,1);resetQuoteEditor();render()
}
function scopeKey(){
 const keys=[s.budget,...[s.budget?s.b:s.amount,s.budget?0:s.paid,s.single,s.daily].map(Number),s.split]
 if(s.schoolId||s.campusId||s.programId||s.programName)keys.push(recipientScope(s),currency())
 return JSON.stringify(keys)
}

function quoteProblem(r,step,task,index,now=Date.now()){
 if(!r.name)return ['name','Enter the provider name.']
 if(!/^[A-Za-z0-9 ._()\-\u3400-\u9fff]{1,48}$/.test(r.name))return ['name','Use a provider name of up to 48 characters without special symbols.']
 if(task.offers?.some((a,i)=>i!==index&&a.name===r.name))return ['name','Use a unique route name']
 if(!r.school||r.school!==task.schoolKey)return ['school','The quote recipient must match the payment recipient.']
 if(!/^\d{1,6}(\.\d{1,4})?$/.test(r.rate)||+r.rate<0.5||+r.rate>20)return ['rate','Enter a rate from 0.5 to 20 with up to four decimals.']
 if(!/^\d{1,2}$/.test(r.days)||+r.days>60)return ['days','Enter 0 to 60 whole business days.']
 if(!safeUrl(r.source))return ['source','Enter an HTTPS link.']
 if(!(Date.parse(r.stamp)<=now))return ['stamp','Enter the time you obtained the quote. It cannot be in the future.']
 if(!(Date.parse(r.expiry)>now))return ['expiry','Choose a future time to recheck the quote.']
 if(r.validUntil&&!(Date.parse(r.validUntil)>now))return ['validUntil','Provider quote expired']
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.cutoff))return ['cutoff','Check Beijing cutoff']
 if(r.benchmark&&!(Number.isFinite(+r.benchmark)&&+r.benchmark>0))return ['benchmark','Enter a positive reference rate.']
 if(step===0)return null
 if(!['SHA','OUR','BEN'].includes(r.mode))return ['mode','Select fee allocation']
 for(const field of ['fixed','pct','floor','ceiling','mid','midMax','recv','recvMax']){
  if(!r[field]&&['ceiling','midMax','recvMax'].includes(field))continue
  if(!/^\d{1,6}(\.\d{1,2})?$/.test(r[field]))return [field,'Enter up to two decimals. Use 0 only for a verified zero fee.']
 }
 if(+r.pct>20)return ['pct','Enter a percentage from 0 to 20.']
 for(const [low,high] of [['floor','ceiling'],['mid','midMax'],['recv','recvMax']]){
  if(r[high]&&+r[high]<+r[low])return [high,'The maximum cannot be less than the minimum.']
 }
 if(r.feeSource&&!safeUrl(r.feeSource))return ['feeSource','Enter an HTTPS link.']
 if(!r.bounds)return ['bounds','Check the deductions before continuing.']
 if(!r.eligible)return ['eligible','Check that the recipient accepts this route.']
 if(!r.available)return ['available','Verify this quote for the current payment.']
 return null
}
function clearQuoteError(){
 $('quote-error')?.remove()
 const invalid=$('editor').querySelector('[aria-invalid]')
 invalid?.removeAttribute('aria-invalid')
 invalid?.removeAttribute('aria-describedby')
}
function captureQuoteDraft(input){
 if(input){
  clearQuoteError()
  if(input.id==='follow5')$('qrate').readOnly=input.checked
  if(!['qbounds','qeligible','qavailable','qbenchmark','qbenchDate'].includes(input.id)){
   $('qavailable').checked=false
   if(input.closest('#quote-fees'))$('qbounds').checked=false
   if(['qname','qschool'].includes(input.id))$('qeligible').checked=false
  }
 }
 const r=readQuote()
 const linked=Boolean($('follow5')?.checked)
 Object.assign(deskDraft,r,{linked})
 quoteDrafts().set(quoteDraftKey(editing),deskDraft)
 if(linked)Object.assign(r,{follow:deskDraft.follow,feeFingerprint:deskDraft.feeFingerprint||''})
 return {...r,scope:scopeKey()}
}
function quoteStep(step){
 captureQuoteDraft()
 deskDraft.step=step
 refreshStudio()
 $('editor').querySelector('h2').focus()
}
function quoteError(key,message){
 const field=$('q'+key)
 const step=Number(field.closest('[data-quote-step]').dataset.quoteStep)
 if(step!==deskDraft.step)quoteStep(step)
 const target=$('q'+key)
 const optional=target.closest('details')
 if(optional)optional.open=true
 clearQuoteError()
 const error=document.createElement('span')
 error.id='quote-error'
 error.setAttribute('role','alert')
 error.textContent=message
 target.setAttribute('aria-invalid','true')
 target.setAttribute('aria-describedby',error.id)
 target.closest('label').append(error)
 target.focus()
}
function saveQuote(){
 const r=captureQuoteDraft()
 if(r.follow){
  let latest
  try{latest=linked5(r)}catch{return quoteError('rate','The linked rate is unavailable or has changed. Import it again or unlink it.')}
  if(latest.rate!==r.rate||latest.stamp!==r.stamp){
   Object.assign(deskDraft,latest,{available:false,step:0})
   refreshStudio()
   return quoteError('rate','The linked rate changed. Review the updated quote.')
  }
 }
 const issue=quoteProblem(r,deskDraft.step,s,editing)
 if(issue)return quoteError(...issue)
 if(deskDraft.step<2)return quoteStep(deskDraft.step+1)
 if(editing>=0&&!s.offers?.[editing])return notify('Reopen this quote before saving')
 quoteDrafts().delete(quoteDraftKey(editing))
 s.offers??=[]
 if(editing<0)s.offers.push(r);else s.offers[editing]=r
 mode('sourced')
 navigateWorkspace('compare')
}
async function bankFeed(){
 if(!usdOnly())return notify('Import the matching currency from Exchange rates.')
 const task=s,e=$('feedState'),draft=JSON.stringify(readQuote())
 if(quoteDrafts().has(quoteDraftKey(editing))&&!confirm('Replace the current fields with the bank quote?'))return
 e.textContent='Reading official Bank of China pages…'
 try{
  const a=await request('boc')
  if(s!==task||!e.isConnected)return
  if(JSON.stringify(readQuote())!==draft){e.textContent='Fields changed. Import again to replace them.';return}
  const r={...baseQuote(),name:'Bank of China online',school:s.schoolKey||'',source:a.url,feeSource:a.tariff,stamp:localTime(new Date(a.stamp)),expiry:localTime(new Date(Date.now()+3600000)),rate:a.rate,kind:'Public tariff estimate',pct:'',floor:'',days:''}
  if(a.fees)Object.assign(r,{fixed:a.fixed,pct:a.pct,floor:a.floor,ceiling:a.ceiling})
  editQuote((s.offers||[]).findIndex(x=>x.name===r.name),r)
  $('feedState').textContent=a.fees?'Check the imported tariff and deductions.':'No published fees found. Enter verified charges.'
  await benchmark()
 }catch(err){e.textContent=err.message}
}
async function benchmark(){
 const target=$('qbenchmark'),c=currency(),before=target.value
 try{
  const response=await fetch('https://api.frankfurter.dev/v2/rates?base='+c+'&quotes=CNY',{signal:AbortSignal.timeout(9000)})
  const [x]=await response.json()
  if(!target.isConnected||target.value!==before)return
  if(x.quote!=='CNY'||x.base!==c||!(x.rate>0))throw Error()
  target.value=x.rate
  $('qbenchDate').value='Frankfurter · '+x.date+' · '+new Date().toISOString()
  captureQuoteDraft()
 }catch{if(target.isConnected)notify('Reference unavailable. No value substituted.')}
}
function desk(){
 if(quoteEditorOpen)return quoteEditor(deskDraft)
 const offers=s.offers||[]
 const rows=offers.map((quote,i)=>{
  const reason=snapshot?.all?.find(entry=>entry.r?.name===quote.name)?.reason
  const detail=[esc(quote.kind),quote.rate&&esc(quote.rate)+' CNY / '+currency(),quote.school!==s.schoolKey&&esc(quote.school)].filter(Boolean).join(' · ')
  return '<article class="workspace-row context-region"><div><h3 data-verbatim>'+esc(quote.name)+'</h3><div class="data-facts">'+detail+'</div>'+
   (reason?'<div class="warn">'+esc(reason)+'</div>':'')+'</div><div class="action-row">'+
   button5('Delete','removeQuote('+i+')',true,true)+
   (quote.kind==='Course simulation'||portalOnly()?'':button5(quoteDrafts().has(quote.name)?'Resume draft':'Edit','editQuote('+i+')',true))+'</div></article>'
 }).join('')
 const add=portalOnly()?'Open portal quotes':quoteDrafts().has('')?'Resume draft':'Add quote'
 return '<section><div class="line"><h2>Saved quotes</h2><button type="button" id="add-quote" class="primary" onclick="editQuote(-1)">'+add+'</button></div>'+
  (s.schoolKey?'<p class="data-facts" data-verbatim>'+esc(s.schoolKey)+'</p>':'')+
  (rows?pagedList('offers',rows,4,2):'<p>No quotes for this payment.</p>')+
  '<div class="action-row">'+(offers.length?button5('Compare routes','go("compare")',true):'')+
  ((!s.advanced||s.examples)&&offers.some(quote=>quote.kind!=='Course simulation')?button5('Use saved quotes','mode("sourced");go("compare")',true):'')+'</div></section>'+
  disclosure('quote-recipient','Payment recipient',field('schoolKey','Recipient name',s.schoolKey)+
   button5('Set recipient','setPaymentRecipient(val("schoolKey"));render()'))+
  disclosure('quote-demo','Demo quotes','<div class="action-row">'+button5('Use built-in demo','mode("classic");go("compare")',true)+
   button5('Use sample quotes','samples()',true)+button5('Create USD 10,000 demo','exampleTask()',true)+'</div>')
}
function quoteReview(r,candidate){
 const c=currency()
 const row=(label,value)=>'<div><dt>'+label+'</dt><dd data-verbatim>'+esc(value)+'</dd></div>'
 const range=(lo,hi)=>lo+(hi?'–'+hi:'')
 const amount=key=>{
  const values=[candidate[key],candidate.low[key]].sort((a,b)=>a-b)
  return values[0]===values[1]?money(values[0]):values.map(money).join('–')
 }
 const summary=candidate?.rows&&!candidate.reason?
  row('Estimated cost','¥'+amount('cost'))+row('Net credit',c+' '+amount('net'))+
  row('Start by',candidate.start)+row('Expected final credit',candidate.rows.at(-1).credit):''
 return (candidate?.reason?'<p class="warn">Not eligible for comparison</p><p>'+esc(candidate.reason)+'</p>':'')+
  '<dl class="quote-summary">'+summary+
  row('Provider / product',r.name)+row('Recipient name',r.school)+row('Quoted rate',r.rate+' CNY / '+c)+row('Fee allocation',r.mode)+
  row('Review by',r.expiry.replace('T',' '))+(r.validUntil?row('Provider expiry',r.validUntil.replace('T',' ')):'')+'</dl>'+
  disclosure('quote-breakdown','Quote terms','<dl class="quote-summary">'+
  row('Transit working days',r.days)+row('Beijing cutoff',r.cutoff)+
  row('Fixed','¥'+r.fixed)+row('Variable fee',r.pct+'%')+row('Variable minimum · CNY',r.floor)+(r.ceiling?row('Maximum','¥'+r.ceiling):'')+
  row('Intermediary deduction',c+' '+range(r.mid,r.midMax))+row('Receiving bank deduction',c+' '+range(r.recv,r.recvMax))+
  '</dl>'+link(r.source,'Rate source')+(r.feeSource?' · '+link(r.feeSource,'Fee source'):''))
}
function quoteEditor(r){
 const step=r.step
 // snapshot.p may carry the selected bank's cutoff. Reapply the task inputs for this new quote.
 let candidate=null
 if(step===2&&!s.examples){
  candidate=snapshot?assess({...snapshot.p,today:s.today,cut:s.cut},{...r,follow:r.linked?r.follow:undefined})
   :{reason:'Complete payment details'}
 }
 const feeModes={SHA:'SHA · Shared fees',OUR:'OUR · Sender pays',BEN:'BEN · Recipient pays'}
 const grid=(...keys)=>'<div class="formgrid">'+keys.map(k=>{
  const type=['stamp','expiry','validUntil'].includes(k)?'datetime-local':k==='cutoff'?'time':['source','feeSource'].includes(k)?'url':'text'
  const label=k==='feeSource'?'Optional fee schedule · HTTPS':quoteFields[k].replace('USD',currency())
  const numeric=type==='text'&&!['name','school','benchDate'].includes(k)
  const extra=numeric?'inputmode="'+(k==='days'?'numeric':'decimal')+'"':''
  return field('q'+k,label,r[k],type,extra+(k==='rate'&&r.follow&&r.linked?' readonly':''))
 }).join('')+'</div>'
 const steps=['Quote and timing','Charges','Review quote']
 const progress=steps.map((label,i)=>'<li'+(step===i?' aria-current="step"':'')+'><span>'+(i+1)+'</span><span>'+label+'</span></li>').join('')
 return '<section id="editor"><div class="line"><h2 tabindex="-1">'+(editing<0?'Add quote':'Edit quote')+'</h2>'+
  button5('Back to saved quotes','closeQuoteEditor()',true)+'</div>'+
  '<ol class="quote-steps">'+progress+'</ol>'+
  '<form novalidate onsubmit="event.preventDefault();saveQuote()" oninput="captureQuoteDraft(event.target)">'+
  '<div id="quote-evidence" data-quote-step="0"'+(step===0?'':' hidden')+'>'+
  (usdOnly()?'<button type="button" class="soft" onclick="bankFeed()">Import Bank of China</button>':'')+'<p id="feedState" role="status"></p>'+
  grid('name','school','rate','days')+
  (r.follow?flag('follow5','Follow the published sell rate until review expiry.',r.linked):'')+
  '<div class="formgrid">'+select('qkind','Quote source',['Manual estimate','Public tariff estimate','User checked provider quote'],r.kind)+field('qsource',quoteFields.source,r.source,'url')+'</div>'+
  grid('stamp','expiry','validUntil','cutoff')+
  disclosure('quote-reference','Reference exchange rate',grid('benchmark','benchDate')+'<button type="button" class="soft" onclick="benchmark()">Add reference rate</button>')+
  '</div><div data-quote-step="1"'+(step===1?'':' hidden')+'><div id="quote-fees">'+
  '<div class="formgrid"><label>Fee allocation<select id="qmode">'+Object.entries(feeModes).map(([value,label])=>
   '<option value="'+value+'"'+(value===r.mode?' selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
  field('qfixed',quoteFields.fixed,r.fixed,'text','inputmode="decimal"')+'</div>'+
  grid('pct','floor','mid','recv')+
  '<details id="quote-limits" class="workspace-details"'+(r.ceiling||r.midMax||r.recvMax||r.feeSource?' open':'')+'>'+
  '<summary>Fee limits and source</summary>'+grid('ceiling','feeSource','midMax','recvMax')+'</details>'+
  flag('qbounds','I checked both deductions. Blank limits mean fixed fees.',r.bounds)+'</div>'+
  '<div id="quote-checks">'+flag('qeligible','Recipient accepts this route',r.eligible)+
  flag('qavailable','I checked the currencies, amount, fees and payment method.',r.available)+'</div></div>'+
  '<div data-quote-step="2"'+(step===2?'':' hidden')+'>'+(step===2?quoteReview(r,candidate):'')+'</div>'+
  '<div class="action-row section-actions">'+
  (step>0?'<button type="button" class="soft" onclick="quoteStep('+(step-1)+')">Previous</button>':'')+
  '<button type="submit" class="primary">'+['Continue','Review quote details',candidate?.reason?'Save quote':'Save and compare'][step]+'</button>'+
  '<button type="button" class="text-button" onclick="closeQuoteEditor(true)">Discard draft</button></div></form></section>'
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
window.coreView=()=>{
 if(page==='lab'&&snapshot?.v?.exactPortal){
  panel.innerHTML='<section data-verbatim><p>'+label72(
   'The checkout total covers one payment. If the amount or method changes, get a new quote.',
   '官网报价仅适用于当前这笔付款。若变更金额或方式，请重新核价。')+'</p>'+
   button5(label72('Back to route comparison','返回渠道比价'),'go("compare")',true)+'</section>'
  return true
 }
 if(suiteView())return true
 if(['rates','vault','guide'].includes(page)){panel.innerHTML=({rates:desk,vault,guide}[page])();return true}
 return false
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
 if(Array.isArray(s.tickets))key+='|'+localTime(new Date(now)).slice(0,10)+s.tickets.map(t=>t?.until>now).join()
 if(lastClock&&key!==lastClock){
  if(['home','compare','calendar','lab','links'].includes(page))render()
 }
 lastClock=key
},10000)
