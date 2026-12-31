/* Pantallas, toques y guardado. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const CLAVE = 'poligono-tycoon-v1';
  const RCLAVE = 'poligono-tycoon-records';
  const M = Motor;
  let S = null, geo = null, hoja = null, tostadaT = 0;

  const cv = $('#plano');
  Dibujo.monta(cv);

  // ---------- Arranque ----------
  pintaPortada();
  const demo = new URLSearchParams(location.search).get('demo');
  if (demo) {
    const ide = M.ESCENARIOS[demo] ? demo : 'buenavista';
    empieza(ide, true);
  }
  requestAnimationFrame(bucle);

  function bucle(t) {
    if (S) Dibujo.pinta(S, t);
    requestAnimationFrame(bucle);
  }

  window.addEventListener('resize', () => { Dibujo.ajusta(); geo = null; });
  window.addEventListener('orientationchange', () => setTimeout(() => { Dibujo.ajusta(); geo = null; }, 250));

  // ---------- Portada ----------
  function pintaPortada() {
    const lista = $('#por-lista');
    const rec = records();
    lista.innerHTML = '';
    for (const ide in M.ESCENARIOS) {
      const e = M.ESCENARIOS[ide];
      const b = document.createElement('button');
      b.className = 'por-esc';
      b.innerHTML = '<h3>' + e.n + '<small>' + e.nivel + '</small></h3>' +
        '<p>' + e.donde + '. ' + e.nota + '</p>' +
        '<div class="metas">' + e.objetivos.map(o => '<span>' + o.n + '</span>').join('') +
        (rec[ide] ? '<span class="hecho">' + '★'.repeat(rec[ide]) + ' conseguidas</span>' : '') + '</div>';
      b.addEventListener('click', () => empieza(ide));
      lista.appendChild(b);
    }
    $('#portada').hidden = false;
  }

  function empieza(ide, esDemo) {
    S = esDemo ? M.demo(ide) : M.nueva(ide);
    $('#portada').hidden = true;
    $('#marcador').hidden = false;
    $('#red').hidden = false;
    $('#barra').hidden = false;
    Dibujo.ajusta(); geo = null;
    refresca();
    if (esDemo) setTimeout(() => tostada('Partida de ejemplo: nueve meses jugados'), 400);
  }

  // ---------- Marcador ----------
  function refresca() {
    if (!S) return;
    const t = M.totales(S), c = M.topes(S);
    $('#v-caja').textContent = M.euros(S.caja);
    $('#v-caja').parentNode.classList.toggle('mal', S.caja < 0);
    $('#v-empleo').textContent = t.empleo;
    $('#v-vecinos').textContent = S.vecinos;
    const bv = $('#b-vecinos');
    bv.style.width = S.vecinos + '%';
    bv.className = S.vecinos > 60 ? 'bien' : S.vecinos > 35 ? 'regular' : 'mal';
    $('#v-mes').textContent = M.nombreMes(S.mes);
    $('#v-ano').textContent = M.año(S);
    $('#b-plazo').style.width = Math.min(100, (S.mes / S.meses) * 100) + '%';

    const agua = Math.round(t.agua), luz = Math.round(t.luz);
    $('#v-agua').textContent = agua + '/' + c.agua;
    $('#v-luz').textContent = luz + '/' + c.luz;
    marca('#b-agua', agua, c.agua);
    marca('#b-luz', luz, c.luz);

    const pend = S.log.filter(l => l.mes === S.mes).length;
    const n = $('#n-sucesos');
    n.hidden = pend === 0;
    n.textContent = pend;
    $('#paso').disabled = S.fin;
  }

  function marca(sel, v, tope) {
    const b = $(sel);
    const p = Math.max(0, Math.min(100, (v / tope) * 100));
    b.style.width = p + '%';
    b.className = v > tope ? 'mal' : v > tope * 0.85 ? 'regular' : 'bien';
  }

  // ---------- Pasar mes ----------
  $('#paso').addEventListener('click', () => {
    if (!S || S.fin) return;
    const r = M.pasarMes(S);
    refresca();
    guarda();
    if (r.pendiente) { muestraSuceso(S.pendiente.ev); return; }
    if (r.suceso) { muestraSuceso(r.suceso); return; }
    if (r.fin) { setTimeout(final, 250); return; }
    tostada('Mes cerrado: ' + (r.cuentas.total >= 0 ? '+' : '') + M.euros(r.cuentas.total));
  });

  // ---------- Toque en el plano ----------
  cv.addEventListener('pointerdown', ev => {
    if (!S) return;
    const r = cv.getBoundingClientRect();
    const i = Dibujo.toca(ev.clientX - r.left, ev.clientY - r.top);
    if (i >= 0) abreParcela(i);
  });

  // ---------- Hoja ----------
  function abreHoja(titulo) {
    $('#h-tit').textContent = titulo;
    $('#hoja').hidden = false;
  }
  function cierraHoja() { $('#hoja').hidden = true; hoja = null; }
  $('#h-x').addEventListener('click', cierraHoja);

  function abreParcela(i) {
    const p = S.parcelas[i];
    if (!p) return;
    hoja = { t: 'parcela', i };
    abreHoja('Parcela ' + (i + 1));
    pintaParcela();
  }

  function pintaParcela() {
    if (!hoja || hoja.t !== 'parcela') return;
    const i = hoja.i, p = S.parcelas[i];
    const cu = $('#h-cu');
    if (!p.tipo) {
      let h = '<p class="parrafo">Suelo urbanizable, 2.200 m². Aquí cabe una nave, su patio de maniobras y dos árboles.</p>';
      if (!S.ofertas.length) h += '<p class="parrafo">Ahora mismo no hay nadie interesado. Prueba a pasar mes.</p>';
      else {
        h += '<h3 style="font-size:17px;margin:10px 0 8px">Quién quiere el suelo</h3>';
        S.ofertas.forEach((o, k) => {
          const T = M.TIPOS[o.tipo];
          const puede = S.caja >= o.obra;
          h += '<div class="oferta" data-oferta="' + k + '">' +
            '<h3>' + o.nom + '</h3>' +
            '<span class="etiqueta" style="background:' + T.color + '">' + T.corto + '</span>' +
            '<p class="parrafo">' + T.d + '</p>' +
            '<div class="fila-datos">' +
            '<span>Entrada <b>' + M.euros(o.entrada) + '</b></span>' +
            '<span>Canon <b>' + M.euros(o.renta) + '</b>/mes</span>' +
            '<span>Empleo <b>' + o.empleo + '</b></span>' +
            '<span>Agua <b>' + o.agua + '</b></span>' +
            '<span>Luz <b>' + o.luz + '</b></span>' +
            '<span>Quejas <b>' + (Math.round(o.quejas * 10) / 10) + '</b></span>' +
            '</div>' +
            '<div class="contrato"><small>Obra a tu cargo: ' + M.euros(o.obra) + '</small>' +
            '<button class="boton' + (puede ? '' : ' claro') + '" data-firmar="' + k + '"' + (puede ? '' : ' disabled') + '>Firmar aquí</button></div>' +
            (puede ? '' : '<p class="nota">Te faltan ' + M.euros(o.obra - S.caja) + ' para urbanizar.</p>') +
            '</div>';
        });
      }
      cu.innerHTML = h;
      cu.querySelectorAll('[data-firmar]').forEach(b => b.addEventListener('click', () => {
        const r = M.firmar(S, Number(b.dataset.firmar), i);
        if (r.ok) { tostada(r.txt); refresca(); guarda(); pintaParcela(); }
        else tostada(r.txt);
      }));
      return;
    }

    // Parcela con algo dentro
    const T = M.TIPOS[p.tipo];
    let h = '';
    if (p.tipo === 'obras') {
      h += '<p class="parrafo">Aquí hay obras o suelo vallado. No da renta ni empleo, y no se puede usar.</p>';
    } else {
      h += '<span class="etiqueta" style="background:' + T.color + '">' + T.corto + '</span>';
      h += '<p class="parrafo">' + T.d + '</p>';
      h += '<div class="cifras">' +
        '<div><small>Canon mensual</small><b>' + M.euros(p.renta) + '</b></div>' +
        '<div><small>Empleo</small><b>' + p.empleo + '</b></div>' +
        '<div><small>Agua / luz</small><b>' + p.agua + ' / ' + p.luz + '</b></div>' +
        '<div><small>Quejas</small><b>' + (Math.round(p.quejas * 10) / 10) + '</b></div>' +
        '<div><small>Aquí desde</small><b>' + (p.desde === null ? '—' : M.nombreMes(p.desde)) + '</b></div>' +
        '<div><small>Contrato</small><b>' + (p.revisado ? 'revisado' : 'sin revisar') + '</b></div>' +
        '</div>';
      h += '<div class="botones">' +
        '<button class="boton" id="b-canon"' + (p.revisado ? ' disabled' : '') + '>Subir el canon un 12 %</button>' +
        '<button class="boton rojo" id="b-derribar">Derribar</button>' +
        '</div>';
      if (!p.revisado) h += '<p class="nota">Subir el canon suele funcionar. Uno de cada seis inquilinos se pira.</p>';
    }
    cu.innerHTML = h;
    const bc = cu.querySelector('#b-canon');
    if (bc) bc.addEventListener('click', () => {
      const r = M.subirCanon(S, i);
      if (r.ok) { tostada(r.txt); refresca(); guarda(); pintaParcela(); }
      else tostada(r.txt || 'No se puede.');
    });
    const bd = cu.querySelector('#b-derribar');
    if (bd) bd.addEventListener('click', () => {
      if (!confirm('¿Derribar ' + (p.nom || 'esto') + '? Te quedas sin su canon y sin su empleo.')) return;
      M.derribar(S, i);
      refresca(); guarda(); pintaParcela();
    });
  }

  // ---------- Paneles ----------
  document.querySelectorAll('#barra [data-panel]').forEach(b => {
    b.addEventListener('click', () => abrePanel(b.dataset.panel));
  });

  function abrePanel(cual) {
    if (!S) return;
    hoja = { t: cual };
    if (cual === 'obras') { abreHoja('Obras'); pintaObras(); }
    if (cual === 'sucesos') { abreHoja('Sucesos'); pintaSucesos(); }
    if (cual === 'cuentas') { abreHoja('Cuentas'); pintaCuentas(); }
  }

  function pintaObras() {
    let h = '<p class="parrafo">Inversiones de una vez. Suben topes, calman al barrio o las dos cosas.</p>';
    for (const id in M.OBRAS) {
      const o = M.OBRAS[id], hecha = !!S.obras[id], puede = S.caja >= o.precio;
      h += '<div class="obra-fila' + (hecha ? ' hecha' : '') + '">' +
        '<div class="txt"><b>' + o.n + '</b><span>' + o.d + '</span></div>' +
        (hecha ? '<span class="nota">hecha</span>' :
          '<button class="boton' + (puede ? '' : ' claro') + '" data-obra="' + id + '"' + (puede ? '' : ' disabled') + '>' + M.euros(o.precio) + '</button>') +
        '</div>';
    }
    h += '<p class="nota">Cada nave paga ' + M.euros(400) + ' al mes de mantenimiento. Pasarte de agua o de luz cuesta 900 € al mes por cada punto.</p>';
    $('#h-cu').innerHTML = h;
    $('#h-cu').querySelectorAll('[data-obra]').forEach(b => b.addEventListener('click', () => {
      const r = M.comprarObra(S, b.dataset.obra);
      if (r.ok) { tostada(r.txt); refresca(); guarda(); pintaObras(); }
      else tostada(r.txt || 'No se puede.');
    }));
  }

  function pintaSucesos() {
    if (!S.log.length) { $('#h-cu').innerHTML = '<p class="parrafo">Todavía no ha pasado nada. Pasa mes.</p>'; return; }
    let h = '';
    for (const l of S.log) {
      h += '<div class="suceso ' + l.clase + '"><small>' + M.nombreMes(l.mes) + ' ' + M.año(S, l.mes) + '</small>' + l.txt + '</div>';
    }
    $('#h-cu').innerHTML = h;
  }

  function pintaCuentas() {
    const c = M.cuentas(S), t = M.totales(S), o = M.objetivos(S);
    let h = '<h3 style="font-size:17px;margin-bottom:8px">Lo que entra y lo que sale cada mes</h3><table class="cuentas">';
    for (const f of c.filas) {
      h += '<tr><td>' + f.n + '</td><td class="' + (f.v >= 0 ? 'si' : 'no') + '">' + (f.v >= 0 ? '+' : '') + M.euros(f.v) + '</td></tr>';
    }
    h += '<tr class="total"><td>Total del mes</td><td class="' + (c.total >= 0 ? 'si' : 'no') + '">' + (c.total >= 0 ? '+' : '') + M.euros(c.total) + '</td></tr></table>';
    h += '<p class="nota">' + t.naves + ' naves · ' + t.empleo + ' empleos · ' + M.euros(t.renta) + ' de canon al mes. ' +
      (c.ex ? 'Vas ' + c.ex + ' punto' + (c.ex > 1 ? 's' : '') + ' por encima de la red: ' + M.euros(c.ex * 900) + ' de multa.' : 'Agua y luz dentro del tope.') + '</p>';

    h += '<h3 style="font-size:17px;margin:16px 0 8px">Objetivos a ' + (S.meses - S.mes) + ' meses vista</h3>';
    for (const x of o) {
      h += '<div class="obra-fila"><div class="txt"><b>' + x.n + '</b><span>' +
        (x.k === 'caja' ? M.euros(x.actual) : x.actual) + ' de ' + (x.k === 'caja' ? M.euros(x.v) : x.v) + '</span></div>' +
        '<span class="etiqueta" style="background:' + (x.hecho ? '#3f7d4e' : '#8d9497') + '">' + (x.hecho ? 'hecho' : 'pendiente') + '</span></div>';
    }
    $('#h-cu').innerHTML = h;
  }

  // ---------- Sucesos ----------
  function muestraSuceso(ev) {
    const carta = $('#carta');
    carta.innerHTML = '<span class="etiqueta" style="background:#c4622d">Suceso</span>' +
      '<h2>' + ev.t + '</h2><p>' + ev.txt + '</p>' +
      '<div class="opciones">' + ev.ops.map((o, k) =>
        '<button data-op="' + k + '">' + o.t + (o.d ? '<small>' + o.d + '</small>' : '') + '</button>').join('') + '</div>';
    $('#telon').hidden = false;
    carta.querySelectorAll('[data-op]').forEach(b => b.addEventListener('click', () => resuelve(Number(b.dataset.op))));
  }

  function resuelve(k) {
    const r = M.resolverSuceso(S, k);
    refresca(); guarda();
    const carta = $('#carta');
    carta.innerHTML = '<span class="etiqueta" style="background:#3f7d4e">' + (r.titulo || 'Suceso') + '</span>' +
      '<p class="resultado">' + r.txt + '</p>' +
      '<div class="botones"><button class="boton" id="c-seguir">Seguir</button></div>';
    carta.querySelector('#c-seguir').addEventListener('click', () => {
      $('#telon').hidden = true;
      if (S.fin) setTimeout(final, 200);
    });
  }

  // ---------- Final ----------
  function final() {
    const o = M.objetivos(S);
    const e = M.ESCENARIOS[S.esc];
    const motivo = S.motivo === 'quiebra' ? M.TEXTOS.quiebra : S.motivo === 'censura' ? M.TEXTOS.censura
      : S.estrellas >= 2 ? M.TEXTOS.finalBien : M.TEXTOS.finalMal;
    const rec = records();
    if (!rec[S.esc] || S.estrellas > rec[S.esc]) { rec[S.esc] = S.estrellas; localStorage.setItem(RCLAVE, JSON.stringify(rec)); }
    const carta = $('#carta');
    carta.innerHTML = '<span class="etiqueta" style="background:#2f3336">' + e.n + ' · ' + M.año(S) + '</span>' +
      '<h2>' + (S.estrellas >= 3 ? 'Tres de tres' : S.estrellas === 2 ? 'Dos de tres' : S.estrellas === 1 ? 'Una de tres' : 'Sin estrellas') + '</h2>' +
      '<div class="estrellas">' + '★'.repeat(S.estrellas) + '☆'.repeat(3 - S.estrellas) + '</div>' +
      '<p>' + motivo + '</p>' +
      '<table class="cuentas">' + o.map(x => '<tr><td>' + x.n + '</td><td class="' + (x.hecho ? 'si' : 'no') + '">' + (x.hecho ? 'sí' : 'no') + '</td></tr>').join('') + '</table>' +
      '<p class="nota">Caja final: ' + M.euros(S.caja) + ' · ' + M.totales(S).empleo + ' empleos · vecinos ' + S.vecinos + '/100.</p>' +
      '<div class="botones"><button class="boton oxido" id="c-otra">Otro polígono</button><button class="boton claro" id="c-sigue">Ver el plano</button></div>';
    $('#telon').hidden = false;
    carta.querySelector('#c-otra').addEventListener('click', () => {
      $('#telon').hidden = true;
      S = null; localStorage.removeItem(CLAVE);
      $('#marcador').hidden = true; $('#red').hidden = true; $('#barra').hidden = true;
      cierraHoja(); pintaPortada();
    });
    carta.querySelector('#c-sigue').addEventListener('click', () => { $('#telon').hidden = true; });
  }

  // ---------- Guardado ----------
  function guarda() { if (S) try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) {} }
  function records() { try { return JSON.parse(localStorage.getItem(RCLAVE) || '{}'); } catch (e) { return {}; } }

  // ---------- Aviso ----------
  function tostada(txt) {
    const el = $('#tostada');
    el.textContent = txt;
    el.classList.add('on');
    clearTimeout(tostadaT);
    tostadaT = setTimeout(() => el.classList.remove('on'), 2600);
  }
})();
