<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import Modal from './Modal.vue'
import Icon from './Icon.vue'
import SchoolPicker from './SchoolPicker.vue'
import { schoolSelection, taskSchool } from './catalog.mjs'

const props = defineProps({ model: Object, actions: Object, focus: String })
const emit = defineEmits(['close'])
const t = (zh, en) => props.model.zh ? zh : en
const form = ref(null)
const task = props.model.task
const recipientLocked = !!task.ledger && !props.model.demo
const fields = ['budget', 'amount', 'paid', 'b', 'today', 'due', 'single', 'daily', 'split', 'cut', 'post', 'pad', 'h']
if (!task.advanced) fields.push('a0', 'a1', 'a2', 'wire')
const draft = reactive(Object.fromEntries(fields.map(key => [key, task[key] ?? ''])))
for (const key of ['amount', 'b', 'single', 'daily']) {
  if (!Number(draft[key])) draft[key] = ''
}
const picker = ref(null)
const recipient = ref(task.schoolKey || '')
const school = ref(schoolSelection({
  ...props.model.schools.find(s => s.schoolId && s.schoolId === task.schoolId),
  ...task, name:task.schoolKey, url:task.schoolURL,
}, props.model.zh))
const cmu = computed(() => !props.model.demo && !draft.budget &&
  props.actions.isCmuTask({ ...taskSchool(school.value), ccy: props.model.ccy }))
const canDefer = computed(() => !props.model.demo && (!Number(task.single) || !Number(task.daily)))
const moneyInput = { inputmode: 'decimal', max: '9999999.99', step: '0.01' }
const year = ref(draft.due.slice(0, 4) || props.model.today.slice(0, 4))
const holidays = ref(null)
const loading = ref(false)
const holidayError = ref('')
const dates = () => draft.h.split(/[,，\n]/).map(day => day.trim()).filter(Boolean)
const validDay = day => /^20\d\d-\d\d-\d\d$/.test(day) &&
  Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0, 10) === day

async function previewHolidays() {
  holidays.value = null
  holidayError.value = ''
  if (!/^20\d\d$/.test(year.value)) {
    holidayError.value = t('年份应为 2000 至 2099。', 'Enter a year from 2000 to 2099.')
    return
  }
  loading.value = true
  try {
    holidays.value = await props.actions.request('holidays', { year: Number(year.value) })
  } catch {
    holidayError.value = t('未能获取节假日，请稍后重试。', 'Could not load holidays. Try again later.')
  } finally {
    loading.value = false
  }
}
function mergeHolidays() {
  draft.h = [...new Set([...dates(), ...holidays.value.CN, ...holidays.value.US])].sort().join(', ')
  holidays.value = null
}
function reveal(input, message = '') {
  if (!input) return
  const details = input.closest('details')
  if (details) details.open = true
  input.focus()
  if (message) {
    input.setCustomValidity(message)
    input.reportValidity()
    input.setCustomValidity('')
  }
}
onMounted(() => {
  if (props.focus) reveal(document.getElementById(props.focus)?.querySelector('input, textarea, button'))
})

function save() {
  const invalid = form.value.querySelector(':invalid')
  if (invalid) {
    reveal(invalid)
    invalid.reportValidity()
    return
  }
  const changes = {}
  if (!props.model.demo && !recipientLocked) {
    if (picker.value && !picker.value.confirm()) return
    const selection = draft.budget
      ? schoolSelection({ name:recipient.value, url:recipient.value === task.schoolKey ? task.schoolURL : '' })
      : school.value
    if (!selection.schoolKey.trim()) return reveal(form.value.elements.schoolKey, t('请输入学校或收款方。', 'Enter a school or recipient.'))
    for (const [key,value] of Object.entries(taskSchool(selection))) {
      if (value !== (task[key] || '')) changes[key] = value
    }
  }
  if (!draft.budget && Number(draft.paid) > Number(draft.amount)) {
    return reveal(form.value.elements.paid, t('已入账金额不能超过账单金额。', 'Credit cannot exceed the invoice amount.'))
  }
  if (!dates().every(validDay)) {
    return reveal(form.value.elements.h, t('请输入有效日期，格式为 YYYY-MM-DD。', 'Enter valid dates in YYYY-MM-DD format.'))
  }
  if (draft.h !== task.h) draft.h = [...new Set(dates())].sort().join(',')
  if (cmu.value) draft.split = false
  if (canDefer.value) {
    if (!draft.single) draft.single = 0
    if (!draft.daily) draft.daily = 0
  }
  const inactive = draft.budget ? ['amount', 'paid'] : ['b']
  for (const key of fields) {
    if (!inactive.includes(key) && draft[key] !== task[key]) changes[key] = draft[key]
  }
  props.actions.updatePayment(changes)
  emit('close')
}
</script>

