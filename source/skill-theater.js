// Training boards are local examples, never the live game or the saved player.
const skillTheater=(()=>{
 const groups=['道具','流光鼠','涟电龙','紫雾龟','晶露蛇','风鼓球','宝箱','自定义']
 const colors={gold:'#ffda84',fire:'#ff9973',wave:'#75dcff',venom:'#dba5ff',wind:'#81f3da'}
 function demo(side){
 const labels=Array.from({length:side*side},(_,j)=>1+(j*5)%13)
 const route=[side,side+1,side+2],answer=route[2]
 labels.splice(side,3,8,7,15)
 const {col,row:rowOf,corners}=grid(side)
 const along=(test)=>labels.flatMap((_,j)=>test(j)?[j]:[])
 const row=j=>rowOf(j)===rowOf(answer),cross=j=>row(j)||col(j)===col(answer)
 const all=()=>true
 const toolRule='只在连线闯关使用。每件每关一次，充能题答错，这件道具本关失效，不扣血。'
 const tapRule='以答对中间一列为例，不叠加三连击。'
 function powerMoves(pet,color,conditions){
  return pet.moves.map((m,i)=>({
   name:m.name,color:typeof color==='string'?color:color[i],
   condition:conditions[i],desc:m.desc,art:pet===moss&&i===1?pet.giant:pet.art,
   cells:m.link(answer,labels.slice()),tap:m.tap
  }))
 }
 function guard(pet){
  // The real miss handler runs only on a fresh, artificial round.
  const sample={i:1,chain:1,miss:false},isSnake=pet===snake
  const fmt=p=>isSnake?p.scales+' 片':p.shield?'有盾':'无盾'
  const before=fmt(pet.power(sample))
  pet.onMiss(sample);sample.miss=true
  const after=fmt(pet.power(sample))
  return {name:isSnake?'护心鳞':'云盾',art:pet.art,color:isSnake?'venom':'wind',
   condition:isSnake?'每关 2 片，已有连击时首次答错用 1 片。':'开局有 1 面盾，每次旋风后恢复到 1 面。',
   desc:'有保护时，同题再错不重复扣。重试答对保留原连击，不多加一次。没有连击时不消耗。',
   steps:[['已连对','1 题',before],['答错','护住连击',after],['重试答对',sample.chain+' 连击',after]]}
 }
 function catalog(g){
  if(g===0)return [
   {name:'星盘',color:'gold',symbol:'✧',condition:'答对充能题，跟着角标连。',desc:toolRule,cells:route,guide:true},
   {name:'雷锤',color:'gold',symbol:'ϟ',condition:'充能成功后，下次连对消一行一列。',desc:toolRule,cells:along(cross)}]
  if(g===1)return elements.map((e,i)=>({
   name:e.move,label:'看'+e.name+'系',art:skins[i],color:['fire','wave','gold'][i],
   condition:'首招直接准备。出招后满能换系，再攒满才能准备新系大招。',desc:'连线：'+e.link+' 点选：'+e.tap,
   cells:along([row,cross,all][i]),tap:[5,6,9][i]}))
  if(g===2)return powerMoves(rill,['wave','wave','wave','gold'],rill.moves.map(m=>
   m.cost===rill.cap?'满 5 点才能选，耗 5 点。':m.cost?'耗 '+m.cost+' 点。答对后补 1 点。':'默认喷水，不耗能量。答对攒 1 点。'))
  if(g===3){
   const [spray,cannon]=powerMoves(moss,'venom',['普通形态答对自动喷毒。','巨化后两题用毒炮代替喷毒。'])
   return [spray,{name:'巨化',art:moss.art,color:'venom',condition:'满 10 点后，点愤怒条，再点「立即巨化」。',desc:moss.help,
    steps:[['普通','愤怒 10/10','可巨化',moss.art],['点巨化','毒炮 × 2','不攒愤怒',moss.giant],['完成两题','恢复喷毒','愤怒 0/10',moss.art]]},cannon]
  }
  if(g===4||g===5){
   const pet=g===4?snake:puffball
   const moves=powerMoves(pet,g===4?'venom':'wind',pet.moves.map((m,i)=>{
    const turns=Array.from({length:ROUND_SIZE},(_,j)=>pet.power({i:j}).move===m?j+1:0).filter(Boolean)
    return i?'第 '+turns.join('、')+' 题答对自动清屏。':g===4?'普通招沿两行折返。每答对 3 题，下一题放大招。':'朝棋盘中心吹。每答对 2 题，下一题放大招。'
   }))
   return [...moves,guard(pet)]
  }
  if(g===6)return extra.map((name,i)=>({name,symbol:i?'➹':'✦',color:'gold',desc:extras[i],
   condition:'累计过 '+[2,5][i]+' 关后在地图开宝箱。流光鼠和自定义伙伴可用，与首招二选一，不能靠切系重复使用宝箱。',
   cells:along(j=>i?Math.abs(col(j)-col(answer))===Math.abs(rowOf(j)-rowOf(answer)):corners.includes(j))}))
  // Custom portraits use the first legacy line. Do not attach previews to bosses.
  return lineages[0].map(([name,desc],i)=>({name,desc,symbol:'☾',color:'wind',
   condition:'自定义伙伴 '+tiers[i].lv+' 级可用。每关选一招。',
   cells:i===0?route.slice(0,-1):along(i===1?row:cross),guide:i===0,showPath:i===2}))
 }
 function sample(m,tap,mouseIndex){
  if(m.steps)return `<div class="sdFrames">${m.steps.map(([action,main,note,art],i)=>`<div style="--i:${i}"><span>${action}</span>${art?`<img src="${art}" alt="">`:`<em>${['★','◆','★'][i]}</em>`}<b>${main}</b><small>${note}</small></div>`).join('')}</div>`
  // Row-major 3×3 here; the real entry view lays out its three columns separately.
  const hits=tap?[1,4,7,...(m.tap===5?[0,2]:[2,5,8,0,3,6].slice(0,m.tap-3))]:m.cells
  const path=tap?[1,4,7]:m.guide?m.cells:route
  const marked=new Set([...hits,...path])
  const grid=tap?['◆','◆','◆',13,15,16,'◆','◆','◆']:labels
  const fx=m.name==='双弯毒泡'?'bend':m.name==='满岛毒花'?'bloom':m.name==='雷锤'||m.name==='电尾雷暴'||m.name==='霹雳闪'?'bolt':m.color
  const trace=!tap&&fx==='bend'
    ? `<svg class="sdBend" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="100" d="M${hits.map(j=>[(col(j)+.5)*100/side,(rowOf(j)+.5)*100/side].join(' ')).join(' L')}"/></svg>`
    : ''
  const tip=m.guide?(hits.length===2?'亮出开头，自己找 15':'照亮 3 格，不直接消除'):'本次共消 '+marked.size+' 格'
  return `<div class="sdExample" data-effect="${fx}"><div style="--sdSize:${tap?3:side}" data-size="${tap?3:side}" class="sdGrid ${tap?'sdTap':''} ${m.guide?'sdGuide':''}" aria-hidden="true">
   ${grid.map((v,j)=>{
    const hit=hits.indexOf(j),step=path.indexOf(j)
    const num=!tap&&step!==-1?`<sup>${step+1}</sup>`:''
    return `<span data-cell="${j}" data-hit="${hit}" class="${hit!==-1?'sdPower ':''}${step!==-1?'sdPath':''}" style="--i:${hit<0?step:hit}">${v}${num}</span>`
   }).join('')}
  ${trace}</div><div><b>8 ＋ 7 ＝ 15</b>${mouseIndex!=null?`<small>${tap?'点选':side+'×'+side+' 连线'}示例</small><small>${tap?elements[mouseIndex].tap:elements[mouseIndex].link}</small><strong>${tip}</strong>`:`<small>${tap?"点选":side+"×"+side+" 连线"}示例</small><small>${tap?'点中间的 15':m.guide||m.showPath?hits.length===2?'按 ① ② 找开头':'按 ① ② ③ 找路线':'答案在第 2 行第 3 格'}</small><strong>${tip}</strong>
  <small>${m.guide?'看角标顺序':tap?'示例不含三连击':'金框是连线，亮底是技能。重叠只算一次。'}</small>`}</div></div>`
 }
 return {catalog,sample}
 }
 function choices(list,selected,attr){
  return list.map((text,i)=>`<button type="button" data-${attr}="${i}" aria-pressed="${i===selected}">${text}</button>`).join('')
 }
 function content(mouse,g,n,tap){
  const {catalog,sample}=demo(gridSide(game?.station??position()))
  const list=catalog(g),m=list[n]
  return `${mouse?'':`<div class="sdGroups" role="group" aria-label="选择演示对象">${choices(groups,g,'group')}</div>`}
   <div class="sdMoves" role="group" aria-label="选择演示技能">${choices(list.map(e=>e.label||e.name),n,'move')}</div>
   <div class="sdStage" style="--shade:${colors[m.color]}" data-sample="${m.name}">
    <div class="sdTitle" aria-live="polite">${m.art?`<img src="${m.art}" alt="">`:`<em>${m.symbol}</em>`}<strong>${m.name}</strong>
     ${m.tap?`<div role="group" aria-label="演示玩法">${choices(['连线','点选'],Number(tap),'mode')}</div>`:m.steps?'<small>两种玩法通用</small>':'<small>仅连线</small>'}</div>
    ${sample(m,tap&&m.tap,mouse?n:null)}
    <div class="sdCaption">${m.condition}</div>
    ${mouse?'':`<div class="sdDesc">${m.desc}</div>`}
   </div>`
 }
 function panel(mouse=false,group=0){
  const g=mouse?1:group,n=g===1?state.spark.element:0,tap=(mouse||group>=1&&group<=5)&&!!game&&!game.link
  return `<div class="sdPanel" data-mouse="${+mouse}" data-owner="${g}" data-index="${n}" data-entry="${+tap}" onclick="skillTheater.handle(this,event)">
   <div class="sdHeader">${mouse?'':'<strong>技能演示</strong>'}<small>${mouse?'仅预览，不切系、不耗能':'不耗能量，不影响答题'}</small><button type="button" aria-label="重新播放演示" data-replay>↻ 重播</button></div>
   <div class="sdBody">${content(mouse,g,n,tap)}</div>
  </div>`
 }
 function handle(el,event){
  const button=event.target.closest('button')
  if(!button||!el.contains(button))return
  const cfg=el.dataset,action=button.dataset
  if(action.group!=null){cfg.owner=action.group;cfg.index='0';cfg.entry='0'}
  if(action.move!=null)cfg.index=action.move
  if(action.mode!=null)cfg.entry=action.mode
  if(action.replay!=null){
   el.querySelectorAll('.sdStage *').forEach(node=>node.getAnimations().forEach(anim=>{anim.currentTime=0;anim.play()}))
   return
  }
  const body=el.querySelector('.sdBody')
  body.innerHTML=content(cfg.mouse==='1',+cfg.owner,+cfg.index,cfg.entry==='1')
  const field=Object.keys(action)[0]
  body.querySelector('[data-'+field+'="'+action[field]+'"]')?.focus({preventScroll:true})
 }
 return {panel,handle}
})()
