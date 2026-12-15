<script setup>
import { computed, ref, watch } from 'vue'
import PageTurner from './PageTurner.vue'
import { usePages, usePageSize } from './pagination.mjs'
import Icon from './Icon.vue'
import { money, bankEstimates } from './routes.mjs'

const props = defineProps({ model:Object, actions:Object, target:Number })
const t = (zh,en) => props.model.zh ? zh : en
const budget = computed(() => props.model.task.budget)
const canAdd = computed(() => !props.model.cmu && !props.model.paymentPolicy?.exclusive && props.model.task.schoolKey)
const order = ref('cost')
const rows = computed(() => {
  const quotes = bankEstimates(props.model.banks,props.model.ccy,props.target,budget.value)
  return order.value==='time' ? quotes.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)) : quotes
})
const manual = computed(() => props.model.bankSources.filter(source=>!rows.value.some(row=>row.bank===source.bank)))
const list = computed(()=>[...rows.value,...manual.value.map(row=>({...row,manual:true}))])
const {page,pages,visible} = usePages(list,usePageSize({mobile:3,compact:5,desktop:6,large:8}))
watch(order,()=>{ page.value=1 })
const addLabel = row => t('录入含费总额','Add all-in quote')+' · '+t(row.bank,row.en)
const stamp = value => /^\d{4}-\d\d-\d\d$/.test(value) ? value : new Date(value).toLocaleString(props.model.zh?'zh-CN':'en-GB',{
  month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Shanghai',hour12:false,
})
</script>

<template>
  <section class="banks" v-if="target>0" :class="{editable:canAdd}">
    <div class="heading">
      <span class="muted">{{ t('卖出价','Sell rate') }} · CNY / {{ model.ccy }}</span>
      <select v-if="rows.length>1" v-model="order" :aria-label="t('银行牌价排序','Bank rate order')">
        <option value="cost">{{ t('卖出价最低','Lowest sell rate') }}</option>
        <option value="time">{{ t('最新优先','Latest first') }}</option>
      </select>
    </div>
    <p v-if="model.bankLoading&&!rows.length" class="muted" role="status">{{ t('正在加载银行牌价…','Loading bank rates…') }}</p>
    <template v-else>
      <p v-if="!rows.length" class="muted">{{ t('暂无有效的银行牌价。','No current bank rates.') }}
        <button class="text-button" @click="actions.go('markets')">{{ t('查看汇率','View rates') }}</button>
      </p>
      <div class="bank-row labels">
        <span>{{ t('银行','Bank') }}</span>
        <span>{{ t('卖出价','Sell rate') }} · CNY / {{ model.ccy }}</span>
        <span>{{ budget?t('可购金额','Amount bought'):t('购汇本金','FX principal') }}</span>
        <span>{{ budget?t('购汇差额','Amount difference'):t('本金差额','Above lowest') }}</span>
        <span>{{ t('北京时间','Beijing time') }}</span>
      </div>
      <div v-for="row in visible" :key="row.bank" class="bank-row context-region">
        <span v-if="row.manual" class="institution">{{ t(row.bank,row.en) }}</span>
        <a v-else :href="actions.safeUrl(row.url)" target="_blank" rel="noreferrer">{{ t(row.bank,row.en) }}</a>
        <a v-if="row.manual" class="manual" :href="actions.safeUrl(row.url)" target="_blank" rel="noreferrer">{{ t('官网查价','View bank rates') }}</a>
        <template v-else>
          <span class="rate" :title="String(row.rate)">{{ row.rate.toFixed(6) }}</span>
          <b>{{ budget ? model.ccy+' ' : '¥' }}{{ money(row.estimate) }}</b>
          <span class="difference" :class="{best:row.delta===0}">
            {{ row.delta ? (budget?'−'+model.ccy+' ':'+¥')+money(row.delta) : budget?t('最多','Most'):t('最低','Lowest') }}
          </span>
          <time :datetime="row.date">{{ stamp(row.date) }}</time>
        </template>
        <button v-if="canAdd" class="text-button contextual" :title="addLabel(row)" :aria-label="addLabel(row)"
                @click="actions.addCheckout(row.bank)"><Icon name="plus"/></button>
      </div>
      <PageTurner v-model="page" :pages="pages" :zh="model.zh"/>
    </template>
    <div class="line bank-actions">
      <span class="muted">{{ t('仅计购汇本金，不含汇款及收款费用。','Excludes transfer and receiving fees.') }}</span>
      <div class="action-row"><slot/></div>
    </div>
  </section>
</template>

<style scoped>
.banks { margin: 0; }
.bank-actions { margin-top: 16px; }
.bank-actions .action-row { gap: 8px; }
.heading > span { display: none; }
.manual { grid-column: 2 / span 4; font-size: 14px; }
.institution { text-align: start; }
.page-turner { margin-top: 8px; }
.heading { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 8px; align-items: center; }

.heading select { width: auto; min-height: 40px; margin: 0; font-size: 14px; }
.bank-row {
  display: grid; gap: 12px; align-items: center; padding: 4px 12px; min-height: 52px;
  grid-template-columns: minmax(0,1fr) 152px minmax(132px,1fr) 120px 120px;
  font-variant-numeric: tabular-nums; text-align: right;
}
.editable .bank-row { grid-template-columns: minmax(0,1fr) 152px minmax(132px,1fr) 120px 120px 40px; }
.bank-row > :first-child { text-align: left; }
.bank-row button { padding: 8px; }
.bank-row:not(.labels):is(:hover,:focus-within) { background: var(--surface); border-radius: 12px; }
time, .difference, .labels { font-size: 14px; color: var(--muted); }
.best { color: var(--accent-ink); font-weight: 600; }
p { margin: 12px 0; }

@container(min-width:661px) and (max-width:820px) {
  .bank-row, .editable .bank-row { padding-inline: 4px; font-size: 14px; gap: 8px; }
  .bank-row { grid-template-columns: minmax(0,1fr) 136px 128px 100px 96px; }
  .editable .bank-row { grid-template-columns: minmax(0,1fr) 136px 128px 100px 96px 40px; }
}
@container(max-width: 660px) {
  .bank-row, .editable .bank-row { padding: 8px 0; grid-template-columns: minmax(0,1fr) auto; gap: 4px 8px; font-size: 14px; }
  .bank-row > b { font-size: 16px; }
  .bank-row:has(.manual) { min-height: 72px; }
  .heading { justify-content: space-between; }
  .heading > span { display: inline; }
  .heading select { padding-inline: 8px; }
  .bank-actions .action-row :deep(button) { padding-inline: 8px; gap: 4px; }
  .bank-row > a, .institution { grid-area: 1/1; }
  .bank-row .manual { grid-area: 2/1; }
  .bank-row:has(.manual) button { grid-area: 1/2/3; }
  .bank-row > b { grid-area: 1/2; }
  .bank-row .rate { grid-area: 2/1; text-align: left; font-size: 14px; color: var(--muted); }
  .bank-row time { grid-area: 3/1; text-align: left; }
  .bank-row button { grid-area: 3/2; justify-self: end; padding: 0; width: 40px; margin-block: -8px; }
  .bank-row .difference { grid-area: 2/2; }
  .bank-row.labels { display: none; }
  .bank-actions { margin-top: 8px; gap: 8px; }
  .bank-actions .action-row { gap: 4px; }
  .bank-actions .action-row :deep(.glyph) { width: 20px; }

}
@container(min-width:661px) {
  .banks { position: relative; }
  .heading { position: absolute; right: 0; bottom: calc(100% + 16px); }
}
</style>
