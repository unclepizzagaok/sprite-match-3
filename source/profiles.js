// The existing isle-v1 key stays with the trial player. Named saves have their own keys.
// Only the active selection lives in sessionStorage, so two open tabs can play separately.
const playerPrefix=key+':user:', currentPlayerKey=key+':session'
let activeKey=key, savedRaw=null, saveProblem='', dirty=false
function freshPlayer(){
 return {mode:0,max:20,table:9,pet:8,days:{},xp:Array(names.length).fill(0),chests:[],
  spark:{element:0,energy:0},water:0,rage:{points:0,combo:0,left:0}}
}
function userKey(name){return playerPrefix+name.normalize('NFKC').trim().toLowerCase()}
function validName(s){return /^[\p{L}\p{N}_·-][\p{L}\p{N}\p{M}_· -]{0,11}$/u.test(s)&&!['试玩','试玩存档'].includes(s)}
// Ownership follows the existing key; never promote a trial save to a named one.
function ownedBy(id,profile){
 if(id===key)return profile.username==null||profile.username===''
 return typeof profile.username==='string'&&validName(profile.username)&&userKey(profile.username)===id
}
function parseSave(id,raw){
 if(raw===null){
  if(id!==key)throw Error('找不到这个玩家的存档。')
  return freshPlayer()
 }
 const data=JSON.parse(raw)
 if(!data||!data.days||typeof data.days!=='object'||Array.isArray(data.days)||
   (data.xp!=null&&!Array.isArray(data.xp))||
   !ownedBy(id,data))throw Error('存档无法读取。')
 const loaded={...freshPlayer(),...data}
 if(!data.xp)loaded.xp[0]=Object.values(data.days).reduce((sum,d)=>sum+d.rounds*LEGACY_SIZE,0)
 for(let i=0;i<names.length;i++)loaded.xp[i]??=0
 // Numeric slot strings in older records should behave like button selections.
 if(typeof loaded.pet==='string'&&/^\d+$/.test(loaded.pet))loaded.pet=Number(loaded.pet)
 if(!isPlayable(loaded.pet,loaded)){
  if(Number.isInteger(loaded.pet))loaded.legacyPartner=loaded.pet
  loaded.petFallback=true
  loaded.pet=8
 }
 return loaded
}
function readPlayer(id){
 const raw=localStorage.getItem(id)
 return {raw,player:parseSave(id,raw)}
}
function storageWarning(message){
 local=false;saveProblem=message
 const warning=$('#saveAlert')
 warning.textContent=message
 warning.hidden=false
}
function bootPlayer(){
 let id=key
 try{const previous=sessionStorage.getItem(currentPlayerKey);if(previous?.startsWith(playerPrefix))id=previous}catch{}
 try{
  let next=readPlayer(id)
  if(id!==key&&(!validAuth(next.player.auth)||sessionStorage.getItem(proofKey)!==next.player.auth.salt)){
   id=key;next=readPlayer(key)
  }
  state=next.player;activeKey=id;savedRaw=next.raw
 }catch{
  // Never replace a damaged or inaccessible save with a blank profile.
  state=freshPlayer();savedRaw=undefined
  storageWarning('存档读取失败。当前为临时试玩，原记录不会被覆盖。')
 }
}
function save(next=state){
 try{
  if(!ownedBy(activeKey,next)){
   if(next===state)dirty=true
   storageWarning('玩家与存档不匹配，已停止保存。请保留此页。')
   return false
  }
  if(localStorage.getItem(activeKey)!==savedRaw){
   if(next===state)dirty=true
   storageWarning('存档已在别处更新或不可用。为防覆盖，已停止写入。请保留此页。')
   return false
  }
  const raw=JSON.stringify(next)
  localStorage.setItem(activeKey,raw)
  savedRaw=raw;local=true;dirty=false;saveProblem=''
  $('#saveAlert').hidden=true
  return true
 }catch{
  if(next===state)dirty=true
  storageWarning('保存失败，请保留此页，检查浏览器存储空间后重试。')
  return false
 }
}
function isPlayable(i,player){
 return Number.isInteger(i)&&i>=3&&i<names.length&&(i!==3||!!player.photo)
}
function partnerStatus(i){
 if(game&&state.pet!==game.id){
  if(i===game.id)return '本关出战'
  if(i===state.pet)return '下关出战'
 }
 return i===state.pet?'已指定':'选我 ›'
}
function queuedPartner(g){
 return g&&g.id!==state.pet?'本关 '+partnerName(g.id)+' · 下关 '+partnerName(state.pet):''
}
function showPick(){book()}
function playerBar(){
 $('#playerButton').classList.toggle('parentActive',familyLimits.isParent())
 $('#playerName').textContent=activeKey===key?'试玩登录':state.username
 $('#playerButton').title=activeKey===key?'试玩存档 · 本机用户名登录':state.username+' · 切换玩家'
}
function accountError(text){$('#loginError').textContent=text}
// Passwords protect the in-game profile switch only. Saves themselves are local JSON.
const proofKey=currentPlayerKey+':proof'
const iterations=600000
const base64=bytes=>btoa(String.fromCharCode(...bytes))
function validAuth(a){
 return a?.method==='PBKDF2-SHA256'&&a.rounds===iterations&&typeof a.salt==='string'&&typeof a.digest==='string'&&
  atob(a.salt).length===16&&atob(a.digest).length===32
}
async function passwordProof(password,salt){
 const raw=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:Uint8Array.from(atob(salt),c=>c.charCodeAt(0)),iterations,hash:'SHA-256'},raw,256)
 return base64(new Uint8Array(bits))
}
function changePlayer(id,newName){
 if(game||busy||!$('#loginError'))return
 if(dirty&&!save())return accountError(saveProblem)
 try{
  if(id===key)return activate(key,readPlayer(key))
  const raw=localStorage.getItem(id)
  const isNew=raw===null
  if(isNew&&(!newName||!validName(newName)||userKey(newName)!==id))return accountError('该玩家不存在，请重新输入用户名。')
  const player=isNew?{...freshPlayer(),username:newName}:parseSave(id,raw)
  const setup=!Object.hasOwn(player,'auth')
  if(!setup&&!validAuth(player.auth))throw Error()
  const title=isNew?'创建本机玩家':setup?'为旧存档设置密码':'验证玩家密码'
  modal(title,`<form class="accounts credentials" id="credentials">
   <p class="identity"></p><p class="sub">${setup?isNew?'新名字会建立独立存档，不会合并试玩进度。':'旧存档尚无密码，无法核验原主人。请由本人或家长确认身份后设置，保留原进度。':'请输入该玩家的本机密码。'}</p>
   <label for="playerPass">${setup?'设置密码 · 至少 4 个字符':'密码'}</label>
   <input type="password" id="playerPass" autocomplete="${setup?'new-password':'current-password'}" required maxlength="128">
   ${setup?'<label for="playerAgain">再输入一次</label><input type="password" id="playerAgain" autocomplete="new-password" required maxlength="128">':''}
   <p class="sub">仅用于本机防误切，存档未加密。不要复用重要密码，忘记后无法在线找回。</p>
   <div id="loginError" role="alert"></div><button class="go" type="submit">${setup?'设置并进入':'验证并进入'}</button>
   <button class="toRank" type="button" onclick="localNames()">返回玩家列表</button></form>`)
  $('.identity').textContent=player.username
  const form=$('#credentials'),field=$('#playerPass'),submit=form.querySelector('[type=submit]')
  field.focus()
  form.onsubmit=async e=>{
   e.preventDefault()
   if(submit.disabled||game||busy)return
   const pass=field.value
   if(setup&&pass.trim().length<4)return accountError('请至少输入 4 个字符。')
   if(setup&&pass!==$('#playerAgain').value)return accountError('两次输入不一致，请重新确认。')
   if(!window.crypto?.subtle)return accountError('当前浏览器无法安全处理密码，请使用支持 Web Crypto 的浏览器。')
   const current=()=>dialog.open&&form.isConnected&&!game&&!busy
   submit.disabled=true;accountError('正在验证…')
   try{
    const salt=setup?base64(crypto.getRandomValues(new Uint8Array(16))):player.auth.salt
    const digest=await passwordProof(pass,salt)
    if(!current())return
    if(!setup&&digest!==player.auth.digest){field.value='';field.focus();return accountError('密码不正确，仍在原存档。')}
    if(localStorage.getItem(id)!==raw)return accountError('该存档已在别处更新，请返回重新选择。')
    let next=raw
    if(setup){
     player.auth={method:'PBKDF2-SHA256',rounds:iterations,salt,digest}
     // Preserve legacy data verbatim except for the new credential field.
     next=JSON.stringify(isNew?player:{...JSON.parse(raw),auth:player.auth})
     localStorage.setItem(id,next)
    }
    activate(id,{raw:next,player})
   }catch{if(current())accountError('验证或保存失败，请检查浏览器存储。未切换玩家。')}
   finally{submit.disabled=false}
  }
 }catch{accountError('未能读取存档，原记录未改动。')}
}
function activate(id,next){
 if(game||busy||!ownedBy(id,next.player))return
 if(id===key){sessionStorage.removeItem(currentPlayerKey);sessionStorage.removeItem(proofKey)}
 else{
  sessionStorage.setItem(proofKey,next.player.auth.salt)
  sessionStorage.setItem(currentPlayerKey,id)
 }
 activeKey=id;state=next.player;savedRaw=next.raw;dirty=false;saveProblem='';local=true
 dialog.close();dialog.replaceChildren();home()
}
dialog.addEventListener('close',()=>{
 if(!dialog.open&&$('#credentials'))dialog.replaceChildren()
})
function loginPlayer(event){
 event.preventDefault()
 const name=$('#username').value.normalize('NFKC').trim().replace(/ +/g,' ')
 if(!validName(name))return accountError('请输入 1 至 12 个字，可用中文、字母和数字。请勿使用“试玩”或“试玩存档”。')
 changePlayer(userKey(name),name)
}

