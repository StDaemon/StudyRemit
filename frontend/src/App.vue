<script setup>
import { computed, ref, watch } from 'vue'
import AccountGate from './AccountGate.vue'
import WorkspaceNav from './WorkspaceNav.vue'
import PaymentCalendar from './PaymentCalendar.vue'
import PaymentDetails from './PaymentDetails.vue'
import NewPayment from './NewPayment.vue'
import AccountSecurity from './AccountSecurity.vue'
import Comparison from './Comparison.vue'
import Overview from './Overview.vue'
import SchoolLibrary from './SchoolLibrary.vue'
import PortalQuotes from './PortalQuotes.vue'
import Modal from './Modal.vue'

const props = defineProps({ state: Object, actions: Object })
const model = computed(() => props.state.value)
const creating = ref(false)
const initialSchool = ref(null)
const checkout = ref(null)
const focus = ref(null)
const actions = {
  ...props.actions,
  newPayment: () => { initialSchool.value = null; creating.value = true },
  details: (label='') => { focus.value = label },
  addCheckout(provider, index=-1) {
    checkout.value = {provider,index}
  },
}
watch(() => [model.value.page,model.value.taskId,model.value.session], ([page,task,session],previous) => {
  if (page !== 'compare' || task !== previous[1] || session !== 'workspace') checkout.value = null
})
watch(() => model.value.session, session => {
  if (session === 'expired') {
    creating.value = false
    initialSchool.value = null
    focus.value = null
  }
})
</script>

<template>
  <AccountGate v-if="model.session !== 'workspace'" :model="model" :actions="actions"/>
  <template v-else>
    <WorkspaceNav :model="model" :actions="actions"/>
    <Teleport to="#screen">
      <PaymentCalendar v-if="model.page === 'calendar'" :key="model.taskId" :model="model" :actions="actions"/>
      <Overview v-if="model.page === 'home'" :key="model.taskId" :model="model" :actions="actions"/>
      <Comparison v-if="model.page === 'compare'" :key="model.taskId" :model="model" :actions="actions"/>
      <SchoolLibrary v-if="model.page === 'schools'" :model="model" :actions="actions"
        @create="school => { initialSchool = school; creating = true }"
        @edit="actions.editSchool" @remove="actions.removeSchool"/>
      <PortalQuotes v-if="model.page === 'portals' && !model.cmu && !model.demo"
        :key="model.taskId" :model="model" :actions="actions"/>
      <AccountSecurity v-if="model.page === 'security7'" :model="model" :actions="actions"/>
    </Teleport>
  </template>
  <Modal v-if="checkout" id="checkout-dialog" :zh="model.zh" @close="checkout=null"
    :title="checkout.index===-1?(model.zh?'录入官网报价':'Add a checkout quote'):(model.zh?'重新核价':'Update quote')">
    <PortalQuotes :model="model" :actions="actions" :initial-provider="checkout.provider"
      :initial-index="checkout.index" inline @close="checkout=null"/>
  </Modal>
  <PaymentDetails v-if="model.session==='workspace' && focus!==null" :model="model" :actions="actions" :focus="focus" @close="focus=null"/>
  <NewPayment v-if="creating" :model="model" :actions="actions" :initial-school="initialSchool" @close="creating = false"/>
</template>

<style>
#screen { min-width: 0; overflow-wrap: anywhere; }
#app { display: contents; }
#checkout-dialog { inline-size: min(608px, calc(100% - 32px)); }
button.primary, button[type=submit]:not(.soft) { background: var(--accent); color: var(--on-accent); font-weight: 600; }
button.primary:hover, button[type=submit]:not(.soft):hover { background: color-mix(in srgb, var(--accent) 88%, var(--ink)); }
button.icon-button { padding: 8px; background: transparent; color: var(--muted); }
button.icon-button:hover { color: var(--ink); background: var(--surface); }
.action-end { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; justify-content: end; margin-top: 28px; }
.action-end button { min-height: 44px; }
.validation { margin: 16px 0; font-size: 14px; font-weight: 500; color: var(--ink); }
.dialog-facts { display: grid; gap: 16px; margin-block: 24px; font-size: 14px; }
.dialog-facts div { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.dialog-facts dt { color: var(--muted); }
.dialog-facts dd { margin: 0; font-weight: 600; overflow-wrap: anywhere; }
</style>
