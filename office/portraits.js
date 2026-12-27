// 48-unit chibi silhouettes. All geometry, including the elbow and the
// prop pivot, is in the same coordinate space at every screen size.
import {restGrip, sleevePath, gripTransform, gripOffset} from './poses.js'

const ink='#241932', paper='#fff8e6', sun='#ffcf47', sky='#adf4ff'
const peach='#ffcf99', tan='#ec8966', shine='#ffe6bd'
const box=(x,y,w,h,color=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`
const cut=(d,color)=>`<path d="${d}" fill="${color}"/>`
const piece=(d,color,width=1.9)=>`<path d="${d}" fill="${color}" stroke="${ink}" stroke-width="${width}" stroke-linejoin="round"/>`
const star=(x,y,color=paper)=>`<path transform="translate(${x} ${y})" d="M0 -4L1 -1 4 0 1 1 0 4 -1 1 -4 0 -1 -1Z" fill="${color}"/>`

// Hair shadow, reflected light, jacket, folds, contrasting accessory.
const outfits={
  刘丁牧:['keyboard','#302340','#675275','#ff9341','#b84130','#ff5c3e'],
  刘博闻:['bank','#482846','#9d5277','#8554cb','#422a76','#46e0ec'],
  张文庆:['stamp','#692745','#c05166','#df4652','#8e2747','#fff0a3'],
  黄智恒:['ice','#25366b','#528ada','#38b3ed','#255994','#7cfff1'],
  黄可可:['check','#492850','#955587','#1fc497','#147160','#ff688f'],
  刘琳:['cash','#84343c','#de7041','#ffb330','#c05225','#f8385a'],
  赖宏:['baton','#25253e','#4a4a77','#5566a1','#30375e','#ffce4a']
}

function badge(x,y,color){
  return `<g transform="translate(${x} ${y})">${piece('M0 -3L3 -2V1L0 4L-3 1V-2Z',color,1.25)+box(-1,-1,2,2,paper)}</g>`
}

function hairStyle(tool,base,lit,accent,gold) {
  const shine=gold?'#fff4ac':lit
  const highlights=(d)=>cut(d,lit)
  switch(tool){
    case 'keyboard':return piece('M7 22H5V14H3L6 9H4L11 8V3L18 6L23 2V5L32 3V7H36V11H38V19H34V15H31V11L24 16V12L16 17V14L11 18V22Z',base)
      +highlights('M8 11L14 8V6L19 8L22 6V9L14 12V10L8 14ZM24 8L30 5V8L24 11Z')+box(9,11,5,2,shine)
    case 'bank':return piece('M8 22H5V11H7V7H13V5H30V7H34V10H37V19H34V14L29 11L25 14H20V16H12V21Z',base)
      +piece('M6 12L9 6H16V4H31L36 8H32L26 13H17V15H9Z',base,1.4)
      +highlights('M11 10L14 7H22V6H30L25 9H17V10Z')+box(11,9,5,2,shine)
    case 'stamp':return piece('M8 26H5V23H3V12H5V8H8V5H16V3H26V5H32V8H35V12H37V23H35V25H33V15H27V12L24 15H15V12L12 16V23H10Z',base)
      +highlights('M6 14V10H9V8H15V6H23V8H17V10H12V14ZM27 7H30V9H33V12H30V10H27Z')
      +box(8,10,5,2,shine)+box(9,16,2,5,accent)
    case 'ice':return piece('M7 23H5V18L2 17L5 12L3 10L12 8L17 3L20 6L28 1V6L36 4L34 9L39 10L36 16V20H34L32 13L24 16V12L15 17L17 13L11 17V22Z',base)
      +highlights('M6 13L14 9L17 6L18 9L25 5L23 9L31 7L25 11V9L12 14L14 11Z')
      +cut('M12 11L18 8V10L12 13Z',sky)
    case 'check':return piece('M6 22H4V12H6V9H9V6H15V5H27V7H32V9H35V12H37V20H34V17H32V13L26 16V12L19 17V14L13 18V22H11V25H8V23Z',base)
      +highlights('M7 15V11H10V9H15V7H24V9H18V11H14V14H11V15ZM27 8H31V10H33V12H30V10H27Z')
      +cut('M8 13L15 11V13L8 15ZM7 17L13 15V17L7 19Z',gold?sun:'#58f5c4')
    case 'cash':return piece('M9 24H6V20H4V11H7V8H12V5H19V3H26V5H31V8H34V11H36V20H34V17L29 13L24 10L21 14H17V16H12V23Z',base)
      +highlights('M8 14V10H13V8H18V6H24V8H20V10H17V12H12V14ZM25 6H29V8H32V11H29V9H26Z')
      +box(12,10,4,2,shine)+star(10,16,sun)
    case 'baton':return piece('M6 21V10H34V19H32V16H26L22 13L15 16H12V21Z',base)
      +piece('M6 13V8H9V6H13V4H19V2H26V4H30V6H34V13Z','#475380')
      +cut('M9 9H12V7H16V5H26V7H18V9Z','#7c89b9')
      +piece('M5 11H33L40 14L36 16H22L15 14H6Z','#272944',1.5)
      +box(8,11,24,2,gold?sun:'#a2d0ff')+badge(22,9,sun)
  }
}

function hairBack(tool,base,lit,accent) {
  if(tool==='baton')return ''
  const bun=tool==='check'?piece('M3 12V6H5V3H9V1H15V3H18V11Z',base)+box(7,4,7,2,lit)
    +piece('M6 12L7 8L17 6L18 10Z',accent,1.3):''
  const tail=tool==='cash'?piece('M13 12L8 5H4V8H1V13H-1V25L-3 27L4 28V25H8V18L12 16Z',base)
    +cut('M3 11H6V17H4V23H1V16H3Z',lit)+piece('M8 7H12V14H7Z',accent,1.3):''
  const bob=tool==='stamp'?piece('M8 15H33L38 26L32 29H10L3 26Z',base):''
  return bun+tail+bob
}

function face(tool,hair,light,accent,level,gold) {
  const lenses=tool==='bank'||tool==='stamp'
  const lashes=tool==='cash'||tool==='check'||tool==='stamp'
  const stern=tool==='baton'||tool==='ice'||tool==='keyboard'
  const skin=piece('M8 20V12H13V9H30V12H34V17H36V23H33V26H29V28H16V26H12V24H8V22H6V19Z',peach)
    +cut('M9 20H14V23H16V25H31V26H28V27H16V25H13V23H9Z',tan)
    +cut('M20 14H30V16H25V23H20Z',shine)
    +box(13,22,5,2,'#ff8980')+box(30,22,4,2,'#ff8980')
  const eyes=[17,28].map(x=>box(x,17,3.4,5.1)+box(x+.5,17.4,1.5,1.5,'white')
    +(lashes?box(x===17?15.6:30.6,17,1.9,1.6):'')).join('')
  const glasses=lenses?piece('M14 16H23V22.7H14ZM26 16H34V22.7H26ZM23 18H26','none',1.35)
    +box(14,16,3,1.5,tool==='bank'?sky:'#ff8f7f')
    +box(26,16,3,1.5,tool==='bank'?sky:'#ff8f7f'):''
  const smile=stern?cut('M22 24H27V23H28V25H22Z',ink)
    :cut('M21 23H23V24H26V23H28V25H26V26H23V25H21Z',ink)
  const fringe=hairStyle(tool,hair,light,accent,gold)
  const headset=level<2?'':piece('M6 18V12H8V9H11V18Z',gold?sun:sky,1.4)+piece('M5 16H12V23H6V21H4V17Z',gold?sun:sky,1.5)
    +box(7,18,3,3,ink)+cut('M9 22H11V24H17V23H20V26H15V25H9Z',ink)
  const crest=gold||level===3?insignia(tool,gold):''
  const streak=gold&&level>=3?cut('M16 10L23 6H29L20 11H16L13 14Z','#ffe47f'):''
  const crown=gold&&level===5?piece('M10 0L17 4L22 -3L27 4L34 0L32 8H12Z',sun)
    +box(13,6,18,2,'#ef822b')+cut('M22 0L25 4L22 7L19 4Z','#f83263')+box(14,3,2,2,paper):''
  return `<g class="face">
    ${hairBack(tool,hair,light,accent)+skin+fringe}
    <g class="gaze"><g class="eyes">${eyes}</g>
      ${glasses}<g class="smile">${smile}</g>
      <g class="effort" opacity="0">${cut('M16 15L21 16V17.5L16 16.5ZM27 16L32 15V16.5L27 17.5Z',ink)+box(22,23,6,3)+box(23,25,4,1,'#ff7973')}</g>
    </g>
    ${streak+crest+headset+crown}
  </g>`
}

function insignia(tool,gold) {
  const edge=gold?sun:sky
  switch(tool){
    case 'baton':return box(8,11,24,2,sun)+badge(22,9,sun)+star(30,7)
    case 'cash':
    case 'stamp':
    case 'check':return piece('M2 4L8 6L13 2L16 3L15 9L11 12L3 11Z',tool==='cash'?'#ff385a':'#fc4a83',1.6)
      +box(7,6,5,4,edge)+box(8,6,2,2,paper)
    case 'keyboard':return piece('M5 9H33V12H10L2 16L4 12Z','#f4483d',1.4)+box(18,9,6,3,edge)
    case 'ice':return piece('M5 12L4 4L10 8L14 3L15 10L10 13Z','#70ebff',1.4)+box(8,9,4,3,edge)
    case 'bank':return piece('M4 11L8 5L12 6L16 2L17 7L12 12Z',edge,1.4)+box(8,8,4,2,paper)
  }
}

// The grip of every tool is (0,0) in the hand. Changing costume never
// changes the pivot, so a promotion can happen halfway through a swing.
function prop(tool,lit) {
  const edge=lit?sun:paper
  switch(tool) {
    case 'check':return piece('M-3 -11H12V7H-3Z',lit?'#ffb833':'#649da7')
      +box(-1,-9,11,14,lit?'#fffabd':paper)+piece('M1 -13H8V-9H1Z',edge,1.3)
      +cut('M0 -3L3 0L9 -7L11 -5L4 3L2 3L-1 -1Z','#008762')
    case 'bank':return piece('M-4 -9H14V3H-4Z',lit?'#393071':'#754eae')
      +box(-3,-7,16,2,lit?sun:'#c7adff')+box(1,-3,4,3,sun)+box(7,-3,5,1,sky)+box(8,-1,3,1,sky)
    case 'stamp':return piece('M-4 -7H5V-4H3V1H9V7H-9V1H-2V-4H-4Z','#be2947')
      +box(-3,-6,7,2,edge)+box(-8,2,16,2,lit?sun:'#ff8d65')+box(-9,6,18,2,ink)
    case 'ice':return (lit?piece('M-4 -8L-6 -14L0 -20L6 -14L4 -8Z',sky)+box(-2,-15,3,7,'#28b4ff'):'')
      +piece('M-4 -10H5V6H-4Z',edge)+box(-2,-8,5,5,'#319add')+box(-1,-7,3,2,sky)+box(0,0,3,2)
    case 'keyboard':return piece('M-12 -6H14V5H-12Z',lit?'#2a2454':'#665475')
      +Array.from({length:12},(_,i)=>box(-10+(i%6)*3.8,-4+Math.floor(i/6)*3,2.7,2,i===5?'#ff6352':lit?sky:paper)).join('')
      +box(-4,2,11,1.6,edge)
    case 'cash':return piece('M-3 -11H12V5H-3Z','#fc4057')
      +cut('M-2 -10H11V-8L5 -4H3L-2 -8Z','#c62646')
      +cut('M-2 -9L4 -5L11 -9V-7L5 -3H3L-2 -7Z',edge)
      +piece('M1 -6H8V1H1Z',sun,1.1)+box(4,-4,1.5,3,'#ba471f')+(lit?star(11,-9):'')
    case 'baton':return piece('M-2 5V-4H-4V-6H-2V-24H2V-6H4V-4H2V5Z','#353957')
      +box(-1.6,-23,1.8,16,lit?'#48dfff':'#97b6cd')+box(-4,-6,8,2,sun)+(lit?box(-2,-23,4,3,'#ff4853'):'')
  }
}

function uniform(tool,jacket,fold,accent,level,gold) {
  const formal=['bank','stamp','baton'].includes(tool)
  const neck=formal||tool==='keyboard'?cut('M19 28H25L23 31L24 35H20L21 31Z',formal?'#cb3262':fold)
    :cut('M17 27H19V30L22 32L25 30V27H27V31L23 34H21L17 31Z',fold)+box(20,32,5,4,paper)+box(21,33,3,1,accent)
  const hem=tool==='check'||tool==='cash'?piece('M14 34H29L32 39H11Z',fold,1.6)+box(14,36,15,1.5,jacket):''
  const accentMetal=gold?sun:sky
  const piping=gold||level>=2?box(14,28,4,2,accentMetal)+box(26,28,4,2,accentMetal)+box(14,35,15,2,accentMetal):''
  const jacketFront=piece('M12 36V29H15V26H28V28H31V36H29V38H14V36Z',jacket)
    +cut('M13 30H16V34H28V31H30V36H13Z',fold)
    +cut('M16 27H28L25 32L22 30L19 32Z',paper)
    +neck+hem+piping
  const scarf=gold||level>=2?piece('M17 27L9 27L1 23L3 29L0 31L10 34L17 32Z',gold?'#e7424d':jacket,1.6)
    +cut('M4 27L12 29V31Z',accentMetal):''
  const cape=gold?piece('M15 26L8 30L3 43L15 40L24 44L35 40L28 26Z',level>=3?'#b42448':fold)
    +cut('M8 35L6 41L14 39L21 41V38L14 36Z',sun):''
  const wing=piece('M15 30L0 19L2 29L5 30L1 32L6 37L13 38Z',gold?'#ffab24':'#83c7fd',1.6)+cut('M3 24L12 31L4 28ZM5 32L13 34L9 35Z',paper)
  const wings=level>=(gold?4:3)?wing+'<g transform="translate(44 0) scale(-1 1)">'+wing+'</g>':''
  return {cape:cape+wings+scarf,jacket:jacketFront}
}

const fist=piece('M-3 -2L-1 -3H2V-2H3V2H2V3H-2V2H-3Z',peach,1.6)
  +box(-2,-2,3,1.5,shine)+box(0,1,2,1.4,tan)
function arm(side,from,to,shirt) {
  const d=sleevePath(from,to,side)
  return `<g class="${side}" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="${d}" stroke="${ink}" stroke-width="8.4"/>
    <path d="${d}" stroke="${shirt}" stroke-width="5"/>
  </g>`
}

function foot(x,color) {
  return `<g class="leg" transform="translate(${x} 36)">
    ${piece('M-3 0H4V6H6V10H-4V6H-3Z','#373051')+box(-1,2,4,3,'#635578')+box(-3,7,8,2,color)+box(-3,7,3,1,paper)}
  </g>`
}

const cache=new Map()
export function worker(name,level,gold) {
  const id=name+level+gold
  if(cache.has(id))return cache.get(id)
  const [tool,hair,light,jacket,fold,accent]=outfits[name]
  const max=level===(gold?5:3)
  const kit=uniform(tool,jacket,fold,accent,level,gold)
  const [x,y,angle]=restGrip[tool]
  const grip=[x,y]
  const {hand,other:offHand}=gripOffset(tool,x,y,angle)
  const shoes=gold?sun:level>=2?sky:'#bc97a2'
  const reverse=tool==='baton'?'<g class="reverse" opacity="0">'+
    piece('M6 19V11H34V22H31V25H26V27H15V25H10V22H8V19Z',hair)+box(9,16,23,3,light)
    +piece('M6 13V8H9V6H13V4H19V2H26V4H30V6H34V13Z',jacket)+box(7,11,26,2,sun)
    +box(14,28,15,9,fold)+badge(21,31,sky)+'</g>':''
  const html=`<svg class="worker" data-tool="${tool}" data-level="${level}" aria-hidden="true" viewBox="0 0 48 48" stroke-linejoin="round">
    <ellipse class="shade" cx="22" cy="45.3" rx="18" ry="2.7" fill="#341a4b45"/>
    <g class="figure">
      <g class="drape">${kit.cape}</g>
      <g class="feet">${foot(15,shoes)+foot(27,shoes)+box(13,35,17,5)}</g>
      <g class="torso">
        ${kit.jacket}
        ${arm('off-arm',[15,30],offHand,fold)}
        ${face(tool,hair,light,accent,level,gold)}
        ${reverse}
        ${arm('arm',[28,30],hand,jacket)}
        <g class="grip" transform="${gripTransform(grip,angle)}">
          <g class="prop">${prop(tool,gold||max)}</g>
          ${tool==='keyboard'?'<g transform="translate(10 0)">'+fist+'</g>':fist}
        </g>
        <g class="other" transform="translate(${offHand.join(' ')})">${fist}</g>
      </g>
    </g>
    ${max?star(4,20)+star(42,9,sun)+star(39,42):''}
  </svg>`
  cache.set(id,html)
  return html
}
