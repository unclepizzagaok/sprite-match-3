// Combat lives only for this attempt. Shields and skills share no cooldown.
const MAX_HP=6
const bossMoves=[null,
 {name:'旋风洗牌',icon:'↻',link:'数字换了位置，重新找算式',tap:'三个选项换了位置'},
 {name:'潮雾藏数',icon:'☁',link:'锁住 4 格，先连对一组明牌',tap:'一列被锁住，选对明牌解锁'},
 {name:'月影炸弹',icon:'✹',link:'绕开炸弹，技能扫到不扣血',tap:'避开炸弹，选中它只扣 1 点'}]
const CAST_AT=[4,8]
function shuffled(items){
 const a=[...items]
 for(let n=a.length-1;n>0;n--){const j=rand(n+1);[a[n],a[j]]=[a[j],a[n]]}
 return a
}
function disjointPair(routes){
 for(const first of routes){
  const other=routes.find(p=>p.every(i=>!first.includes(i)))
  if(other)return [...first,...other]
 }
 return routes[0]||[]
}
function safeRoutes(g){
 const all=findRoutes(g.board,g.op)
 return all.filter(route=>route.every(i=>!g.fog.has(i)&&!g.mines.has(i)))
}
function shuffleBoard(g){
 const {cells,n:side,row,col}=boardGrid(g.board)
 // Shuffle the same multiset. Mirror the whole board as a safe fallback:
 // adjacency and the order of the numbers along each path are preserved.
 const old=g.board
 for(let n=0;n<28;n++){
  const ids=n<25?shuffled(cells):cells.map(i=>(n===25?row(i):side-1-row(i))*side+(n===26?col(i):side-1-col(i)))
  const next=ids.map(i=>old[i])
  if(!next.some((v,i)=>v!==old[i]))continue
  const routes=findRoutes(next,g.op)
  if(disjointPair(routes).length<2*(state.mode===5?2:3))continue
  g.board=next;g.routes=routes;g.from=ids;return
 }
 // An unusually symmetric board can keep both guaranteed paths fixed.
 const reserved=disjointPair(g.routes)
 const free=cells.filter(i=>!reserved.includes(i))
 const a=free[0],b=free.find(i=>old[i]!==old[a])
 if(b!=null){
  const ids=cells.slice();ids[a]=b;ids[b]=a
  g.board=ids.map(i=>old[i]);g.routes=findRoutes(g.board,g.op);g.from=ids
 }
}
const castTurns=n=>tripStage(n)===2?[4,6,8]:CAST_AT
function frenzyBar(g){
 if(!tripStage(g.station)||!g.enemy)return ''
 return `<div class="frenzyMeter">${tripMode(g.station)} · 首领狂暴 ${g.fury||0}/2　${g.extraCast?'追加绝招！':g.fury===2?'即将追加绝招':'连对两题减 1'}</div>`
}
function prepareAttack(g){
 if(g.prepared===g.i)return
 if(!g.enemy){
  if(!tripStage(g.station))return
  // One seeded event per later station. No change to the chosen math scope.
  g.ice=g.i===2+((Math.imul(g.station+1,2654435761)^state.trail.seed)>>>0)%5
  if(!g.ice){g.fog?.clear();return}
 }else g.hp??=MAX_HP
 g.prepared=g.i;g.fog=new Set();g.mines=new Set();g.from=null
 const scheduled=castTurns(g.station).includes(g.i+1)
 g.extraCast=!!g.enemy&&!scheduled&&g.fury===2
 if(g.extraCast)g.fury=0
 g.attack=g.ice?2:scheduled||g.extraCast?g.enemy:0
 if(!g.attack)return
 if(g.link){
  if(g.attack===1){shuffleBoard(g);return}
  const keep=new Set(disjointPair(g.routes))
  const free=shuffled(boardGrid(g.board).cells.filter(i=>!keep.has(i)))
  if(g.attack===2)g.fog=new Set(free.slice(0,g.ice?2:4))
  else g.mines=new Set(free.slice(0,2))
  g.routes=safeRoutes(g)
 }else{
  const q=g.qs[g.i]
  if(g.attack===1){
   const shifts=[[1,2,0],[2,0,1]]
   g.from=pick(shifts);q.opts=g.from.map(j=>q.opts[j])
  }else{
   const index=pick([0,1,2].filter(i=>q.opts[i]!==q.v))
   if(g.attack===2)g.fog.add(index)
   else g.mines.add(index)
  }
 }
}
function health(g){
 if(!g.enemy)return ''
 return `<div class="lifeLine"><span>♥ 我的血量</span><div role="meter" aria-label="我的血量" aria-valuemin="0" aria-valuemax="${MAX_HP}" aria-valuenow="${g.hp}" class="lifeBar">${Array.from({length:MAX_HP},(_,i)=>`<i class="${i<g.hp?'live':''}"></i>`).join('')}</div><b>${g.hp}/${MAX_HP}</b><span class="loss" role="status"></span></div>`
}
function attackNotice(g){
 if(!g.enemy)return ''
 const spec=bossMoves[g.enemy]
 const upcoming=castTurns(g.station).find(n=>n>g.i+1)
 if(g.attack===3&&!g.mines.size)return '<div class="warning">炸弹已解除</div>'
 if(g.attack){
  return `<div role="status" class="warning move${g.enemy}"><b>${spec.icon} ${spec.name}</b>　${spec[g.link?'link':'tap']}</div>`
 }
 return upcoming===g.i+2?`<div class="warning">下一题 · ${spec.name} ${spec.icon}</div>`:''
}
function boardMarks(g){
 if(!g.enemy&&!g.ice)return
 const nodes=document.querySelectorAll(g.link?'.tile':'.fruit')
 nodes.forEach((el,i)=>{
  if(g.fog.has(i)){
   el.classList.add('fogged')
   if(g.ice)el.classList.add('iceCell')
   el.disabled=true;el.setAttribute('aria-label',g.ice?'冰封锁定':'迷雾锁定')
   const slot=g.link?el.querySelector('b'):el.children[1]
   slot.textContent='?'
  }
  if(g.mines.has(i)){
   el.classList.add('mined')
   el.setAttribute('aria-label','炸弹数字 '+(g.link?g.board[i]:g.qs[g.i].opts[i]))
  }
  if(g.from){
   const start=nodes[g.from[i]]
   el.style.setProperty('--flyX',(start.offsetLeft-el.offsetLeft)+'px')
   el.style.setProperty('--flyY',(start.offsetTop-el.offsetTop)+'px')
   el.classList.add('whirled')
  }
 })
 // Redrawing after the compass or hammer must not cast the spell twice.
 g.from=null
}
function revealNumbers(g){
 if(g.enemy&&tripStage(g.station)){
  g.calm=g.miss||g.angryAt===g.i?0:(g.calm||0)+1
  if(g.calm===2){g.fury=Math.max(0,(g.fury||0)-1);g.calm=0}
 }
 if(!g.fog?.size)return
 const nodes=document.querySelectorAll(g.link?'.tile':'.fruit')
 for(const i of g.fog){
  const el=nodes[i]
  el.classList.remove('fogged','iceCell');el.classList.add('unsealed')
  el.disabled=false;el.removeAttribute('aria-label')
  const slot=g.link?el.querySelector('b'):el.children[1]
  slot.textContent=g.link?g.board[i]:g.qs[g.i].opts[i]
 }
 g.fog.clear()
 const note=$('.warning')
 if(note)note.textContent=g.ice?'✦ 冰封解除！':'✦ 潮雾散开，数字已解锁！'
}
function hurt(g,reason){
 if(game!==g||g.lost||g.settled)return false
 if(!g.enemy)return true
 if(tripStage(g.station)&&!$('.wordShield')&&!$('.result')&&g.angryAt!==g.i){
  g.angryAt=g.i;g.calm=0;g.fury=Math.min(2,(g.fury||0)+1)
  const meter=$('.frenzyMeter')
  if(meter)meter.outerHTML=frenzyBar(g)
 }
 g.hp=Math.max(0,g.hp-1)
 const line=$('.lifeLine')
 if(line){
  line.outerHTML=health(g)
  $('.lifeLine').classList.add('damaged')
  $('.lifeLine .loss').textContent=reason+' −1'
 }
 if(g.hp)return true
 g.lost=true;busy=true
 setTimeout(()=>{
  if(game!==g)return
  stopClip()
  game=null;busy=false
  stage.innerHTML=`<div class="card result center"><h2>先休息一下吧</h2><img src="${avatar(g.id)}" alt=""><p>血量用完了，本次挑战结束。</p><p>之前的关卡、经验和积分都在。本关还没结算。</p><button class="go" onclick="home()">回到首页</button></div>`
  footer.innerHTML=''
 },650)
 return false
}
function detonate(g,i,el){
 g.mines.delete(i)
 el.classList.remove('mined');el.removeAttribute('aria-label');el.classList.add('exploded')
 if(g.link){
  g.path=[];g.routes=safeRoutes(g)
  paint('炸弹已拆除！这格现在可以用了')
 }else{
  el.disabled=true;el.classList.add('wrong')
  $('.tip').textContent='炸弹爆炸了，再看一看答案'
  missPower()
 }
 const note=$('.warning')
 if(note)note.textContent=g.mines.size?'还剩 '+g.mines.size+' 颗炸弹，绕开它':'炸弹已解除'
 if(!hurt(g,'炸弹'))return
 busy=true
 setTimeout(()=>{el.classList.remove('exploded');if(game===g)busy=false},440)
}
