const navigationIcon = path => `<span class="nav-icon" aria-hidden="true">
 <svg viewBox="0 0 24 24" width="18" height="18">
  <path d="${path}" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>
 </svg>
</span>`
const navigationChevron = 'm9 6 6 6-6 6'
const settingsIcon = 'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4'

function navigateWorkspace(destination){
 go(destination)
 requestAnimationFrame(()=>document.querySelector('#toolbar h1')?.focus({preventScroll:true}))
}
