const lessonTypes={
 picture:['英语','看图选词'],listen:['英语','听音辨词'],
 vowel:['语文','认单韵母'],sound:['语文','听辨韵母'],tone:['语文','四声初识']
}
const clips=/* @speech */{}
let speaking=null
function stopClip(){
 if(!speaking)return
 speaking.pause();speaking=null
 const label=stage.querySelector(".repeat");if(label)label.textContent="♫ 再听一次"
}
function readClip(key){
 stopClip()
 const track=speaking=new Audio('data:audio/mpeg;base64,'+clips[key])
 const label=stage.querySelector('.repeat')
 if(label)label.textContent='正在播放…'
 track.onended=()=>{if(track===speaking&&label)label.textContent='♫ 再听一次'}
 track.play().catch(()=>{
  if(speaking!==track)return
  if(label)label.textContent='点此播放'
  else document.querySelectorAll('[data-audio]').forEach(x=>x.textContent='播放失败，请再点一次。')
 })
}
function subject(key){
 if(game)return
 stopClip()
 for(const btn of document.querySelectorAll('#lessons [data-subject]')){
  const on=btn.dataset.subject===key
  btn.setAttribute('aria-pressed',on)
  document.getElementById(btn.dataset.subject+'Panel').hidden=!on
 }
}
function subjects(){
 return '<div id="lessons" class="subjects"><button data-subject="math" aria-pressed="true" onclick="subject(\'math\')">数学</button><button data-subject="en" aria-pressed="false" onclick="subject(\'en\')">英语</button><button data-subject="py" aria-pressed="false" onclick="subject(\'py\')">语文 · 拼音</button></div>'+
 '<div hidden id="enPanel">'+englishPanel()+'</div><div hidden id="pyPanel">'+pinyinPanel()+'</div>'
}
function lessonMenu(title,rows){
 return '<label>'+title+'</label>'+rows.map(([kind,name,desc,icon])=>
  '<button class="lessonStart" data-kind="'+kind+'" onclick="start(\''+kind+'\')"><b>'+icon+'</b><span>'+name+'<small>'+desc+'</small></span>›</button>').join('')+
  '<p class="sub">每关 '+ROUND_SIZE+' 题 · 点选消除 · 共用地图进度</p>'
}
function mix(xs){
 let a=xs.slice()
 for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function answers(v,pool){return mix([v,...mix(pool.filter(x=>x!==v)).slice(0,2)])}
function lessonDeck(kind,n){
 const en=lessonTypes[kind][0]==='英语'
 const size=en?englishWords.length:kind==='tone'?tones.length:vowels.length
 const ids=[]
 while(ids.length<n){
  const group=mix(Array.from({length:size},(_,i)=>i))
  if(group[0]===ids.at(-1))group.push(group.shift())
  ids.push(...group)
 }
 return ids.slice(0,n).map(i=>(en?englishQuestion:pinyinQuestion)(kind,i))
}
function lessonLabel(g){return lessonTypes[g.lesson].join(' · ')}
function lessonPrompt(q){
 return '<div class="languagePrompt"><div>'+q.instruction+'</div><strong>'+q.expr+'</strong><button class="repeat" onclick="readClip(\''+q.clip+'\')">♫ '+(q.kind==='picture'?'听读单词':'再听一次')+'</button></div>'
}
function beginSpeech(q){
 stopClip()
 if(q.clip&&q.kind!=='picture')readClip(q.clip)
}

document.addEventListener('visibilitychange',()=>{if(document.hidden)stopClip()})
