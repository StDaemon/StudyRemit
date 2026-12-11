// Presentation-only dictionary. Keep form values and import/export schemas stable.
const preferred71 = {
 'Sign in':'登录','Sign in →':'登录 →','Create account':'注册账户','Create account →':'注册账户 →','Back to sign in':'返回登录','Username':'用户名','Password':'密码','At least 10 characters':'至少 10 个字符','e.g. student01':'例如 student01',
 'Make every':'让每笔','tuition payment':'学费支付','accountable.':'都有据可查。','INTERNATIONAL EDUCATION':'国际教育','SECURE SIGN-IN':'账户登录','LOCAL DEMO':'本机演示','Workspace':'工作区','Rates & planning':'汇率与规划','People & records':'协作与资料','Settings':'设置','New payment':'新建缴费','Sign out':'退出登录','Export my data':'导出我的数据','Open':'打开','Review':'核对','Overview':'总览','Historical rates from':'历史汇率范围','to':'至','above':'高于','below':'低于',
 'Decision report':'决策报告','Foreign amount':'外币金额','Initial CNY rate':'初始汇率','Fee per purchase':'每批手续费','Budget CNY':'人民币预算','Purchases':'购汇批次','Final change %':'最终汇率变动（%）','Scenario total':'模拟总支出','Budget remaining':'预算余额','Difference vs buying now':'与一次购汇的支出差额','Positive means more expensive':'正值表示分批购汇支出更高','Within budget':'预算充足','Original payment plan':'原缴费方案','Batch':'批次','CNY rate':'人民币汇率','Cost CNY':'人民币支出','Budget sensitivity':'预算压力','Initial':'初始值','initial':'初始汇率','fee':'费用','each':'每批','budget':'预算','final change':'最终变动','due':'截止日期','Simulation only':'仅供模拟','Shortfall':'缺口','Remaining':'余额','Lowest effective cost':'单位成本最低','Earliest credit':'最早到账','Lowest modeled unit cost':'预计单位成本最低','Lowest unit cost':'单位成本最低','Rank by':'排序方式','Arrival cushion':'提前到账天数','calendar days':'个自然日','active sessions':'个有效会话','Eligible routes':'可用渠道','Route decision':'渠道比较','days to spare':'天余量','to spare':'余量','Credit deadline':'到账截止日','Prepare documents':'准备材料','Verify credit':'核实到账','Transfer':'汇款','Expected credit':'预计到账','ON SCHEDULE':'符合时间要求','SELECTED':'当前方案','START DATE PASSED':'已过启动日','CHECK TIMING':'核对到账时间','Modeled charges':'预计费用','meet timing':'个渠道符合时间要求','% premium':'% 溢价','% per observation · irregular intervals possible':'%（每个观测间隔，间隔可能不等长）',
 'Source':'来源','Published':'发布时间','Scope':'适用范围','Interval':'更新间隔','Last success':'最近成功时间','Status':'状态','Source monitor':'数据源状态','Action':'操作','Import':'导入','Fetched':'已获取','Stale':'已过期','observed':'已观测','stale':'已过期','Waiting for reference':'等待参考汇率','Retrieved':'已获取','days':'天','observations':'条观测','high':'最高','low':'最低','Payment method':'支付方式','Hong Kong merchant fees':'香港商户收单费率','Published fee':'公开费率','International cards':'国际卡附加费','Currency conversion':'货币兑换附加费','Domestic cards':'本地银行卡','Official fee schedule':'官方费率表','Charged to the Hong Kong merchant. Student charges depend on the school.':'费率适用于香港商户，学生实际承担的费用以学校规定为准。','Mauritius TT cross · indicative · fees unknown':'毛里求斯电汇交叉参考价，手续费待核实','Payment details':'缴费信息','Pending payment':'待汇款','Sent':'已汇出','Provider confirmed':'渠道已确认','Recipient posted':'收款方已入账','Above target':'超过目标','yes':'是','no':'否','Save':'保存','Cancel':'取消','Confirm':'确认','sourceAmount':'付款金额','targetAmount':'目标到账金额','Manual estimate':'手动估算','Minimum':'最低','Maximum':'最高','Account security':'账户安全','Simulation date':'模拟日期','Data source':'数据来源','Spring tuition':'春季学费','Bank':'银行','Bank sell rates':'银行卖出价','Published wire tariffs':'公开电汇费率','Independent references':'独立参考汇率','Inspect observation':'查看观测值','Historical rates':'历史汇率','Print / Save PDF':'打印或保存 PDF','Add fictional demo':'添加演示任务','History & target alerts':'历史汇率与目标提醒','Hong Kong':'香港','Day':'日期','Rate':'汇率','Fee':'手续费','Credit':'到账','Deadline':'截止日期','Eligible':'符合条件','Account':'账户'
}
Object.assign(messages71,preferred71)
const english71=new Map()
for(const raw of Object.keys(messages71)){
 if(!/[\u3400-\u9fff]/.test(raw))continue
 const parts=raw.match(/^(.+?)\s+(?:·|\/)\s+([\u3400-\u9fff].*)$/)
 if(parts&&!/[\u3400-\u9fff]/.test(parts[1])){english71.set(raw,parts[1]);messages71[raw]=parts[2]}
}
english71.set('模拟总支出','Estimated spending')
english71.set('Illustration only. Rates move linearly from the initial rate to the final shock. One purchase uses today’s input. Each purchase incurs the same fixed fee. Verify limits separately. 示例参数可修改，未计入未知扣费。','Rates change linearly across purchases. Each purchase incurs the specified fixed fee. Verify limits and unknown charges separately.')
messages71[[...english71.keys()].at(-1)]='汇率按批次线性变动，每批收取指定手续费。请单独核对额度和未知扣费。'
english71.set('区间变化 / Change','Period change')
messages71['区间变化 / Change']='区间变化'
english71.set('% · 波动 / Sample log volatility','% · Sample log volatility')
messages71['% · 波动 / Sample log volatility']='% · 对数收益波动率'
english71.set('StudyRemit · Decision report / 决策报告','StudyRemit · Decision report')
messages71['StudyRemit · Decision report / 决策报告']='StudyRemit · 决策报告'
english71.set('Repeat / 再次输入','Repeat passphrase')
english71.set('Mismatch · repeat','Passphrases differ. Enter again.')
messages71['Use 12+ characters. No recovery. 请单独保存口令，遗失无法恢复。']='请使用至少 12 个字符，并单独保存口令。口令遗失后无法恢复。'
english71.set('Use 12+ characters. No recovery. 请单独保存口令，遗失无法恢复。','Use at least 12 characters and keep the passphrase separately. Lost passphrases cannot be recovered.')
for(const [en,zh] of Object.entries({...messages71})){
 if(!en.includes('USD'))continue
 for(const code of ['EUR','GBP','SGD','HKD','CAD','AUD']){const key=en.replaceAll('USD',code);messages71[key]??=zh.replaceAll('USD',code).replaceAll('美元',code)}
}
const regex71=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const terms71=Object.keys(messages71).filter(k=>!/^[-/:#]|^\d{4}-|^on\w+=/.test(k)&&/[a-zA-Z]/.test(k)).sort((a,b)=>b.length-a.length)
const pattern71=new RegExp('(?<![a-zA-Z])(?:'+terms71.map(regex71).join('|')+')(?![a-zA-Z])','g')
function local71(text,zh=cn7){
 if(typeof text!=='string'||!text.trim()||text==='中文 / EN')return text
 if(zh && /^https?:/.test(text.trim()))return text
 if(!zh){for(const [raw,en] of english71)if(text.includes(raw))text=text.replaceAll(raw,en);return text}
 if(Object.hasOwn(messages71,text.trim()))return text.replace(text.trim(),()=>messages71[text.trim()])
 return text.replace(pattern71,k=>messages71[k])
}
const original71=new WeakMap()
function present71(node,key,raw,set){
 const slots=original71.get(node)||{},prior=slots[key]
 if(!prior||prior.shown!==raw)slots[key]={source:raw}
 const item=slots[key];item.shown=local71(item.source)
 if(raw!==item.shown)set(item.shown)
 original71.set(node,slots)
}
function paint71(root){
 if(root.nodeType===3){
  let el=root.parentElement
  if(!el||el.closest('script,style,textarea,[data-verbatim]')||!root.data.trim())return
  if(el.tagName==='OPTION'&&!el.hasAttribute('value'))el.setAttribute('value',root.data)
  if(typeof book!=='undefined'&&book.list.some(t=>t.name===root.data.trim()))return
  present71(root,'text',root.data,v=>{root.data=v});return
 }
 if(root.nodeType!==1||root.matches('script,style,textarea,[data-verbatim]'))return
 for(const attr of ['aria-label','title','placeholder'])if(root.hasAttribute(attr))present71(root,attr,root.getAttribute(attr),v=>root.setAttribute(attr,v))
 for(const child of root.childNodes)paint71(child)
}
function repaint71(){paint71(document.body)}
function observe71(){
 new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='childList')for(const child of r.addedNodes)paint71(child)
   else paint71(r.target)
  }
 }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title']})
 repaint71()
}
document.querySelector('#auth').insertAdjacentHTML('afterbegin','<button type="button" class="soft" onclick="language7(true)">中文 / EN</button>')
window.addEventListener('beforeprint',repaint71)
observe71()
// Native confirmation dialogs are outside the DOM.
const confirm71=window.confirm.bind(window)
window.confirm=text=>confirm71(local71(text))
