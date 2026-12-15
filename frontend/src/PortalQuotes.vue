<script setup>
import { computed, ref } from 'vue'
import PageTurner from './PageTurner.vue'
import { usePages, usePageSize } from './pagination.mjs'
import Icon from './Icon.vue'
import { money, paymentTarget, providerLabel, ticketLabel } from './routes.mjs'

const props = defineProps({ model:Object, actions:Object, initialProvider:String, initialIndex:Number, inline:Boolean })
const emit = defineEmits(['close'])
const t = (zh,en) => props.model.zh ? zh : en
const task = computed(()=>props.model.task)
const target = computed(()=>paymentTarget(task.value))
const policy = computed(()=>props.model.paymentPolicy)
const channels = computed(()=>policy.value?.channels||[])
const banks = computed(()=>policy.value?.exclusive ? [] : props.model.bankSources)
const custom = ref(false)
const bankSource = name => banks.value.find(row => row.bank===name)
const providerLink = name => (bankSource(name)?.url ||
  (channels.value.includes(name) && !policy.value?.reference ? instructions.value : '')).split(/[?#]/)[0]
const instructions = computed(()=>props.actions.safeUrl(policy.value?.url || task.value.schoolURL || task.value.guide?.url))
const saved = computed(()=>(task.value.tickets||[]).map((ticket,index)=>({
  ticket,index,route:props.model.snapshot?.all.find(row=>row.ticketId==='portal:'+(ticket.id||'legacy-'+index)),
})))
const { page, pages, visible } = usePages(saved,usePageSize({ mobile:3, compact:4, desktop:5, large:7 }))
const local = timestamp=>{
  const date = new Date(timestamp)
  return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16)
}
const raw = cents => Number.isFinite(cents) ? (cents/100).toFixed(2) : ''
const error = ref('')
const editing = ref(null)
const draft = ref(null)
function edit(index=-1, initial=null){
  const savedTicket = task.value.tickets?.[index]
  const provider = initial ?? (savedTicket?.provider || savedTicket?.name || (channels.value.length===1?channels.value[0]:''))
  custom.value = !policy.value?.exclusive && (initial==='' || !!provider&&!channels.value.includes(provider)&&!bankSource(provider))
  draft.value = {
    provider,method:savedTicket?.method||'',url:savedTicket?.url||providerLink(provider),
    net:task.value.budget?'':raw(target.value),
    pay:task.value.budget?raw(target.value):'',
    fee:'',transit:savedTicket?.transit??'',
    at:local(Date.now()),exp:'',checked:false,
  }
  editing.value=index
  error.value=''
}
if (props.inline || !saved.value.length) edit(props.initialIndex,props.initialProvider)
function cancel(){
  if(props.inline) emit('close')
  else if(saved.value.length) editing.value=null
  else props.actions.go('compare')
}
function chooseProvider(value){
  custom.value=value==='other'
  const provider=custom.value?'':value
  // A total, expiry or acknowledgement never carries over to a different provider.
  Object.assign(draft.value, { provider, url:providerLink(provider), method:'', fee:'', transit:'',
    at:local(Date.now()), exp:'', checked:false, [task.value.budget?'net':'pay']:'' })
  error.value=''
}
function submit(event){
  const invalid=event.currentTarget.querySelector(':invalid')
  if(invalid){
    const section=invalid.closest('details')
    if(section)section.open=true
    invalid.focus()
    invalid.reportValidity()
    return
  }
  try{
    props.actions.saveTicket(draft.value,editing.value)
    emit('close')
  }catch(e){ error.value=e.message }
}
function remove(index){
  if(!window.confirm(t('删除这条报价？','Delete this quote?')))return
  editing.value=null
  props.actions.removeTicket(index)
  if(!task.value.tickets?.length)edit()
}
</script>
<template>
  <div class="checkout">
    <div class="line">
      <h2>{{ model.schoolLabel || t('收款方未填写','Missing recipient') }}</h2>
      <a v-if="instructions" :href="instructions" target="_blank" rel="noreferrer">{{ policy?.reference?t('学校费用说明','School fee information'):t('缴费指引','Payment instructions') }}</a>
    </div>
    <p v-if="!inline && task.programName" class="muted">{{ task.programName }}</p>
    <div class="line">
      <strong>{{ task.budget?t('预算','Budget'):t('待到账','Amount due') }} · {{ task.budget?'CNY':model.ccy }} {{ money(target) }}</strong>
      <button v-if="!inline" class="text-button" @click="actions.go('compare')">{{ t('返回比价','Back to comparison') }}</button>
    </div>
    <div v-if="!task.schoolKey||!(target>0)" class="action-row">
      <button v-if="task.schoolKey && !task.budget && +task.amount>0" class="primary" @click="actions.go('home')">{{ t('账单已结清 · 查看总览','Invoice covered · View overview') }}</button>
      <button v-else class="primary" @click="actions.details()">{{ t('填写缴费信息','Edit payment details') }}</button>
    </div>
    <template v-else>
      <div v-if="editing===null" class="action-row">
        <button class="primary" @click="edit()"><Icon name="plus"/>{{ t('录入官网报价','Add checkout quote') }}</button>
      </div>
      <form v-else id="portal-editor" novalidate @submit.prevent="submit">
        <h2 v-if="!inline">{{ editing===-1?t('录入官网报价','Add checkout quote'):t('重新核价','Update quote') }}</h2>
        <div class="formgrid">
          <label>{{ t('缴费渠道','Provider') }}
            <select id="ptName" :value="custom?'other':draft.provider" @change="chooseProvider($event.target.value)" required>
              <option disabled value="">{{ t('选择渠道','Select provider') }}</option>
              <option v-for="name in channels" :key="name" :value="name">{{ providerLabel(name,model.zh) }}</option>
              <optgroup v-if="banks.length" :label="t('银行','Banks')">
                <option v-for="row in banks" :key="row.bank" :value="row.bank">{{ t(row.bank,row.en) }}</option>
              </optgroup>
              <option v-if="!policy?.exclusive" value="other">{{ t('其他渠道','Other provider') }}</option>
            </select>
          </label>
          <label v-if="custom" class="wide">{{ t('渠道名称','Provider name') }}
            <input id="ptCustom" v-model.trim="draft.provider" required maxlength="64" autocomplete="off">
          </label>
          <label v-if="task.budget">{{ t('净到账金额','Net credit') }} · {{ model.ccy }}
            <input id="ptNet" v-model="draft.net" type="number" step=".01" min=".01" max="9999999.99" inputmode="decimal" required>
          </label>
          <label v-else>{{ t('含费总额','Total including fees') }} · CNY
            <input id="ptPay" v-model="draft.pay" type="number" step=".01" min=".01" max="999999999.99" inputmode="decimal" required>
          </label>
          <label>{{ t('处理时间（工作日）','Processing (business days)') }}
            <input id="ptTransit" v-model="draft.transit" type="number" step="1" min="0" max="60" inputmode="numeric" required>
          </label>
          <label>{{ t('有效期至（本地）','Valid until (local)') }}
            <input id="ptExp" v-model="draft.exp" type="datetime-local" required>
          </label>
          <label class="wide">{{ t('公开来源链接','Public source URL') }}
            <input id="ptURL" v-model.trim="draft.url" type="url" placeholder="https://" required maxlength="600" autocomplete="off">
          </label>
        </div>
        <details class="workspace-details">
          <summary>{{ t('付款方式、手续费与报价时间','Payment method, fees and quote time') }}</summary>
          <div class="formgrid">
            <label>{{ t('付款方式（选填）','Method (optional)') }}
              <input id="ptMethod" v-model.trim="draft.method" maxlength="64">
            </label>
            <label>{{ t('其中手续费（选填）','Included fee (optional)') }} · CNY
              <input id="ptFee" v-model="draft.fee" type="number" step=".01" min="0" max="999999999.99" inputmode="decimal">
            </label>
            <label class="wide">{{ t('报价时间（本地）','Quoted at (local)') }}
              <input id="ptAt" v-model="draft.at" type="datetime-local" required>
            </label>
          </div>
        </details>
        <label class="verification"><input id="ptCheck" v-model="draft.checked" type="checkbox" required>
          {{ t('我已核对收款方、官网金额、适用条件和处理时间。','I checked the recipient, checkout total, eligibility and processing time.') }}
        </label>
        <p v-if="error" class="validation" role="alert">{{ error }}</p>
        <div class="action-end">
          <button type="button" @click="cancel">{{ t('取消','Cancel') }}</button>
          <button type="submit">{{ t('保存并比价','Save and compare') }}</button>
        </div>
      </form>
      <div v-if="saved.length && !inline && editing===null" class="saved">
        <h2>{{ t('已录入的报价','Saved quotes') }}</h2>
        <article v-for="{ticket,index,route} in visible" :key="ticket.id||index" class="line context-region">
          <div>
            <b>{{ ticketLabel(ticket,model) }} · ¥{{ money(ticket.pay) }}</b>
            <p class="muted">{{ ticket.ccy }} {{ money(ticket.net) }} ·
              {{ route?.reason || (route?.rows ? t('可参与比价','Eligible') : t('待核实','Needs review')) }}</p>
          </div>
          <div class="action-row">
            <button class="contextual" @click="remove(index)">{{ t('删除','Delete') }}</button>
            <button @click="edit(index)">{{ t('重新核价','Update quote') }}</button>
          </div>
        </article>
        <PageTurner v-model="page" :pages="pages" :zh="model.zh"/>
      </div>
    </template>
  </div>
</template>
<style scoped>
.checkout { max-width: 752px; }
.line h2 { margin-bottom: 0; }
.line { margin-bottom: 12px; }
.saved { margin-top: 24px; }
.wide { grid-column: 1 / -1; }
.workspace-details { margin: 12px 0; }
.verification { display: flex; align-items: start; gap: 12px; }
.verification input { flex: none; margin: 4px 0 0; }
.line a { font-size: 14px; }
.formgrid { grid-template-columns: repeat(2,minmax(0,1fr)); margin-block: 20px; }
input, select { min-width: 0; }
article { padding-block: 8px; }
article p { margin-top: 4px; }
@media(max-width:560px) {
  .formgrid { grid-template-columns: 1fr; gap: 12px; margin-block: 16px; }
  .formgrid > label { gap: 4px; }
  .line { gap: 4px 12px; margin-bottom: 8px; }
  .action-end { margin-top: 16px; }
}
</style>
