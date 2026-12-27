function header(){
 const menu=$('#moreMenu'),trigger=$('#moreButton')
 if(!trigger.onclick){
  const toggle=open=>{
   trigger.setAttribute('aria-expanded',String(open))
   menu.hidden=!open
  }
  trigger.onclick=()=>{if(menu.hidden)refreshWeek();toggle(menu.hidden)}
  menu.addEventListener('click',e=>{if(e.target.closest('button'))toggle(false)})
  document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!e.target.closest('.moreWrap'))toggle(false)})
  document.addEventListener('focusin',e=>{if(!menu.hidden&&!e.target.closest('.moreWrap'))toggle(false)})
  document.addEventListener('keydown',e=>{
   if(!menu.hidden&&e.key==='Escape'){toggle(false);trigger.focus()}
  })
 }
}
function refreshWeek(){
 const startDay=(new Date().getDay()+6)%7
 $('#weekMini').innerHTML=`<span>${local?(state.days[date()]?'今天已打卡 · 连续 '+streak()+' 天':'完成 1 关，点亮今天'):'浏览器未允许保存记录'}</span>
 <div>${[...'一二三四五六日'].map((s,i)=>`<b class="${state.days[date(offset(i-startDay))]?'lit':''}" ${i===startDay?'aria-current="date"':''}>${s}</b>`).join('')}</div>`
}
function configureMath(){
 const draft={mode:state.mode,max:state.max,table:state.table}
 function group(labels,values,name){
  return `<div class="grid" style="grid-template-columns:repeat(${values.length===4?4:3},1fr)">${labels.map((label,i)=>
   `<button class="choice ${draft[name]===values[i]?'on':''}" type="button" aria-pressed="${draft[name]===values[i]}" data-field="${name}" data-value="${values[i]}">${label}</button>`).join('')}</div>`
 }
 function drawOptions(){
  const m=draft.mode,nums=m===4?ranges.slice(1):ranges
  $('#mathOptions').innerHTML='<label>题型</label>'+group(modes,modes.map((_,i)=>i),'mode')+
   (m===3?'<p>找朋友，两个数加起来等于 10。</p>':m>=6?'<label>口诀范围</label>'+group(['到 3','到 5','到 9'],[3,5,9],'table'):
   '<label>数字范围</label>'+group(nums.map(n=>n+' 以内'),nums,'max'))
 }
 modal('换练习',`<div id="mathOptions"></div><p id="modeError" role="alert"></p><button id="applyPractice" class="go">确定</button>`)
 drawOptions()
 $('#mathOptions').onclick=e=>{
  const btn=e.target.closest('button[data-field]')
  if(!btn)return
  draft[btn.dataset.field]=Number(btn.dataset.value)
  if(draft.mode===4&&draft.max===10)draft.max=20
  drawOptions()
  $('#mathOptions').querySelector('[data-field="'+btn.dataset.field+'"][aria-pressed=true]').focus({preventScroll:true})
 }
 $('#applyPractice').onclick=()=>{
  const next={...state,...draft}
  if(!save(next)){$('#modeError').textContent=saveProblem;return}
  state=next;dialog.close();home()
 }
}
// Coordinates are percentages of the desktop landscape. The full map remains one tap away.
function landscapeRoute(zone,station){
 const points=[[8,62],[17,51],[26,46],[35,53],[44,61],[53,65],[62,59],[70,48],[78,40],[89,44]]
 const last=guardian(zone+1)
 const segments=points.slice(1).map(([x,y],i)=>{
  const [a,b]=points[i]
  return `<path class="${i<station?'passed':''}" d="M${a} ${b} L${x} ${y}" vector-effect="non-scaling-stroke"/>`
 }).join('')
 return `<span class="landRoute" aria-hidden="true">
  <svg viewBox="0 0 100 100" preserveAspectRatio="none">${segments}</svg>
  ${points.map(([x,y],i)=>`<span class="landPin ${i===station?'reached':i<station?'visited':''}${i===9?' summit':''}" style="left:${x}%;top:${y}%">
   ${i===9?`<img src="${last.art}" alt=""><small>${last.name}</small>`:i<station?'✓':i+1}
  </span>`).join('')}
 </span>`
}
function launchPanel(){
 const n=position(),zone=zones[zoneOf(n)],station=n%zoneSize,enemy=boss(n),size=gridSide(n)
 return `<div class="card launchPanel">
  <button class="stageMap" data-phase="${tripStage(n)}" style="--panorama:url('${zone.sky}')" onclick="atlas()" aria-label="查看地图，${zone.name}，${area()}，第 ${station+1} 站">
   ${zoneAir(zoneOf(n),'home')}${landscapeRoute(zoneOf(n),station)}
   <span class="stationLine">${zone.name}　·　第 ${total()+1} 关${tripStage(n)?" · "+tripMode(n):""}</span>
   <span class="mapName">${area()}<span>地图 ›</span></span>
   <span class="routeLine"><span class="routeMarks">${Array.from({length:zoneSize},(_,i)=>`<i class="${i===station?'here':i<station?'past':''}"></i>`).join('')}</span>${station+1}/10 站</span>
   ${enemy?`<span class="guardianHint">首领 ${guardian(enemy).name} · ${bossLessons[enemy-1].title}</span>`:''}
  </button>
  <div class="launchBody">
   ${subjects()}
   <div id="mathPanel">
    <button class="practicePick" onclick="configureMath()"><span><b>${modes[state.mode]}</b><small>${scope()} · ${ROUND_SIZE} 题</small></span><strong>换练习 ›</strong></button>
    <div class="actions">
     <button class="go playMode" onclick="chainStart()"><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M7 24L16 8L25 24"/><circle cx="7" cy="24" r="4"/><circle cx="16" cy="8" r="4"/><circle cx="25" cy="24" r="4"/></svg><span>连线闯关</span><small>${size}×${size}</small></button>
     <button class="choice playMode" onclick="start()"><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M5 16a9 9 0 1 1 16-7M8 12a5 5 0 1 1 10 0"/><path d="M12 20V11a2 2 0 0 1 4 0v6l3-1 3 1 4 2q2 1 1 5l-2 6H14l-7-9q-1-4 3-3z"/></svg><span>点选闯关</span><small>三选一</small></button>
    </div>
   </div>
  </div>
 </div>`
}
