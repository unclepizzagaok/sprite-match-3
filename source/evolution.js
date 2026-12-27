// 宝箱技能沿用动作编号 2/3。成长技能用 0/1/4，避免旧关卡发生冲突。
const tiers=[
 {name:'初始',lv:1,art:pets,action:0},
 {name:'进阶',lv:3,art:wings,action:1},
 {name:'终极',lv:5,art:guardianForms.slice(3),action:4}
]
const lineages=[
 [
  ['月光引路','照亮一条算式的开头，最后一个数由你来找。','M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14ZM17 3v6m-3-3h6'],
  ['双月回响','下次连对，消除答案所在的一整行。','M2 12h20M6 8l-4 4 4 4m12-8 4 4-4 4M8 4q4 6 8 0M8 20q4-6 8 0','row'],
  ['月华星轨','照亮完整路线。下次连对，同时消除答案所在的行和列。','M3 12h18M12 3v18M6 6l12 12M6 18 18 6M12 7l5 5-5 5-5-5Z','cross']
 ],
 [
  ['同数焰','下次连对，消除所有与答案数字相同的晶石。','M12 2q1 6-4 10l-2-4q-8 13 6 14 13-2 6-15l-2 5q0-6-4-10Z','fire'],
  ['烈焰十字','下次连对，消除答案所在的一行一列。','M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z','cross'],
  ['日轮燎原','下次连对，烧掉答案的行、列和两条斜线。','M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3M12 7a5 5 0 1 0 .1 0Z','sun']
 ],
 [
  ['潮汐换石','把相邻一格变成答案。没有合适的开头时，会先帮你选好。','M12 2Q4 12 5 16a7 7 0 0 0 14 0Q20 12 12 2ZM9 15q0 3 3 3'],
  ['星海涟漪','下次连对，消除答案格和周围一圈晶石。','M12 3a9 9 0 1 0 .1 0ZM12 8a4 4 0 1 0 .1 0Z','ring'],
  ['星潮漫天','下次连对，海浪会清空整块棋盘。','M2 16Q4 3 15 4q7 1 6 8-3-4-6-2t2 6M2 20q3-3 7-1t6 0 7 0','ocean']
 ]
]
const canJoin=id=>id===0||id>=3||state.xp[id]>0||position()>=[0,10,20][id]
const stageOf=id=>tiers.filter(t=>level(id)>=t.lv).length-1
// 地图与战斗使用首领总称；立绘按伙伴槽位和阶段取名。
const guardianNames=[
 [names[0],'弦月狐','星月狐'],
 [names[1],'焰翎雀','烈阳雀'],
 [names[2],'海翼龙','沧澜龙']
]
function partnerName(id,n=stageOf(id)){return guardianNames[id]?.[n]??names[id]}
function growth(id,n){
 let t=tiers[n],k=id%3
 let [title,desc,path,power]=lineages[k][n],xp=(t.lv-1)*5
 let gate=!canJoin(id)?'通过第 '+[30,10,20][id]+' 关'+(n?'后培养至 '+t.lv+' 级':'解锁'):level(id)>=t.lv?'已收录':'还差 '+(xp-state.xp[id])+' 经验'
 return {title,desc,power,gate,ready:canJoin(id)&&level(id)>=t.lv,
 icon:`<svg aria-hidden="true" class="badge b${k}" viewBox="0 0 24 24"><path d="${path}"/></svg>`}
}
function partnerCard(id){
 const current=id===state.pet,playing=game&&game.id===id
 const status=current?partnerStatus(id):playing?'改回出战':'出战'
 return `<article class="dexCard${current?' picked':''}">
  <button class="dexInfo" onclick="partnerPage(${id})" aria-label="查看${partnerName(id)}的资料和技能">
   ${portrait(id)}<b>${partnerName(id)}</b><small>Lv.${level(id)} <span>详情 ›</span></small>
  </button>
  <button class="dexPick" aria-label="${partnerName(id)} · ${status}" onclick="choose(${id})" ${current?'disabled':''}>${current?'✓ ':''}${status}</button>
 </article>`
}
function book(bossesOnly=false){
 const heads=`<div class="dexViews" role="group" aria-label="图鉴分类">
  <button aria-pressed="${!bossesOnly}" onclick="book()">出战伙伴</button>
  <button aria-pressed="${bossesOnly}" onclick="book(true)">守关首领</button>
 </div>`
 const guardians=()=>`<div class="family">${pets.map((_,i)=>`<button onclick="family(${i})"><img src="${tripStage()?tiers[tripStage()].art[i]:avatar(i)}" alt="">${partnerName(i,tripStage()||stageOf(i))}<small>第 ${[30,10,20][i]+Math.floor(position()/tripSize)*tripSize} 站</small><b>看形态 ›</b></button>`).join('')}</div>
 <p class="dexTip">点头像查看三种形态、技能和成长记录。</p>`
 const party=()=>`<div class="dexGrid">
  ${[MOUSE,...Object.keys(roster).map(Number)].map(partnerCard).join('')}
  ${state.photo?partnerCard(3):`<button class="dexAdd" onclick="$('#photo').click()"><span>＋</span><b>我的伙伴</b><small>导入并出战</small></button>`}
 </div>
 <div class="dexTip">${game?'本关继续使用'+partnerName(game.id)+'，换伙伴下关生效。':'点头像看技能，点「出战」换伙伴。'}</div>
 ${state.photo?'<div class="photoTools"><button onclick="document.getElementById(\'photo\').click()">更换图片并出战</button><button onclick="removePhoto()">移除图片</button></div>':''}
 <input type="file" id="photo" hidden accept="image/png,image/jpeg,image/webp" onchange="readPhoto(this.files[0])">
 <div id="feedback" role="status"></div>`
 modal('伙伴图鉴',`<div class="dex">${heads}${bossesOnly?guardians():party()}</div>`)
}
function partnerPage(id){
 const xp=state.xp[id],selected=state.pet===id,pet=roster[id]
 const type=id===MOUSE?'敏捷型 · 当前'+current().name+'系':id===3?'自定义伙伴':pet.type
 const help=id===MOUSE?'初始火系。答对 3 题即可任选另一系，能量跨关保留，等级不限制切系。宝箱招式与首招二选一。':id===3?'使用月角狐的成长技能，点击招式可查看解锁条件。图片只保存在本机。':pet.help
 const playing=game?.id===id
 const queued=game&&game.id!==state.pet
 const label=selected?(queued?'✓ 已指定下关出战':'✓ 当前出战伙伴'):
  playing?'改回下关出战':game?'指定下关出战':'选择'+partnerName(id)+'出战'
 modal(partnerName(id),`<div class="dexProfile" tabindex="0" role="region" aria-label="伙伴资料与技能">
  <div class="dexStats">${portrait(id)}<div><b>${type}</b><strong>Lv.${level(id)}　${xp} 经验</strong>
   <progress max="5" value="${xp%5}" aria-label="本级经验"></progress><small>再得 ${5-xp%5} 经验升级</small></div></div>
  ${skillTheater.panel(false,id===3?7:id-3)}
  <details><summary>查看完整规则</summary><p>${help}</p></details>
 </div>
 <div class="dexAction">
  ${queued?`<small>${queuedPartner(game)}</small>`:''}
  <div id="feedback" role="status"></div>
  <button type="button" class="go" onclick="choose(${id})" ${selected?'disabled':''}>${label}</button>
 </div>`)
 const back=document.createElement('button')
 back.type='button';back.className='dexReturn';back.textContent='‹ 返回'
 back.onclick=()=>{
  book()
  dialog.querySelector('[onclick="partnerPage('+id+')"]')?.focus({preventScroll:true})
 }
 dialog.querySelector('.row').prepend(back)
 dialog.scrollTop=0
}

