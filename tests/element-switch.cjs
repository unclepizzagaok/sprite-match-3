const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},offline:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const ev=s=>p.evaluate(s),click=s=>p.locator(s).first().click()
  await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await ev('choose(4);chainStart()')
  assert.equal(await ev("$('.typeChip').textContent"),'火系')
  assert.equal(await ev("!!$('.typeScene')"),false)
  await ev('changeType(2)')
  assert.deepEqual(await ev('[state.spark.element,state.spark.energy]'),[0,0])
  const labels=['火系','水系','电系'],effects=['embers','surf','arcs']
  const sequence=[1,2,0,2,1,0]
  for(let n=0;n<sequence.length;n++){
   let i=sequence[n]
   await ev("state.spark.energy=3;updatePower(4)")
   assert.deepEqual(await ev("[!!$('.switchReady'),!!$('.typeScene'),!!$('.magic')]"),[true,false,false])
   await click('.mouseMeter')
   assert.equal(await p.locator('.element:enabled').count(),2)
   await p.locator('.element').nth(i).click()
   const report=await ev(`(()=>{
     let s=$('.typeScene'),bar=$('.mouseMeter'),r=s.getBoundingClientRect(),a=bar.getBoundingClientRect()
     let q=$('.formula')||$('.math')
     return [s.querySelector('g').getAttribute('class'),s.innerText.trim(),$('.typeChip').textContent,
      s.getAnimations({subtree:true}).length>0,getComputedStyle(s).pointerEvents,
      r.top>=a.top&&r.bottom<=a.bottom&&r.bottom<=q.getBoundingClientRect().top,
      !!$('.magic'),!!$('.switchReady'),state.spark.energy,state.spark.element,$('.mouseMeter img').src===skins[state.spark.element]]
    })()`)
   assert.deepEqual(report,[effects[i],'已切换到'+labels[i],labels[i],true,'none',true,false,false,0,i,true])
   if(n<3){
    await p.waitForTimeout(330)
    await p.screenshot({path:path.resolve(__dirname,'../switch-'+['fire','water','electric'][i]+'.png'),fullPage:true})
   }
   await p.locator('.typeScene').waitFor({state:'detached'})
   assert.equal(await ev("$('.typeChip').textContent"),labels[i])
   assert.equal(await ev("!!$('.magic')"),false)
   if(n===2)await ev('home();start()')
  }
  console.log('PASS all six transitions, visible motion, element-specific labels, no board effect or question overlap')
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.setViewportSize({width:320,height:720})
  await ev('state.spark.energy=3;home()')
  for(const section of ['home','link','tap','result']){
   await ev(`state.spark.energy=3;state.spark.element=0;home();${({home:'',link:'chainStart()',tap:'start()',result:'start();game.i=10;game.clears=Array(10).fill(3);game.score=30;game.points=300;finish()'})[section]}`)
   assert.ok(await ev("$('.mouseMeter').scrollWidth<=$('.mouseMeter').clientWidth+1&&document.documentElement.scrollWidth<=320"))
   await click('.mouseMeter');await p.locator('.element').nth(1).click()
   assert.deepEqual(await ev("[$('.typeScene').getAnimations({subtree:true}).length,$('.typeChip').textContent,!!$('.typeScene .spray'),!!$('.magic')]"),[0,'水系',true,false])
  }
  await ev("state.spark.energy=3;state.spark.element=0;home();chainStart();arm();changeType(2)")
  assert.deepEqual(await ev('[game.spent,game.armed,state.spark.element,state.spark.energy]'),[true,0,2,0])
  await ev('game.routes[0].forEach(touchCell)')
  assert.equal(await ev("$('.magic').dataset.theme"),'flame')
  await p.waitForFunction(()=>!busy)
  await p.reload()
  assert.deepEqual(await ev("[$('.typeChip').textContent,!!$('.typeScene'),!!$('.magic'),state.spark.energy]"),['电系',false,false,1])
  assert.deepEqual(errors,[])
  console.log('PASS 320px, reduced motion, home/link/tap/result, armed skill retained, reload does not replay')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
