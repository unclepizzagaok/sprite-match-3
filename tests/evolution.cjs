const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
p.setDefaultTimeout(30000)
await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
const ev=s=>p.evaluate(s),click=s=>p.locator(s).first().click()
const shot=async n=>{await p.waitForTimeout(200);await p.screenshot({path:require('path').join(__dirname,'..',n+'.png')})}
await click('nav button[onclick*=book]');await shot('team')
await click('.dexViews button:last-child');await click('.family button:nth-child(2)')
await ev('choose(1)');assert.equal(await ev('state.pet'),8)
await click('.familyTabs button');await shot('growth-mobile')
await click('.form:last-child .formArt');assert.ok(await ev("$('.inspect').src===tiers[2].art[0]"))
assert.match(await p.innerText('dialog h2'),/星月狐/)
await click('dialog .go');await click('.close')
await p.setViewportSize({width:1250,height:900})
for(let i=0;i<3;i++){
 const namesByStage=[['月角狐','弦月狐','星月狐'],['赤羽雀','焰翎雀','烈阳雀'],['星潮龙','海翼龙','沧澜龙']][i]
 for(let n=0;n<3;n++){
  await ev('state.days={[date()]:{rounds:6,right:28,skills:{}}};state.xp['+i+']='+10*n+';state.pet='+i+';save()')
  if(n===0)await p.reload();else await ev('bootPlayer();home()')
  assert.deepEqual(await ev('[total(),state.pet,state.legacyPartner,state.xp['+i+']]'),[6,8,i,10*n])
  await ev('book(true)')
  const entry=p.locator('.family button').nth(i)
  assert.ok((await entry.innerText()).includes(namesByStage[n]))
  await entry.click()
  assert.equal(await ev("document.querySelectorAll('.formArt img')["+n+"].src===tiers["+n+"].art["+i+"]"),true)
  assert.equal(await p.locator('article.form .badge').count(),3)
  if(n===2)await shot('growth-'+i)
  await click('.lineage .go')
  assert.equal(await ev('state.pet'),8)
  await click('.close')
 }
}
assert.deepEqual(errors,[]);console.log('PASS legacy guardian data, 9 gallery forms and player restriction');await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
