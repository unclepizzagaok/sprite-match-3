// Local 480×480 art coordinates keep the effects registered to the scene at every width.
function zoneAir(index,view){
 const id='land-'+view+'-'+index
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const time=(s,d=0)=>`style="--speed:${s}s;--phase:-${d}s"`
 const glow=(x,y,rx,ry,c,alpha=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id}-${c})" opacity="${alpha}"/>`
 const stars=(points,color)=>points.map(([x,y,r],i)=>`<g transform="translate(${x} ${y}) scale(${r})"><g class="zaSpark" ${time(2.8+i%4*.75,i*.94)}>
 ${glow(0,0,9,9,color,.75)}<path fill="#fffbe6" d="M0 -5Q.5 -.6 3.7 0Q.5 .5 0 5Q-.5 .5 -3.7 0Q-.5 -.6 0 -5"/></g></g>`).join('')
 const haze=(x,y,w,h,c,s,d)=>`<g class="zaMist" ${time(s,d)}>${glow(x,y,w,h,c,.34)}${glow(x+w*.38,y-h*.6,w*.53,h*.72,c,.24)}</g>`
 const falls=(x,y,h,lean)=>`<g transform="translate(${x} ${y})">
 ${repeat(5,i=>`<path class="zaStream" ${time(1.35+i*.14,i*.31)} d="M${i*2} 0 q-2 4 ${lean} ${h}" pathLength="100"/>`)}
 <g class="zaSpray" ${time(2.5,1)}>${glow(lean+5,h,19,6,'ice',.87)}</g></g>`
 let scene=''
 if(index===0){
  scene=`<g class="zaPulse" ${time(6)}>${glow(84,37,60,60,'gold',.72)}</g>
   ${stars([[124,23,.82],[149,7,1],[164,16,.7],[61,19,.64],[209,30,.54],[302,12,.68]],'ice')}
   ${haze(133,85,94,10,'ice',17,2)}${haze(228,93,65,8,'ice',13,7)}
   ${falls(381,56,40,-5)}${falls(373,100,21,-3)}${falls(303,76,23,-3)}
   ${repeat(27,i=>{
     const x=15+(i*127)%449,y=64+(i*53)%126
     return `<g transform="translate(${x} ${y})"><g class="zaBug" ${time(5.4+i%7*.74,i*1.73)}>
       ${glow(0,0,6,6,'lime',.98)}<circle r="${i%3===0?1.35:.85}" fill="#fffac2"/></g></g>`
   })}
   ${repeat(5,i=>`<g transform="translate(${35+96*i} -5)"><path class="zaLeaf" ${time(12+i*1.4,i*3.65)} d="M-5 0Q0 -5 5 0Q0 4 -5 0" fill="${i%2?'#cbeb83':'#87d3a0'}"/></g>`)}`
 }else if(index===1){
  scene=`<g class="zaPulse" ${time(5.5)}>${glow(149,25,48,46,'ice',.76)}</g>
   ${stars([[121,34,.63],[186,29,.86],[268,11,1],[315,21,.76],[149,95,1],[151,123,.79],[137,156,.71],[208,183,.61]],'ice')}
   <g class="zaBeam" ${time(8)}><path d="M424 27L243 4Q235 24 239 51Z" fill="url(#${id}-beam)"/></g>
   <g class="zaPulse" ${time(3.2)}>${glow(424,27,22,14,'gold')}</g>
   ${falls(453,89,47,-14)}
   ${repeat(57,i=>{
     const y=87+(i*19)%123
     const x=i<33?150+((i*23)%43-21)*(y-62)/120:51+(i*71)%352
     return `<g transform="translate(${x} ${y})"><path class="zaWave" ${time(2.6+(i%6)*.55,i*.97)} stroke="${i<33?'#f3ffff':'#61e4fc'}" d="M-7 0Q-3 -1 1 0T${5+i%12} 0"/></g>`
   })}
   ${repeat(6,i=>`<ellipse class="zaRing" cx="${71+i*65}" cy="${123+(i*59)%125}" rx="20" ry="4" ${time(5+i%3,i*1.6)}/>`)}`
 }else{
  scene=`${haze(85,118,95,23,'rose',17,7)}${haze(214,131,94,25,'lavender',14,2)}${haze(404,155,130,30,'rose',19,9)}
   ${haze(195,182,136,28,'lavender',23,15)}
   ${stars([[78,31,.85],[151,24,.92],[177,12,.85],[235,38,.7],[299,9,.87],[330,32,1.2],[404,8,.85],[365,41,.62],[63,151,.86],[252,115,.8]],'gold')}
   <g class="zaPulse" ${time(6.7)}>${glow(391,89,76,39,'gold',.65)}</g>
   ${falls(48,83,43,6)}
   ${repeat(3,i=>`<g transform="translate(${[318,426,248][i]} ${[0,13,-9][i]})"><g class="zaComet" ${time(12,[1,9,5][i])}>
    <path d="M0 0L90 -38L16 -5Z" fill="url(#${id}-tail)"/>${glow(0,0,11,9,'rose')}<circle r="1.6" fill="#fffce2"/></g></g>`)}`
 }
 return `<span class="zoneAir" data-zone="${index}" aria-hidden="true"><svg viewBox="0 0 480 480" focusable="false">
  <defs>${Object.entries({ice:'#abefff',gold:'#ffe3a0',lime:'#e3ff6f',rose:'#ffb9a6',lavender:'#ccb9ff'}).map(([k,color])=>`<radialGradient id="${id}-${k}"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`).join('')}
   <linearGradient id="${id}-beam"><stop stop-color="#ffdda5" stop-opacity="0"/><stop offset="1" stop-color="#fff2ba" stop-opacity=".9"/></linearGradient>
   <linearGradient id="${id}-tail"><stop stop-color="#fffad9"/><stop offset=".25" stop-color="#ff9ce0"/><stop offset="1" stop-color="#ae9fff" stop-opacity="0"/></linearGradient>
  </defs>${scene}</svg></span>`
}

document.addEventListener('visibilitychange',()=>document.body.classList.toggle('landHidden',document.hidden))
dialog.addEventListener('close',()=>{if(!dialog.open)dialog.querySelector('.voyage .zoneAir')?.remove()})
