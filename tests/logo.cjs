const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce'})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 assert.equal(await p.title(),'精灵消消乐')
 assert.equal(await p.getByRole('heading',{name:'精灵消消乐',exact:true}).count(),1)
 await p.evaluate(()=>document.querySelector('.gameBrand img').decode())
 for(const width of [320,370,375,390,430,680,780,781,820,1024,1031,1280]){
  await p.setViewportSize({width,height:844})
  const metrics=await p.evaluate(()=>{
   const img=document.querySelector('.gameBrand img'),rect=img.getBoundingClientRect(),nav=document.querySelector('nav').getBoundingClientRect()
   const bar=document.querySelector('#playerBar').getBoundingClientRect()
   return [img.naturalWidth,rect.width,rect.height,document.documentElement.scrollWidth,nav.top<rect.bottom&&nav.left>=rect.right,bar.top>=rect.bottom||bar.left>=rect.right]
  })
  console.log(width,metrics)
  if(process.env.LOGO_SHOTS&&[320,390,1280].includes(width))await p.screenshot({path:path.resolve(process.env.LOGO_SHOTS,width+'.png')})
  assert.ok(metrics[0]===2172&&metrics[1]>=120&&Math.abs(metrics[1]-3*metrics[2])<1&&metrics[3]<=width&&metrics[4]&&metrics[5])
 }
 await p.click('nav button[onclick*=book]');await p.click('dialog .close')
 await p.click('.actions .go')
 assert.ok(await p.locator('.tiles').isVisible())
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
