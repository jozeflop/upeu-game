import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 as V } from 'three'
import { Enemy, Game, idle } from '../src/game'

test('El tóxico necesita visión, avisa y apunta al final de la preparación', () => {
  const g = new Game(),
    e = new Enemy(new V(-5, 0, 7), true)
  g.enemies = [e]
  g.mode = 'play'
  e.cooldown = 0
  g.tick(idle())
  assert.equal(e.wind, 0)
  g.p.set(1, 0, 7)
  g.tick(idle())
  assert.ok(e.wind > 1)
  assert.equal(g.balls.length, 0)
  g.p.z = 4
  for (let i = 0; i < 131; i++) g.tick(idle())
  assert.equal(g.balls.length, 1)
  const ball = g.balls[0]
  assert.ok(ball.v.z < 0)
  const heading = ball.v.clone()
  g.p.z = 8
  g.tick(idle())
  assert.deepEqual(ball.v, heading)
})
test('Una bola detrás del infectado no roba el impacto', () => {
  const g = new Game()
  const e = new Enemy(new V(-5, 0, 14), false)
  g.mode = 'play'
  g.enemies = [e]
  g.balls = [{ p: new V(-5, 1.65, 12), v: new V() }]
  g.shoot()
  assert.equal(e.hp, 60)
  assert.equal(g.balls.length, 1)
  assert.equal(g.score, 0)
})
