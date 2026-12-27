// Board units, measured from the centre of a card. One desk is 50 units.
function attack(style, range, power, interval) {
  return {style, range, power, interval}
}
export const profiles = {
  蹲坑: attack('close', 86, 29, .85),
  闲逛: attack('spin', 82, 14, .7),
  刷手机: attack('line', 132, 15, .75),
  聊天: attack('priority', 198, 17, 1.05),
  刘丁牧: attack('close', 102, 46, .76),
  张文庆: attack('sweep', 100, 23, .75),
  黄可可: attack('sweep', 94, 19, .65),
  赖宏: attack('spin', 120, 21, .8),
  黄智恒: attack('line', 158, 24, .75),
  刘博闻: attack('priority', 222, 34, .85),
  刘琳: attack('priority', 218, 34, .8)
}

// The level-five follow-up also fires on every copy and perk repeat.
export const stampDamage = [48, 62, 72, 78, 84]
export const secondStampScale = .7

// Keep the roster description and the two combat multipliers in sync.
export const goldenPair = {
  cooldownReduction: 5,
  frozenAttackSpeed: 10
}

// 刘博闻 can still stamp when alone. The bonus is for copying a teammate.
export function copyMultiplier(level, teammateCount) {
  return level >= 3 && teammateCount > 0 ? 1.25 : 1
}

// Both spins keep the primary hit at full power. The remaining files
// share three hits, with a floor so the whole circle stays useful.
export function secondaryPower(name, power, targets) {
  if (targets <= 4 || profiles[name]?.style !== 'spin') return power
  return power * Math.max(.4, 3 / (targets - 1))
}

// Pick a straight, forward-facing strip. A small aim correction lets a thrust
// pass through two files without turning a corner or losing the primary target.
export function aimThrust(origin, primary, candidates, limit) {
  const [x,y] = origin
  const angle = Math.atan2(primary.pt[1]-y,primary.pt[0]-x)
  let best
  for (const offset of [0,-.1,.1,-.2,.2,-.3,.3]) {
    const dx=Math.cos(angle+offset), dy=Math.sin(angle+offset)
    const hits=[]
    for (const job of candidates) {
      const a=job.pt[0]-x, b=job.pt[1]-y
      const along=a*dx+b*dy
      const across=Math.abs(a*dy-b*dx)
      if (along>0 && across<=(job.boss?24:16)) hits.push({job,along})
    }
    if (!hits.some(h=>h.job===primary) || best && hits.length<=best.hits.length) continue
    hits.sort((a,b)=>a.along-b.along)
    const picked=hits.filter(h=>h.job!==primary).slice(0,limit-1)
    picked.unshift(hits.find(h=>h.job===primary))
    best={angle:angle+offset, hits:picked.map(h=>h.job), length:Math.max(...picked.map(h=>h.along))}
    if (picked.length===limit || picked.length===candidates.length) break
  }
  return best
}

// Three real strikes share one normal attack's damage and mastery roll.
// Re-aim each time. If the lane empties, the next enemy starts a fresh burst.
export function thrust(game, card, origin, primary, candidates, stats, limit, mastery, color, support) {
  const now=game.time
  const index=now-card.wait>.15 ? 0 : (card.jab??0)
  if (!index) {
    card.jabCritical=mastery()
    card.burst={numbers:new Map()}
  }
  const critical=card.jabCritical
  const aim=aimThrust(origin,primary,candidates,limit)
  const amount=stats.amount*(critical?2:1)/3
  const gap=stats.interval*(index===2 ? .4 : .3)
  const duration=gap>=.18 ? .1 : .05
  const stroke={angle:aim.angle,reach:Math.min(stats.range,aim.length+10),
    finish:index===2,duration,life:Math.max(.12, Math.min(.3,gap))}
  aim.hits.forEach((job,i)=>{
    const shot=game.hit(job,amount*(i ? .75 : 1),card.name,origin,color,false,i>0,support,card.buffPower)
    if (!shot) return
    shot.duration=duration
    shot.burst=card.burst
    if (critical) shot.critical=true
    if (i>=3) shot.effect='pierce'
  })
  card.jab=(index+1)%3
  card.motion={t:now,angle:aim.angle,stroke,origin,gold:stats.gold,maxed:stats.maxed,cast:card.motion?.t===now && card.motion.cast}
  card.wait=now+gap
}

// Both the card's recoil and its prop peak on the actual damage tick.
export function extension(stroke,age) {
  const {duration,life}=stroke
  if (age<duration) return Math.max(0,age/duration)**1.65
  const retract=Math.max(0,(age-duration)/(life-duration)-.13)
  return Math.max(0,1-retract*1.2)**2
}
