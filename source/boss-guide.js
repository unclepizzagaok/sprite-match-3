// Demonstrations use their own tiles and counters. Never run a live game move.
const bossLessons=[
 {title:'旋风洗牌',icon:'↻',color:'#ffac67',hint:'等风停，再看数字。位置换了，算式没变。',
  tap:'三个选项会换位置。记住答案，别记第几列。',
  text:['先看清 3、4 和 7 在哪里。','旋风把数字吹到了新位置！','找到新的 3 和 4，往下转弯。','沿亮格连 3 → 4 → 7。']},
 {title:'潮雾藏数',icon:'☁',color:'#72deff',hint:'先连看得见的数字，连对一次就能驱散迷雾。',
  tap:'一列会被锁住。正确答案在另外两列里。',
  text:['先找相邻的 3、4 和 7。','四格被雾锁住了，问号不能选。','沿亮格连 3 → 4 → 7。','答对了！四个数字重新出现。']},
 {title:'月影炸弹',icon:'✹',color:'#e6a2ff',hint:'绕开有炸弹的红格。主动碰到扣 1 点血，技能扫到不扣。',
  tap:'避开带炸弹的选项。一次点错兼踩雷只扣 1 点。',
  text:['看看哪条路能连出 3 ＋ 4。','两颗炸弹出现了，避开红格。','碰到一颗炸弹，爆炸扣 1 点血。','换条安全路线，连 3 → 4 → 7。']}
]
let bossTimer
function stopBossGuide(){clearTimeout(bossTimer);bossTimer=null}
dialog.addEventListener('close',()=>{if(!dialog.open)stopBossGuide()})
function showBossGuide(zone,manual=false,move=zone){
 if((game&&!manual)||!zones[zone]||!bossLessons[move])return
 stopBossGuide()
 const spec=bossLessons[move],g=guardian(zone+1)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const board=[9,3,4,1,2,6,7,5,8,12,10,14,11,16,13,15]
 const order=[9,11,8,13,12,0,1,2,3,4,5,6,7,10,14,15]
 const fog=[0,4,10,13],mines=[5,11]
 let frame=0,playing=!reduced
 modal('首领绝招',`<div class="bossLesson${manual?" manual":""}" style="--tone:${spec.color}">
 <div class="lessonHead"><img src="${g.art}" alt="${g.name}"><div><small>${zones[zone].name} · 第 10 站</small><h3>${g.name} · 招式体验</h3><b>第 ${castTurns(position()).join("、")} 题 · ${bossLessons[zone].title}</b></div></div>
 <div class="attackTabs" role="group" aria-label="切换演示">${bossLessons.map((m,i)=>`<button type="button" aria-pressed="${i===move}">${m.title}</button>`).join('')}</div>
 <div class="exampleLine"><strong>示例 3 ＋ 4</strong><span class="practiceHp"></span></div>
 <div class="proofGrid" aria-hidden="true"></div>
 <div class="stepText" aria-live="polite"></div>
 <div class="filmKeys"><button class="playPause"></button><button class="advanceFrame">下一步 ›</button><button class="replay">↻ 重播</button></div>
 <p><b>连线</b>　${spec.hint}</p><p><b>点选</b>　${spec.tap}</p>
 <div class="sub">正式关卡目前有 ${ROUND_SIZE} 点首领体力。答完第 ${zone===1?'2、4':'2'} 题会出现护盾，加赛答对即可继续。${tripStage()?"狂暴值满时，下一道没有固定绝招的题会追加攻击。":""}实战有 6 点血，答错或踩雷扣 1 点。这里的演示不扣血、不扣分。</div>
 <button class="pill backAtlas">‹ 返回${manual?'手册地图':zones[zone].name}</button></div>`)
 const root=dialog.querySelector('.bossLesson'),get=s=>root.querySelector(s)
 root.querySelectorAll('.attackTabs button').forEach((btn,i)=>{
  btn.onclick=()=>{
   showBossGuide(zone,manual,i)
   dialog.querySelector('.attackTabs [aria-pressed=true]').focus({preventScroll:true})
  }
 })
 function drawStep(){
  stopBossGuide()
  if(!root.isConnected||!dialog.open)return
  root.dataset.frame=frame
  const shifted=move===0&&frame>0,route=shifted?[6,7,11]:[1,2,6]
  const cells=shifted?order:board.map((_,i)=>i)
  get('.proofGrid').innerHTML=cells.map((src,i)=>{
   const locked=move===1&&(frame===1||frame===2)&&fog.includes(i)
   const bomb=move===2&&mines.includes(i)&&(frame===1||frame>=2&&i===11)
   const blast=move===2&&frame===2&&i===5
   const step=route.indexOf(i)
   const lit=step>=0&&(frame===3||frame===2&&(move===1||move===0&&step<2))
   const attrs=[locked?'mist':'',bomb?'danger':'',blast?'explode':'',lit?'lit':'',shifted&&frame===1?'swirl':'',move===1&&frame===3&&fog.includes(i)?'unveiled':''].join(' ')
   return `<span class="${attrs}" style="--dx:${(src%4-i%4)*112}%;--dy:${((src>>2)-(i>>2))*112}%;--delay:${Math.max(0,step)*.15}s">${locked?'?':blast?'💥':board[src]}${bomb?'<i>💣</i>':lit?'<i>'+(step+1)+'</i>':''}</span>`
  }).join('')
  get('.stepText').textContent=(frame+1)+'/4　'+spec.text[frame]
  get('.practiceHp').textContent=move===2?'演示血量 ♥ '+(frame>=2?5:6)+'/6':spec.icon+' '+spec.title
  get('.playPause').textContent=playing?'暂停':frame===3?'再看一次':'播放'
  if(playing)bossTimer=setTimeout(()=>{
   if(frame===3){playing=false;get('.playPause').textContent='再看一次';return}
   frame++;drawStep()
  },2050)
 }
 get('.playPause').onclick=()=>{
  playing=!playing
  if(playing&&frame===3)frame=0
  drawStep()
 }
 get('.advanceFrame').onclick=()=>{playing=false;frame=(frame+1)%4;drawStep()}
 get('.replay').onclick=()=>{playing=true;frame=0;drawStep()}
 get('.backAtlas').onclick=()=>{stopBossGuide()
  if(manual){
   guide(2)
   dialog.querySelectorAll('.manualBoss')[zone].focus()
   return
  }
  atlas(zone);dialog.querySelector('.port:last-of-type').focus({preventScroll:true})}
 drawStep()
}
// A real backdrop tap begins and ends outside the panel. A drag from content
// or a click within dialog padding must not dismiss the handbook or another modal.
function onManualBackdrop(e){
 if(e.target!==dialog||!dialog.open||!dialog.querySelector('.manual'))return false
 const r=dialog.getBoundingClientRect()
 return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom
}
let manualDown=null
dialog.addEventListener('pointerdown',e=>{
 manualDown=e.isPrimary&&e.button===0&&onManualBackdrop(e)?[e.clientX,e.clientY]:null
})
dialog.addEventListener('pointercancel',()=>{manualDown=null})
dialog.addEventListener('click',e=>{
 const start=manualDown
 manualDown=null
 if(start&&onManualBackdrop(e)&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<9)dialog.close()
})