function family(id){
 const joined=state.xp[id]>0,phase=stageOf(id)
 modal(partnerName(id,tripStage()||stageOf(id))+' · 首领图鉴',`<div class="lineage">
 <div class="familyTabs">${pets.map((_,i)=>`<button aria-pressed="${id===i}" onclick="family(${i})">${names[i]}</button>`).join('')}</div>
 <div class="evoStats">${joined?'Lv.'+level(id)+'　'+state.xp[id]+' 经验':'第 '+[30,10,20][id]+' 站守关'}<button onclick="book(true)">‹ 全部首领</button></div>
 <div class="stages">${tiers.map((t,n)=>{
 const m=growth(id,n),active=joined&&n===phase
 return `<article class="form b${id} ${active?'activeForm':''}"><button class="formArt" aria-label="放大${partnerName(id,n)}${t.name}形态" onclick="inspectForm(${id},${n})"><img src="${t.art[id]}" alt="${partnerName(id,n)}${t.name}形态"><span>${partnerName(id,n)} · ${t.name} · Lv.${t.lv}</span></button>
 <div class="formInfo"><div class="skillHeading">${m.icon}<strong>${m.title}</strong></div><div class="abilityText">${m.desc}</div><small>${active?'旧档形态 · ':''}${tripMode(n*tripSize)} · ${state.guardianWins?.[partnerName(id,n)]?'✓ 已击败':'待挑战'}</small></div></article>`
 }).join('')}</div>
 <p class="sub">每趟 30 站，首领按地图趟数变换形态，击败后点亮记录。图鉴保留旧版等级和招式，通关经验只给出战伙伴。</p>
 <button class="go" onclick="book()">选择出战伙伴</button></div>`)
 dialog.scrollTop=0
}
function inspectForm(id,n){
 let t=tiers[n],m=growth(id,n)
 modal(partnerName(id,n)+' · '+t.name,`<img class="inspect" src="${t.art[id]}" alt="${partnerName(id,n)} · ${t.name}"><div class="skillHeading">${m.icon}${m.title} · Lv.${t.lv}</div><p>${m.desc}</p><small>首领图鉴 · 仅供查看</small><button class="go" onclick="family(${id})">返回成长图鉴</button>`)
 dialog.scrollTop=0
}
function skill(){
 if(busy)return
 if(game.id===MOUSE)return mouseSkill()
 if(roster[game.id])return powerInfo(game.id)
 let g=game
 modal('伙伴技能',tiers.map((t,n)=>{
  let m=growth(g.id,n)
  return `<button class="move" onclick="cast(${t.action})" ${g.spent||!m.ready?'disabled':''}><span class="skillHeading">${m.icon}${m.title} · ${t.lv} 级${m.ready?'':'解锁'}</span><small>${m.desc}</small></button>`
 }).join('')+extra.map((name,i)=>`<button class="move" onclick="cast(${i+2})" ${g.spent||!state.chests[i]?'disabled':''}>${name} · 地图宝箱<small>${extras[i]}</small></button>`).join('')+'<p class="sub">每关只能选用一个技能。</p>')
}

