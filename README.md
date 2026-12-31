# Polígono Tycoon

Juego de gestión para el navegador: unos pocos años para llenar un polígono industrial de la comarca de Talavera de la Reina. Traes naves, traes empleo y esquivas la pancarta del barrio.

![Portada del juego](capturas/portada.png)

**Jugar:** https://javiergonzalezmartinez.github.io/poligono-tycoon/

También funciona sin servidor: descarga el repositorio y abre `index.html`.

## De qué va

El alcalde te da un plano, una carpeta con el sello de la Junta y un plazo. Cada parcela vacía admite una empresa y cada empresa tiene su letra pequeña:

| Quién llama | Lo que paga | Lo que cuesta |
|---|---|---|
| Pyme de la comarca | Poco canon, mucho empleo | Casi nada. Es la columna vertebral |
| Cervecera artesana | Buen canon, contratos a medio pueblo | Agua, olores y camiones a las siete |
| Nave logística | Canon decente | Tráilers en la rotonda y quejas del autobús escolar |
| Centro de datos | Entrada de lotería, canon enorme | Bebe del Tajo, pide dos líneas y deja dieciocho empleos |
| Planta solar | Casi nada de dinero | Casi nada de quejas, y mete corriente en la red |
| Obrador industrial | Canon discreto, mucho empleo | Hornos encendidos desde las tres de la mañana |
| Planta de reciclaje | Sale barata y paga bien | Un imán que deja caer lavadoras |
| Nave de ocio | Poca cosa | Nada: resta quejas, que para eso hay pádel |

El sitio importa. Hay empresas que se ayudan si están pegadas (pyme y logística, obrador y logística, pádel y cervecera) y otras que se estorban. La fila de arriba está junto al barrio y molesta más; la de abajo da al acceso y molesta menos. Al elegir una oferta, el plano enseña qué tal le iría en cada parcela libre.

Las cuentas se cierran con tres cosas: caja, empleo y vecinos. Pasarte de agua o de luz se paga en multa y en indignación. El barrio aguanta bastante, hasta que deja de aguantar.

## Qué hay dentro

- **Cinco polígonos**: Buenavista (Talavera, fácil), El Henar (junto a la A-5, normal) y El Sotillo (Pepino, difícil, con poca agua y todo el mundo conociéndote), La Barca (contrarreloj, dos años) y Las Moreras (veinte parcelas heredadas y un barrio ya enfadado).
- **Ocho tipos de empresa** con números distintos y cuarenta y dos nombres propios inventados. Cada nave se puede ampliar una vez.
- **Treinta y siete sucesos** ilustrados, algunos de temporada, con dos o tres salidas cada uno: el AVE que nunca llega, la sequía del Tajo, la pancarta en la rotonda, los 250 empleos que eran dieciocho, el socavón del acceso, el hijo del alcalde, la inspección con zapatos de vestir.
- **Seis obras** que cambian las reglas: depuradora, subestación, parque periurbano, carril bici, rotonda de camiones y pantalla acústica.
- **Tres estrellas por polígono** y récord guardado en el navegador. La partida se guarda sola y se continúa desde la portada.
- **La Voz del Polígono**, el periódico que hace balance cada enero, y **trece logros**.
- **Encargos del alcalde** con premio, **contratos que vencen** al año y medio y hay que renegociar, y ofertas que se pueden **regatear**.
- Al acabar el plazo se puede **seguir sin límite** o compartir el resultado.

![Una partida avanzada](capturas/partida.png)

## Cómo se juega

| | Móvil |
|---|---|
| Ver una parcela | Tocar el plano |
| Firmar a una empresa | «Ofertas», elegir una y tocar la parcela |
| Ampliar o derribar | Tocar la nave |
| Cerrar el mes | Botón «Pasar mes» |
| Obras, cuentas, noticias y sonido | Barra de abajo |

Cada mes entran los cánones y el impuesto de actividades, y salen el mantenimiento y las multas. Si un suceso te para, no puedes pasar mes hasta decidir.

![Un suceso](capturas/suceso.png)

## Cómo está hecho

JavaScript sin bibliotecas, sin compilar y sin imágenes: naves, tejados, árboles, camiones, casas y pancartas se dibujan con código en un `canvas`. Lo único externo son dos tipos de letra de Google Fonts.

| Archivo | Qué hace |
|---|---|
| `js/datos.js` | Empresas, polígonos, obras y los sucesos con sus efectos. Lo primero que tocar para añadir contenido |
| `js/motor.js` | Las reglas: ofertas, cuentas, vecinos, red y final. No toca la pantalla y se ejecuta en Node |
| `js/dibujo.js` | El plano: naves con volumen, estaciones, camiones y el barrio de arriba |
| `js/escenas.js` | Las ilustraciones de ofertas y sucesos |
| `js/sonido.js` | Efectos de sonido con osciladores |
| `js/juego.js` | Pantallas, paneles, sucesos y guardado |

## Pruebas

```sh
node --test tests/motor.test.js
```

Veintidós pruebas, entre ellas un jugador automático que termina todos los polígonos. En `?demo=1` hay una partida de ejemplo ya empezada, que es la que sale en las capturas.

## Créditos

Homenaje a los juegos de gestión de los noventa y a los polígonos de verdad. Los polígonos, las empresas y las personas son inventados; el Tajo, la A-5 y el AVE que nunca llega, no.
