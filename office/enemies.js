// Each row is [files, durability, favour for clearing all files, supervisor HP].
// Rewards belong to the originating wave, even if it overlaps the next one.
export const enemies = [
  {name:'文件怪', cost:2},
  {name:'主管', cost:12}
]
// A single close pair lets the first throw catch two files.
const openingTimes = [0,3.1,4,8,11.8,15.2]

// With no pre-dealt units, pay out more of the same 234 favour early.
// The two starting draws have to handle the first files on their own.
export const waves = [
  [ 6,  82, 12],
  [ 8, 102, 12],
  [10, 135, 12],
  [13, 170, 12],
  [16, 205, 12, 1700],
  [19, 245, 13],
  [22, 290, 14],
  [25, 335, 15],
  [28, 390, 16],
  [31, 440, 17, 3900],
  [34, 485, 18],
  [37, 530, 19],
  [40, 570, 20],
  [44, 615, 21],
  [48, 660, 21, 5800]
].map(([count,hp,budget,bossHP],i)=>({
  count, hp, budget, speed:56+i*2, bossHP, boss:bossHP ? 1 : undefined,
  // In the final stretch files arrive in small runs. The gap after
  // each run gives the same number of enemies and the same payout.
  at(index) {
    if(i===0)return openingTimes[index]
    const rush=Math.max(0,i-9)*.025
    return (index-(index%6)*rush)*19/count
  }
}))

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
