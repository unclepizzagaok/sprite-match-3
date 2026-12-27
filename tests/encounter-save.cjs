const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {asPlayer}=require('./login-helper.cjs')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const ev=s=>p.evaluate(s),shot=name=>p.screenshot({path:path.resolve(__dirname,'../'+name+'.png'),fullPage:true})
 const old=await ev("state.days[date()]={rounds:5,right:44,questions:50,earned:55,skills:{}};state.pet=4;state.spark={energy:2,element:2,changed:true};save();localStorage.getItem(key)")
 await p.reload()
 assert.deepEqual(await ev('[area(),boss(),total(),state.spark.energy]'),['潮汐殿',2,5,2])
 await ev("atlas()");await shot('legacy-route')
 await p.keyboard.press('Escape')
 await asPlayer(p,'荷叶')
 await ev("selectMode('mode',1)")
 const first=await ev(`(()=>{
  const timer=window.setTimeout
  window.setTimeout=(f,ms,...args)=>[560,790,960].includes(ms)?f():timer(f,ms,...args)
  try{
   initTrail()
   const n=[0,1,2].find(i=>encounterAt(i))
   for(let i=0;i<=n;i++){
    start()
    for(let j=0;j<10;j++){
     if($('.surprise'))return n
     const q=game.qs[j];answer(q.opts.indexOf(q.v))
    }
   }
  }finally{window.setTimeout=timer}
 })()`)
 await shot('chance')
 await p.click('.surprise');await p.click('#later')
 await ev(`(()=>{
  const t=window.setTimeout;window.setTimeout=(f,ms,...args)=>[560,790,960].includes(ms)?f():t(f,ms,...args)
  try{while(game){const q=game.qs[game.i];answer(q.opts.indexOf(q.v))}}finally{window.setTimeout=t}
 })()`)
 await p.reload();await p.click('#moreButton');await p.click('nav button[onclick*=atlas]')
 await p.locator('.tripBadges button').first().click()
 const data=await ev("JSON.stringify([state.days,state.xp,state.water,state.rage,state.spark])")
 await ev(`(()=>{
  for(let j=0;j<4&&$('.mini');j++){
   const target=$('.miniLine span:not(.collected)').innerText
   const item=[...dialog.querySelectorAll('.miniField button:enabled')].find(el=>el.innerText.replace(/\\s/g,'').includes(target))
   item.click()
  }
 })()`)
 await shot('stamp')
 await p.click('#backTrip')
 assert.equal(await p.locator('.tripBadges button').count(),1)
 assert.match(await p.innerText('.tripBadges'),/已收集/)
 await shot('stamps-map')
 assert.equal(await ev("JSON.stringify([state.days,state.xp,state.water,state.rage,state.spark])"),data)
 assert.deepEqual(await ev('Object.keys(state.trail.badges)'),[String(first)])
 await p.keyboard.press('Escape')
 await asPlayer(p,'小船');assert.equal(await ev('state.trail'),undefined)
 await ev('chainStart()');assert.deepEqual(await ev('state.trail.badges'),{})
 await ev('home()');await asPlayer(p,'荷叶')
 assert.deepEqual(await ev('Object.keys(state.trail.badges)'),[String(first)])
 await ev("localNames();changePlayer(key)")
 assert.equal(await ev('localStorage.getItem(key)'),old)
 assert.deepEqual(errors,[]);console.log('PASS legacy pending boss; in-round invitation, skip, settlement, replay, isolated stamps, no score/HP impact')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
