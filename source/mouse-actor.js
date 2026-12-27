// The live game owns timing, scoring and cell selection. This layer only paints.
const mouseActor=(()=>{
 const cv=document.createElement('canvas'),g=cv.getContext('2d')
 if(!g)return {hit(){}}
 cv.className='mouseActor'
 cv.setAttribute('aria-hidden','true')
 const pi=Math.PI,tau=2*pi,{sin,cos,abs,min,max,pow}=Math
 let t=0
 const images={base:new Image(),types:new Image()}
const clamp=x=>max(0,min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,f)=>a+(b-a)*f,rand=i=>{let x=sin(51.53*i+1.16)*4512.71;return x-Math.floor(x)}
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function save(fn){g.save();fn();g.restore()}
function oval(x,y,rx,ry,fill,str,lw=1){g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);if(fill){g.fillStyle=fill;g.fill()}if(str){g.strokeStyle=str;g.lineWidth=lw;g.stroke()}}
function grad(x,y,X,Y,...stops){const f=g.createLinearGradient(x,y,X,Y);stops.forEach((s,i)=>f.addColorStop(i/(stops.length-1),s));return f}
function glow(x,y,r,col,a=1){save(()=>{g.globalAlpha*=a;let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col);f.addColorStop(1,col+'00');oval(x,y,r,r,f)})}
function path(d,c,l=2,fill=null){let p=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(p)}if(c){g.lineWidth=l;g.strokeStyle=c;g.stroke(p)}}
function star(x,y,r,col){save(()=>{g.translate(x,y);g.scale(r,r);path('M0 -1.4Q.12 -.1 1 0Q.12 .1 0 1.4Q-.12 .1 -1 0Q-.12 -.1 0 -1.4',null,0,col)})}
const hues=['#ff9947','#56e4ff','#ffe270'],cold=['#ff5c26','#177bff','#8eaeff'],names=['焰步','潮涌','霹雳闪'],descs=['火系  ·  横扫一行','水系  ·  十字冲击','电系  ·  全盘雷击']
// Each articulation pivots in its own local space. Clipping and keying happen only on load.
function rig(k){
 let plain=!k,el=k===2,dx=el?-15:0,w=plain?950:k===3?732:715,h=plain?633:488,res=plain?1.6:1
 let src=canvas(w*res,h*res),s=src.getContext('2d')
 s.scale(res,res)
 if(plain)s.drawImage(images.base,0,0,w,h)
 else s.drawImage(images.types,el?1447:k===3?0:732,104,el?725:k===3?732:715,488,-dx,0,el?725:k===3?732:715,488)
 let im=s.getImageData(0,0,src.width,src.height),d=im.data
 for(let i=0;i<d.length;i+=4){
  let a=clamp(max(d[i]/31,(d[i+1]-15)/38,(d[i+2]-53)/55)-.05)
  d[i+3]=a*255
  if(a>0&&a<1)for(let j=0;j<3;j++)d[i+j]=clamp((d[i+j]-(1-a)*[0,16,53][j])/255/a)*255
 }
 s.putImageData(im,0,0)
 function cut(outline,remove=true){
  let c=canvas(src.width,src.height),p=new Path2D(outline),q=c.getContext('2d')
  q.scale(res,res);q.clip(p);q.drawImage(src,0,0,w,h)
  if(remove){
   s.save();s.globalCompositeOperation='destination-out'
   const mask=canvas(src.width,src.height),m=mask.getContext('2d')
   m.scale(res,res);m.fill(p);m.globalCompositeOperation='destination-out';m.lineWidth=25;m.stroke(p)
   s.drawImage(mask,0,0,w,h);s.restore()
  }
  return c
 }
 // The red cell has a wider plume and a lower tail root than water/electric.
 if(k===3){
  const outline='M0 0H263V164Q145 175 88 182L67 235Q112 250 154 256Q222 270 285 226L308 259Q186 329 4 267Z'
  const originalTail=cut(outline,false)
  s.save();s.globalCompositeOperation='destination-out';s.fill(new Path2D('M0 0H263V164Q145 175 88 182L67 235Q112 250 154 256Q205 268 246 246L238 286Q116 312 0 264Z'));s.restore()
  const ear=cut('M303 112L533 162L574 217L465 221L409 182Z',false)
  const backPaw=cut('M553 330L700 317L726 379L683 411L578 373Z')
  const farLeg=cut('M84 364L192 300L224 306L221 341L156 399L88 404Z')
  const nearPaw=cut('M461 371L492 338L559 365L668 399L643 444L562 414L514 393Z')
  return {k,body:src,originalTail,ear,nearPaw,backPaw,farLeg,w,h,scale:1.14,
   nose:[685,273],tail:[252,268],e:[525,200],front:[510,366],hind:[199,327],far:[562,350]}
 }
 // Keep the artist's original continuous silhouette, colour falloff and highlight from tip to hip.
 const tipMask=plain?
 'M95 112H285V194Q265 222 167 219C119 216 77 217 69 253Q62 289 163 304L221 304Q273 314 366 279L381 323Q259 353 135 341Q37 329 42 249Q45 195 171 195L219 196Q94 198 95 112Z':
 'M46 63H238V149Q226 178 127 170Q32 148 30 207Q30 260 157 261Q204 257 310 220L330 262Q226 311 102 290Q4 275 3 202Q9 130 148 142Q90 149 46 121Z'
 const originalTail=cut(tipMask,false)
 // The end of each adjacent sprite's trails should not travel with this tail.
 const tc=originalTail.getContext('2d')
 tc.globalCompositeOperation='destination-out'
 if(plain)tc.fill(new Path2D('M25 219Q66 202 105 200L78 151H25Z'))
 else if(k===1)tc.fill(new Path2D('M27 83L112 82V44H27Z M208 77L256 110V32H198Z M222 90H278V179H222Z'))
 else {
  const img=tc.getImageData(0,0,w,h),p=img.data
  for(let i=0;i<p.length;i+=4){
   const x=i/4%w,y=Math.floor(i/4/w)
   if((x>143&&y>250)||(x<112&&y>192)||(x<211&&y<156)||x>215){
    p[i+3]*=clamp((p[i]-p[i+2]+5)/43)
   }
  }
  tc.putImageData(img,0,0)
 }
 const backPaw=cut(plain?'M680 420L714 380L861 373V450H708Z':'M520 360L547 328L680 318V408H600Z')
 const farLeg=cut(plain?'M310 343L336 357L326 405L263 402L221 459L155 461L163 421L198 398L221 383Z':'M184 291L223 291L238 339L178 353Q124 421 80 403L79 371L153 320Z')
 const nearPaw=cut(plain?'M669 403L696 406L762 423L804 491L737 490L690 455L647 452Z':'M492 341L569 367L620 395L606 440L565 432L525 398L469 381Z')
 const ear=cut(plain?'M417 137L529 176L641 194L661 223L655 256L588 255L533 225L425 172Z':'M267 110L407 130L480 159L511 202L461 215L392 190L276 130Z',false)
 const body=cut(plain?'M134 257Q207 258 257 218L339 197L406 208L450 210L468 211L486 186L581 180L583 154L817 155L864 238L936 267L935 399L776 382L685 452L575 453L384 435L281 413L279 365L309 332L334 304L278 299L232 306L206 298L219 282L133 268Z':'M142 218L178 166L270 165L318 165L403 163L480 178L418 121L637 123L680 211L714 253L714 344L583 326L535 352L484 384L275 367L200 339L216 276L243 254L197 249L127 257Z')
 // Remove the fixed tail segment and the ear tip under the articulated ear.
 const q=body.getContext('2d');q.globalCompositeOperation='destination-out'
 if(k===2)q.fill(new Path2D('M110 168L217 166L215 190L189 215L128 231L166 250L142 273H100Z'))
 if(plain)q.fill(new Path2D('M316 189L455 168L447 210L412 206L362 204Z'))
 q.fill(new Path2D(plain?'M420 158H539L579 208L521 218L458 192Z':'M240 94H396L431 158L368 162L259 149Z'))
 return {k,body,originalTail,ear,nearPaw,backPaw,farLeg,w,h,scale:plain?1:1.19,
  nose:plain?[823,320]:[639,264],tail:plain?[343,312]:[272,256],
  e:plain?[640,243]:[488,194],front:plain?[663,431]:[488,366],hind:plain?[322,379]:[218,323],far:plain?[708,402]:[541,354]}
}
let rigs=[]
function mouse(k,x,y,z,pose){
 const r=rigs[k],{w,h,nose,tail,e,front,hind,far}=r,f=!k
 const phase=t*2.65,cycle=sin(phase),earBeat=sin(phase*2)*.025-.19*Math.exp(-((t%3.9-1.15)**2)/.016),kick=pose.kick
 g.save();g.translate(x,y);g.rotate(pose.angle);g.scale(z*r.scale,z*r.scale);g.translate(-nose[0],-nose[1])
 function joint(img,origin,a,ox=0,oy=0){
  save(()=>{g.translate(origin[0]+ox,origin[1]+oy);g.rotate(a);g.drawImage(img,-origin[0],-origin[1],w,h)})
 }
 // A small pivot at the hip gives a wide trailing arc while the base stays attached.
 const sway=sin(phase-.66)*.065+sin(phase*.56+.3)*.032
 const follow=sin(phase-1.2)*.012
 joint(r.originalTail,tail,sway+follow+.035*kick)
 joint(r.farLeg,hind,.06*cycle-.1*kick,4,0)
 joint(r.backPaw,far,-.09*cycle-.18*kick)
  g.drawImage(r.body,0,0,w,h)
 joint(r.ear,e,earBeat+.075*kick)
 joint(r.nearPaw,front,.06*sin(phase+.4)-.11*kick,-3,0)
 // Redraw the eyelid at the location of the original eye, with a curved lash line.
 const blink=max(0,1-abs(t%3.6-1.58)/.105)
 if(blink>0){
  save(()=>{g.translate(f?737:k===3?601:561,f?290:k===3?242:239);g.rotate(.39);g.scale(f?1:.88,blink)
   path('M-47 0Q-34 -44 1 -32Q38 -32 47 0Q25 33 -9 26Q-36 22 -47 0',null,0,grad(0,-26,0,23,f?'#ec2d3e':k===1?'#207dff':k===3?'#d32f24':'#ffb925','#fff2dc'))
   path('M-51 -5Q-8 26 43 0','#3e161a',7)})
 }
 g.restore()
}
function bolt(x,y,X,Y,width,seed,spread=1){
 let dx=X-x,dy=Y-y,d=Math.hypot(dx,dy)||1,a='M'+x+' '+y,n=max(5,Math.floor(d/12))
 for(let j=1;j<n;j++){
  let l=j/n,noise=(rand(j*385+seed*47)-.5)*min(36,d*.18)*sin(pi*l)*spread
  const px=x+l*dx+noise*dy/d,py=y+l*dy-noise*dx/d
  a+=' L'+px+' '+py
  if(j%5===2&&width>=2)a+='l'+(12*rand(j)-7)+' -11 10 -6 m-10 6 '+(7-12*rand(j))+' 11'
 }
 a+='L'+X+' '+Y
 save(()=>{g.globalCompositeOperation='lighter';g.globalAlpha*=.36;path(a,'#3779ff',width*4);path(a,'#76d8ff',width*2);g.globalAlpha=min(1,g.globalAlpha*2.6);path(a,'#fffcef',width)})
}
function aura(x,y,z,k,a,charging){
 save(()=>{
 g.globalAlpha*=a;g.translate(x,y);g.scale(z,z)
 const c=hues[k]
 for(let i=0;i<18;i++){
  let p=(rand(i*8+.2)+t*(.42+.36*rand(i+1)))%1
  let x=-135-680*p,y=sin(i*17+p*6)*148-55*p
  if(k===1){
   let r=(3+rand(i+1)*12)*sin(p*pi)
   oval(x,y,r,r,'#358be2a0','#9affff',1.7);oval(x-r*.36,y-r*.38,r*.24,r*.2,'#fff')
  }else if(k===2||charging){star(x,y,(3+7*rand(i))*sin(p*pi),c)}
  else if(i<6){star(x,y,5*sin(p*pi),'#fff18c')}
 }
 if(!k){
  for(let j of [-1,1]){
   let v=sin(t*3+j)*14
   path('M-200 '+j*198+' Q-520 '+j*(248+v)+' -780 '+j*174,grad(-775,0,-188,0,'#39fafa00','#6df1ed','#a5fff800'),4)
  }
 }
 if(k===2){
  let f=Math.floor(t*17)
  for(let j=0;j<3;j++)if((f+3*j)%8<4||charging){
   let u=-100-rand(f+j)*450,y=(j%2?1:-1)*(88+rand(j+f*.1)*69)
   bolt(u,y,u-150,y+30*sin(f),2.6,j+f)
  }
 }
 })
}
function shoot(k,u,x,y,X,Y){
 const c=hues[k],p=clamp(1+u/.33)
 if(u<-.33||u>.4)return
 save(()=>{
  g.globalAlpha=smooth((.4-u)/.24);
  const px=mix(x,X,p),py=mix(y,Y,p)-50*sin(p*pi)
  if(k===2){
   bolt(x,y,px,py,5,Math.floor(t*21))
   if(u>=0)for(let j=0;j<3;j++)bolt(X+sin(j*23)*76,Y-95,X,Y,4,t*17+j|0)
  }else{
   for(let j=0;j<40;j++){
    let q=p*(1-j/40),xx=mix(x,X,q),yy=mix(y,Y,q)-50*sin(q*pi)+sin(j*.42+u*22)*8
    let r=(1-j/42)*(15+rand(j)*17)
    glow(xx,yy,r*1.55,j%2?c:cold[k],.78)
    if(j%3===0)oval(xx,yy,r*.48,r*.48,k?'#8bffff':'#fff285')
   }
  }
  glow(px,py,66,c);star(px,py,25,'white')
 })
}

 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let assets,frame=0,last=0,attack=null,board=null,room=null,paused=false,failed=false
 const form=(element,changed)=>element===0&&changed?3:element
 function ready(){
  if(!assets){
   images.base.src=mouseArt
   images.types.src='data:image/png;base64,'+windSheetData
   assets=Promise.all(Object.values(images).map(img=>img.decode()))
  }
  return assets
 }
 function clear(){
  cancelAnimationFrame(frame);frame=0;last=0
  cv.remove()
 }
 function layout(){
  if(!board?.isConnected)return
  const r=board.getBoundingClientRect(),tip=stage.querySelector('.tip'),note=tip.getBoundingClientRect()
  const mobile=r.left<210
  tip.classList.toggle('hasRunner',mobile&&!!attack)
  const width=mobile?min(92,r.width*.3):min(425,r.left-12,r.height*1.45)
  const left=mobile?note.left:r.left-width
  const h=mobile?note.bottom-r.top:r.height
  const w=attack?r.right-left:width
  const ratio=min(2,devicePixelRatio||1)
  room={mobile,width,w,h,left,top:r.top,r,note}
  cv.dataset.layout=mobile?'mobile':'desktop'
  cv.style.cssText=`left:${scrollX+left}px;top:${scrollY+r.top}px;width:${w}px;height:${h}px`
  if(cv.width!==Math.ceil(w*ratio)||cv.height!==Math.ceil(h*ratio)){
   cv.width=Math.ceil(w*ratio);cv.height=Math.ceil(h*ratio)
  }
  g.setTransform(ratio,0,0,ratio,0,0)
  if(attack){
   const cells=[...board.querySelectorAll('.tile,.fruit i')]
   const cell=cells[attack.index]
   if(cell){
    let x=0,y=0
    for(let el=cell;el&&el!==board;el=el.offsetParent){x+=el.offsetLeft;y+=el.offsetTop}
    room.target=[r.left-left+x+cell.offsetWidth/2,y+cell.offsetHeight/2]
   }
  }
 }
 function schedule(){
  if(failed||reduced.matches||paused||!board?.isConnected||room.mobile&&!attack){clear();return}
  if(!frame)frame=requestAnimationFrame(render)
 }
 function render(now){
  frame=0
  if(!board?.isConnected||paused||game?.id!==MOUSE||reduced.matches){clear();return}
  try{
   if(attack&&now-attack.start>=attack.duration){attack=null;delete cv.dataset.move;delete cv.dataset.hits;layout()}
   if(room.mobile&&!attack){clear();return}
   if(!attack&&last&&now-last<33){schedule();return}
   t+=min(.06,(now-last)/1000);last=now
   const k=attack?.element??state.spark.element
   const skin=form(k,attack?attack.changed:state.spark.changed)
   if(!rigs[skin])rigs[skin]=rig(skin)
   const {width,w,h,mobile,note,r,target}=room
   const p=attack?clamp((now-attack.start)/attack.duration):0
   const u=p*1.42-.71
   const build=attack?smooth(p/.18)*smooth((.38-p)/.20):0
   const kick=attack?smooth((p-.19)/.22)*smooth((.90-p)/.46):0
   const alpha=mobile?smooth(p/.14)*smooth((1-p)/.20):1
   const z=mobile?min(width/1030,note.height/515):width/1100
   const x=width*(.783+.115*kick-.048*build)-(mobile?(1-alpha)*width*.65:0)
   const y=(mobile?note.top-r.top+note.height*.53:h*.49)+z*(sin(t*2.65)*13+21*build-47*kick)
   g.clearRect(0,0,w,h)
   g.lineCap='round';g.lineJoin='round'
   if(!mobile){
    glow(width*.48,y,width*.47,cold[k],.22)
    oval(width*.46,h*.49+width*.2,width*.34,width*.045,'#071d3890',hues[k],1.4)
   }
   save(()=>{
    g.globalAlpha=alpha
    aura(x,y,z,k,1,build>.2)
    mouse(skin,x,y,z,{angle:-.025*cos(t*2.65)+.12*build-.17*kick,kick:1.6*kick-.8*build})
    if(build)glow(x,y,82*z*build,hues[k])
   })
   if(attack&&target){
    save(()=>{
     const scale=mobile?.32:.56
     g.scale(scale,scale)
     shoot(k,u,x/scale,y/scale,target[0]/scale,target[1]/scale)
    })
   }
   cv.dataset.skin=['initial','water','electric','fire'][skin]
   cv.dataset.phase=attack?'attack':'idle'
   if(!cv.isConnected)document.body.append(cv)
   schedule()
  }catch{failed=true;clear();stage.querySelector('.tip')?.classList.remove('hasRunner')}
 }
 function sync(){
  const next=game?.id===MOUSE?stage.querySelector('.tiles,.board'):null
  if(board!==next){
   resize.disconnect();board=next;attack=null
   delete cv.dataset.phase;delete cv.dataset.move;delete cv.dataset.hits
   g.clearRect(0,0,cv.width,cv.height)
   if(board){resize.observe(board);resize.observe(stage)}
  }
  paused=document.hidden||!!document.querySelector('dialog[open],#moreMenu:not([hidden])')
  if(!board||reduced.matches||paused||failed){clear();return}
  layout()
  ready().then(schedule).catch(()=>{failed=true;clear()})
 }
 const resize=new ResizeObserver(()=>{if(board?.isConnected&&!paused){layout();schedule()}})
 new MutationObserver(sync).observe(stage,{childList:true})
 const modalChanges=new MutationObserver(sync)
 modalChanges.observe(document.body,{childList:true})
 modalChanges.observe(dialog,{attributes:true,attributeFilter:['open']})
 modalChanges.observe($('#moreMenu'),{attributes:true,attributeFilter:['hidden']})
 window.addEventListener('resize',sync)
 document.addEventListener('visibilitychange',sync)
 reduced.addEventListener('change',sync)
 function hit(round,element,index,hits,duration){
  if(round.id!==MOUSE||element==null||reduced.matches||failed)return
  if(!board?.isConnected)sync()
  if(!board||paused)return
  attack={element,index,changed:round.armedSkin,start:performance.now(),duration}
  cv.dataset.move=names[element];cv.dataset.hits=[...hits].join(',')
  layout();ready().then(schedule).catch(()=>{failed=true;clear()})
 }
 return {hit}
})()
