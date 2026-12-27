import { drawWhirl, spinAngle, spinDuration } from "./whirl.js"
import { extension } from "./targeting.js"
import { releasePoint } from "./poses.js"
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
      // Combat still measures from the footprint centre. The throw itself
      // leaves the hand on the first cell, including on vertical cards.
      const kind=move[0]
      const origin=shot.motion && kind!=='baton'
        ? releasePoint(kind==='coin'?'cash':kind,shot.motion,kind==='bank' ? .11 : .145)
        : shot.from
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
      const accent=max||stroke.finish?"#ffda59":color
      let tip=26+(stroke.reach-26)*progress
      let direction=stroke.angle
      if(ice && age>=stroke.duration && age-stroke.duration<.12){
        const pop=(age-stroke.duration)/.12
        for(const offset of [-.96,-.4,.4,.96]){
          local(Math.cos(stroke.angle)*stroke.reach,Math.sin(stroke.angle)*stroke.reach,stroke.angle+offset,()=>{
            path([6+pop*9,0,18+pop*3,0],3,accent)
          })
        }
      }
      if(ice && shot.actor){
        const [handX,handY]=releasePoint('ice',shot,age)
        const a=x+Math.cos(stroke.angle)*stroke.reach-handX
        const b=y+Math.sin(stroke.angle)*stroke.reach-handY
        direction=Math.atan2(b,a)
        c.translate(handX-x,handY-y)
        tip=8+Math.hypot(a,b)*progress
        c.globalAlpha*=Math.min(1,progress*5)
      }
      const grip=ice?3:4+progress*10
      const after=age-stroke.duration
      local(0,0,direction,()=>{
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
        if(!ice && after>=0 && after<.13){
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
      // One keyboard stays in both hands. The pressure wave and loose
      // keycaps carry the impact instead of stretching an arm across a desk.
      const swing=Math.max(0,Math.min(1,(age-.11)/.14))
      if(age<.32 && swing>0)local(0,0,angle,()=>{
        const d=reach*swing
        const r=13+10*swing
        const glow=gilded?'#5aeaf5':color
        c.globalAlpha*=Math.min(1,swing*3,(.32-age)/.08)
        for(const offset of [-7,0,7]){
          path([Math.max(5,d*.44),offset,d-3,offset*.9],2,offset?glow:white)
        }
        arc(d-r,0,r,-1.07,1.07,glow,6)
        arc(d-r,0,r+1,-.85,.85,white,2)
        if(max)arc(d-r,0,r+6,-1.2,1.2,'#ff5a32',3)
      })
      if(tail>0 && tail<.86)for(let k=0;k<(max?5:3);k++)local(dx,dy,angle+k*2.2,()=>{
        local(12+tail*28,0,k+tail*4,()=>{
          box(-5,-5,10,10,k===0?color:white)
          word('ASDFG'[k],0,1,ink,8)
        })
      })
      break
    }
    case 'bank': {
      if(age<.1||age>.36)break
      const flight=Math.min(1,(age-.1)/.15)
      const f=flight*flight*(3-2*flight)
      const x=dx*f,y=dy*f-16*Math.sin(Math.PI*f)
      const angle=flight*tau*1.12+tail*.7
      const size=(.54+.36*f)*Math.min(1,(.36-age)/.11)
      if(f<1){
        path([x*.54,y*.54-9,x,y],3,'#dcbaff')
        if(max)for(const offset of [-8,8])path([x*.74,y*.74+offset,x,y],2,gold)
      }
      local(x,y,angle,()=>{
        c.scale(size,size)
        box(-15,-9,30,18,gilded?'#392265':'#754eae',gilded?gold:ink)
        box(-14,-6,28,3,gilded?gold:'#c7adff',null)
        box(-11,0,7,5,gold,null)
        box(0,0,10,2,'#72eeff',null)
        box(2,4,6,1,'#72eeff',null)
      })
      break
    }
    case 'stamp': {
      // A red seal lands where the stamper comes down.
      if(age<.17)break
      const down=Math.min(1,(age-.17)/.08)
      local(dx,dy+6-14*(1-down),-.17,()=>{
        c.globalAlpha*=down
        const scale=1+(1-down)*.5
        c.scale(scale,scale)
        box(-19,-10,38,20,gilded?'#fff3c0':white,'#be2948')
        word('已阅',0,0,'#be2948',14)
      })
      if(max&&t>.8){
        arc(dx,dy,14+tail*33,0,tau,'#ff5835',4)
        arc(dx,dy,19+tail*33,0,tau,gold,2)
      }
      break
    }
    case 'check': {
      const p=Math.max(0,Math.min(1,(age-.1)/.15))
      if(!p)break
      // Write a tick right on the file, short stroke first, then the upstroke.
      const points=p<.35?[-14,0,-14+10*p/.35,11*p/.35]:
        [-14,0,-4,11,-4+23*(p-.35)/.65,11-28*(p-.35)/.65]
      local(dx,dy,0,()=>{
        c.lineCap='round'
        c.lineJoin='round'
        path(points,9,ink)
        path(points,6,'#17d18a')
        path(points,2,white)
        if(max)for(const side of [-1,1])spark(side*22,-4,5)
      })
      if(t>.85)arc(dx,dy,18+tail*21,0,tau,color,2.4)
      break
    }
    case 'coin':
      for(let i=2;i>=0;i--){
        const f=Math.min(1,(age-.095-i*.036)/.155)
        if(f<0||age>.36+i*.036)continue
        local(dx*f,dy*f-28*Math.sin(f*Math.PI),lift*.45,()=>{
          const scale=(.56+.24*f)*Math.min(1,(.36+i*.036-age)/.09)
          c.scale(scale,scale)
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
      const phase=age/Math.min(spinDuration,shot.motion?.interval??spinDuration)
      if(phase>=1)break
      const radius=24+(shot.radius-24)*Math.sin(phase*Math.PI)
      const side=Math.cos(shot.motion?.angle??angle)<-.08?-1:1
      c.scale(side,1)
      c.globalAlpha*=Math.min(1,phase*7)
      local(0,0,spinAngle(phase*spinDuration)-Math.PI,()=>{
        for(const sign of [1,-1])local(0,0,sign===1?0:Math.PI,()=>{
          const base=sign===1?'#ff485d':'#34abff'
          arc(0,0,radius,-1.85,0,base,max?8:5)
          arc(0,0,radius-2,-1.1,0,white,2)
          arc(0,0,radius-10,-2.07,-.83,base,2)
          if(max){
            spark(radius,0,7,base)
            arc(0,0,radius-16,-.9,.1,gold,3)
          }
        })
      })
      break
    }
  }
  c.restore()
}
