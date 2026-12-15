<script setup>
import { computed, nextTick, ref, useId, watch } from 'vue'
import { degreeNames, exactMatches, schoolLocation, usePrograms, publicLink, recentSchools, schoolMatch, schoolSelection, searchCatalog } from './catalog.mjs'

const props = defineProps({ model:Object, modelValue:Object, editing:Boolean })
const emit = defineEmits(['update:modelValue'])
const t = (zh,en) => props.model.zh ? zh : en
const selection = computed(() => props.modelValue)
const schools = computed(() => props.model.schools)
const chosen = ref(Boolean(selection.value.schoolKey) && !selection.value.searching)
const editingProgram = ref(!selection.value.programId)
const expanded = ref(!props.editing && !chosen.value)
const changed = ref(Boolean(selection.value.searching))
const active = ref(-1)
const issue = ref('')
const listId = useId()
const list = ref(null)
const input = ref(null)
const levels = computed(() => degreeNames(props.model.zh))
const level = ref('')
const faculty = ref('')
const selectedSchool = computed(() => schools.value.find(x => x.schoolId && x.schoolId === selection.value.schoolId))
const { programs, loading, failed } = usePrograms(() => selectedSchool.value?.schoolId)
const selectedProgram = computed(() => programs.value.find(x => x.id === selection.value.programId))
const availableLevels = computed(() => Object.keys(levels.value).filter(key => programs.value.some(p => p.level === key)))
const byLevel = computed(() => programs.value.filter(p => !level.value || p.level === level.value))
const faculties = computed(() => [...new Set(byLevel.value.map(p => p.faculty).filter(Boolean))].sort())
const filteredPrograms = computed(() => byLevel.value.filter(p => !faculty.value || p.faculty === faculty.value))
const query = computed(() => chosen.value ? selection.value.programName : selection.value.schoolKey)
const recent = computed(() => chosen.value || query.value ? [] : recentSchools(schools.value, props.model.recentSchoolIds))
const rows = computed(() => {
  if (chosen.value) return searchCatalog(filteredPrograms.value, query.value)
  if (recent.value.length) return [...recent.value, ...schools.value.filter(s => !recent.value.includes(s))]
  return searchCatalog(schools.value, query.value)
})
const showing = computed(() => expanded.value && (!chosen.value || editingProgram.value) && rows.value.length > 0)
const label = row => t(row.zh || row.name, row.name)
watch([query, level, faculty, programs, chosen], () => {
  active.value = -1
  if (list.value) list.value.scrollTop = 0
})

function update(value) {
  changed.value = true
  issue.value = ''
  emit('update:modelValue', value)
}
function type(value) {
  expanded.value = true
  update(chosen.value ? { ...selection.value, programId:'', programName:value } : { ...schoolSelection({name:value}), searching:true })
}
function choose(row, keyboard=false) {
  if (chosen.value) {
    update({ ...selection.value, programId:row.id, programName:row.name })
    editingProgram.value = false
    expanded.value = false
    nextTick(() => document.getElementById(listId + '-program')?.focus({ preventScroll:true }))
  } else {
    update(schoolSelection(row, props.model.zh))
    chosen.value = true
    editingProgram.value = true
    expanded.value = false
    if (keyboard) nextTick(() => input.value?.focus({ preventScroll:true }))
  }
}
function changeSchool() {
  chosen.value = false
  level.value = faculty.value = ''
  type('')
  nextTick(() => input.value?.focus())
}
function changeProgram() {
  editingProgram.value = true
  type('')
  nextTick(() => input.value?.focus())
}
function navigate(event) {
  if (event.isComposing) return
  if (event.key === 'Escape' && expanded.value) {
    event.preventDefault()
    expanded.value = false
    active.value = -1
  } else if (event.key === 'Enter' && showing.value) {
    const match = active.value < 0 ? exactMatches(rows.value, query.value) : [rows.value[active.value]]
    if (match.length === 1) {
      event.preventDefault()
      choose(match[0],true)
    }
  } else if (['ArrowDown','ArrowUp'].includes(event.key) && rows.value.length) {
    event.preventDefault()
    expanded.value = true
    const count = rows.value.length
    active.value = event.key === 'ArrowDown' ? (active.value+1)%count : (active.value<1 ? count : active.value)-1
    nextTick(() => list.value?.querySelector('[aria-selected="true"]')?.scrollIntoView({block:'nearest'}))
  }
}
function confirm() {
  if (!changed.value || chosen.value && selection.value.programId) return true
  if (!chosen.value) {
    const result = schoolMatch(rows.value,query.value)
    if (result.school) {
      choose(result.school)
      return true
    }
    issue.value = result.issue==='ambiguous'
      ? t('请选择具体学校或校区。','Select a university or campus.')
      : t('请选择学校，或确认使用手填名称。','Select a school or use the name you entered.')
  } else {
    const matches = exactMatches(rows.value, query.value)
    if (matches.length===1) choose(matches[0])
    if (matches.length<2) return true
    issue.value = t('请选择具体项目。','Select a programme.')
  }
  expanded.value = true
  input.value?.focus()
  return false
}
defineExpose({ confirm })
</script>

