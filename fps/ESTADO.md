# M1 · Última asistencia
Rama remaster local. main original ef4ff7180a1adc76a0c3b5760e76a7768ad2f2d4. M1 congelado para v0.1.0-beta.
Desde fps/ usa npm ci y npm run dev. Vite, TypeScript estricto, Three.js y WebGL 2. Rutas relativas.
src/game.ts simula a 120 Hz. map.ts y navigation.ts definen colisiones, objetivos y rutas.
src/models.ts y campus.ts crean mallas articuladas locales, sin esqueleto con pesos. view.ts separa manos y mundo.
src/main.ts coordina entrada, HUD, pausa y sonido. Voz opcional según disponibilidad local de español.
npm ci, typecheck, npm test y build. tests/dist.mjs comprueba el build bajo /prueba/upeu/.
Chrome con Playwright, captura real de ratón, baja, pausa, tres derrotas y reinicios, victoria sin bajas y retorno al menú.
Menú, combate y Portería revisados a 1366×768 y 1920×1080. Intel HD 4000 por D3D11, 17,5 ms/cuadro en combate a 1366×768.
Límites de prueba. Ruta conocida en unos 33 s, falta medir el tiempo de jugadores nuevos. La prueba de desenfoque admite evento simulado.
M2 queda detenido. Esta beta conserva exactamente la primera partida 3D aprobada.
