import { computed, onBeforeUnmount, ref, watch } from 'vue'

export function useNarrowScreen() {
  const query = window.matchMedia('(max-width: 760px)')
  const narrow = ref(query.matches)
  const update = () => { narrow.value=query.matches }
  query.addEventListener('change',update)
  onBeforeUnmount(()=>query.removeEventListener('change',update))
  return narrow
}

export function pageSizeFor(width,height,sizes) {
  return width<=760 ? sizes.mobile : height<=780 ? sizes.compact : height>=960 ? sizes.large : sizes.desktop
}

export function usePageSize(sizes) {
  const measure = () => pageSizeFor(window.innerWidth,window.innerHeight,sizes)
  const size = ref(measure())
  const update = () => { size.value=measure() }
  window.addEventListener('resize',update)
  onBeforeUnmount(()=>window.removeEventListener('resize',update))
  return size
}

export function usePages(items,size,selectedIndex) {
  const page = ref(1)
  const pages = computed(()=>Math.max(1,Math.ceil(items.value.length/size.value)))
  const visible = computed(()=>items.value.slice((page.value-1)*size.value,page.value*size.value))
  watch(size,(next,previous)=>{
    // Follow a visible selection, without jumping away from a page the user opened to compare alternatives.
    const first = (page.value-1)*previous
    const selected = selectedIndex?.value
    const anchor = selected>=first && selected<first+previous ? selected : first
    page.value=Math.min(pages.value,Math.floor(anchor/next)+1)
  })
  watch(pages,total=>{ page.value=Math.min(page.value,total) })
  return { page, pages, visible }
}
