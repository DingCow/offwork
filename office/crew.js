import { spinAngle, spinDuration } from "./whirl.js"
import {extension} from "./targeting.js"
// All coordinates are on a 32px sprite grid. Limbs and props have their own
// pivots, so the attack can animate without moving the touch target.
const wardrobe = {
  刘丁牧:['keys','#292239','#f49442','tuft','keyboard'],
  刘博闻:['credit','#432840','#7053ce','specs','bank'],
  张文庆:['redstamp','#723248','#df504b','specs','stamp'],
  黄智恒:['frost','#394b87','#309fdf','swept','ice'],
  黄可:['ok','#4f3454','#28ae84','bun','check'],
  刘琳:['cash','#904534','#ffad33','pony','cash'],
  赖宏:['spin','#30233f','#494989','cap','baton']
}
const ink='#261d3d', milk='#fff4df', skin='#ffcd98'
const rect=(x,y,w,h,fill=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
const path=(d,fill,stroke=ink)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>`
const props = {
  keyboard:rect(4,21,25,8)+rect(5,22,23,6,'#635886')+Array.from({length:12},(_,i)=>rect(6+i%6*3.6,23+Math.floor(i/6)*2.4,2,1.6,milk)).join(''),
  bank:rect(17,19,14,9)+rect(18,20,12,7,'#6f70dc')+rect(18,21,12,2,ink)+rect(19,24,4,2,'#ffce4c'),
  stamp:rect(22,17,6,6)+rect(18,22,13,6)+rect(19,23,11,3,'#ff4f4f'),
  ice:rect(21,16,7,13)+rect(22,17,5,11,milk)+rect(23,18,3,4,'#45d5ff')+rect(24,24,2,2),
  check:rect(18,16,12,13)+rect(19,17,10,11,milk)+path('M20 22l3 3 5-6','none','#28b989'),
  cash:rect(18,18,12,11)+rect(19,19,10,9,'#fe494a')+rect(22,21,4,4,'#ffda42'),
  baton:path('M19 25L28 9l3 2-9 16z','#536080')+rect(20,22,5,2,'#ffdf64')
}
// Objects stay recognisable in a 36px desk, even without the colour tint.
const items = {
  蹲坑: path('M4 5h9v12h15v4h-2v3h-5v4h2v2H10v-3h2v-4H9v-4H4z','#fffdf4')
    +rect(4,5,9,3,'#b8dfff')+rect(7,10,4,2,'#57799a')
    +path('M11 15h18v4H11z','#8ee8ff')+rect(12,20,13,2,'#c0def6')
    +rect(14,24,6,3,'#a8cfee')+rect(3,4,11,2),
  刷手机: path('M10 2h12v2h2v23h-2v2H10v-2H8V4h2z','#383356')
    +rect(10,6,12,18,'#41c4ff')+rect(13,4,6,1,milk)+rect(14,25,4,2,milk)
    +rect(11,9,8,4,milk)+rect(13,15,8,4,'#90ffb3')
    +path('M21 3h7v7h-7z','#ff5164')+rect(24,5,1,3,'white'),
  聊天: path('M10 12h19v12h-4v5l-6-5h-9z','#9256e4')
    +path('M3 5h21v14H13l-6 5v-5H3z','#fffbea')
    +[6,12,18].map(x=>rect(x,11,3,3)).join(''),
  闲逛: path('M4 11h5l3 3 4-6 5 7 7 3v2h2v6H3v-9z','#ff744f')
    +path('M3 21h27v5H3z',milk)+rect(5,17,6,3,'#ffbc67')
    +path('M14 15l4-3m-1 6 4-3','none',milk)
    +rect(3,6,7,2)+rect(2,9,4,1)
}
export function sprite(name) {
  if(items[name]) return `<svg class="item-icon" aria-hidden="true" viewBox="0 0 32 33" shape-rendering="crispEdges">${items[name]}</svg>`
  const [pose,hair,shirt,style,prop] = wardrobe[name]
  const glasses=style==='specs'
  const cap=style==='cap'
  const tie=prop==='mug'||prop==='keyboard'||glasses
  const extra=style==='bun'?path('M7 8V3h3V1h6v2h2v5z',hair):
    style==='pony'?path('M8 6H3v4H1v11h5v-3h4z',hair):
    style==='tuft'?path('M10 6V1l5 3 4-3v6z',hair):''
  return `<svg class="worker ${pose}" aria-hidden="true" viewBox="0 0 32 33" shape-rendering="crispEdges">
    <ellipse cx="16" cy="30.5" rx="13" ry="2" fill="#532a5055"/>
    <g class="feet">${rect(9,27,6,5)+rect(18,27,6,5)}</g>
    <g class="torso">
    ${path('M7 28v-7h3v-3h12v3h3v7z',shirt)+rect(10,21,3,5,'#ffffff66')}
    ${tie?path('M12 20h8l-3 3 1 4h-4l1-4z',milk):rect(13,22,5,2,milk)}
    <g class="face">
    ${extra}
    ${path('M6 16V8h2V5h4V4h9v2h3v2h2v10h-3v2H10v-2H7v-2z',skin)}
    ${path('M6 15H4V8h2V5h4V3h12v2h3v2h2v6h-3v-3h-4V8l-6 4v-2l-5 3v3H6z',hair)}
    ${rect(9,16,3,2,'#ff8b7d')+rect(22,16,3,2,'#ff8b7d')}
    <g class="eyes">${rect(12,13,2,3)+rect(20,13,2,3)+rect(16,17,3,1)}</g>
    ${glasses?path('M10 12h6v5h-6zm8 0h6v5h-6zm-2 2h2','none'):''}
    ${cap?path('M5 10V6h3V4h3V2h10v2h3v4h6v3H14V9z',shirt)+rect(15,5,4,2,milk):''}
    </g>
    <g class="hand">${props[prop]+rect(17,24,5,5)+rect(18,25,3,3,skin)}</g>
    </g>
  </svg>`
}

export function animateCard(node, motion, time, reduced) {
  const actor=node.querySelector('.worker,.item-icon')
  if(!actor)return
  if(!reduced && motion?.spin && time-motion.t<spinDuration){
    actor.style.animation='none'
    actor.style.transformOrigin='center'
    actor.style.transform='rotate('+spinAngle(time-motion.t)+'rad)'
    return
  }
  const attacking=!reduced && motion && time-motion.t<(motion.stroke?.life??.4)
  if(!attacking){
    if(actor.hasAttribute('style'))actor.removeAttribute('style')
    return
  }
  if(motion.stroke){
    const jab=extension(motion.stroke,time-motion.t)
    const side=Math.cos(motion.angle)<0?-1:1
    const distance=jab*10-2
    actor.style.setProperty('--side',side)
    actor.style.setProperty('--reach',Math.cos(motion.angle)*distance+'px')
    actor.style.setProperty('--raise',Math.sin(motion.angle)*distance+'px')
    actor.style.setProperty('--swipe',(jab*22-9)*side+'deg')
    return
  }
  const t=Math.max(0,(time-motion.t)/.4)
  const swing=Math.sin(Math.PI*t)
  const thrust=Math.sin((t-.28)*Math.PI)*swing
  const side=Math.cos(motion.angle)<0?-1:1
  actor.style.setProperty('--side',side)
  actor.style.setProperty('--reach',thrust*7+'px')
  actor.style.setProperty('--raise',-swing*4+'px')
  actor.style.setProperty('--swipe',(thrust*84-swing*25)+'deg')
  actor.style.setProperty('--turn',360*t+'deg')
}
