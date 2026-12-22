import type { Game } from './game'
export const el = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
export const field = (s: string) => el<HTMLInputElement>('#' + s)
const objective = el('#objective'),
  hp = el('#hp span'),
  bar = el('#hp i'),
  ammo = el('#ammo span'),
  stock = el('#ammo b')
const gun = el('#ammo small'),
  guide = el('#guide'),
  notice = el('#notice'),
  cross = el('#cross'),
  hurt = el('#hurt')
function write(node: HTMLElement, text: string) {
  if (node.textContent !== text) node.textContent = text
}
export function hud(g: Game) {
  write(objective, g.objective)
  write(hp, String(Math.ceil(g.hp)))
  bar.style.transform = 'scaleX(' + g.hp / 100 + ')'
  write(ammo, String(g.rounds.mag))
  write(stock, '/ ' + g.rounds.stock)
  write(gun, g.gun.name)
  hurt.style.opacity = String(g.hurt * 2)
  cross.classList.toggle('hit', g.confirm > 0)
  const dx = g.target.x - g.p.x,
    dz = g.target.z - g.p.z
  const angle = Math.atan2(dx, -dz) - g.yaw
  const arrow = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][
    ((Math.round((angle * 4) / Math.PI) % 8) + 8) % 8
  ]
  write(guide, arrow + '  ' + Math.ceil(Math.hypot(dx, dz)) + ' m')
  write(
    notice,
    g.prompt ||
      (g.loading
        ? 'Recargando…'
        : g.notice
          ? g.message
          : !g.rounds.mag
            ? g.rounds.stock
              ? 'R · Recargar'
              : 'Sin balas · Cambia de arma'
            : g.age < 5
              ? 'WASD · Moverse     /     Esc · Controles'
              : ''),
  )
}
export function screen(g: Game, error = false) {
  const pause = g.mode === 'pause',
    won = g.mode === 'won'
  el('#menu').hidden = g.mode !== 'menu'
  el('#panel').hidden = g.mode === 'menu' || g.mode === 'play'
  el('#hud').hidden = g.mode !== 'play'
  el('#settings').hidden = !pause
  write(el('#headline'), pause ? 'En pausa' : won ? '¡Escapaste!' : 'Fin de partida')
  write(
    el('#info'),
    pause
      ? error
        ? 'El navegador no capturó el ratón. Haz clic en Continuar para reintentar.'
        : g.objective
      : (won ? 'Aprobaste el curso de supervivencia.' : 'Te pusieron falta. Hay recuperación.') +
          '\nTiempo ' +
          Math.floor(g.age / 60) +
          ':' +
          String(Math.floor(g.age % 60)).padStart(2, '0') +
          '  ·  Bajas ' +
          g.kills +
          '  ·  Intercepciones ' +
          g.saves +
          '  ·  ' +
          g.score +
          ' puntos',
  )
  write(el('#resume'), pause ? 'Continuar' : 'Reintentar')
}
