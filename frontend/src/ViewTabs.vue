<script setup>
const props = defineProps({ items: Array, modelValue: String, label: String, panel: String })
const emit = defineEmits(['update:modelValue'])
function navigate(event,index) {
  const count = props.items.length
  const next = { ArrowLeft:(index+count-1)%count, ArrowRight:(index+1)%count, Home:0, End:count-1 }[event.key]
  if (next === undefined) return
  event.preventDefault()
  event.currentTarget.parentElement.children[next].focus()
  emit('update:modelValue',props.items[next].id)
}
</script>
<template>
  <div class="view-tabs" role="tablist" :aria-label="label">
    <button v-for="({id,label,count},index) in items" :key="id" type="button" role="tab"
      :aria-selected="id===modelValue" :aria-controls="panel" :tabindex="id===modelValue?0:-1"
      @keydown="navigate($event,index)" @click="emit('update:modelValue',id)">
      {{ label }}<span v-if="count!=null">{{ count }}</span>
    </button>
  </div>
</template>
