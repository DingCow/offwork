import { spinAngle, spinDuration } from "./whirl.js"
import {extension} from "./targeting.js"
// All coordinates are on a 32px sprite grid. Limbs and props have their own
// pivots, so the attack can animate without moving the touch target.
const wardrobe = {
  刘丁牧:['keys','#292239','#f49442','tuft','keyboard'],
  刘博闻:['credit','#432840','#7053ce','specs','bank'],
  张文庆:['redstamp','#723248','#df504b','specs','stamp'],
  黄智恒:['frost','#394b87','#309fdf','swept','ice'],
  黄可可:['ok','#4f3454','#28ae84','bun','check'],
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
const goldMetal='#ffcd39',steel='#b5ecff'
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
const specialProps={
  keyboard:props.keyboard.replace('#635886','#312968').replaceAll(milk,'#7afffc')
    +rect(5,28,23,2,goldMetal)+rect(18,24,7,2,'#ff5895'),
  bank:props.bank.replace('#6f70dc','#26204e')+rect(17,19,14,2,goldMetal)+rect(20,25,8,2,'#ffdb63'),
  stamp:props.stamp.replace('#ff4f4f','#ff2675')+rect(18,22,13,2,goldMetal)+rect(22,17,6,3,goldMetal),
  ice:props.ice+path('M24 8L29 14L25 20H22L19 15Z','#3dd6fa')+rect(23,12,2,5,milk),
  check:props.check.replace(milk,'#fff18e')+path('M18 22L22 26L32 15','none','#048551'),
  cash:props.cash+rect(22,16,7,7,goldMetal)+rect(24,17,2,4,milk),
  baton:props.baton.replace('#536080','#31b8ff')+rect(26,8,5,4,'#ff4a56')+rect(20,21,6,2,goldMetal)
}
function uniform(prop,level,gold,shirt){
  const max=level===(gold?5:3)
  const trim=gold?goldMetal:steel
  const ribbon=path('M10 18L0 22L4 24L1 30L12 27L15 19Z',gold?'#ed3f44':shirt)
  const shoulders=path('M6 20H13V23H7V25H5Z M22 19H27V23H22Z',trim)
  const streak=rect(8,6,7,2,trim)+rect(6,8,4,2,trim)
  const headset=gold?
    path('M2 9H10V18H7V21H3V18H1V11Z',milk)+rect(3,11,5,6,'#20daff')+rect(3,12,2,2,milk)+rect(8,17,6,2):
    path('M4 17V9H6V6H9V15H11V19H6V17Z',trim)+rect(5,12,4,5,shirt)+rect(8,17,6,2)
  const heroMarks={
    keyboard:path('M4 9H27V12H7L1 15L3 11Z','#ff553a')+rect(14,9,5,3,goldMetal),
    bank:path('M9 12H26V16H24V18H19V15H17V18H12V16H9Z','#332051')+rect(12,13,3,2,'#69e7ff')+rect(20,13,3,2,'#69e7ff'),
    stamp:path('M5 9L1 6V1L8 4L15 1V7L11 9Z','#f04b55')+rect(6,4,4,4,goldMetal),
    ice:path('M4 10L5 5L10 7L13 3L17 6L22 4L22 9Z','#6cf4ff')+rect(10,6,9,2,milk),
    check:path('M5 9L1 6V2L8 5L13 1V7L9 9Z','#ff5580')+rect(6,4,3,4,milk),
    cash:path('M6 10L4 6L9 1L14 6L12 10Z',goldMetal)+rect(8,4,2,4,milk),
    baton:path('M13 5H22V9L18 12L13 9Z',goldMetal)+rect(16,6,3,3,'#ff4d3d')+rect(8,9,5,2,trim)
  }
  const silverVisor=path('M5 7H26V11H10L5 14Z','#4f83cd')+rect(10,8,10,2,steel)
  const crest=gold?heroMarks[prop]+(max?crown:''):max?(['cash','baton','check'].includes(prop)?heroMarks[prop]:silverVisor):''
  const plume=path('M2 11L0 0L9 5L12 0L16 5L28 0L25 10Z',shirt)+rect(5,6,3,3,'#fff2ae')
  const flare=path('M10 19L0 15L3 23H0L7 27L12 24Z M21 19L32 15L29 23H32L25 27L20 24Z',goldMetal)

  const cape=gold?path('M10 16L2 20V31L9 28L15 31L24 25L21 17Z',shirt)+rect(4,22,3,6,goldMetal):''
  return {
    back:cape+(level===4||max?(gold?flare:wings):'')+((gold||level>=2)?ribbon:''),
    jacket:gold||level>=2?shoulders+rect(11,20,9,2,trim):'',
    head:(gold&&level>=3?plume:'')+(level>=2?headset:'')+(gold&&level>=4?streak:'')+crest,
    tool:gold||(max&&['cash','baton','check'].includes(prop))?specialProps[prop]:props[prop],
    shine:max?glint(2,10)+glint(29,7)+glint(6,27):''
  }
}

export function sprite(name,level=1,gold=false) {
  if(items[name]){
    const art=level===1?items[name]:upgradedItems[name][level-2]
    return `<svg class="item-icon" data-level="${level}" aria-hidden="true" viewBox="0 0 32 33" shape-rendering="crispEdges">${art}</svg>`
  }
  const [pose,baseHair,shirt,style,prop] = wardrobe[name]
  const hair=gold?{keyboard:'#cb3826',bank:'#843ed2',stamp:'#ab1850',ice:'#1675db',check:'#703567'}[prop]??baseHair:baseHair
  const kit=uniform(prop,level,gold,shirt)
  const glasses=style==='specs'
  const cap=style==='cap'
  const tie=prop==='mug'||prop==='keyboard'||glasses
  const extra=style==='bun'?path('M7 8V3h3V1h6v2h2v5z',hair):
    style==='pony'?path('M8 6H3v4H1v11h5v-3h4z',hair):
    style==='tuft'?path('M10 6V1l5 3 4-3v6z',hair):''
  return `<svg class="worker ${pose}" data-level="${level}" aria-hidden="true" viewBox="0 0 32 33" shape-rendering="crispEdges">
    <ellipse cx="16" cy="30.5" rx="13" ry="2" fill="#532a5055"/>
    ${kit.back}<g class="feet">${rect(9,27,6,5)+rect(18,27,6,5)}</g>
    <g class="torso">
    ${path('M7 28v-7h3v-3h12v3h3v7z',shirt)+rect(10,21,3,5,'#ffffff66')}
    ${tie?path('M12 20h8l-3 3 1 4h-4l1-4z',milk):rect(13,22,5,2,milk)}
    ${kit.jacket}<g class="face">
    ${extra}
    ${path('M6 16V8h2V5h4V4h9v2h3v2h2v10h-3v2H10v-2H7v-2z',skin)}
    ${path('M6 15H4V8h2V5h4V3h12v2h3v2h2v6h-3v-3h-4V8l-6 4v-2l-5 3v3H6z',hair)}
    ${rect(9,16,3,2,'#ff8b7d')+rect(22,16,3,2,'#ff8b7d')}
    <g class="eyes">${rect(12,13,2,3)+rect(20,13,2,3)+rect(16,17,3,1)}</g>
    ${glasses?path('M10 12h6v5h-6zm8 0h6v5h-6zm-2 2h2','none'):''}
    ${cap?path('M5 10V6h3V4h3V2h10v2h3v4h6v3H14V9z',shirt)+rect(15,5,4,2,milk):''}
    ${kit.head}</g>
    <g class="hand">${kit.tool+rect(17,24,5,5)+rect(18,25,3,3,skin)}</g>
    </g>${kit.shine}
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
