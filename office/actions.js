// Draw in attacker-local coordinates. The tip follows the current target until impact.
const ink = '#281936'
export function strike(ctx, shot, progress) {
  if (shot.style === 'skill' || shot.effect === 'bounce' || shot.effect === 'paper') return false
  const [x,y] = shot.from
  const [tx,ty] = shot.target.pt
  const reach = Math.hypot(tx-x,ty-y)
  const t = progress
  const hit = Math.min(1,t*1.35)
  const color = {close:'#ff6e5f',line:'#29e4ff',priority:'#eb91ff',sweep:'#48efb2',rush:'#ffcb50'}[shot.style]
  if (!color) return false
  if (shot.secondary && shot.style === 'sweep') return true
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(Math.atan2(ty-y,tx-x))
  function stroke(path, width, paint) {
    ctx.beginPath()
    path()
    ctx.strokeStyle = paint
    ctx.lineWidth = width
    ctx.stroke()
  }
  function line(x1,y1,x2,y2,width,paint) {
    stroke(()=>{ctx.moveTo(x1,y1);ctx.lineTo(x2,y2)},width,paint)
  }
  function arc(cx,cy,r,start,end,w,c) {
    stroke(()=>ctx.arc(cx,cy,r,start,end),w,c)
  }
  function box(a,b,w,h,c) {
    ctx.fillStyle=c
    ctx.fillRect(a,b,w,h)
  }
  switch (shot.style) {
    case 'close': {
      // A hinged rubber stamp swings down, leaving a square ink impression.
      ctx.rotate(-1.05*(1-hit*hit))
      const end = 15+(reach-15)*hit
      line(9,0,end-6,0,8,ink)
      line(9,0,end-6,0,4,'#ffb961')
      box(end-18,-12,18,24,ink)
      box(end-16,-10,11,20,color)
      box(end-14,-8,3,16,'#ffe4a1')
      if (hit===1) {
        ctx.strokeStyle=color
        ctx.lineWidth=3
        const r=12+28*(t-.74)
        ctx.strokeRect(end-r,-r,r*2,r*2)
      }
      break
    }
    case 'line': {
      const tip=reach*Math.min(1,t*2.3)
      ctx.globalAlpha=shot.secondary?.75:1
      line(0,0,tip,0,8,ink)
      line(0,0,tip,0,5,color)
      line(0,0,tip,0,2,'#fff')
      for(let d=tip;d>10;d-=28){
        line(d-6,-6,d,0,3,color)
        line(d-6,6,d,0,3,color)
      }
      break
    }
    case 'priority': {
      const pull=Math.min(1,t*3)
      const arrow=17-10*pull+(reach-7)*Math.max(0,(t-1/3)*1.5)
      arc(3,0,20,-1.25,1.25,6,ink)
      arc(3,0,20,-1.25,1.25,3,color)
      for(const sign of [-1,1]) {
        line(9,19*sign,t<.34?-10*pull:10,0,1.6,'white')
        line(arrow-9,sign*5,arrow,0,5,ink)
        line(arrow-9,sign*5,arrow,0,2.5,'#fff4be')
      }
      line(arrow-23,0,arrow,0,4,ink)
      line(arrow-23,0,arrow,0,2,'#fff4be')
      box(arrow-24,-3,6,6,color)
      break
    }
    case 'sweep': {
      // Orbit the actual splash centre, with the outer rim at the damage radius.
      ctx.translate(reach*hit,0)
      ctx.rotate(2*Math.PI*t)
      const r=14+40*hit
      for(let i=0;i<3;i++) {
        ctx.rotate(Math.PI*2/3)
        arc(0,0,r-3,0,1.48,7,'#155466')
        arc(0,0,r-3,0,1.48,4,color)
        arc(0,0,r-9,.6,1.56,2,'white')
      }
      break
    }
    case 'rush':
      ctx.translate(reach*hit,0)
      for(let j=-1;j<=1;j++) line(-19,j*7+8,12,j*7-8,3,color)
  }
  ctx.restore()
  return true
}
