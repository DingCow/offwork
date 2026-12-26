// XP belongs to the friend. A short name temporarily limits the active level.
export const silverCap=3
export const goldCap=5
export const xpSteps=[0,4,12,25,45]

export function levelFor(xp,cap) {
  let level=1
  while(level<cap && xp>=xpSteps[level])level++
  return level
}

export function levelFill(xp,level,cap) {
  if(level>=cap)return 100
  const start=xpSteps[level-1]
  return 100*(xp-start)/(xpSteps[level]-start)
}

const wings='<path d="M49 43L5 28L12 42L23 46L12 45L20 55L30 57L20 58L30 66L49 65Z" fill="#fff6c8" stroke="#482647" stroke-width="2"/><path d="M16 37L41 47V52L19 42ZM23 50L42 56V60L28 56Z" fill="#ffa731"/>'
const burst=Array.from({length:12},(_,i)=>
  '<path transform="rotate('+i*30+' 64 58)" d="M61 43L64 '+(i%2?11:2)+'L68 43Z"/>'
).join('')

// Only show the enlarged portrait on promotion or at the cap. It is a separate
// layer so that the attack pose and the position of the touch target never jump.
export function popUpgrade(node,reduced,kind='up') {
  if(reduced || matchMedia('(prefers-reduced-motion: reduce)').matches)return
  // Animate the artwork, leaving the desk and its pointer target stationary.
  node.querySelector('.worker,.item-icon')?.animate([
    {scale:'1'},{scale:'1.16',offset:.28},{scale:'.97',offset:.72},{scale:'1'}
  ],{duration:420,easing:'ease-out'})
  node.animate([
    {filter:'brightness(1)'},
    {filter:'brightness(1.55) saturate(1.3)',offset:.28},
    {filter:'brightness(1.1)',offset:.72},
    {filter:'brightness(1)'}
  ],{duration:420,easing:'ease-out'})
  const field=node.closest('.field')
  const pos=node.getBoundingClientRect(), area=field.getBoundingClientRect()
  const show=kind!=='up'
  const fx=document.createElement('div')
  fx.className='rank-fx '+kind
  fx.setAttribute('aria-hidden','true')
  const width=(node.closest('.board')||field.querySelector('.board')).clientWidth
  const x=pos.x-area.x+pos.width/2
  fx.style.left=Math.max(width*.14,Math.min(area.width-width*.14,x))+'px'
  fx.style.top=(pos.y-area.y+pos.height/2)+'px'
  fx.style.width=width*(kind==='max' ? .39 : show ? .33 : .19)+'px'
  fx.innerHTML='<svg class="rays" viewBox="0 0 128 116">'+burst+'</svg>'
  if(show){
    const icon=node.querySelector('.worker,.item-icon').cloneNode(true)
    icon.removeAttribute('style')
    fx.innerHTML+='<svg class="wings" viewBox="0 0 128 116">'+wings+'<g transform="translate(128 0) scale(-1 1)">'+wings+'</g></svg>'
    fx.append(icon)
    const ribbon=document.createElement('b')
    ribbon.textContent=kind==='gold'?'★ 升金 ★':'★ 满级 ★'
    fx.append(ribbon)
  }
  for(let i=0;i<7;i++){
    const spark=document.createElement('i')
    spark.style.setProperty('--angle',i*360/7+'deg')
    fx.append(spark)
  }
  field.append(fx)
  const animation=fx.animate([
    {scale:'.35',opacity:0},
    {scale:'1.12',opacity:1,offset:.17},
    {scale:'.98',opacity:1,offset:.31},
    {scale:'1.04',opacity:1,offset:.73},
    {scale:show?'.68':'1.5',opacity:0}
  ],{duration:show?1050:510,easing:'ease-out'})
  animation.onfinish=()=>fx.remove()
}
