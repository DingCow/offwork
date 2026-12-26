// The desk icon and wind share a pivot and timing, including at 2x speed.
export const spinDuration = .56
export function spinAngle(age) {
  const t=Math.min(1, Math.max(0,age/spinDuration))
  return Math.PI*2*(t-Math.sin(t*2*Math.PI)*.08)
}

// Tapered crescents sweeping out from the shoe. No enemy coordinates here.
export function drawWhirl(ctx, center, reach, age, max=false) {
  const t=age/spinDuration
  if(t<0 || t>=1)return
  const radius=23+(reach-23)*Math.sin(Math.PI*t)**.7
  ctx.save()
  ctx.translate(...center)
  ctx.rotate(spinAngle(age))
  ctx.globalAlpha=Math.min(1,t*8,(1-t)*5)
  function slash(r, width, arc, color) {
    ctx.beginPath()
    ctx.arc(0,0,r,-arc,0)
    ctx.lineTo(r-width*.22,0)
    for(let i=0;i<=16;i++){
      const p=i/16, a=-arc*p
      const d=r-width*(1-p)*(.22+1.4*Math.sin(p*Math.PI))
      ctx.lineTo(d*Math.cos(a),d*Math.sin(a))
    }
    ctx.fillStyle=color
    ctx.fill()
  }
  for (const side of [1,.8]) {
    ctx.save()
    ctx.scale(side,side)
    if(max){
      slash(radius+2,14,2.5,'#ff672d')
      slash(radius-12,10,1.7,'#ffe67a')
      ctx.fillStyle='#fff76e'
      ctx.fillRect(radius-3,-4,6,9)
    }else slash(radius,12,2.25,'#147875')
    slash(radius-1,9,2.18,'#59f2ba')
    slash(radius-2,4,1.88,'#fffbea')
    slash(radius-14,4,1.42,'#99ffdc')
    ctx.restore()
    ctx.rotate(Math.PI)
  }
  ctx.restore()
}
