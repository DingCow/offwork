// 甩锅 follows distance along the corridor. Two files on opposite sides
// of a desk can look close together and still be a whole turn apart.
import {pitch, position} from './route.js'

export const panCooldown = 22
const reach = 11 * pitch
const windup = .1
const bounceTime = .38
const clamp = x => Math.max(0,Math.min(1,x))

function catchPan(game, boss) {
  game.pan.caught = boss
  game.pan.end = game.time
  game.panCue = 'clang'
  // It is worth waiting for a crowd. Swiping the supervisor directly
  // still buys a brief pause, without counting the supervisor as a file.
  const files = game.pan.rider===boss ? 0 : game.pan.hit.size
  boss.dizzyAt = game.time
  boss.dizzyUntil = game.time + 1.2 + .45 * Math.min(6,files)
}

// A swipe picks its own rider. Tapping the button saves the frontmost file.
// Never redirect a missed gesture to an unrelated replacement target.
export function fling(game, target) {
  if(!target) {
    for(const job of game.jobs) {
      if(job.hp > job.reserved && (!target || job.d > target.d)) target = job
    }
  }
  if(!target || target.hp <= target.reserved || !game.jobs.includes(target)) return false
  const travel = Math.min(reach, target.d)
  const duration = .34 + travel / 475
  game.pan = {
    rider:target, t:game.time, start:target.d, d:target.d, travel, duration,
    hit:new Set([target]), end:null, caught:null
  }
  if(target.boss) catchPan(game,target)
  else {
    game.panCue = 'fling'
    if(travel > 0) game.pushes++
  }
  return true
}

export function distanceAt(pan, now) {
  const t = clamp((now-pan.t-windup)/pan.duration)
  return pan.start - pan.travel * (t - Math.sin(t*2*Math.PI)*.07)
}

// Sweep the interval travelled in one tick, so even a fast throw at 2×
// hits each file once. A supervisor intercepts the pan, including at bends.
export function advancePan(game) {
  const pan = game.pan
  if(!pan) return
  const now = game.time
  if(pan.end !== null) {
    if(now - pan.end > .4) game.pan = null
    return
  }
  const next = distanceAt(pan, now)
  const inWay = job => job.hp > 0 && !pan.hit.has(job) &&
    job.d <= pan.d + 8 && job.d >= next - (job.boss ? 16 : 9)
  const boss = game.jobs.find(job => job.boss && inWay(job))
  const stop = boss ? Math.max(next,boss.d) : next
  for(const job of game.jobs) {
    if(job.boss || !inWay(job) || (boss && job.d < stop)) continue
    pan.hit.add(job)
    job.tumble = {t:now, start:job.d}
    if(job.d > 0) game.pushes++
    game.panCue = 'bonk'
  }
  pan.d = Math.min(pan.d,stop)
  // The pot keeps travelling if the passenger gets taken out mid-trip.
  // Another source of knockback can move the passenger further upstream.
  const file = pan.rider
  if(file.hp>0 && file.d >= pan.d) {
    file.d = pan.d
    file.pt = position(pan.d)
  }
  if(boss) catchPan(game,boss)
  else if(now - pan.t >= windup + pan.duration) pan.end = now
}

export function riding(pan,job) {
  return pan?.rider === job && pan.end === null && job.d === pan.d
}

function bounceDistance(start,f) {
  return Math.max(0,start - pitch * (1-(1-f)**2))
}

export function heldByPan(game, job) {
  if(riding(game.pan,job) || job.dizzyUntil > game.time) return true
  if(!job.tumble) return false
  const {t,start} = job.tumble
  const f = clamp((game.time-t)/bounceTime)
  job.d = Math.min(bounceDistance(start,f),job.d)
  if(f >= 1) delete job.tumble
  return true
}

// The sprite, health bar and focus brackets all need the same position
// between 50 ms simulation steps. Never change the job used for targeting.
export function panPoint(game,job,time,reduced) {
  if(reduced)return job.pt
  if(riding(game.pan,job)) {
    const [x,y]=position(distanceAt(game.pan,time))
    return [x,y-5]
  }
  if(job.tumble) {
    const f=clamp((time-job.tumble.t)/bounceTime)
    const [x,y]=position(Math.min(job.d,bounceDistance(job.tumble.start,f)))
    return [x,y-Math.sin(Math.PI*f)*12]
  }
  return job.pt
}

// Keep feet attached in the walk cycle. During a flip the document
// folds them in and the entire sprite turns as a single piece.
export function panPose(game, job, actor, time, reduced) {
  if(riding(game.pan,job)) {
    if(!reduced) {
      const pan = game.pan
      actor.position.set(...panPoint(game,job,time,reduced))
      actor.rotation = Math.sin((time-pan.t)*17)*.26
      actor.scale.x *= .84
      actor.scale.y *= .84
    }
    return true
  }
  if(job.dizzyUntil > time && !reduced) {
    actor.rotation = Math.sin(time*19)*.11
    actor.scale.y *= .92
  }
  if(!job.tumble || reduced) return false
  const t = clamp((time-job.tumble.t)/bounceTime)
  actor.position.set(...panPoint(game,job,time,reduced))
  actor.rotation = -Math.PI*2*t
  return true
}
