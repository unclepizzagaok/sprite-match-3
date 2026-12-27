const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:320,height:640}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const cross=await p.evaluate(()=>{
  state=freshPlayer();state.trail={base:0,start:19,seed:123,badges:{}}
  state.mode=2;state.max=50;state.pet=5
  const timer=window.setTimeout
  window.setTimeout=(f,t,...args)=>[560,960].includes(t)?f():timer(f,t,...args)
  try{
   start('picture');choose(7)
   let gates=0
   for(let j=0;j<10;j++){
    if($('.result')){
     gates++
     if(!$('.languagePrompt'))throw Error('护盾学科不匹配')
     for(const el of [...stage.querySelectorAll('.choice')]){if(!el.isConnected)break;el.click()}
    }
    const q=game.qs[j]
    answer(q.opts.indexOf(q.v))
   }
   const r=state.days[date()].scoredRounds.at(-1)
   $('.result button:last-child').click()
   return [r.subject,r.mode,r.side,r.partner,r.station,state.xp[5],state.xp[7],game.lesson,game.station,game.id,state.mode,state.max,gates]
  }finally{window.setTimeout=timer}
 })
 assert.deepEqual(cross,['英语','picture',3,5,19,15,0,'picture',20,7,2,50,2])
 const {names,rows}=await p.evaluate(()=>{
  const rows=[]
  window.setTimeout=()=>0
  for(const side of [4,5,6]){
   state=freshPlayer()
   state.trail={base:0,start:(side-4)*10,seed:123,badges:{}}
   for(const [id,count] of [[4,3],[5,4],[6,2],[7,2],[8,2]])for(let n=0;n<count;n++){
    state.pet=id;state.mode=1;state.water=5;state.spark={element:n%3,energy:0,changed:true};state.rage={points:0,left:id===6&&n===1?2:0,combo:0}
    busy=false;chainStart()
    if(game.board.length!==side**2)throw Error('棋盘尺寸 '+side)
    if(id===4)arm()
    if(id===5)selectWater(n)
    if(id>=7)game.i=n*roster[id].cap
    game.board.fill(1);game.board.splice(side,3,8,7,15);game.op='＋';game.path=[];game.route=[];draw()
    // 打开手册时紫雾龟暂停计时，关闭后补回停留时间。
    const snap=()=>{const {pauseMs,startMs,...rest}=game;return JSON.stringify([state,rest,localStorage])}
    const before=snap()
    guide(1)
    dialog.querySelector('[data-group="'+(id-3)+'"]').click()
    dialog.querySelector('[data-move="'+(id===6&&n?2:n)+'"]').click()
    const name=dialog.querySelector('.sdStage').dataset.sample
    const preview=[...dialog.querySelectorAll('.sdPower,.sdPath')].map(e=>Number(e.dataset.cell))
    dialog.close();pauseClock()
    if(snap()!==before)throw Error('演示改动数据 '+name)
    ;[side,side+1,side+2].forEach(touchCell)
    const hit=[...document.querySelectorAll('.tile')].flatMap((el,j)=>el.classList.contains('vanish')?[j]:[])
    rows.push({name,side,preview,hit,id,n})
   }
  }
  return {names:elements.map(e=>e.name+e.move),rows}
 })
 assert.deepEqual(names,['火焰步','水潮涌','电霹雳闪'])
 for(const {name,side,preview,hit,id,n} of rows){
  assert.deepEqual(hit,preview,name+' '+side+'×'+side)
  if(id===4)assert.equal(hit.length,[side,2*side-1,side**2][n])
 }
 assert.equal(rows.length,39)
 assert.deepEqual(errors,[])
 console.log('PASS 39 项实战与演示逐格比对',names)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
