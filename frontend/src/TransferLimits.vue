<script setup>
import { computed, ref } from 'vue'
import Modal from './Modal.vue'
import { money } from './routes.mjs'

const props = defineProps({ model:Object, route:Object, provider:String, estimate:Boolean })
const emit = defineEmits(['close','save'])
const t = (zh,en) => props.model.zh ? zh : en
const single = ref(+props.model.task.single || '')
const daily = ref(+props.model.task.daily || '')
const insufficient = computed(()=>props.route && [single.value,daily.value].some(n=>n>0 && Math.round(n*100)<props.route.net))
</script>
<template>
  <Modal id="transfer-limits" :title="t('核实汇款限额','Verify transfer limits')" :zh="model.zh" @close="emit('close')">
    <form @submit.prevent="emit('save',single,daily)">
      <dl v-if="route" class="dialog-facts">
        <div><dt>{{ t('渠道','Provider') }}</dt><dd>{{ provider }}</dd></div>
        <div><dt>{{ t('整笔到账','Full credit') }}</dt><dd>{{ model.ccy }} {{ money(route.net) }}</dd></div>
      </dl>
      <label id="lsingle">{{ t('已核实的单笔限额','Verified per-transfer limit') }} · {{ model.ccy }}
        <input v-model="single" type="number" inputmode="decimal" min="0.01" step="0.01" max="9999999.99" required autofocus>
      </label>
      <label id="ldaily">{{ t('已核实的每日限额','Verified daily limit') }} · {{ model.ccy }}
        <input v-model="daily" type="number" inputmode="decimal" min="0.01" step="0.01" max="9999999.99" required>
      </label>
      <p v-if="insufficient" class="validation" role="status">{{ t('限额不足，保存后可比较其他渠道。','This quote exceeds a limit. Save to compare other providers.') }}</p>
      <div class="action-end">
        <button type="button" @click="emit('close')">{{ t('返回','Back') }}</button>
        <button type="submit">{{ insufficient?t('保存限额','Save limits'):estimate?t('继续估算','Continue estimate'):t('保存并继续','Save and continue') }}</button>
      </div>
    </form>
  </Modal>
</template>
