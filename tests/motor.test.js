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
  S.pendiente = { ev: Datos.SUCESOS[0], ops: Datos.SUCESOS[0].ops };
  const caja = S.caja;
  const r = Motor.resolverSuceso(S, 0);
  assert.ok(r.ok);
  assert.equal(S.pendiente, null);
  assert.notEqual(S.caja, caja);
  assert.ok(S.log.length >= 2);
});

test('el bot termina los tres polígonos y saca al menos una estrella en Buenavista', () => {
  const resultados = {};
  for (const ide in Datos.ESCENARIOS) {
    const S = Motor.nueva(ide);
    juega(S);
    assert.ok(S.fin, ide + ' no termina');
    assert.ok(S.mes <= Datos.ESCENARIOS[ide].meses, ide);
    assert.ok(Number.isFinite(S.caja), ide);
    assert.ok(S.vecinos >= 0 && S.vecinos <= 100, ide);
    resultados[ide] = { estrellas: S.estrellas, caja: S.caja, empleo: Motor.totales(S).empleo, motivo: S.motivo };
  }
  console.log(resultados);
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
