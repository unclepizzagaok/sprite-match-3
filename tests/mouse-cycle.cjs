const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({offline:true,viewport:{width:360,height:780},reducedMotion:'reduce'})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const ev=code=>p.evaluate(code)
 const snapshot=await ev("JSON.stringify(state)")
 await ev("localStorage.setItem(key,JSON.stringify({pet:'4',mode:1,xp:[0,0,0,0,17],days:{},spark:{element:0,energy:2}}))")
 await p.reload()
 assert.deepEqual(await ev('[state.pet,state.xp[4],state.spark.energy]'),[4,17,2])
 const results=await p.evaluate(()=>{
  const check=(condition,text)=>{if(!condition)throw Error(text)}
  const oldTimer=window.setTimeout
  // Skip only transition delays. Use real game functions for scoring, arm and settle.
  window.setTimeout=(f,ms,...args)=>[560,790,930,960].includes(ms)?f():oldTimer(f,ms,...args)
  const logs=[]
  function correct(){
   if(game.link)game.routes[0].forEach(touchCell)
   else {const q=game.qs[game.i];answer(q.opts.indexOf(q.v))}
  }
  function miss(){
   if(game.link)boardGrid().triples.find(path=>!valid(path.map(i=>game.board[i]),game.op)).forEach(touchCell)
   else{const q=game.qs[game.i];answer((q.opts.indexOf(q.v)+1)%3)}
  }
  function openCast(){
   check(!$('.sparkCast').disabled,'cast button locked')
   $('.sparkCast').click()
   check(dialog.open,'no skill panel')
   if(game.spent)check(!dialog.querySelector('[onclick^="cast("]'),'bonus chest enabled')
   dialog.querySelector('.go').click()
   check(game.armed===state.spark.element&&$('.sparkCast').disabled,'arming')
  }
  function blocked(){
   const before=JSON.stringify([state.spark,game.armed,game.mouseNext,game.spent])
   skill();arm()
   check(!dialog.open&&$('.sparkCast').disabled&&JSON.stringify([state.spark,game.armed,game.mouseNext,game.spent])===before,'arm bypass')
  }
  function change(i){
   switchPanel()
   const btn=dialog.querySelectorAll('.element')[i]
   check(!btn.disabled,'cannot switch')
   btn.click()
   check(!dialog.open&&state.spark.element===i&&state.spark.energy===0,'debit')
  }
  try{
   for(const link of [true,false]){
    state.days={};delete state.trail;state.pet=4;state.mode=1;state.chests=[true,true]
    state.spark={element:0,energy:0}
    const begin=()=>link?chainStart():start()
    begin();openCast();miss();check(game.armed===0&&!state.spark.energy,'wrong consumed')
    correct();check(game.lastMouseHit===0&&state.spark.energy===1,'first cast')
    correct();correct();blocked()
    switchPanel();check(dialog.querySelector('.element').disabled,'same type offered')
    changeType(0);changeType('0');changeType(99);dialog.close()
    check(state.spark.energy===3,'same type or cancel charged');blocked()
    const write=Storage.prototype.setItem
    Storage.prototype.setItem=()=>{throw Error('test quota')}
    try{switchPanel();changeType(1);dialog.close()}finally{Storage.prototype.setItem=write}
    check(state.spark.element===0&&state.spark.energy===3&&game.mouseNext==null,'failed save')
    change(2);blocked();correct();correct()
    changeType(1);check(state.spark.energy===2&&state.spark.element===2,'undercharged switch');blocked()
    miss();check(state.spark.energy===2,'wrong recharged');correct()
    check(game.i===6&&state.spark.energy===3,'recharge threshold')
    switchPanel();dialog.close();changeType(2)
    check(state.spark.energy===3,'same type on recharge')
    openCast();blocked();correct()
    check(game.lastMouseHit===2&&state.spark.energy===3&&game.clears[6]===(link?16:9),'electric')
    blocked();change(1);blocked()
    correct();correct();blocked();correct()
    check(!game&&total()===1&&state.spark.energy===3,'round end')
    begin();openCast();correct()
    check(game.lastMouseHit===1&&state.spark.energy===3,'new round first')
    change(0);correct();correct();correct();openCast();correct()
    change(2);correct();correct();correct();openCast();correct()
    check(game.i===9&&game.lastMouseHit===2&&state.spark.energy===3,'three casts')
    blocked()
    // Switching back to the last released type cannot buy the same attack.
    change(0);home();state.spark={element:0,energy:3};begin()
    openCast();change(1);correct();correct();correct();blocked()
    check(game.lastMouseHit===0,'pending changed')
    change(0);correct();correct();correct();blocked()
    change(2);correct();correct();correct();openCast()
    check(game.armed===2,'cycle after switching back')
    if(link){
     home();state.spark={element:0,energy:3};begin();cast(2);change(2)
     correct();correct();correct();blocked()
     check(game.lastMouseHit==null,'chest unexpectedly grants recast')
    }
    home();state.spark={element:0,energy:3};begin();change(2);openCast();correct()
    check(game.lastMouseHit===2&&state.spark.energy===1,'pre-first behavior')
    logs.push([link?'link':'tap','passed'])
    home()
   }
  }finally{window.setTimeout=oldTimer}
  return logs
 })
 await p.reload()
 assert.deepEqual(await ev("start();[state.spark.element,state.spark.energy,mouseCastReady(game),game.mouseNext==null]"),[2,1,true,true])
 assert.deepEqual(errors,[])
 console.log('PASS',results,'legacy, reload, 3 casts in one round, no same-element replay or extra chest')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
