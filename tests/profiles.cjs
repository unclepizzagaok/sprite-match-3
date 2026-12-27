const {confirmPassword,asPlayer}=require('./login-helper.cjs')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const ctx=await b.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Shanghai',reducedMotion:'reduce'})
 const p=await ctx.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const url=require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href
 const ev=s=>p.evaluate(s),click=s=>p.locator(s).first().click()
 const shot=async n=>p.screenshot({path:path.resolve(__dirname,'..',n+'.png'),fullPage:true})
 const login=async name=>{await click('#playerButton');await p.fill('#username',name);await click('.loginLine button');if(name.trim())await confirmPassword(p)}
 const week=async()=>{await p.click('#moreButton');await click('#rankButton');return ev("[...document.querySelectorAll('#rankRows li')].map(li=>[li.firstChild.textContent,li.children[1].textContent.split(' · ')[0],li.lastChild.textContent])")}
 const round=async ()=>{
  // Exercise normal answer and settlement code. Only the visual delay is skipped here.
  await ev(`(()=>{
   const timer=window.setTimeout
   window.setTimeout=(fn,ms,...args)=>[560,960].includes(ms)?fn():timer(fn,ms,...args)
   try{
    state.mode=1;start()
    for(let i=0;i<10;i++){
     if($('.result')){
      const [a,,b]=$('.math').innerText.split(' ')
      ;[...stage.querySelectorAll('.choice')].find(el=>Number(el.innerText)===Number(a)+Number(b)).click()
     }
     let q=game.qs[i];answer(q.opts.indexOf(q.v))
    }
    if(game||!$('.result'))throw Error('unfinished')
   }finally{window.setTimeout=timer}
  })()`)
 }
 await p.clock.setFixedTime(new Date('2027-01-03T23:50:00+08:00'))
 await p.goto(url)
 await ev(`localStorage.setItem(key,JSON.stringify({pet:0,days:{'2026-12-31':{rounds:2,right:9,skills:{}}},xp:[18,0,0,0],spark:{energy:2,element:1},chests:[true],mode:2,max:50,photo:document.createElement('canvas').toDataURL()}))`)
 const legacy=await ev('localStorage.getItem(key)')
 await p.reload()
 assert.deepEqual(await ev('[total(),state.xp[0],state.spark.energy,state.chests[0],state.max]'),[2,18,2,true,50])
 await login('   ');assert.ok(await ev("!!$('#loginError').textContent"));await click('.close')
 await login('小禾')
 assert.deepEqual(await ev('[state.xp[0],state.spark.energy,total(),state.photo,state.chests.length]'),[0,0,0,undefined,0])
 await click('.actions .choice');await click('#playerButton')
 assert.equal(await ev("!!$('#username')"),false)
 await ev("changePlayer(key)");assert.equal(await ev('state.username'),'小禾')
 await click('dialog .go')
 await ev('home()')
 await round();await round();await round()
 assert.equal(await ev('state.xp[8]'),30)
 await ev('home();choose(4);state.spark={element:2,energy:2,changed:true};state.chests=[true];state.max=100;save()')
 await login('小北')
 assert.deepEqual(await ev('[total(),state.xp[0],state.pet,state.spark.energy,state.chests.length,state.max]'),[0,0,8,0,0,20])
 await round()
 await login('星星');await round()
 await click('#playerButton');await shot('players')
 await p.locator('#playerList button').filter({hasText:'小禾'}).click();await confirmPassword(p)
 await p.reload()
 assert.deepEqual(await ev('[state.username,total(),state.xp[8],state.pet,state.spark.energy,state.chests[0],state.max]'),['小禾',3,30,4,2,true,100])
 await shot('player-home')
 let scores=await week()
 assert.deepEqual(scores.map(x=>[x[0],x[2]]),[['1','30 经验'],['2','10 经验'],['2','10 经验']])
 assert.equal(scores[0][1],'小禾')
 assert.deepEqual(await ev('weekRange().filter((_,i)=>i===0||i===6)'),['2026-12-28','2027-1-3'])
 await shot('week-board');await click('.close')
 await p.clock.setFixedTime(new Date('2027-01-04T00:01:00+08:00'))
 scores=await week();assert.ok(scores.every(x=>x[2]==='0 经验'));await click('.close')
 await round()
 scores=await week();assert.equal(scores[0][2],'10 经验');await click('.close')
 assert.deepEqual(await ev('[state.xp[8],state.xp[4],total()]'),[30,10,4])
 await click('#playerButton');await click('#trial')
 assert.equal(await ev('localStorage.getItem(key)'),legacy)
 assert.deepEqual(await ev('[total(),state.xp[0],state.pet,state.max,!!state.photo]'),[2,18,8,50,true])
 await login('  小北  ');assert.equal(await ev('total()'),1)
 await p.setViewportSize({width:320,height:720})
 await login('ＡＢＣ');await login('abc')
 assert.equal(await ev('state.username'),'ABC')
 assert.equal(await ev('listPlayers(weekRange()).rows.length'),4)
 assert.ok(await ev('document.documentElement.scrollWidth<=320'))
 // A second tab must not redirect a save, even if the last user changes.
 const other=await ctx.newPage();await other.goto(url)
 await asPlayer(other,'小北')
 assert.equal(await ev('state.username'),'ABC')
 await ev("selectMode('max',100)")
 assert.equal(await other.evaluate('state.max'),20)
 await asPlayer(other,'ABC');await other.evaluate("selectMode('max',50)")
 assert.equal(await ev("save()"),false)
 assert.equal(await ev("readPlayer(activeKey).player.max"),50)
 assert.ok(await ev("!$('#saveAlert').hidden"))
 assert.equal(await ev("localStorage.getItem(key)"),legacy)
 assert.deepEqual(errors,[])
 console.log('PASS original save unchanged, blank/normalized login, independent players, switching, session reload, 10+10+10, ties, Sunday to Monday, year boundary, narrow screen and stale tabs')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
