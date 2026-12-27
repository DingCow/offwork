import { drawWhirl } from "./whirl.js"
import { extension } from "./targeting.js"
import { pitch, vertical } from "./route.js"
// A short wind-up on the card and a separate contact pose on the job.
// Keep the prop upright even when the job is below or behind the card.
const moves = {
  蹲坑:   ['roll',  '#ff9c83', '厕纸滚滚'],
  刷手机: ['phone', '#45def8', '自拍杆连戳'],
  聊天:   ['talk',  '#cea2ff', '消息轰炸'],
  闲逛:   ['shoe',  '#66e6b3', '原地旋风'],
  刘丁牧: ['keyboard','#ffc059','键盘重拍'],
  刘博闻: ['bank', '#c6a9ff', '刷卡飞镖'],
  张文庆: ['stamp', '#ff7969', '全员盖章'],
  黄智恒: ['ice',   '#78e7ff', '冰锥连戳'],
  黄可可:   ['check', '#72f5bb', '批量通过'],
  刘琳:   ['coin',  '#ffda56', '人情到账'],
  赖宏:   ['baton','#ff91b1', '旋转清场']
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
  // A brief jab can start and land between renders at 2x. Draw it from
  // the attacker's motion, which outlives the pending damage record.
  for(const [seat,h] of game.team.entries()){
    const card=game.leaders[h]??game.slots[seat]
    const motion=card?.motion
    if(motion?.spin)drawWhirl(ctx,game.origin(seat),motion.spin,time-motion.t,motion.maxed)
    if(!motion?.stroke)continue
    const age=time-motion.t
    if(age>=0 && age<motion.stroke.life)
      draw(ctx,moves[card.name],motion.origin,motion.origin,age,motion)
  }
  const assisted=new Set()
  for (const shot of game.shots) {
    if(shot.assist){
      // Leave the big keyboard to its owner. A small key lands beside each
      // target, even if a second friend copied the same skill this frame.
      if(!assisted.has(shot.target) && assisted.size<3){
        assisted.add(shot.target)
        tapKey(ctx,shot.target,time-shot.t)
      }
      continue
    }
    if (shot.burst || shot.name==='闲逛') continue
    const move = moves[shot.name]
    if (!move || shot.style === 'line' || shot.style === 'skill' || shot.effect === 'bounce' || shot.effect === 'paper') {
      fallback(shot, Math.min(1,Math.max(0,(time-shot.t)/(shot.duration??.25))))
      continue
    }
    if (shot.secondary) continue
    const id=shot.from.join(',')
    if (poses.get(id)?.shot !== shot) {
      // Keep range calculations at the footprint centre. The drawn hand is
      // on the first tile; only the radial sweep orbits the full footprint.
      const origin=shot.from.slice()
      const hero=game.leaders.findIndex(unit=>unit.name===shot.name)
      if(hero>=0 && move[0]!=='baton'){
        const cells=game.formation.cells(hero)
        if(cells.length>1)origin[vertical(cells)?1:0]-=(cells.length-1)*pitch/2
      }
      poses.set(id,{shot,move,origin})
    }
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
    draw(ctx,move,pose.origin,pose.end??shot.target.pt,age,shot)
  }
}

function tapKey(c,job,age) {
  const t=Math.max(0,Math.min(1,age/.25))
  const [x,y]=job.pt
  c.save()
  c.translate(x+(job.boss?19:10),y+(job.boss?16:12)-9*(1-t)**2)
  c.rotate(-.25+.3*t)
  c.fillStyle=ink
  c.fillRect(-5,-5,10,11)
  c.fillStyle='#f99434'
  c.fillRect(-3,-3,6,7)
  c.fillStyle='#fff9bb'
  c.fillRect(-3,-3,6,5)
  c.restore()
}

