const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({offline:true,viewport:{width:390,height:844}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(12000)
 await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const ev=s=>p.evaluate(s),click=s=>p.locator(s).first().click()
 const shot=async n=>{
  if(!process.env.DEMO_SCREENSHOTS)return
  await p.screenshot({path:path.resolve(process.env.DEMO_SCREENSHOTS,n+'.png')})
 }
 const snap=()=>ev('JSON.stringify([state,game,busy,localStorage,sessionStorage])')
 await ev('choose(4);chainStart();game.path=[game.routes[0][0]];paint()')
 const before=await snap()
 await p.click('#moreButton');await click('nav button[onclick*=guide]');await click('.chapters button:nth-child(2)')
 await shot('tools');await click('[data-group="4"]')
 await shot('snake')
 assert.equal(await p.locator('.sdBend path').count(),1)
 await ev("$('.sdStage').getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=2030})")
 await shot('snake-path')
 await click('[data-move="1"]');await shot('snake-full');await click('[data-move="2"]');await shot('shield')
 await click('[data-replay]');await click('[data-group="2"]');await shot('dragon')
 await click('[data-group="3"]');await click('[data-move="1"]');await shot('giant')
 await click('.sdRules summary')
 assert.equal(await p.locator('.sdRules .demoGrid.cannon .lit').count(),16)
 await click('.close')
 assert.equal(await snap(),before)
 const actual=await ev(`(()=>{
   const expected=['星盘','雷锤','焰步','潮涌','霹雳闪','喷水','小水炮','大水弹','电尾雷暴','喷毒','巨化','毒炮','双弯毒泡','满岛毒花','护心鳞','扑扑风','咚咚大旋风','云盾','流星雨','穿云箭','月光引路','双月回响','月华星轨']
   const counts={'星盘':3,'雷锤':7,'焰步':4,'潮涌':7,'霹雳闪':16,'喷水':4,'小水炮':7,'大水弹':12,'电尾雷暴':16,'喷毒':5,'毒炮':16,'双弯毒泡':8,'满岛毒花':16,'扑扑风':4,'咚咚大旋风':16,'流星雨':4,'穿云箭':6,'月光引路':2,'双月回响':4,'月华星轨':7}
   const entries=[],samples=[]
   guide(1)
   for(const group of [...dialog.querySelectorAll('[data-group]')].map(el=>el.dataset.group)){
    dialog.querySelector('[data-group="'+group+'"]').click()
    const moves=dialog.querySelectorAll('[data-move]').length
    for(let j=0;j<moves;j++){
     dialog.querySelector('[data-move="'+j+'"]').click()
     const name=$('.sdStage').dataset.sample;entries.push(name)
     if(!counts[name]){
      if(dialog.querySelectorAll('.sdFrames > div').length!==3)throw Error(name)
      continue
     }
     if(dialog.querySelectorAll('.sdPower').length!==counts[name])throw Error(name+' wrong area')
     if(name==='双弯毒泡'){
      const order=[...dialog.querySelectorAll('.sdPower')].sort((a,b)=>a.dataset.hit-b.dataset.hit).map(el=>el.dataset.cell)
      if(order.join()!=='7,6,5,4,8,9,10,11')throw Error('incorrect bend')
     }
     if(name==='星盘'&&dialog.querySelectorAll('.sdGuide .sdPath').length!==3)throw Error('expected hint')
     if(!$('.sdStage').getAnimations({subtree:true}).length)throw Error('no animation '+name)
     if(!$('.sdStage [data-mode]'))continue
     const hit=()=>[...dialog.querySelectorAll('.sdGrid span')].flatMap((el,k)=>el.matches('.sdPower,.sdPath')?[k]:[])
     const link=hit()
     $('.sdStage [data-mode="1"]').click()
     samples.push({name,link,tap:hit()})
     $('.sdStage [data-mode="0"]').click()
    }
   }
   if(entries.join()!==expected.join())throw Error(entries.join())
   dialog.close()
   return samples
 })()`)
 assert.equal(actual.length,13)
 assert.equal(await snap(),before)
 console.log('PASS 23 selectable demonstrations, both mode controls, shield and snake order, manual non-interference')
 await click('.energy')
 assert.equal(await p.locator('.element:enabled').count(),0)
 await click('[data-view=demo]')
 for(const i of [1,2,0]){
  await click('[data-move="'+i+'"]')
  assert.equal(await p.locator('.sdStage').getAttribute('data-sample'),['焰步','潮涌','霹雳闪'][i])
  await click('[data-mode="1"]')
  assert.equal(await p.locator('.sdPower').count(),[5,6,9][i])
  assert.equal(await snap(),before)
 }
 await shot('mouse-low')
 await click('.close')
 await ev("state.spark.energy=3;updatePower(4);arm()")
 const full=await snap()
 await click('.energy');await click('[data-view=demo]');await click('[data-move="2"]')
 await shot('mouse-full')
 await click('[data-mode="1"]');await shot('mouse-tap')
 assert.equal(await p.locator('.element:enabled').count(),2)
 assert.equal(await p.locator('.element:disabled').count(),1)
 assert.equal(await snap(),full)
 await click('[data-view=switch]')
 await p.locator('.element').nth(2).click()
 assert.deepEqual(await ev('[state.spark.energy,state.spark.element,game.armed,game.spent]'),[0,2,0,true])
 await ev('home();start();switchPanel()');await click('[data-view=demo]')
 assert.equal(await p.locator('.sdTap .sdPower').count(),9)
 await click('.close')
 console.log('PASS previews independent of switch, lock, stored state, real switch and armed move')
 for(const width of [320,390,1024]){
  await p.setViewportSize({width,height:width===320?510:780})
  const overflows=await ev(`(()=>{
    const bad=[]
    guide(1)
    function test(){
     for(const el of [dialog,...dialog.querySelectorAll('.sdPanel,.sdStage,.sdMoves button,.sdGroups button,.sdFrames>div,.sdExample')])
      if(el.scrollWidth>el.clientWidth+1)bad.push([el.className,el.scrollWidth,el.clientWidth])
    }
    for(let i=0;i<8;i++){
     dialog.querySelector('[data-group="'+i+'"]').click()
     const n=dialog.querySelectorAll('[data-move]').length
     for(let j=0;j<n;j++){dialog.querySelector('[data-move="'+j+'"]').click();test()}
    }
    switchPanel();dialog.querySelector('[data-view=demo]').click();test();dialog.close();return bad
  })()`)
  assert.deepEqual(overflows,[])
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 await ev('guide(1)')
 assert.equal(await ev("$('.sdStage').getAnimations({subtree:true}).length"),0)
 assert.equal(await p.locator('.sdGuide .sdPower').count(),3)
 await shot('reduced')
 console.log('PASS 320/390/1024 layouts and reduced motion')
 // Independently execute real game paths against fixed examples in this disposable context.
 const live=await ev(`(()=>{
  dialog.close()
  const out=[]
  window.setTimeout=()=>0
  for(let [id,count] of [[4,3],[5,4],[6,2],[7,2],[8,2]])for(let n=0;n<count;n++){
   const name=id===4?elements[n].move:roster[id].moves[n].name
   let row={name}
   for(let mode of ['link','tap']){
    state.pet=id;state.mode=1;state.water=5;state.spark={element:n%3,energy:0,changed:true};state.rage={points:0,left:id===6&&n===1?2:0,combo:0}
    busy=false
    if(mode==='link')chainStart();else start()
    if(id===4)arm()
    if(id===5)selectWater(n)
    if(id>=7)game.i=n*roster[id].cap
    if(mode==='link'){
     game.board=[2,9,5,1,8,7,15,3,6,2,4,9,1,6,3,8];game.op='＋';game.path=[];game.route=[];draw()
     ;[4,5,6].forEach(touchCell)
     row.link=[...document.querySelectorAll('.tile')].flatMap((el,j)=>el.classList.contains('vanish')?[j]:[])
    }else{
     game.qs[game.i]={expr:'8 + 7 = ?',v:15,opts:[13,15,16]};play();answer(1)
     row.tap=[...document.querySelectorAll('.fruit i')].flatMap((el,j)=>el.matches('.pop i,.vanish')?[(j%3)*3+Math.floor(j/3)]:[]).sort((a,b)=>a-b)
    }
   }
   out.push(row)
  }
  return out
 })()`)
 assert.deepEqual(live,actual)
 assert.deepEqual(errors,[])
 console.log('PASS actual vs illustrated cell sets for 13 moves × 2 modes')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