<template>
  <Modal id="paymentDetails" :zh="model.zh" :title="t('缴费信息', 'Payment details')" @close="emit('close')">
    <form id="inputs" ref="form" novalidate @submit.prevent="save">
      <template v-if="recipientLocked">
        <div class="line">
          <b>{{ model.schoolLabel }}<template v-if="task.programName"> · {{ task.programName }}</template></b>
          <button type="button" class="text-button" @click="emit('close'); actions.newPayment()">{{ t('另建缴费','New payment') }}</button>
        </div>
        <p class="muted">{{ t('修改账单后，已跟踪的方案仍保留原金额和日期。','The tracked plan keeps its original amounts and dates.') }}</p>
      </template>
      <div v-else id="lbudget" class="choices">
        <button type="button" :aria-pressed="!draft.budget" @click="draft.budget = false">
          <Icon name="school"/>{{ t('学费', 'Tuition') }}
        </button>
        <button type="button" :aria-pressed="draft.budget" @click="draft.budget = true">
          <Icon name="wallet"/>{{ t('生活费', 'Living expenses') }}
        </button>
      </div>
      <template v-if="!model.demo && !recipientLocked">
        <label v-if="draft.budget" id="lschoolKey">{{ t('收款方', 'Recipient') }}
          <input v-model="recipient" name="schoolKey" required maxlength="120" autocomplete="off">
        </label>
        <SchoolPicker v-else ref="picker" v-model="school" :model="model" editing/>
        <p v-if="!draft.budget && school.currency && school.currency!==model.ccy" class="muted">
          {{ t('账单币种为 '+model.ccy+'，请核对学校的收款币种。','This invoice uses '+model.ccy+'. Check the university’s payment currency.') }}
        </p>
      </template>
      <div class="cols">
        <label v-if="draft.budget" id="lb">{{ t('预算', 'Budget') }} · CNY
          <input v-model="draft.b" type="number" v-bind="moneyInput" min="0.01" required>
        </label>
        <template v-else>
          <label id="lamount">{{ t('账单金额', 'Invoice amount') }} · {{ model.ccy }}
            <input v-model="draft.amount" type="number" v-bind="moneyInput" min="0.01" required>
          </label>
          <label id="lpaid">{{ t('已入账金额', 'Already credited') }} · {{ model.ccy }}
            <input v-model="draft.paid" type="number" v-bind="moneyInput" name="paid" min="0" required>
          </label>
        </template>
        <label id="ldue" :class="{ full: !draft.budget }">{{ t('入账截止日', 'Credit deadline') }}
          <input v-model="draft.due" type="date" :min="draft.today || '2000-01-01'" max="2099-12-31" required>
        </label>
        <label id="lsingle">{{ t('单笔限额', 'Per-transfer limit') }} · {{ model.ccy }}
          <input v-model="draft.single" type="number" v-bind="moneyInput" min="0.01" :required="!canDefer" :placeholder="canDefer?t('待核实','Unverified'):''">
        </label>
        <label id="ldaily">{{ t('每日限额', 'Daily limit') }} · {{ model.ccy }}
          <input v-model="draft.daily" type="number" v-bind="moneyInput" min="0.01" :required="!canDefer" :placeholder="canDefer?t('待核实','Unverified'):''">
        </label>
      </div>
      <label v-if="!cmu" id="lsplit">
        <input v-model="draft.split" type="checkbox">{{ t('收款方允许分笔汇款', 'Recipient accepts multiple transfers') }}
      </label>

      <details class="workspace-details">
        <summary>{{ t('汇款日程', 'Transfer schedule') }}</summary>
        <div class="cols">
          <label id="ltoday" class="full">{{ model.demo ? t('模拟日期', 'Simulation date') : t('计划起始日', 'Planning date') }}
            <input v-model="draft.today" type="date" :min="task.advanced ? '2000-01-01' : '2026-12-08'" max="2099-12-31" required>
          </label>
          <label id="lpost">{{ t('入账时间（工作日）', 'Posting (business days)') }}
            <input v-model="draft.post" type="number" inputmode="numeric" min="0" max="60" step="1" required>
          </label>
          <label id="lpad">{{ t('预留时间（工作日）', 'Buffer (business days)') }}
            <input v-model="draft.pad" type="number" inputmode="numeric" min="0" max="60" step="1" required>
          </label>
        </div>
        <label id="lcut"><input v-model="draft.cut" type="checkbox">{{ t('已过当日银行截单时间', 'Bank cutoff has passed') }}</label>
        <label id="lh">{{ t('休业日期（逗号分隔）', 'Closure dates (comma-separated)') }}
          <textarea v-model="draft.h" name="h" rows="2" placeholder="2026-12-25, 2027-01-01"/>
        </label>
        <div class="holiday-tools">
          <label>{{ t('年份', 'Year') }}
            <input v-model="year" inputmode="numeric" maxlength="4" :disabled="loading" @input="holidays = null; holidayError = ''" @keydown.enter.prevent="previewHolidays">
          </label>
          <button type="button" :disabled="loading" @click="previewHolidays">
            {{ loading ? t('查询中…', 'Loading…') : t('预览中美节假日', 'Preview CN / US holidays') }}
          </button>
        </div>
        <p v-if="holidayError" class="validation" role="alert">{{ holidayError }}</p>
        <div v-if="holidays" class="preview" aria-live="polite">
          <b>{{ t('全国性节假日', 'National holidays') }} · Nager.Date</b>
          <p v-for="code in ['CN','US']" :key="code">{{ code }} · {{ holidays[code].join(', ') || t('暂无数据', 'Unavailable') }}</p>
          <button v-if="holidays.CN.length || holidays.US.length" type="button" @click="mergeHolidays">
            {{ t('合并到休业日期', 'Add to closure dates') }}
          </button>
        </div>
      </details>
      <details v-if="!task.advanced" class="workspace-details">
        <summary>{{ t('收款方接受的模拟渠道', 'Accepted demo routes') }}</summary>
        <label v-for="(channel, i) in ['Campus Direct', 'Express Education', 'International Wire']" :id="'la' + i" :key="channel">
          <input v-model="draft['a' + i]" type="checkbox">{{ channel }}
        </label>
        <label v-if="draft.a2" id="lwire">{{ t('每笔电汇扣费 · USD', 'Wire deduction per transfer · USD') }}
          <input v-model="draft.wire" type="number" v-bind="moneyInput" min="0" :placeholder="t('未知时留空', 'Leave blank if unknown')">
        </label>
      </details>
      <div class="action-end">
        <button type="button" @click="emit('close')">{{ t('取消', 'Cancel') }}</button>
        <button type="submit">{{ t('保存', 'Save') }}</button>
      </div>
    </form>
  </Modal>
</template>

<style scoped>
#paymentDetails { inline-size: min(600px, calc(100% - 32px)); }
.choices, .cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 16px; }
.choices { gap: 8px; margin-bottom: 24px; }
.choices button { padding: 8px; }
.choices [aria-pressed=true] { color: var(--accent); background: var(--accent-soft); font-weight: 600; }
.cols label { display: flex; flex-direction: column; justify-content: end; }
.full { grid-column: 1 / -1; }
input, textarea { min-width: 0; }
.holiday-tools { display: flex; flex-wrap: wrap; gap: 12px; align-items: end; }
.holiday-tools input { width: 88px; margin: 4px 0 0; }
.holiday-tools button { min-height: 44px; }
.preview { margin-top: 20px; font-size: 14px; }
.preview p { color: var(--muted); margin-block: 8px 16px; }
.workspace-details { margin-block: 8px; }
@media (max-width: 480px) {
  .choices :deep(.glyph) { display: none; }
  .cols { gap: 0 12px; }
  #lb, .cols label:has(input[type=date]) { grid-column: 1 / -1; }
  input { padding-inline: 8px; }
}
</style>
