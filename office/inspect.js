import {desk,pitch} from './route.js'

const styles = {
  close:'近身单打',line:'直线穿透',priority:'远程单点 · 优先首领',
  sweep:'范围群攻',spin:'周身群攻'
}
const fmt = n=>Number(n.toFixed(2))

export function detail(game, card, index, ordinary) {
  const stats=game.attackStats(card,index)
  const merged=ordinary && card.lv<5 ? game.attackStats({...card,lv:card.lv+1},index) : null
  const upgrade=merged ? '，合成后'+fmt(merged.amount) : ordinary?' · 已满级':''
  return `<div class="brief-stats">${styles[stats.style]} · 每${fmt(stats.interval)}秒一次
    <br>射程${Math.round(stats.range*10/pitch)/10}格 · 伤害${fmt(stats.amount)}${upgrade}</div>`
}

// Only suggest paths where no other unit needs to be displaced.
export function plans(g, source, names, placements, hovered) {
  const letter=g.slots[source].name
  const available=g.availableLetters()
  const preview=hovered>=0 && g.open.has(hovered) && !g.slots[hovered]
  return names.flatMap((name,h)=>{
    if(!name.includes(letter)||g.team.includes(h))return []
    const missing=g.missing(h,available)
    const paths=[]
    for(const p of placements){
      if(p.h!==h)continue
      const target=p.cells[name.indexOf(letter)]
      if(target!==source && g.slots[target])continue
      let matches=0
      if(!p.cells.every((j,k)=>{
        if(!g.open.has(j)||g.owner[j]>=0)return false
        if(source===j||!g.slots[j])return true
        if(g.slots[j].name!==name[k])return false
        matches++
        return true
      }))continue
      paths.push({cells:p.cells,score:matches*2+Number(target===source)+(preview&&target===hovered?10:0)})
    }
    paths.sort((a,b)=>b.score-a.score)
    return [{name,missing,path:paths[0],priority:h===g.priority||g.draws<=5&&name===g.openingName}]
  }).sort((a,b)=>Number(!!b.path)-Number(!!a.path)||(b.path?.score??0)-(a.path?.score??0)||Number(b.priority)-Number(a.priority)||a.missing.length-b.missing.length)
}

export function planText(rows) {
  if(!rows.length)return '<div class="brief-stats">对应好友已上场</div>'
  return '<div class="suggestions">'+rows.map(({name,missing,path},i)=>
    `<div><b>${!i&&path?'◆ ':''}${name}</b><span>${missing.length?'缺 '+missing.join('、'):'字齐了'}${!path?' · 放不下':''}</span></div>`
  ).join('')+'</div>'
}

export function drawPlan(g,source,rows) {
  const layer=document.querySelector('.plan-layer')
  const choice=rows?.[0]
  const html=choice?.path?choice.path.cells.map((j,k)=>{
    const [x,y]=desk(j)
    const char=choice.name[k]
    const vacant=!g.slots[j]||j===source
    return `<i class="${g.slots[source].name===char?'here':''}" style="left:${(x-22)/3.6}%;top:${(y-22)/4.16}%">${vacant?char:''}</i>`
  }).join(''):''
  if(layer.dataset.plan!==html){
    layer.innerHTML=html
    layer.dataset.plan=html
  }
}
