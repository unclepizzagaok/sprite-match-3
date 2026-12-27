// Run from a disposable copy with PLAYWRIGHT_MODULE pointing at Playwright.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {randomUUID}=require('node:crypto')
const assert=require('node:assert/strict')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({offline:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
  p.setDefaultTimeout(25000)
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  const ev=s=>p.evaluate(s)
  const click=s=>p.locator(s).first().click()
  const names=['林林','小荷'],pins=[randomUUID(),randomUUID()]
  const login=async(i,fromList=false,wrong=false)=>{
   await click('#playerButton')
   if(fromList)await p.locator('#playerList button').filter({hasText:names[i]}).click()
   else{await p.fill('#username',names[i]);await click('.loginLine button')}
   await p.fill('#playerPass',pins[wrong?1-i:i])
   if(await p.locator('#playerAgain').count())await p.fill('#playerAgain',pins[i])
   await click('#credentials .go')
   if(wrong){await p.waitForFunction(()=>document.querySelector('#loginError')?.textContent.includes('不正确'));await click('.close');return}
   await p.waitForFunction(()=>!document.querySelector('#credentials'))
   assert.equal(await ev('state.username'),names[i])
  }
  const pick=async id=>{
   await click('.pickParty')
   await click('dialog button[onclick="choose('+id+')"]')
   assert.equal(await ev('state.pet'),id)
  }
  // Snapshot storage via native string equality; do not log credentials.
  const raw=i=>ev('localStorage.getItem(userKey("'+names[i]+'"))')
  const snapshot=()=>ev(`[state.username,state.pet,pointsTotal(),state.xp[5],level(5),state.xp[6],level(6),total(),state.water,state.rage.points,state.spark.energy,state.max,state.chests[0]??false,state.photo??null,state.trail?.badges??null]`)
  const complete=()=>ev(`(()=>{
   const timer=window.setTimeout
   window.setTimeout=(f,t,...args)=>[560,960,790].includes(t)?f():timer(f,t,...args)
   try{
    while(game){
     if(game.link)game.routes[0].forEach(touchCell)
     else{const q=game.qs[game.i];answer(q.opts.indexOf(q.v))}
    }
    return state.days[date()].scoredRounds.at(-1).partner
   }finally{window.setTimeout=timer}
  })()`)
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await ev(`localStorage.setItem(key,JSON.stringify({days:{'2025-7-1':{rounds:2,questions:10,right:8,earned:10,skills:{},scoredRounds:[{points:123}]}},pet:1,xp:[0,19,0,0],photo:document.createElement('canvas').toDataURL()}))`)
  const guest=await ev('localStorage.getItem(key)')
  await p.reload()
  assert.deepEqual(await ev('[state.pet,state.legacyPartner,state.xp[1],pointsTotal(),!!state.petFallback]'),[8,1,19,123,true])
  await login(0)
  assert.deepEqual(await ev('[total(),pointsTotal(),state.pet,!!state.photo]'),[0,0,8,false])
  await pick(5)
  await ev('state.chests=[true];state.spark.energy=2;selectMode("max",100)')
  await click('.actions .choice')
  await click('nav button[onclick*=book]')
  await click('[onclick="choose(7)"]')
  assert.deepEqual(await ev('[game.id,state.pet]'),[5,7])
  assert.match(await p.innerText('.rosterNote'),/本关 涟电龙.*下关 晶露蛇/)
  await click('#playerButton');assert.equal(await p.locator('#username').count(),0);await click('dialog .go')
  assert.equal(await complete(),5)
  assert.match(await p.innerText('.rosterNote'),/下关出战 · 晶露蛇/)
  await click('.result button:last-child');assert.equal(await ev('game.id'),7)
  await ev('home()')
  const a=await snapshot(),ar=await raw(0)
  assert.equal(a[2],675);assert.equal(a[3],10);assert.equal(a[4],3)
  assert.equal(await ev('state.xp[7]'),0)
  await login(1)
  assert.deepEqual((await snapshot()).slice(1,14),[8,0,0,1,0,1,0,0,0,0,20,false,null])
  await pick(6)
  await click('.actions .go')
  assert.equal(await complete(),6)
  await ev('home()')
  const b=await snapshot(),br=await raw(1)
  assert.equal(b[5],10);assert.equal(b[6],3);assert.equal(b[3],0)
  assert.ok(b[2]>0);assert.equal(await raw(0),ar)
  await login(0,true,true);assert.deepEqual(await snapshot(),b)
  for(const i of [0,1,0,1,0]){
   await login(i,i===0)
   assert.deepEqual(await snapshot(),i?b:a)
   assert.equal(await raw(0),ar);assert.equal(await raw(1),br)
  }
  await p.reload();assert.deepEqual(await snapshot(),a)
  assert.equal(await ev('localStorage.getItem(key)'),guest)
  await ev(`book();const set=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('test quota')};try{choose(4)}finally{Storage.prototype.setItem=set}`)
  assert.equal(await ev('state.pet'),7);assert.equal(await raw(0),ar)
  assert.equal(await ev('save(readPlayer(userKey("小荷")).player)'),false)
  assert.equal(await raw(0),ar);assert.equal(await raw(1),br)
  await click('.close');await click('#playerButton');await click('#trial')
  assert.equal(await ev('localStorage.getItem(key)'),guest)
  assert.equal(await ev('pointsTotal()'),123)
  await p.setViewportSize({width:320,height:600})
  assert.ok(await ev('document.documentElement.scrollWidth<=320'))
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({pass:true,players:[a.slice(0,13),b.slice(0,13)],map:a[14]!==null,switches:5,trialUnchanged:true,wrongPasswordRejected:true,quotaRollback:true,foreignWriteRejected:true}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,380));process.exitCode=1})
