// Only used by the web build. Keep gameplay, profiles, local limits and scoring synchronous.
const {parse}=require('acorn')
const {minify}=require('terser')
const {transform}=require('lightningcss')
const fs=require('node:fs')
const assert=require('node:assert/strict')

const panels=['book','guide','calendar','weeklyBoard','localNames','atlas','visit','powerInfo','switchPanel','dragonMenu','skill']
const deferred=new Set([...panels,'partnerCard','partnerPage','family','inspectForm','demoBoard','turtleDemo',
  'progress','detail','activate','loginPlayer','changePlayer','listPlayers','accountError','removePhoto','readPhoto',
  'showBossGuide','station','collect','zoneAir','skillTheater','mouseActor',
  'typeScene','showSwitch','changeType','mouseSkill','arm','giant','selectWater','cast'])

async function compact(code){
  return (await minify(code,{ecma:2020,toplevel:false,format:{inline_script:true}})).code
}
module.exports=async function split(html,script,publish){
  const initial=[],later=[],found=new Set()
  for(const node of parse(script,{ecmaVersion:'latest'}).body){
    const name=node.type==='FunctionDeclaration'?node.id.name:
     node.type==='VariableDeclaration'&&node.declarations.length===1?node.declarations[0].id.name:null
    let part=script.slice(node.start,node.end)
    if(name==='mouseActor'){
      // It may arrive after a mouse round is already on screen.
      part=part.replace('const mouseActor=', 'mouseActor=').replace('return {hit}\n','sync();return {hit}\n')
      assert.ok(part.includes('sync();return {hit}'))
    }
    if(deferred.has(name)){
      later.push(part);found.add(name)
    }else if(part.startsWith('fetch(')&&part.includes('atmosphere')){
      later.push(part);found.add('atmosphere')
    }else initial.push(part)
  }
  for(const name of [...deferred,'atmosphere'])assert.ok(found.has(name),'Missing feature: '+name)
  const sheet=name=>fs.readFileSync('source/'+name+'.css','utf8')
  let css=''
  function extract(file,from,to){
    const all=sheet(file)
    const start=all.indexOf(from),end=all.indexOf(to,start+1)
    assert.ok(start>=0&&end>start,'Missing CSS section '+file)
    const fragment=all.slice(start,end)
    assert.ok(html.includes(fragment))
    html=html.replace(fragment,'')
    css+=fragment+'\n'
  }
  extract('profiles','.accounts{','@media(max-width:1030px)')
  extract('adventure','.ideas>div,','.skillBurst{')
  // The full map refines the adventure defaults. Preserve their order.
  extract('trail','.voyage{','.tripBadges,.surprise')
  extract('element-switch','.typeScene{','@media(max-width:410px)')

  for(const file of ['evolution','boss-guide','skill-theater','zone-air','atmosphere']){
    const fragment=fs.readFileSync('source/'+file+'.css','utf8')
    assert.ok(html.includes(fragment),file)
    html=html.replace(fragment,'')
    css+=fragment+'\n'
  }
  html=html.replace(/<style>([\s\S]+?)<\/style>/,(_,rules)=>{
    const minified=transform({filename:'entry.css',code:Buffer.from(rules),minify:true}).code.toString()
    return '<style>'+minified+'</style>'
  })
  later.push(`document.head.appendChild(document.createElement('style')).textContent=${JSON.stringify(css)}
  const place=document.querySelector('.scenePending')
  if(place)place.outerHTML=zoneAir(zoneOf(position()),'home')`)
  const asset=publish('features','js',await compact(later.join('\n;\n')))
  const loader=fs.readFileSync('source/web-launch.js','utf8').replace('@features@',asset)
  const wrappers=panels.map(name=>`function ${name}(...args){openFeature('${name}',args)}`)
  const core=await compact([loader,...wrappers,...initial].join('\n;\n'))
  return {html,core}
}
