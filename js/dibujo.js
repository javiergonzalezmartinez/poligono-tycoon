/* Dibujo del polígono. Todo con código: naves, árboles, camiones y pancartas. */
const Dibujo = (() => {
  'use strict';
  const TIPOS = (typeof Datos !== 'undefined' ? Datos : require('./datos.js')).TIPOS;
  const ESCENARIOS = (typeof Datos !== 'undefined' ? Datos : require('./datos.js')).ESCENARIOS;

  let cv = null, ctx = null, dpr = 1, ancho = 0, alto = 0, geo = null, S = null;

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

  function reparte(estado) {
    const e = ESCENARIOS[estado.esc];
    const m = 10, calle = 15, arriba = 40, abajo = 24;
    const pw = (ancho - 2 * m - calle * (e.W - 1)) / e.W;
    const ph = (alto - arriba - abajo - 2 * m - calle * (e.H - 1)) / e.H;
    const lotes = [];
    for (let i = 0; i < e.H; i++) {
      for (let j = 0; j < e.W; j++) {
        lotes.push({
          x: m + j * (pw + calle),
          y: arriba + m + i * (ph + calle),
          w: pw, h: ph
        });
      }
    }
    return { lotes, arriba, abajo, m, calle, e, pw, ph };
  }

  function pinta(estado, tiempo) {
    if (!ctx) return;
    S = estado;
    if (!geo) geo = reparte(estado);
    const t = tiempo || 0;

    ctx.clearRect(0, 0, ancho, alto);

    // ---------- Asfalto ----------
    ctx.fillStyle = '#4b5052';
    ctx.fillRect(0, 0, ancho, alto);
    ctx.fillStyle = '#454a4c';
    for (let y = 0; y < alto; y += 7) ctx.fillRect(0, y, ancho, 1);

    // Líneas discontinuas de las calles
    ctx.strokeStyle = '#e8e3d3aa';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 12]);
    for (let i = 1; i < geo.e.H; i++) {
      const y = geo.lotes[i * geo.e.W].y - geo.calle / 2;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(ancho, y); ctx.stroke();
    }
    for (let j = 1; j < geo.e.W; j++) {
      const x = geo.lotes[j].x - geo.calle / 2;
      ctx.beginPath(); ctx.moveTo(x, geo.arriba); ctx.lineTo(x, alto - geo.abajo); ctx.stroke();
    }
    ctx.setLineDash([]);

    // ---------- Casas de los vecinos (arriba) ----------
    ctx.fillStyle = '#8d9a6b';
    ctx.fillRect(0, 0, ancho, geo.arriba);
    ctx.fillStyle = '#7b8859';
    ctx.fillRect(0, geo.arriba - 3, ancho, 3);
    casas(estado, t);

    // ---------- Parcelas ----------
    for (let i = 0; i < geo.lotes.length; i++) {
      const p = estado.parcelas[i];
      if (!p) continue;
      const l = geo.lotes[i];
      if (!p.tipo) parcelaVacia(l, i, estado, t);
      else nave(l, p, i, estado, t);
    }

    // ---------- Camiones ----------
    camiones(estado, t);

    // ---------- Entrada ----------
    entrada(estado, t);
  }

  // ---------- Piezas ----------
  function parcelaVacia(l, i, estado, t) {
    const s = Math.min(l.w, l.h);
    const base = ['#cdbb92', '#c9b78c', '#d2c096'][i % 3];
    ctx.fillStyle = base;
    redondea(l.x, l.y, l.w, l.h, 6); ctx.fill();
    ctx.strokeStyle = '#a08e63';
    ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]);
    redondea(l.x + 2, l.y + 2, l.w - 4, l.h - 4, 5); ctx.stroke();
    ctx.setLineDash([]);

    // matojos
    ctx.fillStyle = '#a9a066';
    const sem = i * 7919 + 13;
    for (let k = 0; k < 7; k++) {
      const x = l.x + 8 + ((sem * (k + 3) * 37) % Math.max(1, l.w - 16));
      const y = l.y + 10 + ((sem * (k + 5) * 53) % Math.max(1, l.h - 20));
      ctx.beginPath(); ctx.ellipse(x, y, 4.5, 2.6, 0, 0, 7); ctx.fill();
    }
    if (i % 4 === 2) arbol(l.x + l.w - 12, l.y + l.h - 12, 7);
    if (i % 5 === 1) arbol(l.x + 12, l.y + l.h - 14, 6);

    const cx = l.x + l.w / 2, cy = l.y + l.h / 2;
    const r = Math.min(15, l.w * 0.19);
    ctx.strokeStyle = '#8d7c52aa';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.arc(cx, cy - r - 6, r, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.5, cy - r - 6); ctx.lineTo(cx + r * 0.5, cy - r - 6);
    ctx.moveTo(cx, cy - r - 6 - r * 0.5); ctx.lineTo(cx, cy - r - 6 + r * 0.5);
    ctx.stroke();

    ctx.fillStyle = '#7a6a44';
    ctx.font = '700 ' + Math.max(9, Math.round(s * 0.115)) + 'px "Nunito Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PARCELA ' + (i + 1), cx, cy + r + 4);
    ctx.font = '700 ' + Math.max(8, Math.round(s * 0.09)) + 'px "Nunito Sans", sans-serif';
    ctx.fillStyle = '#8d7c52';
    ctx.fillText('suelo libre', cx, cy + r + 16);
    ctx.textAlign = 'left';
  }

  function nave(l, p, i, estado, t) {
    const T = TIPOS[p.tipo];
    const obras = p.tipo === 'obras';
    const col = obras ? '#8d8a80' : T.color, techo = obras ? '#a5a29a' : T.techo;

    // suelo del lote
    ctx.fillStyle = obras ? '#b9b3a4' : '#c3b188';
    redondea(l.x, l.y, l.w, l.h, 6); ctx.fill();

    const mx = l.x + l.w * 0.07, mw = l.w * 0.86;
    const mh = Math.min(l.h * 0.72, l.w * 1.02);
    const my = l.y + l.h * 0.07;

    // sombra
    ctx.fillStyle = '#00000026';
    redondea(mx + 3, my + 5, mw, mh, 4); ctx.fill();

    // tejado
    ctx.fillStyle = techo;
    redondea(mx, my, mw, mh, 3); ctx.fill();
    ctx.fillStyle = col;
    redondea(mx, my + mh * 0.52, mw, mh * 0.48, 3); ctx.fill();

    if (obras) {
      ctx.strokeStyle = '#e8c93c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + mw, my + mh); ctx.stroke();
      ctx.strokeStyle = '#2b2b2b';
      ctx.beginPath(); ctx.moveTo(mx + 6, my); ctx.lineTo(mx + mw, my + mh - 6); ctx.stroke();
      ctx.fillStyle = '#4a4a4a';
      ctx.fillRect(mx + mw * 0.55, my + 6, 3, mh * 0.7);
      ctx.fillRect(mx + mw * 0.55 - 12, my + 6, 28, 3);
      ctx.fillStyle = '#6b6b62';
      ctx.font = '700 10px "Nunito Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('OBRAS', mx + mw / 2, my + mh + 16);
      ctx.textAlign = 'left';
      return;
    }

    // detalles del tejado
    if (p.tipo === 'pyme') {
      ctx.fillStyle = '#00000022';
      for (let k = 1; k < 4; k++) ctx.fillRect(mx + (mw / 4) * k, my, 2, mh * 0.5);
      ctx.fillStyle = '#7d4a1d';
      ctx.fillRect(mx + mw * 0.76, my - 8, 6, 12);           // chimenea
      ctx.fillStyle = '#3a3a3a';
      ctx.fillRect(mx + mw * 0.18, my + mh * 0.62, mw * 0.22, mh * 0.3);  // puerta
      ctx.fillStyle = '#e0d9c6';
      for (let k = 0; k < 2; k++) ctx.fillRect(mx + mw * 0.62 + k * 12, my + mh * 0.7, 9, 7);
    } else if (p.tipo === 'cervecera') {
      ctx.fillStyle = '#00000020';
      for (let k = 1; k < 3; k++) ctx.fillRect(mx + (mw / 3) * k, my, 2, mh * 0.5);
      // depósitos
      for (let k = 0; k < 3; k++) {
        const cx = mx + mw * (0.22 + k * 0.26), cy = my + mh * 0.74, r = Math.min(mw, mh) * 0.11;
        ctx.fillStyle = '#c9ccce';
        ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.86, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#8d9497'; ctx.lineWidth = 1.5; ctx.stroke();
      }
      humo(mx + mw * 0.22, my + mh * 0.7, t, '#ffffff88');
    } else if (p.tipo === 'logistica') {
      ctx.fillStyle = '#b9d4e6';
      for (let k = 0; k < 4; k++) ctx.fillRect(mx + mw * (0.08 + k * 0.22), my + mh * 0.12, mw * 0.14, mh * 0.14);
      ctx.fillStyle = '#2f3336';
      for (let k = 0; k < 3; k++) ctx.fillRect(mx + mw * (0.1 + k * 0.28), my + mh * 0.66, mw * 0.18, mh * 0.24);
      ctx.fillStyle = '#d8d8d8';
      ctx.fillRect(mx + mw * 0.72, my + mh * 0.8, mw * 0.2, mh * 0.12);  // trailer
    } else if (p.tipo === 'gigante') {
      ctx.fillStyle = '#1f2630';
      for (let k = 0; k < 6; k++) {
        ctx.fillRect(mx + mw * (0.07 + (k % 3) * 0.3), my + mh * (0.14 + Math.floor(k / 3) * 0.34), mw * 0.2, mh * 0.2);
      }
      ctx.strokeStyle = '#5aa8e0aa'; ctx.lineWidth = 2;
      redondea(mx - 2, my - 2, mw + 4, mh + 4, 4); ctx.stroke();
      const pulso = 0.35 + 0.25 * Math.sin(t / 420);
      ctx.fillStyle = 'rgba(90,168,224,' + pulso.toFixed(2) + ')';
      ctx.fillRect(mx + mw * 0.42, my + mh * 0.44, mw * 0.16, mh * 0.1);
    } else if (p.tipo === 'solar') {
      ctx.fillStyle = '#2f4d7a';
      const filas = 4, cols = 3;
      for (let f = 0; f < filas; f++) {
        for (let c = 0; c < cols; c++) {
          const x = mx + mw * (0.08 + c * 0.3), y = my + mh * (0.12 + f * 0.2);
          ctx.beginPath();
          ctx.moveTo(x, y + mh * 0.12);
          ctx.lineTo(x + mw * 0.22, y + mh * 0.12);
          ctx.lineTo(x + mw * 0.24, y);
          ctx.lineTo(x + mw * 0.02, y);
          ctx.closePath(); ctx.fill();
        }
      }
      ctx.strokeStyle = '#4a4a4a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(mx, my + mh * 0.98); ctx.lineTo(mx + mw, my + mh * 0.98); ctx.stroke();
    }

    // patio de maniobras
    const patioY = my + mh + 3;
    const patioH = (l.y + l.h - 7) - patioY;
    if (patioH > 10) {
      ctx.fillStyle = '#bdb29a';
      redondea(mx, patioY, mw, patioH, 3); ctx.fill();
      ctx.strokeStyle = '#a89c82'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(mx + mw * 0.5, patioY); ctx.lineTo(mx + mw * 0.5, patioY + patioH); ctx.stroke();
      // cajas y palés
      ctx.fillStyle = p.tipo === 'gigante' ? '#39414f' : '#a08a63';
      ctx.fillRect(mx + mw * 0.08, patioY + patioH * 0.2, mw * 0.16, patioH * 0.34);
      ctx.fillRect(mx + mw * 0.3, patioY + patioH * 0.42, mw * 0.13, patioH * 0.28);
      if (patioH > 26) {
        // coche aparcado
        const cy2 = patioY + patioH * 0.62;
        ctx.fillStyle = '#6b7f8d';
        redondea(mx + mw * 0.6, cy2, mw * 0.28, patioH * 0.22, 2); ctx.fill();
        ctx.fillStyle = '#9fb3bf';
        redondea(mx + mw * 0.64, cy2 + 2, mw * 0.18, patioH * 0.1, 2); ctx.fill();
      }
    }

    // rótulo
    const nombre = p.nom || '';
    const fs = Math.max(8.5, Math.min(11, l.w / (nombre.length * 0.58)));
    ctx.font = '700 ' + fs.toFixed(1) + 'px "Nunito Sans", sans-serif';
    ctx.textAlign = 'center';
    const tx = l.x + l.w / 2;
    const ty = Math.min(l.y + l.h - 6, my + mh + 14);
    ctx.fillStyle = '#00000055';
    ctx.fillText(recorta(nombre, l.w - 8, fs), tx + 0.6, ty + 0.6);
    ctx.fillStyle = '#2f3336';
    ctx.fillText(recorta(nombre, l.w - 8, fs), tx, ty);
    ctx.textAlign = 'left';

    // árboles en algunas parcelas
    if (i % 3 === 1) {
      arbol(l.x + l.w - 9, l.y + l.h - 8, 6);
    }
  }

  function recorta(txt, maxw, fs) {
    if (!txt) return '';
    ctx.save();
    ctx.font = '700 ' + fs.toFixed(1) + 'px "Nunito Sans", sans-serif';
    let t = txt;
    if (ctx.measureText(t).width > maxw) {
      while (t.length > 3 && ctx.measureText(t + '…').width > maxw) t = t.slice(0, -1);
      t = t.trim() + '…';
    }
    ctx.restore();
    return t;
  }

  function humo(x, y, t, color) {
    ctx.fillStyle = color;
    for (let k = 0; k < 3; k++) {
      const f = ((t / 1600 + k / 3) % 1);
      const r = 2 + f * 7;
      ctx.globalAlpha = (1 - f) * 0.7;
      ctx.beginPath(); ctx.arc(x + Math.sin((t / 700) + k) * 4, y - f * 24, r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function arbol(x, y, r) {
    ctx.fillStyle = '#5d7a3a';
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#6f8f45';
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.62, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a4a3a';
    ctx.fillRect(x - 1, y + r * 0.5, 2, 4);
  }

  function casas(estado, t) {
    const y = geo.arriba - 5;
    const n = Math.max(6, Math.round(ancho / 46));
    const enfado = estado.vecinos < 45;
    for (let k = 0; k < n; k++) {
      const x = 10 + k * (ancho - 20) / n;
      const w = (ancho - 20) / n - 8, h = 13;
      ctx.fillStyle = k % 2 ? '#d8cdb4' : '#cdbf9f';
      ctx.fillRect(x, y - h, w, h);
      ctx.fillStyle = k % 2 ? '#8d5a3a' : '#7c4e33';
      ctx.beginPath();
      ctx.moveTo(x - 2, y - h); ctx.lineTo(x + w / 2, y - h - 8); ctx.lineTo(x + w + 2, y - h);
      ctx.closePath(); ctx.fill();
      if (enfado && k % 3 === 0) {
        ctx.fillStyle = '#f2efe3';
        ctx.fillRect(x + w / 2 - 3, y - h - 16, 6, 5);
        ctx.fillStyle = '#b23a3a';
        ctx.fillRect(x + w / 2 - 1, y - h - 15, 2, 3);
      }
    }
    ctx.fillStyle = '#6f7a5a';
    ctx.fillRect(0, y, ancho, 2);
  }

  function camiones(estado, t) {
    const y = alto - geo.abajo + 6;
    const cuantos = 1 + Math.min(3, Math.floor((estado.parcelas.filter(p => p.tipo && p.tipo !== 'obras').length) / 3));
    for (let k = 0; k < cuantos; k++) {
      const vel = 34 + k * 9;
      const x = ((t / 1000) * vel + k * 180) % (ancho + 90) - 45;
      ctx.fillStyle = '#00000030';
      ctx.fillRect(x + 2, y + 11, 26, 3);
      ctx.fillStyle = k % 2 ? '#e8a33d' : '#dcdcd4';
      ctx.fillRect(x, y, 20, 9);
      ctx.fillStyle = k % 2 ? '#c9862a' : '#c9c9c0';
      ctx.fillRect(x + 20, y + 2, 7, 7);
      ctx.fillStyle = '#2b2b2b';
      ctx.beginPath(); ctx.arc(x + 5, y + 10, 2, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 22, y + 10, 2, 0, 7); ctx.fill();
    }
  }

  function entrada(estado, t) {
    // rotonda a la izquierda de la franja inferior
    const y = alto - geo.abajo + 6;
    const cx = 26, r = 11;
    ctx.fillStyle = '#5c6265';
    ctx.beginPath(); ctx.arc(cx, y + 4, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#6f8f45';
    ctx.beginPath(); ctx.arc(cx, y + 4, r - 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#8d8a80';
    ctx.fillRect(ancho - 96, y - 3, 90, 14);
    ctx.fillStyle = '#e8e3d3';
    ctx.font = '700 9px "Nunito Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('POLÍGONO', ancho - 10, y + 7);
    ctx.textAlign = 'left';
  }

  function redondea(x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function toca(x, y) {
    if (!geo) return -1;
    for (let i = 0; i < geo.lotes.length; i++) {
      const l = geo.lotes[i];
      if (x >= l.x - 3 && x <= l.x + l.w + 3 && y >= l.y - 3 && y <= l.y + l.h + 3) return i;
    }
    return -1;
  }

  return { monta, pinta, ajusta, toca, get geo() { return geo; } };
})();
if (typeof module !== 'undefined') module.exports = Dibujo;
