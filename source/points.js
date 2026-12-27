// Each completed round is recorded once in its owner's local-day bucket.
// Rule revisions must use a new version. Never reprice an earlier score.
const POINTS_VERSION=1
const pointsFor=count=>count*10+Math.max(count-3,0)*5
const sumPoints=day=>(day?.scoredRounds??[]).reduce((n,r)=>n+r.points,0)
const pointsTotal=(days=Object.keys(state.days))=>days.reduce((n,k)=>n+sumPoints(state.days[k]),0)
const tokenIcon='<svg aria-hidden="true" class="coin" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffb733" stroke="#fff1a9" stroke-width="2"/><path d="M12 4l6 8-6 8-6-8Z" fill="#bd6318"/><path d="M12 6l4 6-4 3-4-3Z" fill="#fff7ad"/></svg>'
function pointsHUD(g){
 const previous=g.clears[g.i-1]
 return `<div class="pointStrip" role="status" aria-atomic="true"><span>${tokenIcon}本关积分 <b class="pointsNow">${g.points}</b></span><span class="pointsDelta">${previous?'上次 +'+pointsFor(previous):'每格 10 分起'}</span></div><div class="rosterNote" role="status" ${queuedPartner(g)?'':'hidden'}>${queuedPartner(g)}</div>`
}
function scoreClear(g,number,count){
 // Called only after a correct answer, once the final set of cells is known.
 if(g.settled||number!==g.i||g.clears[number]!=null)return
 const delta=pointsFor(count)
 g.clears[number]=count
 g.points+=delta
 g.score+=count // Existing counter always means cells, not points.
 const bar=$('.pointStrip')
 if(bar){
  bar.querySelector('.pointsNow').textContent=g.points
  const earned=bar.querySelector('.pointsDelta')
  earned.textContent=count+' 格  +'+delta+' 分'
  earned.classList.add('justEarned')
 }
 const counter=$('footer .cellCount')
 if(counter)counter.textContent=g.score
}
function recordPoints(g,d){
 const records=d.scoredRounds??=[]
 records.push({version:POINTS_VERSION,...(familyLimits.isParent()?{parentPlay:true}:{}),round:total()+1,at:Date.now(),
  play:g.link?'link':'tap',...(g.lesson?{subject:lessonTypes[g.lesson][0],mode:g.lesson,range:null}:{subject:'数学',mode:state.mode,range:state.mode>=6?state.table:state.mode===3?10:state.max}),
  station:g.station,side:g.link?Math.sqrt(g.board.length):3,partner:g.id,boss:g.enemy,firstCorrect:g.right,clears:[...g.clears],points:g.points})
}
function pointSummary(g){
 const base=g.score*10
 return `<details class="scoreDetails">
 <summary>查看得分明细<span>消除 ${g.score} 格</span></summary>
 <p>基础 ${base} 分 ＋ 多消奖励 ${g.points-base} 分</p>
 <div class="pointList">${g.clears.map((count,i)=>`<span>第 ${i+1} 题</span><span>${count} 格</span><b>+${pointsFor(count)} 分</b>`).join('')}</div>
 <p>本周 ${pointsTotal(weekRange())} 分　累计 ${pointsTotal()} 分</p></details>`
}
function completionScreen(g,{t,earned,evolve,find,first,rounds}){
 const id=g.id,n=position(),zone=zones[zoneOf(n)],enemy=boss(n)
 const title=g.enemy?'击败了'+guardian(g.enemy,g.station).name:'第 '+t+' 关通过！'
 const reward=evolve?`<p class="newSkill">${id===3?'升级成功':tiers[stageOf(id)].name+'形态解锁'}！学会「${growth(id,stageOf(id)).title}」</p>`:''
 stage.innerHTML=`<div class="card result winCard">
 <div class="winHero">
  <img class="winPet ${id===MOUSE?'windMouse':''}" data-avatar="${id}" src="${avatar(id)}" alt="${partnerName(id)}">
  <div><h2>${title}</h2><div class="winName">${partnerName(id)}　Lv.${level(id)}</div><b>+${earned} 经验</b></div>
 </div>
 <div class="rosterNote" role="status" hidden></div>
 ${reward}
 ${tripUnlock(n)}
 <div class="roundTotals"><div>本关积分 <b>${tokenIcon}${g.points}</b></div><div>首次答对 <b>${g.right}/${ROUND_SIZE}</b></div></div>
 <div class="winPrimary"><button type="button" class="go continueRound">继续下一关 <span aria-hidden="true">→</span></button></div>
 <button type="button" class="peekRound" style="--sky:url('${zone.sky}')"><span>查看下一关</span><small>第 ${t+1} 关 · ${area(n)}</small><b aria-hidden="true">›</b></button>
 <div class="dailyLine"><b>✓ ${first?'打卡成功':'今日已打卡'}</b><span>今天完成 <strong>${rounds}</strong> 关</span><span>连续 <strong>${streak()}</strong> 天</span></div>
 ${local?'':'<p class="saveNotice">记录只在本次打开时有效</p>'}
 ${id>=MOUSE?`<div class="winPower">${roster[id]?.power?'<small>下关初始状态</small>':''}${meter(id)}</div>`:''}
 ${encounterBanner(g.station,true)}
 ${pointSummary(g)}
 <div class="winLinks"><button type="button" onclick="home();atlas()">${find?'发现宝箱 · 查看地图':'查看地图'}</button><button type="button" onclick="home()">回到首页</button></div>
 </div>`
 const next=$('.continueRound')
 next.onclick=()=>{if(!game&&next.isConnected){if(g.link)chainStart();else start(g.lesson)}}
 $('.peekRound').onclick=()=>{
  const size=gridSide(n)
  const kind=g.lesson?lessonLabel(g):modes[state.mode]+' · '+scope()
  const bossInfo=enemy?`<p class="nextBoss">${guardian(enemy).name}守关 · ${bossLessons[enemy-1].title}<br>第 ${castTurns(n).join("、")} 题发动绝招，答对护盾加赛题才能继续。</p>`:''
  modal('第 '+(t+1)+' 关 · '+area(n),`<div class="nextScene" style="--sky:url('${zone.sky}')">${zone.name} · 第 ${n%zoneSize+1} 站 · ${tripMode(n)}</div>
   <p>${kind} · ${ROUND_SIZE} 题<br>${g.link?size+'×'+size+' 连线':'点选三选一'} · ${partnerName(state.pet)}出战</p>
   ${bossInfo}<button class="go playNext">继续下一关</button>`)
  $('.playNext').onclick=()=>{dialog.close();next.click()}
 }
}
