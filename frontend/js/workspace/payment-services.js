// Version 5: common task currency, observations, settlement and review.
const currencies=['USD','GBP','EUR','AUD','CAD','HKD','SGD']
const currency=(d=s)=>currencies.includes(d.ccy)?d.ccy:'USD'
Object.assign(pages,{markets:'◌　Exchange rates',ledger:'▧　Settlement',budgets:'◫　Budgets',schools:'◇　School library'})
let marketData={feeds:{},alerts:[]},marketRows=[],historyDays=30,chartKey='',fileList=[],fileTask='',alertSeen=new Set(),marketReady=false
const id5=()=>crypto.randomUUID(),today5=()=>localTime().slice(0,10)
const stamp5=t=>t?new Date(t*1000).toLocaleString():'Never'
const amount5=x=>{assertP(/^\d{1,9}(\.\d{1,2})?$/.test(String(x)),'Use nonnegative amounts with at most two decimals');return Math.round(+x*100)}
const usdOnly=()=>currency()==='USD'
const mini=(name,body)=>'<section><h2>'+name+'</h2>'+body+'</section>'
const button5=(label,code,soft=false,contextual=false)=>{
 const classes=[soft?'soft':'',contextual?'contextual':''].filter(Boolean).join(' ')
 return '<button'+(classes?' class="'+classes+'"':'')+' onclick="'+esc(code)+'">'+esc(label)+'</button>'
}
const table5=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const schools5=[
 ['Carnegie Mellon University (Pittsburgh)','USD','https://www.cmu.edu/sfs/billing/payments/flywire/'],
 ['University of British Columbia','CAD','https://students.ubc.ca/finances/tuition-fees/paying-tuition/'],
 ['University of Sydney','AUD','https://www.sydney.edu.au/students/fees/paying-fees/how-to-pay-fees.html'],
 ['Keble College, Oxford','GBP','https://www.keble.ox.ac.uk/current-students/financial-information/fees-and-battels-payment-methods/'],
 ['NYU Shanghai','USD','https://shanghai.nyu.edu/page/payment-methods']
]
const trackers=[['Flywire tracking help','https://help.flywire.com/hc/en-us/articles/19578664855069-How-can-I-access-my-tracking-page'],['Convera tracking','https://students.convera.com/#!/tracking'],['Wise transfer status','https://wise.com/help/articles/2452305/how-do-i-check-my-transfers-status']]
function create5(name,c,url='',school='',template='',invoice={}){
 assertP(book.list.length<100&&name.trim(),'Enter a task name and stay below 100 tasks')
 const {due=iso(new Date(Date.now()+30*86400000)),budget=false,amount=0,b=defaults.b}=invoice
 const data={...clone(defaults),ccy:c,advanced:true,examples:false,schoolKey:school,schoolURL:url,pattern:template,today:today5(),due,split:false,budget,amount,b,single:0,daily:0}
 book.list.push({name:name.trim().slice(0,70),data});loadTask(book.list.length-1);go('compare')
}
function schoolList(){return [...schools5,...(s.templates||[]),...book.list.filter((_,i)=>i!==book.id).flatMap(x=>x.data.templates||[])]}
function fromSchool(i){let [name,c,url,t]=schoolList()[i];create5(name,val('dest'+i),url,name,t)}
function saveTemplate(){try{let name=val('schoolName'),url=safeUrl(val('schoolURL'));assertP(name&&url,'Enter a name and HTTPS instructions');(s.templates??=[]).push([name,val('schoolC'),url,val('pattern')]);save();refreshStudio()}catch(e){notify(e.message)}}
function schoolsPage(){
 return mini('Create a payment in any supported currency','<p>Each task has one destination currency. Start a separate task to avoid reinterpreting existing amounts.</p>'+field('newTitle','Payment name','Tuition')+select('newCC','Recipient currency',currencies,currency())+button5('Create task',"create5(val('newTitle'),val('newCC'))"))+
 mini('School instruction library','<p>Starting points only. Confirm campus, invoice currency, accepted routes and reference rules with the institution. No beneficiary accounts are prefilled.</p>'+schoolList().map(([n,c,u,t],i)=>'<article><b>'+esc(n)+'</b> · '+link(u,'Official instructions')+select('dest'+i,'Confirm invoice currency',currencies,c)+button5('Create from template','fromSchool('+i+')')+(i>=schools5.length&&i<schools5.length+(s.templates||[]).length?button5('Remove template','s.templates.splice('+(i-schools5.length)+',1);save();refreshStudio()',true):'')+'</article>').join(''))+
 mini('Save a reusable template in this task',field('schoolName','School')+field('schoolURL','Public instructions · HTTPS')+select('schoolC','Default currency',currencies,currency())+field('pattern','Reference placeholders only · no personal data','{name} / {id} / {invoice}')+button5('Save template','saveTemplate()'))
}
function freshFeed(f){return !!f&&!f.error&&f.success>0&&Date.now()/1000-f.success<=2*f.interval}
function current5(x){let age=Date.now()-Date.parse(x.date);return freshFeed(marketData.feeds[x.feed])&&age>=-86400000&&age<=4*86400000}
function latest5(c){
 let out=[]
 for(let [feed,f] of Object.entries(marketData.feeds)){
  if(!Array.isArray(f.data))continue
  let rows=f.data.filter(x=>x.c===c)
  if(feed==='History')rows=rows.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,1)
  out.push(...rows.map(x=>({...x,feed})))
 }
 return out.sort((a,b)=>a.rate-b.rate)
}
const key5=x=>JSON.stringify([x.feed,x.bank,x.c])
function fee5(x){let f=marketData.feeds['Fee '+x.bank];return freshFeed(f)?f.data:null}
function linked5(r){
 if(!r.follow)return r
 let x=latest5(currency()).find(a=>key5(a)===r.follow)
 if(!x||!current5(x))throw Error('Linked source unavailable or stale · excluded')
 let f=fee5(x)
 if(r.feeFingerprint&&JSON.stringify(f)!==r.feeFingerprint)throw Error('Published tariff changed or unavailable · import and verify again')
 let ref=latest5(currency()).find(a=>a.feed==='History'&&current5(a));return {...r,rate:x.rate.toFixed(4),stamp:localTime(new Date(x.date)),source:x.url,observed:x.date,benchmark:ref?.rate||'',benchDate:ref?'Frankfurter '+ref.date:''}
}
let pulling=false
async function pull5(force=false){
 if(pulling||!ready)return
 pulling=true
 try{
  let next=await request(force?'refresh':'markets'),alertsChanged=JSON.stringify(next.alerts)!==JSON.stringify(marketData.alerts),changed=JSON.stringify(next.feeds)!==JSON.stringify(marketData.feeds)
  try{feeAlerts7(next.feeds)}catch{};marketData=next;marketReady=true;updateAlertCount();updateOverviewMarket6();if(page==='alerts')refreshStudio();if(page==='portals'&&changed&&$('banks72')&&!$('quote72')?.textContent)updateChina72()
  let watches=book.list.flatMap(t=>t.data.watches||[])
  for(let a of next.alerts){let w=watches.find(x=>x.id===a.watch),key=a.watch+a.stamp;if(!w||a.opened||alertSeen.has(key)||sessionStorage.getItem('seen:'+key))continue
   alertSeen.add(key);sessionStorage.setItem('seen:'+key,'1');let msg=w.bank+' · '+w.c+' target reached at '+a.rate+' ('+a.stamp+')';notify(msg)
   if(sessionStorage.getItem('srNotify')==='yes'&&window.Notification?.permission==='granted')try{new Notification('StudyRemit',{body:msg})}catch{}
  }
  if(page==='markets'&&(changed||alertsChanged||force)){
   let draft=['wiseAmount','wiseSide','wiseRepeat','targetRate','side'].map(k=>[k,$(k)?.value,$(k)?.checked])
   if(document.activeElement?.matches('input,select')&&!force){$('marketStatus').textContent='Latest data received. Finish editing and reopen Exchange rates to redraw.'}
   else {refreshStudio();for(let [k,v,b] of draft)if($(k)&&v!==undefined){$(k).value=v;if($(k).type==='checkbox')$(k).checked=b}}
  }
  else if(changed&&s.offers?.some(r=>r.follow)&&['home','compare','lab','calendar','links'].includes(page))render()
  if(force)notify('Refresh requested. Sources checked within five minutes are reused.')
 }catch(e){if(page==='markets'&&$('marketStatus'))$('marketStatus').textContent=e.message}
 finally{pulling=false}
}
async function enableAlerts(){if(!window.Notification)return notify('Use the in-app alert log in this browser');let p=await Notification.requestPermission();sessionStorage.setItem('srNotify',p==='granted'?'yes':'no');notify('Browser permission: '+p)}
function addWatch(){
 let x=marketRows[+$('watchFeed').value],target=+val('targetRate')
 if(!x||!Number.isFinite(target)||target<=0)return notify('Select a source and positive target')
 ;(s.watches??=[]).push({id:id5(),feed:x.feed,bank:x.bank,c:x.c,target,side:val('side')});save();refreshStudio();setTimeout(()=>pull5(),900)
}
function importRate(i){
 let x=marketRows[i];if(!x||!current5(x)||x.reference||x.amount||x.feed==='History')return notify('Use a current bank sell observation')
 let fee=fee5(x),historical=x.bank==='中国建设银行',ref=marketRows.find(a=>a.feed==='History')
 if(historical||currency()==='HKD'&&x.bank==='中国银行')fee=null
 let r={...baseQuote(),name:x.bank+(x.feed==='BOC'?' official':' indicative'),school:s.schoolKey||'',rate:x.rate.toFixed(4),stamp:localTime(new Date(x.date)),expiry:localTime(new Date(Date.now()+3600000)),source:x.url,kind:'Public tariff estimate',days:'',pct:'',floor:'',follow:key5(x),benchmark:ref?.rate||'',benchDate:ref?'Frankfurter '+ref.date:''}
 if(fee)Object.assign(r,{fixed:fee.fixed,pct:fee.pct,floor:fee.floor,ceiling:fee.ceiling,feeSource:fee.url,feeFingerprint:JSON.stringify(fee)})
 editQuote((s.offers||[]).findIndex(a=>a.name===r.name),r)
 notify('Review all fees and timing. Linked rates refresh until your review deadline. Changed tariffs require a new review.')
}
function marketsPage(){
 marketRows=latest5(currency())
 let ref=marketRows.find(x=>x.feed==='History'),banks=marketRows.filter(x=>!x.reference&&!x.amount&&x.feed!=='History'),samples=marketRows.filter(x=>x.amount),w=s.watches||[]
 let eligible=marketRows.map((x,i)=>'<option value="'+i+'" '+(key5(x)===chartKey||!chartKey&&x===ref?'selected':'')+'>'+esc(x.bank+' · '+x.feed)+'</option>').join('')
 let html='<section><h2>Reference rate</h2>'+(ref?'<p><strong class="key-figure">'+ref.rate.toFixed(4)+'</strong> CNY / '+currency()+'</p><p class="data-facts">'+link(ref.url,ref.bank)+' · '+esc(ref.date)+(current5(ref)?'':' · Stale')+'</p>':'<p>No dated reference rates.</p>')+(user.admin?button5('Refresh sources','pull5(true)',true):'')+'<p id="marketStatus" role="status">'+(marketReady?'':'Loading public sources…')+'</p></section>'
 const bankRows=banks.map(x=>'<article class="workspace-row"><div><h3 data-verbatim>'+esc(x.bank)+'</h3>'+
  '<strong>'+x.rate.toFixed(4)+' CNY / '+currency()+'</strong><p class="data-facts">'+link(x.url,x.kind)+' · '+esc(x.date)+'</p></div>'+
  (current5(x)?button5('Import quote','importRate('+marketRows.indexOf(x)+')',true):'<small>Stale / unavailable</small>')+'</article>').join('')
 html+='<div id="bankAnchor"></div>'+mini('Bank sell rates',bankRows||'<p>No bank rates available.</p>')
 html+=disclosure('market-history','Rate history and alerts','<label>Series<select id="watchFeed" onchange="chartKey=key5(marketRows[+this.value]);drawHistory()">'+eligible+'</select></label>'+[7,30,90].map(n=>button5(n+' days','historyDays='+n+';drawHistory()',n!==historyDays)).join('')+'<div id="curve"></div><div class="formgrid">'+select('side','Trigger at or',['below','above'],'below')+field('targetRate','Target CNY per '+currency(),ref?.rate||'','number','step="0.0001"')+'</div>'+button5('Save alert','addWatch()')+button5('Enable browser notifications','enableAlerts()',true)+'<p>Browser notifications require an open signed-in tab.</p>'+w.map((a,i)=>milestone(esc(a.bank+' · '+a.feed+' · '+a.side+' or equal to '+a.target),button5('Remove','s.watches.splice('+i+',1);save();refreshStudio()',true,true)+marketData.alerts.filter(b=>b.watch===a.id).slice(0,5).map(b=>'<p>Matched '+b.rate+' · '+esc(b.stamp)+'</p>').join(''))).join(''))
 html+=disclosure('market-references','Independent references',table5(['Source','CNY per unit','Published','Scope'],marketRows.filter(x=>x.reference||x.feed==='History').map(x=>[link(x.url,x.bank),x.rate.toFixed(5),esc(x.date),esc(x.kind)+(current5(x)?'':' · stale')])))
 html+=disclosure('market-tariffs','Published wire tariffs',''+Object.entries(marketData.feeds).filter(([k])=>k.startsWith('Fee ')).map(([k,f])=>milestone(esc(k.slice(4)),f.data?link(f.data.url,'Official page')+' · '+f.data.pct+'% (¥'+f.data.floor+'–'+f.data.ceiling+') + ¥'+f.data.fixed+' · '+esc(f.data.note)+' · '+(freshFeed(f)?'retrieved ':'stale ')+stamp5(f.success):'Unavailable')).join('')||'<p>No published tariffs available.</p>')
 html+=disclosure('market-platforms','Payment platform observations','<p>Examples apply only to the listed amount and are excluded from tuition comparisons.</p>'+samples.map(x=>milestone(esc(x.bank)+' · '+link(x.url,'Source'),esc(x.date)+' · '+(current5(x)?'observed':'stale')+' · CNY '+x.amount+' sent · CNY '+x.fee+' fee · '+currency()+' '+x.net+' received · rate '+x.rate.toFixed(5))).join('')+'<h3>Wise quote</h3>'+'<p>This Wise route is unavailable to mainland Chinese citizens paying CMU from mainland bank accounts. Wise receives only the currency pair and amount.</p>'+'<label>Amount type<select id="wiseSide">'+[['sourceAmount','Pay CNY'],['targetAmount','Receive '+currency()]].map(([value,name])=>'<option value="'+value+'" '+(value===(wiseLive?.side||(s.budget?'sourceAmount':'targetAmount'))?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'+field('wiseAmount','Quote amount',wiseLive?.amount||(s.budget?s.b:Math.max(0,s.amount-s.paid)),'number')+flag('wiseRepeat','Refresh the Wise quote every 10 minutes on this page',wiseLive?.repeat)+button5('Request Wise quote','inquire5()')+button5('Stop repeat','wiseLive=null;wiseSeq++;wiseHtml="";refreshStudio()',true)+'<div id="wiseResult">'+wiseHtml+'</div><p>Get Flywire and Convera quotes through the school portal.</p>'+trackers.map(x=>link(x[1],x[0])).join(' · '))
 let processor=marketData.feeds['Stripe HK merchant'],fees=processor?.data?.rules
 if(fees)html+=disclosure('market-stripe','Hong Kong merchant fees',table5(['Payment method','Published fee'],[['Domestic cards',fees.domestic],['Alipay',fees.alipay],['WeChat Pay',fees.wechat]].map(([name,f])=>[name,f.pct+'% + HKD '+f.fixed.toFixed(2)]))+'<p>International cards +'+fees.international+'% · Currency conversion +'+fees.conversion+'%</p><p>Charged to the Hong Kong merchant. Student charges depend on the school.</p>'+link(processor.data.url,'Official fee schedule')+' · '+(freshFeed(processor)?'Retrieved':'Stale')+' '+stamp5(processor.success))
 let aw=marketData.feeds['Airwallex HK business'],a=aw?.data
 if(a)html+=disclosure('market-airwallex','Airwallex HK business',table5(['Service','Published fee'],[['FX markup from',a.fx_floor[0]+'%'],['SWIFT transfer range','HKD '+a.swift.join('–')],['Domestic cards',a.domestic[0]+'% + HKD '+a.domestic[1].toFixed(2)],['International cards',a.international[0]+'% + HKD '+a.international[1].toFixed(2)]] )+'<p>Business rates. Request a final quote.</p>'+link(a.url,'Official fee schedule')+' · '+(freshFeed(aw)?'Retrieved':'Stale')+' '+stamp5(aw.success))
 html+=disclosure('market-monitor','Source monitor',table5(['Source','Interval','Last success','Status'],Object.entries(marketData.feeds).map(([k,f])=>[esc(k),f.interval/60+' min',stamp5(f.success),esc(f.error||(freshFeed(f)?'Fetched':'Stale'))])))
 return html
}
panel.addEventListener('toggle',event=>{if(event.target.id==='market-history'&&event.target.open)drawHistory()},true)
async function drawHistory(){
 let e=$('curve');if(!e)return
 let x=marketRows[+$('watchFeed').value];if(!x){e.textContent='Waiting for observations';return}
 let days=historyDays;e.textContent='Loading observations…'
 for(let btn of e.parentElement.querySelectorAll('button'))if(/^\d+\s*(?:days|天)$/.test(btn.textContent.trim()))btn.classList.toggle('soft',parseInt(btn.textContent,10)!==days)
 try{
  let end=Date.parse(today5()),start=end-(days-1)*86400000
  let a=(await request('series',{feed:x.feed,bank:x.bank,c:x.c})).filter(v=>{let d=Date.parse(v.stamp.slice(0,10));return d>=start&&d<=end}).reverse()
  if(!e.isConnected||days!==historyDays||marketRows[+$('watchFeed').value]!==x)return
  if(!a.length){e.textContent='No observations in this window.';return}
  let rates=a.map(v=>v.rate)
  e.innerHTML=vol7(rates)+'<p>'+days+' days · '+a.length+' observations · low '+Math.min(...rates).toFixed(4)+' · high '+Math.max(...rates).toFixed(4)+'</p>'+plot6(a)+'<label>Inspect observation<input type="range" min="0" max="'+(a.length-1)+'" value="'+(a.length-1)+'"></label><output></output>'
  let slider=e.querySelector('input'),show=()=>{let v=a[+slider.value];e.querySelector('output').textContent=v.stamp+' · CNY '+v.rate.toFixed(6)+' per '+x.c;for(let [i,dot] of Array.from(e.querySelectorAll('circle')).entries())dot.setAttribute('r',i===+slider.value?6:2)}
  slider.oninput=show;show()
 }catch(err){e.textContent=err.message}
}
const stages=['Pending payment','Sent','Provider confirmed','Recipient posted']
function freezePlan(){
 const v=snapshot?.v
 if(!v?.rows?.length){notify('Select an eligible plan first');return false}
 if(!s.budget&&typeof isCMU72==='function'&&isCMU72(s)&&!v.exactPortal){
  notify('Use an official Flywire quote to track CMU tuition.')
  return false
 }
 if(v.exactPortal&&!selectedCMURouteCurrent73(v,s)){
  notify('This quote no longer matches the payment or has expired. Recheck the official quote.')
  return false
 }
 if(s.ledger&&!confirm('Replace this tracking baseline and remove its progress records? Uploaded files stay in the account library.'))return false
 const initial=s.budget?0:amount5(s.paid),plan=snapshot.p
 const closures=Array.isArray(plan?.h)?[...plan.h]:[]
 const send=v.start||v.rows[0].date
 s.ledger={
  route:v.q.name,created:new Date().toISOString(),goal:s.budget?v.net:amount5(s.amount)-initial,
  initial,budget:s.budget,ccy:currency(),due:plan?.due||s.due,closures,
  prepare:send?shift(send,-1,closures):'',source:v.portalQuote?.url||s.schoolURL||s.guide?.url||'',
  ...(v.portalQuote?{portalQuote:{...v.portalQuote}}:{}),
  rows:v.rows.map(row=>({
   date:row.date,arrive:row.arrive,credit:row.credit,pay:row.pay,gross:row.gross,
   net:row.net??row.gross-v.q.d,fee:row.fee===undefined?(v.q.f??null):row.fee,stage:0,log:[]
  }))
 }
 save()
 return true
}
function startTrackingPlan(){
 if(freezePlan())navigateWorkspace('ledger')
}
function totals(l){
 const sent=l.rows.filter(row=>row.stage>=1)
 const posted=l.rows.reduce((sum,row)=>sum+(row.stage===3?row.actual:0),0)
 const spent=sent.reduce((sum,row)=>sum+row.spent,0)
 const paidPlan=sent.reduce((sum,row)=>sum+row.pay,0)
 const fees=sent.every(row=>Number.isFinite(row.charges))?sent.reduce((sum,row)=>sum+row.charges,0):null
 const feePlan=sent.every(row=>Number.isFinite(row.fee))?sent.reduce((sum,row)=>sum+row.fee,0):null
 return {posted,spent,fees,delta:spent-paidPlan,feeDelta:fees===null||feePlan===null?null:fees-feePlan,gap:l.goal-posted}
}
function feeVarianceText(variance){
 return variance===null?'Fee variance unavailable':'Fee variance ¥'+money(variance)
}
function record5(i){
 try{
 let r=s.ledger.rows[i],stage=stages.indexOf(val('stage'+i)),date=val('actualDate'+i)
 assertP(stage>=0&&date&&/^\d{4}-\d\d-\d\d$/.test(date),'Choose a status and event date')
 const reportedFee=stage?val('fees'+i):''
 const spent=stage?amount5(val('spent'+i)):0,charges=reportedFee===''?null:amount5(reportedFee),actual=stage===3?amount5(val('net'+i)):0
 assertP(date<=today5()||stage===0,'A completed event cannot be dated in the future');assertP(!stage||spent>0&&(charges===null||charges<=spent),'Enter total spending including added fees. Fees cannot exceed spending.')
 if(stage<r.stage&&!confirm('Correct this status backwards? The change is logged.'))return
 Object.assign(r,{stage,dateActual:date,spent,charges,actual,file:val('file'+i),memo:val('memo'+i)})
 r.log.push({stage,date,spent,charges,actual,at:new Date().toISOString()})
 save();refreshStudio()
 }catch(e){notify(e.message)}
}
function applyCredit(){
 const l=s.ledger
 if(!l||l.budget||s.budget)return notify('Only tuition tasks use credited balances')
 let invoice
 try{invoice=amount5(s.amount)}catch(error){return notify(error.message)}
 const initial=l.initial??0
 if(invoice!==l.goal+initial)return notify('Invoice changed since tracking started. Reconcile manually before changing the credited balance.')
 if(!confirm('Set already credited to the original balance plus all recipient-posted entries? This replaces manual edits and recalculates the plan.'))return
 s.paid=(initial+totals(l).posted)/100;$('lpaid').querySelector('input').value=s.paid;s.pick='';render()
}
function ledgerPage(){
 const l=s.ledger,c=l?.ccy||currency(),source=l?.source??(s.schoolURL||s.guide?.url)
 const portal=l?.portalQuote
 const links=(portal?trackers.slice(0,1):trackers).map(([name,url])=>link(url,name))
 if(source)links.push(link(source,'Recipient portal'))
 const recheck=portal&&l.rows.some(row=>row.stage===0)&&(portal.until===null||portal.until<=Date.now())
  ?'<p class="warn">Recheck the total in Flywire before paying.</p>':''
 let html=l?'':mini('No confirmed plan',button5('Compare routes','go("compare")')+
  (snapshot?.v?button5('Track selected plan','startTrackingPlan()',true):''))+
  disclosure('ledger-tracking-links','Provider tracking',links.join(' · '))
 if(l){
  const t=totals(l)
  html+='<div class="tiles">'+tile('Credited / due · '+c,money(t.posted)+' / '+money(l.goal),t.gap>0?'Amount still due '+money(t.gap):t.gap<0?'Overpayment '+money(-t.gap):'Fully credited')+
   tile('Actual spending · CNY',money(t.spent))+'</div>'+
   mini(esc(l.route),track(Math.min(100,100*t.posted/l.goal))+recheck+
    '<div class="action-row section-actions">'+(!l.budget?button5('Apply credited amount','applyCredit()',t.posted===0):'')+
     button5('Receipts','revealSection("ledger-receipts")',true)+'</div>')
  html+='<h2>Transfers</h2>'+l.rows.map((r,i)=>{
   const plannedFee=Number.isFinite(r.fee)?'Planned fees ¥'+money(r.fee):'Fees undisclosed'
   const summary='<div class="line"><h3>Transfer '+(i+1)+'</h3><strong>'+esc(stages[r.stage])+'</strong></div>'+
    '<p class="data-facts">'+esc(r.date)+' · ¥'+money(r.pay)+' → '+c+' '+money(r.net)+'</p>'
   const planned='<p>Expected credit '+esc(r.credit)+' · '+plannedFee+'</p>'
   const warning=r.stage===3&&r.actual!==r.net?'<p class="warn">Posted minus expected '+c+' '+money(r.actual-r.net)+'</p>':
    r.stage<3&&r.credit&&r.credit<today5()?'<p class="warn">Expected posting date has passed. Check the provider and bursar.</p>':''
   const form='<div class="formgrid">'+
    select('stage'+i,'Status',stages,stages[r.stage])+field('actualDate'+i,'Event date',r.dateActual||today5(),'date')+
    field('spent'+i,'Actual total CNY (required after sending)',r.stage?moneyRaw(r.spent):'')+
    field('fees'+i,'Actual fees CNY (blank if undisclosed)',r.stage&&Number.isFinite(r.charges)?moneyRaw(r.charges):'')+
    field('net'+i,'Credited '+c+' (required after credit)',r.stage===3?moneyRaw(r.actual):'')+
    field('memo'+i,'Fictional receipt note',r.memo,'text','maxlength="160"')+
    '<label>Receipt from library<select id="file'+i+'"><option value="">None</option>'+
    fileList.map(f=>'<option value="'+f.id+'" '+(r.file===f.id?'selected':'')+'>'+esc(f.filename)+'</option>').join('')+'</select></label></div>'
   const history=r.log.map(event=>'<p>'+esc(event.date)+' · '+esc(stages[event.stage])+' · ¥'+money(event.spent)+' · posted '+money(event.actual)+' · logged '+esc(event.at)+'</p>').join('')
   return '<section class="transfer6">'+summary+planned+warning+disclosure('transfer-'+i,'Update transfer',
    form+button5('Save status','record5('+i+')')+disclosure('transfer-history-'+i,'Event history ('+r.log.length+')',history))+'</section>'
  }).join('')
 }
 return html+disclosure('ledger-receipts','Receipts','<p>Fictional PDF, PNG or JPEG up to 4 MiB. Receipt data is encrypted, and file labels stay visible. Lost passphrases cannot be recovered. Save transfer edits before uploading.</p><input type="file" id="upload5" accept=".pdf,.png,.jpg,.jpeg">'+button5('Upload receipt','upload5File()')+fileList.map(f=>milestone(esc(f.filename)+' · '+f.size+' bytes','SHA-256 '+esc(f.digest.slice(0,16))+'… '+button5('Download',"fileOp('download','"+f.id+"')")+button5('Delete',"fileOp('removeFile','"+f.id+"')",true,true))).join(''))
  +(l?disclosure('ledger-plan','Tracked plan details','<p>'+esc(l.created)+'</p>'+links.join(' · ')+
   '<div class="action-row section-actions">'+button5('Replace tracked plan','startTrackingPlan()',true)+'</div>'):'')
}
const moneyRaw=n=>(n/100).toFixed(2)
async function upload5File(){
 try{let f=$('upload5').files[0];assertP(f&&f.size<=4194304,'Select a file up to 4 MiB')
 let raw=new Uint8Array(await f.arrayBuffer());type7(raw);let key=await ask7(true);await request('upload',{filename:'Locked '+new Date().toISOString().slice(0,19),content:encode(await seal7(raw,key))});fileList=await request('files');refreshStudio();notify('Receipt uploaded. Link it to the relevant transfer.')}catch(e){notify(e.message)}
}
async function fileOp(op,id){
 try{if(op==='removeFile'){
 if(!confirm('Permanently delete this receipt and detach it from all tasks?'))return
 await request(op,{id});for(let d of [s,...book.list.map(x=>x.data)])for(let r of d.ledger?.rows||[])if(r.file===id)r.file=''
 save();fileList=await request('files');refreshStudio();return}
 let j=await request(op,{id}),bytes=decode(j.content),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
 assertP(hash===j.digest,'Receipt checksum mismatch')
 bytes=await open7(bytes,await ask7(false));j.mime=type7(bytes);let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:j.mime}));a.download='receipt-'+id.slice(0,8)+'.'+j.mime.split('/')[1];a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }catch(e){notify(e.message)}
}
function saveBudget(){
 try{let next={cap:amount5(val('cap5')),tuition:amount5(val('tuition5')),monthly:amount5(val('monthly5')),months:Number(val('months5')),extra:amount5(val('extra5')),livingPaid:amount5(val('livingPaid5')),otherPaid:amount5(val('otherPaid5'))}
 if(!Number.isInteger(next.months)||next.months<1||next.months>60)throw Error('Use 1–60 months');s.planBudget=next
 save();refreshStudio()}catch(e){notify(e.message)}
}
function budgetPage(){
 let b=s.planBudget||{cap:0,tuition:s.budget?0:snapshot?.v?.cost||0,monthly:0,months:12,extra:0,livingPaid:0,otherPaid:0}
 let planned=b.tuition+b.monthly*b.months+b.extra,actual=(s.ledger?totals(s.ledger).spent:0)+b.livingPaid+b.otherPaid
 const summary=s.planBudget?'<div class="tiles">'+tile('Planned CNY',money(planned),'')+tile('Spent CNY',money(actual),'')+tile('Planned balance CNY',money(b.cap-planned),planned>b.cap?'Over budget':'Within budget')+'</div>':
  mini('No budget for this payment',button5('Set up budget','revealSection("budget-editor","cap5")'))
 return summary+disclosure('budget-editor','Edit term budget','<p>Exclude transfers already recorded in Settlement.</p><div class="formgrid">'+field('cap5','Total funding',moneyRaw(b.cap))+field('tuition5','Planned tuition',moneyRaw(b.tuition))+field('monthly5','Monthly living expenses',moneyRaw(b.monthly))+field('months5','Months',b.months,'number')+field('extra5','Other planned costs',moneyRaw(b.extra))+field('livingPaid5','Other living expenses paid',moneyRaw(b.livingPaid))+field('otherPaid5','Other expenses paid',moneyRaw(b.otherPaid))+'</div>'+button5('Save budget','saveBudget()')+button5('Use selected CNY cost for tuition',"if(snapshot?.v)$('tuition5').value=moneyRaw(snapshot.v.cost)",true)+track(b.cap?Math.min(100,100*actual/b.cap):0)+'Remaining cash ¥'+money(b.cap-actual))+budgetChart6()+(book.list.some(x=>x.data.planBudget)?disclosure('budget-saved','Saved budgets',table5(['Task','Funding','Plan','Spent'],book.list.filter(x=>x.data.planBudget).map(x=>{let a=x.data.planBudget;return [esc(x.name),money(a.cap),money(a.tuition+a.monthly*a.months+a.extra),money(a.livingPaid+a.otherPaid+(x.data.ledger?totals(x.data.ledger).spent:0))]}))):'')
}
const reviewChecks=['Amount and budget checked','Recipient instructions checked independently','Timing and fees reviewed']
function reviewUI(c){
 if(c.decision)return milestone(esc(c.decision.status)+' · '+esc(c.decision.reviewer),esc(c.decision.created)+' UTC · '+JSON.parse(c.decision.checks).filter(Boolean).length+'/3 checks · applies only to this snapshot')
 if(c.recipient!==user.name)return '<p class="pill">Waiting for review</p>'
 return reviewChecks.map((x,i)=>flag('review'+c.id+'x'+i,x,false)).join('')+button5('Approve snapshot',"decide5("+c.id+",'Approved')")+button5('Request changes',"decide5("+c.id+",'Changes requested')",true)
}
function decide5(id,status){action('decide',{id,status,checks:reviewChecks.map((_,i)=>$('review'+id+'x'+i).checked)})}
function masked5(){
 let v=snapshot?.v
 return v?'Planning review · CNY '+money(v.cost)+' → '+currency()+' '+money(v.net)+'\n'+v.rows.length+' transfers · start '+v.start+' · deadline '+s.due+'\n'+(s.ledger?'Posted '+currency()+' '+money(totals(s.ledger).posted)+' on tracked baseline. ':'')+'Review only. No authority to pay.':'No eligible plan. Review constraints before approving.'
}
function suiteView(){
 if(page==='markets'&&wiseLive&&wiseLive.c!==currency()){wiseLive=null;wiseHtml='';wiseSeq++}

 if(deskView6())return true
 if(!usdOnly())$('holidayStatus').textContent='US and China preview only. Add destination closures manually, or use your own calendar.'
 for(let k of ['amount','paid','single','daily'])$('l'+k).firstChild.textContent=fields[k].replace('USD',currency())
 if(page==='portals'){
  const cmu=isCMU72(s)||cmuTuitionTask73(s)
  panel.innerHTML=cmu?chinaPanel72()+disclosure('portal-other','Other portal quotes',portalPage()):
   portalPage()+disclosure('portal-cmu','CMU Flywire quotes',chinaPanel72())
  updateChina72()
  return true
 }
 if(page==='markets'){panel.innerHTML=marketsPage();return true}
 if(page==='schools'){panel.innerHTML=schoolsPage();return true}
 if(page==='budgets'){panel.innerHTML=budgetPage();return true}
 if(page==='ledger'){
  if(fileTask!=='ready'){
   panel.textContent='Loading your receipt library…'
   if(!fileTask){fileTask='loading';request('files').then(x=>{fileList=x;fileTask='ready';if(page==='ledger')refreshStudio()}).catch(e=>{fileTask='';if(page==='ledger')panel.textContent=e.message+' Reopen Settlement to retry.'})}
   return true
  }
  panel.innerHTML=ledgerPage()+ledgerHead6();decorateLedger6();return true
 }
 return false
}
setInterval(()=>{if(ready)pull5()},30000)
let wiseLive=null,wiseHtml='',wiseSeq=0
async function inquire5(auto=false){
 let seq=wiseSeq
 try{
  let e=$('wiseResult')
  if(!auto){
   let amount=val('wiseAmount'),side=val('wiseSide')
   assertP(amount5(amount)>0,'Enter a positive amount')
   wiseLive={amount,side,c:currency(),repeat:$('wiseRepeat').checked,last:0}
  }
  if(!wiseLive||wiseLive.c!==currency())return
  let query={...wiseLive};seq=++wiseSeq;wiseLive.last=Date.now()
  if(e)e.textContent='Requesting public estimate…'
  let j=await request('wise',query);if(seq!==wiseSeq)return
  let deadlines=[j.expires,j.rateExpiry].filter(Boolean).map(Date.parse).filter(Number.isFinite),expires=deadlines.length?Math.min(...deadlines):0
  wiseHtml='<p>Requested '+esc(query.side)+' '+esc(query.amount)+' · '+j.c+' · CNY per unit '+j.rate.toFixed(6)+'</p><p>Created '+esc(j.created||'unknown')+' · quote expires '+esc(j.expires||'unknown')+' · rate expires '+esc(j.rateExpiry||'unknown')+'</p><p class="warn" data-exp="'+expires+'">'+(Date.now()>=expires?'Expired · refresh required':'Indicative only. Confirm eligibility, delivery and deductions.')+'</p>'+table5(['Funding → payout','Pay CNY','Total fee','Receive '+j.c,'Estimated delivery'],j.options.map(a=>[esc(a.method+' → '+a.payout),a.pay,esc(a.fee),a.net,esc(a.arrival)]))+(j.options.length?'':'No enabled payment method returned.')
 }catch(err){if(!wiseLive||seq!==wiseSeq||page!=='markets')return;wiseHtml='<p class="warn">'+esc(err.message)+'</p>'}
 if($('wiseResult'))$('wiseResult').innerHTML=wiseHtml
}
setInterval(()=>{
 if(!ready)return
 if(wiseLive?.repeat&&page==='markets'&&Date.now()-wiseLive.last>=600000)inquire5(true)
 let e=document.querySelector('[data-exp]');if(e&&Date.now()>=+e.dataset.exp)e.textContent='Expired · refresh required'
},10000)