<template>
  <div id="lschoolKey" class="school-picker" :class="{chosen}">
    <div v-if="chosen" class="selection">
      <div>
        <b>{{ selectedSchool ? label(selectedSchool) : selection.schoolKey }}</b>
        <small v-if="selectedSchool">{{ schoolLocation(selectedSchool, model.zh) }}</small>
      </div>
      <button id="recipient6" class="text-button" type="button" :aria-label="t('更换学校','Change school')" @click="changeSchool">{{ t('更换学校','Change') }}</button>
    </div>
    <div v-if="chosen && (selection.site || selection.schoolURL)" class="links">
      <a v-if="selection.site" :href="selection.site" target="_blank" rel="noreferrer">{{ t('学校官网','Website') }}</a>
      <a v-if="selection.schoolURL" :href="selection.schoolURL" target="_blank" rel="noreferrer">
        {{ selectedSchool?.reference ? t('学校费用说明','Tuition and fees') : t('缴费指引','Payment guide') }}
      </a>
    </div>
    <div v-if="chosen && !editingProgram" class="selection">
      <div>
        <small>{{ t('专业项目','Programme') }}</small>
        <b>{{ selectedProgram ? label(selectedProgram) : selection.programName }}</b>
        <a v-if="publicLink(selectedProgram?.url)" :href="selectedProgram.url" target="_blank" rel="noreferrer">{{ t('项目来源','Programme source') }}</a>
      </div>
      <button :id="listId + '-program'" class="text-button" type="button" :aria-label="t('更换项目','Change programme')" @click="changeProgram">{{ t('更换项目','Change') }}</button>
    </div>
    <label v-else>
      {{ chosen ? t('专业项目（选填）','Programme (optional)') : t('学校或收款方','School or recipient') }}
      <input :id="chosen?'program6':'recipient6'" :key="chosen" ref="input" :value="query" :name="chosen?'programName':'schoolKey'"
             :maxlength="chosen?180:120" :required="!chosen" autocomplete="off" role="combobox" aria-autocomplete="list"
             :aria-expanded="showing" :aria-controls="showing?listId:undefined"
             :aria-activedescendant="showing && active>=0 ? listId+'-'+active : undefined"
             :placeholder="chosen ? t('搜索或输入项目名称','Find or enter a programme') : t('学校名称、简称或缩写','Name or abbreviation')"
             @input="type($event.target.value)" @focus="expanded=true" @click="expanded=true" @keydown="navigate">
    </label>
    <p v-if="issue" role="alert" class="validation">{{ issue }}</p>
    <div v-if="chosen && editingProgram && expanded && (availableLevels.length > 1 || faculties.length > 1)" class="filters">
      <label v-if="availableLevels.length > 1">{{ t('学位层级','Degree level') }}
        <select v-model="level" @change="faculty=''">
          <option value="">{{ t('全部','All levels') }}</option>
          <option v-for="key in availableLevels" :key="key" :value="key">{{ levels[key] }}</option>
        </select>
      </label>
      <label v-if="faculties.length > 1">{{ t('学院','Faculty') }}
        <select v-model="faculty">
          <option value="">{{ t('全部','All faculties') }}</option>
          <option v-for="f in faculties" :key="f">{{ f }}</option>
        </select>
      </label>
    </div>
    <div v-if="showing" :id="listId" ref="list" role="listbox" :aria-label="chosen?t('项目','Programmes'):t('学校','Universities')">
      <template v-for="(row,i) in rows" :key="i">
        <small v-if="recent.length && i===0" role="presentation">{{ t('最近使用','Recent') }}</small>
        <small v-if="recent.length && i===recent.length" role="presentation">{{ t('全部学校','All universities') }}</small>
        <button :id="listId+'-'+i" type="button" role="option" :aria-selected="i===active" tabindex="-1"
                @mousedown.prevent @click="choose(row)">
          <span>{{ label(row) }}</span><small>{{ chosen ? levels[row.level] : schoolLocation(row, model.zh) }}</small>
        </button>
      </template>
    </div>
    <button v-if="!chosen && query.trim() && !exactMatches(rows,query).length" type="button" class="text-button manual"
            @click="choose({name:query.trim()})">{{ t('使用手填学校','Use entered school') }}</button>
    <small v-if="chosen && loading" role="status">{{ t('正在加载项目…','Loading programmes…') }}</small>
    <small v-if="chosen && failed" role="status">{{ t('项目目录暂不可用，可手填。','Programme list unavailable. Enter a name manually.') }}</small>
  </div>
</template>

<style scoped>
.school-picker { margin-bottom: 16px; min-width: 0; }
.selection { display: flex; gap: 12px; justify-content: space-between; align-items: center; }
.selection div { display: grid; gap: 4px; }
.selection button { flex: none; padding-inline: 8px; max-width: 40%; }
.selection a, .links { font-size: 14px; }
.links { display: flex; flex-wrap: wrap; gap: 8px 20px; margin-top: 8px; }
.selection + :is(.selection,.filters,label), .links + :is(.selection,.filters,label) { margin-top: 20px; }
.filters { display: flex; gap: 12px; }
.filters label { flex: 1 1 50%; min-width: 0; }
input, select { min-width: 0; }
input { margin-bottom: 8px; }
[role=listbox] { max-height: min(224px, 32dvh); overflow-y: auto; overscroll-behavior: contain; }
[role=listbox] > small { display: block; padding: 8px; }
[role=option] {
  display: grid; grid-template-columns: minmax(0,1fr) fit-content(40%); width: 100%; padding: 12px 8px;
  min-height: 44px; text-align: start; background: transparent;
}
[role=option] small { text-align: end; font-weight: 400; }
[role=option]:hover, [role=option][aria-selected=true] { background: var(--surface); }
.manual { padding-inline: 8px; }
@media (max-width: 420px) {
  [role=listbox] { max-height: min(204px, 30dvh); }
  .chosen [role=listbox] { max-height: min(176px,24dvh); }
  [role=option] { grid-template-columns: 1fr; gap: 4px; }
  [role=option] small { text-align: start; }
}
</style>
