registrarCurso('py', ({ U, L, M, I, O, H, E, R, P, C, T }) => ({
  nombre: 'Python',
  color: '#0fa68a',
  hondo: '#0a7a65',
  texto: '#ffffff',
  icono: 'square-terminal',
  lema: 'Fácil de leer y muy poderoso',
  unidades: [
    U('Hola, Python', 'print, la terminal, comentarios, variables y tipos', [
      L('Tu primer print', [
        I('Python: fácil de leer, poderoso de verdad', 'Python se usa en inteligencia artificial, ciencia de datos, juegos, automatización y mucho más.\n\nPara mostrar algo usamos `print()`. El texto va entre comillas.', 'print("¡Hola, mundo!")\nprint(2 + 3)'),
        O('¿Qué hace `print("Hola")`?', ['Muestra **Hola** en la pantalla', 'Lo manda a una impresora', 'Guarda Hola en un archivo', 'Crea una variable'], 0, 'print significa imprimir, pero en programación es "mostrar en pantalla".'),
        O('¿Qué muestra?', ['`7`', '`3 + 4`', '`"7"`', 'Un error'], 0, 'Sin comillas, Python calcula.', 'print(3 + 4)'),
        I('La terminal', 'La **terminal** es donde escribes órdenes y ves el resultado al instante. En la terminal del sistema, el comando `python` abre el intérprete, que muestra `>>>` cuando espera tu orden.\n\nAhí ni siquiera necesitas `print` para ver un cálculo: escribe `2 + 2` y presiona Enter.', '$ python\n>>> print("Hola")\nHola\n>>> 2 + 2\n4', { run: false }),
        T('Abre Python desde la terminal: escribe `python`, presiona Enter y después escribe `print("Hola")`.', [['"Hola" in __salida', 'La terminal muestra: Hola']], 'python\nprint("Hola")', 'Primero `python` y Enter. Cuando aparezca `>>>`, escribe la instrucción.', { shell: true }),
        T('Escribe en la terminal: `print("Hola, Python")`', [['"Hola, Python" in __salida', 'La terminal muestra: Hola, Python']], 'print("Hola, Python")', 'Escribe `print("Hola, Python")` y presiona Enter.'),
        T('Usa la terminal como calculadora: calcula **125 * 8**', [['"1000" in __salida', 'Aparece el resultado 1000']], '125 * 8', 'Escribe `125 * 8` y presiona Enter.'),
        H('Completa para mostrar **Hola**', '▢(▢Hola▢)', ['print', '"', '"'], ['echo', 'console.log', '('], 'En Python se escribe `print("Hola")`.')
      ]),
      L('Comentarios', [
        I('Comentarios con #', 'En Python, todo lo que va después de `#` en una línea es un **comentario**: Python lo ignora.\n\nPara textos largos de documentación se usan triples comillas `"""`.', '# Esto es un comentario\nprint("Hola")  # también al final de una línea\n\n"""\nTexto de varias líneas\nque sirve para documentar.\n"""'),
        O('¿Qué muestra este código?', ['Solo **B**', '**A** y **B**', 'Solo **A**', 'Nada'], 0, 'La primera línea es un comentario: no se ejecuta.', '# print("A")\nprint("B")'),
        O('¿Qué símbolo inicia un comentario en Python?', ['`#`', '`//`', '`<!--`', '`/*`'], 0, 'En Python los comentarios empiezan con `#`.'),
        P('Une el comentario con su lenguaje', [['# nota', 'Python'], ['// nota', 'JavaScript'], ['<!-- nota -->', 'HTML'], ['/* nota */', 'CSS']], ''),
        C('Agrega un comentario arriba que diga **mi programa** y después imprime **Funciona**.', '', [['"Funciona" in __salida', 'Se imprime "Funciona"'], ['__src.lstrip().startswith("#")', 'La primera línea es un comentario']], '# mi programa\nprint("Funciona")', 'Empieza con `# mi programa`.')
      ]),
      L('Variables', [
        I('Variables en Python', 'Una variable guarda un valor. En Python no necesitas `let` ni `const`: escribe el nombre, `=` y el valor.\n\nUsa **snake_case**: palabras en minúsculas unidas con guion bajo `_`.', 'nombre = "Axo"\nedad = 3\npuntos_totales = 120\nprint(nombre, edad)'),
        O('¿Qué hace `=` en `vidas = 3`?', ['Guarda 3 en la variable vidas', 'Compara vidas con 3', 'Suma 3 a vidas', 'Muestra 3'], 0, 'El `=` asigna. Para comparar se usa `==`.'),
        O('¿Qué muestra?', ['`20`', '`10`', '`30`', '`x`'], 0, 'El último valor asignado reemplaza al anterior.', 'x = 10\nx = 20\nprint(x)'),
        O('¿Cuál es un nombre válido en Python?', ['`mi_edad`', '`mi edad`', '`2edad`', '`mi-edad`'], 0, 'Sin espacios ni guiones medios, y sin empezar con número.'),
        T('En la terminal crea `edad = 15` y luego escribe `edad` para ver su valor.', [['edad == 15', 'Existe `edad` con valor 15'], ['"15" in __salida', 'La terminal muestra 15']], 'edad = 15\nedad', 'Dos líneas: primero la asignación y luego solo el nombre.'),
        C('Crea `nombre` con tu nombre y `ciudad` con tu ciudad. Imprime ambas.', '', [['isinstance(nombre, str) and len(nombre) > 0', '`nombre` guarda un texto'], ['isinstance(ciudad, str) and len(ciudad) > 0', '`ciudad` guarda un texto'], ['nombre in __salida and ciudad in __salida', 'Imprimes las dos']], 'nombre = "Ana"\nciudad = "Monterrey"\nprint(nombre)\nprint(ciudad)', 'Los textos van entre comillas.')
      ]),
      L('Tipos de datos', [
        I('Tipos básicos', '• `int`: enteros como `7`\n• `float`: decimales como `3.5`\n• `str`: texto como `"hola"`\n• `bool`: `True` o `False` (con mayúscula)\n\n`type(x)` te dice el tipo.', 'print(type(7))\nprint(type(3.5))\nprint(type("hola"))\nprint(type(True))'),
        P('Une el valor con su tipo', [['7', 'int'], ['7.0', 'float'], ['"7"', 'str'], ['True', 'bool']], ''),
        O('¿Cómo se escribe "verdadero" en Python?', ['`True`', '`true`', '`TRUE`', '`verdadero`'], 0, 'En Python va con mayúscula inicial: `True` y `False`.'),
        O('¿Qué muestra?', ['`<class \'str\'>`', '`<class \'int\'>`', '`<class \'float\'>`', '`100`'], 0, 'Las comillas lo convierten en texto.', 'print(type("100"))'),
        T('En la terminal escribe `type(3.14)` para ver su tipo.', [['"float" in __salida', 'Aparece float']], 'type(3.14)', 'Escribe `type(3.14)` y presiona Enter.'),
        C('Crea `precio = 49.9` (float), `cantidad = 3` (int) y `pagado = False` (bool).', '', [['isinstance(precio, float) and precio == 49.9', '`precio` vale 49.9'], ['isinstance(cantidad, int) and cantidad == 3', '`cantidad` vale 3'], ['pagado is False', '`pagado` vale `False`']], 'precio = 49.9\ncantidad = 3\npagado = False', '`False` va con mayúscula y sin comillas.')
      ]),
      M('Misión: Preséntate', [
        I('Misión en la terminal', 'Vas a usar la terminal como lo hacen los programadores: crear variables y mostrar mensajes, línea por línea.', null),
        T('En la terminal: crea `nombre` con tu nombre, crea `nivel = 1` y luego escribe `print("Soy", nombre, "nivel", nivel)`.', [['isinstance(nombre, str) and len(nombre) > 0', 'Existe `nombre`'], ['nivel == 1', 'Existe `nivel = 1`'], ['"Soy" in __salida and "nivel 1" in __salida', 'Imprimes el mensaje']], 'nombre = "Ana"\nnivel = 1\nprint("Soy", nombre, "nivel", nivel)', 'Una instrucción por línea. `print` separa sus valores con espacios.'),
        C('Ahora en un archivo: crea `juego` (texto) y `horas` (entero) e imprime **Mi juego favorito es JUEGO y juego HORAS horas**. Puedes separar los valores con comas dentro de `print`.', '', [['isinstance(juego, str) and len(juego) > 0', '`juego` es un texto'], ['isinstance(horas, int)', '`horas` es un número entero'], ['f"Mi juego favorito es {juego} y juego {horas} horas" in __salida', 'Se imprime la frase completa']], 'juego = "Ajedrez"\nhoras = 3\nprint("Mi juego favorito es", juego, "y juego", horas, "horas")', '`print("Mi juego favorito es", juego, "y juego", horas, "horas")`')
      ])
    ]),
    U('Operaciones', 'Matemáticas, textos, input y métodos de cadenas', [
      L('Aritmética', [
        I('Matemáticas', '`+`, `-`, `*` y `/` como siempre. Además:\n\n• `//` división entera (sin decimales)\n• `%` residuo\n• `**` potencia', 'print(7 / 2)\nprint(7 // 2)\nprint(7 % 2)\nprint(2 ** 10)'),
        O('¿Qué muestra `print(7 // 2)`?', ['`3`', '`3.5`', '`1`', '`4`'], 0, '`//` quita los decimales.'),
        O('¿Qué muestra `print(10 / 2)`?', ['`5.0`', '`5`', '`2`', '`0`'], 0, 'En Python 3, `/` siempre da un float.'),
        P('Une cada operación con su resultado', [['9 // 4', '2'], ['9 % 4', '1'], ['9 / 4', '2.25'], ['9 - 4', '5']], ''),
        T('En la terminal calcula cuántos segundos tiene un día: `24 * 60 * 60`', [['"86400" in __salida', 'Aparece 86400']], '24 * 60 * 60', 'Escribe la multiplicación y presiona Enter.'),
        C('Tienes 47 dulces para 5 amigos. Calcula `por_amigo` (división entera) y `sobran` (residuo). Imprime ambos.', 'dulces = 47\namigos = 5\n', [['por_amigo == 9', '`por_amigo` vale 9'], ['sobran == 2', '`sobran` vale 2'], ['"//" in __src and "%" in __src', 'Usas `//` y `%`']], 'dulces = 47\namigos = 5\npor_amigo = dulces // amigos\nsobran = dulces % amigos\nprint(por_amigo)\nprint(sobran)', '`dulces // amigos` y `dulces % amigos`')
      ]),
      L('Cadenas y f-strings', [
        I('Trabajar con texto', '• `+` une textos\n• `*` repite: `"ja" * 3` → `jajaja`\n• **f-strings**: pon una `f` antes de las comillas y las variables entre `{ }`', 'nombre = "Axo"\nprint("Hola, " + nombre)\nprint("ja" * 3)\nprint(f"Hola, {nombre}. Tienes {2 + 1} vidas")'),
        O('¿Qué muestra?', ['`Tengo 15 años`', '`Tengo {edad} años`', '`f"Tengo 15 años"`', 'Un error'], 0, 'Dentro de un f-string, `{edad}` se reemplaza por su valor.', 'edad = 15\nprint(f"Tengo {edad} años")'),
        O('¿Qué muestra `print("ha" * 2)`?', ['`haha`', '`ha2`', '`ha ha`', 'Un error'], 0, 'Multiplicar un texto lo repite.'),
        H('Completa el f-string', 'nivel = 5\nprint(▢"Nivel ▢nivel▢")', ['f', '{', '}'], ['$', '(', ')'], 'La `f` va antes de las comillas y la variable entre llaves.'),
        O('¿Qué pasa con `print("Edad: " + 15)`?', ['Error: no se puede sumar texto y número', 'Muestra Edad: 15', 'Muestra Edad: 0', 'Muestra 15'], 0, 'Python no mezcla tipos así. Usa `str(15)` o un f-string.'),
        C('Con `producto = "tenis"` y `precio = 899`, imprime con un f-string: **Los tenis cuestan $899**.', 'producto = "tenis"\nprecio = 899\n', [['"Los tenis cuestan $899" in __salida', 'Se imprime: Los tenis cuestan $899'], ['\'f"\' in __src or "f\'" in __src', 'Usas un f-string']], 'producto = "tenis"\nprecio = 899\nprint(f"Los {producto} cuestan ${precio}")', 'El signo `$` va antes de las llaves: `${precio}` dentro de un f-string muestra "$" y luego el valor.')
      ]),
      L('input y conversión', [
        I('Pedir datos con input()', '`input("mensaje")` muestra un mensaje y espera a que el usuario escriba. **Siempre devuelve texto** (str).\n\nPara hacer cuentas, conviértelo con `int()` o `float()`. Y para unir números a un texto, usa `str()`.', 'nombre = input("¿Cómo te llamas? ")\nedad = int(input("¿Cuántos años tienes? "))\nprint(f"{nombre} tendrá {edad + 1} el próximo año")', { in: ['Ana', '15'] }),
        O('¿Qué tipo de dato devuelve `input()`?', ['`str` (texto)', '`int`', '`float`', 'Depende de lo que escriba el usuario'], 0, 'Aunque escriban 15, llega como "15".'),
        P('Une la función con lo que hace', [['int("7")', 'Convierte a entero'], ['float("2.5")', 'Convierte a decimal'], ['str(10)', 'Convierte a texto'], ['input()', 'Lee lo que escribe el usuario']], ''),
        O('Si el usuario escribe `5`, ¿qué muestra?', ['`55`', '`10`', '`5`', 'Un error'], 0, '`input` da "5" (texto), y "5" + "5" = "55".', 'n = input()\nprint(n + n)'),
        C('Pide un número con `input`, conviértelo con `int` e imprime su **doble**. (Lo probaremos con la entrada 21.)', '', [['"42" in __salida', 'Con 21 se imprime 42'], ['"int(" in __src and "input(" in __src', 'Usas `int(input(...))`']], 'n = int(input("Número: "))\nprint(n * 2)', 'Primero `int(input(...))` y luego multiplica por 2.', { in: ['21'] })
      ]),
      L('Métodos de cadenas', [
        I('Herramientas para texto', '• `len(t)`: cuántos caracteres tiene\n• `t.upper()` y `t.lower()`: mayúsculas y minúsculas\n• `t.strip()`: quita espacios de los extremos\n• `t.replace("a", "b")`: reemplaza\n• `t.title()`: Primera Letra En Mayúscula\n• `t[0]`: el primer carácter', 'frase = "  hola mundo  "\nprint(frase.strip())\nprint(frase.upper())\nprint(len("python"))\nprint("gato".replace("g", "p"))'),
        O('¿Qué muestra `print(len("axo"))`?', ['`3`', '`2`', '`4`', '`axo`'], 0, '`len` cuenta los caracteres.'),
        O('¿Qué muestra `print("Hola".lower())`?', ['`hola`', '`HOLA`', '`Hola`', '`h`'], 0, '`lower` pasa todo a minúsculas.'),
        O('¿Qué muestra `print("casa".replace("c", "m"))`?', ['`masa`', '`casa`', '`mcasa`', '`cama`'], 0, 'Cambia cada "c" por "m".'),
        T('En la terminal guarda `t = "programar"` y luego escribe `t.upper()`', [['"PROGRAMAR" in __salida', 'Aparece PROGRAMAR']], 't = "programar"\nt.upper()', 'Primero la asignación y luego el método.'),
        C('Limpia el nombre: con `usuario = "   aXo  "` crea `limpio` sin espacios y con formato título (**Axo**). Imprímelo.', 'usuario = "   aXo  "\n', [['limpio == "Axo"', '`limpio` vale "Axo"'], ['"strip" in __src', 'Usas `strip()`']], 'usuario = "   aXo  "\nlimpio = usuario.strip().title()\nprint(limpio)', 'Encadena métodos: `usuario.strip().title()`')
      ]),
      M('Misión: Calculadora de edad', [
        C('Pide el **año de nacimiento** con `input`, calcula la edad que se cumple en 2026 e imprime **Tienes N años**. (Lo probaremos con 2011.)', '', [['"Tienes 15 años" in __salida', 'Con 2011 se imprime: Tienes 15 años'], ['"int(" in __src', 'Conviertes la entrada con `int()`']], 'anio = int(input("¿En qué año naciste? "))\nedad = 2026 - anio\nprint(f"Tienes {edad} años")', 'Resta: `2026 - anio`', { in: ['2011'] })
      ])
    ]),
    U('Decisiones', 'Comparaciones, if, elif, else y lógica', [
      L('Comparaciones', [
        I('Verdadero o falso', 'Las comparaciones devuelven `True` o `False`:\n\n`==` igual, `!=` diferente, `>` `<` `>=` `<=`\n\nOjo: `=` asigna y `==` compara.', 'print(5 == 5)\nprint(3 != 3)\nprint(10 >= 7)\nprint("a" == "A")'),
        O('¿Qué muestra `print(4 > 9)`?', ['`False`', '`True`', '`4`', 'Un error'], 0, '4 no es mayor que 9.'),
        P('Une el símbolo con su significado', [['=', 'Asignar'], ['==', 'Es igual a'], ['!=', 'Es diferente de'], ['<=', 'Menor o igual']], ''),
        O('¿Qué muestra `print("Hola" == "hola")`?', ['`False`', '`True`', 'Un error', '`None`'], 0, 'Python distingue mayúsculas de minúsculas.'),
        T('En la terminal comprueba si `15 % 2 == 1`', [['"True" in __salida', 'Aparece True']], '15 % 2 == 1', '15 entre 2 deja residuo 1.')
      ]),
      L('if y la sangría', [
        I('if: decidir', '`if condición:` ejecuta el bloque **con sangría** (4 espacios) solo si la condición es verdadera. `else:` es el plan B.\n\n¡En Python la **sangría** es obligatoria! Los dos puntos `:` abren el bloque.', 'edad = 16\nif edad >= 18:\n    print("Puedes votar")\nelse:\n    print("Aún no puedes votar")\nprint("Fin")'),
        O('¿Qué muestra?', ['`Aún no puedes votar` y `Fin`', '`Puedes votar` y `Fin`', 'Solo `Fin`', 'Un error'], 0, '`Fin` no tiene sangría: siempre se ejecuta.', 'edad = 16\nif edad >= 18:\n    print("Puedes votar")\nelse:\n    print("Aún no puedes votar")\nprint("Fin")'),
        O('¿Qué le falta a `if x > 5`?', ['Los dos puntos `:` al final', 'Paréntesis', 'Llaves `{ }`', 'Punto y coma'], 0, 'En Python, `if` termina con `:`.'),
        R('Ordena el código respetando la sangría', ['if lluvia:', '    print("Lleva paraguas")', 'else:', '    print("Lleva lentes de sol")'], 'Cada bloque va debajo de su línea con `:`.'),
        H('Completa', 'puntos = 120\n▢ puntos > 100▢\n    print("¡Récord!")', ['if', ':'], ['when', ';', '{'], '`if condición:`'),
        C('Con `saldo = 50` y `precio = 80`: si `saldo >= precio` imprime **Compra exitosa**; si no, **Saldo insuficiente**.', 'saldo = 50\nprecio = 80\n', [['"Saldo insuficiente" in __salida and "exitosa" not in __salida', 'Con estos valores se imprime: Saldo insuficiente'], ['"if" in __src and "else" in __src', 'Usas `if` y `else`']], 'saldo = 50\nprecio = 80\nif saldo >= precio:\n    print("Compra exitosa")\nelse:\n    print("Saldo insuficiente")', 'No olvides los dos puntos y la sangría.')
      ]),
      L('elif', [
        I('Varias condiciones con elif', '`elif` (else if) revisa otra condición si la anterior fue falsa. Solo se ejecuta **el primer** bloque verdadero.', 'nota = 8.5\nif nota >= 9:\n    print("Excelente")\nelif nota >= 7:\n    print("Bien")\nelse:\n    print("A estudiar")'),
        O('¿Qué muestra con `nota = 8.5`?', ['`Bien`', '`Excelente`', '`A estudiar`', '`Bien` y `A estudiar`'], 0, '8.5 no llega a 9, pero sí es mayor o igual a 7.', 'nota = 8.5\nif nota >= 9:\n    print("Excelente")\nelif nota >= 7:\n    print("Bien")\nelse:\n    print("A estudiar")'),
        O('¿Qué muestra?', ['`Tibio`', '`Frío`', '`Caliente`', '`Tibio` y `Caliente`'], 0, '25 no es mayor que 30, pero sí que 15.', 't = 25\nif t > 30:\n    print("Caliente")\nelif t > 15:\n    print("Tibio")\nelse:\n    print("Frío")'),
        C('Clasifica `imc = 23`: menor a 18.5 → **Bajo**, menor a 25 → **Normal**, si no → **Alto**.', 'imc = 23\n', [['__salida.strip() == "Normal"', 'Con 23 se imprime solo: Normal'], ['"elif" in __src', 'Usas `elif`']], 'imc = 23\nif imc < 18.5:\n    print("Bajo")\nelif imc < 25:\n    print("Normal")\nelse:\n    print("Alto")', 'Empieza por la condición más pequeña.')
      ]),
      L('and, or, not', [
        I('Combinar condiciones', '• `and`: ambas verdaderas\n• `or`: al menos una verdadera\n• `not`: invierte\n\n¡En Python se escriben con palabras!', 'edad = 20\ntiene_licencia = True\nif edad >= 18 and tiene_licencia:\n    print("Puede manejar")\nprint(not tiene_licencia)'),
        O('¿Qué muestra `print(True and False)`?', ['`False`', '`True`', '`None`', 'Un error'], 0, 'Con `and` ambas deben ser verdaderas.'),
        O('¿Qué muestra `print(False or True)`?', ['`True`', '`False`', 'Un error', '`None`'], 0, 'Con `or` basta con una.'),
        P('Une Python con JavaScript', [['and', '&&'], ['or', '||'], ['not', '!']], 'Mismo concepto, distinta escritura.'),
        C('Hay descuento si `es_estudiante` **o** si `edad >= 60`. Con `es_estudiante = False` y `edad = 65` imprime **Con descuento** o **Sin descuento** según corresponda.', 'es_estudiante = False\nedad = 65\n', [['"Con descuento" in __salida and "Sin" not in __salida', 'Se imprime: Con descuento'], ['" or " in __src', 'Usas `or`']], 'es_estudiante = False\nedad = 65\nif es_estudiante or edad >= 60:\n    print("Con descuento")\nelse:\n    print("Sin descuento")', '`if es_estudiante or edad >= 60:`')
      ]),
      M('Misión: Adivina el número', [
        C('Haz un mini juego: `secreto = 7`. Pide un número con `input` (conviértelo con `int`). Si es igual → **¡Ganaste!**; si es menor → **Muy bajo**; si es mayor → **Muy alto**. (Lo probaremos con 4.)', 'secreto = 7\n', [['"Muy bajo" in __salida and "Ganaste" not in __salida', 'Con 4 se imprime: Muy bajo'], ['"elif" in __src and "else" in __src', 'Usas `if`, `elif` y `else`'], ['"int(" in __src', 'Conviertes con `int()`']], 'secreto = 7\nintento = int(input("Adivina: "))\nif intento == secreto:\n    print("¡Ganaste!")\nelif intento < secreto:\n    print("Muy bajo")\nelse:\n    print("Muy alto")', 'Compara `intento == secreto` y después `intento < secreto`.', { in: ['4'] })
      ])
    ]),
    U('Listas y bucles', 'Listas, índices, for, range y while', [
      L('Listas', [
        I('Listas con corchetes', 'Una **lista** guarda varios valores en orden: corchetes `[ ]` y comas. Los índices empiezan en **0** y los **negativos** cuentan desde el final.', 'colores = ["rojo", "verde", "azul"]\nprint(colores[0])\nprint(colores[-1])\nprint(len(colores))'),
        O('¿Qué devuelve `colores[-1]`?', ['`azul`', '`rojo`', '`verde`', 'Un error'], 0, '`-1` es el último.', 'colores = ["rojo", "verde", "azul"]'),
        O('¿Qué muestra `print(len([4, 8, 15, 16]))`?', ['`4`', '`3`', '`43`', '`16`'], 0, '`len` cuenta los elementos.'),
        E('Accede a **"b"**', 'letras = ["a", "b", "c"]\nprint(letras▢)', ['[1]', '[-2]'], 'El índice 1 es el segundo elemento.'),
        T('En la terminal crea `nums = [3, 6, 9]` y muestra `nums[2]`', [['nums == [3, 6, 9]', 'Existe `nums = [3, 6, 9]`'], ['"9" in __salida', 'Aparece 9']], 'nums = [3, 6, 9]\nnums[2]', 'El índice 2 es el tercero.'),
        C('Crea `planetas` con 3 planetas. Cambia el segundo por **"Marte"** e imprime la lista.', '', [['isinstance(planetas, list) and len(planetas) == 3', '`planetas` tiene 3 elementos'], ['planetas[1] == "Marte"', 'El segundo es "Marte"'], ['"Marte" in __salida', 'Imprimes la lista']], 'planetas = ["Venus", "Tierra", "Júpiter"]\nplanetas[1] = "Marte"\nprint(planetas)', '`planetas[1] = "Marte"`')
      ]),
      L('Modificar listas', [
        I('Agregar, quitar, buscar', '• `.append(x)`: agrega al final\n• `.insert(i, x)`: agrega en una posición\n• `.remove(x)`: quita ese valor\n• `.pop()`: quita (y devuelve) el último\n• `x in lista`: ¿está?', 'mochila = ["mapa"]\nmochila.append("linterna")\nmochila.insert(0, "brújula")\nmochila.remove("mapa")\nprint(mochila)\nprint("linterna" in mochila)'),
        O('¿Qué muestra `print(mochila)`?', ['`[\'brújula\', \'linterna\']`', '`[\'mapa\', \'linterna\']`', '`[\'brújula\', \'mapa\', \'linterna\']`', '`[\'linterna\']`'], 0, 'Se agregó linterna, se insertó brújula al inicio y se quitó mapa.', 'mochila = ["mapa"]\nmochila.append("linterna")\nmochila.insert(0, "brújula")\nmochila.remove("mapa")\nprint(mochila)'),
        P('Une el método con su acción', [['append', 'Agrega al final'], ['remove', 'Quita un valor'], ['pop', 'Quita el último'], ['insert', 'Agrega en una posición']], ''),
        O('¿Qué muestra `print(5 in [1, 2, 3])`?', ['`False`', '`True`', '`3`', 'Un error'], 0, '5 no está en la lista.'),
        C('Empieza con `tareas = []`. Agrega "leer", "correr" y "dormir". Después quita "correr".', 'tareas = []\n', [['tareas == ["leer", "dormir"]', '`tareas` queda ["leer", "dormir"]'], ['__src.count("append") >= 3', 'Usas `append`'], ['"remove" in __src', 'Usas `remove`']], 'tareas = []\ntareas.append("leer")\ntareas.append("correr")\ntareas.append("dormir")\ntareas.remove("correr")\nprint(tareas)', 'Tres `append` y un `remove`.')
      ]),
      L('for y range', [
        I('Repetir con for', '`for elemento in lista:` repite el bloque una vez **por cada** elemento.\n\n`range(n)` genera números de 0 a n−1, y `range(1, 6)` va de 1 a 5.', 'for fruta in ["mango", "uva"]:\n    print("Me gusta el", fruta)\n\nfor i in range(1, 4):\n    print(i)'),
        O('¿Qué números genera `range(3)`?', ['0, 1, 2', '1, 2, 3', '0, 1, 2, 3', 'Solo 3'], 0, 'Empieza en 0 y llega hasta antes del 3.'),
        O('¿Qué números genera `range(2, 5)`?', ['2, 3, 4', '2, 3, 4, 5', '3, 4, 5', '2 y 5'], 0, 'Incluye el inicio y excluye el final.'),
        R('Ordena para imprimir cada nombre', ['amigos = ["Ana", "Leo"]', 'for amigo in amigos:', '    print(amigo)'], 'Primero la lista, luego el `for` y dentro el `print`.'),
        O('¿Qué muestra?', ['`6`', '`3`', '`123`', '`0`'], 0, 'Suma 1 + 2 + 3.', 'total = 0\nfor n in [1, 2, 3]:\n    total += n\nprint(total)'),
        C('Imprime la tabla del 7, de **7 x 1 = 7** a **7 x 10 = 70**, una línea por resultado.', '', [['"7 x 1 = 7" in __salida and "7 x 10 = 70" in __salida', 'Va de 7 x 1 = 7 a 7 x 10 = 70'], ['__salida.strip().count(chr(10)) == 9', 'Son exactamente 10 líneas'], ['"for" in __src and "range" in __src', 'Usas `for` y `range`']], 'for i in range(1, 11):\n    print(f"7 x {i} = {7 * i}")', '`range(1, 11)` da los números del 1 al 10.')
      ]),
      L('while, break y continue', [
        I('while: repetir mientras', '`while condición:` repite mientras sea verdadera.\n\n• `break`: sale del bucle\n• `continue`: salta a la siguiente vuelta', 'cuenta = 3\nwhile cuenta > 0:\n    print(cuenta)\n    cuenta -= 1\nprint("¡Despegue! 🚀")'),
        O('¿Qué muestra?', ['3, 2, 1 y ¡Despegue!', '3, 2, 1, 0 y ¡Despegue!', 'Solo ¡Despegue!', 'Se repite para siempre'], 0, 'Cuando `cuenta` llega a 0, la condición es falsa.', 'cuenta = 3\nwhile cuenta > 0:\n    print(cuenta)\n    cuenta -= 1\nprint("¡Despegue! 🚀")'),
        O('¿Qué números muestra?', ['1, 2, 4 y 5', '1, 2, 3, 4 y 5', 'Solo 3', '1 y 2'], 0, '`continue` se salta el 3.', 'for i in range(1, 6):\n    if i == 3:\n        continue\n    print(i)'),
        O('¿Qué hace `break`?', ['Sale del bucle de inmediato', 'Pausa el programa', 'Salta una vuelta', 'Reinicia el bucle'], 0, '`continue` salta una vuelta; `break` termina el bucle.'),
        C('Con `while`, suma números desde 1 hasta que `total` supere 50. Imprime `total` (debe ser 55).', 'total = 0\nn = 1\n', [['total == 55', '`total` vale 55'], ['"while" in __src', 'Usas `while`'], ['"55" in __salida', 'Imprimes `total`']], 'total = 0\nn = 1\nwhile total <= 50:\n    total += n\n    n += 1\nprint(total)', 'Repite mientras `total <= 50`, sumando `n` y luego aumentando `n`.')
      ]),
      M('Misión: Lista de tareas', [
        C('Crea `tareas = ["estudiar", "programar"]`. Agrega "descansar". Luego imprime cada tarea numerada desde 1, por ejemplo **1. estudiar** (usa `enumerate` o un contador).', '', [['tareas == ["estudiar", "programar", "descansar"]', '`tareas` tiene las 3 tareas'], ['"1. estudiar" in __salida and "2. programar" in __salida and "3. descansar" in __salida', 'Se imprimen numeradas: 1. estudiar…'], ['"for" in __src', 'Usas un `for`']], 'tareas = ["estudiar", "programar"]\ntareas.append("descansar")\nfor i, tarea in enumerate(tareas, 1):\n    print(f"{i}. {tarea}")', '`enumerate(tareas, 1)` te da el número y la tarea.')
      ])
    ]),
    U('Funciones', 'def, parámetros, return, alcance y lambda', [
      L('def', [
        I('Crear funciones con def', '`def nombre():` crea una función. Su cuerpo va con **sangría**. Para usarla, la llamas con paréntesis.', 'def saludar():\n    print("¡Hola!")\n    print("Bienvenido a Cobalto")\n\nsaludar()'),
        P('Une cada parte con su función', [['def', 'Palabra para crear la función'], ['( )', 'Guardan los parámetros'], [':', 'Abre el bloque'], ['sangría', 'Marca el cuerpo de la función']], ''),
        H('Completa', '▢ celebrar▢\n    print("🎉")\n\ncelebrar()', ['def', '():'], ['function', '{}', 'func'], '`def nombre():`'),
        R('Ordena: define la función y luego llámala', ['def despedir():', '    print("Adiós")', 'despedir()'], 'En Python la función debe definirse antes de llamarla.'),
        C('Crea `def menu():` que imprima **1. Jugar** y **2. Salir**. Llámala.', '', [['callable(menu)', 'Existe la función `menu`'], ['"1. Jugar" in __salida and "2. Salir" in __salida', 'Se imprimen las dos opciones']], 'def menu():\n    print("1. Jugar")\n    print("2. Salir")\n\nmenu()', 'Dentro de la función, dos `print` con sangría.')
      ]),
      L('Parámetros', [
        I('Parámetros y valores por defecto', 'Los parámetros reciben datos. También les puedes dar un valor **por defecto**.', 'def saludar(nombre, saludo="Hola"):\n    print(f"{saludo}, {nombre}!")\n\nsaludar("Ana")\nsaludar("Leo", "Qué onda")'),
        O('¿Qué muestra `saludar("Ana")`?', ['`Hola, Ana!`', '`Qué onda, Ana!`', '`Ana`', 'Un error'], 0, 'Usa el valor por defecto "Hola".', 'def saludar(nombre, saludo="Hola"):\n    print(f"{saludo}, {nombre}!")'),
        O('¿Qué muestra?', ['`10`', '`64`', '`None`', 'Un error'], 0, '6 + 4 = 10.', 'def suma(a, b):\n    print(a + b)\n\nsuma(6, 4)'),
        C('Crea `def potencia(base, exp=2):` que imprima `base ** exp`. Llama `potencia(5)` y `potencia(2, 10)`.', '', [['callable(potencia)', 'Existe `potencia`'], ['"25" in __salida and "1024" in __salida', 'Se imprimen 25 y 1024']], 'def potencia(base, exp=2):\n    print(base ** exp)\n\npotencia(5)\npotencia(2, 10)', 'El valor por defecto se escribe en la definición: `exp=2`.')
      ]),
      L('return', [
        I('return: devolver un resultado', '`return` envía un valor de vuelta. Puedes guardarlo en una variable o usarlo en cálculos. Si una función no tiene `return`, devuelve `None`.', 'def doble(n):\n    return n * 2\n\nr = doble(8)\nprint(r)\nprint(doble(r))'),
        O('Si `r = 16`, ¿qué muestra `print(doble(r))`?', ['`32`', '`16`', '`8`', '`None`'], 0, '16 × 2 = 32.', 'def doble(n):\n    return n * 2'),
        O('¿Qué muestra?', ['`None`', '`10`', '`5`', 'Un error'], 0, 'Sin `return`, la función devuelve `None`.', 'def f(x):\n    x * 2\n\nprint(f(5))'),
        T('En la terminal define `def cuadrado(n): return n * n` en una sola línea, presiona Enter dos veces y luego escribe `cuadrado(12)`.', [['cuadrado(3) == 9', 'Definiste `cuadrado`'], ['"144" in __salida', 'Aparece 144']], 'def cuadrado(n): return n * n\n\ncuadrado(12)', 'Después de la línea del `def`, deja una línea vacía (Enter) para terminar la función.'),
        C('Crea `def promedio(lista):` que **devuelva** el promedio (suma ÷ cantidad).', '', [['callable(promedio)', 'Existe `promedio`'], ['promedio([8, 9, 10]) == 9', '`promedio([8, 9, 10])` devuelve 9'], ['promedio([5, 6]) == 5.5', '`promedio([5, 6])` devuelve 5.5'], ['"return" in __src', 'Usas `return`']], 'def promedio(lista):\n    return sum(lista) / len(lista)', '`sum(lista) / len(lista)`')
      ]),
      L('Alcance y lambda', [
        I('Variables locales y globales', 'Una variable creada **dentro** de una función es **local**: solo existe ahí. Las de afuera son **globales**.', 'mensaje = "global"\n\ndef prueba():\n    secreto = "local"\n    print(mensaje)\n    print(secreto)\n\nprueba()'),
        O('¿Qué pasa si escribes `print(secreto)` fuera de la función?', ['Error: `secreto` no existe afuera', 'Muestra local', 'Muestra global', 'Muestra None'], 0, 'Las variables locales desaparecen al terminar la función.'),
        I('lambda: funciones de una línea', '`lambda parámetros: expresión` crea una función pequeña sin nombre. Es útil con `sorted`, `map` o `filter`.', 'doble = lambda n: n * 2\nprint(doble(7))\n\nnombres = ["Sofía", "Ana", "Bruno"]\nprint(sorted(nombres, key=lambda n: len(n)))'),
        O('¿Qué muestra `print((lambda x: x + 1)(4))`?', ['`5`', '`4`', '`x + 1`', 'Un error'], 0, 'La lambda recibe 4 y devuelve 4 + 1.'),
        C('Crea `triple = lambda n: …` que devuelva el triple.', '', [['triple(4) == 12 and triple(0) == 0', '`triple(4)` devuelve 12'], ['"lambda" in __src', 'Usas `lambda`']], 'triple = lambda n: n * 3', '`lambda n: n * 3`')
      ]),
      M('Misión: Funciones útiles', [
        C('Crea tres funciones: `es_par(n)` que devuelva `True` o `False`; `contar_vocales(texto)` que devuelva cuántas vocales tiene (a, e, i, o, u); y `maximo(lista)` que devuelva el mayor **sin usar** `max()`.', '', [['es_par(4) is True and es_par(7) is False', '`es_par` funciona'], ['contar_vocales("programacion") == 5', '`contar_vocales("programacion")` devuelve 5'], ['maximo([3, 9, 2]) == 9 and maximo([-5, -1]) == -1', '`maximo` funciona, también con negativos'], ['"max(" not in __src', 'No usas `max()`']], 'def es_par(n):\n    return n % 2 == 0\n\ndef contar_vocales(texto):\n    total = 0\n    for letra in texto.lower():\n        if letra in "aeiou":\n            total += 1\n    return total\n\ndef maximo(lista):\n    mayor = lista[0]\n    for n in lista:\n        if n > mayor:\n            mayor = n\n    return mayor', 'Para `maximo`, empieza suponiendo que el mayor es `lista[0]`.')
      ])
    ]),
    U('Estructuras de datos', 'Diccionarios, tuplas, sets, rebanadas y comprensiones', [
      L('Diccionarios', [
        I('Diccionarios: clave y valor', 'Un **diccionario** guarda pares `clave: valor` entre llaves `{ }`. Accedes con corchetes y la clave.', 'alumno = {\n    "nombre": "Ana",\n    "edad": 15,\n    "curso": "Python"\n}\nprint(alumno["nombre"])\nalumno["edad"] = 16\nalumno["ciudad"] = "Puebla"\nprint(alumno)'),
        O('¿Cómo obtienes la edad?', ['`alumno["edad"]`', '`alumno.edad`', '`alumno(edad)`', '`alumno[1]`'], 0, 'En Python se usan corchetes con la clave.'),
        H('Completa el diccionario', 'gato = ▢"nombre"▢ "Michi", "edad": 2▢', ['{', ':', '}'], ['[', '=', ']'], 'Llaves por fuera y dos puntos entre cada clave y su valor.'),
        O('¿Qué pasa con `alumno["telefono"]` si esa clave no existe?', ['Error `KeyError`', 'Devuelve None', 'Devuelve ""', 'Crea la clave'], 0, 'Usa `alumno.get("telefono")` para obtener `None` sin error.'),
        P('Une el símbolo con la estructura', [['[ ]', 'Lista'], ['{ }', 'Diccionario'], ['( )', 'Tupla']], ''),
        C('Crea `pelicula` con las claves `titulo`, `anio` y `nota`. Después agrega la clave `vista` con `True`.', '', [['isinstance(pelicula, dict)', '`pelicula` es un diccionario'], ['all(k in pelicula for k in ["titulo", "anio", "nota"])', 'Tiene las claves titulo, anio y nota'], ['pelicula.get("vista") is True', 'Tiene `"vista": True`']], 'pelicula = {"titulo": "Coco", "anio": 2017, "nota": 9.5}\npelicula["vista"] = True\nprint(pelicula)', '`pelicula["vista"] = True`')
      ]),
      L('Recorrer diccionarios', [
        I('Recorrer claves y valores', '• `.keys()`: las claves\n• `.values()`: los valores\n• `.items()`: pares (clave, valor)', 'precios = {"pan": 25, "leche": 30, "huevo": 4}\nfor producto, precio in precios.items():\n    print(f"{producto}: ${precio}")\nprint(sum(precios.values()))'),
        O('¿Qué muestra `print(sum(precios.values()))`?', ['`59`', '`3`', 'Un error', '`pan`'], 0, '25 + 30 + 4 = 59.', 'precios = {"pan": 25, "leche": 30, "huevo": 4}'),
        O('¿Qué método da los pares clave-valor?', ['`.items()`', '`.pairs()`', '`.keys()`', '`.all()`'], 0, 'items significa elementos: cada uno es un par.'),
        C('Con `inventario`, imprime cada artículo como **espada: 1** y al final el total de objetos.', 'inventario = {"espada": 1, "pocion": 5, "flecha": 20}\n', [['"espada: 1" in __salida and "flecha: 20" in __salida', 'Cada artículo como "espada: 1"'], ['"26" in __salida', 'Imprimes el total (26)'], ['".items()" in __src', 'Usas `.items()`']], 'inventario = {"espada": 1, "pocion": 5, "flecha": 20}\nfor nombre, cantidad in inventario.items():\n    print(f"{nombre}: {cantidad}")\nprint(sum(inventario.values()))', '`for nombre, cantidad in inventario.items():`')
      ]),
      L('Tuplas y conjuntos', [
        I('Tuplas y sets', '• **Tupla** `( )`: como una lista, pero **no se puede modificar**\n• **Set** `{ }`: colección **sin repetidos** y sin orden', 'punto = (10, 20)\nx, y = punto\nprint(x, y)\n\nnumeros = {1, 2, 2, 3, 3, 3}\nprint(numeros)'),
        O('¿Qué muestra `print({1, 2, 2, 3})`?', ['`{1, 2, 3}`', '`{1, 2, 2, 3}`', '`[1, 2, 3]`', 'Un error'], 0, 'Los sets eliminan los repetidos.'),
        O('¿Qué pasa con `punto[0] = 5` si `punto` es una tupla?', ['Error: las tuplas no se modifican', 'Cambia el valor', 'Agrega 5', 'Nada'], 0, 'Las tuplas son inmutables.'),
        C('Con `visitas` (que tiene repetidos) crea `unicos` como set y luego imprime cuántos visitantes únicos hay.', 'visitas = ["ana", "leo", "ana", "mia", "leo", "ana"]\n', [['unicos == {"ana", "leo", "mia"}', '`unicos` es un set sin repetidos'], ['"3" in __salida', 'Imprimes la cantidad (3)']], 'visitas = ["ana", "leo", "ana", "mia", "leo", "ana"]\nunicos = set(visitas)\nprint(len(unicos))', '`set(visitas)` y luego `len`.')
      ]),
      L('Rebanadas y comprensiones', [
        I('Rebanadas', '`lista[inicio:fin]` toma desde `inicio` hasta **antes** de `fin`. También funciona con textos.\n\n`[::-1]` invierte.', 'n = [0, 1, 2, 3, 4, 5]\nprint(n[1:4])\nprint(n[:3])\nprint(n[-2:])\nprint("python"[::-1])'),
        O('¿Qué devuelve `[0, 1, 2, 3, 4][1:3]`?', ['`[1, 2]`', '`[1, 2, 3]`', '`[0, 1, 2]`', '`[2, 3]`'], 0, 'Del índice 1 hasta antes del 3.'),
        I('Comprensión de listas', 'Crea listas en una sola línea:\n\n`[expresión for x in lista if condición]`', 'cuadrados = [n ** 2 for n in range(1, 6)]\npares = [n for n in range(10) if n % 2 == 0]\nprint(cuadrados)\nprint(pares)'),
        O('¿Qué devuelve `[x * 10 for x in [1, 2, 3]]`?', ['`[10, 20, 30]`', '`[1, 2, 3, 10]`', '`60`', '`[11, 12, 13]`'], 0, 'Multiplica cada elemento por 10.'),
        C('Con `palabras` crea `largas`: solo las de **más de 4 letras**, en mayúsculas, usando una comprensión de listas.', 'palabras = ["sol", "planeta", "luz", "galaxia", "cometa"]\n', [['largas == ["PLANETA", "GALAXIA", "COMETA"]', '`largas` es ["PLANETA", "GALAXIA", "COMETA"]'], ['"for" in __src and "[" in __src', 'Usas una comprensión de listas']], 'palabras = ["sol", "planeta", "luz", "galaxia", "cometa"]\nlargas = [p.upper() for p in palabras if len(p) > 4]\nprint(largas)', '`[p.upper() for p in palabras if len(p) > 4]`')
      ]),
      M('Misión: Agenda de contactos', [
        C('Crea `agenda`, un diccionario nombre → teléfono con 2 contactos. Escribe `def agregar(nombre, tel)` que añada un contacto y `def buscar(nombre)` que devuelva el teléfono o **"No encontrado"**. Agrega a "Leo" con "555-0101".', '', [['isinstance(agenda, dict) and len(agenda) >= 3', '`agenda` tiene al menos 3 contactos'], ['buscar("Leo") == "555-0101"', '`buscar("Leo")` devuelve "555-0101"'], ['buscar("Nadie") == "No encontrado"', 'Un nombre que no existe da "No encontrado"'], ['callable(agregar)', 'Existe `agregar`']], 'agenda = {"Ana": "555-1234", "Mía": "555-9876"}\n\ndef agregar(nombre, tel):\n    agenda[nombre] = tel\n\ndef buscar(nombre):\n    return agenda.get(nombre, "No encontrado")\n\nagregar("Leo", "555-0101")\nprint(buscar("Leo"))', '`agenda.get(nombre, "No encontrado")` devuelve el valor o el texto por defecto.')
      ])
    ]),
    U('Python pro', 'Errores, módulos, clases y archivos', [
      L('Errores y try/except', [
        I('Manejar errores', 'Cuando algo falla, Python lanza una **excepción** y se detiene. Con `try` y `except` atrapas el error y el programa sigue.', 'try:\n    n = int("hola")\nexcept ValueError:\n    print("¡Eso no es un número!")\nprint("El programa sigue")'),
        P('Une el error con su causa', [['NameError', 'Usar un nombre que no existe'], ['TypeError', 'Mezclar tipos incompatibles'], ['ZeroDivisionError', 'Dividir entre cero'], ['IndexError', 'Índice fuera de la lista']], 'Leer el nombre del error es la mitad de la solución.'),
        O('¿Qué muestra?', ['`No se puede`', 'Un error y se detiene', '`0`', '`Infinito`'], 0, 'El `except` atrapa la división entre cero.', 'try:\n    print(10 / 0)\nexcept ZeroDivisionError:\n    print("No se puede")'),
        T('En la terminal provoca un error a propósito: escribe `print(variable_inexistente)` y lee el mensaje.', [['"NameError" in __salida', 'Aparece NameError']], 'print(variable_inexistente)', 'A veces hay que equivocarse a propósito para aprender a leer los errores.'),
        C('Pide un número con `input`. Si no se puede convertir a `int`, imprime **Entrada inválida** usando `try` y `except`. (Lo probaremos con "abc".)', '', [['"Entrada inválida" in __salida', 'Con "abc" se imprime: Entrada inválida'], ['"try" in __src and "except" in __src', 'Usas `try` y `except`']], 'try:\n    n = int(input("Número: "))\n    print(n * 2)\nexcept ValueError:\n    print("Entrada inválida")', 'La conversión `int(...)` va dentro del `try`.', { in: ['abc'] })
      ]),
      L('Módulos', [
        I('import: superpoderes extra', 'Python trae **módulos** listos para usar. Se cargan con `import`.', 'import math\nimport random\n\nprint(math.sqrt(81))\nprint(math.pi)\nprint(random.randint(1, 6))\n\nfrom datetime import date\nprint(date.today().year)'),
        O('¿Qué hace `random.randint(1, 6)`?', ['Da un entero al azar entre 1 y 6', 'Siempre da 1', 'Da 6 números', 'Ordena del 1 al 6'], 0, 'Como lanzar un dado.'),
        H('Completa', '▢ math\nprint(math.▢(16))', ['import', 'sqrt'], ['include', 'root', 'require'], '`import math` y `math.sqrt` calcula la raíz cuadrada.'),
        O('¿Qué devuelve `math.floor(4.9)`?', ['`4`', '`5`', '`4.9`', '`49`'], 0, '`floor` redondea hacia abajo; `ceil`, hacia arriba.'),
        C('Importa `math` y calcula el área de un círculo de radio 3 con `math.pi`. Guárdala en `area` redondeada a 2 decimales con `round`.', '', [['area == 28.27', '`area` vale 28.27'], ['"math.pi" in __src', 'Usas `math.pi`']], 'import math\narea = round(math.pi * 3 ** 2, 2)\nprint(area)', '`round(valor, 2)` deja 2 decimales.')
      ]),
      L('Clases y objetos', [
        I('Clases: moldes de objetos', 'Una **clase** es un molde. Cada objeto creado con ella tiene sus propios datos.\n\n• `__init__` se ejecuta al crear el objeto\n• `self` es el propio objeto', 'class Mascota:\n    def __init__(self, nombre):\n        self.nombre = nombre\n        self.energia = 5\n\n    def jugar(self):\n        self.energia -= 1\n        print(f"{self.nombre} juega. Energía: {self.energia}")\n\naxo = Mascota("Axo")\naxo.jugar()'),
        O('¿Qué es `self`?', ['El propio objeto', 'Una variable global', 'El nombre de la clase', 'Un error'], 0, '`self.nombre` es el nombre de ese objeto en particular.'),
        O('¿Cuándo se ejecuta `__init__`?', ['Al crear un objeto nuevo', 'Al cerrar el programa', 'Nunca', 'Al imprimir'], 0, 'init viene de inicializar.'),
        H('Completa la clase', '▢ Robot:\n    def ▢(self, modelo):\n        self.modelo = modelo', ['class', '__init__'], ['def', 'init', 'new'], 'Las clases se crean con `class` y se inicializan con `__init__`.'),
        C('Crea `class Cuenta` con `__init__(self, titular)` que guarde `self.titular` y ponga `self.saldo = 0`, y un método `depositar(self, monto)` que sume al saldo.', '', [['Cuenta("Ana").saldo == 0', 'Al crear la cuenta, el saldo es 0'], ['Cuenta("Leo").titular == "Leo"', 'Guarda `self.titular`'], ['(lambda c: (c.depositar(100), c.depositar(50), c.saldo)[2])(Cuenta("Ana")) == 150', 'Depositar 100 y 50 deja el saldo en 150']], 'class Cuenta:\n    def __init__(self, titular):\n        self.titular = titular\n        self.saldo = 0\n\n    def depositar(self, monto):\n        self.saldo += monto', 'Dentro del método: `self.saldo += monto`.')
      ]),
      L('Archivos', [
        I('Leer y escribir archivos', 'Con `open()` trabajas con archivos. Usa `with` para que se cierren solos.\n\n• `"w"`: escribir (borra lo anterior)\n• `"a"`: agregar al final\n• `"r"`: leer', 'with open("notas.txt", "w") as f:\n    f.write("Aprender Python\\n")\n    f.write("Practicar a diario\\n")\n\nwith open("notas.txt") as f:\n    print(f.read())'),
        P('Une el modo con su uso', [['"r"', 'Leer'], ['"w"', 'Escribir y reemplazar'], ['"a"', 'Agregar al final']], ''),
        O('¿Para qué sirve `with`?', ['Cierra el archivo automáticamente', 'Abre dos archivos', 'Borra el archivo', 'Lo hace más rápido'], 0, 'Al salir del bloque `with`, el archivo se cierra.'),
        T('En la terminal escribe `open("hola.txt", "w").write("hola")` y después léelo con `open("hola.txt").read()`', [['"\'hola\'" in __salida', 'Aparece \'hola\'']], 'open("hola.txt", "w").write("hola")\nopen("hola.txt").read()', 'La primera línea muestra 4 (las letras escritas) y la segunda, el contenido.'),
        C('Escribe 3 líneas en `diario.txt`. Después léelo con `readlines()` e imprime cuántas líneas tiene.', '', [['len(open("diario.txt", encoding="utf-8").readlines()) == 3', '`diario.txt` tiene 3 líneas'], ['"3" in __salida', 'Imprimes la cantidad de líneas (3)'], ['"readlines" in __src', 'Usas `readlines()`']], 'with open("diario.txt", "w") as f:\n    f.write("Lunes: aprendí listas\\n")\n    f.write("Martes: aprendí funciones\\n")\n    f.write("Miércoles: aprendí archivos\\n")\n\nwith open("diario.txt") as f:\n    lineas = f.readlines()\nprint(len(lineas))', 'Cada línea termina con `\\n` (salto de línea).')
      ]),
      M('Misión: Mascota virtual', [
        C('Crea `class Mascota` con `nombre` y `hambre = 5`; un método `comer()` que reste 2 al hambre (mínimo 0); y un método `estado()` que **devuelva** "Hambrienta" si el hambre es mayor a 3 y "Feliz" si no.', '', [['Mascota("Axo").nombre == "Axo" and Mascota("Axo").hambre == 5', 'Al crearla tiene nombre y hambre 5'], ['Mascota("Axo").estado() == "Hambrienta"', 'Con hambre 5, `estado()` es "Hambrienta"'], ['(lambda m: (m.comer(), m.estado())[1])(Mascota("Axo")) == "Feliz"', 'Después de comer una vez está "Feliz"'], ['(lambda m: (m.comer(), m.comer(), m.comer(), m.hambre)[3])(Mascota("Axo")) == 0', 'El hambre nunca baja de 0']], 'class Mascota:\n    def __init__(self, nombre):\n        self.nombre = nombre\n        self.hambre = 5\n\n    def comer(self):\n        self.hambre = max(0, self.hambre - 2)\n\n    def estado(self):\n        if self.hambre > 3:\n            return "Hambrienta"\n        return "Feliz"\n\naxo = Mascota("Axo")\nprint(axo.estado())\naxo.comer()\nprint(axo.estado())', 'Para el mínimo usa `max(0, self.hambre - 2)`.')
      ])
    ]),
    U('Archivos, carpetas y servidores', 'os, pathlib, json, modificar archivos y cómo funciona un servidor', [
      L('Carpetas y rutas', [
        I('Tu programa también ve carpetas', 'El módulo **os** y la clase **Path** (de `pathlib`) trabajan con carpetas:\n\n• `os.listdir(".")` lista lo que hay en una carpeta\n• `os.makedirs("a/b", exist_ok=True)` crea carpetas (y las de en medio)\n• `os.path.exists(ruta)` dice si algo existe\n• `os.path.isdir(ruta)` dice si es carpeta\n• `os.remove(ruta)` borra un archivo y `os.rename(a, b)` lo renombra', 'import os\n\nos.makedirs("juegos/roblox", exist_ok=True)\nwith open("juegos/roblox/obby.txt", "w") as f:\n    f.write("Nivel 1")\n\nprint(os.listdir("juegos"))\nprint(os.path.exists("juegos/roblox/obby.txt"))\nprint(os.path.isdir("juegos"))', { archivos: { 'fotos/': null } }),
        I('pathlib: rutas como objetos', '`Path` hace lo mismo con un estilo más moderno. Unes rutas con `/` y tienes métodos listos:\n\n• `p.exists()`, `p.is_dir()`, `p.mkdir(parents=True, exist_ok=True)`\n• `p.read_text()` y `p.write_text(texto)`\n• `p.iterdir()` recorre lo que hay dentro\n• `p.name`, `p.stem` y `p.suffix` dan el nombre, sin extensión y la extensión', 'from pathlib import Path\n\ncarpeta = Path("notas")\ncarpeta.mkdir(exist_ok=True)\n(carpeta / "lunes.txt").write_text("Estudiar Python")\n\nfor p in carpeta.iterdir():\n    print(p.name, p.suffix, p.read_text())'),
        O('¿Qué hace `os.makedirs("a/b/c", exist_ok=True)`?', ['Crea las tres carpetas aunque falten las de en medio', 'Borra la carpeta c', 'Lista la carpeta a', 'Da error si ya existe'], 0, '`exist_ok=True` evita el error si ya existían.'),
        O('Si `p = Path("fotos/playa.png")`, ¿qué es `p.suffix`?', ['`.png`', '`playa`', '`fotos`', '`playa.png`'], 0, '`name` es playa.png, `stem` es playa y `suffix` es .png.'),
        H('Completa para listar la carpeta **musica**', 'import os\nfor nombre in os.▢("musica"):\n    print(nombre)', ['listdir'], ['list', 'dir', 'ls'], '`os.listdir` devuelve una lista con los nombres.'),
        C('La carpeta **mundo** tiene varios archivos. Imprime **solo** los que terminan en `.txt`, en orden alfabético, uno por línea.', 'import os\n', [['__salida.split() == ["isla.txt", "volcan.txt"]', 'Se imprimen isla.txt y volcan.txt'], ['"listdir" in __src or "iterdir" in __src or "glob" in __src', 'Lees la carpeta con código']], 'import os\n\nfor nombre in sorted(os.listdir("mundo")):\n    if nombre.endswith(".txt"):\n        print(nombre)', 'Recorre `sorted(os.listdir("mundo"))` y usa `.endswith(".txt")`.', { archivos: { 'mundo/volcan.txt': 'lava', 'mundo/isla.txt': 'arena', 'mundo/mapa.png': 'x' } }),
        C('Crea la carpeta **respaldo**, copia ahí el texto de **juego.txt** en un archivo **respaldo/juego.txt** y después borra el original con `os.remove`.', 'import os\n', [['open("respaldo/juego.txt").read() == "Nivel 7"', 'respaldo/juego.txt dice Nivel 7'], ['not os.path.exists("juego.txt")', 'juego.txt ya no existe'], ['"remove" in __src', 'Usas os.remove']], 'import os\n\nos.makedirs("respaldo", exist_ok=True)\nwith open("juego.txt") as f:\n    texto = f.read()\nwith open("respaldo/juego.txt", "w") as f:\n    f.write(texto)\nos.remove("juego.txt")', 'Lee con `open(...).read()`, escribe en la ruta nueva y al final `os.remove("juego.txt")`.', { archivos: { 'juego.txt': 'Nivel 7' } })
      ]),
      L('Modificar archivos y JSON', [
        I('Cambiar algo dentro de un archivo', 'Un archivo no se edita "en su lugar". El truco siempre es:\n\n1. **Leer** todo el texto\n2. **Cambiarlo** en memoria (por ejemplo con `replace`)\n3. **Volver a escribirlo** con `"w"`', 'with open("cuento.txt", "w") as f:\n    f.write("Había un gato gris.")\n\nwith open("cuento.txt") as f:\n    texto = f.read()\n\ntexto = texto.replace("gato", "axolote")\n\nwith open("cuento.txt", "w") as f:\n    f.write(texto)\n\nprint(open("cuento.txt").read())'),
        I('JSON: guardar diccionarios', 'Para guardar datos con estructura (puntos, nombres, opciones) usa **json**:\n\n• `json.load(f)` lee un archivo y te da un diccionario\n• `json.dump(datos, f, indent=2)` lo guarda bonito\n\nAsí guardan muchos juegos y apps su configuración.', 'import json\n\ndatos = {"nombre": "Axo", "nivel": 3, "items": ["espada"]}\nwith open("partida.json", "w") as f:\n    json.dump(datos, f, indent=2)\n\nwith open("partida.json") as f:\n    cargado = json.load(f)\n\ncargado["nivel"] += 1\nprint(cargado)'),
        O('¿Cuál es el orden correcto para cambiar una palabra en un archivo?', ['Leer, cambiar en memoria, escribir', 'Escribir, leer, cambiar', 'Solo abrir con "a"', 'Borrar y ya'], 0, 'Con `"a"` solo agregas al final; para cambiar hay que reescribir.'),
        R('Ordena para subir el nivel guardado en partida.json', ['with open("partida.json") as f:', '    datos = json.load(f)', 'datos["nivel"] += 1', 'with open("partida.json", "w") as f:', '    json.dump(datos, f)'], 'Primero cargas, luego cambias y al final guardas.'),
        C('El archivo **config.json** guarda `volumen` y `nombre`. Súmale **3** al volumen, cambia el nombre a **Axo Pro** y guarda el archivo.', 'import json\n', [['json.load(open("config.json"))["volumen"] == 8', 'El volumen guardado es 8'], ['json.load(open("config.json"))["nombre"] == "Axo Pro"', 'El nombre guardado es Axo Pro'], ['"json.dump" in __src', 'Guardas con json.dump']], 'import json\n\nwith open("config.json") as f:\n    config = json.load(f)\n\nconfig["volumen"] += 3\nconfig["nombre"] = "Axo Pro"\n\nwith open("config.json", "w") as f:\n    json.dump(config, f)', 'Carga con `json.load`, cambia las dos claves y guarda con `json.dump`.', { archivos: { 'config.json': '{"volumen": 5, "nombre": "Axo"}' } }),
        C('En **lista.txt** cada línea es un producto. Pon cada producto en **MAYÚSCULAS**, quita la línea que dice `chicle` y vuelve a guardar el archivo.', '', [['open("lista.txt").read().split() == ["PAN", "LECHE", "HUEVOS"]', 'lista.txt queda PAN, LECHE, HUEVOS'], ['"upper" in __src', 'Usas .upper()']], 'with open("lista.txt") as f:\n    lineas = f.read().splitlines()\n\nnuevas = [l.upper() for l in lineas if l != "chicle"]\n\nwith open("lista.txt", "w") as f:\n    f.write("\\n".join(nuevas))', 'Lee con `.splitlines()`, filtra y transforma, y escribe con `"\\n".join(...)`.', { archivos: { 'lista.txt': 'pan\nchicle\nleche\nhuevos' } })
      ]),
      L('Servidores', [
        I('¿Qué es un servidor?', 'Un **servidor** es un programa que se queda **esperando peticiones** y contesta cada una.\n\n• El navegador (el **cliente**) pide algo: `GET /perfil`\n• El servidor ve el **método** (GET, POST…) y la **ruta** (/perfil)\n• Responde con un **código** (200 bien, 404 no existe, 500 error) y un **cuerpo** (HTML o JSON)\n\nEl **puerto** (como 8000) es la "puerta" donde escucha.', null),
        I('Un servidor con Python', 'Python trae `http.server`. Esto corre en tu computadora (aquí no se puede abrir un puerto real):', 'from http.server import BaseHTTPRequestHandler, HTTPServer\n\nclass Manejador(BaseHTTPRequestHandler):\n    def do_GET(self):\n        if self.path == "/":\n            texto = "Inicio"\n            self.send_response(200)\n        else:\n            texto = "No encontrado"\n            self.send_response(404)\n        self.end_headers()\n        self.wfile.write(texto.encode())\n\nHTTPServer(("", 8000), Manejador).serve_forever()', { run: false }),
        I('Flask: servidores fáciles', 'En proyectos reales casi nadie usa `http.server` directo. Se usa **Flask** o **FastAPI** (`pip install flask`). Cada ruta es una función:', 'from flask import Flask, jsonify\n\napp = Flask(__name__)\n\n@app.get("/")\ndef inicio():\n    return "¡Hola desde Flask!"\n\n@app.get("/api/axo")\ndef axo():\n    return jsonify({"nombre": "Axo", "nivel": 3})\n\napp.run(port=8000)', { run: false }),
        O('¿Qué código responde un servidor cuando la ruta no existe?', ['404', '200', '500', '301'], 0, '200 es éxito, 404 no encontrado y 500 un error del servidor.'),
        O('En `GET /api/axo`, ¿cuál es la ruta?', ['`/api/axo`', '`GET`', '`api`', '`http`'], 0, '`GET` es el método; `/api/axo` es la ruta.'),
        P('Une cada parte con su significado', [['Cliente', 'Quien pide (el navegador)'], ['Servidor', 'Quien responde'], ['Ruta', 'Qué página o dato piden'], ['Puerto', 'Por dónde escucha el servidor']], ''),
        C('Por dentro, un servidor es un **enrutador**: una función que recibe método y ruta y decide qué responder. Escribe `atender(metodo, ruta)` que devuelva una tupla `(codigo, texto)`:\n\n• GET `/` → `(200, "Inicio")`\n• GET `/hola` → `(200, "Hola, Axo")`\n• POST `/hola` → `(405, "Método no permitido")`\n• cualquier otra → `(404, "No encontrado")`', 'def atender(metodo, ruta):\n    pass\n', [['atender("GET", "/") == (200, "Inicio")', 'GET / da 200 Inicio'], ['atender("GET", "/hola") == (200, "Hola, Axo")', 'GET /hola da 200'], ['atender("POST", "/hola") == (405, "Método no permitido")', 'POST /hola da 405'], ['atender("GET", "/x") == (404, "No encontrado")', 'Una ruta rara da 404']], 'def atender(metodo, ruta):\n    if ruta == "/":\n        return (200, "Inicio")\n    if ruta == "/hola":\n        if metodo != "GET":\n            return (405, "Método no permitido")\n        return (200, "Hola, Axo")\n    return (404, "No encontrado")', 'Revisa primero la ruta y dentro de `/hola` revisa el método.'),
        C('Haz una mini **API**: `api(ruta)` devuelve un **texto JSON** (usa `json.dumps`). Si la ruta es `/api/jugadores`, lee **jugadores.json** y devuelve la lista. Si es `/api/jugadores/total`, devuelve `{"total": N}`. Si no, `{"error": "No encontrado"}`.', 'import json\n\ndef api(ruta):\n    pass\n', [['json.loads(api("/api/jugadores")) == ["Ana", "Leo", "Axo"]', '/api/jugadores da la lista'], ['json.loads(api("/api/jugadores/total")) == {"total": 3}', '/total da 3'], ['json.loads(api("/nada")) == {"error": "No encontrado"}', 'Otra ruta da error']], 'import json\n\ndef api(ruta):\n    with open("jugadores.json") as f:\n        jugadores = json.load(f)\n    if ruta == "/api/jugadores":\n        return json.dumps(jugadores)\n    if ruta == "/api/jugadores/total":\n        return json.dumps({"total": len(jugadores)})\n    return json.dumps({"error": "No encontrado"})', 'Carga el archivo con `json.load` y responde con `json.dumps(...)`.', { archivos: { 'jugadores.json': '["Ana", "Leo", "Axo"]' } })
      ]),
      M('Misión: Guardado de partida', [
        C('Haz `guardar(nombre, puntos)` que guarde en **partidas/NOMBRE.json** un diccionario `{"nombre": ..., "puntos": ...}` (crea la carpeta si no existe) y `cargar(nombre)` que devuelva ese diccionario, o `None` si no existe el archivo.', 'import json\nimport os\n', [['(guardar("axo", 50) or True) and json.load(open("partidas/axo.json")) == {"nombre": "axo", "puntos": 50}', 'guardar crea partidas/axo.json'], ['(guardar("leo", 9) or True) and cargar("leo")["puntos"] == 9', 'cargar lee lo guardado'], ['cargar("nadie") is None', 'cargar devuelve None si no existe']], 'import json\nimport os\n\ndef guardar(nombre, puntos):\n    os.makedirs("partidas", exist_ok=True)\n    with open("partidas/" + nombre + ".json", "w") as f:\n        json.dump({"nombre": nombre, "puntos": puntos}, f)\n\ndef cargar(nombre):\n    ruta = "partidas/" + nombre + ".json"\n    if not os.path.exists(ruta):\n        return None\n    with open(ruta) as f:\n        return json.load(f)', 'Usa `os.makedirs(..., exist_ok=True)` y `os.path.exists` antes de abrir.')
      ])
    ])
  ]
}));
