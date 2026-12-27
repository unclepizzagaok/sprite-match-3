const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await b.newPage({offline:true,viewport:{width:390,height:844}})
const errors=[];p.on('pageerror',e=>errors.push(e.message))
const ev=s=>p.evaluate(s),click=s=>p.locator(s).first().click()
const shot=async n=>{await p.waitForTimeout(220);await p.screenshot({path:path.resolve(__dirname,'../'+n+'.png'),fullPage:true})}
await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
assert.equal(await ev('state.pet'),8)
await shot('mobile')
await click('[data-subject=en]');await shot('english')
assert.ok(await ev("$('#mathPanel').hidden&&document.querySelectorAll('#enPanel [data-kind]').length===2&&!game&&!total()"))
await click('[data-subject=math]')
await p.click('#moreButton');await click('nav button[onclick*=guide]');await shot('manual')
await p.locator('.chapters button').nth(1).click();await shot('manual-skills')
assert.equal(await ev("document.querySelectorAll('.demoGrid.cannon .lit').length"),16)
await click('.close')
await click('nav button[onclick*=book]');await shot('team')
await click('[onclick="choose(6)"]')
await click('.go')
let same=await ev('JSON.stringify(state)')
await click('.sparkCast');await shot('turtle-demo')
assert.ok(await ev("$('.reel').getAnimations({subtree:true}).length>=20"))
await click('.close')
assert.equal(await ev('JSON.stringify(state)'),same)
await ev("state.rage.points=10;updatePower(6)")
await click('.energy')
assert.equal(await ev("$('dialog .go').click();$('.magic').dataset.skill"),'巨化')
await shot('giant-effect')
assert.deepEqual(await ev("game.routes[0].forEach(touchCell);[$('.magic').dataset.skill,$('.skillBurst').innerText.includes('毒炮'),game.score]"),['毒炮',true,16])
await shot('cannon-effect')
await p.waitForFunction(()=>!busy)
for(let i of [0,1]){
 await click('[data-item="'+i+'"]')
 let j=await ev('game.charges['+i+'].opts.indexOf(game.charges['+i+'].v)')
 assert.equal(await ev("document.querySelectorAll('dialog .choice')["+j+"].click();$('.magic').dataset.skill"),['星盘','雷锤'][i])
 await shot('tool-'+i)
}
assert.ok(await ev("game.routes[0].forEach(touchCell);$('.skillBurst').innerText.includes('雷锤')"))
await p.waitForFunction(()=>!busy)
await ev('home();book()');await click('[onclick="choose(4)"]');await shot('mouse-home')
await ev('atlas()');await shot('atlas')
for(let i=0;i<3;i++){await p.locator('.islands button').nth(i).click();await shot('zone-'+i)}
await click('.close')
const route=await ev(`(()=>{
const timer=window.setTimeout
window.setTimeout=(f,t,...args)=>[560,790,960].includes(t)?f():timer(f,t,...args)
try{
 state.days={};delete state.trail;state.xp.fill(0);state.mode=1;state.pet=8;let results=[]
 for(let n=0;n<30;n++){
  if(n%2)chainStart();else start()
  let enemy=game.enemy,shields=0
  for(let j=0;j<10;j++){
   if($('.result')){
    shields++
    let [a,,b]=$('.math').innerText.split(' ')
    ;[...stage.querySelectorAll('.choice')].find(el=>Number(el.innerText)===+a + +b).click()
   }
   if(game.link)game.routes[0].forEach(touchCell)
   else{let q=game.qs[j];answer(q.opts.indexOf(q.v))}
  }
  if(game||total()!==n+1)throw Error('bad round')
  if(enemy)results.push([total(),$('.result h2').innerText,shields])
 }
 return [results,state.xp[8],area(),state.xp.slice(0,3)]
}finally{window.setTimeout=timer}
})()`)
assert.deepEqual(route,[[[10,'击败了赤羽雀',1],[20,'击败了星潮龙',2],[30,'击败了月角狐',1]],315,'月影湖畔',[0,0,0]])
await p.setViewportSize({width:1280,height:820});await ev('home()');await shot('isle')
await p.setViewportSize({width:320,height:640})
for(let expr of ['home()','guide()','guide(1)','atlas()','atlas(1)','atlas(2)','book()','family(1)','powerInfo(6)']){
 await ev(expr)
 assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth&&(!dialog.open||dialog.scrollWidth<=dialog.clientWidth+1)"),expr)
}
assert.deepEqual(errors,[]);console.log('PASS',route)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
