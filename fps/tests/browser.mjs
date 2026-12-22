import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch({
  channel: process.env.BROWSER || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const url = process.env.GAME_URL || 'http://127.0.0.1:5173/'
const errors = []
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  p.setDefaultTimeout(12000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const state = () => p.evaluate(() => window.observeGame)
  const shot = async (name) => {
    for (const [width, height] of [
      [1920, 1080],
      [1366, 768],
    ]) {
      await p.setViewportSize({ width, height })
      await p.waitForTimeout(210)
      await p.screenshot({ path: 'screenshots/' + name + width + '.png' })
    }
  }
  await p.goto(url)
  await p.waitForSelector('#play')
  await p.evaluate(() => document.fonts.ready)
  await shot('menu')
  await p.click('#left')
  await p.click('#uzi')
  assert.equal((await state()).choice, 1)
  assert.ok((await state()).angle < -0.5)
  await p.click('#ak')
  const enter = async (selector) => {
    await p.click(selector)
    await p.waitForFunction(() => window.observeGame.locked)
    const s = await state()
    assert.equal(s.mode, 'play')
    return s
  }
  assert.equal((await enter('#play')).ammo, 30)
  await p.mouse.down()
  await p.mouse.up()
  await p.keyboard.press('r')
  await p.keyboard.down('w')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#settings')
  const paused = await state()
  assert.ok(paused.loading > 0)
  await p.waitForTimeout(350)
  assert.deepEqual(await state(), paused)
  const resumed = await enter('#resume')
  await p.keyboard.up('w')
  assert.equal(resumed.ammo, paused.ammo)
  assert.equal(resumed.z, paused.z)
  await p.keyboard.press('2')
  assert.equal((await state()).loading, 0)
  await p.keyboard.press('1')
  if (!process.env.ROUTE_ONLY) {
    await p.waitForFunction(() => window.observeGame.time > 9)
    // Look at the approaching enemy; the game's state is read-only.
    await p.evaluate(() => {
      const s = window.observeGame
      const [x, z] = s.enemies[0]
      document.dispatchEvent(
        new MouseEvent('mousemove', {
          movementX: Math.round((Math.atan2(x - s.x, s.z - z) - s.yaw) * 500),
        }),
      )
    })
    await shot('combate')
    console.log(
      'Encuentro',
      await p.evaluate(async () => {
        const gl = document.querySelector('canvas').getContext('webgl2')
        const gpu = gl.getExtension('WEBGL_debug_renderer_info')
        const now = performance.now()
        for (let n = 0; n < 90; n++) await new Promise(requestAnimationFrame)
        return {
          ms: (performance.now() - now) / 90,
          renderer: gpu && gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL),
          width: gl.drawingBufferWidth,
        }
      }),
    )
    for (let i = 0; i < 3; i++) {
      await p.evaluate(() => {
        const s = window.observeGame
        const [x, z] = s.enemies[0]
        document.dispatchEvent(
          new MouseEvent('mousemove', {
            movementX: Math.round((Math.atan2(x - s.x, s.z - z) - s.yaw) * 500),
          }),
        )
      })
      await p.mouse.down()
      await p.mouse.up()
      await p.waitForTimeout(160)
    }
    assert.equal((await state()).kills, 1)
    for (let i = 1; i <= 3; i++) {
      await p.waitForFunction(() => window.observeGame.mode === 'lost', null, { timeout: 65000 })
      console.log('Derrota', i, (await state()).time)
      const s = await enter('#resume')
      assert.equal(s.card, false)
      assert.equal(s.hp, 100)
      assert.equal(s.ammo, 30)
      assert.equal(s.clock, -1)
      assert.equal(s.enemies.length, 4)
    }
  }
  // Navigate with keyboard and mouse events, including the two interactions.
  await p.evaluate(() => {
    const key = (code, on) => window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }))
    const tap = (code) => {
      key(code, true)
      key(code, false)
    }
    const go = (x, z, pitch = 0) => {
      const s = window.observeGame
      document.dispatchEvent(
        new MouseEvent('mousemove', {
          movementX: Math.round((Math.atan2(x - s.x, s.z - z) - s.yaw) * 500),
          movementY: Math.round((s.pitch - pitch) * 500),
        }),
      )
    }
    let route = [
      [-4, 15.5],
      [3, 15.5],
      [6, 13.5],
      [15.6, 13.5, 'card'],
      [15.5, 3],
      [11, 0],
      [11, -10],
      [8, -12],
      [5, -17],
      [3.4, -19.45, 'reader'],
    ]
    const circuit = [
      [-8, -18],
      [-7, -14],
      [1, -11],
      [7, -14],
      [9, -18],
    ]
    let waypoint = 0
    function navigate() {
      const s = window.observeGame
      if (s.mode === 'pause') {
        requestAnimationFrame(navigate)
        return
      }
      if (s.mode !== 'play') return
      if (s.clock > 17.5) {
        go(0, -21)
        requestAnimationFrame(navigate)
        return
      }
      if (s.clock === 0)
        route = [
          [0, -19.4],
          [0, -22],
        ]
      if (s.clock === 0 && Math.abs(s.x) < 0.55) route = [[0, -22]]
      if (!route.length) route = [circuit[waypoint++ % circuit.length]]
      const [x, z, use] = route[0]
      if (Math.hypot(s.x - x, s.z - z) < 0.34) {
        key('KeyW', false)
        key('ShiftLeft', false)
        if (use) {
          if (use === 'card') go(17, 14, -0.31)
          else go(3.4, -20.58, -0.13)
          tap('KeyE')
          tap('KeyE')
        }
        route.shift()
      } else {
        go(x, z)
        key('KeyW', true)
        key('ShiftLeft', true)
      }
      requestAnimationFrame(navigate)
    }
    navigate()
  })
  try {
    await p.waitForFunction(() => window.observeGame.clock > 0, null, { timeout: 30000 })
    await p.keyboard.press('Escape')
    await p.waitForSelector('#settings')
    const frozen = await state()
    await p.waitForTimeout(420)
    assert.deepEqual(await state(), frozen)
    await enter('#resume')
    await shot('porteria')
    await p.waitForFunction(() => ['won', 'lost'].includes(window.observeGame.mode), null, {
      timeout: 48000,
    })
    assert.equal((await state()).mode, 'won')
  } catch (e) {
    console.log(await state())
    await p.screenshot({ path: 'screenshots/error.png' })
    throw e
  }
  console.log('Victoria', await state())
  await p.click('#home')
  await p.waitForSelector('#menu')
  await enter('#play')
  const fail = await browser.newPage()
  await fail.bringToFront()
  // Headless browsers can keep background pages focused. Exercise the same blur handler there.
  if (await p.evaluate(() => document.hasFocus()))
    await p.evaluate(() => window.dispatchEvent(new Event('blur')))
  await p.waitForFunction(() => window.observeGame.mode === 'pause')
  const background = await state()
  await p.waitForTimeout(250)
  assert.deepEqual(background, await state())
  await fail.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await fail.goto(url)
  await fail.waitForSelector('#fallback')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
