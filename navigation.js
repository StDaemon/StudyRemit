const navigationIcon = path => `<span class="nav-icon" aria-hidden="true">
 <svg viewBox="0 0 24 24" width="18" height="18">
  <path d="${path}" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>
 </svg>
</span>`

const workspaceNavigation = (() => {
 const rail = $('rail')
 rail.setAttribute('aria-label', 'Workspace navigation')
 const wordmark = document.querySelector('#gate .brand')
 const header = document.querySelector('header')
 header.insertAdjacentHTML('afterbegin', `
  <button type="button" id="menu6" aria-label="Menu" aria-controls="rail" aria-expanded="false">
   ${navigationIcon('M4 6h16M4 12h16M4 18h16')}
  </button>`)
 const toggle = $('menu6')
 const workspace = [header, $('toolbar'), $('reminder'), $('workspace')]
 const wide = matchMedia('(min-width: 1024px)')
 const openDelay = 180
 const closeDelay = 240
 let rendered, activePage, group, candidate, candidatePoint, origin, hoveredGroup, dismissed
 let openTimer, closeTimer

 const triggerOf = item => item.querySelector('.rail-trigger')
 const flyoutOf = item => item.querySelector('.rail-flyout')

 function placeFlyout() {
  if (!group || !wide.matches) return
  const flyout = flyoutOf(group)
  const preferredTop = group.getBoundingClientRect().top - 8
  const top = Math.max(16, Math.min(preferredTop, innerHeight - flyout.offsetHeight - 16))
  flyout.style.setProperty('--flyout-top', `${Math.floor(top / 4) * 4}px`)
 }

 function cancelOpen() {
  clearTimeout(openTimer)
  candidate = null
 }

 function cancelClose() {
  clearTimeout(closeTimer)
  closeTimer = null
 }

 function show(next) {
  cancelOpen()
  cancelClose()
  if (group === next) return
  if (group) {
   triggerOf(group).setAttribute('aria-expanded', 'false')
   flyoutOf(group).hidden = true
  }
  group = next
  origin = null
  if (group) {
   triggerOf(group).setAttribute('aria-expanded', 'true')
   flyoutOf(group).hidden = false
   placeFlyout()
  }
 }

 function closeAfterDelay() {
  if (group && !closeTimer) closeTimer = setTimeout(() => show(null), closeDelay)
 }

 function drawer(open, returnFocus = false) {
  document.body.classList.toggle('menuOpen', open)
  toggle.setAttribute('aria-expanded', String(open))
  for (const region of workspace) region.inert = open
  if (open) rail.querySelector('.rail-close').focus()
  else {
   show(null)
   if (returnFocus) toggle.focus()
  }
 }

 function insideTriangle(point, start, bounds) {
  if (bounds.left <= start.x || point.x < start.x || point.x > bounds.left) return false
  const progress = (point.x - start.x) / (bounds.left - start.x)
  // Interpolate both sides from the last position on the parent to the flyout edge.
  const top = start.y + (bounds.top - start.y) * progress
  const bottom = start.y + (bounds.bottom - start.y) * progress
  return point.y >= top && point.y <= bottom
 }

 document.addEventListener('pointermove', event => {
  if (!wide.matches || event.pointerType !== 'mouse' || document.body.classList.contains('locked')) return
  const target = event.target.closest('.rail-trigger')?.parentElement
  const point = { x: event.clientX, y: event.clientY }
  hoveredGroup = event.target.closest('.rail-group')
  if (dismissed && target !== dismissed) dismissed = null
  if (group && group === hoveredGroup) {
   origin = target === group ? point : null
   cancelOpen()
   cancelClose()
   return
  }
  if (group) {
   const flyout = flyoutOf(group)
   if (flyout.contains(document.activeElement) || (origin && insideTriangle(point, origin, flyout.getBoundingClientRect()))) {
    cancelOpen()
    cancelClose()
    return
   }
   origin = null
  }
  if (target && target !== dismissed) {
   cancelClose()
   if (candidate !== target) {
    cancelOpen()
    candidate = target
    openTimer = setTimeout(() => {
     show(target)
     origin = candidatePoint
    }, openDelay)
   }
   candidatePoint = point
  } else {
   cancelOpen()
   closeAfterDelay()
  }
 })
 document.documentElement.addEventListener('pointerleave', () => {
  hoveredGroup = null
  dismissed = null
  origin = null
  cancelOpen()
  if (group && !flyoutOf(group).contains(document.activeElement)) closeAfterDelay()
 })

 rail.addEventListener('focusout', event => {
  if (wide.matches && group && group.contains(event.target) && !group.contains(event.relatedTarget) && hoveredGroup !== group) closeAfterDelay()
 })

 toggle.addEventListener('click', () => drawer(!document.body.classList.contains('menuOpen'), true))
 document.addEventListener('pointerdown', event => {
  if (rail.contains(event.target) || toggle.contains(event.target)) return
  if (document.body.classList.contains('menuOpen')) {
   event.preventDefault()
   drawer(false, true)
  } else show(null)
 })

 rail.addEventListener('click', event => {
  const button = event.target.closest('button')
  if (!button) return
  if (button.classList.contains('rail-close')) drawer(false, true)
  if (button.classList.contains('rail-trigger')) {
   const next = button.parentElement
   dismissed = group === next ? next : null
   show(dismissed ? null : next)
   if (!dismissed && wide.matches && event.detail) origin = { x: event.clientX, y: event.clientY }
  }
  if (button.dataset.destination) {
   drawer(false)
   go(button.dataset.destination)
   document.querySelector('#toolbar h1')?.focus({ preventScroll: true })
  }
  if (button.hasAttribute('data-theme-toggle')) {
   theme6()
   button.setAttribute('aria-pressed', String(document.body.classList.contains('dark')))
  }
 })

 document.addEventListener('keydown', event => {
  const drawerOpen = document.body.classList.contains('menuOpen')
  if (document.body.classList.contains('locked')) return
  if (event.key === 'Escape' && (drawerOpen || (group && !document.querySelector('dialog[open]')))) {
   event.preventDefault()
   if (drawerOpen) drawer(false, true)
   else {
    const trigger = triggerOf(group)
    const returnFocus = group.contains(document.activeElement)
    dismissed = group
    show(null)
    if (returnFocus) trigger.focus()
   }
   return
  }
  if (drawerOpen && event.key === 'Tab') {
   const visible = [...rail.querySelectorAll('button')].filter(button => button.getClientRects().length)
   const first = visible[0], last = visible.at(-1)
   if (!rail.contains(event.target) || event.target === (event.shiftKey ? first : last)) {
    event.preventDefault()
    const next = event.shiftKey ? last : first
    next.focus()
   }
   return
  }
  const trigger = event.target.closest?.('.rail-trigger')
  if (trigger && ['ArrowDown', 'ArrowRight', 'ArrowUp'].includes(event.key)) {
   event.preventDefault()
   show(trigger.parentElement)
   const options = flyoutOf(group).querySelectorAll('button')
   options[event.key === 'ArrowUp' ? options.length - 1 : 0].focus()
   return
  }
  const flyout = event.target.closest?.('.rail-flyout')
  if (!flyout || !group) return
  if (event.key === 'ArrowLeft') {
   event.preventDefault()
   const parent = triggerOf(group)
   show(null)
   parent.focus()
  }
  if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
   event.preventDefault()
   const options = [...flyout.querySelectorAll('button')]
   const index = options.indexOf(event.target)
   const adjacent = (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length
   options[event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : adjacent].focus()
  }
 })

 wide.addEventListener('change', () => drawer(false))
 window.addEventListener('resize', placeFlyout)
 rail.addEventListener('scroll', placeFlyout)

 function navButton([key, label, path]) {
  return `<li><button type="button" data-destination="${key}">${navigationIcon(path)}<span>${label}</span></button></li>`
 }

 return (groups, currentPage) => {
  if (activePage !== currentPage) drawer(false)
  activePage = currentPage
  const availableGroups = groups.map(([label, items, path]) => [label, items.filter(([key]) => pages[key]), path])
  const signature = JSON.stringify(availableGroups)
  if (signature !== rendered) {
   const overview = availableGroups[0][1].find(([key]) => key === 'home')
   show(null)
   const submenuGroups = availableGroups.map(([label, items, path], index) => {
    const id = `rail-group-${index}`
    const entries = items.filter(([key]) => key !== 'home').map(navButton).join('')
    return `<li class="rail-group">
     <button type="button" class="rail-trigger" aria-controls="${id}" aria-expanded="false">
      ${navigationIcon(path)}<span>${label}</span>${navigationIcon('m9 6 6 6-6 6')}
     </button>
     <div class="rail-flyout" id="${id}" hidden><ul>${entries}</ul></div>
    </li>`
   }).join('')
   rail.innerHTML = `
    <div class="rail-heading">
     <button type="button" aria-label="Close menu" class="rail-close">${navigationIcon('m6 6 12 12M18 6 6 18')}</button>
    </div>
    <ul>${navButton(overview)}${submenuGroups}</ul>
    <button type="button" class="rail-theme" data-theme-toggle aria-pressed="${document.body.classList.contains('dark')}">
     ${navigationIcon('M20 16a9 9 0 0 1-12-12 9 9 0 1 0 12 12Z')}<span>Dark mode</span>
    </button>`
   rail.querySelector('.rail-heading').prepend(wordmark.cloneNode(true))
   rendered = signature
  }
  for (const button of rail.querySelectorAll('[data-destination]')) {
   if (button.dataset.destination === currentPage) button.setAttribute('aria-current', 'page')
   else button.removeAttribute('aria-current')
  }
  for (const item of rail.querySelectorAll('.rail-group')) {
   triggerOf(item).classList.toggle('rail-current', Boolean(item.querySelector('[aria-current="page"]')))
  }
 }
})()
