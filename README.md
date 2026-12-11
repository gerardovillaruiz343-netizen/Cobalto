<p align="center">
  <img src="assets/axo-3d.png" width="640" alt="Axo, el ajolote azul de Cobalto, en 3D con lentes, saludando y con corona">
</p>

<h1 align="center">Cobalto</h1>

<p align="center">Aprende <b>HTML, CSS, JavaScript, Python, Luau, Java, Kotlin, Swift, C#, C++, C, SQL, webs con Firebase y 152 APIs web</b> por niveles, escribiendo código de verdad.</p>

Cobalto es una web para aprender a programar como si fuera un juego: un camino de niveles, explicaciones cortas, ejercicios variados y retos donde escribes y ejecutas código real. Te acompaña **Axo**, un ajolote azul en 3D que te habla, te enseña y te da pistas.

## Qué incluye

- **4 cursos, 31 unidades, 160 lecciones y más de 730 ejercicios**, desde comentarios, variables y funciones hasta `()`, `{}`, `[]`, el DOM, clases, archivos, APIs del navegador, Node.js y React.
- **8 tipos de ejercicio**: explicaciones con ejemplo ejecutable, opción múltiple, completar huecos, escribir la respuesta, ordenar líneas, unir parejas, retos de código con pruebas automáticas y **terminal de Python**.
- **Python de cero a Senior**: 32 unidades en 5 niveles (Principiante, Junior, Semi-Senior, Senior y Experto). Después de lo básico: formato y Unicode, errores profesionales, closures y recursión, generadores e itertools, decoradores y context managers, POO a fondo y métodos mágicos, tipos, dataclasses, enums y `match`, biblioteca estándar, expresiones regulares, pruebas con unittest, mocks y TDD, paquetes, pip, logging y argparse, algoritmos y Big-O, estructuras de datos y grafos, asyncio e hilos, SQLite e inyección SQL, APIs y tokens, seguridad, SOLID y patrones, rendimiento, NumPy y pandas, Python por dentro, metaprogramación y un proyecto final con entrevista técnica.
- **Java, Kotlin y Swift**: cursos para apps de Android y Apple con un compilador de práctica propio que revisa tipos y muestra errores en español antes de ejecutar.
- **Luau, C, C++ y C#**: Luau con un Roblox de práctica (Explorer, eventos, jugadores, RemoteEvents, DataStores) y C/C++/C# con punteros, referencias, archivos y un ASP.NET simulado.
- **Archivos, carpetas y servidores en todos los lenguajes**: leer, escribir y modificar archivos, crear y listar carpetas, y una unidad de servidores (rutas, métodos, códigos HTTP y APIs).
- **Webs**: dónde alojar una web, HTTP/HTTPS, APIs, SQL con un motor propio, seguridad contra hackers y Firebase (Authentication, Firestore y reglas, Storage, Realtime Database y Hosting) con un simulador.
- **APIs web**: 152 APIs del navegador en 9 unidades (DOM, eventos, red, almacenamiento, multimedia, sensores, gráficos, rendimiento, seguridad e IA) con aparatos simulados para practicar.
- **Cuenta con Firebase**: entra con correo o Google y tu progreso se guarda en la nube. Si ya tenías avances, se suben solos a tu cuenta.
- **Animaciones de Axo** en la tienda: Saludar y Programar en su editor, compradas con gemas.
- **Código real**: Python corre en el navegador con Pyodide (en un worker, con protección contra bucles infinitos, `asyncio` con reloj simulado, hilos simulados, `unittest`, paquetes propios y SQLite, NumPy y pandas que se descargan solo cuando se usan), JavaScript en un worker aislado y HTML/CSS con vista previa en vivo.
- **APIs del navegador** (unidad 8 de JavaScript): qué es una API, promesas con `async`/`await`, la [API del Portapapeles](https://developer.mozilla.org/es/docs/Web/API/Clipboard_API) para copiar y pegar, `localStorage` y la voz del navegador, con retos que se califican solos.
- **JavaScript avanzado** (unidades 9 a 13): JSON y `fetch` con una API de práctica (`https://api.cobalto.test`) que funciona sin internet, `try/catch`, clases y herencia, `import`/`export`, `Map`, `Set`, fechas y temporizadores, canvas, geolocalización, notificaciones, cámara, librerías por CDN, npm, Node.js (archivos y servidores) y React con JSX y `useState`.
- **Terminal de Node.js y npm** de práctica: `npm init`, `npm install`, `npm start`, `node app.js` y más, sin instalar nada.
- **Axo IA**, un tutor que explica temas, revisa tu código (Python, JavaScript, HTML y CSS), te explica los errores y da pistas en tres niveles. También platica: entiende «¿quién eres?», «¿cómo estás?», «¿me ayudas?», te pone preguntas rápidas, adivinanzas y datos curiosos, te dice cómo vas y qué sigue, y si no entendiste te lo explica más fácil. **No hace proyectos ni da soluciones completas**: si le pides «créame una web completa», te ayuda a construirla paso a paso.
- **Voces**: Axo lee las lecciones en voz alta. Usa audios de ElevenLabs cuando existen y, si no, la voz del navegador. Su boca se mueve mientras habla.
- **Axo en 3D**, dibujado con un motor WebGL propio (sin librerías): 7 caras, 7 accesorios, animaciones, parpadeo y te sigue con la mirada. Si el dispositivo no soporta 3D, aparece la versión 2D.
- **Camino de niveles** con cofres, misiones al final de cada unidad, pruebas de unidad y opción de saltar unidades.
- **Juego**: XP, racha diaria, corazones, gemas, misiones diarias, 21 logros, tienda y accesorios para Axo.
- **Aprendizaje real**: los errores vuelven en la práctica, cada unidad tiene una guía, y hay pistas y soluciones en los retos.
- **Laboratorio**: editor y terminal de Python (`python`, `python main.py`, `ls`, `cat`…), consola de JavaScript y editor web con HTML, CSS y JS.
- **Chuleta**: todos los símbolos (`( )`, `{ }`, `[ ]`, `< >`, `#`, `=>`…) explicados en cada lenguaje.
- Sonidos generados con Web Audio, animaciones, confeti, tema oscuro y diseño adaptable a celular.

## Cómo usarla

Es un sitio estático, no necesita instalación ni servidor propio.

1. **GitHub Pages**: en el repositorio ve a *Settings → Pages*, elige la rama `main` y la carpeta `/ (root)`. Para cuentas gratuitas el repositorio debe ser público.
2. **En tu computadora**: abre una terminal en la carpeta y ejecuta `python3 -m http.server`, luego visita `http://localhost:8000`.

El progreso se guarda en el navegador y se puede descargar o cargar desde *Ajustes*.

## Configurar Firebase

1. En la consola de Firebase → Authentication activa **Correo/contraseña** y **Google**.
2. En Authentication → Configuración → Dominios autorizados agrega tu dominio de GitHub Pages.
3. En Firestore → Reglas pega el contenido de `firestore.rules`.

## Axo IA

- **Básica** (por defecto): responde al instante y sin internet. Reconoce más de 45 intenciones de conversación, recuerda el tema del que hablaban («no entendí», «otro ejemplo», «¿y en Python?»), calcula operaciones y busca en más de 120 temas propios, en las lecciones y en la chuleta; analiza tu código para encontrar errores comunes (dos puntos o paréntesis que faltan, sangría, nombres mal escritos, etiquetas sin cerrar, propiedades de CSS que no existen…) y conoce el ejercicio que estás resolviendo para darte pistas sin revelar la respuesta.
- **Avanzada** (beta, opcional en *Ajustes*): descarga una vez un modelo de IA pequeño (cerca de 1 GB) que corre en tu dispositivo con [WebLLM](https://github.com/mlc-ai/web-llm). Necesita WebGPU (Chrome o Edge recientes). Sigue las mismas reglas y recorta cualquier bloque de código largo.

## Voces de ElevenLabs para todos

Tu clave de ElevenLabs nunca debe ir dentro de la página, porque cualquiera podría verla. Por eso las voces se generan una vez y se guardan como audios en la carpeta `voces/`:

1. En GitHub ve a *Settings → Secrets and variables → Actions → New repository secret* y crea `ELEVENLABS_API_KEY` con tu clave.
2. Ve a *Actions → Voces de ElevenLabs → Run workflow* y elige cuántos caracteres gastar. El curso completo tiene unos 47,000; el plan gratis da 10,000 al mes.
3. El workflow genera los MP3, los sube al repositorio y continúa donde se quedó cada vez que lo vuelves a correr.

También puedes hacerlo en tu computadora: `ELEVENLABS_API_KEY=tu_clave node herramientas/voces.mjs --max 7000` (usa `--estimar` para ver cuánto falta y `--listar-voces` para ver tus voces).

Con el plan gratis, la API solo permite las voces predeterminadas y el uso debe ser no comercial y con atribución (ya aparece en los créditos). Con un plan de pago puedes usar voces en español latino de la biblioteca poniendo su ID en el campo *voz* del workflow.

En *Ajustes → Voz de Axo* también puedes poner tu propia clave para escuchar ElevenLabs al instante en tu navegador.

## Estructura

```
index.html
css/app.css
js/util.js           utilidades
js/sonido.js         efectos de sonido
js/mascota.js        Axo en SVG (respaldo)
js/axo3d.js          Axo en 3D con WebGL
js/ejecutor.js       Python (Pyodide), JavaScript y vista web
js/editor.js         editor con colores y terminal
js/cursos/*.js       lecciones de todos los lenguajes, Webs y APIs web
js/lenguajes*.js     compilador de práctica de Java, Kotlin y Swift
js/luau*.js          transpilador y Roblox de práctica para Luau
js/clike*.js         compilador de práctica de C, C++ y C#
js/sql.js            motor de SQL
js/firebase-sim.js   simulador de Firebase
js/apis-sim.js       aparatos simulados para el curso de APIs
js/nube.js           cuenta y progreso con Firebase
js/chuleta.js        referencia rápida
js/voz-texto.js      convierte lecciones y código en texto para leer en voz alta
js/voz.js            voz del navegador, audios y ElevenLabs
js/ia-saber.js       temas que conoce Axo IA
js/ia-charla.js      conversación de Axo IA: intenciones, retos, adivinanzas y datos
js/jsx.js            convierte JSX en JavaScript para las lecciones de React
js/ia.js             Axo IA: búsqueda, análisis de código, pistas y chat
js/app.js            camino, lecciones, misiones, tienda y perfil
js/motor-js.js       ejecuta JavaScript: API de práctica, módulos y Node.js simulado
js/workers/          workers de Python, JavaScript y la IA avanzada
herramientas/voces.mjs        generador de voces de ElevenLabs
.github/workflows/voces.yml   botón para generar voces desde GitHub
```

## Créditos

Íconos de [Lucide](https://lucide.dev), Python en el navegador con [Pyodide](https://pyodide.org), IA avanzada con [WebLLM](https://github.com/mlc-ai/web-llm), [React](https://react.dev), [canvas-confetti](https://github.com/catdad/canvas-confetti) y [Day.js](https://day.js.org) desde [jsDelivr](https://www.jsdelivr.com), y voces opcionales de [ElevenLabs](https://elevenlabs.io).
