<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import Icon from './Icon.vue'
import PageTurner from './PageTurner.vue'
import { usePages, usePageSize } from './pagination.mjs'
import { degreeNames, schoolLocation, usePrograms, publicLink, searchCatalog } from './catalog.mjs'

const props = defineProps({ model:Object, actions:Object })
const emit = defineEmits(['create','edit','remove'])
const t = (zh,en) => props.model.zh ? zh : en
const title = row => t(row.zh || row.name, row.name)
const country = row => t(row.countryZh || row.country, row.country)
const query = ref('')
const region = ref('')
const openId = ref('')
const school = computed(() => openId.value && props.model.schools.find(row => row.schoolId===openId.value))
const { programs, loading, failed } = usePrograms(openId)
const programQuery = ref('')
const regions = computed(() => {
  const names = new Map()
  for (const row of props.model.schools) if (row.country) names.set(row.country,country(row))
  return [...names.entries()].sort((a,b)=>a[1].localeCompare(b[1],t('zh-CN','en')))
})
const results = computed(() => searchCatalog(props.model.schools, query.value).filter(row => {
  if (region.value === 'mine') return !row.builtin && !row.schoolId
  return !region.value || row.country === region.value
}))
const courses = computed(() => searchCatalog(programs.value, programQuery.value))
const indexOf = row => props.model.schools.indexOf(row)
const degree = computed(() => degreeNames(props.model.zh))
const size = usePageSize({mobile:3,compact:5,desktop:6,large:8})
const { page:schoolPage, pages:schoolPages, visible:schools } = usePages(results,size)
const { page:programPage, pages:programPages, visible:programmes } = usePages(courses,size)
watch([query,region], () => { schoolPage.value = 1 })
watch(openId, () => { programQuery.value = ''; programPage.value = 1 })
watch(programQuery, () => { programPage.value = 1 })

function showPrograms(id) {
  openId.value = id
  nextTick(() => document.getElementById('program-heading')?.focus())
}
function back() {
  const id = openId.value
  const index = results.value.findIndex(row=>row.schoolId===id)
  schoolPage.value = index<0 ? 1 : Math.floor(index/size.value)+1
  openId.value = ''
  nextTick(() => (document.getElementById('view-programs-'+id)||document.getElementById('filter6'))?.focus())
}
</script>

<template>
  <div class="library">
    <div v-if="school" class="programmes" @keydown.esc="!programQuery && back()">
      <div class="program-header">
        <button class="icon-button" :aria-label="t('返回学校列表','Back to schools')" :title="t('返回学校列表','Back to schools')" @click="back">
          <Icon name="back"/>
        </button>
        <h2 id="program-heading" tabindex="-1">{{ title(school) }}</h2>
        <button @click="emit('create',school)">{{ t('新建缴费','New payment') }}</button>
      </div>
      <small v-if="loading" role="status">{{ t('正在加载项目…','Loading programmes…') }}</small>
      <small v-else-if="failed || !programs.length" role="status">{{ t('项目目录暂不可用，可在新建缴费时手填。','Programme list unavailable. Enter a name when creating a payment.') }}</small>
      <template v-else>
        <input v-if="programs.length>size || programQuery" v-model="programQuery" type="search" :aria-label="t('搜索项目','Search programmes')" :placeholder="t('搜索项目','Search programmes')">
        <div class="results">
          <small role="status">{{ !courses.length?t('没有匹配的项目','No matching programmes'):t(courses.length+' 个项目',courses.length+(courses.length===1?' programme':' programmes')) }}</small>
          <PageTurner v-model="programPage" :pages="programPages" :zh="model.zh"/>
        </div>
        <div class="course-list">
          <div v-for="course in programmes" :key="course.id" class="course">
            <div class="identity">
              <a v-if="publicLink(course.url)" :href="course.url" target="_blank" rel="noreferrer">{{ title(course) }}</a>
              <span v-else>{{ title(course) }}</span>
              <small>{{ [degree[course.level],course.faculty].filter(Boolean).join(' · ') }}</small>
            </div>
            <button class="text-button" :aria-label="t('选择','Select')+' · '+title(course)" @click="emit('create',{...school,programId:course.id,programName:course.name})">
              {{ t('选择','Select') }}<Icon name="next"/>
            </button>
          </div>
        </div>
      </template>
    </div>
    <template v-else>
      <div class="filters">
        <input id="filter6" v-model="query" type="search" :aria-label="t('搜索学校','Search schools')"
               :placeholder="t('学校名称、简称或缩写','University name or abbreviation')">
        <select v-model="region" :aria-label="t('筛选学校','Filter schools')">
          <option value="">{{ t('全部学校','All schools') }}</option>
          <option value="mine">{{ t('我的模板','My templates') }}</option>
          <option v-for="[code,place] in regions" :key="code" :value="code">{{ place }}</option>
        </select>
        <button @click="emit('edit',-1)"><Icon name="plus"/>{{ t('添加模板','Add template') }}</button>
      </div>
      <div class="results">
        <small role="status">{{ !results.length?t('没有匹配的学校','No matching schools'):t(results.length+' 所学校',results.length+(results.length===1?' school':' schools')) }}</small>
        <PageTurner v-model="schoolPage" :pages="schoolPages" :zh="model.zh"/>
      </div>
      <article v-for="row in schools" :key="row.schoolId || 'template-'+indexOf(row)" class="entry">
        <div class="identity">
          <b>{{ title(row) }}</b>
          <small>{{ schoolLocation(row, model.zh, true) }}</small>
        </div>
        <div class="links">
          <button v-if="row.schoolId" :id="'view-programs-'+row.schoolId" class="text-button" @click="showPrograms(row.schoolId)">
            {{ t('查看项目','Programmes') }}
          </button>
          <a v-if="publicLink(row.home)" :href="row.home" target="_blank" rel="noreferrer">{{ t('官网','Website') }}</a>
          <a v-if="publicLink(row.url)" :href="row.url" target="_blank" rel="noreferrer">
            {{ row.reference?t('费用说明','Tuition fees'):t('缴费指引','How to pay') }}
          </a>
          <button v-if="!row.reference && publicLink(row.url) && model.currencies.includes(row.currency)" class="text-button contextual"
                  :aria-label="(row.id?t('编辑模板','Edit template'):t('保存模板','Save template'))+' · '+title(row)" @click="emit('edit',indexOf(row))">
            <template v-if="row.id">{{ t('编辑','Edit') }}</template>
            <template v-else>{{ t('保存模板','Save') }}<span v-if="!model.zh" class="save-label">template</span></template>
          </button>
          <button v-if="row.id" class="text-button contextual" @click="emit('remove',indexOf(row))">{{ t('删除','Delete') }}</button>
        </div>
        <button class="create" :aria-label="t('新建缴费','Create payment')+' · '+title(row)" @click="emit('create',row)">{{ t('新建缴费','New payment') }}</button>
      </article>
    </template>
  </div>
