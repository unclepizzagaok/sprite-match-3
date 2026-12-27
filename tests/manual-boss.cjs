const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({offline:true,reducedMotion:'reduce',hasTouch:true,viewport:{width:320,height:568}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href,{timeout:90000})
  const snap=()=>p.evaluate(()=>JSON.stringify([state,localStorage,sessionStorage,game?.board,game?.path,game?.i,game?.points,game?.id]))
  for(const playing of [false,true]){
   if(playing)await p.evaluate(()=>{choose(4);chainStart()})
   const before=await snap()
   await p.evaluate(()=>guide(2))
   for(let z=0;z<3;z++){
    await p.locator('.manualBoss').nth(z).tap()
    assert.equal(await p.locator('.attackTabs button').nth(z).getAttribute('aria-pressed'),'true')
    const result=await p.evaluate(()=>{
     const read=()=>[...dialog.querySelectorAll('.proofGrid span')].map(x=>x.textContent).sort()
     const next=()=>dialog.querySelector('.advanceFrame').click()
     const out=[]
     for(let i=0;i<3;i++){
      dialog.querySelectorAll('.attackTabs button')[i].click()
      const initial=read()
      next()
      if(i===0)out.push(JSON.stringify(initial)===JSON.stringify(read()))
      if(i===1)out.push(dialog.querySelectorAll('.mist').length)
      if(i===2)out.push(dialog.querySelectorAll('.danger').length)
      next()
      if(i===1)out.push(dialog.querySelectorAll('.mist').length,dialog.querySelectorAll('.lit:not(.mist)').length)
      if(i===2)out.push(dialog.querySelector('.practiceHp').textContent.includes('5/6'))
      next()
      if(i===1)out.push(dialog.querySelectorAll('.unveiled').length)
      out.push(dialog.scrollWidth<=dialog.clientWidth+1)
     }
     return out
    })
    assert.deepEqual(result,[true,true,4,4,3,4,true,2,true,true])
    await p.tap('.backAtlas')
    assert.equal(await p.evaluate(()=>[...dialog.querySelectorAll('.manualBoss')].indexOf(document.activeElement)),z)
   }
   await p.locator('.manualBoss').first().tap()
   await p.touchscreen.tap(2,10)
   assert.equal(await p.locator('dialog[open]').count(),0)
   assert.equal(await snap(),before)
  }
  assert.deepEqual(errors,[])
  console.log('PASS 3 cards × 3 previews × home/in-round, 320px, return, backdrop, progress and storage')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
