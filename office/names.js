import {group, offset, placements, vertical} from './route.js'

// The roster has one ID per friend. A short name is a spelling of that
// friend, not a second unit with its own XP, ability timer or equipment.
export function silverForms(name) {
  if (name.length !== 3) return []
  return name === '黄可可' ? ['黄可', '可可'] : [name.slice(1)]
}

// Show the alternative silver spellings only when the letter has a choice.
export function letterOptions(letter, names) {
  return names.flatMap(name=>{
    const forms = silverForms(name)
    return forms.length > 1 ? [...forms,name] : [name]
  }).filter(text=>text.includes(letter)).join(' · ')
}

export function namePatterns(names) {
  const full = placements(names).map(p=>({...p, text:names[p.h], short:false}))
  const pairs = placements(names.map(name=>name.slice(-2))).flatMap(p=>
    silverForms(names[p.h]).map(text=>({...p, text, short:true})))
  return [...full,...pairs]
}

// Consume each tile once. An unplaced 可 lights up only the first 可 in 黄可可.
export function missingLetters(required, available) {
  const pool = [...available]
  return [...required].filter(ch=>{
    const i = pool.indexOf(ch)
    if (i < 0) return true
    pool.splice(i, 1)
    return false
  })
}

export function nameMarkup(name, missing, highlightMissing=false) {
  const pool = [...missing]
  return [...name].reverse().map(ch=>{
    const i = pool.indexOf(ch)
    if (i >= 0) pool.splice(i, 1)
    if (highlightMissing) return i >= 0 ? '<i>'+ch+'</i>' : ch
    return i >= 0 ? ch : '<b>'+ch+'</b>'
  }).reverse().join('')
}

export function matchNames(game, patterns, preferred=[]) {
  const candidates = patterns.filter(({cells,text})=>cells.every((j,k)=>
    game.open.has(j) && game.slots[j]?.name===text[k]))
  // A full name wins over either of its short forms. Prefer an upgrade
  // at the existing card over a different copy elsewhere on the board.
  function priority({h,cells,short}) {
    const requested = preferred.some(p=>p.h===h && p.cells.every(j=>cells.includes(j)))
    const retained = cells.filter(j=>game.owner[j]===h).length
    return (short ? 0 : 8) + (requested ? 4 : 0) + retained
  }
  candidates.sort((a,b)=>priority(b)-priority(a))
  const result = []
  const used = new Set()
  for (const candidate of candidates) {
    if (result.some(p=>p.h===candidate.h) || candidate.cells.some(j=>used.has(j))) continue
    result.push(candidate)
    for (const j of candidate.cells) used.add(j)
  }
  return result
}

// Dropping the missing character on a silver card can use either free end.
// Keep the actual card objects (including locks) in reading order.
export function completeName(game, source, h, name) {
  const card = game.slots[source]
  if (!game.short.has(h) || card.name !== game.needed(h)) return '请先移动整张英雄卡，长按可拆字'
  const pair = game.formation.cells(h)
  const down = vertical(pair)
  const free = j=>game.open.has(j) && (!game.slots[j] || j===source)
  const before = offset(pair[0],down,-1)
  const after = offset(pair[1],down,1)
  const prepend = name.endsWith(game.short.get(h))
  if (!free(before) && !free(after)) return '两头都放不下，先挪个空位'
  const start = free(before) && (prepend || !free(after)) ? before : pair[0]
  const cells = group(start,down,3)
  const cards = pair.map(j=>game.slots[j])
  if (prepend) cards.unshift(card)
  else cards.push(card)
  game.slots[source] = null
  cells.forEach((j,k)=>game.slots[j]=cards[k])
  game.refresh([{h,cells}])
  return ''
}
