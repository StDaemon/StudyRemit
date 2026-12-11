const navigationIcon = path => `<span class="nav-icon" aria-hidden="true">
 <svg viewBox="0 0 24 24" width="18" height="18">
  <path d="${path}" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>
 </svg>
</span>`
const navigationChevron = 'm9 6 6 6-6 6'
const settingsIcon = 'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4'

function navigateWorkspace(destination){
 go(destination)
 document.querySelector('#toolbar h1')?.focus({preventScroll:true})
}

const workspaceNavigation = (() => {
 const rail = $('rail')
 rail.setAttribute('aria-label', 'Workspace navigation')
 const header = document.querySelector('.workspace-header')
 header.insertAdjacentHTML('afterbegin', `
  <button type="button" id="menu6" aria-label="Menu" aria-controls="rail" aria-expanded="false">
   ${navigationIcon('M4 6h16M4 12h16M4 18h16')}
  </button>`)
 const toggle = $('menu6')
 const workspace = [header, $('toolbar'), $('reminder'), $('workspace')]
 const wide = matchMedia('(min-width: 1024px)')
 let rendered, activePage

 rail.innerHTML = `
  <div class="rail-heading">
   <button type="button" aria-label="Close menu" class="rail-close">${navigationIcon('m6 6 12 12M18 6 6 18')}</button>
  </div>
  <ul class="rail-list"></ul>
  <div class="rail-account">
   <button type="button" class="rail-trigger" id="account-menu" aria-controls="rail-account-options" aria-expanded="false">
    ${navigationIcon('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M5 20v-1a7 7 0 0 1 14 0v1')}
    <span id="identity" data-verbatim></span>${navigationIcon(navigationChevron)}
   </button>
   <ul class="rail-children" id="rail-account-options" hidden>
    <li><button type="button" data-theme-toggle aria-pressed="false">
     ${navigationIcon('M20 16a9 9 0 0 1-12-12 9 9 0 1 0 12 12Z')}<span>Dark mode</span>
    </button></li>
    <li><button type="button" data-language-toggle>
     ${navigationIcon('M3 5h10M8 3v2m3 0c0 5-3 9-7 11m1-7c1 2 3 4 6 6m2 5 4-10 4 10m-7-3h6')}
     <span>Language</span><span data-language-label data-verbatim></span>
    </button></li>
    <li><button type="button" data-destination="alerts">
     ${navigationIcon('M4 17h16l-2-4V9a6 6 0 1 0-12 0v4zM10 20q2 3 4 0')}
     <span>Alerts</span><span id="account-alert-count" hidden></span>
    </button></li>
    <li><button type="button" data-destination="settings">
     ${navigationIcon(settingsIcon)}<span>Settings</span>
    </button></li>
    <li><button type="button" data-sign-out>
     ${navigationIcon('M11 4H4v16h7m-1-8h11m-4-4 4 4-4 4')}<span>Sign out</span>
    </button></li>
   </ul>
  </div>`
 rail.querySelector('.rail-heading').prepend(document.querySelector('#gate .brand').cloneNode(true))
 const list = rail.querySelector('.rail-list')
 const account = rail.querySelector('.rail-account')
 const accountTrigger = $('account-menu')
 const accountOptions = $('rail-account-options')
 let accountHovered = false
 let accountHoverOpened = false
 let accountCloseTimer

 function setExpanded(button, expanded) {
  button.setAttribute('aria-expanded', String(expanded))
  $(button.getAttribute('aria-controls')).hidden = !expanded
  if (button === accountTrigger && !expanded) {
   accountHoverOpened = false
   clearTimeout(accountCloseTimer)
  }
 }

 function toggleGroup(button, expand) {
  const isExpanded = button.getAttribute('aria-expanded') === 'true'
  const open = expand ?? !isExpanded
  if (open && list.contains(button)) {
   const previous = list.querySelector('[aria-expanded="true"]')
   if (previous && previous !== button) setExpanded(previous, false)
  }
  setExpanded(button, open)
 }

 function drawer(open, returnFocus = false) {
  const wasOpen = document.body.classList.contains('menuOpen')
  document.body.classList.toggle('menuOpen', open)
  toggle.setAttribute('aria-expanded', String(open))
  for (const region of workspace) region.inert = open
  if (open) rail.querySelector('.rail-close').focus()
  else {
   if (wasOpen) {
    accountHovered = false
    setExpanded(accountTrigger, false)
   }
   if (returnFocus) toggle.focus()
  }
 }

 function closeAfterHover() {
  clearTimeout(accountCloseTimer)
  if (!accountHovered && accountHoverOpened) {
   accountCloseTimer = setTimeout(() => {
    if (!accountHovered && !accountOptions.contains(document.activeElement)) setExpanded(accountTrigger, false)
   }, 180)
  }
 }

 account.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'mouse') return
  accountHovered = true
  clearTimeout(accountCloseTimer)
  if (accountOptions.hidden) {
   accountHoverOpened = true
   setExpanded(accountTrigger, true)
  }
 })
 account.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'mouse') return
  accountHovered = false
  closeAfterHover()
 })
 account.addEventListener('focusout', event => {
  if (!account.contains(event.relatedTarget)) closeAfterHover()
 })

 toggle.addEventListener('click', () => drawer(true))
 document.addEventListener('pointerdown', event => {
  if (document.body.classList.contains('menuOpen') && !rail.contains(event.target) && !toggle.contains(event.target)) {
   event.preventDefault()
   drawer(false, true)
  }
 })

 rail.addEventListener('click', event => {
  const button = event.target.closest('button')
  if (!button) return
  if (button.classList.contains('rail-close')) drawer(false, true)
  else if (button.classList.contains('rail-trigger')) {
   const alreadyShownByHover = button === accountTrigger && accountHovered && accountHoverOpened
   if (!alreadyShownByHover || event.detail === 0 || event.pointerType === 'touch') toggleGroup(button)
  }
  else if (button.dataset.destination) {
   drawer(false)
   navigateWorkspace(button.dataset.destination)
  } else if (button.hasAttribute('data-theme-toggle')) {
   theme6()
   button.setAttribute('aria-pressed', String(document.body.classList.contains('dark')))
  } else if (button.hasAttribute('data-language-toggle')) language7(true)
  else if (button.hasAttribute('data-sign-out')) signOut()
 })

 document.addEventListener('keydown', event => {
  if (document.body.classList.contains('locked')) return
  const drawerOpen = document.body.classList.contains('menuOpen')
  if (event.key === 'Escape' && drawerOpen) {
   event.preventDefault()
   drawer(false, true)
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
  }
 })

 rail.addEventListener('keydown', event => {
  const button = event.target.closest('button')
  if (!button) return
  const submenu = button.closest('.rail-children')
  if (event.key === 'Escape' && !document.body.classList.contains('menuOpen')) {
   const trigger = submenu?.previousElementSibling ?? button
   if (trigger.getAttribute('aria-expanded') === 'true') {
    event.preventDefault()
    setExpanded(trigger, false)
    trigger.focus()
   }
  } else if (button.classList.contains('rail-trigger') && ['ArrowDown', 'ArrowUp', 'ArrowRight'].includes(event.key)) {
   event.preventDefault()
   toggleGroup(button, true)
   const items = $(button.getAttribute('aria-controls')).querySelectorAll('button')
   items[event.key === 'ArrowUp' ? items.length - 1 : 0].focus()
  } else if (submenu && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
   event.preventDefault()
   const items = [...submenu.querySelectorAll('button')]
   const index = (items.indexOf(button) + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
   items[event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : index].focus()
  }
 })

 wide.addEventListener('change', () => drawer(false))

 function navButton([key, label, path]) {
  return `<li><button type="button" data-destination="${key}">${navigationIcon(path)}<span>${label}</span></button></li>`
 }

 return (groups, currentPage) => {
  if (activePage !== currentPage && document.body.classList.contains('menuOpen')) drawer(false)
  activePage = currentPage
  const availableGroups = groups.map(([label, items, path]) => [label, items.filter(([key]) => pages[key]), path])
  const signature = JSON.stringify(availableGroups)
  if (signature !== rendered) {
   const openGroup = list.querySelector('[aria-expanded="true"]')?.getAttribute('aria-controls')
   const overview = availableGroups[0][1].find(([key]) => key === 'home')
   list.innerHTML = navButton(overview) + availableGroups.map(([label, items, path], index) => {
    const id = `rail-group-${index}`
    const open = openGroup === id
    const entries = items.filter(([key]) => key !== 'home').map(navButton).join('')
    return `<li class="rail-group">
     <button type="button" class="rail-trigger" aria-controls="${id}" aria-expanded="${open}">
      ${navigationIcon(path)}<span>${label}</span>${navigationIcon(navigationChevron)}
     </button>
     <ul class="rail-children" id="${id}" ${open ? '' : 'hidden'}>${entries}</ul>
    </li>`
   }).join('')
   rendered = signature
  }
  for (const button of rail.querySelectorAll('[data-destination]')) {
   if (button.dataset.destination === currentPage) button.setAttribute('aria-current', 'page')
   else button.removeAttribute('aria-current')
  }
  for (const disclosure of rail.querySelectorAll('.rail-group, .rail-account')) {
   const activeSetting = disclosure.classList.contains('rail-account') && settingsDestinations.some(([key]) => key === currentPage)
   disclosure.querySelector('.rail-trigger').classList.toggle('rail-current', activeSetting || Boolean(disclosure.querySelector('[aria-current="page"]')))
  }
  rail.querySelector('[data-theme-toggle]').setAttribute('aria-pressed', String(document.body.classList.contains('dark')))
 }
})()