function draw(c,[kind,color],from,to,age,shot) {
  const max=shot.maxed
  const gilded=shot.gold
  const gold='#ffcd32'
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
  c.globalAlpha*=Math.min(1,impact*1.35)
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
  function spark(a,b,r,tint=gold) {
    local(a,b,age*5,()=>{
      path([-r,0,r,0],3,tint)
      path([0,-r,0,r],3,tint)
      path([0,-r*.65,0,r*.65],1.6,white)
    })
  }
  // The acting figure lifts first, then momentum follows through on impact.
  if(!shot.stroke && tail>0 && tail<.63){
    const burst=tail/.63
    for(let j=0;j<5;j++)local(dx,dy,j*tau/5,()=>{
      if(max)spark(15+burst*17,0,5-burst*3)
      else path([10+burst*16,0,19+burst*7,0],3,white)
    })
  }
  const px=dx*u,py=dy*u
  switch(kind){
    case 'roll':
      local(0,0,angle,()=>{
        const d=reach*u
        box(Math.max(0,d-68),-6,Math.min(68,d),12,max?'#fff39c':white)
        if(max)for(const side of [-1,1]){
          path([Math.max(0,d-44),side*9,d-9,side*9],3,gold)
          spark(d-22,side*10,4)
        }
        for(let k=d-17;k>Math.max(0,d-68);k-=14)path([k,-5,k,5],1,'#b897ae')
        local(d,0,t*tau,()=>{
          arc(0,0,14,0,tau,ink,2.5,max?gold:white)
          arc(0,0,6,0,tau,ink,2,color)
          path([7,-9,10,-4],3,'#d1b9ce')
        })
      })
      break
    case 'phone':
    case 'ice': {
      const stroke=shot.stroke
      const progress=extension(stroke,age)
      const ice=kind==='ice'
      const tip=26+(stroke.reach-26)*progress
      const grip=4+progress*10
      const accent=max||stroke.finish?'#ffda59':color
      const after=age-stroke.duration
      local(0,0,stroke.angle,()=>{
        // Speed lines stay parallel to the actual hit strip.
        if(progress>.22)for(const sign of [-1,1]){
          const y=sign*(stroke.finish?13:10)
          path([tip*.35,y,tip-6,y],stroke.finish?3:2,accent)
          path([tip*.58,y+sign*4,tip*.85,y+sign*4],1.5,white)
        }
        if(max&&progress>.28)for(const sign of [-1,1]){
          const h=sign*12
          if(ice){
            path([tip*.3,h,tip-16,h*1.34,tip-4,h*.55,tip*.55,h],3,'#5aecff')
            path([tip-14,h,tip-4,h*.55],2,white)
          }else{
            path([tip*.26,h,tip*.5,h*1.5,tip*.6,h*.7,tip,h],3,gold)
          }
          spark(tip-14,h*1.42,4,ice?'#5cf2ff':gold)
        }
        const neck=tip-(ice?Math.min(32,tip*.42):10)
        if(neck>grip){
          path([grip,0,neck+2,0],8,ink)
          path([grip,0,neck+2,0],5,ice?'#47affd':'#7193b3')
          path([grip,-1,neck+2,-1],2,white)
          if(neck-grip>28)box((grip+neck)/2,-4,4,8,accent)
        }
        if(ice){
          // A pointed ice crystal extends from the air conditioner remote.
          c.beginPath()
          c.moveTo(neck-4,-2);c.lineTo(neck+2,-10);c.lineTo(tip+3,0)
          c.lineTo(neck+2,10);c.lineTo(neck-4,2);c.closePath()
          c.fillStyle=max?'#aaffff':'#68e2ff';c.fill()
          c.lineWidth=2;c.strokeStyle=gilded?gold:ink;c.stroke()
          if(gilded)for(const side of [-1,1]){
            path([neck+4,side*5,neck-8,side*12,neck-5,side*3],3,'#55ddff')
          }
          path([neck,0,neck+3,-5,tip-2,0,neck,0],2,white)
          path([neck+3,6,tip-5,1],2,'#2391ff')
          box(grip-10,-6,21,12,gilded?gold:white)
          box(grip+2,-4,6,8,color,null)
          box(grip-6,-2,4,4,ink,null)
        }else{
          // The same phone as the desk icon, mounted on a telescoping selfie stick.
          box(grip-10,-5,19,10,'#47466e')
          box(grip+5,-5,4,10,accent,null)
          box(tip-14,-13,15,26,max?gold:'#45365f')
          box(tip-12,-10,11,17,color,null)
          box(tip-10,-7,7,3,white,null)
          box(tip-7,-2,5,3,'#69ffbb',null)
          box(tip-8,9,4,2,white,null)
          box(tip-5,-14,7,7,'#ff526e')
          box(tip-2,-12,1,3,white,null)
        }
        if(after>=0 && after<.13){
          const spread=after*65
          for(const angle of [-1,-.48,.48,1])local(stroke.reach,0,angle,()=>{
            path([4+spread,0,(stroke.finish?20:14)+spread,0],3,accent)
            path([4+spread,0,10+spread,0],1.5,white)
          })
        }
      })
      break
    }
    case 'talk':
      bubble(dx*.16,dy*.16-10,'…')
      for(let i=0;i<3;i++){
        const v=Math.min(1,Math.max(0,u-i*.18))
        if(v>0)arc(v*dx,v*dy-24*Math.sin(v*Math.PI),4,0,tau,ink,1.5,color)
      }
      if(max && t>.25)for(const side of [-1,1]){
        const yy=py-19*lift
        arc(px+side*12,yy,11,side<0?2.3:-.84,side<0?4:.84,gold,3)
        spark(px+side*25,yy-5,4)
      }
      if(t>.3)bubble(px,py-19*lift-6*tail,max?'!!':'收到')
      break
    case 'keyboard': {
      const swing = Math.min(1,t*t*1.3)*(1-.76*tail)
      local(0,0,angle-(1-swing)*1.15,()=>{
        const tip=22+(reach-22)*swing
        path([10,0,tip-15,0],10,ink)
        path([10,0,tip-15,0],6,'#ffc790')
        if(t<1)arc(0,0,tip,-.7,-.23,gilded?'#67faff':color,4)
        if(max && tail<.32){
          arc(0,0,tip,-1.05,-.1,'#ff602e',6)
          arc(0,0,tip-4,-.88,0,'#ffd931',3)
          for(const side of [-1,1])path([tip-9,side*21,tip-32,side*26,tip-18,side*13,tip-44,side*10],3,'#ffb935')
        }
        local(tip-8,0,0,()=>{
          box(-11,-23,21,46,gilded?'#331764':'#65517a',gilded?gold:ink)
          for(let i=0;i<18;i++)
            box(-8+i%3*5.8,-20+Math.floor(i/3)*6,4,4,i===2?'#ff5042':gilded?(i%2?'#ff83dc':'#7dffff'):white,null)
          box(-7,16,14,4,white,null)
        })
      })
      if(tail>0 && tail<.65)for(let k=0;k<3;k++)local(dx,dy,angle+k*1.7,()=>{
        box(12+tail*38,-5,8,8,white)
        word('ASDF'[k],16+tail*38,0,ink,7)
      })
      break
    }
    case 'bank': {
      const f=t*t*(3-2*t)
      const x=dx*f,y=dy*f-20*lift
      if(max && t<1)for(let j=1;j<=2;j++){
        const k=Math.max(0,f-.115*j)
        local(dx*k,dy*k-20*lift-j*3,t*tau*1.7-j*.48,()=>{
          c.globalAlpha*=.64/j
          box(-15,-9,30,18,'#9c6bff',gold)
          box(-12,-6,24,3,white,null)
        })
      }
      if(t<1)path([dx*f*.45,dy*f*.45-13*lift,x,y],4,'#dcbeff')
      local(x,y,t*tau*1.7+tail*.7,()=>{
        box(-17,-10,34,20,gilded?'#33144f':'#5338a9',gilded?gold:ink)
        box(-15,-8,30,3,gilded?gold:'#a798ff',null)
        box(-13,-2,8,6,'#ffdf7c',null)
        for(let j=0;j<4;j++)box(j*6-13,6,4,1,white,null)
        box(5,-2,8,4,'#55f5ff',null)
      })
      break
    }
    case 'stamp':
      if(max&&t>.75){
        arc(dx,dy,14+tail*33,0,tau,'#ff5835',4)
        arc(dx,dy,19+tail*33,0,tau,gold,2)
      }
      local(px,py-33*lift-13*tail,-.45*lift,()=>{
        box(-6,-21,12,15,color)
        box(-10,-24,20,7,gilded?gold:color)
        box(-17,-10,34,12,gilded?'#ff2465':color,gilded?gold:ink)
        box(-19,0,38,5,ink)
      })
      if(t>.8)local(dx,dy+6,-.18,()=>{
        box(-18,-10,36,21,white,'#bd2947')
        word('已阅',0,1,'#bd2947')
      })
      break
    case 'check':
      local(px,py-18*lift,.2*lift,()=>{
        box(-14,-17,28,34,max?'#ffef9a':white)
        box(-8,-20,16,6,color)
        const points=[-10,0,-2,9,16,-10]
        path(points,8,ink)
        path(points,4,color)
      })
      if(max)for(const side of [-1,1]){
        const off=side*(22+tail*12)
        path([px+off-4,py,px+off,py+5,px+off+7,py-7],3,'#26b785')
      }
      if(t>.85)arc(dx,dy,21+tail*29,0,tau,color,3)
      break
    case 'coin':
      for(let i=2;i>=0;i--){
        const f=Math.max(0,u-i*.13)
        local(dx*f,dy*f-28*Math.sin(f*Math.PI),lift*.45,()=>{
          if(max){
            arc(0,0,15,0,tau,'#ffad32',2.5)
            spark(11,-10,6)
          }
          arc(0,0,12,0,tau,ink,2,color)
          arc(0,0,9,0,tau,'#e58a23',2)
          word('¥',0,1,'#793a29')
        })
      }
      break
    case 'baton': {
      const phase=age/.56
      const radius=32+(shot.radius-32)*Math.sin(phase*Math.PI)
      local(0,0,angle+(phase-.45)*tau*1.45,()=>{
        if(max){
          arc(0,0,radius,1.2,3.14,'#248aff',6)
          arc(0,0,radius-6,1.8,3.14,'#aefbff',3)
          spark(-radius,0,7,'#93eeff')
          spark(radius,0,7,'#ff354e')
        }
        arc(0,0,radius,-2,0,max?'#ff354e':color,6)
        arc(0,0,radius-7,-1.25,0,white,2)
        arc(0,0,radius-15,-2.3,-1.1,'#f3b8ff',3)
        path([14,0,radius,0],10,ink)
        path([22,-1,radius,-1],4,max?'#76d9ff':'#687193')
        box(24,-6,5,12,'#ffc455')
        path([radius-8,-2,radius-2,-2],2,white)
      })
      break
    }
  }
  c.restore()
}
