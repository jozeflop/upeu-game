import { Group, Vector3 as V, Object3D } from 'three'
import { box, group, bake, glow } from './mesh'
import type { Enemy, Game } from './game'
const iron = '#24323b',
  steel = '#506371',
  black = '#131f26',
  wood = '#ae4822',
  gold = '#ffad19'
const olive = '#687144',
  skin = '#c57947',
  boot = '#352822'
const ember = glow('#ffda63'),
  acid = glow('#bdff34'),
  eyes = glow('#ff5623')

export function weapon(root: Group, uzi: boolean) {
  const g = group(root),
    metal = group(g)
  const muzzle = group(g, 0, 0, uzi ? -0.44 : -0.79)
  const grip = group(g, 0, -0.108, 0)
  const support = group(g, -0.018, -0.066, uzi ? -0.204 : -0.415)
  const mag = group(g, 0, -0.068, uzi ? 0 : -0.188)
  box(metal, iron, 0, 0, -0.087, 0.097, 0.133, uzi ? 0.35 : 0.45, 1)
  box(metal, steel, 0, 0.064, -0.08, 0.085, 0.03, uzi ? 0.32 : 0.43, 1)
  box(metal, black, 0, -0.116, 0.015, 0.065, 0.2, 0.085, 1).rotation.x = -0.18
  box(metal, uzi ? iron : wood, 0, -0.033, uzi ? 0.21 : 0.29, 0.085, 0.127, uzi ? 0.24 : 0.36, 1)
  box(metal, black, 0, -0.046, uzi ? 0.34 : 0.48, 0.094, 0.16, 0.027)
  box(metal, black, 0, 0, uzi ? -0.337 : -0.55, 0.045, 0.045, uzi ? 0.2 : 0.48, 1)
  box(metal, uzi ? iron : wood, 0, -0.006, support.position.z, 0.104, 0.117, uzi ? 0.13 : 0.25, 1)
  if (!uzi) box(metal, steel, 0, 0.047, -0.49, 0.045, 0.047, 0.29)
  for (let i = 0; i < 6; i++)
    box(
      metal,
      uzi ? black : '#6a301e',
      0,
      -0.015,
      support.position.z + i * 0.018 - 0.042,
      0.106,
      0.078,
      0.006,
    )
  for (const s of [-1, 1]) {
    box(metal, black, s * 0.035, 0.097, 0.03, 0.017, 0.055, 0.05)
    box(metal, steel, s * 0.052, 0.015, -0.062, 0.012, 0.028, 0.13)
    box(metal, gold, s * 0.059, 0.014, -0.055, 0.002, 0.018, 0.028)
  }
  box(metal, iron, 0, 0.047, muzzle.position.z + 0.06, 0.035, 0.126, 0.033)
  box(metal, ember, 0, 0.114, muzzle.position.z + 0.06, 0.011, 0.017, 0.012)
  box(mag, black, 0, -0.095, 0, 0.069, 0.2, uzi ? 0.067 : 0.113, 1)
  box(mag, iron, 0, -0.208, uzi ? 0 : -0.022, 0.073, 0.115, uzi ? 0.07 : 0.118, 1).rotation.x = uzi
    ? 0
    : 0.35
  for (let i = -1; i <= 1; i++) box(mag, steel, 0, -0.094, 0.026 * i, 0.071, 0.163, 0.006)
  bake(metal)
  bake(mag)
  const flash = box(muzzle, ember, 0, 0, -0.072, 0.116, 0.115, 0.23, 2)
  flash.visible = false
  return { g, grip, support, mag, muzzle, flash }
}
const up = new V(0, 1, 0)
function segment(parent: Group, c: string, width: number) {
  const m = box(parent, c, 0, 0, 0, width, 1, width, 1)
  return (a: V, b: V) => {
    m.position.lerpVectors(a, b, 0.5)
    m.scale.y = a.distanceTo(b) + 0.025
    m.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize())
  }
}
function arm(parent: Group, s: number, infected = false, toxic = false) {
  const shirt = toxic ? '#918236' : infected ? '#487185' : olive
  const flesh = infected ? '#80a771' : skin
  const sleeve = segment(parent, shirt, 0.162),
    fore = segment(parent, flesh, 0.119)
  const cuff = segment(parent, infected ? '#34434a' : '#414e32', 0.168)
  const band = segment(parent, s < 0 && !infected ? gold : black, 0.131)
  const hand = group(parent)
  box(hand, infected ? flesh : iron, 0, 0, 0, 0.132, 0.134, 0.125, 1)
  for (let i = 0; i < 4; i++)
    box(
      hand,
      infected ? '#a8bc81' : '#394744',
      s * 0.045,
      0.052 - i * 0.034,
      0.031,
      0.074,
      0.029,
      0.102,
      1,
    )
  box(hand, flesh, -s * 0.055, 0.043, -0.02, 0.048, 0.063, 0.1, 1)
  bake(hand)
  return (shoulder: V, elbow: V, wrist: V) => {
    sleeve(shoulder, elbow)
    fore(elbow, wrist)
    cuff(elbow.clone().lerp(shoulder, 0.145), elbow)
    band(wrist.clone().lerp(elbow, 0.18), wrist.clone().lerp(elbow, 0.32))
    hand.position.copy(wrist)
  }
}
function local(node: Object3D, parent: Group) {
  return parent.worldToLocal(node.getWorldPosition(new V()))
}
export function figure(root: Object3D, type: 'jared' | 'chaser' | 'toxic') {
  const ill = type !== 'jared',
    toxic = type === 'toxic'
  const g = group(root),
    torso = group(g, 0, 0.91),
    body = group(torso)
  const flesh = ill ? (toxic ? '#91ae48' : '#84a777') : skin
  const cloth = ill ? (toxic ? '#978534' : '#46778d') : olive
  const pants = ill ? '#354551' : '#404933'
  box(body, cloth, 0, 0.32, 0, toxic ? 0.61 : 0.49, 0.65, 0.32, 1)
  box(body, boot, 0, 0.021, 0, 0.48, 0.091, 0.35, 1)
  box(body, gold, 0, 0.02, 0.18, 0.099, 0.062, 0.018)
  box(body, flesh, 0, 0.698, 0, 0.19, 0.19, 0.19, 1)
  const head = group(body, 0, 0.87, 0.029)
  box(head, flesh, 0, 0, 0, 0.356, 0.417, 0.342, 1)
  box(head, '#301f1d', 0, 0.086, -0.076, 0.374, 0.296, 0.264, 1)
  box(head, flesh, 0, -0.044, 0.185, 0.063, 0.082, 0.055, 1)
  box(head, ill ? '#482223' : '#593124', 0, -0.125, 0.17, 0.14, ill ? 0.069 : 0.014, 0.013)
  for (const s of [-1, 1]) {
    box(head, flesh, s * 0.181, -0.022, 0, 0.05, 0.092, 0.07, 1)
    box(head, ill ? (toxic ? acid : eyes) : '#fff2cf', s * 0.081, 0.014, 0.171, 0.081, 0.046, 0.016, 1)
    if (!ill) box(head, black, s * 0.075, 0.015, 0.184, 0.032, 0.042, 0.012)
    box(head, black, s * 0.082, 0.052, 0.179, 0.12, 0.029, 0.027, 1).rotation.z = s * 0.22
    box(body, ill ? '#4a2926' : black, s * 0.142, 0.42, 0.16, 0.049, 0.45, 0.034, 1).rotation.z =
      -s * 0.13
  }
  if (!ill) {
    box(head, olive, 0, 0.19, 0, 0.411, 0.205, 0.411, 1)
    box(head, '#465326', 0, 0.128, 0.191, 0.411, 0.054, 0.234, 1)
    box(head, gold, 0, 0.202, 0.209, 0.065, 0.063, 0.014).rotation.z = 0.78
    for (let i = 0; i < 6; i++)
      box(
        head,
        i % 2 ? '#444824' : '#929051',
        -0.15 + i * 0.062,
        0.238 - (i % 3) * 0.03,
        0.205,
        0.066,
        0.04,
        0.009,
      ).rotation.z = i
    box(body, '#273d38', 0, 0.34, -0.226, 0.49, 0.61, 0.26, 1)
    box(body, '#425246', 0, 0.268, -0.35, 0.377, 0.32, 0.11, 1)
    for (const s of [-1, 1])
      box(body, '#1b706f', s * 0.061, 0.499, 0.185, 0.026, 0.297, 0.02).rotation.z = -s * 0.39
    box(body, '#fff0cf', 0, 0.31, 0.198, 0.118, 0.147, 0.02)
    box(body, gold, 0, 0.351, 0.214, 0.097, 0.036, 0.013)
  } else {
    for (let i = 0; i < 5; i++)
      box(body, '#6b3428', -0.19 + i * 0.067, 0.17 + i * 0.047, 0.169, 0.134, 0.04, 0.02).rotation.z =
        0.55
    if (toxic) for (const s of [-1, 1]) box(body, '#54652b', s * 0.273, 0.59, -0.13, 0.28, 0.31, 0.36, 2)
  }
  bake(body)
  const charge = box(torso, acid, 0, 0.57, 0.204, 0.18, 0.164, 0.117, 2)
  charge.visible = toxic
  const legs = [-1, 1].map((s) => {
    const hip = group(g, 0.128 * s, 0.91, 0),
      knee = group(hip, 0, -0.41)
    box(hip, pants, 0, -0.21, 0, 0.208, 0.456, 0.27, 1)
    box(hip, cloth, s * 0.091, -0.243, 0, 0.06, 0.192, 0.211, 1)
    box(knee, pants, 0, -0.184, 0, 0.177, 0.39, 0.208, 1)
    box(knee, boot, 0, -0.387, 0.056, 0.199, 0.22, 0.322, 1)
    box(knee, black, 0, -0.475, 0.065, 0.207, 0.051, 0.33, 1)
    return { hip, knee, s, pose: arm(torso, s, ill, toxic) }
  })
  const weapons = ill ? [] : [weapon(torso, false), weapon(torso, true)]
  function pose(t: number, slot = 0, e?: Enemy) {
    const wave = e ? Math.sin(e.stride) : Math.sin(t * 2) * Math.pow(Math.max(0, Math.cos(t)), 6)
    const alert = e ? Number(!!e.wind) : 0.5 + 0.5 * Math.sin(t * 1.4)
    torso.position.y = 0.91 + 0.012 * Math.sin(t * 3)
    torso.rotation.x = ill ? 0.19 - alert * 0.32 : 0.04 * alert
    charge.scale.setScalar(0.13 + alert * 0.19 + 0.024 * Math.sin(t * 12))
    for (const { s, hip, knee, pose } of legs) {
      hip.rotation.x = s * wave * (ill ? 0.53 : 0.21)
      hip.rotation.z = s * 0.081
      knee.rotation.x = Math.max(0, -s * wave) * 0.55
      if (e)
        pose(
          new V(0.26 * s, 0.53, 0),
          new V(0.34 * s, 0.25 + alert * 0.3, 0.23 + s * wave * 0.16),
          new V(0.23 * s, 0.34 + alert * 0.46, 0.53 + s * wave * 0.21),
        )
    }
    if (!ill) {
      weapons.forEach((w, i) => (w.g.visible = i === slot))
      const w = weapons[slot]
      w.g.rotation.set(0.29 - alert * 0.25, Math.PI + 0.86, 0.03, 'YXZ')
      w.g.position.set(-0.153, 0.35 + alert * 0.13, 0.27)
      for (const { s, pose } of legs)
        pose(
          new V(0.255 * s, 0.54, 0),
          new V(0.35 * s, 0.2 + alert * 0.085, 0.14),
          local(s < 0 ? w.grip : w.support, torso),
        )
    }
  }
  return { g, pose }
}
export function hands(root: Group) {
  const arms = [arm(root, -1), arm(root, 1)]
  const guns = [weapon(root, false), weapon(root, true)]
  let aim = 0
  return (game: Game, dt: number, reduced: boolean) => {
    guns.forEach((w, i) => (w.g.visible = i === game.slot))
    const w = guns[game.slot]
    const reload = Math.sin((Math.PI * game.loading) / game.gun.time),
      swap = game.swapping / 0.35
    const bounce = game.moving && !reduced ? (game.running ? 0.03 : 0.012) : 0
    aim += (Number(game.aiming) - aim) * Math.min(1, dt * 16)
    const x = 0.225 * (1 - aim) + Math.sin(game.stride) * bounce
    const y = -0.208 + 0.073 * aim + Math.cos(game.stride * 2) * bounce
    w.g.position.set(x, y - reload * 0.065 - swap * 0.27, -0.46 + game.flash * 0.68)
    w.g.rotation.set(
      game.flash * 1.4 + reload * 0.44 - (game.running ? 0.28 : 0),
      0.085 * (1 - aim) + reload * 0.36,
      -0.06 - reload * 0.66,
    )
    w.flash.visible = game.flash > 0.026
    w.mag.position.y = -0.068 - reload * 0.19
    arms[1](new V(0.29, -0.36, 0.09), new V(0.34, -0.4, -0.15), local(w.grip, root))
    arms[0](
      new V(-0.23, -0.37, 0.12),
      new V(-0.21, -0.434, -0.365),
      local(w.support, root).lerp(local(w.mag, root), reload),
    )
  }
}
