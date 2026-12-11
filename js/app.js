const App = { st: null, rutaPrev: null, nodoAbierto: null, labTab: 'py', webTab: 'html', chTab: 'simbolos', recien: null, limpiarVista: null };
const CLAVE = 'cobalto:v1';
const CORAZON_MS = 20 * 60 * 1000;
const OFFS = [0, -54, -80, -54, 0, 54, 80, 54];
const DIAS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

const NAV = [
  { r: 'aprender', t: 'Aprender', i: 'house' },
  { r: 'practica', t: 'Práctica', i: 'dumbbell' },
  { r: 'lab', t: 'Laboratorio', i: 'terminal' },
  { r: 'misiones', t: 'Misiones', i: 'target' },
  { r: 'chuleta', t: 'Chuleta', i: 'book-open' },
  { r: 'tienda', t: 'Tienda', i: 'store' },
  { r: 'perfil', t: 'Perfil', i: 'circle-user' },
  { r: 'ajustes', t: 'Ajustes', i: 'settings' }
];
const NAV_MOVIL = ['aprender', 'lab', 'chuleta', 'misiones', 'perfil'];

const ELOGIOS = ['¡Excelente!', '¡Muy bien!', '¡Correcto!', '¡Así se hace!', '¡Perfecto!', '¡Lo tienes!', '¡Genial!', '¡Bien pensado!'];
const FRASES_FIN = [
  'Cada lección te acerca a programar de verdad.',
  'Tu cerebro acaba de crear nuevas conexiones.',
  'Los errores de hoy son los aciertos de mañana.',
  'Constancia antes que velocidad. ¡Sigue así!',
  'Ya sabes más que ayer. Eso es progreso real.'
];
const CONSEJOS = [
  'Equivocarte es parte de aprender: tus errores vuelven en la práctica para que los domines.',
  'Escribe el código tú en vez de copiarlo: tus dedos también aprenden.',
  'Lee los mensajes de error con calma: casi siempre dicen la línea y la causa.',
  'Diez minutos diarios valen más que dos horas un solo día.',
  'Explica en voz alta lo que hace tu código. Si puedes explicarlo, lo entiendes.',
  'En el Laboratorio puedes experimentar sin miedo: nada se rompe.',
  '¿Te atoraste? Usa la pista. Ver la solución también enseña si luego la escribes tú.',
  'Paréntesis, llaves y corchetes siempre van en pareja: lo que abres, lo cierras.'
];

const TIENDA = [
  { id: 'recarga', nombre: 'Recarga de corazones', desc: 'Vuelve a tener 5 corazones al instante.', precio: 120, ico: 'heart', color: 'var(--coral)' },
  { id: 'congelar', nombre: 'Protector de racha', desc: 'Cuida tu racha si un día no practicas. Puedes guardar 2.', precio: 200, ico: 'snowflake', color: '#2fb4f0' },
  { id: 'boost', nombre: 'Doble XP', desc: 'Gana el doble de XP durante 15 minutos.', precio: 150, ico: 'zap', color: 'var(--oro)' }
];

const ACCESORIOS = {
  gafas: { nombre: 'Lentes de programador', precio: 100 },
  mono: { nombre: 'Moño rosa', precio: 120 },
  gorra: { nombre: 'Gorra dorada', precio: 150 },
  bufanda: { nombre: 'Bufanda roja', precio: 180 },
  audifonos: { nombre: 'Audífonos', precio: 220 },
  mago: { nombre: 'Sombrero de mago', precio: 320 },
  corona: { nombre: 'Corona', precio: 500 }
};

const MISIONES = [
  { id: 'xp', txt: n => 'Gana ' + n + ' XP', metas: [30, 50, 80], ico: 'zap' },
  { id: 'lecciones', txt: n => 'Completa ' + n + ' lecciones', metas: [2, 3, 4], ico: 'book-open' },
  { id: 'perfecta', txt: n => (n > 1 ? 'Termina ' + n + ' lecciones sin errores' : 'Termina una lección sin errores'), metas: [1, 2], ico: 'sparkles' },
  { id: 'combo', txt: n => 'Logra ' + n + ' respuestas seguidas bien', metas: [5, 8, 12], ico: 'flame' },
  { id: 'retos', txt: n => (n > 1 ? 'Supera ' + n + ' retos de código' : 'Supera un reto de código'), metas: [1, 2, 3], ico: 'code-xml' },
  { id: 'terminal', txt: n => 'Ejecuta código ' + n + ' veces', metas: [3, 5, 8], ico: 'terminal' },
  { id: 'correctas', txt: n => 'Responde bien ' + n + ' ejercicios', metas: [15, 25, 40], ico: 'circle-check' },
  { id: 'practica', txt: () => 'Completa una sesión de práctica', metas: [1], ico: 'dumbbell' }
];

const LOGROS = [
  { id: 'primera', nombre: 'Primer paso', desc: 'Completa tu primera lección', ico: 'footprints', v: s => [s.stats.lecciones, 1] },
  { id: 'racha3', nombre: 'En llamas', desc: 'Llega a 3 días de racha', ico: 'flame', v: s => [s.rachaMax, 3] },
  { id: 'racha7', nombre: 'Semana perfecta', desc: 'Llega a 7 días de racha', ico: 'calendar-check', v: s => [s.rachaMax, 7] },
  { id: 'racha30', nombre: 'Imparable', desc: 'Llega a 30 días de racha', ico: 'crown', v: s => [s.rachaMax, 30] },
  { id: 'xp100', nombre: 'Aprendiz', desc: 'Gana 100 XP', ico: 'zap', v: s => [s.xp, 100] },
  { id: 'xp1000', nombre: 'En órbita', desc: 'Gana 1000 XP', ico: 'rocket', v: s => [s.xp, 1000] },
  { id: 'xp5000', nombre: 'Leyenda', desc: 'Gana 5000 XP', ico: 'trophy', v: s => [s.xp, 5000] },
  { id: 'perfecta', nombre: 'Sin errores', desc: 'Termina una lección perfecta', ico: 'sparkles', v: s => [s.stats.perfectas, 1] },
  { id: 'perfecta10', nombre: 'Precisión láser', desc: 'Termina 10 lecciones perfectas', ico: 'target', v: s => [s.stats.perfectas, 10] },
  { id: 'combo10', nombre: 'Combo x10', desc: 'Responde 10 seguidas bien', ico: 'flame', v: s => [s.stats.comboMax, 10] },
  { id: 'retos10', nombre: 'Manos al código', desc: 'Supera 10 retos de código', ico: 'code-xml', v: s => [s.stats.retos, 10] },
  { id: 'terminal25', nombre: 'Hacker de terminal', desc: 'Ejecuta código 25 veces', ico: 'terminal', v: s => [s.stats.ejecuciones, 25] },
  { id: 'prueba', nombre: 'Examen aprobado', desc: 'Aprueba una prueba de unidad', ico: 'medal', v: s => [Object.keys(s.pruebas).length, 1] },
  { id: 'poliglota', nombre: 'Políglota', desc: 'Practica 4 cursos distintos', ico: 'globe', v: s => [Object.keys(s.stats.cursos).length, 4] },
  { id: 'u-html', nombre: 'Constructor web', desc: 'Termina la unidad 1 de HTML', ico: 'file-code', v: () => [unidadCompleta('html', 0) ? 1 : 0, 1] },
  { id: 'u-css', nombre: 'Diseñador', desc: 'Termina la unidad 1 de CSS', ico: 'palette', v: () => [unidadCompleta('css', 0) ? 1 : 0, 1] },
  { id: 'u-js', nombre: 'Mago de JavaScript', desc: 'Termina la unidad 1 de JavaScript', ico: 'braces', v: () => [unidadCompleta('js', 0) ? 1 : 0, 1] },
  { id: 'u-py', nombre: 'Pythonista', desc: 'Termina la unidad 1 de Python', ico: 'square-terminal', v: () => [unidadCompleta('py', 0) ? 1 : 0, 1] },
  { id: 'estilo', nombre: 'Con estilo', desc: 'Compra un accesorio para Axo', ico: 'shirt', v: s => [s.compras.length, 1] },
  { id: 'madrugador', nombre: 'Madrugador', desc: 'Estudia antes de las 8 de la mañana', ico: 'sunrise', v: s => [s.stats.madrugador ? 1 : 0, 1] },
  { id: 'nocturno', nombre: 'Búho nocturno', desc: 'Estudia después de las 10 de la noche', ico: 'moon-star', v: s => [s.stats.nocturno ? 1 : 0, 1] }
];

const EJEMPLOS = {
  py: [
    { t: 'Hola mundo', c: 'print("¡Hola, mundo!")\nnombre = "Axo"\nprint(f"Me llamo {nombre} y aprendo Python")\n' },
    { t: 'Adivina el número', c: 'import random\n\nsecreto = random.randint(1, 10)\nintento = int(input("Adivina un número del 1 al 10: "))\nif intento == secreto:\n    print("¡Ganaste! 🎉")\nelse:\n    print(f"Era el {secreto}. ¡Inténtalo otra vez!")\n' },
    { t: 'Tabla de multiplicar', c: 'n = 7\nfor i in range(1, 11):\n    print(f"{n} x {i} = {n * i}")\n' },
    { t: 'Clase Mascota', c: 'class Mascota:\n    def __init__(self, nombre):\n        self.nombre = nombre\n        self.energia = 3\n\n    def jugar(self):\n        if self.energia > 0:\n            self.energia -= 1\n            print(f"{self.nombre} juega. Energía: {self.energia}")\n        else:\n            print(f"{self.nombre} necesita dormir")\n\naxo = Mascota("Axo")\nfor _ in range(4):\n    axo.jugar()\n' },
    { t: 'Archivos', c: 'with open("diario.txt", "w") as f:\n    f.write("Hoy aprendí Python\\n")\n    f.write("Mañana sigo\\n")\n\nwith open("diario.txt") as f:\n    for linea in f:\n        print("•", linea.strip())\n' }
  ],
  js: [
    { t: 'Hola mundo', c: 'console.log("¡Hola, mundo!");\nconst nombre = "Axo";\nconsole.log(`Me llamo ${nombre}`);\n' },
    { t: 'FizzBuzz', c: 'for (let i = 1; i <= 15; i++) {\n  if (i % 15 === 0) console.log("FizzBuzz");\n  else if (i % 3 === 0) console.log("Fizz");\n  else if (i % 5 === 0) console.log("Buzz");\n  else console.log(i);\n}\n' },
    { t: 'Objetos y arreglos', c: 'const equipo = [\n  { nombre: "Ana", puntos: 30 },\n  { nombre: "Leo", puntos: 45 },\n  { nombre: "Mía", puntos: 38 }\n];\nconst mejor = equipo.reduce((a, b) => (b.puntos > a.puntos ? b : a));\nconsole.log("Ganador:", mejor.nombre);\nconsole.log(equipo.map(j => j.puntos));\n' },
    { t: 'Temporizador', c: 'console.log("3...");\nsetTimeout(() => console.log("2..."), 400);\nsetTimeout(() => console.log("1..."), 800);\nsetTimeout(() => console.log("¡Despegue! 🚀"), 1200);\n' }
  ],
  web: [
    { t: 'Tarjeta', html: '<div class="tarjeta">\n  <h1>Axo</h1>\n  <p>Aprendiendo a programar en Cobalto.</p>\n  <button>Seguir</button>\n</div>', css: 'body {\n  font-family: sans-serif;\n  background: #dbe6ff;\n  display: grid;\n  place-items: center;\n  min-height: 90vh;\n}\n.tarjeta {\n  background: white;\n  padding: 24px;\n  border-radius: 20px;\n  text-align: center;\n}\nbutton {\n  background: #1747d1;\n  color: white;\n  border: 0;\n  padding: 10px 20px;\n  border-radius: 12px;\n}', js: 'document.querySelector("button").addEventListener("click", () => {\n  document.querySelector("button").textContent = "¡Siguiendo! ✓";\n});' },
    { t: 'Contador', html: '<h1 id="n">0</h1>\n<button id="mas">+1</button>', css: 'body {\n  font-family: sans-serif;\n  text-align: center;\n}\nbutton {\n  font-size: 20px;\n  padding: 8px 20px;\n}', js: 'let n = 0;\ndocument.querySelector("#mas").addEventListener("click", () => {\n  n++;\n  document.querySelector("#n").textContent = n;\n  console.log("Clics:", n);\n});' },
    { t: 'Pelota animada', html: '<div class="pelota"></div>', css: '.pelota {\n  width: 60px;\n  height: 60px;\n  border-radius: 50%;\n  background: #1747d1;\n  animation: rebote 0.8s infinite alternate ease-in;\n}\n@keyframes rebote {\n  to { transform: translateY(120px); }\n}', js: '' }
  ]
};

function estadoNuevo() {
  let oscuro = false;
  try { oscuro = window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) {}
  return {
    v: 1, nombre: '', creado: Date.now(), curso: 'html', meta: 20,
    xp: 0, gemas: 120, corazones: 5, corRecarga: Date.now(),
    racha: 0, rachaMax: 0, ultimoDia: null, congelados: 0, dias: [],
    xpDias: {}, hechas: {}, cofres: {}, pruebas: {}, errores: {},
    misiones: null, logros: {}, compras: [], acc: null, boostHasta: 0,
    stats: { lecciones: 0, correctas: 0, respuestas: 0, ejecuciones: 0, perfectas: 0, comboMax: 0, retos: 0, practicas: 0, segundos: 0, cursos: {}, madrugador: false, nocturno: false },
    ajustes: { sonido: true, volumen: 0.7, vibrar: true, oscuro, ilimitado: false, axo3d: true, voz: true, vozAuto: true, vozVel: 1, vozProv: 'navegador', ia: 'basica' },
    lab: {}, onboard: false, animaciones: []
  };
}

function cargarEstado() {
  const base = estadoNuevo();
  let s = null;
  try { s = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) {}
  if (!s || typeof s !== 'object') return base;
  const st = Object.assign(base, s);
  st.stats = Object.assign(estadoNuevo().stats, s.stats || {});
  st.ajustes = Object.assign(estadoNuevo().ajustes, s.ajustes || {});
  if (!CURSOS[st.curso]) st.curso = 'html';
  return st;
}

function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(App.st)); } catch (e) {}
  if (typeof Cuenta !== 'undefined') Cuenta.programar();
}

function aplicarTema() {
  const oscuro = !!App.st.ajustes.oscuro;
  document.documentElement.dataset.tema = oscuro ? 'noche' : 'dia';
  const m = $('meta[name="theme-color"]');
  if (m) m.setAttribute('content', oscuro ? '#08132b' : '#1747d1');
}

function regenerarCorazones() {
  const st = App.st;
  if (st.corazones >= 5) {
    st.corazones = 5;
    return;
  }
  const pasos = Math.floor((Date.now() - st.corRecarga) / CORAZON_MS);
  if (pasos > 0) {
    st.corazones = Math.min(5, st.corazones + pasos);
    st.corRecarga += pasos * CORAZON_MS;
    guardar();
  }
}

function perderCorazon() {
  const st = App.st;
  if (st.ajustes.ilimitado) return;
  if (st.corazones >= 5) st.corRecarga = Date.now();
  st.corazones = Math.max(0, st.corazones - 1);
  Son.play('corazon');
}

function msProxCorazon() {
  return Math.max(0, CORAZON_MS - (Date.now() - App.st.corRecarga));
}

function xpHoy() {
  return App.st.xpDias[hoy()] || 0;
}

function rachaHoy() {
  return App.st.ultimoDia === hoy();
}

function revisarRacha() {
  const st = App.st;
  if (!st.ultimoDia) return;
  const dif = diasEntre(st.ultimoDia, hoy());
  if (dif <= 1) return;
  const faltan = dif - 1;
  if (st.congelados >= faltan && st.racha > 0) {
    st.congelados -= faltan;
    st.ultimoDia = sumarDias(hoy(), -1);
    setTimeout(() => toast(ic('snowflake') + ' Tu protector cuidó tu racha de ' + st.racha + ' días', 'info', 4000), 800);
  } else st.racha = 0;
  guardar();
}

function registrarDia() {
  const st = App.st;
  const d = hoy();
  if (st.ultimoDia === d) return false;
  const dif = st.ultimoDia ? diasEntre(st.ultimoDia, d) : 99;
  st.racha = dif === 1 ? st.racha + 1 : 1;
  st.ultimoDia = d;
  st.rachaMax = Math.max(st.rachaMax, st.racha);
  if (st.dias.indexOf(d) < 0) {
    st.dias.push(d);
    if (st.dias.length > 120) st.dias.shift();
  }
  return true;
}

function sumarXp(n) {
  const st = App.st;
  const total = n * (Date.now() < st.boostHasta ? 2 : 1);
  st.xp += total;
  const d = hoy();
  st.xpDias[d] = (st.xpDias[d] || 0) + total;
  progresoMision('xp', total);
  return total;
}

function misionesHoy() {
  const st = App.st;
  const d = hoy();
  if (st.misiones && st.misiones.dia === d) return st.misiones;
  const r = semilla('cobalto' + d);
  const sel = barajar(MISIONES, r).slice(0, 3);
  st.misiones = {
    dia: d,
    lista: sel.map(m => {
      const k = Math.floor(r() * m.metas.length);
      return { id: m.id, meta: m.metas[k], prog: 0, cobrada: false, premio: 10 + k * 5 + (m.id === 'practica' ? 5 : 0) };
    })
  };
  guardar();
  return st.misiones;
}

function progresoMision(id, n, abs) {
  const ms = misionesHoy();
  ms.lista.forEach(m => {
    if (m.id !== id || m.prog >= m.meta) return;
    m.prog = abs != null ? Math.max(m.prog, abs) : m.prog + n;
    if (m.prog >= m.meta) {
      m.prog = m.meta;
      const def = MISIONES.find(x => x.id === m.id);
      setTimeout(() => toast(ic('target') + ' Misión cumplida: ' + esc(def.txt(m.meta)) + '. ¡Reclama tu premio!', 'info', 3200), 300);
    }
  });
}

function revisarLogros() {
  const st = App.st;
  LOGROS.forEach(l => {
    if (st.logros[l.id]) return;
    const r = l.v(st);
    if (r[0] >= r[1]) {
      st.logros[l.id] = Date.now();
      st.gemas += 25;
      setTimeout(() => {
        Son.play('logro');
        toast('<span class="toast-logro-ic">' + ic(l.ico) + '</span><span><b>¡Logro desbloqueado!</b><br>' + esc(l.nombre) + ' · +25 gemas</span>', 'logro', 4200);
      }, 1200);
    }
  });
}

function vibrar(p) {
  if (App.st.ajustes.vibrar && navigator.vibrate) {
    try { navigator.vibrate(p || 60); } catch (e) {}
  }
}

function toast(html, tipo, ms) {
  const cont = $('#toasts');
  if (!cont) return;
  const t = document.createElement('div');
  t.className = 'toast ' + (tipo || '');
  t.setAttribute('role', 'status');
  t.innerHTML = html;
  cont.appendChild(t);
  iconos(t);
  setTimeout(() => {
    t.classList.add('fuera');
    setTimeout(() => t.remove(), 320);
  }, ms || 2600);
}

function modal(contenido, op) {
  op = op || {};
  const fondo = document.createElement('div');
  fondo.className = 'modal-fondo';
  fondo.innerHTML = '<div class="modal ' + (op.cls || '') + '" role="dialog" aria-modal="true">' + contenido + '</div>';
  document.body.appendChild(fondo);
  iconos(fondo);
  Son.play('abrir');
  let cerrado = false;
  const cerrar = () => {
    if (cerrado) return;
    cerrado = true;
    fondo.classList.add('saliendo');
    document.removeEventListener('keydown', tecla);
    setTimeout(() => fondo.remove(), 180);
    if (op.alCerrar) op.alCerrar();
  };
  const tecla = e => {
    if (e.key === 'Escape' && op.cerrable !== false) {
      e.stopPropagation();
      cerrar();
    }
  };
  document.addEventListener('keydown', tecla);
  fondo.addEventListener('click', e => {
    if (e.target === fondo && op.cerrable !== false) return cerrar();
    const b = e.target.closest('[data-m]');
    if (b && op.acciones && op.acciones[b.dataset.m]) op.acciones[b.dataset.m](cerrar, b);
  });
  const foco = $('[data-m]', fondo);
  if (foco) setTimeout(() => foco.focus({ preventScroll: true }), 50);
  return { cerrar, el: fondo };
}

