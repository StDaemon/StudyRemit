<script setup>
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import Icon from './Icon.vue'
const props = defineProps({ title: String, zh: Boolean, busy: Boolean })
const emit = defineEmits(['close'])
const modal = ref(null)
const id = useId()
onMounted(() => modal.value.showModal())
onBeforeUnmount(() => modal.value?.close())
function close() {
  if (!props.busy) modal.value.close()
}
</script>
<template>
  <dialog ref="modal" :aria-labelledby="id" @cancel.prevent="close" @close="emit('close')">
    <div class="modal-title">
      <h2 :id="id">{{ title }}</h2>
      <button type="button" class="icon-button" :disabled="busy" :aria-label="zh?'关闭':'Close'" @click="close"><Icon name="close"/></button>
    </div>
    <slot :close="close"/>
  </dialog>
</template>
<style scoped>
dialog { border: 0; max-height: calc(100dvh - 32px); overflow-wrap: anywhere; }
.modal-title { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 20px; }
h2 { margin: 0; }
.modal-title button { margin-inline-end: -8px; }
</style>
