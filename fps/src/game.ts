import { Box3, Ray, Sphere, Vector3 as V } from 'three'
import {
  start,
  card,
  reader,
  eye,
  clear,
  move,
  obstacle,
  openings,
  supplies,
  spawns,
  waves,
} from './map'
import { Navigation } from './navigation'

export const guns = [
  { name: 'AK-47', alias: 'Clásico', capacity: 30, reserve: 90, damage: 30, delay: 0.11, time: 2.1 },
  { name: 'Mini Uzi', alias: 'Avispa', capacity: 32, reserve: 128, damage: 17, delay: 0.065, time: 1.6 },
]
export const step = 1 / 120
export type Cue =
  | 'shot'
  | 'hit'
  | 'hurt'
  | 'reload'
  | 'step'
  | 'toxic'
  | 'punch'
  | 'scan'
  | 'open'
  | 'pickup'
  | 'pop'
  | 'gas'
  | 'swap'
export class Enemy {
  hp = 90
  wind = 0
  cooldown = 0.6
  flash = 0
  stride = 0
  yaw = 0
  constructor(
    public p: V,
    public toxic: boolean,
  ) {}
}
export type Input = { keys: Set<string>; aim: boolean; fire: boolean }
export const idle = (): Input => ({ keys: new Set(), aim: false, fire: false })
export type Ball = { p: V; v: V }
export type Cloud = { p: V; life: number }
export const high = (p: V, h = eye) => p.clone().setY(h)
export class Game {
  p = start.clone()
  yaw = 0
  pitch = 0
  kick = 0
  heat = 0
  hp = 100
  age = 0
  kills = 0
  saves = 0
  slot = 0
  ammo = guns.map((g) => ({ mag: g.capacity, stock: g.reserve }))
  cooldown = 0
  loading = 0
  swapping = 0
  hurt = 0
  confirm = 0
  flash = 0
  stride = 0
  running = false
  aiming = false
  moving = false
  taken = new Set<number>()
  mode: 'menu' | 'play' | 'pause' | 'won' | 'lost' = 'menu'
  hasCard = false
  countdown = -1
  wave = 0
  pending = 0
  spawned = 0
  message = ''
  notice = 0
  enemies: Enemy[] = openings.map(([x, z, t]) => new Enemy(new V(x, 0, z), t))
  balls: Ball[] = []
  clouds: Cloud[] = []
  nav = new Navigation()
  cue: (cue: Cue, p?: V) => void = () => {}
  get open() {
    return this.countdown === 0
  }
  get score() {
    return this.kills * 10 + this.saves * 5
  }
  get gun() {
    return guns[this.slot]
  }
  get rounds() {
    return this.ammo[this.slot]
  }
  get direction() {
    const pitch = this.pitch + this.kick
    return new V(
      Math.sin(this.yaw) * Math.cos(pitch),
      Math.sin(pitch),
      -Math.cos(this.yaw) * Math.cos(pitch),
    )
  }
  get target() {
    return !this.hasCard ? card : this.countdown < 0 ? reader : new V(0, 1.4, -21)
  }
  get objective() {
    if (!this.hasCard) return 'Recoge el carné en Secretaría'
    if (this.countdown < 0) return 'Activa el lector en Portería'
    return this.open ? '¡Cruza el portón!' : 'Resiste · ' + Math.ceil(this.countdown) + ' s'
  }
  say(msg: string) {
    this.message = msg
    this.notice = 2.4
  }
  get prompt() {
    const origin = high(this.p)
    for (const item of [card, reader]) {
      if (item === card && this.hasCard) continue
      if (
        origin.distanceTo(item) >= 2 ||
        this.direction.dot(item.clone().sub(origin).normalize()) < 0.88 ||
        !clear(origin, item, this.open)
      )
        continue
      if (item === card) return 'E · Recoger carné'
      if (!this.hasCard) return 'Falta el carné de Secretaría'
      if (this.countdown < 0) return 'E · Registrar asistencia'
    }
    return ''
  }
  use() {
    if (this.mode !== 'play' || !this.prompt.startsWith('E')) return
    if (!this.hasCard) {
      this.hasCard = true
      this.cue('pickup')
      this.say('Carné de emergencia obtenido')
    } else if (this.countdown < 0) {
      this.countdown = 20
      this.cue('scan')
      this.say('Asistencia registrada')
    }
  }
  equip(slot: number) {
    if (slot === this.slot || this.mode !== 'play') return
    this.loading = 0
    this.slot = slot
    this.swapping = 0.35
    this.cue('swap')
  }
  reload() {
    if (
      this.mode === 'play' &&
      !this.loading &&
      !this.swapping &&
      this.rounds.stock &&
      this.rounds.mag < this.gun.capacity
    ) {
      this.loading = this.gun.time
      this.cue('reload')
    }
  }
  shoot() {
    if (this.mode !== 'play' || this.loading || this.cooldown > 0 || this.swapping || !this.rounds.mag)
      return
    this.rounds.mag--
    this.cooldown = this.gun.delay
    this.flash = 0.065
    const ray = new Ray(high(this.p), this.direction)
    let distance = obstacle(ray, this.open)
    if (ray.direction.y < 0) distance = Math.min(distance, -eye / ray.direction.y)
    let victim: Enemy | Ball | undefined
    const hit = new V()
    for (const enemy of this.enemies) {
      const bounds = new Box3().setFromCenterAndSize(high(enemy.p, 0.96), new V(0.74, 1.92, 0.65))
      if (ray.intersectBox(bounds, hit) && ray.origin.distanceTo(hit) < distance) {
        distance = ray.origin.distanceTo(hit)
        victim = enemy
      }
    }
    for (const ball of this.balls) {
      if (ray.intersectSphere(new Sphere(ball.p, 0.32), hit) && ray.origin.distanceTo(hit) < distance) {
        distance = ray.origin.distanceTo(hit)
        victim = ball
      }
    }
    this.cue('shot', distance < 80 ? ray.at(distance, new V()) : undefined)
    if (victim) {
      this.confirm = 0.14
      if (victim instanceof Enemy) {
        victim.hp -= this.gun.damage
        victim.flash = 0.14
        this.cue('hit', hit.copy(victim.p).setY(1.4))
        if (victim.hp <= 0) {
          this.enemies.splice(this.enemies.indexOf(victim), 1)
          this.kills++
        }
      } else {
        this.balls.splice(this.balls.indexOf(victim), 1)
        this.saves++
        this.cue('pop', victim.p)
      }
    }
    this.heat = Math.min(1, this.heat + 0.18)
    const factor = this.aiming ? 0.55 : 1
    this.kick = Math.min(0.12, this.kick + (this.slot ? 0.013 : 0.027) * factor)
    this.yaw += (Math.random() - 0.5) * (this.slot ? 0.073 : 0.025) * this.heat * factor
  }
  damage(amount: number) {
    if (!this.hurt) this.cue('hurt')
    this.hp = Math.max(0, this.hp - amount)
    this.hurt = 0.36
  }
  private updateWave(dt: number) {
    if (this.countdown <= 0) return
    this.countdown = this.countdown <= dt + 1e-9 ? 0 : this.countdown - dt
    if (this.open) {
      this.pending = 0
      this.say('Portón abierto · ¡Corre!')
      this.cue('open')
      return
    }
    if (this.wave < waves.length && 20 - this.countdown >= waves[this.wave][0])
      this.pending += waves[this.wave++][1]
    if (!this.pending || this.enemies.length >= 6) return
    const origin = high(this.p)
    for (const [x, z] of spawns) {
      const p = new V(x, 0, z)
      if (p.distanceTo(this.p) < 9 || this.enemies.some((e) => e.p.distanceTo(p) < 2)) continue
      if (this.direction.dot(p.clone().sub(this.p).normalize()) > -0.15 && clear(origin, high(p), false))
        continue
      this.enemies.push(new Enemy(p, ++this.spawned % 3 === 0))
      this.pending--
      break
    }
  }
  private updateEnemy(e: Enemy, dt: number) {
    e.flash = Math.max(0, e.flash - dt)
    e.cooldown -= dt
    const range = e.p.distanceTo(this.p),
      from = high(e.p, 1.46),
      to = high(this.p, 1.25)
    const visible = clear(from, to, this.open)
    if (this.countdown < 0 && !e.wind) {
      if (range > 21 || (this.age < 4 && this.p.distanceTo(start) < 0.5)) return
      if (e.p.z < 5 && this.p.z > 10 && this.p.x < 0 && this.age < 16 && !visible) return
    }
    e.yaw = Math.atan2(this.p.x - e.p.x, this.p.z - e.p.z)
    if (e.wind) {
      e.wind = Math.max(0, e.wind - dt)
      if (!e.wind) {
        if (e.toxic) {
          this.balls.push({ p: from, v: to.sub(from).normalize().multiplyScalar(6.3) })
        } else if (range < 1.85 && visible) this.damage(10)
        e.cooldown = e.toxic ? 3.8 : 1.2
      }
      return
    }
    if (visible && range < (e.toxic ? 17 : 1.45)) {
      if (e.cooldown <= 0) {
        e.wind = e.toxic ? 1.08 : 0.46
        this.cue(e.toxic ? 'toxic' : 'punch')
      }
      if (range > (e.toxic ? 4 : 0.85) || e.wind) return
    }
    const dest = this.nav.steer(e.p, this.p)
    const dir = dest.clone().sub(e.p).normalize()
    if (range < (e.toxic ? 4 : 0.85)) dir.negate()
    e.yaw = Math.atan2(dir.x, dir.z)
    for (const other of this.enemies) {
      const d = e.p.distanceTo(other.p)
      if (d > 0 && d < 0.9) dir.addScaledVector(e.p.clone().sub(other.p), ((0.9 - d) * 2) / d)
    }
    const speed = (e.toxic ? 1.45 : 1.95) * dt
    dir.clampLength(0, 1).multiplyScalar(speed)
    move(e.p, dir.x, dir.z, 0.33, this.open)
    e.stride += speed * 5
  }
  private hazards(dt: number) {
    this.balls = this.balls.filter((ball) => {
      const old = ball.p.clone(),
        dir = ball.v.clone().normalize()
      const ray = new Ray(old, dir)
      const d = Math.min(obstacle(ray, this.open, 0.23), dir.y < 0 ? (0.23 - old.y) / dir.y : Infinity)
      const travel = ball.v.length() * dt
      ball.p.addScaledVector(dir, Math.min(d, travel))
      const touch = ball.p.distanceTo(high(this.p, Math.min(1.6, Math.max(0.3, ball.p.y)))) < 0.61
      if (d > travel && !touch) return true
      this.clouds.push({ p: ball.p.clone(), life: 4 })
      this.cue('gas', ball.p)
      return false
    })
    this.clouds = this.clouds.filter((c) => {
      if (Math.hypot(this.p.x - c.p.x, this.p.z - c.p.z) < 2 && clear(c.p, high(this.p, 1), this.open))
        this.damage(6 * dt)
      c.life -= dt
      return c.life > 1e-8
    })
  }
  tick(input: Input, dt = step) {
    if (this.mode !== 'play') return
    this.age += dt
    for (const k of ['cooldown', 'swapping', 'notice', 'flash', 'hurt', 'confirm'] as const)
      this[k] = Math.max(0, this[k] - dt)
    this.heat = Math.max(0, this.heat - dt)
    this.kick *= Math.exp(-10 * dt)
    const held = (key: string) => Number(input.keys.has(key))
    const x = held('KeyD') - held('KeyA'),
      z = held('KeyW') - held('KeyS')
    this.moving = !!(x || z)
    this.aiming = input.aim && !this.loading
    this.running =
      this.moving && !this.aiming && !input.fire && !!(held('ShiftLeft') || held('ShiftRight'))
    const speed = ((this.running ? 5.6 : this.aiming ? 2 : 3.45) * dt) / Math.max(1, Math.hypot(x, z))
    const co = Math.cos(this.yaw),
      si = Math.sin(this.yaw)
    move(this.p, (x * co + z * si) * speed, (x * si - z * co) * speed, 0.35, this.open)
    if (this.moving) {
      this.stride += speed * 2.25
      if (this.stride % Math.PI < speed * 2.25) this.cue('step')
    }
    if (this.loading) {
      this.loading = this.loading <= dt + 1e-9 ? 0 : this.loading - dt
      if (!this.loading) {
        const n = Math.min(this.gun.capacity - this.rounds.mag, this.rounds.stock)
        this.rounds.mag += n
        this.rounds.stock -= n
        this.cue('swap')
      }
    }
    if (input.fire) this.shoot()
    supplies.forEach(({ kind, pos }, i) => {
      if (
        this.taken.has(i) ||
        pos.distanceTo(this.p) > 1.4 ||
        !clear(high(this.p, 0.5), high(pos, 0.5), this.open)
      )
        return
      if (kind === 'health') {
        if (this.hp >= 100 || this.hp <= 0) return
        this.hp = Math.min(100, this.hp + 40)
        this.say('Botiquín · +40 de salud')
      } else {
        this.ammo.forEach((a) => (a.stock += 32))
        this.say('Munición · +32 por arma')
      }
      this.taken.add(i)
      this.cue('pickup')
    })
    this.updateWave(dt)
    for (const e of this.enemies) this.updateEnemy(e, dt)
    this.hazards(dt)
    if (this.hp <= 0) this.mode = 'lost'
    else if (this.open && this.p.z < -21.22 && Math.abs(this.p.x) < 3) this.mode = 'won'
  }
}
