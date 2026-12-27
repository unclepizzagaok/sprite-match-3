const moss = {
  name: '紫雾龟',
  art: '@moss@',
  giant: '@giant@',
  type: '毒系',
  cap: 10,
  help: '答对得 2 点愤怒，连续答对得 3 点、4 点，之后每题得 4 点。5 秒内额外得 2 点，超过 5 秒但在 10 秒内额外得 1 点。答错减 1 点并中断连击。攒满 10 点可手动巨化，接下来两道正式题使用毒炮，期间不攒愤怒。之后恢复喷毒。',
  moves: [
    {
      name: '喷毒',
      cost: 0,
      desc: '连线时消除答案格和上下左右紧邻的晶石，点选时消除 5 格。',
      link(last, board) {
        const n = Math.sqrt(board.length)
        const x = last % n, y = Math.floor(last / n)
        return board.map((_, i) => i).filter(i =>
          Math.abs(i % n - x) + Math.abs(Math.floor(i / n) - y) <= 1)
      },
      tap: 5
    },
    {
      name: '毒炮',
      cost: 0,
      desc: '巨化后发射毒炮，消除整个棋盘！',
      link(last, board) {
        return board.map((_, i) => i)
      },
      tap: 9
    }
  ]
}
