import {position} from './route.js'
import {distanceAt, riding} from './pan.js'

// The same red handle and shiny steel rim on the button and on the lane.
export const panIcon = '<svg viewBox="0 0 32 22" aria-hidden="true"><path d="M1 8h20v3h2V8h3V5h5v5h-3v2h-3v2h-5v3h-3v2H6v-2H3v-3H1z" fill="#221a38"/><path d="M2 9h18v3H2z" fill="#fff5db"/><path d="M4 12h14v3h-2v2H7v-2H4z" fill="#615d8b"/><path d="M4 12h3v2H4zM7 14h4v2H7z" fill="#b8d9ff"/><path d="M26 6h4v3h-4v2h-2V8h2z" fill="#ff6545"/><path d="M6 1h2v2h2v2H8v2H6V5H4V3h2zM16 2h2v3h-2z" fill="#ffe973"/></svg>'

const ink = '#261935'
function skillet(c) {
  // A single hot rim keeps the black pan legible on the purple floor.
  c.beginPath()
  c.moveTo(-19,-4)
  for(const [x,y] of [[18,-4],[21,-5],[22,-8],[30,-8],[30,-1],
      [23,-1],[20,1],[18,1],[12,9],[7,11],[-7,11],[-12,9],[-19,1]])c.lineTo(x,y)
  c.closePath()
  c.lineJoin = 'round'
  c.strokeStyle = '#ffcc68'
  c.lineWidth = 3
  c.stroke()
  c.fillStyle = ink
  c.fill()
  c.fillStyle = '#ff5933'
  c.fillRect(22,-6,7,4)
  c.fillStyle = '#ffce7c'
  c.fillRect(23,-6,4,1.5)
  c.fillStyle = '#514966'
  c.fillRect(-12,0,24,5)
  c.fillRect(-9,5,18,2)
  c.fillStyle = '#aba7d3'
  c.fillRect(-16,-2,32,2)
  c.fillRect(-11,1,4,3)
  c.fillRect(-8,4,5,2)
  c.fillStyle = '#fff9df'
  c.fillRect(-15,-2,21,2)
  c.fillRect(11,0,2,2)
  c.fillStyle = '#ff7947'
  c.fillRect(-6,8,12,2)
}

function spark(c,x,y,r) {
  c.fillStyle = '#fff068'
  c.strokeStyle = ink
  c.lineWidth = 1.4
  c.beginPath()
  for(let i=0;i<8;i++) {
    const d = i%2 ? r*.35 : r
    c.lineTo(x+Math.sin(i*Math.PI/4)*d,y+Math.cos(i*Math.PI/4)*d)
  }
  c.closePath()
  c.stroke()
  c.fill()
}

function trail(c,pan,d) {
  const end = Math.min(pan.start,d+74)
  if(end-d < 20)return
  c.lineJoin = 'round'
  c.lineCap = 'round'
  for(const [color,width,cut] of [['#ff513857',15,0],['#ff9a31cd',7,10],['#fff6a5',3,21]]) {
    c.beginPath()
    for(let j=end-cut;j>d+15;j-=4)c.lineTo(...position(j))
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke()
  }
}

function caught(c,job,time,reduced) {
  const lift = Math.max(0,1-(time-job.dizzyAt)/.36)
  c.save()
  // Leave the face visible, even at the map's upper edge.
  c.translate(job.pt[0],job.pt[1]-18-(reduced?0:Math.sin(lift*Math.PI)*5))
  if(job.pt[0]<35)c.scale(-1,1)
  c.rotate(Math.PI+(reduced?0:Math.sin(time*13)*.1))
  skillet(c)
  c.restore()
  for(let s of [-1,1]) {
    const a = reduced?0:time*8
    spark(c,job.pt[0]+s*(23+Math.sin(a)*3),job.pt[1]-10+s*Math.cos(a)*7,6)
  }
}

export function paintPan(c,game,time,reduced) {
  const boss = game.enemies.current
  const pan = game.pan
  if(!pan && !(boss?.dizzyUntil>time))return
  c.save()
  if(pan && !pan.caught) {
    const age = time-pan.t
    const drop = pan.end===null ? 0 : Math.min(1,(time-pan.end)/.32)
    const d = reduced || drop ? pan.d : distanceAt(pan,time)
    const [x,y] = position(d)
    const [next] = position(Math.min(pan.start,d+6))
    if(!reduced)trail(c,pan,d)
    c.save()
    c.translate(x,y+7)
    const size = reduced ? 1 : Math.min(1,age*11+.32) * (1-drop**2)
    c.scale(next < x || x>325 ? -size : size,size)
    if(!reduced)c.rotate(Math.sin(age*15)*.14 + drop*.6)
    c.globalAlpha = 1-drop
    skillet(c)
    if(!reduced && age<.17) {
      spark(c,-21,-10,6)
      spark(c,19,-18,4)
    }
    c.restore()
  }
  if(!reduced)for(const job of pan?.hit??[]) {
    if(!job.tumble || riding(pan,job))continue
    const p=(time-job.tumble.t)/.3
    if(p<1)spark(c,job.pt[0]+13,job.pt[1]-9-13*p,7*(1-p*p))
  }
  if(boss?.dizzyUntil>time)caught(c,boss,time,reduced)
  c.restore()
}
