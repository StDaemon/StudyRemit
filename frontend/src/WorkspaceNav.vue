<script setup>
import { computed, h, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Brand from './Brand.vue'

const props = defineProps({ model: Object, actions: Object })
const t = (en, zh) => props.model.zh ? zh : en
const groupLabels = {
  'Payments': ['Payments', '缴费'],
  'Rates and quotes': ['Rates & quotes', '汇率与报价'],
  'People and records': ['People & records', '协作与资料']
}
const topLevel = ['home', 'compare']
const primaryPages = computed(() => props.model.groups.flatMap(([, pages]) =>
  pages.filter(([page]) => topLevel.includes(page))))
const groups = computed(() => props.model.groups.map(([label, pages, path]) => ({
  label: groupLabels[label] ? t(...groupLabels[label]) : label,
  path: pages.find(([page]) => page === 'markets')?.[2] || path,
  items: pages.filter(([page]) => !topLevel.includes(page))
})))
const accountPage = computed(() => ['settings', 'security7', 'links', 'admin', 'alerts'].includes(props.model.page))
const activeGroup = computed(() => groups.value.findIndex(group =>
  group.items.some(([page]) => page === props.model.page)))
const expandedGroup = ref(activeGroup.value)
const drawerOpen = ref(false)
const accountOpen = ref(false)
const account = ref(null)
const openButton = ref(null)
const closeButton = ref(null)
const wide = window.matchMedia('(min-width: 1024px)')
const rail = document.getElementById('rail')

const Icon = ({ path }) => h('span', { class: 'nav-icon', 'aria-hidden': 'true' },
  h('svg', { viewBox: '0 0 24 24' }, [h('path', { d: path })]))
const chevron = 'm9 6 6 6-6 6'

function setDrawer(open, restoreFocus = false) {
  drawerOpen.value = open
  document.body.classList.toggle('menuOpen', open)
  for (const node of document.querySelectorAll('.workspace-header, #toolbar, #workspace')) {
    node.inert = open
  }
  closeAccount()
  if (open) nextTick(() => closeButton.value?.focus())
  else if (restoreFocus) openButton.value?.focus()
}

function go(page) {
  setDrawer(false)
  props.actions.go(page)
}

function toggleGroup(index) {
  expandedGroup.value = expandedGroup.value === index ? -1 : index
}

// The account disclosure opens upward within one continuous pointer target.
let hoverTimer
let openedByHover = false
function closeAccount() {
  clearTimeout(hoverTimer)
  openedByHover = false
  accountOpen.value = false
}
function enterAccount(event) {
  if (event.pointerType !== 'mouse') return
  clearTimeout(hoverTimer)
  if (!accountOpen.value) {
    hoverTimer = setTimeout(() => {
      openedByHover = true
      accountOpen.value = true
    }, 120)
  }
}
function leaveAccount(event) {
  if (event.pointerType !== 'mouse') return
  clearTimeout(hoverTimer)
  hoverTimer = setTimeout(() => {
    if (!account.value?.querySelector('.rail-children:focus-within')) closeAccount()
  }, 220)
}
function toggleAccount(event) {
  clearTimeout(hoverTimer)
  const alreadyVisible = openedByHover && event.pointerType === 'mouse' && event.detail > 0
  openedByHover = false
  accountOpen.value = alreadyVisible || !accountOpen.value
}
function onOutside(event) {
  if (!account.value?.contains(event.target)) closeAccount()
  if (drawerOpen.value && !rail.contains(event.target)) {
    event.preventDefault()
    setDrawer(false, true)
  }
}

function onKey(event) {
  if (event.defaultPrevented || document.querySelector('dialog[open]')) return
  const { key, target } = event
  if (drawerOpen.value && key === 'Tab') {
    const visible = [...rail.querySelectorAll('button')].filter(button => button.getClientRects().length)
    if (!rail.contains(target) || target === (event.shiftKey ? visible[0] : visible.at(-1))) {
      event.preventDefault()
      const next = event.shiftKey ? visible.at(-1) : visible[0]
      next?.focus()
    }
    return
  }
  if (drawerOpen.value && key === 'Escape') {
    event.preventDefault()
    setDrawer(false, true)
    return
  }
  if (accountOpen.value && key === 'Escape') {
    event.preventDefault()
    closeAccount()
    if (account.value.contains(target)) account.value.querySelector('.rail-trigger').focus()
    return
  }
  if (!rail.contains(target)) return
  const trigger = target.closest('.rail-group, .rail-account')?.querySelector('.rail-trigger')
  if (!trigger) return
  const menu = document.getElementById(trigger.getAttribute('aria-controls'))
  const items = [...menu.querySelectorAll('button')]
  if (key === 'Escape' && !menu.hidden) {
    event.preventDefault()
    expandedGroup.value = -1
    trigger.focus()
  } else if (target === trigger && ['ArrowUp', 'ArrowDown', 'ArrowRight'].includes(key)) {
    event.preventDefault()
    if (menu.hidden) trigger.click()
    nextTick(() => (key === 'ArrowUp' ? items.at(-1) : items[0])?.focus())
  } else if (menu.contains(target) && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) {
    event.preventDefault()
    const next = (items.indexOf(target) + (key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
    items[key === 'Home' ? 0 : key === 'End' ? items.length - 1 : next].focus()
  }
}

const resetDrawer = () => setDrawer(false)
watch(() => props.model.page, () => {
  if (drawerOpen.value) resetDrawer()
  expandedGroup.value = activeGroup.value
})
watch(() => props.model.zh, () => {
  rail.setAttribute('aria-label', t('Workspace navigation', '工作区导航'))
}, { immediate: true })
onMounted(() => {
  wide.addEventListener('change', resetDrawer)
  document.addEventListener('pointerdown', onOutside)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  wide.removeEventListener('change', resetDrawer)
  document.removeEventListener('pointerdown', onOutside)
  document.removeEventListener('keydown', onKey)
  resetDrawer()
})
</script>

<template>
  <Teleport to="#rail">
    <div class="rail-heading">
      <Brand />
      <button ref="closeButton" class="rail-close" :aria-label="t('Close menu', '关闭菜单')" @click="setDrawer(false, true)">
        <Icon path="m6 6 12 12M18 6 6 18" />
      </button>
    </div>
    <ul class="rail-list">
      <li v-for="[page, label, path] in primaryPages" :key="page">
        <button :data-destination="page" :aria-current="page === model.page ? 'page' : null" @click="go(page)">
          <Icon :path="path" />{{ label }}
        </button>
      </li>
      <li v-for="(group, index) in groups" :key="index" class="rail-group">
        <button class="rail-trigger" :class="{ 'rail-current': index === activeGroup && index !== expandedGroup }"
          :aria-expanded="index === expandedGroup" :aria-controls="'rail-group-' + index" @click="toggleGroup(index)">
          <Icon :path="group.path" />{{ group.label }}<Icon :path="chevron" />
        </button>
        <ul :id="'rail-group-' + index" class="rail-children" :hidden="index !== expandedGroup">
          <li v-for="[page, label] in group.items" :key="page">
            <button :data-destination="page" :aria-current="page === model.page ? 'page' : null" @click="go(page)">
              {{ label }}
            </button>
          </li>
        </ul>
      </li>
    </ul>
    <div ref="account" class="rail-account" @pointerenter="enterAccount" @pointerleave="leaveAccount"
      @focusout="!account.contains($event.relatedTarget) && closeAccount()">
      <button id="account-menu" class="rail-trigger" :class="{ 'rail-current': accountPage && !accountOpen }"
        aria-controls="rail-account-options" :aria-expanded="accountOpen" @click="toggleAccount">
        <span class="account-initial" aria-hidden="true">{{ model.username.slice(0, 1).toUpperCase() }}</span>
        <span id="identity" :title="model.username">{{ model.username }}</span>
        <Icon :path="chevron" />
      </button>
      <ul id="rail-account-options" class="rail-children" :hidden="!accountOpen">
        <li>
          <button data-destination="alerts" :aria-current="model.page === 'alerts' ? 'page' : null" @click="go('alerts')">
            <Icon path="M4 17h16l-2-4V9a6 6 0 1 0-12 0v4zM10 20q2 3 4 0" />{{ t('Alerts', '提醒') }}
            <span id="account-alert-count" :hidden="!model.alerts">{{ model.alerts }}</span>
          </button>
        </li>
        <li>
          <button data-destination="settings" :aria-current="accountPage && model.page !== 'alerts' ? 'page' : null" @click="go('settings')">
            <Icon path="M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4" />{{ t('Settings', '设置') }}
          </button>
        </li>
        <li>
          <button data-theme-toggle :aria-pressed="model.dark" @click="actions.theme()">
            <Icon path="M20 16a9 9 0 0 1-12-12 9 9 0 1 0 12 12Z" />{{ t('Dark mode', '深色模式') }}
            <Icon v-if="model.dark" path="m5 12 4 4L19 6" />
          </button>
        </li>
        <li>
          <button data-language-toggle @click="actions.language()">
            <Icon path="M3 5h10M8 3v2m3 0c0 5-3 9-7 11m1-7c1 2 3 4 6 6m2 5 4-10 4 10m-7-3h6" />
            {{ t('Language', '语言') }}<span data-language-label :lang="t('zh-CN','en')">{{ t('中文', 'English') }}</span>
          </button>
        </li>
        <li>
          <button data-sign-out @click="actions.signOut()">
            <Icon path="M11 4H4v16h7m-1-8h11m-4-4 4 4-4 4" />{{ t('Sign out', '退出登录') }}
          </button>
        </li>
      </ul>
    </div>
  </Teleport>

  <Teleport to=".workspace-header">
    <button ref="openButton" id="menu6" type="button" :aria-label="t('Menu', '菜单')" aria-controls="rail"
      :aria-expanded="drawerOpen" @click="setDrawer(true)">
      <Icon path="M4 6h16M4 12h16M4 18h16" />
    </button>
  </Teleport>

  <Teleport to="#toolbar">
    <div class="line">
      <h1 tabindex="-1">{{ model.title }}</h1>
      <div v-if="!accountPage && model.tasks.length" class="picker">
        <select :aria-label="t('Payment task', '缴费任务')" :value="model.taskId"
          @change="actions.loadTask(Number($event.target.value))">
          <option v-for="(name, index) in model.tasks" :key="index" :value="index">{{ name }}</option>
        </select>
        <button type="button" :class="model.page === 'portfolio' ? 'primary' : 'soft'" @click="actions.newPayment()">
          <Icon path="M12 5v14M5 12h14" />{{ t('New payment', '新建缴费') }}
        </button>
      </div>
    </div>
  </Teleport>
</template>
