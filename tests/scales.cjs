const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {pathToFileURL}=require('node:url'), {resolve}=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
 await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href)
 const cases=await p.evaluate(()=>{
  state.days={[date()]:{rounds:6,right:30,skills:{}}};state.pet=7;state.mode=2
  const timer=window.setTimeout
  let next
  window.setTimeout=(fn,ms,...args)=>[790,930].includes(ms)?(next=fn):timer(fn,ms,...args)
  try{
   function play(ok){
    game.op='−';game.board=[20,2,5,1,4,18,2,1,20,15,5,3,3,8,6,2];game.falls.fill(0);game.route=[];game.path=[]
    draw()
    let top=$('.quiz .row').innerText
    for(let i of ok?[0,1,5]:[0,1,2])$('.tile:nth-child('+(i+1)+')').click()
    const feedback=$('.magic')?.dataset.skill,formula=$('.formula').innerText
    const result={top,formula,feedback,chain:game.chain,scales:snake.power(game).scales,right:game.right,hud:$('.energy').innerText}
    next()
    return result
   }
   chainStart()
   const a=[play(true),play(true),play(true),play(false),play(false),play(true)]
   chainStart()
   const b=[play(false),play(true),play(true),play(true),play(false),play(false),play(true),play(false),play(true),play(false),play(true)]
   return [a,b]
  }finally{window.setTimeout=timer}
 })
 const compact=c=>c.map(x=>[x.chain,x.scales,x.right,x.feedback||'-'])
 console.log('three first hits',JSON.stringify(compact(cases[0])),'fourth',JSON.stringify(cases[0][3]))
 console.log('miss, retry, two hits',JSON.stringify(compact(cases[1])),'fourth',JSON.stringify(cases[1][4]))
 assert.deepEqual(compact(cases[0]).slice(3),[[0,2,3,'-'],[0,2,3,'-'],[0,2,3,'满岛毒花']])
 assert.deepEqual(compact(cases[1]).slice(4),[[2,1,2,'护心鳞'],[2,1,2,'-'],[2,1,2,'满岛毒花'],[2,0,2,'护心鳞'],[2,0,2,'双弯毒泡'],[0,0,2,'-'],[0,0,2,'双弯毒泡']])
 assert.match(cases[0][3].hud,/护鳞 2/);assert.match(cases[1][4].hud,/护鳞 1/)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
