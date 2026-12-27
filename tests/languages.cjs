const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
try{
const lang=process.argv[2]||'en',english=lang==='en',kinds=english?['picture','listen']:['vowel','sound','tone']
const p=await b.newPage({viewport:{width:360,height:740},offline:true,reducedMotion:'reduce'})
const errors=[];p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(15000)
await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
const ev=s=>p.evaluate(s),click=s=>p.locator(s).first().click()
const shot=async n=>p.screenshot({path:path.resolve(__dirname,'../'+n+'.png'),fullPage:true})
const audio=await p.evaluate(async en=>{
 let ctx=new OfflineAudioContext(1,24000,24000),list=Object.keys(clips).filter(k=>/^py/.test(k)!==en)
 for(let k of list){
 let bytes=Uint8Array.from(atob(clips[k]),c=>c.charCodeAt(0))
 let a=await ctx.decodeAudioData(bytes.buffer)
 if(a.duration<.2||!a.getChannelData(0).some(x=>Math.abs(x)>.01))throw Error('silent '+k)
 }
 return list.length
},english)
assert.equal(audio,english?20:10)
await ev("state.days={[date()]:{questions:90,rounds:9,right:80,skills:{},earned:100}};state.mode=2;state.max=50;state.xp[8]=11;state.trail={base:9,start:9,badges:{},seed:1};save()")
await p.reload()
await click('[data-subject='+lang+']');assert.equal(await p.locator('[data-kind]:visible').count(),kinds.length)
await shot(lang+'-menu')
for(let k of kinds){
 await click('[data-kind='+k+']')
 assert.equal(await ev('game.lesson'),k)
 if(k!=='picture')await p.waitForFunction(()=>speaking&&speaking.currentTime>0)
 await click('.repeat')
 await p.waitForFunction(()=>speaking&&speaking.currentTime>0)
 assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('.fruit i')].every(el=>el.scrollWidth<=el.clientWidth+1)"))
 await shot(k)
 const bank=await ev(`(()=>{for(let n=0;n<20;n++){
 const deck=lessonDeck(game.lesson,10)
 const pool=game.lesson==='tone'?tones:game.lesson==='vowel'||game.lesson==='sound'?vowels:englishWords
 if(new Set(deck.map(x=>x.index)).size!==Math.min(pool.length,10))return false
 if(deck.some((q,i)=>q.v!==pool[q.index][0]||!q.opts.includes(q.v)||new Set(q.opts).size!==3||!q.opts.every(v=>pool.some(t=>t[0]===v))||q.index===deck[i-1]?.index))return false
 }return true})()`)
 assert.ok(bank)
 let r=await ev(`(()=>{
 const timer=window.setTimeout;let gates=0
 window.setTimeout=(f,t,...args)=>[560,960].includes(t)?f():timer(f,t,...args)
 try{
  let qs=game.qs
  for(let j=0;j<10;j++){
   if($('.result')){
    gates++
    if(!$('.languagePrompt'))throw Error('math shield')
    for(const el of [...stage.querySelectorAll('.choice')]){if(!el.isConnected)break;el.click()}
   }
   const q=qs[j],i=q.opts.indexOf(q.v)
   if(q.kind!==game.lesson||new Set(q.opts).size!==3||i<0||!clips[q.clip])throw Error('question')
   if(!j){answer((i+1)%3);if(game.i||game.points)throw Error('retry')}
   answer(i)
  }
  return [gates,game===null,state.days[date()].scoredRounds.at(-1).firstCorrect,state.days[date()].scoredRounds.at(-1).mode]
 }finally{window.setTimeout=timer}
 })()`)
 assert.deepEqual(r,[k===kinds[0]?1:0,true,9,k])
 await click('.result button:last-child')
 assert.equal(await ev('game.lesson'),k)
 await ev('home()');await click('[data-subject='+lang+']')
}
await p.reload()
assert.deepEqual(await ev('[state.mode,state.max,total(),state.xp[8],state.days[date()].questions]'),[2,50,9+kinds.length,16+kinds.length*10,90+kinds.length*10])
await click('.actions .choice');assert.ok(await ev("!game.lesson&&game.qs.every(q=>q.expr.includes('−'))"))
assert.deepEqual(errors,[])
console.log('PASS',lang,kinds,audio,'decoded, replay, boss, wrong/retry, 10 questions, continue, old save and math')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
