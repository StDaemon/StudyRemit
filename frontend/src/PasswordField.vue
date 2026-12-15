<script setup>
import { ref } from 'vue'
import Icon from './Icon.vue'
defineProps({ id: String, label: String, zh: Boolean, current: Boolean, hint: String })
const password = defineModel({ type: String, required: true })
const visible = ref(false)
</script>
<template>
  <div class="password-field">
    <label :for="id">{{ label }}</label>
    <div>
      <input :id="id" v-model="password" :type="visible?'text':'password'" :autocomplete="current?'current-password':'new-password'"
             :placeholder="hint" required>
      <button class="icon-button" type="button" :aria-label="visible?(zh?'隐藏密码':'Hide password'):(zh?'显示密码':'Show password')"
              :aria-pressed="visible" @click="visible=!visible"><Icon :name="visible?'hidden':'eye'"/></button>
    </div>
  </div>
</template>
<style scoped>
.password-field { margin-bottom: 20px; }
.password-field div { position: relative; }
.password-field input { padding-right: 48px; margin-bottom: 0; }
.password-field button { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); }
</style>
