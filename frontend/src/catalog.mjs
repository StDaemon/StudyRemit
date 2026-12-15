import { ref, watch } from 'vue'

// Match both scripts without requiring spaces, punctuation or diacritics.
export function searchKey(value) {
  return String(value || '').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
}

function names(row) {
  return [row.name, row.zh, ...(row.aliases || [])].map(searchKey).filter(Boolean)
}

export function exactMatches(rows, query) {
  const term = searchKey(query)
  return term ? rows.filter(row => names(row).includes(term)) : []
}

// A partial search may refer to a campus with a different currency or payment policy.
// Only an unambiguous exact name can be selected without clicking the school.
export function schoolMatch(rows, query) {
  const matches = exactMatches(rows, query)
  if (matches.length === 1) return { school:matches[0] }
  if (matches.length > 1) return { issue:'ambiguous' }
  if (rows.length) return { issue:'partial' }
  return { school:{ name:query.trim() } }
}

export function searchCatalog(rows, query) {
  const term = searchKey(query)
  if (!term) return rows
  const groups = [[], [], [], []]
  for (const row of rows) {
    const keys = names(row)
    if (keys.includes(term)) groups[0].push(row)
    else if (keys.some(key => key.startsWith(term))) groups[1].push(row)
    else if (keys.some(key => key.includes(term))) groups[2].push(row)
    else if ([row.city, row.country, row.countryZh, row.currency, row.faculty].some(value => searchKey(value).includes(term))) groups[3].push(row)
  }
  return groups.flat()
}

export function recentSchools(rows, recentIds = []) {
  const byId = new Map(rows.filter(row => row.schoolId).map(row => [row.schoolId, row]))
  return [...new Set(recentIds)].map(id => byId.get(id)).filter(Boolean).slice(0, 3)
}

export function publicLink(input) {
  if (typeof input !== 'string' || !input) return ''
  try {
    const url = new URL(input)
    if (url.protocol === 'https:' && !url.username && !url.password) return input
  } catch { /* An unavailable guide must not prevent manual entry. */ }
  return ''
}

export function schoolSelection(school = {}, zh = false) {
  return {
    schoolId:school.schoolId || '', campusId:school.campusId || '',
    schoolKey:school.name || '', schoolURL:publicLink(school.url),
    programId:school.programId || '', programName:school.programName || '',
    currency:school.currency || '', site:publicLink(school.home),
    label:(zh && school.zh) || school.name || '',
  }
}

export function taskSchool(selection) {
  const { schoolKey, schoolURL, schoolId, campusId, programId, programName } = selection
  return { schoolKey:schoolKey.trim(), schoolURL, schoolId, campusId, programId, programName:programName.trim() }
}

export function suggestedCurrency(school, model) {
  if (!school.currency) return school.schoolId ? '' : model.ccy
  return model.currencies.includes(school.currency) ? school.currency : ''
}

const requests = new Map()
export function loadPrograms(schoolId) {
  // Never construct a request path from a freeform school name or saved URL.
  if (!/^[a-z0-9_-]+$/i.test(schoolId)) return Promise.reject(new Error('Invalid school ID'))
  if (!requests.has(schoolId)) {
    const request = fetch('/catalog/programs/' + schoolId + '.json')
      .then(response => {
        if (!response.ok) throw new Error('Catalogue unavailable')
        return response.json()
      })
      .then(rows => {
        if (!Array.isArray(rows)) throw new Error('Invalid programme list')
        return rows
      })
      .catch(error => { requests.delete(schoolId); throw error })
    requests.set(schoolId, request)
  }
  return requests.get(schoolId)
}

export function degreeNames(zh) {
  return zh
    ? { bachelor:'本科', master:'硕士', phd:'博士', other:'其他' }
    : { bachelor:'Bachelor’s', master:'Master’s', phd:'Doctorate', other:'Other' }
}

export function schoolLocation(row, zh, currency = false) {
  const country = (zh && row.countryZh) || row.country
  const parts = [country?.startsWith(row.city) ? '' : row.city, country]
  if (currency || (!row.city && !country)) parts.push(row.currency)
  return parts.filter(Boolean).join(' · ')
}

export function usePrograms(schoolId) {
  const programs = ref([])
  const loading = ref(false)
  const failed = ref(false)
  watch(schoolId, async (id, _, onCleanup) => {
    let current = true
    onCleanup(() => { current = false })
    programs.value = []
    loading.value = Boolean(id)
    failed.value = false
    if (!id) return
    try {
      const result = await loadPrograms(id)
      if (current) programs.value = result
    } catch {
      if (current) failed.value = true
    } finally {
      if (current) loading.value = false
    }
  }, { immediate:true })
  return { programs, loading, failed }
}
