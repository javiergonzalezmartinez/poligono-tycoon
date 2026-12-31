/* Motor del juego. No toca la pantalla: se puede ejecutar en Node. */
const Motor = (() => {
  'use strict';
  const D = typeof Datos !== 'undefined' ? Datos : require('./datos.js');
  const { TIPOS, SITIO, PAREJAS, NOMBRES, ESCENARIOS, OBRAS, ENCARGOS, SUCESOS, riesgo, LOGROS, TEXTOS } = D;

  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const MANTENIMIENTO = 400;      // €/mes por nave
  const IMPUESTO = 18;            // €/mes por puesto de trabajo
  const MULTA = 900;              // €/mes por punto por encima del tope
  const QUIEBRA = -60000;
  const DERRIBO = 12000;          // € por tirar una nave
  const PERMANENCIA = 12;         // meses en los que echar a alguien obliga a devolverle la entrada
  const CONTRATO = 18;            // meses que dura un contrato
  const ESPERA_AMPLIAR = 3;       // meses antes de poder ampliar una nave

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
  const signo = n => (n > 0 ? '+' : n < 0 ? '−' : '') + String(Math.abs(n)).replace('.', ',');

  const nombreMes = m => MESES[((m % 12) + 12) % 12];
  const año = (S, m = S.mes) => 2027 + Math.floor(m / 12);

  // ---------- Crear partida ----------
  function nueva(ide, semilla = Math.floor(Math.random() * 2 ** 31)) {
    const e = ESCENARIOS[ide];
    if (!e) throw new Error('Polígono desconocido: ' + ide);
    const S = {
      esc: ide, mes: 0, meses: e.meses,
      caja: e.caja, vecinos: e.vecinos, fama: 50,
      aguaTope: e.agua, luzTope: e.luz,
      parcelas: Array.from({ length: e.W * e.H }, (_, i) => vacia({ i })),
      minCaja: e.caja, ofertas: [], efectos: [], log: [], usados: [],
      obras: {}, pendiente: null, fin: false, motivo: '', estrellas: 0,
      sem: semilla | 0
    };
    // Inquilinos heredados: llevan dos años dentro y pagan lo mínimo
    for (const [i, tipo, nom] of e.inicio || []) {
      const p = S.parcelas[i], T = TIPOS[tipo];
      Object.assign(p, { tipo, nom, desde: -24, vence: 5 + i % 9 });
      if (T) Object.assign(p, { renta: T.renta[0], empleo: T.empleo[0], agua: T.agua, luz: T.luz, quejas: T.quejas });
    }
    generaOfertas(S);
    nota(S, e.nota, '');
    return S;
  }

  function vacia(p) {
    return Object.assign(p, {
      tipo: null, nom: null, renta: 0, empleo: 0, agua: 0, luz: 0, quejas: 0,
      desde: null, vence: null, ampliada: false, entrada: 0
    });
  }

  // Recompone una partida guardada. Devuelve null si no sirve.
  function recupera(S) {
    if (!S || !ESCENARIOS[S.esc] || S.fin || !Array.isArray(S.parcelas)) return null;
    const e = ESCENARIOS[S.esc];
    if (S.parcelas.length !== e.W * e.H || !Number.isFinite(S.caja)) return null;
    if (S.encargo && !ENCARGOS[S.encargo.k]) S.encargo = null;
    // Las partidas de la primera versión guardaban el suceso entero, sin sus efectos
    if (S.pendiente && S.pendiente.ev) S.pendiente = { id: S.pendiente.ev.id };
    if (S.pendiente) {
      const ev = SUCESOS.find(x => x.id === S.pendiente.id);
      if (!ev) S.pendiente = null;
      else if (ev.elige && !Number.isInteger(S.pendiente.dato)) S.pendiente.dato = ev.elige(S, H);
    }
    return S;
  }

  // ---------- Ofertas ----------
  const PESOS = {
    pyme: 38, cervecera: 17, logistica: 18, solar: 12, gigante: 15, obrador: 15, reciclaje: 11, ocio: 11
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
      if (S.encargo && S.encargo.tipo === t) p *= 2.5;   // el alcalde también hace llamadas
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

  // ---------- Firmar y derribar ----------
  function firmar(S, iOferta, iParcela) {
    const o = S.ofertas[iOferta], p = S.parcelas[iParcela];
    if (!o || !p || p.tipo) return { ok: false, txt: 'Esa parcela ya está ocupada.' };
    if (S.caja < o.obra) return { ok: false, txt: 'No te llega la caja para urbanizar: faltan ' + euros(o.obra - S.caja) + '.' };
    S.caja += o.entrada - o.obra;
    p.tipo = o.tipo; p.nom = o.nom; p.renta = o.renta; p.empleo = o.empleo;
    p.agua = o.agua; p.luz = o.luz; p.quejas = o.quejas; p.desde = S.mes; p.vence = S.mes + CONTRATO; p.ampliada = false; p.entrada = o.entrada;
    S.ofertas.splice(iOferta, 1);
    nota(S, o.nom + ' firma en la parcela ' + (iParcela + 1) + '. Entrada de ' + euros(o.entrada) + ' y ' + euros(o.renta) + ' al mes.', 'dinero');
    return { ok: true, txt: o.nom + ' ya está dentro.' };
  }

  function derribar(S, iParcela) {
    const p = S.parcelas[iParcela];
    if (!p || !p.tipo || p.tipo === 'obras') return { ok: false, txt: 'Eso no se puede tirar.' };
    const nom = p.nom, coste = costeDerribo(S, iParcela);
    if (S.caja < coste) return { ok: false, txt: 'Faltan ' + euros(coste - S.caja) + ' para el derribo.' };
    S.caja -= coste;
    vacia(p);
    vecinos(S, 2);
    nota(S, 'Demueles lo de ' + nom + ' en la parcela ' + (iParcela + 1) + '. Te cuesta ' + euros(coste) + ' y queda suelo libre.', '');
    return { ok: true, txt: 'Suelo libre otra vez.' };
  }

  // Durante el primer año, echar a alguien obliga además a devolverle la entrada.
  function costeDerribo(S, iParcela) {
    const p = S.parcelas[iParcela];
    return DERRIBO + (S.mes - p.desde < PERMANENCIA ? p.entrada || 0 : 0);
  }

  // ---------- Ampliar una nave ----------
  // Qué sería de la nave ampliada y si se puede hacer ya.
  function ampliacion(S, iParcela) {
    const p = S.parcelas[iParcela], T = p && TIPOS[p.tipo];
    if (!T || p.ampliada) return null;
    return {
      precio: T.amplia,
      faltan: Math.max(0, ESPERA_AMPLIAR - (S.mes - p.desde)),
      renta: Math.round(p.renta * 1.35 / 50) * 50,
      empleo: Math.round(p.empleo * 1.4),
      agua: Math.round(p.agua * 1.25),
      luz: Math.round(p.luz * (p.luz < 0 ? 1.5 : 1.25)),
      quejas: Math.round(p.quejas * 13) / 10
    };
  }

  function ampliar(S, iParcela) {
    const a = ampliacion(S, iParcela), p = S.parcelas[iParcela];
    if (!a) return { ok: false, txt: 'Esa nave ya no crece más.' };
    if (a.faltan) return { ok: false, txt: 'Acaban de llegar. Espera ' + a.faltan + (a.faltan > 1 ? ' meses.' : ' mes.') };
    if (S.caja < a.precio) return { ok: false, txt: 'Faltan ' + euros(a.precio - S.caja) + '.' };
    S.caja -= a.precio;
    const mas = a.empleo - p.empleo;
    for (const k of ['renta', 'empleo', 'agua', 'luz', 'quejas']) p[k] = a[k];
    p.ampliada = true;
    nota(S, 'Amplías la nave de ' + p.nom + ' (' + euros(a.precio) + '): +' + mas + ' empleos.', 'dinero');
    return { ok: true, txt: p.nom + ' estrena nave: +' + mas + ' empleos.' };
  }

  // ---------- Regatear ----------
  // Una vez por oferta: más entrada, o se va a otro polígono
  function regatear(S, iOferta) {
    const o = S.ofertas[iOferta];
    if (!o || o.regateada) return { ok: false, txt: 'Esa oferta ya no se mueve.' };
    if (azar(S) < riesgo(S)) {
      S.ofertas.splice(iOferta, 1);
      nota(S, o.nom + ' se cansa del regateo y se va.', 'mal');
      return { ok: true, gana: false, txt: o.nom + ' se ofende y se va.' };
    }
    const mas = Math.round(o.entrada * 0.15 / 1000) * 1000;
    o.entrada += mas; o.regateada = true;
    S.regateos = (S.regateos || 0) + 1;
    return { ok: true, gana: true, txt: 'Aceptan: ' + euros(mas) + ' más de entrada.' };
  }

  // ---------- Encargos ----------
  function medidas(S) {
    const t = totales(S), tipos = {};
    for (const k in TIPOS) tipos[k] = S.parcelas.filter(p => p.tipo === k).length;
    return { ...t, tipos, libres: S.parcelas.filter(p => !p.tipo).length, parejas: parejas(S).filter(x => x.par.bien).length, ampliadas: S.parcelas.filter(p => p.ampliada).length };
  }

  function nuevoEncargo(S) {
    const m = medidas(S), libres = Object.keys(ENCARGOS).filter(k => k !== S.ultimoEncargo && ENCARGOS[k].vale(S, m));
    if (!libres.length || queda(S) < 4) { S.encargo = null; return; }
    const e = { k: elige(S, libres), hasta: S.mes + 6 };
    if (e.k === 'tipo') e.tipo = elige(S, ['pyme', 'pyme', 'cervecera', 'logistica', 'obrador', 'reciclaje', 'ocio', 'solar']);
    e.meta = ENCARGOS[e.k].meta(S, m, e);
    e.premio = elige(S, [{ caja: 24000 }, { caja: 18000, vecinos: 4 }, { caja: 14000, fama: 8 }]);
    S.encargo = e; S.ultimoEncargo = e.k;
  }

  // El encargo listo para enseñar, o null
  function encargo(S) {
    const e = S.encargo;
    if (!e) return null;
    const premio = [e.premio.caja && '+' + euros(e.premio.caja), e.premio.vecinos && '+' + e.premio.vecinos + ' vecinos', e.premio.fama && '+' + e.premio.fama + ' fama'].filter(Boolean).join(', ');
    return { n: ENCARGOS[e.k].n(e), va: ENCARGOS[e.k].va(S, medidas(S), e), meta: e.meta, quedan: e.hasta - S.mes, premio };
  }

  // Cobra el encargo si ya está hecho. Se mira después de cada decisión.
  function cobraEncargo(S) {
    const e = encargo(S);
    if (!e || S.fin || e.va < e.meta) return null;
    const p = S.encargo.premio;
    S.caja += p.caja || 0; vecinos(S, p.vecinos || 0); S.fama = lim(S.fama + (p.fama || 0), 0, 100);
    S.encargo = null; S.cumplidos = (S.cumplidos || 0) + 1;
    nota(S, 'Encargo cumplido: ' + e.n + '. ' + e.premio + '.', 'bien');
    return e;
  }

  // ---------- Contratos ----------
  const venceEn = (S, p) => (p.vence === undefined || p.vence === null ? p.desde + CONTRATO : p.vence) - S.mes;
  const queda = S => (S.sinPlazo ? 999 : S.meses - S.mes);

  // Termina el plazo, pero el polígono sigue
  function sigueSinPlazo(S) {
    if (S.motivo !== 'plazo') return false;
    S.fin = false; S.sinPlazo = true; S.motivo = '';
    generaOfertas(S);
    return true;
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

  // ---------- El sitio ----------
  const vaciaOObras = p => !p.tipo || p.tipo === 'obras';

  function filaDe(S, i) {
    const e = ESCENARIOS[S.esc], f = Math.floor(i / e.W);
    return f === 0 ? 'barrio' : f === e.H - 1 ? 'acceso' : 'medio';
  }

  // Parejas de naves pegadas que se ayudan o se estorban
  function parejas(S) {
    const { W } = ESCENARIOS[S.esc], lista = [];
    S.parcelas.forEach((p, i) => {
      if (vaciaOObras(p)) return;
      for (const j of [(i + 1) % W ? i + 1 : -1, i + W]) {
        const q = S.parcelas[j];
        if (!q || vaciaOObras(q)) continue;
        const par = PAREJAS.find(x => (x.a === p.tipo && x.b === q.tipo) || (x.a === q.tipo && x.b === p.tipo));
        if (par) lista.push({ i, j, par });
      }
    });
    return lista;
  }

  // Qué pasaría si esta oferta se instala en esta parcela: parejas nuevas y quejas reales
  function previa(S, o, i) {
    const con = { ...S, parcelas: S.parcelas.slice() };
    con.parcelas[i] = { ...S.parcelas[i], ...o };
    const pares = parejas(con).filter(x => x.i === i || x.j === i).map(x => x.par);
    const suma = k => pares.reduce((n, x) => n + (x[k] || 0), 0);
    return {
      fila: filaDe(S, i), pares, renta: suma('renta'), empleo: suma('empleo'), luz: suma('luz'),
      quejas: Math.round((quejasDe(con, con.parcelas[i], i) + suma('quejas')) * 10) / 10
    };
  }

  function quejasDe(S, p, i) {
    let q = p.quejas * (SITIO[filaDe(S, i)] || 1);
    if ('pantalla' in S.obras && (p.tipo === 'cervecera' || p.tipo === 'gigante')) q *= 0.5;
    if ('rotonda' in S.obras && p.tipo === 'logistica') q *= 0.5;
    return q;
  }

  // Lo que deja una nave al mes, sin contar parejas ni multas
  const netoDe = p => (vaciaOObras(p) ? 0 : p.renta + p.empleo * IMPUESTO - MANTENIMIENTO);

  // ---------- Cuentas ----------
  function totales(S) {
    const t = { empleo: 0, renta: 0, agua: 0, luz: 0, quejas: 0, naves: 0 };
    S.parcelas.forEach((p, i) => {
      if (vaciaOObras(p)) return;
      t.naves++; t.empleo += p.empleo; t.renta += p.renta;
      t.agua += p.agua; t.luz += p.luz;
      t.quejas += quejasDe(S, p, i);
    });
    for (const { par } of parejas(S)) for (const k of ['renta', 'empleo', 'luz', 'quejas']) t[k] += par[k] || 0;
    for (const ef of S.efectos) if (ef.k === 'quejas') t.quejas *= (1 + ef.v / 100);
    t.quejas = Math.max(0, Math.round(t.quejas * 10) / 10);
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

  // Lo que se moverán los vecinos al cerrar el mes. Cuanto más contentos están, más cuesta contentarlos.
  function tendencia(S) {
    const parque = 'parque' in S.obras ? 1 : 0;
    const base = 3 - Math.max(0, S.vecinos - 65) / 14;
    return Math.round(base - 0.85 * Math.sqrt(totales(S).quejas) - exceso(S) * 0.6 + parque);
  }

  // ---------- Pasar mes ----------
  function pasarMes(S) {
    if (S.fin) return { fin: true };
    if (S.pendiente) return { pendiente: true };
    const c = cuentas(S);
    const t = totales(S);
    S.caja += c.total;
    S.minCaja = Math.min(S.minCaja === undefined ? S.caja : S.minCaja, S.caja);

    // Vecinos: la carga industrial pesa, el parque ayuda
    vecinos(S, tendencia(S));

    // Fama: se acerca al empleo que tienes, con suavidad
    const objetivo = lim(38 + t.empleo / 14, 0, 100);
    S.fama = lim(S.fama + (objetivo > S.fama ? 1 : objetivo < S.fama - 2 ? -1 : 0), 0, 100);

    // Efectos temporales
    S.efectos = S.efectos.filter(ef => (--ef.meses) > 0);

    S.mes++;
    nota(S, 'Mes cerrado: ' + (c.total >= 0 ? '+' : '') + euros(c.total) + '.', c.total >= 0 ? 'bien' : 'mal');

    let suceso = null;
    if (queda(S) > 0) {
      if (S.encargo && S.mes >= S.encargo.hasta) { nota(S, 'Se pasa el plazo del encargo: ' + encargo(S).n + '.', 'mal'); S.encargo = null; }
      else if (!S.encargo) nuevoEncargo(S);
      generaOfertas(S);
      // Un contrato que vence va por delante del sorteo
      const vencido = queda(S) > 1 ? S.parcelas.find(p => !vaciaOObras(p) && venceEn(S, p) <= 0) : null;
      if (vencido) { S.pendiente = { id: 'renovar', dato: vencido.i }; suceso = true; }
      else if (azar(S) < 0.45) suceso = sacaSuceso(S);
    }
    if (compruebaFin(S)) suceso = null;
    return { suceso, fin: S.fin, cuentas: c, anuario: !S.fin && S.mes % 12 === 0 };
  }

  function compruebaFin(S) {
    if (S.caja < QUIEBRA) S.motivo = 'quiebra';
    else if (S.vecinos <= 0) S.motivo = 'censura';
    else if (queda(S) <= 0) S.motivo = 'plazo';
    else return false;
    S.fin = true;
    S.pendiente = null;
    cierra(S);
    return true;
  }

  // ---------- La portada del periódico, cada enero ----------
  function periodico(S) {
    const t = totales(S), c = topes(S), v = S.vecinos, n = S.parcelas.length;
    const estrella = S.parcelas.filter(p => !vaciaOObras(p)).sort((a, b) => netoDe(b) - netoDe(a))[0];
    const [titular, entradilla] =
      v < 30 ? ['El barrio dice basta', 'Los vecinos amenazan con llevar la pancarta al pleno y, si hace falta, a Toledo.'] :
      S.caja < 0 ? ['El polígono, en números rojos', 'El gerente asegura que es «un tema contable». El banco asegura que no.'] :
      t.naves >= n * 0.9 ? ['Colgado el cartel de completo', 'Ya no queda suelo libre y hay empresas preguntando por el aparcamiento.'] :
      t.empleo >= 400 ? ['El polígono da trabajo a ' + t.empleo + ' personas', 'A las tres de la tarde, la rotonda parece la Gran Vía.'] :
      v > 85 ? ['«Ojalá todos los polígonos así»', 'Una vecina de 81 años confiesa que pasea por la zona industrial «por gusto».'] :
      t.naves < n * 0.35 ? ['Mucho cartel y poca nave', 'La oposición pregunta si los matojos tributan.'] :
        ['Un año más, y van unos cuantos', 'El polígono crece sin prisa. El gerente promete novedades, «en breve».'];
    const breves = [];
    if (estrella) breves.push(estrella.nom + ' es la empresa que más deja al polígono: ' + euros(netoDe(estrella)) + ' al mes.');
    if (t.agua > c.agua * 0.9) breves.push('El agua va justa. La Confederación «sigue el tema con interés».');
    else if (t.luz > c.luz * 0.9) breves.push('La red eléctrica, al límite: se ruega no poner todos el microondas a las dos.');
    if (parejas(S).filter(x => x.par.bien).length > 2) breves.push('Las naves se hacen encargos unas a otras. Los expertos lo llaman sinergia; el bar, clientela.');
    breves.push(elige(S, ['El AVE, «cada vez más cerca», según fuentes que llevan diciéndolo desde 2009.',
      'Sigue sin aparecer el dueño del gato de la parcela del fondo.', 'La rotonda estrena petunias. Van por la cuarta remesa.',
      'El bar del polígono gana el concurso comarcal de torreznos.']));
    return { año: año(S), titular, entradilla, breves, cifras: { naves: t.naves, empleo: t.empleo, caja: S.caja, vecinos: v } };
  }

  // Logros que cumple la partida ahora mismo
  function logros(S) {
    const t = totales(S);
    t.parejas = parejas(S).filter(x => x.par.bien).length;
    t.exceso = exceso(S);
    return Object.keys(LOGROS).filter(k => LOGROS[k].ok(S, t));
  }

  function cierra(S) {
    S.estrellas = objetivos(S).filter(o => o.hecho).length;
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
    const posibles = SUCESOS.filter(ev => {
      if (ev.forzado || (ev.cond && !ev.cond(S))) return false;
      if (S.usados.indexOf(ev.id) >= 0) return false;
      return true;
    });
    if (!posibles.length) return null;
    const bolsa = [];
    for (const ev of posibles) for (let i = 0; i < (ev.peso || 1); i++) bolsa.push(ev);
    const ev = elige(S, bolsa);
    S.pendiente = { id: ev.id };
    if (ev.elige) S.pendiente.dato = ev.elige(S, H);
    return ev;
  }

  // El suceso que espera respuesta, listo para enseñar
  function sucesoPendiente(S) {
    const ev = S.pendiente && SUCESOS.find(x => x.id === S.pendiente.id);
    if (!ev) return null;
    const di = x => (typeof x === 'function' ? x(S, S.pendiente.dato) : x);
    return { id: ev.id, t: ev.t, txt: di(ev.txt), ops: ev.ops.map(o => ({ ...o, d: di(o.d) })) };
  }

  const foto = S => {
    const t = totales(S), c = topes(S);
    return { caja: S.caja, vecinos: S.vecinos, fama: S.fama, empleo: t.empleo, renta: t.renta, agua: c.agua, luz: c.luz };
  };

  function resolverSuceso(S, iOpcion) {
    const ev = sucesoPendiente(S);
    const op = ev && ev.ops[iOpcion];
    if (!op) return { ok: false };
    const antes = foto(S);
    const txt = op.ef(S, H, S.pendiente.dato) || '';
    const despues = foto(S), cambios = {};
    for (const k in antes) if (despues[k] !== antes[k]) cambios[k] = despues[k] - antes[k];
    if (ev.id !== 'renovar') S.usados.push(ev.id);
    if (S.usados.length > 14) S.usados.shift();
    S.pendiente = null;
    nota(S, ev.t + ': ' + txt, '');
    compruebaFin(S);
    return { ok: true, txt, titulo: ev.t, cambios };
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
    inquilino(S) { return elige(S, S.parcelas.filter(p => !vaciaOObras(p))).i; },
    vacia(S, i) { vacia(S.parcelas[i]); },
    renueva(S, i) { S.parcelas[i].vence = S.mes + CONTRATO; },
    parcela(S, tipo, nom) {
      const p = S.parcelas.find(x => !x.tipo);
      if (!p) return null;
      vacia(p);
      p.tipo = tipo; p.nom = nom; p.desde = S.mes;
      if (TIPOS[tipo]) {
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
    const S = nueva(ide, 20261231);
    S.mes = 9;
    const plan = [[0, 'pyme', 'Cerámica La Puente'], [1, 'pyme', 'Quesos del Alberche'], [2, 'cervecera', 'Cervezas El Alberche'],
      [4, 'logistica', 'Transportes A-5'], [5, 'solar', 'Huerto Solar La Jara'], [6, 'gigante', 'Granja de Datos El Granero'],
      [9, 'pyme', 'Taller Los Navalmorales'], [10, 'obrador', 'Obrador La Miga'], [3, 'ocio', 'Pádel La Nave']];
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
    S.obras = { carril: 3, parque: 6 };
    S.encargo = { k: 'tipo', tipo: 'obrador', meta: 2, hasta: 13, premio: { caja: 18000, vecinos: 4 } };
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
    nueva, recupera, pasarMes, firmar, derribar, costeDerribo, regatear, ampliar, ampliacion, comprarObra,
    encargo, cobraEncargo, sigueSinPlazo, venceEn, tendencia, resolverSuceso, sucesoPendiente, periodico, logros, parejas, previa, filaDe, netoDe, totales, topes, exceso, cuentas, objetivos, demo,
    riesgo, euros, miles, signo, nombreMes, año, MESES, QUIEBRA, TIPOS, ESCENARIOS, OBRAS, PAREJAS, LOGROS, TEXTOS
  };
})();
if (typeof module !== 'undefined') module.exports = Motor;
