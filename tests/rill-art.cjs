const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
;(async()=>{
 const root=path.resolve(__dirname,'..')
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
 const png=fs.readFileSync(path.join(root,'assets/rill.png'))
 assert.equal(html.split(png.toString('base64')).length,2)
 assert.ok(!html.includes(fs.readFileSync(path.join(root,'previews/rill-original.png')).toString('base64')))
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(path.join(root,'index.html')).href)
 await p.evaluate(()=>{choose(5)})
 async function check(selector){
  const found=await p.evaluate(async selector=>{
   const img=[...document.querySelectorAll(selector)].find(el=>el.src===rill.art)
   if(!img)return false
   await img.decode()
   return img.naturalWidth>0&&avatar(5)===rill.art
  },selector)
  assert.ok(found,selector)
 }
 await check('.hero img')
 if(process.env.RILL_SHOTS)await p.screenshot({path:path.join(process.env.RILL_SHOTS,'rill-home.png')})
 await p.evaluate(()=>book())
 await check('dialog [data-id="5"]')
 await p.evaluate(()=>{dialog.close();chainStart()})
 await check('.energy img')
 await p.evaluate(()=>{home();start()})
 await check('.energy img')
 await p.evaluate(()=>guide(1))
 await p.click('[data-group="2"]')
 for(let i=0;i<4;i++){
  await p.click('[data-move="'+i+'"]')
  await check('.sdStage img')
 }
 assert.deepEqual(errors,[])
 console.log('PASS 涟电龙新图单次内嵌、旧图排除、首页、图鉴、两种玩法与四招演示')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
