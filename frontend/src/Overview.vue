<script setup>
import { computed, ref, watch } from 'vue'
import ViewTabs from './ViewTabs.vue'
import { useNarrowScreen } from './pagination.mjs'
import Icon from './Icon.vue'
import { compareRoutes, ticketLabel, money } from './routes.mjs'

const props = defineProps({ model: Object, actions: Object })
const t = (en, zh) => props.model.zh ? zh : en
const cents = value => Math.round(Number(value) * 100)
const recipient = computed(() => props.model.task.ledger?.recipient || props.model.task)
const recipientName = computed(() => recipient.value.schoolKey === props.model.task.schoolKey
  ? props.model.schoolLabel : recipient.value.schoolKey)

const preview = computed(() => {
  const { schedule, task, snapshot, cmu } = props.model
  if (schedule || task.ledger) return
  const { pending } = compareRoutes(snapshot,task.budget)
  const selected = (pending.find(row => row.key===task.pick) || pending[0])?.route
  if (!selected) return
  const ticket = task.tickets?.find((item,i) => 'portal:'+(item.id||'legacy-'+i)===selected.ticketId)
  const name = cmu ? 'Flywire · '+props.actions.method(selected.optionIndex) : ticketLabel(ticket,props.model)
  return { name, value:task.budget ? selected.net : selected.cost }
})

// A tracked payment keeps its original amounts and dates even after repricing.
const plan = computed(() => {
  const { schedule, progress, task, ccy, demo } = props.model
  const ledger = task.ledger
  const budget = ledger?.budget ?? task.budget
  const cost = schedule?.rows.reduce((sum, row) => sum + row.pay, 0)
  const net = schedule?.rows.reduce((sum, row) => sum + row.net, 0)
  const initial = ledger?.initial ?? 0
  const goal = ledger ? ledger.goal + initial : (budget ? net : cents(task.amount))
  const posted = progress ? progress.posted + initial : (budget ? 0 : cents(task.paid))
  const gap = goal - posted
  const complete = goal > 0 && gap <= 0
  const percent = !goal ? 0 : complete ? 100 : Math.min(99, Math.floor(posted / goal * 100))
  const currency = schedule?.ccy || ccy
  let title, figure, unit
  if (complete) {
    title = t('Amount credited','已入账金额')
    figure = posted
    unit = currency
  } else if (schedule) {
    title = ledger ? t('Planned cost', '计划支出') : demo ? t('Simulated cost', '模拟支出') : t('Estimated cost', '预计支出')
    figure = cost
    unit = '¥'
  } else if (preview.value) {
    title = budget ? t('Quoted net credit','预计净到账') : t('Quoted total','含费总价')
    figure = preview.value.value
    unit = budget ? currency : '¥'
  } else if (budget) {
    title = t('Payment budget', '缴费预算')
    figure = cents(task.b)
    unit = '¥'
  } else {
    title = t('Amount due', '待缴金额')
    figure = gap
    unit = currency
  }
  return { title, figure, unit, net, currency, goal, gap, posted, complete, percent }
})

const nextStep = computed(() => {
  const { task, demo, snapshot } = props.model
  const { actions } = props
  if (task.ledger) return [t('View payment progress', '查看缴费进度'), () => actions.go('ledger')]
  if (plan.value.complete) return [t('Review payment', '核对缴费信息'), () => actions.details()]
  if (!snapshot || (!demo && !task.schoolKey)) {
    return [t('Edit payment details', '填写缴费信息'), () => actions.details()]
  }
  return [snapshot.all.length ? t('Resume comparison','继续比价') : t('Compare routes','开始比价'), () => actions.go('compare')]
})

const dates = computed(() => {
  const { schedule, task } = props.model
  if (plan.value.complete) {
    const credits = task.ledger?.rows.filter(row=>row.stage===3 && row.dateActual).map(row=>row.dateActual).sort() || []
    return [
      [t('Last credit','最近入账日'), credits.at(-1)],
      [t('Credit deadline','入账截止日'), schedule?.due || task.due],
    ].filter(([,date])=>date)
  }
  return [
    [t('Prepare documents', '准备材料'), schedule?.prepare],
    [t('First transfer', '首笔汇款'), schedule?.start],
    [t('Expected final credit', '预计最终到账'), schedule?.rows.at(-1)?.credit],
    [t('Credit deadline', '入账截止日'), schedule?.due || task.due],
  ].filter(([, date]) => date)
})

const narrow = useNarrowScreen()
const tab = ref('')
const panels = computed(()=>[
  ...(plan.value.goal>0 ? [{id:'progress',label:t('Progress','缴费进度')}] : []),
  {id:'schedule',label:t('Dates',plan.value.complete?'入账日期':'缴费日程')},
  {id:'reference',label:t('Rates','参考汇率')},
])
const current = computed(()=>panels.value.find(item=>item.id===tab.value)?.id ||
  (props.model.task.ledger || plan.value.complete ? panels.value[0].id : props.model.schedule?'schedule':'reference'))
