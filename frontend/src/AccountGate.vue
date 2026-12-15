<script setup>
import { computed, nextTick, ref } from 'vue'
import Brand from './Brand.vue'
import Globe from './Globe.vue'
import Icon from './Icon.vue'
import PasswordField from './PasswordField.vue'
import { accountError, validateCredentials } from './account.mjs'

const props = defineProps({ model: Object, actions: Object })
const t = (zh, en) => props.model.zh ? zh : en
const register = ref(false)
const busy = ref(false)
const error = ref('')
const name = ref('')
const password = ref('')
const confirmation = ref('')
const title = computed(() => register.value ? t('注册账户', 'Create account') : t('登录', 'Sign in'))
function changeMode() {
  register.value = !register.value
  password.value = confirmation.value = error.value = ''
  nextTick(() => document.getElementById('username').focus())
}
async function submit() {
  if (busy.value) return
  error.value = validateCredentials(name.value, password.value, register.value ? confirmation.value : undefined)
  if (error.value) {
    document.getElementById(({ name: 'username', password: 'password', match: 'repeat' })[error.value]).focus()
    return
  }
  busy.value = true
  try {
    await props.actions.authenticate(register.value ? 'register' : 'login', { name: name.value.trim(), password: password.value })
    password.value = confirmation.value = ''
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div id="gate">
    <div class="art"><Brand/><Globe/></div>
    <div class="gate-options">
      <button id="langGate" type="button" @click="actions.language"><Icon name="globe"/>{{ t('English','中文') }}</button>
      <button v-if="model.session==='welcome'" type="button" @click="actions.signOut">{{ t('退出登录','Sign out') }}</button>
    </div>
    <div v-if="model.session==='welcome'" class="gate-panel" id="welcome">
      <h1>{{ t('规划第一笔缴费','Plan your first payment') }}</h1>
      <ol>
        <li><Icon name="school"/>{{ t('填写学校、金额与截止日','Set the recipient, amount and deadline') }}</li>
        <li><Icon name="chart"/>{{ t('比较总支出与入账时间','Compare costs and credit dates') }}</li>
        <li><Icon name="check"/>{{ t('确认方案，跟踪到账进度','Confirm a plan and track payments') }}</li>
      </ol>
      <button class="primary" @click="actions.newPayment">{{ t('新建缴费','New payment') }}<Icon name="next"/></button>
      <button @click="actions.demo">{{ t('用演示账单体验比价','Compare a demo payment') }}</button>
    </div>
    <form v-else id="auth" class="gate-panel" @submit.prevent="submit" :aria-busy="busy">
      <h1>{{ title }}</h1>
      <label for="username">{{ t('用户名','Username') }}</label>
      <input id="username" v-model="name" :placeholder="register?t('3–32 位英文字母、数字或 _ . -','3–32 letters, numbers or _ . -'):''" autocomplete="username" required autocapitalize="none" spellcheck="false">
      <PasswordField id="password" v-model="password" :key="String(register)" :label="t('密码','Password')" :zh="model.zh" :current="!register"
                     :hint="register?t('10–128 个字符','10–128 characters'):''"/>
      <PasswordField v-if="register" id="repeat" v-model="confirmation" :zh="model.zh" :label="t('确认密码','Confirm password')"/>
      <p v-if="error||model.sessionMessage" id="authError" role="alert" class="validation">{{ accountError(error||model.sessionMessage,model.zh) }}</p>
      <p v-else-if="model.session==='expired'" role="alert" class="validation">{{ t('登录已失效，请重新登录。','Session expired. Please sign in again.') }}</p>
      <button class="primary" id="submitAuth" type="submit" :disabled="busy||model.session==='loading'">
        {{ busy?t('请稍候…','Please wait…'):title }}<Icon v-if="!busy" name="next"/>
      </button>
      <div class="switch">
        {{ register?t('已有账户？','Already have an account?'):t('还没有账户？','New to StudyRemit?') }}
        <button type="button" class="text-button" id="switchAuth" :disabled="busy" @click="changeMode">
          {{ register?t('返回登录','Sign in'):t('注册账户','Create account') }}
        </button>
      </div>
    </form>
    <div class="gate-foot"><Icon name="lock"/>{{ t('演示环境，请使用虚构资料','Demo environment. Use fictional details.') }}</div>
  </div>
</template>
<style scoped>
#gate {
  min-height: 100svh; display: grid; grid-template-columns: 48% 1fr;
  grid-template-rows: auto 1fr auto; align-items: center;
}
.art { position: relative; grid-row: 1 / -1; display: grid; place-items: center; height: 100%; background: color-mix(in srgb, var(--accent) 5%, var(--paper)); }
.art .brand { position: absolute; top: 36px; left: 44px; }
.gate-options, .gate-foot, .switch { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.gate-options { justify-content: flex-end; padding: 28px 40px; }
.gate-options button { background: transparent; padding: 8px; color: var(--muted); }
.gate-options button:hover { background: var(--surface); }
.gate-panel { width: min(384px, calc(100% - 64px)); margin: 32px auto; }
.gate-panel h1 { margin-bottom: 32px; }
.gate-panel :deep(label) { color: var(--ink); font-weight: 500; }
.gate-panel :deep(input) { min-height: 48px; padding-left: 16px; margin: 8px 0 20px; border-radius: 12px; }
.gate-panel :deep(input:focus) { border-color: var(--accent); outline: 1px solid var(--accent); outline-offset: 0; }
.gate-panel > button { width: 100%; min-height: 48px; border-radius: 12px; margin-top: 12px; font-size: 16px; }
.switch,.gate-foot { justify-content: center; color: var(--muted); font-size: 14px; }
.switch { margin-top: 16px; }
.switch button { padding-inline: 4px; font-weight: 600; }
.gate-foot { padding: 36px 20px; text-align: center; }
#welcome ol { list-style: none; display: grid; gap: 24px; padding: 0; margin-bottom: 32px; }
#welcome li { display: flex; gap: 16px; }
#welcome .glyph { color: var(--accent); }
#welcome .primary .glyph { color: inherit; }
@media (max-width: 799px) {
  #gate { grid-template-columns: 1fr auto; grid-template-rows: auto 1fr auto; }
  .art { grid-row: 1; justify-items: start; background: none; padding-left: 24px; }
  .art .brand { position: static; gap: 8px; }
  .art .globe { display: none; }
  .gate-panel,.gate-foot { grid-column: 1/-1; }
  .gate-panel { width: min(384px, calc(100% - 48px)); }
  .gate-options { padding: 20px 16px 20px 0; gap: 0; }
  .gate-foot { padding-block: 24px; }
}
@media (max-width: 380px) { .gate-options :deep(.glyph) { display: none; } }
</style>
