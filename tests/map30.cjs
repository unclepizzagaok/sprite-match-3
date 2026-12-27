const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 const ev=s=>p.evaluate(s),shot=async n=>{await p.waitForTimeout(130);await p.screenshot({path:path.resolve(__dirname,'../'+n+'.png'),fullPage:true})}
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const audit=await ev(`(()=>{
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 const old=['月影湖畔','流萤林','赤羽峰','落星谷','珊瑚湾','潮汐殿','云梯谷','银月桥','月角圣坛']
 for(let i=0;i<45;i++){
  const raw=JSON.stringify({pet:5,water:3,days:{[date()]:{rounds:i,questions:i*10,right:7*i,earned:10*i,skills:{},scoredRounds:[{points:395}]}},xp:[2,3,4,5,6,7,8,9,10],chests:[true,false]})
  state=parseSave(key,raw)
  const before=JSON.stringify(state)
  check(area()===old[i%9]&&Math.floor(position()/30)===Math.floor(i/9),'migration '+i)
  check(boss()===(i%3===2?Math.floor(i%9/3)+1:0),'pending boss '+i)
  initTrail()
  const {trail,...kept}=state
  check(JSON.stringify(kept)===before&&pointsTotal()===395,'old records')
  check(position()===oldPosition(i),'new position')
 }
 state=freshPlayer();initTrail()
 const rolls=new Set()
 for(let seed=0;seed<100;seed++){
  state.trail.seed=seed*71291
  for(let z=0;z<6;z++){
   const events=Array.from({length:10},(_,n)=>encounterAt(z*10+n)).filter(Boolean)
   check(events.length===3&&new Set(events.map(e=>e.kind)).size===3,'event variety')
   check(events.every((e,i)=>!boss(e.n)&&Math.floor(e.n%10/3)===i&&e.after>=2&&e.after<=6),'locations')
   rolls.add(events.map(e=>e.n%10).join())
  }
 }
 check(rolls.size>15,'random distribution')
 state=freshPlayer();initTrail();home()
 return [rolls.size,state.trail.seed]
 })()`)
 console.log('45 legacy positions, 600 maps, distinct patterns and seed',audit)
 for(let i=0;i<3;i++){
  await ev('atlas('+i+')')
  assert.equal(await p.locator('.port').count(),10)
  await p.locator('.port').nth(9).click()
  assert.ok((await p.innerText('.bossLesson')).includes(['赤羽雀','星潮龙','月角狐'][i]))
  await p.click('.backAtlas')
  await shot('zone-'+i)
 }
 await ev('dialog.close()')
 let n=await ev('Array.from({length:9},(_,i)=>i).find(i=>encounterAt(i))')
 await ev("state.days[date()]={rounds:"+n+",right:0,skills:{}};save();home();chainStart()")
 const pre=await ev("JSON.stringify([encounterAt(position()).title,encounterAt(position()).after])")
 await p.reload()
 assert.equal(await ev("JSON.stringify([encounterAt(position()).title,encounterAt(position()).after])"),pre)
 for(let zone=0;zone<3;zone++){
  await ev(`state.days[date()].rounds=${zone}*10;while(!encounterAt(position())||encounterAt(position()).kind!==${zone})state.days[date()].rounds++;home();${zone===1?'start()':'chainStart()'}`)
  assert.equal(await p.locator('.surprise').count(),0)
  await ev('game.i=encounterAt(position()).after;game.link?draw():play()')
  if(zone===0)await shot('encounter-invite')
  await p.click('.surprise')
  await shot('encounter-'+zone)
  await p.click('#later')
  await p.click('.surprise')
  const before=await ev('JSON.stringify([game.i,game.score,game.points,game.right,game.chain,state.xp,state.days,state.water,state.rage])')
  await ev(`(()=>{
   let guard=0
   while($('.mini')&&guard++<6){
    const target=$('.miniLine span:not(.collected)').innerText
    const tiles=[...dialog.querySelectorAll('.miniField button:enabled')]
    const good=el=>el.innerText.replace(/\\s/g,'').includes(target)
    tiles.find(x=>!good(x))?.click()
    tiles.find(good).click()
   }
  })()`)
  assert.ok(await ev('!!$("#backTrip")'))
  await p.click('#backTrip')
  assert.equal(await ev('JSON.stringify([game.i,game.score,game.points,game.right,game.chain,state.xp,state.days,state.water,state.rage])'),before)
  await p.click('.surprise');await p.click('#backTrip')
  assert.equal(await ev('Object.keys(state.trail.badges).length'),zone+1)
 }
 await p.reload();assert.equal(await ev('Object.keys(state.trail.badges).length'),3)
 assert.deepEqual(errors,[])
 console.log('PASS stable random slots, skip, 3 minigames, no duplicate rewards or side effects')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
