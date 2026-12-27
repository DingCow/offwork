import {perks, rewardText} from './perks.js'
import {sprite} from './crew.js'

// A checked-off file on the cup matches the checkmark on completed work.
const cup = `<svg class="prize" aria-hidden="true" viewBox="0 0 52 46" shape-rendering="crispEdges">
  <path fill="#26152e" fill-rule="evenodd" d="M11 1H41V5H49V7H51V16H49V20H45V23H40V26H36V29H31V33H35V35H40V38H42V45H10V38H12V35H17V33H21V29H16V26H12V23H7V20H3V16H1V7H3V5H11ZM8 11V15H10V17H13V11ZM39 11V17H42V15H44V11Z"/>
  <path fill="#e17a31" d="M3 8H15V10H6V16H8V18H12V20H16V22H10V20H7V18H5V15H3ZM49 8H37V10H46V16H44V18H40V20H36V22H42V20H45V18H47V15H49Z"/>
  <path fill="#ffe468" d="M3 7H13V9H5V15H3ZM49 7H39V9H47V15H49ZM23 27H29V34H23Z"/>
  <path fill="#e58326" d="M26 26H29V35H26ZM13 5H39V20H37V23H34V25H30V27H22V25H18V23H15V20H13Z"/>
  <path fill="#ffcc35" d="M14 6H36V19H34V22H31V24H20V22H17V20H15V17H14Z"/>
  <path fill="#fff28b" d="M15 6H20V18H17V15H15ZM13 3H39V6H13ZM19 34H33V36H19Z"/>
  <path fill="#fffde5" d="M15 3H28V5H15ZM16 9H18V14H16ZM18 15H20V18H18ZM32 8H34V10H32Z"/>
  <path fill="#46234c" d="M18 13H21V10H30V12H33V20H30V22H21V20H18Z"/>
  <path fill="#84ffcb" d="M20 15H23V17H25V15H27V13H29V12H31V15H29V17H27V19H25V20H23V18H21V17H20Z"/>
  <path fill="#e18a29" d="M14 36H38V39H14Z"/>
  <path fill="#7f425a" d="M12 39H40V43H12Z"/>
  <path fill="#ffbd38" d="M18 39H34V43H18Z"/>
  <path fill="#fff9cc" d="M18 39H31V41H18Z"/>
</svg>`

const rosette = `<div class="prize-burst" aria-hidden="true">
  <i class="rays"></i>
  <svg class="prize-stars" viewBox="0 0 180 60" fill="#ffe879">
    <path d="M52 6l2 7 7 2-7 2-2 7-2-7-7-2 7-2ZM135 21l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/>
    <path fill="#fff6e0" d="M42 30l1.6 5.4L49 37l-5.4 1.6L42 44l-1.6-5.4L35 37l5.4-1.6ZM128 3l1.5 5.5L135 10l-5.5 1.5L128 17l-1.5-5.5L121 10l5.5-1.5Z"/>
    <path d="M28 16h4v4h-4zM151 14h4v4h-4zM55 48h3v3h-3zM122 46h3v3h-3z"/>
  </svg>${cup}</div>`

export function rewardPanel(game, icon) {
  const choices=game.options.map(id=>{
    const perk=perks[id]
    const art=perk.unit ? sprite(perk.unit) : icon(perk.icon)
    return `<button class="perk-choice ${perk.tier}" data-action="pick${id}">
      <span class="perk-emblem">${art}</span>
      <span class="perk-info"><strong>${perk.name}</strong>${rewardText(id,game)}</span>
    </button>`
  }).join('')
  const refresh=game.build.rerolls
    ? `<button data-action="refresh-perks" aria-label="换一批，每局一次">${icon('rotate')}换一批</button>`
    : ''
  return `${rosette}<div class="perk-options">${choices}</div>
    <div class="perk-bottom"><span>选一项强化</span>${refresh}</div>`
}

export function friendPanel(game,icon) {
  const targets=game.build.targets.map(h=>{
    const {name,lv}=game.leaders[h]
    return `<button class="echo-target" data-action="echo-${h}">
      ${sprite(name,lv,name.length===3)}<strong>${name}</strong>
    </button>`
  }).join('')
  return `<div class="target-note">让谁连放两次绝招？</div>
    <div class="echo-targets">${targets}</div>
    <button data-action="choose-again" class="return-picks">${icon('back')}重新选</button>`
}

