<script setup>
import { computed, ref, shallowRef, watch } from 'vue'
import ViewTabs from './ViewTabs.vue'
import PageTurner from './PageTurner.vue'
import { usePageSize, usePages } from './pagination.mjs'
import Modal from './Modal.vue'
import Icon from './Icon.vue'
import RouteDetails from './RouteDetails.vue'
import PortalTiming from './PortalTiming.vue'
import TransferLimits from './TransferLimits.vue'
import BankEstimates from './BankEstimates.vue'
import { money, compareRoutes, credit, missingField, paymentTarget, providerLabel, ticketLabel, routeKey } from './routes.mjs'

const props = defineProps({ model:Object, actions:Object })
const t = (zh,en) => props.model.zh ? zh : en
const task = computed(() => props.model.task)
const budget = computed(() => task.value.budget)
const order = ref('value')
const ranking = computed(() => compareRoutes(props.model.snapshot,budget.value,order.value))
const selected = computed(() => props.model.snapshot?.v)
const missing = computed(() => missingField(task.value,props.model.demo))
const paid = computed(() => !budget.value && +task.value.amount>0 && +task.value.paid>=+task.value.amount)
const target = computed(() => paymentTarget(task.value))
const policy = computed(() => props.model.paymentPolicy)
const instructions = computed(() => props.actions.safeUrl(policy.value?.url || task.value.schoolURL))
const checkoutOnly = computed(() => props.model.cmu || policy.value?.exclusive)
const missingLimits = computed(() => ['lsingle','ldaily'].includes(missing.value))
const incomplete = computed(() => (missing.value && !missingLimits.value) || !props.model.snapshot)
const pending = computed(() => ranking.value.pending.find(row=>row.key===task.value.pick) || ranking.value.pending[0])
const checking = shallowRef(null)
const estimate = ref(false)
function startEstimate(){
  if(missingLimits.value) estimate.value=true
  else props.actions.editQuote(-1)
}
function saveLimits(single,daily){
  const route=checking.value
  const estimating=estimate.value
  checking.value=null
  estimate.value=false
  const key=route ? routeKey(route) : task.value.pick
  const current=props.actions.setLimits(single,daily,key)
  tab.value=current?'quotes':'issues'
  if(estimating) return props.actions.editQuote(-1)
  if(!task.value.ledger && route && current && routeKey(current)===key && current.cost===route.cost && current.net===route.net){
    changed.value=false
    review.value=current
  }
}
const platforms = computed(() => !props.model.demo && !props.model.cmu && (!missing.value || missingLimits.value)
  ? policy.value?.channels || [] : [])
