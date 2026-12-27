const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({offline:true,viewport:{width:390,height:844}})
 const ev=s=>p.evaluate(s)
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 const result=await p.evaluate(()=>{
  const check=(x,label)=>{if(!x)throw Error(label)}
  for(const id of ['甲','乙']){
   activeKey=userKey(id);state=freshPlayer();state.username=id;savedRaw=null;state.trail={base:0,start:20,seed:123,badges:{}}
   save();chainStart()
   check(!$('.hintKey').disabled,'shared between players')
   charge(0);const q=game.charges[0];unlock(0,(q.opts.indexOf(q.v)+1)%3);dialog.close()
   check(!$('.hintKey').disabled,'star failure')
   hint();check(game.used[0]==='failed'&&!game.used[1]&&$('.hintKey').disabled,'independence')
   const raw=localStorage.getItem(activeKey)
   hint();check(raw===localStorage.getItem(activeKey),'double')
   home()
  }
  for(const id of ['甲','乙']){
   activeKey=userKey(id);({player:state,raw:savedRaw}=readPlayer(activeKey))
   start();check($('.hintKey').disabled,'reentry')
   state.trail.start+=30;start();check(!$('.hintKey').disabled,'lap collision')
  }
  state=freshPlayer();state.mode=1;chainStart()
  const i=game.routes[0][0];game.path=[i];game.route=[...game.routes[0]];paint()
  const before=JSON.stringify(game);hint();check(before===JSON.stringify(game),'star route mutated')
  return 'PASS two synthetic player records, new lap, star failure and star-first state'
 })
 console.log(result)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