function confetti(parent,x,y,limit) {
  const colors=['#ffdf4e','#81ffe1','#ff8e7b','#fcf1bd','#cca2ff']
  const arc=Math.max(1,Math.min(72,Math.round(y*.55)))
  for(let i=0;i<24;i++){
    const chip=document.createElement('i')
    chip.className='prize-chip'
    chip.style.cssText=`left:${x}px;top:${y}px;background:${colors[i%colors.length]}`
    parent.append(chip)
    const dx=(i%2 ? -1 : 1)*(77+(i*37)%125)
    const rise=24+(i*19)%arc
    const path=Array.from({length:9},(_,j)=>{
      const t=j/8
      return {transform:`translate(${dx*t}px,${limit*t*t-rise*Math.sin(Math.PI*t)}px)
        rotate(${dx*t*3}deg) scaleY(${Math.cos(i+7*t)})`,opacity:Math.min(1,3-3*t)}
    })
    const burst=chip.animate(path,{duration:580+(i%6)*51,delay:270,fill:'forwards'})
    burst.onfinish=burst.oncancel=()=>chip.remove()
  }
}

// The simulation is already stopped in 'pick'. Animate on the wall clock
// so this beat lasts the same time at 1x and 2x or on a mid-wave kill.
export function revealReward(sheet,point,reduced) {
  if(reduced || matchMedia('(prefers-reduced-motion: reduce)').matches || !sheet.animate)return
  const overlay=sheet.parentNode
  const cards=sheet.querySelectorAll('.perk-choice')
  cards.forEach((card,i)=>card.animate([
    {opacity:0,transform:'translateY(10px) scale(.94)'},
    {opacity:1,transform:'translateY(0) scale(1)'}
  ],{delay:(point?290:0)+i*45,duration:175,easing:'ease-out',fill:'backwards'}))
  // Returning from the friend picker or rerolling only deals new cards.
  if(!point)return
  const board=document.querySelector('.board').getBoundingClientRect()
  const prize=sheet.querySelector('.prize')
  const target=prize.getBoundingClientRect()
  const x=target.left+target.width/2, y=target.top+target.height/2
  const dx=board.left+point[0]*board.width/360-x
  const dy=board.top+point[1]*board.height/416-y
  const flying=prize.cloneNode(true)
  flying.style.cssText=`position:fixed;left:${target.left}px;top:${target.top}px;width:${target.width}px;height:${target.height}px;z-index:3;pointer-events:none`
  overlay.append(flying)
  const flight=flying.animate([
    {transform:`translate(${dx}px,${dy}px) rotate(-16deg) scale(.25)`,opacity:.3},
    {transform:`translate(${dx*.88}px,${dy*.87-28}px) rotate(10deg) scale(.87)`,opacity:1,offset:.25},
    {transform:'translate(0,-5px) rotate(-5deg) scale(1.2)',offset:.76},
    {transform:'none'}
  ],{duration:460,easing:'ease-in-out',fill:'forwards'})
  prize.style.visibility='hidden'
  flight.onfinish=flight.oncancel=()=>{
    flying.remove()
    prize.style.visibility=''
  }
  confetti(overlay,x,y,cards[0].getBoundingClientRect().top-y-12)
  // Keep the last hit visible while the cup rises out of the board.
  overlay.animate([
    {backgroundColor:'transparent',backdropFilter:'blur(0px)'},{}
  ],{delay:105,duration:175,easing:'ease-out',fill:'backwards'})
  // Block an in-progress board tap during the pop, then accept choices
  // as soon as the cards are in place, even while the sparks are settling.
  sheet.inert=true
  const pop=sheet.animate([
    {opacity:0,transform:'translateY(26px) scale(.74)'},
    {opacity:1,transform:'translateY(-4px) scale(1.035)',offset:.66},
    {opacity:1,transform:'none'}
  ],{delay:165,duration:300,easing:'ease-out',fill:'backwards'})
  pop.onfinish=pop.oncancel=()=>{sheet.inert=false}
}
