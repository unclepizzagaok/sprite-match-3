const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:390,height:844}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 const ev=s=>p.evaluate(s),click=s=>p.locator(s).first().click()
 const shot=async n=>p.screenshot({path:path.resolve(__dirname,'..',n+'.png'),fullPage:true})
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 assert.equal(await p.title(),'精灵消消乐')
 assert.equal(await p.textContent('h1'),'精灵消消乐')
 await p.waitForTimeout(300)
 await shot('mobile')
 await click('nav button[onclick*=book]')
 await shot('team')
 await click('[onclick="choose(7)"]')
 await p.reload()
 assert.equal(await ev("state.pet===7&&$('.pet').alt==='晶露蛇'"),true)
 await click('.actions .choice')
 const wait=()=>p.waitForFunction(()=>!busy)
 const activate=async(right=true,offset=1)=>{
  let j=await ev("game.qs[game.i].opts.indexOf(game.qs[game.i].v)")
  await p.locator('.fruit').nth(right?j:(j+offset)%3).click()
  if(right)await wait()
 }
 await activate();await activate(false)
 assert.deepEqual(await ev("[game.chain,game.snakeUsed,game.miss,$('.magic')?.dataset.skill]"),[1,1,true,'护心鳞'])
 await activate(false,2);await activate()
 assert.deepEqual(await ev('[game.chain,game.snakeUsed,game.right]'),[1,1,1])
 await activate();await activate()
 assert.deepEqual(await ev('[game.i,game.score]'),[4,27])
 for(let j=4;j<10;j++)await activate()
 await p.reload()
 assert.deepEqual(await ev('[state.xp[7],total(),state.days[date()].right]'),[10,1,9])
 await click('nav button[onclick*=book]');await click('[onclick="choose(8)"]')
 await click('.actions .choice')
 await activate();await activate(false)
 assert.deepEqual(await ev("[game.chain,game.puffShieldUsed,$('.magic')?.dataset.skill]"),[1,0,'云盾'])
 await activate(false,2);await activate();await activate()
 assert.deepEqual(await ev('[game.score,game.chain,puffball.power(game).shield]'),[17,2,true])
 await activate();await activate();await activate()
 assert.equal(await ev('game.i'),6)
 for(let j=6;j<10;j++)await activate()
 await p.reload()
 assert.deepEqual(await ev('[state.pet,state.xp[8],total(),state.water,state.rage.points]'),[8,10,2,0,0])
 console.log('PASS both new partners, tap, automatic attacks, shield retries, progress')
 await ev('state.days={[date()]:{rounds:30,right:300,skills:{}}};state.xp.fill(20);state.chests=[true,true];state.mode=1;home()')
 // Every effect is checked before the next question can remove the canvas.
 const verify=async(phase,kind)=>{
  const result=await ev(`(()=>{
   const c=$('.magic'),board=$('.tiles')||$('.board'),q=$('.formula')||$('.math')
   if(!c)return 'missing canvas'
   const a=c.getBoundingClientRect(),b=board.getBoundingClientRect()
   let data=c.getContext('2d').getImageData(0,0,c.width,c.height).data
   let alpha=0;for(let i=3;i<data.length;i+=4)if(data[i]>80)alpha++
   return [c.dataset.phase,c.dataset.theme,alpha>150,c.offsetWidth>150,getComputedStyle(c).pointerEvents==='none',a.top>=q.getBoundingClientRect().bottom-1,a.left>=b.left-1&&a.right<=b.right+1&&a.bottom<=b.bottom+1]
  })()`)
  assert.deepEqual(result,[phase,kind,true,true,true,true,true])
 }
 const start=async id=>ev(`state.pet=${id};chainStart();game.op='＋';game.board=[1,2,3,4,1,2,3,4,1,2,3,4,1,2,3,4];game.routes=[[0,1,2]];game.falls.fill(0);game.route=[];draw()`)
 await start(2);assert.equal(await ev("partnerName(2)"),'沧澜龙')
 await ev("home();book();family(2)")
 assert.ok((await p.innerText('dialog')).includes('沧澜龙'))
 await click('.close')
 for(const [id,theme] of [[0,'moon'],[1,'flame'],[2,'wave'],[3,'moon']]){
  for(let k of [0,1,4]){
   await start(id);await click('.tools button');await click('dialog [onclick="cast('+k+')"]')
   let direct=k===0&&id!==1
   await verify(direct?'guide':'ready',theme)
   if(direct)continue
   await ev('[0,1,2].forEach(touchCell)')
   await verify('hit',theme)
   if(id===1&&k===4){await p.waitForTimeout(220);await shot('fx-fire')}
   await wait()
  }
 }
 for(let k of [2,3]){
  await start(4);await ev('cast('+k+')');await verify('ready','star')
  await ev('[0,1,2].forEach(touchCell)');await verify('hit','star');await wait()
 }
 for(let i of [0,1]){
  await start(4);await ev('charge('+i+');{let q=game.charges['+i+'];unlock('+i+',q.opts.indexOf(q.v))}')
  await verify(i?'ready':'guide',i?'bolt':'moon')
  if(i){await ev('[0,1,2].forEach(touchCell)');await verify('hit','bolt');await wait()}
 }
 console.log('PASS 9 growth moves, custom pet, chest skills, compass and hammer')
 await p.emulateMedia({reducedMotion:'reduce'})
 for(let [id,n,theme] of [[4,0,'flame'],[4,1,'wave'],[4,2,'bolt'],[5,0,'wave'],[5,1,'wave'],[5,2,'wave'],[5,3,'bolt'],[6,0,'mist'],[6,1,'mist'],[7,0,'mist'],[7,3,'mist'],[8,0,'gust'],[8,2,'gust']]){
  for(let mode of ['link','tap']){
   await ev(`state.water=5;state.spark={element:${n%3},changed:true,energy:3};state.rage={points:10,combo:0,left:0}`)
   if(mode==='link')await start(id)
   else await ev('state.pet='+id+';start()')
   if(id===4){await ev('arm()');await verify('ready',theme)}
   if(id===5){await ev('selectWater('+n+')');await verify('ready',theme)}
   if(id===6&&n===1){await ev('giant()');await verify('ready',theme)}
   if(id>=7)await ev('game.i='+n)
   await ev(mode==='link'?'[0,1,2].forEach(touchCell)':'{let q=game.qs[game.i];answer(q.opts.indexOf(q.v))}')
   await verify('hit',theme)
   if(id===7||id===8){
    let count=mode==='link'?(n?16:id===7?8:4):(n?9:id===7?6:4)
    let expected=id===8&&n===0&&mode==='link'?5:count
    assert.equal(await ev('game.score'),expected)
   }
   if(mode==='link'&&((id===4&&n===2)||(id===7&&n===0)||(id===8&&n===2)))await shot('fx-'+id)
   await wait()
  }
 }
 console.log('PASS 13 skills in two modes, reduced motion, opaque pixels, no question overlap')
 await p.setViewportSize({width:1280,height:720});await ev('state.pet=8;home()');await shot('isle')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

