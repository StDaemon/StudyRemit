const $=id=>document.getElementById(id),money=x=>(x/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
let s={today:'2026-12-08',due:'2026-12-18',amount:24000,paid:0,b:175000,single:10000,daily:8000,post:2,pad:1,h:'',split:true,a0:true,a1:true,a2:true,wire:'',budget:false,cut:false,checks:[]}
const defaults=JSON.parse(JSON.stringify(s));let snapshot=null;
function save(){window.syncPortfolio?.()}
let fields={schoolKey:'School or recipient',budget:'Set a CNY budget',amount:'Invoice amount · USD',paid:'Amount already credited · USD',b:'Budget · CNY',today:'Simulation date',due:'Credit deadline',single:'Per-transfer limit · USD',daily:'Daily limit · USD',split:'Multiple transfers permitted',cut:'Bank cutoff has passed',post:'School posting time · business days',pad:'Buffer · business days',h:'Closure dates · YYYY-MM-DD, separated by commas',a0:'Accept Campus Direct',a1:'Accept Express Education',a2:'Accept International Wire',wire:'Wire deduction per transfer · USD (blank if unknown)'}
const businessDays=n=>n+' business '+(n===1?'day':'days')
const paymentFields=document.createElement('div')
paymentFields.className='formgrid'
const paymentFlags=document.createElement('div')
paymentFlags.className='action-row form-flags'
const planningDetails=document.createElement('div')
planningDetails.innerHTML='<details class="workspace-details"><summary>Dates and calculation options</summary><div class="details-content"><div class="formgrid"></div><div class="action-row form-flags"></div></div></details>'
$('inputs').append(paymentFields,paymentFlags,planningDetails.firstChild)
const planningFields=$('inputs').querySelector('.details-content')
for(let [k,l] of Object.entries(fields)){
 let el=document.createElement('input'),lab=document.createElement('label'),flag=typeof s[k]==='boolean'
 el.type=flag?'checkbox':['today','due'].includes(k)?'date':['h','schoolKey'].includes(k)?'text':'number'
 el.step='0.01';el.value=s[k]??'';el.checked=!!s[k];lab.append(...flag?[el,l]:[l,el]);lab.id='l'+k
 const mainField=['schoolKey','budget','amount','paid','b','due','single','daily','split'].includes(k)
 const group=mainField?(flag?paymentFlags:paymentFields):(flag?planningFields.lastElementChild:planningFields.firstElementChild)
 group.append(lab)
 if(k==='schoolKey'){
  el.maxLength=120
  el.onchange=()=>{setPaymentRecipient(el.value);render()}
 }else el.oninput=()=>{s[k]=flag?el.checked:el.value;s.pick='';s.checks=[];render()}
}
function setPaymentRecipient(value){
 const name=value.trim()
 if(name!==s.schoolKey){
  const school=allSchools6().find(x=>x.name===name&&x.currency===currency())
  Object.assign(s,{schoolKey:name,schoolURL:school?.url||'',pattern:school?.pattern||'',pick:'',checks:[]})
 }
 $('lschoolKey').querySelector('input').value=name
}
$('inputs').onsubmit=e=>e.preventDefault()
$('refcode').value=s.ref||$('refcode').value
$('refcode').oninput=()=>{s.ref=$('refcode').value;$('verified').checked=false;$('msg').textContent='';save()}
$('copy').onclick=async()=>{let e=$('refcode');if(!$('verified').checked||!e.value.trim())return $('msg').textContent='Verify the payment reference first.';try{await navigator.clipboard.writeText(e.value);$('msg').textContent='Copied'}catch{e.select();$('msg').textContent='Press Ctrl or Command + C to copy.'}}
function checklist(){
 let names=['Prepare ID and proof of enrollment','Prepare the invoice and proof of funds','Verify bank details, fees and the payment reference','Save the transfer receipt','Confirm the full amount posted at the school']
 $('tasks').innerHTML=names.map((n,i)=>'<label><input type=checkbox '+(s.checks[i]?'checked':'')+'>'+n+'</label>').join('')
 Array.from($('tasks').querySelectorAll('input')).forEach((e,i)=>e.onchange=()=>{s.checks[i]=e.checked;checklist();save()})
 $('bar').value=s.checks.filter(Boolean).length/5;$('status').textContent=s.checks[4]?'School credit confirmed manually':'Awaiting school credit confirmation'
}
function render(){
 snapshot=null;checklist();save()
 $('lschoolKey').hidden=!s.advanced||!!s.examples
 $('ltoday').firstChild.textContent=s.advanced&&!s.examples?'Planning date':fields.today
 $('lsplit').hidden=typeof cmuTuitionTask73==='function'&&cmuTuitionTask73(s)
 for(let k of ['amount','paid','b'])$('l'+k).hidden=k==='b'?!s.budget:s.budget
 let out=$('result')
 try{
 function num(k){if(!/^\d{1,7}(\.\d{1,2})?$/.test(s[k]))throw Error('Check '+fields[k]+'. Use up to two decimals.');return Math.round(Number(s[k])*100)}
 let h=s.h.split(',').map(x=>x.trim()).filter(Boolean)
 for(let d of [s.today,s.due,...h])if(!/^20\d\d-\d\d-\d\d$/.test(d)||iso(new Date(d))!==d)throw Error('Enter valid dates in 2000–2099.')
 let amount=s.budget?num('b'):num('amount')-num('paid')
 if(amount<=0)throw Error(!s.budget&&Number(s.amount)>0?'Invoice covered. Check final posting and any overpayment in Settlement.':'Enter a positive invoice or budget to start planning.')
 for(let k of ['post','pad'])if(num(k)%100||+s[k]>60)throw Error('Posting and buffer must be whole days from 0 to 60.')
 let p={...s,h,amount,single:num('single'),daily:num('daily'),post:+s.post,pad:+s.pad}
 if(s.advanced){renderAdvanced(p,out);window.refreshStudio?.();return}
 let all=quotes.map((q,i)=>solve({...p,accept:s['a'+i]},i===2&&s.wire!==''?{...q,d:num('wire')}:q))
 let ok=all.filter(x=>x.rows&&!x.late).sort((a,b)=>s.budget?b.net-a.net:a.cost-b.cost)
 let best=ok[0],v=ok.find(x=>x.q.name===s.pick)||best
 let html='<section class="hero"><h2>'+(best?(s.budget?'Highest simulated net credit':'Lowest simulated cost'):'No eligible route')+'</h2>'+
  (best?'<strong class="key-figure">'+(s.budget?'USD '+money(best.net):'¥'+money(best.cost))+'</strong><p class="data-facts">'+esc(best.q.name)+'</p>':'')+'</section>'+
  '<section><h2>Simulated quotes</h2><p class="data-facts">8–11 Dec 2026</p>'
 if(s.today<'2026-12-08')throw Error('Snapshot unavailable before 8 December 2026.')
 for(let x of [...ok,...all.filter(a=>!ok.includes(a))]){
 let q=x.q
 html+='<article class="'+(v===x?'active':'')+'"><div class="line"><h3>'+esc(q.name)+'</h3>'+(x.rows?'<strong>¥'+money(x.cost)+'</strong>':'')+'</div>'+
  '<p class="data-facts">'+q.r/10000+' CNY/USD · Fee ¥'+money(q.f)+' · Deduction USD '+(q.d===null?'unknown':money(q.d))+' · '+businessDays(q.t)+'</p>'
 if(x.rows)html+='<p>Net credit USD '+money(x.net)+' · '+x.rows.length+' transfers · Total fees ¥'+money(x.fees)+' · Start by '+x.start+(s.budget?' · Budget remaining ¥'+money(x.left):'')+'</p>'
 html+=ok.includes(x)?(x===v?'<p class="muted">Selected</p>':'<button data-route="'+esc(q.name)+'">Select route</button>'):'<p class="warn">'+(x.reason||'Too late to start')+'</p>'
 html+='</article>'
 }
 html+='</section>'
 if(v)html+='<details id="compare-schedule" class="workspace-details"><summary>Transfer schedule</summary><div class="details-content"><p class="data-facts">'+esc(v.q.name)+' · Prepare by '+shift(v.start,-1,h)+' · Credit deadline '+s.due+'</p><div class="scroll"><table><thead><tr><th>Send date</th><th>Gross USD</th><th>Pay CNY</th><th>Estimated arrival</th><th>Estimated school credit</th></tr></thead><tbody>'+v.rows.map(a=>'<tr><td>'+a.date+'</td><td>'+money(a.gross)+'</td><td>'+money(a.pay)+'</td><td>'+a.arrive+'</td><td>'+a.credit+'</td></tr>').join('')+'</tbody></table></div><p class="data-facts">School posting '+businessDays(p.post)+' · Buffer '+businessDays(p.pad)+'</p></div></details>'
 snapshot={p,all,ok,best,v};out.innerHTML=html;out.querySelectorAll('button').forEach(e=>e.onclick=()=>{s.pick=e.dataset.route;s.checks=[];render()})
 }catch(e){out.textContent=e.message}window.refreshStudio?.()
}
render()
