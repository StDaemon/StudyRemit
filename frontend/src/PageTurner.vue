<script setup>
import Icon from './Icon.vue'
defineProps({ modelValue: Number, pages: Number, zh: Boolean })
const emit = defineEmits(['update:modelValue'])
</script>
<template>
  <div v-if="pages>1" class="page-turner" role="group" :aria-label="zh?'翻页':'Pagination'">
    <button type="button" :aria-label="zh?'上一页':'Previous page'" :disabled="modelValue<=1"
      @click="emit('update:modelValue',modelValue-1)"><Icon name="previousPage"/></button>
    <span aria-live="polite" aria-atomic="true">{{ modelValue }} / {{ pages }}</span>
    <button type="button" :aria-label="zh?'下一页':'Next page'" :disabled="modelValue>=pages"
      @click="emit('update:modelValue',modelValue+1)"><Icon name="nextPage"/></button>
  </div>
</template>
