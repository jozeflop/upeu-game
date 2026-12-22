import { Box3, Ray, Vector3 as V } from 'three'
import { Capsule } from 'three/addons/math/Capsule.js'

export const eye = 1.65
export const start = new V(-5, 0, 17)
export const card = new V(17, 1.18, 14)
export const reader = new V(3.4, 1.45, -20.58)
export const supplies = [
  { kind: 'ammo', pos: new V(5, 0, 13) },
  { kind: 'health', pos: new V(16, 0, 8) },
  { kind: 'health', pos: new V(-7, 0, -15) },
  { kind: 'ammo', pos: new V(10, 0, -14) },
] as const
export const openings = [
  [4, 7, false],
  [14, -5, true],
  [-9, 0, false],
  [1, -16, false],
] as const
export const spawns = [
  [-18, 7],
  [15, 17],
  [-19, -17],
  [20, -16],
  [-10, 6],
  [11, 4],
  [2, 12],
]
export const waves = [
  [0, 2],
  [4, 1],
  [8, 2],
  [13, 2],
  [16, 1],
]
export type Kind =
  | 'wall'
  | 'base'
  | 'desk'
  | 'planter'
  | 'pillar'
  | 'gate'
  | 'glass'
  | 'counter'
  | 'bench'
export const solids: { box: Box3; kind: Kind }[] = []
function block(x: number, z: number, w: number, d: number, h = 4, kind: Kind = 'wall', y = 0) {
  const box = new Box3(new V(x - w / 2, y, z - d / 2), new V(x + w / 2, y + h, z + d / 2))
  solids.push({ box, kind })
  return box
}
// Campus perimeter, portería and gate
block(0, 22, 46, 0.5)
for (const s of [-1, 1]) {
  block(s * 23, 0, 0.5, 44)
  block(s * 13, -21, 20, 0.5)
  block(s * 3.4, -21, 0.95, 0.7, 4.4, 'pillar')
}
export const gate = block(0, -21, 6, 0.24, 3.8, 'gate')
// Aula with a glazed north wall and east door
block(-16, 16, 0.35, 12)
block(-8, 10, 16, 0.35, 1, 'base')
block(-8, 10, 16, 0.12, 2, 'glass', 1)
block(-8, 10, 16, 0.35, 1, 'wall', 3)
for (const x of [-15.85, -12, -8, -4, -0.15]) block(x, 10, 0.28, 0.38, 3, 'pillar')
block(0, 12, 0.35, 4)
block(0, 19.5, 0.35, 5)
block(0, 15.5, 0.35, 3, 1.1, 'wall', 2.9)
for (const x of [-13, -10, -7, -2]) for (const z of [13, 19]) block(x, z, 1.45, 0.8, 0.84, 'desk')
// Secretaría
block(8, 9, 0.35, 6)
block(8, 18.5, 0.35, 7)
block(8, 13.5, 0.35, 3, 1, 'wall', 3)
block(11, 6, 6, 0.35)
block(20, 6, 6, 0.35)
block(15.5, 6, 3, 0.35, 1, 'wall', 3)
block(17, 14.25, 4, 1, 1, 'counter')
block(20, 19, 3, 1, 0.85, 'desk')
// Short gallery, planted islands and covered west route
for (const z of [-16, -10, -4, 2, 8]) {
  block(-16, z, 0.65, 0.65, 3.8, 'pillar')
  block(19, z, 0.55, 0.55, 3.8, 'pillar')
}
for (const [x, z, w, d] of [
  [-10, 3, 7, 3],
  [-10, -9, 5, 4],
  [6, -3, 4, 9],
  [16, -11, 5, 3],
  [-19, -5, 3, 1],
  [-20, 5, 4, 1],
]) {
  block(x, z, w, d, 1, 'planter')
  block(x, z, 0.6, 0.6, 4, 'pillar', 1)
}
block(-14, -3, 0.5, 6, 2.6)
block(-15, -14, 5, 0.45, 2.6)
block(11, -15, 4, 0.8, 0.75, 'bench')
block(-4, -6, 3, 0.7, 0.75, 'bench')
export function move(p: V, dx: number, dz: number, r: number, open: boolean) {
  p.x += dx
  p.z += dz
  // Upright capsules on a level floor. Project the closest contact onto XZ.
  const body = new Capsule(new V(p.x, r, p.z), new V(p.x, 1.85 - r, p.z), r)
  for (const { box, kind } of solids) {
    if ((open && kind === 'gate') || !body.intersectsBox(box)) continue
    const x = p.x - Math.max(box.min.x, Math.min(p.x, box.max.x))
    const z = p.z - Math.max(box.min.z, Math.min(p.z, box.max.z))
    const d = Math.hypot(x, z)
    if (d > 0 && d < r) {
      p.x += x * (r / d - 1)
      p.z += z * (r / d - 1)
      body.start.x = body.end.x = p.x
      body.start.z = body.end.z = p.z
    }
  }
}
const hit = new V()
export function obstacle(ray: Ray, open: boolean, margin = 0) {
  let nearest = Infinity
  const expanded = new Box3()
  for (const { box, kind } of solids) {
    if (open && kind === 'gate') continue
    if (ray.intersectBox(margin ? expanded.copy(box).expandByScalar(margin) : box, hit))
      nearest = Math.min(nearest, hit.distanceTo(ray.origin))
  }
  return nearest
}
export function clear(a: V, b: V, open = false, margin = 0) {
  return obstacle(new Ray(a, new V().subVectors(b, a).normalize()), open, margin) > a.distanceTo(b)
}
