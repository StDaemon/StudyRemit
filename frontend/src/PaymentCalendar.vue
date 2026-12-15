<script setup>
import { computed, ref } from 'vue'
import Icon from './Icon.vue'
import PageTurner from './PageTurner.vue'
import ViewTabs from './ViewTabs.vue'
import { usePages, usePageSize } from './pagination.mjs'
import { money } from './routes.mjs'

const props = defineProps({model:Object,actions:Object})
const t = (zh,en)=>props.model.zh?zh:en
const tab = ref('month')
const schedule = computed(()=>props.model.schedule)
const anchor = computed(()=>(schedule.value?.start || props.model.task.due || props.model.today).slice(0,7))
const offset = ref(0)
const month = computed(()=>{
  const date = new Date(anchor.value+'-01T00:00Z')
  date.setUTCMonth(date.getUTCMonth()+offset.value)
  return date.toISOString().slice(0,7)
})
const weekdays = computed(()=>props.model.zh ? ['一','二','三','四','五','六','日'] : ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'])
const rows = computed(()=>schedule.value?.rows || [])
const size = usePageSize({mobile:3,compact:5,desktop:6,large:8})
const {page,pages,visible} = usePages(rows,size)
const days = computed(()=>{
  const events = new Map()
  function add(date,label,kind=''){
    if(!date?.startsWith(month.value))return
    if(!events.has(date))events.set(date,[])
    events.get(date).push({label,kind})
  }
  const plan=schedule.value
  add(plan.due,t('截止','Due'),'due')
  add(plan.prepare,t('准备','Prep'))
  plan.closures.forEach(date=>add(date,t('休业','Closed')))
  plan.rows.forEach((row,index)=>{
    add(row.date,t('汇出','Send')+' '+(index+1),'send')
    add(row.credit,t('入账','Credit')+' '+(index+1),'credit')
  })
  const date=new Date(month.value+'-01T00:00Z')
  const start=(date.getUTCDay()+6)%7
  const result=[]
  while(date.toISOString().startsWith(month.value)){
    const iso=date.toISOString().slice(0,10)
    result.push({date:iso,num:date.getUTCDate(),events:events.get(iso)||[]})
    date.setUTCDate(date.getUTCDate()+1)
  }
  return {start,result}
})
</script>

<template>
  <div v-if="!schedule" class="empty">
    <h2>{{ t('暂无汇款日程','No scheduled transfers') }}</h2>
    <button class="primary" @click="actions.go('compare')">{{ t('渠道比价','Compare routes') }}</button>
  </div>
  <div v-else class="calendar">
    <div class="line">
      <ViewTabs v-model="tab" :label="model.title" panel="calendar-panel"
        :items="[{id:'month',label:t('月历','Month')},{id:'transfers',label:t('汇款日程','Transfers')}]"/>
      <div v-if="tab==='month'" class="page-turner">
        <button id="previousMonth" :aria-label="t('上个月','Previous month')" @click="offset--"><Icon name="previousPage"/></button>
        <span aria-live="polite">{{ month }}</span>
        <button id="nextMonth" :aria-label="t('下个月','Next month')" @click="offset++"><Icon name="nextPage"/></button>
      </div>
      <div v-else class="action-row">
        <button @click="actions.downloadPlan(true)">{{ t('导出 ICS','Export ICS') }}</button>
        <button @click="actions.downloadPlan(false)">{{ t('导出 CSV','Export CSV') }}</button>
      </div>
    </div>
    <div id="calendar-panel" role="tabpanel" :aria-label="tab==='month'?t('月历','Month'):t('汇款日程','Transfers')">
      <div v-if="tab==='month'" class="month">
        <small v-for="name in weekdays" :key="name">{{ name }}</small>
        <div v-for="({date,num,events},index) in days.result" :key="date" :style="!index?{gridColumnStart:1+days.start}:null" class="day">
          <time :datetime="date" :class="{marked:events.length}">{{ num }}</time>
          <span v-for="(event,i) in events" :key="i" :class="event.kind">{{ event.label }}</span>
        </div>
      </div>
      <div v-else id="calendar-transfers">
        <p class="muted">{{ schedule.route }} · {{ schedule.ccy }}</p>
        <article v-for="(row,i) in visible" :key="(page-1)*size+i" class="line">
          <b>{{ t('汇款','Transfer') }} {{ (page-1)*size+i+1 }}</b>
          <span>{{ t('汇出','Send') }} {{ row.date }} → {{ t('入账','Credit') }} {{ row.credit || '—' }}</span>
          <strong>¥{{ money(row.pay) }}</strong>
          <span>{{ Number.isFinite(row.gross)?t('汇出','Gross'):t('净到账','Net') }} {{ schedule.ccy }} {{ money(row.gross??row.net) }}</span>
        </article>
        <PageTurner v-model="page" :pages="pages" :zh="model.zh"/>
      </div>
    </div>
  </div>
</template>
<style scoped>
.calendar { container-type: inline-size; }
.page-turner span { color: var(--ink); font-weight: 600; min-inline-size: 64px; }
.month {
  display: grid; grid-template-columns: repeat(7,minmax(0,1fr)); gap: 8px;
  margin-top: 24px; text-align: center; font-size: 14px;
}
.day { min-height: 72px; }
.day time { display: inline-grid; place-items: center; width: 32px; height: 32px; border-radius: 12px; }
.marked { background: var(--surface); font-weight: 600; }
.day span { display: block; color: var(--muted); }
.day .credit { color: var(--accent-ink); font-weight: 600; }
.day .due { color: var(--ink); font-weight: 600; }
.day:has(.credit) time { background: var(--accent-soft); color: var(--accent-ink); }
.day:has(.due) time { background: var(--ink); color: var(--paper); }
#calendar-transfers { margin-top: 24px; }
article.line { display: grid; grid-template-columns: 1fr 2fr 1fr 1.5fr; padding-block: 16px; }
article.line > :nth-child(n+3) { text-align: end; }
@media(max-height:780px){.day { min-height: 60px; }}
@container(max-width:740px){
  .month { gap: 12px 0; }
  .day { min-height: 56px; }
  .day span { line-height: 1.4; overflow-wrap: anywhere; }
  article.line { grid-template-columns: 1fr auto; gap: 8px; font-size: 14px; }
  article.line b { grid-area: 1/1; }
  article.line strong { grid-area: 1/2; }
  article.line > span { grid-column: 1/-1; text-align: start !important; }
  .action-row { gap: 4px; }
  .action-row button { padding-inline: 8px; }
}
@container(max-width:360px){
  .page-turner { gap: 4px; }
  .page-turner button { min-width: 36px; padding: 4px; }
}
</style>
