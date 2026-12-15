<script setup>
import { computed, ref } from 'vue'
import PageTurner from './PageTurner.vue'
import { usePages, usePageSize } from './pagination.mjs'
import ViewTabs from './ViewTabs.vue'
import PortalTiming from './PortalTiming.vue'
import { money } from './routes.mjs'
const props = defineProps({ model: Object, actions: Object, route: Object, printOnly:Boolean })
const t = (zh,en) => props.model.zh ? zh : en
const tab = ref('schedule')
const rows=computed(()=>props.route.rows)
const { page, pages, visible }=usePages(rows,usePageSize({mobile:1,compact:6,desktop:8,large:10}))
const columns = computed(()=>[
  {label:t('汇出日','Send'), value:row=>row.date},
  ...(!props.route.exactPortal ? [
    {label:t('汇出','Gross')+' '+props.model.ccy,value:row=>money(row.gross)},
    {label:t('扣费','Deduction')+' '+props.model.ccy,value:row=>money(row.deduction??props.route.q.d)},
  ]:[]),
  {label:t('净到账','Net')+' '+props.model.ccy,value:row=>money(row.net??row.gross-props.route.q.d)},
  {label:t('总支出','Cost')+' CNY',value:row=>money(row.pay)},
  {label:t('到达日','Arrival'),value:row=>row.arrive},
  {label:t('入账日','Credit'),value:row=>row.credit},
])
const source = computed(() => props.route.r)
const time = stamp => new Date(stamp).toLocaleString(props.model.zh ? 'zh-CN':'en-GB')
</script>
<template>
  <ViewTabs v-if="!printOnly" v-model="tab" :label="t('方案详情','Plan details')" panel="route-panel"
    :items="[{id:'schedule',label:t('分笔日程','Schedule')},{id:'terms',label:t('报价明细','Quote terms')}]"/>
  <div :id="printOnly?undefined:'route-panel'" :class="{'print-route':printOnly}" :role="printOnly?undefined:'tabpanel'"
    :aria-label="tab==='schedule'?t('分笔日程','Schedule'):t('报价明细','Quote terms')">
    <div v-if="tab==='schedule'" :id="model.cmu?'cmu-schedule':'compare-schedule'">
      <div class="scroll">
        <table>
          <thead><tr><th v-for="column in columns" :key="column.label">{{column.label}}</th></tr></thead>
          <tbody>
            <tr v-for="(row,i) in printOnly?rows:visible" :key="i">
              <td v-for="column in columns" :key="column.label" :data-label="column.label">{{ column.value(row) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <PageTurner v-if="!printOnly" v-model="page" :pages="pages" :zh="model.zh"/>
      <small>{{ t('学校入账','Posting') }} {{ model.task.post }} · {{ t('预留','Buffer') }} {{ model.task.pad }} {{ t('个工作日','business days') }}</small>
    </div>
    <template v-else>
      <dl class="dialog-facts">
        <div v-if="!route.exactPortal"><dt>{{ t('卖出汇率','Sell rate') }} CNY / {{model.ccy}}</dt><dd>{{ (route.q.r/10000).toFixed(4) }}</dd></div>
        <div><dt>{{ t('综合成本','All-in rate') }} CNY / {{model.ccy}}</dt><dd>{{ (route.cost/route.net).toFixed(4) }}</dd></div>
        <div v-if="model.task.budget"><dt>{{ t('预算结余','Unspent budget') }}</dt><dd>¥{{ money(route.left) }}</dd></div>
        <div v-if="route.portalQuote"><dt>{{ route.ticketId?t('手动核对时间','Manually verified'): 'Flywire' }}</dt><dd><a :href="actions.safeUrl(route.portalQuote.url)" target="_blank" rel="noreferrer">{{ time(route.portalQuote.observed) }}</a></dd></div>
        <template v-else-if="source">
          <div><dt>{{ t('来源','Source') }}</dt><dd>{{ actions.localize(source.kind) }}
            <a v-if="actions.safeUrl(source.source)" :href="actions.safeUrl(source.source)" target="_blank" rel="noreferrer">{{ t('汇率','Rate') }}</a>
            <a v-if="actions.safeUrl(source.feeSource)" :href="actions.safeUrl(source.feeSource)" target="_blank" rel="noreferrer">{{ t('费用','Fees') }}</a></dd></div>
          <div><dt>{{ t('采集时间','Observed') }}</dt><dd>{{ time(source.observed||source.stamp) }}</dd></div>
          <div><dt>{{ t('复核时间','Review by') }}</dt><dd>{{ time(source.expiry) }}</dd></div>
          <div><dt>{{ t('有效期至','Provider expiry') }}</dt><dd>{{ source.validUntil ? time(source.validUntil) : t('未披露','Undisclosed') }}</dd></div>
          <div><dt>{{ t('手续费分担','Fee allocation') }}</dt><dd>{{ source.mode }} · ¥{{source.fixed}} + {{source.pct}}%</dd></div>
          <div><dt>{{ t('比例费用范围','Variable fee bounds') }}</dt><dd>¥{{source.floor}} – {{source.ceiling?'¥'+source.ceiling:t('无上限','No cap')}}</dd></div>
          <div><dt>{{ t('中转行扣费','Intermediary deduction') }}</dt><dd>{{ model.ccy }} {{source.mid}} – {{source.midMax||source.mid}}</dd></div>
          <div><dt>{{ t('收款行扣费','Receiving bank deduction') }}</dt><dd>{{ model.ccy }} {{source.recv}} – {{source.recvMax||source.recv}}</dd></div>
          <div><dt>{{ t('北京时间截止','Beijing cutoff') }}</dt><dd>{{source.cutoff}}</dd></div>
          <div v-if="Number(source.benchmark)>0"><dt>{{ t('参考汇率','Reference') }} · {{source.benchDate}}</dt>
            <dd>{{source.benchmark}} · {{((source.rate/source.benchmark-1)*100).toFixed(2)}}%</dd></div>
        </template>
        <template v-else>
          <div><dt>{{ t('演示报价','Demo quote') }}</dt><dd>2026-12-08 – 2026-12-11</dd></div>
          <div><dt>{{ t('单笔手续费','Fee per transfer') }}</dt><dd>¥{{money(route.q.f)}}</dd></div>
        </template>
        <div><dt>{{ t('处理时间','Processing time') }}</dt><dd>{{ route.q.t }} {{ t('个工作日','business days') }}</dd></div>
      </dl>
      <PortalTiming v-if="route.exactPortal&&!route.ticketId" :route="route" :model="model" :actions="actions"/>
    </template>
  </div>
</template>
<style scoped>
#route-panel { margin-top: 16px; }
@media screen {
  .print-route { display: none; }
  .page-turner { margin-block: 16px; }
}
@media screen and (max-width:760px) {
  table, tbody, tr { display:block; }
  thead { display:none; }
  td,td:not(:first-child) {
    display:flex; justify-content:space-between; padding:8px 0;
    text-align:end; gap:12px; white-space:normal; font-weight:500;
  }
  td::before { content:attr(data-label); text-align:start; color:var(--muted); font-weight:400; }
  .scroll { margin-bottom:12px; }
}
@media print {
  .scroll { overflow: visible; }
  th,td { padding-inline-end: 8px; }
}
th,td { white-space: nowrap; }
th:not(:first-child),td:not(:first-child) { text-align: right; }
.dialog-facts { max-width: 640px; }
a { margin-left: 8px; }
</style>
