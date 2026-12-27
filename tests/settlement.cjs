const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const ev=s=>p.evaluate(s),click=s=>p.locator(s).first().click()
 const shot=async name=>{if(process.env.WIN_SHOTS){await p.waitForTimeout(200);await p.screenshot({path:path.resolve(process.env.WIN_SHOTS,name+'.png'),fullPage:true})}}
 await ev(`window.testWin=(n,id,lesson)=>{
  state=freshPlayer();state.trail={base:n,start:n,seed:22,badges:{}}
  state.pet=id;state.spark={element:1,energy:3,changed:true}
  if(n)state.days[date()]={rounds:n,questions:n*10,right:n*10,skills:{}}
  state.xp[id]=20
  if(lesson)start(lesson);else chainStart()
  Object.assign(game,{clears:[3,3,6,4,4,6,4,6,6,9],score:51,i:10,points:615,right:10})
  finish()
 };testWin(11,4)`)
 for(const w of [390,320,540,1280]){
  await p.setViewportSize({width:w,height:w===320?568:844})
  await shot('result-'+w)
  assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth&&$('.continueRound').getBoundingClientRect().height>=52&&$('.peekRound').getBoundingClientRect().bottom<=innerHeight"))
 }
 const saved=await ev('JSON.stringify(localStorage)')
 assert.match(await p.innerText('.dailyLine'),/12/)
 await click('.scoreDetails summary');assert.equal(await p.locator('.pointList b').count(),10)
 assert.match(await p.innerText('.scoreDetails'),/510 分.*105 分/)
 await click('.scoreDetails summary');await click('.peekRound');await shot('preview')
 assert.match(await p.innerText('dialog'),/第 13 关.*海星浅滩/)
 await click('dialog .close');assert.equal(await ev('JSON.stringify(localStorage)'),saved)
 await click('.energy');await ev('changeType(2)')
 assert.equal(await ev("$('.winPet').src===skins[2]"),true)
 await click('.continueRound');assert.deepEqual(await ev('[game.link,game.station,state.spark.element]'),[true,12,2])
 await ev("testWin(18,5,'picture')");await click('.peekRound')
 assert.match(await p.innerText('dialog'),/潮雾藏数/)
 await click('.playNext')
 assert.deepEqual(await ev('[game.lesson,game.station,game.enemy]'),['picture',19,2])
 await ev("testWin(29,7,'tone')");await click('.peekRound')
 assert.match(await p.innerText('dialog'),/月影湖畔/)
 await click('.playNext');assert.deepEqual(await ev('[game.lesson,game.station]'),['tone',30])
 await ev('testWin(0,8)');assert.match(await p.innerText('.dailyLine'),/打卡成功/)
 await click('.winLinks button');assert.ok(await p.locator('.voyage').isVisible())
 assert.deepEqual(errors,[])
 console.log('PASS 320–1280、满能流光鼠、打卡、积分明细、预览不写档、切系、跨地图和学科续关、首领与下一趟')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
