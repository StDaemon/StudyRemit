const assert = require('node:assert/strict')
const { test } = require('node:test')
const schools = require('../../data/catalog/universities.json')
const helpers = import('../../frontend/src/catalog.mjs')
const school = id => schools.find(s => s.schoolId === id)

test('school search supports both scripts, punctuation, location, and ambiguous names', async () => {
  const { searchCatalog, exactMatches } = await helpers
  for (const term of ['HKU', 'h. k. u.', '香港大学', '港大', 'The University of Hong Kong']) {
    assert.equal(searchCatalog(schools, term)[0].schoolId, 'hku')
  }
  assert.equal(searchCatalog(schools, 'Pittsburgh')[0].schoolId, 'cmu')
  assert.equal(searchCatalog(schools, 'Zürich').length, searchCatalog(schools, 'zurich').length)
  assert.equal(exactMatches(schools, 'NTU').length, 2)
  assert.equal(exactMatches([{name:'My school'},{name:'My school'}], 'my school').length, 2)
})

test('submitting a partial school query cannot create a payment without confirming its campus', async () => {
  const { searchCatalog, schoolMatch } = await helpers
  const submit = term => schoolMatch(searchCatalog(schools, term),term)
  assert.equal(submit('港大').school.schoolId,'hku')
  assert.equal(submit('HKU').school.currency,'HKD')
  assert.equal(submit('NTU').issue,'ambiguous')
  assert.equal(submit('Hong K').issue,'partial')
  assert.equal(submit('Carnegie Mell').issue,'partial')
  assert.deepEqual(submit('  My local school  ').school,{name:'My local school'})
})

test('selecting a school suggests only a supported invoice currency and keeps manual templates', async () => {
  const { suggestedCurrency, schoolSelection, taskSchool, publicLink } = await helpers
  const model = { ccy:'USD', currencies:['USD','HKD'] }
  const hku = schoolSelection(school('hku'), true)
  assert.equal(hku.label, '香港大学')
  assert.equal(suggestedCurrency(hku, model), 'HKD')
  assert.equal(suggestedCurrency(schoolSelection(school('utokyo')), model), '')
  assert.equal(suggestedCurrency(schoolSelection({name:'My school'}), model), 'USD')
  const template = schoolSelection({ id:4, name:'Custom', url:'https://example.com/', currency:'HKD' })
  assert.equal(template.schoolId, '')
  assert.equal(taskSchool(template).schoolURL, 'https://example.com/')
  assert.equal(publicLink('javascript:alert(0)'), '')
  assert.equal(publicLink('https://name:password@example.com'), '')
})

test('school and programme snapshots contain stable IDs and only task fields', async () => {
  const { schoolSelection, taskSchool, recentSchools } = await helpers
  const selected = schoolSelection({ ...school('cmu'), programId:'example', programName:'  Example Programme  ' })
  assert.deepEqual(taskSchool(selected), {
    schoolKey:school('cmu').name, schoolId:'cmu', campusId:'pittsburgh',
    schoolURL:'', programId:'example', programName:'Example Programme',
  })
  assert.equal(taskSchool(schoolSelection(school('hku'))).programId, '')
  assert.deepEqual(recentSchools(schools, ['removed','hku','cmu','hku']).map(row=>row.schoolId), ['hku','cmu'])
})

test('programme loading deduplicates fetches, rejects invalid IDs and retries failed requests', async t => {
  const { loadPrograms } = await helpers
  const list = [{id:'program-one',name:'Some Course'}]
  let calls = 0
  t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(url, '/catalog/programs/example.json')
    calls++
    return {ok:calls>1,json:async()=>list}
  })
  await assert.rejects(loadPrograms('../state'))
  assert.equal(calls, 0)
  await assert.rejects(loadPrograms('example'))
  const [first, second] = await Promise.all([loadPrograms('example'), loadPrograms('example')])
  assert.deepEqual(first, list)
  assert.equal(first, second)
  assert.equal(calls, 2)
})

test('switching schools ignores programmes returned by a slow earlier request', async t => {
  const { ref, nextTick, effectScope } = await import('vue')
  const { usePrograms, loadPrograms } = await helpers
  const selected = ref('school-a')
  let finishFirst
  t.mock.method(globalThis, 'fetch', async url => ({
    ok:true,
    json:() => url.endsWith('school-a.json')
      ? new Promise(resolve => { finishFirst = resolve })
      : [{id:'b'}],
  }))
  const scope = effectScope()
  t.after(() => scope.stop())
  const { programs } = scope.run(() => usePrograms(selected))
  await nextTick()
  selected.value = 'school-b'
  await nextTick()
  await loadPrograms('school-b')
  finishFirst([{id:'a'}])
  await loadPrograms('school-a')
  assert.deepEqual(programs.value, [{id:'b'}])
})
