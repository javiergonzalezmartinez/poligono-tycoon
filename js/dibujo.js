/* Dibujo del polígono. Todo con código: naves con volumen, árboles, camiones, estaciones y pancartas. */
const Dibujo = (() => {
  'use strict';
  const D = typeof Datos !== 'undefined' ? Datos : require('./datos.js');
  const { TIPOS, ESCENARIOS } = D;
  const LETRA = '"Nunito Sans", system-ui, sans-serif';

  let cv = null, ctx = null, dpr = 1, ancho = 0, alto = 0, geo = null, geoDe = '';
  let flotantes = [], estrenos = {}, nocheDesde = -1e9, ahora = 0;

  // Suelo, hierba y copas de los árboles según la estación
  const ESTACIONES = {
    invierno: { hierba: '#8f9c74', hierba2: '#7c8a63', tierra: '#c3b592', copa: '#8a8a5c', copa2: '#9c9b6b', cielo: ['#a9bcc7', '#d3dad6'] },
    primavera: { hierba: '#8fb05a', hierba2: '#7b9d49', tierra: '#cdbf8c', copa: '#5f9440', copa2: '#7cb052', cielo: ['#8cc4e4', '#d9ecec'] },
    verano: { hierba: '#c2b468', hierba2: '#ac9d53', tierra: '#dcc78f', copa: '#5d7a3a', copa2: '#73924a', cielo: ['#6fb6e6', '#f3e6bd'] },
    otoño: { hierba: '#a8a05c', hierba2: '#938a4a', tierra: '#ccb685', copa: '#b8692a', copa2: '#d58b3a', cielo: ['#9fb4c4', '#ecd3ae'] }
  };
  const estacion = mes => {
    const m = mes % 12;
    return m < 2 || m === 11 ? 'invierno' : m < 5 ? 'primavera' : m < 8 ? 'verano' : 'otoño';
  };

  function monta(canvas) {
    cv = canvas;
    ctx = cv.getContext('2d');
    ajusta();
  }

  function ajusta() {
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    ancho = Math.max(1, Math.round(r.width));
    alto = Math.max(1, Math.round(r.height));
    cv.width = Math.round(ancho * dpr);
    cv.height = Math.round(alto * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    geo = null;
  }

  function reparte(esc) {
    const e = ESCENARIOS[esc];
    const m = 8, calle = 15, arriba = 56, abajo = 28;
    const pw = (ancho - 2 * m - calle * (e.W - 1)) / e.W;
    const ph = (alto - arriba - abajo - 2 * m - calle * (e.H - 1)) / e.H;
    const lotes = [];
    for (let i = 0; i < e.H; i++) for (let j = 0; j < e.W; j++) {
      lotes.push({ x: m + j * (pw + calle), y: arriba + m + i * (ph + calle), w: pw, h: ph });
    }
    return { lotes, arriba, abajo, calle, e };
  }

  // ---------- Avisos que manda el juego ----------
  function flota(i, txt, bien, retraso) { flotantes.push({ i, txt, bien, desde: ahora + (retraso || 0) }); }
  function estrena(i) { estrenos[i] = ahora; }
  function anochece() { nocheDesde = ahora; }
  function limpia() { flotantes = []; estrenos = {}; nocheDesde = -1e9; }

  // ---------- Plano completo ----------
  // capas: { pares: parejas de naves pegadas, marcas: {parcela: líneas} al colocar una oferta }
  function pinta(S, tiempo, capas) {
    if (!ctx) return;
    if (!geo || geoDe !== S.esc) { geo = reparte(S.esc); geoDe = S.esc; }
    const t = ahora = tiempo || 0;
    const est = estacion(S.mes), C = ESTACIONES[est];
    capas = capas || {};

    ctx.fillStyle = '#4b5052';
    ctx.fillRect(0, 0, ancho, alto);
    calles();
    barrio(S, t, C);
    obrasDelBarrio(S, t);
    trafico(S, t);

    geo.lotes.forEach((l, i) => {
      const p = S.parcelas[i];
      if (!p) return;
      ctx.save();
      if (!p.tipo) vacia(l, i, C, est, capas.marcas && capas.marcas[i]);
      else ocupada(l, p, i, t, C);
      if (capas.marcas && p.tipo) { ctx.fillStyle = '#20282caa'; caja(l.x, l.y, l.w, l.h, 7); ctx.fill(); }
      ctx.restore();
    });

    if (!capas.marcas) (capas.pares || []).forEach(union);
    acceso(S, t);
    vencimientos(S, capas.vencen);
    tiempoQueHace(S, est, t);
    noche(S, t);
    pintaFlotantes(t);
  }

  function calles() {
    ctx.strokeStyle = '#e8e3d38c';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([9, 11]);
    const { W, H } = geo.e;
    for (let i = 1; i < H; i++) linea(0, geo.lotes[i * W].y - geo.calle / 2, ancho, geo.lotes[i * W].y - geo.calle / 2);
    for (let j = 1; j < W; j++) linea(geo.lotes[j].x - geo.calle / 2, geo.arriba, geo.lotes[j].x - geo.calle / 2, alto - geo.abajo);
    ctx.setLineDash([]);
  }

  // ---------- Parcelas ----------
  function vacia(l, i, C, est, marca) {
    ctx.fillStyle = C.tierra;
    caja(l.x, l.y, l.w, l.h, 7); ctx.fill();
    ctx.save(); ctx.clip();
    const r = azarDe(i * 7919 + 13);
    ctx.fillStyle = C.hierba;
    for (let k = 0; k < 5; k++) elipse(l.x + r() * l.w, l.y + r() * l.h, 12 + r() * 16, 5 + r() * 7);
    ctx.fillStyle = C.hierba2;
    for (let k = 0; k < 12; k++) {
      const x = l.x + r() * l.w, y = l.y + r() * l.h;
      ctx.fillRect(x, y, 1.5, 4); ctx.fillRect(x + 2.5, y + 1, 1.5, 3); ctx.fillRect(x - 2.5, y + 1, 1.5, 3);
    }
    if (est === 'primavera') for (let k = 0; k < 9; k++) {
      ctx.fillStyle = ['#d8483a', '#f5e06a', '#ffffff'][k % 3];
      elipse(l.x + r() * l.w, l.y + r() * l.h, 1.7, 1.7);
    }
    ctx.restore();
    ctx.strokeStyle = marca ? '#f0b429' : '#8d7c5299';
    ctx.lineWidth = marca ? 3 : 1.5;
    ctx.setLineDash([6, 5]);
    caja(l.x + 2, l.y + 2, l.w - 4, l.h - 4, 6); ctx.stroke();
    ctx.setLineDash([]);
    if (i % 4 === 2) arbol(l.x + l.w - 13, l.y + l.h - 12, 7, C);
    if (i % 5 === 1) arbol(l.x + 12, l.y + l.h - 14, 6, C);
    if (marca) return etiquetaSitio(l, marca);

    // cartel de «suelo libre»
    const cx = l.x + l.w / 2, cy = l.y + l.h / 2, w = Math.min(62, l.w - 16);
    ctx.fillStyle = '#6b5a3a';
    ctx.fillRect(cx - w * 0.32, cy, 3, 20); ctx.fillRect(cx + w * 0.32 - 3, cy, 3, 20);
    ctx.fillStyle = '#00000022'; elipse(cx, cy + 20, w * 0.45, 3);
    ctx.fillStyle = '#fbf8ee'; caja(cx - w / 2, cy - 17, w, 25, 3); ctx.fill();
    ctx.fillStyle = '#c4622d'; ctx.fillRect(cx - w / 2, cy - 17, w, 4);
    texto('LIBRE', cx, cy - 2, 10, '#2f3336');
    texto('parcela ' + (i + 1), cx, cy + 5.5, 7.5, '#6b757a');
  }

  function etiquetaSitio(l, lineas) {
    const fs = l.w < 75 ? 9 : 10.5, paso = fs + 4, h = lineas.length * paso + 8;
    const w = Math.min(l.w - 6, 110), x = l.x + (l.w - w) / 2, y = l.y + (l.h - h) / 2;
    ctx.fillStyle = '#ffffffee'; caja(x, y, w, h, 7); ctx.fill();
    lineas.forEach((li, k) => texto(recorta(li.t, w - 6, fs), x + w / 2, y + 3 + (k + 0.82) * paso, fs,
      li.bien === true ? '#2e6040' : li.bien === false ? '#b23a3a' : '#2f3336'));
  }

  function ocupada(l, p, i, t, C) {
    const obras = p.tipo === 'obras';
    ctx.fillStyle = obras ? '#b9ab8a' : '#b8b5aa';
    caja(l.x, l.y, l.w, l.h, 7); ctx.fill();
    if (!obras) {
      ctx.fillStyle = C.hierba;
      caja(l.x + 2, l.y + 2, l.w - 4, l.h * 0.3, 5); ctx.fill();
    }
    const grande = l.h > 105;
    const rotulo = grande ? 25 : 14, patio = grande ? l.h * 0.15 : 7;
    const w = Math.min(l.w - 10, l.h * 1.25);
    const a = { x: l.x + (l.w - w) / 2, w, yb: l.y + l.h - rotulo - patio };
    a.h = Math.min(a.yb - l.y - 9, w * 1.3);

    // Arbolado detrás de la nave
    const hueco = a.yb - a.h - l.y;
    if (!obras && l.h > 105) for (let k = 0; k < 4; k++) {
      if ((k + i) % 4 !== 3) arbol(l.x + 11 + k * (l.w - 22) / 3, l.y + Math.max(9, hueco * 0.5) + (k % 2) * 3, 5.5 + (k + i) % 3, C);
    }

    // La nave nueva crece desde el suelo entre polvo
    const f = estrenos[i] === undefined ? 1 : Math.min(1, (t - estrenos[i]) / 650);
    ctx.save();
    if (f < 1) {
      const e = 1 + 1.6 * Math.pow(f - 1, 3) + 0.6 * Math.pow(f - 1, 2);
      ctx.translate(0, a.yb); ctx.scale(1, Math.max(0.02, e)); ctx.translate(0, -a.yb);
    }
    edificio(p, i, a, t, patio);
    ctx.restore();
    if (f < 1) {
      ctx.fillStyle = 'rgba(230,220,195,' + (0.8 * (1 - f)).toFixed(2) + ')';
      for (let k = 0; k < 7; k++) elipse(a.x + a.w * (k / 6), a.yb - 3 - f * 8, 7 + f * 9, 5 + f * 6);
    } else delete estrenos[i];
    if (i % 3 === 1 && grande && !obras) arbol(l.x + l.w - 9, a.yb + patio * 0.7, 6, C);

    placa(l, p, rotulo);
  }

  function placa(l, p, alto2) {
    const nombre = (p.ampliada ? '★ ' : '') + (p.nom || ''), y = l.y + l.h - alto2;
    ctx.fillStyle = '#faf7ee';
    caja(l.x + 3, y, l.w - 6, alto2 - 3, 4); ctx.fill();
    ctx.fillStyle = p.tipo === 'obras' ? '#e8c93c' : TIPOS[p.tipo].color;
    ctx.fillRect(l.x + 3, y + 2, 3, alto2 - 7);
    const fs = 9, max = l.w - 14, cx = l.x + l.w / 2 + 1;
    const lineas = alto2 > 20 ? parte(nombre, max, fs) : [recorta(nombre, max, fs)];
    lineas.forEach((x, k) => texto(x, cx, y + (alto2 - 3) / 2 + 3.2 + (k - (lineas.length - 1) / 2) * 10, fs, '#2f3336'));
  }

  // ---------- Edificios ----------
  // Un prisma visto en tres cuartos: frente, tejado y lateral derecho
  function prisma(x, yb, w, h, dx, dy, frente, techo, lado) {
    ctx.fillStyle = '#00000028';
    poli([[x + w, yb], [x + w + dx + h * 0.35, yb - dy * 0.75], [x + w + dx + h * 0.35, yb - dy * 0.75 + 5], [x + w + 4, yb + 4], [x + 4, yb + 4], [x, yb]]);
    ctx.fillStyle = lado; poli([[x + w, yb], [x + w + dx, yb - dy], [x + w + dx, yb - dy - h], [x + w, yb - h]]);
    ctx.fillStyle = techo; poli([[x, yb - h], [x + dx, yb - h - dy], [x + w + dx, yb - h - dy], [x + w, yb - h]]);
    ctx.fillStyle = frente; ctx.fillRect(x, yb - h, w, h);
    ctx.fillStyle = '#ffffff30'; ctx.fillRect(x, yb - h, w, 1.5);
    ctx.fillStyle = '#00000022'; ctx.fillRect(x, yb - 2.5, w, 2.5);
  }

  // Punto del tejado: u a lo ancho y v hacia el fondo, de 0 a 1
  const enTejado = b => (u, v) => [b.x + b.w * u + b.dx * v, b.yb - b.h - b.dy * v];

  function nervios(b, n, color) {
    const T = enTejado(b);
    ctx.strokeStyle = color; ctx.lineWidth = 1;
    for (let k = 1; k < n; k++) { const p = T(k / n, 0), q = T(k / n, 1); linea(p[0], p[1], q[0], q[1]); }
  }

  function edificio(p, i, a, t, patio) {
    const T = TIPOS[p.tipo];
    const dx = a.w * 0.15, sube = p.ampliada ? 1 : 0.84;
    const b = { x: a.x, yb: a.yb, w: a.w - dx, h: a.h * 0.46 * sube, dx, dy: a.h * 0.4 * sube };
    const nave = (frente, techo, lado) => prisma(b.x, b.yb, b.w, b.h, b.dx, b.dy, frente, techo, lado);
    const tej = enTejado(b);
    const { x, yb, w, h } = b;

    switch (p.tipo) {
      case 'pyme': {
        const tonos = [['#d39a55', '#b5532f'], ['#d9c9a3', '#4f7f8c'], ['#c9b08a', '#7a8a3a'], ['#e0cfae', '#a8443a']];
        const [muro, techo] = tonos[(i + (i >> 2)) % 4];
        // dos cuerpos con tejado a dos aguas
        prisma(x, yb, w, h * 0.8, b.dx, b.dy, muro, techo, oscuro(muro));
        b.h = h * 0.8;
        for (let k = 0; k < 2; k++) {
          const x0 = x + w / 2 * k, y0 = yb - h * 0.8, m = w / 4, pico = h * 0.3;
          ctx.fillStyle = claro(techo);
          poli([[x0, y0], [x0 + m, y0 - pico], [x0 + m + b.dx, y0 - pico - b.dy], [x0 + b.dx, y0 - b.dy]]);
          ctx.fillStyle = techo;
          poli([[x0 + m, y0 - pico], [x0 + 2 * m, y0], [x0 + 2 * m + b.dx, y0 - b.dy], [x0 + m + b.dx, y0 - pico - b.dy]]);
          ctx.fillStyle = muro; poli([[x0, y0 + 0.5], [x0 + m, y0 - pico], [x0 + 2 * m, y0 + 0.5]]);
        }
        persiana(x + w * 0.1, yb, w * 0.3, h * 0.55, '#5b6468');
        ventanas(x + w * 0.52, yb - h * 0.6, w * 0.38, h * 0.2, 3, '#bfe0ec');
        ctx.fillStyle = techo; ctx.fillRect(x + w * 0.5, yb - h * 0.33, w * 0.42, 3);
        ctx.fillStyle = '#4a3a2a'; ctx.fillRect(x + w * 0.62, yb - h * 0.3, w * 0.12, h * 0.3);
        furgo(x + w * 0.55, yb + patio * 0.35, '#e9e5db', techo);
        break;
      }
      case 'cervecera': {
        nave('#a5502e', '#6f7478', '#7f3a20');
        ctx.fillStyle = '#ffffff16';
        for (let f = 0; f < h / 4; f++) for (let c = f % 2; c < w / 8; c += 2) ctx.fillRect(x + c * 8, yb - h + f * 4 + 2, 6, 1);
        ventanas(x + w * 0.08, yb - h * 0.8, w * 0.36, h * 0.28, 2, '#ffd98a');
        persiana(x + w * 0.1, yb, w * 0.26, h * 0.42, '#4a2c1c');
        for (let k = 0; k < 3; k++) silo(x + w * (0.53 + k * 0.2), yb + 2 + k % 2, w * 0.09, h * 1.25);
        const q = tej(0.2, 0.6);
        ctx.fillStyle = '#8a8f92'; ctx.fillRect(q[0], q[1] - 11, 5, 12);
        humo(q[0] + 2.5, q[1] - 12, t, '#ffffff');
        for (let k = 0; k < 3; k++) barril(x + 5 + k * 8, yb + patio * 0.55);
        break;
      }
      case 'logistica': {
        b.h = h * 0.75;
        prisma(x, yb, w, b.h, b.dx, b.dy, '#dfe5e8', '#8fa9bd', '#a9b8c2');
        nervios(b, 6, '#ffffff40');
        ctx.fillStyle = '#2f6ea5'; ctx.fillRect(x, yb - b.h + 2, w, b.h * 0.2);
        for (let k = 0; k < 4; k++) { ctx.fillStyle = '#d8edf7'; losa(enTejado(b), 0.1 + k * 0.23, 0.3, 0.12, 0.4); }
        for (let k = 0; k < 3; k++) {
          const px = x + w * (0.06 + k * 0.32);
          persiana(px, yb, w * 0.24, b.h * 0.55, '#39444c');
          if ((k + i) % 3) remolque(px + w * 0.02, yb - 1, w * 0.2, Math.max(8, patio * 0.8), k % 2 ? '#d9822b' : '#f2f2ee');
        }
        break;
      }
      case 'gigante': {
        nave('#3a4454', '#566176', '#262e3b');
        for (let f = 0; f < 4; f++) for (let c = 0; c < 7; c++) {
          const luz = Math.sin(t / 300 + f * 2.3 + c * 5.1 + i) > 0.2;
          ctx.fillStyle = luz ? '#6fd0ff' : '#28506b';
          ctx.fillRect(x + w * (0.08 + c * 0.125), yb - h * (0.85 - f * 0.19), w * 0.07, h * 0.07);
        }
        for (let k = 0; k < 4; k++) ventilador(...tej(0.18 + (k % 2) * 0.42, k < 2 ? 0.3 : 0.72), w * 0.085, t / 160 + k);
        const q = tej(0.95, 0.9);
        ctx.strokeStyle = '#aab4c0'; ctx.lineWidth = 1.5; linea(q[0], q[1], q[0], q[1] - 13);
        ctx.fillStyle = Math.sin(t / 350) > 0 ? '#ff5a4a' : '#7a2a24'; elipse(q[0], q[1] - 13, 2, 2);
        ctx.strokeStyle = '#5b6468'; ctx.lineWidth = 0.8;
        const v = yb + patio * 0.5;
        linea(a.x, v, a.x + a.w, v);
        for (let k = 0; k <= 10; k++) linea(a.x + a.w * k / 10, v - 3, a.x + a.w * k / 10, v + 4);
        break;
      }
      case 'solar': {
        const arriba = yb - a.h * 0.86, filas = p.ampliada ? 5 : 4, paso = (a.h * 0.9) / filas;
        ctx.fillStyle = '#a9b06a'; caja(a.x, arriba - 3, a.w, a.h * 0.9 + 6, 4); ctx.fill();
        for (let f = 0; f < filas; f++) {
          const y0 = arriba + f * paso + paso * 0.78, hp = paso * 0.6;
          ctx.fillStyle = '#00000026'; ctx.fillRect(a.x + 7, y0, a.w - 10, 3);
          for (let c = 0; c < 3; c++) {
            const pw = (a.w - 12) / 3 - 2, px = a.x + 5 + c * (pw + 2.5);
            ctx.fillStyle = '#24406e'; poli([[px, y0], [px + pw, y0], [px + pw + 3, y0 - hp], [px + 3, y0 - hp]]);
            ctx.strokeStyle = '#7fa3d6'; ctx.lineWidth = 0.6;
            linea(px + 1.5, y0 - hp / 2, px + pw + 1.5, y0 - hp / 2);
            linea(px + pw / 2, y0, px + pw / 2 + 3, y0 - hp);
            const br = (t / 3200 + f * 0.13) % 1.6 - c * 0.33;
            if (br > 0 && br < 0.33) {
              const bx = px + pw * br * 3 * 0.85;
              ctx.fillStyle = '#ffffff70'; poli([[bx, y0], [bx + 4, y0], [bx + 7, y0 - hp], [bx + 3, y0 - hp]]);
            }
          }
        }
        prisma(a.x + a.w * 0.76, yb + patio * 0.6, a.w * 0.15, 8, 3, 3, '#e9e5db', '#c4622d', '#bdb7a6');
        break;
      }
      case 'obrador': {
        nave('#f1e2c0', '#c98a4a', '#cdb78a');
        nervios(b, 5, '#00000022');
        ventanas(x + w * 0.07, yb - h * 0.55, w * 0.48, h * 0.35, 3, '#ffcf70');
        const n = 6, tw = w * 0.56 / n;
        for (let k = 0; k < n; k++) {
          ctx.fillStyle = k % 2 ? '#ffffff' : '#c8453a';
          poli([[x + w * 0.04 + k * tw, yb - h * 0.68], [x + w * 0.04 + (k + 1) * tw, yb - h * 0.68], [x + w * 0.02 + (k + 1) * tw * 1.05, yb - h * 0.5], [x + w * 0.02 + k * tw * 1.05, yb - h * 0.5]]);
        }
        persiana(x + w * 0.67, yb, w * 0.25, h * 0.5, '#8d5a3a');
        // hogaza de tejado
        const q = tej(0.45, 0.45);
        ctx.fillStyle = '#8a4f1e'; elipse(q[0], q[1] - 3, w * 0.17, h * 0.2);
        ctx.fillStyle = '#d99344'; elipse(q[0], q[1] - 5, w * 0.16, h * 0.18);
        ctx.strokeStyle = '#f6d9a0'; ctx.lineWidth = 1.6;
        for (let k = -1; k < 2; k++) linea(q[0] + k * w * 0.07 - 2, q[1] - 2, q[0] + k * w * 0.07 + 2, q[1] - 9);
        const c = tej(0.88, 0.6);
        ctx.fillStyle = '#a65a3a'; ctx.fillRect(c[0] - 3, c[1] - 12, 6, 13);
        humo(c[0], c[1] - 13, t, '#fff4dd');
        furgo(x + w * 0.1, yb + patio * 0.35, '#f1e2c0', '#c8453a');
        break;
      }
      case 'reciclaje': {
        b.h = h * 0.7; b.w = w * 0.55;
        prisma(x, yb, b.w, b.h, b.dx, b.dy, '#7d9a6a', '#5c7850', '#56704a');
        nervios(b, 4, '#ffffff28');
        persiana(x + 5, yb, b.w - 10, b.h * 0.65, '#3a4038');
        const mx = x + w * 0.62, r = azarDe(i + 5), n = p.ampliada ? 34 : 24;
        ctx.fillStyle = '#00000026'; elipse(mx + w * 0.22, yb + 2, w * 0.27, 5);
        for (let k = 0; k < n; k++) {
          const f = k / n;
          ctx.fillStyle = ['#8a5a3a', '#6b7f8d', '#b23a3a', '#c9a23c', '#5a5f62', '#4f7f8c'][k % 6];
          ctx.fillRect(mx + w * 0.42 * (f / 2 + r() * (1 - f)), yb - 2 - f * h * 0.75, 7, 5);
        }
        // grúa con imán
        const gx = mx + w * 0.02, gy = yb - h * 1.45, giro = Math.sin(t / 1300 + i) * w * 0.12 + w * 0.24;
        ctx.strokeStyle = '#e8a33d'; ctx.lineWidth = 3; linea(gx, yb, gx, gy); linea(gx, gy, gx + w * 0.42, gy + 4);
        ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 1; linea(gx + giro, gy + 2, gx + giro, gy + h * 0.45);
        ctx.fillStyle = '#b23a3a'; ctx.fillRect(gx + giro - 4, gy + h * 0.45, 8, 3);
        break;
      }
      case 'ocio': {
        // caseta con rótulo y dos pistas azules
        b.h = h * 0.6; b.yb = yb - a.h * 0.34;
        prisma(x, b.yb, w, b.h, b.dx, b.dy * 0.8, '#efe9f5', '#7a4f9a', '#b8a6c9');
        ctx.fillStyle = '#ffcf3f'; caja(x + w * 0.16, b.yb - b.h * 0.9, w * 0.68, b.h * 0.4, 3); ctx.fill();
        texto('PÁDEL', x + w * 0.5, b.yb - b.h * 0.6, Math.min(9, b.h * 0.36), '#4a2c66');
        ventanas(x + w * 0.1, b.yb - b.h * 0.4, w * 0.8, b.h * 0.34, 5, '#bfe0ec');
        const py = b.yb + 4, ph = yb + patio * 0.7 - py, pw = a.w / 2 - 2;
        for (let k = 0; k < 2; k++) {
          const px = a.x + k * (pw + 4), f = Math.sin(t / 420 + k * 2);
          ctx.fillStyle = '#2b66b0'; ctx.fillRect(px, py, pw, ph);
          ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 1; ctx.strokeRect(px + 2, py + 2, pw - 4, ph - 4);
          linea(px, py + ph / 2, px + pw, py + ph / 2);
          ctx.fillStyle = '#ffb13d'; elipse(px + pw * (0.5 + f * 0.25), py + ph * 0.24, 2.4, 2.8);
          ctx.fillStyle = '#f2f2ee'; elipse(px + pw * (0.5 - f * 0.25), py + ph * 0.8, 2.4, 2.8);
          ctx.fillStyle = '#d8f04a'; elipse(px + pw * (0.5 + Math.sin(t / 420 + k) * 0.2), py + ph * (0.52 + 0.24 * Math.sin(t / 210 + k)), 1.3, 1.3);
        }
        break;
      }
      default: {
        // obras o solar vallado
        ctx.fillStyle = '#a08a5c'; elipse(a.x + a.w * 0.35, yb - 3, a.w * 0.28, a.h * 0.14);
        ctx.fillStyle = '#b79f6d'; elipse(a.x + a.w * 0.32, yb - 6, a.w * 0.2, a.h * 0.1);
        const gx = a.x + a.w * 0.68, gy = yb - a.h * 0.82, g = Math.sin(t / 2600 + i) * 0.5 + 0.5;
        ctx.strokeStyle = '#e8b93c'; ctx.lineWidth = 3;
        linea(gx, yb, gx, gy); linea(gx - a.w * 0.55, gy, gx + a.w * 0.22, gy);
        ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 1;
        const hx = gx - a.w * (0.15 + 0.35 * g);
        linea(hx, gy, hx, gy + a.h * 0.4);
        ctx.fillStyle = '#6b757a'; ctx.fillRect(hx - 5, gy + a.h * 0.4, 10, 4);
        for (let k = 0; k < 6; k++) {
          ctx.fillStyle = k % 2 ? '#f2f2ee' : '#d8483a';
          ctx.fillRect(a.x + a.w * k / 6, yb + 1, a.w / 6, 5);
        }
      }
    }
  }

  function persiana(x, yb, w, h, color) {
    ctx.fillStyle = color; ctx.fillRect(x, yb - h, w, h);
    ctx.fillStyle = '#ffffff22';
    for (let y = yb - h + 2; y < yb - 1; y += 3) ctx.fillRect(x + 1, y, w - 2, 1);
  }
  function ventanas(x, y, w, h, n, color) {
    const p = w / n;
    for (let k = 0; k < n; k++) {
      ctx.fillStyle = color; ctx.fillRect(x + k * p, y, p - 2.5, h);
      ctx.fillStyle = '#ffffff66'; ctx.fillRect(x + k * p, y, (p - 2.5) * 0.35, h);
    }
  }
  function losa(T, u, v, du, dv) { poli([T(u, v), T(u + du, v), T(u + du, v + dv), T(u, v + dv)]); }
  function silo(x, yb, r, h) {
    ctx.fillStyle = '#00000026'; elipse(x + 3, yb, r * 1.2, r * 0.5);
    ctx.fillStyle = '#c3c9cc'; ctx.fillRect(x - r, yb - h, 2 * r, h); elipse(x, yb, r, r * 0.4);
    ctx.fillStyle = '#eef2f3'; ctx.fillRect(x - r * 0.6, yb - h, r * 0.5, h);
    ctx.fillStyle = '#8d979c'; ctx.fillRect(x + r * 0.5, yb - h, r * 0.5, h);
    ctx.fillStyle = '#dfe4e6'; elipse(x, yb - h, r, r * 0.45);
    ctx.fillStyle = '#a7b0b4'; ctx.fillRect(x - r, yb - h * 0.55, 2 * r, 1);
  }
  function barril(x, y) {
    ctx.fillStyle = '#8a5426'; caja(x, y - 7, 6, 8, 2); ctx.fill();
    ctx.fillStyle = '#d9b36a'; ctx.fillRect(x, y - 5, 6, 1); ctx.fillRect(x, y - 2, 6, 1);
  }
  function furgo(x, y, color, franja) {
    ctx.fillStyle = '#00000026'; elipse(x + 9, y + 9, 11, 2.5);
    ctx.fillStyle = color; caja(x, y, 14, 8, 1.5); ctx.fill();
    caja(x + 12, y + 2.5, 6, 5.5, 1.5); ctx.fill();
    ctx.fillStyle = franja; ctx.fillRect(x, y + 4, 13, 1.6);
    ctx.fillStyle = '#7fb4cc'; ctx.fillRect(x + 14, y + 3.2, 3, 2.2);
    ctx.fillStyle = '#23282a'; elipse(x + 4, y + 8.4, 1.8, 1.8); elipse(x + 14, y + 8.4, 1.8, 1.8);
  }
  function remolque(x, y, w, h, color) {
    ctx.fillStyle = '#00000026'; ctx.fillRect(x + 2, y + 2, w, h);
    ctx.fillStyle = color; ctx.fillRect(x, y, w, h * 0.7);
    ctx.fillStyle = '#00000018'; ctx.fillRect(x + w * 0.66, y, w * 0.34, h * 0.7);
    ctx.fillStyle = '#b23a3a'; caja(x + 1, y + h * 0.74, w - 2, h * 0.32, 1.5); ctx.fill();
  }
  function ventilador(x, y, r, giro) {
    ctx.fillStyle = '#2b3340'; elipse(x, y, r, r * 0.6);
    ctx.strokeStyle = '#c3ccd6'; ctx.lineWidth = 1.3;
    for (let k = 0; k < 2; k++) {
      const c = Math.cos(giro + k * 1.57) * r * 0.85, s = Math.sin(giro + k * 1.57) * r * 0.5;
      linea(x - c, y - s, x + c, y + s);
    }
  }
  function humo(x, y, t, color) {
    ctx.fillStyle = color;
    for (let k = 0; k < 4; k++) {
      const f = (t / 2600 + k / 4) % 1;
      ctx.globalAlpha = (1 - f) * 0.6;
      elipse(x + f * 9 + Math.sin(t / 700 + k) * 2, y - f * 20, 2 + f * 5, 2 + f * 4);
    }
    ctx.globalAlpha = 1;
  }
  function arbol(x, y, r, C) {
    ctx.fillStyle = '#00000026'; elipse(x + 2, y + r, r, r * 0.4);
    ctx.fillStyle = '#5a4630'; ctx.fillRect(x - 1, y + r * 0.3, 2.4, r * 0.8);
    ctx.fillStyle = C.copa; elipse(x, y, r, r);
    ctx.fillStyle = C.copa2; elipse(x - r * 0.25, y - r * 0.3, r * 0.62, r * 0.58);
  }

  // ---------- El barrio ----------
  function barrio(S, t, C) {
    const y = geo.arriba, g = ctx.createLinearGradient(0, 0, 0, y);
    g.addColorStop(0, C.cielo[0]); g.addColorStop(0.75, C.cielo[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, ancho, y);
    ctx.fillStyle = '#ffffffb0';
    for (let k = 0; k < 3; k++) {
      const x = (t / 90 + k * ancho * 0.45) % (ancho + 80) - 40, cy = 9 + k * 5;
      elipse(x, cy, 14, 4); elipse(x + 8, cy - 3, 8, 4); elipse(x - 8, cy - 1, 7, 3);
    }
    ctx.fillStyle = C.copa + '70';
    for (let x = -20; x < ancho + 60; x += 90) elipse(x + 30, y - 12, 70, 17);
    ctx.fillStyle = C.hierba; ctx.fillRect(0, y - 12, ancho, 12);

    const n = Math.max(6, Math.round(ancho / 48)), paso = ancho / n, base = y - 7;
    for (let k = 0; k < n; k++) {
      const x = k * paso + 4, w = paso - 9, h = 13 + (k * 5) % 7;
      if (k === Math.floor(n * 0.6)) { iglesia(x, base, w, t); continue; }
      ctx.fillStyle = ['#f2e8d2', '#e6d3b1', '#f0dcc4'][k % 3]; ctx.fillRect(x, base - h, w, h);
      ctx.fillStyle = k % 2 ? '#b0593a' : '#9c4c31';
      poli([[x - 2, base - h], [x + w * 0.2, base - h - 8], [x + w * 0.8, base - h - 8], [x + w + 2, base - h]]);
      ctx.fillStyle = '#5f8597'; ctx.fillRect(x + w * 0.15, base - h + 4, 5, 5); ctx.fillRect(x + w * 0.65, base - h + 4, 5, 5);
      ctx.fillStyle = '#6b4a30'; ctx.fillRect(x + w * 0.43, base - 8, 5, 8);
    }
    if (S.vecinos > 75) banderines();
    if (S.vecinos < 45) protesta(S, t);
    else for (let k = 0; k < 3; k++) persona((t / 130 + k * ancho * 0.37) % (ancho + 20) - 10, y - 2, k, 0);
  }

  function iglesia(x, base, w, t) {
    ctx.fillStyle = '#d9b98a'; ctx.fillRect(x, base - 15, w, 15);
    ctx.fillStyle = '#9c4c31'; poli([[x - 1, base - 15], [x + w / 2, base - 22], [x + w + 1, base - 15]]);
    ctx.fillStyle = '#cda873'; ctx.fillRect(x + w * 0.55, base - 33, 11, 33);
    ctx.fillStyle = '#7a5a3a'; ctx.fillRect(x + w * 0.55 + 3.5, base - 29, 4, 6);
    ctx.fillStyle = '#8a4630'; poli([[x + w * 0.55 - 1, base - 33], [x + w * 0.55 + 5.5, base - 40], [x + w * 0.55 + 12, base - 33]]);
    // la cigüeña
    const cx = x + w * 0.55 + 5, cy = base - 42;
    ctx.fillStyle = '#6b5a3a'; ctx.fillRect(cx - 5, cy + 1, 11, 2.5);
    ctx.fillStyle = '#ffffff'; elipse(cx, cy - 2, 3.4, 2.2);
    ctx.fillStyle = '#d8483a'; ctx.fillRect(cx + 3, cy - 5 + Math.sin(t / 900) * 1, 4, 1);
  }

  function banderines() {
    const col = ['#c4622d', '#e8a33d', '#3f7d4e', '#4b6b8a'];
    for (let x = 0, k = 0; x < ancho; x += 11, k++) {
      const y = geo.arriba - 31 + Math.sin(x / 30) * 3;
      ctx.fillStyle = col[k % 4]; poli([[x, y], [x + 8, y], [x + 4, y + 7]]);
    }
  }

  function persona(x, y, k, salto) {
    ctx.fillStyle = ['#b23a3a', '#3a6ea5', '#6b8f3a', '#8a5a9a', '#d08a2e'][k % 5];
    caja(x - 2, y - 7 - salto, 4.4, 6.5, 1.5); ctx.fill();
    ctx.fillStyle = '#e8b98f'; elipse(x, y - 9 - salto, 2.1, 2.1);
  }

  function protesta(S, t) {
    const y = geo.arriba - 1, cuantos = 6 + Math.round((45 - S.vecinos) / 3);
    for (let k = 0; k < cuantos; k++) persona(ancho * 0.06 + k * (ancho * 0.88 / cuantos), y, k, Math.abs(Math.sin(t / 220 + k * 1.7)) * 3);
    const w = Math.min(170, ancho * 0.5), x = (ancho - w) / 2, o = Math.sin(t / 400) * 1.2;
    ctx.fillStyle = '#6b4a30'; ctx.fillRect(x, y - 27, 2, 26); ctx.fillRect(x + w - 2, y - 27, 2, 26);
    ctx.fillStyle = '#fffdf5'; poli([[x, y - 28], [x + w, y - 28 + o], [x + w, y - 13 + o], [x, y - 13]]);
    texto(S.vecinos < 20 ? '¡DIMISIÓN!' : S.vecinos < 33 ? '¡BASTA YA DE RUIDO!' : 'NO SOMOS UN POLÍGONO', x + w / 2, y - 16.5, w < 165 ? 11 : 12, '#b23a3a');
  }

  // ---------- Tráfico ----------
  function trafico(S, t) {
    const naves = S.parcelas.filter(p => p.tipo && p.tipo !== 'obras').length;
    const { W, H } = geo.e;
    for (let k = 0; k < Math.min(H - 1, Math.ceil(naves / 3)); k++) {
      const y = geo.lotes[(k + 1) * W].y - geo.calle, d = k % 2 ? -1 : 1;
      vehiculo(t / (34 + k * 6) + k * 130, y + (d > 0 ? 7 : 0), d, k + 1);
    }
  }
  // Sin avance, se queda quieto donde esté el origen
  function vehiculo(avance, y, d, k) {
    let x = avance === null ? 0 : avance % (ancho + 90) - 45;
    if (d < 0) x = ancho - x;
    ctx.save(); ctx.translate(x, y); ctx.scale(d, 1);
    const largo = k % 3 ? 20 : 13;
    ctx.fillStyle = '#00000038'; ctx.fillRect(-largo, 6, largo + 8, 2.5);
    ctx.fillStyle = ['#f2f2ee', '#e8a33d', '#4f8fb8', '#c8453a'][k % 4]; caja(-largo, 0, largo, 7, 1); ctx.fill();
    ctx.fillStyle = k % 2 ? '#b23a3a' : '#39607d'; caja(1, 1, 6.5, 6, 1.5); ctx.fill();
    ctx.fillStyle = '#cfe8f2'; ctx.fillRect(4.6, 2, 2, 3);
    ctx.fillStyle = '#1e2224'; for (const q of [-largo + 4, -3, 4]) elipse(q, 7.2, 1.6, 1.6);
    ctx.restore();
  }

  function acceso(S, t) {
    const y = alto - geo.abajo;
    ctx.fillStyle = '#3c4143'; ctx.fillRect(0, y + 2, ancho, geo.abajo - 2);
    ctx.fillStyle = '#e8e3d3'; ctx.fillRect(0, y + 2, ancho, 1);
    ctx.fillStyle = '#e8e3d38c'; for (let x = 0; x < ancho; x += 22) ctx.fillRect(x, y + 14, 11, 1.4);
    const naves = S.parcelas.filter(p => p.tipo && p.tipo !== 'obras');
    const n = 1 + Math.min(5, Math.floor(naves.length / 3) + naves.filter(p => p.tipo === 'logistica').length);
    for (let k = 0; k < n; k++) vehiculo(t / (24 + k % 3 * 5) + k * 97, y + (k % 2 ? 16 : 4), k % 2 ? 1 : -1, k);
    ctx.fillStyle = '#8d9497'; elipse(24, y + 14, 16, 12);
    ctx.fillStyle = '#6f8f45'; elipse(24, y + 13, 11, 8);
    ctx.fillStyle = '#c4622d'; ctx.fillRect(22, y + 3, 4, 10);
    // ...y en el acceso
    if ('rotonda' in S.obras) for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? '#f5d04a' : '#e0483a'; elipse(24 + Math.cos(k * 0.785) * 8, y + 13 + Math.sin(k * 0.785) * 5.5, 2, 2); }
    if ('depuradora' in S.obras) for (let k = 0; k < 2; k++) {
      const x = ancho * 0.3 + k * 25;
      ctx.fillStyle = '#c3c9cc'; elipse(x, y + 5, 12, 6); ctx.fillStyle = '#4a9cc0'; elipse(x, y + 4, 9.5, 4.4);
      ctx.strokeStyle = '#e8eef0'; ctx.lineWidth = 1.4; const a = t / 1500 + k; linea(x - Math.cos(a) * 9, y + 4 - Math.sin(a) * 4, x + Math.cos(a) * 9, y + 4 + Math.sin(a) * 4);
    }
    if ('subestacion' in S.obras) {
      const x = ancho * 0.52;
      ctx.strokeStyle = '#d5dcdf'; ctx.lineWidth = 1.5;
      linea(x - 6, y + 9, x, y - 14); linea(x + 6, y + 9, x, y - 14); linea(x - 9, y - 7, x + 9, y - 7); linea(x - 4, y + 1, x + 4, y + 1);
      ctx.fillStyle = '#7d888d'; ctx.fillRect(x + 11, y - 2, 13, 11); ctx.fillStyle = '#ffd94a'; poli([[x + 19, y], [x + 14, y + 4.5], [x + 17, y + 4.5], [x + 16, y + 8], [x + 21, y + 3], [x + 18, y + 3]]);
    }
    const nombre = geo.e.n.toUpperCase();
    ctx.font = '800 10px ' + LETRA;
    const w = ctx.measureText(nombre).width + 16;
    ctx.fillStyle = '#23608f'; caja(ancho - w - 6, y + 6, w, 17, 3); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; caja(ancho - w - 4.5, y + 7.5, w - 3, 14, 2); ctx.stroke();
    texto(nombre, ancho - w / 2 - 6, y + 18, 10, '#ffffff');
  }

  // Lo que has construido se ve: junto al barrio...
  function obrasDelBarrio(S, t) {
    const y = geo.arriba, hay = k => k in S.obras;
    if (hay('parque')) {
      const x = ancho * 0.2;
      ctx.fillStyle = '#6fae4a'; elipse(x, y - 6, 52, 8);
      ctx.fillStyle = '#b9b3a4'; elipse(x, y - 6, 12, 4); ctx.fillStyle = '#6fc0e0'; elipse(x, y - 7, 9, 2.6);
      ctx.strokeStyle = '#d6f0fa'; ctx.lineWidth = 1.4;
      for (let k = -1; k < 2; k++) { ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.quadraticCurveTo(x + k * 5, y - 21 - Math.sin(t / 200) * 1.5, x + k * 8, y - 8); ctx.stroke(); }
      for (const d of [-42, -28, 27, 42]) arbol(x + d, y - 14, 6, { copa: '#3f8a3a', copa2: '#5fae4e' });
    }
    if (hay('carril')) {
      ctx.fillStyle = '#b8483a'; ctx.fillRect(0, y - 1, ancho, 5);
      ctx.fillStyle = '#ffffffa0'; for (let x = 4; x < ancho; x += 16) ctx.fillRect(x, y + 1, 7, 1);
      for (let k = 0; k < 2; k++) {
        const x = (t / (19 + k * 6) + k * 170) % (ancho + 30) - 15;
        ctx.strokeStyle = '#23282a'; ctx.lineWidth = 1.2;
        for (const d of [-4, 4]) { ctx.beginPath(); ctx.arc(x + d, y - 1, 2.8, 0, 7); ctx.stroke(); }
        persona(x, y - 2, k + 2, 0);
      }
    }
    if (hay('pantalla')) for (let x = 0, k = 0; x < ancho; x += 17, k++) {
      ctx.fillStyle = k % 2 ? '#9fc9b8' : '#86b7a4'; ctx.fillRect(x, y + 3, 15.5, 6);
      ctx.fillStyle = '#5f6b6e'; ctx.fillRect(x + 15.5, y + 2, 1.5, 8);
    }
  }

  // Reloj en las naves a las que se les acaba el contrato
  function vencimientos(S, lista) {
    for (const i of lista || []) {
      const l = geo.lotes[i], x = l.x + l.w - 9, y = l.y + 9;
      ctx.fillStyle = '#ffffff'; elipse(x, y, 9, 9); ctx.fillStyle = '#c4622d'; elipse(x, y, 7.5, 7.5);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; linea(x, y, x, y - 4.5); linea(x, y, x + 3.4, y + 1.6);
    }
  }

  // Marca entre dos naves pegadas que se ayudan (+) o se estorban (!)
  function union({ i, j, par }) {
    const a = geo.lotes[i], b = geo.lotes[j];
    const x = (a.x + a.w / 2 + b.x + b.w / 2) / 2, y = j === i + 1 ? a.y + a.h * 0.72 : (a.y + a.h + b.y) / 2;
    ctx.fillStyle = '#ffffff'; elipse(x, y, 8.5, 8.5);
    ctx.fillStyle = par.bien ? '#3f7d4e' : '#b23a3a'; elipse(x, y, 7, 7);
    texto(par.bien ? '+' : '!', x, y + 4.2, 12, '#ffffff');
  }

  // ---------- Tiempo, noche y números que suben ----------
  function tiempoQueHace(S, est, t) {
    const lluvia = est === 'invierno' && S.mes % 2 === 1;
    if (lluvia) {
      ctx.strokeStyle = '#dfeaf266'; ctx.lineWidth = 1;
      for (let k = 0; k < 45; k++) {
        const x = (k * 97 + t / 9) % (ancho + 30) - 15, y = (k * 61 + t / 2.6) % alto;
        linea(x, y, x - 2, y + 8);
      }
    } else if (est === 'otoño') {
      for (let k = 0; k < 12; k++) {
        ctx.fillStyle = k % 2 ? '#c4702dcc' : '#d9a03acc';
        elipse((k * 83 + t / 38 + Math.sin(t / 600 + k) * 9) % ancho, (k * 71 + t / 28) % alto, 2.6, 1.5);
      }
    }
  }

  function noche(S, t) {
    const f = (t - nocheDesde) / 900;
    if (f < 0 || f >= 1) return;
    const a = Math.sin(f * Math.PI);
    ctx.fillStyle = 'rgba(16,24,52,' + (a * 0.6).toFixed(2) + ')';
    ctx.fillRect(0, 0, ancho, alto);
    ctx.fillStyle = 'rgba(255,214,120,' + (a * 0.85).toFixed(2) + ')';
    geo.lotes.forEach((l, i) => {
      const p = S.parcelas[i];
      if (!p.tipo || p.tipo === 'obras' || p.tipo === 'solar') return;
      for (let k = 0; k < 4; k++) ctx.fillRect(l.x + l.w * (0.15 + k * 0.17), l.y + l.h * 0.5, 6, 5);
    });
  }

  function pintaFlotantes(t) {
    flotantes = flotantes.filter(f => t - f.desde < 1500);
    for (const f of flotantes) {
      const k = (t - f.desde) / 1500, l = geo.lotes[f.i];
      if (k < 0 || !l) continue;
      ctx.globalAlpha = k < 0.7 ? 1 : (1 - k) / 0.3;
      const x = l.x + l.w / 2, y = l.y + l.h * 0.55 - k * 34;
      ctx.font = '800 13px ' + LETRA;
      const w = ctx.measureText(f.txt).width + 12;
      ctx.fillStyle = f.bien ? '#2e6040' : '#b23a3a'; caja(x - w / 2, y - 13, w, 18, 9); ctx.fill();
      texto(f.txt, x, y + 0.5, 13, '#ffffff');
      ctx.globalAlpha = 1;
    }
  }

  // ---------- Viñeta de la portada ----------
  function vineta(canvas, t) {
    const guardado = [ctx, ancho, alto, geo];
    const r = canvas.getBoundingClientRect(), k = Math.min(2.5, window.devicePixelRatio || 1);
    ctx = canvas.getContext('2d'); ancho = r.width; alto = r.height;
    if (canvas.width !== Math.round(ancho * k)) { canvas.width = Math.round(ancho * k); canvas.height = Math.round(alto * k); }
    ctx.setTransform(k, 0, 0, k, 0, 0);
    geo = { arriba: 54 };
    const C = ESTACIONES.primavera;
    barrio({ vecinos: 60 }, t, C);
    ctx.fillStyle = C.hierba; ctx.fillRect(0, 54, ancho, alto);
    ctx.fillStyle = '#4b5052'; ctx.fillRect(0, alto - 18, ancho, 18);
    ctx.fillStyle = '#e8e3d38c'; for (let x = 0; x < ancho; x += 22) ctx.fillRect(x, alto - 9, 11, 1.4);
    const fila = ['obrador', 'cervecera', 'gigante', 'logistica', 'ocio'], w = ancho / fila.length;
    fila.forEach((tipo, i) => edificio({ tipo, nom: 'x' }, i, { x: i * w + 4, w: w - 7, yb: alto - 27, h: Math.min(alto - 82, w * 1.05) }, t, 8));
    vehiculo(t / 26, alto - 16, 1, 1); vehiculo(t / 31 + 150, alto - 8, -1, 2);
    [ctx, ancho, alto, geo] = guardado;
  }

  // Dibuja en otro lienzo con los mismos trazos
  function con(otro, f) { const antes = ctx; ctx = otro; try { f(); } finally { ctx = antes; } }

  // ---------- Trazos ----------
  function linea(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  function elipse(x, y, a, b) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, 7); ctx.fill(); }
  function poli(pts) { ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); }
  function caja(x, y, w, h, r) {
    const q = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath(); ctx.moveTo(x + q, y);
    ctx.arcTo(x + w, y, x + w, y + h, q); ctx.arcTo(x + w, y + h, x, y + h, q);
    ctx.arcTo(x, y + h, x, y, q); ctx.arcTo(x, y, x + w, y, q); ctx.closePath();
  }
  function texto(txt, x, y, fs, color) {
    ctx.font = '800 ' + fs + 'px ' + LETRA; ctx.textAlign = 'center'; ctx.fillStyle = color;
    ctx.fillText(txt, x, y); ctx.textAlign = 'left';
  }
  function recorta(txt, max, fs) {
    ctx.font = '800 ' + fs + 'px ' + LETRA;
    if (ctx.measureText(txt).width <= max) return txt;
    while (txt.length > 3 && ctx.measureText(txt + '…').width > max) txt = txt.slice(0, -1);
    return txt.trim() + '…';
  }
  // Un nombre en una o dos líneas
  function parte(txt, max, fs) {
    ctx.font = '800 ' + fs + 'px ' + LETRA;
    if (ctx.measureText(txt).width <= max) return [txt];
    const pal = txt.split(' ');
    let una = pal.shift();
    while (pal.length > 1 && ctx.measureText(una + ' ' + pal[0]).width <= max) una += ' ' + pal.shift();
    return [recorta(una, max, fs), recorta(pal.join(' '), max, fs)];
  }
  const mezcla = (c, d, f) => '#' + [1, 3, 5].map(k => Math.round(parseInt(c.substr(k, 2), 16) * (1 - f) + d * f).toString(16).padStart(2, '0')).join('');
  const oscuro = c => mezcla(c, 0, 0.25), claro = c => mezcla(c, 255, 0.2);
  function azarDe(sem) { let s = sem; return () => (s = (s * 16807 + 11) % 2147483647) / 2147483647; }

  function toca(x, y) {
    if (!geo) return -1;
    return geo.lotes.findIndex(l => x >= l.x - 3 && x <= l.x + l.w + 3 && y >= l.y - 3 && y <= l.y + l.h + 3);
  }

  return { monta, pinta, ajusta, toca, flota, estrena, anochece, limpia, vineta, con, trazos: { linea, elipse, poli, caja, texto, edificio, persona, vehiculo, arbol } };
})();
if (typeof module !== 'undefined') module.exports = Dibujo;
