const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:320,height:660}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 assert.equal(await p.title(),'精灵消消乐')
 assert.equal(await p.textContent('h1'),'精灵消消乐')
 const ev=s=>p.evaluate(s)
 await ev(`window.testRound=(link,pet=4,lesson=null)=>{
   state=freshPlayer();state.pet=pet;state.mode=1;busy=false
   if(link)chainStart();else start(lesson)
  }
  window.hit=()=>{if(game.link)game.routes[0].forEach(touchCell);else{const q=game.qs[game.i];answer(q.opts.indexOf(q.v))}}
  window.wrong=()=>{const q=game.qs[game.i];answer((q.opts.indexOf(q.v)+1)%3)}
  window.setTimeout=(fn,t)=>{if([560,960,790].includes(t))window.advance=fn;return 0}`)
 for(const link of [true,false]){
  await ev('testRound('+link+',5)')
  for(let n=1;n<=10;n++){
   const r=await ev(`(()=>{
    hit()
    const fx=$('.beatFx'),q=$('.formula')||$('.math')
    if(!fx)return [game.i,game.chain]
    fx.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=220})
    return [game.i,game.chain,+$('.beatLabel b').textContent,fx.classList.contains('hot'),getComputedStyle(fx).pointerEvents,
      q.getBoundingClientRect().bottom<=fx.getBoundingClientRect().top,!!$('.magic'),document.documentElement.scrollWidth<=innerWidth]
   })()`)
   assert.deepEqual(r,n===1?[1,1]:[n,n%3,n,n%3===0,'none',true,true,true])
   if(process.env.COMBO_SHOTS&&[2,3,10].includes(n))await p.screenshot({path:path.resolve(process.env.COMBO_SHOTS,(link?'link':'tap')+n+'.png'),fullPage:true})
   await ev('advance()')
   assert.equal(await p.locator('.beatFx').count(),0)
  }
  assert.ok(await ev('!game&&state.days[date()].scoredRounds.length===1&&state.xp[5]===10'))
 }
 for(const id of [4,7,8]){
  await ev('testRound(false,'+id+');hit();advance();wrong();hit()')
  assert.equal(await p.locator('.beatFx').count(),0)
  await ev('advance();hit()')
  assert.equal(await ev("$('.beatLabel b')?.textContent||''"),id===4?'':'2')
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 for(const kind of ['listen','tone']){
  await ev("testRound(false,4,'"+kind+"');hit();advance();hit()")
  assert.deepEqual(await ev("[$('.beatLabel b').textContent,$('.beatFx').getAnimations({subtree:true}).length]"),['2',0])
 }
 assert.deepEqual(errors,[])
 console.log('PASS 标题、双玩法 1–10 连击、奖励周期、技能同屏、错题与护盾、英语拼音、减少动态效果')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
