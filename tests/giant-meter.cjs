const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce'})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const ev=s=>p.evaluate(s)
 await ev('state.pet=6;state.xp[6]=20;state.rage.points=moss.cap;home();powerInfo(6);giant()')
 for(const [width,height] of [[1470,826],[390,844],[320,568]]){
  await p.setViewportSize({width,height})
  for(const screen of ['home()','chainStart()','start()','finish']){
   await ev(screen==='finish'?"Object.assign(game,{i:10,clears:Array(10).fill(3),right:10,points:300,score:30});finish()":screen)
   const result=await ev(`(()=>{
    const rect=s=>$(s).getBoundingClientRect()
    const row=rect('.giantMeter'),face=rect('.giantMeter img'),label=rect('.giantLabel'),info=rect('.cannonInfo')
    return [face.left-row.left,face.top-row.top,row.bottom-face.bottom,label.left-face.right,info.left-label.right,row.right-info.right,$('.giantMeter').scrollWidth-$('.giantMeter').clientWidth]
   })()`)
   console.log(width,screen,result)
   assert.ok(result.slice(0,6).every(x=>x>=6)&&result[6]<=1)
   if(process.env.GIANT_SHOTS&&screen==='home()'){
    await p.waitForTimeout(200)
    await p.locator('.hero').screenshot({path:path.resolve(process.env.GIANT_SHOTS,width+'.png')})
   }
  }
 }
 await p.click('.giantMeter')
 assert.match(await p.innerText('.powerCard'),/毒炮剩 2 题/)
 await p.click('dialog .close')
 await ev('state.rage.left=1;home()')
 assert.equal(await p.locator('.giantTrack .full').count(),1)
 assert.equal(await p.innerText('.giantLabel b'),'剩 1 题')
 await ev('state.rage.left=0;home()')
 assert.equal(await p.locator('.giantMeter').count(),0)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
