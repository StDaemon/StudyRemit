// Mainland funding and school-specific quotations; amounts below use integer cents.
const cmuHome72='https://www.cmu.edu/sfs/billing/payments/flywire/'
const cmuPortal72='https://www.flywire.com/pay/cmu'
const cmuFaq72='https://www.cmu.edu/sfs/faq/index.html'
const isCMU72=task=>/carnegie mellon|卡内基梅隆|卡耐基梅隆|^CMU(?:$|\s|[（(])/i.test(task.schoolKey||'')||task.schoolURL===cmuHome72
const label72=(en,zh)=>cn7?zh:en
function wireCost72(net,rate,tariff){
 const principal=Math.round(net*rate)
 if(!tariff)return {principal,fee:null,total:null}
 const fee=Math.max(Math.round(+tariff.floor*100),Math.min(Math.round(+tariff.ceiling*100),Math.round(principal*(+tariff.pct)/100)))+Math.round(+tariff.fixed*100)
 return {principal,fee,total:principal+fee}
}
function chinaPanel72(){
 const current=!s.budget&&Math.max(0,Number(s.amount)-Number(s.paid))
 return mini(label72('Carnegie Mellon University','卡内基梅隆大学'),'<p>'+label72('For international tuition at CMU Pittsburgh, pay through Flywire using your Andrew ID. Do not wire directly to CMU.','匹兹堡校区的跨境学费须使用本人 Andrew ID，通过 Flywire 缴纳。请勿直接向学校电汇。')+'</p>'+link(cmuHome72,'CMU · Flywire')+' · '+link(cmuFaq72,label72('School policy','学校缴费政策'))+' · '+link(cmuPortal72,label72('Open Flywire','打开 Flywire'))+
 '<div class="formgrid">'+field('usd72',label72('Tuition due (USD)','应缴学费（USD）'),currency()==='USD'&&current?current:10000,'number','min=".01" max="9999999.99" step=".01" oninput="resetCMUDraft73();updateChina72()"')+'</div>'+
 '<div class="action-row">'+button5(label72('Get Flywire quote','查询 Flywire 报价'),'queryCMU72()')+
 button5(label72('View historical quotes','查看历史报价'),'archiveCMU72()',true)+'</div><div id="quote72" aria-live="polite"></div>'+
 importPanel73()+disclosure('portal-bank-estimates',label72('Mainland bank wire estimates','境内银行电汇估算'),'<div id="banks72"></div>'))
}
function localizeChina72(){
 const section=$('usd72')?.closest('section'),form=$('import73')
 if(!section||!form)return
 const open=[...section.querySelectorAll('details[open]')].map(details=>details.id)
 const fields=Array.from(section.querySelectorAll('input, textarea'),({id,value,checked})=>({id,value,checked}))
 section.outerHTML=chinaPanel72()
 for(const {id,value,checked} of fields){
  const field=$(id)
  field.value=value
  if(field.type==='checkbox')field.checked=checked
 }
 for(const id of open)$(id).open=true
 updateChina72()
}
let quoteRequest72=0,liveCheckout73=null
function updateChina72(){
 ++quoteRequest72
 liveCheckout73=null
 if(!$('usd72'))return
 const result=$('quote72');if(result)result.replaceChildren()
 renderImported73()
 const el=$('banks72')
 let cents
 try{cents=amount5(val('usd72'));if(cents<=0||cents>999999999)throw Error()}catch{el.textContent=label72('Enter USD 0.01–9,999,999.99.','请输入 0.01 至 9,999,999.99 美元。');return}
 const chosen=new Map()
 for(const x of latest5('USD')){
  if(!['BOC','HSBC China','Bank comparison'].includes(x.feed)||!current5(x))continue
  if(!chosen.has(x.bank)||x.feed!=='Bank comparison')chosen.set(x.bank,x)
 }
 const names=['中国银行','中国农业银行','招商银行','中国工商银行','中国建设银行','交通银行','汇丰中国']
 const rows=[...new Set([...names,...chosen.keys()])].filter(n=>chosen.has(n)).map(n=>{
  const x=chosen.get(n),f=marketData.feeds['Fee '+n]
  const tariff=['中国银行','中国农业银行','招商银行'].includes(n)&&freshFeed(f)?f.data:null
  const estimate=wireCost72(cents,x.rate,tariff)
  return [esc(n)+'<br><small>'+esc(x.feed==='Bank comparison'?label72('Secondary','第三方采集'):label72('Official','银行官网'))+'</small>',link(x.url,x.rate.toFixed(5))+'<br>'+esc(x.date),money(estimate.principal),tariff?link(tariff.url,money(estimate.fee)):'—',tariff?money(estimate.total):'—']
 })
 el.innerHTML=rows.length?table5([label72('Bank','银行'),label72('Sell rate / date','卖出价 / 日期'),label72('FX principal CNY','购汇本金 CNY'),label72('Sender fees CNY','汇出费用 CNY'),label72('Indicative total CNY','估算总支出 CNY')],rows)+'<p>'+label72('Estimates exclude intermediary fees. China Merchants Bank assumes an existing FX balance and its specified online channel. These bank routes are for cost comparison only.','估算未计中转行扣费。招商银行费用按已有外汇余额及指定网银渠道测算。银行电汇仅供成本对照。')+'</p>':
  '<p>No bank rates available.</p>'
}
function quoteRows72(q){
 return table5([label72('Payment method','付款方式'),label72('Pay CNY','人民币实付'),label72('Separate fee CNY','另列手续费 CNY'),label72('School receives USD','学校预计到账 USD'),label72('All-in CNY/USD','综合汇率 CNY/USD'),label72('Valid until (local)','有效至（本地时间）')],q.options.map(x=>[esc(x.method),money(x.pay),x.fee==='0'?'0.00':'—',money(x.net),x.effective.toFixed(6),esc(new Date(x.expiry).toLocaleString(cn7?'zh-CN':'en-GB'))]))
}
async function queryCMU72(){
 const el=$('quote72'),input=$('usd72'),seq=++quoteRequest72;let value=input.value
 liveCheckout73=null
 try{
  const amount=amount5(value);if(!amount||amount>999999999)throw Error(label72('Check the tuition amount.','请检查学费金额。'))
  el.textContent=label72('Requesting CMU offers…','正在查询 CMU 报价…')
  const q=await request('cmuQuote',{amount:value})
  if(!el.isConnected||seq!==quoteRequest72||input.value!==value||q.amount!==amount)return
  liveCheckout73={task:s,quote:liveQuote73(q)}
  el.innerHTML='<h3>'+label72('Flywire quote','Flywire 报价')+'</h3>'+quoteRows72(q)+'<p>'+label72('A zero fee can still include an FX spread. Check the final Flywire total.','手续费为零时仍可能有汇率差价，请核对 Flywire 实付总额。')+'</p>'+attachControl73(liveCheckout73.quote,'live')
 }catch(e){if(seq===quoteRequest72&&el.isConnected&&input.value===value)el.innerHTML='<p>'+esc(label72(e.message,'当前无法取得此金额的新报价。请打开 CMU 官方入口查询。'))+'</p>'+link(cmuPortal72,'CMU · Flywire')+' · '+button5(label72('Import official prices','导入官网报价'),"document.getElementById('import73').open=true;document.getElementById('confirmAmount73').focus()",true)}
}
async function archiveCMU72(){
 const el=$('quote72'),seq=++quoteRequest72;liveCheckout73=null;try{
  const archives=await request('cmuSamples');if(!el.isConnected||seq!==quoteRequest72)return
  el.innerHTML='<h3>'+label72('Historical Flywire quotes','Flywire 历史报价')+'</h3>'+archives.map(q=>'<p>USD '+money(q.amount)+' · '+new Date(q.observed*1000).toLocaleString(cn7?'zh-CN':'en-GB')+'</p>'+quoteRows72(q)).join('')
 }catch(e){if(el.isConnected)el.textContent=e.message}
}

const methods73=[
 ['UnionPay debit','银联借记卡'],['UnionPay credit','银联信用卡'],
 ['Alipay','支付宝'],['Weixin Pay','微信支付'],['RMB bank transfer via Flywire','Flywire 人民币银行转账'],
 ['UnionPay (card type unspecified)','银联（未注明卡种）']
]
function readMoney73(raw,unit){
 const src=String(raw).normalize('NFKC').trim()
 const symbol=unit==='CNY'?'(?:CNY|RMB|CN¥|¥|人民币|元)':'(?:USD|US\\$|\\$|美元)'
 const num='(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d{1,2})?'
 const m=src.match(new RegExp('^(?:'+symbol+'\\s*)?('+num+')(?:\\s*'+symbol+')?$','i'))
 if(!m)throw Error(label72('Paste one amount with the indicated currency in each field.','每格请粘贴一个金额，可包含千分位及本栏币种。'))
 const [whole,frac='']=m[1].replaceAll(',','').split('.')
 const cents=Number(whole)*100+Number(frac.padEnd(2,'0'))
 if(!Number.isSafeInteger(cents)||cents>99999999999)throw Error(label72('Amount exceeds supported range.','金额超出支持范围。'))
 return cents
}
function importPanel73(){
 const L=label72
 const input=(id,name)=>'<input type="text" autocomplete="off" maxlength="40" id="'+id+'" aria-label="'+esc(name)+'">'
 const rows=methods73.map(([en,zh],i)=>{const method=L(en,zh);return [method,input('pay73_'+i,method+' CNY'),input('fee73_'+i,method+' '+L('fee','手续费')+' CNY')]})
 return '<details id="import73" data-verbatim><summary>'+L('Import prices from CMU checkout','从 CMU 官网导入报价')+'</summary><p>'+L('Select China in Flywire. Copy the tuition in USD and each method’s total in CNY, including fees. Leave undisclosed fees blank.','在 Flywire 选择中国内地，复制美元学费和各方式的人民币应付总额。总额须含手续费，未披露的手续费留空。')+' '+link(cmuHome72,L('Open CMU payment page','打开 CMU 缴费官网'))+'</p><label>'+L('Paste payment options (optional)','批量粘贴官网付款选项（可选）')+'<textarea id="paste73" maxlength="16000" rows="4"></textarea></label>'+button5(L('Preview copied totals','识别并预填总额'),'prefill73()',true)+'<p id="preview73" role="status"></p><label>'+L('Tuition shown by CMU (USD)','官网显示的学费（USD）')+input('confirmAmount73','CMU USD')+'</label>'+table5([L('Available method','可用渠道'),L('Total payable CNY','人民币总支出'),L('Fee included in total CNY','其中手续费 CNY')],rows)+'<label>'+L('Earliest expiry shown (optional, local time)','最早报价到期时间（如有，按本地时间填写）')+'<input id="expiry73" type="datetime-local"></label><p><label><input type="checkbox" id="confirm73"> '+L('I just checked these amounts on the official CMU Flywire page.','我刚刚在 CMU 官方 Flywire 页面核对了这些金额。')+'</label></p>'+button5(L('Import and compare','导入并比较'),'commitImport73()')+'<p role="alert" id="error73"></p></details><div id="comparison73" data-verbatim aria-live="polite"></div>'
}
function resetCMUDraft73(){
 const form=$('import73')
 if(form)for(const input of form.querySelectorAll('input')){input.value='';input.checked=false}
 for(const id of ['error73','preview73'])if($(id))$(id).textContent=''
 if($('paste73'))$('paste73').value=''
}
function collectQuote73(target,official,entries,confirmed,expiry,now){
 if(!confirmed)throw Error(label72('Confirm the official source.','请确认已在 CMU 官网核对报价。'))
 const net=readMoney73(official,'USD')
 if(!net||net!==readMoney73(target,'USD'))throw Error(label72('The official USD amount must match the tuition target.','官网美元学费须与当前目标到账金额一致。'))
 const until=expiry?new Date(expiry).getTime():null
 if(expiry&&(!Number.isFinite(until)||until<=now))throw Error(label72('The quote has expired or its expiry is invalid.','报价已过期或到期时间无效。'))
 const options=[]
 entries.forEach(([total,fee],method)=>{
  if(!total.trim()&&!fee.trim())return
  const pay=readMoney73(total,'CNY'),included=fee.trim()?readMoney73(fee,'CNY'):null
  if(!pay||included>pay)throw Error(label72('Check the payable total and included fee.','请检查应付总额及其中手续费。'))
  options.push({method,pay,fee:included})
 })
 if(!options.length)throw Error(label72('Enter at least one payment method.','请至少填写一种可用渠道。'))
 return {net,options:options.sort((a,b)=>a.pay-b.pay),observed:now,until}
}
function commitImport73(){
 try{
  const q=collectQuote73(val('usd72'),val('confirmAmount73'),methods73.map((_,i)=>[val('pay73_'+i),val('fee73_'+i)]),$('confirm73').checked,val('expiry73'),Date.now())
  s.cmuImported73=q;save();resetCMUDraft73();$('import73').open=false;renderImported73()
 }catch(e){$('error73').textContent=e.message}
}
function renderImported73(){
 const panel=$('comparison73'),q=s.cmuImported73,L=label72
 if(!panel)return
 panel.replaceChildren()
 if(!q)return
 let amount
 try{amount=readMoney73(val('usd72'),'USD')}catch{return}
 if(amount!==q.net)return
 const expired=q.until!=null&&Date.now()>=q.until,cheapest=q.options[0].pay
 const rows=q.options.map(x=>[L(...methods73[x.method]),money(x.pay),x.fee===null?L('Undisclosed','未列明'):money(x.fee),money(q.net),expired?'—':money(x.pay-cheapest),(x.pay/q.net).toFixed(5)])
 const time=t=>esc(new Date(t).toLocaleString(cn7?'zh-CN':'en-GB'))
 panel.innerHTML='<h3>'+L('Imported Flywire quotes','已导入的 Flywire 报价')+'</h3><p>'+L('Verified ','核对时间 ')+time(q.observed)+' · '+(q.until?(expired?L('Expired ','已过期 '):L('Valid until ','有效至 '))+time(q.until):L('Expiry undisclosed. Recheck before paying.','官网有效期未录入，付款前请重新核价。'))+'</p>'+table5([L('Method','渠道'),L('Total CNY','总支出 CNY'),L('Included fee CNY','其中手续费 CNY'),L('Expected at CMU USD','学校预计到账 USD'),L('Above lowest CNY','比最低价多付 CNY'),L('All-in CNY/USD','综合汇率 CNY/USD')],rows)+attachControl73(q,'manual')
}
function liveQuote73(result){
 if(result?.recipient!=='CMU'||result.country!=='CN'||result.currency!=='USD'||!Number.isSafeInteger(result.amount))return null
 const options=(Array.isArray(result.options)?result.options:[]).filter(option=>option.net===result.amount).map(option=>({
  method:option.method,
  pay:option.pay,
  fee:option.fee==='0'?0:option.fee??null,
  until:Date.parse(option.expiry)
 })).filter(option=>Number.isFinite(option.until))
 return {source:'live',url:cmuPortal72,net:result.amount,observed:result.observed*1000,until:null,options}
}

function cmuTuitionTask73(task){
 if(!task||task.budget||task.examples||(task.ccy||'USD')!=='USD')return false
 const school=String(task.schoolKey||'').normalize('NFKC').trim()
 if(!school)return task.schoolURL===cmuHome72
 return /^(?:CMU|Carnegie Mellon(?: University)?|卡[内耐]基梅隆(?:大学)?)(?:\s*(?:\(\s*(?:Pittsburgh|匹兹堡(?:校区)?)\s*\)|Pittsburgh|匹兹堡(?:校区)?))?$/i.test(school)
}

function cmuMatches73(task,net){
 if(!cmuTuitionTask73(task)||!Number.isSafeInteger(net)||net<=0)return false
 try{return readMoney73(task.amount,'USD')-readMoney73(task.paid??0,'USD')===net}
 catch{return false}
}

const cmuOptionExpiry73=(quote,option)=>option.until??quote.until??null
const cmuOptionLabel73=option=>Number.isInteger(option.method)?label72(...methods73[option.method]):String(option.method)
const cmuTime73=timestamp=>esc(new Date(timestamp).toLocaleString(cn7?'zh-CN':'en-GB'))
const supportedDays73=days=>Number.isInteger(days)&&days>=0&&days<=60

function currentCMUOption73(quote,option,now){
 if(!option||!Number.isFinite(quote.observed)||quote.observed>now)return false
 const hasMethod=Number.isInteger(option.method)?Boolean(methods73[option.method]):typeof option.method==='string'&&Boolean(option.method.trim())
 const until=cmuOptionExpiry73(quote,option)
 const fee=option.fee??null
 return hasMethod&&Number.isSafeInteger(option.pay)&&option.pay>0&&
  (fee===null||Number.isSafeInteger(fee)&&fee>=0&&fee<=option.pay)&&
  (until===null||Number.isFinite(until)&&until>now)
}

function attachControl73(quote,source){
 if(!quote)return ''
 if(!cmuMatches73(s,quote.net))return '<p>'+label72(
  'For reference. To plan payment, open a CMU tuition task with this exact remaining USD amount.',
  '当前报价仅供参考。请打开剩余美元金额完全一致的 CMU 学费任务，再制定付款计划。')+'</p>'
 if(!quote.options.some(option=>currentCMUOption73(quote,option,Date.now())))return '<p class="warn">'+label72(
  'The checkout quote expired. Get a new quote to use it in a payment task.',
  '该报价已过期。请重新取得官网报价，再加入缴费任务。')+'</p>'
 return button5(label72('Add to current payment','加入当前缴费任务'),"attachCMUQuote73('"+source+"')")
}

function attachCMUQuote73(source){
 const L=label72
 const quote=source==='live'?(liveCheckout73?.task===s?liveCheckout73.quote:null):s.cmuImported73
 const now=Date.now()
 try{
  const amount=readMoney73(val('usd72'),'USD')
  if(!quote||amount!==quote.net||!cmuMatches73(s,amount))throw Error(L(
   'This quote must match the remaining amount on the current CMU USD tuition task.',
   '报价必须与当前 CMU 学费任务的剩余美元金额完全一致。'))
  if(!quote.options.some(option=>currentCMUOption73(quote,option,now)))throw Error(L(
   'Get a current Flywire quote before using it to plan.',
   '请重新获取有效的 Flywire 报价，再制定付款计划。'))
  const previous=s.cmuCheckout73
  if(previous&&previous.observed===quote.observed&&previous.net===quote.net&&previous.source===source&&
   previous.until===quote.until&&JSON.stringify(previous.options)===JSON.stringify(quote.options)&&s.advanced)return go('compare')
  s.cmuCheckout73={...quote,source,url:cmuPortal72,checks:{}}
  s.advanced=true
  s.examples=false
  s.pick=''
  s.checks=[]
  go('compare')
 }catch(error){notify(error.message)}
}

function cmuPortalCandidate73(task,quote,option,index,p,now){
 const fee=option.fee??null,until=cmuOptionExpiry73(quote,option)
 const label=Number.isInteger(option.method)?methods73[option.method]?.[0]:String(option.method)
 const q={name:'Flywire · '+label,r:Math.round(option.pay/quote.net*10000),f:fee,d:null}
 const portalQuote={source:quote.source,observed:quote.observed,until,url:cmuPortal72}
 const exact={exactPortal:true,optionIndex:index,portalQuote,q,cost:option.pay,net:quote.net,fees:fee}
 const invalid=reason=>({...exact,reason})
 if(!cmuMatches73(task,quote.net)||p.amount!==quote.net)return invalid('amount')
 if(!currentCMUOption73(quote,option,now))return invalid('expiry')
 if(!(p.single>=quote.net&&p.daily>=quote.net))return invalid('limits')

 const check=quote.checks?.[index]
 if(!check||!supportedDays73(check.transit)||check.post!==p.post||check.pad!==p.pad||
   !Number.isFinite(check.checkedAt)||check.checkedAt<quote.observed||check.checkedAt>now||
   (until===null&&!check.unknownExpiry))return invalid('timing')

 const today=[p.today,localTime(new Date(now)).slice(0,10)].sort().at(-1)
 const move=(day,count)=>shift(day,count,p.h)
 const businessOnOrBefore=day=>move(move(day,1),-1)
 let earliest=move(move(today,-1),1)
 if(p.cut&&earliest===today)earliest=move(earliest,1)
 const deadline=businessOnOrBefore(p.due)
 const latest=move(deadline,-check.transit-p.post-p.pad)
 if(earliest>latest)return invalid('deadline')
 // Payment must begin while the quote is valid, including the time of day on its expiry date.
 const lastValidDay=until===null?latest:businessOnOrBefore(localTime(new Date(until-1)).slice(0,10))
 const date=lastValidDay<latest?lastValidDay:latest
 if(date<earliest)return invalid('expirySchedule')
 const arrive=move(date,check.transit),credit=move(arrive,p.post)
 return {
  ...exact,q:{...q,t:check.transit},pp:{...p,today},rows:[{date,arrive,credit,pay:option.pay,net:quote.net,fee,gross:null,deduction:null}],
  start:date,soon:move(earliest,check.transit+p.post),reason:''
 }
}

function selectedCMURouteCurrent73(route,task,now=Date.now()){
 const quote=task?.cmuCheckout73,option=quote?.options?.[route?.optionIndex]
 if(!route?.exactPortal||!option||!cmuMatches73(task,quote.net))return false
 const timing=quote.checks?.[route.optionIndex]
 if(!timing||quote.net!==route.net||option.pay!==route.cost||quote.observed!==route.portalQuote.observed||
  cmuOptionExpiry73(quote,option)!==route.portalQuote.until||
  (option.fee??null)!==route.fees||timing.transit!==route.q.t||!currentCMUOption73(quote,option,now))return false
 try{
  const p={
   ...route.pp,today:task.today,due:task.due,cut:task.cut,
   h:String(task.h||'').split(',').map(day=>day.trim()).filter(Boolean),
   single:readMoney73(task.single,'USD'),daily:readMoney73(task.daily,'USD'),post:Number(task.post),pad:Number(task.pad)
  }
  if(!supportedDays73(p.post)||!supportedDays73(p.pad))return false
  const current=cmuPortalCandidate73(task,quote,option,route.optionIndex,p,now)
  return Boolean(current.rows)&&current.q.name===route.q.name&&current.start===route.start&&current.rows[0].credit===route.rows[0].credit
 }catch{return false}
}

function verifyCMUTiming73(index){
 const L=label72
 const quote=s.cmuCheckout73,option=quote?.options?.[index],now=Date.now()
 const error=$('cmu-timing-error-'+index)
 if(!option||!cmuMatches73(s,quote.net)||!currentCMUOption73(quote,option,now)){
  render()
  return notify(L('Get a current Flywire quote before setting the timing.','请重新获取有效的 Flywire 报价，再设置时间。'))
 }
 const input=val('cmu-transit-'+index),transit=Number(input)
 if(input===''||!supportedDays73(transit)){
  error.textContent=L('Enter expected processing time from 0 to 60 business days.','请输入 0 至 60 个工作日的预计处理时间。')
  return
 }
 const confirmed=$('cmu-verified-'+index).checked
 const unknownExpiry=$('cmu-recheck-'+index)?.checked||false
 if(!confirmed||cmuOptionExpiry73(quote,option)===null&&!unknownExpiry){
  error.textContent=L('Confirm the current checkout details before saving.','保存前请核对当前官网付款信息。')
  return
 }
 const post=Number(s.post),pad=Number(s.pad)
 if(!supportedDays73(post)||!supportedDays73(pad))return
 quote.checks={...quote.checks,[index]:{transit,post,pad,checkedAt:now,unknownExpiry}}
 s.pick='cmu:'+index
 render()
 if(snapshot?.v?.optionIndex===index)document.querySelector('.compare-inputs-toggle').setAttribute('aria-expanded','false')
 $('cmu-plan-summary')?.focus()
}

const cmuPlanStatus73={
 amount:['This quote does not match the remaining CMU tuition amount.','此报价与 CMU 学费剩余金额不符。'],
 expiry:['Quote expired or unavailable. Get a current quote.','报价已过期或不可用，请重新获取。'],
 limits:['The entire amount must fit both verified USD-equivalent limits.','整笔学费须同时满足已核实的单笔和每日美元等值限额。'],
 timing:['Verify this method’s expected processing time to plan the payment.','请核对本方式的预计处理时间，再制定付款计划。'],
 deadline:['This timing misses the school deadline.','按此时间无法在学校截止前入账。'],
 expirySchedule:['There is no eligible payment day before the quote expires.','报价到期前没有符合条件的付款日。']
}

function cmuTimingForm73(option,index,quote,p,open=false){
 const L=label72,check=quote.checks?.[index]
 return '<details'+(open?' open':'')+'><summary>'+L('Verify expected payment timing','核对预计到账时间')+'</summary>'+
  field('cmu-transit-'+index,L('Expected processing business days','预计处理工作日'),check?.transit??'','number','min="0" max="60" step="1"')+
  '<p class="data-facts">'+L('School posting (business days) ','学校入账预计工作日 ')+p.post+' · '+L('Buffer (business days) ','预留工作日 ')+p.pad+'</p>'+
  button5(L('Edit school posting and buffer','调整学校入账时间和预留天数'),'openPaymentDetails("lpost")',true)+
  flag('cmu-verified-'+index,L(
   'I checked the method, limits and processing time in Flywire and confirmed the school posting and buffer estimates above.',
   '我已在 Flywire 核对付款方式、限额和处理时间，并确认上面的学校入账时间和预留天数。'),Boolean(check&&check.post===p.post&&check.pad===p.pad))+
  (cmuOptionExpiry73(quote,option)===null?flag('cmu-recheck-'+index,L(
   'I rechecked the checkout. Flywire shows no expiry and I will recheck the total before paying.',
   '我已重新核对官网。Flywire 未显示有效期，付款前我会再次核价。'),check?.unknownExpiry):'')+
  button5(L('Save verification','保存核验信息'),'verifyCMUTiming73('+index+')')+
  '<p id="cmu-timing-error-'+index+'" role="alert"></p></details>'
}

function renderCMUComparison73(p,out){
 const L=label72,quote=s.cmuCheckout73,now=Date.now()
 const all=Array.isArray(quote?.options)?quote.options.flatMap((option,index)=>option?[cmuPortalCandidate73(s,quote,option,index,p,now)]:[]):[]
 const ok=all.filter(route=>!route.reason).sort((a,b)=>(s.fast?a.soon.localeCompare(b.soon):0)||a.cost-b.cost)
 const best=ok[0],v=ok.find(route=>s.pick==='cmu:'+route.optionIndex)||best
 snapshot={p:v?.pp||p,all,ok,best,v}

 const heading='<h2 id="cmu-plan-summary" tabindex="-1">'+L('CMU Flywire checkout quotes','CMU Flywire 官网报价')+'</h2>'
 const portalButton=button5(L('Get or import official quotes','查询或导入官网报价'),'go("portals")',true)
 const controls=ok.length>1?flag('cmu-sort',L('Sort by earliest school credit','按最早入账排序'),s.fast):''
 const status=quote?'<p class="data-facts">'+link(cmuPortal72,L('CMU Flywire checkout','CMU Flywire 缴费入口'))+' · '+L('Observed ','报价时间 ')+cmuTime73(quote.observed)+' · '+L('School receives USD ','学校应收 USD ')+money(quote.net)+'</p>':
  '<p>'+L('Import the exact remaining tuition amount from Flywire to compare payment methods.','请从 Flywire 导入与剩余学费金额一致的官网报价。')+'</p>'
 const cards=[...ok,...all.filter(route=>route.reason)].map(route=>{
  const index=route.optionIndex,option=quote.options[index],until=route.portalQuote.until
  const expiry=until===null?L('Expiry undisclosed. Recheck the checkout before paying.','有效期未披露，付款前请在官网重新核价。'):
   L('Quote valid until ','报价有效期至 ')+cmuTime73(until)
  const fee=route.fees===null?L('Undisclosed','未披露'):'¥'+money(route.fees)
  const timing=route.rows?'<p>'+L('Pay by ','最晚付款日期 ')+route.start+' · '+L('Estimated school credit ','预计学校入账 ')+route.rows[0].credit+'</p>':''
  const reason=route.reason?'<p class="warn">'+L(...cmuPlanStatus73[route.reason])+'</p>':''
  const verify=['amount','expiry'].includes(route.reason)?'':cmuTimingForm73(option,index,quote,p,route.reason==='timing'&&all.length===1)
  const selectPlan=route.reason?'':route===v?'<p>'+L('Selected single payment','已选单笔付款方案')+'</p>':
   '<button type="button" data-route="cmu:'+index+'">'+L('Use this single payment','选择此单笔付款方案')+'</button>'
  return '<article'+(route===v?' class="active"':'')+'><h3>'+esc(cmuOptionLabel73(option))+'</h3>'+
   '<p><strong>¥'+money(route.cost)+'</strong> · '+L('Included fee ','其中手续费 ')+fee+'</p>'+
   '<p class="data-facts">'+expiry+'</p>'+timing+reason+verify+selectPlan+'</article>'
 }).join('')
 const plan=v?disclosure('cmu-schedule',L('Transfer schedule','汇款日程'),
  table5([L('Pay by','最晚付款日期'),L('Total CNY','人民币总支出'),L('Net USD','学校应收 USD'),L('Estimated arrival','预计到账日'),L('Estimated school credit','预计学校入账日')],
   v.rows.map(row=>[row.date,money(row.pay),money(row.net),row.arrive,row.credit]))):''
 out.innerHTML='<section id="cmu-routes" data-verbatim>'+heading+status+portalButton+controls+cards+plan+'</section>'
 if($('cmu-sort'))$('cmu-sort').onchange=event=>{s.fast=event.target.checked;s.pick='';render()}
 out.querySelectorAll('[data-route]').forEach(button=>button.onclick=()=>{
  s.pick=button.dataset.route
  s.checks=[]
  render()
 })
}

function localizeCMUComparison73(){
 const section=$('cmu-routes')
 if(!section)return
 const inputs=[...section.querySelectorAll('input[id]')].map(({id,value,checked})=>({id,value,checked}))
 const details=[...section.querySelectorAll('details')].map(element=>[element.querySelector('input')?.id,element.open])
 const scheduleOpen=$('cmu-schedule')?.open
 render()
 for(const {id,value,checked} of inputs){
  const field=$(id)
  if(field){field.value=value;field.checked=checked}
 }
 for(const [id,open] of details)if(id&&$(id))$(id).closest('details').open=open
 if($('cmu-schedule'))$('cmu-schedule').open=Boolean(scheduleOpen)
}

function copiedTotals73(text){
 const patterns=[/union\s*pay.*debit|银联.*(?:借记|储蓄)/i,/union\s*pay.*credit|银联.*信用/i,/alipay|支付宝/i,/wei(?:xin|chat)\s*pay|微信/i,/(?:rmb|bank)\s*(?:bank\s*)?transfer|银行转[账帐]|人民币转[账帐]/i,/union\s*pay|银联/i]
 const number='(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d{1,2})?'
 const unit='(?:CNY|RMB|CN¥|¥|人民币)'
 const price=new RegExp('(?:'+unit+'\\s*'+number+'|'+number+'\\s*'+unit+'|'+number+'\\s*元)','ig')
 const results=new Map()
 let method=-1,possible=[]
 function finish(){if(method>=0){const values=results.get(method)||[];results.set(method,[...values,...(possible.length===1?possible:[null])])}}
 for(const line of text.normalize('NFKC').split(/\r?\n/)){
  const next=patterns.findIndex(p=>p.test(line))
  if(next>=0){finish();method=next;possible=[]}
  if(method<0)continue
  if(/fee|手续费|费率|exchange rate|汇率/i.test(line)){if(next>=0)possible.push(null);continue}
  if(/(?:USD|美元|US\$)\s*\d|\d\s*(?:USD|美元)/i.test(line)||/visa|mastercard|american express|debit\/credit card/i.test(line)){finish();method=-1;possible=[];continue}
  for(const match of line.matchAll(price)){
   if(/[\d.,+-]/.test(line[match.index-1]||'')||/[\d.,]/.test(line[match.index+match[0].length]||'')){possible.push(null);continue}
   try{possible.push(readMoney73(match[0],'CNY'))}catch{possible.push(null)}
  }
 }
 finish()
 return [...results].filter(([,v])=>v.length===1&&v[0]>0).map(([method,v])=>[method,v[0]])
}
function prefill73(){
 const found=copiedTotals73(val('paste73'))
 for(let i=0;i<methods73.length;i++){ $('pay73_'+i).value='';$('fee73_'+i).value='' }
 for(const [i,cents] of found)$('pay73_'+i).value=(cents/100).toFixed(2)
 $('confirm73').checked=false
 $('preview73').textContent=label72('Recognized ','已识别 ')+found.length+label72(' methods. Check the totals in Flywire before importing.',' 种付款方式。导入前请在 Flywire 核对金额。')
}
