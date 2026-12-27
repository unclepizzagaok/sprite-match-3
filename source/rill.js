// 大水弹向棋盘中心加宽水柱，角落和边缘也能覆盖两行两列。
const rill = (() => {
  function spray(last, width, board) {
    const n = Math.sqrt(board.length)
    const x = last % n, y = Math.floor(last / n)
    const nextX = x < n / 2 ? x + 1 : x - 1
    const nextY = y < n / 2 ? y + 1 : y - 1
    return Array.from({length:board.length}, (_, i) => i).filter(i => {
      const col = i % n, row = Math.floor(i / n)
      return width === 4 || row === y || (width >= 2 && col === x) ||
        (width === 3 && (row === nextY || col === nextX))
    })
  }
  return {
    name: '涟电龙',
    art: '@rill@',
    type: '水系',
    help: '每答对一道正式题攒 1 点，跨关保留。每题选一招，按能量自由选喷水、小水炮或大水弹。攒满 5 点才能用尾巴放电，一次清屏！',
    cap: 5,
    moves: [
      {name:'喷水', cost:0, desc:'冲掉答案所在的一行。点选消 4 格。', link(last,board){return spray(last,1,board)}, tap:4},
      {name:'小水炮', cost:1, desc:'冲掉一行一列。点选消 6 格。', link(last,board){return spray(last,2,board)}, tap:6},
      {name:'大水弹', cost:2, desc:'水花扩散，冲掉两行两列。点选消 8 格。', link(last,board){return spray(last,3,board)}, tap:8},
      {name:'电尾雷暴', cost:5, desc:'满能量大招！尾尖放电，清空全部晶石。', link(last,board){return spray(last,4,board)}, tap:9}
    ]
  }
})()
