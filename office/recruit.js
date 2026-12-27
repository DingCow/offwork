// A fresh hand is empty. Two ordinary draws must be affordable without kills.
export const recruitRules = { initial:10, base:5, cap:36, step:3 }

// Called once per successful purchase, including free draws. Never roll a
// letter in either starting slot or immediately after a normal letter draw.
// The lucky free draw and the separate referral reward remain meaningful.
export function rollLetter(game, boosted, lucky) {
  if (game.draws <= 2) return false
  if (game.draws > 3 && !game.noGold && !lucky) return false
  const limit = game.found.size ? 7 : 4
  const rate = .18 + (boosted ? .08 : 0) + (lucky ? .25 : 0)
  return game.noGold + 1 >= limit || game.random() < rate
}

// Choosing a friend steers which character drops, not how often one drops.
export function pickLetter(game, names) {
  const available = game.availableLetters()
  const desired = game.formation.needs()[0]?.missing ??
    (game.priority >= 0 ? game.missing(game.priority, available) : [])
  if (desired.length) return desired[game.int(desired.length)]

  const choices = names.map((name,h)=>({missing:game.missing(h,available),size:name.length}))
    .filter(entry=>entry.missing.length)
  if (!choices.length) return
  const partial = choices.filter(entry=>entry.missing.length < entry.size)
  const assist = game.found.size ? .45 : .65
  const pool = partial.length && game.random() < assist ? partial : choices
  const letters = pool[game.int(pool.length)].missing
  return letters[game.int(letters.length)]
}
