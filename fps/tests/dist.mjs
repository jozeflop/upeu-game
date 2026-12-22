import { preview } from 'vite'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const server = await preview({ base: '/prueba/upeu/', preview: { host: '127.0.0.1', port: 4173 } })
const browser = await chromium.launch({
  channel: process.env.BROWSER || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const url = server.resolvedUrls.local[0]
  const p = await browser.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('requestfailed', (r) => errors.push(r.url()))
  p.on('response', (r) => {
    if (r.status() >= 400 || !r.url().startsWith(url)) errors.push(r.url())
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.goto(url)
  await p.click('#play')
  await p.waitForSelector('#hud')
  assert.equal(await p.evaluate(() => window.observeGame), undefined)
  await p.waitForTimeout(600)
  await p.keyboard.press('Escape')
  await p.waitForSelector('#settings')
  assert.deepEqual(errors, [])
  console.log(url, 'OK')
} finally {
  await browser.close()
  server.httpServer.close()
}
