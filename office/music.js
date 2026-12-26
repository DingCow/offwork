// Use the same user-unlocked audio context as the short game sounds.
const volume = 0.22
let track, loading, current
let offset = 0
let wanted = false

function play(context) {
  if (!wanted || current || document.hidden) return
  const source = context.createBufferSource()
  const gain = context.createGain()
  const start = context.currentTime
  source.buffer = track
  source.loop = true
  source.connect(gain).connect(context.destination)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + 0.15)
  source.start(start, offset)
  current = { source, gain, start }
}

export function pauseMusic() {
  wanted = false
  if (!current) return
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

export function resumeMusic(context, restart = false) {
  if (restart) offset = 0
  if (!context) return
  wanted = true
  if (track) return play(context)
  if (loading) return
  // The first game frame never waits for a download or audio decoding.
  loading = fetch(new URL('./off-duty.mp3', import.meta.url))
    .then(response => {
      if (!response.ok) throw new Error('Music unavailable')
      return response.arrayBuffer()
    })
    .then(bytes => context.decodeAudioData(bytes))
    .then(buffer => {
      track = buffer
      play(context)
    })
    .catch(() => { /* Sound effects still work. Retry on the next resume. */ })
    .finally(() => { loading = null })
}
