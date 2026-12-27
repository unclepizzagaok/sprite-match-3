// 风鼓球只读取本关正式题序号，护盾随本关 game 一起重置。
const puffball = (() => {
  const cap = 2
  const moves = [
    {
      name: '扑扑风', cost: 0, tap: 4,
      desc: '从答案格朝棋盘中心吹，消掉 2 × 2 的小方块。点选消 4 格。',
      link(last, board) {
        const n = Math.sqrt(board.length)
        const col = last % n, row = Math.floor(last / n)
        const start = (row < n / 2 ? row : row - 1) * n + (col < n / 2 ? col : col - 1)
        return [start, start + 1, start + n, start + n + 1]
      }
    },
    {
      name: '咚咚大旋风', cost: cap, tap: 9,
      desc: '鼓起肚皮，一口气吹走全部晶石，再撑起一面云盾！',
      link(last, board) {
        return board.map((_, i) => i)
      }
    }
  ]

  // 两种玩法均在 game.i 自增前取招，重复查看不会消耗技能。
  function power(game) {
    const wind = game.i % (cap + 1)
    const shield = game.puffShieldUsed !== Math.floor(game.i / (cap + 1))
    return { wind, shield, move: moves[Number(wind === cap)] }
  }

  // 仅在正式题答错、设置 miss 之前调用。盾护住整道题，包括多次重试。
  function onMiss(game) {
    if (game.miss) return game.chain > 0
    if (game.chain > 0 && power(game).shield) {
      game.puffShieldUsed = Math.floor(game.i / (cap + 1))
      return true
    }
    game.chain = 0
    return false
  }

  return {
    name: '风鼓球', type: '飞行系', art: '@puffball@',
    cap, moves, power, onMiss,
    help: '小翅膀慢慢扇！每关从零开始，答对两题攒满风，再答对就放大旋风。开局和每次大旋风后都有一面云盾，最多一面。快断连击时，云盾会保护你一整题。再试几次都行，答对后从原来的连击数接着算。'
  }
})()
