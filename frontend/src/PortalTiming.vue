<script setup>
import { computed } from 'vue'
const props = defineProps({ model: Object, actions: Object, route: Object })
const t = (zh,en) => props.model.zh ? zh : en
const index = computed(() => props.route.optionIndex)
const check = computed(() => props.model.task.cmuCheckout73.checks?.[index.value])
const matches = computed(() => check.value && check.value.post === props.model.snapshot.p.post && check.value.pad === props.model.snapshot.p.pad)
</script>
<template>
  <details class="workspace-details" :open="route.reason==='timing' && model.snapshot.all.length===1">
    <summary>{{ t('核对预计到账时间','Verify expected payment timing') }}</summary>
    <div class="timing">
      <label>{{ t('预计处理工作日','Processing time in business days') }}
        <input type="number" :id="'cmu-transit-'+index" :value="check?.transit??''" min="0" max="60" step="1">
      </label>
      <p class="muted">{{ t('学校入账','School posting') }} {{ model.task.post }} · {{ t('预留','Buffer') }} {{ model.task.pad }} {{ t('个工作日','business days') }}
        <button class="text-button" @click="actions.details('lpost')">{{ t('调整','Edit') }}</button>
      </p>
      <label><input type="checkbox" :id="'cmu-verified-'+index" :checked="matches">
        {{ t('我已核对 Flywire 付款方式、限额、处理时间及学校入账和预留天数。','I checked the Flywire method, limits, processing time, school posting and buffer.') }}
      </label>
      <label v-if="route.portalQuote.until===null"><input type="checkbox" :id="'cmu-recheck-'+index" :checked="check?.unknownExpiry">
        {{ t('官网未标有效期。我已核对报价，付款前会再次核价。','No expiry is shown. I checked the total and will recheck before paying.') }}
      </label>
      <p role="alert" :id="'cmu-timing-error-'+index"/>
      <button class="primary" @click="actions.verify(index)">{{ t('保存核验信息','Save verification') }}</button>
    </div>
  </details>
</template>
<style scoped>
.timing { max-width: 480px; }
.timing p { margin: 8px 0; }
</style>