function confeti(n) {
  if (reducido()) return;
  const cv = $('#confeti');
  if (!cv) return;
  const cx = cv.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = (cv.width = window.innerWidth * dpr);
  const H = (cv.height = window.innerHeight * dpr);
  cv.style.display = 'block';
  const cols = ['#1747d1', '#4d7cff', '#ffb800', '#ff7aa8', '#10b981', '#7c4dff', '#f0532a', '#7fd0ff'];
  const ps = Array.from({ length: n || 140 }, () => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.25,
    y: H * 0.42,
    vx: (Math.random() - 0.5) * 30 * dpr,
    vy: (-Math.random() * 24 - 10) * dpr,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.4,
    w: (6 + Math.random() * 8) * dpr,
    h: (9 + Math.random() * 10) * dpr,
    c: elegir(cols),
    f: Math.random() < 0.3
  }));
  const ini = performance.now();
  const paso = t => {
    cx.clearRect(0, 0, W, H);
    let vivos = 0;
    for (const p of ps) {
      p.vy += 0.6 * dpr;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      if (p.y < H + 40) vivos++;
      cx.save();
      cx.translate(p.x, p.y);
      cx.rotate(p.r);
      cx.fillStyle = p.c;
      if (p.f) {
        cx.beginPath();
        cx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        cx.fill();
      } else cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 2);
      cx.restore();
    }
    if (vivos && t - ini < 5000) requestAnimationFrame(paso);
    else {
      cx.clearRect(0, 0, W, H);
      cv.style.display = 'none';
    }
  };
  requestAnimationFrame(paso);
}

function contar(el) {
  const fin = +el.dataset.cuenta;
  const suf = el.dataset.suf || '';
  if (reducido()) {
    el.textContent = fin + suf;
    return;
  }
  const ini = performance.now();
  const f = t => {
    const k = Math.min(1, (t - ini) / 900);
    el.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))) + suf;
    if (k < 1) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}

let logoN = 0;
function logoSvg(t) {
  const id = 'lg' + (++logoN);
  return '<svg class="logo-marca" width="' + t + '" height="' + t + '" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4d7cff"/><stop offset="1" stop-color="#1747d1"/></linearGradient></defs><rect x="2" y="5" width="44" height="41" rx="13" fill="#0d2f96"/><rect x="2" y="2" width="44" height="40" rx="13" fill="url(#' + id + ')"/><rect x="8" y="6" width="32" height="9" rx="4.5" fill="#fff" opacity=".18"/><g transform="translate(12 10)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></g></svg>';
}

function estiloCurso(c) {
  return '--cc:' + c.color + ';--ch:' + c.hondo + ';--ct:' + c.texto;
}

function nodosUnidad(u) {
  const ns = [];
  u.lecciones.forEach((l, j) => {
    ns.push({ tipo: l.mision ? 'mision' : 'leccion', id: l.id, l, u });
    if (j === 1) ns.push({ tipo: 'cofre', id: u.id + '-cofre', u });
  });
  ns.push({ tipo: 'prueba', id: u.id + '-prueba', u });
  return ns;
}

function rutaCurso(cid) {
  return CURSOS[cid].unidades.reduce((a, u) => a.concat(nodosUnidad(u)), []);
}

function nodoHecho(n) {
  const st = App.st;
  if (n.tipo === 'cofre') return st.cofres[n.id] != null;
  if (n.tipo === 'prueba') return !!st.pruebas[n.id];
  return !!st.hechas[n.id];
}

function nodoActual(cid) {
  return rutaCurso(cid).find(n => !nodoHecho(n)) || null;
}

function unidadCompleta(cid, ui) {
  const u = CURSOS[cid] && CURSOS[cid].unidades[ui];
  return !!u && nodosUnidad(u).every(nodoHecho);
}

function buscarUnidad(uid) {
  for (const c of Object.values(CURSOS)) {
    const u = c.unidades.find(x => x.id === uid);
    if (u) return u;
  }
  return null;
}

function progresoCurso(cid) {
  const r = rutaCurso(cid);
  return Math.round(r.filter(nodoHecho).length / r.length * 100);
}

function descNodo(n) {
  if (n.tipo === 'cofre') return { titulo: 'Cofre sorpresa', sub: 'Unidad ' + n.u.n + ': ábrelo para ganar gemas' };
  if (n.tipo === 'prueba') return { titulo: 'Prueba de la unidad ' + n.u.n, sub: n.u.titulo };
  if (n.tipo === 'mision') return { titulo: n.l.titulo, sub: 'Unidad ' + n.u.n + ': misión práctica' };
  return { titulo: n.l.titulo, sub: 'Unidad ' + n.u.n + ', lección ' + n.l.n };
}

function consejoDelDia() {
  return CONSEJOS[Math.floor(Date.now() / 86400000) % CONSEJOS.length];
}

function renderShell() {
  $('#app').innerHTML =
    '<div class="layout">' +
    '<aside class="nav-lat"><a class="logo" href="#aprender" aria-label="Cobalto, inicio">' + logoSvg(40) + '<span class="logo-txt">cobalto</span></a>' +
    '<nav class="nav-lista" aria-label="Principal">' + NAV.map(n => '<a href="#' + n.r + '" class="nav-it" data-r="' + n.r + '">' + ic(n.i) + '<span>' + n.t + '</span></a>').join('') + '</nav></aside>' +
    '<div class="centro"><header class="barra" id="barra"></header><main class="vista" id="vista" tabindex="-1"></main></div>' +
    '<aside class="lat-der" id="latDer"></aside>' +
    '<nav class="nav-inf" aria-label="Principal">' + NAV.filter(n => NAV_MOVIL.indexOf(n.r) >= 0).map(n => '<a href="#' + n.r + '" class="nav-inf-it" data-r="' + n.r + '">' + ic(n.i) + '<span>' + n.t + '</span></a>').join('') + '</nav>' +
    '</div>';
  $('#app').addEventListener('click', clickGlobal);
  $('#app').addEventListener('change', cambioGlobal);
  $('#app').addEventListener('input', inputGlobal);
  iconos($('#app'));
}

function pintarBarra() {
  const st = App.st;
  const c = CURSOS[st.curso];
  regenerarCorazones();
  const boost = Date.now() < st.boostHasta;
  $('#barra').innerHTML =
    '<button class="chip-curso" data-act="cursos" style="' + estiloCurso(c) + '" aria-label="Cambiar de curso, ahora ' + c.nombre + '"><span class="badge-curso">' + ic(c.icono) + '</span><span class="chip-curso-nom">' + c.nombre + '</span>' + ic('chevron-down', 'ic-s') + '</button>' +
    '<div class="stats-sup">' +
    (boost ? '<span class="stat boost" title="Doble XP activo">' + ic('zap', 'lleno') + '<b>x2</b></span>' : '') +
    '<a class="stat racha ' + (rachaHoy() ? 'viva' : '') + '" href="#perfil" title="Días de racha">' + ic('flame', 'lleno') + '<b>' + st.racha + '</b></a>' +
    '<a class="stat gemas" href="#tienda" title="Gemas">' + ic('gem', 'lleno') + '<b>' + num(st.gemas) + '</b></a>' +
    '<button class="stat corazones" data-act="corazones" title="Corazones">' + ic('heart', 'lleno') + '<b>' + (st.ajustes.ilimitado ? '∞' : st.corazones) + '</b></button>' +
    '</div>';
  iconos($('#barra'));
}

function semanaHtml() {
  const st = App.st;
  const d = hoy();
  let h = '';
  for (let i = 6; i >= 0; i--) {
    const dia = sumarDias(d, -i);
    const p = dia.split('-').map(Number);
    const letra = DIAS[new Date(p[0], p[1] - 1, p[2]).getDay()];
    const on = st.dias.indexOf(dia) >= 0;
    h += '<span class="dot ' + (on ? 'on' : '') + (i === 0 ? ' hoy' : '') + '"><i>' + (on ? ic('flame', 'lleno') : '') + '</i><small>' + letra + '</small></span>';
  }
  return '<div class="semana-dots">' + h + '</div>';
}

function miniMision(m) {
  const def = MISIONES.find(x => x.id === m.id);
  const p = Math.round(m.prog / m.meta * 100);
  return '<div class="mini-mis"><span class="mis-ic">' + ic(def.ico) + '</span><div><p>' + esc(def.txt(m.meta)) + '</p><div class="barra-prog mini"><span style="width:' + p + '%"></span></div></div></div>';
}

function pintarLateral() {
  const st = App.st;
  const xh = xpHoy();
  const ms = misionesHoy();
  $('#latDer').innerHTML =
    '<section class="tarjeta lat-racha"><div class="lat-fila"><span class="llama-chica ' + (rachaHoy() ? 'viva' : '') + '">' + ic('flame', 'lleno') + '</span><div><b>' + st.racha + ' ' + (st.racha === 1 ? 'día' : 'días') + ' de racha</b><p>' + (rachaHoy() ? '¡Ya practicaste hoy!' : 'Completa una lección para mantenerla.') + '</p></div></div>' + semanaHtml() + '</section>' +
    '<section class="tarjeta lat-meta"><div class="tarjeta-cab"><h3>Meta diaria</h3><a href="#ajustes">Cambiar</a></div><div class="barra-prog"><span style="width:' + Math.min(100, xh / st.meta * 100) + '%"></span></div><p class="meta-txt"><b>' + xh + '</b> de ' + st.meta + ' XP hoy</p></section>' +
    '<section class="tarjeta lat-mis"><div class="tarjeta-cab"><h3>Misiones de hoy</h3><a href="#misiones">Ver todas</a></div>' + ms.lista.map(miniMision).join('') + '</section>' +
    '<section class="tarjeta lat-tip">' + axo({ tam: 64, animo: 'guino', acc: st.acc }) + '<p>' + esc(consejoDelDia()) + '</p></section>';
  iconos($('#latDer'));
}

function rutaActual() {
  const r = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
  return VISTAS[r] ? r : 'aprender';
}

