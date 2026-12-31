/* Motor del juego. No toca la pantalla: se puede ejecutar en Node. */
const Motor = (() => {
  'use strict';
  const D = typeof Datos !== 'undefined' ? Datos : require('./datos.js');
  const { TIPOS, NOMBRES, ESCENARIOS, OBRAS, SUCESOS, TEXTOS } = D;

  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const MANTENIMIENTO = 400;      // €/mes por nave
  const IMPUESTO = 18;            // €/mes por puesto de trabajo
  const MULTA = 900;              // €/mes por punto por encima del tope
  const QUIEBRA = -60000;

  // ---------- Utilidades ----------
  const azar = S => {
    S.sem = (S.sem + 0x6D2B79F5) | 0;
    let t = Math.imul(S.sem ^ S.sem >>> 15, 1 | S.sem);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const entre = (S, a, b) => a + Math.round((b - a) * azar(S));
  const elige = (S, lista) => lista[Math.floor(azar(S) * lista.length)];
  const lim = (v, a, b) => v < a ? a : v > b ? b : v;
  const miles = n => String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g, '.');
  const euros = n => (Math.round(n) < 0 ? '−' : '') + miles(n) + ' €';
  const pct = n => Math.round(n * 100) + ' %';

  const nombreMes = m => MESES[((m % 12) + 12) % 12];
  const año = (S, m = S.mes) => 2027 + Math.floor(m / 12);

  // ---------- Crear partida ----------
  function nueva(ide) {
    const e = ESCENARIOS[ide];
    if (!e) throw new Error('Polígono desconocido: ' + ide);
    const S = {
      esc: ide, mes: 0, meses: e.meses,
      caja: e.caja, vecinos: e.vecinos, fama: 50,
      aguaTope: e.agua, luzTope: e.luz,
      parcelas: Array.from({ length: e.W * e.H }, (_, i) => ({
        i, tipo: null, nom: null, renta: 0, empleo: 0, agua: 0, luz: 0, quejas: 0, desde: null, revisado: false
      })),
      ofertas: [], efectos: [], log: [], usados: [],
      obras: {}, pendiente: null, fin: false, motivo: '', estrellas: 0,
      sem: 20261231
    };
    generaOfertas(S);
    nota(S, e.nota, '');
    return S;
  }

  // ---------- Ofertas ----------
  const PESOS = {
    pyme: 38, cervecera: 17, logistica: 18, solar: 12, gigante: 15
  };

  function generaOfertas(S) {
    const e = ESCENARIOS[S.esc];
    const cuantas = 3;
    S.ofertas = [];
    for (let k = 0; k < cuantas; k++) {
      const tipo = escogeTipo(S, e);
      S.ofertas.push(creaOferta(S, tipo));
    }
  }

  function escogeTipo(S, e) {
    const lista = [];
    for (const t in PESOS) {
      let p = PESOS[t];
      if (t === 'gigante') {
        if (S.mes < 4 || S.fama < 42) continue;
        p += S.fama / 8;
        if (e.mods && e.mods.seco) p *= 0.5;
      }
      if (t === 'solar' && S.mes < 2) p *= 0.5;
      for (let i = 0; i < Math.max(1, Math.round(p)); i++) lista.push(t);
    }
    return elige(S, lista);
  }

  function creaOferta(S, tipo) {
    const T = TIPOS[tipo], e = ESCENARIOS[S.esc];
    const mod = (e.mods && e.mods.renta && e.mods.renta[tipo]) || 1;
    const factor = 0.9 + S.fama / 500;           // fama 50 → 1,00 · fama 100 → 1,10
    const usados = S.parcelas.filter(p => p.nom).map(p => p.nom);
    const libres = (NOMBRES[tipo] || []).filter(n => usados.indexOf(n) < 0);
    return {
      id: tipo + '-' + Math.floor(azar(S) * 1e6),
      tipo,
      nom: libres.length ? elige(S, libres) : elige(S, NOMBRES[tipo]),
      obra: Math.round(entre(S, T.obra[0], T.obra[1]) / 1000) * 1000,
      entrada: Math.round(entre(S, T.entrada[0], T.entrada[1]) / 1000) * 1000,
      renta: Math.round(entre(S, T.renta[0], T.renta[1]) * mod * factor / 50) * 50,
      empleo: entre(S, T.empleo[0], T.empleo[1]),
      agua: T.agua, luz: T.luz,
      quejas: T.quejas * ((e.mods && e.mods.quejas && e.mods.quejas[tipo]) || 1)
    };
  }

  // ---------- Firmar, derribar, subir canon ----------
  function firmar(S, iOferta, iParcela) {
    const o = S.ofertas[iOferta], p = S.parcelas[iParcela];
    if (!o || !p || p.tipo) return { ok: false, txt: 'Esa parcela ya está ocupada.' };
    if (S.caja < o.obra) return { ok: false, txt: 'No te llega la caja para urbanizar: faltan ' + euros(o.obra - S.caja) + '.' };
    S.caja += o.entrada - o.obra;
    p.tipo = o.tipo; p.nom = o.nom; p.renta = o.renta; p.empleo = o.empleo;
    p.agua = o.agua; p.luz = o.luz; p.quejas = o.quejas; p.desde = S.mes; p.revisado = false;
    S.ofertas.splice(iOferta, 1);
    nota(S, o.nom + ' firma en la parcela ' + (iParcela + 1) + '. Entrada de ' + euros(o.entrada) + ' y ' + euros(o.renta) + ' al mes.', 'dinero');
    return { ok: true, txt: o.nom + ' ya está dentro.' };
  }

  function derribar(S, iParcela) {
    const p = S.parcelas[iParcela];
    if (!p || !p.tipo) return { ok: false };
    const nom = p.nom;
    p.tipo = null; p.nom = null; p.renta = 0; p.empleo = 0; p.agua = 0; p.luz = 0; p.quejas = 0; p.desde = null;
    vecinos(S, 2);
    nota(S, 'Demueles lo de ' + nom + ' en la parcela ' + (iParcela + 1) + '. Queda suelo libre.', '');
    return { ok: true };
  }

  function subirCanon(S, iParcela) {
    const p = S.parcelas[iParcela];
    if (!p || !p.tipo || p.tipo === 'obras' || p.revisado) return { ok: false, txt: 'Ese contrato ya está revisado.' };
    p.revisado = true;
    if (azar(S) < 0.18) {
      const nom = p.nom;
      p.tipo = null; p.nom = null; p.renta = 0; p.empleo = 0; p.agua = 0; p.luz = 0; p.quejas = 0;
      nota(S, nom + ' se pira al polígono de al lado después de la subida. Se queda la parcela ' + (iParcela + 1) + ' vacía.', 'mal');
      return { ok: true, txt: nom + ' se ha ido. A veces sale mal.' };
    }
    const sube = Math.round(p.renta * 0.12 / 50) * 50;
    p.renta += sube;
    p.quejas += 1;
    nota(S, 'Subes el canon a ' + p.nom + ': +' + euros(sube) + ' al mes.', 'dinero');
    return { ok: true, txt: '+' + euros(sube) + ' al mes. Protestan un poco y pagan.' };
  }

  // ---------- Obras ----------
  function comprarObra(S, id) {
    const o = OBRAS[id];
    if (!o || (id in S.obras)) return { ok: false };
    if (S.caja < o.precio) return { ok: false, txt: 'Faltan ' + euros(o.precio - S.caja) + '.' };
    S.caja -= o.precio;
    S.obras[id] = S.mes;
    if (o.agua) S.aguaTope += o.agua;
    if (o.luz) S.luzTope += o.luz;
    if (o.vecinos) vecinos(S, o.vecinos);
    if (o.fama) S.fama = lim(S.fama + o.fama, 0, 100);
    nota(S, 'Obra terminada: ' + o.n + ' (' + euros(o.precio) + ').', 'dinero');
    return { ok: true, txt: o.n + ' en marcha.' };
  }

  // ---------- Cuentas ----------
  function totales(S) {
    const t = { empleo: 0, renta: 0, agua: 0, luz: 0, quejas: 0, naves: 0 };
    for (const p of S.parcelas) {
      if (!p.tipo || p.tipo === 'obras') continue;
      t.naves++; t.empleo += p.empleo; t.renta += p.renta;
      t.agua += p.agua; t.luz += p.luz;
      let q = p.quejas;
      if (S.obras.pantalla && (p.tipo === 'cervecera' || p.tipo === 'gigante')) q *= 0.5;
      if (S.obras.rotonda && p.tipo === 'logistica') q *= 0.5;
      t.quejas += q;
    }
    for (const ef of S.efectos) if (ef.k === 'quejas') t.quejas *= (1 + ef.v / 100);
    t.quejas = Math.round(t.quejas * 10) / 10;
    return t;
  }

  function topes(S) {
    let agua = S.aguaTope, luz = S.luzTope;
    for (const ef of S.efectos) {
      if (ef.k === 'agua') agua += ef.v;
      if (ef.k === 'luz') luz += ef.v;
    }
    return { agua: Math.max(10, agua), luz: Math.max(10, luz) };
  }

  function exceso(S) {
    const t = totales(S), c = topes(S);
    return Math.max(0, Math.round(t.agua - c.agua)) + Math.max(0, Math.round(t.luz - c.luz));
  }

  function cuentas(S) {
    const t = totales(S), ex = exceso(S);
    const filas = [
      { n: 'Cánones de las naves', v: t.renta, bien: true },
      { n: 'Impuesto de actividades (' + t.empleo + ' empleos)', v: t.empleo * IMPUESTO, bien: true },
      { n: 'Mantenimiento (' + t.naves + ' naves)', v: -t.naves * MANTENIMIENTO, bien: false },
      { n: 'Multa por pasarse de red', v: -ex * MULTA, bien: false }
    ];
    const total = filas.reduce((a, f) => a + f.v, 0);
    return { filas, total, ex };
  }

  // ---------- Pasar mes ----------
  function pasarMes(S) {
    if (S.fin) return { fin: true };
    if (S.pendiente) return { pendiente: true, suceso: S.pendiente.ev };
    const c = cuentas(S);
    const t = totales(S);
    S.caja += c.total;

    // Vecinos: la carga industrial pesa, el parque ayuda
    const parque = S.obras.parque ? 1 : 0;
    const d = 3 - 0.85 * Math.sqrt(t.quejas) - c.ex * 0.6 + parque;
    vecinos(S, d);

    // Fama: se acerca al empleo que tienes, con suavidad
    const objetivo = lim(38 + t.empleo / 14, 0, 100);
    S.fama = lim(S.fama + (objetivo > S.fama ? 1 : objetivo < S.fama - 2 ? -1 : 0), 0, 100);

    // Efectos temporales
    S.efectos = S.efectos.filter(ef => (--ef.meses) > 0);

    S.mes++;
    nota(S, 'Mes cerrado: ' + (c.total >= 0 ? '+' : '') + euros(c.total) + '.', c.total >= 0 ? 'bien' : 'mal');

    let suceso = null;
    if (S.mes < S.meses) {
      generaOfertas(S);
      if (azar(S) < 0.62) suceso = sacaSuceso(S);
    }
    if (S.caja < QUIEBRA) { S.fin = true; S.motivo = 'quiebra'; }
    else if (S.vecinos <= 0) { S.fin = true; S.motivo = 'censura'; }
    else if (S.mes >= S.meses) { S.fin = true; S.motivo = 'plazo'; }
    if (S.fin) cierra(S);
    return { suceso, fin: S.fin, cuentas: c };
  }

  function cierra(S) {
    S.estrellas = objetivos(S).filter(o => o.hecho).length;
    const t = totales(S);
    const txt = S.motivo === 'quiebra' ? TEXTOS.quiebra : S.motivo === 'censura' ? TEXTOS.censura
      : S.estrellas >= 2 ? TEXTOS.finalBien : TEXTOS.finalMal;
    nota(S, txt, S.estrellas >= 2 ? 'bien' : 'mal');
  }

  function objetivos(S) {
    const t = totales(S);
    return ESCENARIOS[S.esc].objetivos.map(o => {
      const v = o.k === 'empleo' ? t.empleo : o.k === 'caja' ? S.caja : o.k === 'vecinos' ? S.vecinos : 0;
      return { ...o, actual: v, hecho: v >= o.v };
    });
  }

  // ---------- Sucesos ----------
  function sacaSuceso(S) {
    const e = ESCENARIOS[S.esc];
    const posibles = SUCESOS.filter(ev => {
      if (ev.cond && !ev.cond(S)) return false;
      if (S.usados.indexOf(ev.id) >= 0) return false;
      return true;
    });
    if (!posibles.length) return null;
    const bolsa = [];
    for (const ev of posibles) for (let i = 0; i < (ev.peso || 1); i++) bolsa.push(ev);
    const ev = elige(S, bolsa);
    S.pendiente = { ev, ops: ev.ops };
    return ev;
  }

  function resolverSuceso(S, iOpcion) {
    if (!S.pendiente) return { ok: false };
    const { ev, ops } = S.pendiente;
    const op = ops[iOpcion];
    if (!op) return { ok: false };
    const txt = op.ef(S, H) || '';
    S.usados.push(ev.id);
    if (S.usados.length > 9) S.usados.shift();
    S.pendiente = null;
    nota(S, ev.t + ': ' + txt, '');
    return { ok: true, txt, titulo: ev.t };
  }

  // ---------- Ayudas que usan los sucesos ----------
  const H = {
    dinero(S, n) { S.caja += n; },
    vecinos(S, n) { vecinos(S, n); },
    fama(S, n) { S.fama = lim(S.fama + n, 0, 100); },
    tope(S, k, n) { if (k === 'agua') S.aguaTope += n; else S.luzTope += n; },
    efecto(S, k, v, meses, n) { S.efectos.push({ k, v, meses, n }); },
    exceso(S) { return exceso(S); },
    euros, azar,
    nota(S, txt, clase) { nota(S, txt, clase); },
    parcelaLibre(S) { return S.parcelas.find(p => !p.tipo); },
    parcela(S, tipo, nom) {
      const p = S.parcelas.find(x => !x.tipo);
      if (!p) return null;
      p.tipo = tipo; p.nom = nom; p.desde = S.mes;
      if (tipo === 'obras') { p.renta = 0; p.empleo = 0; p.agua = 0; p.luz = 0; p.quejas = 0; }
      else if (TIPOS[tipo]) {
        const T = TIPOS[tipo];
        p.renta = entre(S, T.renta[0], T.renta[1]);
        p.empleo = entre(S, T.empleo[0], T.empleo[1]);
        p.agua = T.agua; p.luz = T.luz; p.quejas = T.quejas;
      }
      return p;
    }
  };

  function vecinos(S, n) {
    S.vecinos = lim(Math.round(S.vecinos + n), 0, 100);
  }

  function nota(S, txt, clase) {
    S.log.unshift({ mes: S.mes, txt, clase: clase || '' });
    if (S.log.length > 60) S.log.pop();
  }

  // ---------- Partida de demostración (para capturas y pruebas) ----------
  function demo(ide = 'buenavista') {
    const S = nueva(ide);
    S.mes = 9;
    const plan = [[0, 'pyme', 'Cerámica La Puente'], [1, 'pyme', 'Quesos del Alberche'], [2, 'cervecera', 'Cervezas El Alberche'],
      [4, 'logistica', 'Transportes A-5'], [5, 'solar', 'Huerto Solar La Jara'], [6, 'gigante', 'Granja de Datos El Granero'],
      [9, 'pyme', 'Taller Los Navalmorales']];
    for (const [i, tipo, nom] of plan) {
      if (!S.parcelas[i]) continue;
      const p = S.parcelas[i], T = TIPOS[tipo];
      p.tipo = tipo; p.nom = nom; p.desde = 1 + i;
      p.renta = Math.round((T.renta[0] + T.renta[1]) / 2 / 50) * 50;
      p.empleo = Math.round((T.empleo[0] + T.empleo[1]) / 2);
      p.agua = T.agua; p.luz = T.luz; p.quejas = T.quejas;
    }
    S.caja = 384500;
    S.vecinos = 58;
    S.fama = 61;
    S.obras = { carril: 3 };
    S.log = [
      { mes: 9, txt: 'Mes cerrado: +11.250 €.', clase: 'bien' },
      { mes: 9, txt: 'Granja de Datos El Granero firma en la parcela 7. Entrada de 468.000 € y 16.200 € al mes.', clase: 'dinero' },
      { mes: 8, txt: 'El AVE que nunca llega: firmas la ocupación y cobras 42.000 €.', clase: '' },
      { mes: 7, txt: 'Mes cerrado: +9.480 €.', clase: 'bien' },
      { mes: 6, txt: 'Obra terminada: Carril bici al pueblo (18.000 €).', clase: 'dinero' }
    ];
    generaOfertas(S);
    return S;
  }

  return {
    nueva, pasarMes, firmar, derribar, subirCanon, comprarObra,
    resolverSuceso, totales, topes, exceso, cuentas, objetivos, demo,
    euros, miles, pct, nombreMes, año, MESES, TIPOS, ESCENARIOS, OBRAS, TEXTOS
  };
})();
if (typeof module !== 'undefined') module.exports = Motor;
