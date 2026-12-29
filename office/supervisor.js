// Same order as the roster. The supervisor must never consume a card roll.
export const controlRadius = 115
export function enterOffice(game, boss) {
  boss.enteredAt = game.time
  game.arrivalCue = true
  boss.nextCast = game.time + 1
  boss.roll = (game.seed ^ Math.imul(boss.origin, 2654435761)) >>> 0
}

export function supervise(game) {
  const boss = game.enemies.current
  const now = game.time
  if (!boss || boss.hp <= boss.reserved || now < boss.nextCast ||
      now < game.frozenUntil || now < game.stun) return
  const last = game.imitation
  const previous = last?.boss === boss ? last.effect : undefined
  const files = game.jobs.filter(j => !j.boss && j.hp > j.reserved)
  const available = [0,1,2,3,4,5,6].filter(id => {
    if (id === previous || id === last?.hero) return false
    // No copying a copy, a stun, or a slowdown.
    if (id === 1 && ![0,2,4,5].includes(previous)) return false
    const effect = id === 1 ? previous : id
    if (effect === 2) return files.some(j => j.hp < j.max)
    if (effect === 4) return files.length > 0
    if (effect === 5) return boss.hp <= boss.max
    if (effect === 6) return game.team.some((h,i) => (h >= 0 || game.slots[i]) &&
      inRange(game.origin(i),boss.pt))
    return true
  })
  boss.roll = (Math.imul(boss.roll,1664525)+1013904223) >>> 0
  const hero = available[Math.floor(boss.roll / 4294967296 * available.length)]
  const effect = hero === 1 ? previous : hero
  boss.nextCast = now + (boss.origin === 5 ? Infinity : boss.origin === 10 ? 12 : 8)
  const scale = boss.origin === 5 ? .55 : 1
  game.castCue = hero
  const cast = game.imitation = {boss,hero,effect,time:now,at:boss.pt.slice()}
  if (effect === 0) {
    for (let i=0;i<2;i++) {
      const file = game.spawn(0)
      file.extra = true
      file.max = file.hp = Math.round(file.max*.32*scale)
      file.d = Math.max(0,boss.d-34*i)
      file.flash = now
    }
  } else if (effect === 2) {
    for (const file of files) if (file.hp < file.max) {
      file.hp = Math.min(file.max,file.hp+file.max*.12*scale)
      file.healed = now
    }
  } else if (effect === 3) {
    cast.until = now+.55*scale
  } else if (effect === 4) {
    for (const file of files) file.rush = now+2*scale
  } else if (effect === 5) {
    boss.shield = Math.round(boss.max*.065*scale)
    boss.hp += boss.shield
  } else if (effect === 6) {
    cast.until = now+2.5*scale
  }
}

export function inRange([x,y],[a,b]) {
  return Math.hypot(x-a,y-b) <= controlRadius
}
