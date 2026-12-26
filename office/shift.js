// The first five waves reserve the threat strip for onboarding until a boss arrives.
export function guide(game, holdingLetter) {
  const board = document.querySelector('.board')
  const strip = document.querySelector('.coach')
  const hand = game.slots.slice(20)
  const first = !game.slots.slice(0,20).some(Boolean)
  board.classList.toggle('preparing', first && !holdingLetter)
  strip.hidden = game.advanced || strip.parentNode.classList.contains('relevant')
  if (strip.hidden) return
  const copy = game.bossETA > 0 ? '主管还有 ' + game.bossETA + ' 秒到达！'
    : holdingLetter ? ''
    : first ? '拖动图标，放到亮起的 ＋ 上'
    : !game.found.size && game.draws >= 3 && game.draws <= 5 && hand.some(c=>c?.name.length===1)
      ? '拼出「'+game.openingName+'」，好友来帮忙'
    : game.wave===1 ? '文件到终点就会掉血！'
    : ''
  strip.hidden = !copy
  if (strip.textContent !== copy) strip.textContent = copy
}

// Decode once in the game's unlocked AudioContext. Keep the built-in fallback
// until both local assets are ready, including under slow mobile connections.
const sounds = new Map()
let loading = false
export function preload(context) {
  if (!context || loading) return
  loading = true
  for (const name of ['deal', 'reward']) {
    fetch(new URL('./' + name + '.wav', import.meta.url))
      .then(response => response.arrayBuffer())
      .then(bytes => context.decodeAudioData(bytes))
      .then(buffer => sounds.set(name, buffer))
      .catch(() => {})
  }
}
export function play(context, event) {
  const buffer = sounds.get(event === 'draw' ? 'deal' : event === 'merge' ? 'reward' : '')
  if (!buffer) return false
  const source = context.createBufferSource()
  const gain = context.createGain()
  gain.gain.value = 0.65
  source.buffer = buffer
  source.connect(gain).connect(context.destination)
  source.start()
  return true
}

// Start a single renderer while the title screen is visible. A failed warm-up can retry.
let ready
export function warmup() {
  if (!ready) {
    ready = import('../render-BZDODui5.js')
      .then(module => module.at.renderer())
      .catch(error => { ready = undefined; throw error })
  }
  return ready
}
export async function enter() {
  const button = document.querySelector('#overlay [data-action="start"], .start')
  const label = button?.innerHTML
  if (button) {
    button.disabled = true
    button.textContent = '正在开工…'
  }
  try {
    return await warmup()
  } finally {
    if (button) {
      button.disabled = false
      button.innerHTML = label
    }
  }
}

// Convert overtime into a familiar health display. Each heart can be partly full.
const heart = '<svg viewBox="0 0 16 15" aria-hidden="true"><path d="M2 1h4v2h4V1h4v2h2v6h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V3h2z" fill="currentColor"/><path d="M2 3h4v2H4v2H2z" fill="#fff9"/></svg>'
export const statusStrip = `<div class="lives" role="meter" aria-label="剩余生命" aria-valuemin="0" aria-valuemax="100">
    ${('<i>'+heart+heart+'</i>').repeat(5)}
    <span class="cover" hidden>免漏单一次</span>
  </div><div class="milestone"></div>`

export function updateStatus(game, rules) {
  const stage = document.querySelector('.milestone')
  const next = Math.ceil(game.wave/5)*5
  const boss = {5:'主管',10:'经理',15:'老板'}[next]
  const html = game.wave < next ? '距<b>'+boss+'</b> '+(next-game.wave)+' 波'
    : '<b>'+boss+'</b>'+(!game.boss?'将至':game.jobs.some(job=>job.boss?.wave===next)?'来袭':'已离场')
  if(stage.innerHTML!==html)stage.innerHTML=html
  const lives = document.querySelector('.lives')
  lives.querySelector('.cover').hidden = !game.build.shield
  if (lives.dataset.late === String(game.late)) return
  const previous = Number(lives.dataset.late || 0)
  lives.dataset.late = game.late
  const ratio = Math.max(0,1-game.late/rules.limit)
  lives.setAttribute('aria-valuenow',Math.round(100*ratio))
  lives.classList.toggle('danger',ratio<=.2)
  lives.querySelectorAll('i').forEach((icon,i)=>{
    const fraction = Math.max(0, Math.min(1, ratio*5-i))
    icon.style.setProperty('--lost',(1-fraction)*100+'%')
  })
  if (previous === game.late) return
  const board = document.querySelector('.board')
  board.querySelector('.penalty')?.remove()
  const toast = document.createElement('div')
  const hurt = game.late > previous
  toast.className = hurt ? 'penalty' : 'penalty saved'
  toast.textContent = hurt ? '漏单了！' : '回血啦！'
  board.append(toast)
  setTimeout(()=>toast.remove(),850)
}
