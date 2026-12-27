const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:320,height:720},reducedMotion:'reduce'})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const ev=s=>p.evaluate(s)
 const stats=await ev(`(()=>{
  const check=(v,msg)=>{if(!v)throw Error(msg)}
  // Skip only the post-answer visual delay in this isolated test.
  const original=window.setTimeout
  window.setTimeout=(fn,ms,...args)=>[560,790,960].includes(ms)?fn():original(fn,ms,...args)
  try{
   state.pet=4;state.xp[4]=0
   const day=date()
   state.days={[day]:{rounds:2,right:8,skills:{'旧版':2}}}
   calendar();detail(day);check($('#detail').innerText.includes('8/10'),'old day');dialog.close()
   let sum=0
   for(let link of [false,true]){
    delete state.trail;state.days[day].rounds=link?5:2
    if(link){state.days[day].questions=35;state.days[day].right=30}
    state.mode=1
    link?chainStart():start()
    let shields=0
    for(let n=0;n<10;n++){
     if($('.result')){
      shields++
      let [a,,b]=$('.math').innerText.split(' ')
      let ok=[...stage.querySelectorAll('.choice')].find(el=>Number(el.innerText)===Number(a)+Number(b))
      ok.click()
     }
     check(game.i===n&&$('.quiz .row').innerText.includes((n+1)+'/10'),'question counter '+n)
     check($('.dots').textContent.length===10&&$('.battle span').innerText.split('♥').length-1===10-n,'stars / hearts')
     check(document.documentElement.scrollWidth<=320,'overflow')
     if(link)game.routes[0].forEach(touchCell)
     else{let q=game.qs[n];answer(q.opts.indexOf(q.v))}
     if(n<9)check(game&&game.i===n+1,'ended early')
    }
    check(!game&&$('.result').innerText.includes('10/10')&&$('.result').innerText.includes('+15 经验'),'result')
    check(shields===(link?2:1),'shield count')
    sum+=shields
    if(!link){
     calendar();detail(day)
     check($('#detail').innerText.includes('18/20'),'mixed day')
     check(dialog.innerText.includes('本月练习 20 题'),'month')
     check($('tbody tr').innerText.includes('90%'),'seven day accuracy')
     dialog.close()
    }
   }
   check(questionCount(state.days[day])===45&&state.days[day].right===40,'old 7-question saves')
   for(let mode of [3,6,7]){
    state.mode=mode;state.table=3
    for(let r=0;r<30;r++){
     const list=tapQuestions()
     check(new Set(list.map(q=>q.expr)).size===10,'unique small pool')
     for(let q of list){
      const [a,op,b,,v]=q.expr.replace('?',q.v).split(' ')
      check(q.opts.includes(q.v)&&({'×':a*b,'÷':a/b,'+':Number(a)+Number(b)})[op]===Number(v),'small pool arithmetic')
     }
    }
   }
   check(state.xp[4]===30,'boss reward')
   state.days={};delete state.trail;state.pet=8;state.mode=6;state.table=3;start()
   check(new Set(game.qs.map(q=>q.expr)).size===10,'unique questions')
   let wind=[]
   for(let i=0;i<10;i++){wind.push(specialMove().tap);let q=game.qs[i];answer(q.opts.indexOf(q.v))}
   check(questionCount(state.days[day])===10&&state.xp[8]===10,'regular round')
   return {sum,wind}
  }finally{window.setTimeout=original}
 })()`)
 assert.deepEqual(stats,{sum:3,wind:[4,4,9,4,4,9,4,4,9,4]})
 await p.reload()
 assert.deepEqual(await ev('[total(),state.xp[8],questionCount(state.days[date()])]'),[1,10,10])
 assert.deepEqual(errors,[])
 console.log('PASS 10 questions and stars, boss hearts and 1/2 shields, 10/15 XP, 320px layout, saved totals, mixed old/new day, wind attacks 3, 6 & 9')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
