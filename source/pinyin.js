// The examples are complete Mandarin syllables, not English letter names.
const vowels=[
 ['a','阿姨','阿','ā','👩','嘴巴张大'],['o','山坡','坡','pō','⛰️','嘴巴圆圆'],
 ['e','白鹅','鹅','é','🪿','嘴巴扁扁'],['i','衣服','衣','yī','👕','牙齿对齐'],
 ['u','乌鸦','乌','wū','🐦‍⬛','嘴唇突出'],['ü','小鱼','鱼','yú','🐟','先发 i，再把嘴唇拢圆']
]
const tones=[['mā','妈','第一声','→','高高平平'],['má','麻','第二声','↗','从低往高'],['mǎ','马','第三声','↘↗','先降再升'],['mà','骂','第四声','↘','从高往低']]
function pinyinPanel(){
 const samples='<details><summary>先学一学 · 单韵母</summary><div class="samples">'+vowels.map(([v,w],i)=>'<button onclick="readClip(\'py'+i+'\')"><b>'+v+'</b>'+w+' ♫</button>').join('')+
 '</div><small data-audio>点卡片听例词。鱼写作 yú，韵母是 ü。</small></details>'
 return lessonMenu('拼音启蒙',[
 ['vowel','认单韵母','跟着例词和口形，找一样的韵母。','1'],
 ['sound','听辨韵母','听例词，找出指定字的韵母。','2'],
 ['tone','四声初识','听一个音，看声调走向，选择拼音。','3']
 ])+samples+'<details><summary>四声示范 · 点一下听读</summary><div class="samples">'+tones.map(([v,h,t,arrow],i)=>'<button onclick="readClip(\'py'+(i+6)+'\')"><b>'+v+'</b>'+arrow+' '+h+'</button>').join('')+'</div></details>'
}
function pinyinQuestion(kind,index){
 if(kind==='tone'){
  const [v,h,t,arrow,desc]=tones[index]
  return {kind,index,v,opts:answers(v,tones.map(t=>t[0])),clip:'py'+(6+index),expr:arrow,
   instruction:'听一听，看箭头选声调',hint:t+' · '+desc,answer:v+'（'+h+'）'+t}
 }
 const [v,word,h,syllable,pic,tip]=vowels[index]
 return {kind,index,v,opts:answers(v,vowels.map(x=>x[0])),clip:'py'+index,
  expr:kind==='vowel'?pic+' '+v:pic+' '+h,
  instruction:kind==='vowel'?tip+'，找相同的韵母':'听「'+word+'」的「'+h+'」，选韵母',
  hint:word+'的「'+h+'」读 '+syllable+'，'+tip+'。'+(v==='ü'?'别忘了两点。':''),
  answer:h+' '+syllable+' · 韵母 '+v}
}