function render(op) {
  op = op || {};
  const r = rutaActual();
  if (App.limpiarVista) {
    try { App.limpiarVista(); } catch (e) {}
    App.limpiarVista = null;
  }
  App.nodoAbierto = null;
  const v = VISTAS[r];
  const vista = $('#vista');
  vista.className = 'vista vista-' + r;
  vista.innerHTML = v.html();
  iconos(vista);
  if (v.montar) App.limpiarVista = v.montar(vista) || null;
  pintarBarra();
  pintarLateral();
  $$('[data-r]').forEach(a => {
    const on = a.dataset.r === r;
    a.classList.toggle('activo', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const cambio = r !== App.rutaPrev;
  if (cambio && !op.alActual) window.scrollTo(0, 0);
  if (r === 'aprender' && (cambio || op.alActual)) {
    const n = $('.nodo.actual');
    if (n) setTimeout(() => n.scrollIntoView({ block: 'center', behavior: App.rutaPrev && !reducido() ? 'smooth' : 'auto' }), 30);
  }
  App.rutaPrev = r;
  App.recien = null;
}

function irA(r) {
  if (rutaActual() === r) render();
  else location.hash = '#' + r;
}

const VISTAS = {
  aprender: { html: vistaAprender },
  practica: { html: vistaPractica },
  lab: { html: vistaLab, montar: montarLab },
  misiones: { html: vistaMisiones, montar: montarMisiones },
  chuleta: { html: vistaChuleta },
  tienda: { html: vistaTienda },
  perfil: { html: vistaPerfil },
  ajustes: { html: vistaAjustes }
};

const NIVELES = {
  principiante: { nombre: 'Principiante', ico: 'sprout', desc: 'Tus primeros programas: variables, decisiones y bucles.' },
  junior: { nombre: 'Junior', ico: 'code-xml', desc: 'Ya programas: funciones, datos, errores, archivos y textos.' },
  semisenior: { nombre: 'Semi-Senior', ico: 'cog', desc: 'El lenguaje a fondo: lo que usa un programador profesional todos los días.' },
  senior: { nombre: 'Senior', ico: 'rocket', desc: 'Algoritmos, concurrencia, bases de datos, APIs, seguridad y arquitectura.' },
  experto: { nombre: 'Experto', ico: 'crown', desc: 'Cómo funciona por dentro, metaprogramación y tu proyecto final.' }
};
const ORDEN_NIVELES = ['principiante', 'junior', 'semisenior', 'senior', 'experto'];

function nivelDeUnidad(c, n) {
  if (!c.niveles) return null;
  let r = null;
  Object.keys(c.niveles).map(Number).sort((a, b) => a - b).forEach(k => {
    if (n >= k) r = c.niveles[k];
  });
  return r;
}

function nivelHito(c, id, bloqueado) {
  const nv = NIVELES[id];
  const k = ORDEN_NIVELES.indexOf(id);
  const puntos = ORDEN_NIVELES.map((x, i) => '<i class="' + (i <= k ? 'on' : '') + '"></i>').join('');
  return '<div class="nivel-hito' + (bloqueado ? ' bloqueado' : '') + '" style="' + estiloCurso(c) + '"><div class="nivel-tarjeta"><span class="nivel-ic">' + ic(nv.ico) + '</span><span class="nivel-txt"><small>Nivel ' + (k + 1) + ' de ' + ORDEN_NIVELES.length + '</small><b>' + esc(c.nombre) + ' ' + nv.nombre + '</b></span><span class="nivel-puntos" aria-hidden="true">' + puntos + '</span></div><p class="nivel-desc">' + esc(nv.desc) + '</p></div>';
}

function vistaAprender() {
  const st = App.st;
  const c = CURSOS[st.curso];
  const ruta = rutaCurso(c.id);
  const act = nodoActual(c.id);
  const iAct = act ? ruta.findIndex(n => n.id === act.id) : ruta.length;
  const pct = Math.round(iAct / ruta.length * 100);
  const sig = act ? descNodo(act) : null;
  const nvAct = c.niveles ? (act ? nivelDeUnidad(c, act.u.n) : 'experto') : null;
  let h = '<section class="hero-curso" style="' + estiloCurso(c) + '"><div class="hero-txt"><p class="hero-sup">' + ic(c.icono) + ' Curso de ' + c.nombre + (nvAct ? ' · Nivel ' + NIVELES[nvAct].nombre : '') + '</p><h1>' + (act ? esc(sig.titulo) : '¡Curso completado!') + '</h1><p class="hero-sub">' + (act ? esc(sig.sub) : 'Terminaste todo el camino. Repasa cuando quieras.') + '</p><div class="hero-prog"><div class="barra-prog clara"><span style="width:' + pct + '%"></span></div><b>' + pct + '%</b></div></div>' +
    (act ? '<button class="btn blanco btn-hero" data-act="nodo" data-id="' + act.id + '" data-directo="1">' + ic('play', 'lleno') + (iAct ? 'Continuar' : 'Empezar') + '</button>' : '') + '</section>';
  let idx = 0;
  c.unidades.forEach((u, ui) => {
    const ns = nodosUnidad(u);
    const iniU = idx;
    const completa = ns.every(nodoHecho);
    const bloqueada = iniU > iAct;
    if (c.niveles && c.niveles[u.n]) h += nivelHito(c, c.niveles[u.n], bloqueada);
    h += '<section class="unidad' + (bloqueada ? ' bloqueada' : '') + '" id="' + u.id + '" style="' + estiloCurso(c) + '"><header class="unidad-banner"><div class="unidad-txt"><p class="unidad-n">Unidad ' + u.n + (completa ? ' ' + ic('badge-check') : '') + '</p><h2>' + esc(u.titulo) + '</h2><p class="unidad-desc">' + esc(u.desc) + '</p></div><div class="unidad-acc"><button class="btn blanco btn-sm" data-act="guia" data-u="' + u.id + '">' + ic('book-open') + '<span>Guía</span></button>' +
      (bloqueada ? '<button class="btn-saltar" data-act="saltar" data-u="' + u.id + '">' + ic('skip-forward') + '<span>Saltar aquí</span></button>' : '') + '</div></header><div class="ruta">';
    ns.forEach((n, k) => {
      const i = idx++;
      const estado = i < iAct ? 'hecho' : i === iAct ? 'actual' : 'bloq';
      h += nodoHtml(n, estado, OFFS[k % OFFS.length]);
    });
    h += '<div class="ruta-deco ' + (ui % 2 ? 'izq' : 'der') + '" aria-hidden="true">' + axo({ tam: 112, animo: ['feliz', 'guino', 'normal', 'pensando'][ui % 4], acc: st.acc, pose: ui % 2 ? 'laptop' : null }) + '</div></div></section>';
  });
  h += '<div class="fin-ruta">' + ic(c.meta ? 'crown' : 'trophy', 'lleno') + '<p>' + (c.meta ? (act ? 'Al final del camino te espera el título de <b>' + esc(c.meta) + '</b>.' : '¡Lo lograste! Ahora eres <b>' + esc(c.meta) + '</b>: de cero a experto.') : (act ? 'Al final del camino te espera el trofeo de ' + c.nombre + '.' : '¡Trofeo de ' + c.nombre + ' conseguido!')) + '</p></div>';
  h += '<button class="fab-practica" data-act="ir" data-r="practica" aria-label="Ir a práctica">' + ic('dumbbell') + '</button>';
  return h;
}

function nodoHtml(n, estado, x) {
  const ico = n.tipo === 'cofre' ? (estado === 'hecho' ? 'package-open' : 'gift') : n.tipo === 'prueba' ? 'trophy' : n.tipo === 'mision' ? 'rocket' : estado === 'hecho' ? 'check' : estado === 'bloq' ? 'lock' : 'star';
  const etiqueta = n.tipo === 'cofre' ? 'Cofre' : n.tipo === 'prueba' ? 'Prueba de la unidad' : n.l.titulo;
  const lleno = ico === 'star' || ico === 'trophy' ? ' lleno' : '';
  return '<div class="nodo-wrap" style="--x:' + x + 'px" data-wrap="' + n.id + '">' +
    (estado === 'actual' ? '<span class="globo">' + (n.tipo === 'cofre' ? 'Ábreme' : 'Empezar') + '</span>' : '') +
    '<button class="nodo t-' + n.tipo + ' ' + estado + (App.recien === n.id ? ' recien' : '') + '" data-act="nodo" data-id="' + n.id + '" aria-label="' + esc(etiqueta) + (estado === 'bloq' ? ' (bloqueado)' : estado === 'hecho' ? ' (completado)' : '') + '">' + ic(ico, 'nodo-ic' + lleno) + '</button></div>';
}

function infoNodo(id) {
  const ruta = rutaCurso(App.st.curso);
  const i = ruta.findIndex(n => n.id === id);
  if (i < 0) return null;
  const act = nodoActual(App.st.curso);
  const iAct = act ? ruta.findIndex(n => n.id === act.id) : ruta.length;
  return { n: ruta[i], estado: i < iAct ? 'hecho' : i === iAct ? 'actual' : 'bloq' };
}

function cerrarPop() {
  const p = $('.pop-nodo');
  if (p) p.remove();
  App.nodoAbierto = null;
}

function abrirNodo(id, directo) {
  const x = infoNodo(id);
  if (!x) return;
  const n = x.n;
  const estado = x.estado;
  if (directo) return iniciarNodo(n, estado);
  cerrarPop();
  if (n.tipo === 'cofre' && estado === 'actual') return abrirCofre(n);
  Son.play('tap');
  const wrap = $('[data-wrap="' + id + '"]');
  if (!wrap) return;
  const d = descNodo(n);
  let cuerpo = '';
  let boton = '';
  if (estado === 'bloq') {
    cuerpo = n.tipo === 'cofre' ? 'Llega hasta aquí para abrir el cofre.' : 'Completa los niveles anteriores para desbloquear este.';
    boton = '<button class="btn blanco ancho" disabled>' + ic('lock') + 'Bloqueado</button>';
  } else if (n.tipo === 'cofre') {
    cuerpo = 'Ya abriste este cofre y ganaste ' + (App.st.cofres[n.id] || 0) + ' gemas.';
  } else if (n.tipo === 'prueba') {
    cuerpo = estado === 'hecho' ? '¡Aprobada! Repítela cuando quieras para repasar.' : '12 ejercicios de toda la unidad. Puedes fallar máximo 3.';
    boton = '<button class="btn blanco ancho" data-act="iniciar" data-id="' + n.id + '">' + (estado === 'hecho' ? 'Repetir prueba' : 'Empezar prueba +25 XP') + '</button>';
  } else {
    const r = App.st.hechas[n.id];
    cuerpo = n.l.ej.length + ' ejercicios' + (r ? ', tu mejor precisión: ' + r.mejor + '%' : '');
    boton = '<button class="btn blanco ancho" data-act="iniciar" data-id="' + n.id + '">' + (estado === 'hecho' ? 'Repasar +5 XP' : 'Empezar +' + (n.tipo === 'mision' ? 20 : 10) + ' XP') + '</button>';
  }
  wrap.insertAdjacentHTML('beforeend', '<div class="pop-nodo ' + estado + '" role="dialog" aria-label="' + esc(d.titulo) + '"><span class="pop-flecha"></span><p class="pop-sup">' + esc(d.sub) + '</p><h3>' + esc(d.titulo) + '</h3><p class="pop-txt">' + esc(cuerpo) + '</p>' + boton + '</div>');
  iconos(wrap);
  App.nodoAbierto = id;
  const pop = $('.pop-nodo', wrap);
  const r = pop.getBoundingClientRect();
  if (r.bottom > window.innerHeight - 90) window.scrollBy({ top: r.bottom - window.innerHeight + 110, behavior: reducido() ? 'auto' : 'smooth' });
}

function iniciarNodo(n, estado) {
  cerrarPop();
  if (estado === 'bloq') return;
  if (n.tipo === 'cofre') {
    if (estado === 'actual') abrirCofre(n);
    return;
  }
  if (n.tipo === 'prueba') return Lec.iniciar('prueba', { u: n.u, cid: n.u.cid });
  Lec.iniciar(estado === 'hecho' ? 'repaso' : n.tipo, { l: n.l, cid: n.l.cid });
}

function abrirCofre(n) {
  const g = 15 + Math.floor(Math.random() * 4) * 5;
  App.st.cofres[n.id] = g;
  App.st.gemas += g;
  guardar();
  Son.play('cofre');
  setTimeout(() => confeti(80), 380);
  modal('<div class="cofre-anim"><span class="cofre-brillo"></span>' + ic('gift', 'cofre-ic') + '</div><h2 class="modal-tit">¡Cofre abierto!</h2><p class="gemas-premio">' + ic('gem', 'lleno') + ' +' + g + ' gemas</p><p class="modal-txt">Úsalas en la tienda para recargar corazones o vestir a Axo.</p><button class="btn ancho" data-m="ok">Genial</button>', {
    cls: 'modal-cofre',
    acciones: { ok: c => c() },
    alCerrar: () => {
      App.recien = (nodoActual(App.st.curso) || {}).id;
      render({ alActual: true });
    }
  });
}

function marcarHastaUnidad(u) {
  const st = App.st;
  const c = CURSOS[u.cid];
  for (const x of c.unidades) {
    nodosUnidad(x).forEach(n => {
      if (n.tipo === 'cofre') {
        if (st.cofres[n.id] == null) st.cofres[n.id] = 0;
      } else if (n.tipo === 'prueba') st.pruebas[n.id] = true;
      else if (!st.hechas[n.id]) st.hechas[n.id] = { veces: 0, mejor: 0, t: Date.now() };
    });
    if (x === u) break;
  }
}

function confirmarSaltar(uid) {
  const u = buscarUnidad(uid);
  if (!u) return;
  modal('<div class="modal-axo">' + axo({ tam: 110, animo: 'pensando', acc: App.st.acc }) + '</div><h2 class="modal-tit">¿Ya dominas esto?</h2><p class="modal-txt">Aprueba la prueba de la unidad ' + u.n + ' (máximo 3 errores) y saltarás todo el camino hasta aquí.</p><div class="modal-acciones"><button class="btn blanco" data-m="no">Ahora no</button><button class="btn" data-m="si">Hacer la prueba</button></div>', {
    acciones: {
      no: c => c(),
      si: c => {
        c();
        Lec.iniciar('prueba', { u, cid: u.cid, saltar: true });
      }
    }
  });
}

function abrirGuia(uid) {
  const u = buscarUnidad(uid);
  if (!u) return;
  const c = CURSOS[u.cid];
  const secciones = u.lecciones.map(l => {
    const infos = l.ej.filter(e => e.t === 'info' && (e.c || e.p));
    if (!infos.length) return '';
    return '<section class="guia-sec"><h3>' + esc(l.titulo) + '</h3>' + infos.map(e => '<div class="guia-item"><h4>' + md(e.h) + '</h4>' + (e.p ? '<div class="md">' + md(e.p) + '</div>' : '') + (e.c ? bloque(e.c, e.lang, true) : '') + '</div>').join('') + '</section>';
  }).join('');
  modal('<div class="guia"><header class="guia-cab" style="' + estiloCurso(c) + '"><div><p>Guía de la unidad ' + u.n + '</p><h2>' + esc(u.titulo) + '</h2></div><button class="btn-x" data-m="cerrar" aria-label="Cerrar guía">' + ic('x') + '</button></header><div class="guia-cuerpo">' + secciones + '</div></div>', { cls: 'modal-guia', acciones: { cerrar: x => x() } });
}

function abrirCursos() {
  const items = Object.values(CURSOS).map(c => {
    const p = progresoCurso(c.id);
    return '<button class="curso-op' + (c.id === App.st.curso ? ' activo' : '') + '" data-m="curso" data-c="' + c.id + '" style="' + estiloCurso(c) + '"><span class="badge-curso grande">' + ic(c.icono) + '</span><span class="curso-op-txt"><b>' + c.nombre + '</b><small>' + esc(c.lema) + '</small><span class="barra-prog mini"><span style="width:' + p + '%"></span></span></span><span class="curso-op-p">' + p + '%</span></button>';
  }).join('');
  modal('<h2 class="modal-tit">¿Qué quieres aprender?</h2><div class="cursos-lista">' + items + '</div>', {
    cls: 'modal-cursos',
    acciones: {
      curso: (cerrar, b) => {
        App.st.curso = b.dataset.c;
        guardar();
        cerrar();
        if (rutaActual() === 'aprender') render({ alActual: true });
        else location.hash = '#aprender';
      }
    }
  });
}

function modalCorazones(enLeccion) {
  const st = App.st;
  regenerarCorazones();
  const lleno = st.corazones >= 5;
  const corazones = Array.from({ length: 5 }, (_, i) => '<span class="cor ' + (i < st.corazones || st.ajustes.ilimitado ? 'on' : '') + '">' + ic('heart', 'lleno') + '</span>').join('');
  const html = '<h2 class="modal-tit">' + (st.ajustes.ilimitado ? 'Corazones ilimitados' : st.corazones ? 'Tus corazones' : 'Te quedaste sin corazones') + '</h2><div class="cors">' + corazones + '</div>' +
    '<p class="modal-txt">' + (st.ajustes.ilimitado ? 'Estás en modo aprendizaje: equivocarte no gasta corazones.' : lleno ? 'Tienes todos tus corazones. Cada error en una lección gasta uno.' : 'Recuperas uno cada 20 minutos. El próximo llega en ' + duracion(msProxCorazon()) + '.') + '</p>' +
    '<div class="modal-lista">' +
    (!st.ajustes.ilimitado && !lleno ? '<button class="op-modal" data-m="practicar"><span class="op-ic" style="--c:var(--cobalto)">' + ic('dumbbell') + '</span><span><b>Practicar</b><small>Gana un corazón repasando lo que ya viste</small></span></button>' +
      '<button class="op-modal" data-m="recargar" ' + (st.gemas < 120 ? 'disabled' : '') + '><span class="op-ic" style="--c:var(--coral)">' + ic('heart', 'lleno') + '</span><span><b>Recargar todos</b><small>' + ic('gem', 'lleno ic-s') + ' 120 gemas</small></span></button>' : '') +
    '<button class="op-modal" data-m="ilimitado"><span class="op-ic" style="--c:var(--menta)">' + ic('infinity') + '</span><span><b>' + (st.ajustes.ilimitado ? 'Volver a usar corazones' : 'Modo aprendizaje') + '</b><small>' + (st.ajustes.ilimitado ? 'Los errores vuelven a costar corazones' : 'Aprende sin límite de errores') + '</small></span></button>' +
    '</div><button class="btn blanco ancho" data-m="cerrar">' + (enLeccion && !st.corazones && !st.ajustes.ilimitado ? 'Salir de la lección' : 'Cerrar') + '</button>';
  return new Promise(res => {
    let accion = 'cerrar';
    modal(html, {
      cls: 'modal-cors',
      acciones: {
        cerrar: c => { accion = 'cerrar'; c(); },
        practicar: c => { accion = 'practicar'; c(); },
        recargar: c => {
          if (st.gemas < 120) return;
          st.gemas -= 120;
          st.corazones = 5;
          guardar();
          Son.play('gema');
          accion = 'recargado';
          c();
        },
        ilimitado: c => {
          st.ajustes.ilimitado = !st.ajustes.ilimitado;
          guardar();
          accion = st.ajustes.ilimitado ? 'recargado' : 'cerrar';
          c();
        }
      },
      alCerrar: () => {
        pintarBarra();
        if (accion === 'practicar' && !enLeccion) Lec.iniciar('practica', { cid: st.curso });
        res(accion);
      }
    });
  });
}

function vistaPractica() {
  const st = App.st;
  const c = CURSOS[st.curso];
  const nErr = Object.keys(st.errores).filter(id => EJ[id] && EJ[id].cid === c.id).length;
  const nHechas = c.unidades.reduce((a, u) => a.concat(u.lecciones), []).filter(l => st.hechas[l.id]).length;
  return '<h1 class="tit-vista">Práctica</h1>' +
    '<section class="practica-hero tarjeta">' + axo({ tam: 120, animo: 'feliz', acc: st.acc, pose: 'laptop' }) + '<div><h2>Repaso inteligente</h2><p>Mezcla tus errores recientes con ejercicios de lecciones que ya terminaste. Practicar no gasta corazones y te regala uno al terminar.</p></div></section>' +
    '<button class="tarjeta op-practica" data-act="practicar" data-c="' + c.id + '" ' + (nHechas ? '' : 'disabled') + ' style="' + estiloCurso(c) + '"><span class="badge-curso grande">' + ic(c.icono) + '</span><span class="op-practica-txt"><b>Practicar ' + c.nombre + '</b><small>' + (nHechas ? (nErr ? nErr + (nErr === 1 ? ' ejercicio por dominar' : ' ejercicios por dominar') : 'Sin errores pendientes: repaso general') : 'Termina tu primera lección para desbloquear') + '</small></span>' + ic('chevron-right') + '</button>' +
    '<h2 class="subtit">Otros cursos</h2><div class="mini-cursos">' + Object.values(CURSOS).filter(x => x.id !== c.id).map(x => {
      const ok = x.unidades.some(u => u.lecciones.some(l => st.hechas[l.id]));
      return '<button class="mini-curso tarjeta" data-act="practicar" data-c="' + x.id + '" ' + (ok ? '' : 'disabled') + ' style="' + estiloCurso(x) + '"><span class="badge-curso">' + ic(x.icono) + '</span><b>' + x.nombre + '</b><small>' + (ok ? 'Practicar' : 'Sin lecciones aún') + '</small></button>';
    }).join('') + '</div>';
}

function vistaLab() {
  const tab = App.labTab;
  const tabs = [['py', 'Python', 'square-terminal'], ['js', 'JavaScript', 'braces'], ['web', 'Web', 'globe']];
  return '<h1 class="tit-vista">Laboratorio</h1><p class="sub-vista">Experimenta sin miedo: aquí nada se rompe y tu código se guarda solo.</p>' +
    '<div class="tabs" role="tablist">' + tabs.map(t => '<button class="tab' + (tab === t[0] ? ' activo' : '') + '" role="tab" aria-selected="' + (tab === t[0]) + '" data-act="labtab" data-t="' + t[0] + '">' + ic(t[2]) + t[1] + '</button>').join('') + '</div><div class="lab" id="lab"></div>';
}

function selectorEjemplos(lista) {
  return '<select class="sel-ej" data-lab="ejemplo" aria-label="Cargar un ejemplo"><option value="">Ejemplos</option>' + lista.map((e, i) => '<option value="' + i + '">' + esc(e.t) + '</option>').join('') + '</select>';
}

function montarLab() {
  const el = $('#lab');
  const t = App.labTab;
  if (t === 'py') return labPy(el);
  if (t === 'js') return labJs(el);
  return labWeb(el);
}

function sumarEjecucion() {
  App.st.stats.ejecuciones++;
  progresoMision('terminal', 1);
  revisarLogros();
  guardar();
}

function labPy(el) {
  el.innerHTML = '<div class="lab-grid"><div class="lab-panel"><div class="panel-cab"><span class="panel-tit">' + ic('file-code') + 'main.py</span><div class="panel-acc">' + selectorEjemplos(EJEMPLOS.py) + '<button class="btn btn-sm" data-lab="correr">' + ic('play', 'lleno') + 'Ejecutar</button></div></div><div class="lab-ed"></div></div><div class="lab-panel"><div class="lab-term"></div></div></div>';
  iconos(el);
  const st = App.st;
  const ed = crearEditor($('.lab-ed', el), { codigo: st.lab.py != null ? st.lab.py : EJEMPLOS.py[0].c, lang: 'py', alCambiar: debounce(v => { st.lab.py = v; guardar(); }, 400) });
  App.ctxLab = { lang: () => 'py', codigo: () => ed.valor, ultimo: null };
  const term = crearTerminal($('.lab-term', el), {
    modo: 'shell',
    titulo: 'Terminal',
    bienvenida: 'Bienvenido a la terminal de Cobalto.\nEscribe python para abrir el intérprete, python main.py para ejecutar tu archivo o help para ver todos los comandos.',
    archivos: () => ({ 'main.py': ed.valor }),
    alEjecutar: sumarEjecucion
  });
  el.addEventListener('click', e => {
    if (e.target.closest('[data-lab="correr"]')) {
      Son.play('run');
      term.ejecutarArchivo('main.py');
    }
  });
  el.addEventListener('change', e => {
    if (!e.target.matches('[data-lab="ejemplo"]')) return;
    const x = EJEMPLOS.py[+e.target.value];
    if (x) ed.valor = x.c;
    e.target.value = '';
  });
  Py.iniciar();
  return () => term.destruir();
}

function labJs(el) {
  el.innerHTML = '<div class="lab-grid"><div class="lab-panel"><div class="panel-cab"><span class="panel-tit">' + ic('file-code') + 'script.js</span><div class="panel-acc">' + selectorEjemplos(EJEMPLOS.js) + '<button class="btn btn-sm" data-lab="correr">' + ic('play', 'lleno') + 'Ejecutar</button></div></div><div class="lab-ed"></div></div><div class="lab-panel"><div class="consola"><div class="consola-cab"><span>' + ic('terminal') + 'Consola</span><button class="term-btn" data-lab="limpiar" aria-label="Limpiar consola">' + ic('eraser') + '</button></div><div class="consola-out" role="log" aria-live="polite"><p class="c-l dim">Presiona Ejecutar para ver lo que muestra tu console.log.</p></div></div></div></div>';
  iconos(el);
  const st = App.st;
  const ed = crearEditor($('.lab-ed', el), { codigo: st.lab.js != null ? st.lab.js : EJEMPLOS.js[0].c, lang: 'js', alCambiar: debounce(v => { st.lab.js = v; guardar(); }, 400) });
  App.ctxLab = { lang: () => 'js', codigo: () => ed.valor, ultimo: null };
  const out = $('.consola-out', el);
  const linea = (s, nivel) => {
    const p = document.createElement('p');
    p.className = 'c-l ' + (nivel || '');
    p.textContent = s;
    out.appendChild(p);
    out.scrollTop = out.scrollHeight;
  };
  const correr = async () => {
    out.innerHTML = '';
    Son.play('run');
    let hubo = false;
    const r = await JsRun.correr(ed.valor, [], { espera: 1600, limite: 3000, alLog: m => { hubo = true; linea(m.s, m.nivel); } });
    App.ctxLab.ultimo = r;
    if (r.error) {
      linea(formatoError(r.error), 'error');
      const p = pistaError(r.error);
      if (p) linea('Pista: ' + p, 'pista');
    } else if (!hubo) linea('(sin salida: usa console.log para mostrar algo)', 'dim');
    sumarEjecucion();
  };
  el.addEventListener('click', e => {
    if (e.target.closest('[data-lab="correr"]')) correr();
    if (e.target.closest('[data-lab="limpiar"]')) out.innerHTML = '';
  });
  el.addEventListener('change', e => {
    if (!e.target.matches('[data-lab="ejemplo"]')) return;
    const x = EJEMPLOS.js[+e.target.value];
    if (x) ed.valor = x.c;
    e.target.value = '';
  });
  ed.ta.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      correr();
    }
  });
}

function labWeb(el) {
  const st = App.st;
  const w = st.lab.web || { html: EJEMPLOS.web[0].html, css: EJEMPLOS.web[0].css, js: EJEMPLOS.web[0].js };
  st.lab.web = w;
  App.ctxLab = { lang: () => App.webTab, codigo: () => w[App.webTab] || '', ultimo: null };
  const tab = App.webTab;
  el.innerHTML = '<div class="lab-grid web"><div class="lab-panel"><div class="panel-cab"><div class="web-tabs">' + [['html', 'index.html'], ['css', 'estilos.css'], ['js', 'app.js']].map(t => '<button class="web-tab' + (tab === t[0] ? ' activo' : '') + '" data-wt="' + t[0] + '">' + t[1] + '</button>').join('') + '</div><div class="panel-acc">' + selectorEjemplos(EJEMPLOS.web) + '</div></div><div class="lab-ed"></div></div><div class="lab-panel"><div class="prev web-prev"><div class="prev-cab">' + ic('eye') + 'Vista previa</div><iframe class="prev-frame" title="Vista previa"></iframe></div><div class="consola chica"><div class="consola-cab"><span>' + ic('terminal') + 'Consola</span></div><div class="consola-out" role="log"></div></div></div></div>';
  iconos(el);
  const frame = $('.prev-frame', el);
  const out = $('.consola-out', el);
  const actualizar = () => {
    out.innerHTML = '';
    frame.srcdoc = Web.documento(w.js, { lang: 'web', html: w.html, css: w.css });
  };
  frame.setAttribute('sandbox', 'allow-scripts allow-modals allow-same-origin');
  frame.setAttribute('allow', Web.PERMISOS);
  const montarEd = () => {
    const t = App.webTab;
    crearEditor($('.lab-ed', el), {
      codigo: w[t] || '',
      lang: t,
      alCambiar: debounce(v => {
        w[t] = v;
        guardar();
        actualizar();
      }, 350)
    });
  };
  montarEd();
  actualizar();
  const oyente = e => {
    if (!e.data || e.data.cobalto !== 'log' || e.source !== frame.contentWindow) return;
    const p = document.createElement('p');
    p.className = 'c-l ' + (e.data.nivel || '');
    p.textContent = e.data.s;
    out.appendChild(p);
    out.scrollTop = out.scrollHeight;
  };
  window.addEventListener('message', oyente);
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-wt]');
    if (!b) return;
    App.webTab = b.dataset.wt;
    $$('.web-tab', el).forEach(x => x.classList.toggle('activo', x === b));
    montarEd();
  });
  el.addEventListener('change', e => {
    if (!e.target.matches('[data-lab="ejemplo"]')) return;
    const x = EJEMPLOS.web[+e.target.value];
    if (x) {
      w.html = x.html;
      w.css = x.css;
      w.js = x.js;
      guardar();
      montarEd();
      actualizar();
      sumarEjecucion();
    }
    e.target.value = '';
  });
  return () => window.removeEventListener('message', oyente);
}

function vistaMisiones() {
  const st = App.st;
  const ms = misionesHoy();
  const xh = xpHoy();
  const p = Math.min(1, xh / st.meta);
  const R = 34;
  const L = 2 * Math.PI * R;
  return '<h1 class="tit-vista">Misiones</h1>' +
    '<section class="mis-hero tarjeta">' + axo({ tam: 96, animo: 'guino', acc: st.acc }) + '<div><h2>Misiones de hoy</h2><p>Cúmplelas para ganar gemas. Se renuevan en <b id="reloj">' + duracion(msHastaManana()) + '</b>.</p></div></section>' +
    '<div class="mis-lista">' + ms.lista.map((m, i) => {
      const def = MISIONES.find(x => x.id === m.id);
      const lista = m.prog >= m.meta;
      return '<article class="mision tarjeta' + (lista ? ' lista' : '') + (m.cobrada ? ' cobrada' : '') + '"><span class="mis-ic grande">' + ic(def.ico) + '</span><div class="mis-txt"><h3>' + esc(def.txt(m.meta)) + '</h3><div class="mis-prog"><div class="barra-prog"><span style="width:' + Math.round(m.prog / m.meta * 100) + '%"></span></div><small>' + m.prog + ' / ' + m.meta + '</small></div></div>' +
        (m.cobrada ? '<span class="premio hecho">' + ic('check') + '</span>' : lista ? '<button class="btn oro btn-sm" data-act="cobrar" data-i="' + i + '">' + ic('gem', 'lleno') + '+' + m.premio + '</button>' : '<span class="premio">' + ic('gem', 'lleno') + m.premio + '</span>') + '</article>';
    }).join('') + '</div>' +
    '<section class="tarjeta meta-card"><svg class="anillo" viewBox="0 0 80 80" width="88" height="88" aria-hidden="true"><circle cx="40" cy="40" r="' + R + '" fill="none" stroke="var(--nube)" stroke-width="10"/><circle cx="40" cy="40" r="' + R + '" fill="none" stroke="var(--oro)" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + L + '" stroke-dashoffset="' + (L * (1 - p)) + '" transform="rotate(-90 40 40)"/></svg><div><h2>Meta diaria</h2><p><b>' + xh + '</b> de ' + st.meta + ' XP hoy. ' + (xh >= st.meta ? '¡Meta cumplida! 🎉' : 'Te faltan ' + (st.meta - xh) + ' XP.') + '</p><div class="metas-mini">' + [10, 20, 30, 50].map(v => '<button class="chip-meta' + (st.meta === v ? ' activo' : '') + '" data-act="meta" data-v="' + v + '">' + v + ' XP</button>').join('') + '</div></div></section>';
}

