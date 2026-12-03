registrarCurso('js', ({ U, L, M, I, O, H, E, R, P, C }) => ({
  nombre: 'JavaScript',
  color: '#f5b400',
  hondo: '#a87800',
  texto: '#3b2a00',
  icono: 'braces',
  lema: 'La lógica que da vida a la web',
  unidades: [
    U('Primeros pasos', 'Consola, comentarios, variables y tipos de datos', [
      L('Hola, JavaScript', [
        I('JavaScript le da vida a la web', 'HTML es la estructura, CSS el estilo y **JavaScript** el comportamiento: botones que responden, juegos, cálculos…\n\nTu primera instrucción: `console.log()` muestra un mensaje en la **consola**.', 'console.log("¡Hola, mundo!");'),
        O('¿Qué hace `console.log("Hola")`?', ['Muestra **Hola** en la consola', 'Crea un archivo llamado Hola', 'Cambia el título de la página', 'Borra la consola'], 0, 'La consola es donde los programadores ven mensajes y resultados.'),
        I('Las partes de una instrucción', '• `console.log` es una **función**: hace una tarea\n• Los paréntesis `( )` encierran lo que le das\n• Las comillas `" "` crean un **texto** (string)\n• El punto y coma `;` termina la instrucción', 'console.log("Aprendo JavaScript");\nconsole.log(5 + 3);'),
        P('Une el símbolo con su nombre', [['( )', 'Paréntesis'], ['" "', 'Comillas'], [';', 'Punto y coma'], ['.', 'Punto']], 'Estos símbolos aparecen en casi todos los programas.'),
        H('Muestra **Hola** en la consola', 'console.▢(▢Hola▢);', ['log', '"', '"'], ['print', 'write', '<'], 'Se escribe `console.log("Hola");`.'),
        O('¿Qué muestra este código?', ['`8`', '`5 + 3`', '`"8"`', 'Un error'], 0, 'Sin comillas, JavaScript calcula la suma.', 'console.log(5 + 3);'),
        C('Muestra en la consola el mensaje **Hola, soy programador**.', '', [['__salida.includes("Hola, soy programador")', 'La consola muestra: Hola, soy programador']], 'console.log("Hola, soy programador");', 'Usa `console.log("…");`')
      ]),
      L('Comentarios', [
        I('Comentarios en JavaScript', '• `//` comenta **una línea**\n• `/* … */` comenta **varias líneas**\n\nLa computadora los ignora. Úsalos para explicar tu código o para desactivarlo un momento.', '// Esto es un comentario\nconsole.log("Esto sí se ejecuta");\n/*\n  Comentario\n  de varias líneas\n*/'),
        O('¿Qué muestra este código?', ['Solo **B**', '**A** y **B**', 'Solo **A**', 'Nada'], 0, 'La línea con `//` está comentada: no se ejecuta.', '// console.log("A");\nconsole.log("B");'),
        P('Une el comentario con su lenguaje', [['// nota', 'JavaScript'], ['# nota', 'Python'], ['<!-- nota -->', 'HTML'], ['/* nota */', 'CSS y también JavaScript']], 'Cada lenguaje tiene su forma de comentar.'),
        H('Convierte en comentario la primera línea', '▢ Saludo inicial\nconsole.log("Hola");', ['//'], ['#', '<!--', '--'], 'En JavaScript, `//` comenta hasta el final de la línea.'),
        C('Este código falla porque la primera línea no es código. Conviértela en comentario.', 'Mi primer programa\nconsole.log("Funciona");', [['__salida.includes("Funciona")', 'El programa muestra "Funciona"'], ['/^\\s*(\\/\\/|\\/\\*)/.test(src)', 'La primera línea es un comentario']], '// Mi primer programa\nconsole.log("Funciona");', 'Pon `//` al inicio de la primera línea.')
      ]),
      L('Variables', [
        I('Variables: cajas con nombre', 'Una **variable** guarda un valor para usarlo después.\n\n• `let`: su valor puede cambiar\n• `const`: valor constante, no cambia\n\nEl `=` **asigna**: guarda el valor de la derecha en la variable de la izquierda.', 'let puntos = 10;\nconst nombre = "Axo";\npuntos = 20;\nconsole.log(nombre, puntos);'),
        O('¿Qué significa `=` en `let edad = 15;`?', ['Guarda 15 en la variable edad', 'Compara si edad es 15', 'Suma 15', 'Es un error'], 0, 'En programación, `=` es **asignación**. Para comparar se usa `===`.'),
        O('¿Qué pasa con este código?', ['Da error: una `const` no se puede cambiar', 'Muestra 5', 'Muestra 3', 'Muestra 8'], 0, 'Si un valor va a cambiar, usa `let`.', 'const vidas = 3;\nvidas = 5;\nconsole.log(vidas);'),
        O('¿Qué muestra?', ['`7`', '`5`', '`2`', '`57`'], 0, 'La variable se actualiza: primero vale 5 y luego 7.', 'let x = 5;\nx = 7;\nconsole.log(x);'),
        I('Nombres de variables', 'Reglas:\n• Sin espacios ni guiones: usa **camelCase** (`miEdad`)\n• No pueden empezar con número\n• Distinguen mayúsculas: `edad` y `Edad` son distintas\n• No uses palabras reservadas como `let` o `if`', 'let nombreCompleto = "Ana López";\nlet nivel2 = true;'),
        O('¿Cuál es un nombre de variable **válido**?', ['`miPuntaje`', '`mi puntaje`', '`2puntaje`', '`let`'], 0, 'camelCase: la primera palabra en minúscula y las demás con mayúscula inicial.'),
        H('Crea una constante llamada **pais**', '▢ pais ▢ "México";', ['const', '='], ['==', ':', 'variable'], 'Una constante se declara con `const` y se asigna con `=`.'),
        C('Crea una variable `nombre` con tu nombre y otra `edad` con un número. Muestra ambas con `console.log`.', '', [['typeof nombre === "string" && nombre.length > 0', '`nombre` guarda un texto'], ['typeof edad === "number"', '`edad` guarda un número (sin comillas)'], ['__salida.includes(String(nombre)) && __salida.includes(String(edad))', 'Las dos aparecen en la consola']], 'let nombre = "Ana";\nlet edad = 15;\nconsole.log(nombre);\nconsole.log(edad);', 'Declara con `let`, asigna con `=` y después usa `console.log`.')
      ]),
      L('Tipos de datos', [
        I('Tipos de datos', '• **string**: texto entre comillas `"hola"`\n• **number**: números `42` o `3.14`\n• **boolean**: `true` o `false`\n• **undefined**: una variable sin valor\n• **null**: "vacío" a propósito\n\n`typeof` te dice el tipo de un valor.', 'console.log(typeof "hola");\nconsole.log(typeof 42);\nconsole.log(typeof true);'),
        P('Une cada valor con su tipo', [['"42"', 'string'], ['42', 'number'], ['false', 'boolean'], ['undefined', 'undefined']], 'Las comillas convierten cualquier cosa en texto.'),
        O('¿Qué muestra?', ['`string`', '`number`', '`boolean`', '`text`'], 0, 'Las comillas lo convierten en texto.', 'console.log(typeof "100");'),
        O('¿Qué muestra?', ['`510`', '`15`', '`5`', 'Un error'], 0, 'Texto + número = texto unido. A eso se le llama concatenar.', 'console.log("5" + 10);'),
        E('Escribe el valor booleano para "verdadero"', 'let listo = ▢;', ['true'], 'Los booleanos son `true` y `false`, en minúsculas.'),
        C('Crea `precio` con el número `99.5`, `producto` con un texto y `disponible` con `true`.', '', [['precio === 99.5', '`precio` vale el número 99.5'], ['typeof producto === "string" && producto.length > 0', '`producto` es un texto'], ['disponible === true', '`disponible` vale `true`']], 'let precio = 99.5;\nlet producto = "Audífonos";\nlet disponible = true;', 'Los números y los booleanos van **sin** comillas.')
      ]),
      M('Misión: Ficha de jugador', [
        I('Misión: crea un personaje', 'Vas a guardar los datos de un jugador en variables, cambiar uno de ellos y mostrarlos en la consola.', 'const nombre = "Axo";\nlet nivel = 1;\nnivel = 2;\nconsole.log(nombre, nivel);'),
        C('Crea la ficha de un jugador: `const nombre` con un texto; `let nivel = 1` y después cambia `nivel` a `2`; y `let vivo = true`. Muestra `nombre`, `nivel` y `vivo` en la consola.', '', [['typeof nombre === "string" && nombre.length > 0', '`nombre` es un texto'], ['/const\\s+nombre/.test(src)', '`nombre` se declara con `const`'], ['/let\\s+nivel\\s*=\\s*1\\b/.test(src) && nivel === 2', '`nivel` empieza en 1 y termina en 2'], ['vivo === true', '`vivo` vale `true`'], ['__salida.includes(String(nombre)) && __salida.includes("2") && __salida.includes("true")', 'Los tres valores aparecen en la consola']], 'const nombre = "Axo";\nlet nivel = 1;\nnivel = 2;\nlet vivo = true;\nconsole.log(nombre, nivel, vivo);', 'Recuerda: `const` no cambia y `let` sí.')
      ])
    ]),
    U('Operadores', 'Matemáticas, textos, comparaciones y lógica', [
      L('Aritmética', [
        I('Matemáticas en JavaScript', '`+` suma, `-` resta, `*` multiplica y `/` divide.\n`%` da el **residuo** de una división.\n`**` es potencia.\n\nPrimero se hacen `*` y `/`, después `+` y `-`. Usa paréntesis `( )` para cambiar el orden.', 'console.log(10 + 5 * 2);\nconsole.log((10 + 5) * 2);\nconsole.log(10 % 3);\nconsole.log(2 ** 3);'),
        O('¿Qué muestra?', ['`20`', '`30`', '`25`', '`12`'], 0, 'Primero 5 * 2 = 10, luego 10 + 10 = 20.', 'console.log(10 + 5 * 2);'),
        O('¿Qué resultado da `17 % 5`?', ['`2`', '`3`', '`3.4`', '`12`'], 0, '17 entre 5 es 3 y sobran 2. El `%` da lo que sobra.'),
        P('Une el operador con su operación', [['*', 'Multiplicar'], ['/', 'Dividir'], ['%', 'Residuo'], ['**', 'Potencia']], ''),
        I('Atajos para actualizar', '`x += 5` es lo mismo que `x = x + 5`\n`x++` suma 1\n`x--` resta 1', 'let monedas = 10;\nmonedas += 5;\nmonedas++;\nconsole.log(monedas);'),
        O('¿Qué muestra?', ['`16`', '`15`', '`10`', '`11`'], 0, '10 + 5 = 15, y `++` suma 1 más.', 'let monedas = 10;\nmonedas += 5;\nmonedas++;\nconsole.log(monedas);'),
        C('Calcula el área de un rectángulo: crea `base = 8`, `altura = 5` y `area` igual a base por altura. Muestra `area`.', '', [['area === 40', '`area` vale 40'], ['/base\\s*\\*\\s*altura|altura\\s*\\*\\s*base/.test(src)', '`area` se calcula con `base * altura`'], ['__salida.includes("40")', 'La consola muestra el área']], 'let base = 8;\nlet altura = 5;\nlet area = base * altura;\nconsole.log(area);', 'Multiplica con `*`.')
      ]),
      L('Textos y plantillas', [
        I('Unir textos', 'Con `+` unes textos (**concatenar**). Pero es más cómodo usar **template literals**: van entre comillas invertidas `` ` `` y meten variables con `${ }`.', 'let nombre = "Axo";\nconsole.log("Hola, " + nombre + "!");\nconsole.log(`Hola, ${nombre}!`);'),
        O('¿Qué muestra?', ['`Tengo 15 años`', '`Tengo ${edad} años`', '`Tengo edad años`', 'Un error'], 0, 'Dentro de comillas invertidas, `${edad}` se reemplaza por su valor.', 'let edad = 15;\nconsole.log(`Tengo ${edad} años`);'),
        H('Usa una plantilla', 'let nivel = 3;\nconsole.log(▢Nivel ▢nivel}▢);', ['`', '${', '`'], ['"', '{', '$('], 'Comillas invertidas al inicio y al final, y `${…}` para la variable.'),
        I('Propiedades y métodos de textos', '• `.length`: cuántos caracteres tiene\n• `.toUpperCase()`: a mayúsculas\n• `.toLowerCase()`: a minúsculas\n• `.includes("x")`: ¿contiene "x"?', 'let palabra = "cobalto";\nconsole.log(palabra.length);\nconsole.log(palabra.toUpperCase());\nconsole.log(palabra.includes("alto"));'),
        O('¿Qué muestra?', ['`4`', '`5`', '`3`', '`hola`'], 0, '`length` cuenta las letras: h, o, l, a.', 'console.log("hola".length);'),
        C('Crea `usuario = "axo"` y muestra con un template literal: **Bienvenido, AXO** (usa `toUpperCase()`).', '', [['__salida.includes("Bienvenido, AXO")', 'La consola muestra: Bienvenido, AXO'], ['/`/.test(src) && /\\$\\{/.test(src)', 'Usas un template literal con `${ }`'], ['/toUpperCase\\(\\)/.test(src)', 'Usas `toUpperCase()`']], 'let usuario = "axo";\nconsole.log(`Bienvenido, ${usuario.toUpperCase()}`);', 'Dentro de `${ }` puedes llamar métodos: `${usuario.toUpperCase()}`.')
      ]),
      L('Comparaciones', [
        I('Comparar valores', 'Las comparaciones dan `true` o `false`:\n\n• `===` igual (valor **y** tipo)\n• `!==` diferente\n• `>` y `<` mayor y menor\n• `>=` y `<=` mayor o igual, menor o igual\n\nEvita `==`: compara sin revisar el tipo y causa sorpresas.', 'console.log(5 === 5);\nconsole.log(5 === "5");\nconsole.log(3 > 7);'),
        O('¿Qué muestra?', ['`false`', '`true`', '`5`', 'Un error'], 0, '`===` revisa también el tipo: un número no es igual a un texto.', 'console.log(5 === "5");'),
        P('Une el símbolo con su significado', [['=', 'Asignar'], ['===', 'Igual estricto'], ['!==', 'Diferente'], ['>=', 'Mayor o igual']], 'Un solo `=` guarda; tres `===` comparan.'),
        O('¿Qué muestra `console.log(10 >= 10)`?', ['`true`', '`false`', '`10`', '`undefined`'], 0, '10 es igual a 10, así que "mayor o igual" se cumple.'),
        C('Crea `edad = 18` y `esMayor` con el resultado de comparar si `edad` es mayor o igual a 18. Muestra `esMayor`.', '', [['esMayor === true', '`esMayor` vale `true`'], ['/edad\\s*>=\\s*18/.test(src)', 'Usas `edad >= 18`'], ['__salida.includes("true")', 'La consola muestra `true`']], 'let edad = 18;\nlet esMayor = edad >= 18;\nconsole.log(esMayor);', 'Una comparación se puede guardar en una variable.')
      ]),
      L('Lógica: && || !', [
        I('Combinar condiciones', '• `&&` (Y): verdadero si **ambas** lo son\n• `||` (O): verdadero si **al menos una** lo es\n• `!` (NO): invierte el valor', 'let tieneBoleto = true;\nlet esVip = false;\nconsole.log(tieneBoleto && esVip);\nconsole.log(tieneBoleto || esVip);\nconsole.log(!esVip);'),
        O('¿Qué muestra `console.log(true && false)`?', ['`false`', '`true`', '`null`', 'Un error'], 0, 'Con `&&` las dos partes deben ser verdaderas.'),
        O('¿Qué muestra `console.log(false || true)`?', ['`true`', '`false`', '`undefined`', 'Un error'], 0, 'Con `||` basta con que una sea verdadera.'),
        O('¿Qué muestra `console.log(!true)`?', ['`false`', '`true`', '`!true`', 'Un error'], 0, '`!` invierte: lo verdadero se vuelve falso.'),
        P('Une el operador con su nombre', [['&&', 'Y'], ['||', 'O'], ['!', 'NO']], ''),
        C('Puedes entrar si tienes `boleto` **y** tu `edad` es mayor o igual a 12. Crea `boleto = true`, `edad = 14` y `puedeEntrar` usando `&&`.', '', [['puedeEntrar === true', '`puedeEntrar` vale `true`'], ['/&&/.test(src)', 'Usas `&&`'], ['/edad\\s*>=\\s*12/.test(src)', 'Compruebas `edad >= 12`']], 'let boleto = true;\nlet edad = 14;\nlet puedeEntrar = boleto && edad >= 12;\nconsole.log(puedeEntrar);', '`boleto && edad >= 12`')
      ]),
      M('Misión: Calculadora de propinas', [
        C('Crea `cuenta = 450` y `porcentaje = 15`. Calcula `propina` (cuenta × porcentaje ÷ 100) y `total` (cuenta + propina). Muestra exactamente: **Total: 517.5**', '', [['propina === 67.5', '`propina` vale 67.5'], ['total === 517.5', '`total` vale 517.5'], ['__salida.includes("Total: 517.5")', 'La consola muestra: Total: 517.5']], 'let cuenta = 450;\nlet porcentaje = 15;\nlet propina = cuenta * porcentaje / 100;\nlet total = cuenta + propina;\nconsole.log(`Total: ${total}`);', 'Haz el cálculo paso a paso, una variable por línea.')
      ])
    ]),
    U('Condicionales', 'if, else, else if, ternario y switch', [
      L('if y else', [
        I('Tomar decisiones', '`if` ejecuta un bloque **solo si** la condición es verdadera. `else` es el plan B.\n\n• La condición va entre paréntesis `( )`\n• El bloque de código va entre llaves `{ }`', 'let hora = 20;\nif (hora < 12) {\n  console.log("Buenos días");\n} else {\n  console.log("Buenas noches");\n}'),
        O('¿Qué muestra?', ['`Buenas noches`', '`Buenos días`', 'Las dos', 'Nada'], 0, '20 no es menor que 12, así que se ejecuta el `else`.', 'let hora = 20;\nif (hora < 12) {\n  console.log("Buenos días");\n} else {\n  console.log("Buenas noches");\n}'),
        P('Une el símbolo con su uso en un `if`', [['( )', 'Encierran la condición'], ['{ }', 'Encierran el bloque de código'], ['else', 'El plan B']], ''),
        H('Completa el `if`', 'let vidas = 0;\n▢ (vidas === 0) ▢\n  console.log("Game over");\n}', ['if', '{'], ['when', '(', 'then'], 'Estructura: `if (condición) { … }`'),
        R('Ordena el código', ['if (puntos > 100) {', '  console.log("¡Ganaste!");', '} else {', '  console.log("Sigue intentando");', '}'], 'Primero el `if` con su bloque, luego el `else` con el suyo.'),
        C('Crea `temperatura = 32`. Si es mayor a 30, muestra **Hace calor**; si no, **Está fresco**.', '', [['__salida.includes("Hace calor") && !__salida.includes("Está fresco")', 'Con 32 la consola muestra solo "Hace calor"'], ['/if\\s*\\(/.test(src) && /else/.test(src)', 'Usas `if` y `else`']], 'let temperatura = 32;\nif (temperatura > 30) {\n  console.log("Hace calor");\n} else {\n  console.log("Está fresco");\n}', 'Condición: `temperatura > 30`')
      ]),
      L('else if', [
        I('Varias opciones', 'Con `else if` revisas condiciones en orden. Se ejecuta **solo el primer** bloque verdadero.', 'let nota = 85;\nif (nota >= 90) {\n  console.log("Excelente");\n} else if (nota >= 70) {\n  console.log("Aprobado");\n} else {\n  console.log("Reprobado");\n}'),
        O('¿Qué muestra con `nota = 85`?', ['`Aprobado`', '`Excelente`', '`Reprobado`', '`Aprobado` y `Reprobado`'], 0, '85 no llega a 90, pero sí es mayor o igual a 70.', 'let nota = 85;\nif (nota >= 90) {\n  console.log("Excelente");\n} else if (nota >= 70) {\n  console.log("Aprobado");\n} else {\n  console.log("Reprobado");\n}'),
        O('¿Qué muestra?', ['`B`', '`A`', '`A` y `B`', '`C`'], 0, '5 no es mayor que 10, pero sí que 3. Ahí se detiene.', 'let x = 5;\nif (x > 10) {\n  console.log("A");\n} else if (x > 3) {\n  console.log("B");\n} else {\n  console.log("C");\n}'),
        C('Crea `velocidad = 75`. Si es mayor a 100 muestra **Multa**; si es mayor a 60, **Cuidado**; si no, **Bien**.', '', [['__salida.trim() === "Cuidado"', 'Con 75 la consola muestra solo "Cuidado"'], ['/else\\s+if/.test(src)', 'Usas `else if`']], 'let velocidad = 75;\nif (velocidad > 100) {\n  console.log("Multa");\n} else if (velocidad > 60) {\n  console.log("Cuidado");\n} else {\n  console.log("Bien");\n}', 'Revisa primero la condición más grande.')
      ]),
      L('Operador ternario', [
        I('El if en una línea', '`condición ? siEsVerdad : siEsFalso`\n\nEs útil para elegir entre dos valores.', 'let edad = 16;\nlet tipo = edad >= 18 ? "adulto" : "joven";\nconsole.log(tipo);'),
        O('¿Qué muestra?', ['`joven`', '`adulto`', '`16`', '`true`'], 0, '16 no es mayor o igual a 18, así que toma el valor después de `:`.', 'let edad = 16;\nlet tipo = edad >= 18 ? "adulto" : "joven";\nconsole.log(tipo);'),
        H('Completa el ternario', 'let mensaje = puntos > 50 ▢ "Ganas" ▢ "Pierdes";', ['?', ':'], [';', '=', '!'], '`?` separa la condición y `:` separa las dos opciones.'),
        C('Usa un ternario: con `saldo = -20`, `estado` debe valer **negativo** si `saldo` es menor que 0 y **positivo** si no. Muestra `estado`.', '', [['estado === "negativo"', '`estado` vale "negativo"'], ['/\\?[^:]+:/.test(src)', 'Usas el operador ternario `? :`']], 'let saldo = -20;\nlet estado = saldo < 0 ? "negativo" : "positivo";\nconsole.log(estado);', '`condición ? "negativo" : "positivo"`')
      ]),
      L('switch', [
        I('switch: muchos casos', '`switch` compara un valor contra varios `case`. `break` detiene el bloque (¡no lo olvides!). `default` es para cuando nada coincide.', 'let dia = "sab";\nswitch (dia) {\n  case "sab":\n  case "dom":\n    console.log("Fin de semana");\n    break;\n  default:\n    console.log("Entre semana");\n}'),
        O('¿Para qué sirve `break` en un `switch`?', ['Para salir del switch y no seguir con los demás casos', 'Para romper el programa', 'Para repetir el caso', 'Para empezar de nuevo'], 0, 'Sin `break`, el código sigue ejecutando los casos de abajo.'),
        O('¿Qué muestra?', ['`Verde`', '`Rojo`', '`Desconocido`', '`Verde` y `Desconocido`'], 0, 'Coincide con "verde" y el `break` detiene el switch.', 'let luz = "verde";\nswitch (luz) {\n  case "rojo":\n    console.log("Rojo");\n    break;\n  case "verde":\n    console.log("Verde");\n    break;\n  default:\n    console.log("Desconocido");\n}'),
        C('Con `switch`, según `opcion = 2` muestra: 1 → **Jugar**, 2 → **Opciones**, cualquier otro → **Salir**.', 'let opcion = 2;\n', [['__salida.trim() === "Opciones"', 'Con 2 la consola muestra solo "Opciones"'], ['/switch\\s*\\(/.test(src) && /break/.test(src)', 'Usas `switch` con `break`']], 'let opcion = 2;\nswitch (opcion) {\n  case 1:\n    console.log("Jugar");\n    break;\n  case 2:\n    console.log("Opciones");\n    break;\n  default:\n    console.log("Salir");\n}', 'Cada `case` termina con `break;`.')
      ]),
      M('Misión: Calificaciones', [
        C('Crea `calificacion = 92`. Muestra la letra: 90 o más → **A**, 80 o más → **B**, 70 o más → **C**, menos → **F**. Después, con un ternario crea `aprobado` (`true` si la calificación es 70 o más).', '', [['__logs[0] === "A"', 'Con 92 la consola muestra primero la letra A'], ['/else\\s+if/.test(src)', 'Usas `else if`'], ['aprobado === true', '`aprobado` vale `true`'], ['/\\?[^:]+:/.test(src)', '`aprobado` usa un ternario']], 'let calificacion = 92;\nif (calificacion >= 90) {\n  console.log("A");\n} else if (calificacion >= 80) {\n  console.log("B");\n} else if (calificacion >= 70) {\n  console.log("C");\n} else {\n  console.log("F");\n}\nlet aprobado = calificacion >= 70 ? true : false;\nconsole.log(aprobado);', 'Ordena las condiciones de mayor a menor.')
      ])
    ]),
    U('Funciones', 'Crear funciones, parámetros, return y flechas', [
      L('Crear funciones', [
        I('Funciones: recetas reutilizables', 'Una **función** agrupa código para usarlo cuando quieras.\n\n• `function` + nombre + paréntesis `( )` + llaves `{ }`\n• Para ejecutarla, la **llamas**: `nombre()`', 'function saludar() {\n  console.log("¡Hola!");\n}\n\nsaludar();\nsaludar();'),
        O('¿Cuántas veces se muestra **¡Hola!**?', ['2', '1', '0', '3'], 0, 'La función se llama dos veces.', 'function saludar() {\n  console.log("¡Hola!");\n}\n\nsaludar();\nsaludar();'),
        O('¿Qué pasa si defines una función pero **nunca** la llamas?', ['Su código no se ejecuta', 'Se ejecuta una vez', 'Da un error', 'Se ejecuta sin parar'], 0, 'Definir es escribir la receta; llamar es cocinarla.'),
        H('Completa la función y llámala', '▢ bailar▢ {\n  console.log("💃");\n}\nbailar▢;', ['function', '()', '()'], ['func', '{}', '[]'], 'Se declara con `function nombre() { }` y se llama con `nombre();`.'),
        R('Ordena: primero define la función y al final llámala', ['function despedir() {', '  console.log("Adiós");', '}', 'despedir();'], 'Definir y después llamar.'),
        C('Crea una función `animar` que muestre **¡Tú puedes!** y llámala 3 veces.', '', [['typeof animar === "function"', 'Existe la función `animar`'], ['(__salida.match(/¡Tú puedes!/g) || []).length === 3', '"¡Tú puedes!" aparece 3 veces']], 'function animar() {\n  console.log("¡Tú puedes!");\n}\nanimar();\nanimar();\nanimar();', 'Define una vez, llama tres veces.')
      ]),
      L('Parámetros', [
        I('Parámetros: datos de entrada', 'Los **parámetros** son variables que la función recibe entre paréntesis. Al llamarla le pasas **argumentos**.', 'function saludar(nombre) {\n  console.log("Hola, " + nombre);\n}\n\nsaludar("Ana");\nsaludar("Luis");'),
        O('En `saludar("Ana")`, ¿qué es `"Ana"`?', ['Un argumento', 'El nombre de la función', 'Una llave', 'Un comentario'], 0, 'El argumento es el valor que le pasas al parámetro.'),
        O('¿Qué muestra?', ['`7`', '`34`', '`a + b`', 'Un error'], 0, '`a` vale 3 y `b` vale 4.', 'function sumar(a, b) {\n  console.log(a + b);\n}\nsumar(3, 4);'),
        H('Completa para que se muestre **jajaja**', 'function repetir(▢, veces) {\n  console.log(texto.repeat(veces));\n}\nrepetir("ja", ▢);', ['texto', '3'], ['"texto"', 'veces', '2'], 'El primer parámetro se llama `texto`, y "ja" repetido 3 veces es "jajaja".'),
        C('Crea `function presentar(nombre, edad)` que muestre **Soy NOMBRE y tengo EDAD años**. Llámala con "Axo" y 3.', '', [['typeof presentar === "function" && presentar.length === 2', '`presentar` tiene 2 parámetros'], ['__salida.includes("Soy Axo y tengo 3 años")', 'La consola muestra: Soy Axo y tengo 3 años']], 'function presentar(nombre, edad) {\n  console.log(`Soy ${nombre} y tengo ${edad} años`);\n}\npresentar("Axo", 3);', 'Usa un template literal con `${nombre}` y `${edad}`.')
      ]),
      L('return', [
        I('return: la función responde', '`return` **devuelve** un valor a quien llamó la función. Así puedes guardarlo en una variable. Después de `return`, la función termina.', 'function doble(n) {\n  return n * 2;\n}\n\nlet resultado = doble(21);\nconsole.log(resultado);'),
        O('¿Qué muestra?', ['`42`', '`21`', '`undefined`', '`n * 2`'], 0, '`doble(21)` devuelve 42.', 'function doble(n) {\n  return n * 2;\n}\n\nlet resultado = doble(21);\nconsole.log(resultado);'),
        O('¿Cuál es la diferencia entre `console.log` y `return`?', ['`return` devuelve un valor para usarlo; `console.log` solo lo muestra', 'Son iguales', '`console.log` es más rápido', '`return` muestra en la pantalla'], 0, 'Con `return`, el resultado puede seguir usándose en tu programa.'),
        O('¿Qué muestra?', ['`undefined`', '`10`', '`5`', 'Un error'], 0, 'La función no tiene `return`, así que devuelve `undefined`.', 'function f(x) {\n  x * 2;\n}\nconsole.log(f(5));'),
        C('Crea `function areaCirculo(r)` que **devuelva** `3.14 * r * r`.', '', [['typeof areaCirculo === "function"', 'Existe `areaCirculo`'], ['Math.abs(areaCirculo(2) - 12.56) < 0.001', '`areaCirculo(2)` devuelve 12.56'], ['Math.abs(areaCirculo(10) - 314) < 0.001', '`areaCirculo(10)` devuelve 314']], 'function areaCirculo(r) {\n  return 3.14 * r * r;\n}', 'Usa `return`, no `console.log`.')
      ]),
      L('Funciones flecha', [
        I('Funciones flecha =>', 'Una forma corta de escribir funciones:\n\n`const nombre = (parámetros) => { … }`\n\nSi solo devuelve una expresión, puedes quitar las llaves y el `return`.', 'const triple = (n) => n * 3;\nconst saludar = nombre => `Hola, ${nombre}`;\n\nconsole.log(triple(4));\nconsole.log(saludar("Axo"));'),
        O('¿Qué devuelve `triple(4)`?', ['`12`', '`7`', '`43`', '`4`'], 0, '4 × 3 = 12.', 'const triple = (n) => n * 3;'),
        O('¿Cuál equivale a `function cuadrado(x) { return x * x; }`?', ['`const cuadrado = x => x * x;`', '`const cuadrado = x -> x * x;`', '`cuadrado => (x * x);`', '`const cuadrado = (x) { x * x };`'], 0, 'La flecha es `=>`, no `->`.'),
        H('Completa la flecha', 'const sumar = (a, b) ▢ a ▢ b;', ['=>', '+'], ['->', '==', '='], '`=>` separa los parámetros del resultado.'),
        C('Crea `const esPar = n => …` que devuelva `true` si el número es par (usa `%`).', '', [['typeof esPar === "function"', 'Existe `esPar`'], ['esPar(4) === true && esPar(7) === false && esPar(0) === true', '`esPar(4)` es `true` y `esPar(7)` es `false`'], ['/=>/.test(src)', 'Usas una función flecha']], 'const esPar = n => n % 2 === 0;', 'Un número es par si `n % 2 === 0`.')
      ]),
      M('Misión: Caja de herramientas', [
        C('Crea 3 funciones: `mayor(a, b)` que devuelva el número mayor; `saludo(nombre)` que devuelva **Hola, NOMBRE!**; y `const celsiusAF = c => …` que devuelva `c * 9 / 5 + 32`.', '', [['mayor(3, 9) === 9 && mayor(10, 2) === 10', '`mayor` devuelve el número mayor'], ['saludo("Ana") === "Hola, Ana!"', '`saludo("Ana")` devuelve "Hola, Ana!"'], ['celsiusAF(0) === 32 && celsiusAF(100) === 212', '`celsiusAF` convierte bien'], ['/const\\s+celsiusAF\\s*=/.test(src) && /=>/.test(src)', '`celsiusAF` es una función flecha']], 'function mayor(a, b) {\n  return a > b ? a : b;\n}\nfunction saludo(nombre) {\n  return `Hola, ${nombre}!`;\n}\nconst celsiusAF = c => c * 9 / 5 + 32;', 'Haz una función a la vez y pruébala con `console.log`.')
      ])
    ]),
    U('Arreglos', 'Listas, índices, métodos y bucles for', [
      L('Crear arreglos', [
        I('Arreglos: listas con corchetes', 'Un **arreglo** guarda varios valores en orden, entre corchetes `[ ]` y separados por comas.\n\nCada valor tiene un **índice** que empieza en **0**.', 'let frutas = ["mango", "fresa", "kiwi"];\nconsole.log(frutas[0]);\nconsole.log(frutas[2]);\nconsole.log(frutas.length);'),
        O('¿Qué devuelve `frutas[1]`?', ['`fresa`', '`mango`', '`kiwi`', '`undefined`'], 0, 'El índice 0 es "mango" y el 1 es "fresa".', 'let frutas = ["mango", "fresa", "kiwi"];'),
        P('Une el símbolo con su uso en JavaScript', [['[ ]', 'Arreglos e índices'], ['{ }', 'Bloques de código y objetos'], ['( )', 'Llamar funciones y escribir condiciones']], 'Tres pares de símbolos, tres trabajos distintos.'),
        O('¿Qué muestra?', ['`3`', '`2`', '`4`', '`undefined`'], 0, '`.length` cuenta los elementos.', 'let n = [10, 20, 30];\nconsole.log(n.length);'),
        I('Cambiar un elemento', 'Asigna por índice. El **último** elemento está en `length - 1`.', 'let colores = ["rojo", "verde"];\ncolores[1] = "azul";\nconsole.log(colores);\nconsole.log(colores[colores.length - 1]);'),
        E('Accede al primer elemento', 'let notas = [9, 8, 10];\nconsole.log(notas▢);', ['[0]'], 'El primer índice siempre es 0.'),
        C('Crea `juegos` con 3 títulos y muestra el **último** usando `length`.', '', [['Array.isArray(juegos) && juegos.length === 3', '`juegos` tiene 3 elementos'], ['__salida.includes(String(juegos[2]))', 'La consola muestra el último'], ['/length\\s*-\\s*1/.test(src)', 'Usas `juegos.length - 1`']], 'let juegos = ["Ajedrez", "Damas", "Dominó"];\nconsole.log(juegos[juegos.length - 1]);', '`juegos[juegos.length - 1]`')
      ]),
      L('Métodos de arreglos', [
        I('Agregar, quitar, buscar', '• `push(x)`: agrega al final\n• `pop()`: quita el último\n• `unshift(x)` y `shift()`: agregan o quitan al inicio\n• `includes(x)`: ¿está?\n• `indexOf(x)`: ¿en qué índice? (−1 si no está)', 'let mochila = ["mapa"];\nmochila.push("espada");\nmochila.push("poción");\nmochila.pop();\nconsole.log(mochila);\nconsole.log(mochila.includes("mapa"));'),
        O('¿Qué queda en `mochila` al final?', ['`["mapa", "espada"]`', '`["mapa", "espada", "poción"]`', '`["mapa"]`', '`["espada", "poción"]`'], 0, '`pop()` quitó "poción", el último.', 'let mochila = ["mapa"];\nmochila.push("espada");\nmochila.push("poción");\nmochila.pop();'),
        P('Une el método con su acción', [['push', 'Agrega al final'], ['pop', 'Quita el último'], ['includes', '¿Contiene?'], ['indexOf', '¿En qué posición está?']], ''),
        O('¿Qué muestra?', ['`-1`', '`0`', '`undefined`', '`false`'], 0, 'Si no lo encuentra, `indexOf` devuelve −1.', 'let a = ["x", "y"];\nconsole.log(a.indexOf("z"));'),
        C('Empieza con `let tareas = []`. Agrega "estudiar" y "jugar" con `push`. Luego quita la última con `pop`.', 'let tareas = [];\n', [['Array.isArray(tareas) && tareas.length === 1 && tareas[0] === "estudiar"', '`tareas` queda como ["estudiar"]'], ['(src.match(/push\\(/g) || []).length >= 2', 'Usas `push` dos veces'], ['/pop\\(\\)/.test(src)', 'Usas `pop()`']], 'let tareas = [];\ntareas.push("estudiar");\ntareas.push("jugar");\ntareas.pop();', 'Después de los dos `push` hay 2 elementos; `pop` quita el último.')
      ]),
      L('Bucles for', [
        I('Repetir con for', '`for (inicio; condición; paso) { … }`\n\n1. **inicio**: `let i = 0`\n2. **condición**: repite mientras `i < 5`\n3. **paso**: `i++` al final de cada vuelta', 'for (let i = 0; i < 5; i++) {\n  console.log("Vuelta " + i);\n}'),
        O('¿Cuántas veces se repite `for (let i = 0; i < 5; i++)`?', ['5', '4', '6', 'Infinitas'], 0, '`i` toma los valores 0, 1, 2, 3 y 4.'),
        I('for...of: recorrer arreglos', 'Para recorrer cada elemento de un arreglo, `for...of` es lo más cómodo.', 'let amigos = ["Ana", "Leo", "Mía"];\nfor (let amigo of amigos) {\n  console.log("Hola, " + amigo);\n}'),
        H('Completa para mostrar 1, 2 y 3', '▢ (let i = 1; i ▢ 3; i++) {\n  console.log(i);\n}', ['for', '<='], ['while', '<', '=>'], 'Con `i <= 3` también se incluye el 3.'),
        O('¿Qué muestra?', ['`6`', '`3`', '`123`', '`0`'], 0, 'Suma 1 + 2 + 3.', 'let total = 0;\nfor (let n of [1, 2, 3]) {\n  total += n;\n}\nconsole.log(total);'),
        C('Usa un `for` para mostrar los números del **1 al 10**, uno por línea.', '', [['__logs.join(",") === "1,2,3,4,5,6,7,8,9,10"', 'La consola muestra del 1 al 10'], ['/for\\s*\\(/.test(src)', 'Usas un `for`']], 'for (let i = 1; i <= 10; i++) {\n  console.log(i);\n}', 'Empieza en 1 y repite mientras `i <= 10`.')
      ]),
      L('map y filter', [
        I('Transformar y filtrar', '• `map`: crea un arreglo nuevo **transformando** cada elemento\n• `filter`: crea un arreglo nuevo solo con los que **cumplen** una condición\n\nAmbos reciben una función.', 'let nums = [1, 2, 3, 4];\nlet dobles = nums.map(n => n * 2);\nlet pares = nums.filter(n => n % 2 === 0);\nconsole.log(dobles);\nconsole.log(pares);'),
        O('¿Qué devuelve `[1, 2, 3].map(n => n + 1)`?', ['`[2, 3, 4]`', '`[1, 2, 3, 1]`', '`6`', '`[2]`'], 0, '`map` le suma 1 a cada elemento.'),
        O('¿Qué devuelve `[5, 12, 8, 20].filter(n => n > 10)`?', ['`[12, 20]`', '`[5, 8]`', '`[true, false]`', '`2`'], 0, 'Solo quedan los mayores que 10.'),
        C('Con `precios = [100, 250, 80, 400]` crea `caros` (con `filter`: mayores a 150) y `conIva` (con `map`: cada precio × 1.16).', 'let precios = [100, 250, 80, 400];\n', [['JSON.stringify(caros) === "[250,400]"', '`caros` es [250, 400]'], ['Array.isArray(conIva) && conIva.length === 4 && Math.abs(conIva[0] - 116) < 0.001', '`conIva[0]` vale 116'], ['/filter\\(/.test(src) && /map\\(/.test(src)', 'Usas `filter` y `map`']], 'let precios = [100, 250, 80, 400];\nlet caros = precios.filter(p => p > 150);\nlet conIva = precios.map(p => p * 1.16);\nconsole.log(caros, conIva);', '`precios.filter(p => p > 150)`')
      ]),
      M('Misión: Lista de compras', [
        C('Crea `lista = ["pan", "leche"]`. Agrega "huevos" y "fruta" con `push`. Usa `for...of` para mostrar cada elemento con un guion, por ejemplo **- pan**. Al final muestra **Total: 4**.', '', [['JSON.stringify(lista) === \'["pan","leche","huevos","fruta"]\'', '`lista` tiene los 4 productos en orden'], ['__logs.slice(0, 4).join("|") === "- pan|- leche|- huevos|- fruta"', 'Cada producto aparece como "- producto"'], ['__logs[__logs.length - 1] === "Total: 4"', 'Al final aparece: Total: 4'], ['/for\\s*\\(\\s*(let|const)\\s+\\w+\\s+of\\s/.test(src)', 'Usas `for...of`']], 'let lista = ["pan", "leche"];\nlista.push("huevos");\nlista.push("fruta");\nfor (const item of lista) {\n  console.log("- " + item);\n}\nconsole.log("Total: " + lista.length);', '`"Total: " + lista.length`')
      ])
    ]),
    U('Objetos y bucles', 'Objetos, métodos, while y listas de objetos', [
      L('Objetos', [
        I('Objetos: datos con etiquetas', 'Un **objeto** agrupa datos en pares `clave: valor`, entre llaves `{ }`.\n\nAccedes con punto (`obj.clave`) o con corchetes (`obj["clave"]`).', 'let gato = {\n  nombre: "Michi",\n  edad: 3,\n  color: "gris"\n};\nconsole.log(gato.nombre);\nconsole.log(gato["edad"]);'),
        O('¿Qué devuelve `gato.color`?', ['`gris`', '`color`', '`3`', '`undefined`'], 0, 'La clave `color` guarda "gris".', 'let gato = { nombre: "Michi", edad: 3, color: "gris" };'),
        H('Completa el objeto', 'let auto ▢ ▢\n  marca▢ "Mazda",\n  anio: 2024\n};', ['=', '{', ':'], ['[', '(', '=='], 'Se asigna con `=`, se abre con `{` y cada clave lleva `:`.'),
        I('Agregar y modificar', 'Puedes agregar o cambiar propiedades después de crear el objeto.', 'let jugador = { nombre: "Axo", nivel: 1 };\njugador.nivel = 2;\njugador.vidas = 3;\nconsole.log(jugador);'),
        O('¿Qué muestra?', ['`undefined`', '`null`', 'Un error', '`0`'], 0, 'Leer una propiedad que no existe da `undefined`.', 'let p = { x: 1 };\nconsole.log(p.y);'),
        C('Crea `libro` con `titulo` (texto), `paginas` (número) y `leido` (en `false`). Luego cambia `leido` a `true`.', '', [['typeof libro === "object" && typeof libro.titulo === "string"', '`libro.titulo` es un texto'], ['typeof libro.paginas === "number"', '`libro.paginas` es un número'], ['libro.leido === true', '`libro.leido` termina en `true`'], ['/leido\\s*=\\s*true/.test(src)', 'Cambias `leido` después de crear el objeto']], 'let libro = {\n  titulo: "El principito",\n  paginas: 96,\n  leido: false\n};\nlibro.leido = true;', '`libro.leido = true;` después de cerrar las llaves.')
      ]),
      L('Métodos y recorridos', [
        I('Funciones dentro de objetos', 'Una función dentro de un objeto se llama **método**. Con `this`, el método accede a su propio objeto.\n\n`Object.keys(obj)` devuelve un arreglo con las claves.', 'let perro = {\n  nombre: "Rex",\n  ladrar() {\n    console.log(this.nombre + ": ¡Guau!");\n  }\n};\nperro.ladrar();\nconsole.log(Object.keys(perro));'),
        O('Dentro de un método, ¿qué es `this`?', ['El objeto que contiene el método', 'La página web', 'El último valor creado', 'Un error'], 0, '`this.nombre` es el nombre de ese mismo objeto.'),
        O('¿Qué devuelve `Object.keys({ a: 1, b: 2 })`?', ['`["a", "b"]`', '`[1, 2]`', '`2`', '`{ a, b }`'], 0, 'keys significa claves.'),
        C('Crea `contador` con `valor: 0` y un método `sumar()` que aumente `this.valor` en 1. Llama `sumar()` 3 veces.', '', [['typeof contador === "object" && typeof contador.sumar === "function"', '`contador` tiene el método `sumar`'], ['contador.valor === 3', '`contador.valor` termina en 3'], ['/this\\.valor/.test(src)', 'Usas `this.valor`']], 'let contador = {\n  valor: 0,\n  sumar() {\n    this.valor++;\n  }\n};\ncontador.sumar();\ncontador.sumar();\ncontador.sumar();', 'Dentro del método: `this.valor++;`')
      ]),
      L('while y break', [
        I('while: repetir mientras…', '`while (condición) { … }` repite **mientras** la condición sea verdadera. ¡Asegúrate de que algún día sea falsa o tendrás un bucle infinito!\n\n`break` sale del bucle y `continue` salta a la siguiente vuelta.', 'let energia = 3;\nwhile (energia > 0) {\n  console.log("Energía: " + energia);\n  energia--;\n}\nconsole.log("¡A descansar!");'),
        O('¿Cuántas veces aparece "Energía"?', ['3', '2', '4', 'Infinitas'], 0, 'energia vale 3, 2 y 1; con 0 se detiene.', 'let energia = 3;\nwhile (energia > 0) {\n  console.log("Energía: " + energia);\n  energia--;\n}'),
        O('¿Qué pasa con `while (true) { }` sin `break`?', ['Un bucle infinito: nunca termina', 'Se ejecuta una vez', 'Da error de inmediato', 'No se ejecuta'], 0, 'La condición nunca se vuelve falsa.'),
        O('¿Qué muestra este código?', ['1 y 2', '1, 2 y 3', '1, 2, 3, 4 y 5', 'Solo 3'], 0, 'Al llegar a 3, `break` sale del bucle antes de mostrarlo.', 'for (let i = 1; i <= 5; i++) {\n  if (i === 3) break;\n  console.log(i);\n}'),
        C('Empieza con `n = 1` y usa `while` para duplicarlo (`n = n * 2`) mientras sea menor que 100. Muestra `n` al final (debe ser 128).', 'let n = 1;\n', [['n === 128', '`n` termina en 128'], ['/while\\s*\\(/.test(src)', 'Usas `while`'], ['__salida.includes("128")', 'La consola muestra 128']], 'let n = 1;\nwhile (n < 100) {\n  n = n * 2;\n}\nconsole.log(n);', 'Condición: `n < 100`.')
      ]),
      L('Arreglos de objetos', [
        I('Listas de objetos', 'Lo más común en apps reales: arreglos llenos de objetos. Puedes recorrerlos y filtrarlos.', 'let alumnos = [\n  { nombre: "Ana", nota: 95 },\n  { nombre: "Leo", nota: 72 },\n  { nombre: "Mía", nota: 88 }\n];\nlet top = alumnos.filter(a => a.nota >= 85);\nfor (let a of top) {\n  console.log(a.nombre);\n}'),
        O('¿Qué nombres muestra?', ['Ana y Mía', 'Ana, Leo y Mía', 'Solo Ana', 'Solo Leo'], 0, 'Solo Ana (95) y Mía (88) tienen 85 o más.', 'let alumnos = [\n  { nombre: "Ana", nota: 95 },\n  { nombre: "Leo", nota: 72 },\n  { nombre: "Mía", nota: 88 }\n];\nlet top = alumnos.filter(a => a.nota >= 85);\nfor (let a of top) {\n  console.log(a.nombre);\n}'),
        O('¿Cómo obtienes la nota de Leo?', ['`alumnos[1].nota`', '`alumnos.Leo.nota`', '`alumnos[2].nota`', '`alumnos(1).nota`'], 0, 'Leo está en el índice 1.', 'let alumnos = [\n  { nombre: "Ana", nota: 95 },\n  { nombre: "Leo", nota: 72 },\n  { nombre: "Mía", nota: 88 }\n];'),
        C('Con `productos`, calcula `total`: la suma de todos los `precio` (usa un bucle).', 'let productos = [\n  { nombre: "Gorra", precio: 150 },\n  { nombre: "Playera", precio: 300 },\n  { nombre: "Tenis", precio: 900 }\n];\n', [['total === 1350', '`total` vale 1350'], ['/for|reduce|forEach/.test(src)', 'Usas un bucle']], 'let productos = [\n  { nombre: "Gorra", precio: 150 },\n  { nombre: "Playera", precio: 300 },\n  { nombre: "Tenis", precio: 900 }\n];\nlet total = 0;\nfor (const p of productos) {\n  total += p.precio;\n}\nconsole.log(total);', 'Empieza con `let total = 0;` y suma `p.precio` en cada vuelta.')
      ]),
      M('Misión: Inventario', [
        C('Crea `inventario`: un arreglo con 3 objetos `{ nombre, cantidad }` (Espada 1, Poción 5, Flecha 20). Escribe `function agregar(nombre, cantidad)` que añada un objeto nuevo y llámala con "Escudo" y 1. Después calcula `totalObjetos` sumando todas las cantidades (debe dar 27).', '', [['Array.isArray(inventario) && inventario.length === 4', '`inventario` termina con 4 objetos'], ['inventario[0].nombre === "Espada" && inventario[2].cantidad === 20', 'Los 3 primeros objetos son correctos'], ['typeof agregar === "function" && inventario[3].nombre === "Escudo"', '`agregar` añadió el Escudo'], ['totalObjetos === 27', '`totalObjetos` vale 27']], 'let inventario = [\n  { nombre: "Espada", cantidad: 1 },\n  { nombre: "Poción", cantidad: 5 },\n  { nombre: "Flecha", cantidad: 20 }\n];\nfunction agregar(nombre, cantidad) {\n  inventario.push({ nombre: nombre, cantidad: cantidad });\n}\nagregar("Escudo", 1);\nlet totalObjetos = 0;\nfor (const item of inventario) {\n  totalObjetos += item.cantidad;\n}\nconsole.log(totalObjetos);', 'Primero crea el arreglo, luego la función y al final la suma.')
      ])
    ]),
    U('JavaScript en la página', 'El DOM: encontrar, cambiar y crear elementos', [
      L('Encontrar elementos', [
        I('El DOM: tu página como objetos', 'El navegador convierte el HTML en objetos que JavaScript puede modificar: el **DOM**.\n\n• `document.querySelector("selector")` encuentra el **primer** elemento\n• `.textContent` lee o cambia su texto', 'const titulo = document.querySelector("#titulo");\ntitulo.textContent = "¡Cambiado con JavaScript!";', { l: 'web', html: '<h1 id="titulo">Título original</h1>' }),
        O('¿Qué hace `document.querySelector(".boton")`?', ['Encuentra el primer elemento con la clase boton', 'Crea un botón', 'Borra los botones', 'Cuenta los botones'], 0, 'Usa los mismos selectores que CSS.'),
        H('Selecciona el párrafo con id **mensaje**', 'const p = document.▢("▢");', ['querySelector', '#mensaje'], ['getElement', '.mensaje', 'mensaje'], 'Los ids se buscan con `#`, igual que en CSS.'),
        O('¿Qué propiedad cambia el texto de un elemento?', ['`textContent`', '`text()`', '`innerStyle`', '`value()`'], 0, '`elemento.textContent = "nuevo texto";`'),
        C('Cambia el texto de `#saludo` a **Hola desde JS**.', '', [['txt("#saludo") === "Hola desde JS"', '`#saludo` dice: Hola desde JS']], 'document.querySelector("#saludo").textContent = "Hola desde JS";', 'Busca con `querySelector("#saludo")` y cambia su `textContent`.', { l: 'web', html: '<p id="saludo">…</p>' })
      ]),
      L('Eventos', [
        I('Reaccionar a clics', '`addEventListener("evento", función)` ejecuta una función cuando algo pasa: `click`, `input`, `keydown`…', 'const boton = document.querySelector("button");\nlet clics = 0;\nboton.addEventListener("click", () => {\n  clics++;\n  boton.textContent = "Clics: " + clics;\n});', { l: 'web', html: '<button>Haz clic</button>' }),
        O('¿Qué evento ocurre al presionar un botón?', ['`click`', '`press`', '`tap`', '`push`'], 0, '`click` funciona con mouse y con toque.'),
        R('Ordena el código', ['const btn = document.querySelector("#btn");', 'btn.addEventListener("click", () => {', '  console.log("¡Clic!");', '});'], 'Primero encuentras el botón y luego le agregas el evento.'),
        C('Cuando se haga clic en `#btn`, cambia el texto de `#estado` a **Encendido**.', '', [['(q("#btn").click(), txt("#estado") === "Encendido")', 'Al hacer clic, `#estado` dice Encendido'], ['/addEventListener\\(\\s*["\\x27]click/.test(src)', 'Usas `addEventListener("click", …)`']], 'const btn = document.querySelector("#btn");\nbtn.addEventListener("click", () => {\n  document.querySelector("#estado").textContent = "Encendido";\n});', 'Dentro de la función del evento, cambia el `textContent` de `#estado`.', { l: 'web', html: '<button id="btn">Encender</button>\n<p id="estado">Apagado</p>' })
      ]),
      L('Estilos y clases', [
        I('Cambiar el aspecto', '• `elemento.style.color = "red"` cambia un estilo directamente\n• `elemento.classList.add("x")`, `.remove("x")` y `.toggle("x")` manejan clases\n\nEn JavaScript, las propiedades CSS con guion se escriben en camelCase: `background-color` → `backgroundColor`.', 'const caja = document.querySelector(".caja");\ncaja.style.backgroundColor = "gold";\ncaja.classList.add("redonda");', { l: 'web', html: '<style>.caja{width:80px;height:80px;background:#ddd}.redonda{border-radius:50%}</style><div class="caja"></div>' }),
        O('¿Cómo se escribe `font-size` en JavaScript?', ['`fontSize`', '`font-size`', '`fontsize`', '`FONT_SIZE`'], 0, 'El guion desaparece y la siguiente letra va en mayúscula.'),
        O('¿Qué hace `classList.toggle("oscuro")`?', ['Pone la clase si no está y la quita si ya está', 'Siempre la agrega', 'Siempre la quita', 'Cambia el nombre de la clase'], 0, 'toggle significa alternar.'),
        C('Al hacer clic en `#modo`, alterna la clase `oscuro` en el `body`.', '', [['(q("#modo").click(), doc.body.classList.contains("oscuro"))', 'El primer clic agrega la clase `oscuro`'], ['(q("#modo").click(), !doc.body.classList.contains("oscuro"))', 'El segundo clic la quita']], 'document.querySelector("#modo").addEventListener("click", () => {\n  document.body.classList.toggle("oscuro");\n});', 'Usa `document.body.classList.toggle("oscuro")`.', { l: 'web', html: '<style>.oscuro{background:#0c1a3d;color:white}</style><button id="modo">Modo oscuro</button><p>Hola</p>' })
      ]),
      L('Crear elementos', [
        I('Crear elementos desde JavaScript', '1. `document.createElement("li")` crea un elemento\n2. le pones contenido con `textContent`\n3. lo agregas con `padre.appendChild(nuevo)`', 'const lista = document.querySelector("ul");\nfor (const fruta of ["🍎", "🍌", "🍇"]) {\n  const li = document.createElement("li");\n  li.textContent = fruta;\n  lista.appendChild(li);\n}', { l: 'web', html: '<ul></ul>' }),
        O('¿Qué hace `appendChild`?', ['Agrega un elemento dentro de otro', 'Crea un elemento', 'Borra un hijo', 'Copia la página'], 0, 'append significa añadir al final.'),
        R('Ordena para agregar un párrafo', ['const p = document.createElement("p");', 'p.textContent = "Nuevo";', 'document.body.appendChild(p);'], 'Crear, llenar y agregar.'),
        C('Agrega 3 `<li>` a `#tareas` con los textos de `pendientes`, usando un bucle.', 'const pendientes = ["Estudiar", "Comer", "Dormir"];\n', [['qa("#tareas li").length === 3', '`#tareas` tiene 3 `<li>`'], ['qa("#tareas li").map(l => l.textContent).join() === "Estudiar,Comer,Dormir"', 'Textos: Estudiar, Comer y Dormir'], ['/for|forEach/.test(src)', 'Usas un bucle']], 'const pendientes = ["Estudiar", "Comer", "Dormir"];\nconst lista = document.querySelector("#tareas");\nfor (const t of pendientes) {\n  const li = document.createElement("li");\n  li.textContent = t;\n  lista.appendChild(li);\n}', 'En cada vuelta: `createElement`, `textContent` y `appendChild`.', { l: 'web', html: '<ul id="tareas"></ul>' })
      ]),
      M('Misión: Contador de clics', [
        I('Tu primera app interactiva', 'Vas a unir todo: seleccionar elementos, escuchar clics y cambiar el texto de la página.', null),
        C('Crea un contador: `#mas` suma 1, `#menos` resta 1 y `#reset` lo pone en 0. El número se muestra en `#numero`.', '', [['(q("#mas").click(), q("#mas").click(), txt("#numero") === "2")', 'Dos clics en + muestran 2'], ['(q("#menos").click(), txt("#numero") === "1")', 'Un clic en − muestra 1'], ['(q("#reset").click(), txt("#numero") === "0")', 'Reset muestra 0']], 'let n = 0;\nconst numero = document.querySelector("#numero");\nfunction pintar() {\n  numero.textContent = n;\n}\ndocument.querySelector("#mas").addEventListener("click", () => {\n  n++;\n  pintar();\n});\ndocument.querySelector("#menos").addEventListener("click", () => {\n  n--;\n  pintar();\n});\ndocument.querySelector("#reset").addEventListener("click", () => {\n  n = 0;\n  pintar();\n});', 'Guarda el número en `let n = 0` y actualiza el texto después de cada cambio.', { l: 'web', html: '<h1 id="numero">0</h1>\n<button id="menos">−</button>\n<button id="mas">+</button>\n<button id="reset">Reset</button>' })
      ])
    ])
  ]
}));
