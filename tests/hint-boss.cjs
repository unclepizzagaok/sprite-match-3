const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:320,height:640}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const result=await p.evaluate(()=>{
  const check=(x,label)=>{if(!x)throw Error(label)}
  const timer=window.setTimeout
  window.setTimeout=(fn,t,...args)=>[560,790,930,960].includes(t)?fn():0
  let runs=0,shields=0,casts=0
  try{
   for(const station of [9,19,29])for(const link of [true,false])for(const turn of [3,7]){
    state=freshPlayer();state.days[date()]={rounds:station,questions:station*10,right:station*10,skills:{}};state.trail={base:station,start:station,seed:73,badges:{}}
    state.mode=1;state.max=100;state.pet=4;busy=false
    if(link)chainStart();else start()
    const g=game,side=4+Math.floor(station/10)
    check(g.enemy===side-3&&(!link||g.board.length===side*side),'首领与尺寸')
    for(let i=0;i<10;i++){
     if($('.result')){
      shields++
      for(const el of [...stage.querySelectorAll('.choice')]){if(!el.isConnected)break;el.click()}
     }
     check(g.i===i&&!!$('.hintKey'),'进度 '+i)
     if(g.enemy){
      const move=g.enemy
      if([3,7].includes(i)){
       check(g.attack===move,'招式未触发')
       check(document.querySelectorAll(['','.whirled','.fogged','.mined'][g.attack]).length>0,'招式标记')
       casts++
      }
     }
     check($('.hintKey').disabled===(i>turn),'次数 '+i)
     if(i===turn){
      const old=JSON.stringify(g)
      $('.hintKey').click();hint()
      check($('.hintKey').disabled&&JSON.stringify(g)===old&&state.hintedStation===station,'重复或代答')
      if(link){
       const marks=[...document.querySelectorAll('[data-clue]')].sort((a,b)=>a.dataset.clue-b.dataset.clue).map(e=>[...e.parentNode.children].indexOf(e))
       check(marks.length===2&&g.routes.some(r=>r[0]===marks[0]&&r[1]===marks[1]),'安全起手')
       charge(0);const q=g.charges[0];unlock(0,q.opts.indexOf(q.v))
       check(g.route.length===3&&g.used[0]&&$('.hintKey').disabled&&g.route.every(j=>!g.mines?.has(j)&&!g.fog?.has(j)),'星盘独立')
      }else check($('.hintText').textContent===g.qs[i].hint,'点选提示')
     }
     if(link)(g.route.length?g.route:g.routes[0]).forEach(touchCell)
     else answer(g.qs[i].opts.indexOf(g.qs[i].v))
    }
    check(!game&&position()===station+1&&state.xp[4]===15&&state.days[date()].scoredRounds.length===1,'结算')
    chainStart();check(!$('.hintKey').disabled,'下一关');runs++
   }
   for(const kind of Object.keys(lessonTypes)){
    state=freshPlayer();start(kind);const q=game.qs[0];hint()
    check($('.hintKey').disabled&&$('.hintText').textContent===q.hint&&game.i===0,'学科 '+kind)
    quit();dialog.querySelector('.secondary').click();chainStart()
    check($('.hintKey').disabled,'换科返还')
   }
   return [runs,shields,casts]
  }finally{window.setTimeout=timer}
 })
 assert.deepEqual(result,[12,16,24])
 assert.deepEqual(errors,[])
 console.log('PASS 首领整关、护盾题、实战攻击',result,'及五种语言题型退出换科')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
