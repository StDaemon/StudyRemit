// Mainland funding and school-specific quotations; amounts below use integer cents.
const cmuHome72='https://www.cmu.edu/sfs/billing/payments/flywire/'
const cmuPortal72='https://www.flywire.com/pay/cmu'
const cmuFaq72='https://www.cmu.edu/sfs/faq/index.html'
const isCMU72=task=>/carnegie mellon|卡内基梅隆|卡耐基梅隆|^CMU$/i.test(task.schoolKey||'')||task.schoolURL===cmuHome72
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
 '<div class="formgrid">'+field('usd72',label72('Tuition due (USD)','应缴学费（USD）'),currency()==='USD'&&current?current:10000,'number','min=".01" max="9999999.99" step=".01" oninput="resetCMUDraft73();updateChina72()"')+'</div><div id="banks72"></div>'+button5(label72('Get Flywire quote','查询 Flywire 报价'),'queryCMU72()')+button5(label72('View historical quotes','查看历史报价'),'archiveCMU72()',true)+'<div id="quote72" aria-live="polite"></div>'+importPanel73())
}
function localizeChina72(){
 const section=$('usd72')?.closest('section'),form=$('import73')
 if(!section||!form)return
 const open=form.open,fields=Array.from(section.querySelectorAll('input, textarea'),({id,value,checked})=>({id,value,checked}))
 section.outerHTML=chinaPanel72()
 for(const {id,value,checked} of fields){
  const field=$(id)
  field.value=value
  if(field.type==='checkbox')field.checked=checked
 }
 $('import73').open=open
 updateChina72()
}
let quoteRequest72=0
function updateChina72(){
 ++quoteRequest72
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
 el.innerHTML='<h3>'+label72('Mainland bank wire estimates','境内银行电汇估算')+'</h3>'+table5([label72('Bank','银行'),label72('Sell rate / date','卖出价 / 日期'),label72('FX principal CNY','购汇本金 CNY'),label72('Sender fees CNY','汇出费用 CNY'),label72('Indicative total CNY','估算总支出 CNY')],rows)+'<p>'+label72('Estimates exclude intermediary fees. China Merchants Bank assumes an existing FX balance and its specified online channel. These bank routes are for cost comparison only.','估算未计中转行扣费。招商银行费用按已有外汇余额及指定网银渠道测算。银行电汇仅供成本对照。')+'</p>'
}
function quoteRows72(q){
 return table5([label72('Payment method','付款方式'),label72('Pay CNY','人民币实付'),label72('Separate fee CNY','另列手续费 CNY'),label72('School receives USD','学校预计到账 USD'),label72('All-in CNY/USD','综合汇率 CNY/USD'),label72('Valid until (local)','有效至（本地时间）')],q.options.map(x=>[esc(x.method),money(x.pay),x.fee==='0'?'0.00':'—',money(x.net),x.effective.toFixed(6),esc(new Date(x.expiry).toLocaleString(cn7?'zh-CN':'en-GB'))]))
}
async function queryCMU72(){
 const el=$('quote72'),input=$('usd72'),seq=++quoteRequest72;let value=input.value
 try{
  const amount=amount5(value);if(!amount||amount>999999999)throw Error(label72('Check the tuition amount.','请检查学费金额。'))
  el.textContent=label72('Requesting CMU offers…','正在查询 CMU 报价…')
  const q=await request('cmuQuote',{amount:value})
  if(!el.isConnected||seq!==quoteRequest72||input.value!==value||q.amount!==amount)return
  el.innerHTML='<h3>'+label72('Flywire quote','Flywire 报价')+'</h3>'+quoteRows72(q)+'<p>'+label72('A zero fee can still include an FX spread. Check the final Flywire total.','手续费为零时仍可能有汇率差价，请核对 Flywire 实付总额。')+'</p>'
 }catch(e){if(seq===quoteRequest72&&el.isConnected&&input.value===value)el.innerHTML='<p>'+esc(label72(e.message,'当前无法取得此金额的新报价。请打开 CMU 官方入口查询。'))+'</p>'+link(cmuPortal72,'CMU · Flywire')+' · '+button5(label72('Import official prices','导入官网报价'),"document.getElementById('import73').open=true;document.getElementById('confirmAmount73').focus()",true)}
}
async function archiveCMU72(){
 const el=$('quote72'),seq=++quoteRequest72;try{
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
 const cheapest=q.options[0].pay
 const rows=q.options.map(x=>[L(...methods73[x.method]),money(x.pay),x.fee===null?L('Undisclosed','未列明'):money(x.fee),money(q.net),money(x.pay-cheapest),(x.pay/q.net).toFixed(5)])
 const time=t=>esc(new Date(t).toLocaleString(cn7?'zh-CN':'en-GB'))
 panel.innerHTML='<h3>'+L('Imported Flywire quotes','已导入的 Flywire 报价')+'</h3><p>'+L('Verified ','核对时间 ')+time(q.observed)+' · '+(q.until?(Date.now()>=q.until?L('Expired ','已过期 '):L('Valid until ','有效至 '))+time(q.until):L('Expiry undisclosed. Recheck before paying.','官网有效期未录入，付款前请重新核价。'))+'</p>'+table5([L('Method','渠道'),L('Total CNY','总支出 CNY'),L('Included fee CNY','其中手续费 CNY'),L('Expected at CMU USD','学校预计到账 USD'),L('Above lowest CNY','比最低价多付 CNY'),L('All-in CNY/USD','综合汇率 CNY/USD')],rows)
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
