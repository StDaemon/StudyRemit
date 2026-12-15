<script setup>
import land from './land.js'
</script>
<template>
  <svg viewBox="0 0 600 600" aria-hidden="true" class="globe">
    <g fill="none" stroke="currentColor" opacity=".18">
      <circle cx="300" cy="300" r="236" fill="var(--paper)" fill-opacity=".7"/>
      <circle cx="300" cy="300" r="264" stroke-dasharray="2 8"/>
      <circle cx="300" cy="300" r="296" stroke-opacity=".44"/>
      <ellipse cx="300" cy="300" rx="116" ry="236" transform="rotate(-20 300 300)"/>
      <ellipse cx="300" cy="300" rx="200" ry="236" transform="rotate(-20 300 300)"/>
      <path d="M78 380Q332 468 522 220M65 286Q286 370 489 158M118 450Q370 539 536 304"/>
    </g>
    <path :d="land" stroke="currentColor" opacity=".4" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="0.01 5.99"/>
    <g fill="none" stroke="currentColor" stroke-width="2">
      <path d="M160 150Q320 32 444 230"/>
      <path d="M160 150Q148 344 344 378" stroke-dasharray="5 6"/>
      <path d="M444 230Q509 352 344 378"/>
      <path d="M444 230Q288 148 179 424" stroke-dasharray="5 6"/>
    </g>
    <g v-for="([x,y,symbol],i) in [[160,150,'£'],[444,230,'¥'],[344,378,'$'],[179,424,'€']]" :key="symbol" :transform="'translate('+x+' '+y+')'">
      <circle r="36" fill="currentColor" opacity=".08"/>
      <circle r="28" :fill="i===1?'currentColor':'var(--paper)'" stroke="currentColor" stroke-width="1.5"/>
      <text text-anchor="middle" y="9" font-size="26" font-weight="600" :fill="i===1?'var(--paper)':'currentColor'">{{symbol}}</text>
    </g>
    <g fill="currentColor"><circle cx="320" cy="37" r="5"/><circle cx="76" cy="439" r="4"/><circle cx="543" cy="404" r="5"/></g>
  </svg>
</template>
<style scoped>
.globe { width: min(88%, 72vh, 720px); color: var(--accent); }
</style>