const review = shallowRef(null)
const tracked = computed(() => {
  const ledger = task.value.ledger, route = selected.value
  if (!ledger || !route || ledger.route!==route.q.name || ledger.rows.length!==route.rows.length) return false
  return ledger.due===task.value.due && ledger.portalQuote?.until===route.portalQuote?.until &&
    ledger.rows.every((row,i)=>['date','credit','pay','net'].every(field=>row[field]===route.rows[i][field]))
})
const changed = ref(false)
const ticketIndex = route => task.value.tickets?.findIndex((ticket,index)=>'portal:'+(ticket?.id||'legacy-'+index)===route.ticketId)
const ticketFor = route => task.value.tickets?.[ticketIndex(route)]
const details = ref(false)
const tab = ref('')
const priced = computed(()=>pending.value ? ranking.value.pending : ranking.value.rows)
const tabs = computed(()=>[
  { id:'quotes', label:props.model.demo?t('模拟报价','Demo'):props.model.cmu?'Flywire':t('整笔报价','Quotes') },
  ...(!props.model.demo ? [{id:'banks',label:t('银行购汇','Bank FX')}] : []),
  ...(ranking.value.excluded.length ? [{id:'issues',label:t('待核对','Check'),count:ranking.value.excluded.length}] : []),
])
const initialTab = () => {
  if (priced.value.length) return 'quotes'
  if (ranking.value.excluded.length) return 'issues'
  return props.model.demo || checkoutOnly.value ? 'quotes' : 'banks'
}
const active = computed(()=>tabs.value.some(item=>item.id===tab.value) ? tab.value : initialTab())
const size = usePageSize({mobile:2,compact:3,desktop:4,large:5})
const issues = computed(()=>ranking.value.excluded)
const issueSize = computed(()=>props.model.cmu ? 1 : Math.min(size.value,3))
const {page:issuePage,pages:issuePages,visible:problems} = usePages(issues,issueSize)
const choice = computed(()=>pending.value?.route || selected.value)
const activeKey = computed(()=>choice.value && routeKey(choice.value))
const position = computed(()=>priced.value.findIndex(row=>row.key===activeKey.value))
const {page,pages,visible} = usePages(priced,size,position)
const selectedOnPage = computed(()=>visible.value.some(row=>row.key===activeKey.value))
function locateChoice(){
  if(position.value>=0) page.value=Math.floor(position.value/size.value)+1
}
watch([activeKey,order],locateChoice,{immediate:true})
watch(()=>task.value.pick,(key,old)=>{
  if(!key || key===old)return
  const index=issues.value.findIndex(route=>route.ticketId===key||route.exactPortal&&'cmu:'+route.optionIndex===key)
  if(index>=0){
    issuePage.value=Math.floor(index/issueSize.value)+1
    tab.value='issues'
  } else if(activeKey.value===key) {
    tab.value='quotes'
    locateChoice()
  }
})
watch(()=>!!choice.value,ready=>{
  if(!ready)details.value=false
  tab.value=initialTab()
})
function addQuote(){
  if(props.model.cmu)props.actions.go('portals')
  else props.actions.addCheckout(null)
}
function displayName(route) {
  if (route.ticketId) return ticketLabel(ticketFor(route),props.model) || route.q.name
  return route.exactPortal ? 'Flywire · '+props.actions.method(route.optionIndex) : route.r?.name || route.q?.name
}
const metric = route => budget.value ? props.model.ccy+' '+money(route.net) : '¥'+money(route.cost)
const costTitle = computed(() => budget.value ? t('净到账','Net credit') : t('总支出','Total cost'))
const feeTitle = computed(() => ranking.value.rows.some(row=>row.route.exactPortal) ? t('手续费','Fees') : t('另付手续费','Added fees'))
const fastest = computed(() => order.value==='time')
const quoteExpiry = until => new Date(until).toLocaleString(props.model.zh?'zh-CN':'en-GB',
  {year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})
