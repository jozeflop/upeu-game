import { idle, type Game } from './game'
export function controls(
  canvas: HTMLCanvasElement,
  current: () => Game,
  sensitivity: () => number,
  pause: (error?: boolean) => void,
  begin: () => void,
) {
  const input = idle()
  function reset() {
    input.keys.clear()
    input.fire = input.aim = false
  }
  const active = () => document.pointerLockElement === canvas && current().mode === 'play'
  document.addEventListener('pointerlockchange', () => {
    reset()
    if (document.pointerLockElement === canvas) begin()
    else if (current().mode === 'play') pause()
  })
  document.addEventListener('pointerlockerror', () => pause(true))
  window.addEventListener('blur', () => {
    if (active()) pause()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && active()) pause()
  })
  document.addEventListener('mousemove', (e) => {
    if (!active()) return
    const g = current(),
      s = sensitivity() * 0.001 * (input.aim ? 0.68 : 1)
    g.yaw += e.movementX * s
    g.pitch = Math.min(1.39, Math.max(-1.39, g.pitch - e.movementY * s))
  })
  window.addEventListener('keydown', (e) => {
    if (!active() || e.repeat) return
    const g = current()
    input.keys.add(e.code)
    switch (e.code) {
      case 'Escape':
        pause()
        break
      case 'KeyE':
        g.use()
        break
      case 'KeyR':
        g.reload()
        break
      case 'Digit1':
        g.equip(0)
        break
      case 'Digit2':
        g.equip(1)
        break
    }
  })
  window.addEventListener('keyup', (e) => input.keys.delete(e.code))
  document.addEventListener('wheel', () => {
    if (active()) current().equip(1 - current().slot)
  })
  document.addEventListener('contextmenu', (e) => e.preventDefault())
  document.addEventListener('mousedown', (e) => {
    if (!active()) return
    if (e.button === 0) {
      input.fire = true
      current().shoot()
    }
    if (e.button === 2) input.aim = true
  })
  document.addEventListener('mouseup', (e) => {
    if (e.button === 0) input.fire = false
    if (e.button === 2) input.aim = false
  })
  return {
    input,
    reset,
    async lock() {
      reset()
      try {
        await canvas.requestPointerLock()
      } catch {
        pause(true)
      }
    },
  }
}
