from pathlib import Path
from base64 import b64encode
import json, sys
web = "--web" in sys.argv
out=Path(__file__).resolve().parent.parent
s=(out/'source/template.html').read_text()
speech={p.stem:(f'@sound-{p.stem}@' if web else b64encode(p.read_bytes()).decode()) for p in sorted((out/'assets/lessons').glob('*.mp3'))}
assert len(speech)==30
lessons='\n'.join((out/'source'/f).read_text() for f in ['english.js','pinyin.js','lessons.js'])
assert '// @languages' in s and '/* @languages */' in s
s=s.replace('// @languages',lessons.replace('/* @speech */{}',json.dumps(speech))).replace('/* @languages */',(out/'source/lessons.css').read_text())
s=s.replace('// @levelHint',(out/'source/level-hint.js').read_text()).replace('/* @levelHintStyle */',(out/'source/level-hint.css').read_text())
s=s.replace('// @points',(out/'source/points.js').read_text()).replace('/* @pointsStyle */',(out/'source/points.css').read_text())
s=s.replace('// @profiles',(out/'source/profiles.js').read_text()).replace('/* @profileStyle */',(out/'source/profiles.css').read_text())
assert '// @family' in s and '/* @familyStyle */' in s
s=s.replace('// @family',(out/'source/family.js').read_text()).replace('/* @familyStyle */',(out/'source/family.css').read_text())
s=s.replace('// @companions','\n'.join((out/'source'/file).read_text() for file in ('rill.js','moss.js')))
s=s.replace('// @elementSwitch',(out/'source/element-switch.js').read_text()).replace('/* @elementStyle */',(out/'source/element-switch.css').read_text())
s=s.replace('// @effects',(out/'source/effects.js').read_text())
s=s.replace('// @combat',(out/'source/combat.js').read_text()).replace('/* @combatStyle */',(out/'source/combat.css').read_text())
s=s.replace('// @bossGuide',(out/'source/boss-guide.js').read_text()).replace('/* @bossGuideStyle */',(out/'source/boss-guide.css').read_text())
s=s.replace('// @trail',(out/'source/trail.js').read_text()).replace('/* @trailStyle */',(out/'source/trail.css').read_text())
s=s.replace('// @adventure',(out/'source/adventure.js').read_text()).replace('/* @adventureStyle */',(out/'source/adventure.css').read_text())
s=s.replace('// @growth',(out/'source/evolution.js').read_text()).replace('/* @atlas */',(out/'source/evolution.css').read_text())
s=s.replace('// @lobby',(out/'source/zone-air.js').read_text()+'\n'+(out/'source/lobby.js').read_text())
s=s.replace('</style>',(out/'source/zone-air.css').read_text()+'\n'+(out/'source/atmosphere.css').read_text()+'\n'+(out/'source/lobby.css').read_text()+'\n'+(out/'source/combo.css').read_text()+'\n'+(out/'source/skill-theater.css').read_text()+'\n</style>',1)
s=s.replace('</script>',(out/'source/skill-theater.js').read_text()+'\n'+(out/'source/atmosphere.js').read_text()+'\n'+(out/'source/mouse-actor.js').read_text()+'\n</script>',1)
# Explicit registration only. Parallel drafts under incoming/ are not added to a release.
# Stable IDs 7 and 8 are reserved. A release opts in by naming a module.
extensions={7:'snake',8:'puffball'}
modules=[]
for number,name in extensions.items():
 assert number>=7 and name.isidentifier()
 modules.append((out/'source'/(name+'.js')).read_text()+f'\nroster[{number}]={name};')
s=s.replace('// @extensions','\n'.join(modules))
if web:
 import subprocess
 subprocess.run(['node','source/build-web.cjs'],input=s.encode(),cwd=out,check=True)
 sys.exit(0)
# Keep a single embedded copy of each illustration and reuse a short URL in the DOM.
s=s.replace('<script>',"""<script>
function sprite(encoded){
 const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
 return URL.createObjectURL(new Blob([bytes],{type:'image/png'}))
}
""")
approved=out/'assets/approved'
sheets=(out/'source/sprite-sheets.js').read_text()
for name in ('guardian-forms-v2','wind-elements-v2'):
 sheets=sheets.replace('@'+name+'@',b64encode((approved/(name+'.png')).read_bytes()).decode())
s=s.replace('const $=s=>',sheets+'\nconst $=s=>',1)
s=s.replace("'@moss@'", "URL.createObjectURL(new Blob([atob('"+b64encode((approved/'moss.svg').read_bytes()).decode()+"')],{type:'image/svg+xml'}))")
for p in [*out.glob('assets/zones/*.png'),approved/'wind-mouse-v2.png',*(out/'assets'/(name+'.png') for name in ('pet0','pet1','pet2','rill','giant')),*(out/'assets'/name/(name+'.png') for name in extensions.values())]:
 marker="'@"+p.stem+"@'"
 assert marker in s,marker
 s=s.replace(marker,"sprite('"+b64encode(p.read_bytes()).decode()+"')")
assert s.count('@logo@')==1
s=s.replace('@logo@','data:image/png;base64,'+b64encode((out/'assets/logo.png').read_bytes()).decode())
s=s.replace('@meadow@','data:image/svg+xml;base64,'+b64encode((out/'assets/meadow.svg').read_bytes()).decode())
(out/'index.html').write_text(s)