</template>

<style scoped>
.library { container-type: inline-size; }
.filters { display: flex; flex-wrap: wrap; gap: 12px; }
.filters input { flex: 1 1 240px; }
.filters input, .filters select, .programmes input { min-width: 0; margin: 0; }
.filters select { flex: 0 1 208px; }
.results, .course, .program-header { display: flex; justify-content: space-between; gap: 12px; align-items: center; }
.results { margin: 12px 0 4px; min-height: 40px; }
.entry { display: grid; grid-template-columns: minmax(0,1fr) minmax(320px,42%) auto; gap: 4px 20px; align-items: center; }
.entry, .course { padding-block: 12px; }
.identity { display: grid; gap: 4px; min-width: 0; }
.links { display: flex; align-items: center; flex-wrap: wrap; gap: 0 16px; font-size: 14px; }
.links button { padding-inline: 0; gap: 4px; }
.links a { display: inline-flex; align-items: center; min-height: 40px; color: var(--muted); text-decoration: none; }
.links a:hover, .links button:hover { color: var(--accent-ink); background: transparent; text-decoration: underline; text-underline-offset: 4px; }
.program-header { margin: 0 0 16px -8px; }
.program-header h2 { flex: 1; margin: 0; outline: none; }
.program-header button, .course button { flex: none; }
.course button { padding-inline: 8px; }
.course a { text-decoration: none; font-weight: 500; }
.course a:hover { text-decoration: underline; }
@container (max-width: 920px) {
  .entry { grid-template-columns: minmax(0,1fr) auto; gap: 0 12px; padding-block: 4px; }
  .links { grid-area: 2 / 1 / 3 / -1; }
  .create { grid-area: 1 / 2; }
}
@container (max-width: 640px) {
  .filters input { flex-basis: 100%; }
  .filters select { flex: 1 1 108px; width: auto; }
  .entry { padding-block: 8px; }
  .entry button, .program-header button { padding-inline: 8px; }
  .links { gap: 0 12px; }
  .links button { padding-inline: 0; }
  .program-header, .course { gap: 8px; }
  .identity small { text-wrap: balance; }
}
@container (max-width: 400px) {
  .filters button :deep(.glyph), .course button :deep(.glyph), .save-label { display: none; }
  .identity, .program-header h2 { font-size: 14px; }
}
@container (max-width: 320px) {
  .links { column-gap: 8px; }
}
</style>