function montarMisiones() {
  const t = setInterval(() => {
    const r = $('#reloj');
    if (r) r.textContent = duracion(msHastaManana());
    if (App.st.misiones && App.st.misiones.dia !== hoy()) render();
  }, 30000);
  return () => clearInterval(t);
}

function cobrarMision(i) {
  const m = misionesHoy().lista[i];
  if (!m || m.cobrada || m.prog < m.meta) return;
  m.cobrada = true;
  App.st.gemas += m.premio;
  guardar();
  Son.play('gema');
  confeti(60);
  toast(ic('gem', 'lleno') + ' +' + m.premio + ' gemas', 'info');
  render();
}

function vistaChuleta() {
  const tab = App.chTab;
  const tabs = [['simbolos', 'Símbolos', 'hash'], ['html', 'HTML', 'file-code'], ['css', 'CSS', 'palette'], ['js', 'JavaScript', 'braces'], ['py', 'Python', 'square-terminal'], ['java', 'Java', 'coffee'], ['kotlin', 'Kotlin', 'smartphone'], ['swift', 'Swift', 'app-window'], ['luau', 'Luau', 'gamepad-2'], ['csharp', 'C#', 'hash'], ['cpp', 'C++', 'square-code'], ['c', 'C', 'cpu'], ['sql', 'SQL', 'database'], ['apis', 'APIs web', 'plug']].filter(t => t[0] === 'simbolos' || CHULETA[t[0]]);
  const lista = tab === 'simbolos' ? CHULETA.simbolos.map(simboloHtml).join('') : CHULETA[tab].map(e => entradaHtml(e, tab)).join('');
  return '<h1 class="tit-vista">Chuleta</h1><p class="sub-vista">Lo esencial de cada lenguaje en un vistazo, con ejemplos listos para copiar.</p>' +
    '<div class="tabs desliza" role="tablist">' + tabs.map(t => '<button class="tab' + (tab === t[0] ? ' activo' : '') + '" role="tab" aria-selected="' + (tab === t[0]) + '" data-act="chtab" data-t="' + t[0] + '">' + ic(t[2]) + t[1] + '</button>').join('') + '</div>' +
    '<label class="buscador">' + ic('search') + '<input type="search" placeholder="Buscar: variables, bucles, { }…" data-buscar aria-label="Buscar en la chuleta"></label>' +
    '<div class="ch-lista' + (tab === 'simbolos' ? ' sims' : '') + '" id="chLista">' + lista + '</div><p class="vacio" id="chVacio" hidden>No hay resultados. Prueba con otra palabra.</p>';
}

function simboloHtml(s) {
  const usos = ['html', 'css', 'js', 'py', 'java', 'kotlin', 'swift', 'luau', 'csharp', 'cpp', 'c'].filter(k => s.u[k] && CURSOS[k]);
  return '<article class="ch-sim tarjeta" data-texto="' + esc(sinAcentos(s.s + ' ' + s.n + ' ' + usos.map(k => s.u[k]).join(' '))) + '"><div class="ch-glifo">' + esc(s.s) + '</div><div class="ch-sim-txt"><h3>' + esc(s.n) + '</h3><dl>' + usos.map(k => '<div class="ch-uso" style="' + estiloCurso(CURSOS[k]) + '"><dt>' + CURSOS[k].nombre + '</dt><dd class="md">' + md(s.u[k]) + '</dd></div>').join('') + '</dl></div></article>';
}

function entradaHtml(e, lang) {
  return '<article class="ch-ent tarjeta" data-texto="' + esc(sinAcentos(e.s + ' ' + e.n + ' ' + e.d)) + '"><header><code class="ch-mini">' + esc(e.s) + '</code><h3>' + esc(e.n) + '</h3></header><p class="md">' + md(e.d) + '</p>' + bloque(e.c, lang, true) + '</article>';
}

function filtrarChuleta(q) {
  const t = sinAcentos(q.trim());
  let n = 0;
  $$('#chLista > article').forEach(a => {
    const ok = !t || a.dataset.texto.indexOf(t) >= 0;
    a.hidden = !ok;
    if (ok) n++;
  });
  const v = $('#chVacio');
  if (v) v.hidden = n > 0;
}

function vistaTienda() {
  const st = App.st;
  return '<h1 class="tit-vista">Tienda</h1>' +
    '<section class="saldo tarjeta"><span class="saldo-ic">' + ic('gem', 'lleno') + '</span><div><b>' + num(st.gemas) + '</b><span>gemas</span></div><p>Gánalas con lecciones, cofres, misiones y logros.</p></section>' +
    '<h2 class="subtit">Poderes</h2><div class="tienda-lista">' + TIENDA.map(it => {
      const extra = it.id === 'congelar' ? ' (tienes ' + st.congelados + ')' : it.id === 'boost' && Date.now() < st.boostHasta ? ' (activo ' + duracion(st.boostHasta - Date.now()) + ')' : '';
      return '<article class="item tarjeta"><span class="item-ic" style="--c:' + it.color + '">' + ic(it.ico, 'lleno') + '</span><div class="item-txt"><h3>' + esc(it.nombre) + '</h3><p>' + esc(it.desc + extra) + '</p></div><button class="btn btn-sm ' + (st.gemas >= it.precio ? 'oro' : 'blanco') + '" data-act="comprar" data-id="' + it.id + '">' + ic('gem', 'lleno') + it.precio + '</button></article>';
    }).join('') + '</div>' +
    '<h2 class="subtit">Animaciones de Axo</h2><div class="anim-tienda">' + Object.keys(AXO_ANIM).map(k => {
      const a = AXO_ANIM[k];
      const tiene = AxoAnim.tiene(k);
      return '<article class="anim-card tarjeta' + (tiene ? ' usando' : '') + '"><div class="acc-prev">' + axo({ tam: 104, animo: 'feliz', acc: st.acc, anim: false, brazos: k === 'saludar' ? 'saluda' : null, pose: k === 'programar' ? 'laptop' : null }) + '</div><h3>' + ic(a.ico) + ' ' + esc(a.nombre) + '</h3><p>' + esc(a.desc) + '</p><div class="aj-botones"><button class="btn blanco btn-sm" data-act="verAnim" data-id="' + k + '">' + ic('play') + 'Ver</button>' + (tiene ? '<button class="btn btn-sm" data-act="verAnim" data-id="' + k + '">' + ic('sparkles') + 'Es tuya</button>' : '<button class="btn btn-sm ' + (st.gemas >= a.precio ? 'oro' : 'blanco') + '" data-act="comprarAnim" data-id="' + k + '">' + ic('gem', 'lleno') + a.precio + '</button>') + '</div></article>';
    }).join('') + '</div>' +
    '<h2 class="subtit">Accesorios para Axo</h2><div class="acc-grid">' + Object.keys(ACCESORIOS).map(k => {
      const a = ACCESORIOS[k];
      const tiene = st.compras.indexOf(k) >= 0;
      const usando = st.acc === k;
      return '<article class="acc-card tarjeta' + (usando ? ' usando' : '') + '"><div class="acc-prev">' + axo({ tam: 96, animo: usando ? 'feliz' : 'normal', acc: k, anim: false }) + '</div><h3>' + esc(a.nombre) + '</h3><button class="btn btn-sm ancho ' + (tiene ? (usando ? 'blanco' : '') : st.gemas >= a.precio ? 'oro' : 'blanco') + '" data-act="comprar" data-id="' + k + '">' + (tiene ? (usando ? 'Quitar' : 'Usar') : ic('gem', 'lleno') + a.precio) + '</button></article>';
    }).join('') + '</div>';
}

function comprar(id) {
  const st = App.st;
  const it = TIENDA.find(t => t.id === id);
  if (it) {
    if (st.gemas < it.precio) return toast('Te faltan ' + (it.precio - st.gemas) + ' gemas', 'error');
    if (id === 'recarga') {
      if (st.corazones >= 5 || st.ajustes.ilimitado) return toast('Ya tienes todos tus corazones', 'info');
      st.corazones = 5;
    }
    if (id === 'congelar') {
      if (st.congelados >= 2) return toast('Ya tienes el máximo de 2 protectores', 'info');
      st.congelados++;
    }
    if (id === 'boost') st.boostHasta = Math.max(Date.now(), st.boostHasta) + 15 * 60000;
    st.gemas -= it.precio;
    guardar();
    Son.play('gema');
    toast(ic('check') + ' ' + esc(it.nombre) + ' listo', 'info');
    render();
    return;
  }
  const a = ACCESORIOS[id];
  if (!a) return;
  if (st.compras.indexOf(id) >= 0) {
    st.acc = st.acc === id ? null : id;
    Son.play('tap');
  } else {
    if (st.gemas < a.precio) return toast('Te faltan ' + (a.precio - st.gemas) + ' gemas', 'error');
    st.gemas -= a.precio;
    st.compras.push(id);
    st.acc = id;
    Son.play('logro');
    confeti(70);
    revisarLogros();
  }
  guardar();
  render();
}

function comprarAnim(id) {
  const st = App.st;
  const a = AXO_ANIM[id];
  if (!a) return;
  st.animaciones = st.animaciones || [];
  if (st.animaciones.indexOf(id) >= 0) return AxoAnim.jugar(id);
  if (st.gemas < a.precio) return toast('Te faltan ' + (a.precio - st.gemas) + ' gemas', 'error');
  st.gemas -= a.precio;
  st.animaciones.push(id);
  guardar();
  Son.play('gema');
  render();
  setTimeout(() => AxoAnim.jugar(id), 250);
}

function statTile(icono, color, valor, etiqueta) {
  return '<div class="stat-tile tarjeta" style="--c:var(--' + color + ')"><span class="st-ic">' + ic(icono, 'lleno') + '</span><b>' + valor + '</b><small>' + etiqueta + '</small></div>';
}

function graficaSemana() {
  const st = App.st;
  const d = hoy();
  const dias = [];
  for (let i = 6; i >= 0; i--) dias.push(sumarDias(d, -i));
  const vals = dias.map(x => st.xpDias[x] || 0);
  const max = Math.max(st.meta, ...vals, 1);
  return '<div class="grafica" role="img" aria-label="XP de los últimos 7 días">' + dias.map((x, i) => {
    const p = x.split('-').map(Number);
    const letra = DIAS[new Date(p[0], p[1] - 1, p[2]).getDay()];
    return '<div class="g-col' + (i === 6 ? ' hoy' : '') + '"><span class="g-val">' + vals[i] + '</span><div class="g-barra"><span style="height:' + Math.max(3, vals[i] / max * 100) + '%"></span></div><small>' + letra + '</small></div>';
  }).join('') + '<span class="g-meta" style="bottom:calc(' + (st.meta / max * 100) + '% * .78 + 26px)"></span></div>';
}

function logroHtml(l) {
  const st = App.st;
  const r = l.v(st);
  const ok = !!st.logros[l.id];
  return '<article class="logro' + (ok ? '' : ' bloq') + '" title="' + esc(l.desc) + '"><span class="logro-ic">' + ic(l.ico) + '</span><b>' + esc(l.nombre) + '</b><small>' + (ok ? esc(l.desc) : Math.min(r[0], r[1]) + ' / ' + r[1]) + '</small></article>';
}

function vistaPerfil() {
  const st = App.st;
  const fecha = new Date(st.creado).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
  const prec = st.stats.respuestas ? Math.round(st.stats.correctas / st.stats.respuestas * 100) : 0;
  const nLog = LOGROS.filter(l => st.logros[l.id]).length;
  return '<section class="tarjeta cuenta-card' + (Cuenta.usuario ? ' ok' : '') + '" data-cuenta>' + Cuenta.html() + '</section><section class="perfil-cab tarjeta"><div class="perfil-avatar">' + axo({ tam: 128, animo: 'feliz', acc: st.acc }) + '</div><div class="perfil-info"><h1>' + esc(st.nombre || 'Programador') + '</h1><p>Aprendiendo desde ' + esc(fecha) + '</p><div class="perfil-acc"><button class="btn blanco btn-sm" data-act="nombre">' + ic('pencil') + 'Nombre</button><a class="btn blanco btn-sm" href="#tienda">' + ic('shirt') + 'Vestir a Axo</a></div>' + ((st.animaciones || []).length ? '<div class="perfil-anims">' + st.animaciones.filter(k => AXO_ANIM[k]).map(k => '<button class="btn btn-sm" data-act="verAnim" data-id="' + k + '">' + ic(AXO_ANIM[k].ico) + esc(AXO_ANIM[k].nombre) + '</button>').join('') + '</div>' : '') + '</div></section>' +
    '<h2 class="subtit">Estadísticas</h2><div class="stats-grid">' +
    statTile('flame', 'fuego', st.racha, 'Días de racha') +
    statTile('zap', 'oro', num(st.xp), 'XP total') +
    statTile('book-open', 'cobalto', st.stats.lecciones, 'Lecciones') +
    statTile('target', 'menta', prec + '%', 'Precisión') +
    statTile('code-xml', 'morado', st.stats.retos, 'Retos de código') +
    statTile('crown', 'oro', st.rachaMax, 'Mejor racha') +
    '</div><h2 class="subtit">Tu semana</h2><div class="tarjeta semana-card">' + graficaSemana() + '</div>' +
    '<h2 class="subtit">Cursos</h2><div class="tarjeta cursos-prog">' + Object.values(CURSOS).map(c => {
      const p = progresoCurso(c.id);
      return '<div class="curso-fila" style="' + estiloCurso(c) + '"><span class="badge-curso">' + ic(c.icono) + '</span><div><b>' + c.nombre + '</b><div class="barra-prog curso"><span style="width:' + p + '%"></span></div></div><span class="curso-op-p">' + p + '%</span></div>';
    }).join('') + '</div>' +
    '<h2 class="subtit">Logros <small>' + nLog + ' de ' + LOGROS.length + '</small></h2><div class="logros-grid">' + LOGROS.map(logroHtml).join('') + '</div>';
}

function editarNombre() {
  modal('<h2 class="modal-tit">Tu nombre</h2><input class="campo" id="campoNombre" maxlength="24" value="' + esc(App.st.nombre) + '" placeholder="¿Cómo te llamas?"><div class="modal-acciones"><button class="btn blanco" data-m="no">Cancelar</button><button class="btn" data-m="si">Guardar</button></div>', {
    acciones: {
      no: c => c(),
      si: c => {
        App.st.nombre = $('#campoNombre').value.trim().slice(0, 24);
        guardar();
        c();
        render();
      }
    }
  });
  setTimeout(() => {
    const i = $('#campoNombre');
    if (i) {
      i.focus();
      i.select();
    }
  }, 60);
}

function vistaAjustes() {
  const a = App.st.ajustes;
  const sw = (k, t, d) => '<label class="aj-fila"><span><b>' + t + '</b><small>' + d + '</small></span><span class="switch"><input type="checkbox" data-aj="' + k + '" ' + (a[k] ? 'checked' : '') + '><span></span></span></label>';
  return '<h1 class="tit-vista">Ajustes</h1>' +
    '<section class="tarjeta aj-grupo"><h2>Experiencia</h2>' +
    sw('sonido', 'Efectos de sonido', 'Sonidos al acertar, fallar y completar') +
    '<label class="aj-fila"><span><b>Volumen</b><small>Qué tan fuerte suenan los efectos</small></span><input class="rango" type="range" min="0" max="1" step="0.1" value="' + a.volumen + '" data-aj="volumen" aria-label="Volumen"></label>' +
    sw('vibrar', 'Vibración', 'El celular vibra al equivocarte') +
    sw('oscuro', 'Tema oscuro', 'Colores oscuros para la noche') +
    sw('ilimitado', 'Modo aprendizaje', 'Corazones ilimitados: equivocarte no tiene castigo') +
    sw('axo3d', 'Axo en 3D', 'Animado en 3D y te sigue con la mirada. Apágalo si tu dispositivo va lento') +
    '</section>' +
    ajustesVoz(a) +
    ajustesIA(a) +
    '<section class="tarjeta aj-grupo"><h2>Meta diaria</h2><div class="metas">' + [[10, 'Relajada'], [20, 'Normal'], [30, 'Seria'], [50, 'Intensa']].map(m => '<button class="meta-op' + (App.st.meta === m[0] ? ' activo' : '') + '" data-act="meta" data-v="' + m[0] + '"><b>' + m[1] + '</b><small>' + m[0] + ' XP al día</small></button>').join('') + '</div></section>' +
    '<section class="tarjeta aj-grupo"><h2>Tu cuenta</h2><div class="cuenta-card plana' + (Cuenta.usuario ? ' ok' : '') + '" data-cuenta>' + Cuenta.html() + '</div></section>' +
    '<section class="tarjeta aj-grupo"><h2>Tu progreso</h2><p class="aj-nota">' + (Cuenta.usuario ? 'Se guarda en tu cuenta y en este navegador. También puedes descargar una copia.' : 'Se guarda en este navegador. Inicia sesión para guardarlo en la nube o descárgalo para moverlo.') + '</p><div class="aj-botones"><button class="btn blanco btn-sm" data-act="exportar">' + ic('download') + 'Descargar progreso</button><button class="btn blanco btn-sm" data-act="importar">' + ic('upload') + 'Cargar progreso</button><button class="btn rojo btn-sm" data-act="reiniciar">' + ic('trash-2') + 'Borrar todo</button></div></section>' +
    '<p class="creditos">' + logoSvg(22) + ' Cobalto. Hecho para aprender de verdad. Iconos de Lucide. Voces del navegador o de ElevenLabs.</p>';
}

