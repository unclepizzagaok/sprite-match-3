const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const ev=s=>p.evaluate(s)
 const shot=async n=>{await p.evaluate(()=>Promise.all([...document.images].map(el=>el.decode())));await p.screenshot({path:path.join(__dirname,'..',n+'.png'),fullPage:true})}
 await ev('choose(4)');await shot('mouse-home')
 await ev('book()');await shot('team')
 await ev('dialog.close()')
 for(const i of [2,0,1]){
  await ev('state.spark.energy=3;updatePower(4);switchPanel();changeType('+i+')')
  await p.waitForSelector('.typeScene',{state:'detached'})
  assert.ok(await ev("$('.hero img').src===skins["+i+"]&&$('.mouseMeter img').src===skins["+i+"]"))
  await shot(['fire','water','electric'][i])
 }
 await p.setViewportSize({width:1180,height:890})
 const result=await ev(`(async()=>{
  const list=[mouseArt,...skins,...tiers.flatMap(t=>t.art)]
  await Promise.all(list.map(async src=>{const img=new Image();img.src=src;await img.decode();if(img.naturalWidth<450)throw Error('invalid portrait')}))
  return new Set(list).size
 })()`)
 assert.equal(result,13)
 await ev(`document.body.innerHTML='<style>body:after{background:#071a32}h2{text-align:center;padding:18px;margin:0}article{display:flex;gap:14px;margin:0 20px 12px}figure{flex:1;margin:0;text-align:center;background:#041939;padding:10px;border-radius:22px;border:1px solid #507995}figure img{display:block;width:100%;height:207px;object-fit:contain;margin-bottom:6px}figcaption{font-size:18px;color:#ffe7aa}</style><h2>精灵消消乐 · 出战伙伴</h2>'`)
 await p.evaluate(()=>{
  window.artRow=list=>{let el=document.createElement('article');el.innerHTML=list.map(([src,title])=>'<figure><img src="'+src+'"><figcaption>'+title+'</figcaption></figure>').join('');document.body.append(el)}
  artRow([[mouseArt,'流光鼠 · 初始'],[skins[0],'火 · 焰步'],[skins[1],'水 · 潮涌'],[skins[2],'电 · 霹雳闪']])
  artRow([[rill.art,'涟电龙'],[moss.art,'紫雾龟'],[moss.giant,'紫雾龟 · 巨化']])
  artRow([[snake.art,'晶露蛇'],[puffball.art,'风鼓球']])
 })
 await shot('new-partners')
 await ev(`document.querySelectorAll('article').forEach(el=>el.remove());$('h2').textContent='精灵消消乐 · 首领图鉴';tiers.forEach((t,n)=>artRow(t.art.map((src,i)=>[src,partnerName(i,n)+' · '+t.name])))`)
 await shot('lineup')
 assert.deepEqual(errors,[])
 console.log('PASS 13 distinct portraits, offline decoding, active forms and elemental labels')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
