const $=id=>document.getElementById(id),money=x=>(x/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
let s={today:'2026-12-08',due:'2026-12-18',amount:24000,paid:0,b:175000,single:10000,daily:8000,post:2,pad:1,h:'',split:true,a0:true,a1:true,a2:true,wire:'',budget:false,cut:false,checks:[]}
const defaults=JSON.parse(JSON.stringify(s));let snapshot=null,calculationError=''
function save(){window.syncPortfolio?.()}
let fields={schoolKey:'School or recipient',budget:'Set a CNY budget',amount:'Invoice amount · USD',paid:'Amount already credited · USD',b:'Budget · CNY',today:'Simulation date',due:'Credit deadline',single:'Per-transfer limit · USD',daily:'Daily limit · USD',split:'Multiple transfers permitted',cut:'Bank cutoff has passed',post:'School posting time · business days',pad:'Buffer · business days',h:'Closure dates · YYYY-MM-DD, separated by commas',a0:'Accept Campus Direct',a1:'Accept Express Education',a2:'Accept International Wire',wire:'Wire deduction per transfer · USD (blank if unknown)'}
function setPaymentRecipient(value){
 const name=value.trim()
 if(name!==s.schoolKey){
  const school=allSchools6().find(x=>x.name===name&&x.currency===currency())
  Object.assign(s,{schoolKey:name,schoolURL:school?.url||'',pattern:school?.pattern||'',pick:'',checks:[],
   schoolId:'',campusId:'',programId:'',programName:''})
 }
}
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
 calculationError=''
 try{
 function num(k){if(!/^\d{1,7}(\.\d{1,2})?$/.test(s[k]))throw Error('Check '+fields[k]+'. Use up to two decimals.');return Math.round(Number(s[k])*100)}
 let h=s.h.split(',').map(x=>x.trim()).filter(Boolean)
 for(let d of [s.today,s.due,...h])if(!/^20\d\d-\d\d-\d\d$/.test(d)||iso(new Date(d))!==d)throw Error('Enter valid dates in 2000–2099.')
 let amount=s.budget?num('b'):num('amount')-num('paid')
 if(amount<=0)throw Error(!s.budget&&Number(s.amount)>0?'Invoice covered. Check final posting and any overpayment in Settlement.':'Enter a positive invoice or budget to start planning.')
 for(let k of ['post','pad'])if(num(k)%100||+s[k]>60)throw Error('Posting and buffer must be whole days from 0 to 60.')
 let p={...s,h,amount,single:num('single'),daily:num('daily'),post:+s.post,pad:+s.pad}
 if(s.advanced){renderAdvanced(p);window.refreshStudio?.();return}
 let all=quotes.map((q,i)=>solve({...p,accept:s['a'+i]},i===2&&s.wire!==''?{...q,d:num('wire')}:q))
 let ok=all.filter(x=>x.rows&&!x.late).sort((a,b)=>s.budget?b.net-a.net:a.cost-b.cost)
 let best=ok[0],v=ok.find(x=>x.q.name===s.pick)||best
 if(s.today<'2026-12-08')throw Error('Snapshot unavailable before 8 December 2026.')
 snapshot={p,all,ok,best,v}
 }catch(e){calculationError=e.message}window.refreshStudio?.()
}
render()