function opciones(lista, actual) {
  return lista.map(o => '<option value="' + esc(o[0]) + '"' + (o[0] === actual ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('');
}

function ajustesVoz(a) {
  const nav = Voz.vocesNavegador();
  const c = Voz.conf();
  const lista = (c.lista || []).map(v => [v.id, v.nombre + (v.cat ? ' · ' + v.cat : '')]);
  if (c.voz && !lista.some(v => v[0] === c.voz)) lista.unshift([c.voz, c.voz]);
  return '<section class="tarjeta aj-grupo"><h2>Voz de Axo</h2>' +
    '<label class="aj-fila"><span><b>Voz</b><small>Axo puede leerte las lecciones en voz alta</small></span><span class="switch"><input type="checkbox" data-aj="voz" ' + (a.voz ? 'checked' : '') + '><span></span></span></label>' +
    '<label class="aj-fila"><span><b>Leer automáticamente</b><small>Lee cada pantalla de la lección al aparecer</small></span><span class="switch"><input type="checkbox" data-aj="vozAuto" ' + (a.vozAuto ? 'checked' : '') + '><span></span></span></label>' +
    '<label class="aj-fila"><span><b>Velocidad</b><small>Qué tan rápido habla</small></span><input class="rango" type="range" min="0.7" max="1.4" step="0.1" value="' + (a.vozVel || 1) + '" data-aj="vozVel" aria-label="Velocidad de la voz"></label>' +
    '<label class="aj-fila"><span><b>Origen de la voz</b><small>La del navegador es gratis; ElevenLabs suena más natural</small></span><select class="aj-sel" data-aj="vozProv" aria-label="Origen de la voz">' + opciones([['navegador', 'Navegador (gratis)'], ['elevenlabs', 'ElevenLabs (tu clave)']], a.vozProv) + '</select></label>' +
    (a.vozProv !== 'elevenlabs' && nav.length ? '<label class="aj-fila"><span><b>Voz del navegador</b><small>Elige la que más te guste</small></span><select class="aj-sel" data-vz="nav" aria-label="Voz del navegador">' + opciones([['', 'Automática']].concat(nav.map(v => [v.voiceURI, v.name + ' (' + v.lang + ')'])), c.nav || '') + '</select></label>' : '') +
    (a.vozProv === 'elevenlabs' ? '<div class="eleven"><label class="campo-aj"><span>Clave de API de ElevenLabs</span><input class="campo" type="password" data-vz="clave" value="' + esc(c.clave || '') + '" placeholder="sk_…" autocomplete="off" spellcheck="false"></label>' +
      '<div class="aj-botones"><button class="btn blanco btn-sm" data-act="vozEleven">' + ic('refresh-cw') + 'Cargar mis voces</button></div>' +
      (lista.length ? '<label class="campo-aj"><span>Voz de ElevenLabs</span><select class="aj-sel ancho" data-vz="voz">' + opciones(lista, c.voz) + '</select></label>' : '') +
      '<label class="campo-aj"><span>Modelo</span><select class="aj-sel ancho" data-vz="modelo">' + opciones([['eleven_flash_v2_5', 'Flash v2.5 (rápido y barato)'], ['eleven_multilingual_v2', 'Multilingual v2 (mejor calidad)']], c.modelo || 'eleven_flash_v2_5') + '</select></label>' +
      '<p class="aj-nota">Tu clave se guarda solo en este navegador y no va en la descarga de tu progreso. Con el plan gratis solo funcionan las voces predeterminadas. Para que todos escuchen voces de ElevenLabs sin clave, usa el generador de voces del repositorio.</p></div>' : '') +
    '<div class="aj-botones"><button class="btn blanco btn-sm" data-act="probarVoz">' + ic('volume-2') + 'Probar voz</button></div></section>';
}

function estadoIA() {
  const L = IA.LLM;
  if (L.estado === 'listo') return ic('circle-check') + '<span>IA avanzada lista' + (L.modelo ? ' · ' + esc(L.modelo.replace(/-MLC$/, '')) : '') + '</span>';
  if (L.estado === 'cargando') return '<div class="barra-prog"><span style="width:' + Math.round(L.progreso * 100) + '%"></span></div><span>Descargando la IA… ' + Math.round(L.progreso * 100) + '%</span>';
  if (L.estado === 'error') return ic('circle-x') + '<span>' + esc(L.error) + '</span><button class="btn blanco btn-sm" data-act="iaDescargar">Reintentar</button>';
  return '<span>La primera vez descarga un modelo de IA (cerca de 1 GB) y luego funciona sin internet.</span><button class="btn blanco btn-sm" data-act="iaDescargar">' + ic('download') + 'Descargar ahora</button>';
}

function ajustesIA(a) {
  return '<section class="tarjeta aj-grupo"><h2>Axo IA</h2>' +
    '<label class="aj-fila"><span><b>Modo</b><small>Básica: instantánea y sin descargas. Avanzada: una IA real que corre en tu dispositivo (necesita WebGPU)</small></span><select class="aj-sel" data-aj="ia" aria-label="Modo de Axo IA">' + opciones([['basica', 'Básica'], ['avanzada', 'Avanzada (beta)']], a.ia) + '</select></label>' +
    (a.ia === 'avanzada' ? '<div class="ia-estado" id="iaEstado">' + estadoIA() + '</div>' : '') +
    '<p class="aj-nota">Axo IA explica temas, da pistas, revisa tu código y te explica los errores. Nunca hace proyectos ni tareas completas por ti: está para que aprendas.</p>' +
    '<div class="aj-botones"><button class="btn blanco btn-sm" data-act="abrirIA">' + ic('sparkles') + 'Hablar con Axo IA</button></div></section>';
}

function pintarEstadoIA() {
  const e = $('#iaEstado');
  if (e) {
    e.innerHTML = estadoIA();
    iconos(e);
  }
}

function descargarIA() {
  IA.LLM.cargar(() => pintarEstadoIA()).then(() => {
    pintarEstadoIA();
    toast(ic('sparkles') + ' ¡IA avanzada lista!', 'info');
  }).catch(() => pintarEstadoIA());
  pintarEstadoIA();
}

async function cargarVocesEleven() {
  const c = Voz.conf();
  if (!c.clave) return toast('Primero pega tu clave de ElevenLabs', 'info');
  try {
    const lista = await Voz.vocesEleven(c.clave);
    c.lista = lista.slice(0, 60).map(v => ({ id: v.id, nombre: v.nombre, cat: v.cat }));
    if (!c.voz && c.lista[0]) c.voz = c.lista[0].id;
    Voz.guardarConf(c);
    render();
    toast(ic('volume-2') + ' ' + c.lista.length + ' voces cargadas', 'info');
  } catch (e) {
    toast(e.message, 'info', 4200);
  }
}

function exportar() {
  const json = JSON.stringify(App.st, null, 2);
  copiarTexto(json);
  const blob = new Blob([json], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'cobalto-progreso-' + hoy() + '.json';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 500);
  toast(ic('download') + ' Progreso descargado y copiado', 'info');
}

function importar(alTerminar) {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'application/json,.json';
  inp.onchange = () => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (!d || d.v !== 1 || typeof d.hechas !== 'object') throw new Error('formato');
        localStorage.setItem(CLAVE, JSON.stringify(d));
        App.st = cargarEstado();
        App.st.onboard = true;
        guardar();
        aplicarTema();
        toast(ic('check') + ' Progreso cargado', 'info');
        if (alTerminar) alTerminar();
        render();
      } catch (e) {
        toast('Ese archivo no es un progreso de Cobalto', 'error');
      }
    };
    r.readAsText(f);
  };
  inp.click();
}

function confirmarReinicio() {
  modal('<div class="modal-axo">' + axo({ tam: 110, animo: 'triste', acc: App.st.acc }) + '</div><h2 class="modal-tit">¿Borrar todo tu progreso?</h2><p class="modal-txt">Perderás XP, racha, gemas, logros y lecciones completadas. No se puede deshacer.</p><div class="modal-acciones"><button class="btn blanco" data-m="no">Cancelar</button><button class="btn rojo" data-m="si">Borrar todo</button></div>', {
    acciones: {
      no: c => c(),
      si: () => {
        try { localStorage.removeItem(CLAVE); } catch (e) {}
        location.hash = '';
        location.reload();
      }
    }
  });
}

function clickGlobal(e) {
  const b = e.target.closest('[data-act]');
  if (!b) {
    if (App.nodoAbierto && !e.target.closest('.pop-nodo')) cerrarPop();
    return;
  }
  const a = b.dataset.act;
  if (a === 'nodo') {
    e.stopPropagation();
    if (App.nodoAbierto === b.dataset.id && !b.dataset.directo) return cerrarPop();
    return abrirNodo(b.dataset.id, !!b.dataset.directo);
  }
  if (a !== 'iniciar') cerrarPop();
  if (a === 'iniciar') {
    const x = infoNodo(b.dataset.id);
    if (x) iniciarNodo(x.n, x.estado);
  } else if (a === 'guia') abrirGuia(b.dataset.u);
  else if (a === 'saltar') confirmarSaltar(b.dataset.u);
  else if (a === 'cursos') abrirCursos();
  else if (a === 'corazones') modalCorazones(false);
  else if (a === 'ir') irA(b.dataset.r);
  else if (a === 'practicar') Lec.iniciar('practica', { cid: b.dataset.c || App.st.curso });
  else if (a === 'labtab') {
    App.labTab = b.dataset.t;
    render();
  } else if (a === 'chtab') {
    App.chTab = b.dataset.t;
    render();
  } else if (a === 'cobrar') cobrarMision(+b.dataset.i);
  else if (a === 'comprar') comprar(b.dataset.id);
  else if (a === 'verAnim') AxoAnim.jugar(b.dataset.id);
  else if (a === 'comprarAnim') comprarAnim(b.dataset.id);
  else if (a === 'meta') {
    App.st.meta = +b.dataset.v;
    guardar();
    Son.play('tap');
    render();
  } else if (a === 'cuentaCrear') modalCuenta('crear');
  else if (a === 'cuentaEntrar') modalCuenta('entrar');
  else if (a === 'cuentaSalir') Cuenta.salir();
  else if (a === 'cuentaVincular') Nube.vincularGoogle().then(() => toast(ic('link') + 'Google vinculado. Ya puedes entrar con Google o con tu contraseña.', 'ok', 4500)).catch(e => { if (e && e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') toast(ic('triangle-alert') + esc(mensajeNube(e)), 'error', 4500); });
  else if (a === 'cuentaSync') Cuenta.subir().then(ok => toast(ok ? ic('cloud') + 'Progreso guardado en tu cuenta.' : ic('triangle-alert') + esc(Cuenta.error), ok ? 'ok' : 'error', 3500));
  else if (a === 'exportar') exportar();
  else if (a === 'importar') importar();
  else if (a === 'reiniciar') confirmarReinicio();
  else if (a === 'nombre') editarNombre();
  else if (a === 'probarVoz') Voz.decir('¡Hola! Soy Axo. Así sueno cuando te leo las lecciones. ¡A programar!', { forzar: true });
  else if (a === 'vozEleven') cargarVocesEleven();
  else if (a === 'iaDescargar') descargarIA();
  else if (a === 'abrirIA') IA.abrir();
}

function cambioGlobal(e) {
  const t = e.target;
  if (t.matches('[data-vz]')) {
    const c = Voz.conf();
    c[t.dataset.vz] = t.value.trim();
    Voz.guardarConf(c);
    return;
  }
  if (!t.matches('[data-aj]')) return;
  const k = t.dataset.aj;
  App.st.ajustes[k] = t.type === 'checkbox' ? t.checked : t.type === 'range' ? +t.value : t.value;
  guardar();
  if (k === 'oscuro') aplicarTema();
  if (k === 'sonido' && t.checked) Son.play('ok');
  if (k === 'volumen') Son.play('ok');
  if (k === 'ilimitado') pintarBarra();
  if (k === 'axo3d') {
    if (t.checked && !Axo3D.encender()) toast('Tu dispositivo no permite el modo 3D. Axo seguirá en 2D.', 'info', 3600);
    if (!t.checked) Axo3D.apagar();
  }
  if (k === 'voz' && !t.checked) Voz.detener();
  if (k === 'vozProv') render();
  if (k === 'ia') {
    if (t.value === 'avanzada') {
      IA.LLM.soporta().then(ok => {
        if (!ok) {
          App.st.ajustes.ia = 'basica';
          guardar();
          render();
          toast('Tu navegador no tiene WebGPU. Usa Chrome o Edge actualizados para la IA avanzada.', 'info', 4600);
        } else render();
      });
    } else render();
  }
}

function inputGlobal(e) {
  if (e.target.matches('[data-buscar]')) filtrarChuleta(e.target.value);
}

document.addEventListener('click', e => {
  const b = e.target.closest('.copiar');
  if (!b) return;
  const pre = b.parentElement.querySelector('pre');
  if (!pre) return;
  copiarTexto(pre.textContent).then(ok => {
    if (ok) {
      b.classList.add('ok');
      b.innerHTML = ic('check');
      iconos(b);
      Son.play('tap');
      setTimeout(() => {
        b.classList.remove('ok');
        b.innerHTML = ic('copy');
        iconos(b);
      }, 1400);
    }
  });
});

const TIPOS = {
  info: {
    html(ej) {
      const web = ['html', 'css', 'web'].indexOf(ej.lang) >= 0 && ej.c && ej.ver !== false;
      const correr = ej.c && (ej.lang === 'js' || ej.lang === 'py' || esCompilado(ej.lang)) && ej.run !== false;
      return '<div class="info-cab">' + axo({ tam: 78, animo: 'feliz', acc: App.st.acc, habla: true }) + '<div class="burbuja"><h2>' + md(ej.h) + '</h2></div></div>' +
        (ej.p ? '<div class="info-txt md">' + md(ej.p) + '</div>' : '') +
        (ej.c ? bloque(ej.c, ej.lang) : '') +
        (web ? '<div class="prev"><div class="prev-cab">' + ic('eye') + 'Resultado</div><iframe class="prev-frame" title="Resultado"></iframe><pre class="salida prev-consola" hidden></pre></div>' : '') +
        (correr ? '<div class="info-run"><button class="btn blanco btn-sm" data-ej="correr">' + ic('play', 'lleno') + 'Ejecutar ejemplo</button>' + (ej.in ? '<span class="entradas">Entradas: ' + ej.in.map(x => '<code>' + esc(x) + '</code>').join(' ') + '</span>' : '') + '</div><pre class="salida" hidden></pre>' : '');
    },
    montar(caja, ej) {
      const f = $('.prev-frame', caja);
      if (f) {
        escucharConsola(f, $('.prev-consola', caja));
        previsualizar(f, ej.c, opWeb(ej));
      }
      const b = $('[data-ej="correr"]', caja);
      if (!b) return;
      b.addEventListener('click', async () => {
        const sal = $('.salida', caja);
        sal.hidden = false;
        sal.textContent = ej.lang === 'py' && !Py.listo ? 'Preparando Python… solo tarda la primera vez.' : 'Ejecutando…';
        Son.play('run');
        b.disabled = true;
        const r = await correrEj(ej, ej.c, []);
        b.disabled = false;
        pintarSalida(sal, r);
        sumarEjecucion();
      });
    }
  },
  op: {
    html(ej, est) {
      if (!est.orden) est.orden = barajar(ej.o.map((_, i) => i));
      return '<h2 class="ej-q md">' + md(ej.q) + '</h2>' + (ej.c ? bloque(ej.c, ej.lang) : '') +
        '<div class="opciones" role="radiogroup">' + est.orden.map((oi, k) => '<button class="opcion" role="radio" aria-checked="false" data-o="' + oi + '"><span class="num">' + (k + 1) + '</span><span class="op-txt md">' + md(ej.o[oi]) + '</span></button>').join('') + '</div>';
    },
    montar(caja, ej, est, api) {
      caja.addEventListener('click', e => {
        const b = e.target.closest('.opcion');
        if (!b || est.cerrado) return;
        $$('.opcion', caja).forEach(x => {
          x.classList.remove('sel');
          x.setAttribute('aria-checked', 'false');
        });
        b.classList.add('sel');
        b.setAttribute('aria-checked', 'true');
        est.sel = +b.dataset.o;
        Son.play('tap');
        api.listo(true);
      });
    },
    revisar(ej, est, caja) {
      est.cerrado = true;
      const ok = est.sel === ej.a;
      $$('.opcion', caja).forEach(x => {
        const o = +x.dataset.o;
        if (o === ej.a) x.classList.add('correcta');
        else if (o === est.sel) x.classList.add('incorrecta');
        x.disabled = true;
      });
      return { ok, resp: '<span class="md">' + md(ej.o[ej.a]) + '</span>' };
    }
  },
  hueco: {
    html(ej, est) {
      if (!est.banco) {
        est.banco = barajar(ej.a.map((t, i) => ({ t, k: 'a' + i })).concat((ej.o || []).map((t, i) => ({ t, k: 'o' + i }))));
        est.llenos = ej.a.map(() => null);
      }
      const partes = ej.c.split('▢');
      const code = partes.map((p, i) => resaltar(p, ej.lang) + (i < partes.length - 1 ? '<button class="slot" data-s="' + i + '" aria-label="Espacio ' + (i + 1) + '"></button>' : '')).join('');
      return '<h2 class="ej-q md">' + md(ej.q) + '</h2><pre class="codigo con-slots"><code>' + code + '</code></pre><div class="chips">' + est.banco.map(b => '<button class="chip" data-k="' + b.k + '">' + esc(b.t) + '</button>').join('') + '</div>';
    },
    montar(caja, ej, est, api) {
      const texto = k => est.banco.find(b => b.k === k).t;
      const pintar = () => {
        $$('.slot', caja).forEach((s, i) => {
          const k = est.llenos[i];
          s.textContent = k ? texto(k) : '';
          s.classList.toggle('lleno', !!k);
        });
        $$('.chip', caja).forEach(c => c.classList.toggle('usado', est.llenos.indexOf(c.dataset.k) >= 0));
        api.listo(est.llenos.every(Boolean));
      };
      caja.addEventListener('click', e => {
        if (est.cerrado) return;
        const c = e.target.closest('.chip');
        const s = e.target.closest('.slot');
        if (c && !c.classList.contains('usado')) {
          const i = est.llenos.indexOf(null);
          if (i >= 0) {
            est.llenos[i] = c.dataset.k;
            Son.play('tap');
            pintar();
          }
        } else if (s) {
          const i = +s.dataset.s;
          if (est.llenos[i]) {
            est.llenos[i] = null;
            Son.play('tap');
            pintar();
          }
        }
      });
      pintar();
    },
    revisar(ej, est, caja) {
      est.cerrado = true;
      const texto = k => est.banco.find(b => b.k === k).t;
      const dado = est.llenos.map(texto);
      const ok = dado.every((t, i) => t === ej.a[i]) || (ej.alt || []).some(alt => alt.every((t, i) => t === dado[i]));
      $$('.slot', caja).forEach((s, i) => s.classList.add(ok || dado[i] === ej.a[i] ? 'bien' : 'mal'));
      return { ok, resp: bloque(llenar(ej.c, ej.a), ej.lang) };
    }
  },
  escribe: {
    html(ej) {
      const tiene = ej.c && ej.c.indexOf('▢') >= 0;
      const campo = '<input class="hueco-in" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Tu respuesta" size="5">';
      let code = '';
      if (ej.c) {
        const p = ej.c.split('▢');
        code = '<pre class="codigo con-slots"><code>' + resaltar(p[0], ej.lang) + (tiene ? campo : '') + (p.length > 1 ? resaltar(p.slice(1).join(''), ej.lang) : '') + '</code></pre>';
      }
      return '<h2 class="ej-q md">' + md(ej.q) + '</h2>' + code + (tiene ? '' : '<input class="campo-escribe" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" placeholder="Escribe aquí" aria-label="Tu respuesta">');
    },
    montar(caja, ej, est, api) {
      const inp = $('.hueco-in, .campo-escribe', caja);
      inp.addEventListener('input', () => {
        if (inp.classList.contains('hueco-in')) inp.size = Math.max(5, inp.value.length + 1);
        api.listo(inp.value.trim().length > 0);
      });
      if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) setTimeout(() => inp.focus({ preventScroll: true }), 80);
    },
    revisar(ej, est, caja) {
      const inp = $('.hueco-in, .campo-escribe', caja);
      inp.readOnly = true;
      const n = s => {
        let r = String(s).trim();
        if (!ej.exacto) r = r.replace(/\s+/g, '').replace(/'/g, '"');
        if (ej.ci) r = r.toLowerCase();
        return r;
      };
      const ok = ej.a.some(x => n(x) === n(inp.value));
      inp.classList.add(ok ? 'bien' : 'mal');
      return { ok, resp: ej.c && ej.c.indexOf('▢') >= 0 ? bloque(llenar(ej.c, [ej.a[0]]), ej.lang) : '<code>' + esc(ej.a[0]) + '</code>' };
    }
  },
  orden: {
    html(ej, est) {
      if (!est.banco) {
        const b = ej.l.map((t, i) => ({ t, k: i }));
        let x = barajar(b);
        let n = 0;
        while (ej.l.length > 1 && x.map(y => y.t).join('\n') === ej.l.join('\n') && n++ < 12) x = barajar(b);
        est.banco = x;
        est.resp = [];
      }
      return '<h2 class="ej-q md">' + md(ej.q) + '</h2><div class="orden-resp' + (ej.tok ? ' tok' : '') + '"></div><div class="orden-banco' + (ej.tok ? ' tok' : '') + '"></div>';
    },
    montar(caja, ej, est, api) {
      const linea = b => '<button class="linea-cod" data-k="' + b.k + '"><code>' + (resaltar(b.t, ej.lang) || ' ') + '</code></button>';
      const pintar = () => {
        $('.orden-resp', caja).innerHTML = est.resp.length ? est.resp.map(k => linea(est.banco.find(b => b.k === k))).join('') : '<p class="orden-vacio">Toca las líneas en el orden correcto</p>';
        $('.orden-banco', caja).innerHTML = est.banco.map(b => (est.resp.indexOf(b.k) >= 0 ? '<span class="linea-hueco">' + esc(b.t) + '</span>' : linea(b))).join('');
        api.listo(est.resp.length === ej.l.length);
      };
      caja.addEventListener('click', e => {
        if (est.cerrado) return;
        const b = e.target.closest('.linea-cod');
        if (!b) return;
        const k = +b.dataset.k;
        if (b.closest('.orden-resp')) est.resp = est.resp.filter(x => x !== k);
        else est.resp.push(k);
        Son.play('tap');
        pintar();
      });
      pintar();
    },
    revisar(ej, est, caja) {
      est.cerrado = true;
      const ok = est.resp.map(k => ej.l[k]).join('\n') === ej.l.join('\n');
      $('.orden-resp', caja).classList.add(ok ? 'bien' : 'mal');
      return { ok, resp: bloque(ej.l.join(ej.tok ? ' ' : '\n'), ej.lang) };
    }
  },
  par: {
    html(ej, est) {
      if (!est.izq) {
        est.izq = barajar(ej.p.map((_, i) => i));
        est.der = barajar(ej.p.map((_, i) => i));
        est.fallos = 0;
        est.hechos = [];
      }
      return '<h2 class="ej-q md">' + md(ej.q) + '</h2><div class="pares"><div class="par-col">' + est.izq.map(i => '<button class="par-btn izq" data-i="' + i + '"><code>' + esc(ej.p[i][0]) + '</code></button>').join('') + '</div><div class="par-col">' + est.der.map(i => '<button class="par-btn der" data-i="' + i + '">' + esc(ej.p[i][1]) + '</button>').join('') + '</div></div>';
    },
    montar(caja, ej, est, api) {
      let selI = null;
      let selD = null;
      caja.addEventListener('click', e => {
        const b = e.target.closest('.par-btn');
        if (!b || b.disabled) return;
        const izq = b.classList.contains('izq');
        $$('.par-btn.' + (izq ? 'izq' : 'der'), caja).forEach(x => x.classList.remove('sel'));
        b.classList.add('sel');
        if (izq) selI = b;
        else selD = b;
        if (!(selI && selD)) {
          Son.play('tap');
          return;
        }
        const a = selI;
        const d = selD;
        selI = selD = null;
        if (a.dataset.i === d.dataset.i) {
          [a, d].forEach(x => {
            x.classList.remove('sel');
            x.classList.add('ok');
            x.disabled = true;
          });
          est.hechos.push(+a.dataset.i);
          Son.play('combo', est.hechos.length);
          if (est.hechos.length === ej.p.length) setTimeout(() => api.auto(true, { fallos: est.fallos }), 380);
        } else {
          est.fallos++;
          [a, d].forEach(x => {
            x.classList.remove('sel');
            x.classList.add('mal');
            setTimeout(() => x.classList.remove('mal'), 520);
          });
          Son.play('mal');
          vibrar(40);
        }
      });
    },
    revisar() {
      return { ok: false, suave: true };
    }
  },
  codigo: {
    html(ej) {
      const web = ['html', 'css', 'web'].indexOf(ej.lang) >= 0;
      return '<h2 class="ej-q md">' + md(ej.q) + '</h2><div class="reto' + (web ? ' reto-web' : '') + '"><div class="reto-izq"><div class="reto-ed"></div><div class="reto-herr"><button class="btn blanco btn-sm" data-ej="ejecutar">' + ic('play', 'lleno') + (web ? 'Actualizar' : 'Ejecutar') + '</button><button class="btn fantasma btn-sm" data-ej="pista">' + ic('lightbulb') + 'Pista</button><button class="btn fantasma btn-sm" data-ej="reiniciar">' + ic('rotate-ccw') + 'Reiniciar</button><button class="btn fantasma btn-sm" data-ej="solucion" hidden>' + ic('eye') + 'Ver solución</button></div></div><div class="reto-der">' +
        (web ? '<div class="prev"><div class="prev-cab">' + ic('eye') + 'Vista previa</div><iframe class="prev-frame" title="Vista previa"></iframe></div>' : '<div class="consola chica"><div class="consola-cab"><span>' + ic('terminal') + 'Salida</span></div><pre class="salida en-reto">Tu salida aparecerá aquí.</pre></div>') +
        '<div class="pista-caja" hidden></div><h3 class="pruebas-tit">' + ic('list-checks') + 'Requisitos</h3><ul class="pruebas">' + ej.tests.map((t, i) => '<li data-t="' + i + '"><span class="pr-ic"></span><span class="md">' + md(t[1]) + '</span></li>').join('') + '</ul>' +
        (ej.in ? '<p class="entradas">Entradas de prueba: ' + ej.in.map(x => '<code>' + esc(x) + '</code>').join(' ') + '</p>' : '') + '</div></div>';
    },
    montar(caja, ej, est, api) {
      const web = ['html', 'css', 'web'].indexOf(ej.lang) >= 0;
      const frame = $('.prev-frame', caja);
      const prev = () => { if (frame) previsualizar(frame, est.ed.valor, opWeb(ej, { max: 420, min: 120 })); };
      const prevLento = debounce(prev, 300);
      est.ed = crearEditor($('.reto-ed', caja), { codigo: ej.s || '', lang: ej.lang === 'web' ? 'js' : ej.lang, alCambiar: () => { if (web) prevLento(); } });
      if (web) prev();
      est.ed.ta.addEventListener('keydown', e => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          api.comprobar();
        }
      });
      caja.addEventListener('click', async e => {
        const b = e.target.closest('[data-ej]');
        if (!b) return;
        const a = b.dataset.ej;
        if (a === 'pista') {
          const p = $('.pista-caja', caja);
          p.hidden = false;
          p.innerHTML = ic('lightbulb') + '<span class="md">' + md(ej.pista || 'Lee cada requisito y resuélvelos uno por uno.') + '</span>';
          iconos(p);
          Son.play('abrir');
        } else if (a === 'reiniciar') {
          est.ed.valor = ej.s || '';
          Son.play('tap');
        } else if (a === 'solucion') {
          est.ed.valor = ej.sol;
          api.ayuda();
          Son.play('abrir');
          toast(ic('eye') + ' Lee la solución, entiéndela y presiona Comprobar', 'info', 3200);
        } else if (a === 'ejecutar') {
          if (web) return prev();
          const sal = $('.salida', caja);
          sal.textContent = ej.lang === 'py' && !Py.listo ? 'Preparando Python… solo tarda la primera vez.' : 'Ejecutando…';
          Son.play('run');
          b.disabled = true;
          const r = await correrEj(ej, est.ed.valor, []);
          b.disabled = false;
          est.ultimo = r;
          pintarSalida(sal, r);
          sumarEjecucion();
        }
      });
      api.listo(true);
    },
    async revisar(ej, est, caja) {
      const code = est.ed.valor;
      const tests = ej.tests.map(t => t[0]);
      const sal = $('.salida', caja);
      if (sal) sal.textContent = ej.lang === 'py' && !Py.listo ? 'Preparando Python… solo tarda la primera vez.' : 'Comprobando…';
      let r;
      if (ej.lang === 'py' || ej.lang === 'js' || esCompilado(ej.lang)) r = await correrEj(ej, code, tests);
      else r = await Web.probar(code, tests, opWeb(ej));
      est.ultimo = r;
      if (sal) pintarSalida(sal, r);
      sumarEjecucion();
      const res = r.res || [];
      $$('.pruebas li', caja).forEach((li, i) => {
        li.classList.remove('ok', 'mal');
        li.classList.add(res[i] ? 'ok' : 'mal');
        $('.pr-ic', li).innerHTML = ic(res[i] ? 'circle-check' : 'circle-x');
      });
      iconos(caja);
      const ok = !r.error && res.length === tests.length && res.every(Boolean);
      if (!ok) {
        est.intentos = (est.intentos || 0) + 1;
        if (est.intentos >= 2) $('[data-ej="solucion"]', caja).hidden = false;
        return { ok: false, suave: true, msg: r.error && r.error.tipo === 'Python' ? r.error.msg : r.compilacion ? 'No compila: ' + (r.error.linea ? 'línea ' + r.error.linea + ', ' : '') + r.error.msg : r.error ? 'Tu código tiene un error. Revisa el mensaje en la salida.' : 'Casi: revisa los requisitos marcados en rojo.' };
      }
      return { ok: true };
    }
  },
  term: {
    html(ej) {
      return '<h2 class="ej-q md">' + md(ej.q) + '</h2><div class="term-caja"></div><div class="reto-herr"><button class="btn fantasma btn-sm" data-ej="pista">' + ic('lightbulb') + 'Pista</button><button class="btn fantasma btn-sm" data-ej="solucion" hidden>' + ic('eye') + 'Escribir la solución</button></div><div class="pista-caja" hidden></div><h3 class="pruebas-tit">' + ic('list-checks') + 'Requisitos</h3><ul class="pruebas">' + ej.tests.map((t, i) => '<li data-t="' + i + '"><span class="pr-ic"></span><span class="md">' + md(t[1]) + '</span></li>').join('') + '</ul>';
    },
    montar(caja, ej, est, api) {
      const tests = ej.tests.map(t => t[0]);
      const pintar = res => {
        $$('.pruebas li', caja).forEach((li, i) => {
          li.classList.remove('ok', 'mal');
          if (res[i]) li.classList.add('ok');
          $('.pr-ic', li).innerHTML = res[i] ? ic('circle-check') : '';
        });
        iconos(caja);
      };
      const esJs = ej.lang === 'js';
      est.revisarAhora = async () => {
        let res;
        if (esJs) res = revisarTermJs(tests, est.term.estado());
        else {
          const r = await Py.check(tests);
          res = r.res || [];
        }
        pintar(res);
        return res.length === tests.length && res.every(Boolean);
      };
      est.term = crearTerminal($('.term-caja', caja), {
        modo: esJs ? 'node' : ej.shell ? 'shell' : 'py',
        titulo: esJs ? 'Terminal de Node.js' : 'Terminal de Python',
        inicial: ej.archivos,
        bienvenida: esJs ? 'Terminal de práctica con Node.js y npm. Escribe help para ver los comandos.' : ej.shell ? 'Escribe python para abrir el intérprete.' : 'Escribe tu código después de >>> y presiona Enter.',
        alEjecutar: async () => {
          sumarEjecucion();
          est.intentos = (est.intentos || 0) + 1;
          if (est.intentos >= 3) $('[data-ej="solucion"]', caja).hidden = false;
          const ok = await est.revisarAhora();
          if (ok && !est.hecho) {
            est.hecho = true;
            api.auto(true);
          }
        }
      });
      if (!esJs) Py.reset();
      caja.addEventListener('click', e => {
        const b = e.target.closest('[data-ej]');
        if (!b) return;
        if (b.dataset.ej === 'pista') {
          const p = $('.pista-caja', caja);
          p.hidden = false;
          p.innerHTML = ic('lightbulb') + '<span class="md">' + md(ej.pista || 'Escribe exactamente lo que pide el reto y presiona Enter.') + '</span>';
          iconos(p);
          Son.play('abrir');
        } else if (b.dataset.ej === 'solucion') {
          api.ayuda();
          b.hidden = true;
          est.term.simular(ej.sol.split('\n'));
        }
      });
      if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) setTimeout(() => est.term.foco(), 120);
      api.listo(true);
    },
    async revisar(ej, est) {
      const ok = await est.revisarAhora();
      if (ok) return { ok: true };
      est.intentos = (est.intentos || 0) + 1;
      return { ok: false, suave: true, msg: 'Aún no: escribe en la terminal lo que pide cada requisito.' };
    }
  }
};

