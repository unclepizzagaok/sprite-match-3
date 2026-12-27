const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({hasTouch:true,reducedMotion:'reduce',offline:true,viewport:{width:320,height:568}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const ev=s=>p.evaluate(s)
 console.log(await ev(`(()=>{
 const check=(a,m)=>{if(!a)throw Error(m)}
 const day=date()
 let checked=0,skills=0
 for(let i=0;i<27;i++){
  state=parseSave(key,JSON.stringify({pet:6,mode:1,days:{[day]:{rounds:i,right:i}},xp:[1,4,7,0,0,0,9],rage:{combo:1,points:5,left:0}}))
  chainStart()
  check(game.board.length===(4+Math.floor(i%9/3))**2&&state.xp[6]===9&&state.rage.points===5&&total()===i,'old '+i)
 }
 state=freshPlayer()
 state.trail={start:0,base:0,seed:123,badges:{}}
 for(let i=0;i<60;i++){
  state.days[day]={rounds:i,right:0}
  chainStart()
  const n=4+Math.floor(i%30/10)
  check(game.board.length===n*n&&document.querySelectorAll('.tile').length===n*n&&getComputedStyle($('.tiles')).gridTemplateColumns.split(' ').length===n,'render '+i)
  check(game.enemy===(i%10===9?n-3:0),'boss '+i)
  start();check(game.qs.length===10&&document.querySelectorAll('.fruit').length===3,'tap changed')
 }
 for(let n of [4,5,6]){
  state.days[day]={rounds:(n-4)*10,right:0}
  chainStart()
  const idx=Array.from({length:n*n},(_,i)=>i)
  for(let last of idx){
   const x=last%n,y=Math.floor(last/n)
   const expected=[n,2*n-1,4*n-4,n*n,1+(x>0)+(x<n-1)+(y>0)+(y<n-1),n*n,2*n,n*n,4,n*n]
   ;[...rill.moves,...moss.moves,...snake.moves,...puffball.moves].forEach((m,k)=>{
    const a=m.link(last,game.board)
    check(new Set(a).size===expected[k]&&a.length===expected[k]&&a.includes(last)&&a.every(j=>idx.includes(j)),'skill '+m.name+' '+last)
    if(k===6)check(a.slice(1).every((j,i)=>near(j,a[i])),'snake fold')
    skills++
   })
   for(const name of ['row','cross','corners','diagonal','ring','sun','ocean']){
    game.effect=name
    const hit=new Set();effect(hit,last)
    for(let j of idx){
     const dx=Math.abs(x-j%n),dy=Math.abs(y-Math.floor(j/n))
     check(hit.has(j)===({row:!dy,cross:!dy||!dx,corners:[0,n-1,n*n-n,n*n-1].includes(j),diagonal:dx===dy,ring:Math.max(dx,dy)<=1,sun:!dx||!dy||dx===dy,ocean:true})[name],'mask '+name)
    }
   }
  }
  for(let m=0;m<9;m++){
   for(let limit of (m>5?[3,5,9]:m===3?[10]:m===4?[20,50,100]:[10,20,50,100])){
    state.mode=m;if(m>5)state.table=limit;else state.max=limit
    chainStart()
    for(let r=0;r<75;r++){
     const g=game
     check(g.board.length===n*n&&g.board.every(v=>Number.isInteger(v)&&v>=0&&v<=(m>5?limit*limit:limit)),'age/range')
     check(g.routes.length&&g.routes.some(a=>g.routes.some(b=>a.every(i=>!b.includes(i)))),'no two solutions')
     for(const route of g.routes){
      check(new Set(route).size===route.length&&route.length===(m===5?2:3),'distinct cells')
      check(route.slice(1).every((j,i)=>Math.abs(j%n-route[i]%n)+Math.abs(Math.floor(j/n)-Math.floor(route[i]/n))===1),'wrap')
      const [a,b,c]=route.map(i=>g.board[i])
      check(({'＋':a+b===c,'−':a-b===c,'×':a*b===c&&a<=limit&&b<=limit,'÷':b>0&&a/b===c&&c<=limit&&b<=limit,'＜':a<b,'＞':a>b})[g.op],'wrong solution')
      check(m!==3||c===10,'make ten')
      check(m!==4||(g.op==='＋'?a%10+b%10>=10:a%10<b%10),'carry')
     }
     checked++
     settle(r%4===0?idx:r%4===1?[0]:r%4===2?idx.filter(i=>i%n===n-1):g.routes[0])
    }
   }
  }
 }
 return {checked,skills}
 })()`))
 const cdp=await p.context().newCDPSession(p)
 for(const width of [320,360,390]){
  await p.setViewportSize({width,height:width===320?568:844})
  for(const n of [4,5,6]){
   await ev(`state.days[date()].rounds=${n-4}*10+9;state.mode=1;state.max=100;state.pet=5;state.water=0;home();chainStart();game.board.fill(100);game.board[0]=99;game.board[1]=1;game.path=[];game.op='＋';game.route=[0,1,${n+1}];game.falls.fill(0);draw()`)
   assert.ok(await ev("$('.formula').getBoundingClientRect().top>=0&&$('.tiles').getBoundingClientRect().bottom<=innerHeight+1"),'visible')
   const sizes=await ev(`(()=>{
   const tiles=[...document.querySelectorAll('.tile')]
   const dims=tiles.map(el=>el.getBoundingClientRect())
   return [Math.min(...dims.map(r=>r.width)),Math.min(...dims.map(r=>r.height)),parseFloat(getComputedStyle($('.tile b')).fontSize),document.documentElement.scrollWidth,
    tiles.every((el,i)=>el.querySelector('b').offsetWidth<=dims[i].width&&(!el.querySelector('small').textContent||el.querySelector('small').getBoundingClientRect().bottom<=el.querySelector('b').getBoundingClientRect().top+1))]
   })()`)
   console.log('phone',width,n,sizes)
   if(process.env.GRID_SHOTS)await p.screenshot({path:path.join(process.env.GRID_SHOTS,width+'-'+n+'.png'),fullPage:true})
   assert.ok(sizes[0]>=43.9&&sizes[1]>=43.9&&sizes[2]>=18&&sizes[3]<=width&&sizes[4])
   const pos=await ev("[...document.querySelectorAll('.tile')].map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})")
   if(width===360){
    for(const [i,j] of [0,1,n+1].entries()){
     const [x,y]=pos[j]
     await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   }else for(let j of [0,1,n+1])await p.touchscreen.tap(...pos[j])
   await p.waitForFunction(()=>!busy&&game.i===1,null,{timeout:5000})
   assert.equal(await ev("game.clear.length"),n+2)
  }
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
