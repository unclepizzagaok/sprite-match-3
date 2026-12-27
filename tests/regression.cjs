const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try {
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(30000)
 await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href)
 const ev=s=>p.evaluate(s),click=s=>p.locator(s).first().click(),wait=()=>p.waitForFunction(()=>!busy)
 const tap=async(right=true)=>{let j=await ev("game.qs[game.i].opts.indexOf(game.qs[game.i].v)");await p.locator('.fruit').nth(right?j:(j+1)%3).click();await wait()}
 const line=async()=>{for(const j of await ev('game.routes[0]'))await p.locator('.tile').nth(j).click();await wait()}
 const arm=async()=>{await click('.sparkCast');await click('dialog .go')}
 const change=async i=>{await click('.energy');await p.locator('.element').nth(i).click();assert.deepEqual(await ev('[state.spark.element,state.spark.energy]'),[i,0])}
 const keyArt=async()=>ev(`(async()=>{let src=avatar(4),img=new Image();img.src=src;await img.decode();if(!img.naturalWidth)throw Error('broken mouse');return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await (await fetch(src)).arrayBuffer()))).join('-')})()`)
 const checkHome=async()=>{await p.reload();assert.ok(await ev("state.pet===4&&$('.pet').src===avatar(4)&&$('.level').textContent.includes('流光鼠')"))}
 const assertEnergy=async n=>assert.equal(await ev('state.spark.energy'),n)
 await ev("state.xp=[10,10,20,7];state.days={[date(offset(-1))]:{rounds:6,right:29,skills:{}}};state.photo=document.createElement('canvas').toDataURL();state.pet=3;delete state.spark;save()")
 await p.reload()
 assert.deepEqual(await ev('[total(),state.pet,state.xp.slice(0,5),avatar(3)===state.photo]'),[6,3,[10,10,20,7,0],true])
 console.log('PASS migrated legacy save and personal avatar')
 await click('nav button[onclick*=book]')
 await click('[onclick="choose(4)"]')
 assert.deepEqual(await ev('[state.pet,state.spark.element,state.spark.energy]'),[4,0,0])
 const initial=await keyArt()
 await checkHome()
 await click('.actions .choice')
 await tap(false);await assertEnergy(0)
 await tap();await tap();await assertEnergy(2)
 await click('.energy')
 assert.equal(await p.locator('.element:disabled').count(),3)
 await click('.close')
 await tap();await assertEnergy(3)
 await change(2);const electric=await keyArt();assert.notEqual(electric,initial)
 await ev('changeType(1)');assert.equal(await ev('state.spark.element'),2)
 await arm();await tap()
 assert.deepEqual(await ev('[game.score,game.spent,game.armed,state.spark.energy]'),[18,true,null,1])
 for(let i=0;i<6;i++)await tap();await checkHome()
 assert.deepEqual(await ev('[total(),streak(),state.days[date()].right,state.spark.element,state.spark.energy,state.xp[4]]'),[7,2,9,2,3,10])
 assert.equal(await keyArt(),electric)
 console.log('PASS tap, wrong answer, direct fire-to-electric, full-board release, daily save and streak')
 await click('.go');await line();await assertEnergy(3)
 await change(1);const water=await keyArt();await arm();await line()
 assert.ok(await ev('game.clear.length>=7'))
 await line();await line();await change(0)
 const fire=await keyArt()
 assert.equal(new Set([initial,electric,water,fire]).size,4)
 assert.equal(await ev("$('.sparkCast').disabled"),true)
 await ev('arm()');assert.equal(await ev('game.armed'),null)
 for(let i=0;i<6;i++)await line();await checkHome()
 assert.deepEqual(await ev('[total(),state.spark.element,state.spark.energy,state.xp[4],state.days[date()].rounds,state.days[date()].right,streak()]'),[8,0,3,20,2,19,2])
 assert.equal(await keyArt(),fire)
 console.log('PASS water cross, fire return, distinct skins, locked until paid switch and refill, dual-mode daily persistence')
 await p.setViewportSize({width:1280,height:720})
 for(let i=0;i<3;i++){
  await ev('state.spark.element='+i+';state.mode=1;chainStart();game.board=[1,2,3,4,1,2,3,4,1,2,3,4,1,2,3,4];game.op="＋";game.path=[];game.chain=0;draw();arm();arm();[0,1,2].forEach(touchCell)')
  await wait()
  assert.deepEqual(await ev('[game.score,game.spent,game.armed]'),[[4,7,16][i],true,null])
  await ev('start();arm();let q=game.qs[0];answer(q.opts.indexOf(q.v))')
  await wait()
  assert.equal(await ev('game.score'),[5,6,9][i])
 }
 console.log('PASS six elemental effects')
 await p.reload()
 await ev(`(()=>{
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   state.pet=i;chainStart();skill()
   if(document.querySelectorAll('dialog .move').length!==5||!document.querySelector('dialog [onclick="cast(4)"]'))throw Error('growth skills missing')
   cast(j)
   if(!game.spent)throw Error('old cast failed')
   if(i===0&&j===0&&game.route.length!==2)throw Error('guide')
   if(i===2&&j===0&&!valid(game.route.map(x=>game.board[x]),game.op))throw Error('tide')
   if(i===1||j===1){
    game.board=[1,2,3,4,1,2,3,4,1,2,3,4,1,2,3,4]
    const affected=new Set([5]);effect(affected,5)
    if(affected.size!==(j===0?4:[4,7,9][i]))throw Error('range '+i+' '+j)
   }
   home()
  }
  for(let i=0;i<9;i++){
   selectMode('mode',i);chainStart()
   if(!game.routes.length||game.routes.some(path=>!valid(path.map(x=>game.board[x]),game.op)))throw Error('routes '+i)
   start()
   if(game.qs.length!==10||game.qs.some(q=>new Set(q.opts).size!==3||!q.opts.includes(q.v)))throw Error('tap '+i)
   home()
  }
 })()`)
 assert.deepEqual(errors,[])
 console.log('PASS original three partners, six skills, nine modes in tap and link, no browser errors')
 } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