const COMPILADOS = ['java', 'kotlin', 'swift', 'luau', 'c', 'cpp', 'csharp', 'sql'];
function esCompilado(l) {
  return COMPILADOS.indexOf(l) >= 0;
}

function correrEj(ej, code, tests) {
  if (ej.lang === 'py') return Py.run(code, tests, ej.in, ej.archivos);
  if (esCompilado(ej.lang)) return JsRun.lenguaje(ej.lang, code, tests, { entradas: ej.in || [], archivos: ej.archivos || null, sim: ej.sim || null, pre: ej.pre || null, modulos: ej.modulos || null, db: ej.db || null });
  return JsRun.correr(code, tests, opJs(ej));
}

function opJs(ej, extra) {
  return Object.assign({ espera: ej.espera || (ej.fb ? 250 : ej.node ? 120 : 0), node: !!ej.node, archivos: ej.archivos, modulos: ej.modulos, entrada: ej.entrada, archivo: ej.archivo, argv: ej.argv, peticiones: ej.peticiones, fb: ej.fb }, extra || {});
}

function escucharConsola(f, pre) {
  if (!f || !pre) return;
  const oir = ev => {
    if (!document.body.contains(f)) {
      window.removeEventListener('message', oir);
      return;
    }
    if (ev.source !== f.contentWindow || !ev.data || ev.data.cobalto !== 'log') return;
    pre.hidden = false;
    const l = document.createElement('div');
    l.className = ev.data.nivel === 'error' ? 'sal-err' : '';
    l.textContent = ev.data.s;
    pre.appendChild(l);
  };
  window.addEventListener('message', oir);
}

function opWeb(ej, extra) {
  return Object.assign({ lang: ej.lang, html: ej.html, css: ej.css, react: !!ej.react, libs: ej.libs, apis: ej.cid === 'apis' || !!ej.apis }, extra || {});
}

function pintarSalida(el, r) {
  el.innerHTML = '';
  const add = (t, cls) => {
    const s = document.createElement('span');
    s.className = cls || '';
    s.textContent = t;
    el.appendChild(s);
  };
  if (r.out) add(r.out.replace(/\n?$/, '\n'));
  if (r.error) {
    add(formatoError(r.error) + '\n', 'err');
    const p = pistaError(r.error);
    if (p) add('Pista: ' + p, 'pista-err');
  }
  if (!r.out && !r.error) add('(sin salida: usa ' + (el.closest('.ej-py, .lang-py') ? 'print' : 'print o console.log') + ' para mostrar algo)', 'dim');
}

function armarPrueba(u) {
  const todos = u.lecciones.reduce((a, l) => a.concat(l.ej), []);
  const base = todos.filter(e => ['op', 'hueco', 'escribe', 'orden', 'par'].indexOf(e.t) >= 0);
  const retos = todos.filter(e => e.t === 'codigo');
  const sel = barajar(base).slice(0, retos.length ? 11 : 12);
  if (retos.length) sel.push(elegir(retos));
  return sel;
}

function armarPractica(cid) {
  const st = App.st;
  const c = CURSOS[cid];
  const hechas = c.unidades.reduce((a, u) => a.concat(u.lecciones), []).filter(l => st.hechas[l.id]);
  const pool = hechas.reduce((a, l) => a.concat(l.ej), []).filter(e => ['op', 'hueco', 'escribe', 'orden', 'par'].indexOf(e.t) >= 0);
  const errs = Object.keys(st.errores).map(id => EJ[id]).filter(e => e && e.cid === cid && e.t !== 'info').sort((a, b) => st.errores[b.id].n - st.errores[a.id].n).slice(0, 6);
  const resto = barajar(pool.filter(e => errs.indexOf(e) < 0)).slice(0, Math.max(0, 10 - errs.length));
  return barajar(errs.concat(resto));
}

