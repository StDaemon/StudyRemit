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
const trackers=[['Flywire tracking help','https://help.flywire.com/hc/en-us/articles/19578664855069-How-can-I-access-my-tracking-page'],['Convera tracking','https://students.convera.com/#!/tracking'],['Wise transfer status','https://wise.com/help/articles/2452305/how-do-i-check-my-transfers-status']]
function create5(name,c,url='',school='',template='',invoice={}){
 assertP(book.list.length<100&&name.trim(),'Enter a task name and stay below 100 tasks')
 const {due=iso(new Date(Date.now()+30*86400000)),budget=false,amount=0,paid=0,b=defaults.b,single=0,daily=0,split=false}=invoice
 const data={...clone(defaults),ccy:c,advanced:true,examples:false,schoolKey:school,schoolURL:url,pattern:template,today:today5(),due,split,budget,amount,b,single,daily,paid}
 if(!budget)for(const key of ['schoolId','campusId','programId','programName']){
  if(invoice[key])data[key]=invoice[key]
 }
 book.list.push({name:name.trim().slice(0,70),data});loadTask(book.list.length-1);go('compare')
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
function bankRates(ccy){
 // A reference feed can name the very same bank. Match both its feed and
 // institution, then take the newest observation, never the cheapest duplicate.
 const newest=new Map()
 for(const row of latest5(ccy)){
  const source=marketData.bankSources?.[row.feed]
  if(!source?.automatic||source.bank!==row.bank||row.reference||row.amount||
    !Number.isFinite(row.rate)||row.rate<=0||!current5(row)||Date.parse(row.date)>Date.now()+300000)continue
  const last=newest.get(row.bank)
  if(!last||Date.parse(last.date)<Date.parse(row.date))newest.set(row.bank,{...row,...source})
 }
 return [...newest.values()]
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
  try{feeAlerts7(next.feeds)}catch{};marketData=next;marketReady=true;publishWorkspace();if(page==='alerts')refreshStudio();if(page==='portals'&&changed&&$('banks72')&&!$('quote72')?.textContent)updateChina72()
  let watches=book.list.flatMap(t=>t.data.watches||[])
  for(let a of next.alerts){let w=watches.find(x=>x.id===a.watch),key=a.watch+a.stamp;if(!w||a.opened||alertSeen.has(key)||sessionStorage.getItem('seen:'+key))continue
   alertSeen.add(key);sessionStorage.setItem('seen:'+key,'1');let msg=w.bank+' · '+w.c+' target reached at '+a.rate+' ('+a.stamp+')';notify(msg)
   if(sessionStorage.getItem('srNotify')==='yes'&&window.Notification?.permission==='granted')try{new Notification('StudyRemit',{body:msg})}catch{}
  }
  if(page==='markets'&&(changed||alertsChanged||force)){
   if(document.activeElement?.matches('input,select')&&!force){$('marketStatus').textContent='Latest data received. Finish editing and reopen Exchange rates to redraw.'}
   else refreshStudio()
  }
  else if(changed&&s.offers?.some(r=>r.follow)&&['home','compare','lab','calendar','links'].includes(page))render()
  if(force)notify('Refresh requested. Sources checked within five minutes are reused.')
 }catch(e){
  if(!marketReady){marketReady=true;publishWorkspace()}
  if(page==='markets'&&$('marketStatus'))$('marketStatus').textContent=e.message
 }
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
 if(quoteEditorOpen)notify('Review all fees and timing. Linked rates refresh until your review deadline. Changed tariffs require a new review.')
}
// Tab and pagination state belongs to the open payment, never to the saved book.
const marketTabs={banks:'Bank rates',history:'Trend',alerts:'Alerts',more:'More'}
let marketView
function showMarketTab(key){
 marketView.tab=key
 for(const name of Object.keys(marketTabs)){
  const active=key===name,tab=$('market-tab-'+name)
  tab.setAttribute('aria-selected',String(active))
  tab.tabIndex=active?0:-1
  $('market-'+name).hidden=!active
 }
 $('market-series').hidden=key!=='history'&&key!=='alerts'
 if(key==='history')drawHistory()
}
function switchMarketTab(event){
 const names=Object.keys(marketTabs)
 const current=names.indexOf(marketView.tab)
 const key={ArrowLeft:names.at(current-1),ArrowRight:names[(current+1)%names.length],Home:names[0],End:names.at(-1)}[event.key]
 if(!key)return
 event.preventDefault()
 showMarketTab(key)
 $('market-tab-'+key).focus()
}
function openMarketAlerts(){
 go('markets')
 showMarketTab('alerts')
 $('targetRate').focus()
}
function showMarketTool(){
 const key=$('market-tool').value
 panel.querySelectorAll('[data-market-tool]').forEach(el=>{el.hidden=el.dataset.marketTool!==key})
}
function renderMarkets(){
 if(marketView?.task!==s)marketView={task:s,tab:'banks'}
 // Retain partially entered amounts, including a cleared input, across feed refreshes.
 const fields=['wiseAmount','wiseSide','wiseRepeat','targetRate','side','market-tool']
 const draft=marketView.root?.isConnected?fields.map(k=>[k,$(k).value,$(k).checked]):[]
 panel.innerHTML=marketsPage()
 marketView.root=$('market-screen')
 for(const [key,value,checked] of draft){
  const control=$(key)
  if(!control.options||Array.from(control.options).some(option=>option.value===value))control.value=value
  if(control.type==='checkbox')control.checked=checked
 }
 $('market-tabs').onkeydown=switchMarketTab
 showMarketTool()
 showMarketTab(marketView.tab)
}
function marketTime(stamp){
 const date=new Date(stamp)
 if(!Number.isFinite(+date)||!String(stamp).includes('T'))return esc(stamp)
 return '<time datetime="'+esc(stamp)+'" title="'+esc(stamp)+'">'+localTime(date).replace('T',' ')+'</time>'
}
function marketsPage(){
 marketRows=latest5(currency())
 const ref=marketRows.find(x=>x.feed==='History')
 const banks=marketRows.filter(x=>!x.reference&&!x.amount&&x.feed!=='History')
  .sort((a,b)=>Number(current5(b))-Number(current5(a))||a.rate-b.rate)
 const samples=marketRows.filter(x=>x.amount),w=s.watches||[]
 const eligible=marketRows.map((x,i)=>'<option value="'+i+'" '+(key5(x)===chartKey||!chartKey&&x===ref?'selected':'')+'>'+esc(x.bank+' · '+x.feed)+'</option>').join('')
 const tabContent=(key,html)=>'<div id="market-'+key+'" role="tabpanel" aria-labelledby="market-tab-'+key+'" hidden>'+html+'</div>'
 let html='<div id="market-screen"><div class="line"><div class="view-tabs" role="tablist" id="market-tabs" aria-label="Exchange rates">'+
  Object.entries(marketTabs).map(([key,label])=>'<button id="market-tab-'+key+'" role="tab" aria-controls="market-'+key+'" onclick="showMarketTab(\''+key+'\')">'+label+'</button>').join('')+
  '</div>'+(user.admin?button5('Refresh sources','pull5(true)',true):'')+'</div>'+
  '<p id="marketStatus" role="status">'+(marketReady?'':'Loading public sources…')+'</p>'+
  '<label id="market-series">Rate source<select id="watchFeed" onchange="chartKey=key5(marketRows[+this.value]);if(marketView.tab===\'history\')drawHistory()">'+eligible+'</select></label>'
 const bankRows=banks.map(x=>'<article class="market-bank">'+
  '<b data-verbatim>'+esc(x.bank)+'</b><strong>'+x.rate.toFixed(5)+'</strong>'+
  '<span class="data-facts">'+link(x.url,x.feed==='Bank comparison'?'KYLC · Third party':marketData.bankSources?.[x.feed]?'Bank website':x.kind)+'</span><span class="data-facts">'+marketTime(x.date)+'</span>'+
  (current5(x)?button5('Import quote','importRate('+marketRows.indexOf(x)+')',true,true):'<small>Stale / unavailable</small>')+'</article>').join('')
 const summary=ref?'<div class="market-reference"><span>Reference rate</span><strong>'+ref.rate.toFixed(4)+'</strong>'+
  '<span>CNY / '+currency()+'</span><span>'+link(ref.url,ref.bank)+' · '+esc(ref.date)+(current5(ref)?'':' · Stale')+'</span></div>':'<p>No dated reference rates.</p>'
 html+=tabContent('banks',summary+'<div id="bankAnchor" class="market-bank muted"><span>Bank</span><span>CNY / '+currency()+'</span><span>Source</span><span>Published</span></div>'+
  (bankRows?pagedList('banks',bankRows,6,4):'<p>No bank rates available.</p>'))
 html+=tabContent('history','<div class="action-row">'+[7,30,90].map(n=>'<button data-days="'+n+'" onclick="historyDays='+n+';drawHistory()">'+n+' days</button>').join('')+
  '<button class="text-button" onclick="showMarketTab(\'alerts\');$(\'targetRate\').focus()">Set a target</button></div><div id="curve"></div>')
 const targets=w.map((a,i)=>'<div class="event"><div class="line"><b>'+esc(a.bank+' · '+a.c+' · '+a.feed+' '+(a.side==='below'?'≤':'≥')+' '+a.target)+'</b>'+
  button5('Remove','s.watches.splice('+i+',1);save();refreshStudio()',true,true)+'</div>'+
  marketData.alerts.filter(b=>b.watch===a.id).slice(0,5).map(b=>'<p>Matched '+esc(b.rate)+' · '+esc(b.stamp)+'</p>').join('')+'</div>').join('')
 html+=tabContent('alerts','<div class="formgrid">'+
  '<label>Trigger at or<select id="side"><option value="below">At or below</option><option value="above">At or above</option></select></label>'+
  field('targetRate','Target CNY per '+currency(),ref?.rate||'','number','step="any" min="0" inputmode="decimal"')+
  '</div><div class="action-row"><button class="primary" onclick="addWatch()">Save alert</button>'+button5('Enable browser notifications','enableAlerts()',true)+
  '</div><p class="data-facts">Browser notifications require an open signed-in tab.</p>'+(targets?pagedList('alerts',targets,3,2):''))
 html+=tabContent('more',marketTools(samples))
 return html+'</div>'
}
function marketTools(samples){
 const tools=[
  ['wise','Wise quote',
   '<p>This Wise route is unavailable to mainland Chinese citizens paying CMU from mainland bank accounts. Wise receives only the currency pair and amount.</p>'+
   '<div class="formgrid"><label>Amount type<select id="wiseSide">'+[['sourceAmount','Pay CNY'],['targetAmount','Receive '+currency()]].map(([value,name])=>'<option value="'+value+'" '+(value===(wiseLive?.side||(s.budget?'sourceAmount':'targetAmount'))?'selected':'')+'>'+name+'</option>').join('')+
   '</select></label>'+field('wiseAmount','Quote amount',wiseLive?.amount||(s.budget?s.b:Math.max(0,s.amount-s.paid)),'number','min="0" step="0.01" inputmode="decimal"')+'</div>'+
   flag('wiseRepeat','Refresh the Wise quote every 10 minutes on this page',wiseLive?.repeat)+
   '<div class="action-row"><button class="primary" onclick="inquire5()">Request Wise quote</button>'+
   '<button id="wiseStop" onclick="wiseLive=null;wiseSeq++;wiseHtml=\'\';$(\'wiseRepeat\').checked=false;refreshStudio()" '+(wiseLive?'':'hidden')+'>Stop repeat</button></div><div id="wiseResult">'+wiseHtml+'</div>'],
  ['platforms','Payment platform observations','<p>Examples apply only to the listed amount and are excluded from tuition comparisons.</p>'+
   pagedList('samples',samples.map(x=>milestone(esc(x.bank)+' · '+link(x.url,'Source'),marketTime(x.date)+(current5(x)?'':' · Stale')+'<p>Pay CNY '+x.amount+' · Fee CNY '+x.fee+'</p><p>Receive '+currency()+' '+x.net+' · CNY / '+currency()+' '+x.rate.toFixed(5)+'</p>')).join(''),4,2)+
   '<p>Get Flywire and Convera quotes through the school portal.</p>'+trackers.map(x=>link(x[1],x[0])).join(' · ')],
  ['references','Independent references',pagedList('references',table5(['Source','CNY per unit','Published','Scope'],marketRows.filter(x=>x.reference||x.feed==='History').map(x=>['<span data-verbatim>'+link(x.url,x.bank)+'</span>',x.rate.toFixed(5),marketTime(x.date),esc(x.kind)+(current5(x)?'':' · stale')])),6,3)],
  ['tariffs','Published wire tariffs',pagedList('tariffs',Object.entries(marketData.feeds).filter(([k])=>k.startsWith('Fee ')).map(([k,f])=>milestone(esc(k.slice(4)),f.data?link(f.data.url,'Official page')+' · '+f.data.pct+'% (¥'+f.data.floor+'–'+f.data.ceiling+') + ¥'+f.data.fixed+' · '+esc(f.data.note)+'<p class="muted">'+(freshFeed(f)?'Retrieved ':'Stale ')+stamp5(f.success)+'</p>':'Unavailable')).join('')||'<p>No published tariffs available.</p>',3,2)],
  ['monitor','Source monitor',pagedList('monitor',table5(['Source','Interval','Last success','Status'],Object.entries(marketData.feeds).map(([k,f])=>[esc(k),f.interval/60+' min',f.success?stamp5(f.success):'No successful update',f.error?'<details><summary>Unavailable</summary><small>'+esc(f.error)+'</small></details>':freshFeed(f)?'Fetched':'Stale'])),7,3)],
 ]
 let processor=marketData.feeds['Stripe HK merchant'],fees=processor?.data?.rules
 if(fees)tools.push(['stripe','Hong Kong merchant fees',table5(['Payment method','Published fee'],[['Domestic cards',fees.domestic],['Alipay',fees.alipay],['WeChat Pay',fees.wechat]].map(([name,f])=>[name,f.pct+'% + HKD '+f.fixed.toFixed(2)]))+'<p>International cards +'+fees.international+'% · Currency conversion +'+fees.conversion+'%</p><p>Charged to the Hong Kong merchant. Student charges depend on the school.</p>'+link(processor.data.url,'Official fee schedule')+' · '+(freshFeed(processor)?'Retrieved':'Stale')+' '+stamp5(processor.success)])
 let aw=marketData.feeds['Airwallex HK business'],a=aw?.data
 if(a)tools.push(['airwallex','Airwallex HK business',table5(['Service','Published fee'],[['FX markup from',a.fx_floor[0]+'%'],['SWIFT transfer range','HKD '+a.swift.join('–')],['Domestic cards',a.domestic[0]+'% + HKD '+a.domestic[1].toFixed(2)],['International cards',a.international[0]+'% + HKD '+a.international[1].toFixed(2)]] )+'<p>Business rates. Request a final quote.</p>'+link(a.url,'Official fee schedule')+' · '+(freshFeed(aw)?'Retrieved':'Stale')+' '+stamp5(aw.success)])
 return '<select id="market-tool" aria-label="More" onchange="showMarketTool()">'+
  tools.map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')+'</select>'+
  tools.map(([id,,body])=>'<div id="market-'+id+'" data-market-tool="'+id+'" hidden>'+body+'</div>').join('')
}
async function drawHistory(){
 let e=$('curve');if(!e)return
 let x=marketRows[+$('watchFeed').value];if(!x){e.textContent='Waiting for observations';return}
 let days=historyDays;e.textContent='Loading observations…'
 for(const btn of e.parentElement.querySelectorAll('[data-days]'))btn.setAttribute('aria-pressed',String(Number(btn.dataset.days)===days))
 try{
  let end=Date.parse(today5()),start=end-(days-1)*86400000
  let a=(await request('series',{feed:x.feed,bank:x.bank,c:x.c})).filter(v=>{let d=Date.parse(v.stamp.slice(0,10));return d>=start&&d<=end}).reverse()
  if(!e.isConnected||days!==historyDays||marketRows[+$('watchFeed').value]!==x)return
  if(!a.length){e.textContent='No observations in this window.';return}
  let rates=a.map(v=>v.rate)
  e.innerHTML=vol7(rates)+'<p><span>Data points</span> '+a.length+' · <span>Low</span> '+Math.min(...rates).toFixed(4)+' · <span>High</span> '+Math.max(...rates).toFixed(4)+'</p>'+plot6(a)+'<label>Inspect observation<input type="range" min="0" max="'+(a.length-1)+'" value="'+(a.length-1)+'"></label><output></output>'
  let slider=e.querySelector('input'),show=()=>{let v=a[+slider.value];e.querySelector('output').innerHTML=marketTime(v.stamp)+' · CNY / '+esc(x.c)+' '+v.rate.toFixed(6);for(let [i,dot] of Array.from(e.querySelectorAll('circle')).entries())dot.setAttribute('r',i===+slider.value?6:2)}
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
 if(v.exactPortal&&!(v.ticketId?selectedTicketCurrent(v,s):selectedCMURouteCurrent73(v,s))){
  notify('This quote no longer matches the payment or has expired. Recheck the official quote.')
  return false
 }
 if(s.ledger&&!confirm('Replace this tracking baseline and remove its progress records? Uploaded files stay in the account library.'))return null
 const initial=s.budget?0:amount5(s.paid),plan=snapshot.p
 const closures=Array.isArray(plan?.h)?[...plan.h]:[]
 const send=v.start||v.rows[0].date
 s.ledger={
  route:v.q.name,created:new Date().toISOString(),goal:s.budget?v.net:amount5(s.amount)-initial,
  initial,budget:s.budget,ccy:currency(),due:plan?.due||s.due,closures,
  ...(s.schoolKey?{recipient:{
   schoolKey:s.schoolKey,schoolId:s.schoolId,campusId:s.campusId,
   programId:s.programId,programName:s.programName
  }}:{}),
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
 const started=freezePlan()
 if(started)navigateWorkspace('ledger')
 return started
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
// Recompute from the original balance, including corrections to an earlier entry.
function ledgerBalance(l,posted){
 assertP(l&&!l.budget&&!s.budget,'Only tuition tasks use credited balances')
 assertP(!l.ccy||l.ccy===currency(),'The invoice currency has changed. Check the original invoice.')
 if(l.recipient&&(l.recipient.schoolKey!==s.schoolKey||recipientScope(l.recipient)!==recipientScope(s))){
  throw Error('This plan belongs to another school or programme.')
 }
 const initial=l.initial??0
 assertP(amount5(s.amount)===l.goal+initial,'Invoice changed since tracking started. Reconcile manually before changing the credited balance.')
 assertP(Number.isSafeInteger(posted)&&posted>=0&&posted<=l.goal,'Credit exceeds the invoice. Save the transfer separately and check the amount.')
 return initial+posted
}
function confirmLedgerBalance(amount){
 const c=currency()
 return confirm(label72('Update the credited balance on this invoice?','更新账单已入账金额？')+
  '\n'+c+' '+money(amount5(s.paid))+' → '+c+' '+money(amount))
}
function updateLedgerBalance(amount){
 s.paid=amount/100
 s.pick=''
 s.checks=[]
 render()
}
function record5(i,updateInvoice=false){
 let field='stage'
 try{
  const l=s.ledger,r=l.rows[i],stage=stages.indexOf(val('stage'+i))
  assertP(stage>=0,'Choose a status and event date')
  field='actualDate'
  const date=val(field+i)
  assertP(/^20\d\d-\d\d-\d\d$/.test(date)&&Number.isFinite(Date.parse(date))&&
   new Date(date).toISOString().slice(0,10)===date,'Choose a status and event date')
  assertP(date<=today5()||stage===0,'A completed event cannot be dated in the future')
  field='spent'
  const spent=stage?amount5(val(field+i)):0
  assertP(!stage||spent>0,'Enter the amount paid, including fees.')
  field='fees'
  const reportedFee=stage?val(field+i):''
  const charges=reportedFee===''?null:amount5(reportedFee)
  assertP(charges===null||charges<=spent,'Fees cannot exceed the amount paid.')
  field='net'
  const actual=stage===3?amount5(val(field+i)):0
  assertP(stage!==3||actual>0,'Enter the amount credited by the recipient.')
  let balance
  if(updateInvoice){
   assertP(stage===3,'Only recipient-posted amounts can update the invoice.')
   const total=totals(l).posted
   balance=ledgerBalance(l,total-(r.stage===3?r.actual:0)+actual)
   // Never overwrite a manually changed invoice balance without a preview.
   if(amount5(s.paid)!==(l.initial??0)+total&&!confirmLedgerBalance(balance))return
  }
  if(stage<r.stage&&!confirm('Correct this status backwards? The change is logged.'))return
  const file=fileTask==='ready'?val('file'+i):r.file||''
  Object.assign(r,{stage,dateActual:date,spent,charges,actual,file,memo:val('memo'+i)})
  r.log.push({stage,date,spent,charges,actual,at:new Date().toISOString()})
  transferDrafts.delete(r)
  if(updateInvoice)updateLedgerBalance(balance)
  else {save();refreshStudio()}
  if(typeof document!=='undefined'){
   const details=$('transfer-'+i)
   details.open=false
   details.querySelector('summary').focus({preventScroll:true})
   window.scrollTo(0,0)
  }
 }catch(e){
  if(typeof document==='undefined')return notify(e.message)
  const input=$(field+i),error=$('transfer-error-'+i)
  error.textContent=e.message
  error.hidden=false
  input.setAttribute('aria-invalid','true')
  input.setAttribute('aria-describedby',error.id)
  input.focus()
 }
}
function applyCredit(){
 try{
  const amount=ledgerBalance(s.ledger,totals(s.ledger).posted)
  if(amount!==amount5(s.paid)&&confirmLedgerBalance(amount))updateLedgerBalance(amount)
 }catch(e){notify(e.message)}
}
function openNextTransfer(i){
 const select=$('stage'+i),row=s.ledger.rows[i]
 if(stages.indexOf(select.value)===row.stage){
  select.value=stages[row.stage===0?1:3]
  select.dispatchEvent(new Event('change'))
 }
 revealSection('transfer-'+i,'stage'+i)
 $('transfer-'+i).scrollIntoView({block:'nearest'})
}
// Only mount one transfer editor, even for a large split plan. Navigation
// and unfinished fields belong to this plan in memory, never to its export.
const transferDrafts=new WeakMap()
const transferPages=new WeakMap()
function currentTransfer(l){
 const selected=transferPages.get(l)
 if(l.rows[selected])return selected
 const pending=l.rows.findIndex(row=>row.stage<3)
 return pending<0?l.rows.length-1:pending
}
function selectLedgerTab(name){
 const tabs=$('ledger-tabs')
 for(const tab of tabs.children){
  const active=tab.id==='ledger-tab-'+name
  tab.tabIndex=active?0:-1
  tab.setAttribute('aria-selected',String(active))
  $(tab.getAttribute('aria-controls')).hidden=!active
  if(active)tab.focus({preventScroll:true})
 }
 if(name==='receipts')loadLedgerReceipts()
}
function ledgerActions(l,t){
 if(!l.budget&&!s.budget&&t.gap>=0&&(t.posted||l.rows.some(r=>r.log?.some(e=>e.stage===3)))&&
    (l.initial??0)+t.posted!==Math.round(Number(s.paid)*100)){
  return button5('Apply credited amount','applyCredit()')
 }
 if(t.gap>0&&!l.budget&&l.rows.every(row=>row.stage===3))return button5('Compare remaining balance','go("compare")')
 return ''
}
// Navigate logs and receipts without replacing the surrounding form or
// the file input. The pager is omitted for short lists.
function ledgerList(items,size){
 if(items.length<=size)return items.join('')
 const pages=Math.ceil(items.length/size)
 const step=(by,label,path)=>'<button aria-label="'+label+'" onclick="turnLedgerList(this,'+by+')"'+(by<0?' disabled':'')+'>'+navigationIcon(path)+'</button>'
 return '<div class="ledger-list">'+Array.from({length:pages},(_,i)=>
  '<div'+(i?' hidden':'')+'>'+items.slice(i*size,(i+1)*size).join('')+'</div>').join('')+
  '<div class="page-turner" data-current="0">'+step(-1,'Previous page','m15 6-6 6 6 6')+
  '<span aria-live="polite">1 / '+pages+'</span>'+step(1,'Next page',navigationChevron)+'</div></div>'
}
function turnLedgerList(button,by){
 const pager=button.parentElement,pages=pager.parentElement.children,total=pages.length-1
 const current=Number(pager.dataset.current),next=current+by
 if(next<0||next>=total)return
 pages[current].hidden=true
 pages[next].hidden=false
 pager.dataset.current=next
 pager.querySelector('span').textContent=(next+1)+' / '+total
 pager.firstElementChild.disabled=next===0
 pager.lastElementChild.disabled=next===total-1
 if(button.disabled)pager.querySelector('button:enabled')?.focus({preventScroll:true})
}
function transferEditor(r,i,c){
 const amount='inputmode="decimal" autocomplete="off"'
 const history=r.log.map(event=>'<p>'+esc(event.date)+' · '+esc(stages[event.stage])+
  (event.stage?' · ¥'+money(event.spent):'')+(event.stage===3?' · '+c+' '+money(event.actual):'')+
  ' · <time>'+esc(new Date(event.at).toLocaleString())+'</time></p>').reverse()
 const form='<div class="formgrid">'+
  select('stage'+i,'Status',stages,stages[r.stage])+field('actualDate'+i,'Event date',r.dateActual||today5(),'date')+
  field('spent'+i,'Amount paid · CNY',r.stage?moneyRaw(r.spent):'','text',amount)+
  field('fees'+i,'Fee · CNY',r.stage&&Number.isFinite(r.charges)?moneyRaw(r.charges):'','text',amount+' placeholder="Undisclosed"')+
  field('net'+i,'Credited · '+c,r.stage===3?moneyRaw(r.actual):'','text',amount)+'</div>'+
  disclosure('receipt-details-'+i,'Receipt and note','<div class="formgrid">'+
   field('memo'+i,'Fictional receipt note',r.memo,'text','maxlength="160"')+
   '<div id="receipt-picker-'+i+'">'+receiptPicker(r,i)+'</div></div>')+
  '<p class="warn" role="alert" id="transfer-error-'+i+'" hidden></p>'+
  '<div class="action-row"><button class="primary" id="save-and-apply-'+i+'" onclick="record5('+i+',true)">Save and update invoice</button>'+
  '<button id="save-transfer-'+i+'" onclick="record5('+i+')">Save status</button></div>'
 return disclosure('transfer-'+i,'Update transfer',form)+
  (history.length?disclosure('transfer-history-'+i,'Event history ('+r.log.length+')',ledgerList(history,3)):'')
}
function bindTransfer(row,i){
 const select=$('stage'+i),date=$('actualDate'+i),editor=$('transfer-'+i)
 const receipts=$('receipt-details-'+i)
 receipts.ontoggle=loadLedgerReceipts
 const remember=()=>{
  const fields={}
  for(const input of editor.querySelectorAll('input,select'))fields[input.id]=input.value
  transferDrafts.set(row,{fields,dateEdited:date.dataset.edited,receipts:receipts.open})
 }
 const draft=transferDrafts.get(row)
 if(draft){
  for(const [id,value] of Object.entries(draft.fields)){
   const input=$(id)
   if(input)input.value=value
  }
  if(draft.dateEdited)date.dataset.edited='1'
  editor.open=true
  receipts.open=draft.receipts
 }
 const clearError=()=>{
  $('transfer-error-'+i).hidden=true
  const invalid=editor.querySelector('[aria-invalid]')
  invalid?.removeAttribute('aria-invalid')
  invalid?.removeAttribute('aria-describedby')
 }
 editor.oninput=()=>{clearError();remember()}
 const update=()=>{
  const stage=stages.indexOf(select.value)
  for(const name of ['spent','fees','net']){
   const input=$(name+i)
   input.disabled=name==='net'?stage!==3:stage===0
   input.closest('label').hidden=input.disabled
   input.required=!input.disabled&&name!=='fees'
  }
  const apply=stage===3&&!s.ledger.budget&&!s.budget
  $('save-and-apply-'+i).hidden=!apply
  $('save-transfer-'+i).classList.toggle('primary',!apply)
  $('save-transfer-'+i).textContent=apply?'Save status only':'Save status'
 }
 select.onchange=()=>{
  clearError()
  if(!date.dataset.edited)date.value=select.value===stages[row.stage]?row.dateActual||today5():today5()
  update()
  remember()
 }
 date.oninput=()=>{date.dataset.edited='1'}
 update()
}
function showTransfer(i){
 const l=s.ledger,r=l.rows[i]
 if(!r)return
 transferPages.set(l,i)
 const c=l.ccy||currency()
 const plannedFee=Number.isFinite(r.fee)?'Planned fees ¥'+money(r.fee):'Fees undisclosed'
 const planned=r.stage===3?'':'<p class="data-facts">'+esc(r.date)+' · ¥'+money(r.pay)+' → '+c+' '+money(r.net)+'</p>'+
   '<p>Expected credit '+esc(r.credit)+' · '+plannedFee+'</p>'
 const actual=r.stage?'<p class="ledger-actual">Amount paid ¥'+money(r.spent)+(r.stage===3?' · Credited '+c+' '+money(r.actual):'')+' · '+esc(r.dateActual)+'</p>':''
 const fees=Number.isFinite(r.charges)&&Number.isFinite(r.fee)?r.charges-r.fee:null
 const delta=r.stage&&(r.spent!==r.pay||fees)?'<p class="delta6">Spending variance ¥'+money(r.spent-r.pay)+(fees===null?'':' · '+feeVarianceText(fees))+'</p>':''
 const warning=r.stage===3&&r.actual!==r.net?'<p class="warn">Posted minus expected '+c+' '+money(r.actual-r.net)+'</p>':
  r.stage<3&&r.credit&&r.credit<today5()?'<p class="warn">Expected posting date has passed. Check the provider and bursar.</p>':''
 const action=r.stage<3&&totals(l).gap>0?'<button class="primary" onclick="openNextTransfer('+i+')">'+(r.stage?'Record credit':'Record transfer')+'</button>':''
 $('ledger-entry').innerHTML='<div class="line" id="transfer-heading-'+i+'"><h3>Transfer '+(i+1)+'</h3><strong>'+esc(stages[r.stage])+'</strong></div>'+
  '<div class="ledger-payment"><div>'+planned+actual+delta+warning+'</div>'+action+'</div>'+transferEditor(r,i,c)
 bindTransfer(r,i)
 if(l.rows.length>1){
  const active=document.activeElement
  $('transfer-index').textContent=(i+1)+' / '+l.rows.length
  $('transfer-prev').disabled=i===0
  $('transfer-next').disabled=i===l.rows.length-1
  if(active?.disabled&&active.closest('#transfer-pagination'))$('transfer-pagination').querySelector('button:enabled')?.focus({preventScroll:true})
 }
}
function decorateLedger6(){
 if(!s.ledger){
  $('ledger-receipts').ontoggle=loadLedgerReceipts
  return
 }
 const tabs=$('ledger-tabs')
 tabs.onkeydown=event=>{
  const n=tabs.children.length,i=[...tabs.children].indexOf(event.target)
  const index={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[event.key]
  if(typeof index!=='number')return
  event.preventDefault()
  tabs.children[index].click()
 }
 showTransfer(currentTransfer(s.ledger))
}
function ledgerPage(){
 const l=s.ledger,c=l?.ccy||currency(),source=l?.source??(s.schoolURL||s.guide?.url)
 const portal=l?.portalQuote
 const links=(portal?portal.source==='ticket'?[]:trackers.slice(0,1):trackers).map(([name,url])=>link(url,name))
 if(source)links.push(link(source,'Recipient portal'))
 const recheck=portal&&l.rows.some(row=>row.stage===0)&&(portal.until===null||portal.until<=Date.now())
  ?'<p class="warn">Recheck the checkout total before paying.</p>':''
 const covered=!s.budget&&Number(s.amount)>0&&Number(s.paid)>=Number(s.amount)
 const library='<div id="ledger-library">'+receiptLibrary()+'</div>'
 if(!l){
  const empty=covered
   ?mini('Fully credited','<p>'+c+' '+money(Math.round(Number(s.paid)*100))+'</p>'+button5('Overview','go("home")'))
   :mini('No confirmed plan',button5('Compare routes','go("compare")'))+disclosure('ledger-tracking-links','Provider tracking',links.join(' · '))
  return empty+disclosure('ledger-receipts','Receipts',library)
 }
 const t=totals(l),initial=l.initial||0
 const recipient=l.recipient?'<span data-verbatim>'+esc([schoolLabel(l.recipient),l.recipient.programName].filter(Boolean).join(' · '))+'</span>':''
 const header='<div class="ledger-heading"><h2>'+esc(l.route)+'</h2>'+recipient+ledgerActions(l,t)+'</div>'+
  '<div class="tiles">'+tile('Credited / due · '+c,money(initial+t.posted)+' / '+money(initial+l.goal),t.gap>0?'Amount still due '+money(t.gap):t.gap<0?'Overpayment '+money(-t.gap):'Fully credited')+
  tile('Actual spending · CNY',money(t.spent))+'</div>'+track(Math.min(100,100*(initial+t.posted)/(initial+l.goal)))
 const pager=l.rows.length>1?'<div class="page-turner" id="transfer-pagination">'+
  '<button id="transfer-prev" aria-label="Previous transfer" onclick="showTransfer(currentTransfer(s.ledger)-1)">'+navigationIcon('m15 6-6 6 6 6')+'</button>'+
  '<span id="transfer-index" aria-live="polite"></span>'+
  '<button id="transfer-next" aria-label="Next transfer" onclick="showTransfer(currentTransfer(s.ledger)+1)">'+navigationIcon(navigationChevron)+'</button></div>':''
 const plan=disclosure('ledger-plan','Tracked plan details','<p>'+esc(new Date(l.created).toLocaleString())+'</p>'+links.join(' · ')+
  '<div class="action-row section-actions">'+button5('Compare routes','go("compare")',true)+'</div>')
 const tabs=[
  ['transfers','Transfers',pager+'<section class="transfer6" id="ledger-entry"></section>'],
  ['reconcile','Reconciliation',ledgerHead6()+plan],
  ['receipts','Receipts',library]
 ]
 return '<div class="ledger-view">'+header+recheck+'<div class="view-tabs" id="ledger-tabs" role="tablist" aria-label="Settlement">'+
  tabs.map(([id,label],i)=>'<button id="ledger-tab-'+id+'" role="tab" aria-controls="ledger-'+id+'" aria-selected="'+(i===0)+'" tabindex="'+(i?-1:0)+'" onclick="selectLedgerTab(\''+id+'\')">'+label+'</button>').join('')+'</div>'+
  tabs.map(([id,,content],i)=>'<div id="ledger-'+id+'" role="tabpanel" aria-labelledby="ledger-tab-'+id+'"'+(i?' hidden':'')+'>'+content+'</div>').join('')+'</div>'
}
const moneyRaw=n=>(n/100).toFixed(2)
function receiptStatus(){
 return fileTask==='failed'?button5('Retry loading receipts','loadLedgerReceipts()',true):'<span role="status">Loading receipts…</span>'
}
function receiptPicker(r,i,selected=r.file){
 if(fileTask!=='ready')return receiptStatus()
 const linked=fileList.find(f=>f.id===r.file)
 const missing=r.file&&!linked&&selected===r.file
 const download=linked?button5('Download linked receipt',"fileOp('download','"+linked.id+"')",true):''
 return '<label>Receipt from library<select id="file'+i+'"><option value="">None</option>'+
  (missing?'<option value="'+esc(r.file)+'" selected>Linked receipt unavailable</option>':'')+
  fileList.map(f=>'<option value="'+esc(f.id)+'" '+(selected===f.id?'selected':'')+'>'+esc(f.filename)+'</option>').join('')+
  '</select></label>'+download+(!fileList.length?button5('Upload receipt','selectLedgerTab("receipts");$("upload5").focus()',true):'')
}
function receiptLibrary(){
 if(fileTask!=='ready')return receiptStatus()
 const receipts=fileList.map(f=>milestone(esc(f.filename)+' · '+f.size+' bytes','SHA-256 '+esc(f.digest.slice(0,16))+'… '+button5('Download',"fileOp('download','"+f.id+"')")+button5('Delete',"fileOp('removeFile','"+f.id+"')",true,true)))
 return '<p>Fictional PDF, PNG or JPEG up to 4 MiB. Receipt data is encrypted, and file labels stay visible. Lost passphrases cannot be recovered.</p>'+
  '<div class="action-row"><input type="file" id="upload5" accept=".pdf,.png,.jpg,.jpeg">'+button5('Upload receipt','upload5File()')+'</div>'+ledgerList(receipts,2)
}
// Only patch the receipt controls. A slow or failed fetch must not reset
// in-progress transfer edits or detach receipts the user cannot see.
async function loadLedgerReceipts(event){
 if(event&&!event.target.open||fileTask==='loading'||fileTask==='ready')return
 fileTask='loading'
 try{fileList=await request('files');fileTask='ready'}
 catch{fileTask='failed'}
 if(page!=='ledger')return
 $('ledger-library').innerHTML=receiptLibrary()
 if(s.ledger){
  const i=currentTransfer(s.ledger),row=s.ledger.rows[i]
  const picker=$('receipt-picker-'+i)
  if(picker)picker.innerHTML=receiptPicker(row,i,$('file'+i)?.value??transferDrafts.get(row)?.fields['file'+i])
 }
}
async function upload5File(){
 try{let f=$('upload5').files[0];assertP(f&&f.size<=4194304,'Select a file up to 4 MiB')
 let raw=new Uint8Array(await f.arrayBuffer());type7(raw);let key=await ask7(true);await request('upload',{filename:'Locked '+new Date().toISOString().slice(0,19),content:encode(await seal7(raw,key))});fileTask='';await loadLedgerReceipts();notify('Receipt uploaded. Link it to the relevant transfer.')}catch(e){notify(e.message)}
}
async function fileOp(op,id){
 try{if(op==='removeFile'){
 if(!confirm('Permanently delete this receipt and detach it from all tasks?'))return
 await request(op,{id});for(let d of [s,...book.list.map(x=>x.data)])for(let r of d.ledger?.rows||[])if(r.file===id)r.file=''
 save();fileTask='';await loadLedgerReceipts();return}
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
 if(page==='portals'){
  if(isCMU72(s)){
   panel.innerHTML=chinaPanel72()
   updateChina72()
  }else if(!s.advanced||s.examples){
   panel.innerHTML=mini(label72('Demo payment','演示缴费'),button5('Compare routes','go("compare")'))
  }else panel.replaceChildren() // PortalQuotes.vue
  return true
 }
 if(page==='markets'){renderMarkets();return true}
 if(page==='budgets'){panel.innerHTML=budgetPage();return true}
 if(page==='ledger'){
  panel.innerHTML=ledgerPage();decorateLedger6();return true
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
   $('wiseStop').hidden=false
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

// Whole checkout quotes keep their own fees, validity and recipient scope.
// Pre-catalogue notes stay readable but require fresh confirmation to rank.
function ticketProblem(task,ticket,now){
 const L=label72
 if(!ticket?.id||!ticket.checked||!supportedDays73(ticket.transit))
  return L('Verify the current checkout and processing time.','请重新核对官网总额和处理时间。')
 if(!task.schoolKey||ticket.school!==task.schoolKey||ticket.scope!==recipientScope(task)||ticket.ccy!==currency(task)||ticket.budget!==task.budget)
  return L('The recipient, program or currency has changed.','收款方、专业或币种已更改。')
 const policy=checkoutPolicy(task)
 if(isCMU72(task)||policy?.exclusive&&!policy.channels.includes(ticket.provider))
  return L('Use an approved school checkout.','请使用学校指定的缴费平台。')
 if(!safeUrl(ticket.url)||!ticket.provider||!ticket.name)
  return L('Enter a provider and a public HTTPS source.','请填写渠道和公开的 HTTPS 来源。')
 if(![ticket.pay,ticket.net].every(n=>Number.isSafeInteger(n)&&n>0)||
    !(ticket.fee===null||Number.isSafeInteger(ticket.fee)&&ticket.fee>=0&&ticket.fee<=ticket.pay))
  return L('Check the totals and included fee.','请检查总额及其中的手续费。')
 const remaining=task.budget?amount5(task.b):amount5(task.amount)-amount5(task.paid)
 if((task.budget?ticket.pay:ticket.net)!==remaining)
  return L('The quote must match the current amount exactly.','报价须与当前金额完全一致。')
 if(!Number.isFinite(ticket.observed)||!Number.isFinite(ticket.until)||ticket.observed>now||ticket.until<=now)
  return L('Check the quote time and expiry.','报价尚未生效或已过期。')
 return ''
}
function ticketRoute(task,ticket,index,p,now){
 const L=label72
 const {pay,net,fee,observed,until,url,name}=ticket||{}
 const exact={
  exactPortal:true,ticketId:'portal:'+(ticket?.id||'legacy-'+index),cost:pay,net,fees:fee,left:0,
  q:{name:name||L('Portal quote','官网报价'),f:fee,d:null},
  portalQuote:{source:'ticket',url,observed:observed??Date.parse(ticket?.at),until:until??Date.parse(ticket?.exp)},
 }
 const reason=ticketProblem(task,ticket,now)
 if(reason)return {...exact,reason}
 if((p.single>0 && p.single<net)||(p.daily>0 && p.daily<net))
  return {...exact,issue:'limits',reason:L('This amount exceeds a verified limit.','整笔金额超出已填写的汇款限额。')}
 const route=scheduleCheckout(exact,p,ticket.transit,now)
 if(route.reason)return {...exact,issue:route.reason,reason:L(...cmuPlanStatus73[route.reason])}
 // Keep the cost visible while limits are unknown. No dates, selected
 // plan, calendar export or ledger can be created from a price alone.
 if(!(p.single>=net && p.daily>=net))
  return {...exact,issue:'limits',pendingLimits:true,reason:L('Verify transfer limits.','汇款限额待核实。')}
 return route
}
function selectedTicketCurrent(route,task){
 const index=task.tickets?.findIndex(t=>'portal:'+t?.id===route.ticketId)
 if(!(index>=0)||!route.pp)return false
 try{
  const params={...route.pp,today:task.today,due:task.due,cut:task.cut,
   h:String(task.h||'').split(',').map(day=>day.trim()).filter(Boolean),
   single:amount5(task.single),daily:amount5(task.daily),post:Number(task.post),pad:Number(task.pad)}
  if(!supportedDays73(params.post)||!supportedDays73(params.pad))return false
  const checked=ticketRoute(task,task.tickets[index],index,params,Date.now())
  return !checked.reason&&JSON.stringify(checked)===JSON.stringify(route)
 }catch{return false}
}
function saveTicket(draft,index){
 const L=label72
 assertP(s.advanced&&!s.examples&&!isCMU72(s),L('Open a supported payment.','请打开适用的缴费任务。'))
 const provider=draft.provider.trim(),method=draft.method.trim(),url=safeUrl(draft.url)
 assertP(url&&url.length<=600&&!new URL(url).search&&!new URL(url).hash,L('Use a public HTTPS link without query parameters or sign-in details.','请填写公开的 HTTPS 链接，去掉查询参数和登录信息。'))
 const amount=value=>{
  assertP(/^\d{1,9}(\.\d{1,2})?$/.test(value),L('Enter amounts with up to two decimals.','请填写金额，最多保留两位小数。'))
  return amount5(value)
 }
 const ticket={
  id:id5(),name:[provider,method].filter(Boolean).join(' · '),provider,method,url,
  scope:recipientScope(s),budget:s.budget,school:s.schoolKey,ccy:currency(),
  pay:amount(draft.pay),net:amount(draft.net),fee:draft.fee===''?null:amount(draft.fee),
  observed:Date.parse(draft.at),until:Date.parse(draft.exp),transit:draft.transit===''?null:Number(draft.transit),
  checked:draft.checked===true
 }
 const reason=ticketProblem(s,ticket,Date.now())
 assertP(!reason,reason)
 const tickets=s.tickets??=[]
 if(index===-1)tickets.push(ticket)
 else{
  assertP(tickets[index],L('Reopen the quote.','请重新打开报价。'))
  tickets[index]=ticket
 }
 s.pick='portal:'+ticket.id
 s.checks=[]
 navigateWorkspace('compare')
}
function removeTicket(index){
 if(!s.tickets?.[index])return
 if(s.pick==='portal:'+s.tickets[index].id)s.pick=''
 s.tickets.splice(index,1)
 render()
}
pages.portals='⇆　Portal totals'
