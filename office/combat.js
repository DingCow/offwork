// Short non-musical cues for the wind-up and contact, using the game's AudioContext.
const noise = new WeakMap()
const clocks = new WeakMap()

function noiseBuffer(ctx) {
  if (!noise.has(ctx)) {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .25), ctx.sampleRate)
    const samples = buffer.getChannelData(0)
    for (let i=0; i<samples.length; ++i) samples[i] = 2*Math.random()-1
    noise.set(ctx, buffer)
  }
  return noise.get(ctx)
}

// A quick attack and an exponential release keep rapid hits free of clicks.
function pulse(ctx, type, from, to, length, level, delay=0) {
  const start = ctx.currentTime + delay
  const end = start + length
  const gain = ctx.createGain()
  const hiss = type === 'noise'
  const source = hiss ? ctx.createBufferSource() : ctx.createOscillator()
  let filter
  if (hiss) {
    source.buffer = noiseBuffer(ctx)
    filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = .8
    source.connect(filter).connect(gain)
  } else {
    source.type = type
    source.connect(gain)
  }
  const frequency = (filter || source).frequency
  frequency.setValueAtTime(from, start)
  frequency.exponentialRampToValueAtTime(to, end)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(level, start + (hiss ? .009 : .003))
  gain.gain.exponentialRampToValueAtTime(.0001, end)
  gain.connect(ctx.destination)
  source.start(start)
  source.stop(end)
}

function launch(ctx, name, level) {
  const swipe = (from,to,len,gain,delay) => pulse(ctx,'noise',from,to,len,gain*level,delay)
  const pop = (from,to,len,gain,delay) => pulse(ctx,'sine',from,to,len,gain*level,delay)
  switch (name) {
    case '刷手机':
      swipe(900,5100,.072,.34)
      pop(470,1280,.048,.16)
      break
    case '蹲坑':
      swipe(2100,470,.15,.36)
      swipe(1600,720,.11,.25,.045)
      break
    case '聊天':
      pop(700,1260,.11,.17)
      pop(1030,1720,.09,.11,.045)
      break
    case '闲逛':
      swipe(2300,540,.1,.31)
      pop(330,135,.12,.21,.045)
      break
    case '刘丁牧':
      swipe(4600,1600,.06,.32)
      swipe(3100,700,.08,.34,.032)
      break
    case '刘博闻':
      swipe(5100,980,.15,.34)
      pop(1460,580,.12,.11)
      break
    case '张文庆':
      pop(440,230,.11,.17)
      swipe(1850,720,.09,.26,.028)
      break
    case '黄智恒':
      swipe(1400,5700,.075,.33)
      pop(2410,1750,.083,.09,.01)
      break
    case '黄可可':
      swipe(1600,4050,.07,.24)
      swipe(3200,1450,.13,.33,.036)
      break
    case '刘琳':
      pop(1320,1280,.14,.13)
      pop(2130,2090,.12,.075,.022)
      break
    case '赖宏':
      swipe(630,2700,.15,.34)
      swipe(2300,420,.16,.34,.06)
      break
  }
}

function impact(ctx, name, level) {
  const heavy = name === '刘丁牧' || name === '张文庆' || name === '赖宏'
  const bright = name === '刷手机' || name === '刘博闻' || name === '黄智恒'
  const pitch = heavy ? 380 : bright ? 640 : 475
  pulse(ctx,'triangle',pitch,heavy ? 82 : 158,.135,(heavy ? .3 : .22)*level)
  pulse(ctx,'noise',heavy ? 2350 : 3800,700,.083,.32*level)
}

// Group simultaneous hits, favour contact over wind-up, and use real time
// so double speed and area attacks do not produce a wall of sound.
export function playCombat(game, ctx, notify, softenMusic) {
  const {launchCue, impactCue, panCue} = game
  if (!launchCue && !impactCue && !panCue) return
  game.launchCue = game.impactCue = game.panCue = null
  if (!ctx || ctx.state !== 'running') return
  if (!clocks.has(game)) clocks.set(game,{launch:-1,impact:-1})
  const last = clocks.get(game)
  const now = ctx.currentTime
  // The handle whistles, then a short metallic clank at each collision.
  // Keep this channel independent of the regular wind-up / contact pair.
  if(panCue && (panCue!=='bonk'||now-(last.pan??-1)>.095)){
    if(panCue==='fling'){
      pulse(ctx,'noise',370,4900,.18,.48)
      pulse(ctx,'triangle',260,680,.115,.27)
    }else{
      const boss = panCue==='clang'
      pulse(ctx,'triangle',boss?315:590,boss?104:205,.16,.28)
      pulse(ctx,'sine',boss?1191:1520,boss?1050:1480,boss ? .31 : .12,.11)
      pulse(ctx,'noise',4800,750,.07,.36)
    }
    last.pan=now
    softenMusic()
  }
  if (impactCue && now-last.impact >= .18) {
    impact(ctx,impactCue.name,now-last.impact < .29 ? .68 : 1)
    last.impact = now
    if (impactCue.done) notify('done')
    softenMusic()
  } else if (launchCue && now-last.launch >= .22 && now-last.impact >= .05) {
    launch(ctx,launchCue,now-last.launch < .29 ? .72 : 1)
    last.launch = now
    softenMusic()
  }
}