// A portal total is kept intact and never extrapolated to another amount.
function portalPage(){
 const c=currency(),now=Date.now(),target=s.budget?Math.round(+s.b*100):Math.round((s.amount-s.paid)*100)
 let rows=(s.tickets||[]).map((t,i)=>({...t,i}))
 let reason=t=>isCMU72(s)&&!(new URL(safeUrl(t.url)||'https://invalid.example').hostname==='flywire.com'||new URL(safeUrl(t.url)||'https://invalid.example').hostname.endsWith('.flywire.com'))?'School channel mismatch':t.ccy&&t.ccy!==c?'Different currency':!t.checked?'Unverified':!(Date.parse(t.at)<=now&&now<Date.parse(t.exp))?'Outside validity':(s.budget?t.pay:t.net)!==target?'Different amount':t.school!==s.schoolKey?'Different recipient':!t.credit||t.credit>s.due?'Check deadline':'Amount matched'
 rows.sort((a,b)=>s.budget?b.net-a.net:a.pay-b.pay)
 return mini('Saved portal quotes','<p>Record the total from the school portal, including fees. Compare quotes only for the same amount.</p>'+[(s.schoolURL||s.guide?.url)?link(s.schoolURL||s.guide?.url,'School instructions'):'',link('https://www.flywire.com/pay','Flywire'),link('https://students.convera.com/','Convera')].filter(Boolean).join(' · ')+'<p class="data-facts">'+(s.schoolKey?esc(s.schoolKey)+' · ':'')+(s.budget?'Budget CNY ':'Net credit '+c+' ')+money(target)+'</p>'+(rows.length?table5(['Provider','Total CNY','Net '+c,'All-in rate','Fee disclosure','Quote status',''],rows.map(t=>[link(t.url,t.name),money(t.pay),money(t.net),(t.pay/t.net).toFixed(5),esc(t.fee||'Bundled / unknown'),esc(reason(t)+' · credit '+t.credit+' · expires '+t.exp),button5('Remove','if(confirm("Delete this observation?")){s.tickets.splice('+t.i+',1);save();refreshStudio()}',true,true)])):'<p>No saved portal quotes.</p>'))+
 disclosure('portal-editor','Add portal quote','<div class="formgrid">'+field('ptName','Provider / method','Flywire')+field('ptSchool','Recipient label',s.schoolKey)+field('ptURL','Public source URL · omit session tokens',s.schoolURL)+field('ptPay','Total paid CNY',s.budget?s.b:'')+field('ptNet','Expected net credit '+c,s.budget?'':moneyRaw(target))+field('ptFee','Fee detail, if disclosed')+field('ptAt','Quote date and time (local)',localTime(),'datetime-local')+field('ptExp','Expiry or review time (local)','','datetime-local')+field('ptCredit','Expected recipient posting','','date')+'</div>'+flag('ptCheck','I verified the amount, payer and recipient eligibility, and limits',false)+button5('Save portal quote','savePortal()'))
}
function savePortal(){
 try{let t={ccy:currency(),name:val('ptName'),school:val('ptSchool'),url:safeUrl(val('ptURL')),pay:amount5(val('ptPay')),net:amount5(val('ptNet')),fee:val('ptFee'),at:val('ptAt'),exp:val('ptExp'),credit:val('ptCredit'),checked:$('ptCheck').checked}
 assertP(t.name&&t.school&&t.url&&t.pay&&t.net&&t.credit&&Date.parse(t.exp)>Date.parse(t.at),'Complete the provider, school, HTTPS source, amounts and dates')
 ;(s.tickets??=[]).push(t);save();refreshStudio()}catch(e){notify(e.message)}
}
pages.portals='⇆　Portal totals'
