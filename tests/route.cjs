const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:360,height:750},reducedMotion:'reduce'})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 for(const link of [false,true]){
  const data=await p.evaluate(link=>{
   const timer=window.setTimeout
   window.setTimeout=(f,t,...args)=>[560,790,960].includes(t)?f():timer(f,t,...args)
   try{
    state=freshPlayer();state.mode=1;state.pet=8
    const bosses=[],surprises=[],shields=[],xp=[]
    for(let n=0;n<30;n++){
     if(link)chainStart();else start()
     if(game.station!==n)throw Error('route jump '+n)
     if(game.enemy)bosses.push([n+1,guardian(game.enemy).name])
     const before=state.xp[8]
     for(let j=0;j<10;j++){
      if($('.result')){
       shields.push([n+1,j])
       const [a,,b]=$('.math').innerText.split(' ')
       const opts=[...stage.querySelectorAll('.choice')]
       opts.find(el=>Number(el.innerText)!==Number(a)+Number(b)).click()
       opts.find(el=>Number(el.innerText)===Number(a)+Number(b)).click()
      }
      if($('.surprise')&&!surprises.includes(n+1)){
       surprises.push(n+1)
       $('.surprise').click()
       $('#later').click()
      }
      if(game.i!==j)throw Error('wrong star count')
      if(link)game.routes[0].forEach(touchCell)
      else{const q=game.qs[j];answer(q.opts.indexOf(q.v))}
     }
     if(game||total()!==n+1||!$('.result'))throw Error('finish')
     xp.push(state.xp[8]-before)
     if(n===1||n===4){atlas();$('.reward').click();dialog.close()}
    }
    const d=state.days[date()]
    return {bosses,shields,surprises,xp,q:d.questions,earned:d.earned,chests:state.chests,right:d.right,rounds:d.scoredRounds.length,pos:position(),area:area()}
   }finally{window.setTimeout=timer}
  },link)
  console.log(link?'link':'tap',JSON.stringify(data))
  assert.deepEqual(data.bosses,[[10,'赤羽雀'],[20,'星潮龙'],[30,'月角狐']])
  assert.deepEqual(data.shields,[[10,2],[20,2],[20,4],[30,2]])
  assert.deepEqual(data.xp,Array.from({length:30},(_,i)=>i%10===9?15:10))
  assert.deepEqual([data.q,data.right,data.earned,data.rounds,data.pos,data.area,data.chests],[300,300,315,30,30,'月影湖畔',[true,true]])
  assert.equal(data.surprises.length,9)
  assert.ok(data.surprises.every(n=>n%10))
 }
 await p.reload()
 assert.equal(await p.evaluate(()=>position()),30)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
