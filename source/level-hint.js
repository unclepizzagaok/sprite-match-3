// One successful active hint per player and absolute station, shared by both modes.
function hintUsed(g){return state.hintedStation===g.station}
function hintRow(g){
 const spent=hintUsed(g)
 return `<div class="hintRow"><button type="button" class="hintKey" onclick="hint()" ${spent?'disabled':''}>${spent?'提示已用':'💡 提示 1/1'}</button><span role="status" class="hintText">${spent?'下一关再用':'每关免费一次'}</span></div>`
}
function clueOpen(g,node,i){
 return node&&!node.disabled&&!node.hidden&&!node.matches('.fogged,.mined,.wrong,.exploded,[aria-disabled="true"]')&&
  !g.fog?.has(i)&&!g.mines?.has(i)
}
function startingRoute(g){
 const tiles=[...stage.querySelectorAll('.tiles .tile')]
 const side=Math.sqrt(g.board.length)
 if(!Number.isInteger(side)||tiles.length!==g.board.length)return
 const available=tiles.map((el,i)=>clueOpen(g,el,i)&&el.querySelector('b')?.textContent===String(g.board[i]))
 // Recompute with the same adjacency and arithmetic rules as the live board.
 const routes=findRoutes(g.board,g.op).filter(path=>path.every(i=>available[i]))
 // Prefer a continuation of the current path, then the game's existing guide.
 const begins=(r,part)=>part.every((v,i)=>v===r[i])
 const options=routes.filter(r=>begins(r,g.path))
 const candidates=options.length?options:routes
 const path=candidates.find(r=>begins(r,g.route))||candidates[0]
 if(!path)return
 return {path,tiles,restart:!options.length}
}
function mathClue(a,op,b){
 if(op==='＞'||op==='＜')return op==='＞'?'旁边找比它小的数':'旁边找比它大的数'
 if(op==='×')return '把 '+b+' 个 '+a+' 加起来'
 if(op==='÷')return b+' 乘几等于 '+a+'？'
 if(state.mode===3)return '两个数凑成十，再找最后一格'
 const minus=op==='−',step=minus?a%10:10-a%10,word=minus?'减':'加'
 if(step>0&&step<b)return '先'+word+step+'到'+(minus?a-step:a+step)+'，再'+word+(b-step)
 if(b>10&&b%10)return '先'+word+(b-b%10)+'，再'+word+(b%10)
 return minus?'想一想，几加 '+b+' 等于 '+a+'？':'从 '+a+' 往后数 '+b+' 个'
}
function hint(){
 const g=game,btn=stage.querySelector('.hintKey'),label=stage.querySelector('.hintText')
 if(!g||busy||g.lost||g.settled||dialog.open||!btn||btn.disabled||hintUsed(g))return
 const fail=()=>{label.textContent='暂时没有安全提示，次数保留'}
 let text,marks=[]
 if(g.link){
  const choice=startingRoute(g)
  if(!choice)return fail()
  const {path,tiles,restart}=choice
  marks=path.slice(0,-1).map(i=>tiles[i])
  const [a,b]=path.map(i=>g.board[i])
  text=(restart?'点第一格撤回，按①重新连。':'')+mathClue(a,g.op,b)
 }else{
  const q=g.qs?.[g.i],nodes=[...stage.querySelectorAll('.board .fruit')]
  if(!q||!q.opts.some((v,i)=>clueOpen(g,nodes[i],i)&&v===q.v&&nodes[i].children[1]?.textContent===String(v)))return fail()
  text=q.hint
  if(!text)return fail()
 }
 state.hintedStation=g.station
 const stored=save()
 btn.disabled=true
 btn.textContent='提示已用'
 label.textContent=text+(stored?'':'（仅本页有效）')
 marks.forEach((node,index)=>node.dataset.clue=String(index+1))
}
