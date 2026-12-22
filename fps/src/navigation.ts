import { Vector3 as V } from 'three'
import { solids, clear } from './map'

// One distance field for all pursuers. Nodes are half a metre apart.
const width = 93,
  n = width * 89
const index = (p: V) => Math.round(p.x * 2) + 46 + (Math.round(p.z * 2) + 44) * width
const points = Array.from(
  { length: n },
  (_, i) => new V(((i % width) - 46) / 2, 0, (Math.floor(i / width) - 44) / 2),
)
const free = points.map(
  (p) => !solids.some(({ box }) => box.min.y < 1.85 && box.distanceToPoint(p) < 0.43),
)
export class Navigation {
  distances = new Int16Array(n)
  target = -1
  steer(from: V, to: V) {
    const a = from.clone().setY(0.52),
      b = to.clone().setY(0.52)
    if (clear(a, b, false, 0.35)) return to
    const goal = index(to)
    if (goal !== this.target) {
      this.target = goal
      const dist = this.distances
      dist.fill(30000)
      dist[goal] = 0
      const queue = [goal]
      for (let i = 0; i < queue.length; i++) {
        const k = queue[i]
        for (const j of [k + 1, k - 1, k + width, k - width]) {
          if (free[j] && dist[j] === 30000) {
            dist[j] = dist[k] + 1
            queue.push(j)
          }
        }
      }
    }
    const k = index(from)
    let best = 30000,
      dest = to
    for (let x = -3; x <= 3; x++)
      for (let z = -3; z <= 3; z++) {
        const j = k + x + width * z
        if (this.distances[j] < best && free[j] && clear(a, points[j].clone().setY(0.52), false, 0.33)) {
          best = this.distances[j]
          dest = points[j]
        }
      }
    return dest
  }
}
