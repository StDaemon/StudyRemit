<script setup>
import { computed, nextTick, reactive, ref } from 'vue'
import Modal from './Modal.vue'
import Icon from './Icon.vue'
import SchoolPicker from './SchoolPicker.vue'
import { schoolSelection, suggestedCurrency, taskSchool } from './catalog.mjs'

const props = defineProps({ model: Object, actions: Object, initialSchool: Object })
const emit = defineEmits(['close'])
const t = (zh,en) => props.model.zh ? zh : en
const picker = ref(null)
const school = ref(schoolSelection(props.initialSchool || {}, props.model.zh))
const step = ref(school.value.programId ? 2 : 1)
const error = ref('')
const draft = reactive({
  name:'', recipient:'', ccy:suggestedCurrency(school.value, props.model), budget:false,
  amount:'', paid:'', due:props.model.defaultDue, single:'', daily:'', split:false,
})
const recipient = computed(() => (draft.budget ? draft.recipient : school.value.schoolKey).trim())
const billing = computed(() => step.value === 2 || draft.budget)
const title = computed(() => billing.value ? t('缴费信息','Payment details') : t('学校与项目','Choose a school'))
const balance = computed(() => Math.round(draft.amount*100) - Math.round(draft.paid*100))
const hasCredit = computed(() => !draft.budget && draft.paid>0 && balance.value>=0)
const submitLabel = computed(() => {
  if (!billing.value) return t('下一步','Continue')
  return hasCredit.value && !balance.value ? t('保存账单','Save invoice') : t('开始比价','Compare routes')
})
const canSplit = computed(() => draft.budget || !props.actions.isCmuTask({ ...taskSchool(school.value), ccy:draft.ccy }))

