import {extension} from './targeting.js'
import {spinAngle, spinDuration} from './whirl.js'

export const restGrip={
  keyboard:[23,35,-7], bank:[31,34,-12], stamp:[33,34,4],
  ice:[32,34,19], check:[30,35,7], cash:[30,34,10], baton:[30,35,27]
}
const round=n=>Math.round(n*100)/100
const clamp=n=>Math.max(0,Math.min(n,1))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const hump=(x,at,end)=>x<at?ease(x/at):1-ease((x-at)/(end-at))
const move=(x,y)=>`translate(${round(x)} ${round(y)})`
const swivel=(angle,x,y)=>`rotate(${round(angle)} ${x} ${y})`
export const gripTransform=([x,y],angle)=>move(x,y)+' '+swivel(angle,0,0)

// Solve the elbow in the same local coordinates as the shoulder and fist.
// The upper sleeve and forearm are one rounded path, even at full extension.
export function sleevePath([sx,sy],[x,y],side) {
  const dx=x-sx, dy=y-sy
  const length=Math.hypot(dx,dy)
  const bend=Math.sqrt(Math.max(0,36-length**2/4))
  const ex=(sx+x)/2+(side==='arm' ? .66 : -.77)*bend
  const ey=(sy+y)/2+.86*bend
  return `M${sx} ${sy}L${round(ex)} ${round(ey)} ${round(x)} ${round(y)}`
}

export function gripOffset(gear,x,y,angle) {
  if(gear!=='keyboard')return {hand:[x,y],other:[11,35]}
  const r=angle*Math.PI/180
  const dx=10*Math.cos(r),dy=10*Math.sin(r)
  return {hand:[x+dx,y+dy],other:[x-dx,y-dy]}
}

// Anticipation, contact and follow-through. A normal hit lands at .25 s.
// Values describe a local pose, never an offset of the interactive card.
export function poseAt(tool,motion,time) {
  const [gx,gy,tilt]=restGrip[tool]
  const age=motion?Math.max(0,time-motion.t):Infinity
  const stroke=motion?.stroke
  const jab=stroke && age<stroke.life ? extension(stroke,age) : 0
  const wind=stroke?0:hump(age,.115,.215)
  const hit=stroke?jab:hump(age-.105,.14,.39)
  const recoil=stroke?0:hump(age-.25,.085,.27)
  const cycle=Math.min(spinDuration,motion?.interval??spinDuration)
  const turn=tool==='baton' && age<cycle ? spinAngle(age*spinDuration/cycle) : 0
  const spin=turn?Math.sin(turn*.5):0
  const breath=Math.sin(time*3.9+gx+gy*.2)
  const aim=motion?Math.sin(motion.angle):0
  const effort=hit+.7*wind+spin
  let x=gx,y=gy,a=tilt,flip=false,profile=1,prop=1
  let lean=8*hit-7*wind-3*recoil
  let bob=.52*breath+wind-1.25*hit
  let step=hit*2
  let head=-4*wind+3*hit+3*recoil
  switch(tool) {
    case 'keyboard':
      y-=5.3*wind-.8*hit
      x+=3.4*hit-1.4*wind
      a+=-13*wind+19*hit
      lean*=1.4
      bob+=2.4*hit
      break
    case 'bank':
      x+=5*hit-1.5*wind
      y-=2.5*wind+hit*(3-aim*4)
      a+=-30*wind+54*hit
      prop=1-ease((age-.085)/.04)+ease((age-.3)/.125)
      break
    case 'stamp':
      x+=4.5*wind+1.6*hit
      y-=8*wind-3.6*hit+recoil*3
      a-=24*wind+4*hit
      bob+=hit*3.5-wind*2
      head+=hit*5
      break
    case 'ice':
      x+=6*jab
      y+=jab*(-4+aim*6)-4*wind
      a+=(63+aim*40)*jab-20*wind
      step=1.8*jab
      break
    case 'check':
      x+=1.7*wind+4.2*hit
      y-=3.2*wind+hit*(2-aim*3)
      a+=-21*wind+16*hit-8*recoil
      head+=5*wind+4*hit
      break
    case 'cash':
      y-=3*wind+6*hit
      x+=.4*wind+4*hit
      a+=-22*wind+24*hit
      bob-=hit*1.8
      break
    case 'baton':
      flip=turn>Math.PI*.5 && turn<Math.PI*1.5
      profile=1-.29*Math.abs(Math.sin(turn))
      x=23+Math.abs(Math.cos(turn))*(7+5*spin)
      y-=4*spin
      a=(27+64*spin)*Math.abs(Math.cos(turn))
      lean=11*Math.sin(turn)
      bob+=1.8*wind-3.4*spin
      step=spin*2
      head=-lean*.55
      break
  }
  y+=.46*breath
  const grip=gripOffset(tool,x,y,a)
  if(tool!=='keyboard'){
    grip.other[0]-=hit*2
    grip.other[1]-=wind*3+spin*3
  }
  return {x,y,a,...grip,bob,lean,head,step,profile,flip,prop,effort,breath,turn}
}

