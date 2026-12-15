<script setup>
defineProps({ name: String })
const paths = {
  previousPage: 'm15 6-6 6 6 6',
  nextPage: 'm9 6 6 6-6 6',
  close: 'M6 6l12 12M18 6 6 18',
  next: 'M4 12h16m-6-6 6 6-6 6',
  back: 'M20 12H4m6-6-6 6 6 6',
  eye: 'M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  hidden: 'M3 3l18 18M9 5Q16 3 22 12l-3 4m-3 2Q9 22 2 12l4-5m4 3a3 3 0 0 0 4 4',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  check: 'M4 12l5 5L20 6',
  edit: 'M4 16 16 4q1-1 2 0l2 2q1 1 0 2L8 20H4zM14 6l4 4',
  plus: 'M4 12h16M12 4v16',
  school: 'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v8',
  wallet: 'M20 8V4H6q-3 0-3 3v11q0 2 2 2h16V8H6Q3 8 3 6M21 12h-6v4h6',
  chart: 'M3 18l6-7 5 4 7-10M15 5h6v6',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
  print: 'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z',
}
</script>
<template>
  <span class="glyph" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path :d="paths[name]" vector-effect="non-scaling-stroke" stroke-width="1.5"/></svg></span>
</template>
<style>
.glyph { display: inline-grid; width: 24px; height: 24px; place-items: center; flex: none; }
</style>
