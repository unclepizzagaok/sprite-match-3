// 运行 node --test source/snake.test.cjs
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const snake = vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'snake.js'), 'utf8') + '\nsnake')

test('透明立绘与独立伙伴标记一致', () => {
  assert.equal(snake.art, '@snake@')
  const png = fs.readFileSync(path.join(__dirname, '../assets/snake/snake.png'))
  assert.equal(png.toString('ascii', 1, 4), 'PNG')
  assert.equal(png.readUInt32BE(16), png.readUInt32BE(20))
  assert.equal(png[25], 6)
})

test('全部落点均覆盖答案，普通招连续折返，大招全清', () => {
  const board = Array.from({length:16}, (_, i) => i + 1)
  Object.freeze(board)
  for (let last = 0; last < 16; last++) {
    const path = snake.moves[0].link(last, board)
    assert.equal(path.length, 8)
    assert.equal(new Set(path).size, 8)
    assert.ok(path.includes(last))
    path.forEach((cell, i) => {
      assert.ok(Number.isInteger(cell) && cell >= 0 && cell < 16)
      if (i) assert.ok(Math.abs(cell - path[i-1]) === 4 ||
        (Math.abs(cell - path[i-1]) === 1 && (cell >> 2) === (path[i-1] >> 2)))
    })
    assert.deepEqual(snake.moves[1].link(last, board), [...board.keys()])
  }
})

test('十道正式题的蓄力、点选消除数及重复查看', () => {
  for (let i = 0; i < 10; i++) {
    const game = Object.freeze({i})
    const p = snake.power(game)
    assert.equal(p.venom, i % 4)
    assert.equal(p.move.tap, i % 4 === 3 ? 9 : 6)
    assert.equal(snake.power(game).move, p.move)
  }
})

test('无连击不扣鳞，重试不多扣，护鳞用完会断连，下关重置', () => {
  const g = {i:0, chain:0}
  assert.equal(snake.onMiss(g), false)
  assert.equal(snake.power(g).scales, 2)
  g.chain = 1
  for (g.i = 1; g.i <= 3; g.i++) {
    g.miss = false
    assert.equal(snake.onMiss(g), g.i < 3)
    g.miss = true
    assert.equal(snake.onMiss(g), g.i < 3)
    assert.equal(g.miss, true)
    assert.equal(g.chain, g.i < 3 ? 1 : 0)
    assert.equal(snake.power(g).scales, Math.max(0, 2-g.i))
  }
  assert.equal(snake.power({i:0}).scales, 2)
})
