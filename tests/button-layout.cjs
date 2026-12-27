const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({offline:true,reducedMotion:'reduce'})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const ev=s=>p.evaluate(s)
 await ev("$('#playerButton').classList.add('parentActive');$('#playerName').textContent='星河'")
 for(const [width,height] of [[320,568],[375,667],[390,844],[540,800],[768,1024],[781,800],[920,750],[1024,640],[1470,826],[1920,1080]]){
  await p.setViewportSize({width,height})
  const metrics=await ev(`(()=>{
   const nav=Array.from(document.querySelectorAll('#playerButton,.bookKey,#moreButton'))
   const modes=Array.from(document.querySelectorAll('.playMode'))
   const r=el=>el.getBoundingClientRect()
   const fits=el=>el.scrollWidth<=el.clientWidth+1&&r(el).height>=44&&r(el).right<=innerWidth
   return [nav.every(fits),modes.every(fits),Math.abs(r(modes[0]).width-r(modes[1]).width)<1,r(modes[0]).height===r(modes[1]).height,getComputedStyle(modes[0]).fontSize===getComputedStyle(modes[1]).fontSize,document.documentElement.scrollWidth<=innerWidth,document.querySelector('#playerName').scrollWidth<=document.querySelector('#playerName').clientWidth+1]
  })()`)
  console.log(width,...metrics)
  if(process.env.BUTTON_SHOTS&&[320,390,1470].includes(width))await p.screenshot({path:path.resolve(process.env.BUTTON_SHOTS,'keys-'+width+'.png')})
  assert.ok(metrics.every(Boolean))
 }
 await p.click('#moreButton');assert.ok(await p.locator('#familyButton').isVisible())
 await p.keyboard.press('Escape')
 await p.click('.bookKey');await p.click('dialog .close')
 await p.click('#playerButton');await p.click('dialog .close')
 await p.click('.playMode.choice');assert.ok(await ev('!game.link&&game.qs.length===10'))
 await ev('home()');await p.click('.playMode.go');assert.ok(await ev('game.link&&game.board.length===16'))
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