const expiryNote = route => {
  if (route.portalQuote) {
    const until = route.portalQuote.until
    return !Number.isFinite(until) ? t('有效期未披露，付款前请复核。','Expiry unknown. Recheck before payment.')
      : t('有效期至 ','Valid until ')+quoteExpiry(until)
  }
  const lastDay = route.rows.at(-1).date
  const quote = route.r
  if (quote && !props.model.demo && (lastDay>=quote.expiry.slice(0,10) || (quote.validUntil && lastDay>=quote.validUntil.slice(0,10)))) {
    return t('末笔汇款前需重新核价。','Recheck the quote before the last transfer.')
  }
  return ''
}
function confirm() {
  changed.value = props.actions.confirmPlan(review.value)===false
  if(changed.value)tab.value=initialTab()
  review.value = null
}
</script>
<template>
  <div class="comparison">
    <div class="target">
      <div>
        <span>{{ model.demo ? t('演示 · ','Demo · ') : '' }}{{ budget?t('人民币预算','CNY budget'):t('待到账金额','Amount due') }}</span>
        <strong>{{ budget?'CNY':model.ccy }} {{ money(target) }}</strong>
      </div>
      <div><span>{{ t('收款方','Recipient') }}</span><b>{{ model.schoolLabel || (model.demo?'Northlake University':'—') }}</b>
        <small v-if="task.programName && !model.demo">{{ task.programName }}</small>
      </div>
      <div><span>{{ t('入账截止日','Credit deadline') }}</span><b>{{ task.due || '—' }}</b></div>
      <button class="soft" @click="actions.details()"><Icon name="edit"/>{{ t('缴费信息','Payment details') }}</button>
    </div>

    <p v-if="changed" class="validation" role="alert">{{ t('报价或日程已更改，请重新核对方案。','The quote or schedule changed. Review the updated plan.') }}</p>
    <div v-if="task.ledger" class="line tracking">
      <span>{{ model.progress?.gap<=0?t('已到账','Credited'):t('正在跟踪','Tracking') }} · {{ model.schedule?.route }} · {{ model.schedule?.ccy }} {{ money(task.ledger.goal) }}</span>
      <button v-if="!tracked" class="text-button" @click="actions.go('ledger')">{{t('查看缴费进度','View progress')}}</button>
    </div>
    <div v-if="paid" class="next">
      <h2>{{ t('账单已结清','Invoice covered') }}</h2>
      <button @click="actions.go('home')">{{ t('查看总览','View overview') }}</button>
      <button class="text-button" @click="actions.newPayment()">{{ t('新建缴费','New payment') }}</button>
    </div>
    <div v-else-if="incomplete" class="next">
      <h2>{{ t('核对缴费信息','Check payment details') }}</h2>
      <p v-if="!missing&&!model.snapshot">{{ model.invalid }}</p>
      <button class="primary" @click="actions.details(missing)">{{ t('填写缴费信息','Edit payment details') }}</button>
    </div>
    <template v-else>
      <div id="cmu-plan-summary" class="compare-controls" tabindex="-1">
        <ViewTabs v-if="tabs.length>1" :items="tabs" :model-value="active" @update:model-value="tab=$event"
          :label="t('渠道比价','Comparison')" panel="price-panel"/>
        <h2 v-else>{{ tabs[0].label }}</h2>
        <div v-if="active!=='banks' && model.snapshot.all.length && (active==='issues'||priced.length)" class="action-row">
          <select v-if="active==='quotes' && ranking.rows.length>1" v-model="order" :aria-label="t('排序方式','Sort by')">
            <option value="value">{{ budget?t('到账最多','Most received'):t('支出最低','Lowest cost') }}</option>
            <option value="time">{{ t('最快入账','Earliest credit') }}</option>
          </select>
          <button v-if="!model.demo&&!model.cmu && task.tickets?.length" class="text-button" @click="actions.go('portals')">
            {{ t('管理报价','Manage') }}
          </button>
          <button v-else-if="!model.demo&&!checkoutOnly" class="text-button" @click="actions.go('rates')">
            {{ t('管理费率','Estimates') }}
          </button>
          <button v-if="!model.demo" class="add" @click="addQuote">
            <Icon name="plus"/>{{ model.cmu?t('更新报价','Update quotes'):t('添加报价','Add quote') }}
          </button>
        </div>
      </div>
      <div id="price-panel" :role="tabs.length>1?'tabpanel':undefined" :aria-label="tabs.find(item=>item.id===active).label">
        <BankEstimates v-if="!model.demo" v-show="active==='banks'" :model="model" :actions="actions" :target="target">
          <button v-if="model.snapshot.all.length || checkoutOnly" class="text-button" @click="tab='quotes'">
            {{ t('查看整笔报价','View quotes') }}<Icon name="next"/>
          </button>
          <template v-else>
            <button v-for="name in platforms.slice(0,2)" :key="name" class="platform" @click="actions.addCheckout(name)"
              :aria-label="t('录入官网报价','Add checkout quote')+' · '+providerLabel(name,model.zh)">
              <Icon name="plus"/>{{ providerLabel(name,model.zh) }}
            </button>
            <button :class="platforms.length?'text-button':'platform'" @click="addQuote">
              {{ platforms.length?t('更多渠道','More providers'):t('录入官网报价','Add checkout quote') }}
            </button>
          </template>
        </BankEstimates>
        <div v-if="active==='issues'" class="exclusions">
          <div v-for="route in problems" :key="route.ticketId??route.optionIndex??displayName(route)" class="excluded">
            <div class="line"><b>{{ displayName(route) }}</b>
              <strong v-if="route.exactPortal">{{ metric(route) }}</strong>
            </div>
            <p class="muted">{{ actions.reason(route) }}</p>
            <p v-if="route.exactPortal" class="muted">{{ expiryNote(route) }}</p>
            <button v-if="route.issue==='limits'" @click="checking=route">{{ t('核实汇款限额','Verify transfer limits') }}</button>
            <button v-else-if="route.issue==='deadline'||route.reason==='deadline'" @click="actions.details('ldue')">{{ t('核对入账截止日','Check credit deadline') }}</button>
            <button v-else-if="route.ticketId" @click="actions.addCheckout(null,ticketIndex(route))">{{ t('重新核价','Update quote') }}</button>
            <PortalTiming v-else-if="route.exactPortal && route.reason==='timing'" :route="route" :model="model" :actions="actions"/>
            <button v-else-if="!model.demo&&!checkoutOnly" @click="actions.editQuote(task.offers.findIndex(q=>q.name===route.r.name))">{{ t('修改报价','Edit quote') }}</button>
          </div>
          <PageTurner v-model="issuePage" :pages="issuePages" :zh="model.zh"/>
        </div>
        <div v-if="active==='quotes' && !priced.length" class="next">
          <h2>{{ model.cmu?t('核对 CMU 官网报价','Check CMU checkout quotes'):model.demo?t('暂无可用方案','No available plans'):t('录入官网报价','Add a checkout quote') }}</h2>
          <div class="action-row">
            <button v-for="name in platforms" :key="name" class="platform" @click="actions.addCheckout(name)"
                    :aria-label="t('录入官网报价','Add checkout quote')+' · '+providerLabel(name,model.zh)">
              {{ providerLabel(name,model.zh) }}<Icon name="next"/>
            </button>
            <button v-if="platforms.length && !checkoutOnly" @click="actions.addCheckout('')">{{ t('其他平台','Other provider') }}</button>
            <button v-if="!platforms.length && !model.demo" class="primary" @click="addQuote">
              {{ model.cmu?t('查询或导入官网报价','Get or import official quotes'):t('录入官网报价','Add checkout quote') }}
            </button>
            <button v-if="!model.demo && !checkoutOnly" class="text-button" @click="startEstimate">{{ t('按费率估算','Estimate with fees') }}</button>
            <a v-if="instructions" :href="instructions" target="_blank" rel="noreferrer">{{ policy?.reference?t('学校费用说明','School fee information'):t('缴费指引','Payment instructions') }}</a>
          </div>
        </div>
        <template v-if="active==='quotes' && priced.length">
          <div class="columns table-head" aria-hidden="true">
            <span>{{ t('渠道','Provider') }}</span>
            <span>{{ costTitle }}</span>
            <span>{{ pending?t('手续费','Fees'):feeTitle }}</span>
            <span>{{ t('综合汇率','All-in rate') }}</span>
            <span>{{ pending?t('有效期至','Valid until'):fastest?t('最早可入账','Earliest credit'):t('预计入账日','Planned credit') }}</span>
          </div>
          <button v-for="{route,key,delta} in visible" :key="key" class="columns route" :class="{'price-only':pending}"
            :data-route="key" :aria-pressed="key===activeKey" @click="actions.pick(key)">
            <span class="provider"><span class="radio" aria-hidden="true"></span><span>{{ displayName(route) }}</span></span>
            <span class="metric">
              <span class="metric-label">{{ costTitle }}</span>
              <strong>{{ metric(route) }}</strong>
              <small v-if="route.ranged">{{ t('按扣费上限','Upper fee estimate') }}</small>
              <small v-if="priced.length>1">{{ delta ? (budget?'−'+model.ccy+' ':'+¥')+money(delta) : budget?t('到账最多','Most received'):t('支出最低','Lowest cost') }}</small>
            </span>
            <span class="fee"><small>{{ feeTitle }}</small>{{ route.fees===null?t('未披露','Undisclosed'):'¥'+money(route.fees) }}</span>
            <span class="rate"><small>{{ t('综合汇率','All-in rate') }}</small>{{ (route.cost/route.net).toFixed(4) }}</span>
            <span v-if="pending" class="credit">{{ Number.isFinite(route.portalQuote.until) ? quoteExpiry(route.portalQuote.until) : t('未披露','Undisclosed') }}</span>
            <span v-else class="credit"><small>{{ fastest?t('最早可入账','Earliest credit'):t('预计入账','Planned credit') }}</small>{{ fastest?route.soon:credit(route) }}</span>
          </button>
          <PageTurner v-model="page" :pages="pages" :zh="model.zh"/>
          <div v-if="pending" class="line pending">
            <span v-if="!selectedOnPage" class="current-quote">{{ t('已选','Selected') }} {{ displayName(pending.route) }} · {{ metric(pending.route) }}</span>
            <span class="muted" :class="{ 'mobile-expiry': Number.isFinite(pending.route.portalQuote.until) }">{{ expiryNote(pending.route) }}</span>
            <button class="primary" @click="checking=pending.route">{{ t('核实汇款限额','Verify transfer limits') }}<Icon name="next"/></button>
          </div>
          <template v-else-if="selected">
            <p v-if="!selectedOnPage" class="current-quote">{{ t('已选','Selected') }} {{ displayName(selected) }} · {{ metric(selected) }}</p>
            <div class="selection">
              <div>
                <span>{{ t('最晚开始汇款','Start by') }}</span><b>{{ selected.start }}</b>
              </div>
              <div><span>{{ budget?t('总支出','Total cost'):t('净到账','Net credit') }}</span>
                <b>{{ budget?'¥'+money(selected.cost):model.ccy+' '+money(selected.net) }}</b>
              </div>
              <div class="action-row">
                <button class="text-button" @click="details=true">{{ t('方案详情','Details') }}</button>
                <button class="icon-button" :aria-label="t('打印或保存 PDF','Print or save PDF')" :title="t('打印或保存 PDF','Print or save PDF')" @click="actions.print()"><Icon name="print"/></button>
                <button v-if="tracked" class="primary" @click="actions.go('ledger')">{{ t('查看缴费进度','View progress') }}<Icon name="next"/></button>
                <button v-else :class="task.ledger?'soft':'primary'" @click="review=selected; changed=false">
                  {{ task.ledger?t('核对新方案','Review new plan'):t('核对方案','Review plan') }}<Icon name="next"/>
                </button>
              </div>
            </div>
            <p v-if="selected.ranged" class="muted">
              {{ t('扣费浮动，按上限规划。预计','Variable deductions. Planned at upper bound. Estimated ') }}
              {{ costTitle }} {{ metric(budget?selected:selected.low) }} – {{ metric(budget?selected.low:selected) }}
            </p>
            <p v-if="expiryNote(selected)" class="muted expiry">{{ expiryNote(selected) }}</p>
            <Modal v-if="details" id="route-details" :title="displayName(selected)" :zh="model.zh" @close="details=false">
              <RouteDetails :route="selected" :model="model" :actions="actions"/>
            </Modal>
            <RouteDetails v-else print-only :route="selected" :model="model" :actions="actions"/>
          </template>
        </template>
      </div>
    </template>
    <TransferLimits v-if="checking||estimate" :model="model" :route="checking" :estimate="estimate"
      :provider="checking?displayName(checking):''" @close="checking=null; estimate=false" @save="saveLimits"/>
    <Modal v-if="review" :title="t('核对缴费方案','Review payment plan')" :zh="model.zh" @close="review=null">
      <dl class="dialog-facts">
        <div><dt>{{ t('缴费任务','Payment') }}</dt><dd>{{ model.tasks[model.taskId] }}</dd></div>
        <div><dt>{{ t('收款方','Recipient') }}</dt><dd>{{ model.schoolLabel || (model.demo?'Northlake University':'—') }}</dd></div>
        <div v-if="task.programName"><dt>{{ t('专业项目','Programme') }}</dt><dd>{{task.programName}}</dd></div>
        <div><dt>{{ t('渠道','Provider') }}</dt><dd>{{ displayName(review) }}</dd></div>
        <div><dt>{{ t('总支出','Total cost') }}</dt><dd>¥{{money(review.cost)}}</dd></div>
        <div><dt>{{ t('净到账','Net credit') }}</dt><dd>{{model.ccy}} {{money(review.net)}}</dd></div>
        <div><dt>{{ t('汇款笔数','Transfers') }}</dt><dd>{{review.rows.length}}</dd></div>
        <div><dt>{{ t('首笔汇款日','First transfer') }}</dt><dd>{{review.start}}</dd></div>
        <div><dt>{{ t('预计最终入账日','Final credit') }}</dt><dd>{{ credit(review) }}</dd></div>
      </dl>
      <p v-if="expiryNote(review)" class="muted">{{ expiryNote(review) }}</p>
      <p v-if="task.ledger" class="validation" role="alert">{{ t('替换后会删除原方案的进度记录，已上传的回执仍保留在资料库中。','Replacing this plan deletes its progress records. Uploaded receipts stay in your library.') }}</p>
      <p v-else class="muted">{{ t('确认后开始记录进度，不会扣款。','Tracking only. No funds will move.') }}</p>
      <div class="action-end">
        <button @click="review=null">{{ t('返回','Back') }}</button>
        <button class="primary" @click="confirm">{{ task.ledger?t('替换跟踪方案','Replace tracked plan'):t('确认并开始跟踪','Confirm and start tracking') }}</button>
      </div>
    </Modal>
  </div>
