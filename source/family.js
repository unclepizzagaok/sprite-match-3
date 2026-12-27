// Family settings belong to this browser storage area, never to a player slot.
const familyLimits=(()=>{
 const configKey=key+':family',clockKey=configKey+':clock',minute=60000
 const defaults={enabled:true,rounds:5,duration:20,rest:10,quiet:false,from:'21:00',to:'07:00'}
 const box=document.createElement('dialog')
 box.id='familyDialog'
 box.setAttribute('aria-labelledby','familyTitle')
 const notice=$('#playBudget')
 let config=null,raw=null,view='',today='',count=0,problem='',expiry,playing=false
 const active=()=>!!game||!!(dialog.open&&dialog.querySelector('.mini'))
 const fmt=ms=>{const n=Math.max(0,Math.ceil(ms/1000));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
 function valid(p){
  return p&&typeof p.enabled==='boolean'&&typeof p.quiet==='boolean'&&
   [['rounds',100],['duration',180],['rest',120]].every(([k,m])=>Number.isInteger(p[k])&&p[k]>=1&&p[k]<=m)&&
   [p.from,p.to].every(v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v))&&(!p.quiet||p.from!==p.to)
 }
 function read(){
  try{
   const value=localStorage.getItem(configKey)
   if(value===null){raw=null;config=null;problem='';return}
   const data=JSON.parse(value)
   if(!valid(data)||!validAuth(data.auth))throw Error()
   raw=value;config=data;problem=''
  }catch{problem='家长设置读取失败，请检查浏览器存储。'}
 }
 // Bind the role to the same account, not just a reused nickname.
 function isParent(id=activeKey,player=state){
  return !problem&&id!==key&&ownedBy(id,player)&&!!player.auth?.salt&&
   Object.hasOwn(config?.parents||{},id)&&config.parents[id]===player.auth.salt
 }
 function limitedRounds(day){
  const n=day?.rounds
  if(!Number.isSafeInteger(n)||n<=0)return 0
  const exempt=Array.isArray(day.scoredRounds)?day.scoredRounds.filter(r=>r?.parentPlay===true).length:0
  return Math.max(0,n-exempt)
 }
 // Aggregate existing completed rounds, including the trial profile, without migrating saves.
 function refreshCount(){
  today=date();count=0
  for(let i=0;i<localStorage.length;i++){
   const id=localStorage.key(i)
   if(id!==key&&!id?.startsWith(playerPrefix))continue
   try{
    count+=limitedRounds(JSON.parse(localStorage.getItem(id))?.days?.[today])
   }catch(e){if(!(e instanceof SyntaxError))throw e}
  }
  if(dirty){
   const stored=limitedRounds(JSON.parse(savedRaw||'{}')?.days?.[today])
   count+=Math.max(0,limitedRounds(state.days[today])-stored)
  }
 }
 function status(begin=false){
  const p=config,now=Date.now()
  if(problem)return {reason:problem}
  if(!p?.enabled||isParent())return {}
  try{
   if(today!==date()||begin)refreshCount()
   if(count>=p.rounds)return {dailyLimit:true,reason:'今天的关卡已完成',detail:'今天已通过 '+count+' 关，明天再来探险吧。'}
   const d=new Date(now),hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')
   if(p.quiet&&(p.from<p.to?hm>=p.from&&hm<p.to:hm>=p.from||hm<p.to))
    return {reason:'现在是休息时间',detail:'停玩时段 '+p.from+' 至 '+p.to+'，结束后可以继续。'}
   let c=JSON.parse(localStorage.getItem(clockKey)||'null')
   if(c&&(!Number.isFinite(c.start)||!Number.isFinite(c.last)||c.last<c.start))throw Error()
   const rest=p.rest*minute,limit=p.duration*minute
   // Once a break begins its end comes from the deadline, never the last heartbeat.
   if(c){
    const deadline=c.start+limit
    if(now>=deadline+rest)c=null
    else if(!c.expired&&!playing&&now-c.last>=rest)c=null
    else if(now>=deadline){
     if(!c.expired)localStorage.setItem(clockKey,JSON.stringify({...c,expired:true}))
     return {reason:'让眼睛休息一下',detail:'还需休息 '+fmt(deadline+rest-now)}
    }
   }
   if((begin||playing&&!document.hidden)&&(!c||begin||now-c.last>=5000)){
    const start=c?.start??now
    c={start,last:Math.max(now,start)}
    localStorage.setItem(clockKey,JSON.stringify(c))
   }
   return {left:c?Math.min(limit,limit+c.start-now):limit}
  }catch{return {reason:'暂时无法记录游戏时间',detail:'请家长检查浏览器的存储空间。'}}
 }
 function display(name,title,body,closable=true){
  clearTimeout(expiry)
  view=name
  box.innerHTML=`<div class="row"><h2 id="familyTitle">${title}</h2>${closable?'<button type="button" class="close" aria-label="关闭">×</button>':''}</div>${body}`
  if(closable)box.querySelector('.close').onclick=close
  if(!box.open){document.body.append(box);box.showModal();stopClip();pauseClock()}
  box.scrollTop=0
 }
 function close(){
  clearTimeout(expiry);view='';box.close();box.replaceChildren();box.remove();pauseClock()
  tick()
 }
 box.oncancel=e=>{e.preventDefault();if(view!=='rest'||!active())close()}
 function restView(s){
  const held=active()
  if(view!=='rest'||!!box.querySelector('#leaveRound')!==held){
   display('rest','休息一下',`<div class="familyRest"><span aria-hidden="true">☾</span><h3></h3><p class="restText"></p>
   ${held?'<small>保留此页，休息后可以继续。退出会放弃本次未完成的挑战。</small><button class="go" id="resumePlay">继续挑战</button><button id="leaveRound" class="secondary">退出本次挑战</button>':'<button class="go" id="ackRest">知道了</button>'}
   <button class="familyLink">家长设置</button></div>`,!held)
   box.querySelector('.familyLink').onclick=auth
   if(held){
    box.querySelector('#resumePlay').onclick=()=>{if(allow()){close()}}
    box.querySelector('#leaveRound').onclick=()=>{if(busy)return;dialog.close();home();close()}
   }else box.querySelector('#ackRest').onclick=close
  }
  box.querySelector('h3').textContent=s.reason||'休息好了！'
  box.querySelector('.restText').textContent=s.detail||'现在可以继续了。'
  const resume=box.querySelector('#resumePlay')
  if(resume)resume.hidden=!!s.reason
 }
 function allow(){
  const s=status(true)
  if(s.reason){playing=false;restView(s);return false}
  playing=!!config?.enabled&&!isParent()
  render(s)
  return true
 }
 function render(s){
  notice.hidden=s.dailyLimit===true||isParent()||(!config?.enabled&&!problem)
  if(notice.hidden)return
  const remaining=s.left!=null?fmt(s.left):''
  notice.textContent=s.reason?(s.detail||s.reason):'今日共 '+count+'/'+config.rounds+' 关　·　'+(playing?'本次剩余 ':'可连续玩 ')+remaining
  notice.classList.toggle('lastMinute',!!s.reason||s.left<=minute)
 }
 function tick(){
  if(isParent()||(!config?.enabled&&!problem)){playing=false;notice.hidden=true;if(view==='rest')close();return}
  if(!active()||view==='rest'||document.hidden)playing=false
  const s=status()
  render(s)
  if(view==='auth'||view==='settings'||view==='error')return
  if(view==='rest'){restView(s);return}
  if(active()&&s.reason){playing=false;restView(s)}
  else if(active()&&!playing&&!document.hidden)allow()
 }
 function update(){today='';tick()}
 function auth(changeRole=false){
  const role=changeRole===true
  read()
  const previous=raw,setup=!config
  if(problem){display('error','家长设置','<p>'+problem+'</p>');return}
  const id=activeKey,account=state.auth?.salt
  if(role){
   if(id===key||!account||game||busy)return
   if(setup){
    display('setupNeeded','先设置家长密码','<p>请先在家长设置中创建密码并保存。之后回到本机玩家，验证家长密码才能标记账号。</p><button class="go">去设置</button>')
    box.querySelector('.go').onclick=()=>auth()
    return
   }
  }
  const removing=role&&isParent()
  const action=removing?'取消家长标记':'标记为家长'
  display('auth',role?action:setup?'设置家长密码':'家长验证',`<form class="familyForm">
   <p>${role?(removing?'验证后，这个账号将重新遵守关数、时长和停玩时段限制。':'请输入家长密码。此账号将不受关数、时长和停玩时段限制。使用后请切回孩子账号。'):setup?'首次使用请由家长设置独立密码。保存限制后生效，请记好密码。':'请输入家长密码，查看或修改游戏限制。'}</p>
   <label>家长密码<input id="parentPass" type="password" autocomplete="${setup?'new-password':'current-password'}" maxlength="128" required></label>
   ${setup?'<label>再次输入<input id="parentAgain" type="password" autocomplete="new-password" maxlength="128" required></label>':''}
   <small>${setup?'至少 6 个字符，建议与玩家密码不同。':''}仅限本机此浏览器，不能在线找回。</small>
   <div class="familyError" role="alert"></div><button class="go">${role?action:setup?'下一步':'进入设置'}</button></form>`)
  const form=box.querySelector('form'),field=form.querySelector('input'),err=form.querySelector('.familyError')
  if(role){
   const who=document.createElement('strong')
   who.textContent='当前账号 · '+state.username
   form.prepend(who)
  }
  field.focus()
  form.onsubmit=async e=>{
   e.preventDefault()
   const pass=field.value,submit=form.querySelector('.go')
   if(submit.disabled)return
   if(setup&&pass.trim().length<6){err.textContent='请至少输入 6 个字符。';return}
   if(setup&&pass!==form.querySelector('#parentAgain').value){err.textContent='两次输入不一致。';return}
   submit.disabled=true
   try{
    const salt=setup?base64(crypto.getRandomValues(new Uint8Array(16))):config.auth.salt
    const digest=await passwordProof(pass,salt)
    if(!form.isConnected)return
    if(localStorage.getItem(configKey)!==previous)throw Error()
    if(!setup&&digest!==config.auth.digest){field.value='';field.focus();err.textContent='密码不正确，请重新输入。';return}
    if(role){
     if(id!==activeKey||account!==state.auth?.salt||!ownedBy(id,state)||localStorage.getItem(id)!==savedRaw||game||busy)throw Error()
     const parents={...config.parents}
     if(removing)delete parents[id]
     else parents[id]=account
     const next={...config,parents},updated=JSON.stringify(next)
     try{localStorage.setItem(configKey,updated)}
     catch{err.textContent='未能保存，账号身份未改变。';return}
     config=next;raw=updated;today='';close();playerBar();localNames()
     return
    }
    settings(previous,{method:'PBKDF2-SHA256',rounds:iterations,salt,digest})
   }catch{err.textContent='暂时无法验证，请关闭后重新进入。'}
   finally{submit.disabled=false}
  }
 }
 function settings(previous,credential){
  refreshCount()
  const p=config||defaults
  const number=(k,title,max,unit)=>`<label class="limitRow">${title}<span><input name="${k}" type="number" min="1" max="${max}" required value="${p[k]}"> ${unit}</span></label>`
  display('settings','家长设置',`<form class="familyForm">
   <p>普通玩家和试玩共用额度，家长账号除外。今天已完成 <b>${count}</b> 关，零点重新计数。</p>
   <label class="limitRow">启用游戏限制<input name="enabled" type="checkbox" ${p.enabled?'checked':''}></label>
   <fieldset>
   ${number('rounds','每天最多通过',100,'关')}
   ${number('duration','每次连续玩',180,'分钟')}
   ${number('rest','到时休息',120,'分钟')}
   <label class="limitRow">设置停玩时段<input name="quiet" type="checkbox" ${p.quiet?'checked':''}></label>
   <div class="quietTimes"><input type="time" aria-label="开始停玩" name="from" value="${p.from}" required> 至 <input type="time" aria-label="结束停玩" name="to" value="${p.to}" required></div>
   </fieldset>
   <small>从开始挑战计时。短暂退出、刷新或换人不会重置时间。到时暂停，休息够了可继续原题。</small>
   <details><summary>更改家长密码</summary><label>新密码<input type="password" name="newPass" maxlength="128" autocomplete="new-password"></label><label>再次输入<input type="password" name="repeat" maxlength="128" autocomplete="new-password"></label></details>
   <div class="familyError" role="alert"></div><button class="go">保存设置</button>
   <small>本机限制用于日常提醒，清除浏览器数据会丢失设置和进度。</small>
   </form>`)
  const form=box.querySelector('form'),fields=form.elements,err=form.querySelector('.familyError')
  const sync=()=>{
   form.querySelector('fieldset').disabled=!fields.enabled.checked
   form.querySelector('.quietTimes').hidden=!fields.quiet.checked
  }
  fields.enabled.onchange=fields.quiet.onchange=sync;sync()
  expiry=setTimeout(()=>{if(form.isConnected)close()},120000)
  form.onsubmit=async e=>{
   e.preventDefault()
   const btn=form.querySelector('.go')
   if(btn.disabled)return
   const next={...p,auth:credential,enabled:fields.enabled.checked}
   if(next.enabled){
    for(const k of ['rounds','duration','rest'])next[k]=fields[k].valueAsNumber
    next.quiet=fields.quiet.checked
    next.from=fields.from.value;next.to=fields.to.value
   }
   if(!valid(next)){err.textContent='请检查关数、时长和起止时间，停玩起止不能相同。';return}
   const pass=fields.newPass.value
   if((pass||fields.repeat.value)&&(pass.trim().length<6||pass!==fields.repeat.value)){
    err.textContent='新密码至少 6 个字符，两次输入要一致。';return
   }
   btn.disabled=true
   try{
    if(pass){
     const salt=base64(crypto.getRandomValues(new Uint8Array(16)))
     next.auth={...credential,salt,digest:await passwordProof(pass,salt)}
    }
    if(!form.isConnected)return
    if(localStorage.getItem(configKey)!==previous){err.textContent='设置已在别处更改，请关闭后重新进入。';return}
    const updated=JSON.stringify(next)
    localStorage.setItem(configKey,updated)
    raw=updated;config=next
    if(!next.enabled){try{localStorage.removeItem(clockKey)}catch{ /* disabled settings already saved */ }}
    today='';close()
   }catch{err.textContent='保存失败，请检查本机存储。'}
   finally{btn.disabled=false}
  }
 }
 function boot(){
  read();playerBar();tick()
  $('#familyButton').onclick=auth
  setInterval(()=>{if(config?.enabled&&!document.hidden)tick()},1000)
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&view==='settings')close();tick()})
  window.addEventListener('pageshow',()=>{read();playerBar();update()})
  window.addEventListener('storage',e=>{
   if(e.key===configKey||e.key===null){
    read();playerBar()
    if(view==='settings'||view==='auth')close()
    if(dialog.open&&$('#playerList'))localNames()
   }
   if(e.key!==clockKey)update()
  })
  for(const event of ['pointerdown','pointermove','click','keydown']){
   document.addEventListener(event,e=>{
    if(!config?.enabled||box.contains(e.target)||!active()||event==='pointermove'&&!e.buttons)return
    if(box.open||status().reason){e.preventDefault();e.stopImmediatePropagation();tick()}
   },true)
  }
 }
 return {boot,allow,update,isParent,changeRole:()=>auth(true),open:()=>box.open}
})()
