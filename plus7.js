async function key7(password,salt){
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal7(raw,password){
 const h=crypto.getRandomValues(new Uint8Array(32));h.set([83,82,55,33])
 const body=await crypto.subtle.encrypt({name:'AES-GCM',iv:h.slice(20),additionalData:h},await key7(password,h.slice(4,20)),raw)
 const out=new Uint8Array(32+body.byteLength);out.set(h);out.set(new Uint8Array(body),32);return out
}
async function open7(b,password){
 try{return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(20,32),additionalData:b.slice(0,32)},await key7(password,b.slice(4,20)),b.slice(32)))}
 catch{throw Error('Wrong passphrase or damaged receipt.')}
}
function type7(b){
 for(const [sig,m] of [[[37,80,68,70,45],'application/pdf'],[[137,80,78,71,13,10,26,10],'image/png'],[[255,216,255],'image/jpeg']])if(sig.every((v,i)=>b[i]===v))return m
 throw Error('Expected PDF, PNG or JPEG')
}
function ask7(create){
 return new Promise((resolve,reject)=>{
 const d=$('modal6');d.innerHTML='<form><h2>Receipt passphrase / 回执口令</h2><p>Use 12+ characters. No recovery. 请单独保存口令，遗失无法恢复。</p><input aria-label="Passphrase" type="password" required minlength="12" autocomplete="new-password">'+(create?'<input aria-label="Repeat passphrase" type="password" required placeholder="Repeat / 再次输入" autocomplete="new-password">':'')+'<button>Continue / 继续</button> <button type="button" onclick="this.closest(\'dialog\').close()">Cancel</button></form>'
 d.onclose=()=>{d.replaceChildren();d.onclose=null;reject(Error('Cancelled'))}
 d.firstChild.onsubmit=e=>{e.preventDefault();const [a,b]=d.querySelectorAll('input');if(b&&a.value!==b.value){b.value='';b.placeholder='Mismatch · repeat';return}resolve(a.value);d.close()};d.showModal()
 })
}
function vol7(r){
 if(r.length<3)return '<p>Need three observations for volatility.</p>'
 const x=r.slice(1).map((v,i)=>Math.log(v/r[i])),avg=x.reduce((a,b)=>a+b,0)/x.length
 const sd=Math.sqrt(x.reduce((a,b)=>a+(b-avg)**2,0)/(x.length-1))
 return '<div class="summary61">区间变化 / Change '+((r.at(-1)/r[0]-1)*100).toFixed(2)+'% · 波动 / Sample log volatility '+(100*sd).toFixed(3)+'% per observation · irregular intervals possible</div>'
}
function stress7(amount,rate,fee,budget,n,shock){
 const rows=Array.from({length:n},(_,i)=>{
 const units=(Math.floor(Math.round(amount*100)/n)+(i<Math.round(amount*100)%n?1:0))/100
 const price=rate*(1+shock/100*(n===1?0:i/(n-1)))
 return {units,price,cost:Math.round(units*price*100)+Math.round(fee*100)}
 })
 const total=rows.reduce((a,r)=>a+r.cost,0)
 return {rows,total,left:Math.round(budget*100)-total,delta:total-Math.round(amount*rate*100)-Math.round(fee*100)}
}
const zh7={home:'总览',portfolio:'缴费任务',ledger:'到账与对账',markets:'汇率行情',compare:'渠道比价',rates:'报价管理',portals:'支付平台',team:'家庭审批',schools:'学校模板',alerts:'提醒',links:'外部连接',admin:'系统管理',budgets:'家庭预算',lab:'情景分析',calendar:'日历',folder:'收款资料',vault:'加密保险箱',guide:'办理指南',insight7:'分批购汇与报告',security7:'安全中心'}
const en7={...titles6,insight7:'FX stress & report',security7:'Account security'}
for(const [k,g] of [['insight7',1],['security7',3]]){pages[k]=en7[k];groups6[g][1].unshift([k,en7[k],g===1?'M3 20V4M3 20H21M6 15l5-7 4 4 6-8':'M12 2L3 6v6q1 7 9 10 8-3 9-10V6zM8 12l3 3 5-6'])}
let cn7=localStorage.getItem('lang7')==='zh'
function language7(toggle=false){
 if(toggle){cn7=!cn7;localStorage.setItem('lang7',cn7?'zh':'en')}
 document.documentElement.lang=cn7?'zh-CN':'en'
 for(const k in en7)titles6[k]=cn7&&zh7[k]?zh7[k]:en7[k]
 for(const g of groups6)for(const item of g[1])item[1]=titles6[item[0]]
 if(toggle&&typeof ready!=="undefined"&&ready){chrome6();if(page==="links")panel.innerHTML=connections();if(page==="portals"){const amount=$('usd72')?.value;const old=$('banks72')?.closest('section');if(old){old.outerHTML=chinaPanel72();if(amount)$('usd72').value=amount;updateChina72()}}}
 if(toggle)repaint71()
}
language7()
document.querySelector('header').insertAdjacentHTML('beforeend','<button onclick="language7(true)">中文 / EN</button>')
async function security7(revoke=false){
 panel.innerHTML='<p>Loading…</p>'
 try{const j=await request(revoke?'endOthers':'security');if(page!=='security7'||!ready)return
 panel.innerHTML=mini('Account security · 账户安全','<strong>'+j.count+' active sessions</strong><p>New receipts use AES-256-GCM. Keep your passphrase separately. Tasks, audit events and metadata remain readable locally.</p>'+button5('Sign out other sessions · 注销其他会话','security7(true)')+button5('Enable browser alerts · 开启通知','enableAlerts()',true))+mini('Recent activity · 最近操作',table5(['UTC','Action'],j.events.map(x=>[esc(x.created),esc(x.action)])))}
 catch(e){if(page==='security7')panel.textContent=e.message}
}
function demo7(){
 if(book.list.length>=100)return notify('Task limit reached')
 book.list.push({name:'DEMO · Northlake tuition',data:{...clone(defaults),today:today5(),due:iso(new Date(Date.now()+35*86400000)),ccy:'USD',advanced:false,examples:true}})
 loadTask(book.list.length-1);save();go('home')
}
function lab7(){
 const v=snapshot?.v
 return mini('FX stress test · 分批购汇模拟',button5('Add fictional demo · 新增演示任务','demo7()')+'<p>Illustration only. Rates move linearly from the initial rate to the final shock. One purchase uses today’s input. Each purchase incurs the same fixed fee. Verify limits separately. 示例参数可修改，未计入未知扣费。</p><div class="grid61" oninput="calc7()">'+[['Foreign amount · '+currency(),v?v.net/100:10000],['Initial CNY rate · 初始汇率',v?((v.cost-v.fees)/v.net).toFixed(6):1],['Fee per purchase · 每笔人民币费用',v?Number((v.fees/100/v.rows.length).toFixed(2)):0],['Budget CNY · 预算',s.b||175000],['Purchases · 批次 1–12',3],['Final change % · 最终涨跌',5]].map(([l,x],i)=>'<label>'+l+'<input id="param7'+i+'" type="number" step="any" value="'+x+'"></label>').join('')+'</div><div id="report7"></div>'+button5('Print / Save PDF · 导出决策报告','print()'))
}
function calc7(){
 const p=Array.from({length:6},(_,i)=>val('param7'+i)),[a,r,f,b,n,h]=p.map(Number),el=$('report7')
 if(p.includes('')||![a,r,f,b,n,h].every(Number.isFinite)||a<n/100||a>1e7||r<=0||r>1000||f<0||f>1e6||b<0||b>1e10||n<1||n>12||!Number.isInteger(n)||Math.abs(h)>90||[a,f,b].some(x=>Math.abs(x*100-Math.round(x*100))>1e-5)){el.textContent='Check inputs. Use cents, 1–12 purchases and ±90% maximum change.';return}
 const t=stress7(a,r,f,b,n,h),v=snapshot?.v
 el.innerHTML='<h2>StudyRemit · Decision report / 决策报告</h2><p>'+esc(book.list[book.id].name)+' · '+today5()+' · due '+esc(s.due)+' · Simulation only</p><p>'+currency()+' '+a+' · initial '+r+' · fee ¥'+f+' each · budget ¥'+b+' · final change '+h+'%</p><div class="tiles">'+tile('Scenario total','¥'+money(t.total),'模拟总支出')+tile('Budget remaining','¥'+money(t.left),t.left<0?'Shortfall · 超预算':'Within budget')+tile('Difference vs buying now','¥'+money(t.delta),'Positive means more expensive')+'</div>'+table5(['Batch',currency(),'CNY rate','Cost CNY'],t.rows.map((x,i)=>[i+1,x.units.toFixed(2),x.price.toFixed(5),money(x.cost)]))+'<h3>Budget sensitivity · 预算压力</h3>'+[-10,-5,0,5,10].map(z=>{const q=stress7(a,r,f,b,n,z);return '<div class="bar7">'+z+'% · ¥'+money(q.total)+' · '+(q.left<0?'Shortfall':'Remaining')+' ¥'+money(Math.abs(q.left))+'<i style="width:'+Math.min(100,100*q.total/Math.max(1,b*100))+'%;background:'+(q.left<0?'#d37b42':'#119d90')+'"></i></div>'}).join('')+'<h3>Original payment plan · 原方案独立对照</h3>'+(v?decisionRows6(snapshot.ok,0,'cost'):'No eligible quote. Inputs are illustrative.')+'<p>Linear scenarios are not forecasts. Confirm fees, eligibility and school credit independently.</p>'
}
function feeAlerts7(feeds){
 for(const [name,f] of Object.entries(feeds)){
  if(!(name.startsWith('Fee ')||['Stripe HK merchant','Airwallex HK business'].includes(name))||!freshFeed(f)||!f.data)continue
  const k='tariff7:'+name,now=JSON.stringify(f.data),old=localStorage.getItem(k)
  localStorage.setItem(k,now)
  if(old&&old!==now){
   const msg=name+' · Tariff changed. Recheck your quote. 公开费率已变化，请重新核对。'
   notify(msg)
   if(sessionStorage.getItem('srNotify')==='yes'&&window.Notification?.permission==='granted')new Notification('StudyRemit',{body:msg})
  }
 }
}
