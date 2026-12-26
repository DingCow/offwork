// Seven by eight floor plan. Walkways and desks share the same grid.
export const pitch = 50
const point = ([x,y]) => [30+x*pitch,33+y*pitch]
const desks = [
  [0,1],[1,1],[2,1],[3,1], [5,1],[6,1],[5,2],[6,2],
  [1,3],[2,3],[3,3],[4,3], [1,4],[1,5],
  [3,5],[4,5],[5,5], [3,6],[4,6],[5,6]
]
export const capacity = desks.length
export const opening = [0,1,2,3,4,5,8,9,10,13]
export const desk = i => point(desks[i])
// Drag targets include half of each gutter. NaN means outside the desks;
// -1 is already reserved for the recycle bin.
export function deskAt(x,y) {
  const col=Math.round((x-30)/pitch),row=Math.round((y-33)/pitch)
  const seat=desks.findIndex(([a,b])=>a===col && b===row)
  return seat<0 ? NaN : seat
}
export const vertical = cells => desks[cells[0]][0] === desks[cells[1]][0]
export function offset(i,down,count) {
  if (!desks[i]) return -1
  const [x,y]=desks[i]
  return desks.findIndex(([a,b])=>a===x+(down?0:count) && b===y+(down?count:0))
}
export function group(i,down,size) {
  const cells=Array.from({length:size},(_,k)=>offset(i,down,k))
  return cells.includes(-1)?[]:cells
}
export function placements(names) {
  return names.flatMap((name,h)=>desks.flatMap((_,i)=>[false,true].flatMap(down=>{
    const cells=group(i,down,name.length)
    return cells.length?[{h,cells}]:[]
  })))
}
const points = [[0,0],[4,0],[4,2],[0,2],[0,6],[2,6],[2,4],[6,4],[6,7],[0,7]].map(point)
const distances = [0]
for (let i = 1; i < points.length; i++) {
  const [x,y] = points[i]
  const [a,b] = points[i-1]
  distances.push(distances[i-1] + Math.hypot(x-a,y-b))
}
export const length = distances[distances.length-1]
export function segment(d) {
  let i = 0
  while (i < distances.length-2 && d >= distances[i+1]) i++
  return i
}
export function position(d) {
  const i = segment(d)
  const u = Math.max(0,Math.min(1,(d-distances[i])/(distances[i+1]-distances[i])))
  const [x,y] = points[i]
  const [a,b] = points[i+1]
  return [x+(a-x)*u, y+(b-y)*u]
}
export function trace(graphics) {
  graphics.moveTo(...points[0])
  for (const point of points.slice(1)) graphics.lineTo(...point)
  return graphics
}

// Chevrons follow each straight section, including both interior switchbacks.
export function arrows(g) {
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1]
    const distance=distances[i]-distances[i-1]
    const dx=(points[i][0]-x)/distance, dy=(points[i][1]-y)/distance
    for(let j=25;j<distance;j+=50){
      const a=x+j*dx, b=y+j*dy
      g.moveTo(a-3*dx-5*dy,b-3*dy+5*dx).lineTo(a+3*dx,b+3*dy)
        .lineTo(a-3*dx+5*dy,b-3*dy-5*dx)
    }
  }
  g.stroke({width:3,color:0xdad4ff,alpha:.58,join:"round",cap:"round"})
}

// A walking rhythm for files. Frozen jobs stop in place.
export function walk(g, job, x, y, still) {
  if(job.boss)return
  const step=still?0:Math.sin(job.d*.21)
  for(const sign of [-1,1]){
    const foot=x+sign*7
    const rise=sign*step*2
    g.rect(foot-2,y+11,4,5+rise).fill(0x2a1c43)
    g.rect(foot-3,y+15+rise,7,3).fill(0x2a1c43)
    g.rect(x+sign*15-1,y+2-rise,4,5).fill(0x2a1c43)
  }
}
