/* Pantallas, toques y guardado. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const CLAVE = 'poligono-tycoon-v1';
  const RCLAVE = 'poligono-tycoon-records';
  const LCLAVE = 'poligono-tycoon-logros';
  const M = Motor;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let S = null, hoja = null, esDemo = false, ocupado = false;
  let colocando = null;   // oferta que se está colocando: { k, marcas }
  let pares = [], vencen = [];
  let escena = null;      // suceso que se está ilustrando: { cv, id }

  const cv = $('#plano');
  Dibujo.monta(cv);

  // A unos 30 dibujos por segundo basta, y el móvil gasta menos
  let ultimo = 0;
  function bucle(t) {
    requestAnimationFrame(bucle);
    if (t - ultimo < 30) return;
    ultimo = t;
    if (escena) Escenas.suceso(escena.cv, escena.id, quieto ? 0 : t);
    if (S) Dibujo.pinta(S, t, { pares, vencen, marcas: colocando && colocando.marcas });
    else if (!quieto || !bucle.hecho) { Dibujo.vineta($('#vineta'), t); bucle.hecho = true; }
  }

  const reajusta = () => { Dibujo.ajusta(); bucle.hecho = false; };
  window.addEventListener('resize', reajusta);
  window.addEventListener('orientationchange', () => setTimeout(reajusta, 250));
  window.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape' || !S) return;
    if (colocando) dejaDeColocar(); else cierraHoja();
  });

  // ---------- Portada ----------
  function pintaPortada() {
    const rec = lee(RCLAVE, {}), mios = lee(LCLAVE, []), g = M.recupera(lee(CLAVE, null));
    let h = '';
    if (g) {
      const t = M.totales(g);
      h += '<button class="por-esc seguir" data-seguir><h3>Continuar partida<small>' + M.nombreMes(g.mes) + ' ' + M.año(g) + '</small></h3>' +
        '<p>' + M.ESCENARIOS[g.esc].n + ' · ' + M.euros(g.caja) + ' · ' + t.empleo + ' empleos · vecinos ' + g.vecinos + '</p></button>';
    }
    for (const ide in M.ESCENARIOS) {
      const e = M.ESCENARIOS[ide];
      h += '<button class="por-esc" data-esc="' + ide + '"><h3>' + e.n + '<small>' + e.nivel + '</small></h3>' +
        '<p>' + e.donde + '. ' + e.nota + '</p><div class="metas">' +
        '<span>' + e.W * e.H + ' parcelas</span><span>' + e.meses + ' meses</span>' +
        (rec[ide] ? '<span class="hecho">' + '★'.repeat(rec[ide]) + '☆'.repeat(3 - rec[ide]) + '</span>' : '') + '</div></button>';
    }
    const ids = Object.keys(M.LOGROS);
    h += '<details class="logros"><summary>Logros <b>' + ids.filter(k => mios.includes(k)).length + ' de ' + ids.length + '</b></summary><ul>' +
      ids.map(k => '<li class="' + (mios.includes(k) ? 'si' : '') + '"><b>' + M.LOGROS[k].n + '</b><span>' + M.LOGROS[k].d + '</span></li>').join('') + '</ul></details>';
    const lista = $('#por-lista');
    lista.innerHTML = h;
    lista.querySelectorAll('[data-esc]').forEach(b => b.addEventListener('click', () => {
      const nueva = () => { empieza(M.nueva(b.dataset.esc)); encargo(); };
      if (g) pregunta('Ya tienes una partida', 'Si empiezas otra, pierdes la de ' + M.ESCENARIOS[g.esc].n + ' por ' + M.nombreMes(g.mes) + ' de ' + M.año(g) + '.', 'Empezar de cero', nueva);
      else nueva();
    }));
    const s = lista.querySelector('[data-seguir]');
    if (s) s.addEventListener('click', () => { empieza(g); if (g.pendiente) muestraSuceso(); });
    $('#portada').hidden = false;
    $('#portada').scrollTop = 0;
  }

  const PIEZAS = ['#marcador', '#red', '#encargo', '#barra'];
  function empieza(partida, dem) {
    S = partida; cajaVista = null; esDemo = !!dem; ocupado = false; colocando = null;
    $('#portada').hidden = true;
    PIEZAS.forEach(x => { $(x).hidden = false; });
    Dibujo.limpia(); Dibujo.ajusta();
    refresca(); guarda();
  }

  function aPortada() {
    S = null; colocando = null; ocupado = false;
    PIEZAS.concat('#telon', '#aviso').forEach(x => { $(x).hidden = true; });
    cierraHoja(); bucle.hecho = false;
    pintaPortada();
  }

  // El encargo del alcalde, al empezar
  function encargo() {
    const e = M.ESCENARIOS[S.esc];
    carta('<span class="etiqueta" style="background:#c4622d">' + e.n + ' · ' + e.nivel + '</span><h2>El encargo</h2>' +
      '<p>' + M.TEXTOS.intro + '</p><p class="nota">Tienes ' + e.meses + ' meses. Cada objetivo cumplido el último día vale una estrella:</p>' +
      '<ul class="encargo">' + e.objetivos.map(o => '<li>' + o.n + '</li>').join('') + '</ul>' +
      '<div class="botones"><button class="boton oxido" data-cierra>Abrir el polígono</button></div>');
  }

  // ---------- Marcador ----------
  const corto = n => (n >= 1000 ? Math.round(n / 1000) + 'k' : n);
  function refresca() {
    if (!S) return;
    const t = M.totales(S), c = M.topes(S), prev = M.cuentas(S).total;
    pares = M.parejas(S);
    vencen = S.fin ? [] : S.parcelas.filter(p => p.tipo && p.tipo !== 'obras' && M.venceEn(S, p) <= 2).map(p => p.i);
    cuentaCaja();
    $('#v-caja').parentNode.classList.toggle('mal', S.caja < 0);
    $('#v-caja').classList.toggle('largo', M.euros(S.caja).length > 9);
    $('#v-empleo').textContent = t.empleo;
    $('#v-vecinos').textContent = S.vecinos;
    const d = Math.max(-S.vecinos, Math.min(100 - S.vecinos, M.tendencia(S))), vt = $('#v-tend');
    vt.textContent = S.fin || !d ? '' : (d > 0 ? '▲' : '▼') + Math.abs(d);
    vt.className = d > 0 ? 'sube' : 'baja';
    pintaEncargo();
    for (const o of M.objetivos(S)) {
      const m = $('#m-' + o.k);
      m.textContent = (o.hecho ? '★' : '☆') + corto(o.v);
      m.className = o.hecho ? 'meta si' : 'meta';
      if (o.k !== 'vecinos') {
        const b = $('#b-' + o.k);
        b.style.width = Math.max(0, Math.min(100, o.actual / o.v * 100)) + '%';
        b.className = o.hecho ? 'bien' : 'regular';
      }
    }
    const bv = $('#b-vecinos');
    bv.style.width = S.vecinos + '%';
    bv.className = S.vecinos > 60 ? 'bien' : S.vecinos > 35 ? 'regular' : 'mal';
    $('#v-mes').textContent = M.nombreMes(S.mes).slice(0, 3) + ' ' + M.año(S);
    $('#v-ano').textContent = S.fin ? 'Terminado' : S.sinPlazo ? 'Sin plazo' : 'Quedan ' + (S.meses - S.mes);
    $('#b-plazo').style.width = Math.min(100, (S.mes / S.meses) * 100) + '%';

    const agua = Math.round(t.agua), luz = Math.round(t.luz);
    $('#v-agua').textContent = agua + '/' + c.agua;
    $('#v-luz').textContent = luz + '/' + c.luz;
    marca('#b-agua', agua, c.agua);
    marca('#b-luz', luz, c.luz);

    const n = $('#n-ofertas');
    n.hidden = !S.ofertas.length || S.fin;
    n.textContent = S.ofertas.length;
    $('#paso').disabled = S.fin;
    const p = $('#v-prev');
    p.textContent = conSigno(prev);
    p.className = prev < 0 ? 'no' : '';
    pintaAviso(t);
  }

  // La caja sube o baja a la vista
  let cajaVista = null, cajaT = 0;
  function cuentaCaja() {
    const el = $('#v-caja'), desde = cajaVista === null || quieto ? S.caja : cajaVista, hasta = S.caja, t0 = performance.now();
    cancelAnimationFrame(cajaT);
    const paso = () => {
      const f = desde === hasta ? 1 : Math.max(0, Math.min(1, (performance.now() - t0) / 600));
      cajaVista = Math.round(desde + (hasta - desde) * (1 - (1 - f) ** 3));
      el.textContent = M.euros(cajaVista);
      if (f < 1) cajaT = requestAnimationFrame(paso);
    };
    paso();
  }

  function pintaEncargo() {
    const e = S.fin ? null : M.encargo(S), el = $('#encargo');
    el.classList.toggle('vacio', !e);
    el.innerHTML = e ? '<b>Encargo</b><span>' + e.n + '</span><i>' + Math.min(e.va, e.meta) + '/' + e.meta + '</i>' : '<span>' + (S.fin ? 'Partida terminada' : S.mes ? 'El alcalde está pensando otro encargo' : 'El mes que viene llega el primer encargo') + '</span>';
  }
  $('#encargo').addEventListener('click', () => {
    const e = S && M.encargo(S);
    if (e) carta('<span class="etiqueta" style="background:#c4622d">Encargo del alcalde</span><h2>' + e.n + '</h2><p>Llevas ' + e.va + ' de ' + e.meta + '. ' + (e.quedan === 1 ? 'Queda un mes' : 'Quedan ' + e.quedan + ' meses') + '.</p><p>Premio: <b class="si">' + e.premio + '</b></p><p class="nota">Si no llegas no pasa nada: habrá otro.</p><div class="botones"><button class="boton" data-cierra>Entendido</button></div>');
  });

  function marca(sel, v, tope) {
    const b = $(sel);
    b.style.width = Math.max(0, Math.min(100, (v / tope) * 100)) + '%';
    b.className = v > tope ? 'mal' : v > tope * 0.85 ? 'regular' : 'bien';
  }

  const conSigno = n => (n >= 0 ? '+' : '') + M.euros(n);

  // Franja sobre el plano: colocar una oferta, avisos y primeros pasos
  function pintaAviso(t) {
    const el = $('#aviso');
    let txt = '', clase = '';
    if (colocando) txt = 'Elige parcela para <b>' + S.ofertas[colocando.k].nom + '</b>';
    else if (S.fin) txt = '';
    else if (S.caja < 0) { txt = 'En números rojos. Por debajo de ' + M.euros(M.QUIEBRA) + ' el banco cierra.'; clase = 'mal'; }
    else if (S.vecinos < 25) { txt = 'El barrio está a punto de echarte. Baja las quejas.'; clase = 'mal'; }
    else if (S.mes === 0 && !S.log.some(l => l.clase === 'dinero')) txt = 'Toca <b>Ofertas</b> para ver quién quiere venir';
    else if (S.mes === 0 && t.naves) txt = 'Cuando acabes, <b>Pasar mes</b> para cobrar';
    el.innerHTML = '<span>' + txt + '</span>' + (colocando ? '<button id="a-x">Cancelar</button>' : '');
    el.className = colocando ? 'arriba' : clase;
    el.hidden = !txt;
    if (colocando) $('#a-x').addEventListener('click', dejaDeColocar);
  }

  // Tras cada cambio: marcador, guardado y logros
  function tras() {
    const e = M.cobraEncargo(S);
    if (e) { tostada('Encargo cumplido: ' + e.premio, true); Sonido.toca('logro'); }
    refresca(); guarda(); miraLogros();
  }

  function miraLogros() {
    if (esDemo) return;
    const mios = lee(LCLAVE, []), nuevos = M.logros(S).filter(k => !mios.includes(k));
    if (!nuevos.length) return;
    escribe(LCLAVE, mios.concat(nuevos));
    nuevos.forEach(k => tostada('🏆 Logro: ' + M.LOGROS[k].n, true));
    Sonido.toca('logro');
  }

  // ---------- Pasar mes ----------
  $('#paso').addEventListener('click', () => {
    if (!S || S.fin || ocupado) return;
    if (S.pendiente) { muestraSuceso(); return; }
    cierraHoja(); colocando = null;
    const netos = S.parcelas.map(M.netoDe);
    const r = M.pasarMes(S), esta = S;
    Dibujo.anochece();
    netos.forEach((n, i) => { if (n) Dibujo.flota(i, conSigno(n), n > 0, 420 + i * 35); });
    Sonido.toca(r.cuentas.total >= 0 ? 'caja' : 'mal');
    if (r.fin) apuntaRecord();
    tras();
    if (!r.fin && !r.suceso && !r.anuario) return;
    ocupado = true;
    setTimeout(() => {
      if (S !== esta) return;
      ocupado = false;
      if (r.fin) final();
      else if (r.anuario) muestraPeriodico();
      else muestraSuceso();
    }, quieto ? 100 : 950);
  });

  // ---------- Toque en el plano ----------
  cv.addEventListener('click', ev => {
    if (!S) return;
    const r = cv.getBoundingClientRect();
    const i = Dibujo.toca(ev.clientX - r.left, ev.clientY - r.top);
    if (i < 0) return;
    if (!colocando) { abreParcela(i); return; }
    if (S.parcelas[i].tipo) { tostada('Esa parcela está ocupada.'); return; }
    const k = colocando.k;
    dejaDeColocar();
    abreParcela(i, k);
  });

  // Enseña en el plano qué tal le va a una oferta en cada parcela libre
  function coloca(k) {
    const o = S.ofertas[k], marcas = {};
    S.parcelas.forEach((p, i) => { if (!p.tipo) marcas[i] = lineasSitio(M.previa(S, o, i), o); });
    colocando = { k, marcas };
    cierraHoja();
    refresca();
  }
  function dejaDeColocar() { colocando = null; refresca(); }

  function lineasSitio(v, o) {
    const l = [];
    if (v.renta) l.push({ t: '+' + v.renta + ' €/mes', bien: true });
    if (v.empleo) l.push({ t: '+' + v.empleo + ' empleos', bien: true });
    if (v.luz) l.push({ t: M.signo(v.luz) + ' luz', bien: v.luz < 0 });
    l.push({ t: 'Quejas ' + dec(v.quejas), bien: v.quejas < o.quejas ? true : v.quejas > o.quejas ? false : null });
    return l;
  }
  const dec = n => String(Math.round(n * 10) / 10).replace('.', ',').replace('-', '−');

  // ---------- Hoja ----------
  function abreHoja(titulo) {
    $('#h-tit').textContent = titulo;
    $('#hoja').hidden = false;
    $('#h-cu').scrollTop = 0;
  }
  function cierraHoja() { $('#hoja').hidden = true; hoja = null; }
  $('#h-x').addEventListener('click', cierraHoja);

  function abreParcela(i, primera) {
    hoja = { t: 'parcela', i, primera };
    abreHoja('Parcela ' + (i + 1));
    pintaParcela();
  }

  const datos = lista => '<div class="fila-datos">' + lista.map(([n, v]) => '<span>' + n + ' <b>' + v + '</b></span>').join('') + '</div>';

  // Tarjeta de una oferta. Con parcela, dice qué gana o pierde ahí.
  function tarjeta(o, k, i) {
    const T = M.TIPOS[o.tipo], puede = S.caja >= o.obra, t = M.totales(S), c = M.topes(S);
    const v = i === undefined ? null : M.previa(S, o, i);
    const luz = o.luz + (v ? v.luz : 0), avisos = [];
    if (v) {
      if (v.fila === 'barrio') avisos.push(o.quejas < 0 ? [true, 'Pegada al barrio: alegra un 50 % más'] : [false, 'Pegada al barrio: un 50 % más de quejas']);
      if (v.fila === 'acceso') avisos.push(o.quejas < 0 ? [false, 'Lejos del barrio: alegra un 30 % menos'] : [true, 'Junto al acceso: un 30 % menos de quejas']);
      v.pares.forEach(p => avisos.push([p.bien, p.t + ': ' + efectoPar(p)]));
    }
    if (t.agua + o.agua > c.agua) avisos.push([false, 'Te pasas de agua en ' + (t.agua + o.agua - c.agua) + ': multa cada mes']);
    if (luz > 0 && t.luz + luz > c.luz) avisos.push([false, 'Te pasas de luz en ' + (t.luz + luz - c.luz) + ': multa cada mes']);
    const salto = o.entrada - o.obra;
    return '<div class="oferta">' + retrato(o) + '<h3>' + o.nom + ' <span class="etiqueta" style="background:' + T.color + '">' + T.corto + '</span></h3>' +
      datos([['Canon', M.euros(o.renta) + '/mes'], ['Empleo', o.empleo], ['Quejas', dec(v ? v.quejas : o.quejas)], ['Agua', o.agua], ['Luz', dec(luz)]]) +
      (avisos.length ? '<ul class="sitio">' + avisos.map(a => '<li class="' + (a[0] ? 'si' : 'no') + '">' + a[1] + '</li>').join('') + '</ul>' : '') +
      '<div class="contrato"><small>Obra ' + M.euros(o.obra) + ', entrada ' + M.euros(o.entrada) + '<br><b class="' + (salto >= 0 ? 'si' : 'no') + '">Hoy: ' + conSigno(salto) + '</b></small></div>' +
      '<div class="contrato"><button class="boton claro" data-regatea="' + k + '"' + (o.regateada ? ' disabled' : '') + '>' + (o.regateada ? 'Regateada' : 'Regatear') + '</button>' +
      '<button class="boton' + (puede ? '' : ' claro') + '" data-oferta="' + k + '"' + (puede ? '' : ' disabled') + '>' + (v ? 'Firmar aquí' : 'Elegir parcela') + '</button></div>' +
      (puede ? '' : '<p class="nota">Necesitas ' + M.euros(o.obra) + ' en caja para la obra. Te faltan ' + M.euros(o.obra - S.caja) + '.</p>') + '</div>';
  }
  const unoDeCada = () => 'una de cada ' + Math.round(1 / M.riesgo(S));
  const efectoPar = p => [p.renta && '+' + p.renta + ' €/mes', p.empleo && '+' + p.empleo + ' empleos', p.luz && M.signo(p.luz) + ' de luz', p.quejas && '+' + p.quejas + ' quejas'].filter(Boolean).join(', ');

  const retrato = p => '<canvas class="retrato" data-retrato="' + p.tipo + (p.ampliada ? ' 1' : '') + '"></canvas>';
  const pintaRetratos = () => $('#h-cu').querySelectorAll('[data-retrato]').forEach(c => {
    const [tipo, mas] = c.dataset.retrato.split(' ');
    Escenas.empresa(c, { tipo, nom: '', ampliada: !!mas }, 900);
  });

  // Regatear desde cualquier tarjeta: repinta la lista en la que está
  function escuchaRegateo(repinta) {
    alPulsar('[data-regatea]', b => {
      const r = M.regatear(S, Number(b.dataset.regatea));
      Sonido.toca(r.gana ? 'caja' : 'mal');
      tostada(r.txt);
      if (!r.gana && hoja) hoja.primera = undefined;
      tras(); repinta();
    });
  }

  function pintaOfertas() {
    const libres = S.parcelas.some(p => !p.tipo);
    let h = '<p class="parrafo">' + (libres ? 'Cambian cada mes. Al regatear, ' + unoDeCada() + ' se va.' : 'No te queda suelo libre. Puedes ampliar naves o tirar alguna.') + '</p>';
    if (!S.ofertas.length) h += '<p class="parrafo">Este mes ya no queda nadie en la cola.</p>';
    if (libres) h += S.ofertas.map((o, k) => tarjeta(o, k)).join('');
    h += '<h3 class="tit">Quién se lleva con quién</h3><ul class="sitio">' + M.PAREJAS.map(p =>
      '<li class="' + (p.bien ? 'si' : 'no') + '">' + M.TIPOS[p.a].corto + ' + ' + M.TIPOS[p.b].corto + ': ' + efectoPar(p) + '</li>').join('') + '</ul>' +
      '<p class="nota">Cuentan las naves pegadas por un lado. La fila de arriba molesta más al barrio y la de abajo, menos.</p>';
    $('#h-cu').innerHTML = h;
    pintaRetratos(); escuchaRegateo(pintaOfertas);
    alPulsar('[data-oferta]', b => coloca(Number(b.dataset.oferta)));
  }

  const alPulsar = (sel, f) => $('#h-cu').querySelectorAll(sel).forEach(b => b.addEventListener('click', () => f(b)));

  function pintaParcela() {
    const i = hoja.i, p = S.parcelas[i], cu = $('#h-cu');
    if (!p.tipo) {
      const una = hoja.primera;
      cu.innerHTML = S.fin ? '<p class="parrafo">Suelo libre. La partida ha terminado.</p>' :
        !S.ofertas.length ? '<p class="parrafo">Suelo urbanizable, 2.200 m². Ahora mismo no hay nadie interesado. Prueba a pasar mes.</p>' :
          una !== undefined ? tarjeta(S.ofertas[una], una, i) :
            '<p class="parrafo">Lo que daría cada empresa justo aquí.</p>' + S.ofertas.map((o, k) => tarjeta(o, k, i)).join('');
      pintaRetratos(); escuchaRegateo(pintaParcela);
      alPulsar('[data-oferta]', b => {
        const r = M.firmar(S, Number(b.dataset.oferta), i);
        tostada(r.txt);
        if (!r.ok) return;
        if (!quieto) Dibujo.estrena(i);
        Sonido.toca('firma');
        cierraHoja(); tras();
      });
      return;
    }
    if (p.tipo === 'obras') {
      cu.innerHTML = '<h3 class="tit">' + p.nom + '</h3><p class="parrafo">Suelo vallado. No da renta ni empleo, y no se puede usar.</p>';
      return;
    }

    const T = M.TIPOS[p.tipo], a = M.ampliacion(S, i), v = M.previa(S, p, i), fuera = S.fin ? ' disabled' : '';
    const vence = M.venceEn(S, p);
    let h = retrato(p) + '<h3 class="tit">' + p.nom + '</h3><span class="etiqueta" style="background:' + T.color + '">' + T.corto + (p.ampliada ? ' ★ ampliada' : '') + '</span><p class="parrafo">' + T.d + '</p><div class="cifras">' +
      [['Canon mensual', M.euros(p.renta)], ['Te deja limpio', conSigno(M.netoDe(p) + v.renta + v.empleo * 18)], ['Empleo', p.empleo + v.empleo], ['Quejas aquí', dec(v.quejas)],
        ['Agua / luz', p.agua + ' / ' + dec(p.luz)], ['Contrato', vence <= 0 ? 'vencido' : vence === 1 ? 'queda 1 mes' : 'quedan ' + vence + ' meses']]
        .map(([n, x]) => '<div><small>' + n + '</small><b>' + x + '</b></div>').join('') + '</div>';
    if (v.pares.length) h += '<ul class="sitio">' + v.pares.map(x => '<li class="' + (x.bien ? 'si' : 'no') + '">' + x.t + ': ' + efectoPar(x) + '</li>').join('') + '</ul>';
    if (a) {
      const puede = !a.faltan && S.caja >= a.precio && !S.fin;
      h += '<div class="mejora"><h3>Ampliar la nave</h3>' +
        datos([['Canon', '+' + M.euros(a.renta - p.renta)], ['Empleo', '+' + (a.empleo - p.empleo)], ['Agua', '+' + (a.agua - p.agua)], ['Luz', M.signo(a.luz - p.luz)], ['Quejas', M.signo(Math.round((a.quejas - p.quejas) * 10) / 10)]]) +
        '<button class="boton" id="b-ampliar"' + (puede ? '' : ' disabled') + '>Ampliar por ' + M.euros(a.precio) + '</button>' +
        (a.faltan ? '<p class="nota">Acaban de llegar: podrán ampliar en ' + a.faltan + (a.faltan > 1 ? ' meses' : ' mes') + '.</p>' : S.caja < a.precio ? '<p class="nota">Te faltan ' + M.euros(a.precio - S.caja) + '.</p>' : '') + '</div>';
    }
    h += '<div class="botones"><button class="boton rojo" id="b-derribar"' + fuera + '>Derribar</button></div>';
    h += '<p class="nota">Al acabar el contrato podrás pedir más canon o dejar que se vayan sin pagar el derribo.</p>';
    cu.innerHTML = h;
    pintaRetratos();

    alPulsar('#b-ampliar', () => {
      const r = M.ampliar(S, i);
      tostada(r.txt);
      if (!r.ok) return;
      if (!quieto) Dibujo.estrena(i);
      Sonido.toca('obra'); cierraHoja(); tras();
    });
    alPulsar('#b-derribar', () => pregunta('¿Derribar ' + p.nom + '?',
      'Cuesta ' + M.euros(M.costeDerribo(S, i)) + (S.mes - p.desde < 12 && p.entrada ? ', porque en el primer año hay que devolver la entrada' : '') + '. Pierdes su canon y ' + p.empleo + ' empleos.',
      'Derribar', () => {
        const r = M.derribar(S, i);
        tostada(r.txt);
        if (r.ok) { Sonido.toca('obra'); cierraHoja(); tras(); }
      }, true));
  }

  // ---------- Paneles ----------
  const PANELES = { ofertas: ['Ofertas', pintaOfertas], obras: ['Obras', pintaObras], cuentas: ['Cuentas', pintaCuentas] };
  document.querySelectorAll('#barra [data-panel]').forEach(b => b.addEventListener('click', () => {
    if (!S || ocupado) return;
    const cual = b.dataset.panel;
    if (colocando) dejaDeColocar();
    hoja = { t: cual };
    abreHoja(PANELES[cual][0]);
    PANELES[cual][1]();
  }));

  function pintaObras() {
    let h = '<p class="parrafo">Inversiones de una vez. Suben topes, calman al barrio o las dos cosas.</p>';
    for (const id in M.OBRAS) {
      const o = M.OBRAS[id], hecha = id in S.obras, puede = S.caja >= o.precio && !S.fin;
      h += '<div class="obra-fila' + (hecha ? ' hecha' : '') + '"><div class="txt"><b>' + o.n + '</b><span>' + o.d + '</span></div>' +
        (hecha ? '<span class="nota">hecha</span>' :
          '<button class="boton' + (puede ? '' : ' claro') + '" data-obra="' + id + '"' + (puede ? '' : ' disabled') + '>' + M.euros(o.precio) + '</button>') + '</div>';
    }
    h += '<p class="nota">Cada nave cuesta ' + M.euros(400) + ' al mes de mantenimiento. Pasarte de agua o de luz cuesta 900 € al mes por cada punto.</p>';
    $('#h-cu').innerHTML = h;
    alPulsar('[data-obra]', b => {
      const r = M.comprarObra(S, b.dataset.obra);
      tostada(r.txt || 'No se puede.');
      if (r.ok) { Sonido.toca('obra'); tras(); pintaObras(); }
    });
  }

  function pintaCuentas() {
    const c = M.cuentas(S), t = M.totales(S);
    const fila = (n, v, cl) => '<tr' + (cl || '') + '><td>' + n + '</td><td class="' + (v >= 0 ? 'si' : 'no') + '">' + conSigno(v) + '</td></tr>';
    let h = '<h3 class="tit">Objetivos' + (S.sinPlazo ? '' : ', a ' + (S.meses - S.mes) + ' meses vista') + '</h3>';
    for (const x of M.objetivos(S)) {
      const f = n => (x.k === 'caja' ? M.euros(n) : n);
      h += '<div class="obra-fila"><div class="txt"><b>' + x.n + '</b><span>' + f(x.actual) + ' de ' + f(x.v) + '</span></div>' +
        '<span class="estrella' + (x.hecho ? ' si' : '') + '">' + (x.hecho ? '★' : '☆') + '</span></div>';
    }
    h += '<h3 class="tit">Lo que entra y lo que sale cada mes</h3><table class="cuentas">' + c.filas.map(f => fila(f.n, f.v)).join('') + fila('Total del mes', c.total, ' class="total"') + '</table>' +
      '<p class="nota">' + (c.ex ? 'Vas ' + c.ex + ' punto' + (c.ex > 1 ? 's' : '') + ' por encima de la red.' : 'Agua y luz dentro del tope.') + '</p>' +
      '<div class="cifras"><div><small>Fama</small><b>' + S.fama + ' de 100</b></div><div><small>Quejas en total</small><b>' + dec(t.quejas) + '</b></div></div>' +
      '<p class="nota">La fama sube con el empleo y con los sucesos. Con más fama te ofrecen cánones mejores y se acercan los centros de datos.</p>' +
      '<details class="noticias"><summary>Lo que ha ido pasando</summary>' + S.log.map(l => '<div class="suceso ' + l.clase + '"><small>' + M.nombreMes(l.mes) + ' ' + M.año(S, l.mes) + '</small>' + l.txt + '</div>').join('') + '</details>' +
      '<div class="botones"><button class="boton claro" id="b-sonido"></button><button class="boton claro" id="b-salir">Salir a la portada</button></div>' +
      (esDemo ? '' : '<p class="nota">La partida se guarda sola.</p>');
    $('#h-cu').innerHTML = h;
    const bs = $('#b-sonido'), pon = () => { bs.textContent = Sonido.mudo ? 'Activar sonido' : 'Quitar sonido'; };
    pon();
    bs.addEventListener('click', () => { Sonido.cambia(); pon(); });
    $('#b-salir').addEventListener('click', aPortada);
  }

  // ---------- Cartas ----------
  function carta(html, clase) {
    const c = $('#carta');
    escena = null;
    if (!$('#tostada').classList.contains('logro')) $('#tostada').classList.remove('on');   // que no tape la carta
    c.className = clase || '';
    c.innerHTML = html;
    c.scrollTop = 0;
    $('#telon').hidden = false;
    const x = c.querySelector('[data-cierra]');
    if (x) x.addEventListener('click', () => { $('#telon').hidden = true; });
    const b = c.querySelector('button');
    if (b) b.focus({ preventScroll: true });
    return c;
  }

  function pregunta(titulo, txt, si, f, peligro) {
    const c = carta('<h2>' + titulo + '</h2><p>' + txt + '</p><div class="botones"><button class="boton claro" data-cierra>Mejor no</button><button class="boton ' + (peligro ? 'rojo' : 'oxido') + '" data-si>' + si + '</button></div>');
    c.querySelector('[data-si]').addEventListener('click', () => { $('#telon').hidden = true; f(); });
  }

  function muestraPeriodico() {
    const n = M.periodico(S);
    const c = carta('<div class="cabecera"><b>La Voz del Polígono</b><small>Enero de ' + n.año + ' · 1,50 € · con el pan, gratis</small></div>' +
      '<h2>' + n.titular + '</h2><canvas id="foto"></canvas><p>' + n.entradilla + '</p>' +
      '<div class="cifras"><div><small>Naves</small><b>' + n.cifras.naves + '</b></div><div><small>Empleos</small><b>' + n.cifras.empleo + '</b></div>' +
      '<div><small>Caja</small><b>' + M.euros(n.cifras.caja) + '</b></div><div><small>Vecinos</small><b>' + n.cifras.vecinos + ' de 100</b></div></div>' +
      '<ul class="breves">' + n.breves.map(b => '<li>' + b + '</li>').join('') + '</ul>' +
      '<div class="botones"><button class="boton" id="c-seguir">Pasar página</button></div>', 'periodico');
    const f = c.querySelector('#foto'), k = Math.min(1, 900 / cv.width);
    Dibujo.limpia(); Dibujo.pinta(S, performance.now());   // la foto, sin números por encima
    f.width = cv.width * k; f.height = f.width * 0.4;
    f.getContext('2d').drawImage(cv, 0, 0, cv.width, cv.width * 0.4, 0, 0, f.width, f.height);
    guarda();
    c.querySelector('#c-seguir').addEventListener('click', () => {
      $('#telon').hidden = true;
      if (S.pendiente) muestraSuceso();
    });
  }

  function muestraSuceso() {
    const ev = M.sucesoPendiente(S);
    if (!ev) return;
    Sonido.toca('suceso');
    const c = carta('<canvas class="escena"></canvas><h2>' + ev.t + '</h2><p>' + ev.txt + '</p>' +
      '<div class="opciones">' + ev.ops.map((o, k) => '<button data-op="' + k + '">' + o.t + (o.d ? '<small>' + o.d + '</small>' : '') + '</button>').join('') + '</div>');
    escena = { cv: c.querySelector('.escena'), id: ev.id };
    Escenas.suceso(escena.cv, ev.id, 0);
    c.querySelectorAll('[data-op]').forEach(b => b.addEventListener('click', () => resuelve(Number(b.dataset.op))));
  }

  const CAMBIOS = { caja: 'caja', vecinos: 'vecinos', fama: 'fama', empleo: 'empleo', renta: '€/mes', agua: 'tope de agua', luz: 'tope de luz' };
  function resuelve(k) {
    const r = M.resolverSuceso(S, k);
    if (S.fin) apuntaRecord();
    const chips = Object.keys(r.cambios).map(x => '<span class="' + (r.cambios[x] > 0 ? 'si' : 'no') + '">' + (x === 'caja' ? conSigno(r.cambios[x]) : M.signo(r.cambios[x]) + ' ' + CAMBIOS[x]) + '</span>').join('');
    const c = carta('<span class="etiqueta" style="background:#3f7d4e">' + r.titulo + '</span><p class="resultado">' + r.txt + '</p>' +
      (chips ? '<div class="chips">' + chips + '</div>' : '') + '<div class="botones"><button class="boton" id="c-seguir">Seguir</button></div>');
    if (r.cambios.caja) Sonido.toca(r.cambios.caja > 0 ? 'caja' : 'mal');
    tras();
    c.querySelector('#c-seguir').addEventListener('click', () => {
      $('#telon').hidden = true;
      if (S.fin) setTimeout(final, 200);
    });
  }

  // ---------- Final ----------
  function apuntaRecord() {
    if (esDemo || S.sinPlazo) return;
    const rec = lee(RCLAVE, {});
    if (S.estrellas > (rec[S.esc] || 0)) { rec[S.esc] = S.estrellas; escribe(RCLAVE, rec); }
  }

  function final() {
    const e = M.ESCENARIOS[S.esc], esc = S.esc;
    const motivo = M.TEXTOS[S.motivo] || (S.estrellas >= 2 ? M.TEXTOS.finalBien : M.TEXTOS.finalMal);
    if (S.estrellas >= 2) Sonido.toca('logro');
    const c = carta('<span class="etiqueta" style="background:#2f3336">' + e.n + ' · ' + M.año(S) + '</span>' +
      '<h2>' + (S.sinPlazo ? 'Hasta aquí' : ['Sin estrellas', 'Una de tres', 'Dos de tres', 'Tres de tres'][S.estrellas]) + '</h2>' +
      '<div class="estrellas">' + [0, 1, 2].map(k => '<i class="' + (k < S.estrellas ? 'si' : '') + '" style="animation-delay:' + (0.15 + k * 0.2) + 's">★</i>').join('') + '</div>' +
      '<p>' + motivo + '</p>' +
      '<table class="cuentas">' + M.objetivos(S).map(x => '<tr><td>' + x.n + '</td><td class="' + (x.hecho ? 'si' : 'no') + '">' + (x.k === 'caja' ? M.euros(x.actual) : x.actual) + '</td></tr>').join('') + '</table>' +
      '<div class="botones">' + (S.motivo === 'plazo' ? '<button class="boton oxido" id="c-sigue">Seguir sin plazo</button>' : '') + '<button class="boton claro" id="c-comparte">Compartir</button><button class="boton claro" id="c-repite">Repetir</button><button class="boton claro" id="c-otra">Otro polígono</button><button class="boton claro" data-cierra>Ver el plano</button></div>');
    const cs = c.querySelector('#c-sigue');
    if (cs) cs.addEventListener('click', () => { M.sigueSinPlazo(S); $('#telon').hidden = true; tras(); tostada('Sin plazo y sin estrellas: ahora mandas tú.'); });
    c.querySelector('#c-comparte').addEventListener('click', comparte);
    c.querySelector('#c-otra').addEventListener('click', aPortada);
    c.querySelector('#c-repite').addEventListener('click', () => { $('#telon').hidden = true; cierraHoja(); empieza(M.nueva(esc)); encargo(); });
  }

  function comparte() {
    const t = M.totales(S), url = 'https://javiergonzalezmartinez.github.io/poligono-tycoon/';
    const text = 'Polígono Tycoon · ' + M.ESCENARIOS[S.esc].n + ' ' + '★'.repeat(S.estrellas) + '☆'.repeat(3 - S.estrellas) + '\n' + t.empleo + ' empleos, ' + M.euros(S.caja) + ' y vecinos ' + S.vecinos + ' de 100. ¿Lo mejoras?';
    if (navigator.share) navigator.share({ text, url }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text + '\n' + url).then(() => tostada('Resultado copiado', false), () => tostada('No se ha podido copiar'));
  }

  // ---------- Guardado ----------
  function lee(clave, si_no) { try { return JSON.parse(localStorage.getItem(clave)) || si_no; } catch (e) { return si_no; } }
  function escribe(clave, v) { try { localStorage.setItem(clave, JSON.stringify(v)); } catch (e) {} }
  function guarda() { if (S && !esDemo) escribe(CLAVE, S); }

  // ---------- Avisos ----------
  let cola = [], tostadaT = 0;
  function tostada(txt, luego) {
    if (!txt) return;
    if (luego && tostadaT) { cola.push(txt); return; }
    const el = $('#tostada');
    el.textContent = txt;
    el.className = luego ? 'on logro' : 'on';
    clearTimeout(tostadaT);
    tostadaT = setTimeout(() => {
      el.classList.remove('on'); tostadaT = 0;
      if (cola.length) setTimeout(() => tostada(cola.shift(), true), 250);
    }, 2200);
  }

  // ---------- Arranque ----------
  pintaPortada();
  const demo = new URLSearchParams(location.search).get('demo');
  if (demo) empieza(M.demo(M.ESCENARIOS[demo] ? demo : 'buenavista'), true);
  requestAnimationFrame(bucle);
})();
