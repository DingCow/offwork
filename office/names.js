import {group, offset, placements, vertical} from './route.js'

// Both forms use the same hero ID, so upgrading keeps XP, attack timing and locks.
export function namePatterns(names) {
  const full = placements(names).map(p=>({...p, text:names[p.h], short:false}))
  const pairs = placements(names.map(name=>name.slice(-2)))
    .filter(p=>names[p.h].length===3)
    .map(p=>({...p, text:names[p.h].slice(1), short:true}))
  return [...full,...pairs]
}

export function matchNames(game, patterns, preferred) {
  const candidates = patterns.filter(({cells,text})=>cells.every((j,k)=>
    game.open.has(j) && game.slots[j]?.name===text[k]))
  // Keep a moved card together and protect existing full names at crossings.
  // A matching full name always beats its own two-letter suffix.
  function priority({h,cells,short}) {
    const requested = preferred.some(p=>p.h===h && p.cells.every((j,k)=>
      j===cells[k+cells.length-p.cells.length]))
    const retained = cells.every(j=>game.owner[j]===h)
    return (short ? 0 : 4) + (requested ? 2 : retained ? 1 : 0)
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

// A surname dropped directly on the pair can use a free space at either end.
// Move the actual letter objects, never recreate or overwrite another card.
export function addSurname(game, source, h, name) {
  const card = game.slots[source]
  if (!game.short.has(h) || card.name!==name[0]) return '请先移动整张英雄卡，长按可拆字'
  const pair = game.formation.cells(h)
  const down = vertical(pair)
  const free = j=>game.open.has(j) && (!game.slots[j] || j===source)
  const before = offset(pair[0],down,-1)
  const start = free(before) ? before : pair[0]
  const cells = group(start,down,3)
  if (!cells.length || !cells.every(j=>pair.includes(j) || free(j))) return '两头都放不下，先挪个空位'
  const cards = [card,...pair.map(j=>game.slots[j])]
  game.slots[source] = null
  cells.forEach((j,k)=>game.slots[j]=cards[k])
  game.refresh([{h,cells}])
  return ''
}
