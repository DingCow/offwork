// One combat distance unit per pixel. The longer corridor gives defenders more time.
export const aisle = [7, 11]
export const capacity = 20 - aisle.length
const points = [
  [20,29],[278,29],[337,88],[337,152],[264,152],
  [264,208],[337,208],[337,326],[276,387],
  [86,387],[24,325],[24,150],[44,130],[44,90]
]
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