const show = key=>!narrow.value || current.value===key

// Position observations by date so weekends and gaps retain their duration.
const points = computed(() => {
  const data = props.model.series.filter(row => row.rate > 0 && Number.isFinite(Date.parse(row.date)))
  if (!data.length) return []
  const first = Date.parse(data[0].date)
  const span = Date.parse(data.at(-1).date) - first
  const rates = data.map(row => Number(row.rate))
  const low = Math.min(...rates), range = Math.max(...rates) - low
  return data.map(({ date }, i) => ({
    date,
    rate: rates[i],
    x: span ? 100 * (Date.parse(date) - first) / span : 50,
    y: range ? 92 - 84 * (rates[i] - low) / range : 50,
  }))
})
const line = computed(() => points.value.map(point => point.x + ',' + point.y).join(' '))
const cursor = ref(null)
watch(() => props.model.taskId, () => { cursor.value = null })
const point = computed(() => points.value[cursor.value] || points.value.at(-1))
const change = computed(() => {
  const pct = (point.value.rate / points.value[0].rate - 1) * 100
  return (pct > 0 ? '+' : '') + pct.toFixed(2) + '%'
})
function inspect(event) {
  const rect = event.currentTarget.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width * 100
  cursor.value = points.value.reduce((nearest, row, i, rows) =>
    Math.abs(row.x - x) < Math.abs(rows[nearest].x - x) ? i : nearest, 0)
}
</script>

<template>
  <div class="overview">
    <section class="summary">
      <div class="heading"><h2>{{ plan.title }}</h2></div>
      <strong class="amount" :class="{ compact: money(plan.figure).length > 11 }">
        <span :class="{ code: plan.unit !== '¥' }">{{ plan.unit }}</span>{{ money(plan.figure) }}
      </strong>
      <template v-if="model.schedule && !plan.complete">
        <p>{{ t('Net credit', '净到账') }} {{ plan.currency }} {{ money(plan.net) }}</p>
        <p>{{ model.schedule.route }}</p>
      </template>
      <p v-else-if="preview">{{ preview.name }} · {{ t('Limits unverified','限额待核实') }}</p>
      <p v-if="recipientName">{{ recipientName }}<template v-if="recipient.programName"> · {{ recipient.programName }}</template></p>
      <div class="action-row">
        <button class="primary" @click="nextStep[1]()">{{ nextStep[0] }}<Icon name="next" /></button>
        <button v-if="model.task.ledger && !plan.complete" class="text-button" @click="actions.go('compare')">
          {{ t('Compare routes', '渠道比价') }}
        </button>
        <button v-else-if="!plan.complete && model.snapshot" class="text-button" @click="actions.details()">
          {{ t('Payment details','缴费信息') }}
        </button>
      </div>
    </section>

    <ViewTabs v-if="narrow" :items="panels" :model-value="current" @update:model-value="tab=$event"
      :label="t('Payment overview','缴费总览')" panel="overview-panel"/>
    <div id="overview-panel" :role="narrow?'tabpanel':undefined"
      :aria-label="narrow?panels.find(item=>item.id===current).label:undefined">
      <section v-if="show('reference')" class="reference">
        <div class="heading">
          <h2 v-if="!narrow">{{ t('Reference rate', '参考汇率') }}</h2>
          <button class="text-button" @click="actions.go('markets')">{{ t('All rates', '查看汇率') }}<Icon name="next" /></button>
        </div>
        <div class="rate">
          <strong>{{ point ? point.rate.toFixed(4) : '—' }}</strong>
          <span>CNY / {{ model.ccy }}</span>
          <b v-if="points.length > 1">{{ change }}</b>
        </div>
        <div v-if="points.length > 1" class="chart" @pointermove="inspect" @pointerdown="inspect"
          @pointerleave="cursor = null" @pointercancel="cursor = null">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <line x1="0" x2="100" :y1="points[0].y" :y2="points[0].y" stroke="var(--line)"
              stroke-dasharray="4 4" vector-effect="non-scaling-stroke" />
            <polyline :points="line" fill="none" stroke="var(--accent)" stroke-width="2"
              stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
          </svg>
          <span class="point" :style="{ left: point.x + '%', top: point.y + '%' }"></span>
          <input type="range" min="0" :max="points.length - 1" :value="cursor ?? points.length - 1"
            :aria-label="t('Rate history', '历史汇率') + ' CNY / ' + model.ccy"
            :aria-valuetext="point.date + ' · ' + point.rate.toFixed(4)"
            @input="cursor = Number($event.target.value)" @blur="cursor = null" />
        </div>
        <div v-if="point" class="source">
          <span>Frankfurter{{ model.stale ? t(' · Stale', ' · 已过期') : '' }}</span>
          <span><template v-if="points.length > 1">{{ points[0].date }} – </template>{{ point.date }}</span>
        </div>
        <p v-else class="unavailable">{{ t('No rate history available', '暂无历史汇率') }}</p>
      </section>

      <section v-if="show('schedule')" class="schedule">
        <div v-if="!narrow || model.schedule&&!plan.complete" class="heading">
          <h2 v-if="!narrow">{{ plan.complete ? t('Credit dates','入账日期') : t('Payment schedule', '缴费日程') }}</h2>
          <button v-if="model.schedule && !plan.complete" class="text-button" @click="actions.go('calendar')">
            {{ t('Calendar', '日历') }}<Icon name="next" />
          </button>
        </div>
        <dl>
          <div v-for="[label, date] in dates" :key="label">
            <dt>{{ label }}</dt><dd><time :datetime="date">{{ date }}</time></dd>
          </div>
        </dl>
      </section>

      <section v-if="plan.goal > 0 && show('progress')" class="progress">
        <div class="heading">
          <h2 v-if="!narrow">{{ t('Payment progress', '缴费进度') }}</h2>
          <strong>{{ plan.complete ? t('Fully credited', '已全部到账') : plan.percent + '%' }}</strong>
        </div>
        <div class="meter" aria-hidden="true"><div :style="{ width: plan.percent + '%' }"></div></div>
        <dl>
          <div><dt>{{ t('Credited', '已入账') }}</dt><dd>{{ plan.currency }} {{ money(plan.posted) }}</dd></div>
          <div>
            <dt>{{ plan.gap < 0 ? t('Overpayment', '超额到账') : t('Outstanding', '待到账') }}</dt>
            <dd>{{ plan.currency }} {{ money(Math.abs(plan.gap)) }}</dd>
          </div>
          <div v-if="model.progress"><dt>{{ t('Actual spending', '实际支出') }}</dt><dd>¥{{ money(model.progress.spent) }}</dd></div>
        </dl>
      </section>
    </div>
  </div>