const Lec = {
  s: null,
  el: null,
  pantallas: [],
  iniciar(tipo, datos) {
    const st = App.st;
    if (this.s) return;
    regenerarCorazones();
    cerrarPop();
    if ((tipo === 'leccion' || tipo === 'mision' || tipo === 'repaso') && !st.ajustes.ilimitado && st.corazones <= 0) {
      modalCorazones(false);
      return;
    }
    let cola = [];
    let xpBase = 10;
    if (tipo === 'leccion' || tipo === 'mision' || tipo === 'repaso') {
      cola = datos.l.ej.slice();
      xpBase = tipo === 'mision' ? 20 : tipo === 'repaso' ? 5 : 10;
    } else if (tipo === 'prueba') {
      cola = armarPrueba(datos.u);
      xpBase = 25;
    } else if (tipo === 'practica') {
      cola = armarPractica(datos.cid);
      if (!cola.length) {
        toast('Termina una lección de ' + CURSOS[datos.cid].nombre + ' para poder practicarla', 'info', 3200);
        return;
      }
    }
    if (datos.cid === 'py' && cola.some(e => e.lang === 'py' && (e.t === 'codigo' || e.t === 'term' || e.t === 'info'))) Py.iniciar();
    st.stats.cursos[datos.cid] = true;
    this.s = { tipo, datos, cola, i: 0, total: cola.length, hechos: 0, correctas: 0, errores: 0, combo: 0, comboMax: 0, perfecto: true, inicio: Date.now(), fallosPrueba: 0, xpBase, est: {}, fase: 'responder' };
    this.montar();
    this.mostrar();
    try { history.pushState({ cobaltoLx: true }, ''); } catch (e) {}
  },
  montar() {
    const el = document.createElement('div');
    el.className = 'lx';
    el.id = 'lx';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<header class="lx-cab"><button class="lx-cerrar" data-lx="salir" aria-label="Salir de la lección">' + ic('x') + '</button><div class="lx-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100"><span></span></div><button class="lx-herr lx-voz" data-lx="voz" aria-label="Leer en voz alta"></button><button class="lx-herr lx-ia" data-lx="ia" aria-label="Pregúntale a Axo IA">' + ic('sparkles') + '<span>Axo IA</span></button><div class="lx-vidas"></div></header><main class="lx-main"><div class="lx-ej"></div></main><footer class="lx-pie"></footer>';
    document.body.appendChild(el);
    document.body.classList.add('en-leccion');
    iconos(el);
    this.el = el;
    el.addEventListener('click', e => this.click(e));
    this.teclas = e => this.tecla(e);
    document.addEventListener('keydown', this.teclas);
  },
  mostrar() {
    const s = this.s;
    const ej = s.cola[s.i];
    s.ej = ej;
    s.est = {};
    s.fase = 'responder';
    const T = TIPOS[ej.t];
    const cont = $('.lx-ej', this.el);
    cont.className = 'lx-ej ej-' + ej.t + ' lang-' + ej.lang + (ej.t === 'codigo' || ej.t === 'term' ? ' ancho' : '');
    const caja = document.createElement('div');
    caja.className = 'ej entra';
    caja.innerHTML = (ej.rep ? '<p class="etq-rep">' + ic('rotate-ccw') + 'Error anterior: inténtalo de nuevo</p>' : s.tipo === 'practica' && App.st.errores[ej.id] ? '<p class="etq-rep">' + ic('dumbbell') + 'Repaso de un error</p>' : '') + T.html(ej, s.est);
    cont.replaceChildren(caja);
    $('.lx-main', this.el).scrollTop = 0;
    this.pie(ej.t === 'info' ? 'info' : 'comprobar');
    const api = {
      listo: v => {
        const b = $('[data-lx="comprobar"]', this.el);
        if (b) b.disabled = !v;
      },
      auto: (ok, extra) => {
        if (ok && this.s === s && s.fase === 'responder') this.acierto(extra || {});
      },
      ayuda: () => {
        s.perfecto = false;
      },
      comprobar: () => this.comprobar()
    };
    if (T.montar) T.montar(caja, ej, s.est, api);
    if (ej.t === 'par') api.listo(false);
    const tq = $('.ej-q, .burbuja h2', caja);
    if (tq && App.st.ajustes.voz) tq.insertAdjacentHTML('beforeend', '<button class="btn-oir" type="button" data-lx="leer" aria-label="Escuchar">' + ic('volume-2') + '</button>');
    iconos(caja);
    this.cabecera();
    this.botonVoz();
    if (App.st.ajustes.voz && App.st.ajustes.vozAuto) Voz.decir(VozTexto.deEjercicio(ej));
    else Voz.detener();
  },
  botonVoz() {
    const b = $('.lx-voz', this.el);
    if (!b) return;
    const a = App.st.ajustes;
    const on = a.voz && a.vozAuto;
    b.hidden = !Voz.soporta && a.vozProv !== 'elevenlabs';
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', on ? 'Silenciar la lectura en voz alta' : 'Leer en voz alta');
    b.innerHTML = ic(on ? 'volume-2' : 'volume-x');
    iconos(b);
  },
  cabecera() {
    const s = this.s;
    const p = Math.round(s.hechos / s.total * 100);
    const barra = $('.lx-prog', this.el);
    $('span', barra).style.width = p + '%';
    barra.setAttribute('aria-valuenow', p);
    const v = $('.lx-vidas', this.el);
    if (s.tipo === 'prueba') v.innerHTML = '<span class="vidas-prueba" title="Errores permitidos">' + ic('shield', 'lleno') + '<b>' + Math.max(0, 3 - s.fallosPrueba) + '</b></span>';
    else if (s.tipo === 'practica') v.innerHTML = '<span class="vidas-prueba practica" title="La práctica no gasta corazones">' + ic('dumbbell') + '</span>';
    else v.innerHTML = '<span class="vidas" title="Corazones">' + ic('heart', 'lleno') + '<b>' + (App.st.ajustes.ilimitado ? '∞' : App.st.corazones) + '</b></span>';
    iconos(v);
  },
  pie(tipo, r) {
    const s = this.s;
    const ej = s.ej;
    const p = $('.lx-pie', this.el);
    p.className = 'lx-pie ' + tipo;
    if (tipo === 'info') p.innerHTML = '<div class="pie-in"><span class="pie-tip">Lee con calma y continúa cuando estés listo.</span><button class="btn" data-lx="seguir">Continuar</button></div>';
    else if (tipo === 'comprobar') p.innerHTML = '<div class="pie-in"><span class="pie-tip">' + (ej.t === 'codigo' ? 'Atajo: Ctrl + Enter' : ej.t === 'par' ? 'Toca un elemento de cada columna' : ej.t === 'term' ? 'Se comprueba solo al ejecutar' : '') + '</span><button class="btn verde" data-lx="comprobar"' + (ej.t === 'codigo' || ej.t === 'term' ? '' : ' disabled') + '>Comprobar</button></div>';
    else if (tipo === 'ok') p.innerHTML = '<div class="pie-in"><div class="pie-res">' + ic('circle-check', 'pie-ic') + '<div><h3>' + elegir(ELOGIOS) + '</h3>' + (ej.e ? '<p class="md">' + md(ej.e) + '</p>' : '') + '</div></div><button class="btn verde" data-lx="continuar">Continuar</button></div>';
    else if (tipo === 'mal') p.innerHTML = '<div class="pie-in"><div class="pie-res">' + ic('circle-x', 'pie-ic') + '<div><h3>Respuesta correcta:</h3><div class="pie-resp">' + ((r && r.resp) || '') + '</div>' + (ej.e ? '<p class="md">' + md(ej.e) + '</p>' : '') + '</div></div><button class="btn rojo" data-lx="continuar">Entendido</button></div>';
    iconos(p);
    const b = $('[data-lx="continuar"], [data-lx="seguir"]', p);
    if (b) setTimeout(() => b.focus({ preventScroll: true }), 40);
  },
  botonPrincipal() {
    return $('.lx-pie .btn:not([disabled])', this.el);
  },
  async comprobar() {
    const s = this.s;
    if (!s || s.fase !== 'responder' || s.ocupado) return;
    const T = TIPOS[s.ej.t];
    const b = $('[data-lx="comprobar"]', this.el);
    if (b && b.disabled) return;
    s.ocupado = true;
    if (b) {
      b.disabled = true;
      b.classList.add('cargando');
    }
    let r;
    try { r = await T.revisar(s.ej, s.est, $('.lx-ej .ej', this.el)); } catch (e) { r = { ok: false, suave: true, msg: 'Algo salió mal al comprobar. Inténtalo de nuevo.' }; }
    if (this.s !== s) return;
    s.ocupado = false;
    if (b) b.classList.remove('cargando');
    if (r.ok) this.acierto(r);
    else if (r.suave) this.casi(r);
    else this.fallo(r);
  },
  acierto(r) {
    const s = this.s;
    const st = App.st;
    s.fase = 'resuelto';
    s.hechos++;
    s.correctas++;
    s.combo++;
    s.comboMax = Math.max(s.comboMax, s.combo);
    if (r && r.fallos) {
      s.errores += r.fallos;
      s.perfecto = false;
    }
    st.stats.correctas++;
    st.stats.respuestas++;
    st.stats.comboMax = Math.max(st.stats.comboMax, s.combo);
    progresoMision('correctas', 1);
    progresoMision('combo', 0, s.combo);
    if (s.ej.t === 'codigo' || s.ej.t === 'term') {
      st.stats.retos++;
      progresoMision('retos', 1);
    }
    if (st.errores[s.ej.id] && s.tipo === 'practica') {
      st.errores[s.ej.id].n--;
      if (st.errores[s.ej.id].n <= 0) delete st.errores[s.ej.id];
    }
    Son.play('ok');
    const caja = $('.lx-ej .ej', this.el);
    if (caja) caja.classList.add('bien');
    if ([3, 5, 10, 15, 20, 30].indexOf(s.combo) >= 0) this.combo(s.combo);
    this.pie('ok', r);
    this.cabecera();
    guardar();
  },
  casi(r) {
    const s = this.s;
    s.fase = 'responder';
    const b = $('[data-lx="comprobar"]', this.el);
    if (b) b.disabled = false;
    if (s.ej.t === 'par') return;
    Son.play('error');
    const caja = $('.lx-ej .ej', this.el);
    let a = $('.aviso-casi', caja);
    if (!a) {
      a = document.createElement('div');
      a.className = 'aviso-casi';
      const ref = $('.reto', caja) || $('.term-caja', caja);
      if (ref) ref.insertAdjacentElement('beforebegin', a);
      else caja.appendChild(a);
    }
    a.innerHTML = axo({ tam: 44, animo: 'pensando', acc: App.st.acc, anim: false }) + '<p>' + esc(r.msg || 'Casi. Revisa e inténtalo otra vez.') + '</p>';
    a.classList.remove('sacude');
    void a.offsetWidth;
    a.classList.add('sacude');
  },
  fallo(r) {
    const s = this.s;
    const st = App.st;
    s.fase = 'resuelto';
    s.errores++;
    s.combo = 0;
    s.perfecto = false;
    st.stats.respuestas++;
    st.errores[s.ej.id] = { n: ((st.errores[s.ej.id] || {}).n || 0) + 1, t: Date.now() };
    if (s.tipo === 'prueba') s.fallosPrueba++;
    else {
      s.cola.push(Object.assign({}, s.ej, { rep: true }));
      if (s.tipo !== 'practica') perderCorazon();
    }
    Son.play('mal');
    vibrar(80);
    const caja = $('.lx-ej .ej', this.el);
    if (caja) {
      caja.classList.remove('sacude');
      void caja.offsetWidth;
      caja.classList.add('sacude');
    }
    this.pie('mal', r);
    this.cabecera();
    if (App.st.ajustes.voz && App.st.ajustes.vozAuto && s.ej.e) Voz.decir(s.ej.e);
    const v = $('.vidas', this.el);
    if (v) v.classList.add('pierde');
    guardar();
  },
  combo(n) {
    const d = document.createElement('div');
    d.className = 'combo-pop';
    d.innerHTML = ic('flame', 'lleno') + '<span>¡' + n + ' seguidas!</span>';
    this.el.appendChild(d);
    iconos(d);
    setTimeout(() => Son.play('combo', n), 180);
    setTimeout(() => d.remove(), 1700);
  },
  async continuar() {
    const s = this.s;
    if (!s || s.fase !== 'resuelto') return;
    s.fase = 'pasando';
    if (s.tipo === 'prueba' && s.fallosPrueba > 3) return this.fallaPrueba();
    s.i++;
    if (s.i >= s.cola.length) return this.terminar();
    if ((s.tipo === 'leccion' || s.tipo === 'mision' || s.tipo === 'repaso') && !App.st.ajustes.ilimitado) {
      regenerarCorazones();
      if (App.st.corazones <= 0) {
        const a = await modalCorazones(true);
        if (this.s !== s) return;
        if (a === 'recargado' || App.st.corazones > 0 || App.st.ajustes.ilimitado) {
          this.cabecera();
        } else {
          this.cerrar();
          if (a === 'practicar') setTimeout(() => Lec.iniciar('practica', { cid: s.datos.cid }), 350);
          return;
        }
      }
    }
    this.mostrar();
  },
  seguir() {
    const s = this.s;
    if (!s || s.fase !== 'responder') return;
    s.fase = 'resuelto';
    s.hechos++;
    this.continuar();
  },
  tecla(e) {
    if (!this.s || !this.el || $('.modal-fondo')) return;
    const t = e.target;
    const tag = (t.tagName || '').toLowerCase();
    if (e.key === 'Escape') {
      e.preventDefault();
      return this.salir();
    }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      const b = this.botonPrincipal();
      if (b) b.click();
      return;
    }
    const enCampo = tag === 'textarea' || (tag === 'input' && !t.classList.contains('hueco-in') && !t.classList.contains('campo-escribe'));
    if (enCampo) return;
    if (e.key === 'Enter') {
      const b = this.botonPrincipal();
      if (tag === 'button' && t === b) return;
      e.preventDefault();
      if (b) b.click();
    } else if (/^[1-9]$/.test(e.key) && this.s.ej.t === 'op' && this.s.fase === 'responder' && tag !== 'input') {
      const b = $$('.opcion', this.el)[+e.key - 1];
      if (b) b.click();
    }
  },
  click(e) {
    const b = e.target.closest('[data-lx]');
    if (!b) return;
    const a = b.dataset.lx;
    if (a === 'salir') this.salir();
    else if (a === 'voz') {
      const aj = App.st.ajustes;
      const on = !(aj.voz && aj.vozAuto);
      aj.voz = aj.voz || on;
      aj.vozAuto = on;
      guardar();
      this.botonVoz();
      if (on) Voz.decir(VozTexto.deEjercicio(this.s.ej));
      else Voz.detener();
      Son.play('tap');
    } else if (a === 'leer') Voz.decir(VozTexto.deEjercicio(this.s.ej), { forzar: true });
    else if (a === 'ia') IA.abrir();
    else if (a === 'comprobar') this.comprobar();
    else if (a === 'continuar') this.continuar();
    else if (a === 'seguir') this.seguir();
    else if (a === 'fin') this.siguiente();
    else if (a === 'guia') {
      const u = this.s.datos.u;
      this.cerrar();
      setTimeout(() => abrirGuia(u.id), 250);
    } else if (a === 'cerrar') this.cerrar();
  },
  salir() {
    if (!this.s) return;
    if (this.s.terminado) return this.cerrar();
    if ($('.modal-fondo')) return;
    modal('<div class="modal-axo">' + axo({ tam: 110, animo: 'triste', acc: App.st.acc }) + '</div><h2 class="modal-tit">¿Seguro que quieres salir?</h2><p class="modal-txt">Si sales ahora perderás el avance de esta lección.</p><div class="modal-acciones col"><button class="btn" data-m="seguir">Seguir aprendiendo</button><button class="btn fantasma rojo-txt" data-m="salir">Salir</button></div>', {
      acciones: {
        seguir: c => c(),
        salir: c => {
          c();
          this.cerrar();
        }
      }
    });
  },
  cerrar() {
    if (!this.el) return;
    const el = this.el;
    this.s = null;
    this.el = null;
    this.pantallas = [];
    Voz.detener();
    document.removeEventListener('keydown', this.teclas);
    document.body.classList.remove('en-leccion');
    el.classList.add('saliendo');
    setTimeout(() => el.remove(), 200);
    if (history.state && history.state.cobaltoLx) {
      this.volviendo = true;
      history.back();
      setTimeout(() => { this.volviendo = false; }, 400);
    }
    render({ alActual: true });
  },
  terminar() {
    const s = this.s;
    const st = App.st;
    s.terminado = true;
    const seg = Math.round((Date.now() - s.inicio) / 1000);
    const precision = s.correctas + s.errores ? Math.round(s.correctas / (s.correctas + s.errores) * 100) : 100;
    const perfecto = s.perfecto && s.errores === 0;
    const xp = sumarXp(s.xpBase + (perfecto && s.tipo !== 'repaso' ? 5 : 0) + (s.comboMax >= 10 ? 3 : s.comboMax >= 5 ? 2 : 0));
    const gem = ({ leccion: 3, mision: 8, repaso: 1, prueba: 20, practica: 2 }[s.tipo] || 0) + (perfecto ? 2 : 0);
    st.gemas += gem;
    if (s.datos.l) {
      const prev = st.hechas[s.datos.l.id] || { veces: 0, mejor: 0 };
      st.hechas[s.datos.l.id] = { veces: prev.veces + 1, mejor: Math.max(prev.mejor, precision), t: Date.now() };
      progresoMision('lecciones', 1);
    }
    if (s.tipo === 'prueba') {
      st.pruebas[s.datos.u.id + '-prueba'] = true;
      if (s.datos.saltar) marcarHastaUnidad(s.datos.u);
    }
    if (s.tipo === 'practica') {
      st.stats.practicas++;
      if (!st.ajustes.ilimitado) st.corazones = Math.min(5, st.corazones + 1);
      progresoMision('practica', 1);
    }
    st.stats.lecciones++;
    st.stats.segundos += seg;
    if (perfecto) {
      st.stats.perfectas++;
      progresoMision('perfecta', 1);
    }
    const h = new Date().getHours();
    if (h < 8) st.stats.madrugador = true;
    if (h >= 22) st.stats.nocturno = true;
    const xh = xpHoy();
    const meta = xh >= st.meta && xh - xp < st.meta;
    if (meta) st.gemas += 10;
    const racha = registrarDia();
    revisarLogros();
    const sig = nodoActual(s.datos.cid || st.curso);
    App.recien = sig ? sig.id : null;
    guardar();
    this.pantallas = [() => this.pantallaFin({ xp, gem, precision, seg, perfecto })];
    if (racha) this.pantallas.push(() => this.pantallaRacha());
    if (meta) this.pantallas.push(() => this.pantallaMeta());
    this.siguiente();
  },
  siguiente() {
    const f = this.pantallas.shift();
    if (f) f();
    else this.cerrar();
  },
  pantalla(html) {
    const el = this.el;
    el.innerHTML = '<div class="fin-pantalla"><div class="fin-caja">' + html + '</div></div>';
    iconos(el);
    $$('[data-cuenta]', el).forEach(contar);
    const b = $('[data-lx="fin"]', el);
    if (b) setTimeout(() => b.focus({ preventScroll: true }), 60);
  },
  pantallaFin(r) {
    const tipo = this.s ? this.s.tipo : 'leccion';
    const titulos = { leccion: '¡Lección completada!', mision: '¡Misión cumplida!', repaso: '¡Repaso completado!', prueba: '¡Prueba aprobada!', practica: '¡Práctica terminada!' };
    Son.play('fin');
    setTimeout(() => confeti(160), 150);
    this.pantalla('<div class="fin-axo">' + axo({ tam: 176, animo: 'celebra', acc: App.st.acc, cls: 'axo-salta' }) + '</div><h1>' + titulos[tipo] + '</h1><p class="fin-sub">' + (r.perfecto ? '¡Sin un solo error! Precisión perfecta.' : esc(elegir(FRASES_FIN))) + '</p>' +
      '<div class="fin-stats"><div class="fin-stat oro"><span>' + ic('zap', 'lleno') + 'XP</span><b data-cuenta="' + r.xp + '">0</b></div><div class="fin-stat verde"><span>' + ic('target') + 'Precisión</span><b data-cuenta="' + r.precision + '" data-suf="%">0</b></div><div class="fin-stat azul"><span>' + ic('timer') + 'Tiempo</span><b>' + mmss(r.seg) + '</b></div></div>' +
      '<p class="fin-gemas">' + ic('gem', 'lleno') + '+' + r.gem + ' gemas' + (tipo === 'practica' && !App.st.ajustes.ilimitado ? ' · ' + ic('heart', 'lleno') + '+1 corazón' : '') + '</p><button class="btn ancho grande" data-lx="fin">Continuar</button>');
  },
  pantallaRacha() {
    const n = App.st.racha;
    Son.play('racha');
    this.pantalla('<div class="llama-grande">' + ic('flame', 'lleno') + '</div><p class="racha-num"><b data-cuenta="' + n + '">' + Math.max(0, n - 1) + '</b></p><h1>' + (n === 1 ? '¡Empezaste una racha!' : '¡' + n + ' días de racha!') + '</h1><p class="fin-sub">' + (n === 1 ? 'Vuelve mañana para que crezca. Cada día cuenta.' : 'Practicar un poco cada día es el secreto para aprender de verdad.') + '</p>' + semanaHtml() + '<button class="btn ancho grande oro" data-lx="fin">Continuar</button>');
  },
  pantallaMeta() {
    Son.play('cofre');
    setTimeout(() => confeti(90), 200);
    this.pantalla('<div class="cofre-anim">' + ic('gift', 'cofre-ic') + '<span class="cofre-brillo"></span></div><h1>¡Meta diaria cumplida!</h1><p class="fin-sub">Ganaste ' + App.st.meta + ' XP hoy. Aquí tienes un premio extra.</p><p class="fin-gemas">' + ic('gem', 'lleno') + '+10 gemas</p><button class="btn ancho grande" data-lx="fin">Seguir</button>');
  },
  fallaPrueba() {
    const s = this.s;
    s.terminado = true;
    Son.play('corazon');
    this.pantallas = [];
    this.pantalla('<div class="fin-axo">' + axo({ tam: 160, animo: 'triste', acc: App.st.acc }) + '</div><h1>¡Casi lo logras!</h1><p class="fin-sub">Tuviste más de 3 errores. Repasa la guía de la unidad y vuelve a intentarlo: tus errores ya están guardados en Práctica.</p><div class="fin-acciones"><button class="btn blanco ancho" data-lx="guia">' + ic('book-open') + 'Ver la guía</button><button class="btn ancho" data-lx="cerrar">Volver al camino</button></div>');
  }
};

window.addEventListener('popstate', () => {
  if (Lec.volviendo) return;
  if (Lec.s) {
    try { history.pushState({ cobaltoLx: true }, ''); } catch (e) {}
    Lec.salir();
  }
});

function onboarding() {
  App.onb = { paso: 0, nombre: App.st.nombre || '', curso: App.st.curso || 'html', meta: App.st.meta || 20 };
  const el = document.createElement('div');
  el.className = 'onb';
  el.id = 'onb';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  document.body.appendChild(el);
  document.body.classList.add('en-leccion');
  el.addEventListener('click', clickOnb);
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('#onbNombre')) {
      e.preventDefault();
      avanzarOnb();
    }
  });
  pintarOnb();
}

function simbolosFlotantes() {
  const s = [['{ }', '#7c4dff', '6%', '18%', 0], ['< >', '#f0532a', '78%', '10%', 0.6], ['( )', '#0fa68a', '84%', '62%', 1.1], ['[ ]', '#f5b400', '2%', '66%', 0.3], ['#', '#1747d1', '20%', '86%', 0.9], ['=>', '#ff7aa8', '66%', '88%', 1.4]];
  return s.map(x => '<span class="flota" style="color:' + x[1] + ';left:' + x[2] + ';top:' + x[3] + ';animation-delay:' + x[4] + 's">' + x[0] + '</span>').join('');
}

function pintarOnb() {
  const o = App.onb;
  const el = $('#onb');
  const pasos = [
    () => '<div class="onb-hero">' + simbolosFlotantes() + axo({ tam: 196, animo: 'feliz', brazos: 'saluda' }) + '</div><h1 class="onb-marca">' + logoSvg(48) + '<span>cobalto</span></h1><p class="onb-lema">Aprende HTML, CSS, JavaScript y Python escribiendo código de verdad, un nivel a la vez.</p><div class="onb-acc"><button class="btn ancho grande" data-o="sig">Empezar</button><button class="btn blanco ancho" data-o="cuenta">' + ic('log-in') + 'Ya tengo cuenta</button><button class="btn fantasma ancho" data-o="importar">Cargar un archivo de progreso</button></div>',
    () => '<div class="onb-axo">' + axo({ tam: 120, animo: 'guino' }) + '<div class="burbuja"><h2>¡Hola! Soy Axo, tu guía. ¿Cómo te llamas?</h2></div></div><input class="campo grande" id="onbNombre" maxlength="24" placeholder="Tu nombre" value="' + esc(o.nombre) + '" autocomplete="given-name"><button class="btn ancho grande" data-o="sig">Continuar</button>',
    () => '<div class="onb-axo">' + axo({ tam: 110, animo: 'feliz' }) + '<div class="burbuja"><h2>' + (o.nombre ? esc(o.nombre) + ', ¿qué' : '¿Qué') + ' quieres aprender primero?</h2></div></div><div class="onb-cursos">' + Object.values(CURSOS).map(c => '<button class="onb-curso' + (o.curso === c.id ? ' sel' : '') + '" data-o="curso" data-c="' + c.id + '" style="' + estiloCurso(c) + '"><span class="badge-curso grande">' + ic(c.icono) + '</span><b>' + c.nombre + '</b><small>' + esc(c.lema) + '</small></button>').join('') + '</div><p class="onb-nota">Puedes cambiar de curso cuando quieras: tu avance en cada uno se guarda.</p><button class="btn ancho grande" data-o="sig">Continuar</button>',
    () => '<div class="onb-axo">' + axo({ tam: 110, animo: 'pensando' }) + '<div class="burbuja"><h2>¿Cuánto quieres practicar cada día?</h2></div></div><div class="onb-metas">' + [[10, 'Relajada', '5 min al día'], [20, 'Normal', '10 min al día'], [30, 'Seria', '15 min al día'], [50, 'Intensa', '20 min o más']].map(m => '<button class="meta-op' + (o.meta === m[0] ? ' activo' : '') + '" data-o="meta" data-v="' + m[0] + '"><b>' + m[1] + '</b><small>' + m[2] + '</small><span>' + m[0] + ' XP</span></button>').join('') + '</div><button class="btn ancho grande" data-o="sig">Continuar</button>',
    () => '<div class="onb-hero chico">' + axo({ tam: 170, animo: 'celebra' }) + '</div><h1 class="onb-tit">¡Todo listo' + (o.nombre ? ', ' + esc(o.nombre) : '') + '!</h1><p class="onb-lema">Cada lección tiene explicaciones, ejercicios y retos donde escribes y ejecutas código real. Si te equivocas, no pasa nada: tus errores vuelven en la práctica para que los domines.</p><button class="btn ancho grande" data-o="fin">Comenzar mi primera lección</button><button class="btn fantasma ancho" data-o="explorar">Explorar primero</button>'
  ];
  el.innerHTML = '<div class="onb-caja">' + (o.paso && o.paso < 4 ? '<div class="onb-top"><button class="btn-x" data-o="atras" aria-label="Atrás">' + ic('arrow-left') + '</button><div class="barra-prog"><span style="width:' + o.paso / 4 * 100 + '%"></span></div></div>' : '') + '<div class="onb-paso entra">' + pasos[o.paso]() + '</div></div>';
  iconos(el);
  const n = $('#onbNombre');
  if (n) setTimeout(() => n.focus(), 80);
}

