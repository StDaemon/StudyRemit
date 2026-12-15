const { test } = require('node:test')
const assert = require('node:assert/strict')

test('page length follows screen width and usable height', async () => {
  const { pageSizeFor } = await import('../../frontend/src/pagination.mjs')
  const sizes = { mobile: 2, compact: 3, desktop: 4, large: 5 }
  assert.equal(pageSizeFor(375,812,sizes), 2)
  assert.equal(pageSizeFor(1366,768,sizes), 3)
  assert.equal(pageSizeFor(859,828,sizes), 4)
  assert.equal(pageSizeFor(1440,1000,sizes), 5)
})

test('resizing retains a visible selection and respects manual paging', async () => {
  const { usePages } = await import('../../frontend/src/pagination.mjs')
  const { ref, nextTick } = await import('vue')
  const size = ref(4)
  const selected = ref(3)
  const { page, visible } = usePages(ref([1,2,3,4,5,6,7,8]),size,selected)
  size.value = 2
  await nextTick()
  assert.deepEqual(visible.value,[3,4])
  page.value = 4
  size.value = 3
  await nextTick()
  assert.deepEqual(visible.value,[7,8])
  assert.equal(selected.value,3)
})

test('shrinking the list never leaves an out-of-bounds page', async () => {
  const { usePages } = await import('../../frontend/src/pagination.mjs')
  const { ref, nextTick } = await import('vue')
  const quotes = ref([1,2,3,4,5])
  const { page, pages, visible } = usePages(quotes,ref(2))
  page.value = 3
  quotes.value.pop()
  await nextTick()
  assert.equal(page.value,2)
  assert.deepEqual(visible.value,[3,4])
  quotes.value = []
  await nextTick()
  assert.equal(page.value,1)
  assert.equal(pages.value,1)
  assert.deepEqual(visible.value,[])
})
