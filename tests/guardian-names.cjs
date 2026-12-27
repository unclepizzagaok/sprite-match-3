const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:360,height:700}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href)
 const result=await p.evaluate(async()=>{
  const ids=[1,2,0],labels=[['月角狐','弦月狐','星月狐'],['赤羽雀','焰翎雀','烈阳雀'],['星潮龙','海翼龙','沧澜龙']]
  const check=(ok,why)=>{if(!ok)throw Error(why)}
  const original=JSON.stringify(localStorage)
  state.xp.fill(20)
  for(let z=0;z<3;z++){
   const id=ids[z],base=labels[id][0]
   atlas(z);station(z*10+9)
   check(dialog.innerText.includes(base)&&document.querySelector('#place').innerText.includes(base),'map '+base)
   guide(2);check(dialog.innerText.includes(base),'manual '+base)
   for(let n=0;n<3;n++){
    const expected=labels[id][n]
    family(id)
    const card=dialog.querySelectorAll('.form')[n]
    check(card.innerText.includes(expected)&&card.querySelector('img').src===tiers[n].art[id]&&card.querySelector('img').alt.includes(expected),'card '+expected)
    card.querySelector('button').click()
    check(dialog.querySelector('h2').textContent.startsWith(expected)&&dialog.querySelector('img').alt.includes(expected),'detail '+expected)
    await dialog.querySelector('img').decode()
   }
   dialog.close()
   game={enemy:z+1,i:0}
   check(battle().includes(base),'battle '+base)
   game=null
  }
  check(JSON.stringify(localStorage)===original,'save changed')
  return labels
 })
 assert.deepEqual(errors,[]);console.log('PASS map, handbook, battle, 9 stage labels, images and zoom, storage unchanged',result)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
