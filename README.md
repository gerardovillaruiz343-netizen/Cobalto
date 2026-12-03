<p align="center">
  <img src="assets/axo.svg" width="160" alt="Axo, el ajolote azul de Cobalto">
</p>

<h1 align="center">Cobalto</h1>

<p align="center">Aprende <b>HTML, CSS, JavaScript y Python</b> por niveles, escribiendo código de verdad.</p>

Cobalto es una web para aprender a programar como si fuera un juego: un camino de niveles, explicaciones cortas, ejercicios variados y retos donde escribes y ejecutas código real. Te acompaña **Axo**, un ajolote azul.

## Qué incluye

- **4 cursos, 25 unidades, 123 lecciones y más de 540 ejercicios**, desde comentarios, variables y funciones hasta `()`, `{}`, `[]`, el DOM, clases y archivos.
- **8 tipos de ejercicio**: explicaciones con ejemplo ejecutable, opción múltiple, completar huecos, escribir la respuesta, ordenar líneas, unir parejas, retos de código con pruebas automáticas y **terminal de Python**.
- **Código real**: Python corre en el navegador con Pyodide (en un worker, con protección contra bucles infinitos), JavaScript en un worker aislado y HTML/CSS con vista previa en vivo.
- **Camino de niveles** con cofres, misiones al final de cada unidad, pruebas de unidad y opción de saltar unidades.
- **Juego**: XP, racha diaria, corazones, gemas, misiones diarias, 21 logros, tienda y accesorios para Axo.
- **Aprendizaje real**: los errores vuelven en la práctica, cada unidad tiene una guía, y hay pistas y soluciones en los retos.
- **Laboratorio**: editor y terminal de Python (`python`, `python main.py`, `ls`, `cat`…), consola de JavaScript y editor web con HTML, CSS y JS.
- **Chuleta**: todos los símbolos (`( )`, `{ }`, `[ ]`, `< >`, `#`, `=>`…) explicados en cada lenguaje.
- Sonidos generados con Web Audio, animaciones, confeti, tema oscuro y diseño adaptable a celular.
- Íconos de [Lucide](https://lucide.dev).

## Cómo usarla

Es un sitio estático, no necesita instalación ni servidor propio.

1. **GitHub Pages**: en el repositorio ve a *Settings → Pages*, elige la rama `main` y la carpeta `/ (root)`. Para cuentas gratuitas el repositorio debe ser público.
2. **En tu computadora**: abre una terminal en la carpeta y ejecuta `python3 -m http.server`, luego visita `http://localhost:8000`.

El progreso se guarda en el navegador y se puede descargar o cargar desde *Ajustes*.

## Estructura

```
index.html
css/app.css
js/util.js           utilidades
js/sonido.js         efectos de sonido
js/mascota.js        Axo en SVG
js/motor-js.js       ejecución de JavaScript
js/ejecutor.js       Python (Pyodide), JavaScript y vista web
js/editor.js         editor con colores y terminal
js/cursos/*.js       lecciones de HTML, CSS, JavaScript y Python
js/chuleta.js        referencia rápida
js/app.js            camino, lecciones, misiones, tienda y perfil
js/workers/          workers de Python y JavaScript
```
