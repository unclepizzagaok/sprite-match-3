const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce'})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const ev=s=>p.evaluate(s),click=s=>p.locator(s).first().click()
 const shot=async name=>{if(process.env.DEX_SHOTS){await p.waitForTimeout(130);await p.screenshot({path:path.resolve(process.env.DEX_SHOTS,name+'.png')})}}
 await ev("state.pet=6;state.spark={energy:2,element:1,changed:true};state.xp.splice(4,5,32,0,10,45,18);home();book()")
 const snap=()=>ev("JSON.stringify([state,game,localStorage])")
 const before=await snap()
 for(const [width,height] of [[320,480],[375,667],[390,844],[1024,760]]){
  await p.setViewportSize({width,height})
  const dims=await ev("[dialog.scrollHeight-dialog.clientHeight,dialog.scrollWidth-dialog.clientWidth,dialog.offsetHeight]")
  console.log(width,dims)
  await shot('dex-'+width)
  assert.ok(dims[0]<=1&&dims[1]<=1)
  assert.equal(await p.locator('.dexInfo:visible').count(),5)
  assert.equal(await p.locator('.dexPick:disabled').count(),1)
 }
 await p.setViewportSize({width:390,height:844})
 for(const [i,n] of ['流光鼠','涟电龙','紫雾龟','晶露蛇','风鼓球'].entries()){
  const id=i+4
  await click('[onclick="partnerPage('+id+')"]')
  assert.equal(await p.innerText('dialog h2'),n)
  assert.ok(await ev("$('.dexStats').innerText.includes(state.xp["+id+"]+' 经验')"))
  assert.equal(await p.locator('.sdGroups:visible').count(),0)
  assert.equal(await p.locator('.sdMoves button').count(),[3,4,3,3,3][i])
  await shot('companion-'+id)
  for(const move of await p.locator('.sdMoves button').all())await move.click()
  assert.equal(await snap(),before)
  await click('.dexReturn')
 }
 await click('.dexViews button:last-child');await shot('guardians')
 await click('.family button');assert.equal(await p.locator('.formArt').count(),3)
 await click('.evoStats button');await click('.dexViews button')
 await click('[onclick="choose(4)"]');assert.equal(await ev('state.pet'),4)
 await ev('chainStart();book()');await click('[onclick="partnerPage(8)"]');await click('.dexAction button')
 assert.deepEqual(await ev('[game.id,state.pet]'),[4,8])
 await ev('book()');assert.equal(await p.innerText('.picked .dexPick'),'✓ 下关出战')
 assert.deepEqual(errors,[])
 console.log('PASS 五只伙伴、16项演示、只读详情、首领返回与本关/下关出战')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
