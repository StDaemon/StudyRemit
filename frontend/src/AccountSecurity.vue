<script setup>
import { computed, ref, onMounted } from 'vue'
import Modal from './Modal.vue'
import PageTurner from './PageTurner.vue'
import PasswordField from './PasswordField.vue'
import { usePages, usePageSize } from './pagination.mjs'
import { accountError, validateCredentials } from './account.mjs'
const props = defineProps({ model: Object, actions: Object })
const t = (zh,en) => props.model.zh ? zh : en
const sessions = ref(null)
const size = usePageSize({mobile:4,compact:5,desktop:6,large:9})
const activity = computed(() => sessions.value?.events || [])
const { page, pages, visible } = usePages(activity,size)
const dialog = ref('')
const current = ref('')
const password = ref('')
const confirmation = ref('')
const busy = ref(false)
const message = ref('')
const error = ref('')
const events = { 'login':'登录', 'register':'注册账户', 'logout':'退出登录', 'workspace saved':'保存工作区',
  'changed password':'修改密码', 'revoked other sessions':'退出其他会话' }
async function refresh() {
  try {
    if (!sessions.value) message.value = ''
    sessions.value = await props.actions.request('security')
    page.value = 1
  }
  catch { message.value = t('无法读取会话，请重试。','Could not load sessions. Try again.') }
}
onMounted(refresh)
function close() {
  dialog.value = error.value = current.value = password.value = confirmation.value = ''
}
async function save() {
  if (busy.value) return
  const change = dialog.value === 'changePassword'
  if (change) {
    error.value = validateCredentials(props.model.username,password.value,confirmation.value)
    if (error.value) return
  }
  busy.value = true
  try {
    await props.actions.request(dialog.value,change ? { currentPassword:current.value,newPassword:password.value } : {})
    message.value = change ? t('密码已修改，其他设备已退出。','Password changed. Other devices signed out.') : t('其他设备已退出。','Other devices signed out.')
    close()
    await refresh()
  } catch (e) { error.value = e.message }
  finally { busy.value = false }
}
</script>
<template>
  <div class="security">
    <div class="line">
      <strong>{{ model.username }}</strong>
      <button @click="dialog='changePassword'">{{ t('修改密码','Change password') }}</button>
    </div>
    <p v-if="message" role="status">{{ message }}</p>
    <template v-if="sessions">
      <div class="line">
        <span>{{ t('有效会话','Active sessions') }} · {{ sessions.count }}</span>
        <button :disabled="sessions.count<=1" @click="dialog='endOthers'">{{ t('退出其他设备','Sign out other devices') }}</button>
      </div>
      <div class="line">
        <span>{{ t('浏览器通知','Browser notifications') }}</span>
        <button @click="actions.enableAlerts()">{{ t('启用通知','Enable notifications') }}</button>
      </div>
      <div class="activity">
        <h2>{{ t('最近活动','Recent activity') }}</h2>
        <PageTurner v-model="page" :pages="pages" :zh="model.zh"/>
      </div>
      <ul v-if="visible.length">
        <li v-for="(event,i) in visible" :key="i">
          <span>{{ model.zh ? (events[event.action]||actions.localize(event.action)) : event.action }}</span>
          <time>{{ event.created }} UTC</time>
        </li>
      </ul>
      <p v-else class="muted">{{ t('暂无活动','No recent activity') }}</p>
    </template>
    <button v-else-if="message" @click="refresh">{{ t('重试','Retry') }}</button>
    <Modal v-if="dialog" :zh="model.zh" :title="dialog==='changePassword'?t('修改密码','Change password'):t('退出其他设备','Sign out other devices')" :busy="busy" @close="close">
      <form @submit.prevent="save">
        <template v-if="dialog==='changePassword'">
          <input type="hidden" autocomplete="username" :value="model.username">
          <PasswordField id="current-password" v-model="current" :label="t('当前密码','Current password')" :zh="model.zh" current/>
          <PasswordField id="new-password" v-model="password" :label="t('新密码','New password')" :zh="model.zh" :hint="t('10–128 个字符','10–128 characters')"/>
          <PasswordField id="confirm-password" v-model="confirmation" :label="t('确认新密码','Confirm new password')" :zh="model.zh"/>
        </template>
        <p class="muted">{{ t('确认后，仅保留本次登录。','Only this session will stay signed in.') }}</p>
        <p v-if="error" role="alert" class="validation">{{ accountError(error,model.zh) }}</p>
        <div class="action-end">
          <button type="button" :disabled="busy" @click="close">{{ t('取消','Cancel') }}</button>
          <button type="submit" :disabled="busy">{{ t('确认','Confirm') }}</button>
        </div>
      </form>
    </Modal>
  </div>
</template>
<style scoped>
.security { max-width: 680px; }
.line { margin-bottom: 20px; }
.activity { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin: 36px 0 8px; }
h2 { margin: 0; }
ul { margin: 0; padding: 0; list-style: none; }
li { display: flex; flex-wrap: wrap; gap: 4px 16px; justify-content: space-between; padding: 12px 0; font-size: 14px; }
time { color: var(--muted); }
@media (max-width: 520px) {
  .line { margin-bottom: 16px; gap: 4px 12px; }
  .line button { padding-inline: 12px; }
  .activity { margin-top: 24px; }
  li { padding-block: 8px; }
}
</style>
