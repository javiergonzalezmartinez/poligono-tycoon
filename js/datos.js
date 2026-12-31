/* Contenido del juego: empresas, polígonos, obras, sucesos y textos.
   Las empresas son inventadas (parodias); la geografía es la de verdad. */
const Datos = (() => {
  'use strict';

  // ---------- A quién le alquilas el suelo ----------
  // obra: lo que pagas tú por urbanizar. entrada: lo que paga la empresa al firmar.
  const TIPOS = {
    pyme: {
      n: 'Pyme de la comarca', corto: 'Pyme', color: '#b5732f', techo: '#d99a52',
      obra: [52000, 62000], entrada: [32000, 40000], renta: [1200, 1700],
      empleo: [32, 58], agua: 3, luz: 5, quejas: 1, amplia: 22000,
      d: 'Talleres, cerámica, quesos, recambios. Pagan poco, dan mucho empleo y no dan la lata.'
    },
    cervecera: {
      n: 'Cervecera artesana', corto: 'Cervecera', color: '#a8571c', techo: '#c9762f',
      obra: [105000, 120000], entrada: [68000, 82000], renta: [2700, 3400],
      empleo: [55, 85], agua: 13, luz: 11, quejas: 5, amplia: 48000,
      d: 'Contrata a medio pueblo y huele a lúpulo hasta en la rotonda. El camión cisterna entra a las siete.'
    },
    logistica: {
      n: 'Nave logística', corto: 'Logística', color: '#4b6b8a', techo: '#6d8dab',
      obra: [125000, 145000], entrada: [82000, 98000], renta: [3000, 3800],
      empleo: [28, 48], agua: 3, luz: 9, quejas: 7, amplia: 45000,
      d: 'Canon decente y camiones todo el día. El acceso se te va a llenar de trailers.'
    },
    gigante: {
      n: 'Centro de datos', corto: 'Gigante', color: '#39414f', techo: '#59637a',
      obra: [280000, 320000], entrada: [430000, 520000], renta: [14500, 18500],
      empleo: [14, 24], agua: 34, luz: 42, quejas: 12, amplia: 120000,
      d: 'Paga como si te tocara la lotería y deja dieciocho empleos, dos de vigilante. Bebe del Tajo y pide dos líneas de alta.'
    },
    solar: {
      n: 'Planta solar', corto: 'Solar', color: '#6f7a2e', techo: '#8f9b3f',
      obra: [66000, 78000], entrada: [22000, 30000], renta: [650, 1000],
      empleo: [3, 7], agua: 1, luz: -12, quejas: 1, amplia: 20000,
      d: 'No da empleo, pero mete corriente en la red. El gigante te lo agradecerá y el vecino también.'
    },
    obrador: {
      n: 'Obrador industrial', corto: 'Obrador', color: '#b8742c', techo: '#c98a4a',
      obra: [78000, 90000], entrada: [48000, 58000], renta: [1700, 2300],
      empleo: [45, 70], agua: 8, luz: 14, quejas: 2, amplia: 36000,
      d: 'Pan, bollería y mazapán para media provincia. Mucho empleo y hornos encendidos desde las tres de la mañana.'
    },
    reciclaje: {
      n: 'Planta de reciclaje', corto: 'Reciclaje', color: '#56704a', techo: '#5c7850',
      obra: [60000, 72000], entrada: [52000, 62000], renta: [2400, 3000],
      empleo: [14, 24], agua: 4, luz: 7, quejas: 9, amplia: 30000,
      d: 'Sale barata y paga bien. A cambio, una montaña de lavadoras y un imán que las deja caer desde seis metros.'
    },
    ocio: {
      n: 'Nave de ocio', corto: 'Ocio', color: '#7a4f9a', techo: '#9a70b8',
      obra: [70000, 84000], entrada: [34000, 42000], renta: [1000, 1500],
      empleo: [12, 22], agua: 5, luz: 8, quejas: -3, amplia: 26000,
      d: 'Pádel, bolera o rocódromo. No te hará rico, pero resta quejas: el barrio perdona mucho a quien le pone una pista.'
    }
  };

  // ---------- El sitio importa ----------
  // Las quejas se multiplican según la fila: arriba está el barrio y abajo el acceso.
  const SITIO = { barrio: 1.5, acceso: 0.7 };

  // Dos naves pegadas (arriba, abajo o a los lados) se ayudan o se estorban. Se cuenta una vez por pareja.
  const PAREJAS = [
    { a: 'pyme', b: 'logistica', renta: 250, bien: true, t: 'Reparto a la puerta' },
    { a: 'pyme', b: 'cervecera', empleo: 5, bien: true, t: 'Proveedores a mano' },
    { a: 'solar', b: 'gigante', luz: -6, bien: true, t: 'Placas enchufadas al servidor' },
    { a: 'logistica', b: 'logistica', quejas: 2, bien: false, t: 'Atasco de tráilers' },
    { a: 'cervecera', b: 'gigante', quejas: 3, bien: false, t: 'Se disputan el agua' },
    { a: 'obrador', b: 'logistica', renta: 300, bien: true, t: 'Pan caliente en ruta' },
    { a: 'ocio', b: 'cervecera', renta: 350, bien: true, t: 'Tercer tiempo' },
    { a: 'obrador', b: 'reciclaje', quejas: 3, bien: false, t: 'Bollos con sabor a lavadora' }
  ];

  const NOMBRES = {
    pyme: ['Taller Los Navalmorales', 'Cerámica La Puente', 'Quesos del Alberche', 'Recambios Pepino',
      'Hormigones Tajo', 'Ferretería El Sotillo', 'Miel de la Jara', 'Carpintería San Ginés',
      'Frío Industrial Cervera', 'Plásticos Torrehierro', 'Imprenta Cuatro Calles', 'Bicis del Arrabal'],
    cervecera: ['Cervezas El Alberche', 'Cerveza La Muralla', 'Bodega del Arco', 'Lúpulo de la Jara'],
    logistica: ['Transportes A-5', 'Almacenes Torrehierro', 'Frío del Tajo', 'Paquetería Guadalerzas',
      'Mudanzas Dos Riberas', 'Depósitos El Henar'],
    gigante: ['MegaRed Ibérica', 'Granja de Datos El Granero', 'Nube del Tajo', 'Centro Frío Iberia'],
    solar: ['Huerto Solar La Jara', 'Planta Solar de Pepino', 'Sol de la Comarca'],
    obrador: ['Obrador La Miga', 'Mazapanes del Alberche', 'Panificadora San Isidro', 'Bollería Tía Remedios', 'Churros Congelados Meseta'],
    reciclaje: ['Chatarras Hermanos Rubio', 'Recicla Jara', 'Desguace El Tornillo', 'Cartones del Tajo'],
    ocio: ['Pádel La Nave', 'Bolera El Pleno', 'Rocódromo Gredos', 'Karts La Rotonda']
  };

  // ---------- Polígonos ----------
  const ESCENARIOS = {
    buenavista: {
      n: 'Buenavista', donde: 'Talavera de la Reina', nivel: 'Fácil',
      W: 4, H: 3, caja: 150000, vecinos: 70, agua: 100, luz: 100, meses: 36,
      nota: 'El polígono de siempre, pegado al barrio. Doce parcelas, agua de sobra y una asociación de vecinos que ya te ha llamado dos veces.',
      mods: {},
      objetivos: [
        { k: 'empleo', v: 450, n: '450 puestos de trabajo' },
        { k: 'caja', v: 480000, n: '480.000 € en caja' },
        { k: 'vecinos', v: 55, n: 'Vecinos por encima de 55' }
      ]
    },
    henar: {
      n: 'El Henar', donde: 'Talavera, junto a la A-5', nivel: 'Normal',
      W: 4, H: 4, caja: 220000, vecinos: 62, agua: 90, luz: 90, meses: 36,
      nota: 'Dieciséis parcelas mirando a la autovía. Aquí manda el camión: la logística paga más y también da más por saco.',
      mods: { renta: { logistica: 1.18 }, quejas: { logistica: 1.35 } },
      objetivos: [
        { k: 'empleo', v: 600, n: '600 puestos de trabajo' },
        { k: 'caja', v: 750000, n: '750.000 € en caja' },
        { k: 'vecinos', v: 50, n: 'Vecinos por encima de 50' }
      ]
    },
    sotillo: {
      n: 'El Sotillo', donde: 'Pepino', nivel: 'Difícil',
      W: 3, H: 3, caja: 110000, vecinos: 75, agua: 70, luz: 80, meses: 36,
      nota: 'Nueve parcelas en tu pueblo. Poca agua, menos red y todo el mundo te conoce por tu nombre y por el de tu padre.',
      mods: { quejas: { pyme: 1.4, cervecera: 1.3, logistica: 1.3, gigante: 1.4, solar: 1.4, obrador: 1.3, reciclaje: 1.4 }, seco: true },
      objetivos: [
        { k: 'empleo', v: 300, n: '300 puestos de trabajo' },
        { k: 'caja', v: 330000, n: '330.000 € en caja' },
        { k: 'vecinos', v: 65, n: 'Vecinos por encima de 65' }
      ]
    },
    barca: {
      n: 'La Barca', donde: 'A orillas del Tajo', nivel: 'Contrarreloj',
      W: 3, H: 4, caja: 330000, vecinos: 66, agua: 120, luz: 110, meses: 24,
      nota: 'Doce parcelas, caja de sobra y solo dos años, porque hay fecha de inauguración y ya está encargada la placa.',
      mods: {},
      objetivos: [
        { k: 'empleo', v: 480, n: '480 puestos de trabajo' },
        { k: 'caja', v: 460000, n: '460.000 € en caja' },
        { k: 'vecinos', v: 50, n: 'Vecinos por encima de 50' }
      ]
    },
    moreras: {
      n: 'Las Moreras', donde: 'Al otro lado del río', nivel: 'Herencia',
      W: 4, H: 5, caja: 110000, vecinos: 46, agua: 130, luz: 130, meses: 48,
      nota: 'Veinte parcelas heredadas del gerente anterior: seis inquilinos puestos al tuntún, un solar en obras y un barrio que ya viene enfadado.',
      mods: {},
      inicio: [[0, 'reciclaje', 'Desguace El Tornillo'], [1, 'logistica', 'Mudanzas Dos Riberas'], [2, 'logistica', 'Transportes A-5'],
        [9, 'obras', 'Rotonda sin terminar'], [10, 'pyme', 'Plásticos Torrehierro'], [13, 'pyme', 'Hormigones Tajo'], [18, 'ocio', 'Bolera El Pleno']],
      objetivos: [
        { k: 'empleo', v: 850, n: '850 puestos de trabajo' },
        { k: 'caja', v: 1200000, n: '1.200.000 € en caja' },
        { k: 'vecinos', v: 55, n: 'Vecinos por encima de 55' }
      ]
    }
  };

  // ---------- Obras que puedes pagar ----------
  const OBRAS = {
    depuradora: { n: 'Depuradora propia', precio: 55000, d: 'Sube el tope de agua en 20 y nadie vuelve a ver espuma en el arroyo.', agua: 20 },
    subestacion: { n: 'Subestación eléctrica', precio: 80000, d: 'Sube el tope de luz en 20. Sin esto, dos gigantes no caben.', luz: 20 },
    parque: { n: 'Parque periurbano', precio: 45000, d: 'Doce puntos de vecinos de golpe y uno más cada mes.', vecinos: 12, mes: 1 },
    carril: { n: 'Carril bici al pueblo', precio: 18000, d: 'Seis puntos de vecinos y la foto en el periódico.', vecinos: 6, fama: 4 },
    rotonda: { n: 'Rotonda de camiones', precio: 35000, d: 'Los trailers dejan de atascarse: la mitad de quejas de la logística.', rotonda: true },
    pantalla: { n: 'Pantalla acústica', precio: 30000, d: 'La mitad de quejas de la cervecera y del centro de datos.', pantalla: true }
  };

  // ---------- Encargos del alcalde ----------
  // vale(S, m) dice si tiene sentido ahora; meta(S, m) fija la cifra; va(S, m) mide cómo va. m: medidas de la partida.
  const ENCARGOS = {
    tipo: { n: (e) => e.meta + (e.meta > 1 ? ' empresas' : ' empresa') + ' de tipo ' + TIPOS[e.tipo].corto, vale: (S, m) => m.libres >= 3, meta: (S, m, e) => m.tipos[e.tipo] + 1, va: (S, m, e) => m.tipos[e.tipo] },
    parejas: { n: e => e.meta + ' parejas de naves que se ayuden', vale: (S, m) => m.libres >= 2 && m.naves >= 2, meta: (S, m) => m.parejas + 2, va: (S, m) => m.parejas },
    empleo: { n: e => 'Llegar a ' + e.meta + ' empleos', vale: (S, m) => m.naves >= 3, meta: (S, m) => Math.ceil((m.empleo + 45) / 10) * 10, va: (S, m) => m.empleo },
    vecinos: { n: e => 'Vecinos en ' + e.meta + ' o más', vale: S => S.vecinos < 75, meta: S => S.vecinos + 10, va: S => S.vecinos },
    ampliar: { n: e => e.meta + (e.meta > 1 ? ' naves ampliadas' : ' nave ampliada'), vale: (S, m) => m.naves >= 5 && m.naves - m.ampliadas >= 2, meta: (S, m) => m.ampliadas + 1 + (S.mes > 18 ? 1 : 0), va: (S, m) => m.ampliadas }
  };

  // Probabilidad de que un inquilino se vaya si le pides más
  const riesgo = S => Math.max(0.1, 0.4 - S.fama / 350);

  // ---------- Sucesos ----------
  // ef(S, H) devuelve el texto del resultado. H trae los cambios: H.dinero, H.vecinos,
  // H.tope, H.fama, H.efecto, H.parcela, H.vacia, H.nota.
  // Si el suceso va de una empresa concreta, elige(S, H) devuelve su parcela: llega a txt y a ef como tercer dato.
  // Con qué se presenta cada inquilino a renovar
  const DETALLES = ['unas pastas', 'una caja de mantecados', 'medio queso', 'un bolígrafo con su logo', 'un calendario del año pasado', 'un botijo'];
  const detalle = (S, i) => DETALLES[(i * 5 + (S.parcelas[i].desde || 0) + 24) % DETALLES.length];

  // t, d y txt pueden ser funciones de (S, dato). forzado: no sale por sorteo, lo pide el motor.
  const SUCESOS = [
    {
      id: 'renovar', t: 'Se acaba un contrato', forzado: true,
      txt: (S, i) => { const p = S.parcelas[i]; return p.nom + ' termina contrato y quiere hablar. Paga ' + p.renta + ' € al mes, da ' + p.empleo + ' empleos y ha traído ' + detalle(S, i) + '.'; },
      ops: [
        { t: 'Renovar igual', d: 'Otro año y medio, y todos contentos.', ef: (S, H, i) => { H.renueva(S, i); H.fama(S, 2); return S.parcelas[i].nom + ' firma sin leer. Te quedas ' + detalle(S, i) + '.'; } },
        { t: 'Pedir un 15 % más', d: S => 'Uno de cada ' + Math.round(1 / riesgo(S)) + ' se marcha. Con más fama, menos.', ef: (S, H, i) => {
          const p = S.parcelas[i], nom = p.nom, trae = detalle(S, i);
          if (H.azar(S) < riesgo(S)) { H.vacia(S, i); return nom + ' se levanta, recoge lo que traía (' + trae + ') y se va al polígono de al lado. La parcela ' + (i + 1) + ' queda libre.'; }
          H.renueva(S, i); p.renta = Math.round(p.renta * 1.15 / 50) * 50;
          return 'Suspiran, miran al techo y firman. Se llevan de vuelta ' + trae + '.';
        } },
        { t: 'Rebaja si hacen menos ruido', d: 'Un 10 % menos de canon y un tercio menos de quejas.', ef: (S, H, i) => {
          const p = S.parcelas[i]; H.renueva(S, i); p.renta = Math.round(p.renta * 0.9 / 50) * 50;
          if (p.quejas > 0) p.quejas = Math.round(p.quejas * 6.6) / 10;
          H.vecinos(S, 3); return 'Ponen burletes, gomas y un cartel que dice «Shhh». El barrio lo nota.';
        } },
        { t: 'No renovar', d: 'La parcela queda libre, sin pagar derribo.', ef: (S, H, i) => { const nom = S.parcelas[i].nom; H.vacia(S, i); H.fama(S, -2); return nom + ' desmonta en un fin de semana. Se dejan un extintor y media palmera.'; } }
      ]
    },
    {
      id: 'sequia', t: 'El Tajo viene seco', peso: 3,
      txt: 'La Confederación avisa: este año el embalse no da para todos. Te llega un papel que dice «reducción del 35 % en usos industriales» y una nota manuscrita que dice «ya nos conocemos».',
      ops: [
        { t: 'Comprar agua a la mancomunidad', d: 'Caro, pero las naves siguen a turno completo.', ef: (S, H) => { H.dinero(S, -32000); return 'Pagas la cuba y el agua llega. Nadie te lo agradece, pero nadie para.'; } },
        { t: 'Cortar el riego de las zonas verdes', d: 'Los árboles se quedan sin beber. Los vecinos también se dan cuenta.', ef: (S, H) => { H.efecto(S, 'agua', 12, 3, 'Riego cortado'); H.vecinos(S, -9); return 'El césped se pone amarillo en tres semanas y el barrio lo comenta en el grupo de WhatsApp.'; } },
        { t: 'Aguantar el recorte', d: 'Las naves paran dos días a la semana.', ef: (S, H) => { H.efecto(S, 'agua', -28, 3, 'Sequía'); H.vecinos(S, -3); return 'Las naves paran martes y jueves. El jefe de la cervecera te manda un audio de cuatro minutos.'; } }
      ]
    },
    {
      id: 'ave', t: 'El AVE que nunca llega', peso: 2,
      txt: 'Aparecen topógrafos con chaleco reflectante en el camino de servicio. Dicen que vienen por el trazado. Llevan viniendo desde 2009. Esta vez traen una parcela señalada con estacas.',
      ops: [
        { t: 'Ceder la parcela del fondo para las catas', d: 'Te pagan la ocupación. Adiós a una parcela.', ef: (S, H) => { const p = H.parcela(S, 'obras', 'Obras del AVE'); if (p) H.dinero(S, 42000); return p ? 'Firman, cobras la ocupación y la parcela se queda con estacas y un cartel del Ministerio. Volverán.' : 'No queda suelo libre donde clavar las estacas. Se van a otro término municipal.'; } },
        { t: 'Plantar cara en el pleno', d: 'La foto en el periódico sale bien.', ef: (S, H) => { H.vecinos(S, 11); H.fama(S, -5); return 'Sales en primera plana con el plano en la mano. Los vecinos te aplauden; la Junta toma nota.'; } },
        { t: 'Mirar para otro lado', d: 'Ya volverán. O no.', ef: (S, H) => { H.vecinos(S, -6); return 'Los topógrafos se van a almorzar y no vuelven. El barrio se entera y lo interpreta como que te da igual.'; } }
      ]
    },
    {
      id: 'pancarta', t: 'Pancarta en la rotonda', cond: S => S.vecinos < 55, peso: 3,
      txt: 'Un sábado por la mañana aparece una pancarta de doce metros: «NUESTRO BARRIO NO ES UN POLÍGONO». La sujetan dos señoras y un perro. Hay vecinos, periodista local y un concejal que ha venido a ver.',
      ops: [
        { t: 'Pagar el parque que pedían', d: 'Sale caro y se les quita el argumento.', ef: (S, H) => { H.dinero(S, -26000); H.vecinos(S, 17); H.fama(S, 4); return 'Inauguras el parque con castillo hinchable. La pancarta se convierte en toldo para la merienda.'; } },
        { t: 'Echarle la culpa a la Junta', d: 'Funciona una temporada.', ef: (S, H) => { H.vecinos(S, 5); H.fama(S, -8); return 'El concejal asiente y no dice nada. Los vecinos te creen a medias y la prensa te llama «gestor escurridizo».'; } },
        { t: 'Prometer una reunión para septiembre', d: 'Clásico.', ef: (S, H) => { H.vecinos(S, -7); return 'Septiembre llega en septiembre. La pancarta sigue ahí y ahora tiene segunda parte: «Y LA REUNIÓN?»'; } }
      ]
    },
    {
      id: 'promesa', t: 'Los doscientos cincuenta empleos', cond: S => S.parcelas.some(p => p.tipo === 'gigante'), peso: 2,
      txt: 'El centro de datos convoca una rueda de prensa para anunciar que generará doscientos cincuenta empleos. En el dosier pone dieciocho. En el dosier de la página siguiente pone «personal subcontratado: 6».',
      ops: [
        { t: 'Repetir la cifra en el periódico', d: 'Queda muy bien y no cuesta nada.', ef: (S, H) => { H.fama(S, 6); H.vecinos(S, -5); return 'Titular: «El polígono creará 250 empleos». Al mes siguiente, el barrio cuenta las furgonetas y le salen cuatro.'; } },
        { t: 'Corregir la cifra en público', d: 'Honesto y aburrido.', ef: (S, H) => { H.fama(S, 3); H.vecinos(S, 3); return 'Dices la verdad en el pleno: dieciocho. Nadie te aplaude, pero el periódico te llama «el gerente que no miente».'; } },
        { t: 'Pedir a la empresa que lo aclare', d: 'Que lo digan ellos.', ef: (S, H) => { H.dinero(S, 8000); return 'La empresa manda una nota confusa y una caja de regalo corporativo con un llavero. Tú te quedas el llavero.'; } }
      ]
    },
    {
      id: 'inspeccion', t: 'Inspección de la Junta', peso: 2,
      txt: 'Llegan dos inspectores con carpeta y una lista de consumo hídrico. Uno lleva botas. El otro, zapatos de vestir y una sonrisa que no te gusta nada.',
      cond: S => S.mes > 3,
      ops: [
        { t: 'Enseñarles todo, sin trampa', d: 'Si vas pasado de agua o luz, hay multa.', ef: (S, H) => { const ex = H.exceso(S); if (ex > 0) { H.dinero(S, -9000 * ex); H.fama(S, 3); return `Todo en regla menos lo de siempre: vas ${ex} punto${ex > 1 ? 's' : ''} por encima del tope. Multa de ${H.euros(9000 * ex)} y una carta muy educada.`; } H.fama(S, 5); return 'Todo en regla. Te dan la mano, se llevan una caja de quesos de la comarca y te ponen de ejemplo.'; } },
        { t: 'Invitarlos a comer en el bar del polígono', d: 'Se arregla casi todo, menos el agua.', ef: (S, H) => { H.dinero(S, -6000); const ex = H.exceso(S); if (ex > 0) { H.dinero(S, -4000 * ex); return `Comen bien, pero el contador no se puede sobornar con un menú del día. Multa reducida: ${H.euros(4000 * ex)}.`; } return 'Comida de tres platos y sobremesa larga. Se van contentos y no vuelven hasta el año que viene.'; } }
      ]
    },
    {
      id: 'socavon', t: 'Socavón en el acceso', peso: 2,
      txt: 'Un trailer cargado de bobinas ha abierto un socavón de dos metros en la entrada. El camión está de pie, inclinado, y el conductor mira el agujero con las manos en la cadera.',
      ops: [
        { t: 'Arreglarlo esta semana', d: 'Sin acceso no hay polígono.', ef: (S, H) => { H.dinero(S, -19000); H.vecinos(S, 3); return 'Asfalto nuevo y un bordillo que ya era hora. El conductor se va con una foto y un café.'; } },
        { t: 'Un parche y a seguir', d: 'Barato y se nota en los bajos de los coches.', ef: (S, H) => { H.dinero(S, -4000); H.vecinos(S, -6); H.efecto(S, 'quejas', 20, 3, 'Socavón'); return 'Un parche de alquitrán que dura hasta la primera lluvia. Los vecinos empiezan a rodear el agujero con macetas.'; } },
        { t: 'Reclamar a la Diputación', d: 'El acceso es suyo, dicen.', ef: (S, H) => { H.dinero(S, -1000); H.efecto(S, 'quejas', 12, 4, 'Socavón'); return 'Abres expediente. La Diputación abre otro. En cuatro meses hay dos expedientes y el mismo agujero.'; } }
      ]
    },
    {
      id: 'fondo', t: 'Un fondo pregunta por el suelo', cond: S => S.parcelas.filter(p => !p.tipo).length >= 2, peso: 1,
      txt: 'Un señor con americana clara y dos teléfonos quiere comprar todo el suelo libre. Paga por delante, sin preguntar para qué. «Logística de última milla», dice. «Y un poco de especulación, seamos honestos».',
      ops: [
        { t: 'Vender dos parcelas', d: 'Mucho dinero hoy, cero empleo mañana.', ef: (S, H) => { const a = H.parcela(S, 'obras', 'Solar vallado (fondo)'); const b = H.parcela(S, 'obras', 'Solar vallado (fondo)'); H.dinero(S, a && b ? 240000 : a ? 120000 : 0); H.vecinos(S, -5); return a && b ? 'Firmas, cobras y el solar se queda vallado con un cartel de «próximamente». Tres años después sigue igual.' : 'Solo queda una parcela libre: te compra esa y se va con una sonrisa de medio lado.'; } },
        { t: 'Decirle que no', d: 'El suelo es para naves.', ef: (S, H) => { H.fama(S, 6); H.vecinos(S, 4); return 'Se va ofendido en un coche alemán. El barrio se entera de que dijiste que no al dinero fácil y te sube dos puntos la moral.'; } }
      ]
    },
    {
      id: 'youtuber', t: 'El youtuber de la comarca', peso: 1,
      txt: 'Un chaval con dron y micrófono de peluche quiere grabar «24 horas en el polígono». Promete un vídeo de quince minutos y 40.000 visitas. Pide permiso y un sitio para aparcar.',
      ops: [
        { t: 'Dale permiso y un café', d: 'Publicidad gratis.', ef: (S, H) => { H.fama(S, 12); H.vecinos(S, 3); return 'El vídeo se llama «El polígono que no te esperas» y tiene 71.000 visitas. En los comentarios alguien pregunta si se alquilan naves.'; } },
        { t: 'Cobrarle por grabar', d: 'Esto es un polígono, no un plató.', ef: (S, H) => { H.dinero(S, 3000); H.fama(S, -6); return 'Paga, graba y en el vídeo dice «me han cobrado por respirar». No vuelve.'; } }
      ]
    },
    {
      id: 'apagon', t: 'Apagón en la subestación', cond: S => S.parcelas.some(p => p.tipo === 'gigante'), peso: 2,
      txt: 'Un transformador de la distribuidora hace «clac» y se lleva por delante media comarca. El centro de datos aguanta doce minutos con baterías y luego empieza a mandar correos con mayúsculas.',
      ops: [
        { t: 'Comprar un generador de respaldo', d: 'Caro, pero el gigante se queda.', ef: (S, H) => { H.dinero(S, -38000); H.fama(S, 5); return 'El generador ruge y el centro de datos no pierde ni un dato. Te mandan una taza con su logo, que es lo máximo que dan.'; } },
        { t: 'Esperar a que vuelva la luz', d: 'Como todo el mundo.', ef: (S, H) => { H.dinero(S, -22000); H.fama(S, -4); return 'Cuatro horas a oscuras. Las naves pierden el turno y el gigante amenaza con «revisar la relación».'; } },
        { t: 'Aprovechar para revisar la red', d: 'A ver qué se puede mejorar.', ef: (S, H) => { H.dinero(S, -8000); H.tope(S, 'luz', 6); return 'Un electricista jubilado del barrio te encuentra un empalme que daba miedo. La red aguanta un poco más.'; } }
      ]
    },
    {
      id: 'subvencion', t: 'Subvención para suelo industrial', cond: S => S.parcelas.reduce((n, p) => n + p.empleo, 0) >= 150, peso: 2,
      txt: 'La Junta abre una línea de ayudas para polígonos con empleo consolidado. Hay que justificar cada euro con facturas, memorias y una foto del cartel de obra. El plazo cierra el viernes.',
      ops: [
        { t: 'Pedirla con papeles en regla', d: 'Trabajo de despacho, dinero seguro.', ef: (S, H) => { H.dinero(S, 70000); return 'Te conceden 70.000 €. La mitad se va en el gestor y en imprimir la memoria a color.'; } },
        { t: 'Pedir el doble, por si cuela', d: 'A veces cuela.', ef: (S, H) => { if (H.azar(S) < 0.45) { H.dinero(S, 140000); return 'Cuela. Te conceden 140.000 € y el funcionario te guiña un ojo por encima de las gafas.'; } H.dinero(S, -6000); return 'No cuela. Te devuelven el expediente con un informe de once páginas y una falta de ortografía subrayada.'; } },
        { t: 'Dejarlo para el año que viene', d: 'Otra vez será.', ef: () => 'El plazo cierra. La convocatoria del año que viene tendrá «cambios sustanciales», como todas.' }
      ]
    },
    {
      id: 'ampliacion', t: 'La cervecera quiere ampliar', cond: S => S.parcelas.some(p => p.tipo === 'cervecera'), peso: 2,
      txt: 'La cervecera ha pedido tres depósitos más. Necesita el doble de agua y promete veinte empleos nuevos. También promete «un olorcillo a mosto» que, dice, «es agradable».',
      ops: [
        { t: 'Ampliar y punto', d: 'Más empleo, más agua, más olor.', ef: (S, H) => { const p = S.parcelas.find(x => x.tipo === 'cervecera'); if (!p) return 'La cervecera ha cerrado. Hablamos de otra cosa.'; p.empleo += 22; p.renta = Math.round(p.renta * 1.35); p.agua += 12; p.quejas += 4; H.dinero(S, 45000); H.vecinos(S, -6); return 'Tres depósitos nuevos y veintidós contratos. El olor llega hasta la rotonda y hay vecino que dice que le gusta.'; } },
        { t: 'Ampliar solo si ponen filtro', d: 'Negociar huele mejor.', ef: (S, H) => { const p = S.parcelas.find(x => x.tipo === 'cervecera'); if (!p) return 'La cervecera ha cerrado.'; p.empleo += 12; p.renta = Math.round(p.renta * 1.15); p.agua += 6; p.quejas += 1; H.dinero(S, 18000); return 'Doce empleos y un filtro de carbón activo que cuesta un riñón y no huele a nada.'; } },
        { t: 'Que esperen', d: 'Ya está bien de depósitos.', ef: (S, H) => { const p = S.parcelas.find(x => x.tipo === 'cervecera'); if (p) p.quejas = Math.max(0, p.quejas - 1); H.fama(S, -3); return 'Se quedan con lo que tienen y con la mosca detrás de la oreja. Hay otra comarca que les llama.'; } }
      ]
    },
    {
      id: 'vertido', t: 'Algo flota en el arroyo', cond: S => !('depuradora' in S.obras) && S.parcelas.some(p => p.tipo && p.tipo !== 'obras'), peso: 2,
      txt: 'Un vecino manda una foto al grupo: espuma en el arroyo, detrás de las naves. No se sabe de quién es. Se sabe que el arroyo pasa por delante de tu cartel.',
      ops: [
        { t: 'Poner la depuradora', d: 'Inversión de verdad.', ef: (S, H) => { H.dinero(S, -48000); H.tope(S, 'agua', 20); S.obras.depuradora = S.mes; H.vecinos(S, 8); H.fama(S, 5); return 'Depuradora propia, cartel de «vertido cero» y una visita del colegio. El arroyo vuelve a tener ranas.'; } },
        { t: 'Culpar al polígono de al lado', d: 'Clásico de polígono.', ef: (S, H) => { H.vecinos(S, -8); H.fama(S, -6); return 'Nadie te cree: el arroyo entra por tu lado. El Seprona aparece el martes sin avisar.'; } },
        { t: 'Llamar al Seprona tú mismo', d: 'Que investiguen.', ef: (S, H) => { H.dinero(S, -9000); H.vecinos(S, 5); H.fama(S, 4); return 'Vienen, toman muestras y resulta que era una fosa séptica de una casa vieja. Sales bien en la foto, con casco.'; } }
      ]
    },
    {
      id: 'camiones', t: 'Camiones en la rotonda', cond: S => S.parcelas.filter(p => p.tipo === 'logistica').length >= 2, peso: 2,
      txt: 'A las ocho de la mañana hay siete trailers esperando para entrar. La rotonda se ha convertido en un aparcamiento y el autobús escolar llega tarde. Otra vez.',
      ops: [
        { t: 'Ensanchar el acceso', d: 'Obra y a correr.', ef: (S, H) => { H.dinero(S, -34000); H.efecto(S, 'quejas', -25, 99, 'Acceso ensanchado'); H.vecinos(S, 9); return 'Dos carriles de entrada y una cola que ya no llega a la rotonda. El conductor del bus te saluda con la mano.'; } },
        { t: 'Poner horarios de carga', d: 'Gratis y polémico.', ef: (S, H) => { H.efecto(S, 'quejas', -12, 99, 'Horarios de carga'); H.fama(S, 3); H.vecinos(S, 3); return 'Los trailers cargan de noche. Los vecinos duermen peor pero llegan antes al trabajo. Empate.'; } },
        { t: 'Nada, que se aguanten', d: 'El polígono trabaja.', ef: (S, H) => { H.vecinos(S, -9); return 'La rotonda sigue igual y ahora hay una pintada en la marquesina: «TRAILERS FUERA».'; } }
      ]
    },
    {
      id: 'hijo', t: 'El hijo del alcalde busca nave', peso: 1,
      txt: 'El alcalde te llama «un momento, sin compromiso». Su hijo quiere montar una empresa de alquiler de maquinaria de jardinería. Quiere la parcela de la esquina, la mejor, a precio de 2019.',
      ops: [
        { t: 'Ceder y hacerle precio', d: 'Se agradece en el pleno.', ef: (S, H) => { const p = H.parcela(S, 'pyme', 'Maquinaria Jardín del Alcalde'); if (p) H.dinero(S, -12000); H.vecinos(S, 5); H.fama(S, -9); return p ? 'Firma en la mejor parcela y paga la mitad. El pleno te aprueba una recalificación que llevabas dos años esperando.' : 'No queda suelo. El alcalde lo entiende «perfectamente» con una voz que no lo entiende nada.'; } },
        { t: 'Precio de mercado, sin excepciones', d: 'Profesional y arriesgado.', ef: (S, H) => { H.fama(S, 7); H.vecinos(S, -3); return 'Paga lo que todos o se va. Se va. Al mes siguiente te llaman de Urbanismo por una inspección «rutinaria».'; } },
        { t: 'Derivarle a la parcela del fondo', d: 'La del socavón.', ef: (S, H) => { const p = H.parcela(S, 'pyme', 'Maquinaria Jardín del Alcalde'); if (p) H.dinero(S, 20000); H.fama(S, 2); return p ? 'Le das la parcela del fondo, junto al socavón, a precio normal. Firma encantado y no vuelve a llamarte.' : 'No hay parcelas ni para el hijo del alcalde. Se lo toma como un mensaje.'; } }
      ]
    },
    {
      id: 'feria', t: 'Feria de muestras del polígono', peso: 1,
      txt: 'La Cámara de Comercio propone montar una feria de industria en el aparcamiento. Tú pones las carpas, ellos ponen las autoridades y los discursos. Calcula dos horas de discursos.',
      ops: [
        { t: 'Montarla en grande', d: 'Dinero y reputación.', ef: (S, H) => { H.dinero(S, -15000); H.fama(S, 14); H.vecinos(S, 4); return 'Trescientas visitas, dos consejeros y un stand de quesos que se queda sin quesos antes de la una.'; } },
        { t: 'Solo la carpa y unas mesas', d: 'Lo mínimo.', ef: (S, H) => { H.dinero(S, -3000); H.fama(S, 4); return 'Cuatro mesas, un cartel y un café de máquina. Aun así vienen dos empresas a preguntar por parcelas.'; } },
        { t: 'Pasarse de la feria', d: 'Este mes no.', ef: () => 'Dices que no. La Cámara lo apunta en una libreta pequeña y no se olvida.' }
      ]
    },
    {
      id: 'conejos', t: 'Plaga de conejos en la solar', cond: S => S.parcelas.some(p => p.tipo === 'solar'), peso: 1,
      txt: 'Los conejos han descubierto que debajo de las placas hay sombra y hierba fresca. Han hecho madrigueras entre las filas. Un técnico dice que «esto es un problema» y otro dice «esto es un ecosistema».',
      ops: [
        { t: 'Vallado perimetral', d: 'Que se coman la hierba de fuera.', ef: (S, H) => { H.dinero(S, -9000); return 'Valla de dos metros y una puerta con candado. Los conejos se mudan al talud de la carretera.'; } },
        { t: 'Dejarlos y llamarlo biodiversidad', d: 'Sale gratis y queda bien.', ef: (S, H) => { H.fama(S, 4); H.dinero(S, -3000); return 'Pones un cartel de «reserva de biodiversidad» y una foto de un conejo. La producción baja un 3 % porque hay sombra de más.'; } }
      ]
    },
    {
      id: 'tormenta', t: 'Granizada en los tejados', peso: 2,
      txt: 'Media hora de piedra del tamaño de garbanzos. En el polígono suena a tambor. A la mañana siguiente hay claraboyas rotas, un cartel doblado y un charco dentro de una nave.',
      ops: [
        { t: 'Reparar todo tú', d: 'Los inquilinos son tuyos.', ef: (S, H) => { H.dinero(S, -21000); H.fama(S, 6); H.vecinos(S, 2); return 'Tejas nuevas, canalones y un seguro que cubre la mitad. Los inquilinos renuevan sin rechistar.'; } },
        { t: 'Que cada nave se busque la vida', d: 'Es su tejado.', ef: (S, H) => { H.fama(S, -7); H.vecinos(S, -4); return 'Dos naves se pasan una semana con plásticos. Una de ellas se plantea mudarse a Torrijos.'; } }
      ]
    },
    {
      id: 'impago', t: 'Un inquilino no paga', cond: S => S.parcelas.some(p => p.tipo && p.tipo !== 'obras'), peso: 2,
      elige: (S, H) => H.inquilino(S),
      txt: (S, i) => S.parcelas[i].nom + ' lleva dos meses sin pagar. El gerente dice que es «un desfase de tesorería» y que en marzo lo arregla. Marzo fue hace tres meses.',
      ops: [
        { t: 'Reclamar por las buenas', d: 'Carta y llamada.', ef: (S, H, i) => { H.dinero(S, -Math.round(S.parcelas[i].renta / 50) * 50); return 'Paga un mes de los dos y promete el otro «en cuanto entre el pedido». Algo es algo.'; } },
        { t: 'Rescindir el contrato', d: 'Parcela libre y a buscar otro.', ef: (S, H, i) => { H.vacia(S, i); H.dinero(S, -3000); H.fama(S, -3); return 'Se va con una carta de abogado. La parcela ' + (i + 1) + ' queda libre y con un cartel de «se alquila» torcido.'; } }
      ]
    },
    {
      id: 'dron', t: 'Una empresa de drones quiere probar', peso: 1,
      txt: 'Una start-up de la comarca quiere usar el aparcamiento para probar reparto con dron. Necesita permiso de AESA, un técnico y que nadie mire hacia arriba en hora punta.',
      ops: [
        { t: 'Ceder el aparcamiento los martes', d: 'Poca cosa y suena a futuro.', ef: (S, H) => { H.fama(S, 9); H.dinero(S, 5000); return 'Los martes hay un dron dando vueltas con una caja de cartón. La foto sale en el periódico con el titular «el polígono del futuro».'; } },
        { t: 'Pedirles que vuelvan en 2030', d: 'Aquí se trabaja.', ef: () => 'Se van a otro polígono con más hambre. En 2030 probablemente ya no existan.' }
      ]
    },
    {
      id: 'frio', t: 'Ola de frío', peso: 1,
      txt: 'Baja a menos cuatro. Las naves con calefacción eléctrica tiran de la red y la distribuidora llama para preguntar «qué está pasando ahí».',
      ops: [
        { t: 'Pagar el pico de potencia', d: 'Sin sustos.', ef: (S, H) => { H.dinero(S, -14000); return 'Pagas el término de potencia y nadie se queda sin luz. La factura llega en enero y duele.'; } },
        { t: 'Bajar la calefacción de las naves', d: 'Abrigo y a trabajar.', ef: (S, H) => { H.dinero(S, -3000); H.fama(S, -4); H.vecinos(S, -2); return 'Los operarios trabajan con plumífero. Hay una queja sindical y una foto de un termómetro en el grupo.'; } }
      ]
    },
    {
      id: 'okupa', t: 'Una nave con okupas', cond: S => S.parcelas.some(p => !p.tipo), peso: 1,
      txt: 'En la nave vacía del fondo hay luz por la noche. Dentro: tres colchones, una moto y un cartel que dice «CASA OKUPADA, POLÍGONO VACÍO». La policía local dice que es «un tema civil».',
      ops: [
        { t: 'Ir por lo legal', d: 'Lento y caro.', ef: (S, H) => { H.dinero(S, -12000); return 'Nueve meses de procedimiento. Cuando salen, la nave tiene una capa de pintura nueva y un mural que da pena tapar.'; } },
        { t: 'Negociar con ellos', d: 'Raro, pero eficaz.', ef: (S, H) => { H.dinero(S, -4000); H.vecinos(S, 6); H.fama(S, 5); return 'Les pagas la mudanza a otro sitio y te dejan la nave limpia. Un vecino te dice que eso es «de ser buena persona».'; } },
        { t: 'Cortar la luz y esperar', d: 'A la brava.', ef: (S, H) => { H.vecinos(S, -7); H.fama(S, -5); return 'Se van en dos semanas y el vídeo de la noche que cortaste la luz tiene 20.000 visitas. No sales bien.'; } }
      ]
    },
    {
      id: 'visita', t: 'Visita del colegio', peso: 1,
      txt: 'Veintiocho niños de tercero vienen a ver «cómo se fabrican las cosas». Necesitan casco, chaleco y un sitio donde merendar. Y un adulto que responda a «¿y esto para qué sirve?» doce veces.',
      ops: [
        { t: 'Organizarla bien', d: 'Cascos de su talla y todo.', ef: (S, H) => { H.dinero(S, -4000); H.vecinos(S, 7); H.fama(S, 6); return 'Los niños salen encantados y con un llavero de chapa. Tres familias te preguntan si hay trabajo en el polígono.'; } },
        { t: 'Que vayan a la nave del fondo', d: 'Rápido y sin cascos.', ef: (S, H) => { H.fama(S, -5); return 'Un niño se lleva una anécdota y una tirita. La profesora pone una reseña en Google que no se puede borrar.'; } }
      ]
    },
    {
      id: 'mondas', t: 'Las Mondas pasan por la puerta', cond: S => S.mes % 12 === 3, peso: 7,
      txt: 'Es la semana de Las Mondas y el desfile quiere pasar por la avenida del polígono. Dos carneros, un carrito, cuatrocientas personas y tus tráileres, todos a la misma hora.',
      ops: [
        { t: 'Cortar la avenida y poner sillas', d: 'Una mañana sin camiones.', ef: (S, H) => { H.dinero(S, -7000); H.vecinos(S, 10); H.fama(S, 4); return 'Los carneros se paran a mirar el centro de datos, o lo que tengas en esa esquina. El barrio entero saca fotos.'; } },
        { t: 'Que pasen por el arcén', d: 'Cabemos todos si nos apretamos.', ef: (S, H) => { H.vecinos(S, -8); return 'Un carnero embiste un palé. Lo graba todo el mundo menos tú.'; } }
      ]
    },
    {
      id: 'ferias', t: 'Ferias de San Mateo', cond: S => S.mes % 12 === 8, peso: 7,
      txt: 'Septiembre, ferias de Talavera. Media plantilla del polígono pide el lunes libre y la otra media ya no ha venido.',
      ops: [
        { t: 'Cerrar el lunes y poner caseta', d: 'Se pierde un día y se gana un barrio.', ef: (S, H) => { H.dinero(S, -11000); H.vecinos(S, 9); H.fama(S, 5); return 'La caseta del polígono se llena. Alguien enseña a bailar al inspector de la Junta.'; } },
        { t: 'Aquí se trabaja', d: 'Producción normal, caras largas.', ef: (S, H) => { H.dinero(S, 9000); H.vecinos(S, -5); H.fama(S, -4); return 'Los turnos salen. En la máquina del café solo se habla de lo que se están perdiendo.'; } }
      ]
    },
    {
      id: 'navidad', t: 'La cesta de Navidad', cond: S => S.mes % 12 === 11, peso: 7,
      txt: 'Los inquilinos preguntan si este año hay cesta. El año pasado hubo un calendario y todavía lo comentan.',
      ops: [
        { t: 'Cesta con jamón', d: 'Para toda la plantilla del polígono.', ef: (S, H) => { H.dinero(S, -16000); H.vecinos(S, 6); H.fama(S, 9); return 'Jamón, queso y una botella que nadie sabe pronunciar. En enero te saludan hasta los que no conoces.'; } },
        { t: 'Cesta con productos del polígono', d: 'Lo que hacen aquí, para los de aquí.', ef: (S, H) => { H.dinero(S, -6000); H.fama(S, 5); H.vecinos(S, 2); return 'Quesos, cerveza, mazapán y, en dos casos, un retén de fontanería. Gusta más de lo que esperabas.'; } },
        { t: 'Otro calendario', d: 'Con foto del polígono en agosto.', ef: (S, H) => { H.dinero(S, -500); H.fama(S, -7); return 'La foto de febrero es la misma que la de octubre. Lo cuelgan del revés en tres naves.'; } }
      ]
    },
    {
      id: 'elecciones', t: 'Elecciones municipales', cond: S => S.mes === 4, peso: 9,
      txt: 'Mayo de 2027. Tres candidatos quieren hacerse la foto con casco en tu polígono. Los tres prometen el mismo carril bici.',
      ops: [
        { t: 'Foto con los tres, uno por día', d: 'Neutralidad y agenda.', ef: (S, H) => { H.fama(S, 6); H.vecinos(S, 2); return 'Tres fotos, tres cascos y el mismo palé detrás. Gane quien gane, te conoce.'; } },
        { t: 'Apostar fuerte por uno', d: 'Si aciertas, llueve asfalto.', ef: (S, H) => { if (H.azar(S) < 0.5) { H.dinero(S, 55000); H.vecinos(S, 3); return 'Gana el tuyo. El primer decreto es el asfaltado de tu acceso: 55.000 € que ya no pones tú.'; } H.fama(S, -8); H.vecinos(S, -5); return 'Gana el otro. Tus licencias pasan a la bandeja de abajo.'; } },
        { t: 'Ese día hay inventario', d: 'La puerta, cerrada.', ef: (S, H) => { H.vecinos(S, -2); return 'Se hacen la foto en la rotonda, con tu cartel detrás y torcido.'; } }
      ]
    },
    {
      id: 'calor', t: 'Cuarenta y cuatro a la sombra', cond: S => S.mes % 12 === 6 || S.mes % 12 === 7, peso: 5,
      txt: 'Ola de calor. En la nave de techo de chapa se podría hacer un huevo frito, y de hecho alguien lo ha hecho. El aire acondicionado de todo el polígono arranca a la vez.',
      ops: [
        { t: 'Turno de madrugada', d: 'De cinco a una y todos a casa.', ef: (S, H) => { H.efecto(S, 'quejas', 25, 2, 'Turno de madrugada'); H.fama(S, 6); return 'La plantilla lo agradece. El barrio, que duerme con la ventana abierta, algo menos.'; } },
        { t: 'Aire para todos', d: 'La red va a sudar.', ef: (S, H) => { H.dinero(S, -9000); H.efecto(S, 'luz', -15, 2, 'Ola de calor'); H.vecinos(S, 3); return 'Dentro se está de cine. El transformador hace un ruido que no hacía.'; } },
        { t: 'Repartir botijos', d: 'Tradición y barro.', ef: (S, H) => { H.dinero(S, -1500); H.fama(S, H.azar(S) < 0.5 ? 7 : -5); return 'Botijos de cerámica de la tierra. La mitad lo ve un detalle precioso y la otra mitad, una denuncia.'; } }
      ]
    },
    {
      id: 'ciguena', t: 'Una cigüeña en la chimenea', cond: S => S.mes % 12 < 4 && S.parcelas.some(p => p.tipo === 'pyme' || p.tipo === 'obrador'), peso: 3,
      elige: S => S.parcelas.findIndex(p => p.tipo === 'pyme' || p.tipo === 'obrador'),
      txt: (S, i) => 'Una pareja de cigüeñas ha montado un nido de noventa kilos sobre ' + S.parcelas[i].nom + '. No se puede tocar, no se puede encender la chimenea y no se puede dejar de mirar.',
      ops: [
        { t: 'Hacerles un poste al lado', d: 'Con plataforma y papeles.', ef: (S, H) => { H.dinero(S, -5000); H.vecinos(S, 8); H.fama(S, 3); return 'Se mudan al poste en dos días. Ahora el polígono tiene mascota y una cámara con 300 espectadores.'; } },
        { t: 'Esperar a que críen', d: 'Dos meses sin chimenea.', ef: (S, H, i) => { H.dinero(S, -S.parcelas[i].renta * 2); H.vecinos(S, 4); return S.parcelas[i].nom + ' no paga dos meses de canon. Los tres pollos, tampoco.'; } }
      ]
    },
    {
      id: 'huelga', t: 'Paro de transportistas', cond: S => S.parcelas.some(p => p.tipo === 'logistica'), peso: 2,
      txt: 'El gasóleo ha subido otra vez y los camiones han decidido no moverse. Están todos en tu acceso, en batería, muy bien aparcados.',
      ops: [
        { t: 'Bajarles café y bocadillos', d: 'Se negocia mejor con la boca llena.', ef: (S, H) => { H.dinero(S, -4000); H.fama(S, 6); return 'El paro dura tres días en vez de diez. El portavoz pregunta quién hace ese lomo.'; } },
        { t: 'Rebajarles un mes de canon', d: 'Que se note que estás.', ef: (S, H) => { const n = S.parcelas.filter(p => p.tipo === 'logistica').reduce((a, p) => a + p.renta, 0); H.dinero(S, -n); H.vecinos(S, 5); return 'Arrancan esa misma tarde. La rotonda vuelve a ser una rotonda.'; } },
        { t: 'Llamar a la grúa', d: 'Son diecinueve camiones.', ef: (S, H) => { H.dinero(S, -9000); H.fama(S, -8); H.vecinos(S, -4); return 'La grúa se suma al paro.'; } }
      ]
    },
    {
      id: 'torneo', t: 'Torneo de pádel entre naves', cond: S => S.parcelas.some(p => p.tipo === 'ocio'), peso: 3,
      txt: 'La nave de ocio propone un torneo de empresas. La cuñada del concejal ya se ha apuntado, y dicen que juega muy bien o que se enfada mucho.',
      ops: [
        { t: 'Patrocinar el trofeo', d: 'De cerámica, naturalmente.', ef: (S, H) => { H.dinero(S, -5000); H.vecinos(S, 9); H.fama(S, 4); return 'Final a tres sets. El trofeo se rompe en la foto y lo pegan los de la cerámica, que para eso están.'; } },
        { t: 'Apuntarte tú', d: 'Hace mucho que no corres.', ef: (S, H) => { if (H.azar(S) < 0.35) { H.fama(S, 12); H.vecinos(S, 5); return 'Ganas. Nadie sabe cómo, y tú tampoco.'; } H.vecinos(S, 6); H.dinero(S, -800); return 'Te lesionas calentando. El barrio te lleva en volandas y te coge cariño.'; } }
      ]
    },
    {
      id: 'chatarra', t: 'Humo en la chatarra', cond: S => S.parcelas.some(p => p.tipo === 'reciclaje'), peso: 3,
      elige: S => S.parcelas.findIndex(p => p.tipo === 'reciclaje'),
      txt: (S, i) => 'Una batería de patinete ha prendido en el montón de ' + S.parcelas[i].nom + '. El humo es de un color que no sale en el catálogo.',
      ops: [
        { t: 'Bomberos y cubierta nueva', d: 'Tapar el montón de una vez.', ef: (S, H, i) => { H.dinero(S, -17000); S.parcelas[i].quejas = Math.max(2, S.parcelas[i].quejas - 4); H.vecinos(S, 2); return 'Apagado en una hora. Con la cubierta, el imán ya no se oye desde el instituto.'; } },
        { t: 'Decir que era una barbacoa', d: 'De quinientos kilos.', ef: (S, H) => { H.vecinos(S, -12); H.fama(S, -6); return 'El barrio cierra ventanas y abre un grupo nuevo llamado «Barbacoa».'; } }
      ]
    },
    {
      id: 'pedido', t: 'Diez mil roscones', cond: S => S.parcelas.some(p => p.tipo === 'obrador'), peso: 3,
      elige: S => S.parcelas.findIndex(p => p.tipo === 'obrador'),
      txt: (S, i) => 'Una cadena de supermercados le pide a ' + S.parcelas[i].nom + ' diez mil roscones. Hace falta gente, hace falta horno y hace falta decidir qué se mete dentro.',
      ops: [
        { t: 'Ayudar a contratar', d: 'Pones la formación, ganas empleo.', ef: (S, H, i) => { H.dinero(S, -14000); S.parcelas[i].empleo += 16; S.parcelas[i].renta += 250; return 'Dieciséis contratos nuevos y 250 € más de canon al mes. La sorpresa del roscón eres tú, en miniatura.'; } },
        { t: 'Que se apañen', d: 'Horas extra y ojeras.', ef: (S, H) => { H.fama(S, -4); H.vecinos(S, -2); return 'Salen nueve mil ochocientos. Los otros doscientos se reparten y durante una semana nadie desayuna otra cosa.'; } }
      ]
    },
    {
      id: 'mural', t: 'Un mural de azulejos', peso: 1,
      txt: 'Una ceramista del casco viejo quiere forrar la tapia del polígono con azulejos pintados a mano. Azul, amarillo y una escena de carretillas elevadoras del siglo XVI.',
      ops: [
        { t: 'Encargar la tapia entera', d: 'Cuarenta metros de cerámica.', ef: (S, H) => { H.dinero(S, -20000); H.fama(S, 12); H.vecinos(S, 9); return 'Vienen a verla autobuses. El guía explica que la carretilla de la izquierda es simbólica.'; } },
        { t: 'Un azulejo en la entrada', d: 'Con el número de la calle.', ef: (S, H) => { H.dinero(S, -900); H.vecinos(S, 3); return 'Queda muy digno. El repartidor sigue sin encontrar la puerta.'; } }
      ]
    },
    {
      id: 'cobre', t: 'Se han llevado el cobre', cond: S => S.mes > 5, peso: 2,
      txt: 'Trescientos metros de cable han desaparecido esta noche. También el candado, el cartel de «zona videovigilada» y la cámara.',
      ops: [
        { t: 'Reponer y contratar vigilante', d: 'Con perro que asusta poco.', ef: (S, H) => { H.dinero(S, -21000); H.fama(S, 5); return 'El vigilante se llama Paco y el perro también. No vuelve a faltar nada.'; } },
        { t: 'Reponer con aluminio', d: 'Peor, pero nadie lo quiere.', ef: (S, H) => { H.dinero(S, -8000); H.tope(S, 'luz', -5); return 'Funciona casi igual. El «casi» son cinco puntos menos de luz para siempre.'; } }
      ]
    },
    {
      id: 'virus', t: 'Alguien ha abierto el adjunto', cond: S => S.mes > 2, peso: 2,
      txt: 'El correo decía «Factura_URGENTE_definitiva2.exe». Ahora los ordenadores de la oficina muestran una calavera y un número de cuenta.',
      ops: [
        { t: 'Restaurar la copia de seguridad', d: 'Si la hay.', ef: (S, H) => { if (H.azar(S) < 0.65) { H.dinero(S, -3000); return 'La hay, de marzo. Pierdes tres semanas de Excel y nadie nota la diferencia.'; } H.dinero(S, -18000); return 'La copia estaba en el mismo ordenador. Reconstruir los contratos cuesta 18.000 €.'; } },
        { t: 'Llamar a una empresa seria', d: 'Cara y sin sorpresas.', ef: (S, H) => { H.dinero(S, -9000); H.fama(S, 2); return 'Lo limpian en un día y te dan un curso de dos horas. El que abrió el adjunto se sienta en primera fila.'; } }
      ]
    },
    {
      id: 'fp', t: 'El instituto busca prácticas', peso: 2, cond: S => S.parcelas.some(p => p.tipo && p.tipo !== 'obras' && p.tipo !== 'solar'),
      elige: S => S.parcelas.findIndex(p => p.tipo && p.tipo !== 'obras' && p.tipo !== 'solar'),
      txt: (S, i) => 'El instituto quiere que sus alumnos de FP hagan las prácticas en el polígono. ' + S.parcelas[i].nom + ' se ofrece la primera, siempre que tú pagues los cascos.',
      ops: [
        { t: 'Pagar cascos y tutor', d: 'Algunos se quedarán.', ef: (S, H, i) => { H.dinero(S, -8000); S.parcelas[i].empleo += 9; H.vecinos(S, 4); return 'Nueve se quedan con contrato. Uno arregla la máquina de café, que llevaba así desde 2019.'; } },
        { t: 'Este curso no', d: 'Mucho papeleo.', ef: (S, H) => { H.vecinos(S, -3); return 'Se van de prácticas a Toledo. Dos madres te lo recuerdan en el supermercado.'; } }
      ]
    },
    {
      id: 'jabali', t: 'Un jabalí en la rotonda', peso: 1,
      txt: 'Lleva ahí desde las seis. Se ha comido las petunias municipales y ahora mira los tráileres como si le debieran dinero.',
      ops: [
        { t: 'Avisar a los forestales', d: 'Y esperar.', ef: (S, H) => { H.dinero(S, -2000); H.vecinos(S, 4); return 'Se lo llevan a la Jara en un remolque. Vuelve en marzo, con familia.'; } },
        { t: 'Dejarle la rotonda', d: 'Se la ha ganado.', ef: (S, H) => { H.fama(S, 7); H.vecinos(S, H.azar(S) < 0.5 ? 5 : -6); return 'Le ponen nombre: Tasas. Hay camisetas.'; } }
      ]
    }
  ];

  // ---------- Logros ----------
  // ok(S, t) recibe la partida y sus totales
  const LOGROS = {
    primera: { n: 'Primera piedra', d: 'Firma tu primera empresa', ok: (S, t) => t.naves > 0 },
    vecinos: { n: 'Buenos vecinos', d: 'Seis parejas de naves que se ayudan a la vez', ok: (S, t) => t.parejas >= 6 },
    surtido: { n: 'De todo un poco', d: 'Una empresa de cada tipo a la vez', ok: S => Object.keys(TIPOS).every(k => S.parcelas.some(p => p.tipo === k)) },
    columna: { n: 'Columna vertebral', d: 'Seis pymes en el mismo polígono', ok: S => S.parcelas.filter(p => p.tipo === 'pyme').length >= 6 },
    nube: { n: 'Nube sobre el Tajo', d: 'Dos centros de datos sin pasarte de agua ni de luz', ok: (S, t) => t.exceso === 0 && S.parcelas.filter(p => p.tipo === 'gigante').length >= 2 },
    lleno: { n: 'No cabe un alfiler', d: 'Todas las parcelas con empresa', ok: (S, t) => t.naves === S.parcelas.length },
    obras: { n: 'Inaugurador en serie', d: 'Las seis obras hechas', ok: S => Object.keys(OBRAS).every(k => k in S.obras) },
    querido: { n: 'Te saludan en la panadería', d: 'Vecinos por encima de 90 con ocho naves o más', ok: (S, t) => S.vecinos > 90 && t.naves >= 8 },
    millon: { n: 'El millón', d: 'Un millón de euros en caja', ok: S => S.caja >= 1e6 },
    cuerda: { n: 'En la cuerda floja', d: 'Saca dos estrellas después de haber debido 20.000 €', ok: S => S.fin && !S.sinPlazo && S.estrellas >= 2 && S.minCaja <= -20000 },
    pleno: { n: 'Tres de tres', d: 'Cumple los tres objetivos de un polígono', ok: S => S.fin && !S.sinPlazo && S.estrellas === 3 },
    cumplidor: { n: 'Palabra de gerente', d: 'Cumple cinco encargos del alcalde en una partida', ok: S => (S.cumplidos || 0) >= 5 },
    regateo: { n: 'Zoco de Talavera', d: 'Gana tres regateos en una partida', ok: S => (S.regateos || 0) >= 3 }
  };

  // Ilustración de cada suceso: fondo y piezas de izquierda a derecha (js/escenas.js)
  const ESCENAS = {
    renovar: ['oficina', 'papeles', 'gente', 'dinero'], sequia: ['verano', 'sol', 'rio', 'cartel'], ave: ['dia', 'cartel', 'tren', 'obra'],
    pancarta: ['dia', 'gente', 'pancarta', 'gente'], promesa: ['oficina', 'camara', 'gigante', 'papeles'], inspeccion: ['oficina', 'papeles', 'gente', 'gota'],
    socavon: ['dia', 'camion', 'obra', 'cartel'], fondo: ['tarde', 'dinero', 'gente', 'cartel'], youtuber: ['dia', 'dron', 'camara', 'gente'],
    apagon: ['noche', 'rayo', 'gigante', 'cable'], subvencion: ['oficina', 'papeles', 'dinero', 'papeles'], ampliacion: ['dia', 'cervecera', 'gota', 'obra'],
    vertido: ['dia', 'rio', 'gente', 'cartel'], camiones: ['dia', 'camion', 'camion', 'cartel'], hijo: ['oficina', 'gente', 'papeles', 'dinero'],
    feria: ['dia', 'carpa', 'gente', 'carpa'], conejos: ['dia', 'conejo', 'solar', 'conejo'], tormenta: ['tormenta', 'rayo', 'pyme', 'gota'],
    impago: ['oficina', 'papeles', 'dinero', 'gente'], dron: ['dia', 'dron', 'gente', 'dron'], frio: ['invierno', 'copo', 'pyme', 'cable'],
    okupa: ['noche', 'pyme', 'gente', 'cartel'], visita: ['dia', 'gente', 'gente', 'obrador'], mondas: ['dia', 'carnero', 'carpa', 'gente'],
    ferias: ['noche', 'carpa', 'gente', 'carpa'], navidad: ['invierno', 'copo', 'regalo', 'gente'], elecciones: ['dia', 'camara', 'gente', 'cartel'],
    calor: ['verano', 'sol', 'logistica', 'gota'], ciguena: ['tarde', 'pyme', 'ciguena', 'gente'], huelga: ['tarde', 'camion', 'gente', 'camion'],
    torneo: ['dia', 'copa', 'ocio', 'gente'], chatarra: ['tarde', 'reciclaje', 'fuego', 'gente'], pedido: ['oficina', 'regalo', 'obrador', 'gente'],
    mural: ['dia', 'azulejo', 'gente', 'azulejo'], cobre: ['noche', 'cable', 'cartel', 'gente'], virus: ['oficina', 'portatil', 'gente', 'portatil'],
    fp: ['dia', 'gente', 'pyme', 'papeles'], jabali: ['dia', 'cartel', 'jabali', 'camion']
  };

  const TEXTOS = {
    intro: 'El alcalde te ha dado un plano, una carpeta con el sello de la Junta y un plazo. Detrás del plano hay una nota: «Nada de humo, nada de ruido y empleo, mucho empleo».',
    finalBien: 'Cierras el acto con el plano lleno, el barrio invitado y un cartel que ya no hace falta cambiar.',
    finalMal: 'Recoges el plano, la carpeta y el sello. El polígono sigue ahí, con sus naves, y la pancarta también.',
    quiebra: 'La caja entra en números rojos y el banco llama un viernes a las 14:00. No hay prórroga.',
    censura: 'Los vecinos se organizan, el pleno pide responsabilidades y te retiran el encargo. La pancarta se queda puesta.'
  };

  return { TIPOS, SITIO, PAREJAS, NOMBRES, ESCENARIOS, OBRAS, ENCARGOS, SUCESOS, riesgo, LOGROS, ESCENAS, TEXTOS };
})();
if (typeof module !== 'undefined') module.exports = Datos;
