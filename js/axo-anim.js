const AXO_ANIM = {
  saludar: { nombre: 'Saludar', desc: 'Axo te saluda con la mano y te dice hola.', precio: 150, ico: 'hand' },
  programar: { nombre: 'Programar', desc: 'Axo se pone sus lentes, programa una app que cambia un archivo y te muestra el resultado.', precio: 300, ico: 'laptop' }
};

const AXO_CODIGOS = [
  { archivo: 'app.js', datos: 'pagina.json', lang: 'js', nom: 'JavaScript', cmd: 'node app.js', sal: 'Título: ¡Hola, Axo! 🦎',
    c: 'const fs = require("fs");\n\nconst pagina = JSON.parse(fs.readFileSync("pagina.json", "utf8"));\npagina.titulo = "¡Hola, Axo! 🦎";\nfs.writeFileSync("pagina.json", JSON.stringify(pagina));\n\nconsole.log("Título:", pagina.titulo);',
    app: { plat: 'web', nombre: 'mi-pagina.com', ico: 'globe', color: '#f7c948', tinta: '#2b2100', etiqueta: 'Título de la página', antes: 'Bienvenido', despues: '¡Hola, Axo! 🦎' } },
  { archivo: 'juego.py', datos: 'partida.json', lang: 'py', nom: 'Python', cmd: 'python juego.py', sal: 'Puntos: 250',
    c: 'import json\n\nwith open("partida.json") as f:\n    partida = json.load(f)\n\npartida["puntos"] += 130\n\nwith open("partida.json", "w") as f:\n    json.dump(partida, f)\n\nprint("Puntos:", partida["puntos"])',
    app: { plat: 'android', nombre: 'Mi juego', ico: 'gamepad-2', color: '#3776ab', tinta: '#fff', etiqueta: 'Puntos', antes: '120', despues: '250', barra: 300 } },
  { archivo: 'Main.java', datos: 'config.txt', lang: 'java', nom: 'Java', cmd: 'java Main.java', sal: 'volumen=8',
    c: 'import java.nio.file.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Path ruta = Path.of("config.txt");\n        String texto = Files.readString(ruta);\n        texto = texto.replace("volumen=5", "volumen=8");\n        Files.writeString(ruta, texto);\n        System.out.println(texto);\n    }\n}',
    app: { plat: 'android', nombre: 'Ajustes', ico: 'settings', color: '#b45309', tinta: '#fff', etiqueta: 'Volumen', antes: '5', despues: '8', barra: 10 } },
  { archivo: 'Perfil.kt', datos: 'perfil.txt', lang: 'kotlin', nom: 'Kotlin', cmd: 'kotlin Perfil.kt', sal: 'Nombre: Axo Pro ⭐',
    c: 'import java.io.File\n\nfun main() {\n    val archivo = File("perfil.txt")\n    val nombre = archivo.readText()\n    archivo.writeText("$nombre Pro ⭐")\n    println("Nombre: ${archivo.readText()}")\n}',
    app: { plat: 'android', nombre: 'Perfil', ico: 'user', color: '#7f52ff', tinta: '#fff', etiqueta: 'Nombre', antes: 'Axo', despues: 'Axo Pro ⭐' } },
  { archivo: 'Notas.swift', datos: 'nota.txt', lang: 'swift', nom: 'Swift', cmd: 'swift Notas.swift', sal: 'COMPRAR TACOS 🌮',
    c: 'import Foundation\n\nlet ruta = "nota.txt"\nvar nota = try String(contentsOfFile: ruta, encoding: .utf8)\nnota = nota.uppercased() + " 🌮"\ntry nota.write(toFile: ruta, atomically: true, encoding: .utf8)\nprint(nota)',
    app: { plat: 'iphone', nombre: 'Notas', ico: 'notebook-pen', color: '#f05138', tinta: '#fff', etiqueta: 'Nota', antes: 'Comprar tacos', despues: 'COMPRAR TACOS 🌮' } },
  { archivo: 'Tienda.cs', datos: 'precio.txt', lang: 'csharp', nom: 'C#', cmd: 'dotnet run', sal: 'Precio: $40',
    c: 'using System;\nusing System.IO;\n\nint precio = int.Parse(File.ReadAllText("precio.txt"));\nprecio -= 10;\nFile.WriteAllText("precio.txt", precio.ToString());\nConsole.WriteLine($"Precio: ${precio}");',
    app: { plat: 'windows', nombre: 'Tienda', ico: 'shopping-cart', color: '#7c3aed', tinta: '#fff', etiqueta: 'Precio de la pizza 🍕', antes: '$50', despues: '$40' } },
  { archivo: 'vidas.cpp', datos: 'vidas.txt', lang: 'cpp', nom: 'C++', cmd: 'g++ vidas.cpp && ./a.out', sal: 'Vidas: 5',
    c: '#include <fstream>\n#include <iostream>\nusing namespace std;\n\nint main() {\n    int vidas;\n    ifstream entrada("vidas.txt");\n    entrada >> vidas;\n    ofstream("vidas.txt") << vidas + 2;\n    cout << "Vidas: " << vidas + 2 << endl;\n}',
    app: { plat: 'windows', nombre: 'Aventura de Axo', ico: 'heart', color: '#00599c', tinta: '#fff', etiqueta: 'Vidas', antes: '❤️❤️❤️', despues: '❤️❤️❤️❤️❤️' } },
  { archivo: 'clima.c', datos: 'temp.txt', lang: 'c', nom: 'C', cmd: 'gcc clima.c && ./a.out', sal: 'Temperatura: 25°C',
    c: '#include <stdio.h>\n\nint main() {\n    int t;\n    FILE *f = fopen("temp.txt", "r");\n    fscanf(f, "%d", &t);\n    fclose(f);\n    f = fopen("temp.txt", "w");\n    fprintf(f, "%d", t + 5);\n    fclose(f);\n    printf("Temperatura: %d°C\\n", t + 5);\n    return 0;\n}',
    app: { plat: 'iphone', nombre: 'Clima', ico: 'thermometer', color: '#5c6bc0', tinta: '#fff', etiqueta: 'Temperatura', antes: '20°C', despues: '25°C' } },
  { archivo: 'Monedas.luau', datos: 'monedas.txt', lang: 'luau', nom: 'Luau', cmd: 'lune run Monedas', sal: 'Monedas: 110',
    c: 'local fs = require("@lune/fs")\n\nlocal monedas = tonumber(fs.readFile("monedas.txt"))\nmonedas += 100\nfs.writeFile("monedas.txt", tostring(monedas))\nprint("Monedas:", monedas)',
    app: { plat: 'roblox', nombre: 'Obby de Axo', ico: 'coins', color: '#e2231a', tinta: '#fff', etiqueta: 'Monedas 🪙', antes: '10', despues: '110' } }
];