</template>

<style scoped>
.overview {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 48px 72px;
  padding-block: 16px;
}
#overview-panel { display: contents; }
.overview section, .overview h2 { margin: 0; }
.heading, .rate, .source, dl > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 12px;
}
.heading { min-height: 40px; margin-bottom: 16px; }
.heading .text-button { padding-inline: 8px; margin-inline-end: -8px; gap: 4px; }
.amount {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  margin-bottom: 16px;
  font-size: 40px;
  line-height: 1.2;
  letter-spacing: -.032em;
}
.amount.compact { font-size: 28px; }
.amount .code { margin-right: 8px; font-size: 18px; letter-spacing: normal; }
.summary p, .reference p { margin: 4px 0 0; color: var(--muted); }
.summary .action-row { margin-top: 28px; }
.primary { min-height: 44px; padding-inline: 20px 16px; }
.rate, .source, dt, .reference p { font-size: 14px; color: var(--muted); }
.rate { justify-content: start; align-items: baseline; }
.rate strong { color: var(--ink); font-size: 28px; line-height: 1.2; }
.rate b { margin-left: auto; font-weight: 500; }
.reference .unavailable { margin-top: 20px; }
.chart { position: relative; height: 112px; margin: 16px 4px; }
.chart:focus-within { outline: 2px solid var(--focus); outline-offset: 4px; border-radius: 8px; }
.chart svg, .chart input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; }
.chart input { opacity: 0; cursor: crosshair; }
.point {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 8px;
  transform: translate(-50%, -50%);
  background: var(--accent);
  outline: 4px solid var(--accent-soft);
}
dl { display: grid; gap: 16px; }
dd { margin: 0; font-weight: 500; }
.meter { height: 8px; margin-bottom: 24px; border-radius: 8px; background: var(--hover); }
.meter div { height: 100%; border-radius: inherit; background: var(--accent); }
@media (max-width: 1152px) {
  .overview { gap: 48px 40px; }
  .amount { font-size: 32px; }
}
@media (max-height: 780px) {
  .overview { padding-block: 4px; gap: 32px 48px; }
  .heading { margin-bottom: 12px; }
  .summary .action-row { margin-top: 20px; }
}
@media (max-width: 760px) {
  .overview { grid-template-columns: minmax(0,1fr); gap: 16px; padding-block: 0; }
  #overview-panel { display: block; }
  .view-tabs { justify-content: space-between; }
  .summary .heading { margin-bottom: 8px; min-height: unset; }
  .summary p { font-size: 14px; }
  .amount { margin-bottom: 12px; }
  .reference,.schedule { display: flex; flex-direction: column; }
  #overview-panel .heading { order: 1; margin: 12px 0 0; justify-content: end; }
  #overview-panel .progress .heading { justify-content: space-between; margin: 0 0 8px; }
  .progress .heading strong { color: var(--accent-ink); }
  .heading { margin-bottom: 12px; }
  .summary .action-row { margin-top: 20px; }
  .chart { height: 92px; }
}
</style>
