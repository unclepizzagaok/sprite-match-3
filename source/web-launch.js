// A feature click can arrive before the optional bundle. Only carry out the last
// explicit request if the loading dialog still belongs to the same player/round.
let featuresLoading=null
let mouseActor={hit(){}}
function zoneAir(){return '<span class="scenePending" hidden></span>'}
function loadFeatures(){
 if(!featuresLoading)featuresLoading=new Promise((resolve,reject)=>{
  const s=document.createElement('script')
  s.src='@features@'
  s.onload=resolve
  s.onerror=()=>{s.remove();featuresLoading=null;reject(new Error('features unavailable'))}
  document.head.append(s)
 })
 return featuresLoading
}
async function openFeature(name,args){
 const owner=activeKey,round=game
 modal('正在准备','<div class="pendingPanel" role="status">正在加载，请稍候…</div>')
 const panel=dialog.querySelector('.pendingPanel')
 const valid=()=>panel.isConnected&&dialog.open&&activeKey===owner&&game===round
 try{await loadFeatures()}catch{
  if(valid())panel.textContent='网络有点慢，请关闭后再试。'
  return
 }
 if(!valid())return
 dialog.close()
 window[name](...args)
}
// On narrower screens let the first interaction paint before mounting decorative SVG layers.
setTimeout(()=>loadFeatures().catch(()=>{}),matchMedia('(max-width:780px)').matches?3800:1200)
