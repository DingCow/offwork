// A short wind-up on the card and a separate contact pose on the job.
// Keep the prop upright even when the job is below or behind the card.
const moves = {
  蹲坑:   ['roll',  '#ff9c83', '厕纸滚滚'],
  刷手机: ['phone', '#45def8', '滑屏连刷'],
  聊天:   ['talk',  '#cea2ff', '消息轰炸'],
  闲逛:   ['shoe',  '#66e6b3', '绕圈快走'],
  刘丁牧: ['call',  '#ffc059', '外包热线'],
  刘博闻: ['lens',  '#c6a9ff', '放大排查'],
  张文庆: ['stamp', '#ff7969', '全员盖章'],
  黄智恒: ['ice',   '#78e7ff', '冷气直吹'],
  黄可:   ['check', '#72f5bb', '批量通过'],
  刘琳:   ['coin',  '#ffda56', '人情到账'],
  赖宏:   ['back',  '#ff91b1', '退回重填']
}
export const actionName = name => moves[name]?.[2]
const ink = '#2a1c43'
const white = '#fffced'
const tau = Math.PI*2

// One live pose per attacker, even with piercing, splashes or high attack speed.
const active = new WeakMap()
export function paintAttacks(ctx, game, time, fallback) {
  if (!active.has(game)) active.set(game, new Map())
  const poses = active.get(game)
  for (const shot of game.shots) {
    const move = moves[shot.name]
    if (!move || shot.style === 'skill' || shot.effect === 'bounce' || shot.effect === 'paper') {
      fallback(shot, Math.min(1,Math.max(0,(time-shot.t)/(shot.duration??.25))))
      continue
    }
    if (shot.secondary) {
      if (shot.style === 'line') {
        ctx.save()
        ctx.strokeStyle=move[1]
        ctx.lineWidth=4
        ctx.beginPath()
        ctx.moveTo(...shot.from)
        ctx.lineTo(...shot.target.pt)
        ctx.stroke()
        ctx.restore()
      }
      continue
    }
    const id=shot.from.join(',')
    if (poses.get(id)?.shot !== shot) poses.set(id,{shot,move})
  }
  for (const [id,pose] of poses) {
    const {shot,move}=pose
    const age=time-shot.t
    if (age<0 || age>=.56) {
      poses.delete(id)
      continue
    }
    // Freeze the impact location instead of dragging a completed hit with the enemy.
    if (age>=.25 && !pose.end) pose.end=shot.target.pt
    draw(ctx,move,shot.from,pose.end??shot.target.pt,age)
  }
}

