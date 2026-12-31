/* Pruebas del motor. Se ejecutan con: node --test tests/motor.test.js */
const test = require('node:test');
const assert = require('node:assert');
const Motor = require('../js/motor.js');
const Datos = require('../js/datos.js');

test('la partida empieza con parcelas libres y tres ofertas', () => {
  const S = Motor.nueva('buenavista');
  assert.equal(S.parcelas.length, 12);
  assert.equal(S.parcelas.filter(p => !p.tipo).length, 12);
  assert.equal(S.ofertas.length, 3);
  assert.equal(S.caja, 150000);
  assert.equal(S.mes, 0);
});

test('cada polígono tiene sus parcelas y sus objetivos', () => {
  for (const ide in Datos.ESCENARIOS) {
    const S = Motor.nueva(ide);
    const e = Datos.ESCENARIOS[ide];
    assert.equal(S.parcelas.length, e.W * e.H, ide);
    assert.equal(Motor.objetivos(S).length, 3, ide);
  }
});

test('firmar cobra la entrada, paga la obra y suma empleo', () => {
  const S = Motor.nueva('buenavista');
  const o = S.ofertas[0];
  const caja = S.caja;
  const r = Motor.firmar(S, 0, 0);
  assert.ok(r.ok);
  assert.equal(S.caja, caja + o.entrada - o.obra);
  assert.equal(S.parcelas[0].tipo, o.tipo);
  assert.equal(Motor.totales(S).empleo, o.empleo);
  assert.equal(S.ofertas.length, 2);
});

test('no se puede firmar sin caja ni en una parcela ocupada', () => {
  const S = Motor.nueva('buenavista');
  S.caja = 1000;
  const r = Motor.firmar(S, 0, 0);
  assert.equal(r.ok, false);
  S.caja = 900000;
  assert.ok(Motor.firmar(S, 0, 0).ok);
  assert.equal(Motor.firmar(S, 0, 0).ok, false);
});

test('pasarse de agua sube la multa y baja a los vecinos', () => {
  const S = Motor.nueva('sotillo');
  S.caja = 900000;
  S.parcelas[0].tipo = 'gigante';
  S.parcelas[0].agua = 95; S.parcelas[0].luz = 10; S.parcelas[0].quejas = 12;
  S.parcelas[0].renta = 15000; S.parcelas[0].empleo = 18;
  assert.ok(Motor.exceso(S) > 0);
  const antes = S.vecinos;
  const r = Motor.pasarMes(S);
  assert.ok(r.cuentas.total < 15000);
  assert.ok(S.vecinos < antes);
});

test('las obras suben los topes y se pagan una sola vez', () => {
  const S = Motor.nueva('buenavista');
  const tope = Motor.topes(S).agua;
  assert.ok(Motor.comprarObra(S, 'depuradora').ok);
  assert.equal(Motor.topes(S).agua, tope + 20);
  assert.equal(Motor.comprarObra(S, 'depuradora').ok, false);
});

test('los sucesos se resuelven una vez y dejan rastro', () => {
  const S = Motor.nueva('buenavista');
  S.mes = 6;
  S.pendiente = { id: 'sequia' };
  const caja = S.caja;
  const r = Motor.resolverSuceso(S, 0);
  assert.ok(r.ok);
  assert.equal(S.pendiente, null);
  assert.notEqual(S.caja, caja);
  assert.ok(S.log.length >= 2);
});

const pon = (S, i, tipo) => {
  const T = Datos.TIPOS[tipo];
  Object.assign(S.parcelas[i], { tipo, nom: tipo + i, renta: T.renta[0], empleo: T.empleo[0], agua: T.agua, luz: T.luz, quejas: T.quejas, desde: 0 });
};

test('cada partida trae ofertas distintas y con la misma semilla se repite', () => {
  const firma = S => S.ofertas.map(o => o.id).join();
  assert.equal(firma(Motor.nueva('buenavista', 5)), firma(Motor.nueva('buenavista', 5)));
  assert.ok(new Set([1, 2, 3, 4, 5].map(k => firma(Motor.nueva('buenavista', k)))).size > 1);
});

test('una partida guardada se recupera con su suceso pendiente, también la del formato antiguo', () => {
  const S = Motor.nueva('buenavista', 5);
  pon(S, 0, 'pyme');
  S.pendiente = { id: 'impago', dato: 0 };
  const R = Motor.recupera(JSON.parse(JSON.stringify(S)));
  assert.match(Motor.sucesoPendiente(R).txt, /pyme0/);
  assert.ok(Motor.resolverSuceso(R, 1).ok);
  assert.equal(R.parcelas[0].tipo, null);

  const vieja = JSON.parse(JSON.stringify({ ...S, pendiente: { ev: { id: 'sequia', t: 'x' }, ops: [] } }));
  assert.ok(Motor.resolverSuceso(Motor.recupera(vieja), 0).ok);
  assert.equal(Motor.recupera({ esc: 'nada' }), null);
  assert.equal(Motor.recupera(null), null);
});

