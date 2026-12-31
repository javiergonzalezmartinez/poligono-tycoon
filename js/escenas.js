/* Ilustraciones: la nave de cada oferta y la escena de cada suceso. Usa los trazos de dibujo.js. */
const Escenas = (() => {
  'use strict';
  const { ESCENAS, TIPOS } = Datos;
  const { linea, elipse, poli, caja, texto, edificio, persona, vehiculo, arbol } = Dibujo.trazos;

  const FONDOS = {
    dia: ['#8cc9ea', '#e4f1ea', '#8fae5c'], verano: ['#f2b45a', '#fbe6b4', '#cfae62'], tarde: ['#e58a5a', '#f7d3a2', '#a3934f'],
    noche: ['#18233f', '#3b4a72', '#3f5540'], tormenta: ['#4c5a68', '#8c99a1', '#6d7d56'], invierno: ['#a7bccb', '#e6ecee', '#a3ab93'],
    oficina: ['#e9dcc0', '#e9dcc0', '#a9774a']
  };

  // Cada pieza se dibuja centrada en x y apoyada en y. c: contexto; t: tiempo.
  const PIEZAS = {
    gente(c, x, y, t) { [-22, -7, 8, 23].forEach((d, k) => { c.save(); c.translate(x + d, y); c.scale(2.7, 2.7); persona(0, 0, k + 1, Math.abs(Math.sin(t / 420 + k)) * 0.8); c.restore(); }); },
    papeles(c, x, y) {
      for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#ffffff' : '#ece6d4'; c.fillRect(x - 21 + (k % 3) * 2, y - 6 - k * 6, 40, 6); c.fillStyle = '#0000001c'; c.fillRect(x - 21 + (k % 3) * 2, y - 1 - k * 6, 40, 1); }
      c.fillStyle = '#b23a3a'; c.fillRect(x + 4, y - 47, 9, 5); c.fillStyle = '#7a4a2a'; c.fillRect(x + 6.5, y - 55, 4, 9); elipse(x + 8.5, y - 56, 4, 3);
    },
    dinero(c, x, y) {
      for (let p = 0; p < 3; p++) for (let k = 0; k < 3 + p * 2; k++) { const cx = x - 20 + p * 20, cy = y - 4 - k * 5; c.fillStyle = '#b57c1e'; elipse(cx, cy + 2, 10, 4); c.fillStyle = '#f2c14a'; elipse(cx, cy, 10, 4); }
      texto('€', x + 20, y - 21, 7, '#8a5a12');
    },
    sol(c, x, y, t) { c.fillStyle = '#fff3c0'; for (let k = 0; k < 10; k++) { const a = k * 0.628 + t / 4000; poli([[x + Math.cos(a - 0.12) * 24, y - 58 + Math.sin(a - 0.12) * 24], [x + Math.cos(a) * 34, y - 58 + Math.sin(a) * 34], [x + Math.cos(a + 0.12) * 24, y - 58 + Math.sin(a + 0.12) * 24]]); } c.fillStyle = '#ffd34a'; elipse(x, y - 58, 20, 20); },
    rio(c, x, y, t) {
      c.fillStyle = '#5b9fc4'; poli([[x - 20, y - 14], [x + 6, y - 14], [x + 52, y + 16], [x - 48, y + 16]]);
      c.strokeStyle = '#ffffffa0'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { const d = Math.sin(t / 500 + k) * 4; linea(x - 22 + k * 9 + d, y - 6 + k * 5, x - 8 + k * 9 + d, y - 6 + k * 5); }
      c.fillStyle = '#5f8a3a'; [-36, -30, 40, 47].forEach((d, k) => c.fillRect(x + d, y - 16 - k * 2, 2.5, 22));
      c.fillStyle = '#7a4a2a'; [-36, 40].forEach(d => elipse(x + d + 1, y - 20, 2.6, 6));
    },
    cartel(c, x, y) { c.fillStyle = '#6b4a30'; c.fillRect(x - 2.5, y - 40, 5, 40); c.fillStyle = '#ffffff'; caja(x - 27, y - 62, 54, 30, 4); c.fill(); c.fillStyle = '#c4622d'; c.fillRect(x - 27, y - 62, 54, 7); c.fillStyle = '#8d9497'; c.fillRect(x - 19, y - 49, 38, 3.5); c.fillRect(x - 19, y - 42, 25, 3.5); },
    tren(c, x, y) {
      c.strokeStyle = '#6b5a44'; c.lineWidth = 2; linea(x - 60, y, x + 60, y); c.save(); c.setLineDash([6, 5]); c.lineDashOffset = 0;
      c.fillStyle = '#ffffffb0'; c.strokeStyle = '#8d9497'; c.beginPath(); c.moveTo(x - 50, y - 3); c.lineTo(x - 50, y - 30); c.lineTo(x + 14, y - 30); c.quadraticCurveTo(x + 48, y - 24, x + 56, y - 3); c.closePath(); c.fill(); c.stroke(); c.restore();
      c.fillStyle = '#5f8597'; for (let k = 0; k < 4; k++) c.fillRect(x - 44 + k * 15, y - 24, 10, 8); poli([[x + 22, y - 25], [x + 40, y - 17], [x + 22, y - 17]]);
      texto('?', x, y - 38, 24, '#b23a3a');
    },
    obra(c, x, y) { c.fillStyle = '#a08a5c'; elipse(x + 8, y - 2, 30, 13); [[-26, 0], [30, 2]].forEach(([d, e]) => { c.fillStyle = '#e8743a'; poli([[x + d - 10, y + e], [x + d + 10, y + e], [x + d + 2, y + e - 27], [x + d - 2, y + e - 27]]); c.fillStyle = '#fff'; poli([[x + d - 6.5, y + e - 9], [x + d + 6.5, y + e - 9], [x + d + 4.5, y + e - 15], [x + d - 4.5, y + e - 15]]); }); },
    pancarta(c, x, y, t) { const o = Math.sin(t / 380) * 2; c.fillStyle = '#6b4a30'; c.fillRect(x - 47, y - 64, 4, 64); c.fillRect(x + 43, y - 64, 4, 64); c.fillStyle = '#fffdf5'; poli([[x - 47, y - 66], [x + 47, y - 66 + o], [x + 47, y - 34 + o], [x - 47, y - 34]]); texto('¡BASTA', x, y - 53, 13, '#b23a3a'); texto('DE HUMO!', x, y - 40, 13, '#b23a3a'); },
    camara(c, x, y) { c.strokeStyle = '#2b3033'; c.lineWidth = 3; linea(x, y - 34, x - 14, y); linea(x, y - 34, x + 14, y); linea(x, y - 34, x, y); c.fillStyle = '#2f3336'; caja(x - 20, y - 56, 34, 23, 4); c.fill(); c.fillRect(x + 14, y - 51, 9, 13); c.fillStyle = '#6fb6d8'; elipse(x + 23, y - 44.5, 3, 7); c.fillStyle = '#e0483a'; elipse(x - 14, y - 51, 2.5, 2.5); },
    gota(c, x, y) { c.fillStyle = '#4aa3d8'; c.beginPath(); c.moveTo(x, y - 62); c.bezierCurveTo(x + 8, y - 42, x + 22, y - 34, x + 20, y - 18); c.arc(x, y - 18, 20, 0, Math.PI); c.bezierCurveTo(x - 22, y - 34, x - 8, y - 42, x, y - 62); c.fill(); c.fillStyle = '#ffffff90'; elipse(x - 8, y - 17, 4, 8); },
    camion(c, x, y) { c.save(); c.translate(x + 16, y - 23); c.scale(2.7, 2.7); vehiculo(null, 0, 1, x > 180 ? 1 : 2); c.restore(); },
    dron(c, x, y, t) { const o = y - 50 + Math.sin(t / 450) * 5; c.strokeStyle = '#2f3336'; c.lineWidth = 4; linea(x - 24, o, x + 24, o); c.fillStyle = '#3a4045'; caja(x - 11, o - 5, 22, 13, 5); c.fill(); c.fillStyle = '#ffffffb0'; elipse(x - 24, o - 6, 14, 2.4); elipse(x + 24, o - 6, 14, 2.4); c.fillStyle = '#c98a4a'; c.fillRect(x - 8, o + 14, 16, 13); c.strokeStyle = '#6b757a'; c.lineWidth = 1; linea(x, o + 8, x, o + 14); },
    rayo(c, x, y, t) { c.fillStyle = Math.sin(t / 170) > -0.6 ? '#ffd94a' : '#fff6cf'; poli([[x + 6, y - 78], [x - 18, y - 36], [x - 2, y - 36], [x - 10, y - 4], [x + 18, y - 48], [x + 2, y - 48]]); },
    cable(c, x, y) { c.fillStyle = '#6b757a'; c.fillRect(x - 3, y - 74, 6, 74); c.fillRect(x - 24, y - 66, 48, 4); c.fillRect(x - 17, y - 53, 34, 4); c.strokeStyle = '#20282c'; c.lineWidth = 1.5; [-24, 24].forEach(d => { c.beginPath(); c.moveTo(x + d, y - 64); c.quadraticCurveTo(x + d * 2, y - 44, x + d * 3, y - 58); c.stroke(); }); },
    carpa(c, x, y) { for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#ffffff' : '#c8453a'; poli([[x, y - 66], [x - 33 + k * 11, y - 35], [x - 22 + k * 11, y - 35]]); c.fillRect(x - 33 + k * 11, y - 35, 11, 6); } c.fillStyle = '#6b4a30'; c.fillRect(x - 31, y - 30, 3, 30); c.fillRect(x + 28, y - 30, 3, 30); c.fillStyle = '#e8a33d'; c.fillRect(x - 24, y - 14, 48, 14); },
    conejo(c, x, y, t) { const s = Math.abs(Math.sin(t / 380 + x)) * 7; c.fillStyle = '#b39a7c'; elipse(x, y - 11 - s, 16, 11); elipse(x + 15, y - 22 - s, 8, 7); elipse(x + 12, y - 35 - s, 2.8, 9); elipse(x + 18, y - 35 - s, 2.8, 9); c.fillStyle = '#ffffff'; elipse(x - 16, y - 12 - s, 5, 5); c.fillStyle = '#23282a'; elipse(x + 18, y - 23 - s, 1.5, 1.5); },
    copo(c, x, y, t) { c.fillStyle = '#ffffff'; for (let k = 0; k < 14; k++) elipse(x - 40 + (k * 37 % 90), y - 90 + ((k * 29 + t / 45) % 92), 2.4, 2.4); },
    regalo(c, x, y) { c.fillStyle = '#c98a4a'; poli([[x - 27, y - 27], [x + 27, y - 27], [x + 21, y], [x - 21, y]]); c.strokeStyle = '#8a5426'; c.lineWidth = 2; linea(x - 25, y - 17, x + 25, y - 17); linea(x - 23, y - 8, x + 23, y - 8); c.fillStyle = '#a8443a'; elipse(x - 10, y - 35, 9, 12); c.fillStyle = '#f2d27a'; elipse(x + 9, y - 31, 12, 8); c.fillStyle = '#3f6b3a'; c.fillRect(x + 16, y - 56, 7, 29); c.fillStyle = '#b23a3a'; elipse(x - 5, y - 27, 7, 4); elipse(x + 5, y - 27, 7, 4); },
    ciguena(c, x, y) { c.strokeStyle = '#d8483a'; c.lineWidth = 2.5; linea(x - 3, y - 26, x - 3, y); linea(x + 5, y - 26, x + 5, y); c.fillStyle = '#ffffff'; elipse(x, y - 34, 20, 11); c.fillStyle = '#23282a'; elipse(x - 13, y - 33, 13, 6); c.strokeStyle = '#ffffff'; c.lineWidth = 6; linea(x + 14, y - 38, x + 19, y - 62); c.fillStyle = '#ffffff'; elipse(x + 20, y - 65, 6, 6); c.fillStyle = '#d8483a'; poli([[x + 25, y - 68], [x + 48, y - 61], [x + 25, y - 63]]); },
    copa(c, x, y) { c.fillStyle = '#e8b93c'; poli([[x - 18, y - 62], [x + 18, y - 62], [x + 9, y - 28], [x - 9, y - 28]]); c.fillRect(x - 3, y - 30, 6, 17); c.strokeStyle = '#e8b93c'; c.lineWidth = 4; [-1, 1].forEach(s => { c.beginPath(); c.arc(x + s * 18, y - 50, 8, 0, 7); c.stroke(); }); c.fillStyle = '#23608f'; c.fillRect(x - 15, y - 13, 30, 13); c.fillStyle = '#ffffff70'; c.fillRect(x - 10, y - 57, 4, 22); },
    fuego(c, x, y, t) { [['#d8483a', 1], ['#f08a2e', 0.7], ['#ffd94a', 0.4]].forEach(([col, s], k) => { const h = (54 + Math.sin(t / 130 + k) * 6) * s; c.fillStyle = col; c.beginPath(); c.moveTo(x - 22 * s, y); c.quadraticCurveTo(x - 26 * s, y - h * 0.5, x - 3, y - h); c.quadraticCurveTo(x + 6 * s, y - h * 0.6, x + 14 * s, y - h * 0.75); c.quadraticCurveTo(x + 28 * s, y - h * 0.3, x + 20 * s, y); c.closePath(); c.fill(); }); },
    azulejo(c, x, y) { for (let f = 0; f < 3; f++) for (let k = 0; k < 4; k++) { const a = x - 38 + k * 19, b = y - 57 + f * 19; c.fillStyle = '#fbf8ee'; c.fillRect(a, b, 18, 18); c.fillStyle = '#23559a'; poli([[a + 9, b + 2], [a + 16, b + 9], [a + 9, b + 16], [a + 2, b + 9]]); c.fillStyle = '#f0b429'; elipse(a + 9, b + 9, 3.6, 3.6); } },
    portatil(c, x, y, t) { c.fillStyle = '#3a4045'; caja(x - 27, y - 47, 54, 37, 4); c.fill(); c.fillStyle = Math.sin(t / 260) > 0 ? '#c8352a' : '#8f1f18'; c.fillRect(x - 23, y - 43, 46, 29); c.fillStyle = '#ffffff'; elipse(x, y - 31, 9, 8); c.fillRect(x - 5, y - 25, 10, 6); c.fillStyle = '#8f1f18'; elipse(x - 3.5, y - 31, 2.4, 2.6); elipse(x + 3.5, y - 31, 2.4, 2.6); c.fillStyle = '#8d9497'; poli([[x - 27, y - 9], [x + 27, y - 9], [x + 34, y], [x - 34, y]]); },
    carnero(c, x, y) { c.fillStyle = '#4a3a2a'; [-13, -5, 7, 14].forEach(d => c.fillRect(x + d, y - 14, 3.5, 14)); c.fillStyle = '#f6f0e0'; [[-12, -24], [0, -28], [12, -24], [-6, -18], [7, -18]].forEach(([a, b]) => elipse(x + a, y + b, 11, 9)); c.fillStyle = '#5a4634'; elipse(x + 25, y - 30, 8, 9); c.strokeStyle = '#d9b36a'; c.lineWidth = 4; c.beginPath(); c.arc(x + 19, y - 34, 7, 0.4, 5.2); c.stroke(); c.fillStyle = '#c8453a'; c.fillRect(x + 12, y - 22, 14, 4); },
    jabali(c, x, y) { c.fillStyle = '#4a3a30'; [-17, -8, 9, 17].forEach(d => c.fillRect(x + d, y - 12, 4.5, 12)); elipse(x, y - 23, 27, 15); elipse(x + 26, y - 20, 13, 10); poli([[x + 18, y - 28], [x + 22, y - 40], [x + 28, y - 28]]); c.fillStyle = '#6b5444'; elipse(x + 38, y - 17, 5, 5); c.fillStyle = '#ffffff'; poli([[x + 31, y - 14], [x + 34, y - 24], [x + 36, y - 14]]); elipse(x + 27, y - 24, 2, 2); c.strokeStyle = '#2f241d'; c.lineWidth = 2; for (let k = 0; k < 7; k++) linea(x - 18 + k * 5, y - 35, x - 21 + k * 5, y - 43); }
  };

  function abre(cv, alto) {
    const k = Math.min(2.5, window.devicePixelRatio || 1), w = cv.clientWidth || 340;
    const c = cv.getContext('2d');
    if (cv.width !== Math.round(w * k)) { cv.width = Math.round(w * k); cv.height = Math.round(alto * k); }
    c.setTransform(k, 0, 0, k, 0, 0);
    return { c, w };
  }

  function fondo(c, w, h, cual) {
    const [a, b, suelo] = FONDOS[cual] || FONDOS.dia, g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, a); g.addColorStop(0.8, b);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (cual === 'oficina') { c.fillStyle = '#d9c8a4'; for (let x = 0; x < w; x += 22) c.fillRect(x, 0, 1.5, h); c.fillStyle = '#8fc3dc'; c.fillRect(w * 0.42, 10, 62, 34); c.fillStyle = '#ffffff'; c.fillRect(w * 0.42 + 29, 10, 3, 34); }
    if (cual === 'noche') { c.fillStyle = '#ffffffb0'; for (let k = 0; k < 22; k++) elipse((k * 61) % w, (k * 23) % (h * 0.55), 1, 1); c.fillStyle = '#f7f0cf'; elipse(w - 34, 22, 11, 11); c.fillStyle = FONDOS.noche[0]; elipse(w - 29, 19, 10, 10); }
    c.fillStyle = suelo; c.fillRect(0, h - 24, w, 24); c.fillStyle = '#00000014'; c.fillRect(0, h - 24, w, 2);
  }

  // La escena de un suceso
  function suceso(cv, id, t) {
    const [f, ...piezas] = ESCENAS[id] || ['dia'], h = 118, { c, w } = abre(cv, h);
    Dibujo.con(c, () => {
      fondo(c, w, h, f);
      const paso = w / piezas.length;
      piezas.forEach((p, k) => {
        const x = paso * (k + 0.5), y = h - 11;
        if (PIEZAS[p]) PIEZAS[p](c, x, y, t);
        else if (TIPOS[p]) edificio({ tipo: p, nom: p }, k, { x: x - 45, w: 90, yb: y - 5, h: 84 }, t, 9);
      });
      if (f === 'tormenta') { c.strokeStyle = '#ffffff90'; c.lineWidth = 1.3; for (let k = 0; k < 40; k++) { const x = (k * 53) % w, y = (k * 31 + t / 3) % h; linea(x, y, x - 3, y + 9); } }
    });
  }

  // El retrato de una empresa para su tarjeta
  function empresa(cv, p, t) {
    const h = 92, { c, w } = abre(cv, h);
    Dibujo.con(c, () => {
      fondo(c, w, h, 'dia');
      const n = Math.min(120, w * 0.44), C = { copa: '#5f9440', copa2: '#7cb052' };
      [0.08, 0.17, 0.81, 0.91].forEach((f, k) => arbol(w * f, h - 27 - (k % 2) * 4, 9 + k % 3, C));
      edificio(p, 1, { x: w / 2 - n / 2, w: n, yb: h - 16, h: 76 }, t, 10);
    });
  }
  return { suceso, empresa };
})();