function avanzarOnb() {
  const o = App.onb;
  const n = $('#onbNombre');
  if (n) o.nombre = n.value.trim().slice(0, 24);
  o.paso = Math.min(4, o.paso + 1);
  Son.play('tap');
  pintarOnb();
}

function terminarOnb(empezar) {
  const o = App.onb;
  const st = App.st;
  st.nombre = o.nombre;
  st.curso = o.curso;
  st.meta = o.meta;
  st.onboard = true;
  guardar();
  const el = $('#onb');
  if (el) {
    el.classList.add('saliendo');
    setTimeout(() => el.remove(), 250);
  }
  document.body.classList.remove('en-leccion');
  App.onb = null;
  if (rutaActual() === 'aprender') render({ alActual: true });
  else location.hash = '#aprender';
  if (empezar) {
    const n = nodoActual(st.curso);
    if (n && n.l) setTimeout(() => Lec.iniciar(n.tipo, { l: n.l, cid: n.l.cid }), 320);
  }
}

function clickOnb(e) {
  const b = e.target.closest('[data-o]');
  if (!b) return;
  const o = App.onb;
  const a = b.dataset.o;
  if (a === 'sig') avanzarOnb();
  else if (a === 'atras') {
    o.paso = Math.max(0, o.paso - 1);
    pintarOnb();
  } else if (a === 'curso') {
    o.curso = b.dataset.c;
    Son.play('tap');
    $$('.onb-curso', $('#onb')).forEach(x => x.classList.toggle('sel', x === b));
  } else if (a === 'meta') {
    o.meta = +b.dataset.v;
    Son.play('tap');
    $$('.meta-op', $('#onb')).forEach(x => x.classList.toggle('activo', x === b));
  } else if (a === 'fin') terminarOnb(true);
  else if (a === 'explorar') terminarOnb(false);
  else if (a === 'cuenta') modalCuenta('entrar');
  else if (a === 'importar') importar(() => {
    const el = $('#onb');
    if (el) el.remove();
    document.body.classList.remove('en-leccion');
    App.onb = null;
  });
}

function normalizarEstado(s) {
  const st = Object.assign(estadoNuevo(), s || {});
  st.stats = Object.assign(estadoNuevo().stats, (s && s.stats) || {});
  st.ajustes = Object.assign(estadoNuevo().ajustes, (s && s.ajustes) || {});
  if (!CURSOS[st.curso]) st.curso = 'html';
  return st;
}

function mezclarDatos(a, b) {
  if (Array.isArray(a) && Array.isArray(b)) {
    const vistos = new Set();
    return a.concat(b).filter(x => {
      const k = JSON.stringify(x);
      if (vistos.has(k)) return false;
      vistos.add(k);
      return true;
    });
  }
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const r = {};
    new Set(Object.keys(a).concat(Object.keys(b))).forEach(k => {
      r[k] = k in a ? (k in b ? mezclarDatos(a[k], b[k]) : a[k]) : b[k];
    });
    return r;
  }
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (typeof a === 'boolean' && typeof b === 'boolean') return a || b;
  return a !== undefined && a !== null && a !== '' ? a : b;
}

function fusionarEstado(local, nube) {
  const r = mezclarDatos(local, nube);
  ['ajustes', 'corazones', 'corRecarga', 'boostHasta', 'misiones', 'curso', 'meta', 'lab'].forEach(k => {
    if (local[k] !== undefined) r[k] = local[k];
  });
  r.acc = local.acc || nube.acc || null;
  r.anim = local.anim || nube.anim || null;
  r.creado = Math.min(local.creado || Date.now(), nube.creado || Date.now());
  const ul = local.ultimoDia || '';
  const un = nube.ultimoDia || '';
  r.ultimoDia = un > ul ? un : ul;
  r.racha = un > ul ? nube.racha || 0 : local.racha || 0;
  r.dias = Array.from(new Set([].concat(local.dias || [], nube.dias || []))).sort();
  r.nombre = local.nombre || nube.nombre || '';
  return r;
}

function mensajeNube(e) {
  const c = (e && e.code) || '';
  const M = {
    'auth/invalid-email': 'Ese correo no parece válido. Revísalo.',
    'auth/missing-email': 'Escribe tu correo.',
    'auth/missing-password': 'Escribe tu contraseña.',
    'auth/weak-password': 'La contraseña necesita al menos 6 caracteres.',
    'auth/email-already-in-use': 'Ya hay una cuenta con ese correo. Inicia sesión.',
    'auth/invalid-credential': 'El correo o la contraseña no coinciden.',
    'auth/invalid-login-credentials': 'El correo o la contraseña no coinciden.',
    'auth/wrong-password': 'La contraseña no es correcta.',
    'auth/user-not-found': 'No hay ninguna cuenta con ese correo.',
    'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.',
    'auth/network-request-failed': 'No hay conexión. Revisa tu internet.',
    'auth/credential-already-in-use': 'Esa cuenta de Google ya está usada en otra cuenta de Cobalto.',
    'auth/provider-already-linked': 'Tu cuenta de Google ya está vinculada.',
    'auth/popup-closed-by-user': 'Cerraste la ventana de Google antes de terminar.',
    'auth/cancelled-popup-request': 'Cerraste la ventana de Google antes de terminar.',
    'auth/unauthorized-domain': 'Este sitio todavía no puede entrar con Google. Por ahora usa tu correo.',
    'auth/operation-not-allowed': 'Ese método para entrar todavía no está activado.',
    'auth/user-disabled': 'Esta cuenta está desactivada.',
    'auth/requires-recent-login': 'Por seguridad, vuelve a iniciar sesión y repite la acción.',
    'permission-denied': 'La base de datos no dejó guardar tu progreso. Revisa las reglas de Firestore.',
    unavailable: 'Sin conexión: tu progreso se subirá cuando vuelvas a tener internet.'
  };
  return M[c] || 'No se pudo conectar con tu cuenta. Inténtalo otra vez.';
}

function haceRato(t) {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 10) return 'justo ahora';
  if (s < 60) return 'hace ' + s + ' s';
  const m = Math.round(s / 60);
  if (m < 60) return 'hace ' + m + ' min';
  return 'hace ' + Math.round(m / 60) + ' h';
}

const Cuenta = {
  usuario: null,
  sync: 0,
  ocupado: false,
  error: '',
  t: null,
  disponible() {
    return !!(window.Nube && Nube.disponible);
  },
  init() {
    window.addEventListener('cobalto:cuenta', e => this.cambio(e.detail));
    window.addEventListener('cobalto:nube', () => this.pintar());
    window.addEventListener('cobalto:cuenta-error', e => toast(ic('triangle-alert') + esc(mensajeNube(e.detail)), 'error', 5000));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && this.t) {
        clearTimeout(this.t);
        this.t = null;
        this.subir();
      }
    });
    if (window.Nube && Nube.listo && Nube.disponible) this.cambio(Nube.usuario);
  },
  async cambio(u) {
    const antes = this.usuario;
    this.usuario = u || null;
    if (!u || (antes && antes.uid === u.uid)) {
      this.pintar();
      return;
    }
    this.ocupado = true;
    this.pintar();
    try {
      const doc = await Nube.leer(u.uid);
      let nube = null;
      if (doc && doc.datos) {
        try { nube = JSON.parse(doc.datos); } catch (e) { nube = null; }
      }
      const local = App.st;
      const vacio = !local.xp && !Object.keys(local.hechas || {}).length;
      let final;
      let msg;
      if (!nube) {
        final = local;
        msg = vacio ? 'Cuenta lista. Tu progreso se guardará en la nube.' : 'Listo: tu progreso se guardó en tu cuenta.';
      } else if (local.cuenta && local.cuenta !== u.uid) {
        final = Object.assign({}, nube, { ajustes: local.ajustes });
        msg = 'Cargamos el progreso de tu cuenta.';
      } else if (vacio) {
        final = Object.assign({}, nube, { ajustes: local.ajustes });
        msg = '¡Hola de nuevo! Cargamos tu progreso.';
      } else {
        final = fusionarEstado(local, nube);
        msg = 'Juntamos tu progreso de este dispositivo con el de tu cuenta.';
      }
      final.cuenta = u.uid;
      if (!final.nombre && u.nombre) final.nombre = u.nombre.split(' ')[0].slice(0, 24);
      final.onboard = true;
      App.st = normalizarEstado(final);
      try { localStorage.setItem(CLAVE, JSON.stringify(App.st)); } catch (e) {}
      const onb = $('#onb');
      if (onb) {
        onb.remove();
        document.body.classList.remove('en-leccion');
        App.onb = null;
      }
      await this.subir();
      aplicarTema();
      revisarRacha();
      misionesHoy();
      if (!Lec.s) render({ alActual: true });
      toast(ic('cloud') + esc(msg), 'ok', 4200);
    } catch (e) {
      this.error = mensajeNube(e);
      toast(ic('triangle-alert') + esc(this.error), 'error', 5000);
    } finally {
      this.ocupado = false;
      this.pintar();
    }
  },
  programar() {
    if (!this.usuario || !this.disponible()) return;
    clearTimeout(this.t);
    this.t = setTimeout(() => {
      this.t = null;
      this.subir();
    }, 2500);
  },
  async subir() {
    if (!this.usuario || !this.disponible()) return false;
    const st = App.st;
    try {
      await Nube.escribir(this.usuario.uid, { datos: JSON.stringify(st), xp: st.xp || 0, nombre: st.nombre || '', racha: st.racha || 0, version: 1 });
      this.sync = Date.now();
      this.error = '';
      this.pintar();
      return true;
    } catch (e) {
      this.error = mensajeNube(e);
      this.pintar();
      return false;
    }
  },
  salir() {
    modal('<div class="modal-axo">' + axo({ tam: 100, animo: 'pensando', acc: App.st.acc }) + '</div><h2 class="modal-tit">¿Cerrar sesión?</h2><p class="modal-txt">Tu progreso queda guardado en tu cuenta. En este dispositivo empezarás de cero hasta que vuelvas a entrar.</p><div class="modal-acciones"><button class="btn blanco" data-m="no">Cancelar</button><button class="btn" data-m="si">Cerrar sesión</button></div>', {
      acciones: {
        no: c => c(),
        si: async c => {
          c();
          clearTimeout(this.t);
          this.t = null;
          await this.subir();
          try { await Nube.salir(); } catch (e) {}
          const nuevo = estadoNuevo();
          nuevo.onboard = true;
          nuevo.ajustes = App.st.ajustes;
          App.st = nuevo;
          try { localStorage.setItem(CLAVE, JSON.stringify(App.st)); } catch (e) {}
          render({ alActual: true });
          toast(ic('log-out') + 'Sesión cerrada.', 'ok', 3000);
        }
      }
    });
  },
  html() {
    const u = this.usuario;
    if (!this.disponible()) {
      const cargando = !(window.Nube && Nube.listo);
      return '<div class="cuenta-ic">' + ic('cloud-off') + '</div><div class="cuenta-txt"><b>' + (cargando ? 'Conectando con la nube…' : 'Cuentas sin conexión') + '</b><small>' + (cargando ? 'Un momento.' : 'Para iniciar sesión necesitas internet. Tu progreso sigue guardado en este dispositivo.') + '</small></div>';
    }
    if (!u) return '<div class="cuenta-ic">' + ic('cloud-off') + '</div><div class="cuenta-txt"><b>Tu progreso solo está en este dispositivo</b><small>Crea una cuenta para no perderlo y seguir en cualquier lugar. Lo que ya llevas se sube solo.</small></div><div class="cuenta-acc"><button class="btn btn-sm" data-act="cuentaCrear">' + ic('user-plus') + 'Crear cuenta</button><button class="btn blanco btn-sm" data-act="cuentaEntrar">' + ic('log-in') + 'Iniciar sesión</button></div>';
    const estado = this.ocupado ? 'Guardando…' : this.error ? this.error : this.sync ? 'Guardado ' + haceRato(this.sync) : 'Conectado';
    const foto = u.foto ? '<img src="' + esc(u.foto) + '" alt="" referrerpolicy="no-referrer">' : ic('cloud');
    return '<div class="cuenta-ic' + (u.foto ? ' foto' : '') + '">' + foto + '</div><div class="cuenta-txt"><b>' + esc(u.nombre || App.st.nombre || 'Tu cuenta') + '</b><small>' + esc(u.correo || '') + '</small><small class="cuenta-estado' + (this.error ? ' mal' : '') + '">' + esc(estado) + '</small></div><div class="cuenta-acc">' + ((u.proveedores || []).indexOf('google.com') < 0 ? '<button class="btn blanco btn-sm" data-act="cuentaVincular">' + ic('link') + 'Vincular Google</button>' : '') + '<button class="btn blanco btn-sm" data-act="cuentaSync">' + ic('cloud-upload') + 'Guardar ahora</button><button class="btn blanco btn-sm" data-act="cuentaSalir">' + ic('log-out') + 'Cerrar sesión</button></div>';
  },
  pintar() {
    $$('[data-cuenta]').forEach(el => {
      el.innerHTML = this.html();
      el.classList.toggle('ok', !!this.usuario);
      iconos(el);
    });
  }
};

function modalCuenta(modo) {
  if (!Cuenta.disponible()) {
    toast(ic('cloud-off') + 'Para iniciar sesión necesitas internet. Revisa tu conexión.', 'error', 4000);
    return;
  }
  let m = modo === 'entrar' ? 'entrar' : 'crear';
  let ventana = null;
  let vinculo = '';
  const cuerpo = () => '<div class="cuenta-modal"><div class="cuenta-modal-axo">' + axo({ tam: 92, animo: 'feliz', acc: App.st.acc }) + '</div><h2 class="modal-tit">' + (vinculo ? 'Vincula tu Google' : m === 'crear' ? 'Guarda tu progreso' : 'Inicia sesión') + '</h2><p class="modal-txt">' + (vinculo ? 'Ya tienes una cuenta con ' + esc(vinculo) + '. Escribe tu contraseña una vez y desde ahora podrás entrar también con Google.' : m === 'crear' ? 'Con una cuenta tu avance se guarda en la nube y lo ves en cualquier dispositivo. Lo que ya llevas se sube solo.' : 'Tu progreso de la cuenta se junta con el que tengas en este dispositivo.') + '</p>' +
    (vinculo ? '' : '<button class="btn blanco ancho cuenta-google" data-m="google" type="button">' + ic('log-in') + 'Continuar con Google</button><div class="cuenta-o"><span>o con tu correo</span></div>') +
    '<form class="cuenta-form" novalidate>' + (m === 'crear' ? '<label class="campo-aj"><span>Tu nombre</span><input class="campo" name="nombre" maxlength="24" autocomplete="given-name" value="' + esc(App.st.nombre || '') + '"></label>' : '') +
    '<label class="campo-aj"><span>Correo</span><input class="campo" name="correo" type="email" inputmode="email" autocomplete="email" value="' + esc(vinculo) + '"' + (vinculo ? ' readonly' : '') + ' required></label><label class="campo-aj"><span>Contraseña</span><input class="campo" name="clave" type="password" minlength="6" autocomplete="' + (m === 'crear' ? 'new-password' : 'current-password') + '" required>' + (m === 'crear' ? '<small class="campo-ayuda">Mínimo 6 caracteres.</small>' : '') + '</label>' +
    '<p class="cuenta-error" role="alert" aria-live="polite"></p><button class="btn ancho" type="submit">' + (vinculo ? 'Entrar y vincular Google' : m === 'crear' ? 'Crear cuenta' : 'Entrar') + '</button></form>' +
    (m === 'entrar' ? '<button class="link-btn" data-m="olvide" type="button">¿Olvidaste tu contraseña?</button>' : '') +
    '<p class="cuenta-cambio">' + (m === 'crear' ? '¿Ya tienes cuenta? <button class="link-btn" data-m="cambiar" type="button">Inicia sesión</button>' : '¿Aún no tienes cuenta? <button class="link-btn" data-m="cambiar" type="button">Crea una</button>') + '</p></div>';
  const error = t => {
    const e = ventana && $('.cuenta-error', ventana.el);
    if (e) e.textContent = t || '';
  };
  const ocupar = si => {
    if (!ventana) return;
    $$('button, input', ventana.el).forEach(b => { b.disabled = si; });
    ventana.el.classList.toggle('ocupado', si);
  };
  const montar = () => {
    const caja = $('.modal', ventana.el) || ventana.el;
    const cont = $('.cuenta-modal', caja);
    if (cont) cont.outerHTML = cuerpo();
    iconos(ventana.el);
    const f = $('.cuenta-form', ventana.el);
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      const d = new FormData(f);
      const correo = String(d.get('correo') || '').trim();
      const clave = String(d.get('clave') || '');
      const nombre = String(d.get('nombre') || '').trim().slice(0, 24);
      if (!correo) return error('Escribe tu correo.');
      if (clave.length < 6) return error('La contraseña necesita al menos 6 caracteres.');
      error('');
      ocupar(true);
      try {
        if (m === 'crear') {
          if (nombre) {
            App.st.nombre = nombre;
            guardar();
          }
          await Nube.crearCuenta(correo, clave, nombre);
        } else if (vinculo) await Nube.entrarYVincular(correo, clave);
        else await Nube.entrarCorreo(correo, clave);
        ventana.cerrar();
        if (vinculo) toast(ic('link') + 'Google vinculado. Ya puedes entrar con Google o con tu contraseña.', 'ok', 4500);
      } catch (e) {
        ocupar(false);
        error(mensajeNube(e));
      }
    });
    const pc = $('input[name="' + (m === 'crear' ? 'nombre' : 'correo') + '"]', ventana.el);
    if (pc) setTimeout(() => pc.focus(), 60);
  };
  ventana = modal(cuerpo(), {
    acciones: {
      google: async () => {
        error('');
        ocupar(true);
        try {
          await Nube.entrarGoogle();
          ventana.cerrar();
        } catch (e) {
          if (e && e.code === 'cobalto/vincular') {
            m = 'entrar';
            vinculo = e.correo || '';
            ocupar(false);
            montar();
            return;
          }
          ocupar(false);
          error(mensajeNube(e));
        }
      },
      cambiar: () => {
        vinculo = '';
        Nube.cancelarVinculo();
        m = m === 'crear' ? 'entrar' : 'crear';
        montar();
      },
      olvide: async () => {
        const c = $('input[name="correo"]', ventana.el);
        const correo = c ? c.value.trim() : '';
        if (!correo) {
          error('Escribe tu correo arriba y vuelve a tocar «¿Olvidaste tu contraseña?».');
          if (c) c.focus();
          return;
        }
        try {
          await Nube.recuperar(correo);
          error('');
          toast(ic('mail') + 'Te mandamos un correo para cambiar tu contraseña.', 'ok', 5000);
        } catch (e) {
          error(mensajeNube(e));
        }
      }
    }
  });
  ventana.el.classList.add('modal-cuenta');
  montar();
}

function iniciarApp() {
  App.st = cargarEstado();
  aplicarTema();
  revisarRacha();
  regenerarCorazones();
  misionesHoy();
  if (App.st.ajustes.axo3d) Axo3D.encender();
  renderShell();
  render();
  IA.montar();
  Cuenta.init();
  window.addEventListener('hashchange', () => render());
  if (!App.st.onboard) onboarding();
  setInterval(() => {
    regenerarCorazones();
    if (App.st.misiones && App.st.misiones.dia !== hoy()) {
      misionesHoy();
      if (!Lec.s) render();
    } else pintarBarra();
  }, 60000);
  if (App.st.curso === 'py' && App.st.onboard) setTimeout(() => Py.iniciar(), 2500);
}

iniciarApp();