test('las naves pegadas se ayudan y la fila cambia las quejas', () => {
  const S = Motor.nueva('buenavista', 5);
  pon(S, 5, 'logistica');
  const o = { tipo: 'pyme', renta: 1200, empleo: 32, agua: 3, luz: 5, quejas: 2 };
  assert.equal(Motor.previa(S, o, 1).renta, 250);
  assert.equal(Motor.previa(S, o, 1).quejas, 3);
  assert.equal(Motor.previa(S, o, 9).quejas, 1.4);
  assert.equal(Motor.previa(S, o, 0).renta, 0);
  // la 4 y la 3 son consecutivas, pero están en filas distintas
  pon(S, 3, 'pyme'); pon(S, 4, 'pyme');
  assert.deepEqual(Motor.parejas(S).map(x => [x.i, x.j]), [[4, 5]]);
  assert.equal(Motor.totales(S).renta, 1200 * 2 + 3000 + 250);
});

test('ampliar cuesta dinero, pide unos meses y solo se hace una vez', () => {
  const S = Motor.nueva('buenavista', 5);
  pon(S, 5, 'pyme');
  assert.equal(Motor.ampliar(S, 5).ok, false);
  S.mes = 3;
  const caja = S.caja;
  assert.ok(Motor.ampliar(S, 5).ok);
  assert.equal(S.caja, caja - Datos.TIPOS.pyme.amplia);
  assert.equal(S.parcelas[5].empleo, 45);
  assert.equal(Motor.ampliar(S, 5).ok, false);
});

test('firmar y derribar enseguida no da dinero', () => {
  const S = Motor.nueva('buenavista', 5);
  S.caja = 900000;
  Motor.firmar(S, 0, 0);
  Motor.derribar(S, 0);
  assert.ok(S.caja < 900000);
});

test('una obra comprada en el primer mes funciona', () => {
  const S = Motor.nueva('henar', 5);
  pon(S, 5, 'logistica');
  const antes = Motor.totales(S).quejas;
  Motor.comprarObra(S, 'rotonda');
  assert.equal(Motor.totales(S).quejas, antes / 2);
});

test('todas las opciones de todos los sucesos funcionan con el polígono lleno y vacío', () => {
  for (const ev of Datos.SUCESOS) for (const lleno of [true, false]) ev.ops.forEach((_, k) => {
    const S = Motor.nueva('buenavista', 5);
    Object.keys(Datos.TIPOS).forEach((t, i) => pon(S, i, t));
    if (lleno) for (let i = 8; i < 12; i++) pon(S, i, 'pyme');
    S.pendiente = { id: ev.id, dato: ev.elige ? ev.elige(S, { inquilino: () => 0 }) : 0 };
    const s = Motor.sucesoPendiente(S);
    const r = Motor.resolverSuceso(S, k);
    assert.ok(r.ok && r.txt.length > 10, ev.id);
    assert.ok(!/undefined|NaN|=>/.test(s.txt + r.txt), ev.id);
    assert.ok(Number.isFinite(S.caja) && Number.isFinite(Motor.cuentas(S).total), ev.id);
  });
});

test('el periódico sale cada enero', () => {
  const S = Motor.nueva('buenavista', 5);
  S.mes = 11;
  assert.ok(Motor.pasarMes(S).anuario);
  const n = Motor.periodico(S);
  assert.equal(n.año, 2028);
  assert.ok(n.titular && n.breves.length);
});

test('un contrato que vence obliga a decidir', () => {
  const S = Motor.nueva('buenavista', 5);
  pon(S, 5, 'pyme');
  S.mes = 17;
  Motor.pasarMes(S);
  assert.deepEqual(S.pendiente, { id: 'renovar', dato: 5 });
  const renta = S.parcelas[5].renta;
  assert.ok(Motor.resolverSuceso(S, 0).ok);
  assert.equal(S.parcelas[5].renta, renta);
  assert.equal(Motor.venceEn(S, S.parcelas[5]), 18);
  S.pendiente = { id: 'renovar', dato: 5 };
  Motor.resolverSuceso(S, 3);
  assert.equal(S.parcelas[5].tipo, null);
});

