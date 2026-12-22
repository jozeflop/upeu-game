import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 as V } from 'three'
import { move, solids, spawns, openings } from '../src/map'

test('Los infectados aparecen en suelo transitable', () => {
  for (const [x, z] of [...spawns, ...openings]) {
    const p = new V(x, 0, z)
    for (const { box, kind } of solids) {
      assert.ok(box.min.y > 1.85 || box.distanceToPoint(p) > 0.33, [x, z, kind].join(' '))
    }
  }
})

test('Pared, esquina redondeada y marco de Aula 103', () => {
  const p = new V(-5, 0, 11)
  for (let i = 0; i < 80; i++) move(p, 0, -0.05, 0.35, false)
  assert.ok(p.z >= 10.52)
  p.set(-1, 0, 13)
  for (let i = 0; i < 30; i++) move(p, 0.05, 0, 0.35, false)
  assert.ok(p.x < -0.52)
  for (let i = 0; i < 45; i++) move(p, 0.04, 0.05, 0.35, false)
  assert.ok(p.x > 0 && p.z > 14.34)
})
test('Portón bloquea hasta apertura', () => {
  const p = new V(0, 0, -20)
  for (const open of [false, true]) {
    for (let i = 0; i < 50; i++) move(p, 0, -0.05, 0.35, open)
    assert.equal(p.z < -21, open)
  }
})
