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
      empleo: [32, 58], agua: 3, luz: 5, quejas: 1,
      d: 'Talleres, cerámica, quesos, recambios. Pagan poco, dan mucho empleo y no dan la lata.'
    },
    cervecera: {
      n: 'Cervecera artesana', corto: 'Cervecera', color: '#a8571c', techo: '#c9762f',
      obra: [105000, 120000], entrada: [68000, 82000], renta: [2700, 3400],
      empleo: [55, 85], agua: 13, luz: 11, quejas: 5,
      d: 'Contrata a medio pueblo y huele a lúpulo hasta en la rotonda. El camión cisterna entra a las siete.'
    },
    logistica: {
      n: 'Nave logística', corto: 'Logística', color: '#4b6b8a', techo: '#6d8dab',
      obra: [125000, 145000], entrada: [82000, 98000], renta: [3000, 3800],
      empleo: [28, 48], agua: 3, luz: 9, quejas: 7,
      d: 'Canon decente y camiones todo el día. El acceso se te va a llenar de trailers.'
    },
    gigante: {
      n: 'Centro de datos', corto: 'Gigante', color: '#39414f', techo: '#59637a',
      obra: [280000, 320000], entrada: [430000, 520000], renta: [14500, 18500],
      empleo: [14, 24], agua: 34, luz: 42, quejas: 12,
      d: 'Paga como si te tocara la lotería y deja dieciocho empleos, dos de vigilante. Bebe del Tajo y pide dos líneas de alta.'
    },
    solar: {
      n: 'Planta solar', corto: 'Solar', color: '#6f7a2e', techo: '#8f9b3f',
      obra: [66000, 78000], entrada: [22000, 30000], renta: [650, 1000],
      empleo: [3, 7], agua: 1, luz: -12, quejas: 1,
      d: 'No da empleo, pero mete corriente en la red. El gigante te lo agradecerá y el vecino también.'
    }
  };

  const NOMBRES = {
    pyme: ['Taller Los Navalmorales', 'Cerámica La Puente', 'Quesos del Alberche', 'Recambios Pepino',
      'Hormigones Tajo', 'Ferretería El Sotillo', 'Miel de la Jara', 'Carpintería San Ginés',
      'Frío Industrial Cervera', 'Plásticos Torrehierro', 'Imprenta Cuatro Calles', 'Bicis del Arrabal'],
    cervecera: ['Cervezas El Alberche', 'Cerveza La Muralla', 'Bodega del Arco', 'Lúpulo de la Jara'],
    logistica: ['Transportes A-5', 'Almacenes Torrehierro', 'Frío del Tajo', 'Paquetería Guadalerzas',
      'Mudanzas Dos Riberas', 'Depósitos El Henar'],
    gigante: ['MegaRed Ibérica', 'Granja de Datos El Granero', 'Nube del Tajo', 'Centro Frío Iberia'],
    solar: ['Huerto Solar La Jara', 'Planta Solar de Pepino', 'Sol de la Comarca']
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
        { k: 'caja', v: 420000, n: '420.000 € en caja' },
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
        { k: 'caja', v: 620000, n: '620.000 € en caja' },
        { k: 'vecinos', v: 50, n: 'Vecinos por encima de 50' }
      ]
    },
    sotillo: {
      n: 'El Sotillo', donde: 'Pepino', nivel: 'Difícil',
      W: 3, H: 3, caja: 110000, vecinos: 75, agua: 70, luz: 80, meses: 36,
      nota: 'Nueve parcelas en tu pueblo. Poca agua, menos red y todo el mundo te conoce por tu nombre y por el de tu padre.',
      mods: { quejas: { pyme: 1.4, cervecera: 1.3, logistica: 1.3, gigante: 1.4, solar: 1.4 }, seco: true },
      objetivos: [
        { k: 'empleo', v: 300, n: '300 puestos de trabajo' },
        { k: 'caja', v: 330000, n: '330.000 € en caja' },
        { k: 'vecinos', v: 65, n: 'Vecinos por encima de 65' }
      ]
    }
  };

  // ---------- Obras que puedes pagar ----------
  const OBRAS = {
    depuradora: { n: 'Depuradora propia', precio: 55000, d: 'Sube el tope de agua en 20 y te quita la multa por verter.', agua: 20 },
    subestacion: { n: 'Subestación eléctrica', precio: 80000, d: 'Sube el tope de luz en 20. Sin esto, el gigante no cabe.', luz: 20 },
    parque: { n: 'Parque periurbano', precio: 45000, d: 'Doce puntos de vecinos de golpe y uno más cada mes.', vecinos: 12, mes: 1 },
    carril: { n: 'Carril bici al pueblo', precio: 18000, d: 'Seis puntos de vecinos y la foto en el periódico.', vecinos: 6, fama: 4 },
    rotonda: { n: 'Rotonda de camiones', precio: 35000, d: 'Los trailers dejan de atascarse: la mitad de quejas de la logística.', rotonda: true },
    pantalla: { n: 'Pantalla acústica', precio: 30000, d: 'La mitad de quejas de la cervecera y del centro de datos.', pantalla: true }
  };

  // ---------- Sucesos ----------
  // ef(S, H) devuelve el texto del resultado. H trae los cambios: H.dinero, H.vecinos,
  // H.tope, H.fama, H.efecto, H.oferta, H.parcela, H.nota.
  const SUCESOS = [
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
        { t: 'Ceder la parcela del fondo para las catas', d: 'Te pagan la ocupación. Adiós a una parcela.', ef: (S, H) => { const p = H.parcela(S, 'obras', 'Obras del AVE'); H.dinero(S, 42000); return p ? 'Firman, cobras la ocupación y la parcela se queda con estacas y un cartel del Ministerio. Volverán.' : 'No queda suelo libre donde clavar las estacas. Se van a otro término municipal.'; } },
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
        { t: 'Enseñarles todo, sin trampa', d: 'Si vas pasado de agua o luz, hay multa.', ef: (S, H) => { const ex = H.exceso(S); if (ex > 0) { H.dinero(S, -9000 * ex); H.fama(S, 3); return `Todo en regla menos lo de siempre: vas ${ex} punto${ex > 1 ? 's' : ''} por encima del tope. Multa de ${H.euros(9000 * ex)} y una carta muy educada.`; } H.fama(S, 5); return 'Todo en regla. Te dan la mano, se llevan una caja de quesos de la pyme de la parcela 3 y te ponen de ejemplo.'; } },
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
      id: 'apagon', t: 'Apagón en la subestación', cond: S => S.parcelas.some(p => p.tipo === 'gigante') || S.luz > 60, peso: 2,
      txt: 'Un transformador de la distribuidora hace «clac» y se lleva por delante media comarca. El centro de datos aguanta doce minutos con baterías y luego empieza a mandar correos con mayúsculas.',
      ops: [
        { t: 'Comprar un generador de respaldo', d: 'Caro, pero el gigante se queda.', ef: (S, H) => { H.dinero(S, -38000); H.fama(S, 5); return 'El generador ruge y el centro de datos no pierde ni un dato. Te mandan una taza con su logo, que es lo máximo que dan.'; } },
        { t: 'Esperar a que vuelva la luz', d: 'Como todo el mundo.', ef: (S, H) => { H.dinero(S, -22000); H.fama(S, -4); return 'Cuatro horas a oscuras. Las naves pierden el turno y el gigante amenaza con «revisar la relación».'; } },
        { t: 'Aprovechar para revisar la red', d: 'A ver qué se puede mejorar.', ef: (S, H) => { H.dinero(S, -8000); H.tope(S, 'luz', 6); return 'Un electricista jubilado del barrio te encuentra un empalme que daba miedo. La red aguanta un poco más.'; } }
      ]
    },
    {
      id: 'subvencion', t: 'Subvención para suelo industrial', cond: S => S.empleo >= 150, peso: 2,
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
      id: 'vertido', t: 'Algo flota en el arroyo', peso: 2,
      txt: 'Un vecino manda una foto al grupo: espuma en el arroyo, detrás de las naves. No se sabe de quién es. Se sabe que el arroyo pasa por delante de tu cartel.',
      ops: [
        { t: 'Poner la depuradora', d: 'Inversión de verdad.', ef: (S, H) => { H.dinero(S, -48000); H.tope(S, 'agua', 15); H.vecinos(S, 8); H.fama(S, 5); return 'Depuradora propia, cartel de «vertido cero» y una visita del colegio. El arroyo vuelve a tener ranas.'; } },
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
        { t: 'Ceder y hacerle precio', d: 'Se agradece en el pleno.', ef: (S, H) => { const p = H.parcela(S, 'pyme', 'Maquinaria Jardín del Alcalde'); H.dinero(S, -12000); H.vecinos(S, 5); H.fama(S, -9); return p ? 'Firma en la mejor parcela y paga la mitad. El pleno te aprueba una recalificación que llevabas dos años esperando.' : 'No queda suelo. El alcalde lo entiende «perfectamente» con una voz que no lo entiende nada.'; } },
        { t: 'Precio de mercado, sin excepciones', d: 'Profesional y arriesgado.', ef: (S, H) => { H.fama(S, 7); H.vecinos(S, -3); return 'Paga lo que todos o se va. Se va. Al mes siguiente te llaman de Urbanismo por una inspección «rutinaria».'; } },
        { t: 'Derivarle a la parcela del fondo', d: 'La del socavón.', ef: (S, H) => { const p = H.parcela(S, 'pyme', 'Maquinaria Jardín del Alcalde'); H.dinero(S, 20000); H.fama(S, 2); return p ? 'Le das la parcela del fondo, junto al socavón, a precio normal. Firma encantado y no vuelve a llamarte.' : 'No hay parcelas ni para el hijo del alcalde. Se lo toma como un mensaje.'; } }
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
        { t: 'Reparar todo tú', d: 'Los inquilinos son tuyos.', ef: (S, H) => { H.dinero(S, -21000); H.fama(S, 6); H.vecinos(S, 2); return 'Teclas nuevas, canalones y un seguro que cubre la mitad. Los inquilinos renuevan sin rechistar.'; } },
        { t: 'Que cada nave se busque la vida', d: 'Es su tejado.', ef: (S, H) => { H.fama(S, -7); H.vecinos(S, -4); return 'Dos naves se pasan una semana con plásticos. La pyme de la parcela 2 se plantea mudarse a Torrijos.'; } }
      ]
    },
    {
      id: 'impago', t: 'Un inquilino no paga', cond: S => S.parcelas.some(p => p.tipo), peso: 2,
      txt: 'La nave 4 lleva dos meses sin pagar. El gerente dice que es «un desfase de tesorería» y que en marzo lo arregla. Marzo fue hace tres meses.',
      ops: [
        { t: 'Reclamar por las buenas', d: 'Carta y llamada.', ef: (S, H) => { const p = S.parcelas.find(x => x.tipo && x.impago); if (p) p.impago = false; H.dinero(S, 6000); return 'Paga la mitad y promete la otra mitad «en cuanto entre el pedido». Algo es algo.'; } },
        { t: 'Rescindir el contrato', d: 'Parcela libre y a buscar otro.', ef: (S, H) => { const p = H.parcelaLibre(S); if (p) { p.tipo = null; p.nom = null; p.empleo = 0; p.renta = 0; p.agua = 0; p.luz = 0; p.quejas = 0; } H.dinero(S, -3000); H.fama(S, -3); return 'Se va con la nave vacía y una carta de abogado. La parcela queda libre y con un cartel de «se alquila» torcido.'; } }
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
    }
  ];

  const TEXTOS = {
    intro: 'El alcalde te ha dado un plano, una carpeta con el sello de la Junta y treinta y seis meses. Detrás del plano hay una nota: «Nada de humo, nada de ruido y empleo, mucho empleo».',
    finalBien: 'Cierras el acto con el plano lleno, el barrio invitado y un cartel que ya no hace falta cambiar.',
    finalMal: 'Recoges el plano, la carpeta y el sello. El polígono sigue ahí, con tres naves y una pancarta.',
    quiebra: 'La caja entra en números rojos y el banco llama un viernes a las 14:00. No hay prórroga.',
    censura: 'Los vecinos se organizan, el pleno pide responsabilidades y te retiran el encargo. La pancarta se queda puesta.'
  };

  return { TIPOS, NOMBRES, ESCENARIOS, OBRAS, SUCESOS, TEXTOS };
})();
if (typeof module !== 'undefined') module.exports = Datos;