test('el encargo se cobra una vez al cumplirlo', () => {
  const S = Motor.nueva('buenavista', 5);
  S.encargo = { k: 'tipo', tipo: 'pyme', meta: 1, hasta: 6, premio: { caja: 24000 } };
  assert.equal(Motor.cobraEncargo(S), null);
  pon(S, 0, 'pyme');
  const caja = S.caja;
  assert.ok(Motor.cobraEncargo(S));
  assert.equal(S.caja, caja + 24000);
  assert.equal(Motor.cobraEncargo(S), null);
});

test('regatear mejora la entrada o espanta a la empresa, y solo se puede una vez', () => {
  let gana = 0;
  for (let k = 0; k < 60; k++) {
    const S = Motor.nueva('buenavista', k), antes = S.ofertas[0].entrada;
    const r = Motor.regatear(S, 0);
    if (r.gana) { gana++; assert.ok(S.ofertas[0].entrada > antes); assert.equal(Motor.regatear(S, 0).ok, false); }
    else assert.equal(S.ofertas.length, 2);
  }
  assert.ok(gana > 30 && gana < 60);
});

test('al acabar el plazo se puede seguir, y la partida aguanta guardada', () => {
  const S = Motor.nueva('buenavista', 5);
  S.mes = 35;
  assert.ok(Motor.pasarMes(S).fin);
  assert.ok(Motor.sigueSinPlazo(S));
  const R = Motor.recupera(JSON.parse(JSON.stringify(S)));
  for (let k = 0; k < 20 && !R.fin; k++) { if (R.pendiente) Motor.resolverSuceso(R, 0); Motor.pasarMes(R); }
  assert.ok(R.mes > 40);
});

test('la tendencia avisa de lo que pasará con los vecinos', () => {
  const S = Motor.nueva('buenavista', 5);
  pon(S, 0, 'reciclaje'); pon(S, 1, 'logistica');
  const antes = S.vecinos, d = Motor.tendencia(S);
  assert.ok(d < 0);
  Motor.pasarMes(S);
  assert.equal(S.vecinos, antes + d);
});

test('cada suceso tiene su ilustración', () => {
  for (const ev of Datos.SUCESOS) assert.ok(Datos.ESCENAS[ev.id], ev.id);
});

test('el bot termina todos los polígonos y saca al menos una estrella en Buenavista', () => {
  const resultados = {};
  for (const ide in Datos.ESCENARIOS) {
    const S = Motor.nueva(ide, 20261231);
    juega(S);
    assert.ok(S.fin, ide + ' no termina');
    assert.ok(S.mes <= Datos.ESCENARIOS[ide].meses, ide);
    assert.ok(Number.isFinite(S.caja), ide);
    assert.ok(S.vecinos >= 0 && S.vecinos <= 100, ide);
    resultados[ide] = { estrellas: S.estrellas, caja: S.caja, empleo: Motor.totales(S).empleo, motivo: S.motivo };
  }
  assert.ok(resultados.buenavista.estrellas >= 1, 'Buenavista debería sacar al menos una estrella');
});

// Un jugador automático razonable: llena huecos, compra obras cuando le sobra y elige la primera opción.
function juega(S) {
  let vueltas = 0;
  while (!S.fin && vueltas++ < 80) {
    if (S.pendiente) { Motor.resolverSuceso(S, 0); continue; }
    llena(S);
    obras(S);
    Motor.pasarMes(S);
    if (S.pendiente) Motor.resolverSuceso(S, 0);
  }
}

function llena(S) {
  let hueco = S.parcelas.findIndex(p => !p.tipo);
  while (hueco >= 0) {
    const t = Motor.totales(S), c = Motor.topes(S);
    let mejor = -1, mejorNota = -1e9;
    S.ofertas.forEach((o, k) => {
      if (S.caja < o.obra) return;
      const nota = (o.entrada - o.obra) + o.renta * 10 + o.empleo * 60
        - Math.max(0, t.agua + o.agua - c.agua) * 4000
        - Math.max(0, t.luz + o.luz - c.luz) * 4000
        - o.quejas * 400;
      if (nota > mejorNota) { mejorNota = nota; mejor = k; }
    });
    if (mejor < 0) return;
    Motor.firmar(S, mejor, hueco);
    hueco = S.parcelas.findIndex(p => !p.tipo);
  }
}

function obras(S) {
  const t = Motor.totales(S), c = Motor.topes(S);
  if (S.caja > 300000) {
    if (t.agua > c.agua * 0.8 && !S.obras.depuradora) return void Motor.comprarObra(S, 'depuradora');
    if (t.luz > c.luz * 0.8 && !S.obras.subestacion) return void Motor.comprarObra(S, 'subestacion');
  }
  if (S.caja > 200000 && S.vecinos < 60 && !S.obras.parque) return void Motor.comprarObra(S, 'parque');
}
