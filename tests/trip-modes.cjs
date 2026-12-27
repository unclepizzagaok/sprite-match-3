const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const ev=s=>p.evaluate(s)
 const shot=async name=>{if(process.env.TRIP_SHOTS)await p.screenshot({path:path.resolve(process.env.TRIP_SHOTS,name+'.png'),fullPage:true})}
 await ev(`window.setTimeout=(fn,t)=>[560,960,790,930,440].includes(t)?fn():0
 window.initTrip=n=>{state=freshPlayer();state.pet=5;state.mode=1;state.max=50;state.days[date()]={rounds:n,questions:10*n,right:10*n,skills:{}};state.trail={base:0,start:0,seed:22,badges:{}};busy=false;home()}
 window.solveTrip=()=>{
  if($('.result')){
   const [a,,b]=$('.math').innerText.split(' ')
   ;[...stage.querySelectorAll('.choice')].find(el=>+el.innerText===+a + +b).click()
  }
  if(game.link)game.routes[0].forEach(touchCell)
  else{const q=game.qs[game.i];answer(q.opts.indexOf(q.v))}
 }`)
 for(const link of [true,false]){
  for(const phase of [0,1,2])for(const zone of [0,1,2]){
   const n=phase*30+zone*10+9
   const stats=await p.evaluate(({n,link,zone,phase})=>{
    initTrip(n)
    const id=bosses[zone+1],name=guardianNames[id][phase]
    if(!$('.guardianHint').textContent.includes(name))throw Error('lobby '+name)
    if(phase){book(true);if(!$('.family').innerText.includes(name))throw Error('gallery '+name)}
    atlas();if(!$('.voyage').textContent.includes(name))throw Error('map '+name)
    dialog.close()
    if(link)chainStart();else start()
    if($('.battle img').src!==tiers[phase].art[id])throw Error('art '+name)
    const g=game
    for(let i=0;i<10;i++){
     if(g.i!==i)throw Error('stuck '+i)
     solveTrip()
    }
    if(!$('.result h2').innerText.includes(name)||!state.guardianWins[name])throw Error('win '+name)
    return [position(),state.max,state.xp[5],!!$('.tripUnlock')]
   },{n,link,zone,phase})
   assert.deepEqual(stats,[n+1,50,15,n===29||n===59])
   if(link&&[29,59].includes(n))await shot('unlock-'+(n+1))
   await ev("$('.continueRound').click()")
   assert.deepEqual(await ev('[game.station,!!game.link,state.max]'),[n+1,link,50])
   const ice=await ev(`(()=>{let count=0;for(let j=0;j<10;j++){
    if(game.ice){count++;if(!$('.iceCell')||game.link&&!game.routes.length||!game.link&&game.fog.has(game.qs[j].opts.indexOf(game.qs[j].v)))throw Error('ice')}
    solveTrip()
   }return count})()`)
   assert.equal(ice,n>=29?1:0)
  }
 }
 const legacy=await ev(`(()=>{
  state=parseSave(key,JSON.stringify({pet:5,days:{[date()]:{rounds:9,questions:90,right:90,skills:{}}},xp:[14,12,22,0,0,40],max:50}))
  initTrail();return [position(),total(),guardian(1).name,state.xp[5],state.max]
 })()`)
 assert.deepEqual(legacy,[30,9,'焰翎雀',40,50])
 await ev("initTrip(39);start();window.bad=()=>{const q=game.qs[game.i];answer((q.opts.indexOf(q.v)+1)%3)};bad();solveTrip();bad();solveTrip();const [x,,y]=$('.math').innerText.split(' ');[...stage.querySelectorAll('.choice')].find(el=>+el.innerText===+x + +y).click()")
 assert.deepEqual(await ev('[game.i,game.extraCast,game.attack,game.hp]'),[2,true,1,4])
 await shot('fury')
 await ev("initTrip(39);start();bad();solveTrip();solveTrip();solveTrip()")
 assert.equal(await ev('game.fury'),0)
 await ev('initTrip(69);start();for(let i=0;i<5;i++)solveTrip()')
 assert.equal(await ev('game.attack'),1)
 await ev("for(let i=5;i<10;i++)solveTrip();bootPlayer();family(1)")
 assert.match(await p.innerText('.form:last-child'),/已击败/)
 assert.deepEqual(errors,[])
 console.log('PASS 两种玩法各九个首领形态及后续普通关、两次解锁、地图、冰封、狂暴、图鉴、旧档')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
