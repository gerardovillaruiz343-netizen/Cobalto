const __L = (() => {
  const L = { ln: 0, lang: 'java' };
  let linea = '';
  let entradas = [];
  let nHash = 0;
  const hashes = new WeakMap();
  const PADRES = {
    ArithmeticException: 'RuntimeException', ArrayIndexOutOfBoundsException: 'IndexOutOfBoundsException', StringIndexOutOfBoundsException: 'IndexOutOfBoundsException',
    IndexOutOfBoundsException: 'RuntimeException', NullPointerException: 'RuntimeException', NumberFormatException: 'IllegalArgumentException',
    IllegalArgumentException: 'RuntimeException', IllegalStateException: 'RuntimeException', UnsupportedOperationException: 'RuntimeException',
    ClassCastException: 'RuntimeException', NoSuchElementException: 'RuntimeException', InputMismatchException: 'NoSuchElementException',
    ConcurrentModificationException: 'RuntimeException', RuntimeException: 'Exception', IOException: 'Exception', FileNotFoundException: 'IOException', NoSuchFileException: 'IOException', FileAlreadyExistsException: 'IOException', DirectoryNotEmptyException: 'IOException', Exception: 'Throwable', Error: 'Throwable', StackOverflowError: 'Error'
  };
  class Excepcion extends Error {
    constructor(nombre, msg) {
      super(msg == null ? '' : String(msg));
      this.name = nombre || 'Exception';
      this.__msg = msg == null ? null : String(msg);
    }
    __c0() {}
    __c1(m) {
      this.__msg = m == null ? null : String(m);
      this.message = this.__msg || '';
    }
    getMessage() { return this.__msg; }
    get mensaje() { return this.__msg; }
    toString() { return L.nombreExc(this) + (this.__msg != null ? ': ' + this.__msg : ''); }
  }
  const PAQ = { IOException: 'java.io.', FileNotFoundException: 'java.io.', NoSuchFileException: 'java.nio.file.', FileAlreadyExistsException: 'java.nio.file.', DirectoryNotEmptyException: 'java.nio.file.', NoSuchElementException: 'java.util.', InputMismatchException: 'java.util.', ConcurrentModificationException: 'java.util.', NotImplementedError: 'kotlin.', UninitializedPropertyAccessException: 'kotlin.' };
  L.nombreExc = e => (e.__usuario || L.lang === 'swift' ? '' : PAQ[e.name] || 'java.lang.') + e.name;
  L.reporte = e => {
    const linea = e && e.__linea ? e.__linea : null;
    if (e && e.__texto) return { tipo: e.name || 'Error', msg: e.message || '', texto: e.__texto, linea };
    if (e instanceof Excepcion) {
      if (e.name === 'Fatal error') return { tipo: 'Fatal error', msg: e.__msg || '', texto: 'Fatal error: ' + (e.__msg || ''), linea };
      const n = L.nombreExc(e);
      const msg = e.__msg;
      if (L.lang === 'swift') return { tipo: e.name, msg: msg || '', texto: 'Fatal error: ' + e.name + (msg ? ': ' + msg : ''), linea };
      return { tipo: e.name, msg: msg || '', texto: 'Exception in thread "main" ' + n + (msg != null ? ': ' + msg : ''), linea };
    }
    if (e && e.__enum) return { tipo: e.__tipo, msg: e.__nombre, texto: 'Fatal error: Error raised at top level: main.' + e.__tipo + '.' + e.__nombre, linea };
    if (e && typeof e === 'object' && e.constructor && e.constructor.__nombre) return { tipo: e.constructor.__nombre, msg: '', texto: 'Fatal error: Error raised at top level: main.' + L.s(e), linea };
    return { tipo: (e && e.name) || 'Error', msg: (e && e.message) || String(e), texto: null, linea };
  };
  L.Excepcion = Excepcion;
  L.EXCEPCIONES = Object.keys(PADRES).concat(['Throwable']);
  L.exc = (nombre, msg) => new Excepcion(nombre, msg);
  L.fatal = msg => {
    const e = new Excepcion('Fatal error', msg);
    e.toString = () => 'Fatal error: ' + msg;
    return e;
  };
  L.es = (e, nombre) => {
    if (!e) return false;
    if (nombre === 'Throwable' || (nombre === 'Exception' && !(e.name === 'Error' || e.name === 'StackOverflowError'))) return true;
    if (typeof nombre === 'function') return e instanceof nombre;
    let n = e.name;
    while (n) {
      if (n === nombre) return true;
      n = PADRES[n];
    }
    return false;
  };
  L.nativo = e => {
    if (e && e.__lang) return e;
    if (e instanceof Excepcion) return e;
    if (e instanceof RangeError && /call stack/i.test(e.message)) return L.lang === 'swift' ? L.fatal('Stack overflow') : L.exc('StackOverflowError', null);
    if (e instanceof TypeError && /null|undefined/.test(e.message)) return L.lang === 'swift' ? L.fatal('Unexpectedly found nil while unwrapping an Optional value') : L.exc('NullPointerException', null);
    return e;
  };
  L.iniciar = (lang, ent) => {
    L.lang = lang;
    L.ln = 0;
    linea = '';
    entradas = (ent || []).slice();
    nHash = 0;
  };
  L.escribir = t => {
    t = String(t);
    let i = t.indexOf('\n');
    while (i >= 0) {
      (L.salida || console).log(linea + t.slice(0, i));
      linea = '';
      t = t.slice(i + 1);
      i = t.indexOf('\n');
    }
    linea += t;
  };
  L.fin = () => {
    if (linea) (L.salida || console).log(linea);
    linea = '';
  };
  L.leer = () => {
    if (!entradas.length) return null;
    const v = String(entradas.shift());
    L.escribir(v + '\n');
    return v;
  };
  L.hay = () => entradas.length > 0;
  L.hash = o => {
    if (!hashes.has(o)) hashes.set(o, (0x1b6d3586 + (++nHash) * 0x9e3779b1) >>> 0);
    return hashes.get(o).toString(16);
  };
  const jd = v => {
    if (!isFinite(v)) return isNaN(v) ? 'NaN' : v > 0 ? 'Infinity' : '-Infinity';
    if (v === 0) return Object.is(v, -0) ? '-0.0' : '0.0';
    const a = Math.abs(v);
    if (a >= 1e7 || a < 1e-3) {
      let p = v.toExponential().split('e');
      if (p[0].indexOf('.') < 0) p[0] += '.0';
      return p[0] + 'E' + Number(p[1]);
    }
    const s = String(v);
    return s.indexOf('.') >= 0 ? s : s + '.0';
  };
  const sd = v => {
    if (!isFinite(v)) return isNaN(v) ? 'nan' : v > 0 ? 'inf' : '-inf';
    if (Number.isInteger(v) && Math.abs(v) < 1e16) return (Object.is(v, -0) ? '-' : '') + String(Math.abs(v) === 0 ? 0 : v) + '.0';
    return String(v);
  };
  L.dbl = v => (L.lang === 'swift' ? sd(v) : jd(v));
  const elem = t => {
    const m = /^(?:list|array|set|opt)<(.*)>$/.exec(t || '');
    return m ? m[1] : null;
  };
  const mapaT = t => {
    const m = /^map<(.*)>$/.exec(t || '');
    if (!m) return [null, null];
    let p = 0;
    for (let i = 0; i < m[1].length; i++) {
      const c = m[1][i];
      if (c === '<') p++;
      else if (c === '>') p--;
      else if (c === ',' && !p) return [m[1].slice(0, i).trim(), m[1].slice(i + 1).trim()];
    }
    return [m[1], null];
  };
  const cita = (v, t) => (L.lang === 'swift' && typeof v === 'string' ? JSON.stringify(v) : L.s(v, t));
  L.s = (v, t) => {
    if (v === null || v === undefined) return L.lang === 'swift' ? 'nil' : 'null';
    if (t && /^opt<.*>$/.test(t)) {
      t = elem(t);
      if (L.lang === 'swift') return 'Optional(' + cita(v, t) + ')';
    }
    switch (typeof v) {
      case 'string':
        return v;
      case 'boolean':
        return v ? 'true' : 'false';
      case 'number':
        if (t === 'char' && L.lang === 'java') return String.fromCharCode(v);
        if (t === 'double') return L.dbl(v);
        if (t === 'int' || t === 'long') return String(Math.trunc(v));
        return Number.isInteger(v) && !Object.is(v, -0) ? String(v) : L.dbl(v);
      case 'function':
        return L.lang === 'swift' ? '(Function)' : 'Function';
      default:
    }
    if (Array.isArray(v)) {
      if (v.__arr && L.lang !== 'swift') return '[' + ({ int: 'I', double: 'D', bool: 'Z', char: 'C', long: 'J' }[v.__arr] || 'Ljava.lang.Object;') + '@' + L.hash(v);
      const et = elem(t);
      return '[' + v.map(x => cita(x, et)).join(', ') + ']';
    }
    if (v instanceof Map) {
      const kt = mapaT(t);
      const ks = L.claves(v);
      if (L.lang === 'swift') return ks.length ? '[' + ks.map(k => cita(k, kt[0]) + ': ' + cita(v.get(k), kt[1])).join(', ') + ']' : '[:]';
      return '{' + ks.map(k => L.s(k, kt[0]) + '=' + L.s(v.get(k), kt[1])).join(', ') + '}';
    }
    if (v instanceof Set) {
      const et = elem(t);
      return '[' + L.claves(v).map(x => cita(x, et)).join(', ') + ']';
    }
    if (v.__rango) return L.lang === 'swift' ? v.a + (v.inc ? '...' : '..<') + v.b : v.paso === 1 && v.inc ? v.a + '..' + v.b : v.lista().length ? v.a + (v.paso > 0 ? '..' : ' downTo ') + v.b + (Math.abs(v.paso) !== 1 ? ' step ' + Math.abs(v.paso) : '') : v.a + '..' + v.b;
    if (v.__tupla) return '(' + v.__v.map(x => cita(x)).join(', ') + ')';
    if (v.__enum) return v.__nombre;
    if (v instanceof Error) return v instanceof Excepcion ? v.toString() : v.name + ': ' + v.message;
    if (typeof v.toString === 'function' && v.toString !== Object.prototype.toString && Object.prototype.hasOwnProperty.call(Object.getPrototypeOf(v), 'toString')) return String(v.toString());
    if (L.lang === 'swift' && 'description' in v) return String(v.description);
    const nombre = (v.constructor && v.constructor.__nombre) || (v.constructor && v.constructor.name) || 'Object';
    if (v.constructor && v.constructor.__record) return nombre + '[' + v.constructor.__datos.map(c => c + '=' + L.s(v[c], (v.constructor.__tipos || {})[c])).join(', ') + ']';
    if (v.constructor && v.constructor.__datos) {
      const campos = v.constructor.__datos;
      if (L.lang === 'swift') return nombre + '(' + campos.map(c => c + ': ' + cita(v[c], (v.constructor.__tipos || {})[c])).join(', ') + ')';
      return nombre + '(' + campos.map(c => c + '=' + L.s(v[c], (v.constructor.__tipos || {})[c])).join(', ') + ')';
    }
    if (L.lang === 'swift') return 'main.' + nombre;
    return nombre + '@' + L.hash(v);
  };
  L.strHash = s => {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
    return h;
  };
  const jhash = k => {
    if (typeof k === 'string') return L.strHash(k);
    if (typeof k === 'number') return Number.isInteger(k) ? k | 0 : L.strHash(String(k));
    if (typeof k === 'boolean') return k ? 1231 : 1237;
    if (k && k.__enum) return L.strHash(k.__nombre);
    return 0;
  };
  L.mapa = (tipo, pares) => {
    const m = new Map();
    m.__tipo = tipo || 'linked';
    m.__cap = 16;
    (pares || []).forEach(p => L.poner(m, p[0], p[1]));
    return m;
  };
  L.conjunto = (tipo, items) => {
    const s = new Set();
    s.__tipo = tipo || 'linked';
    s.__cap = 16;
    (items || []).forEach(x => L.agregarSet(s, x));
    return s;
  };
  const crecer = c => {
    if (c.__tipo === 'hash') while (c.size > c.__cap * 0.75) c.__cap *= 2;
  };
  L.poner = (m, k, v) => {
    const previo = m.has(k) ? m.get(k) : null;
    m.set(k, v);
    crecer(m);
    return previo;
  };
  L.agregarSet = (s, x) => {
    const nuevo = !s.has(x);
    s.add(x);
    crecer(s);
    return nuevo;
  };
  L.claves = c => {
    const ks = Array.from(c.keys());
    if (c.__tipo === 'hash') {
      const n = c.__cap || 16;
      const cubeta = k => {
        const h = jhash(k);
        return (h ^ (h >>> 16)) & (n - 1);
      };
      return ks.map((k, i) => [k, cubeta(k), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
    }
    if (c.__tipo === 'tree') return ks.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    return ks;
  };
  L.rango = (a, b, paso, inc) => {
    const ch = typeof a === 'string';
    const na = ch ? a.charCodeAt(0) : a;
    const nb = ch ? b.charCodeAt(0) : b;
    const r = {
      __rango: true, a, b, paso: paso || 1, inc: inc !== false, ch,
      lista() {
        const out = [];
        const p = this.paso;
        const fin = this.inc ? nb : nb - (p > 0 ? 1 : -1);
        if (p > 0) for (let x = na; x <= fin; x += p) out.push(ch ? String.fromCharCode(x) : x);
        else for (let x = na; x >= fin; x += p) out.push(ch ? String.fromCharCode(x) : x);
        return out;
      },
      tiene(x) {
        const v = ch ? String(x).charCodeAt(0) : x;
        const lo = Math.min(na, nb), hi = Math.max(na, nb);
        return this.inc ? v >= lo && v <= hi : v >= lo && v < hi;
      },
      [Symbol.iterator]() { return this.lista()[Symbol.iterator](); }
    };
    return r;
  };
  L.paso = (r, p) => L.rango(r.a, r.b, r.paso < 0 ? -Math.abs(p) : Math.abs(p), r.inc);
  L.stride = (de, a, por, inc) => {
    const out = [];
    if (por > 0) for (let x = de; inc ? x <= a : x < a; x += por) out.push(x);
    else for (let x = de; inc ? x >= a : x > a; x += por) out.push(x);
    return out;
  };
  L.iter = v => {
    if (v == null) throw L.lang === 'swift' ? L.fatal('Unexpectedly found nil while unwrapping an Optional value') : L.exc('NullPointerException', null);
    if (typeof v === 'string') return Array.from(v);
    if (v instanceof Map) return L.claves(v).map(k => L.tupla([k, v.get(k)], ['key', 'value']));
    if (v instanceof Set) return L.claves(v);
    if (v.__rango) return v.lista();
    return v;
  };
  L.tupla = (vals, nombres) => {
    const t = { __tupla: true, __v: vals };
    vals.forEach((x, i) => { t[i] = x; });
    (nombres || []).forEach((n, i) => { if (n) t[n] = vals[i]; });
    if (nombres && nombres[0] === 'key') {
      t.getKey = () => vals[0];
      t.getValue = () => vals[1];
      t.first = vals[0];
      t.second = vals[1];
    }
    return t;
  };
  L.par = (a, b) => {
    const t = L.tupla([a, b], ['first', 'second']);
    t.component1 = () => a;
    t.component2 = () => b;
    return t;
  };
  L.idx = (v, i) => {
    if (L.lang === 'kotlin' || L.lang === 'swift') {
      if (v instanceof Map) return v.has(i) ? v.get(i) : null;
    }
    if (typeof v === 'string') {
      if (i < 0 || i >= v.length) throw L.lang === 'swift' ? L.fatal('String index is out of bounds') : L.exc('StringIndexOutOfBoundsException', 'Index ' + i + ' out of bounds for length ' + v.length);
      return v[i];
    }
    if (v == null) throw L.lang === 'swift' ? L.fatal('Unexpectedly found nil while unwrapping an Optional value') : L.exc('NullPointerException', null);
    if (!Number.isInteger(i) || i < 0 || i >= v.length) {
      if (L.lang === 'swift') throw L.fatal('Index out of range');
      throw L.exc(v.__arr ? 'ArrayIndexOutOfBoundsException' : 'IndexOutOfBoundsException', 'Index ' + i + ' out of bounds for length ' + v.length);
    }
    return v[i];
  };
  L.fijar = (v, i, x) => {
    if (v instanceof Map) {
      if (L.lang === 'swift' && x == null) v.delete(i);
      else L.poner(v, i, x);
      return x;
    }
    if (v.__inmutable) throw L.exc('UnsupportedOperationException', null);
    L.idx(v, i);
    v[i] = x;
    return x;
  };
  L.arreglo = (tipo, n, ini) => {
    if (n < 0) throw L.exc('NegativeArraySizeException', String(n));
    const def = ini !== undefined ? ini : tipo === 'int' || tipo === 'double' || tipo === 'long' || tipo === 'char' ? 0 : tipo === 'bool' ? false : null;
    const a = Array.from({ length: n }, (_, i) => (typeof def === 'function' ? def(i) : def));
    a.__arr = tipo || 'obj';
    return a;
  };
  const FS = { archivos: new Map(), carpetas: new Set(['']) };
  L.FS = FS;
  const rutaN = p => {
    const r = [];
    String(p).replace(/\\/g, '/').split('/').forEach(x => {
      if (!x || x === '.') return;
      if (x === '..') r.pop();
      else r.push(x);
    });
    return r.join('/');
  };
  const padreDe = p => p.split('/').slice(0, -1).join('/');
  const mkdirs = p => {
    let a = '';
    p.split('/').filter(Boolean).forEach(x => {
      a = a ? a + '/' + x : x;
      FS.carpetas.add(a);
    });
  };
  const hijosDe = r => {
    const pre = r ? r + '/' : '';
    const n = new Set();
    FS.archivos.forEach((v, k) => {
      if (k.startsWith(pre) && k.slice(pre.length).indexOf('/') < 0) n.add(k);
    });
    FS.carpetas.forEach(k => {
      if (k && k.startsWith(pre) && k.slice(pre.length).indexOf('/') < 0) n.add(k);
    });
    return Array.from(n).sort();
  };
  L.fsIni = a => {
    FS.archivos.clear();
    FS.carpetas = new Set(['']);
    Object.entries(a || {}).forEach(([k, v]) => {
      const r = rutaN(k);
      if (/\/$/.test(k) || v === null) mkdirs(r);
      else {
        mkdirs(padreDe(r));
        FS.archivos.set(r, String(v));
      }
    });
  };
  L.archivo = p => (FS.archivos.has(rutaN(p)) ? FS.archivos.get(rutaN(p)) : null);
  L.existe = p => FS.archivos.has(rutaN(p)) || FS.carpetas.has(rutaN(p));
  L.esCarpeta = p => FS.carpetas.has(rutaN(p));
  L.ruta = (...ps) => ps.filter(x => x !== '').join('/');
  const noExiste = r => (L.lang === 'kotlin' ? L.exc('FileNotFoundException', r + ' (No such file or directory)') : L.lang === 'swift' ? L.exc('CocoaError', 'The file “' + r + '” couldn’t be opened because there is no such file.') : L.exc('NoSuchFileException', r));
  L.F = {
    leer: p => {
      const r = rutaN(p);
      if (!FS.archivos.has(r)) throw noExiste(String(p));
      return FS.archivos.get(r);
    },
    escribir: (p, t) => {
      const r = rutaN(p);
      if (!FS.carpetas.has(padreDe(r))) throw noExiste(String(p));
      if (FS.carpetas.has(r)) throw L.exc('IOException', 'Is a directory: ' + p);
      FS.archivos.set(r, String(t));
      return String(p);
    },
    agregar: (p, t) => {
      const r = rutaN(p);
      if (!FS.carpetas.has(padreDe(r))) throw noExiste(String(p));
      FS.archivos.set(r, (FS.archivos.get(r) || '') + String(t));
    },
    lineas: p => {
      const t = L.F.leer(p);
      const l = t.split(/\r?\n/);
      if (l.length && l[l.length - 1] === '') l.pop();
      return l;
    },
    escribirLineas: (p, l) => L.F.escribir(p, Array.from(l).map(x => L.s(x) + '\n').join('')),
    existe: p => L.existe(p),
    esCarpeta: p => FS.carpetas.has(rutaN(p)),
    esArchivo: p => FS.archivos.has(rutaN(p)),
    crearCarpeta: (p, rec) => {
      const r = rutaN(p);
      if (!rec) {
        if (FS.carpetas.has(r) || FS.archivos.has(r)) throw L.exc('FileAlreadyExistsException', String(p));
        if (!FS.carpetas.has(padreDe(r))) throw noExiste(String(p));
      }
      mkdirs(r);
      return String(p);
    },
    crearArchivo: p => {
      const r = rutaN(p);
      if (FS.archivos.has(r)) throw L.exc('FileAlreadyExistsException', String(p));
      return L.F.escribir(p, '');
    },
    borrar: (p, estricto) => {
      const r = rutaN(p);
      if (FS.archivos.has(r)) {
        FS.archivos.delete(r);
        return true;
      }
      if (FS.carpetas.has(r) && r) {
        if (hijosDe(r).length) throw L.exc('DirectoryNotEmptyException', String(p));
        FS.carpetas.delete(r);
        return true;
      }
      if (estricto) throw noExiste(String(p));
      return false;
    },
    lista: p => {
      const r = rutaN(p);
      if (!FS.carpetas.has(r)) throw noExiste(String(p));
      return hijosDe(r);
    },
    copiar: (a, b) => {
      if (FS.archivos.has(rutaN(b))) throw L.exc('FileAlreadyExistsException', String(b));
      L.F.escribir(b, L.F.leer(a));
      return String(b);
    },
    mover: (a, b) => {
      const t = L.F.leer(a);
      L.F.escribir(b, t);
      FS.archivos.delete(rutaN(a));
      return String(b);
    },
    tam: p => L.F.leer(p).length
  };
  class Archivo {
    constructor(a, b) {
      this.ruta = b === undefined ? String(a) : L.ruta(String(a), String(b));
    }
    get r() { return rutaN(this.ruta); }
    exists() { return L.existe(this.ruta); }
    mkdir() {
      if (L.existe(this.ruta) || !FS.carpetas.has(padreDe(this.r))) return false;
      FS.carpetas.add(this.r);
      return true;
    }
    mkdirs() {
      if (L.existe(this.ruta)) return false;
      mkdirs(this.r);
      return true;
    }
    isDirectory() { return FS.carpetas.has(this.r); }
    isFile() { return FS.archivos.has(this.r); }
    get k_isDirectory() { return this.isDirectory(); }
    get k_isFile() { return this.isFile(); }
    get k_name() { return this.getName(); }
    get k_path() { return this.ruta; }
    get k_extension() {
      const m = /\.([^./]*)$/.exec(this.getName());
      return m ? m[1] : '';
    }
    get k_nameWithoutExtension() { return this.getName().replace(/\.[^.]*$/, ''); }
    get k_parent() { return padreDe(this.ruta) || null; }
    getName() { return this.ruta.split('/').filter(Boolean).pop() || ''; }
    getPath() { return this.ruta; }
    getParent() { return padreDe(this.ruta) || null; }
    toString() { return this.ruta; }
    length() { return FS.archivos.has(this.r) ? FS.archivos.get(this.r).length : 0; }
    delete() {
      try {
        return L.F.borrar(this.ruta, false);
      } catch (e) {
        return false;
      }
    }
    deleteRecursively() {
      const r = this.r;
      Array.from(FS.archivos.keys()).forEach(k => {
        if (k === r || k.startsWith(r + '/')) FS.archivos.delete(k);
      });
      Array.from(FS.carpetas).forEach(k => {
        if (k && (k === r || k.startsWith(r + '/'))) FS.carpetas.delete(k);
      });
      return true;
    }
    createNewFile() {
      if (FS.archivos.has(this.r)) return false;
      L.F.escribir(this.ruta, '');
      return true;
    }
    renameTo(otro) {
      try {
        L.F.mover(this.ruta, otro instanceof Archivo ? otro.ruta : otro);
        return true;
      } catch (e) {
        return false;
      }
    }
    list() {
      if (!FS.carpetas.has(this.r)) return null;
      return L.arr('string', hijosDe(this.r).map(k => k.split('/').pop()));
    }
    listFiles() {
      if (!FS.carpetas.has(this.r)) return null;
      return L.arr('File', hijosDe(this.r).map(k => new Archivo(k)));
    }
    readText() { return L.F.leer(this.ruta); }
    writeText(t) { L.F.escribir(this.ruta, t); }
    appendText(t) { L.F.agregar(this.ruta, t); }
    readLines() { return L.F.lineas(this.ruta); }
  }
  L.Archivo = Archivo;
  L.FM = { __fm: true };
  L.arr = (tipo, items) => {
    const a = items.slice();
    a.__arr = tipo || 'obj';
    return a;
  };
  L.inmutable = a => {
    a.__inmutable = true;
    return a;
  };
  L.div = (a, b) => {
    if (b === 0) throw L.lang === 'swift' ? L.fatal('Division by zero') : L.exc('ArithmeticException', '/ by zero');
    return Math.trunc(a / b);
  };
  L.mod = (a, b) => {
    if (b === 0) throw L.lang === 'swift' ? L.fatal('Division by zero in remainder operation') : L.exc('ArithmeticException', '/ by zero');
    return a % b;
  };
  L.dv = (a, b) => (Number.isInteger(a) && Number.isInteger(b) && typeof a === 'number' ? L.div(a, b) : a / b);
  L.md = (a, b) => (Number.isInteger(a) && Number.isInteger(b) ? L.mod(a, b) : a % b);
  L.mas = (a, b) => (typeof a === 'string' || typeof b === 'string' ? L.s(a) + L.s(b) : a + b);
  L.eq = (a, b) => {
    if (a === b) return true;
    if (a == null || b == null) return a == b;
    if (typeof a !== 'object' || typeof b !== 'object') return a === b;
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => L.eq(x, b[i]));
    if (a instanceof Map && b instanceof Map) return a.size === b.size && Array.from(a.keys()).every(k => b.has(k) && L.eq(a.get(k), b.get(k)));
    if (a instanceof Set && b instanceof Set) return a.size === b.size && Array.from(a).every(x => b.has(x));
    if (a.__tupla && b.__tupla) return L.eq(a.__v, b.__v);
    if (a.constructor === b.constructor && a.constructor.__datos) return a.constructor.__datos.every(c => L.eq(a[c], b[c]));
    if (typeof a.equals === 'function' && a.equals !== L.eq) return !!a.equals(b);
    return false;
  };
  L.cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  L.nn = v => {
    if (v == null) throw L.lang === 'swift' ? L.fatal('Unexpectedly found nil while unwrapping an Optional value') : L.exc('NullPointerException', null);
    return v;
  };
  L.copia = v => {
    if (v == null || typeof v !== 'object') return v;
    if (Array.isArray(v)) {
      const a = v.map(L.copia);
      if (v.__arr) a.__arr = v.__arr;
      return a;
    }
    if (v instanceof Map) {
      const m = L.mapa(v.__tipo);
      v.forEach((x, k) => L.poner(m, k, L.copia(x)));
      return m;
    }
    if (v instanceof Set) return L.conjunto(v.__tipo, Array.from(v));
    if (v.constructor && v.constructor.__valor) {
      const o = Object.create(Object.getPrototypeOf(v));
      Object.keys(v).forEach(k => { o[k] = L.copia(v[k]); });
      return o;
    }
    return v;
  };
  L.copiaData = (o, cambios) => {
    const n = Object.create(Object.getPrototypeOf(o));
    Object.keys(o).forEach(k => { n[k] = o[k]; });
    Object.keys(cambios || {}).forEach(k => { if (cambios[k] !== undefined) n[k] = cambios[k]; });
    return n;
  };
  L.nuevo = (C, ctor, args) => {
    const o = new C();
    if (typeof o[ctor] === 'function') o[ctor].apply(o, args);
    else if (args.length) throw new Error('No hay un constructor de ' + (C.__nombre || C.name) + ' con ' + args.length + ' parámetros');
    return o;
  };
  L.enumerar = (nombre, casos, extra) => {
    const E = {};
    const lista = casos.map((c, i) => {
      const v = Object.assign({ __enum: true, __nombre: c, __tipo: nombre, ordinal: i, name: c, rawValue: extra && extra[i] !== undefined ? extra[i] : i, toString() { return c; } }, {});
      v.ordinal = i;
      v.name = c;
      E[c] = v;
      return v;
    });
    E.values = () => lista.slice();
    E.entries = lista.slice();
    E.allCases = lista.slice();
    E.valueOf = n => {
      const v = E[n];
      if (!v) throw L.exc('IllegalArgumentException', 'No enum constant ' + nombre + '.' + n);
      return v;
    };
    E.__enumTipo = nombre;
    return E;
  };
  L.cad = (v, t) => L.s(v, t);
  L.num = (s, tipo) => {
    const t = String(s).trim();
    const ok = tipo === 'double' ? /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t) : /^[+-]?\d+$/.test(t);
    if (!ok) {
      if (L.lang === 'swift') return null;
      throw L.exc('NumberFormatException', (L.lang === 'kotlin' && tipo === 'double' ? 'For input string: "' : 'For input string: "') + s + '"');
    }
    return tipo === 'double' ? parseFloat(t) : parseInt(t, 10);
  };
  L.numONull = (s, tipo) => {
    try { return L.num(s, tipo); } catch (e) { return null; }
  };
  L.fmt = (f, args) => {
    let i = 0;
    return String(f).replace(/%([-0+ ,(#]*)(\d+)?(?:\.(\d+))?([dsfnxXcbeE%])/g, (m, flags, ancho, prec, tipo) => {
      if (tipo === '%') return '%';
      if (tipo === 'n') return '\n';
      let v = args[i++];
      let r;
      if (tipo === 'd') {
        r = String(Math.trunc(Number(v)));
        if (flags.indexOf(',') >= 0) r = r.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        if (flags.indexOf('+') >= 0 && Number(v) >= 0) r = '+' + r;
      } else if (tipo === 'f') {
        r = Number(v).toFixed(prec !== undefined ? +prec : 6);
        if (flags.indexOf(',') >= 0) {
          const p = r.split('.');
          r = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p[1] !== undefined ? '.' + p[1] : '');
        }
      } else if (tipo === 'e' || tipo === 'E') r = Number(v).toExponential(prec !== undefined ? +prec : 6);
      else if (tipo === 'x' || tipo === 'X') r = (Number(v) >>> 0).toString(16);
      else if (tipo === 'c') r = typeof v === 'number' ? String.fromCharCode(v) : String(v);
      else if (tipo === 'b') r = v ? 'true' : 'false';
      else r = L.s(v);
      if (tipo === 'X') r = r.toUpperCase();
      if (prec !== undefined && tipo === 's') r = r.slice(0, +prec);
      if (ancho && r.length < +ancho) r = flags.indexOf('-') >= 0 ? r + ' '.repeat(+ancho - r.length) : (flags.indexOf('0') >= 0 && tipo !== 's' ? r.padStart(+ancho, '0') : r.padStart(+ancho, ' '));
      return r;
    });
  };
  L.azar = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  L.redondeo = x => (x < 0 ? -Math.round(-x) : Math.round(x));
  L.redondeoPar = x => {
    const f = Math.floor(x);
    const d = x - f;
    if (d > 0.5) return f + 1;
    if (d < 0.5) return f;
    return f % 2 === 0 ? f : f + 1;
  };
  L.mezclar = (C, o) => {
    Object.getOwnPropertyNames(o).forEach(k => {
      if (!(k in C.prototype)) Object.defineProperty(C.prototype, k, Object.getOwnPropertyDescriptor(o, k));
    });
  };
  L.optJ = v => ({
    __optj: true,
    get() {
      if (v == null) throw L.exc('NoSuchElementException', 'No value present');
      return v;
    },
    getAsInt() { return this.get(); },
    getAsDouble() { return this.get(); },
    orElse: d => (v == null ? d : v),
    isPresent: () => v != null,
    isEmpty: () => v == null,
    ifPresent: f => { if (v != null) f(v); },
    toString: () => (v == null ? 'Optional.empty' : 'Optional[' + L.s(v) + ']')
  });
  return L;
})();

(() => {
  const L = __L;
  const nul = () => (L.lang === 'swift' ? L.fatal('Unexpectedly found nil while unwrapping an Optional value') : L.exc('NullPointerException', null));
  const cc = x => (typeof x === 'number' ? String.fromCharCode(x) : String(x));
  const natural = (a, b) => (typeof a === 'number' && typeof b === 'number' ? a - b : L.cmp(L.s(a), L.s(b)));
  const fcmp = f => (f ? (a, b) => (f.length >= 2 ? f(a, b) : natural(f(a), f(b))) : natural);
  const swiftCmp = f => (a, b) => (f(a, b) ? -1 : f(b, a) ? 1 : 0);
  const lista = a => {
    if (!Array.isArray(a)) a = L.iter(a);
    return Array.from(a);
  };
  const conTipo = (orig, nuevo) => {
    if (orig && orig.__arr) nuevo.__arr = orig.__arr;
    return nuevo;
  };
  const idxEntrada = (a, i) => {
    if (!Number.isInteger(i) || i < 0 || i >= a.length) throw L.lang === 'swift' ? L.fatal('Index out of range') : L.exc('IndexOutOfBoundsException', 'Index ' + i + ' out of bounds for length ' + a.length);
  };
  const quitarIdx = (a, i) => {
    if (a.__inmutable) throw L.exc('UnsupportedOperationException', null);
    idxEntrada(a, i);
    return a.splice(i, 1)[0];
  };
  const mut = a => {
    if (a.__inmutable) throw L.exc('UnsupportedOperationException', null);
    return a;
  };
  const opt = (a, i) => (a.length ? a[i < 0 ? a.length - 1 : i] : null);
  const sinVacio = (a, n) => {
    if (!a.length) throw L.lang === 'swift' ? L.fatal('Can\'t ' + n + ' from an empty collection') : L.exc('NoSuchElementException', 'List is empty.');
    return a;
  };
  const sumar = a => a.reduce((x, y) => x + y, 0);
  const javaCmpStr = (a, b) => {
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++) if (a[i] !== b[i]) return a.charCodeAt(i) - b.charCodeAt(i);
    return a.length - b.length;
  };
  const kSplit = (s, seps) => {
    let partes = [s];
    seps.filter(x => typeof x === 'string').forEach(sep => {
      partes = partes.reduce((acc, p) => acc.concat(p.split(sep)), []);
    });
    return partes;
  };
  const ctrl = (i, n) => {
    if (i < 0 || i > n) throw L.exc('StringIndexOutOfBoundsException', 'begin ' + i + ', end ' + n + ', length ' + n);
  };
  const entradas = m => L.claves(m).map(k => {
    const t = L.tupla([k, m.get(k)], ['key', 'value']);
    t.component1 = () => k;
    t.component2 = () => m.get(k);
    return t;
  });
  const llamarPar = (f, k, v) => (f.length >= 2 ? f(k, v) : f(L.tupla([k, v], ['key', 'value'])));
  const STR_COMUN = {
    toString: s => s,
    hashCode: s => L.strHash(s),
    equals: (s, x, ic) => (ic === true ? x != null && s.toLowerCase() === String(x).toLowerCase() : s === x)
  };
  const J = {
    str: Object.assign({}, STR_COMUN, {
      length: s => s.length,
      charAt: (s, i) => {
        if (i < 0 || i >= s.length) throw L.exc('StringIndexOutOfBoundsException', 'Index ' + i + ' out of bounds for length ' + s.length);
        return s.charCodeAt(i);
      },
      substring: (s, a, b) => {
        const fin = b === undefined ? s.length : b;
        if (a < 0 || fin > s.length || a > fin) throw L.exc('StringIndexOutOfBoundsException', 'begin ' + a + ', end ' + fin + ', length ' + s.length);
        return s.substring(a, fin);
      },
      indexOf: (s, x, d) => s.indexOf(cc(x), d),
      lastIndexOf: (s, x) => s.lastIndexOf(cc(x)),
      contains: (s, x) => s.indexOf(cc(x)) >= 0,
      equalsIgnoreCase: (s, x) => x != null && s.toLowerCase() === String(x).toLowerCase(),
      compareTo: (s, x) => javaCmpStr(s, x),
      compareToIgnoreCase: (s, x) => javaCmpStr(s.toLowerCase(), String(x).toLowerCase()),
      startsWith: (s, x) => s.startsWith(x),
      endsWith: (s, x) => s.endsWith(x),
      toUpperCase: s => s.toUpperCase(),
      toLowerCase: s => s.toLowerCase(),
      trim: s => s.trim(),
      strip: s => s.trim(),
      isEmpty: s => s.length === 0,
      isBlank: s => s.trim().length === 0,
      replace: (s, a, b) => s.split(cc(a)).join(cc(b)),
      replaceAll: (s, re, b) => s.replace(new RegExp(re, 'g'), String(b).replace(/\$(\d)/g, '$$$1')),
      split: (s, re) => {
        const p = s.split(new RegExp(re));
        while (p.length > 1 && p[p.length - 1] === '') p.pop();
        return L.arr('string', p);
      },
      toCharArray: s => L.arr('char', Array.from(s).map(c => c.charCodeAt(0))),
      repeat: (s, n) => s.repeat(n),
      concat: (s, x) => s + x,
      matches: (s, re) => new RegExp('^(?:' + re + ')$').test(s),
      charValue: s => s
    }),
    list: {
      add: (a, x, y) => {
        mut(a);
        if (y === undefined) {
          a.push(x);
          return true;
        }
        if (x < 0 || x > a.length) idxEntrada(a, x);
        a.splice(x, 0, y);
      },
      get: (a, i) => L.idx(a, i),
      set: (a, i, x) => {
        mut(a);
        const v = L.idx(a, i);
        a[i] = x;
        return v;
      },
      remove: (a, x) => {
        mut(a);
        if (typeof x === 'number' && Number.isInteger(x)) return quitarIdx(a, x);
        const i = a.findIndex(v => L.eq(v, x));
        if (i >= 0) a.splice(i, 1);
        return i >= 0;
      },
      size: a => a.length,
      isEmpty: a => a.length === 0,
      contains: (a, x) => a.some(v => L.eq(v, x)),
      indexOf: (a, x) => a.findIndex(v => L.eq(v, x)),
      lastIndexOf: (a, x) => {
        for (let i = a.length - 1; i >= 0; i--) if (L.eq(a[i], x)) return i;
        return -1;
      },
      clear: a => { mut(a).length = 0; },
      addAll: (a, b) => {
        mut(a).push(...lista(b));
        return true;
      },
      removeIf: (a, f) => {
        mut(a);
        const antes = a.length;
        const r = a.filter(x => !f(x));
        a.length = 0;
        a.push(...r);
        return r.length !== antes;
      },
      forEach: (a, f) => { a.forEach(x => f(x)); },
      sort: (a, f) => { mut(a).sort(fcmp(f)); },
      subList: (a, i, j) => a.slice(i, j),
      equals: (a, b) => L.eq(a, b),
      toString: a => L.s(a),
      clone: a => conTipo(a, a.slice()),
      length: a => a.length,
      stream: a => a,
      toArray: a => a.slice(),
      containsAll: (a, b) => lista(b).every(x => a.some(v => L.eq(v, x))),
      replaceAll: (a, f) => { a.forEach((x, i) => { a[i] = f(x); }); },
      getFirst: a => sinVacio(a)[0],
      getLast: a => sinVacio(a)[a.length - 1],
      filter: (a, f) => a.filter(x => f(x)),
      map: (a, f) => a.map(x => f(x)),
      mapToInt: (a, f) => a.map(x => f(x)),
      mapToDouble: (a, f) => a.map(x => f(x)),
      mapToObj: (a, f) => a.map(x => f(x)),
      boxed: a => a,
      sum: a => sumar(a),
      count: a => a.length,
      average: a => L.optJ(a.length ? sumar(a) / a.length : null),
      max: (a, f) => L.optJ(a.length ? a.reduce((x, y) => (fcmp(f)(y, x) > 0 ? y : x)) : null),
      min: (a, f) => L.optJ(a.length ? a.reduce((x, y) => (fcmp(f)(y, x) < 0 ? y : x)) : null),
      sorted: (a, f) => a.slice().sort(fcmp(f)),
      distinct: a => a.filter((x, i) => a.findIndex(y => L.eq(x, y)) === i),
      limit: (a, n) => a.slice(0, n),
      skip: (a, n) => a.slice(n),
      toList: a => L.inmutable(a.slice()),
      collect: (a, c) => c(a),
      anyMatch: (a, f) => a.some(x => f(x)),
      allMatch: (a, f) => a.every(x => f(x)),
      noneMatch: (a, f) => !a.some(x => f(x)),
      reduce: (a, ini, f) => (f === undefined ? L.optJ(a.length ? a.reduce((x, y) => ini(x, y)) : null) : a.reduce((x, y) => f(x, y), ini)),
      findFirst: a => L.optJ(a.length ? a[0] : null)
    },
    map: {
      put: (m, k, v) => L.poner(m, k, v),
      get: (m, k) => (m.has(k) ? m.get(k) : null),
      getOrDefault: (m, k, d) => (m.has(k) ? m.get(k) : d),
      containsKey: (m, k) => m.has(k),
      containsValue: (m, v) => Array.from(m.values()).some(x => L.eq(x, v)),
      remove: (m, k) => {
        const v = m.has(k) ? m.get(k) : null;
        m.delete(k);
        return v;
      },
      size: m => m.size,
      isEmpty: m => m.size === 0,
      clear: m => m.clear(),
      putIfAbsent: (m, k, v) => (m.has(k) ? m.get(k) : (L.poner(m, k, v), null)),
      keySet: m => {
        const s = L.conjunto(m.__tipo, L.claves(m));
        s.__cap = m.__cap;
        return s;
      },
      values: m => L.claves(m).map(k => m.get(k)),
      entrySet: m => entradas(m),
      forEach: (m, f) => { L.claves(m).forEach(k => f(k, m.get(k))); },
      merge: (m, k, v, f) => L.poner(m, k, m.has(k) ? f(m.get(k), v) : v),
      toString: m => L.s(m),
      equals: (m, o) => L.eq(m, o)
    },
    set: {
      add: (s, x) => L.agregarSet(s, x),
      contains: (s, x) => s.has(x),
      remove: (s, x) => s.delete(x),
      size: s => s.size,
      isEmpty: s => s.size === 0,
      clear: s => s.clear(),
      addAll: (s, b) => lista(b).map(x => L.agregarSet(s, x)).some(Boolean),
      forEach: (s, f) => { L.claves(s).forEach(x => f(x)); },
      toString: s => L.s(s),
      equals: (s, o) => L.eq(s, o)
    },
    num: {
      equals: (a, b) => a === b,
      compareTo: (a, b) => natural(a, b),
      intValue: a => Math.trunc(a),
      doubleValue: a => a,
      toString: a => L.s(a),
      hashCode: a => a | 0
    },
    bool: { equals: (a, b) => a === b, toString: a => String(a) },
    obj: {}
  };
  const KSTR = Object.assign({}, STR_COMUN, {
    get: (s, i) => L.idx(s, i),
    uppercase: s => s.toUpperCase(),
    lowercase: s => s.toLowerCase(),
    toUpperCase: s => s.toUpperCase(),
    toLowerCase: s => s.toLowerCase(),
    capitalize: s => s.charAt(0).toUpperCase() + s.slice(1),
    replaceFirstChar: (s, f) => (s.length ? L.s(f(s[0])) + s.slice(1) : s),
    substring: (s, a, b) => {
      const fin = b === undefined ? s.length : b;
      if (a < 0 || fin > s.length || a > fin) throw L.exc('StringIndexOutOfBoundsException', 'begin ' + a + ', end ' + fin + ', length ' + s.length);
      return s.substring(a, fin);
    },
    contains: (s, x, ic) => (ic === true ? s.toLowerCase().indexOf(String(x).toLowerCase()) >= 0 : s.indexOf(String(x)) >= 0),
    startsWith: (s, x) => s.startsWith(x),
    endsWith: (s, x) => s.endsWith(x),
    trim: s => s.trim(),
    trimStart: s => s.replace(/^\s+/, ''),
    trimEnd: s => s.replace(/\s+$/, ''),
    split: (s, ...seps) => kSplit(s, seps),
    replace: (s, a, b, ic) => (ic === true ? s.replace(new RegExp(String(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), b) : s.split(String(a)).join(String(b))),
    reversed: s => Array.from(s).reverse().join(''),
    toInt: s => L.num(s, 'int'),
    toIntOrNull: s => L.numONull(s, 'int'),
    toLong: s => L.num(s, 'int'),
    toDouble: s => L.num(s, 'double'),
    toDoubleOrNull: s => L.numONull(s, 'double'),
    toBoolean: s => s.toLowerCase() === 'true',
    isEmpty: s => s.length === 0,
    isNotEmpty: s => s.length > 0,
    isBlank: s => s.trim().length === 0,
    isNotBlank: s => s.trim().length > 0,
    repeat: (s, n) => s.repeat(n),
    first: (s, f) => {
      const a = Array.from(s).filter(c => !f || f(c));
      if (!a.length) throw L.exc('NoSuchElementException', 'Char sequence is empty.');
      return a[0];
    },
    last: s => {
      if (!s.length) throw L.exc('NoSuchElementException', 'Char sequence is empty.');
      return s[s.length - 1];
    },
    firstOrNull: s => (s.length ? s[0] : null),
    lastOrNull: s => (s.length ? s[s.length - 1] : null),
    indexOf: (s, x) => s.indexOf(String(x)),
    lastIndexOf: (s, x) => s.lastIndexOf(String(x)),
    count: (s, f) => (f ? Array.from(s).filter(c => f(c)).length : s.length),
    lines: s => s.split(/\r?\n/),
    padStart: (s, n, c) => s.padStart(n, c || ' '),
    padEnd: (s, n, c) => s.padEnd(n, c || ' '),
    take: (s, n) => s.slice(0, n),
    drop: (s, n) => s.slice(n),
    takeLast: (s, n) => (n ? s.slice(-n) : ''),
    dropLast: (s, n) => s.slice(0, Math.max(0, s.length - n)),
    toList: s => Array.from(s),
    toCharArray: s => Array.from(s),
    toSet: s => L.conjunto('linked', Array.from(s)),
    filter: (s, f) => Array.from(s).filter(c => f(c)).join(''),
    map: (s, f) => Array.from(s).map(c => f(c)),
    forEach: (s, f) => { Array.from(s).forEach(c => f(c)); },
    forEachIndexed: (s, f) => { Array.from(s).forEach((c, i) => f(i, c)); },
    any: (s, f) => Array.from(s).some(c => f(c)),
    all: (s, f) => Array.from(s).every(c => f(c)),
    none: (s, f) => !Array.from(s).some(c => f(c)),
    format: (s, ...a) => L.fmt(s, a),
    compareTo: (s, x) => javaCmpStr(s, x),
    code: s => s.charCodeAt(0),
    isDigit: s => /^[0-9]$/.test(s),
    isLetter: s => /^\p{L}$/u.test(s),
    isLetterOrDigit: s => /^[\p{L}0-9]$/u.test(s),
    isUpperCase: s => s !== s.toLowerCase() && s === s.toUpperCase(),
    isLowerCase: s => s !== s.toUpperCase() && s === s.toLowerCase(),
    isWhitespace: s => /^\s$/.test(s),
    uppercaseChar: s => s.toUpperCase(),
    lowercaseChar: s => s.toLowerCase(),
    digitToInt: s => {
      if (!/^[0-9]$/.test(s)) throw L.exc('IllegalArgumentException', 'Char ' + s + ' is not a decimal digit');
      return +s;
    },
    plus: (s, x) => (typeof x === 'number' && s.length === 1 ? String.fromCharCode(s.charCodeAt(0) + x) : s + L.s(x))
  });
  const KLIST = {
    get: (a, i) => L.idx(a, i),
    getOrNull: (a, i) => (i >= 0 && i < a.length ? a[i] : null),
    getOrElse: (a, i, f) => (i >= 0 && i < a.length ? a[i] : f(i)),
    indexOf: (a, x) => a.findIndex(v => L.eq(v, x)),
    lastIndexOf: (a, x) => {
      for (let i = a.length - 1; i >= 0; i--) if (L.eq(a[i], x)) return i;
      return -1;
    },
    indexOfFirst: (a, f) => a.findIndex(x => f(x)),
    contains: (a, x) => a.some(v => L.eq(v, x)),
    containsAll: (a, b) => lista(b).every(x => a.some(v => L.eq(v, x))),
    isEmpty: a => a.length === 0,
    isNotEmpty: a => a.length > 0,
    first: (a, f) => {
      const r = f ? a.filter(x => f(x)) : a;
      if (!r.length) throw L.exc('NoSuchElementException', f ? 'Collection contains no element matching the predicate.' : 'List is empty.');
      return r[0];
    },
    last: (a, f) => {
      const r = f ? a.filter(x => f(x)) : a;
      if (!r.length) throw L.exc('NoSuchElementException', f ? 'List contains no element matching the predicate.' : 'List is empty.');
      return r[r.length - 1];
    },
    firstOrNull: (a, f) => {
      const r = f ? a.filter(x => f(x)) : a;
      return r.length ? r[0] : null;
    },
    lastOrNull: (a, f) => {
      const r = f ? a.filter(x => f(x)) : a;
      return r.length ? r[r.length - 1] : null;
    },
    find: (a, f) => {
      const r = a.find(x => f(x));
      return r === undefined ? null : r;
    },
    findLast: (a, f) => {
      for (let i = a.length - 1; i >= 0; i--) if (f(a[i])) return a[i];
      return null;
    },
    add: (a, x, y) => {
      mut(a);
      if (y === undefined) {
        a.push(x);
        return true;
      }
      a.splice(x, 0, y);
    },
    addAll: (a, b) => {
      mut(a).push(...lista(b));
      return true;
    },
    remove: (a, x) => {
      mut(a);
      const i = a.findIndex(v => L.eq(v, x));
      if (i >= 0) a.splice(i, 1);
      return i >= 0;
    },
    removeAt: (a, i) => quitarIdx(a, i),
    removeFirst: a => quitarIdx(sinVacio(a), 0),
    removeLast: a => quitarIdx(sinVacio(a), a.length - 1),
    removeIf: (a, f) => KLIST.removeAll(a, f),
    removeAll: (a, f) => {
      mut(a);
      const antes = a.length;
      const r = a.filter(x => !(typeof f === 'function' ? f(x) : lista(f).some(y => L.eq(x, y))));
      a.length = 0;
      a.push(...r);
      return r.length !== antes;
    },
    retainAll: (a, f) => KLIST.removeAll(a, x => !f(x)),
    clear: a => { mut(a).length = 0; },
    set: (a, i, x) => {
      mut(a);
      const v = L.idx(a, i);
      a[i] = x;
      return v;
    },
    map: (a, f) => a.map(x => f(x)),
    mapIndexed: (a, f) => a.map((x, i) => f(i, x)),
    mapNotNull: (a, f) => a.map(x => f(x)).filter(x => x != null),
    flatMap: (a, f) => a.reduce((acc, x) => acc.concat(lista(f(x))), []),
    flatten: a => a.reduce((acc, x) => acc.concat(lista(x)), []),
    filter: (a, f) => a.filter(x => f(x)),
    filterNot: (a, f) => a.filter(x => !f(x)),
    filterIndexed: (a, f) => a.filter((x, i) => f(i, x)),
    filterNotNull: a => a.filter(x => x != null),
    forEach: (a, f) => { a.forEach(x => f(x)); },
    forEachIndexed: (a, f) => { a.forEach((x, i) => f(i, x)); },
    onEach: (a, f) => {
      a.forEach(x => f(x));
      return a;
    },
    any: (a, f) => (f ? a.some(x => f(x)) : a.length > 0),
    all: (a, f) => a.every(x => f(x)),
    none: (a, f) => (f ? !a.some(x => f(x)) : a.length === 0),
    count: (a, f) => (f ? a.filter(x => f(x)).length : a.length),
    sum: a => sumar(a),
    sumOf: (a, f) => sumar(a.map(x => f(x))),
    average: a => (a.length ? sumar(a) / a.length : NaN),
    max: a => sinVacio(a).reduce((x, y) => (natural(y, x) > 0 ? y : x)),
    min: a => sinVacio(a).reduce((x, y) => (natural(y, x) < 0 ? y : x)),
    maxOrNull: a => (a.length ? KLIST.max(a) : null),
    minOrNull: a => (a.length ? KLIST.min(a) : null),
    maxOf: (a, f) => KLIST.max(a.map(x => f(x))),
    minOf: (a, f) => KLIST.min(a.map(x => f(x))),
    maxBy: (a, f) => sinVacio(a).reduce((x, y) => (natural(f(y), f(x)) > 0 ? y : x)),
    minBy: (a, f) => sinVacio(a).reduce((x, y) => (natural(f(y), f(x)) < 0 ? y : x)),
    maxByOrNull: (a, f) => (a.length ? KLIST.maxBy(a, f) : null),
    minByOrNull: (a, f) => (a.length ? KLIST.minBy(a, f) : null),
    sorted: a => a.slice().sort(natural),
    sortedDescending: a => a.slice().sort((x, y) => natural(y, x)),
    sortedBy: (a, f) => a.slice().sort((x, y) => natural(f(x), f(y))),
    sortedByDescending: (a, f) => a.slice().sort((x, y) => natural(f(y), f(x))),
    sort: a => { mut(a).sort(natural); },
    sortDescending: a => { mut(a).sort((x, y) => natural(y, x)); },
    sortBy: (a, f) => { mut(a).sort((x, y) => natural(f(x), f(y))); },
    sortWith: (a, f) => { mut(a).sort(f); },
    reversed: a => a.slice().reverse(),
    reverse: a => { mut(a).reverse(); },
    asReversed: a => a.slice().reverse(),
    distinct: a => a.filter((x, i) => a.findIndex(y => L.eq(x, y)) === i),
    distinctBy: (a, f) => a.filter((x, i) => a.findIndex(y => L.eq(f(x), f(y))) === i),
    joinToString: (a, sep, pre, post, lim, trunc, f) => (pre || '') + a.map(x => (f ? L.s(f(x)) : L.s(x))).join(sep === undefined ? ', ' : sep) + (post || ''),
    take: (a, n) => a.slice(0, n),
    drop: (a, n) => a.slice(n),
    takeLast: (a, n) => (n ? a.slice(-n) : []),
    dropLast: (a, n) => a.slice(0, Math.max(0, a.length - n)),
    takeWhile: (a, f) => {
      const r = [];
      for (const x of a) {
        if (!f(x)) break;
        r.push(x);
      }
      return r;
    },
    chunked: (a, n) => {
      const r = [];
      for (let i = 0; i < a.length; i += n) r.push(a.slice(i, i + n));
      return r;
    },
    zip: (a, b) => {
      const bb = lista(b);
      return a.slice(0, Math.min(a.length, bb.length)).map((x, i) => L.par(x, bb[i]));
    },
    toMutableList: a => a.slice(),
    toList: a => a.slice(),
    toSet: a => L.conjunto('linked', a),
    toMutableSet: a => L.conjunto('linked', a),
    toTypedArray: a => a.slice(),
    toIntArray: a => a.slice(),
    withIndex: a => a.map((x, i) => {
      const t = L.tupla([i, x], ['index', 'value']);
      t.component1 = () => i;
      t.component2 = () => x;
      return t;
    }),
    groupBy: (a, f) => {
      const m = L.mapa('linked');
      a.forEach(x => {
        const k = f(x);
        if (!m.has(k)) L.poner(m, k, []);
        m.get(k).push(x);
      });
      return m;
    },
    associateWith: (a, f) => L.mapa('linked', a.map(x => [x, f(x)])),
    associateBy: (a, f) => L.mapa('linked', a.map(x => [f(x), x])),
    partition: (a, f) => L.par(a.filter(x => f(x)), a.filter(x => !f(x))),
    shuffled: a => a.slice().sort(() => Math.random() - 0.5),
    shuffle: a => { mut(a).sort(() => Math.random() - 0.5); },
    random: a => sinVacio(a)[Math.floor(Math.random() * a.length)],
    reduce: (a, f) => sinVacio(a).reduce((x, y) => f(x, y)),
    fold: (a, ini, f) => a.reduce((x, y) => f(x, y), ini),
    plus: (a, x) => a.concat(Array.isArray(x) ? x : [x]),
    minus: (a, x) => a.filter(v => !L.eq(v, x)),
    subList: (a, i, j) => a.slice(i, j),
    slice: (a, r) => r.lista().map(i => a[i]),
    equals: (a, b) => L.eq(a, b),
    toString: a => L.s(a),
    contentToString: a => '[' + a.map(x => L.s(x)).join(', ') + ']',
    fill: (a, x) => { a.fill(x); },
    copyOf: a => a.slice(),
    binarySearch: (a, x) => a.indexOf(x),
    elementAt: (a, i) => L.idx(a, i),
    single: a => {
      if (a.length !== 1) throw L.exc(a.length ? 'IllegalArgumentException' : 'NoSuchElementException', a.length ? 'List has more than one element.' : 'List is empty.');
      return a[0];
    }
  };
  const KMAP = {
    get: (m, k) => (m.has(k) ? m.get(k) : null),
    getValue: (m, k) => {
      if (!m.has(k)) throw L.exc('NoSuchElementException', 'Key ' + L.s(k) + ' is missing in the map.');
      return m.get(k);
    },
    getOrDefault: (m, k, d) => (m.has(k) ? m.get(k) : d),
    getOrElse: (m, k, f) => (m.has(k) ? m.get(k) : f()),
    getOrPut: (m, k, f) => {
      if (!m.has(k)) L.poner(m, k, f());
      return m.get(k);
    },
    containsKey: (m, k) => m.has(k),
    containsValue: (m, v) => Array.from(m.values()).some(x => L.eq(x, v)),
    contains: (m, k) => m.has(k),
    put: (m, k, v) => L.poner(m, k, v),
    set: (m, k, v) => { L.poner(m, k, v); },
    putAll: (m, o) => { (o instanceof Map ? Array.from(o) : []).forEach(p => L.poner(m, p[0], p[1])); },
    remove: (m, k) => {
      const v = m.has(k) ? m.get(k) : null;
      m.delete(k);
      return v;
    },
    clear: m => m.clear(),
    isEmpty: m => m.size === 0,
    isNotEmpty: m => m.size > 0,
    forEach: (m, f) => { L.claves(m).forEach(k => llamarPar(f, k, m.get(k))); },
    map: (m, f) => entradas(m).map(e => (f.length >= 2 ? f(e.key, e.value) : f(e))),
    filter: (m, f) => L.mapa('linked', entradas(m).filter(e => (f.length >= 2 ? f(e.key, e.value) : f(e))).map(e => [e.key, e.value])),
    filterKeys: (m, f) => L.mapa('linked', L.claves(m).filter(k => f(k)).map(k => [k, m.get(k)])),
    filterValues: (m, f) => L.mapa('linked', L.claves(m).filter(k => f(m.get(k))).map(k => [k, m.get(k)])),
    mapValues: (m, f) => L.mapa('linked', entradas(m).map(e => [e.key, f(e)])),
    mapKeys: (m, f) => L.mapa('linked', entradas(m).map(e => [f(e), e.value])),
    toList: m => entradas(m).map(e => L.par(e.key, e.value)),
    toSortedMap: m => L.mapa('tree', Array.from(m)),
    toMutableMap: m => L.mapa(m.__tipo, Array.from(m)),
    count: (m, f) => (f ? entradas(m).filter(e => f(e)).length : m.size),
    any: (m, f) => entradas(m).some(e => (f.length >= 2 ? f(e.key, e.value) : f(e))),
    all: (m, f) => entradas(m).every(e => (f.length >= 2 ? f(e.key, e.value) : f(e))),
    maxByOrNull: (m, f) => (m.size ? KLIST.maxBy(entradas(m), f) : null),
    minByOrNull: (m, f) => (m.size ? KLIST.minBy(entradas(m), f) : null),
    toString: m => L.s(m),
    equals: (m, o) => L.eq(m, o)
  };
  const KSET = {
    contains: (s, x) => s.has(x),
    add: (s, x) => L.agregarSet(s, x),
    addAll: (s, b) => lista(b).map(x => L.agregarSet(s, x)).some(Boolean),
    remove: (s, x) => s.delete(x),
    clear: s => s.clear(),
    isEmpty: s => s.size === 0,
    isNotEmpty: s => s.size > 0,
    union: (s, b) => L.conjunto('linked', L.claves(s).concat(lista(b))),
    intersect: (s, b) => {
      const bb = lista(b);
      return L.conjunto('linked', L.claves(s).filter(x => bb.some(y => L.eq(x, y))));
    },
    subtract: (s, b) => {
      const bb = lista(b);
      return L.conjunto('linked', L.claves(s).filter(x => !bb.some(y => L.eq(x, y))));
    },
    plus: (s, x) => L.conjunto(s.__tipo, L.claves(s).concat([x])),
    minus: (s, x) => L.conjunto(s.__tipo, L.claves(s).filter(y => !L.eq(x, y))),
    toString: s => L.s(s),
    equals: (s, o) => L.eq(s, o)
  };
  ['map', 'filter', 'forEach', 'any', 'all', 'none', 'count', 'sorted', 'sortedDescending', 'sortedBy', 'toList', 'toMutableList', 'first', 'firstOrNull', 'sum', 'sumOf', 'joinToString', 'max', 'min', 'maxOrNull', 'minOrNull', 'find', 'random', 'reversed', 'take', 'drop', 'average', 'groupBy', 'maxByOrNull', 'minByOrNull', 'fold', 'reduce', 'last', 'filterNot', 'mapIndexed', 'forEachIndexed', 'withIndex', 'distinct', 'shuffled', 'chunked', 'indexOf'].forEach(n => {
    if (!KSET[n]) KSET[n] = (s, ...a) => KLIST[n](L.claves(s), ...a);
  });
  const KRANGO = {
    contains: (r, x) => r.tiene(x),
    reversed: r => L.rango(r.b, r.a, -r.paso, r.inc),
    toList: r => r.lista(),
    toMutableList: r => r.lista(),
    random: r => KLIST.random(r.lista()),
    count: (r, f) => KLIST.count(r.lista(), f),
    isEmpty: r => r.lista().length === 0
  };
  Object.keys(KLIST).forEach(n => {
    if (!KRANGO[n]) KRANGO[n] = (r, ...a) => KLIST[n](r.lista(), ...a);
  });
  const KNUM = {
    toInt: n => Math.trunc(n),
    toLong: n => Math.trunc(n),
    toDouble: n => n,
    toFloat: n => n,
    toString: n => L.s(n),
    toChar: n => String.fromCharCode(n),
    roundToInt: n => Math.round(n),
    pow: (a, b) => Math.pow(a, b),
    coerceIn: (n, a, b) => Math.min(Math.max(n, a), b),
    coerceAtLeast: (n, a) => Math.max(n, a),
    coerceAtMost: (n, a) => Math.min(n, a),
    rem: (a, b) => L.mod(a, b),
    mod: (a, b) => ((L.mod(a, b) + b) % b),
    equals: (a, b) => a === b,
    compareTo: (a, b) => natural(a, b),
    absoluteValue: n => Math.abs(n),
    plus: (a, b) => a + b,
    minus: (a, b) => a - b,
    times: (a, b) => a * b
  };
  const K = { str: KSTR, list: KLIST, map: KMAP, set: KSET, rango: KRANGO, num: KNUM, bool: { not: b => !b, toString: b => String(b), and: (a, b) => a && b, or: (a, b) => a || b }, obj: {} };
  const SSTR = {
    uppercased: s => s.toUpperCase(),
    lowercased: s => s.toLowerCase(),
    hasPrefix: (s, x) => s.startsWith(x),
    hasSuffix: (s, x) => s.endsWith(x),
    contains: (s, x) => (typeof x === 'function' ? Array.from(s).some(c => x(c)) : s.indexOf(String(x)) >= 0),
    'contains:where': (s, f) => Array.from(s).some(c => f(c)),
    'split:separator': (s, sep) => s.split(String(sep)).filter(p => p !== ''),
    split: (s, sep) => s.split(String(sep)).filter(p => p !== ''),
    'components:separatedBy': (s, sep) => s.split(String(sep)),
    'replacingOccurrences:of:with': (s, a, b) => s.split(String(a)).join(String(b)),
    reversed: s => Array.from(s).reverse(),
    'prefix': (s, n) => Array.from(s).slice(0, n).join(''),
    'suffix': (s, n) => (n ? Array.from(s).slice(-n).join('') : ''),
    dropFirst: (s, n) => Array.from(s).slice(n === undefined ? 1 : n).join(''),
    dropLast: (s, n) => {
      const a = Array.from(s);
      return a.slice(0, Math.max(0, a.length - (n === undefined ? 1 : n))).join('');
    },
    'trimmingCharacters:in': s => s.trim(),
    map: (s, f) => Array.from(s).map(c => f(c)),
    filter: (s, f) => Array.from(s).filter(c => f(c)).join(''),
    forEach: (s, f) => { Array.from(s).forEach(c => f(c)); },
    sorted: s => Array.from(s).sort(natural),
    allSatisfy: (s, f) => Array.from(s).every(c => f(c)),
    'starts:with': (s, x) => s.startsWith(x),
    'firstIndex:of': (s, x) => {
      const i = s.indexOf(String(x));
      return i < 0 ? null : i;
    },
    uppercasedFirst: s => s.charAt(0).toUpperCase() + s.slice(1),
    'count': s => Array.from(s).length,
    'append': (s, x) => s + x,
    'enumerated': s => Array.from(s).map((c, i) => L.tupla([i, c], ['offset', 'element'])),
    'description': s => s,
    'isNumber': s => /^\p{N}$/u.test(s),
    'isLetter': s => /^\p{L}$/u.test(s),
    'isUppercase': s => s !== s.toLowerCase(),
    'isLowercase': s => s !== s.toUpperCase(),
    'isWhitespace': s => /^\s$/.test(s),
    'isPunctuation': s => /^\p{P}$/u.test(s),
    'reduce': (s, ini, f) => Array.from(s).reduce((x, y) => f(x, y), ini),
    'randomElement': s => (s.length ? Array.from(s)[Math.floor(Math.random() * Array.from(s).length)] : null)
  };
  const SLIST = {
    append: (a, x) => { a.push(x); },
    'append:contentsOf': (a, b) => { a.push(...lista(b)); },
    'insert:at': (a, x, i) => {
      if (i < 0 || i > a.length) throw L.fatal('Array index is out of range');
      a.splice(i, 0, x);
    },
    'remove:at': (a, i) => quitarIdx(a, i),
    removeLast: a => quitarIdx(sinVacio(a, 'remove last element'), a.length - 1),
    removeFirst: a => quitarIdx(sinVacio(a, 'remove first element'), 0),
    removeAll: a => { a.length = 0; },
    'removeAll:where': (a, f) => {
      const r = a.filter(x => !f(x));
      a.length = 0;
      a.push(...r);
    },
    contains: (a, x) => (typeof x === 'function' ? a.some(v => x(v)) : a.some(v => L.eq(v, x))),
    'contains:where': (a, f) => a.some(v => f(v)),
    'firstIndex:of': (a, x) => {
      const i = a.findIndex(v => L.eq(v, x));
      return i < 0 ? null : i;
    },
    'firstIndex:where': (a, f) => {
      const i = a.findIndex(v => f(v));
      return i < 0 ? null : i;
    },
    'lastIndex:of': (a, x) => {
      for (let i = a.length - 1; i >= 0; i--) if (L.eq(a[i], x)) return i;
      return null;
    },
    'first:where': (a, f) => {
      const r = a.find(v => f(v));
      return r === undefined ? null : r;
    },
    min: a => (a.length ? KLIST.min(a) : null),
    max: a => (a.length ? KLIST.max(a) : null),
    sorted: a => a.slice().sort(natural),
    'sorted:by': (a, f) => a.slice().sort(swiftCmp(f)),
    sort: a => { a.sort(natural); },
    'sort:by': (a, f) => { a.sort(swiftCmp(f)); },
    reversed: a => a.slice().reverse(),
    reverse: a => { a.reverse(); },
    map: (a, f) => a.map(x => f(x)),
    compactMap: (a, f) => a.map(x => f(x)).filter(x => x != null),
    flatMap: (a, f) => a.reduce((acc, x) => acc.concat(lista(f(x))), []),
    filter: (a, f) => a.filter(x => f(x)),
    reduce: (a, ini, f) => a.reduce((x, y) => f(x, y), ini),
    forEach: (a, f) => { a.forEach(x => f(x)); },
    joined: a => a.map(x => L.s(x)).join(''),
    'joined:separator': (a, sep) => a.map(x => L.s(x)).join(sep),
    enumerated: a => a.map((x, i) => L.tupla([i, x], ['offset', 'element'])),
    shuffled: a => a.slice().sort(() => Math.random() - 0.5),
    shuffle: a => { a.sort(() => Math.random() - 0.5); },
    randomElement: a => (a.length ? a[Math.floor(Math.random() * a.length)] : null),
    prefix: (a, n) => a.slice(0, n),
    suffix: (a, n) => (n ? a.slice(-n) : []),
    dropFirst: (a, n) => a.slice(n === undefined ? 1 : n),
    dropLast: (a, n) => a.slice(0, Math.max(0, a.length - (n === undefined ? 1 : n))),
    allSatisfy: (a, f) => a.every(x => f(x)),
    slice: (a, r) => r.lista().map(i => L.idx(a, i)),
    swapAt: (a, i, j) => {
      const t = a[i];
      a[i] = a[j];
      a[j] = t;
    },
    'count:where': (a, f) => a.filter(x => f(x)).length,
    description: a => L.s(a)
  };
  const SMAP = {
    'removeValue:forKey': (m, k) => {
      const v = m.has(k) ? m.get(k) : null;
      m.delete(k);
      return v;
    },
    'updateValue:forKey': (m, v, k) => {
      const p = m.has(k) ? m.get(k) : null;
      L.poner(m, k, v);
      return p;
    },
    removeAll: m => m.clear(),
    'sorted:by': (m, f) => entradas(m).sort(swiftCmp(f)),
    map: (m, f) => entradas(m).map(e => (f.length >= 2 ? f(e.key, e.value) : f(e))),
    filter: (m, f) => L.mapa('linked', entradas(m).filter(e => (f.length >= 2 ? f(e.key, e.value) : f(e))).map(e => [e.key, e.value])),
    forEach: (m, f) => { L.claves(m).forEach(k => llamarPar(f, k, m.get(k))); },
    mapValues: (m, f) => L.mapa('linked', entradas(m).map(e => [e.key, f(e.value)])),
    'contains:where': (m, f) => entradas(m).some(e => f(e)),
    description: m => L.s(m)
  };
  const SSET = {
    insert: (s, x) => L.tupla([L.agregarSet(s, x), x], ['inserted', 'memberAfterInsert']),
    contains: (s, x) => s.has(x),
    remove: (s, x) => (s.delete(x) ? x : null),
    union: (s, b) => L.conjunto('linked', L.claves(s).concat(lista(b))),
    intersection: (s, b) => {
      const bb = lista(b);
      return L.conjunto('linked', L.claves(s).filter(x => bb.some(y => L.eq(x, y))));
    },
    subtracting: (s, b) => {
      const bb = lista(b);
      return L.conjunto('linked', L.claves(s).filter(x => !bb.some(y => L.eq(x, y))));
    },
    sorted: s => L.claves(s).sort(natural),
    map: (s, f) => L.claves(s).map(x => f(x)),
    filter: (s, f) => L.conjunto('linked', L.claves(s).filter(x => f(x))),
    forEach: (s, f) => { L.claves(s).forEach(x => f(x)); },
    removeAll: s => s.clear()
  };
  const SRANGO = {
    contains: (r, x) => r.tiene(x),
    reversed: r => r.lista().reverse()
  };
  Object.keys(SLIST).forEach(n => {
    if (!SRANGO[n]) SRANGO[n] = (r, ...a) => SLIST[n](r.lista(), ...a);
  });
  const SNUM = {
    'isMultiple:of': (n, m) => m !== 0 && n % m === 0,
    rounded: n => L.redondeo(n),
    squareRoot: n => Math.sqrt(n),
    'truncatingRemainder:dividingBy': (a, b) => a % b,
    description: n => L.s(n),
    signum: n => Math.sign(n)
  };
  const S = { str: SSTR, list: SLIST, map: SMAP, set: SSET, rango: SRANGO, num: SNUM, bool: { toggle: b => !b, description: b => String(b) }, obj: {} };
  const TABLAS = { java: J, kotlin: K, swift: S };
  const tipoRt = o => {
    if (typeof o === 'string') return 'str';
    if (typeof o === 'number') return 'num';
    if (typeof o === 'boolean') return 'bool';
    if (Array.isArray(o)) return 'list';
    if (o instanceof Map) return 'map';
    if (o instanceof Set) return 'set';
    if (o && o.__rango) return 'rango';
    return 'obj';
  };
  const PROPS = {
    java: { list: { length: a => a.length } },
    kotlin: {
      str: { length: s => s.length, code: s => s.charCodeAt(0), indices: s => L.rango(0, s.length, 1, false), lastIndex: s => s.length - 1 },
      list: { size: a => a.length, indices: a => L.rango(0, a.length, 1, false), lastIndex: a => a.length - 1 },
      map: { size: m => m.size, keys: m => L.conjunto('linked', L.claves(m)), values: m => L.claves(m).map(k => m.get(k)), entries: m => entradas(m) },
      set: { size: s => s.size },
      rango: { first: r => r.a, last: r => r.b, step: r => r.paso },
      num: { absoluteValue: n => Math.abs(n) }
    },
    swift: {
      str: { count: s => Array.from(s).length, isEmpty: s => s.length === 0, first: s => (s.length ? Array.from(s)[0] : null), last: s => (s.length ? Array.from(s).slice(-1)[0] : null), capitalized: s => s.replace(/(^|\s)(\p{L})/gu, (m, a, b) => a + b.toUpperCase()), description: s => s, isNumber: s => /^\p{N}$/u.test(s), isLetter: s => /^\p{L}$/u.test(s), isUppercase: s => s !== s.toLowerCase(), isLowercase: s => s !== s.toUpperCase(), isWhitespace: s => /^\s$/.test(s), isPunctuation: s => /^\p{P}$/u.test(s), wholeNumberValue: s => (/^[0-9]$/.test(s) ? +s : null), asciiValue: s => (s.charCodeAt(0) < 128 ? s.charCodeAt(0) : null), utf8: s => Array.from(new TextEncoder().encode(s)), unicodeScalars: s => Array.from(s) },
      list: { count: a => a.length, isEmpty: a => a.length === 0, first: a => opt(a, 0), last: a => opt(a, -1), indices: a => L.rango(0, a.length, 1, false), description: a => L.s(a), startIndex: () => 0, endIndex: a => a.length },
      map: { count: m => m.size, isEmpty: m => m.size === 0, keys: m => L.claves(m), values: m => L.claves(m).map(k => m.get(k)), description: m => L.s(m) },
      set: { count: s => s.size, isEmpty: s => s.size === 0, first: s => opt(L.claves(s), 0) },
      rango: { count: r => r.lista().length, lowerBound: r => r.a, upperBound: r => r.b, isEmpty: r => r.lista().length === 0 },
      num: { description: n => L.s(n), magnitude: n => Math.abs(n), isZero: n => n === 0 },
      bool: { description: b => String(b) }
    }
  };
  L.m = (o, n, a) => {
    if (o == null) throw nul();
    a = a || [];
    if (typeof o === 'function' && !(n in o)) return o(...a);
    const k = tipoRt(o);
    if (k === 'obj') {
      if (typeof o[n] === 'function') return o[n].apply(o, a);
      if (n === 'toString') return L.s(o);
      if (n === 'equals') return L.eq(o, a[0]);
      if (n === 'hashCode') return parseInt(L.hash(o), 16) | 0;
      if (n === 'component1' && o.__tupla) return o[0];
      if (n === 'component2' && o.__tupla) return o[1];
      if (n === 'copy' && o.constructor && o.constructor.__datos) return L.copiaData(o, a[0]);
      if (n === 'getClass') return { getSimpleName: () => (o.constructor && (o.constructor.__nombre || o.constructor.name)) || 'Object' };
    }
    const t = TABLAS[L.lang][k];
    if (t && Object.prototype.hasOwnProperty.call(t, n)) return t[n](o, ...a);
    if (n === 'toString' || n === 'description') return L.s(o);
    if (n === 'equals') return L.eq(o, a[0]);
    throw new Error(({ java: 'Java', kotlin: 'Kotlin', swift: 'Swift' }[L.lang]) + ': Cobalto todavía no conoce ' + String(n).split(':')[0] + '(…) para ' + ({ str: 'textos', num: 'números', list: 'listas', map: 'mapas', set: 'conjuntos', rango: 'rangos', bool: 'booleanos', obj: 'este objeto' }[k]));
  };
  L.p = (o, n) => {
    if (o == null) throw nul();
    const k = tipoRt(o);
    const t = (PROPS[L.lang] || {})[k];
    if (k === 'obj' || !t || !Object.prototype.hasOwnProperty.call(t, n)) {
      if (k === 'obj') return o[n];
      if (L.lang === 'swift' && TABLAS.swift[k] && TABLAS.swift[k][n] && /^(count|isEmpty|first|last)$/.test(n)) return TABLAS.swift[k][n](o);
      throw new Error(({ java: 'Java', kotlin: 'Kotlin', swift: 'Swift' }[L.lang]) + ': Cobalto todavía no conoce la propiedad .' + n + ' para ' + ({ str: 'textos', num: 'números', list: 'listas', map: 'mapas', set: 'conjuntos', rango: 'rangos', bool: 'booleanos' }[k] || 'este valor'));
    }
    return t[n](o);
  };
  L.en = (x, c) => {
    if (c == null) return false;
    if (typeof c === 'string') return c.indexOf(String(x)) >= 0;
    if (c.__rango) return c.tiene(x);
    if (c instanceof Map) return c.has(x);
    if (c instanceof Set) return c.has(x);
    return lista(c).some(v => L.eq(v, x));
  };
  L.lista = items => Array.from(items || []);
  L.cadena = v => (Array.isArray(v) ? v.map(x => L.s(x)).join('') : L.s(v));
})();

(() => {
  const L = __L;
  class SB {
    constructor(s) { this.v = s == null ? '' : String(s); }
    append(x) {
      this.v += typeof x === 'string' ? x : L.s(x);
      return this;
    }
    insert(i, x) {
      this.v = this.v.slice(0, i) + L.s(x) + this.v.slice(i);
      return this;
    }
    reverse() {
      this.v = Array.from(this.v).reverse().join('');
      return this;
    }
    length() { return this.v.length; }
    charAt(i) { return L.m(this.v, 'charAt', [i]); }
    deleteCharAt(i) {
      this.v = this.v.slice(0, i) + this.v.slice(i + 1);
      return this;
    }
    setLength(n) { this.v = this.v.slice(0, n); }
    isEmpty() { return this.v.length === 0; }
    toString() { return this.v; }
  }
  SB.__nombre = 'StringBuilder';
  L.SB = SB;
  class Escaner {
    nextLine() {
      const v = L.leer();
      if (v == null) throw L.exc('NoSuchElementException', 'No line found');
      return v;
    }
    siguiente() {
      if (!this.resto || !this.resto.length) {
        const v = L.leer();
        if (v == null) throw L.exc('NoSuchElementException', null);
        this.resto = v.trim().split(/\s+/);
      }
      return this.resto.shift();
    }
    next() { return this.siguiente(); }
    nextInt() {
      const t = this.siguiente();
      if (!/^[+-]?\d+$/.test(t)) throw L.exc('InputMismatchException', 'For input string: "' + t + '"');
      return parseInt(t, 10);
    }
    nextDouble() {
      const t = this.siguiente();
      if (isNaN(parseFloat(t))) throw L.exc('InputMismatchException', 'For input string: "' + t + '"');
      return parseFloat(t);
    }
    nextBoolean() { return this.siguiente().toLowerCase() === 'true'; }
    hasNextLine() { return L.hay(); }
    hasNext() { return L.hay(); }
    hasNextInt() { return L.hay(); }
    close() {}
  }
  L.Escaner = Escaner;
  class Azar {
    nextInt(a, b) { return b === undefined ? Math.floor(Math.random() * a) : L.azar(a, b - 1); }
    nextDouble() { return Math.random(); }
    nextBoolean() { return Math.random() < 0.5; }
  }
  L.Azar = Azar;
  L.partes = (v, n) => {
    if (v == null) throw L.lang === 'swift' ? L.fatal('Unexpectedly found nil while unwrapping an Optional value') : L.exc('NullPointerException', null);
    if (v.__tupla) return v.__v;
    if (Array.isArray(v)) return v;
    if (v.constructor && v.constructor.__datos) return v.constructor.__datos.map(c => v[c]);
    return Array.from({ length: n }, (_, i) => (typeof v['component' + (i + 1)] === 'function' ? v['component' + (i + 1)]() : undefined));
  };
  L.salir = () => {
    const e = new Error('salir');
    e.__salir = true;
    throw e;
  };
})();