function changeCurrency(currency) {
  if (draft.ccy === currency) return
  if (!draft.budget && draft.ccy) Object.assign(draft, { amount:'', paid:'' })
  Object.assign(draft, { ccy:currency, single:'', daily:'', split:false })
}
function purpose(budget) {
  if (budget === draft.budget) return
  error.value = ''
  Object.assign(draft, { budget, name:'', amount:'', paid:'', single:'', daily:'', split:false,
    ccy:budget ? props.model.ccy : suggestedCurrency(school.value, props.model) })
}
function selectSchool(value) {
  if (value.schoolKey !== school.value.schoolKey || value.schoolId !== school.value.schoolId) {
    changeCurrency(suggestedCurrency(value, props.model))
    Object.assign(draft,{ paid:'', split:false, name:'' })
  }
  school.value = value
  error.value = ''
}
function move(to) {
  step.value = to
  error.value = ''
  nextTick(() => {
    document.getElementById('new6').closest('dialog').scrollTop = 0
    document.getElementById(to===1 ? 'recipient6' : draft.ccy ? 'amount6' : 'cc6')?.focus({ preventScroll:true })
  })
}
function create() {
  const payee = draft.budget ? recipient.value : school.value.label || recipient.value
  const name = draft.name.trim() || payee.trim().slice(0,48) + (draft.budget ? t(' · 生活费',' · Living expenses') : t(' · 学费',' · Tuition'))
  try {
    const { schoolKey, ...details } = taskSchool(school.value)
    props.actions.createPayment({
      name, recipient:recipient.value, ccy:draft.ccy, budget:draft.budget, due:draft.due,
      ...(draft.budget ? { b:draft.amount } : { ...details, amount:draft.amount, paid:draft.paid || 0 }),
      single:draft.single || 0, daily:draft.daily || 0, split:canSplit.value && draft.split,
    })
    emit('close')
  } catch(e) { error.value = props.actions.localize(e.message) }
}
function validationMessage(field) {
  if (field.id==='recipient6') return draft.budget ? t('请输入收款方。','Enter a recipient.') : t('请输入学校名称。','Enter a school.')
  if (field.id==='cc6') return t('请按账单选择收款币种。','Select the currency on your invoice.')
  if (field.id==='due6') return t('请选择今天或以后的入账截止日。','Choose today or a later credit deadline.')
  if (field.id==='paid6') return t('已入账金额须在 0 和账单金额之间，最多两位小数。','Enter a credit from zero to the invoice amount with up to two decimals.')
  return t('请输入 0.01 至 9,999,999.99 的金额，最多两位小数。','Enter 0.01 to 9,999,999.99 with up to two decimals.')
}
function submit(event) {
  error.value = ''
  const form=event.currentTarget
  const invalid=!recipient.value ? form.querySelector('#recipient6') : form.querySelector(':invalid')
  if (invalid) {
    const section=invalid.closest('details')
    if (section) section.open=true
    invalid.focus()
    invalid.setCustomValidity(validationMessage(invalid))
    invalid.reportValidity()
    invalid.setCustomValidity('')
    return
  }
  if (!billing.value) {
    if (!picker.value.confirm()) return
    return move(2)
  }
  create()
}
</script>
<template>
  <Modal id="newPayment" :zh="model.zh" :title="title" @close="emit('close')">
    <form id="new6" novalidate @submit.prevent="submit">
      <div v-if="!draft.budget" class="steps" role="progressbar" :aria-label="title" aria-valuemin="1"
           aria-valuemax="2" :aria-valuenow="step">
        <i/><i :class="{ pending:step===1 }"/>
      </div>
      <template v-if="step===1">
        <div class="choices">
          <button type="button" :aria-pressed="!draft.budget" @click="purpose(false)"><Icon name="school"/>{{ t('学费','Tuition') }}</button>
          <button type="button" :aria-pressed="draft.budget" @click="purpose(true)"><Icon name="wallet"/>{{ t('生活费','Living expenses') }}</button>
        </div>
        <label v-if="draft.budget">{{ t('收款方','Recipient') }}
          <input id="recipient6" v-model="draft.recipient" maxlength="120" required autocomplete="off">
        </label>
        <SchoolPicker v-else ref="picker" :model="model" :model-value="school" @update:model-value="selectSchool"/>
      </template>
      <div v-else class="summary">
        <b>{{ school.label || recipient }}</b>
        <small v-if="school.programName">{{ school.programName }}</small>
      </div>
      <template v-if="billing">
        <div v-if="!draft.budget && school.currency && !model.currencies.includes(school.currency)" class="warning">
          {{ t(school.currency+' 暂不支持比价，请核对账单币种。','Quotes unavailable for '+school.currency+'. Check the invoice currency.') }}
          <a v-if="school.site" :href="school.site" target="_blank" rel="noreferrer">{{ t('学校官网','University website') }}</a>
        </div>
        <div class="cols">
          <label>{{ draft.budget?t('预算 · CNY','Budget · CNY'):t('账单金额','Invoice amount') }}
            <input id="amount6" v-model="draft.amount" type="number" inputmode="decimal" min="0.01" step="0.01" max="9999999.99" required>
          </label>
          <label>{{ t('收款币种','Currency') }}
            <select id="cc6" :value="draft.ccy" required @change="changeCurrency($event.target.value)">
              <option disabled value="">{{ t('请选择','Select') }}</option>
              <option v-for="code in model.currencies" :key="code">{{code}}</option>
            </select>
          </label>
        </div>
        <div :class="{pair:!draft.budget}">
          <label v-if="!draft.budget">{{ t('已入账金额（选填）','Already credited (optional)') }}
            <input id="paid6" v-model="draft.paid" type="number" inputmode="decimal" min="0" step="0.01" :max="draft.amount" placeholder="0.00">
          </label>
          <label>{{ t('入账截止日','Credit deadline') }}<input id="due6" v-model="draft.due" type="date" :min="model.today" max="2099-12-31" required></label>
        </div>
        <div v-if="hasCredit" class="line" role="status">
          <span>{{ t('待到账金额','Amount due') }}</span>
          <b>{{ draft.ccy }} {{ (balance/100).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2}) }}</b>
        </div>
        <details class="workspace-details">
          <summary>{{ t('汇款限额与其他设置（选填）','Transfer limits and options (optional)') }}</summary>
          <div class="pair">
            <label>{{ t('单笔限额','Per-transfer limit') }} {{ draft.ccy }}
              <input id="single6" v-model="draft.single" type="number" inputmode="decimal" min="0.01" step="0.01" max="9999999.99">
            </label>
            <label>{{ t('每日限额','Daily limit') }} {{ draft.ccy }}
              <input id="daily6" v-model="draft.daily" type="number" inputmode="decimal" min="0.01" step="0.01" max="9999999.99">
            </label>
          </div>
          <label v-if="canSplit">
            <input v-model="draft.split" type="checkbox">{{ t('收款方允许分笔汇款','Recipient accepts multiple transfers') }}
          </label>
          <label>{{ t('缴费名称','Payment name') }}<input id="title6" v-model="draft.name" maxlength="64"></label>
        </details>
      </template>
      <p v-if="error" role="alert" class="validation">{{ error }}</p>
      <div class="action-end">
        <button v-if="step===1" type="button" @click="emit('close')">{{ t('取消','Cancel') }}</button>
        <button v-else type="button" class="text-button" @click="move(1)">{{ t('上一步','Back') }}</button>
        <button type="submit">{{ submitLabel }}</button>
      </div>
    </form>
  </Modal>
</template>
<style scoped>
.cols { display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: end; gap: 16px; }
.pair { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); align-items: end; column-gap: 16px; }
.workspace-details { margin: 0; }
.workspace-details summary { font-size: 14px; font-weight: 500; }
.line { margin: 4px 0 12px; }
.cols select { min-width: 100px; }
input { min-width: 0; }
.summary { display: grid; gap: 4px; margin-bottom: 16px; }
.warning { margin-bottom: 16px; font-size: 14px; }
.choices,.steps { display: flex; gap: 8px; margin-bottom: 24px; }
.choices button { flex: 1; padding: 8px; }
.choices [aria-pressed=true] { color: var(--accent); background: var(--accent-soft); font-weight: 600; }
.steps i { flex: 1; height: 4px; border-radius: 8px; background: var(--accent); }
.steps .pending { background: var(--line); }
@media(max-width:480px) {
  #newPayment { inline-size: calc(100% - 32px); padding: 20px; }
  .steps, .choices { margin-bottom: 16px; }
  .pair { grid-template-columns: minmax(0,1fr); }
  .action-end { margin-top: 20px; gap: 8px; }
  .action-end button { padding-inline: 8px; }
  .choices :deep(.glyph) { display: none; }
  .choices button { flex-basis: auto; }
}
</style>
