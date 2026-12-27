const {asPlayer}=require('./login-helper.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({offline:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 const ev=s=>p.evaluate(s)
 const shot=async n=>p.screenshot({path:path.join(__dirname,'..',n+'.png'),fullPage:true})
 await p.clock.setFixedTime(new Date('2027-01-03T12:00:00+08:00'))
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 await ev("localStorage.setItem(key,JSON.stringify({xp:[11,0,0,0],days:{[date()]:{rounds:1,right:7,questions:7,earned:7,skills:{}}},mode:1,pet:0}))")
 await p.reload()
 assert.deepEqual(await ev('[total(),pointsTotal(),state.xp[0],state.days[date()].earned]'),[1,0,11,7])
 const old=await ev('localStorage.getItem(key)')
 await asPlayer(p,'甲');await ev('choose(4);start()')
 const input=async(right=true)=>{
  const index=await ev('game.qs[game.i].opts.indexOf(game.qs[game.i].v)')
  await p.locator('.fruit').nth((index+(right?0:1))%3).click()
 }
 await input(false);assert.deepEqual(await ev('[game.i,game.points,game.score]'),[0,0,0])
 await ev('{const q=game.qs[0];answer(q.opts.indexOf(q.v));answer(0);scoreClear(game,0,3)}')
 assert.deepEqual(await ev('[game.i,game.points,game.score]'),[1,30,3])
 await p.waitForFunction(()=>!busy)
 await p.click('.quiz .pill');await p.click('dialog .secondary')
 assert.equal(await ev('pointsTotal()'),0)
 await p.click('.actions .choice')
 assert.equal(await ev('game.points'),0)
 await input();await p.waitForFunction(()=>!busy)
 await p.reload();assert.deepEqual(await ev('[pointsTotal(),total()]'),[0,0])
 const info=await p.evaluate(()=>{
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  const savedTimer=window.setTimeout
  let after
  window.setTimeout=(f,ms,...args)=>[790,930,560,960].includes(ms)?(after=f):savedTimer(f,ms,...args)
  function resume(){const fn=after;after=null;fn()}
  function tap(){
   let q=game.qs[game.i];answer(q.opts.indexOf(q.v));resume()
  }
  function line(path=[0,1,2],wrong=false){
   let n=game.i,prior=game.points
   game.op='＋';game.board=[1,2,3,4,1,2,3,4,1,2,3,4,1,2,3,4];game.path=[];game.route=[];game.falls.fill(0);draw()
   path.forEach(touchCell)
   let cells=document.querySelectorAll('.vanish').length
   if(!wrong){
    touchCell(3);scoreClear(game,n,16)
    check(cells===game.clears[n]&&game.points-prior===cells*10+Math.max(0,cells-3)*5,'cell union')
    check($('.pointsNow').textContent===String(game.points)&&$('.pointsDelta').textContent.includes('+'+(game.points-prior)),'live score')
   }else check(game.points===prior&&game.i===n,'miss')
   resume()
   return cells
  }
  try{
   check([2,3,4,6,9,16].map(pointsFor).join()==='20,30,45,75,120,225','formula')
   state.mode=1;state.pet=4;start()
   for(let i=0;i<10;i++)tap()
   const d=state.days[date()],a=d.scoredRounds[0]
   check(a.clears.join()==='3,3,9,3,3,9,3,3,9,3'&&a.points===570&&a.version===1&&a.play==='tap','tap combo')
   finish();book();dialog.close();home()
   check(d.rounds===1&&pointsTotal()===570,'no duplicated settlement')
   state.pet=4;state.spark={element:1,energy:0,changed:true};chainStart()
   // A wrong tool question and a successful one never score on their own.
   charge(0);let q=game.charges[0];unlock(0,(q.opts.indexOf(q.v)+1)%3);dialog.close()
   charge(1);q=game.charges[1];unlock(1,q.opts.indexOf(q.v))
   arm()
   check(!game.points&&game.hammer&&game.armed===1,'armed only')
   line([2,1,0],true)
   check(line()===7&&game.points===90,'two overlapping crosses and path')
   for(let n=1;n<10;n++)line()
   const entry=d.scoredRounds[1]
   check(entry.firstCorrect===9&&entry.partner===4&&entry.play==='link'&&entry.points===entry.clears.reduce((s,n)=>s+pointsFor(n),0),'round record')
   state.pet=5;state.water=5;state.trail.start=9;state.trail.base=total();chainStart()
   selectWater(3);check(line()===16&&game.points===225,'full clear')
   line();let before=game.points
   check($('.result')&&$('.pointStrip'),'shield screen')
   const [x,,y]=$('.math').innerText.split(' ')
   const buttons=[...stage.querySelectorAll('.choice')]
   buttons.find(el=>Number(el.innerText)!==+x + +y).click()
   buttons.find(el=>Number(el.innerText)===+x + +y).click()
   check(game.points===before&&game.i===2,'shield adds nothing')
   for(let n=2;n<10;n++)line()
   check(d.earned===35&&d.questions===30&&d.scoredRounds.length===3&&d.scoredRounds[2].boss===1,'score separate from xp')
   check(d.scoredRounds.every(r=>r.clears.length===10),'ten entries')
   return [pointsTotal(),state.days[date()].earned]
  }finally{window.setTimeout=savedTimer}
 })
 await shot('points-result')
 await p.reload()
 assert.deepEqual(await ev('[pointsTotal(),state.days[date()].earned]'),info)
 await ev('calendar();detail(date())')
 assert.ok((await p.innerText('#detail')).includes(info[0]+' 分'))
 await ev('dialog.close()');await asPlayer(p,'乙')
 assert.equal(await ev('pointsTotal()'),0)
 await asPlayer(p,'甲')
 await p.clock.setFixedTime(new Date('2027-01-04T12:00:00+08:00'))
 assert.deepEqual(await ev('[pointsTotal(),pointsTotal(weekRange())]'),[info[0],0])
 assert.equal(await ev('localStorage.getItem(key)'),old)
 await ev("home();state.pet=5;state.water=2;chainStart();selectWater(2);game.routes[0].forEach(touchCell)")
 await shot('points-hit')
 await p.waitForFunction(()=>!busy)
 await p.setViewportSize({width:320,height:640})
 assert.equal(await ev('document.documentElement.scrollWidth<=320'),true)
 assert.deepEqual(errors,[])
 console.log('PASS old save, abort/reload, duplicate guard, 570-point round, overlapping hammer+skill, full-board, shield, accounts, week rollover',info)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

