// The first five waves reserve the threat strip for onboarding until a boss arrives.
export function guide(game, nextWave) {
  const board = document.querySelector('.board')
  const strip = document.querySelector('.coach')
  const preparing = !game.started
  board.classList.toggle('preparing', preparing)
  strip.hidden = game.advanced || strip.parentNode.classList.contains('relevant')
  if (strip.hidden) return
  const copy = preparing ? '需求从左上角来，上排先开工！'
    : game.bossETA > 0 ? '部门主管还有 ' + game.bossETA + ' 秒到达！'
    : game.draws < 2 ? '再喊一位，拖到同名卡上升级'
    : !game.found.size && game.draws <= 5 && game.wave <= 2 ? '横向或竖向拼出「' + game.openingName + '」'
    : nextWave ? '下一波 · ' + nextWave.title : ''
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
