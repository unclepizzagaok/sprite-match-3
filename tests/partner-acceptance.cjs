const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {pathToFileURL}=require('node:url'), {resolve}=require('node:path')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href)
 const result=await p.evaluate(()=>{
  const out=[],fail=[]
  function check(condition,label){if(!condition)fail.push(label)}
  const timer=window.setTimeout
  let advance
  // Capture only the displayed question's transition to inspect the actual board first.
  window.setTimeout=(fn,delay,...args)=>{
   if([790,930,560,960].includes(delay)){advance=fn;return 0}
   return timer(fn,delay,...args)
  }
  const begin=(id,link)=>{
   state.days={};state.mode=1
   home();book();dialog.querySelector('[onclick="choose('+id+')"]').click()
   ;(link?$('.actions .go'):$('.actions .choice')).click()
   check(game.id===id,'selection '+id)
  }
  const submit=(correct=true,elapsed=12000,wrong=1)=>{
   let g=game
   if(g.link){
    g.op='＋';g.board=[1,2,3,4,1,2,3,4,1,2,3,4,1,2,3,4];g.routes=[[0,1,2]];g.path=[];g.falls.fill(0);draw()
   }
   g.startMs=performance.now()-elapsed
   if(g.link)for(let i of correct?[0,1,2]:[2,1,0])$('.tiles').children[i].click()
   else{
    let q=g.qs[g.i],j=q.opts.indexOf(q.v)
    document.querySelectorAll('.fruit')[(j+(correct?0:wrong))%3].click()
   }
   const fx=$('.magic')?.dataset.skill
   const size=document.querySelectorAll(g.link?'.tile.vanish':'.fruit.pop i,.fruit i.vanish').length
   if(advance){let f=advance;advance=null;f()}
   return {fx,size}
  }
  try{
   for(let link of [false,true]){
    const mode=link?'link':'tap'
    state.water=0;begin(5,link)
    for(let e=0;e<=5;e++){
     state.water=e;$('.sparkCast').click()
     const options=[...dialog.querySelectorAll('.water')]
     check(options.length===4&&options.every((o,i)=>o.disabled===([0,1,2,5][i]>e)),mode+' unlock '+e)
     if(e<5){selectWater(3);check(!game.waterMove&&state.water===e,'locked ultimate')}
     dialog.close()
    }
    const sizes=[]
    for(let i=0;i<4;i++){
     let cost=[0,1,2,5][i];state.water=cost;game.chain=0
     $('.sparkCast').click();dialog.querySelectorAll('.water')[i].click()
     submit(false)
     check(state.water===cost&&game.waterMove===i,'incorrect answer should not spend energy')
     let {size,fx}=submit()
     sizes.push(size)
     check(size===(link?[4,7,12,16]:[4,6,8,9])[i]&&fx===rill.moves[i].name&&state.water===1&&game.waterMove===0,mode+' water '+i)
    }
    out.push([mode,'dragon',sizes])
    for(const [ms,delta] of [[2000,4],[7500,3],[12000,2]]){
     state.rage={points:0,combo:0,left:0};begin(6,link)
     const hit=submit(true,ms)
     check(hit.fx==='喷毒'&&state.rage.points===delta,mode+' turtle speed '+ms)
    }
    state.rage={points:0,combo:0,left:0};begin(6,link)
    giant();check(!state.rage.left,'early giant')
    submit(false);check(state.rage.points===0,'rage floor')
    const anger=[]
    for(let j=0;j<3;j++){submit();anger.push(state.rage.points)}
    check(anger.join()==='2,5,9','slow combo '+mode)
    submit(false);check(state.rage.points===8&&state.rage.combo===0,'miss reset '+mode)
    submit();check(state.rage.points===10,'rage cap')
    $('.energy').click();dialog.querySelector('.go').click()
    check(state.rage.points===0&&state.rage.left===2&&avatar(6)===moss.giant,'giant form')
    submit(false);check(state.rage.left===2,'miss during giant')
    for(let j=1;j>=0;j--){
     const hit=submit()
     check(hit.fx==='毒炮'&&hit.size===(link?16:9)&&state.rage.left===j&&!state.rage.points,'cannon '+j)
    }
    check(avatar(6)===moss.art&&submit().fx==='喷毒','return to spray')
    out.push([mode,'turtle',anger,'miss to 8, then 10, cannon x2, spray'])
    for(let id of [7,8]){
     const snakeMode=id===7
     begin(id,link)
     let sequence=[],counts=[]
     const count=()=>snakeMode?snake.power(game).scales:Number(puffball.power(game).shield)
     const full=snakeMode?2:1
     for(let j=0;j<10;j++){
      const special=snakeMode?j%4===3:j%3===2
      const name=roster[id].moves[Number(special)].name
      check($('.energy strong').textContent===name,'move shown '+mode+id+j)
      if(j===1||j===2||j===4){
       let left=count(),run=game.chain,right=game.right
       const first=submit(false)
       submit(false,12000,2)
       const protectedHit=left>0&&run>0
       check(game.chain===(protectedHit?run:0)&&count()===left-Number(protectedHit)&&game.right===right&&game.i===j,'protection '+mode+id+j)
       if(protectedHit)check(first.fx===(snakeMode?'护心鳞':'云盾'),'protection visual')
      }
      counts.push(count())
      const hit=submit()
      sequence.push(hit.fx)
      check(hit.fx===name,'hit '+mode+id+j)
      if(special)check(hit.size===(link?16:9),'ultimate size')
      if(!snakeMode&&special&&game)check(count()===1,'wind replenish')
     }
     const end=$('.result .energy').innerText.replace(/\s/g,'')
     check($('.result').innerText.includes('7/10'),'retry score '+id)
     $('.result button:last-child').click()
     const next=$('.energy').innerText.replace(/\s/g,'')
     check(count()===full&&game.i===0&&game.chain===0,'new round '+id)
     check(end===next,mode+' '+id+' result predicts different energy: '+end+' vs '+next)
     out.push([mode,id,sequence,counts,end,next])
    }
   }
  }finally{window.setTimeout=timer}
  return {out,fail}
 })
 console.log(JSON.stringify(result))
 assert.deepEqual(errors,[]);assert.deepEqual(result.fail,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
