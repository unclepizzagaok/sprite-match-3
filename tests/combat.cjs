const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
 try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:320,height:640}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const result=await p.evaluate(()=>{
  const check=(test,msg)=>{if(!test)throw Error(msg)}
  const timer=window.setTimeout
  window.setTimeout=(fn,t)=>[440,560,650,790,930,960].includes(t)?fn():0
  const setup=(station,link,i=3)=>{
   state=freshPlayer();state.mode=1;state.pet=4;state.days[date()]={rounds:station,right:5,questions:station*10,skills:{},scoredRounds:[{points:123}]}
   state.trail={base:station,start:station,seed:1,badges:{}}
   busy=false
   if(link){chainStart();game.i=i;settle();draw()}else{start();game.i=i;play()}
   return game
  }
  let checked=0
  try{
   for(const link of [true,false]){
    for(const station of [9,19,29]){
     const g=setup(station,link)
     check(g.hp===6&&$('.lifeBar').getAttribute('aria-valuenow')==='6','初始血量')
     check(document.documentElement.scrollWidth<=320,'窄屏溢出')
     const sig=()=>JSON.stringify([g.link?g.board:g.qs[g.i].opts,...g.fog,...g.mines])
     const initial=sig()
     if(link)draw();else play()
     check(sig()===initial,'重绘重复施法')
     if(station===19){
      const j=[...g.fog][0]
      check(g.fog.size===(link?4:1)&&$('.fogged').disabled,'部分迷雾')
      if(link)touchCell(j);else answer(j)
      check(!g.path?.length&&g.i===3&&g.hp===6,'误触迷雾')
      if(link)g.routes[0].forEach(touchCell);else answer(g.qs[3].opts.indexOf(g.qs[3].v))
      check(g.i===4&&!g.fog.size&&!$('.fogged'),'答对解除')
     }
     if(station===29){
      const j=[...g.mines][0]
      check(g.mines.size===(link?2:1),'炸弹数量')
      if(link)touchCell(j);else{answer(j);answer(j)}
      check(g.hp===5&&g.i===3&&!g.mines.has(j)&&g.points===0&&$('.lifeBar').getAttribute('aria-valuenow')==='5','爆炸只扣一次')
      if(link){g.armed=2;g.routes[0].forEach(touchCell);check(g.clears[3]===36&&g.hp===5,'电系全屏不误伤')}
     }
     checked++
    }
    const g=setup(29,link,0)
    if(link){
     charge(0);const q=g.charges[0];unlock(0,(q.opts.indexOf(q.v)+1)%3);dialog.close()
     check(g.hp===6&&g.used[0]==='failed','道具不扣血')
     const wrong=boardGrid().triples.find(r=>!valid(r.map(i=>g.board[i]),g.op))
     wrong.forEach(touchCell)
     check(g.hp===5&&g.i===0,'连错扣血')
     const before=JSON.stringify([state.days,state.xp,position(),pointsTotal()])
     for(let i=0;i<5;i++)wrong.forEach(touchCell)
     check(!game&&g.hp===0&&!busy&&$('.result').textContent.includes('挑战结束'),'归零')
     check(before===JSON.stringify([state.days,state.xp,position(),pointsTotal()]),'失败改变进度')
    }else{
     const q=g.qs[0],bad=q.opts.findIndex(v=>v!==q.v)
     answer(bad);answer(bad);check(g.hp===5,'点选重复扣血')
     for(let j=0;j<2;j++)answer(g.qs[j].opts.indexOf(g.qs[j].v))
     const [a,,b]=$('.math').innerText.split(' ')
     const wrong=[...stage.querySelectorAll('.choice')].find(el=>Number(el.innerText)!==Number(a)+Number(b))
     wrong.click();wrong.click();check(g.hp===4&&$('.lifeBar .live'),'护盾答错')
     const correct=[...stage.querySelectorAll('.choice')].find(el=>Number(el.innerText)===Number(a)+Number(b))
     correct.click()
     for(let i=2;i<=3;i++){
      const item=g.qs[i]
      item.opts.forEach((v,j)=>{if(v!==item.v)answer(j)})
      if(i===2)answer(item.opts.indexOf(item.v))
     }
     check(!game&&g.hp===0&&g.lost&&position()===29&&pointsTotal()===123&&state.xp[4]===0,'点选归零保留旧积分')
    }
   }
   const normal=setup(5,false,0)
   answer(normal.qs[0].opts.findIndex(v=>v!==normal.qs[0].v))
   check(!$('.lifeLine')&&normal.hp==null,'普通关')
   return checked
  }finally{window.setTimeout=timer}
 })
 assert.equal(result,6)
 if(process.env.COMBAT_SHOTS)for(const n of [9,19,29])for(const link of [true,false]){
  await p.evaluate(({n,link})=>{
   home();state=freshPlayer();state.mode=1
   state.days[date()]={rounds:n,questions:n*10,right:n*10,skills:{}}
   state.trail={base:n,start:n,seed:1,badges:{}}
   const timer=window.setTimeout
   window.setTimeout=(f,t,...args)=>[560,790,960].includes(t)?f():timer(f,t,...args)
   try{
    if(link)chainStart();else start()
    for(let i=0;i<3;i++){
     if($('.result')){
      const [a,,b]=$('.math').innerText.split(' ')
      ;[...stage.querySelectorAll('.choice')].find(el=>Number(el.innerText)===Number(a)+Number(b)).click()
     }
     if(link)game.routes[0].forEach(touchCell)
     else answer(game.qs[i].opts.indexOf(game.qs[i].v))
    }
    if(game.i!==3||!game.attack)throw Error('首领示例进度')
   }finally{window.setTimeout=timer}
  },{n,link})
  await p.waitForTimeout(350)
  await p.screenshot({path:path.resolve(process.env.COMBAT_SHOTS,(n+1)+(link?'-link':'-tap')+'.png'),fullPage:true})
 }
 assert.deepEqual(errors,[])
 console.log('PASS 三首领双玩法、重绘、迷雾、踩雷、全屏、道具、错题、护盾、归零不结算、普通关')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
