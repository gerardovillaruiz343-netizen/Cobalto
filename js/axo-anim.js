const AXO_ANIM = {
  saludar: { nombre: 'Saludar', desc: 'Axo te saluda con la mano y te dice hola.', precio: 150, ico: 'hand' },
  programar: { nombre: 'Programar', desc: 'Axo saca su computadora y escribe código en su editor.', precio: 300, ico: 'laptop' }
};

const AXO_CODIGOS = [
  { archivo: 'axo.js', lang: 'js', cmd: 'node axo.js', sal: '¡Hola, mundo! 🦎', c: 'function saludar(nombre) {\n  return `¡Hola, ${nombre}! 🦎`;\n}\n\nconsole.log(saludar("mundo"));' },
  { archivo: 'axo.py', lang: 'py', cmd: 'python axo.py', sal: '1 2 3 ¡Despegue! 🚀', c: 'for n in range(1, 4):\n    print(n, end=" ")\n\nprint("¡Despegue! 🚀")' },
  { archivo: 'Axo.kt', lang: 'kotlin', cmd: 'kotlin Axo.kt', sal: 'Axo tiene 3 años 🎂', c: 'fun main() {\n    val edad = 3\n    println("Axo tiene $edad años 🎂")\n}' }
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
  programar() {
    const st = App.st;
    const ej = AXO_CODIGOS[Math.floor(Math.random() * AXO_CODIGOS.length)];
    const f = this.abrir('programar', '<div class="anim-burbuja">Déjame programar algo…</div><div class="anim-axo">' + axo({ tam: 210, animo: 'pensando', acc: st.acc }) + '</div>' +
      '<div class="ide" aria-hidden="true"><div class="ide-barra"><span class="ide-luces"><i></i><i></i><i></i></span><span class="ide-pestana">' + ic('file-code') + esc(ej.archivo) + '</span></div>' +
      '<div class="ide-cuerpo"><div class="ide-archivos"><span class="ide-carpeta">' + ic('folder-open') + 'mi-proyecto</span><span>' + ic('file') + 'index.html</span><span>' + ic('file') + 'estilos.css</span><span class="activo">' + ic('file-code') + esc(ej.archivo) + '</span></div>' +
      '<div class="ide-codigo"><ol class="ide-lineas"><li>1</li></ol><pre class="ide-texto"><code></code><span class="ide-cursor"></span></pre></div></div>' +
      '<div class="ide-terminal"><div class="ide-term-tit">Terminal</div><div class="ide-term-linea"><span class="ide-prompt">$</span> <span class="ide-cmd"></span></div><div class="ide-salida"></div></div>' +
      '<div class="ide-estado"><span class="ide-ok">' + ic('circle-check') + 'Sin errores</span><span>' + (ej.lang === 'py' ? 'Python' : ej.lang === 'kotlin' ? 'Kotlin' : 'JavaScript') + '</span></div></div>', 'Axo programa en su computadora');
    const caja = $('.anim-axo', f);
    const ide = $('.ide', f);
    const code = $('.ide-texto code', f);
    const lineas = $('.ide-lineas', f);
    const burbuja = $('.anim-burbuja', f);
    this.luego(1000, () => {
      caja.innerHTML = axo({ tam: 210, animo: 'normal', pose: 'laptop', acc: st.acc });
      caja.classList.add('saca');
      burbuja.classList.add('oculta');
      Son.play('tap');
    });
    this.luego(1500, () => ide.classList.add('visible'));
    let i = 0;
    const escribir = () => {
      if (!this.fondo) return;
      i = this.quieto() ? ej.c.length : Math.min(ej.c.length, i + (ej.c[i] === ' ' ? 2 : 1));
      const t = ej.c.slice(0, i);
      code.innerHTML = resaltar(t, ej.lang);
      const n = t.split('\n').length;
      if (lineas.children.length !== n) lineas.innerHTML = Array.from({ length: n }, (_, k) => '<li' + (k === n - 1 ? ' class="act"' : '') + '>' + (k + 1) + '</li>').join('');
      if (i < ej.c.length) this.timers.push(setTimeout(escribir, ej.c[i - 1] === '\n' ? 110 : 22 + Math.random() * 30));
      else this.luego(500, ejecutar);
    };
    const ejecutar = () => {
      const cmd = $('.ide-cmd', f);
      let k = 0;
      const tecla = () => {
        if (!this.fondo) return;
        k = this.quieto() ? ej.cmd.length : k + 1;
        cmd.textContent = ej.cmd.slice(0, k);
        if (k < ej.cmd.length) this.timers.push(setTimeout(tecla, 45));
        else this.luego(450, () => {
          $('.ide-salida', f).textContent = ej.sal;
          f.querySelector('.ide-terminal').classList.add('listo');
          caja.innerHTML = axo({ tam: 210, animo: 'celebra', pose: 'laptop', acc: st.acc });
          burbuja.textContent = '¡Funcionó! 🎉';
          burbuja.classList.remove('oculta');
          Son.play('logro');
          if (!this.quieto()) confeti(36);
          this.luego(3200, () => this.cerrar());
        });
      };
      tecla();
    };
    this.luego(1900, escribir);
  }
};
