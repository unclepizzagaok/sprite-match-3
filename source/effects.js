// A presentation-only layer. It never advances the question or consumes a charge.
const skillFX=(()=>{
 const themes={
  moon:['#64fbd9','#fff3af','月光引路 双月回响 月华星轨 星盘'],
  flame:['#ff5430','#ffed68','同数焰 烈焰十字 日轮燎原 焰步'],
  wave:['#249bff','#8ffffa','潮汐换石 星海涟漪 星潮漫天 潮涌 喷水 小水炮 大水弹'],
  bolt:['#ffd136','#ffffd1','霹雳闪 电尾雷暴 雷锤'],
  mist:['#b754ff','#d3ff6b','喷毒 毒炮 巨化 双弯毒泡 满岛毒花'],
  gust:['#20dabc','#eaffff','扑扑风 咚咚大旋风'],
  guard:['#68afff','#dcfff9','云盾 护心鳞'],
  star:['#ffac49','#fff8bf','流星雨 穿云箭']
 }
 const tau=2*Math.PI
 function play(name,phase='ready',hits=[],hammerAt=null){
  const kind=Object.keys(themes).find(k=>themes[k][2].split(' ').includes(name))||'star'
  const [base,light]=themes[kind]
  const panel=$('.tiles')||$('.board')||$('.energy')
  if(!panel)return
  panel.querySelector('.magic')?.remove()
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  if(!ctx)return
  canvas.className='magic'
  canvas.setAttribute('aria-hidden','true')
  canvas.dataset.skill=name;canvas.dataset.phase=phase;canvas.dataset.theme=kind
  const w=panel.clientWidth,h=panel.clientHeight,ratio=Math.min(2,window.devicePixelRatio||1)
  canvas.width=w*ratio;canvas.height=h*ratio;ctx.scale(ratio,ratio)
  const rect=panel.getBoundingClientRect()
  const cells=[...panel.querySelectorAll('.tile,.fruit i')].map(el=>{
   const b=el.getBoundingClientRect()
   return {x:b.x-rect.x+b.width/2,y:b.y-rect.y+b.height/2,w:b.width,h:b.height}
  })
  const targets=[...hits].map(i=>cells[i]).filter(Boolean)
  const blast=phase==='hit',still=matchMedia('(prefers-reduced-motion: reduce)').matches
  const tip=$('.tip')
  if(tip){
   const flash=document.createElement('span')
   flash.className='skillBurst'
   flash.dataset.phase=phase
   const symbol=name==='星盘'?'✧':name==='雷锤'?'ϟ':kind==='mist'?'◉':kind==='guard'?'⬡':'✦'
   const caption=name+(hammerAt!=null&&name!=='雷锤'?' ＋ 雷锤':'')+(phase==='ready'&&name!=='巨化'?' · 就绪':name==='巨化'?' · 变身！':phase==='guide'?' · 跟着亮格走':phase==='guard'?' · 连击保住了':phase==='hit'?' · '+targets.length+' 格':'')
   flash.innerHTML='<i>'+symbol+'</i><b>'+caption+'</b><i>'+symbol+'</i>'
   tip.querySelector('.skillBurst')?.remove()
   tip.append(flash)
   setTimeout(()=>flash.remove(),phase==='hit'?530:1100)
  }
  panel.append(canvas)
  panel.style.setProperty('--aura',base)
  panel.classList.add('casting')
  const start=performance.now(),life=blast?760:1250
  function line(points,color,size=2){
   ctx.beginPath()
   for(const [x,y] of points)ctx.lineTo(x,y)
   ctx.lineWidth=size;ctx.strokeStyle=color;ctx.stroke()
  }
  function ring(x,y,r,color,width=2){
   ctx.beginPath();ctx.arc(x,y,Math.max(.1,r),0,tau);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
  }
  function symbol(x,y,size,t,seed){
   ctx.save();ctx.translate(x,y);ctx.scale(size/20,size/20)
   ctx.fillStyle=base;ctx.shadowColor=base;ctx.shadowBlur=9
   if(kind==='flame'){
    ctx.rotate(.16*Math.sin(t*11+seed))
    ctx.fill(new Path2D('M0 18Q-23 14 -12 -10L-7 0Q2 -12 -3 -25Q16 -11 10 1L15 -6Q21 15 0 18'))
    ctx.fillStyle=light;ctx.fill(new Path2D('M0 17Q-11 11 1 -6Q2 2 8 6Q13 14 0 17'))
   }else if(kind==='bolt'){
    ctx.fillStyle=light;ctx.fill(new Path2D('M4 -20L-13 4H-2L-7 23L14 -5H2L11 -20Z'))
   }else if(kind==='wave'){
    ctx.fill(new Path2D('M0 -21C-3 -14 -26 12 0 17C26 12 3 -14 0 -21'))
    line([[-7,4],[-5,9],[0,11]],light,3)
    ring(10,-10,4,light)
   }else if(kind==='moon'){
    ctx.fillStyle=light;ctx.fill(new Path2D('M5 -19A19 19 0 1 0 18 8Q-8 13 5 -19'))
    line([[11,-14],[11,-2]],'#fff',2);line([[5,-8],[17,-8]],'#fff',2)
   }else if(kind==='mist'){
    ctx.beginPath();ctx.arc(0,0,12,0,tau);ctx.fill();ring(0,0,12,light)
    ring(11,-14,6,light);ring(-13,10,4,light)
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-4,-4,3,0,tau);ctx.fill()
   }else if(kind==='gust'){
    ctx.rotate(t*5)
    for(let j=0;j<3;j++){ctx.rotate(tau/3);ctx.beginPath();ctx.arc(0,6,12,1,4);ctx.strokeStyle=light;ctx.lineWidth=3;ctx.stroke()}
   }else if(kind==='guard'){
    ctx.fill(new Path2D('M0 -20L16 -12Q19 10 0 22Q-19 10 -16 -12Z'))
    line([[-8,0],[-1,7],[9,-6]],light,4)
   }else{
    ctx.rotate(t);ctx.fillStyle=light;ctx.fill(new Path2D('M0 -21L5 -5L16 0L5 5L0 21L-5 5L-16 0L-5 -5Z'))
   }
   ctx.restore()
  }
  function render(t){
   ctx.clearRect(0,0,w,h);ctx.save()
   ctx.lineJoin=ctx.lineCap='round'
   ctx.globalAlpha=Math.min(1,(1-t)*4)
   const glow=ctx.globalAlpha
   ctx.shadowColor=base;ctx.shadowBlur=12
   ctx.strokeStyle=light;ctx.lineWidth=3
   ctx.beginPath();ctx.roundRect(3,3,w-6,h-6,Math.min(17,h/3));ctx.stroke()
   // A travelling elemental border leaves the number faces clear.
   const count=h<90?6:16
   for(let i=0;i<count;i++){
    let q=((i/count+t*.24)%1)*4,s=q%1
    let x=[s*w,w-6,(1-s)*w,6][Math.floor(q)],y=[6,s*h,h-6,(1-s)*h][Math.floor(q)]
    if(h>90||x<20||x>w-20)symbol(x,y,9+4*Math.sin(i+8*t),t,i)
   }
   if(!blast&&h>90){
    for(let x of [18,w-18])for(let y of [18,h-18])symbol(x,y,16+3*Math.sin(t*8),t,x)
   }
   if(name==='星盘'&&targets.length){
    targets.forEach((a,j)=>{
     const reach=Math.min(a.w,a.h)*.47
     ctx.save();ctx.translate(a.x,a.y);ctx.rotate(t*tau+j)
     ring(0,0,reach,'#ffe996',3)
     for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);line([[0,reach+2],[0,reach-6]],'#fff7bc',3)}
     ctx.restore()
    })
   }
   if(name==='巨化'){
    let stage=tau*t
    for(let j=0;j<8;j++){
     let a=stage/2+j*tau/8
     symbol(w/2+Math.cos(a)*(w*.46),h/2+Math.sin(a)*(h*.46),12+8*Math.sin(Math.PI*t),t,j)
    }
   }
   for(let i=0;i<targets.length;i++){
    const a=targets[i],r=Math.min(a.w,a.h)
    const u=Math.max(0,Math.min(1,(t-.15*i/targets.length)*1.25))
    ctx.globalAlpha=glow
    ctx.strokeStyle=light;ctx.lineWidth=3.5
    ctx.beginPath();ctx.roundRect(a.x-a.w*.46,a.y-a.h*.46,a.w*.92,a.h*.92,r*.18);ctx.stroke()
    if(!blast){
     symbol(a.x-a.w*.32,a.y-a.h*.29,12+4*Math.sin(t*9-i),t,i)
     continue
    }
    // Each burst is clipped to the actual disappearing crystal, never to a live answer.
    ctx.save()
    ctx.beginPath();ctx.rect(a.x-a.w/2,a.y-a.h/2,a.w,a.h);ctx.clip()
    let g=ctx.createRadialGradient(a.x,a.y,0,a.x,a.y,r*.68)
    g.addColorStop(0,base);g.addColorStop(1,base+'00')
    ctx.fillStyle=g;ctx.globalAlpha=glow*.8;ctx.fillRect(a.x-a.w/2,a.y-a.h/2,a.w,a.h)
    ctx.globalAlpha=glow
    if(kind==='bolt'){
     const lightning=Array.from({length:9},(_,j)=>[a.x+Math.sin(i+j*8+Math.floor(u*6))*r*.21,a.y+(j/8-.5)*a.h])
     line(lightning,base,7);line(lightning,'white',2)
    }
    if(kind==='wave'||kind==='gust'){
     for(let k=0;k<2;k++)line(Array.from({length:18},(_,j)=>[a.x+(j/17-.5)*a.w,a.y+r*(.28-.65*u+k*.15+.055*Math.sin(j*.5+u*8))]),light,3)
    }
    if(kind==='mist'&&name==='满岛毒花'){
     for(let k=0;k<6;k++)symbol(a.x+Math.cos(k*tau/6)*r*.31*u,a.y+Math.sin(k*tau/6)*r*.31*u,r*.15,t,k)
    }
    ring(a.x,a.y,r*(.16+.46*u),light,2)
    symbol(a.x,a.y+(kind==='flame'||kind==='mist'?(.2-u*.5)*r:0),r*(.13+.21*Math.sin(Math.PI*u)),u,i)
    for(let k=0;k<6;k++){
     let angle=k*tau/6+i+u
     let d=r*(.18+.35*u)
     ring(a.x+Math.cos(angle)*d,a.y+Math.sin(angle)*d,1.6,light,2)
    }
    ctx.restore()
   }
   if(blast&&hammerAt!=null&&cells[hammerAt]){
    const a=cells[hammerAt]
    for(const [dx,dy] of [[0,1],[1,0]]){
     const reach=(dx?w:h)*Math.min(1,t*3+.15)
     const ray=Array.from({length:31},(_,k)=>{
      const dist=(k/15-1)*reach,twist=Math.sin(k*17+Math.floor(t*7))*5
      return [a.x+dx*dist+dy*twist,a.y+dy*dist+dx*twist]
     })
     line(ray,'#ffb221',8);line(ray,'#fffbd2',3)
    }
   }
   if(name==='毒炮'&&blast){
    for(let j=0;j<3;j++)ring(w/2,h/2,Math.min(w,h)*((t+.23*j)%1)*.75,'#c6ff65',4)
   }
   ctx.restore()
  }
  function step(now){
   if(!canvas.isConnected)return
   const t=(now-start)/life
   if(t>=1){canvas.remove();panel.classList.remove('casting');return}
   render(t);requestAnimationFrame(step)
  }
  if(still){
   render(.42)
   setTimeout(()=>{if(canvas.isConnected){canvas.remove();panel.classList.remove('casting')}},life)
  }else step(start)
 }
 return {play}
})()

// Visual streak spans three-answer reward cycles. It never modifies chain or scoring.
function showCombo(g,bonus){
 if(g.miss)return
 const count=g.beatCount=(g.beatCount||0)+1
 if(count<2)return
 const board=$(g.link?'.tiles':'.board')
 if(!board)return
 const fx=document.createElement('div')
 fx.className='beatFx'+(bonus?' hot':'')
 fx.style.setProperty('--tempo',(g.link?750:bonus?900:530)+'ms')
 fx.setAttribute('role','status')
 const rays=bonus?20:12
 fx.innerHTML='<div class="beatDial"></div>'+Array.from({length:rays},(_,j)=>
  `<div class="beatRay" style="--a:${j*360/rays}deg;--radius:-${j%2?95:128}px"></div>`).join('')+
  `<div class="beatLabel"><b>${count}</b><strong>连击<small aria-hidden="true">COMBO</small></strong></div>`
 board.append(fx)
}
