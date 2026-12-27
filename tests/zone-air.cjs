const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1470,height:826}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href,{timeout:90000})
 const ev=s=>p.evaluate(s)
 const snap=()=>ev("JSON.stringify(localStorage)")
 const before=await snap()
 for(const [index,kind] of ['zaBug','zaWave','zaComet'].entries()){
  await p.evaluate(i=>{state.days[date()]={rounds:10*i,right:0,questions:100*i,skills:{}};state.trail={base:0,start:0,seed:1,badges:{}};home()},index)
  const check=()=>p.evaluate(kind=>{
   const layer=document.querySelector('.stageMap .zoneAir'),el=layer.querySelector('.'+kind)
   const fx=el.getAnimations()[0]
   return [getComputedStyle(layer).pointerEvents,fx.playState,fx.currentTime,layer.dataset.zone,document.querySelector('.here').offsetLeft]
  },kind)
  const a=await check();await p.waitForFunction(([kind,time])=>document.querySelector('.stageMap .'+kind).getAnimations()[0].currentTime>time,[kind,a[2]]);const c=await check()
  console.log(index,a,c);assert.ok(a[0]==='none'&&a[1]==='running'&&c[2]>a[2]&&c[3]===String(index)&&a[4]===c[4])
  if(process.env.ZONE_SHOTS)await p.locator('.stageMap').screenshot({path:path.join(process.env.ZONE_SHOTS,'map-'+index+'.png')})
  await p.click('.stageMap')
  assert.equal((await check())[1],'paused')
  assert.equal(await p.locator('.voyage .'+kind).count()>0,true)
  assert.equal(await p.locator('.port').count(),10)
  await p.locator('.port').last().click()
  assert.ok(await p.locator('.bossLesson').isVisible())
  await p.click('dialog .close')
 }
 assert.equal(await snap(),before)
 await p.setViewportSize({width:390,height:844})
 await p.click('.stageMap')
 await p.locator('.islands button').first().click()
 assert.ok(await ev("!!$('.voyage .zaBug')&&dialog.scrollWidth<=dialog.clientWidth+1"))
 await p.keyboard.press('Escape')
 await p.emulateMedia({reducedMotion:'reduce'})
 assert.equal(await p.locator('.zoneAir:visible').count(),0)
 await p.click('.actions .go')
 assert.equal(await p.locator('.zoneAir').count(),0)
 assert.deepEqual(errors,[])
 console.log('PASS 三张首页地图、弹窗暂停、地图切换、十站与首领点击、窄屏、减少动态效果、存档不变')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
