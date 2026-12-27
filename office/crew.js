import { spinAngle, spinDuration } from "./whirl.js"
import {extension} from "./targeting.js"
import {worker} from './portraits.js'
import {animateWorker} from './poses.js'
const ink='#261d3d', milk='#fff4df'
const rect=(x,y,w,h,fill=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
const path=(d,fill,stroke=ink)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>`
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
const goldMetal='#ffcd39'
const glint=(x,y)=>path(`M${x} ${y-3}l1 2 2 1-2 1-1 2-1-2-2-1 2-1z`,milk,'none')
const bolt=path('M17 6H23L17 14H22L11 26L14 17H9Z','#fff678')
const wing=path('M11 17L0 10V17H3V20H6V23H12Z',milk)+rect(2,14,4,2,'#95d9ff')
const wings=wing+'<g transform="translate(32 0) scale(-1 1)">'+wing+'</g>'
const crown=path('M6 2L12 5L16 0L20 5L26 2L24 10H8Z',goldMetal)
  +rect(9,8,14,2,'#f89432')+rect(14,5,4,4,'#ff365d')+rect(10,6,2,2,milk)
const upgradedItems={
  蹲坑:[
    items.蹲坑.replace('#fffdf4','#a8faff')+path('M11 16L15 6L18 7L15 16Z',milk)
      +rect(5,9,6,4,'#236db9')+rect(6,10,2,2,milk)+rect(21,12,3,4,'#21a6ff')+rect(25,9,3,4,'#21a6ff'),
    wings+items.蹲坑.replace('#fffdf4',goldMetal).replace('#8ee8ff','#ffeebe').replace('#c0def6','#ec8625')
      +path('M14 16L14 6H21V9H23V16Z','#fff3cb')+crown+glint(5,19)
  ],
  刷手机:[
    path('M6 2H26V29H6Z','#492686')+rect(8,5,16,20,'#7b60ff')+rect(11,7,10,2,milk)
      +rect(10,11,12,8,'#60f5ff')+path('M14 12L19 15L14 18Z',ink,'none')
      +rect(14,26,4,2,milk)+path('M21 2H30V10H21Z','#ff405c')+rect(24,4,3,4,milk),
    wings+path('M6 2H26V29H6Z',goldMetal)+rect(8,5,16,20,'#293984')+rect(9,6,14,17,'#01c7ff')
      +bolt+glint(27,5)+glint(6,22)
  ],
  聊天:[
    items.聊天.replace('#fffbea','#ffe588').replace('#9256e4','#ff6577')+path('M17 19V10H30V20H26L23 23V20Z','#ff5b85')
      +path('M20 12H23L24 14L25 12H28V15L24 18L20 15Z',milk,'none'),
    path('M3 6H29V23H16L9 29V23H3Z',goldMetal)+rect(5,8,22,13,'#7c39cb')+[7,14,21].map(x=>rect(x,12,4,4,milk)).join('')+path('M18 20H29L25 25H28L18 32L21 26H15Z','#ffdc3c')+glint(28,5)+glint(4,20)
  ],
  闲逛:[
    items.闲逛.replace('#ff744f','#3888ff').replace('#ffbc67','#ffdd5a')+wing+rect(12,18,10,2,'#a0f5ff'),
    path('M10 12L1 3V12L5 16H0L5 21H17Z','#ff4c24')+items.闲逛.replace('#ff744f',goldMetal)
      .replace('#ffbc67','#fa573d').replace('#fff4df','#fff7dc')+wing+glint(24,12)
  ]
}
export function sprite(name,level=1,gold=false) {
  if(items[name]){
    const art=level===1?items[name]:upgradedItems[name][level-2]
    return `<svg class="item-icon" data-level="${level}" aria-hidden="true" viewBox="0 0 32 33" shape-rendering="crispEdges">${art}</svg>`
  }
  return worker(name,level,gold)
}

export function animateCard(node, motion, time, reduced) {
  const actor=node.querySelector('.worker,.item-icon')
  if(!actor)return
  if(actor.classList.contains('worker'))return animateWorker(actor,motion,time,reduced)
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
