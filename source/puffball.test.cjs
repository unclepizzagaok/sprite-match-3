const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { runInNewContext } = require('node:vm')
const src = readFileSync(join(__dirname, 'puffball.js'), 'utf8')
const pet = runInNewContext(src + '\npuffball')
const board = Object.freeze(Array(16).fill(7))

test('全部 16 个落点均向中心覆盖小方块，大招无重复地清空棋盘', () => {
  for (let last = 0; last < 16; last++) {
    const small = [...pet.moves[0].link(last, board)]
    const first = [0,1,1,2,4,5,5,6,4,5,5,6,8,9,9,10][last]
    assert.deepEqual(small, [first, first+1, first+4, first+5])
    assert.ok(small.includes(last))
    assert.deepEqual([...pet.moves[1].link(last, board)], [...board.keys()])
  }
})

test('每关十题，双玩法的蓄风和出招顺序一致，查看不扣风', () => {
  for (const link of [true, false]) {
    for (let i = 0; i < 10; i++) {
      const game = Object.freeze({i, link})
      const { wind, move } = pet.power(game)
      assert.equal(wind, i % 3)
      assert.equal(move, pet.power(game).move)
      assert.equal(move.cost, i % 3 === 2 ? 2 : 0)
      assert.equal(link ? move.link(0,board).length : move.tap, i % 3 === 2 ? (link ? 16 : 9) : 4)
    }
  }
})

// 模拟模板的首次答对统计和三连击结算，错题不增加连击。
function finish(g, errors) {
  while (errors-- > 0) {
    pet.onMiss(g)
    g.miss = true
  }
  if (!g.miss) {
    g.right++
    if (++g.chain === 3) g.chain = 0
  }
  g.miss = false
  g.i++
}
test('同题反复重试仅用一盾，保住连击但不虚增首次答对率', () => {
  const g = {i:0, chain:0, right:0}
  finish(g, 0)
  finish(g, 2)
  assert.equal(g.chain, 1)
  assert.equal(g.right, 1)
  assert.equal(pet.power(g).shield, false)
  assert.equal(pet.power(g).move, pet.moves[1])
  finish(g, 1)
  assert.equal(g.chain, 0)
  assert.equal(pet.power(g).shield, true)
  finish(g, 0)
  finish(g, 1)
  assert.equal(g.chain, 1)
  assert.equal(g.right, 2)
})
test('无连击不耗盾，保护后还能三连，新局独立', () => {
  const g = {i:0, chain:0, right:0}
  finish(g, 1)
  assert.equal(pet.power(g).shield, true)
  for (const n of [0,1,0,0]) finish(g, n)
  assert.equal(g.chain, 0)
  assert.equal(g.right, 3)
  assert.equal(pet.power({i:0}).shield, true)
})
test('独立透明立绘与打包标记匹配', () => {
  assert.equal(pet.type, '飞行系')
  assert.equal(pet.art, '@puffball@')
  const png = readFileSync(join(__dirname, '../assets/puffball/puffball.png'))
  assert.equal(png.toString('ascii',1,4), 'PNG')
  assert.equal(png.readUInt32BE(16), png.readUInt32BE(20))
  assert.equal(png[25], 6)
})

test('遍历十题每题错 0、1、2 次的 59049 种组合', () => {
  for (let code = 0; code < 59049; code++) {
    const g = {i:0, chain:0, right:0}
    let shield = true, chain = 0, right = 0
    for (let i = 0; i < 10; i++) {
      const errors = Math.floor(code / 3 ** i) % 3
      if (!errors) {
        right++
        chain = (chain + 1) % 3
      } else if (chain && shield) shield = false
      else chain = 0
      finish(g, errors)
      if (i % 3 === 2) shield = true
      assert.deepEqual([g.chain,g.right,pet.power(g).shield], [chain,right,shield])
    }
  }
})
