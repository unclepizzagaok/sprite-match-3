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
  assert.ok(requests.every(n=>/^(index.html|assets\/(game|logo|meadow|forest|puffball|pet1)\.)/.test(n)),requests.join(','))
  const size=requests.reduce((s,f)=>s+zlib.gzipSync(fs.readFileSync(path.join(root,f))).length,0)
  console.log('Initial requests',requests.length,'gzip estimate',size)
  assert.ok(size<600000)
  const n=requests.length
  await p.reload();await p.waitForSelector('.stageMap')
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
  await slow.click('.actions .choice',{timeout:7000})
  assert.equal(await slow.locator('.fruit').count(),3)
  release()
  await slow.waitForLoadState('load')
  await slow.route('**/*.js',r=>r.abort())
  await slow.reload()
  await slow.waitForSelector('.bootError .errorText')
  console.log('PASS warm cache, image/voice decoding, actor, delayed images, script failure, link/tap')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
