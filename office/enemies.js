export const enemies = [
  {name:'文件怪', cost:2},
  {name:'主管', cost:12}
]

// [files, durability, speed, favour for clearing all files, supervisor HP]
// Each file pays from its original wave's budget even when waves overlap.
// Faster, more widely spaced files spend less time together at the entrance.
export const waves = [
  [ 6,  80,  56, 12],
  [ 9, 124,  60, 12],
  [11, 174,  64, 12],
  [14, 208,  67, 12],
  [16, 222,  70, 12, 1180],

  [19, 292,  73, 13],
  [22, 335,  76, 14],
  [24, 375,  79, 15],
  [26, 415,  82, 16],
  [27, 425,  85, 17, 3440],

  [31, 590,  89, 18],
  [33, 695,  93, 19],
  [35, 775,  97, 20],
  [36, 810, 100, 21],
  [37, 840, 103, 21, 6600]
].map(([count,hp,speed,budget,bossHP],i)=>({
  count, hp, speed, budget,
  boss:bossHP ? 1 : undefined, bossHP, bossSpeed:40+Math.floor(i/5)*5,
  // After the second reward, shorten the pause between groups of five
  // so the faster files stay separated even as the arrival rate rises.
  at(index) {
    const rush=i<10 ? Math.min(.16,i*.04) : .16-(i-10)*.02
    return (index-index%5*rush)*19/count
  }
}))

// Resolve the entire tick first. A lethal leak overrides a simultaneous
// kill. On a win, the last supervisor never offers an unusable upgrade.
export function settleWave(game,defeated,rules) {
  if(game.status!=='run')return
  if(game.late>=rules.limit) {
    game.status='lose'
    return
  }
  if(defeated && game.build.onDefeat(defeated,rules.waves))return
  if(game.time-game.waveStart<rules.duration || game.enemies.current)return
  if(game.wave===rules.waves) {
    if(!game.jobs.length)game.status='win'
    return
  }
  game.waveStart=game.time
  game.wave++
  game.spawned=0
  game.boss=false
  game.build.startWave()
}

// Draw on an integer grid so the portrait and the walking sprite share a silhouette.
const ink='#251934', white='#fffdf3', gold='#ffbf34', red='#ff4650'
function file(box) {
  box(2,0,9,14,ink)
  box(1,1,11,12,ink)
  box(12,2,1,12,ink)
  box(13,3,1,10,ink)
  box(2,1,8,12,white)
  box(9,4,4,9,white)
  box(2,12,11,1,'#95ccf4')
  box(2,11,1,1,'#95ccf4')
  box(9,1,1,4,ink)
  box(10,4,3,1,ink)
  box(10,1,1,3,'#58adf4')
  box(11,2,1,2,'#58adf4')
  box(12,3,1,1,'#58adf4')
  box(3,2,4,1,'#91bbde')
  box(3,4,3,1,'#91bbde')
  for(const x of [4,9]){
    box(x,7,2,2,ink)
    box(x===4?3:10,6,2,1,ink)
    box(x===4?2:11,9,2,1,'#ff9071')
  }
  box(6,10,3,1,ink)
}

function supervisor(box) {
  const skin='#ffba79', shade='#d87552', jacket='#465989', lens='#24213c'
  // Jacket, broad shoulders, white shirt and tie.
  box(4,14,16,7,ink)
  box(2,15,20,5,ink)
  box(3,16,18,3,jacket)
  box(6,16,12,4,'#2f3d69')
  box(8,16,8,2,white)
  box(10,18,4,1,white)
  box(11,16,2,4,red)
  box(10,19,4,1,'#bd2848')
  for(const x of [6,14])box(x,20,4,2,ink)
  box(3,17,2,2,skin)
  // Hair, ears and square jaw.
  box(5,5,14,10,ink)
  box(4,6,16,7,ink)
  box(3,10,18,3,ink)
  box(7,14,10,2,ink)
  box(4,11,16,1,shade)
  box(6,9,12,4,skin)
  box(7,8,10,6,skin)
  box(8,14,8,1,shade)
  box(7,7,6,1,skin)
  box(5,6,3,1,'#585070')
  box(16,6,3,1,'#585070')
  // Oversized shades with two glints and a frown.
  box(5,9,14,1,lens)
  for(const x of [6,13]){
    box(x,10,5,2,lens)
    box(x+1,12,3,1,lens)
    box(x+2,10,1,1,white)
    box(x+1,11,1,1,'#73d5f5')
  }
  box(10,13,4,1,ink)
  // Briefcase.
  box(19,15,4,4,ink)
  box(17,17,7,5,ink)
  box(18,18,5,3,'#a55132')
  box(18,18,5,1,'#ec8651')
  box(20,19,1,1,gold)
  // Three-point crown.
  box(6,1,2,4,ink)
  box(16,1,2,4,ink)
  box(7,3,10,3,ink)
  box(10,1,4,4,ink)
  box(11,0,2,2,ink)
  box(7,2,1,2,gold)
  box(16,2,1,2,gold)
  box(11,1,2,3,'#fff585')
  box(8,3,8,2,'#fff585')
  box(8,4,8,1,gold)
  box(11,4,2,1,red)
}

export function enemySprite(kind) {
  const canvas=document.createElement('canvas')
  canvas.width=kind ? 24 : 15
  canvas.height=kind ? 22 : 14
  const ctx=canvas.getContext('2d')
  const draw=kind ? supervisor : file
  draw((x,y,w,h,color)=>{
    ctx.fillStyle=color
    ctx.fillRect(x,y,w,h)
  })
  return canvas
}
