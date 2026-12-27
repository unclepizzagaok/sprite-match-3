function collect(i){
 if(state.chests[i]||total()<(i?5:2))return
 state.chests[i]=true;save();atlas()
 $('#place').textContent='学会了「'+extra[i]+'」！'+extras[i]+' 流光鼠或自定义伙伴可在连线闯关时选择。'
}
function demoBoard(type){
 const row=type==='star'?[0,1,5]:type==='hammer'?[1,4,5,6,7,9,13]:type==='mist'?[1,4,5,6,9]:type==='tap'?[1,4,7]:Array.from({length:16},(_,i)=>i)
 const labels=type==='tap'?['◆','◆','◆','13','15','16','◆','◆','◆']:[8,7,4,5,3,15,9,6,5,1,8,7,6,2,3,4]
 return `<div aria-hidden="true" class="demoGrid ${type}">${labels.map((n,i)=>`<i class="${row.includes(i)?'lit':''}" style="--delay:${Math.max(0,row.indexOf(i))*.09}s">${n}</i>`).join('')}</div>`
}
function turtleDemo(){
 return `<div class="reel" aria-label="紫雾龟技能演示，不改变进度">
 <div class="reelStep"><img src="${moss.art}" alt="普通紫雾龟"><div><b>喷毒</b><small>答对后，消掉答案格和紧邻的上下左右。</small></div>${demoBoard('mist')}</div>
 <div class="fury"><span>愤怒 10/10</span><i></i><strong>点「巨化」↓</strong></div>
 <div class="reelStep giantStep"><img src="${moss.giant}" alt="巨化紫雾龟"><div><b>毒炮</b><small>接下来两题清屏，之后恢复喷毒。</small></div>${demoBoard('cannon')}</div>
 <small>演示 · 点选模式下喷毒消 5 格，毒炮消 9 格。</small></div>`
}
function guide(page=0){
 const chapters=['怎么玩','技能道具','地图','成长积分']
 const card=(art,title,body)=>`<div class="lesson">${art}<div><b>${title}</b><p>${body}</p></div></div>`
 const portraitFor=id=>`<img src="${avatar(id)}" alt="${names[id]}">`
 const content=[
 ()=>card(demoBoard('star'),'连线 · 8 ＋ 7 ＝ 15','先点 8，再向右点 7，往下点 15。可以转弯或滑动，不能斜走。再点已选数字可以退回。')+
 card(demoBoard('tap'),'点选 · 找到 15','点正确答案消一整列。连续 3 题首次答对，点选会清屏，连线额外消一行。')+
 '<p>英语和拼音用点选练习，点卡片听读，闯关时可以重听。每关可免费提示一次，换玩法、换学科或重进都不恢复。连线按棕色角标起步，答案自己找。比大小只标一格。点选给思路，星盘另算。答错不扣分，可以重试。每关 10 道正式题，不倒计时。</p>',
 ()=>skillTheater.panel()+'<details class="sdRules"><summary>伙伴和道具说明 · 巨化演示</summary>'+card(demoBoard('star'),'星盘 · 照亮路线','连线闯关中先做一道充能题，答对后按角标顺序连起来。')+
 card(demoBoard('hammer'),'雷锤 · 十字消除','充能后下次连对，消掉答案所在的一行一列。两个道具各有一次机会，答错仅该道具本关失效。')+
 card(portraitFor(4),'流光鼠 · 自由切系','答对 3 题点能量条，任选另一系。火扫行、水十字、电清屏。首招直接用。出招后要满能切到不同系，再攒满才能追加新系大招。')+
 card(portraitFor(5),'涟电龙 · 自选招式','喷水、小水炮、大水弹消耗 0、1、2 点。每题一招，答对攒 1 点，满 5 点才可放电。')+
 '<h3>紫雾龟 · 巨化演示</h3>'+turtleDemo()+'<p>'+moss.help+'</p>'+
 [7,8].map(id=>card(portraitFor(id),names[id],roster[id].help)).join('')+
 '<p>点能量条看详情。充能题和护盾题不增加能量、积分或正式答题数。</p></details>',
 ()=>zones.map((z,i)=>`<button type="button" class="lesson manualBoss" onclick="showBossGuide(${i},true)"><img src="${guardian(i+1).art}" alt=""><span><b>${z.name} ${gridSide(i*zoneSize)}×${gridSide(i*zoneSize)} · ${guardian(i+1).name}</b><br>${z.stops[0]} → ${z.stops[4]} → ${z.stops[9]}<br><strong>▶ 看绝招预演</strong></span></button>`).join('')+
 '<p>连线每换一张地图扩大一圈，点选仍是三选一。每张地图 10 站，最后一站挑战首领。答对一次削减 1 点体力，遇到护盾先答加赛题。</p><p>首领战有 6 点血。第 4、8 题小心绝招！赤羽雀洗牌，星潮龙藏数，月角狐放炸弹。正式题、护盾题答错或碰到炸弹扣 1 点血。一次只扣 1 点，技能扫到炸弹不扣血。血量用完，本次挑战结束，已结算的进度保留。</p><p>第一趟 30 站通关后开启狂暴模式，第二趟通关后开启觉醒模式。第二趟起普通关会有一次冰封，先答对明牌即可解冻。首领战每道正式题答错或踩雷最多加 1 点狂暴，连续两题一次答对减 1 点。满 2 点后，在下一道没有固定绝招的题追加攻击。觉醒模式还会在第 6 题出招。每张图有 3 次随机奇遇，闯关时点亮的奇遇条可以打开小游戏。也可在本趟地图补玩。集章不计分，不影响通关。累计通过 2、5 关后记得去地图开宝箱。流光鼠与自定义伙伴在连线中可选宝箱招式，与伙伴首招二选一，选宝箱后本关不能再出招。</p>',
 ()=>card('<div class="bigCoin">'+tokenIcon+'</div>','消 6 格，得 75 分','每格 10 分，从第 4 格起每格再奖 5 分。重叠只算一次，答错不扣分，通关才保存。')+
 card('<div class="example">★ ★ ★</div>','星星看进度，经验看等级','每关 10 题，通关获得 10 经验，守关再加 5。每 5 经验升一级。新伙伴只升级，切系和巨化不算进化。')+
 '<p>通关自动打卡。本机周榜按周一至周日获得的经验排名，试玩不参榜。守关图鉴保留旧版 3 级进阶、5 级终极的成长记录。</p>'
 ]
 modal('探险手册',`<div class="manual"><div class="chapters">${chapters.map((n,i)=>`<button aria-pressed="${i===page}" onclick="guide(${i})">${n}</button>`).join('')}</div>${content[page]()}<button class="go" onclick="dialog.close()">知道了</button></div>`)
 dialog.scrollTop=0
}
