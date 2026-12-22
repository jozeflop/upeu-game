import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const cube = new T.BoxGeometry(),
  bevel = new RoundedBoxGeometry(1, 1, 1, 1, 0.13)
const sphere = new T.SphereGeometry(0.5, 10, 7)
const materials = new Map<string, T.MeshStandardMaterial>()
export function paint(color: string) {
  if (!materials.has(color))
    materials.set(color, new T.MeshStandardMaterial({ color, roughness: 0.79, flatShading: true }))
  return materials.get(color)!
}
export function group(root: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  root.add(g)
  g.position.set(x, y, z)
  return g
}
export function box(
  root: T.Object3D,
  c: string | T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  shape = 0,
) {
  const m = new T.Mesh([cube, bevel, sphere][shape], typeof c === 'string' ? paint(c) : c)
  m.position.set(x, y, z)
  m.scale.set(w, h, d)
  root.add(m)
  return m
}
export const glow = (color: string) => new T.MeshBasicMaterial({ color })
export function label(
  root: T.Object3D,
  text: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  bg = '#123d42',
  fg = '#fff4cb',
  angle = 0,
) {
  const cv = document.createElement('canvas')
  cv.width = 768
  cv.height = Math.round((768 * h) / w)
  const ctx = cv.getContext('2d')!
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 768, cv.height)
  ctx.fillStyle = fg
  ctx.font = 'bold ' + Math.floor(cv.height * 0.63) + 'px Arial'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 384, cv.height * 0.53, 714)
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex }))
  root.add(m)
  m.position.set(x, y, z)
  m.rotation.y = angle
  return m
}
// Bake fixed pieces in local space, keeping joints and dynamic meshes separate.
const baked = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true })
export function bake(root: T.Group) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert()
  const parts: T.BufferGeometry[] = []
  const old: T.Mesh[] = []
  root.traverse((m) => {
    if (
      !(m instanceof T.Mesh) ||
      !(m.material instanceof T.MeshStandardMaterial) ||
      m.material === baked
    )
      return
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld))
    const colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) m.material.color.toArray(colors, i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    parts.push(g)
    old.push(m)
  })
  if (!parts.length) return
  old.forEach((m) => m.removeFromParent())
  const merged = mergeGeometries(parts)
  root.add(new T.Mesh(merged, baked))
  parts.forEach((g) => g.dispose())
}
