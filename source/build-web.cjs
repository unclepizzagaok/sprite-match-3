// The offline build keeps embedding the originals. This target publishes only hashed runtime files.
const fs = require('node:fs')
const crypto = require('node:crypto')
const sharp = require('sharp')
const assert = require('node:assert/strict')
const output = 'public/assets'
fs.mkdirSync(output, {recursive:true})
function publish(name, ext, data) {
  const hash = crypto.createHash('sha256').update(data).digest('hex').slice(0,16)
  const url = '/assets/' + name + '.' + hash + '.' + ext
  fs.writeFileSync('public' + url, data)
  return url
}
async function webp(name, image, size, quality=84) {
  const data = await image.resize({width:size,height:size,fit:'inside',withoutEnlargement:true})
    .webp({quality,alphaQuality:96,effort:5}).toBuffer()
  return publish(name,'webp',data)
}
async function build(){
  let html = fs.readFileSync(0,'utf8')
  function replace(key,value){
    assert.equal(html.split(key).length,2,'Expected one marker: '+key)
    html=html.replace(key,()=>value)
  }
  // Read the approved frame coordinates from the shared sprite source.
  const sheets = fs.readFileSync('source/sprite-sheets.js','utf8')
  async function frames(variable,name) {
    const file='assets/approved/'+name+'.png'
    const section=sheets.split('const '+variable+'=sheetViews(')[1]
    assert.ok(section,'Missing frame definitions for '+variable)
    const coords=JSON.parse(section.slice(section.indexOf('['),section.indexOf('])')+1))
    assert.equal(coords.length,variable==='windTypes'?3:6)
    const urls=[]
    for(const [left,top,width,height] of coords){
      urls.push(await webp(name+'-'+urls.length,sharp(file).extract({left,top,width,height}),720,90))
    }
    return urls
  }
  const forms=await frames('guardianForms','guardian-forms-v2')
  const skins=await frames('windTypes','wind-elements-v2')
  const sheet=await webp('wind-sheet',sharp('assets/approved/wind-elements-v2.png'),2172,93)
  replace('const $=s=>','const windTypes='+JSON.stringify(skins)+',guardianForms='+JSON.stringify(forms)+';\nconst $=s=>')
  replace("'data:image/png;base64,'+windSheetData",JSON.stringify(sheet))
  const paths={
    'wind-mouse-v2':['approved/wind-mouse-v2.png',960],moss:['approved/moss.svg',760],
    snake:['snake/snake.png',720],puffball:['puffball/puffball.png',660],logo:['logo.png',630],
    forest:['zones/forest.png',880],bay:['zones/bay.png',880],clouds:['zones/clouds.png',880],
    giant:['giant.png',720],rill:['rill.png',720],pet0:['pet0.png',500],pet1:['pet1.png',500],pet2:['pet2.png',500]
  }
  for(const [key,[file,size]] of Object.entries(paths)){
    const quality=file.startsWith('zones/')?78:key==='logo'?90:85
    replace('@'+key+'@',await webp(key,sharp('assets/'+file),size,quality))
  }
  replace("new Audio('data:audio/mpeg;base64,'+clips[key])",'new Audio(clips[key])')
  for(const file of fs.readdirSync('assets/lessons').filter(x=>x.endsWith('.mp3'))){
    const key=file.slice(0,-4)
    replace('@sound-'+key+'@',publish(key,'mp3',fs.readFileSync('assets/lessons/'+file)))
  }
  const meadow=publish('meadow','svg',fs.readFileSync('assets/meadow.svg'))
  const backdrop=await webp('backdrop',sharp('assets/meadow.svg'),1100,80)
  // Keep the connection focused on the playable HTML until the parser reaches the game.
  replace('url(@meadow@)', 'linear-gradient(#0b3051,#428298)')
  replace('class="gameBrand"><img src=', 'class="gameBrand"><img fetchpriority="low" data-logo=')
  replace('bootPlayer()\nhome()', `bootPlayer()
home()
const brandImage=document.querySelector('.gameBrand img')
brandImage.src=brandImage.dataset.logo
document.body.style.setProperty('--scene','url(${backdrop})')`)
  // The CSS background is usable even if the optional motion layer fails.
  const from=html.indexOf(' const uri=getComputedStyle(document.body)')
  const to=html.indexOf(" if(art.localName",from)
  assert.ok(from>0&&to>from)
  assert.ok(html.slice(from,to).includes('new DOMParser()'))
  html=html.slice(0,from)+` const art=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement\n`+html.slice(to)
  replace(";(()=>{\n const host=document.createElement('div')",
    ";fetch("+JSON.stringify(meadow)+",{cache:'force-cache'}).then(r=>r.text()).then(xml=>{\n const host=document.createElement('div')")
  replace(" pause()\n})()"," pause()\n}).catch(()=>{})")
  assert.ok(!/@[a-z0-9-]+@/.test(html))
  const parts=html.split('<script>')
  assert.equal(parts.length,2)
  const js=parts[1].split('</script>')[0]
  const {html:shell,core}=await require('./web-split.cjs')(parts[0],js,publish)
  html=shell+'<script>'+core+'</script></html>'
  replace('</title>','</title><link rel="icon" href="data:,">')
  replace('</style>',`
  #boot{position:fixed;inset:0;z-index:100;display:grid;place-content:center;justify-items:center;gap:18px;text-align:center;background:radial-gradient(ellipse at 50% 38%,#195d78,#061a32 76%);color:#fff2c7;font:700 18px system-ui}
  #boot span{font-size:42px;color:#ffda7b;animation:bootFloat 1.5s ease-in-out infinite}
  #boot progress{accent-color:#73eddf;width:178px;height:8px}
  #boot a{font-size:14px;color:#c8f8f3}
  @keyframes bootFloat{50%{transform:translateY(-8px) rotate(15deg)}}
  body:after{background-color:#103451}
  .lobby .hero img.pet{aspect-ratio:1;object-fit:contain}
  .lobby .hero img.pet.windMouse{aspect-ratio:1.5}
  </style>`)
  replace('<div id="stage"></div>',`<div id="stage"><div id="boot" role="status"><span aria-hidden="true">✦</span><b class="loadingText">正在前往精灵岛…</b><progress aria-label="正在加载游戏"></progress><a href="./">加载太久？点击重试</a><noscript>请开启 JavaScript</noscript></div></div>`)
  fs.writeFileSync('public/index.html',html)
  console.log('Web entry:',Buffer.byteLength(html),'bytes including the game core.')
}
build().catch(err=>{console.error(err.message.slice(0,300));process.exitCode=1})
