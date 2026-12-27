const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await b.newPage({viewport:{width:390,height:844},offline:true,reducedMotion:'reduce'})
const errors=[];p.on('pageerror',e=>errors.push(e.message))
const ev=s=>p.evaluate(s),click=s=>p.locator(s).first().click(),shot=n=>process.env.HINT_SHOTS&&p.screenshot({path:path.resolve(process.env.HINT_SHOTS,n+'.png'),fullPage:true})
const version='grid'
await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
const stats=await ev(`(()=>{
 const check=(x,n)=>{if(!x)throw Error(n)}
 let runs=0,taps=0
 const sizes=new Set()
 const isBoss=typeof prepareAttack==='function'
 for(const station of [9,19,29])for(let mode=0;mode<9;mode++)for(const i of [3,7]){
  state=freshPlayer();state.trail={base:0,start:station,seed:77,badges:{}};state.mode=mode;state.max=100
  chainStart();game.i=i;settle();draw()
  const g=game;let side=Math.sqrt(g.board.length);sizes.add(side)
  if(!isBoss){
   const safe=g.routes[0]
   const free=g.board.map((_,i)=>i).filter(i=>!safe.includes(i))
   g.fog=new Set(free.slice(0,3));g.mines=new Set(free.slice(-2))
   for(const j of g.fog){let el=$('.tiles').children[j];el.disabled=true;el.querySelector('b').textContent='?'}
   for(const j of g.mines)$('.tiles').children[j].classList.add('mined')
  }
  const allowed=findRoutes(g.board,g.op).filter(r=>r.every(j=>!g.mines.has(j)&&!g.fog.has(j)))
  g.routes=[[999,999,999]]
  const snapshot=JSON.stringify(g)
  hint()
  const marks=Array.from(document.querySelectorAll('[data-clue]')).sort((a,b)=>a.dataset.clue-b.dataset.clue).map(el=>[...el.parentNode.children].indexOf(el))
  check(marks.length===(mode===5?1:2)&&allowed.some(r=>marks.every((x,j)=>r[j]===x)),'safe prefix '+[side,mode,i,station])
  check(JSON.stringify(g)===snapshot&&$('.hintKey').disabled,'answer, items or HP changed')
  runs++
  delete state.hintedStation
  start();game.i=i;play()
  const prev=JSON.stringify(game)
  hint()
  check($('.hintKey').disabled&&$('.hintText').textContent===game.qs[i].hint&&JSON.stringify(game)===prev,'tap')
  taps++
 }
 return [runs,taps,[...sizes]]
})()`)
console.log(version,'mixed cases',stats)
assert.deepEqual(stats,[54,54,[4,5,6]])
await ev("state=freshPlayer();state.trail={base:0,start:20,seed:77,badges:{}};state.max=100;state.mode=1;chainStart();game.board.fill(99);let tail=game.board.length;game.board.splice(tail-3,3,47,35,82);game.op='＋';game.route=[];game.routes=[[tail-3,tail-2,tail-1]];game.path=[tail-3];game.falls.fill(0);draw()")
await click('.hintKey')
assert.deepEqual(await ev("[game.i,game.points,game.path.length,game.route.length,game.used.length,game.right,document.querySelectorAll('[data-clue]').length]"),[0,0,1,0,0,0,2])
assert.ok(!(await p.innerText('.hintText')).includes('82'))
await shot(version+'-link')
await ev('charge(0);let q=game.charges[0];unlock(0,q.opts.indexOf(q.v))')
assert.deepEqual(await ev("[game.route.length,game.used[0],$('.hintKey').disabled]"),[3,true,true])
await ev('game.route.forEach(touchCell)');await p.waitForFunction(()=>!busy)
assert.ok(await ev("$('.hintKey').disabled&&!document.querySelector('[data-clue]')"))
await ev("home();start()")
assert.ok(await ev("$('.hintKey').disabled"))
await p.reload()
await ev("chainStart()")
assert.ok(await ev("$('.hintKey').disabled"))
await ev("game.i=9;game.clears=Array(9).fill(3);game.score=30;game.points=270;game.routes[0].forEach(touchCell)")
await p.waitForFunction(()=>!game)
await ev('start()')
assert.ok(await ev("!$('.hintKey').disabled"))
await click('.hintKey');await shot(version+'-tap')
await ev("let opts=game.qs[0];answer((opts.opts.indexOf(opts.v)+1)%3);hint()")
assert.ok(await ev("game.i===0&&game.miss&&$('.hintKey').disabled"))
await ev("state=freshPlayer();chainStart();game.route=[];game.board.fill(99);game.op='＋';draw();hint()")
assert.ok(await ev("!$('.hintKey').disabled&&!state.hintedStation"))
await ev("state=freshPlayer();start();let ix=game.qs[0].opts.indexOf(game.qs[0].v);document.querySelectorAll('.fruit')[ix].disabled=true;hint()")
assert.ok(await ev("!$('.hintKey').disabled&&state.hintedStation==null"))
await p.setViewportSize({width:320,height:568})
await ev("state=freshPlayer();state.mode=2;state.trail={base:0,start:20,seed:77,badges:{}};state.max=100;chainStart();hint()")
assert.ok(await ev("document.documentElement.scrollWidth<=320"))
assert.deepEqual(errors,[])
console.log('PASS stale route, partial path, star independent, no solution, retry, exit, switch mode, reload, next stage, 320px')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
