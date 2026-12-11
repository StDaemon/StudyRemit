const $=id=>document.getElementById(id),money=x=>(x/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
let s={today:'2026-12-08',due:'2026-12-18',amount:24000,paid:0,b:175000,single:10000,daily:8000,post:2,pad:1,h:'',split:true,a0:true,a1:true,a2:true,wire:'',budget:false,cut:false,checks:[]}
const defaults=JSON.parse(JSON.stringify(s));let snapshot=null;
function save(){window.syncPortfolio?.()}
let fields={budget:'Fixed CNY budget instead of tuition',amount:'Invoice · USD',paid:'Already credited · USD',b:'Available budget · CNY',today:'Simulation date',due:'Credit deadline',single:'Per transfer · gross USD',daily:'Per day · gross USD',split:'Multiple transfers permitted',cut:'Today’s bank cutoff has passed',post:'Recipient posting · weekdays',pad:'Safety buffer · weekdays',h:'Closures · YYYY-MM-DD, comma separated',a0:'Accept Campus Direct',a1:'Accept Express Education',a2:'Accept International Wire',wire:'Wire deduction · USD per transfer (blank = unknown)'}
for(let [k,l] of Object.entries(fields)){
 let el=document.createElement('input'),lab=document.createElement('label'),flag=typeof s[k]==='boolean'
 el.type=flag?'checkbox':['today','due'].includes(k)?'date':k==='h'?'text':'number'
 el.step='0.01';el.value=s[k];el.checked=!!s[k];lab.append(...flag?[el,l]:[l,el]);lab.id='l'+k;$('inputs').append(lab)
 el.oninput=()=>{s[k]=flag?el.checked:el.value;s.pick='';s.checks=[];render()}
}
$('inputs').onsubmit=e=>e.preventDefault()
$('refcode').value=s.ref||$('refcode').value
$('refcode').oninput=()=>{s.ref=$('refcode').value;$('verified').checked=false;$('msg').textContent='';save()}
$('copy').onclick=async()=>{let e=$('refcode');if(!$('verified').checked||!e.value.trim())return $('msg').textContent='Verify a nonempty reference first';try{await navigator.clipboard.writeText(e.value);$('msg').textContent='Copied'}catch{e.select();$('msg').textContent='Press Ctrl/Cmd + C'}}
function checklist(){
 let names=['Prepare ID and enrolment evidence','Bring invoice and proof of funds','Verify bank details, fees and payment reference','Record submission and retain receipt','Confirm full credit in recipient portal']
 $('tasks').innerHTML=names.map((n,i)=>'<label><input type=checkbox '+(s.checks[i]?'checked':'')+'>'+n+'</label>').join('')
 Array.from($('tasks').querySelectorAll('input')).forEach((e,i)=>e.onchange=()=>{s.checks[i]=e.checked;checklist();save()})
 $('bar').value=s.checks.filter(Boolean).length/5;$('status').textContent=s.checks[4]?'Credit marked confirmed by user':'Pending recipient confirmation'
}
function render(){
 snapshot=null;checklist();save()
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
 let html='<section class="hero"><div class="tag">STUDYREMIT　 /　 '+s.today+'</div><h1>'+(best?(s.budget?'USD '+money(best.net)+' net':'CNY '+money(best.cost)+' total'):'No eligible route')+'</h1>'+(best?best.q.name+' · '+(s.budget?'Highest modeled delivery':'Lowest eligible cost for USD '+money(amount))+(ok[1]?' · '+(s.budget?'USD '+money(best.net-ok[1].net)+' more':'CNY '+money(ok[1].cost-best.cost)+' less')+' than runner-up':''):'Check permission, limits and timing. Contact the bank or request an extension.')+'</section><section><h2>02　Compare routes</h2><p>Fictional quotes · 8–11 Dec 2026 inclusive. Rates held constant for illustration. Recheck before each transfer. No funds move.</p>'
 if(s.today<'2026-12-08')throw Error('Snapshot unavailable before 8 December 2026.')
 for(let x of [...ok,...all.filter(a=>!ok.includes(a))]){
 let q=x.q
 html+='<article class="'+(v===x?'active':'')+'"><div class="line"><b>'+q.name+'</b>'+(x.rows?'<strong>¥'+money(x.cost)+'</strong>':'')+'</div>'+q.r/10000+' CNY/USD · ¥'+money(q.f)+' fee · USD '+(q.d===null?'unknown':money(q.d))+' deducted per transfer · '+q.t+' transit weekdays'
 if(x.rows)html+='<p>Net USD '+money(x.net)+' · '+x.rows.length+' transfers · fees ¥'+money(x.fees)+' included · start by '+x.start+(s.budget?' · unused ¥'+money(x.left):'')+'</p>'
 html+=ok.includes(x)?'<button data-route="'+q.name+'">'+(x===v?'Selected':'View plan')+'</button> '+(x===best?'Recommended':''):'<p class="warn">'+(x.reason||'Too late to start')+'</p>'
 html+='</article>'
 }
 html+='</section>'
 if(v)html+='<section><h2>03　'+v.q.name+' / latest schedule</h2><p>Prepare by '+shift(v.start,-1,h)+' · first transfer '+v.start+' · deadline '+s.due+'</p><div class="scroll"><table><tr><th>Send</th><th>Gross USD</th><th>Pay CNY</th><th>Arrival</th><th>Credit</th></tr>'+v.rows.map(a=>'<tr><td>'+a.date+'</td><td>'+money(a.gross)+'</td><td>'+money(a.pay)+'</td><td>'+a.arrive+'</td><td>'+a.credit+'</td></tr>').join('')+'</table></div><p>Allow '+p.post+' posting and '+p.pad+' buffer weekdays. Weekends and entered closures excluded. Estimates only.</p></section>'
 snapshot={p,all,ok,best,v};out.innerHTML=html;out.querySelectorAll('button').forEach(e=>e.onclick=()=>{s.pick=e.dataset.route;s.checks=[];render()})
 }catch(e){out.textContent=e.message}window.refreshStudio?.()
}
render()
