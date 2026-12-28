import {worker} from './portraits.js'
import {controlRadius} from './supervisor.js'

const ink='#261935', light='#fff8da'
const palette=['#ff9956','#da99ff','#68ffa1','#83ebff','#ffdc43','#87afff','#ff576b']
// Keep the borrowed face out of the combat area, even on the top lane.
export function showBorrowedFace(label,game,names){
  const cast=game.imitation
  const hero=cast?.boss===game.enemies.current && game.time-cast.time<1.4 ? cast.hero : -1
  if(label.dataset.hero===String(hero))return
  label.dataset.hero=hero
  if(hero<0){
    label.textContent='主管'
    return
  }
  label.style.setProperty('--borrowed',palette[hero])
  label.innerHTML=worker(names[hero],1,false)
}

// The body leads the gesture. Props and status marks are on the effects layer.
export function poseSupervisor(sprite,cast,time) {
  if(!cast)return
  const t=Math.min(1,(time-cast.time)/.78)
  if(t>=1)return
  const arc=Math.sin(t*Math.PI), swing=Math.sin(2*t*Math.PI)
  switch(cast.hero){
    case 0: sprite.y-=10*arc; sprite.rotation+=.24*swing;break
    case 1: sprite.x+=9*swing; sprite.rotation-=.22*swing;break
    case 2: sprite.y-=12*swing; sprite.scale.y*=1+.21*swing;break
    case 3: sprite.y-=7*arc; sprite.scale.x*=1+.23*arc;break
    case 4: sprite.rotation+=.34*arc; sprite.x+=8*arc;break
    case 5: sprite.scale.y*=1-.23*arc; sprite.y+=5*arc;break
    case 6: sprite.rotation+=.46*Math.sin(4*Math.PI*t)*arc;break
  }
}

function stroke(c,points,color,width=3){
  c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  c.strokeStyle=color
  c.lineWidth=width
  c.stroke()
}
function box(c,x,y,w,h,color){
  c.fillStyle=ink
  c.fillRect(x-1.5,y-1.5,w+3,h+3)
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}
function cross(c,x,y){
  box(c,x-2,y-6,4,12,palette[2])
  box(c,x-6,y-2,12,4,palette[2])
  c.fillRect(x-2,y-4,4,8)
}
function frost(c,x,y){
  c.save()
  c.translate(x,y)
  for(let i=0;i<6;i++){
    stroke(c,[[-3,-7],[0,-4],[3,-7]],light,1.8)
    stroke(c,[[0,0],[0,-10]],palette[3],2.4)
    c.rotate(Math.PI/3)
  }
  c.restore()
}
function shield(c,x,y){
  const path=[[x-24,y-18],[x,y-26],[x+24,y-18],[x+20,y+12],[x,y+26],[x-20,y+12],[x-24,y-18]]
  stroke(c,path,ink,5)
  stroke(c,path,palette[5])
  c.fillStyle='#65cfff33'
  c.fill()
  stroke(c,path.slice(0,3),light,1.5)
}

// Each silhouette remains legible with motion reduced.
function prop(c,id,p){
  const color=palette[id]
  if(id===0){
    for(const side of [-1,1]){
      c.save()
      c.translate(side*(19+11*p),5-15*Math.sin(p*Math.PI))
      c.rotate(side*.35)
      box(c,-6,-8,12,16,light)
      stroke(c,[[-3,-4],[3,-4]],'#478ccd',2)
      cross(c,2,4)
      c.restore()
    }
  }else if(id===1){
    for(const side of [-1,1]){
      c.save()
      c.translate(side*24,6)
      c.rotate(side*(.3+p*2))
      box(c,-9,-6,18,12,color)
      box(c,-9,-3,18,2,ink)
      c.restore()
    }
  }else if(id===2){
    c.translate(23,-15+30*Math.min(1,p*2.5))
    box(c,-4,-14,8,14,'#b55438')
    box(c,-7,-14,14,6,'#ff8757')
    box(c,-11,-2,22,7,'#ec495b')
    if(p>.36)cross(c,0,12-16*p)
  }else if(id===3){
    for(const side of [-1,1])frost(c,side*25,10-21*p)
  }else if(id===4){
    c.translate(19,6)
    c.rotate(-.4)
    box(c,-6,-4,13,9,light)
    box(c,4,-9,6,19,color)
    for(let i=-1;i<=1;i++)stroke(c,[[14,i*5],[20+p*5,i*10]],color)
  }else if(id===5){
    for(const side of [-1,1])box(c,side*20-3,13-20*p,6,10,'#ffe05e')
  }else{
    c.rotate(-1.3+2.6*p)
    box(c,15,-2,23,5,'#536589')
    box(c,32,-2,6,5,color)
    box(c,13,-4,6,9,'#ffba79')
  }
}

export function paintImitation(canvas,game,time,reduced){
  const cast=game.imitation
  if(!cast)return
  const {boss,hero,effect,at,until}=cast
  const age=time-cast.time
  if(age>2.6&&(!boss.shield||game.enemies.current!==boss))return
  const c=canvas.getContext('2d')
  c.save()
  c.setTransform(2,0,0,2,0,0)
  c.lineJoin=c.lineCap='round'
  c.globalAlpha=1
  const live=game.enemies.current===boss
  const [x,y]=live?boss.pt:at
  const p=reduced?.6:Math.min(1,age/.85)
  if(live&&boss.shield)shield(c,x,y)
  if(effect===6&&time<until){
    c.save()
    c.translate(...at)
    c.rotate(reduced?0:age*.8)
    c.setLineDash([12,8])
    c.beginPath()
    c.arc(0,0,controlRadius,0,Math.PI*2)
    c.strokeStyle='#ff5368cc'
    c.lineWidth=3
    c.stroke()
    c.restore()
  }
  if(effect===3&&time<until){
    for(const [i,h] of game.team.entries()){
      if(h<0&&(!game.slots[i]||game.owner[i]>=0))continue
      const [a,b]=game.origin(i)
      c.fillStyle='#73deff77'
      c.fillRect(a-19,b-19,38,38)
      frost(c,a,b)
    }
  }
  for(const job of game.jobs){
    const [a,b]=job.pt
    if(time-job.healed<.8)cross(c,a,b-13-10*p)
    if(time-job.flash<.65)stroke(c,[[a-9,b+12],[a,b+16],[a+9,b+12]],palette[0])
    if(time<job.rush){
      for(const dx of [-8,0])stroke(c,[[a+dx,b+9],[a+dx+5,b+13],[a+dx,b+17]],palette[4])
    }
  }
  if(age<1.18){
    c.globalAlpha=Math.min(1,(1.18-age)*4)
    c.save()
    c.translate(x,y)
    prop(c,hero,p)
    c.restore()
    if(hero===1){
      c.translate(x,y<52?y+32:y-33)
      c.scale(.65,.65)
      prop(c,effect,.6)
    }
  }
  c.restore()
}
