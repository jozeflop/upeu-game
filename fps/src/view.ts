import * as T from 'three'
import { campus } from './campus'
import { box, glow, group } from './mesh'
import { figure, hands } from './models'
import { high, type Game, type Cue } from './game'
import { clear } from './map'

export function createView(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.autoClear = false
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new T.Scene(),
    overlay = new T.Scene()
  const camera = new T.PerspectiveCamera(70, 1, 0.045, 100),
    close = new T.PerspectiveCamera(62, 1, 0.015, 5)
  const updateCampus = campus(scene)
  const jared = figure(scene, 'jared')
  jared.g.position.set(-4, 0, 0)
  const fill = new T.DirectionalLight(0xffdb96, 2)
  fill.position.set(6, 3, 4)
  scene.add(fill)
  overlay.add(new T.HemisphereLight(0xffeac5, 0x96a8ba, 2.35), fill.clone())
  const animate = hands(group(overlay))
  function shadow(parent: T.Object3D) {
    const m = new T.Mesh(
      new T.CircleGeometry(1, 20),
      new T.MeshBasicMaterial({ color: 0x0c282b, transparent: true, opacity: 0.43 }),
    )
    m.rotation.x = -Math.PI / 2
    m.scale.set(0.56, 0.34, 1)
    m.position.y = 0.018
    parent.add(m)
  }
  shadow(jared.g)
  const pool = Array.from({ length: 6 }, () => [figure(scene, 'chaser'), figure(scene, 'toxic')])
  const tint = glow('#fff4a4')
  const flashes = pool.map((pair) => {
    pair.forEach((f) => shadow(f.g))
    return box(scene, tint, 0, 0, 0, 0.29, 0.25, 0.22, 2)
  })
  const acid = glow('#caff30'),
    core = glow('#70cb0e')
  const balls = Array.from({ length: 12 }, () => {
    const g = group(scene)
    box(g, acid, 0, 0, 0, 0.59, 0.59, 0.59, 2)
    for (let i = 0; i < 6; i++)
      box(g, core, Math.cos(i) * 0.25, Math.sin(i) * 0.25, 0, 0.21, 0.21, 0.21, 2)
    return g
  })
  const mist = new T.MeshBasicMaterial({
    color: '#94ef21',
    transparent: true,
    opacity: 0.23,
    depthWrite: false,
  })
  const clouds = Array.from({ length: 12 }, () => {
    const g = group(scene)
    box(g, mist, 0, 0.12, 0, 4, 0.32, 4, 2)
    for (let i = 0; i < 13; i++)
      box(g, i % 3 ? mist : acid, Math.sin(i * 7) * 1.37, 0, Math.cos(i * 7) * 1.37, 1, 1, 1, 2)
    return g
  })
  const sparks = Array.from({ length: 36 }, () => ({
    m: box(scene, tint, 0, 0, 0, 0.043, 0.043, 0.04),
    v: new T.Vector3(),
    life: 0,
  }))
  let index = 0
  function effect(cue: Cue, p?: T.Vector3) {
    if (!p) return
    for (let i = 0; i < 6; i++) {
      const a = sparks[index++ % sparks.length]
      a.m.material = cue === 'pop' || cue === 'gas' ? acid : tint
      a.m.position.copy(p)
      a.v.set(Math.random() - 0.5, Math.random(), Math.random() - 0.5).multiplyScalar(3)
      a.life = 0.2
    }
  }
  function resize(q: number) {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5) * q)
    renderer.setSize(innerWidth, innerHeight, false)
    close.aspect = camera.aspect = innerWidth / innerHeight
    close.updateProjectionMatrix()
  }
  let t = 0
  function draw(game: Game, delta: number, angle: number, choice: number, reduced: boolean) {
    const menu = game.mode === 'menu'
    const dt = menu || game.mode === 'play' ? delta : 0
    t += dt
    updateCampus(game)
    jared.g.visible = fill.visible = menu
    camera.setViewOffset(
      innerWidth,
      innerHeight,
      menu ? -innerWidth * 0.212 : 0,
      0,
      innerWidth,
      innerHeight,
    )
    if (menu) {
      jared.pose(t, choice)
      jared.g.rotation.y = angle
      camera.fov = 43
      camera.position.set(-5.8, 1.26, 3.6)
      camera.lookAt(-4, 0.85, 0)
    } else {
      camera.fov = game.aiming ? 54 : 70
      camera.position.copy(high(game.p))
      if (game.moving && !reduced) camera.position.y += 0.014 * Math.sin(game.stride * 2)
      camera.rotation.set(game.pitch + game.kick, -game.yaw, 0, 'YXZ')
      animate(game, dt, reduced)
    }
    camera.updateProjectionMatrix()
    pool.forEach((pair, i) => {
      const e = game.enemies[i]
      pair.forEach((f, k) => {
        f.g.visible = !menu && !!e && Number(e.toxic) === k
        if (!f.g.visible) return
        f.g.position.copy(e.p)
        f.g.rotation.y = e.yaw
        f.g.rotation.x = e.flash * 1.25
        f.pose(game.age, 0, e)
      })
      const m = flashes[i]
      m.visible = !menu && !!e && e.flash > 0.085
      if (m.visible) m.position.copy(high(e.p, 1.37)).lerp(camera.position, 0.05)
    })
    balls.forEach((m, i) => {
      const b = game.balls[i]
      m.visible = !!b && !menu
      if (b) {
        m.position.copy(b.p)
        m.rotation.x = t * 6
      }
    })
    clouds.forEach((m, i) => {
      const c = game.clouds[i]
      m.visible = !!c && !menu
      if (!c) return
      m.position.copy(c.p).setY(0)
      m.scale.y = Math.min(c.life * 2, 1)
      m.children.forEach((part, j) => {
        if (!j) return
        part.position.y = 0.22 + ((j * 0.63 + t * 0.86) % 1.4)
        part.scale.setScalar(j % 3 ? 0.86 : 0.095)
        part.visible = clear(c.p, part.position.clone().add(m.position), game.open)
      })
    })
    for (const a of sparks) {
      a.life -= dt
      a.m.visible = a.life > 0 && !menu
      if (a.m.visible) a.m.position.addScaledVector(a.v, dt)
    }
    renderer.clear()
    renderer.render(scene, camera)
    if (!menu) {
      renderer.clearDepth()
      renderer.render(overlay, close)
    }
  }
  return {
    draw,
    resize,
    effect,
    reset() {
      sparks.forEach((s) => (s.life = 0))
    },
  }
}
