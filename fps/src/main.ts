import './style.css'
import { Game, step } from './game'
import { createView } from './view'
import { AudioBus } from './audio'
import { controls } from './input'
import { hud, screen, el, field } from './hud'

const canvas = el<HTMLCanvasElement>('#world')
if (!canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' }))
  el('#fallback').hidden = false
else boot()

function boot() {
  const view = createView(canvas),
    audio = new AudioBus()
  let game = new Game(),
    choice = 0,
    angle = -0.38,
    prev = performance.now(),
    acc = 0
  function fresh() {
    game = new Game()
    game.slot = choice
    view.reset()
    game.cue = (cue, p) => {
      audio.play(cue)
      view.effect(cue, p)
    }
  }
  function release() {
    audio.stop()
    keys.reset()
    if (document.pointerLockElement) document.exitPointerLock()
  }
  function pause(error = false) {
    game.mode = 'pause'
    release()
    screen(game, error)
  }
  const keys = controls(
    canvas,
    () => game,
    () => Number(field('sense').value),
    pause,
    () => {
      prev = performance.now()
      acc = 0
      game.mode = 'play'
      screen(game)
    },
  )
  function enter() {
    if (game.mode !== 'pause') fresh()
    audio.fx = Number(field('fx').value) / 100
    audio.music = Number(field('music').value) / 100
    audio.start()
    void keys.lock()
  }
  el('#play').onclick = el('#resume').onclick = enter
  el('#home').onclick = () => {
    release()
    fresh()
    screen(game)
  }
  function select(i: number) {
    choice = i
    el('#ak').classList.toggle('selected', i === 0)
    el('#uzi').classList.toggle('selected', i === 1)
  }
  el('#ak').onclick = () => select(0)
  el('#uzi').onclick = () => select(1)
  select(0)
  el('#left').onclick = () => (angle -= 0.72)
  el('#right').onclick = () => (angle += 0.72)
  const drag = el('#drag')
  drag.onpointerdown = (e) => drag.setPointerCapture(e.pointerId)
  drag.onpointermove = (e) => {
    if (drag.hasPointerCapture(e.pointerId)) angle += e.movementX * 0.011
  }
  function size() {
    view.resize(Number(field('quality').value))
  }
  window.addEventListener('resize', size)
  field('quality').onchange = size
  size()
  screen(game)
  if (import.meta.env.DEV)
    Object.defineProperty(window, 'observeGame', {
      get: () => ({
        mode: game.mode,
        x: game.p.x,
        z: game.p.z,
        yaw: game.yaw,
        pitch: game.pitch,
        hp: game.hp,
        ammo: game.rounds.mag,
        slot: game.slot,
        card: game.hasCard,
        time: game.age,
        clock: game.countdown,
        kills: game.kills,
        loading: game.loading,
        choice,
        angle,
        locked: document.pointerLockElement === canvas,
        enemies: game.enemies.map((e) => [e.p.x, e.p.z]),
      }),
    })
  function frame(now: number) {
    const dt = Math.min(0.1, Math.max(0, (now - prev) / 1000))
    prev = now
    if (game.mode === 'play') {
      acc += dt
      while (acc >= step) {
        game.tick(keys.input)
        acc -= step
      }
      if (game.mode !== 'play') {
        release()
        screen(game)
      } else hud(game)
    }
    view.draw(game, dt, angle, choice, field('reduced').checked)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
