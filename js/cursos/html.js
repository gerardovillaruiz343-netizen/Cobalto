registrarCurso('html', ({ U, L, M, I, O, H, E, R, P, C }) => ({
  nombre: 'HTML',
  color: '#f0532a',
  hondo: '#c43a16',
  texto: '#ffffff',
  icono: 'file-code',
  lema: 'La estructura de toda página web',
  unidades: [
    U('Tu primera página', 'Etiquetas, títulos, párrafos y comentarios', [
      L('¿Qué es HTML?', [
        I('HTML es el esqueleto de la web', 'Cada página que visitas está hecha con **HTML**. Le dice al navegador **qué es cada cosa**: un título, un párrafo, una imagen…\n\nLo hace con **etiquetas**: palabras entre los signos `<` y `>`.', '<p>Hola, mundo</p>'),
        O('¿Para qué sirve HTML?', ['Para dar **estructura** y contenido a una página', 'Para hacer cálculos matemáticos', 'Para guardar contraseñas', 'Para editar fotos'], 0, 'HTML describe qué es cada parte de la página: títulos, párrafos, imágenes…'),
        I('Apertura y cierre', 'La mayoría de las etiquetas van en pareja:\n\n• `<p>` **abre** el párrafo\n• `</p>` lo **cierra** (lleva una barra `/`)\n\nApertura + contenido + cierre = un **elemento**.', '<p>Soy un párrafo</p>'),
        O('¿Cuál es la etiqueta de **cierre** de un párrafo?', ['`</p>`', '`<p>`', '`<p/>`', '`(p)`'], 0, 'La etiqueta de cierre lleva una barra `/` justo después de `<`.'),
        H('Completa el párrafo', '<▢>Me gusta programar</▢>', ['p', 'p'], ['h', 'pp', 'P1'], 'Abres con `<p>` y cierras con `</p>`: mismo nombre, pero el cierre lleva `/`.'),
        E('Escribe la etiqueta de cierre que falta', '<p>Hola▢', ['</p>'], 'Cada `<p>` necesita su `</p>`.'),
        P('Une cada parte con su nombre', [['<p>', 'Etiqueta de apertura'], ['</p>', 'Etiqueta de cierre'], ['<p>Hola</p>', 'Elemento completo']], 'Un elemento = apertura + contenido + cierre.')
      ]),
      L('Títulos y párrafos', [
        I('Seis niveles de título', 'Para títulos usamos de `<h1>` a `<h6>`.\n\n`<h1>` es el más importante y grande; `<h6>`, el menos. Usa **un solo** `<h1>` por página.', '<h1>Mi blog</h1>\n<h2>Primera entrada</h2>\n<h3>Detalles</h3>\n<p>Texto normal</p>'),
        O('¿Qué etiqueta crea el título **más importante**?', ['`<h1>`', '`<h6>`', '`<title>`', '`<head>`'], 0, '`<h1>` es el título principal. Ojo: `<title>` es el nombre de la pestaña, no un título visible.'),
        R('Ordena de mayor a menor importancia', ['<h1>Recetas</h1>', '<h2>Tacos</h2>', '<p>Tortilla, carne y salsa.</p>'], 'Primero el título principal, luego el subtítulo y al final el texto.'),
        I('Saltos de línea', 'Dentro de un párrafo, los saltos de línea que escribes **se ignoran**. Para forzar uno, usa `<br>`.\n\n`<br>` no tiene cierre: es una etiqueta **vacía**.', '<p>Línea uno<br>Línea dos</p>'),
        O('¿Qué hace `<br>`?', ['Crea un salto de línea', 'Pone el texto en negrita', 'Crea un botón', 'Cierra el párrafo'], 0, '`<br>` viene de break (romper): rompe la línea y no necesita cierre.'),
        H('Haz un título de segundo nivel', '<▢>Contacto</▢>', ['h2', 'h2'], ['h7', 'p2', 'head'], 'Los títulos van de `h1` a `h6`. No existe `h7`.'),
        C('Crea un `<h1>` con tu nombre y debajo un `<p>` con algo que te guste.', '', [['txt("h1").length > 0', 'Un `<h1>` con texto'], ['txt("p").length > 0', 'Un `<p>` con texto']], '<h1>Ana</h1>\n<p>Me gusta el fútbol.</p>', 'Escribe `<h1>Tu nombre</h1>` y en la línea de abajo `<p>…</p>`.')
      ]),
      L('Comentarios y anidación', [
        I('Comentarios: notas para humanos', 'Un **comentario** es texto que el navegador **ignora**. Sirve para dejar notas o desactivar código sin borrarlo.\n\nEn HTML va entre `<!--` y `-->`.', '<!-- Esto no se ve en la página -->\n<p>Esto sí se ve</p>'),
        O('¿Qué hace el navegador con un comentario HTML?', ['Lo ignora', 'Lo muestra en rojo', 'Lo muestra como título', 'Borra la página'], 0, 'Los comentarios son solo para las personas que leen el código.'),
        H('Completa el comentario', '▢ Menú principal ▢', ['<!--', '-->'], ['//', '#', '/*'], 'En HTML: `<!--` abre y `-->` cierra. `//` y `#` son comentarios de otros lenguajes.'),
        I('Anidar elementos', 'Puedes poner elementos **dentro** de otros: eso se llama **anidar**.\n\nRegla de oro: lo último que abres es lo primero que cierras. La **sangría** (espacios al inicio) hace que se lea mejor.', '<div>\n  <p>Me gusta <strong>mucho</strong> el HTML</p>\n</div>'),
        O('¿Cuál está **bien** anidado?', ['`<p><strong>Hola</strong></p>`', '`<p><strong>Hola</p></strong>`', '`<strong><p>Hola</strong></p>`'], 0, 'Se cierra en orden inverso: primero `</strong>` y después `</p>`.'),
        R('Ordena: un `div` que contiene un título y después un párrafo', ['<div>', '  <h2>Noticias</h2>', '  <p>Hoy aprendí HTML.</p>', '</div>'], 'El `<div>` envuelve al título y al párrafo; la sangría muestra qué está dentro.'),
        C('Agrega un comentario que diga **Mi página** encima del párrafo.', '<p>Bienvenido</p>', [['/<!--[\\s\\S]*?-->/.test(src)', 'Un comentario `<!-- -->`'], ['/<!--[\\s\\S]*mi p[aá]gina[\\s\\S]*?-->/i.test(src)', 'El comentario dice "Mi página"'], ['txt("p") === "Bienvenido"', 'El párrafo sigue ahí']], '<!-- Mi página -->\n<p>Bienvenido</p>', 'Escribe `<!-- Mi página -->` en la primera línea.')
      ]),
      L('La estructura completa', [
        I('El esqueleto de toda página', 'Una página completa tiene esta estructura:\n\n• `<!DOCTYPE html>`: avisa que es HTML moderno\n• `<html>`: envuelve todo\n• `<head>`: información **invisible** (título de la pestaña, idioma…)\n• `<body>`: todo lo **visible**', '<!DOCTYPE html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8">\n    <title>Mi página</title>\n  </head>\n  <body>\n    <h1>¡Hola!</h1>\n  </body>\n</html>'),
        O('¿Dónde va el contenido **visible**, como títulos y párrafos?', ['Dentro de `<body>`', 'Dentro de `<head>`', 'Antes de `<!DOCTYPE html>`', 'Dentro de `<title>`'], 0, '`<body>` es el cuerpo visible. `<head>` guarda datos sobre la página.'),
        O('¿Qué hace `<title>`?', ['Pone el nombre en la **pestaña** del navegador', 'Crea el título más grande de la página', 'Cambia el color del texto', 'Agrega una imagen'], 0, '`<title>` va dentro de `<head>` y se ve en la pestaña.'),
        R('Ordena el esqueleto', ['<!DOCTYPE html>', '<html>', '<head>', '<title>Gatos</title>', '</head>', '<body>', '<h1>Gatos</h1>', '</body>', '</html>'], 'Primero DOCTYPE, luego `html`, después `head` (con `title`) y por último `body` (con lo visible).'),
        H('Completa', '<▢>\n  <title>Tienda</title>\n</▢>\n<▢>\n  <h1>Tienda</h1>\n</▢>', ['head', 'head', 'body', 'body'], ['title', 'div'], '`<title>` vive en `<head>`; el `<h1>` visible vive en `<body>`.'),
        O('¿Para qué sirve `<meta charset="UTF-8">`?', ['Para que se vean bien los acentos y la ñ', 'Para poner música', 'Para cambiar el idioma del navegador', 'Para crear un enlace'], 0, 'UTF-8 incluye á, é, ñ, ¿, ¡ y hasta emojis. ¡Úsalo siempre!')
      ]),
      M('Misión: Mi primera página', [
        I('Tu primera misión', 'Hora de construir una página completa desde cero con todo lo que aprendiste. Mira el resultado en vivo mientras escribes y revisa la lista de requisitos.', null),
        C('Crea una página completa con `<!DOCTYPE html>`, un `<title>` que diga **Mi página**, un `<h1>` y un `<p>` en el `<body>`, y un comentario.', '<!DOCTYPE html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8">\n    \n  </head>\n  <body>\n    \n  </body>\n</html>', [['/<!doctype html>/i.test(src)', '`<!DOCTYPE html>` al inicio'], ['/^mi p[aá]gina$/i.test(doc.title.trim())', 'Un `<title>` que dice "Mi página"'], ['txt("body h1").length > 0', 'Un `<h1>` con texto en el body'], ['txt("body p").length > 0', 'Un `<p>` con texto en el body'], ['/<!--[\\s\\S]*?-->/.test(src)', 'Un comentario']], '<!DOCTYPE html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8">\n    <title>Mi página</title>\n  </head>\n  <body>\n    <!-- Contenido principal -->\n    <h1>¡Hola, soy Axo!</h1>\n    <p>Esta es mi primera página.</p>\n  </body>\n</html>', 'El `<title>` va dentro de `<head>`; el `<h1>` y el `<p>`, dentro de `<body>`.')
      ])
    ]),
    U('Texto, listas, enlaces e imágenes', 'Resaltar texto, listas, atributos, enlaces e imágenes', [
      L('Resaltar texto', [
        I('Texto con significado', '• `<strong>`: texto **importante** (negrita)\n• `<em>`: énfasis (itálica)\n• `<mark>`: texto resaltado\n• `<small>`: letra pequeña', '<p><strong>¡Atención!</strong> Hoy es <em>viernes</em>.</p>\n<p>Lo más <mark>importante</mark> va resaltado.</p>\n<p><small>Aplican restricciones.</small></p>'),
        O('¿Qué etiqueta marca un texto como **importante**?', ['`<strong>`', '`<em>`', '`<small>`', '`<br>`'], 0, '`<strong>` = importante (negrita). `<em>` = énfasis (itálica).'),
        P('Une cada etiqueta con su efecto', [['<strong>', 'Importante (negrita)'], ['<em>', 'Énfasis (itálica)'], ['<mark>', 'Resaltado'], ['<small>', 'Letra pequeña']], 'Cada etiqueta dice qué significa el texto, no solo cómo se ve.'),
        I('`<span>`: un envoltorio en línea', '`<span>` no cambia nada por sí solo. Sirve para **envolver** un pedazo de texto y luego darle estilo con CSS.', '<p>Mi color favorito es el <span style="color: #1747d1">azul</span>.</p>'),
        H('Haz que **Cuidado:** se vea importante', '<p><▢>Cuidado:</▢> piso mojado</p>', ['strong', 'strong'], ['em', 'mark', 'h1'], '`<strong>` marca el texto como importante.'),
        C('Envuelve la palabra **gratis** en un `<strong>`.', '<p>Envío gratis hoy</p>', [['!!q("p strong")', 'Un `<strong>` dentro del párrafo'], ['txt("p strong").toLowerCase() === "gratis"', 'El `<strong>` contiene solo "gratis"']], '<p>Envío <strong>gratis</strong> hoy</p>', 'Queda así: `Envío <strong>gratis</strong> hoy`')
      ]),
      L('Listas', [
        I('Listas con viñetas y numeradas', '• `<ul>`: lista **sin orden** (viñetas)\n• `<ol>`: lista **ordenada** (números)\n• `<li>`: cada **elemento** de la lista, dentro de `ul` u `ol`', '<ul>\n  <li>Pan</li>\n  <li>Leche</li>\n</ul>\n<ol>\n  <li>Despertar</li>\n  <li>Programar</li>\n</ol>'),
        O('Quieres los pasos de una receta numerados. ¿Qué usas?', ['`<ol>`', '`<ul>`', '`<li>`', '`<nav>`'], 0, '`ol` viene de ordered list (lista ordenada).'),
        O('¿Qué etiqueta va **dentro** de `<ul>` para cada elemento?', ['`<li>`', '`<p>`', '`<ol>`', '`<item>`'], 0, '`li` viene de list item (elemento de lista).'),
        R('Ordena: una lista con Mango primero y Fresa después', ['<ul>', '  <li>Mango</li>', '  <li>Fresa</li>', '</ul>'], 'La lista abre con `<ul>`, cada fruta es un `<li>` y al final se cierra.'),
        H('Completa la lista numerada', '<▢>\n  <▢>Abrir el editor</li>\n  <li>Escribir código</li>\n</ol>', ['ol', 'li'], ['ul', 'p', 'lu'], 'Abre con `<ol>` porque al final se cierra con `</ol>`.'),
        C('Crea una lista **sin orden** con exactamente **3** elementos.', '', [['!!q("ul")', 'Una lista `<ul>`'], ['qa("ul > li").length === 3', 'Exactamente 3 `<li>`'], ['qa("ul > li").length > 0 && qa("ul > li").every(li => li.textContent.trim().length > 0)', 'Cada `<li>` tiene texto']], '<ul>\n  <li>Python</li>\n  <li>JavaScript</li>\n  <li>HTML</li>\n</ul>', 'Abre `<ul>`, escribe tres `<li>…</li>` y cierra con `</ul>`.')
      ]),
      L('Enlaces y atributos', [
        I('Atributos: datos extra', 'Las etiquetas pueden llevar **atributos** en la apertura, con la forma `nombre="valor"`.\n\nUn enlace `<a>` necesita el atributo `href` con la dirección a donde lleva.', '<a href="https://developer.mozilla.org/es/">Aprende en MDN</a>'),
        O('¿Qué atributo indica a dónde lleva un enlace?', ['`href`', '`src`', '`link`', '`to`'], 0, '`href` viene de hypertext reference (referencia de hipertexto).'),
        H('Completa el enlace', '<a ▢="https://es.wikipedia.org">Wikipedia</▢>', ['href', 'a'], ['src', 'link', 'url'], 'Formato: `<a href="dirección">texto</a>`.'),
        I('Pestaña nueva y enlaces internos', 'Con `target="_blank"` el enlace se abre en una pestaña nueva. Con `href="#id"` saltas a una parte de la misma página.', '<a href="https://www.python.org" target="_blank">Python</a>\n<a href="#contacto">Ir a contacto</a>'),
        O('¿Cuál está bien escrito?', ['`<a href="https://ejemplo.com">Ir</a>`', '`<a="https://ejemplo.com">Ir</a>`', '`<a href=https://ejemplo.com>Ir<a>`', '`<link>https://ejemplo.com</link>`'], 0, 'Lleva el atributo `href` entre comillas y se cierra con `</a>`.'),
        E('Escribe el atributo para abrir el enlace en una pestaña nueva', '<a href="https://github.com" ▢>GitHub</a>', ['target="_blank"'], '`target="_blank"` abre una pestaña nueva.'),
        C('Crea un enlace que diga **Mi canal** y lleve a `https://youtube.com`.', '', [['!!q("a")', 'Un enlace `<a>`'], ['!!q("a") && q("a").getAttribute("href") === "https://youtube.com"', 'El `href` es https://youtube.com'], ['txt("a") === "Mi canal"', 'El texto es "Mi canal"']], '<a href="https://youtube.com">Mi canal</a>', '`<a href="…">texto</a>`')
      ]),
      L('Imágenes', [
        I('Imágenes con `<img>`', '`<img>` muestra una imagen. Es **vacía** (no tiene cierre) y usa dos atributos clave:\n\n• `src`: la ruta de la imagen\n• `alt`: texto que la describe (para lectores de pantalla o si no carga)', '<img src="assets/axo.svg" alt="Axo, el ajolote" width="120">'),
        O('¿Qué atributo dice **qué imagen** mostrar?', ['`src`', '`alt`', '`href`', '`img`'], 0, '`src` viene de source (fuente).'),
        O('¿Para qué sirve `alt`?', ['Describe la imagen para quien no puede verla', 'Cambia el tamaño', 'Le pone borde', 'Hace la imagen clicable'], 0, 'El `alt` hace tu página accesible. ¡Ponlo siempre!'),
        H('Completa la imagen', '<img ▢="assets/axo.svg" ▢="Axo saludando">', ['src', 'alt'], ['href', 'title', 'link'], 'Primero la ruta (`src`), luego la descripción (`alt`).'),
        O('¿Cuál es correcta?', ['`<img src="gato.png" alt="Gato">`', '`<img src="gato.png">Gato</img>`', '`<image href="gato.png">`', '`<img alt="gato.png">`'], 0, '`img` no tiene cierre y necesita `src` y `alt`.'),
        C('Muestra la imagen `assets/axo.svg` con un texto alternativo.', '', [['!!q("img")', 'Una etiqueta `<img>`'], ['!!q("img") && q("img").getAttribute("src") === "assets/axo.svg"', 'El `src` es assets/axo.svg'], ['!!q("img") && (q("img").getAttribute("alt") || "").trim().length > 0', 'Un `alt` con texto']], '<img src="assets/axo.svg" alt="Axo">', '`<img src="…" alt="…">`')
      ]),
      M('Misión: Tarjeta de presentación', [
        I('Tu tarjeta personal', 'Combina títulos, imagen, texto, listas y enlaces en una tarjeta que hable de ti.', '<h1>Axo</h1>\n<img src="assets/axo.svg" alt="Foto de Axo" width="100">\n<p>Me encanta <strong>programar</strong>.</p>\n<ul>\n  <li>HTML</li>\n  <li>Python</li>\n</ul>\n<a href="https://github.com">Mi GitHub</a>'),
        C('Crea tu tarjeta con un `<h1>` con tu nombre, una `<img>` con `alt`, un `<p>` que tenga un `<strong>`, una `<ul>` con 2 o más `<li>` y un enlace con `href`.', '', [['txt("h1").length > 0', 'Un `<h1>` con tu nombre'], ['!!q("img") && (q("img").getAttribute("alt") || "").trim().length > 0', 'Una `<img>` con `alt`'], ['!!q("p strong")', 'Un `<strong>` dentro de un `<p>`'], ['qa("ul li").length >= 2', 'Una `<ul>` con 2 o más `<li>`'], ['!!q("a") && (q("a").getAttribute("href") || "").trim().length > 0', 'Un enlace con `href`']], '<h1>Ana</h1>\n<img src="assets/axo.svg" alt="Mi foto" width="100">\n<p>Soy <strong>programadora</strong> en entrenamiento.</p>\n<ul>\n  <li>Dibujar</li>\n  <li>Programar</li>\n</ul>\n<a href="https://github.com">Mi GitHub</a>', 'Ve paso a paso: escribe una etiqueta, mira el resultado y sigue con la siguiente.')
      ])
    ]),
    U('Estructura y tablas', 'Bloques, etiquetas semánticas, id, class y tablas', [
      L('Bloque y línea', [
        I('Cajas de bloque y de línea', 'Hay elementos de **bloque** (ocupan todo el ancho y empiezan en una línea nueva) y **en línea** (solo ocupan lo necesario).\n\n• `<div>`: caja de bloque genérica\n• `<span>`: caja en línea genérica', '<div style="background:#dbe6ff">Soy un div</div>\n<div style="background:#ffe2d6">Otro div</div>\n<p>Texto con <span style="background:#ffe08a">un span</span> dentro.</p>'),
        O('¿Cuál es un elemento de **bloque**?', ['`<div>`', '`<span>`', '`<strong>`', '`<a>`'], 0, '`div`, `p`, `h1` y `ul` son de bloque. `span`, `a` y `strong` son en línea.'),
        P('Une cada etiqueta con lo que es', [['<div>', 'Caja de bloque genérica'], ['<span>', 'Caja en línea genérica'], ['<p>', 'Párrafo'], ['<a>', 'Enlace']], ''),
        O('¿Qué pasa si escribes dos `<div>` seguidos?', ['Cada uno aparece en su propia línea', 'Aparecen uno al lado del otro', 'Se fusionan en uno', 'No se ven'], 0, 'Los elementos de bloque siempre empiezan en una línea nueva.'),
        C('Envuelve el título y el párrafo dentro de un `<div>`.', '<h2>Noticia</h2>\n<p>Axo aprendió HTML.</p>', [['!!q("div h2") && !!q("div p")', 'El `<h2>` y el `<p>` están dentro de un `<div>`']], '<div>\n  <h2>Noticia</h2>\n  <p>Axo aprendió HTML.</p>\n</div>', 'Escribe `<div>` arriba de todo y `</div>` al final.')
      ]),
      L('HTML semántico', [
        I('Etiquetas con significado', 'En vez de usar `<div>` para todo, HTML tiene etiquetas que **dicen qué son**:\n\n• `<header>`: encabezado\n• `<nav>`: menú de navegación\n• `<main>`: contenido principal\n• `<section>`: sección temática\n• `<article>`: contenido independiente (una noticia, un post)\n• `<footer>`: pie de página', '<header>\n  <h1>Mi sitio</h1>\n  <nav><a href="#">Inicio</a> <a href="#">Blog</a></nav>\n</header>\n<main>\n  <article>\n    <h2>Mi primer post</h2>\n    <p>Hoy empecé a programar.</p>\n  </article>\n</main>\n<footer>Hecho con HTML</footer>'),
        P('Une cada etiqueta con su uso', [['<header>', 'Encabezado'], ['<nav>', 'Menú de navegación'], ['<main>', 'Contenido principal'], ['<footer>', 'Pie de página']], ''),
        O('¿Dónde pondrías los enlaces del menú principal?', ['`<nav>`', '`<footer>`', '`<article>`', '`<title>`'], 0, '`nav` viene de navegación.'),
        O('¿Por qué usar etiquetas semánticas?', ['Ayudan a buscadores y lectores de pantalla a entender la página', 'Hacen que la página descargue más rápido', 'Sin ellas la página no funciona', 'Cambian los colores automáticamente'], 0, 'La semántica le da significado al contenido: mejor accesibilidad y mejor posicionamiento en buscadores.'),
        R('Ordena la estructura de una página', ['<header>…</header>', '<main>…</main>', '<footer>…</footer>'], 'Encabezado arriba, contenido en medio y pie abajo.'),
        C('Crea un `<header>` con un `<h1>`, un `<main>` con un `<p>` y un `<footer>`.', '', [['!!q("header h1")', 'Un `<header>` con un `<h1>`'], ['!!q("main p")', 'Un `<main>` con un `<p>`'], ['!!q("footer")', 'Un `<footer>`']], '<header>\n  <h1>Mi sitio</h1>\n</header>\n<main>\n  <p>Bienvenido.</p>\n</main>\n<footer>Hecho por mí</footer>', 'Tres partes, una debajo de otra: header, main y footer.')
      ]),
      L('id y class', [
        I('Ponles nombre a tus elementos', 'Dos atributos que sirven en **cualquier** etiqueta:\n\n• `id`: nombre **único** (solo un elemento por página)\n• `class`: nombre de **grupo** (muchos elementos pueden compartirlo)\n\nCSS y JavaScript los usan para encontrar elementos.', '<h1 id="titulo">Tienda</h1>\n<p class="oferta">Camisa -20%</p>\n<p class="oferta">Gorra -10%</p>'),
        O('Quieres marcar **varios** productos en oferta. ¿Qué usas?', ['`class="oferta"`', '`id="oferta"` en todos', '`name="oferta"`', '`<oferta>`'], 0, '`class` es para grupos. Un `id` debe ser único.'),
        O('¿Cuántos elementos pueden tener el mismo `id`?', ['Solo uno', 'Dos', 'Todos los que quieras', 'Ninguno'], 0, 'El `id` identifica a un solo elemento.'),
        H('Dale la clase **boton** al enlace', '<a href="#" ▢="boton">Comprar</a>', ['class'], ['id', 'style', 'href'], '`class` agrupa elementos para darles el mismo estilo.'),
        C('Dale `id="principal"` al `<h1>` y `class="nota"` a los dos párrafos.', '<h1>Diario</h1>\n<p>Lunes: aprendí HTML.</p>\n<p>Martes: aprendí CSS.</p>', [['!!q("h1#principal")', 'El `<h1>` tiene `id="principal"`'], ['qa("p.nota").length === 2', 'Los 2 párrafos tienen `class="nota"`']], '<h1 id="principal">Diario</h1>\n<p class="nota">Lunes: aprendí HTML.</p>\n<p class="nota">Martes: aprendí CSS.</p>', 'Los atributos van dentro de la etiqueta de apertura: `<p class="nota">`.')
      ]),
      L('Tablas', [
        I('Datos en filas y columnas', '• `<table>`: la tabla\n• `<tr>`: una fila (table row)\n• `<th>`: celda de encabezado\n• `<td>`: celda de datos', '<table border="1">\n  <tr>\n    <th>Lenguaje</th>\n    <th>Sirve para</th>\n  </tr>\n  <tr>\n    <td>HTML</td>\n    <td>Estructura</td>\n  </tr>\n  <tr>\n    <td>CSS</td>\n    <td>Estilo</td>\n  </tr>\n</table>'),
        P('Une cada etiqueta con su función', [['<table>', 'La tabla completa'], ['<tr>', 'Una fila'], ['<th>', 'Celda de encabezado'], ['<td>', 'Celda de datos']], ''),
        O('¿Qué va **dentro** de un `<tr>`?', ['Celdas `<td>` o `<th>`', 'Otra `<table>`', 'Elementos `<li>`', 'Nada'], 0, 'Las celdas viven dentro de las filas.'),
        H('Completa la fila', '<tr>\n  <▢>Axo</▢>\n  <td>12</td>\n</▢>', ['td', 'td', 'tr'], ['li', 'table', 'row'], 'Las celdas de datos son `td` y la fila se cierra con `</tr>`.'),
        C('Crea una tabla con una fila de encabezados (**Nombre** y **Edad**) y una fila de datos.', '<table>\n  \n</table>', [['qa("table tr").length >= 2', 'Al menos 2 filas `<tr>`'], ['qa("th").map(t => t.textContent.trim().toLowerCase()).join(",") === "nombre,edad"', 'Encabezados `<th>`: Nombre y Edad'], ['qa("td").length >= 2', 'Al menos 2 celdas `<td>`']], '<table>\n  <tr>\n    <th>Nombre</th>\n    <th>Edad</th>\n  </tr>\n  <tr>\n    <td>Axo</td>\n    <td>3</td>\n  </tr>\n</table>', 'Cada fila es un `<tr>`. La primera lleva `<th>` y la segunda `<td>`.')
      ]),
      M('Misión: Mi blog', [
        C('Construye un blog con: un `<header>` con `<h1>` y un `<nav>` con 2 enlaces; un `<main>` con 2 `<article>` (cada uno con `<h2>` y `<p>`); y un `<footer>`.', '', [['!!q("header h1")', 'Un `<header>` con `<h1>`'], ['qa("header nav a").length >= 2', 'Un `<nav>` con 2 enlaces dentro del header'], ['qa("main article").length >= 2', '2 `<article>` dentro de `<main>`'], ['qa("main article").length >= 2 && qa("main article").every(a => a.querySelector("h2") && a.querySelector("p"))', 'Cada `<article>` tiene `<h2>` y `<p>`'], ['!!q("footer")', 'Un `<footer>`']], '<header>\n  <h1>Blog de Axo</h1>\n  <nav>\n    <a href="#">Inicio</a>\n    <a href="#">Sobre mí</a>\n  </nav>\n</header>\n<main>\n  <article>\n    <h2>Día 1</h2>\n    <p>Aprendí etiquetas.</p>\n  </article>\n  <article>\n    <h2>Día 2</h2>\n    <p>Hice mi primera tabla.</p>\n  </article>\n</main>\n<footer>Hecho con HTML</footer>', 'Primero arma el esqueleto (header, main, footer) y después rellena cada parte.')
      ])
    ]),
    U('Formularios', 'Campos, etiquetas, tipos de input y validación', [
      L('Formularios y campos', [
        I('Pedir datos al usuario', '`<form>` agrupa campos. `<input>` crea un campo (es vacío, sin cierre). `<label>` es el texto que lo describe.\n\nUne la `label` con su campo: el `for` de la label debe ser igual al `id` del input.', '<form>\n  <label for="nombre">Nombre:</label>\n  <input id="nombre" type="text">\n  <button>Enviar</button>\n</form>'),
        O('¿Qué etiqueta crea un campo para escribir?', ['`<input>`', '`<label>`', '`<form>`', '`<write>`'], 0, '`input` significa entrada.'),
        O('¿Cómo se conecta `<label for="email">` con su campo?', ['El input lleva `id="email"`', 'El input lleva `class="email"`', 'Poniendo la label después', 'No se pueden conectar'], 0, '`for` de la label = `id` del input. Así, al tocar el texto se activa el campo.'),
        H('Conecta la etiqueta con el campo', '<label ▢="usuario">Usuario</label>\n<input ▢="usuario" type="text">', ['for', 'id'], ['class', 'name', 'href'], 'La label usa `for` y el input usa `id`, con el mismo valor.'),
        C('Crea un `<form>` con una `<label>` "Correo" conectada a un `<input id="correo">` y un `<button>`.', '', [['!!q("form")', 'Un `<form>`'], ['!!q("form input#correo")', 'Un `<input id="correo">` dentro del form'], ['!!q("label[for=correo]")', 'Una `<label for="correo">`'], ['!!q("form button")', 'Un `<button>`']], '<form>\n  <label for="correo">Correo</label>\n  <input id="correo" type="email">\n  <button>Enviar</button>\n</form>', 'La label lleva `for="correo"` y el input `id="correo"`.')
      ]),
      L('Tipos de input', [
        I('Un input, muchos tipos', 'El atributo `type` cambia el campo:\n\n• `text`: texto\n• `email`: correo\n• `password`: oculta lo que escribes\n• `number`: solo números\n• `checkbox`: casilla sí/no\n• `radio`: elegir **una** opción de un grupo\n• `date`: fecha\n• `color`: selector de color', '<input type="password" placeholder="Contraseña">\n<input type="number" value="5">\n<label><input type="checkbox"> Acepto</label>\n<input type="color" value="#1747d1">'),
        P('Une cada tipo con su uso', [['password', 'Oculta el texto'], ['number', 'Solo números'], ['checkbox', 'Casilla sí/no'], ['email', 'Correo electrónico']], ''),
        O('Para elegir **solo una** talla (S, M o L), ¿qué tipo usas?', ['`radio`', '`checkbox`', '`text`', '`number`'], 0, 'Los `radio` con el mismo `name` permiten una sola elección.'),
        E('Escribe el tipo para una contraseña', '<input type="▢">', ['password'], 'Con `password` el texto se ve como puntitos.'),
        C('Crea un input de tipo `email` y otro de tipo `password`.', '', [['!!q("input[type=email]")', 'Un input `type="email"`'], ['!!q("input[type=password]")', 'Un input `type="password"`']], '<input type="email" placeholder="Correo">\n<input type="password" placeholder="Contraseña">', '`<input type="email">` y `<input type="password">`')
      ]),
      L('Más campos', [
        I('Textos largos, listas y botones', '• `<textarea>`: texto de varias líneas (sí tiene cierre)\n• `<select>` con `<option>`: lista desplegable\n• `<button>`: botón', '<textarea rows="3">Escribe aquí...</textarea>\n<select>\n  <option>México</option>\n  <option>Argentina</option>\n  <option>España</option>\n</select>\n<button type="submit">Enviar</button>'),
        O('Para un comentario largo, ¿qué usas?', ['`<textarea>`', '`<input type="text">`', '`<select>`', '`<option>`'], 0, '`textarea` permite varias líneas.'),
        H('Completa la lista desplegable', '<▢>\n  <▢>Rojo</option>\n  <option>Azul</option>\n</select>', ['select', 'option'], ['ul', 'li', 'input'], 'La lista es `<select>` y cada opción es `<option>`.'),
        C('Crea un `<select>` con 3 opciones: HTML, CSS y JavaScript (en ese orden).', '', [['!!q("select")', 'Un `<select>`'], ['qa("select option").length === 3', '3 `<option>`'], ['qa("option").map(o => o.textContent.trim()).join(",") === "HTML,CSS,JavaScript"', 'Opciones: HTML, CSS y JavaScript']], '<select>\n  <option>HTML</option>\n  <option>CSS</option>\n  <option>JavaScript</option>\n</select>', 'Cada `<option>` va dentro del `<select>`.')
      ]),
      L('Validación', [
        I('Que el navegador revise por ti', '• `required`: el campo es obligatorio\n• `placeholder`: texto de ejemplo en gris\n• `min` / `max`: límites para números\n• `maxlength`: máximo de caracteres\n\n`required` es un atributo **booleano**: no necesita valor.', '<form>\n  <input type="email" placeholder="tu@correo.com" required>\n  <input type="number" min="1" max="10">\n  <button>Enviar</button>\n</form>'),
        O('¿Qué atributo hace un campo **obligatorio**?', ['`required`', '`placeholder`', '`max`', '`value`'], 0, '`required` significa requerido.'),
        O('¿Qué hace `placeholder`?', ['Muestra un texto de ejemplo dentro del campo', 'Guarda el valor', 'Obliga a llenar el campo', 'Pone el campo en negrita'], 0, 'El placeholder desaparece cuando empiezas a escribir.'),
        E('Haz que la edad vaya de 1 a 120: escribe el atributo que falta', '<input type="number" min="1" ▢>', ['max="120"'], '`max` pone el límite superior.'),
        C('Crea un `<input type="text">` obligatorio con el placeholder **Tu nombre**.', '', [['!!q("input[type=text]")', 'Un input `type="text"`'], ['!!q("input[type=text]") && q("input[type=text]").required', 'Con `required`'], ['!!q("input[type=text]") && q("input[type=text]").placeholder === "Tu nombre"', 'Con `placeholder="Tu nombre"`']], '<input type="text" placeholder="Tu nombre" required>', 'Junta los tres atributos en la misma etiqueta.')
      ]),
      M('Misión: Formulario de registro', [
        C('Crea un formulario de registro con: nombre (`text`, obligatorio), correo (`email`, obligatorio), contraseña (`password`), una casilla `checkbox` para aceptar términos y un `<button>`. Cada campo con su `<label>`.', '<form>\n  \n</form>', [['!!q("form input[type=text][required]")', 'Nombre: `text` y obligatorio'], ['!!q("form input[type=email][required]")', 'Correo: `email` y obligatorio'], ['!!q("form input[type=password]")', 'Contraseña: `password`'], ['!!q("form input[type=checkbox]")', 'Una casilla `checkbox`'], ['!!q("form button")', 'Un `<button>`'], ['qa("form label").length >= 4', 'Al menos 4 `<label>`']], '<form>\n  <label for="n">Nombre</label>\n  <input id="n" type="text" required>\n  <label for="c">Correo</label>\n  <input id="c" type="email" required>\n  <label for="p">Contraseña</label>\n  <input id="p" type="password">\n  <label><input type="checkbox"> Acepto los términos</label>\n  <button>Crear cuenta</button>\n</form>', 'Una `<label>` también puede envolver al checkbox: `<label><input type="checkbox"> Acepto</label>`')
      ])
    ]),
    U('Multimedia y conexión', 'Video, audio, entidades y conectar CSS y JavaScript', [
      L('Audio y video', [
        I('Video y audio', '`<video>` y `<audio>` reproducen medios. Con el atributo `controls` aparecen los botones de reproducir, volumen y más.', '<video src="video.mp4" controls width="300"></video>\n<audio src="cancion.mp3" controls></audio>', { ver: false }),
        O('¿Qué atributo muestra los botones de reproducción?', ['`controls`', '`play`', '`buttons`', '`autoplay`'], 0, '`autoplay` reproduce automáticamente; `controls` muestra los controles.'),
        H('Completa', '<▢ src="intro.mp4" ▢></video>', ['video', 'controls'], ['audio', 'img', 'play'], 'Se abre con `<video` porque se cierra con `</video>`.'),
        O('¿Qué etiqueta usarías para un podcast?', ['`<audio>`', '`<video>`', '`<img>`', '`<sound>`'], 0, 'Un podcast es solo sonido.'),
        P('Une el atributo con lo que hace', [['controls', 'Muestra los controles'], ['autoplay', 'Reproduce solo'], ['loop', 'Repite al terminar'], ['muted', 'Empieza sin sonido']], '')
      ]),
      L('Entidades e iframes', [
        I('Caracteres especiales', 'Algunos símbolos tienen significado especial en HTML. Para mostrarlos como texto se usan **entidades**:\n\n• `&lt;` → <\n• `&gt;` → >\n• `&amp;` → &\n• `&copy;` → ©\n• `&nbsp;` → espacio que no se corta', '<p>En HTML, &lt;p&gt; crea un párrafo.</p>\n<p>&copy; 2026 Cobalto</p>'),
        O('¿Cómo muestras el signo `<` como texto?', ['`&lt;`', '`&gt;`', '`<<`', '`&menor;`'], 0, '`lt` viene de less than (menor que).'),
        P('Une la entidad con su símbolo', [['&lt;', '<'], ['&gt;', '>'], ['&amp;', '&'], ['&copy;', '©']], ''),
        I('Una página dentro de otra', '`<iframe>` incrusta otra página dentro de la tuya, por ejemplo un mapa o un video.', '<iframe src="https://example.com" width="300" height="150"></iframe>', { ver: false }),
        O('¿Qué etiqueta incrusta otra página web?', ['`<iframe>`', '`<embed-page>`', '`<frame-web>`', '`<a>`'], 0, 'iframe viene de inline frame (marco en línea).')
      ]),
      L('Conectar CSS y JavaScript', [
        I('HTML conecta todo', 'En el `<head>` enlazas tu hoja de estilos con `<link>`. Al final del `<body>` cargas JavaScript con `<script>`.\n\n`<meta name="viewport">` hace que tu página se vea bien en celulares.', '<head>\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <link rel="stylesheet" href="estilos.css">\n</head>\n<body>\n  <h1>Hola</h1>\n  <script src="app.js"></script>\n</body>', { ver: false }),
        O('¿Qué etiqueta enlaza un archivo CSS?', ['`<link rel="stylesheet" href="...">`', '`<script src="...">`', '`<css>`', '`<style src="...">`'], 0, '`link` enlaza recursos como hojas de estilo.'),
        O('¿Qué etiqueta carga JavaScript?', ['`<script>`', '`<link>`', '`<js>`', '`<code>`'], 0, '`<script src="app.js"></script>`'),
        O('¿Para qué sirve la meta `viewport`?', ['Para que la página se adapte a celulares', 'Para agregar video', 'Para cambiar la fuente', 'Para el título de la pestaña'], 0, 'Sin ella, los celulares muestran la página diminuta.'),
        H('Completa', '<link ▢="stylesheet" ▢="estilos.css">', ['rel', 'href'], ['src', 'type', 'css'], '`rel` dice qué relación tiene el archivo y `href` dónde está.')
      ]),
      M('Misión: Página de tu videojuego', [
        C('Crea la página de tu videojuego favorito con: un `<header>` con `<h1>`, una `<img>` con `alt`, una tabla con al menos 2 filas, un pie de página `<footer>` y la entidad `&copy;` en algún lugar.', '', [['!!q("header h1")', 'Un `<header>` con `<h1>`'], ['!!q("img") && (q("img").getAttribute("alt") || "").trim().length > 0', 'Una `<img>` con `alt`'], ['qa("table tr").length >= 2', 'Una tabla con 2 o más filas'], ['/&copy;/.test(src)', 'La entidad `&copy;`'], ['!!q("footer")', 'Un `<footer>`']], '<header>\n  <h1>Aventura Pixel</h1>\n</header>\n<img src="assets/axo.svg" alt="Portada del juego" width="120">\n<table>\n  <tr>\n    <th>Género</th>\n    <th>Año</th>\n  </tr>\n  <tr>\n    <td>Plataformas</td>\n    <td>2024</td>\n  </tr>\n</table>\n<footer>\n  <p>&copy; 2026 Mi página de fans</p>\n</footer>', 'Recuerda: la tabla necesita `<tr>` para cada fila.')
      ])
    ])
  ]
}));
