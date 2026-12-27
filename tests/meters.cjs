const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const ev=s=>p.evaluate(s)
 const shot=async n=>{if(process.env.METER_SHOTS)await p.screenshot({path:path.resolve(process.env.METER_SHOTS,n+'.png')})}
 for(const [width,height] of [[320,568],[375,667],[390,844],[412,900],[1024,768],[1470,826]]){
  await p.setViewportSize({width,height})
  const failures=await p.evaluate(()=>{
   const issues=[]
   const r=s=>document.querySelector(s).getBoundingClientRect()
   for(const id of [4,5,6,7,8])for(const full of [false,true])for(const view of ['home','tap','link','result']){
    state=freshPlayer();state.pet=id;state.mode=1;busy=false
    state.spark={energy:full?3:1,element:1,changed:true};state.water=full?5:2;state.rage.points=full?10:6
    if(view==='home')home()
    else if(view==='link')chainStart()
    else start()
    if(view==='result'){Object.assign(game,{i:10,clears:Array(10).fill(3),score:30,right:10,points:300});finish()}
    if(game&&id>=7&&full){game.i=roster[id].cap;updatePower(id)}
    const bar=r('.energy'),img=r('.energy img'),track=r('.meterTrack'),btn=r('.meterAction'),title=r('.meterLabel strong'),count=r('.meterLabel b')
    if(img.top-bar.top<5||bar.bottom-img.bottom<5||track.left-img.right<7||btn.left-track.right<7||bar.right-btn.right<5||title.right>track.right+1||count.right>track.right+1||title.right>count.left&&title.bottom>count.top||$('.energy').scrollWidth>$('.energy').clientWidth+1||bar.right>innerWidth)
      issues.push([id,full,view,bar.width,track.width,Math.round(title.width),Math.round(count.width)])
   }
   return issues
  })
  console.log(width,failures)
  assert.deepEqual(failures,[])
  await ev('state=freshPlayer();state.pet=6;state.rage.points=10;home();powerInfo(6)')
  const gap=await ev("$('.reel').getBoundingClientRect().top-$('.powerCard .go').getBoundingClientRect().bottom")
  assert.ok(gap>=15)
  assert.ok(await ev("$('.giantStep img').getBoundingClientRect().right+6<=$('.giantStep b').getBoundingClientRect().left&&dialog.scrollWidth<=dialog.clientWidth+1"))
  if(width===390||width===1470)await shot('turtle-'+width)
  await ev('dialog.close()')
 }
 assert.deepEqual(errors,[])
 await p.setViewportSize({width:460,height:620})
 await ev(`(()=>{
  state.spark={element:1,energy:3,changed:true};state.water=5;state.rage.points=8
  const bars=[4,5,6,7,8].map(id=>meter(id))
  state.rage.left=2;bars.splice(3,0,meter(6))
  document.body.innerHTML='<div style="padding:28px 15px;display:grid;gap:16px;background:#0b2138">'+bars.join('')+'</div>'
 })()`)
 await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())))
 await shot('meters')
 console.log('PASS 240 layouts, button gap, turtle demo and five partners')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
