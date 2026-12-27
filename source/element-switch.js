// Persistent type markers and a one-shot transition confined to the mouse meter.
const typeSymbols=[
 '<path fill="#ff5532" d="M16 1C20 10 10 9 10 17L6 12C-4 30 18 37 26 26Q32 18 23 8L22 15Q23 7 16 1Z"/><path fill="#ffed8a" d="M16 13C16 20 10 21 12 26C16 34 27 26 20 19L19 23Z"/>',
 '<path fill="#24caff" stroke="#befaff" stroke-width="1.5" d="M16 2C14 8 5 14 5 21a11 10 0 1 0 22 0C27 14 18 8 16 2Z"/><path fill="#0775d8" d="M7 20Q12 23 17 19T25 18C29 29 8 35 7 20Z"/><path fill="none" stroke="white" stroke-linecap="round" stroke-width="3" d="M14 12Q9 17 10 20"/>',
 '<path stroke="#fff9be" stroke-width="1.4" stroke-linejoin="round" fill="#ffca31" d="M17 2H28L18 13H26L8 31L13 19H5Z"/><path fill="#fffec9" d="M18 3H24L10 17Z"/>'
]
function elementSymbol(i){
 return `<svg aria-hidden="true" class="typeSymbol" viewBox="0 0 32 32">${typeSymbols[i]}</svg>`
}
function typeScene(i){
 if(i===1)return `<g class="surf" fill="#0b76de">
  <path d="M-100 34Q-80 15-50 32T0 34Q28 12 51 32T100 32Q127 13 152 32T200 32Q228 14 251 32T300 32Q327 13 352 32T400 32V60H-100Z"/>
  <path d="M-100 44Q-60 30-34 39T0 44Q28 43 42 28T79 14Q57 25 77 37Q87 45 100 44Q128 43 142 28T179 14Q157 25 177 37Q187 45 200 44Q228 43 242 28T279 14Q257 25 277 37Q287 45 300 44Q328 43 342 28T379 14Q357 25 377 37L420 47V60H-100Z" fill="#24d7fc" stroke="#d4ffff" stroke-width="3"/>
  </g><g class="spray" fill="none" stroke="#bafaff" stroke-width="1.7"><circle cx="26" cy="21" r="4"/><circle cx="40" cy="11" r="2"/><circle cx="235" cy="17" r="5"/><circle cx="253" cy="8" r="2"/></g>`
 if(i===0)return `<g class="embers">${Array.from({length:12},(_,k)=>`<g transform="translate(${k*27-6} ${k%2?8:20})"><path d="M0 52Q-9 41 2 19L6 29Q20 21 13 0Q31 16 23 31L30 22Q39 40 27 52" fill="${k%2?'#ff5621':'#f82913'}"/><path d="M4 52Q6 36 17 25Q16 36 26 32L21 52" fill="#ffcb43"/></g>`).join('')}</g>`
 return `<g class="arcs" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <path d="M0 35L38 11L30 26L71 16L58 32L109 24L142 35L188 23L217 38L251 13L242 29L300 9" stroke="#ffbe14" stroke-width="7"/>
 <path d="M0 35L38 11L30 26L71 16L58 32L109 24L142 35L188 23L217 38L251 13L242 29L300 9M58 32L39 37L51 47L18 54M218 38L252 40L262 51L280 43" stroke="#fffde0" stroke-width="2.5"/></g>`
}
function showSwitch(i){
 const bar=$('.mouseMeter')
 if(!bar)return
 const scene=document.createElement('span')
 scene.className='typeScene'
 scene.setAttribute('role','status')
 scene.innerHTML=`<svg class="elementArt" viewBox="0 0 300 56" preserveAspectRatio="none" aria-hidden="true">${typeScene(i)}</svg><span class="typeFlash">${elementSymbol(i)}已切换到${elements[i].name}系</span>`
 bar.append(scene)
 setTimeout(()=>scene.remove(),1700)
}
