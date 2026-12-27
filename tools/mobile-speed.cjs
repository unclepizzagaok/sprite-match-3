// Each run uses an empty browser context. Tap after the first visible, hit-testable frame.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
 try{
 for(let run=0;run<Number(process.argv[3]||5);run++){
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
    window.marks={}
    const mark=(k)=>marks[k]=Math.round(performance.now())
    document.addEventListener('touchstart',()=>mark('touched'),{once:true,passive:true})
    new MutationObserver((_,o)=>{
     const question=document.querySelector('.fruit')
     if(question){
      o.disconnect()
      mark('quizDom')
      requestAnimationFrame(()=>requestAnimationFrame(()=>mark('quizPaint')))
     }else if(!marks.homeDom&&document.querySelector('.actions .choice')){
      mark('homeDom')
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        const el=document.querySelector('.actions .choice'),r=el.getBoundingClientRect()
        if(r.width&&r.height&&r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===el){
          mark('homePaint');window.target=[r.x+r.width/2,r.y+r.height/2]
        }
      }))
     }
    }).observe(document,{childList:true,subtree:true})
  })
  try{
   await p.goto(process.argv[2]||'http://127.0.0.1:8080/',{waitUntil:'commit',timeout:25000})
   const handle=await p.waitForFunction(()=>window.target,null,{timeout:30000})
   await p.touchscreen.tap(...await handle.jsonValue())
   await p.waitForFunction(()=>marks.quizPaint,null,{timeout:10000})
   const stats=await p.evaluate(()=>{
     const nav=performance.getEntriesByType('navigation')[0],q=game.qs[0],el=document.querySelectorAll('.fruit')[q.opts.indexOf(q.v)]
     if(!el||el.disabled||!el.offsetWidth||busy)throw Error('not playable')
     const r=el.getBoundingClientRect()
     return {first:Math.round(nav.responseStart),html:Math.round(nav.responseEnd),bytes:nav.transferSize,...marks,x:r.x+r.width/2,y:r.y+r.height/2}
   })
   await p.touchscreen.tap(stats.x,stats.y)
   await p.waitForFunction(()=>game.i===1&&!busy,null,{timeout:10000})
   delete stats.x;delete stats.y
   console.log(JSON.stringify({run,...stats,errors}))
  }catch(e){process.exitCode=1;console.log('failed',run,e.message.slice(0,125),errors)}
  await p.close()
 }
 }finally{await browser.close()}
})()
