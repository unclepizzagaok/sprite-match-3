// 晶露蛇的蓄力只看本关已完成的正式题数。查看招式不消耗能量。
const snake = (() => {
  const cap = 3
  const moves = [
    {
      name: '双弯毒泡', cost: 0, tap: 6,
      desc: '毒泡沿着答案那一行游过去，拐个弯，再游回旁边的一行。连线消两行，点选消 6 格。',
      link(last, board) {
        const n = Math.sqrt(board.length)
        const row = Math.floor(last / n)
        const next = row < n / 2 ? row + 1 : row - 1
        const across = Array.from({length:n}, (_,i)=>i)
        if (last % n >= n / 2) across.reverse()
        return across.map(x => row * n + x).concat(across.reverse().map(x => next * n + x))
      }
    },
    {
      name: '满岛毒花', cost: cap, tap: 9,
      desc: '尾珠亮起来，紫色毒泡开成花，一次消掉全部晶石！',
      link(last, board) {
        return board.map((_, i) => i)
      }
    }
  ]

  function power(game) {
    const venom = game.i % (cap + 1)
    const scales = 2 - (game.snakeUsed ?? 0)
    return { venom, scales, move: moves[Number(venom === cap)] }
  }

  // 正式题判错时替代 chain = 0。调用方仍须记录 miss，重试不重复扣鳞。
  function onMiss(game) {
    if (game.miss) return game.chain > 0
    if (game.chain > 0 && power(game).scales > 0) {
      game.snakeUsed = (game.snakeUsed ?? 0) + 1
      return true
    }
    game.chain = 0
    return false
  }

  return {
    name: '晶露蛇', type: '毒系', art: '@snake@', cap, moves, power, onMiss,
    help: '晶露蛇吐着小舌头，慢慢攒毒露。每关答对 3 题，下一题答对就开出满岛毒花！每关还有 2 片护心鳞。快断连击时，自动用 1 片护住这一题。再试几次都可以，答对后保留原来的连击数。'
  }
})()
