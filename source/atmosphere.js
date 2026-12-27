// Reuse the original illustration, including its own lanterns and lake reflections.
// Isolate its SVG definitions from the game icons and skill selectors.
;(()=>{
 const host=document.createElement('div')
 host.id='atmosphere'
 host.setAttribute('aria-hidden','true')
 const root=host.attachShadow({mode:'open'})
 const uri=getComputedStyle(document.body).getPropertyValue('--scene')
 const data=uri.match(/base64,([A-Za-z0-9+/=]+)/)
 if(!data)return
 const art=new DOMParser().parseFromString(atob(data[1]),'image/svg+xml').documentElement
 if(art.localName!=='svg')return
 const ns=art.namespaceURI
 const node=(name,attrs={})=>{
  const el=document.createElementNS(ns,name)
  for(const [key,val] of Object.entries(attrs))el.setAttribute(key,val)
  return el
 }
 const layers=[...art.children]
 const byFill=(tag,fill)=>layers.filter(el=>el.localName===tag&&el.getAttribute('fill')===fill)
 function moving(items,kind,i,duration,offset){
  const group=node('g',{'class':kind})
  items[0].before(group)
  group.append(...items)
  group.style.cssText='--period:'+duration+'s;--lead:-'+offset+'s;--dir:'+(i%2?1:-1)
  return group
 }
 const stars=byFill('path','#fff3ba')
 stars.forEach((star,i)=>moving([star],'star',i,3+i%5*.73,i*1.73))
 const clouds=byFill('path','#fff2bf')
 clouds.forEach((cloud,i)=>moving([cloud],'mist',i,31+i%6*4,i*3.7))
 const water=layers.filter(el=>el.localName==='ellipse')
 for(let i=0;i<7;i++){
  const batch=water.filter((_,j)=>j%7===i)
  if(batch.length)moving(batch,'water',i,4.5+i*.43,i*.83)
 }
 const lights=layers.filter(el=>el.localName==='g'&&el.firstElementChild?.getAttribute('fill')==='url(#glow)')
 lights.forEach((light,i)=>{
  const wrap=moving([light],'lantern',i,14+i%4*2,i*3.12)
  wrap.style.setProperty('--lift',-(54+i%3*16)+'px')
  light.firstElementChild.setAttribute('class','flame')
 })
 byFill('circle','#faffc8').forEach((bug,i)=>{
  const halo=bug.previousElementSibling
  if(halo?.getAttribute('fill')!=='url(#glow)')return
  const group=moving([halo,bug],'firefly',i,6+i%7*.81,i*1.37)
  group.style.setProperty('--drift',(i%2?-1:1)*(12+i%5*7)+'px')
 })
 const meteor=node('g',{'class':'meteor'})
 meteor.append(node('path',{d:'M0 0L150 -55L26 -7Z',fill:'url(#streak)'}),node('circle',{r:15,fill:'url(#glow)'}),node('circle',{r:3,fill:'#fffde5'}))
 const grad=node('linearGradient',{id:'streak'})
 grad.append(node('stop',{'stop-color':'#fffbd2'}),node('stop',{offset:1,'stop-color':'#cceeff','stop-opacity':0}))
 art.append(grad,meteor)
 const style=document.createElement('style')
 style.textContent=`svg{position:absolute;width:max(100vw,163.6364vh);height:max(100vh,61.1111vw);left:50%;top:50%;transform:translate(-50%,-50%)}
 @media(max-width:780px){svg{left:32%;top:0;transform:translateX(-32%)}}
 .star,.lantern,.flame,.mist,.water,.firefly,.meteor{
  animation:var(--motion) var(--period) ease-in-out var(--lead) infinite both;
  animation-play-state:var(--air-state,paused);transform-origin:center;transform-box:fill-box
 }
 .star{--motion:twinkle}
 .lantern{--motion:sail}
 .flame{--motion:glow;--period:3.8s}
 .mist{--motion:veil}
 .water{--motion:shimmer}
 .firefly{--motion:floatLight}
 .meteor{--motion:trail;--period:15s;--lead:0s;animation-timing-function:linear}
 @keyframes twinkle{0%,100%{opacity:.22;transform:scale(.54)}48%{opacity:1;transform:scale(1.22)}}
 @keyframes sail{
  0%,100%{transform:translateY(24px) rotate(-5deg)}
  26%{transform:translate(calc(23px * var(--dir)),-18px) rotate(6deg)}
  54%{transform:translate(7px,var(--lift)) rotate(-4deg)}
  80%{transform:translate(calc(-15px * var(--dir)),-12px) rotate(3deg)}
 }
 @keyframes glow{0%,100%{opacity:.48}50%{opacity:.96}}
 @keyframes veil{0%,100%{transform:translateX(-45px)}50%{transform:translateX(65px)}}
 @keyframes shimmer{0%,100%{opacity:.45;transform:translateX(-10px)}50%{opacity:1;transform:translateX(12px)}}
 @keyframes floatLight{
  0%,100%{opacity:.15;transform:translateY(10px)}
  28%{opacity:.95;transform:translate(var(--drift),-19px)}
  55%{opacity:.56;transform:translate(7px,-61px)}
  80%{opacity:1;transform:translate(calc(-.6 * var(--drift)),-31px)}
 }
 @keyframes trail{
  0%,16%{opacity:0;transform:translate(1240px,56px)}
  17.5%{opacity:1}21%{opacity:.87}
  23%,100%{opacity:0;transform:translate(755px,231px)}
 }`
 root.append(style,art)
 document.body.prepend(host)
 const pause=()=>host.style.setProperty('--air-state',document.hidden?'paused':'running')
 document.addEventListener('visibilitychange',pause)
 pause()
})()
