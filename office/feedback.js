import {panPoint} from './pan.js'

// Hit points and XP have already been applied. Combine only the visible
// amounts, including the three contacts from a single thrust.
export function recordHit(effects,shot,now) {
  const job=shot.target
  const burst=shot.burst?.numbers
  const recent=job.lastMarker
  const sameBurst=burst?.get(job.id)
  let hit=sameBurst && now-sameBurst.t<.52 ? sameBurst
    :recent && now-recent.start<=.22 ? recent : null
  if(!hit){
    if(effects.length>=100)return
    hit={label:'hit',targetId:job.id,boss:!!job.boss,start:now,damage:0}
    effects.push(hit)
  }
  hit.damage+=shot.amount
  hit.direct||=!shot.assist
  hit.critical||=shot.critical
  hit.gold||=shot.color==='#ffde72'||shot.color==='#ffd760'
  hit.t=now
  hit.to=job.pt
  job.lastMarker=hit
  burst?.set(job.id,hit)
}

// A soft window through the transparent effects canvas preserves the eyes,
// crown and sunglasses underneath, without cutting a hole in the weapon.
let mask
function clearFace(ctx,job,[x,y]) {
  if(!mask){
    mask=document.createElement('canvas')
    mask.width=mask.height=96
    const pen=mask.getContext('2d')
    const gradient=pen.createRadialGradient(48,48,0,48,48,48)
    gradient.addColorStop(0,'#000')
    gradient.addColorStop(.65,'#000')
    gradient.addColorStop(1,'#0000')
    pen.fillStyle=gradient
    pen.fillRect(0,0,96,96)
  }
  const r=job.boss?24:14
  ctx.drawImage(mask,x-r,y-r-(job.boss?4:2),r*2,r*2)
}

function healthBars(ctx,game,time,reduced) {
  const boss=game.enemies.current
  for(const job of game.jobs){
    if(job.boss || job.hp>=job.max)continue
    const [cx,cy]=panPoint(game,job,time,reduced)
    const x=Math.round(cx),y=Math.round(cy)-17
    if(boss && Math.abs(x-boss.pt[0])<33 && Math.abs(y-boss.pt[1])<26)continue
    const hp=job.hp/job.max
    ctx.fillStyle='#251934'
    ctx.fillRect(x-11,y-3,22,5)
    ctx.fillStyle=game.frozenUntil>game.time||job.slow>game.time?'#61ecff':hp<.3?'#ff5d68':'#78eba0'
    ctx.fillRect(x-10,y-2,Math.max(1,Math.round(20*hp)),3)
  }
}

function numbers(ctx,hits,jobs,time) {
  const used=[]
  const priority=h=>Number(h.boss)*2+Number(!!h.critical)
  hits.sort((a,b)=>priority(b)-priority(a)||b.t-a.t||b.damage-a.damage)
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.lineWidth=2.8
  ctx.strokeStyle='#231632'
  for(const hit of hits){
    const [x,y]=hit.to
    const life=Math.max(0,time-hit.t)
    if(life>=.44 || (!hit.direct && !hit.boss))continue
    const value=(hit.critical?'✦':'−')+Math.max(1,Math.round(hit.damage))
    // A sweep can strike an entire row for the same amount at once.
    if(!hit.boss && used.some(p=>p.value===value && Math.hypot(p.x-x,p.y-y)<125))continue
    const size=hit.boss||hit.critical?13:11
    ctx.font='900 '+size+'px sans-serif'
    const half=ctx.measureText(value).width/2+2
    const besideCrown=hit.boss && y<50 ? (x<180?22:-22) : 0
    const dx=Math.max(half+5,Math.min(355-half,x+besideCrown))
    // Keep the first lane's values in the margin, off the nameplates.
    const lift=Math.min(4,life*12)
    const lanes=y<50?[7,y+23+lift]:[y-25-lift,y+23+lift]
    const dy=lanes.find(row=>row>=7 && row<=409 &&
      !used.some(p=>Math.abs(p.x-dx)<half+p.half+5 && Math.abs(p.y-row)<18) &&
      !jobs.some(j=>Math.abs(j.pt[0]-dx)<half+(j.boss?22:13) &&
        Math.abs(j.pt[1]-row)<(j.boss?26:20)))
    if(dy===undefined)continue
    used.push({x:dx,y:dy,half,value})
    ctx.globalAlpha=Math.min(1,(.44-life)*7)
    ctx.fillStyle=hit.critical?'#ffb6ff':hit.gold?'#ffe477':'white'
    ctx.strokeText(value,dx,dy)
    ctx.fillText(value,dx,dy)
    if(used.length===3)break
  }
}

export function paintFeedback(ctx,game,time,reduced) {
  ctx.save()
  if(!reduced){
    ctx.globalCompositeOperation='destination-out'
    for(const job of game.jobs){
      ctx.globalAlpha=job.boss||job===game.enemies.focus?1:.65
      clearFace(ctx,job,panPoint(game,job,time,reduced))
    }
    ctx.globalCompositeOperation='source-over'
    const latest=new Map()
    for(const fx of game.effects){
      if(fx.label!=='hit')continue
      const prev=latest.get(fx.targetId)
      if(!prev || fx.t>=prev.t)latest.set(fx.targetId,fx)
    }
    if(latest.size)numbers(ctx,[...latest.values()],game.jobs,time)
  }
  ctx.globalAlpha=1
  healthBars(ctx,game,time,reduced)
  ctx.restore()
}
