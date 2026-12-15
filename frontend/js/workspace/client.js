// Boundary between the Vue client and the existing calculator, market and
// persistence services. Components consume snapshots and dispatch commands.
const isCmuTask=task=>!task.budget&&!task.examples&&(isCMU72(task)||cmuTuitionTask73(task))
let universities6=[], policies6=new Map()
function schoolPolicy(id,task){
 const policy=policies6.get(id)
 if(!policy||!task)return policy
 if(task.campusId!==policy.campusId)return
 // An invoice in a different currency needs separate confirmation.
 if(task.ccy!==policy.currency)return {...policy,channels:[],exclusive:false,reference:true}
 return policy
}
function schoolLabel(task){
 const school=universities6.find(row=>row.schoolId===task.schoolId)
 return cn7&&school?.zh ? school.zh : task.schoolKey
}
function paymentName({name,data}){
 if(!data.advanced&&name==='Spring tuition')return local71(name)
 if(cn7&&data.examples&&name==='DEMO · Northlake tuition')return '演示 · Northlake 学费'
 const zh=universities6.find(row=>row.schoolId===data.schoolId)?.zh
 const suffixes=data.budget?[' · Living expenses',' · 生活费']:[' · Tuition',' · 学费']
 const generated=[zh,data.schoolKey].filter(Boolean).some(label=>suffixes.some(suffix=>name===label.slice(0,48)+suffix))
 return generated?schoolLabel(data).slice(0,48)+suffixes[cn7?1:0]:name
}
function recentSchools(){
 const ids=book.list.map(task=>task.data.schoolId).reverse()
 return [...new Set([s.schoolId,...ids].filter(Boolean))]
}
function publishWorkspace(){
 if(!subscriber)return
 const active=sessionState==='workspace'
 document.body.classList.toggle('locked',!active)
 const ccy=currency()
 const history=marketData.feeds.History
 const series=(history?.data||[]).filter(row=>row.c===ccy)
  .sort((a,b)=>a.date.localeCompare(b.date)).slice(-30)
 const tasks=book.list.map(paymentName)
 const schedule=calendarSchedule(snapshot?.p,snapshot?.v)
 if(schedule && (s.ledger?.portalQuote || snapshot?.v?.exactPortal))schedule.route=local71(schedule.route)
 const model={
  session:sessionState,sessionMessage,username:user?.name,zh:cn7,dark:document.body.classList.contains('dark'),
  page,title:titles6[page],tasks,taskId:book.id,groups:groups6.map(([label,items,path])=>[label,items.filter(([id])=>pages[id]),path]),
  alerts:activeAlerts6().filter(alert=>!alert.opened).length,
  schools:allSchools6(),currencies,ccy,today:today5(),defaultDue:iso(new Date(Date.now()+30*86400000)),
  recentSchoolIds:recentSchools(),banks:active?bankRates(ccy):[],bankLoading:!marketReady,
  bankSources:Object.values(marketData.bankSources||{}),
  schoolLabel:schoolLabel(s),
  paymentPolicy:!s.budget && s.schoolId ? schoolPolicy(s.schoolId,s) : null,
  task:{...s},demo:!s.advanced||s.examples,cmu:isCmuTask(s),
  snapshot,invalid:local71(calculationError),series,stale:!freshFeed(history),
  schedule,progress:s.ledger?totals(s.ledger):null,
 }
 subscriber(model)
}

function createPayment(draft){
 const school=allSchools6().find(x=>draft.schoolId?x.schoolId===draft.schoolId:
  !x.schoolId&&x.name===draft.recipient&&x.currency===draft.ccy)
 const first=!book.list.length
 if(first)sessionState='workspace'
 create5(draft.name,draft.ccy,school?.url||draft.schoolURL||'',draft.recipient,school?.pattern||'',draft)
}

function confirmPlan(expected){
 // Refresh linked rates and time windows before freezing a plan. Never
 // silently accept a different provider or a new amount after review.
 render()
 if(!snapshot?.v||JSON.stringify(snapshot.v)!==JSON.stringify(expected))return false
 return startTrackingPlan()
}

window.StudyRemit={
 subscribe(callback,universities,policies){
  policies6=new Map(Object.entries(policies))
  universities6=universities.map(school=>{
   const policy=schoolPolicy(school.schoolId)
   return {...school,builtin:true,url:policy?.url||'',reference:policy?.reference}
  })
  subscriber=callback
  publishWorkspace()
  start()
 },
 actions:{
  authenticate,signOut,request,downloadPlan,createPayment,confirmPlan,enableAlerts,
  theme(){theme6();publishWorkspace()},
  language(){language7(true)},
  demo(){sessionState='workspace';demo7();go('compare')},
  go:navigateWorkspace,
  loadTask(index){resetQuoteEditor();loadTask(index)},
  isCmuTask,
  editSchool:schoolForm6,
  removeSchool(index){
   const school=allSchools6()[index]
   if(school?.id&&!school.builtin)return deleteSchool6(school.id)
  },
  saveTicket,removeTicket,
  setLimits(single,daily,pick){
   Object.assign(s,{single,daily,pick,checks:[]})
   render()
   return snapshot?.v
  },
  updatePayment({schoolKey,...changes}){
   if(schoolKey!==undefined){
    const previous=s.schoolKey
    const previousLabel=universities6.find(row=>row.schoolId===s.schoolId)?.zh
    const generated=[previous,previousLabel].filter(Boolean).some(label=>(
     s.budget?[' · 生活费',' · Living expenses']:[' · 学费',' · Tuition']
    ).some(suffix=>book.list[book.id].name===label.slice(0,48)+suffix))
    setPaymentRecipient(schoolKey)
    if(generated){
     const label=schoolLabel({...s,...changes})||schoolKey
     const budget=changes.budget??s.budget
     book.list[book.id].name=label.slice(0,48)+(budget?label72(' · Living expenses',' · 生活费'):label72(' · Tuition',' · 学费'))
    }
   }
   if(Object.keys(changes).length)Object.assign(s,changes,{pick:'',checks:[]})
   render()
  },
  editQuote(index){editQuote(index)},
  pick(key){s.pick=key;s.checks=[];render()},
  verify:verifyCMUTiming73,
  method(index){return cmuOptionLabel73(s.cmuCheckout73.options[index])},
  reason(route){return route.ticketId?route.reason:route.exactPortal?label72(...cmuPlanStatus73[route.reason]):local71(route.reason||'Too late to start')},
  safeUrl,localize:local71,
  print(){window.print()},
 },
}
