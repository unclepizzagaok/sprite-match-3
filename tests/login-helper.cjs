// Ephemeral, test-only passwords. Never use a real browser profile.
const secret=require('node:crypto').randomUUID()
async function confirmPassword(p){
 await p.fill('#playerPass',secret)
 if(await p.locator('#playerAgain').count())await p.fill('#playerAgain',secret)
 await p.click('#credentials .go')
 await p.waitForFunction(()=>!document.querySelector('#credentials'))
}
async function asPlayer(p,name){
 await p.evaluate(name=>{localNames();changePlayer(userKey(name),name)},name)
 await confirmPassword(p)
}
module.exports={confirmPassword,asPlayer}
