// Keep real completion counts and the position on the expanded route separate.
const bosses=[null,1,2,0]
const zones=[
 {name:'月影山林',tint:0,ink:'#85f9ba',sky:'@forest@',items:['萤火','蘑菇','树叶'],symbols:['✦','🍄','🍃'],events:['萤火引路','蘑菇捉迷藏','林间回声'],
  stops:['月影湖畔','流萤林','蘑菇坡','松果小径','苔石桥','月泉瀑布','树屋村','夜光花田','羽风山道','赤羽峰']},
 {name:'星潮海湾',tint:36,ink:'#89dcff',sky:'@bay@',items:['贝壳','小鱼','珍珠'],symbols:['🐚','🐠','🫧'],events:['贝壳小径','小鱼归队','珍珠潮汐'],
  stops:['落星谷','珊瑚湾','海星浅滩','白帆港','水母花园','蓝鲸礁','泡泡海沟','珍珠灯塔','听潮门','潮汐殿']},
 {name:'云上星原',tint:-33,ink:'#ffe397',sky:'@clouds@',items:['星星','云朵','月亮'],symbols:['⭐','☁️','🌙'],events:['星座连线','云朵迷藏','月光乐谱'],
  stops:['云梯谷','银月桥','浮空岛','星砂瀑布','彩虹长廊','风铃云海','流星花园','北斗台','月光天阶','月角圣坛']}
]
const zoneSize=10,tripSize=zones.length*zoneSize
function oldPosition(rounds){
 return Math.floor(rounds/9)*tripSize+Math.floor(rounds%9/3)*zoneSize+[0,1,9][rounds%3]
}
function position(){
 const n=total(),v=state.trail
 return v?v.start+n-v.base:oldPosition(n)
}
const zoneOf=n=>Math.floor(n/zoneSize)%zones.length
const area=(n=position())=>zones[zoneOf(n)].stops[n%zoneSize]
const boss=(n=position())=>n%zoneSize===zoneSize-1?zoneOf(n)+1:0
const tripStage=(n=position())=>Math.min(2,Math.floor(n/tripSize))
const tripMode=(n=position())=>['普通模式','狂暴模式','觉醒模式'][tripStage(n)]
function guardian(code,n=position()){
 const id=bosses[code],phase=tripStage(n)
 return {name:partnerName(id,phase),art:tiers[phase].art[id]}
}
function tripUnlock(n){
 if(n!==tripSize&&n!==2*tripSize)return ''
 const form=tripStage(n)
 return `<div class="tripUnlock"><strong>✦ ${tripMode(n)}已解锁</strong><span>星岛的能量唤醒了首领！</span>
 <div>${[1,2,3].map(code=>{const g=guardian(code,n);return `<span><img src="${g.art}" alt="">${g.name}</span>`}).join('')}</div>
 <small>${form===1?'连对两题，压低首领的狂暴值。':'首领将在第 4、6、8 题施放绝招。'}</small></div>`
}
function initTrail(){
 if(state.trail)return
 state.trail={base:total(),start:position(),seed:Math.floor(Math.random()*4294967296),badges:{}}
 save()
}
// One random slot in each third, with all three games appearing exactly once.
// Persist the seed, not transient UI state. Reopening a stage keeps its event.
function encounterAt(n){
 const v=state.trail
 if(!v||n<v.start||boss(n))return null
 let seed=(v.seed+Math.imul(Math.floor(n/zoneSize)+1,0x9e3779b9))>>>0
 function roll(limit){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return Math.floor(seed/4294967296*limit)
 }
 const order=[0,1,2]
 for(let i=2;i>0;i--){let j=roll(i+1);[order[i],order[j]]=[order[j],order[i]]}
 const index=n%10,segment=Math.floor(index/3)
 const slots=[roll(3),3+roll(3),6+roll(3)]
 if(index!==slots[segment])return null
 const kind=order[segment],zone=zones[zoneOf(n)]
 return {n,zone,kind,title:zone.events[kind],after:2+roll(5),won:!!v.badges[n],roll}
}
function encounterBanner(n,completed=false){
 const e=encounterAt(n)
 if(!e||!completed&&game.i<e.after)return ''
 return `<button class="surprise" data-station="${n}" onclick="visit(${n})">${e.zone.symbols[e.kind]} ${e.title} <b>${e.won?'已集章 ✓':'奇遇 · 去看看 ›'}</b></button>`
}
function visit(n){
 const e=encounterAt(n),here=position()
 if(!e||busy||n>here||n===here&&(!game||game.i<e.after))return
 if(!familyLimits.allow())return
 const {kind,zone:z,title,roll}=e
 const fromMap=!!$('.voyage')
 function closeVisit(){
  if(fromMap)atlas(zoneOf(n))
  else dialog.close()
 }
 function award(){
  if(!state.trail.badges[n]){
   state.trail.badges[n]=true;save()
   const cta=$('.surprise[data-station="'+n+'"]')
   if(cta)cta.outerHTML=encounterBanner(n,true)
  }
  modal('收集成功',`<div class="souvenir"><span>${z.symbols[kind]}</span><h2>${title}章</h2><p>${z.name} · 第 ${n%10+1} 站</p><small>累计收集 ${Object.keys(state.trail.badges).length} 枚纪念章</small></div><button class="go" id="backTrip">继续探险</button>`)
  $('#backTrip').onclick=closeVisit
 }
 if(e.won){award();return}
 let line=[],tiles=[],layout=''
 if(kind===0){
  line=[1,2,3,4];tiles=[1,2,3,4]
  for(let i=3;i>0;i--){let j=roll(i+1);[tiles[i],tiles[j]]=[tiles[j],tiles[i]]}
  if(tiles.join()==='1,2,3,4')tiles.reverse()
  layout='按 1 → 2 → 3 → 4 的顺序点亮'+z.items[0]+'。'
 }else if(kind===1){
  tiles=Array.from({length:6},(_,i)=>i<3?1:i%2?0:2)
  for(let i=5;i>0;i--){let j=roll(i+1);[tiles[i],tiles[j]]=[tiles[j],tiles[i]]}
  line=[1,1,1];layout='找齐 3 个'+z.items[1]+'，点一下收集。'
 }else{
  line=[roll(3),roll(3),roll(3),roll(3)];tiles=[0,1,2]
  if(new Set(line).size===1)line[1]=(line[0]+1)%3
  layout='照着上面的图案，依次点出相同的节奏。'
 }
 modal(title,`<div class="mini"><p>${layout}</p><div class="miniLine">${line.map(v=>`<span>${kind===0?v:z.symbols[v]}</span>`).join('')}</div>
 <div class="miniField" style="--land:url('${z.sky}');--cols:${kind===0?2:3}">${tiles.map((v,i)=>`<button data-choice="${v}" aria-label="${kind===0?v:z.items[v]}"><span>${z.symbols[kind===0?0:v]}</span>${kind===0?v:''}</button>`).join('')}</div>
 <p id="miniStatus" aria-live="polite">不计时，点错可以再试。</p><button class="pill" id="later">先跳过</button></div>`)
 let done=0
 for(const el of dialog.querySelectorAll('.miniField button'))el.onclick=()=>{
  if(el.disabled||!el.isConnected)return
  if(Number(el.dataset.choice)!==line[done]){$('#miniStatus').textContent='再看看，找下一个发光的图案。';return}
  if(kind!==2)el.disabled=true
  dialog.querySelectorAll('.miniLine span')[done++].classList.add('collected')
  if(done===line.length)return award()
  $('#miniStatus').textContent='找对啦！还剩 '+(line.length-done)+' 个。'
 }
 $('#later').onclick=closeVisit
}
function atlas(zone=zoneOf(position())){
 if(game){modal('本次探险','<p>正在挑战'+area()+'，完成本关或返回首页后可以查看地图。</p>');return}
 const pos=position(),lap=Math.floor(pos/tripSize),first=lap*tripSize+zone*zoneSize,z=zones[zone]
 const xy=[[14,86],[37,78],[63,84],[85,71],[63,58],[36,61],[15,46],[38,34],[64,39],[82,19]]
 const points=xy.map(([x,y])=>x+','+y).join(' '),g=guardian(zone+1)
 const reached=Math.min(10,Math.max(0,pos-first)),done=xy.slice(0,Math.min(10,reached+1)).map(p=>p.join(',')).join(' ')
 modal('星岛地图',`<div class="mapInfo">第 ${lap+1} 趟 · ${tripMode()} · ${pos%tripSize}/${tripSize} 站　当前 · ${area()}</div>
 <div class="islands">${zones.map((a,i)=>`<button aria-pressed="${zone===i}" onclick="atlas(${i})">${a.name}</button>`).join('')}</div>
 <div class="voyage" data-phase="${tripStage()}" style="--water:${z.ink};--land:url('${z.sky}')">
 ${zoneAir(zone,'map')} <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points}" stroke="#041c37" stroke-width="2.2"/><polyline points="${points}" stroke="#fdf2b6" stroke-dasharray="1.2 1.8" stroke-width="1"/><polyline points="${done}" stroke="${z.ink}" stroke-width="1.3"/></svg>
 ${xy.map(([x,y],j)=>{
  let i=first+j,legacy=state.trail?.start??oldPosition(total()),e=encounterAt(i)
  return `<button class="port ${i===pos?'now':i<pos?'past':''}" style="left:${x}%;top:${y}%" aria-label="第 ${j+1} 站 ${area(i)}${j===9?' · '+g.name+'绝招演示':''}" onclick="${j===9?'showBossGuide('+zone+')':'station('+i+')'}">${j===9?`<img alt="${g.name}" src="${g.art}"><small>10 · ${g.name}</small>`:j+1}${i<pos?`<b>${e?.won?'✦':i<legacy?'·':'✓'}</b>`:i===pos?'<b>▼</b>':''}</button>`
 }).join('')}
 <span class="zoneCount">${reached} / 10 站</span></div>
 <div id="place" aria-live="polite"></div>
 <div class="tripBadges">${z.events.map((title,k)=>{
  const n=xy.map((_,j)=>first+j).find(i=>encounterAt(i)?.kind===k)
  return n<pos?`<button onclick="visit(${n})">${z.symbols[k]} ${state.trail.badges[n]?'已收集':'补玩'}</button>`:'<span aria-label="尚未发现">？</span>'
 }).join('')}<small>共 ${Object.keys(state.trail?.badges||{}).length} 枚章</small></div>
 <button class="previewBoss" onclick="showBossGuide(${zone})"><b>▶ ${g.name} · 绝招演示</b><span>${bossLessons[zone].title} ›</span></button>
 <div class="sub">第 10 站 · ${ROUND_SIZE} 点体力 · 额外 5 经验</div>
 ${extra.map((v,i)=>total()>=(i?5:2)&&!state.chests[i]?`<button class="reward" onclick="collect(${i})">✦ 打开宝箱 · ${v}</button>`:'').join('')}
 <button class="go" onclick="dialog.close();home()">去选题</button>`)
 station(zone===zoneOf(pos)?pos:first+9);dialog.scrollTop=0
}
function station(i){
 const pos=position(),e=encounterAt(i)
 const note=i<pos?(i<(state.trail?.start??oldPosition(total()))?'旧档衔接':e?e.title:'本趟已通过'):i===pos?'当前站，完成 10 题前进':'前一站通过后开启'
 $('#place').textContent=(i%10+1)+' · '+area(i)+'　'+note+(boss(i)?' · '+guardian(boss(i)).name:'')
}

