// English bank. Words, pictures and pronunciation keys share one stable order.
const englishWords=[
 ['cat','🐱','猫'],['dog','🐶','狗'],['fish','🐟','鱼'],['bird','🐦','鸟'],
 ['duck','🦆','鸭子'],['pig','🐷','猪'],['cow','🐄','奶牛'],['rabbit','🐰','兔子'],
 ['apple','🍎','苹果'],['banana','🍌','香蕉'],['milk','🥛','牛奶'],['egg','🥚','鸡蛋'],
 ['book','📖','书'],['pencil','✏️','铅笔'],['bag','🎒','书包'],['ball','⚽','球'],
 ['sun','☀️','太阳'],['moon','🌙','月亮'],['car','🚗','小汽车'],['bus','🚌','公共汽车']
]
function englishPanel(){
 return lessonMenu('英语 · 一年级',[
 ['picture','看图选词','看一张图，找出对应的单词。','🍎'],
 ['listen','听音辨词','听英语，选出听到的单词。可重听。','♫']
 ])+'<details><summary>先学一学 · 点图听单词</summary><div class="samples">'+englishWords.map(([word,pic])=>
 '<button onclick="readClip(\''+word+'\')">'+pic+'<b>'+word+'</b></button>').join('')+'</div><small data-audio></small></details>'
}
function englishQuestion(kind,index){
 const [word,pic,meaning]=englishWords[index]
 return {kind,index,v:word,opts:answers(word,englishWords.map(w=>w[0])),clip:word,
  expr:kind==='picture'?pic:'听一听',instruction:kind==='picture'?'看图，选出对应的英文单词':'听英语，选出听到的单词',
  hint:'意思是「'+meaning+'」，开头是 '+word[0]+'。',answer:pic+' '+word+' · '+meaning}
}
