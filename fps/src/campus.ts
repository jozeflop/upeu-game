import * as T from 'three'
import { box, bake, glow, group, label } from './mesh'
import { card, reader, solids, supplies } from './map'
import type { Game } from './game'
const teal = '#17505a',
  ivory = '#e4d8b9',
  gold = '#f6a52c'
const lamp = glow('#ffe098')
function palm(root: T.Group, x: number, z: number, h: number) {
  const tree = group(root, x, 0, z)
  box(tree, '#685540', 0, h / 2, 0, 0.36, h, 0.36)
  for (let i = 0; i < 11; i++) {
    const branch = group(tree, 0, h, 0)
    branch.rotation.y = i * 2.4
    branch.rotation.x = (i % 3) * 0.32 - 0.49
    for (let j = 0; j < 4; j++) {
      const leaf = box(
        branch,
        ['#236654', '#447847', '#51965a'][i % 3],
        0,
        0.54 - Math.pow(j - 1.1, 2) * 0.26,
        j * 0.84 + 0.36,
        1.13 - j * 0.208,
        0.108,
        1.16,
      )
      leaf.rotation.x = (j - 1.2) * 0.53
      leaf.rotation.z = i % 2 ? 0.29 : -0.29
    }
  }
}
function floor(root: T.Scene) {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#546766'
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = ['#9b9c8d', '#969c94', '#89938c', '#999e98'][((i * 7) % 5) % 4]
    ctx.fillRect((i % 4) * 128, Math.floor(i / 4) * 128, 126, 126)
  }
  for (let i = 0; i < 4500; i++) {
    ctx.fillStyle = 'rgba(30,45,43,.065)'
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 4, 2)
  }
  const tex = new T.CanvasTexture(c)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.repeat.set(24, 24)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  const m = new T.Mesh(
    new T.PlaneGeometry(96, 96),
    new T.MeshStandardMaterial({ map: tex, roughness: 0.39 }),
  )
  m.rotation.x = -Math.PI / 2
  root.add(m)
}
export function campus(scene: T.Scene) {
  scene.fog = new T.FogExp2('#efb591', 0.022)
  scene.background = new T.Color('#ffc88f')
  const sky = new T.Mesh(
    new T.SphereGeometry(76, 32, 18),
    new T.ShaderMaterial({
      side: T.BackSide,
      vertexShader:
        'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v; void main(){
      vec3 n=normalize(v); float a=smoothstep(.035,.68,n.y);
      vec3 col=mix(vec3(1.,.73,.47),vec3(.16,.48,.61),a);
      float d=distance(n,normalize(vec3(-.45,.24,-1.)));
      gl_FragColor=vec4(col+vec3(1.,.72,.36)*(.06/(.04+d)+1.-smoothstep(.055,.059,d)),1.);
    }`,
    }),
  )
  scene.add(sky)
  scene.add(new T.HemisphereLight(0xfff7e2, 0x89aebe, 1.68))
  const sun = new T.DirectionalLight(0xffd4a4, 2.28)
  sun.position.set(-19, 27, -14)
  scene.add(sun)
  const fixed = group(scene),
    gate = group(scene)
  floor(scene)
  for (const { box: b, kind: k } of solids) {
    const { x, y, z } = b.getCenter(new T.Vector3()),
      size = b.getSize(new T.Vector3())
    const w = size.x,
      d = size.z,
      h = size.y
    if (k === 'glass') {
      box(
        fixed,
        new T.MeshBasicMaterial({
          color: '#92def0',
          transparent: true,
          opacity: 0.11,
          depthWrite: false,
        }),
        x,
        y,
        z,
        w,
        h,
        d,
      )
      for (let i = 0; i < 4; i++) {
        for (const off of [0, 0.22])
          box(
            fixed,
            new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.24 }),
            -14 + i * 4 + off,
            2.61,
            z + 0.09,
            0.059,
            0.57,
            0.016,
          ).rotation.z = -0.56
      }
      continue
    }
    if (k === 'gate') {
      for (let i = -11; i <= 11; i++) box(gate, teal, i * 0.254, 1.86, z, 0.214, 3.72, 0.2)
      for (const a of [0.3, 1.2, 3.5]) box(gate, '#26373c', 0, a, z + 0.09, 6, 0.165, 0.13)
      label(gate, 'CERRADO', 0, 1.79, z + 0.18, 2.67, 0.57, '#8a3027')
      box(gate, gold, 0, 2.57, z + 0.15, 0.41, 0.33, 0.12)
      for (const s of [-1, 1]) box(gate, gold, s * 0.135, 2.82, z + 0.15, 0.063, 0.226, 0.1)
      box(gate, gold, 0, 2.926, z + 0.15, 0.33, 0.059, 0.1)
      continue
    }
    if (k === 'desk' || k === 'counter' || k === 'bench') {
      box(fixed, '#9e603c', x, h - 0.05, z, w, 0.1, d)
      for (const s of [-1, 1]) box(fixed, teal, x + s * (w / 2 - 0.08), h / 2, z, 0.087, h, d * 0.84)
      if (k === 'counter') box(fixed, teal, x, h / 2, z, w, h - 0.1, d * 0.86)
      continue
    }
    if (k === 'planter') {
      box(fixed, ivory, x, y, z, w, h, d)
      box(fixed, teal, x, 0.85, z, w + 0.04, 0.14, d + 0.04)
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4
        box(
          fixed,
          i % 2 ? '#428143' : '#21634c',
          x + Math.cos(a) * w * 0.42,
          1.17,
          z + Math.sin(a) * d * 0.42,
          0.25,
          0.85,
          0.34,
        ).rotation.z = a
      }
      palm(fixed, x, z, 5.5 + Math.cos(z))
      continue
    }
    box(fixed, k === 'base' ? teal : ivory, x, y, z, w, h, d)
    if (b.min.y === 0) {
      box(fixed, teal, x, 0.41, z, w + 0.025, 0.82, d + 0.025)
      box(fixed, gold, x, 0.86, z, w + 0.03, 0.058, d + 0.03)
      if (k === 'wall') box(fixed, teal, x, h, z, w + 0.18, 0.21, d + 0.18)
    }
  }
  for (let i = 0; i < 12; i++) {
    palm(fixed, -25 + i * 4.6, -27 - (i % 3) * 3, 7 + (i % 4))
    palm(fixed, i % 2 ? 26 : -26, i * 4 - 22, 7 + (i % 5))
  }
  for (const [x, z, w, d] of [
    [-8, 16, 16.3, 12.4],
    [15.5, 14, 15.4, 16.4],
    [-19.5, -0.5, 7.7, 41],
    [21, -7, 4.8, 27],
    [0, -20, 12, 3],
  ]) {
    box(fixed, ivory, x, 3.91, z, w, 0.23, d)
    box(fixed, teal, x, 4.16, z, w + 0.4, 0.34, d + 0.35)
    for (let i = 0; i < d - 1; i += 3) box(fixed, lamp, x, 3.76, z - d / 2 + i + 1.5, 2.3, 0.04, 0.13)
    for (let i = 0; i < d; i += 0.56) box(fixed, '#526760', x, 0.006, z - d / 2 + i, w, 0.009, 0.137)
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const x = s * 7
      box(fixed, ivory, x, 6 + i * 0.44, -24, 4.2, 0.33, 4)
      box(fixed, teal, x, 6.23 + i * 0.44, -23, 4.2, 0.12, 2.3)
    }
  box(fixed, ivory, 0, 6, -25, 4.2, 12, 3)
  box(fixed, teal, 0, 12, -25, 4.8, 0.54, 3.8)
  box(fixed, teal, 0, 9.64, -23.4, 3.5, 3.5, 0.2)
  const clock = new T.Mesh(new T.CircleGeometry(1.53, 32), lamp)
  clock.position.set(0, 9.64, -23.28)
  scene.add(clock)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    box(fixed, teal, 1.3 * Math.sin(a), 9.64 + 1.3 * Math.cos(a), -23.24, 0.072, 0.18, 0.04).rotation.z =
      -a
  }
  box(fixed, teal, 0.21, 10.03, -23.2, 0.11, 1, 0.07).rotation.z = -0.49
  box(fixed, teal, -0.53, 9.64, -23.2, 1.18, 0.1, 0.07)
  // Office windows and lit transoms along the north facade
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const x = s * (7.8 + i * 4.2)
      box(fixed, teal, x, 2.16, -20.7, 3.35, 1.76, 0.11)
      for (let j = -1; j <= 1; j++) {
        box(fixed, i % 2 ? '#54717a' : '#ac8a58', x + j * 1.03, 2.14, -20.63, 0.97, 1.46, 0.05)
        box(fixed, lamp, x + j * 1.03, 2.71, -20.588, 0.96, 0.145, 0.03)
      }
      box(fixed, ivory, x, 1.24, -20.61, 3.55, 0.125, 0.35)
      box(fixed, teal, x, 3.14, -20.42, 3.62, 0.14, 0.88)
    }
  label(scene, 'PORTERÍA', 0, 4.15, -18.28, 5.8, 0.87, teal)
  label(scene, 'LECTOR', 3.4, 2.19, -20.56, 1.5, 0.4, '#ffbd31', '#132831')
  const marker = label(scene, 'CARNÉ', 17, 1.84, 14, 1.04, 0.3, '#ffbd31', '#132831')
  label(scene, 'SECRETARÍA  →', -2.37, 2.42, 10.23, 4, 0.69, teal)
  label(scene, 'SECRETARÍA', 7.8, 2.35, 10, 3.64, 0.76, teal, '#fff5dc', -Math.PI / 2)
  label(scene, '←  PATIO   /   PORTERÍA', 15.5, 3.38, 6.22, 5.2, 0.65, teal)
  label(scene, 'AULA 103', 0.23, 3.29, 15.5, 2.72, 0.64, teal, '#fff5dc', Math.PI / 2)
  label(scene, 'Examen suspendido', -15.78, 2.16, 16, 5.9, 1.68, '#214740', '#fff4d8', Math.PI / 2)
  label(scene, '¡IGUAL HAY ASISTENCIA!', -15.77, 1.65, 16, 3.8, 0.36, '#214740', '#ffd262', Math.PI / 2)
  label(scene, 'SOLO PERSONAL AUTORIZADO', 16, 2.37, 21.69, 5, 0.62, teal, '#ffecca', Math.PI)
  box(fixed, teal, reader.x, reader.y, -20.62, 0.52, 0.76, 0.23)
  const light = box(scene, eyes, reader.x, reader.y, -20.49, 0.32, 0.37, 0.035)
  const pass = group(scene, ...(card.toArray() as [number, number, number]))
  box(pass, lamp, 0, 0, 0, 0.48, 0.33, 0.042)
  for (const s of [-1, 1])
    label(pass, 'UPEU', 0, 0.021, 0.023 * s, 0.43, 0.18, teal, '#fff4cb', s < 0 ? Math.PI : 0)
  const items = supplies.map(({ kind, pos }) => {
    const g = group(scene, pos.x, 0.31, pos.z)
    box(g, kind === 'health' ? '#b8372d' : '#50613c', 0, 0, 0, 0.86, 0.57, 0.55, 1)
    for (const s of [-1, 1]) {
      if (kind === 'health') {
        box(g, white, 0, 0, 0.283 * s, 0.35, 0.092, 0.02)
        box(g, white, 0, 0, 0.283 * s, 0.092, 0.35, 0.02)
      } else for (let i = -2; i <= 2; i++) box(g, lamp, i * 0.112, 0, 0.28 * s, 0.069, 0.23, 0.02)
    }
    return g
  })
  const lights = glow('#61ffa0')
  const exit = label(scene, 'SALIDA  ↑', 0, 3.28, -20.79, 4, 0.67, '#075648')
  bake(fixed)
  bake(gate)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 84 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.035
  fixed.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  scene.children.forEach((o) => {
    if (o instanceof T.Mesh && o.geometry instanceof T.PlaneGeometry) o.receiveShadow = true
  })
  return (game: Game) => {
    gate.visible = !game.open
    exit.visible = game.open
    light.material = game.open ? lights : game.countdown < 0 ? eyes : lamp
    marker.visible = pass.visible = !game.hasCard
    marker.rotation.y = Math.atan2(game.p.x - card.x, game.p.z - card.z)
    marker.position.y = 1.84 + 0.036 * Math.sin(game.age * 3)
    pass.rotation.y = game.age * 1.8
    items.forEach((g, i) => (g.visible = !game.taken.has(i)))
    sky.position.copy(game.p)
  }
}
const eyes = glow('#ff4130'),
  white = glow('#ffffff')