function draw(c,[kind,color],from,to,age) {
  const [x,y]=from
  const dx=to[0]-x, dy=to[1]-y
  const angle=Math.atan2(dy,dx)
  const t=Math.min(1,age/.25)
  const tail=Math.max(0,(age-.25)/.31)
  const reach=Math.hypot(dx,dy)
  const lift=Math.sin(t*Math.PI)
  const u=1-(1-t)**2
  const impact=1-tail
  c.save()
  c.translate(x,y)
  c.globalAlpha=Math.min(1,impact*1.7)
  function path(points,width,paint) {
    c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.lineWidth=width
    c.strokeStyle=paint
    c.stroke()
  }
  function box(a,b,w,h,fill,edge=ink) {
    c.fillStyle=fill
    c.fillRect(a,b,w,h)
    if(edge){c.strokeStyle=edge;c.lineWidth=2;c.strokeRect(a,b,w,h)}
  }
  function arc(a,b,r,start,end,paint,width=3,fill) {
    c.beginPath()
    c.arc(a,b,r,start,end)
    if(fill){c.fillStyle=fill;c.fill()}
    c.lineWidth=width
    c.strokeStyle=paint
    c.stroke()
  }
  function word(str,a,b,col=ink,size=14) {
    c.fillStyle=col
    c.font='900 '+size+'px sans-serif'
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillText(str,a,b)
  }
  function local(a,b,rot,fn) {
    c.save()
    c.translate(a,b)
    c.rotate(rot)
    fn()
    c.restore()
  }
  function bubble(a,b,str) {
    box(a-17,b-11,34,21,color)
    path([a-10,b+10,a-10,b+15,a-3,b+10],3,ink)
    word(str,a,b,ink,13)
  }
  // Pulses travel outwards from the attacking edge of the nameplate.
  local(0,0,angle,()=>{
    const r=19+9*t+tail*7
    arc(0,0,r,-.65,.65,ink,6)
    arc(0,0,r,-.65,.65,color,3)
  })
  const px=dx*u,py=dy*u
  switch(kind){
    case 'roll':
      local(0,0,angle,()=>{
        const d=reach*u
        box(Math.max(0,d-68),-6,Math.min(68,d),12,white)
        for(let k=d-17;k>Math.max(0,d-68);k-=14)path([k,-5,k,5],1,'#b897ae')
        local(d,0,t*tau,()=>{
          arc(0,0,14,0,tau,ink,2.5,white)
          arc(0,0,6,0,tau,ink,2,color)
          path([7,-9,10,-4],3,'#d1b9ce')
        })
      })
      break
    case 'phone':
      local(0,0,angle,()=>{
        for(const offset of [-6,6])path([16,offset,reach*u,offset],3,color)
        for(let k=0;k<3;k++){
          const d=reach*((age*3+k/3)%1)*u
          path([d-5,-6,d,0,d-5,6],2.5,white)
        }
      })
      local(dx*.22,dy*.22,.35-.65*lift,()=>{
        box(-11,-18,22,36,ink)
        box(-9,-15,18,25,color,null)
        for(let i=0;i<3;i++)box(-6,-13+(i*7+age*40)%20,12,3,white,null)
        box(-3,13,6,2,white,null)
      })
      break
    case 'talk':
      bubble(dx*.16,dy*.16-10,'…')
      for(let i=0;i<3;i++){
        const v=Math.min(1,Math.max(0,u-i*.18))
        if(v>0)arc(v*dx,v*dy-24*Math.sin(v*Math.PI),4,0,tau,ink,1.5,color)
      }
      if(t>.3)bubble(px,py-19*lift-6*tail,'收到')
      break
    case 'shoe':
      for(let i=0;i<3;i++){
        const a=i*tau/3+age*10
        const r=12+32*u
        arc(px,py,r,a-.95,a,color,4)
        local(px+r*Math.cos(a),py+r*Math.sin(a),a+1.57,()=>{
          box(-10,-7,11,12,color)
          box(-10,0,22,8,white)
          path([-8,5,10,5],2,ink)
        })
      }
      break
    case 'call':
      local(dx*.18,dy*.18,-.55+lift*.6,()=>{
        path([-14,3,-10,-6,10,-6,14,3],9,ink)
        path([-14,3,-10,-6,10,-6,14,3],5,color)
        for(const a of [-14,14])box(a-5,0,10,8,color)
      })
      local(0,0,angle,()=>{
        for(let i=0;i<3;i++){
          const r=22+Math.max(0,reach-22)*u*(1-i*.22)
          arc(0,0,r,-14/r,14/r,color,4)
        }
      })
      if(t>.6)bubble(dx,dy-9,'外包')
      break
    case 'lens':
      local(px,py-15*lift,-lift,()=>{
        path([10,10,24,24],10,ink)
        path([10,10,24,24],5,color)
        arc(0,0,17,0,tau,ink,6,'#96e5ff55')
        arc(0,0,17,0,tau,color,3)
        arc(0,0,11,3.5,4.65,white,3)
        path([-13,8-16*t,13,8-16*t],2,white)
      })
      break
    case 'stamp':
      local(px,py-33*lift-13*tail,-.45*lift,()=>{
        box(-6,-21,12,15,color)
        box(-10,-24,20,7,color)
        box(-17,-10,34,12,color)
        box(-19,0,38,5,ink)
      })
      if(t>.8)local(dx,dy+6,-.18,()=>{
        box(-18,-10,36,21,white,'#bd2947')
        word('已阅',0,1,'#bd2947')
      })
      break
    case 'ice':
      local(0,0,angle,()=>{
        for(let j=-1;j<=1;j++){
          const pts=[]
          for(let k=0;k<=8;k++)pts.push(reach*u*k/8,j*(4+k)+Math.sin(k+t*7)*3)
          path(pts,4,color)
          path(pts,1.5,white)
        }
      })
      local(px,py,t*2,()=>{
        for(let i=0;i<6;i++){
          c.rotate(tau/6)
          path([0,0,19,0],4,color)
          path([16,-5,10,0,16,5],2,white)
        }
      })
      break
    case 'check':
      local(px,py-18*lift,.2*lift,()=>{
        box(-14,-17,28,34,white)
        box(-8,-20,16,6,color)
        const points=[-10,0,-2,9,16,-10]
        path(points,8,ink)
        path(points,4,color)
      })
      if(t>.85)arc(dx,dy,21+tail*29,0,tau,color,3)
      break
    case 'coin':
      for(let i=2;i>=0;i--){
        const f=Math.max(0,u-i*.13)
        local(dx*f,dy*f-28*Math.sin(f*Math.PI),lift*.45,()=>{
          arc(0,0,12,0,tau,ink,2,color)
          arc(0,0,9,0,tau,'#e58a23',2)
          word('¥',0,1,'#793a29')
        })
      }
      break
    case 'back':
      local(0,0,angle,()=>{
        const d=reach*u
        const p=[d,8,d+6,-6,d-16,-6,d-10,-13,d-16,-6,d-9,1]
        path(p,9,ink)
        path(p,5,color)
      })
      bubble(dx*.28,dy*.28-10,'驳回')
      break
  }
  c.restore()
}