</template>
<style scoped>
.comparison { container-type: inline-size; }
.target, .selection {
  display: flex; gap: 24px 40px; align-items: center; flex-wrap: wrap;
}
.target { padding: 8px 0 24px; }
.target > div:nth-child(2) { max-width: 32%; }
.target small { display: block; margin-top: 4px; }
.next a { font-size: 14px; padding: 8px; }
.target > button, .selection > .action-row { margin-left: auto; }
.target div > span, .selection div > span { display: block; color: var(--muted); font-size: 14px; margin-bottom: 8px; }
.target strong { font-size: 32px; line-height: 1.25; letter-spacing: -.035em; }
.next { padding-top: 24px; }
.platform { color: var(--accent-ink); background: var(--accent-soft); }
.add { color: var(--accent-ink); background: var(--accent-soft); gap: 4px; }
.current-quote { font-size: 14px; font-weight: 600; margin: 8px auto 0 0; }
#route-details { inline-size: min(816px, calc(100% - 32px)); }
.expiry { margin: 8px 0 0; }
.page-turner { margin-top: 8px; }
.tracking { margin-bottom: 24px; color: var(--muted); font-size: 14px; }
.mobile-expiry { display: none; }
.pending { justify-content: flex-end; margin-block: 16px; font-size: 14px; }
.pending .primary { min-height: 44px; }
@container(max-width: 520px) {
  .pending { justify-content: space-between; }
  .pending .primary { width: 100%; }
}
.compare-controls { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.compare-controls h2 { margin: 0; }
.compare-controls select { margin: 0; width: auto; font-size: 14px; min-height: 40px; }
.columns { display: grid; gap: 16px; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1.1fr) .88fr .8fr 1fr; padding: 12px 20px; text-align: right; width: 100%; }
.columns > :first-child { text-align: left; }
.columns > span { min-width: 0; }
.table-head { font-size: 14px; color: var(--muted); padding-block: 12px; }
.route { background: transparent; font-size: 16px; border-radius: 16px; min-height: 76px; margin-bottom: 4px; }
.route:hover { background: var(--surface); }
.route[aria-pressed=true] { background: var(--accent-soft); }
.provider { display: flex; gap: 12px; align-items: center; font-weight: 600; }
.radio { flex: none; border-radius: 12px; width: 20px; height: 20px; border: 1px solid var(--muted); }
[aria-pressed=true] .radio { border: 6px solid var(--accent); }
[aria-pressed=true] .provider, [aria-pressed=true] .metric { color: var(--accent); }
.metric-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.metric strong { font-size: 18px; }
.metric small { display: block; font-weight: 400; margin-top: 4px; }
[aria-pressed=true] small { color: var(--accent); }
.route > span:not(.metric) small { display: none; }
.selection { margin-block: 20px 0; }
.selection .primary { min-height: 48px; }
.excluded { margin-block: 20px; }
.excluded p { margin: 8px 0; }
.excluded details { margin: 0; }
@container(max-width: 880px) {
  .target, .selection { gap: 24px; }
  .columns { gap: 12px; padding: 16px 12px; font-size: 14px; }
  .columns .metric strong { font-size: 16px; }
  .target strong { font-size: 24px; }
}
@container(max-width: 660px) {
  .target { display: grid; grid-template-columns: minmax(0,1fr) auto; gap: 12px; padding: 0 0 12px; }
  .target > button { grid-area: 1/2; padding-inline: 8px; }
  .target > div:nth-child(2) { max-width: none; }
  .target > div:nth-child(3) { text-align: right; }
  .target strong { font-size: 20px; }
  .target b { font-size: 14px; }
  .compare-controls { gap: 8px; margin-bottom: 8px; }
  .compare-controls .action-row { gap: 4px; margin-left: auto; }
  .compare-controls select { padding-inline: 8px; }
  .compare-controls .add { padding: 8px 12px; }
  .compare-controls .add :deep(.glyph) { display: none; }
  .tracking { margin-bottom: 8px; }
  .selection .text-button { padding-inline: 4px; }
  .target > div span, .selection > div span { margin-bottom: 4px; }
  .compare-controls .text-button { padding-inline: 8px; }
  .table-head, .price-only :is(.fee,.rate,.credit) { display: none; }
  .mobile-expiry { display: inline; }
  .price-only { display: flex; justify-content: space-between; }
  .price-only .provider, .price-only .metric { padding: 0; }
  .price-only .metric { flex-shrink: 0; }
  .route { grid-template-columns: 1fr .84fr 1.16fr; grid-template-rows: auto auto; gap: 8px; padding: 12px; align-items: start; }
  .provider { grid-column: 1 / -1; padding-right: 48%; gap: 8px; }
  .metric { grid-row: 1; grid-column: 1 / -1; padding-left: 52%; }
  .provider { grid-row: 1; align-self: center; }
  .metric-label { position: static; display: block; width: auto; height: auto; clip-path: none; font-weight: 400; color: var(--muted); margin-bottom: 4px; }
  .radio { width: 16px; height: 16px; }
  [aria-pressed=true] .radio { border-width: 4px; }
  .route > span:not(.metric) small { display: block; font-weight: 400; margin-bottom: 4px; }
  .fee { text-align: left; }
  .rate { text-align: center; }
  .selection { margin-block: 12px 0; gap: 8px 16px; justify-content: space-between; }
}
@container(max-width: 520px) {
  .selection .action-row { width: 100%; gap: 8px; }
  .selection .primary { min-height: 44px; }
  .compare-controls .action-row:has(select + button) { margin-left: 0; width: 100%; }
  .compare-controls select { margin-right: auto; }
  .compare-controls .action-row:empty { display: none; }
  .price-only { min-height: 72px; }
  #price-panel:has(> .page-turner) .route { padding-block: 8px; }
  .route:not(.price-only) .metric-label { position: absolute; clip-path: inset(50%); }
  .columns .metric small { margin-top: 0; }
  .target small { font-size: 14px; }
  .selection .primary { flex: 1; }
  .target > button :deep(.glyph) { display: none; }
  .target strong { font-size: 18px; }
}
@container(max-width: 340px) {
  .route { padding-inline: 8px; margin-inline: -8px; width: calc(100% + 16px); }
  .target, .selection { gap: 8px; }
  .selection b { font-size: 14px; }
}
@media print {
  .selection button, .compare-controls .action-row { display: none; }
  button.route { display: grid !important; }
}
</style>
