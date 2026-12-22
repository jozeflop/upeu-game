import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 as V } from 'three'
import { Game, Enemy, idle, step, high } from '../src/game'
import { card, reader, solids, move } from '../src/map'
function fresh() {
  const g = new Game()
  g.mode = 'play'
  g.enemies = []
  return g
}
function advance(g: Game, seconds: number, input = idle()) {
  for (let i = 0; i < Math.round(seconds / step); i++) g.tick(input)
}
function aim(g: Game, p: V) {
  const d = p.clone().sub(high(g.p)).normalize()
  g.yaw = Math.atan2(d.x, -d.z)
  g.pitch = Math.asin(d.y)
  g.kick = 0
}
test('Diagonal, carrera, giro y retroceso en el plano', () => {
  const g = fresh(),
    input = idle()
  input.keys.add('KeyW')
  input.keys.add('KeyD')
  const p = g.p.clone()
  g.pitch = 1.25
  advance(g, 0.3, input)
  assert.ok(Math.abs(p.distanceTo(g.p) - 3.45 * 0.3) < 1e-6)
  assert.equal(g.p.y, 0)
  input.keys.delete('KeyD')
  input.keys.add('ShiftLeft')
  const z = g.p.z
  g.yaw = Math.PI
  advance(g, 0.1, input)
  assert.ok(g.p.z > z + 0.55)
  input.keys.delete('KeyW')
  input.keys.add('KeyS')
  advance(g, 0.1, input)
  assert.ok(Math.abs(g.p.z - z) < 1e-6)
})
test('Recarga parcial, cambio y cadencia sin munición extra', () => {
  const g = fresh()
  g.rounds.mag = 12
  g.rounds.stock = 3
  g.shoot()
  g.shoot()
  g.reload()
  advance(g, 0.2)
  g.reload()
  assert.ok(g.loading < 2)
  g.equip(1)
  advance(g, 2)
  assert.deepEqual(g.ammo[0], { mag: 11, stock: 3 })
  g.shoot()
  g.equip(0)
  g.shoot()
  assert.equal(g.rounds.mag, 11)
  advance(g, 0.4)
  g.reload()
  advance(g, 2.2)
  assert.deepEqual(g.ammo, [
    { mag: 14, stock: 0 },
    { mag: 31, stock: 128 },
  ])
})
test('Primera intersección, pared, intercepción y baja única', () => {
  const g = fresh(),
    enemy = new Enemy(new V(-5, 0, 7), false)
  g.enemies.push(enemy)
  g.shoot()
  assert.equal(enemy.hp, 90)
  enemy.p.z = 12
  g.balls.push({ p: new V(-5, 1.65, 14), v: new V(0, 0, 2) })
  for (let i = 0; i < 5; i++) {
    g.cooldown = 0
    aim(g, high(enemy.p))
    g.shoot()
    if (i === 0) {
      assert.equal(enemy.hp, 90)
      assert.equal(g.score, 5)
    }
  }
  assert.equal(g.saves, 1)
  assert.equal(g.kills, 1)
  assert.equal(g.score, 15)
  assert.equal(g.balls.length + g.clouds.length, 0)
})
test('Gas temporal en suelo, jugador y pared, no atraviesa muros', () => {
  const g = fresh()
  g.balls.push({ p: new V(-5, 0.24, 16), v: new V(0, -5, 0) })
  advance(g, 1)
  assert.ok(Math.abs(g.hp - 94) < 1e-6)
  g.p.x = -9
  advance(g, 3)
  assert.equal(g.clouds.length, 0)
  assert.ok(Math.abs(g.hp - 94) < 1e-6)
  g.p.set(-5, 0, 10.7)
  g.balls.push({ p: new V(-5, 1.3, 8.5), v: new V(0, 0, 5) })
  advance(g, 1)
  assert.equal(g.clouds.length, 1)
  assert.ok(Math.abs(g.hp - 94) < 1e-6)
  g.balls.push({ p: new V(-5, 1, 12), v: new V(0, 0, -6) })
  advance(g, 0.5)
  assert.ok(g.hp < 93)
})
test('Visibilidad, alcance y uso único de carné y lector', () => {
  const g = fresh()
  g.p.set(3.4, 0, -19.2)
  aim(g, reader)
  g.use()
  assert.equal(g.countdown, -1)
  assert.match(g.prompt, /Falta/)
  g.p.set(17, 0, 11.6)
  aim(g, card)
  g.use()
  assert.equal(g.hasCard, false)
  g.p.z = 12.6
  aim(g, card)
  const wall = solids.find((s) => s.kind === 'wall')!.box
  const original = wall.clone()
  try {
    wall.setFromCenterAndSize(new V(17, 1, 13.3), new V(1, 3, 0.2))
    g.use()
    assert.equal(g.hasCard, false)
  } finally {
    wall.copy(original)
  }
  g.use()
  g.use()
  assert.ok(g.hasCard)
  assert.equal(g.countdown, -1)
  g.p.set(3.4, 0, -19.2)
  aim(g, reader)
  g.use()
  advance(g, 1)
  g.use()
  assert.ok(Math.abs(g.countdown - 19) < 0.001)
  g.mode = 'pause'
  const before = JSON.stringify(g)
  advance(g, 4)
  assert.equal(JSON.stringify(g), before)
})
test('A 30, 60 y 120 FPS la misma cuenta abre una única oleada finita', () => {
  const states = [30, 60, 120].map((fps) => {
    const g = fresh()
    g.p.set(2, 0, -19)
    g.countdown = 20
    g.hasCard = true
    g.clouds.push({ p: g.p.clone(), life: 4 })
    for (let f = 0; f < fps * 20; f++) {
      for (let k = 0; k < 120 / fps; k++) g.tick(idle())
      assert.ok(g.enemies.length <= 6)
    }
    assert.ok(g.open)
    assert.equal(g.mode, 'play')
    assert.equal(g.pending, 0)
    return [g.hp, g.age, g.spawned, g.wave, g.enemies.map((e) => e.p.toArray())]
  })
  assert.deepEqual(states[0], states[1])
  assert.deepEqual(states[1], states[2])
})
test('La muerte en el umbral gana prioridad', () => {
  for (const dead of [true, false]) {
    const g = fresh()
    g.countdown = 0
    g.p.set(0, 0, -21.21)
    g.hp = dead ? 0.01 : 1
    g.clouds.push({ p: g.p.clone(), life: 4 })
    const input = idle()
    input.keys.add('KeyW')
    g.tick(input)
    assert.equal(g.mode, dead ? 'lost' : 'won')
  }
})
test('El perseguidor rodea el marco de la puerta y puede derrotar al jugador', () => {
  const g = fresh()
  g.enemies.push(new Enemy(new V(4, 0, 7), false))
  advance(g, 36)
  assert.equal(g.mode, 'lost')
})
test('El pasillo largo también comunica con el portón', () => {
  const p = new V(15.5, 0, 8)
  for (const [x, z] of [
    [15.5, 3],
    [10, 3],
    [10, 4.5],
    [1, 4.5],
    [1, 6],
    [-17.6, 6],
    [-17.6, 0],
    [-21.5, 0],
    [-21.5, -18],
    [0, -18],
  ]) {
    const dest = new V(x, 0, z)
    for (let i = 0; i < 600 && p.distanceTo(dest) > 0.06; i++) {
      const d = dest.clone().sub(p).normalize().multiplyScalar(0.05)
      move(p, d.x, d.z, 0.35, false)
    }
    assert.ok(p.distanceTo(dest) < 0.1, 'Obstáculo en ' + p.toArray())
  }
})
