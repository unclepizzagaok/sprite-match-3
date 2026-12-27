const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({offline:true,reducedMotion:'reduce'})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const shot=async n=>{if(process.env.MAP_SHOTS){await p.waitForTimeout(180);await p.screenshot({path:path.resolve(process.env.MAP_SHOTS,n+'.png')})}}
 for(const [width,height] of [[1470,826],[1920,1080],[1366,768],[1024,640],[1280,720],[390,844]]){
  await p.setViewportSize({width,height})
  for(const n of [0,14,29]){
   const layout=await p.evaluate(n=>{
    state.pet=n===0?4:n===14?5:8;state.days[date()]={rounds:n,right:0,questions:10*n,skills:{}}
    state.trail={start:0,base:0,badges:{},seed:123};home()
    const bounds=s=>document.querySelector(s).getBoundingClientRect()
    const map=bounds('.stageMap'),badge=bounds('.summit small'),number=bounds('.landPin'),name=bounds('.stationLine')
    return [Math.round(map.width),Math.round(map.height),bounds('.actions').bottom,document.documentElement.scrollWidth,
     number.bottom<=name.top+1,badge.bottom<=(n===29?bounds('.guardianHint').top:bounds('.routeLine').top),document.querySelectorAll('.visited').length]
   },n)
   console.log(width,height,n,layout)
   if(width===1470||width===1024||n===0)await shot('map-'+width+'-'+n)
   assert.equal(layout[3],width)
   assert.equal(layout[6],n%10)
   if(width>1000)assert.ok(layout[2]<=height&&layout[4]&&layout[5])
   else assert.equal(await p.locator('.landRoute:visible').count(),0)
  }
 }
 await p.setViewportSize({width:1470,height:826})
 await p.click('.stageMap')
 assert.ok(await p.locator('.voyage').isVisible())
 await p.click('dialog .close')
 await p.click('.actions .go')
 assert.equal(await p.evaluate(()=>game.enemy),3)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
