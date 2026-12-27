const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:810}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(12000)
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href,{timeout:90000})
 const ev=s=>p.evaluate(s),shot=async n=>{if(process.env.ACTOR_SHOTS)await p.screenshot({path:path.resolve(process.env.ACTOR_SHOTS,n+'.jpg'),quality:92})}
 // Read the first painted hit frame inside Chromium. A second protocol round-trip
 // can land after the real 530 ms animation has already finished.
 const cast=()=>p.evaluate(()=>new Promise((resolve,reject)=>{
  const before=performance.now()
  hitActor()
  function frame(){
   const layer=document.querySelector('.mouseActor[data-phase=attack]')
   if(layer&&layer.dataset.hits){
    resolve([layer.dataset.skin,layer.dataset.move,layer.dataset.hits.split(',').length,game.clears[0],game.i])
   }else if(performance.now()-before>2000)reject(Error('missing cast frame'))
   else requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
 }))
 const actor=phase=>p.waitForSelector('.mouseActor[data-phase='+phase+']')
 await ev("choose(4);chainStart()")
 await actor('idle');await shot('initial')
 await ev('book()');await p.waitForSelector('.mouseActor',{state:'detached'})
 await ev('dialog.close()');await actor('idle')
 await ev(`window.startActor=(station,link,index)=>{
  busy=false;state=freshPlayer();state.pet=4;state.mode=1
  state.trail={base:0,start:station,badges:{},seed:1}
  state.spark={energy:3,element:index,changed:true}
  if(link)chainStart();else start()
 }
 window.hitActor=()=>{if(game.link)game.routes[0].forEach(touchCell);else answer(game.qs[0].opts.indexOf(game.qs[0].v))}`)
 for(const n of [0,10,20])for(const link of [true,false])for(const i of [0,1,2]){
  await ev('startActor('+n+','+link+','+i+')')
  await actor('idle')
  await ev('arm()')
  assert.equal(await ev("$('.mouseActor').dataset.phase"),'idle')
  if(n===0&&link){await p.waitForTimeout(110);await shot('idle-'+i)}
  const result=await cast()
  assert.deepEqual(result,[['fire','water','electric'][i],['焰步','潮涌','霹雳闪'][i],result[3],result[3],1])
  if(n===0&&link){await p.waitForTimeout(230);await shot('cast-'+i)}
  await p.waitForFunction(()=>!busy)
 }
 await ev('startActor(0,true,0)');await actor('idle')
 await ev('arm();changeType(2)');assert.equal((await cast())[0],'fire')
 await p.waitForFunction(()=>!busy)
 await p.setViewportSize({width:390,height:844})
 await ev('startActor(0,false,1);arm()')
 await p.waitForSelector('.mouseActor',{state:'detached'})
 await ev('answer((game.qs[0].opts.indexOf(game.qs[0].v)+1)%3)')
 assert.equal(await p.locator('.mouseActor').count(),0)
 assert.equal((await cast())[0],'water');await shot('phone')
 await p.waitForSelector('.mouseActor',{state:'detached'})
 await p.setViewportSize({width:1280,height:810});await actor('idle')
 await p.emulateMedia({reducedMotion:'reduce'});await p.waitForSelector('.mouseActor',{state:'detached'})
 await ev('home();choose(5);chainStart()');await p.emulateMedia({reducedMotion:'no-preference'})
 await p.waitForTimeout(150)
 assert.equal(await p.locator('.mouseActor').count(),0)
 assert.deepEqual(errors,[])
 console.log('PASS 4 skins, 18 casts, hit counts, desktop idle, phone, armed switch, pause, reduced motion, other partners')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
