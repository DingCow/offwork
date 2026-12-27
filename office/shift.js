// Reuse the short first-wave hint. It disappears on the first throw.
export function guide(game, holdingLetter) {
  const strip = document.querySelector('.coach')
  strip.hidden = holdingLetter || game.wave!==1 || game.cd[1]>0 || !game.slots.slice(0,20).some(Boolean)
  if(strip.hidden)return
  if(!strip.dataset.shown && game.time>=4 && game.jobs.some(job=>job.d>50 && job.hp>job.reserved))strip.dataset.shown='1'
  const label = strip.dataset.shown ? '划一下文件，把锅甩回去！' : '文件到终点就会掉血！'
  if(strip.textContent!==label)strip.textContent=label
}

// A tap on the key explains it without spending it or choosing a desk.
export function showLocks() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for (const lock of document.querySelectorAll('.slot.locked.available svg')) {
    lock.animate([{scale:'1'}, {scale:'1.35',offset:.45}, {scale:'1'}],
      {duration:440,iterations:2,easing:'ease-out'})
  }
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
  const untilBoss = next-game.wave+(game.boss?5:0)
  const html = game.enemies.current ? ''
    : next===rules.waves && game.boss ? '最后一波'
    : untilBoss ? '距<b>主管</b> '+untilBoss+' 波'
    : '<b>主管</b>将至'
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

// A phone may suppress click immediately after a drag, or send it to a
// management button that appeared under a held finger. Use one activation
// per primary press. Leave menu, mouse and keyboard clicks native.
export function bindBoardGestures() {
  let touch, consumed=false
  document.addEventListener('pointerdown',event=>{
    if(!event.isPrimary)return
    const button=event.target.closest('button')
    consumed=!!button?.hasAttribute('data-slot')
    touch=null
    if(consumed || event.pointerType!=='touch' || !button?.closest('.field,#skill-tip'))return
    touch={button,id:event.pointerId,x:event.clientX,y:event.clientY}
    consumed=true
  },true)
  document.addEventListener('pointercancel',event=>{
    if(event.pointerId===touch?.id)touch=null
  })
  document.addEventListener('pointerup',event=>{
    if(event.pointerId!==touch?.id)return
    const {button,x,y}=touch
    touch=null
    const over=document.elementFromPoint(event.clientX,event.clientY)
    if(button.contains(over) && Math.hypot(event.clientX-x,event.clientY-y)<12)button.click()
  })
  document.addEventListener('click',event=>{
    if(consumed && event.detail>0){
      event.preventDefault()
      event.stopPropagation()
    }
  },true)
}
