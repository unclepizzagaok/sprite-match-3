// Run after npm run build. Only serve the isolated public directory on loopback.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),zlib=require('node:zlib')
const root=path.resolve(__dirname,'../public')
const requests=[]
const server=http.createServer((req,res)=>{
 const file=req.url==='/'?'index.html':req.url.slice(1)
 if(!/^(index\.html|assets\/[\w.-]+)$/.test(file)||!fs.existsSync(path.join(root,file))){
  res.writeHead(404);res.end();return
 }
 requests.push(file)
 res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',mp3:'audio/mpeg',webp:'image/webp',svg:'image/svg+xml'})[file.split('.').at(-1)])
 res.setHeader('Cache-Control',file==='index.html'?'no-cache':'public,max-age=31536000,immutable')
 res.end(fs.readFileSync(path.join(root,file)))
})
;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url='http://127.0.0.1:'+server.address().port+'/'
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
  const p=await b.newPage({viewport:{width:1280,height:810}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const ev=s=>p.evaluate(s)
  await p.goto(url)
  await p.waitForSelector('.actions .go')
  await p.waitForSelector('#atmosphere',{state:'attached'})
  assert.ok(requests.every(n=>/^(index.html|assets\/(features|backdrop|logo|meadow|forest|puffball|pet1)\.)/.test(n)),requests.join(','))
  const size=requests.reduce((s,f)=>s+zlib.gzipSync(fs.readFileSync(path.join(root,f))).length,0)
  console.log('Initial requests',requests.length,'gzip estimate',size)
  assert.ok(size<600000)
  const n=requests.length
  await p.reload();await p.waitForSelector('.stageMap')
  await p.waitForSelector('#atmosphere',{state:'attached'})
  assert.deepEqual(requests.slice(n),['index.html'])
  await p.click('.actions .go');assert.equal(await p.locator('.tile').count(),16)
  await ev('home();book()')
  await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())))
  const variants=await ev(`(async()=>{
   const all=[mouseArt,...skins,...tiers.flatMap(t=>t.art),...Object.values(roster).map(c=>c.art),moss.giant,...zones.map(z=>z.sky)]
   for(const url of all){const img=new Image();img.src=url;await img.decode();if(!img.naturalWidth)throw Error(url)}
   return all.length
  })()`)
  assert.equal(variants,21)
  await ev('dialog.close();choose(4);chainStart()')
  await p.waitForSelector('.mouseActor[data-phase=idle]')
  await ev('home();subject("en");start("listen")')
  await p.waitForFunction(()=>speaking&&speaking.currentTime>0)
  assert.equal(await ev(`(async()=>{
   stopClip()
   const ctx=new OfflineAudioContext(1,24000,24000)
   for(const src of Object.values(clips)){
    const bytes=await (await fetch(src)).arrayBuffer()
    if((await ctx.decodeAudioData(bytes)).duration<.2)throw Error(src)
   }
   return Object.keys(clips).length
  })()`),30)
  await ev('home();start("tone")')
  await p.waitForFunction(()=>speaking&&speaking.currentTime>0)
  assert.deepEqual(errors,[])
  const slow=await b.newPage({viewport:{width:390,height:844}})
  let release
  const blocked=new Promise(r=>{release=r})
  await slow.route('**/*.webp',async r=>{await blocked;await r.continue()})
  await slow.goto(url,{waitUntil:'domcontentloaded'})
  await slow.route('**/*.js',r=>r.abort())
  await slow.click('.actions .choice',{timeout:7000})
  assert.equal(await slow.locator('.fruit').count(),3)
  release()
  await slow.waitForLoadState('load')
  await slow.reload()
  await slow.click('.bookKey')
  await slow.waitForFunction(()=>document.querySelector('.pendingPanel')?.textContent.includes('再试'))
  await slow.click('dialog .close')
  await slow.click('.actions .go')
  await slow.waitForSelector('.tiles')
  assert.ok(await slow.evaluate(()=>game.link&&game.routes.length>0))
  await slow.unroute('**/*.js')
  await slow.click('.bookKey')
  await slow.waitForSelector('.dexInfo')
  await slow.click('dialog .close')
  await slow.evaluate(()=>{home();atlas()})
  assert.ok(await slow.evaluate(()=>getComputedStyle(document.querySelector('.voyage')).backgroundImage.includes('forest.')))
  await slow.click('dialog .close')
  await slow.evaluate(()=>{choose(4);switchPanel()})
  await slow.click('[data-view="demo"]')
  await slow.waitForSelector('.sdGrid')
  await slow.click('dialog .close')
  const limited=await b.newPage({viewport:{width:390,height:844}})
  await limited.route('**/*.js',r=>r.abort())
  await limited.goto(url)
  await limited.evaluate(async()=>{
   const id='isle-v1',salt=base64(crypto.getRandomValues(new Uint8Array(16)))
   const auth={method:'PBKDF2-SHA256',rounds:iterations,salt,digest:await passwordProof(crypto.randomUUID(),salt)}
   localStorage.setItem(id+':family',JSON.stringify({enabled:true,rounds:1,duration:15,rest:5,quiet:false,from:'21:00',to:'07:00',auth}))
   localStorage.setItem(id,JSON.stringify({...state,days:{[date()]:{rounds:1,right:9,questions:10,skills:{}}}}))
  })
  await limited.reload()
  await limited.click('.actions .choice')
  await limited.waitForSelector('.familyRest')
  assert.equal(await limited.locator('.fruit').count(),0)
  console.log('PASS warm cache, image/voice decoding, actor, delayed images, script failure, link/tap')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