const AxoAnim = {
  fondo: null,
  timers: [],
  tiene(id) {
    return (App.st.animaciones || []).indexOf(id) >= 0;
  },
  quieto() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  },
  luego(ms, f) {
    this.timers.push(setTimeout(f, this.quieto() ? Math.min(ms, 60) : ms));
  },
  cerrar() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    const f = this.fondo;
    this.fondo = null;
    if (!f) return;
    document.removeEventListener('keydown', this.tecla);
    f.classList.add('saliendo');
    setTimeout(() => f.remove(), 220);
  },
  abrir(clase, html, etiqueta) {
    this.cerrar();
    const f = document.createElement('div');
    f.className = 'anim-fondo';
    f.setAttribute('role', 'dialog');
    f.setAttribute('aria-modal', 'true');
    f.setAttribute('aria-label', etiqueta);
    f.innerHTML = '<div class="anim-escena ' + clase + '">' + html + '</div><button class="anim-cerrar btn-x" aria-label="Cerrar">' + ic('x') + '</button>';
    document.body.appendChild(f);
    iconos(f);
    f.addEventListener('click', () => this.cerrar());
    this.tecla = e => {
      if (e.key === 'Escape') this.cerrar();
    };
    document.addEventListener('keydown', this.tecla);
    this.fondo = f;
    return f;
  },
  jugar(id) {
    if (id === 'saludar') return this.saludar();
    if (id === 'programar') return this.programar();
  },
  saludar() {
    const st = App.st;
    const f = this.abrir('saludar', '<div class="anim-burbuja">¡Hola' + (st.nombre ? ', ' + esc(st.nombre) : '') + '! 👋</div><div class="anim-axo">' + axo({ tam: 230, animo: 'feliz', brazos: 'saluda', acc: st.acc }) + '</div>', 'Axo te saluda');
    Son.play('abrir');
    this.luego(1600, () => {
      const b = $('.anim-burbuja', f);
      if (b) b.textContent = '¿Programamos algo hoy?';
    });
    this.luego(3800, () => this.cerrar());
  },
  appHtml(a, valor) {
    const plat = { web: ['Navegador', 'globe'], android: ['Android', 'smartphone'], iphone: ['iPhone', 'smartphone'], windows: ['Computadora', 'monitor'], roblox: ['Roblox', 'gamepad-2'] }[a.plat];
    const barra = a.barra ? '<div class="ma-barra"><i style="width:' + Math.round(Number(valor) / a.barra * 100) + '%"></i></div>' : '';
    const cabeza = a.plat === 'web' ? '<div class="ma-url">' + ic('lock') + esc(a.nombre) + '</div>' : a.plat === 'windows' ? '<div class="ma-ventana"><span>' + ic(a.ico) + esc(a.nombre) + '</span><span class="ma-botones"><i></i><i></i><i></i></span></div>' : a.plat === 'roblox' ? '' : '<div class="ma-status"><span>9:41</span><span class="ma-isla"></span><span>' + ic('wifi') + '</span></div>';
    const titulo = a.plat === 'roblox' ? '<div class="ma-titulo ma-tabla">' + ic('trophy') + 'Tabla</div>' : '<div class="ma-titulo">' + ic(a.ico) + esc(a.nombre) + '</div>';
    return cabeza + titulo + '<div class="ma-cuerpo"><span class="ma-etiqueta">' + esc(a.etiqueta) + '</span><span class="ma-valor">' + esc(valor) + '</span>' + barra + '</div><div class="ma-pie">' + ic(plat[1]) + plat[0] + '</div>';
  },
  programar() {
    const st = App.st;
    const ej = AXO_CODIGOS[Math.floor(Math.random() * AXO_CODIGOS.length)];
    const a = ej.app;
    const f = this.abrir('programar', '<div class="anim-burbuja oculta">Voy a programar algo…</div><div class="anim-axo">' + axo({ tam: 210, animo: 'normal', acc: st.acc }) + '</div>' +
      '<div class="anim-panel">' +
      '<div class="mini-app plat-' + a.plat + '" style="--ma:' + a.color + ';--ma-t:' + a.tinta + '" aria-hidden="true"><div class="ma-sello">' + ic('code-xml') + 'Hecha con ' + esc(ej.nom) + '</div>' + this.appHtml(a, a.antes) + '</div>' +
      '<div class="ide" aria-hidden="true"><div class="ide-barra"><span class="ide-luces"><i></i><i></i><i></i></span><span class="ide-pestana">' + ic('file-code') + esc(ej.archivo) + '</span></div>' +
      '<div class="ide-cuerpo"><div class="ide-archivos"><span class="ide-carpeta">' + ic('folder-open') + 'mi-app</span><span class="ide-dato">' + ic('file-text') + esc(ej.datos) + '</span><span class="activo">' + ic('file-code') + esc(ej.archivo) + '</span></div>' +
      '<div class="ide-codigo"><ol class="ide-lineas"><li>1</li></ol><pre class="ide-texto"><code></code><span class="ide-cursor"></span></pre></div></div>' +
      '<div class="ide-terminal"><div class="ide-term-tit">Terminal</div><div class="ide-term-linea"><span class="ide-prompt">$</span> <span class="ide-cmd"></span></div><div class="ide-salida"></div></div>' +
      '<div class="ide-estado"><span class="ide-ok">' + ic('circle-check') + 'Sin errores</span><span>' + esc(ej.nom) + '</span></div></div></div>', 'Axo programa en su computadora');
    const caja = $('.anim-axo', f);
    const ide = $('.ide', f);
    const app = $('.mini-app', f);
    const code = $('.ide-texto code', f);
    const lineas = $('.ide-lineas', f);
    const burbuja = $('.anim-burbuja', f);
    const vivo = () => !!this.fondo && this.fondo === f;
    if (Math.max(...ej.c.split('\n').map(l => l.length)) > 44) ide.classList.add('ancho');
    this.luego(80, () => app.classList.add('visible'));
    this.luego(1500, () => {
      caja.innerHTML = axo({ tam: 210, animo: 'normal', acc: st.acc, lentes: true, lentesCae: true });
      Son.play('tap');
    });
    this.luego(2500, () => {
      caja.innerHTML = axo({ tam: 210, animo: 'feliz', acc: st.acc, lentes: true });
      burbuja.classList.remove('oculta');
    });
    this.luego(4300, () => {
      caja.innerHTML = axo({ tam: 210, animo: 'normal', pose: 'laptop', acc: st.acc, lentes: true });
      caja.classList.add('saca');
      burbuja.classList.add('oculta');
      app.classList.remove('visible');
      Son.play('tap');
    });
    this.luego(4800, () => ide.classList.add('visible'));
    let i = 0;
    const escribir = () => {
      if (!vivo()) return;
      i = this.quieto() ? ej.c.length : Math.min(ej.c.length, i + (ej.c[i] === ' ' ? 4 : 1));
      const t = ej.c.slice(0, i);
      code.innerHTML = resaltar(t, ej.lang);
      const n = t.split('\n').length;
      if (lineas.children.length !== n) lineas.innerHTML = Array.from({ length: n }, (_, k) => '<li' + (k === n - 1 ? ' class="act"' : '') + '>' + (k + 1) + '</li>').join('');
      const pre = $('.ide-codigo', f);
      if (pre) pre.scrollTop = pre.scrollHeight;
      if (i < ej.c.length) this.timers.push(setTimeout(escribir, ej.c[i - 1] === '\n' ? 90 : 14 + Math.random() * 20));
      else this.luego(450, ejecutar);
    };
    const ejecutar = () => {
      const cmd = $('.ide-cmd', f);
      let k = 0;
      const tecla = () => {
        if (!vivo()) return;
        k = this.quieto() ? ej.cmd.length : k + 1;
        cmd.textContent = ej.cmd.slice(0, k);
        if (k < ej.cmd.length) this.timers.push(setTimeout(tecla, 40));
        else this.luego(450, () => {
          $('.ide-salida', f).textContent = ej.sal;
          f.querySelector('.ide-terminal').classList.add('listo');
          const dato = $('.ide-dato', f);
          if (dato) dato.classList.add('cambio');
          this.luego(1300, mostrar);
        });
      };
      tecla();
    };
    const mostrar = () => {
      ide.classList.remove('visible');
      this.luego(300, () => {
        app.innerHTML = '<div class="ma-sello">' + ic('code-xml') + 'Hecha con ' + esc(ej.nom) + '</div>' + this.appHtml(a, a.despues);
        iconos(app);
        const v = $('.ma-valor', app);
        v.insertAdjacentHTML('beforebegin', '<span class="ma-antes">' + esc(a.antes) + '</span>');
        app.classList.add('visible', 'cambiada');
        caja.innerHTML = axo({ tam: 210, animo: 'celebra', acc: st.acc, lentes: true });
        burbuja.textContent = '¡Listo! Cambié el valor 🎉';
        burbuja.classList.remove('oculta');
        Son.play('logro');
        if (!this.quieto()) confeti(36);
        this.luego(4200, () => this.cerrar());
      });
    };
    this.luego(5200, escribir);
  }
};
