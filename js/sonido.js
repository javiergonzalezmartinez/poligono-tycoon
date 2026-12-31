/* Efectos de sonido hechos con osciladores. Sin archivos. */
const Sonido = (() => {
  'use strict';
  const CLAVE = 'poligono-tycoon-mudo';
  let ac = null, mudo = false;
  try { mudo = localStorage.getItem(CLAVE) === '1'; } catch (e) {}

  // Cada efecto es una lista de notas: [frecuencia, inicio, duración, onda, volumen]
  const EFECTOS = {
    firma: [[120, 0, 0.09, 'square', 0.1], [392, 0.08, 0.12, 'triangle', 0.16], [587, 0.17, 0.2, 'triangle', 0.16]],
    caja: [[988, 0, 0.07, 'triangle', 0.1], [1319, 0.07, 0.18, 'triangle', 0.1]],
    mal: [[220, 0, 0.16, 'sawtooth', 0.06], [165, 0.14, 0.26, 'sawtooth', 0.06]],
    suceso: [[659, 0, 0.12, 'sine', 0.14], [494, 0.13, 0.22, 'sine', 0.14]],
    obra: [[95, 0, 0.08, 'square', 0.12], [95, 0.14, 0.08, 'square', 0.12], [523, 0.28, 0.2, 'triangle', 0.14]],
    logro: [[523, 0, 0.12, 'triangle', 0.15], [659, 0.1, 0.12, 'triangle', 0.15], [784, 0.2, 0.12, 'triangle', 0.15], [1047, 0.3, 0.32, 'triangle', 0.15]]
  };

  function toca(cual) {
    if (mudo || !EFECTOS[cual]) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state !== 'running') ac.resume();
      for (const [hz, ini, dur, onda, vol] of EFECTOS[cual]) {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + ini;
        o.type = onda; o.frequency.value = hz;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(ac.destination);
        o.start(t); o.stop(t + dur + 0.02);
      }
    } catch (e) { /* sin audio también se juega */ }
  }

  function cambia() {
    mudo = !mudo;
    try { localStorage.setItem(CLAVE, mudo ? '1' : '0'); } catch (e) {}
    if (!mudo) toca('caja');
    return mudo;
  }
  return { toca, cambia, get mudo() { return mudo; } };
})();