function weekRange(today=new Date()){
 const day=new Date(today)
 day.setHours(12,0,0,0)
 day.setDate(day.getDate()-(day.getDay()+6)%7)
 return Array.from({length:7},(_,i)=>{
  const d=new Date(day);d.setDate(day.getDate()+i);return date(d)
 })
}
function listPlayers(week){
 let rows=[],skipped=0
 try{
  for(let i=0;i<localStorage.length;i++){
   const id=localStorage.key(i)
   if(!id?.startsWith(playerPrefix))continue
   try{
    const {player}=readPlayer(id)
    const xp=week.reduce((sum,k)=>sum+(player.days[k]?.earned??0),0)
    rows.push({id,name:player.username,xp,parent:familyLimits.isParent(id,player)})
   }catch{skipped++}
  }
 }catch{skipped++}
 return {rows,skipped}
}
function localNames(){
 if(game||busy){
  modal('本局玩家','<p id="playingName"></p><p>为保留本关进度，通关后再切换玩家。也可以从「返回」退出本关后切换。</p><button class="go" onclick="dialog.close()">继续闯关</button>')
  $('#playingName').textContent=activeKey===key?'试玩存档':state.username
  return
 }
 const {rows,skipped}=listPlayers(weekRange())
 modal('本机玩家',`<section class="accounts">
 <p class="sub">仅本机当前浏览器有效。请用昵称，切换玩家需要本机密码。</p>
 <form onsubmit="loginPlayer(event)"><label for="username">用户名</label><div class="loginLine"><input id="username" autocomplete="off" placeholder="输入昵称" maxlength="24"><button>下一步</button></div></form>
 <div class="sub">新玩家自己设置密码，旧玩家首次进入时补设密码。试玩进度单独保留，不会合并。</div>
 <div role="alert" id="loginError"></div>
 ${activeKey===key?'<p class="roleHint">登录后可验证家长密码，将当前账号标记为家长。</p>':`<div id="roleBox"><div><strong id="roleName"></strong><small>${familyLimits.isParent()?'家长账号 · 不受游玩限制':'普通账号 · 受家长设置管理'}</small></div><button id="changeRole" type="button">${familyLimits.isParent()?'取消家长标记':'标记为家长'}</button></div>`}
 <div id="playerList"></div>
 <button id="trial" type="button">${activeKey===key?'当前为试玩存档':'退出登录，回到试玩存档'}</button>
 <button class="toRank" onclick="weeklyBoard()">查看本机周榜 ›</button></section>`)
 if($('#changeRole')){
  $('#roleName').textContent='当前 · '+state.username
  $('#changeRole').onclick=familyLimits.changeRole
 }
 $('#trial').disabled=activeKey===key
 $('#trial').onclick=()=>changePlayer(key)
 if(skipped)accountError('有存档无法读取，已跳过并保留。')
 for(const row of rows.sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'))){
  if(row.id===activeKey)continue
  const btn=document.createElement('button')
  btn.type='button'
  const name=document.createElement('strong'),label=document.createElement('span')
  name.textContent=row.name;label.textContent='切换 ›'
  btn.append(name)
  if(row.parent){
   const badge=document.createElement('b')
   badge.className='parentBadge';badge.textContent='家长';btn.append(badge)
  }
  btn.append(label);btn.onclick=()=>changePlayer(row.id)
  $('#playerList').append(btn)
 }
 dialog.scrollTop=0
}
function weeklyBoard(){
 const days=weekRange(),{rows,skipped}=listPlayers(days)
 rows.sort((a,b)=>b.xp-a.xp||a.name.localeCompare(b.name,'zh-CN'))
 modal('本周经验榜',`<section class="accounts">
 <div class="weekDates">${days[0].replaceAll('-','.')} — ${days[6].replaceAll('-','.')}</div>
 <p class="sub">本机周一至周日 · 仅统计登录后通关获得的经验，含守关奖励。同分并列。</p>
 <ol id="rankRows"></ol>
 ${!rows.length?'<p>用昵称登录，完成一关就能积累本周经验。</p>':''}
 ${skipped?'<p>部分存档暂时无法读取。</p>':''}
 <p class="sub">仅本机当前浏览器有效。试玩存档不参榜，周一重新计分，累计经验保留。</p>
 <button class="toRank" onclick="localNames()">本机玩家 ›</button></section>`)
 let rank=0
 rows.forEach((r,i)=>{
  if(!i||r.xp!==rows[i-1].xp)rank=i+1
  const li=document.createElement('li')
  li.className=r.id===activeKey?'me':''
  const pos=document.createElement('b'),name=document.createElement('span'),score=document.createElement('strong')
  pos.textContent=rank;name.textContent=r.name+(r.id===activeKey?' · 我':'');score.textContent=r.xp+' 经验'
  li.append(pos,name,score);$('#rankRows').append(li)
 })
 dialog.scrollTop=0
}

