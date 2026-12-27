const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
const url=require('node:url').pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 const errors=[]
 try{
 const p=await b.newPage({viewport:{width:360,height:600},hasTouch:true,offline:true,reducedMotion:'reduce'})
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url)
 const cdp=await p.context().newCDPSession(p)
 const ev=s=>p.evaluate(s)
 const initial=await ev('JSON.stringify(localStorage)')
 // Use a real long home page so scrolling behind the atlas is observable even on tall screens.
 await ev("subject('en');document.querySelector('#enPanel details').open=true")
 const sample=()=>ev(`(()=>{
  const d=document.querySelector('dialog'),r=d.getBoundingClientRect()
  return [scrollY,d.scrollTop,d.scrollHeight-d.clientHeight,Math.round(r.top),Math.round(document.querySelector('main').getBoundingClientRect().top)]
 })()`)
 const swipe=async(x,y,dy)=>{
  const touch=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
  await touch('touchStart',y)
  for(let k=1;k<=9;k++)await touch('touchMove',y-dy*k/9)
  await p.waitForTimeout(130)
  await touch('touchEnd',0)
 }
 for(const [width,height] of [[360,600],[320,480],[390,640],[390,844]]){
  await p.setViewportSize({width,height})
  for(const method of ['wheel','touch']){
   const move=async(down,outside=false)=>{
    const x=outside?3:Math.floor(width*.5),y=Math.floor(height*(down ? .69 : .31))
    if(method==='wheel'){await p.mouse.move(x,y);await p.mouse.wheel(0,down?150:-150)}
    else await swipe(x,y,down?150:-150)
    await p.waitForTimeout(220)
   }
   await ev('window.scrollTo(0,0)')
   await p.click('nav button[onclick*=book]')
   assert.ok(await ev("dialog.scrollHeight<=dialog.clientHeight+1&&dialog.querySelectorAll('.dexInfo').length===5"))
   await p.click('.dexViews button:last-child')
   await p.click('.family button:first-child')
   await p.waitForTimeout(150)
   const results={}
   const probe=async(label,top,down,out=false)=>{
    await ev('dialog.scrollTop='+top)
    await p.waitForTimeout(120)
    const start=await sample()
    await move(down,out)
    // Wheel delivery can lag one compositor frame on a busy host.
    if(label==='inside'&&start[2]>0)await p.waitForFunction(y=>dialog.scrollTop>y,start[1],{timeout:3500})
    const end=await sample()
    results[label]=[start,end]
    if(start[0]!==end[0]||start[4]!==end[4])errors.push([width,method,label,'background moved',start,end])
    if(label==='inside'&&start[2]>0&&end[1]<=start[1])errors.push([width,method,'inside did not scroll',start,end])
    if((out||label==='top'||label==='bottom')&&start[1]!==end[1])errors.push([width,method,label,'escaped',start,end])
   }
   await probe('inside',0,true)
   for(let attempt=0;attempt<10;attempt++){
    const [y,top,max]=await sample()
    if(y!==0)errors.push([width,method,'leak during gesture'])
    if(top>=max-1)break
    await move(true)
   }
   const [,endTop,endMax]=await sample()
   if(endTop<endMax-1)errors.push([width,method,'bottom not reached'])
   await probe('bottom',9999,true)
   const seen=await ev("dialog.querySelector('.lineage .go').getBoundingClientRect().bottom<=dialog.getBoundingClientRect().bottom+1")
   if(!seen)errors.push([width,method,'last action not visible'])
   await probe('outside',9999,true,true)
   await probe('top',0,false)
   console.log(width,method,JSON.stringify(results))
   await p.keyboard.press('Escape')
   await p.waitForTimeout(130)
   await ev('window.scrollTo(0,0)')
   await move(true)
   if(!await ev('scrollY'))await move(true)
   const scroll=await ev('scrollY')
   if(!scroll&&await ev('document.documentElement.scrollHeight>innerHeight'))errors.push([width,method,'scroll not restored'])
   // Open from partway down the page. Test both scroll directions with room behind the modal.
   const saved=await ev('window.scrollTo(0,Math.min(80,document.documentElement.scrollHeight-innerHeight));scrollY')
   await ev('family(0)')
   await probe('top',0,false)
   await probe('outside',0,false,true)
   await probe('bottom',9999,true)
   await move(false)
   if(endMax>0&&(await sample())[1]>=endMax)errors.push([width,method,'cannot reverse'])
   await p.keyboard.press('Escape')
   await p.waitForTimeout(150)
   if(await ev('scrollY')!==saved)errors.push([width,method,'close changed scroll offset'])
   await ev('scrollTo(0,0)')
  }
  await p.click('nav button[onclick*=book]')
  await p.click('.dexViews button:last-child')
  await p.click('.family button:first-child')
  await p.click('.formArt')
  assert.equal(await ev("getComputedStyle(document.documentElement).overflowY"),'hidden')
  await p.click('dialog .close')
  assert.notEqual(await ev("getComputedStyle(document.documentElement).overflowY"),'hidden')
  await p.click('#moreButton');await p.click('nav button[onclick*=calendar]')
  assert.notEqual(await ev("getComputedStyle(document.documentElement).overflowY"),'hidden')
  await p.keyboard.press('Escape')
 }
 assert.equal(await ev('JSON.stringify(localStorage)'),initial)
 console.log('errors',JSON.stringify(errors))
 assert.equal(errors.length,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
