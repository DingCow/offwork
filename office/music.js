// Leave headroom for the short game cues above the drum and bass groove.
const volume = 0.42
let track, loading, current
let offset = 0
let wanted = false

export function musicActive() {
  return wanted && (!!loading || current?.source.context.state === 'running')
}

export function updateMusicButton() {
  const button = document.querySelector('[data-action="music"]')
  if (!button) return
  button.textContent = wanted && !current && loading ? '加载中…' :
    musicActive() ? '关闭音乐' : '播放音乐'
  button.classList.toggle('playing', !!current && !!musicActive())
}

function play(context) {
  if (!wanted || current || document.hidden) return
  const source = context.createBufferSource()
  const gain = context.createGain()
  const start = context.currentTime
  source.buffer = track
  source.loop = true
  source.connect(gain).connect(context.destination)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + 0.12)
  source.start(start, offset)
  current = { source, gain, start }
  updateMusicButton()
}

export function pauseMusic() {
  wanted = false
  if (current) {
    const { source, gain, start } = current
    current = null
    const now = source.context.currentTime
    offset = (offset + now - start) % track.duration
    const level = gain.gain.value
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(level, now)
    gain.gain.linearRampToValueAtTime(0, now + 0.04)
    source.stop(now + 0.04)
  }
  updateMusicButton()
}

async function load(context) {
  const url = new URL('./off-duty.mp3?v=097', import.meta.url)
  for (const cache of ['default','reload']) {
    try {
      const response = await fetch(url, { cache })
      if (!response.ok) throw new Error('Music unavailable')
      return await context.decodeAudioData(await response.arrayBuffer())
    } catch (error) {
      if (cache === 'reload' || !wanted) throw error
    }
  }
}

export function resumeMusic(context, restart = false) {
  if (!context) return
  if (restart && !current) offset = 0
  wanted = true
  if (track) return play(context)
  if (loading) return
  // Never delay the first game frame for audio.
  loading = load(context)
    .then(buffer => {
      track = buffer
      play(context)
    })
    .catch(() => { wanted = false })
    .finally(() => {
      loading = null
      updateMusicButton()
    })
  updateMusicButton()
}

// Make room for a strike without restarting the loop or stacking reductions.
export function softenMusic() {
  if (!current) return
  const { source, gain } = current
  const now = source.context.currentTime
  const level = gain.gain.value
  gain.gain.cancelScheduledValues(now)
  gain.gain.setValueAtTime(level, now)
  gain.gain.linearRampToValueAtTime(volume * .67, now + .015)
  gain.gain.setTargetAtTime(volume, now + .075, .105)
}