// Project the same wrist pose into the board overlay. The portrait occupies
// 11.3% of a 360-unit board, centred on the first cell of the nameplate.
export function releasePoint(tool,motion,age){
  const p=poseAt(tool,motion,motion.t+age)
  const side=Math.cos(motion.angle)>=-.08?1:-1
  const radians=p.lean*Math.PI/180
  const x=p.x-22,y=p.y-36,k=360*.113/48
  return [
    motion.actor[0]+side*k*(p.step-2+x*Math.cos(radians)-y*Math.sin(radians)),
    motion.actor[1]+k*(12+p.bob+x*Math.sin(radians)+y*Math.cos(radians))
  ]
}

const rigs=new WeakMap()
function attach(actor) {
  const part=selector=>actor.querySelector(selector)
  const rig={
    tool:actor.dataset.tool,figure:part('.figure'),shade:part('.shade'),
    torso:part('.torso'),leg:part('.leg'),face:part('.face'),drape:part('.drape'),
    gaze:part('.gaze'),eyes:part('.eyes'),smile:part('.smile'),effort:part('.effort'),
    grip:part('.grip'),prop:part('.prop'),other:part('.other'),reverse:part('.reverse'),
    sleeves:[actor.querySelectorAll('.arm path'),actor.querySelectorAll('.off-arm path')],
    right:true,turnTime:-1
  }
  rigs.set(actor,rig)
  return rig
}

function attr(node,key,value) {
  if(node.getAttribute(key)!==String(value))node.setAttribute(key,value)
}
function transform(node,value) {attr(node,'transform',value)}
export function animateWorker(actor,motion,time,reduced) {
  if(reduced && !rigs.has(actor))return
  const r=rigs.get(actor)??attach(actor)
  if(reduced) {
    if(r.still)return
    r.still=true
    motion=null
    time=0
    r.turnTime=-1
  }else r.still=false
  const p=poseAt(r.tool,motion,time)
  // Face the last target through recovery; avoid a one-frame flip back to
  // idle. Turn the whole silhouette through a narrower passing pose.
  const right=motion?Math.cos(motion.angle)>=-.08:true
  if(r.motion!==motion) {
    // Coffee and buffs can start a new attack during the recovery.
    // Blend the interrupted pose into the next wind-up, preserving the
    // exact contact frame, including the short ice jab.
    r.previous=r.motion && motion && motion.t-r.motion.t<.52
      ? poseAt(r.tool,r.motion,motion.t) : null
    if(r.right!==right)r.turnTime=motion?.t??-1
    r.right=right
    r.motion=motion
  }
  if(r.previous){
    const mix=ease((time-motion.t)/(motion.stroke?.duration??.095))
    if(mix===1)r.previous=null
    else{
      for(const key of ['x','y','a','bob','lean','head','step','effort','prop']){
        p[key]=r.previous[key]*(1-mix)+p[key]*mix
      }
      const grip=gripOffset(r.tool,p.x,p.y,p.a)
      p.hand=grip.hand
      p.other=r.tool==='keyboard' ? grip.other
        : p.other.map((v,i)=>r.previous.other[i]*(1-mix)+v*mix)
    }
  }
  // Face the new target by the first contact, even for a 50 ms jab.
  const turn=clamp((time-r.turnTime)/(motion?.stroke?.duration??.1))
  const facingRight=turn<.5 ? !r.right : r.right
  const side=facingRight!==p.flip ? 1 : -1
  const scale=p.profile*(1-.33*Math.sin(Math.PI*turn))
  transform(r.figure,move(24+side*p.step,p.bob)+' scale('+round(side*scale)+' 1) translate(-24 0)')
  transform(r.shade,move(p.step*side*.5,0))
  transform(r.torso,swivel(p.lean,22,36))
  transform(r.leg,move(15,36)+' '+swivel(7*p.step,0,1))
  transform(r.drape,swivel(2*p.breath-p.lean,18,28))
  transform(r.face,swivel(p.head,22,26))
  transform(r.gaze,move(p.effort>.45 ? .6 : 0,0))
  const blink=1-.91*hump((time+r.tool.length*.55)%3.65,.07,.14)
  transform(r.eyes,'translate(0 20) scale(1 '+round(blink)+') translate(0 -20)')
  const expression=ease((p.effort-.32)*2.8)
  attr(r.smile,'opacity',round(1-expression))
  attr(r.effort,'opacity',round(expression))
  if(r.reverse)attr(r.reverse,'opacity',p.flip?1:0)
  transform(r.grip,gripTransform([p.x,p.y],p.a))
  attr(r.prop,'opacity',round(p.prop))
  transform(r.other,move(...p.other))
  const lines=[sleevePath([28,30],p.hand,'arm'),sleevePath([15,30],p.other,'off-arm')]
  r.sleeves.forEach((paths,i)=>{for(const path of paths)attr(path,'d',lines[i])})
}
