const __C = (() => {
  const C = { lang: 'cpp', ln: 0, salida: null };
  let linea = '';
  let entradas = [];
  C.escribir = t => {
    t = String(t);
    let i = t.indexOf('\n');
    while (i >= 0) {
      (C.salida || console).log(linea + t.slice(0, i));
      linea = '';
      t = t.slice(i + 1);
      i = t.indexOf('\n');
    }
    linea += t;
  };
  C.fin = () => {
    if (linea) (C.salida || console).log(linea);
    linea = '';
  };
  class P {
    constructor(a, i) {
      this.a = a;
      this.i = i;
    }
  }
  C.P = P;
  class Exc extends Error {
    constructor(tipo, msg) {
      super(msg == null ? '' : String(msg));
      this.tipo = tipo;
      this.__msg = msg == null ? '' : String(msg);
    }
  }
  class Duro extends Error {
    constructor(texto, tipo) {
      super(texto);
      this.__texto = texto;
      this.__duro = true;
      this.tipo = tipo || 'Error';
    }
  }
  C.Duro = Duro;
  const segv = det => new Duro('Segmentation fault (core dumped)' + (det ? '\n💡 ' + det : ''), 'Segmentation fault');
  C.segv = segv;
  const X = {};
  C.X = X;
  const csExc = (n, padre, def) => {
    const B = padre ? X[padre] : Error;
    const K = class extends B {
      constructor(m) {
        super(m === undefined ? def : m);
        this.f_Message = m === undefined ? def || ('Exception of type \'System.' + n + '\' was thrown.') : String(m);
        this.__tipo = n;
      }
      __k0() {
        this.f_Message = def || 'Exception of type \'System.' + (this.__tipo || n) + '\' was thrown.';
        return this;
      }
      __k1(m) {
        this.f_Message = m == null ? '' : String(m);
        this.message = this.f_Message;
        return this;
      }
      __k2(m, inner) {
        this.f_Message = String(m);
        this.f_InnerException = inner;
        return this;
      }
      get f_StackTrace() { return '   at Program.Main()'; }
      m_ToString_0() { return 'System.' + nombreCs(this) + ': ' + this.f_Message; }
      get f_GetType() { return nombreCs(this); }
    };
    Object.defineProperty(K, 'name', { value: n });
    K.__nombre = n;
    X[n] = K;
    return K;
  };
  const nombreCs = e => {
    let k = e.constructor;
    if (k.__usuario) return k.__nombre;
    return (k.__nombre === 'KeyNotFoundException' ? 'Collections.Generic.' : k.__nombre === 'FileNotFoundException' || k.__nombre === 'DirectoryNotFoundException' || k.__nombre === 'IOException' ? 'IO.' : '') + k.__nombre;
  };
  csExc('Exception', null);
  [['SystemException', 'Exception'], ['FormatException', 'SystemException', 'One of the identified items was in an invalid format.'], ['ArithmeticException', 'SystemException'], ['DivideByZeroException', 'ArithmeticException', 'Attempted to divide by zero.'], ['OverflowException', 'ArithmeticException'], ['IndexOutOfRangeException', 'SystemException', 'Index was outside the bounds of the array.'], ['ArgumentException', 'SystemException', 'Value does not fall within the expected range.'], ['ArgumentOutOfRangeException', 'ArgumentException', 'Specified argument was out of the range of valid values.'], ['ArgumentNullException', 'ArgumentException', 'Value cannot be null.'], ['KeyNotFoundException', 'SystemException'], ['NullReferenceException', 'SystemException', 'Object reference not set to an instance of an object.'], ['InvalidOperationException', 'SystemException', 'Operation is not valid due to the current state of the object.'], ['InvalidCastException', 'SystemException', 'Specified cast is not valid.'], ['NotImplementedException', 'SystemException', 'The method or operation is not implemented.'], ['IOException', 'SystemException'], ['FileNotFoundException', 'IOException'], ['DirectoryNotFoundException', 'IOException'], ['UnauthorizedAccessException', 'SystemException']].forEach(([n, p, d]) => csExc(n, p, d));
  const cppExc = (n, padre) => {
    const B = padre ? X[padre] : Error;
    const K = class extends B {
      constructor(m) {
        super(m === undefined ? 'std::' + n : m);
        this.__what = m === undefined ? 'std::' + n : String(m);
      }
      __k0() { return this; }
      __k1(m) {
        this.__what = String(m);
        this.message = this.__what;
        return this;
      }
      m_what_0() { return this.__what; }
    };
    K.__nombre = n;
    X['cpp_' + n] = K;
    return K;
  };
  cppExc('exception');
  [['logic_error', 'exception'], ['runtime_error', 'exception'], ['invalid_argument', 'logic_error'], ['out_of_range', 'logic_error'], ['length_error', 'logic_error'], ['domain_error', 'logic_error'], ['overflow_error', 'runtime_error'], ['bad_alloc', 'exception']].forEach(([n, p]) => cppExc(n, 'cpp_' + p));
  C.lanza = (n, m) => {
    if (C.lang === 'cs') return new X[n](m);
    if (C.lang === 'cpp') return new X['cpp_' + n](m);
    return new Duro(m || n);
  };
  const L = C.lanza;
  C.nat = e => {
    if (e instanceof Error && (e.__duro || e instanceof X.Exception || e instanceof X.cpp_exception || e.__usr)) return e;
    if (e && e.__usr) return e;
    if (e && (e instanceof TypeError || e.name === 'TypeError') && /null|undefined/.test(e.message)) {
      if (C.lang === 'cs') return new X.NullReferenceException();
      return segv('Usaste un puntero nulo (nullptr / NULL)');
    }
    if (e && (e instanceof RangeError || e.name === 'RangeError') && /call stack/i.test(e.message)) {
      if (C.lang === 'cs') return new Duro('Stack overflow.\n   Repeat 10000 times:\n   at Program.Main()', 'StackOverflow');
      return segv('Recursión infinita: la función se llama a sí misma sin parar');
    }
    return e;
  };
  C.reporte = e => {
    e = C.nat(e);
    if (e && e.__duro) return { tipo: e.tipo, msg: e.__texto, texto: e.__texto, linea: C.ln || null };
    if (C.lang === 'cs' && e instanceof X.Exception) {
      const n = e.constructor.__usuario ? e.constructor.__nombre : 'System.' + nombreCs(e);
      return { tipo: e.constructor.__nombre, msg: e.f_Message, texto: 'Unhandled exception. ' + n + ': ' + e.f_Message, linea: C.ln || null };
    }
    if (C.lang === 'cpp' && (e instanceof X.cpp_exception || (e && e.__usr))) {
      const n = e.constructor.__usuario ? e.constructor.__nombre : 'std::' + e.constructor.__nombre;
      const w = e.m_what_0 ? e.m_what_0() : '';
      return { tipo: e.constructor.__nombre, msg: w, texto: "terminate called after throwing an instance of '" + n + "'\n  what():  " + w + '\nAborted (core dumped)', linea: C.ln || null };
    }
    if (e && e.__usr) return { tipo: 'throw', msg: '', texto: "terminate called after throwing an instance of '" + (typeof e.v) + "'\nAborted (core dumped)", linea: C.ln || null };
    return { tipo: (e && e.name) || 'Error', msg: (e && e.message) || String(e), texto: null, linea: C.ln || null };
  };
  C.usr = v => {
    const e = new Error('throw');
    e.__usr = true;
    e.v = v;
    return e;
  };
  C.b = v => !!v && v !== 0;
  C.idiv = (a, b) => {
    if (b === 0) {
      if (C.lang === 'cs') throw L('DivideByZeroException');
      throw new Duro('Floating point exception (core dumped)\n💡 Dividiste un entero entre 0', 'SIGFPE');
    }
    return Math.trunc(a / b) | 0;
  };
  C.ldiv = (a, b) => {
    if (b === 0) {
      if (C.lang === 'cs') throw L('DivideByZeroException');
      throw new Duro('Floating point exception (core dumped)\n💡 Dividiste un entero entre 0', 'SIGFPE');
    }
    return Math.trunc(a / b);
  };
  C.imod = (a, b) => {
    if (b === 0) {
      if (C.lang === 'cs') throw L('DivideByZeroException');
      throw new Duro('Floating point exception (core dumped)\n💡 Calculaste % 0', 'SIGFPE');
    }
    return a % b;
  };
  const fuera = (i, n, tipo) => {
    if (C.lang === 'cs') return tipo === 'list' ? L('ArgumentOutOfRangeException', 'Index was out of range. Must be non-negative and less than the size of the collection. (Parameter \'index\')') : L('IndexOutOfRangeException');
    return segv('Leíste fuera del arreglo: posición ' + i + ' pero tiene ' + n + ' elementos (van de 0 a ' + (n - 1) + ')');
  };
  C.ix = (a, i, tipo) => {
    if (a == null) throw C.nat(new TypeError('null'));
    if (!(i >= 0 && i < a.length)) throw fuera(i, a.length, tipo);
    return a[i];
  };
  C.six = (a, i, v, tipo) => {
    if (a == null) throw C.nat(new TypeError('null'));
    if (!(i >= 0 && i < a.length)) throw fuera(i, a.length, tipo);
    return (a[i] = v);
  };
  C.pix = (p, i) => {
    if (p == null) throw segv('Usaste un puntero nulo');
    const k = p.i + i;
    if (Array.isArray(p.a) && !(k >= 0 && k < p.a.length)) throw fuera(k, p.a.length);
    return p.a[k];
  };
  C.spix = (p, i, v) => {
    if (p == null) throw segv('Usaste un puntero nulo');
    const k = p.i + i;
    if (Array.isArray(p.a) && !(k >= 0 && k < p.a.length)) throw fuera(k, p.a.length);
    return (p.a[k] = v);
  };
  C.dr = p => {
    if (p == null) throw segv('Usaste un puntero nulo (NULL/nullptr) con *');
    if (Array.isArray(p.a) && !(p.i >= 0 && p.i < p.a.length)) throw fuera(p.i, p.a.length);
    return p.a[p.i];
  };
  C.sdr = (p, v) => {
    if (p == null) throw segv('Usaste un puntero nulo (NULL/nullptr) con *');
    return (p.a[p.i] = v);
  };
  C.ptr = v => (v == null ? null : v instanceof P ? v : Array.isArray(v) ? new P(v, 0) : typeof v === 'string' ? new P(C.lit(v), 0) : v);
  C.padd = (p, n) => {
    if (p == null) throw segv('Aritmética con un puntero nulo');
    return new P(p.a, p.i + n);
  };
  C.peq = (p, q) => (p == null || q == null ? p == q : p.a === q.a && p.i === q.i);
  C.plt = (p, q) => p.i < q.i;
  C.copia = v => {
    if (v === null || typeof v !== 'object') return v;
    if (v instanceof P) return v;
    if (Array.isArray(v)) return v.map(C.copia);
    if (v instanceof CMap) {
      const m = new CMap(v.ord);
      v.m.forEach((x, k) => m.m.set(k, C.copia(x)));
      return m;
    }
    if (v instanceof CSet) {
      const s = new CSet(v.ord);
      v.s.forEach(x => s.s.add(x));
      return s;
    }
    if (v.__noCopia) return v;
    const o = Object.create(Object.getPrototypeOf(v));
    Object.keys(v).forEach(k => {
      o[k] = C.copia(v[k]);
    });
    return o;
  };
  C.arr = (n, f) => {
    if (n < 0) {
      if (C.lang === 'cs') throw L('OverflowException', 'Arithmetic operation resulted in an overflow.');
      throw L('length_error', 'cannot create std::vector larger than max_size()');
    }
    const a = new Array(n);
    for (let i = 0; i < n; i++) a[i] = typeof f === 'function' ? f(i) : f;
    return a;
  };
  C.lit = s => {
    const a = [];
    for (let i = 0; i < s.length; i++) a.push(s.charCodeAt(i));
    a.push(0);
    return a;
  };
  C.carr = (s, n) => {
    const a = C.lit(s);
    if (n !== undefined && n !== null) {
      if (a.length > n) a.length = n;
      while (a.length < n) a.push(0);
    }
    return a;
  };
  C.cstr = v => {
    if (v == null) return '(null)';
    if (typeof v === 'string') return v;
    let a;
    let i = 0;
    if (v instanceof P) {
      a = v.a;
      i = v.i;
    } else if (Array.isArray(v)) a = v;
    else return String(v);
    let s = '';
    while (i < a.length && a[i]) s += String.fromCharCode(a[i++]);
    return s;
  };
  const cp = v => (v instanceof P ? v : new P(v, 0));
  C.strlen = v => C.cstr(v).length;
  C.strcpy = (d, s) => {
    const p = cp(d);
    const t = C.cstr(s);
    if (Array.isArray(p.a) && p.i + t.length >= p.a.length) throw segv('strcpy: el texto "' + t + '" no cabe en el arreglo (tamaño ' + (p.a.length - p.i) + ')');
    for (let k = 0; k < t.length; k++) p.a[p.i + k] = t.charCodeAt(k);
    p.a[p.i + t.length] = 0;
    return d;
  };
  C.strncpy = (d, s, n) => {
    const p = cp(d);
    const t = C.cstr(s);
    for (let k = 0; k < n; k++) p.a[p.i + k] = k < t.length ? t.charCodeAt(k) : 0;
    return d;
  };
  C.strcat = (d, s) => {
    const n = C.strlen(d);
    C.strcpy(C.padd(cp(d), n), s);
    return d;
  };
  C.strcmp = (a, b) => {
    const x = C.cstr(a);
    const y = C.cstr(b);
    return x < y ? -1 : x > y ? 1 : 0;
  };
  C.strncmp = (a, b, n) => C.strcmp(C.cstr(a).slice(0, n), C.cstr(b).slice(0, n));
  C.strchr = (s, c) => {
    const p = cp(s);
    const t = C.cstr(p);
    const k = t.indexOf(String.fromCharCode(c));
    return k < 0 ? null : new P(p.a, p.i + k);
  };
  C.strstr = (s, b) => {
    const p = cp(s);
    const k = C.cstr(p).indexOf(C.cstr(b));
    return k < 0 ? null : new P(p.a, p.i + k);
  };
  C.memset = (d, v, n) => {
    const p = cp(d);
    const tam = p.__tam || 1;
    for (let k = 0; k < n / tam && p.i + k < p.a.length; k++) p.a[p.i + k] = v;
    return d;
  };
  C.alloc = (bytes, tam, def) => {
    if (bytes === null) return null;
    const n = Math.max(0, Math.floor(bytes / tam));
    return new P(C.arr(n, def), 0);
  };
  const charEs = (re, c) => (typeof c === 'number' && c >= 0 && c < 256 && re.test(String.fromCharCode(c)) ? 1 : 0);
  Object.assign(C, {
    isdigit: c => charEs(/[0-9]/, c),
    isalpha: c => charEs(/[A-Za-z]/, c),
    isalnum: c => charEs(/[A-Za-z0-9]/, c),
    isspace: c => charEs(/[ \t\n\r\f\v]/, c),
    isupper: c => charEs(/[A-Z]/, c),
    islower: c => charEs(/[a-z]/, c),
    ispunct: c => charEs(/[!-\/:-@\[-`{-~]/, c),
    toupper: c => (c >= 97 && c <= 122 ? c - 32 : c),
    tolower: c => (c >= 65 && c <= 90 ? c + 32 : c)
  });
  const fmtG = (v, p, alt) => {
    if (!isFinite(v)) return v !== v ? (C.lang === 'cs' ? 'NaN' : 'nan') : v > 0 ? 'inf' : '-inf';
    if (p === 0) p = 1;
    if (v === 0) return Object.is(v, -0) ? '-0' : '0';
    const x = Math.floor(Math.log10(Math.abs(Number(v.toExponential(p - 1)))));
    let s;
    if (p > x && x >= -4) {
      s = v.toFixed(Math.max(0, p - 1 - x));
      if (!alt && s.indexOf('.') >= 0) s = s.replace(/\.?0+$/, '');
    } else {
      s = v.toExponential(p - 1);
      let [m, e] = s.split('e');
      if (!alt && m.indexOf('.') >= 0) m = m.replace(/\.?0+$/, '');
      s = m + 'e' + (e[0] === '-' ? '-' : '+') + e.replace(/^[+-]/, '').padStart(2, '0');
    }
    return s;
  };
  C.fmtG = fmtG;
  C.printf = (f, args) => {
    const s = C.sprintf(f, args);
    C.escribir(s);
    return s.length;
  };
  C.sprintf = (f, args) => {
    f = C.cstr(f);
    let k = 0;
    return f.replace(/%([-+ #0]*)(\d+|\*)?(?:\.(\d+|\*))?(hh|h|ll|l|L|z)?([diucxXofeEgGsp%])/g, (m, fl, an, pr, lon, c) => {
      if (c === '%') return '%';
      if (an === '*') an = String(args[k++]);
      if (pr === '*') pr = String(args[k++]);
      if (k >= args.length) return '(?)';
      let v = args[k++];
      if (typeof v === 'boolean') v = v ? 1 : 0;
      let s;
      const p = pr === undefined ? null : Number(pr);
      switch (c) {
        case 'd':
        case 'i':
        case 'u': {
          let x = typeof v === 'number' ? Math.trunc(v) : 0;
          if (c === 'u' && x < 0) x = x >>> 0;
          s = String(Math.abs(x));
          if (p !== null) s = s.padStart(p, '0');
          s = (x < 0 ? '-' : fl.indexOf('+') >= 0 ? '+' : fl.indexOf(' ') >= 0 ? ' ' : '') + s;
          break;
        }
        case 'c':
          s = String.fromCharCode(v);
          break;
        case 'x':
        case 'X':
        case 'o':
          s = (Math.trunc(v) >>> 0).toString(c === 'o' ? 8 : 16);
          if (c === 'X') s = s.toUpperCase();
          break;
        case 'f':
          s = isFinite(v) ? Number(v).toFixed(p === null ? 6 : p) : v !== v ? 'nan' : v > 0 ? 'inf' : '-inf';
          if (v >= 0 && fl.indexOf('+') >= 0) s = '+' + s;
          break;
        case 'e':
        case 'E':
          s = Number(v).toExponential(p === null ? 6 : p).replace(/e([+-])(\d)$/, 'e$10$2');
          if (c === 'E') s = s.toUpperCase();
          break;
        case 'g':
        case 'G':
          s = fmtG(Number(v), p === null ? 6 : p, fl.indexOf('#') >= 0);
          if (c === 'G') s = s.toUpperCase();
          break;
        case 's':
          s = C.cstr(v);
          if (p !== null) s = s.slice(0, p);
          break;
        case 'p':
          s = '0x7ffd' + ((v && v.i) || 0).toString(16).padStart(8, '0');
          break;
      }
      const w = Number(an || 0);
      if (s.length < w) {
        if (fl.indexOf('-') >= 0) s = s.padEnd(w);
        else if (fl.indexOf('0') >= 0 && /[diuxXofeEgG]/.test(c)) {
          const sg = /^[-+ ]/.test(s) ? s[0] : '';
          s = sg + s.slice(sg.length).padStart(w - sg.length, '0');
        } else s = s.padStart(w);
      }
      return s;
    });
  };
  C.sprintfEn = (d, f, args) => {
    const s = C.sprintf(f, args);
    C.strcpy(d, s);
    return s.length;
  };
  const leerTok = () => {
    while (entradas.length) {
      const x = String(entradas[0]).trim();
      if (x === '') {
        entradas.shift();
        continue;
      }
      const m = /^(\S+)\s*([\s\S]*)$/.exec(x);
      if (m[2]) entradas[0] = m[2];
      else entradas.shift();
      C.escribir(m[1] + (m[2] ? ' ' : '\n'));
      return m[1];
    }
    return null;
  };
  const leerLinea = () => {
    if (!entradas.length) return null;
    const v = String(entradas.shift());
    C.escribir(v + '\n');
    return v;
  };
  C.leerLinea = leerLinea;
  C.scanf = (f, ptrs) => {
    f = C.cstr(f);
    let n = 0;
    const re = /%(\d*)(l|ll|h)?([dicfsu])|%(\d*)\[\^\\n\]/g;
    let m;
    let k = 0;
    while ((m = re.exec(f))) {
      const p = ptrs[k++];
      if (m[4] !== undefined) {
        const l = leerLinea();
        if (l === null) return n || -1;
        C.strcpy(p, l);
        n++;
        continue;
      }
      if (m[3] === 'c') {
        const t = leerTok();
        if (t === null) return n || -1;
        C.sdr(p, t.charCodeAt(0));
        n++;
        continue;
      }
      const t = leerTok();
      if (t === null) return n || -1;
      if (m[3] === 's') C.strcpy(p, t);
      else if (m[3] === 'f') {
        const x = parseFloat(t);
        if (isNaN(x)) return n;
        C.sdr(p, x);
      } else {
        const x = parseInt(t, 10);
        if (isNaN(x)) return n;
        C.sdr(p, x);
      }
      n++;
    }
    return n;
  };
  C.sscanf = (src, f, ptrs) => {
    const toks = C.cstr(src).split(/\s+/).filter(Boolean);
    const specs = C.cstr(f).match(/%\d*l?[dfsc]/g) || [];
    let n = 0;
    for (let k = 0; k < specs.length && k < toks.length; k++) {
      const c = specs[k].slice(-1);
      const t = toks[k];
      if (c === 's') C.strcpy(ptrs[k], t);
      else if (c === 'f') {
        const x = parseFloat(t);
        if (isNaN(x)) break;
        C.sdr(ptrs[k], x);
      } else if (c === 'c') C.sdr(ptrs[k], t.charCodeAt(0));
      else {
        const x = parseInt(t, 10);
        if (isNaN(x)) break;
        C.sdr(ptrs[k], x);
      }
      n++;
    }
    return n;
  };
  C.getchar = () => {
    const t = leerTok();
    return t === null ? -1 : t.charCodeAt(0);
  };
  C.fgetsIn = (d, n) => {
    const l = leerLinea();
    if (l === null) return null;
    C.strcpy(d, (l + '\n').slice(0, n - 1));
    return d;
  };

  const FS = { archivos: new Map(), carpetas: new Set(['']) };
  C.FS = FS;
  const ruta = p => {
    const r = [];
    String(C.cstr(p)).replace(/\\/g, '/').split('/').forEach(x => {
      if (!x || x === '.') return;
      if (x === '..') r.pop();
      else r.push(x);
    });
    return r.join('/');
  };
  C.ruta = ruta;
  const padre = p => p.split('/').slice(0, -1).join('/');
  const mkdirs = p => {
    let a = '';
    p.split('/').filter(Boolean).forEach(x => {
      a = a ? a + '/' + x : x;
      FS.carpetas.add(a);
    });
  };
  C.leer = p => {
    const v = FS.archivos.get(ruta(p));
    return v === undefined ? null : v;
  };
  C.existe = p => FS.archivos.has(ruta(p)) || FS.carpetas.has(ruta(p));
  C.esCarpeta = p => FS.carpetas.has(ruta(p));
  const hijos = d => {
    const r = ruta(d);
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
  class Archivo {
    constructor(r, modo) {
      this.r = r;
      this.modo = modo;
      this.pos = 0;
      this.ok = true;
      this.eofF = false;
      this.abierto = true;
      this.__noCopia = true;
      this.st = { prec: 6, fixed: false, ancho: 0, relleno: ' ', izq: false, boolalpha: false };
    }
    contenido() { return FS.archivos.get(this.r) || ''; }
    escribe(s) {
      if (!this.abierto) return;
      FS.archivos.set(this.r, this.contenido() + s);
    }
    linea() {
      const c = this.contenido();
      if (this.pos >= c.length) {
        this.eofF = true;
        this.ok = false;
        return null;
      }
      let k = c.indexOf('\n', this.pos);
      if (k < 0) k = c.length;
      const l = c.slice(this.pos, k);
      this.pos = k + 1;
      if (this.pos >= c.length) this.eofF = true;
      return l;
    }
    tok() {
      const c = this.contenido();
      while (this.pos < c.length && /\s/.test(c[this.pos])) this.pos++;
      if (this.pos >= c.length) {
        this.eofF = true;
        this.ok = false;
        return null;
      }
      let k = this.pos;
      while (k < c.length && !/\s/.test(c[k])) k++;
      const t = c.slice(this.pos, k);
      this.pos = k;
      return t;
    }
    car() {
      const c = this.contenido();
      if (this.pos >= c.length) {
        this.eofF = true;
        return -1;
      }
      return c.charCodeAt(this.pos++);
    }
  }
  C.Archivo = Archivo;
  const abrir = (p, modo) => {
    const r = ruta(p);
    modo = C.cstr(modo || 'r');
    if (FS.carpetas.has(r)) return null;
    if (modo[0] === 'r') {
      if (!FS.archivos.has(r)) return null;
    } else {
      if (!FS.carpetas.has(padre(r))) return null;
      if (modo[0] === 'w' || !FS.archivos.has(r)) FS.archivos.set(r, modo[0] === 'a' && FS.archivos.has(r) ? FS.archivos.get(r) : '');
    }
    return new Archivo(r, modo);
  };
  C.fopen = abrir;
  const fArg = (f, fn) => {
    if (f == null) throw segv(fn + ' recibió un FILE* nulo: ¿revisaste que fopen no regresara NULL?');
    return f;
  };
  C.fprintf = (f, fmt, args) => {
    const s = C.sprintf(fmt, args);
    if (f === STDOUT || f === STDERR) C.escribir(s);
    else fArg(f, 'fprintf').escribe(s);
    return s.length;
  };
  C.fputs = (s, f) => {
    if (f === STDOUT || f === STDERR) C.escribir(C.cstr(s));
    else fArg(f, 'fputs').escribe(C.cstr(s));
    return 1;
  };
  C.fputc = (c, f) => {
    fArg(f, 'fputc').escribe(String.fromCharCode(c));
    return c;
  };
  C.fgets = (d, n, f) => {
    if (f === STDIN) return C.fgetsIn(d, n);
    fArg(f, 'fgets');
    const c = f.contenido();
    if (f.pos >= c.length) {
      f.eofF = true;
      return null;
    }
    let k = c.indexOf('\n', f.pos);
    k = k < 0 ? c.length : k + 1;
    k = Math.min(k, f.pos + n - 1);
    C.strcpy(d, c.slice(f.pos, k));
    f.pos = k;
    return d;
  };
  C.fgetc = f => fArg(f, 'fgetc').car();
  C.fscanf = (f, fmt, ptrs) => {
    fArg(f, 'fscanf');
    let n = 0;
    const specs = C.cstr(fmt).match(/%\d*l?[dfsc]/g) || [];
    for (let k = 0; k < specs.length; k++) {
      const t = f.tok();
      if (t === null) return n || -1;
      const c = specs[k].slice(-1);
      if (c === 's') C.strcpy(ptrs[k], t);
      else if (c === 'f') C.sdr(ptrs[k], parseFloat(t));
      else if (c === 'c') C.sdr(ptrs[k], t.charCodeAt(0));
      else C.sdr(ptrs[k], parseInt(t, 10));
      n++;
    }
    return n;
  };
  C.feof = f => (fArg(f, 'feof').pos >= f.contenido().length ? 1 : 0);
  C.fclose = f => {
    if (f) f.abierto = false;
    return 0;
  };
  C.remove = p => {
    const r = ruta(p);
    if (FS.archivos.has(r)) {
      FS.archivos.delete(r);
      return 0;
    }
    return -1;
  };
  C.rename = (a, b) => {
    const r = ruta(a);
    if (!FS.archivos.has(r)) return -1;
    FS.archivos.set(ruta(b), FS.archivos.get(r));
    FS.archivos.delete(r);
    return 0;
  };
  C.mkdir = p => {
    const r = ruta(p);
    if (FS.carpetas.has(r) || !FS.carpetas.has(padre(r))) return -1;
    FS.carpetas.add(r);
    return 0;
  };
  C.opendir = p => {
    const r = ruta(p);
    if (!FS.carpetas.has(r)) return null;
    const l = ['.', '..'].concat(hijos(r).map(x => x.split('/').pop()));
    return { l, i: 0, __noCopia: true };
  };
  C.readdir = d => {
    if (!d) throw segv('readdir recibió un DIR* nulo');
    if (d.i >= d.l.length) return null;
    return new P([{ d_name: C.lit(d.l[d.i++]) }], 0);
  };
  C.closedir = () => 0;
  const STDOUT = { __std: 'out' };
  const STDERR = { __std: 'err' };
  const STDIN = { __std: 'in' };
  C.STDOUT = STDOUT;
  C.STDERR = STDERR;
  C.STDIN = STDIN;

  class Flujo {
    constructor(tipo, r, modo) {
      this.tipo = tipo;
      this.st = { prec: 6, fixed: false, ancho: 0, relleno: ' ', izq: false, boolalpha: false };
      this.ok = true;
      this.__noCopia = true;
      this.f = null;
      this.buf = '';
      this.pos = 0;
      if (r !== undefined) this.abrir(r, modo);
    }
    abrir(r, modo) {
      this.f = abrir(r, modo || (this.tipo === 'ofstream' ? 'w' : 'r'));
      this.ok = !!this.f;
    }
    escribe(s) {
      if (this.tipo === 'cout' || this.tipo === 'cerr') C.escribir(s);
      else if (this.tipo === 'ss') this.buf += s;
      else if (this.f) this.f.escribe(s);
    }
    tok() {
      if (this.tipo === 'cin') return leerTok();
      if (this.tipo === 'ss') {
        const m = /^\s*(\S+)/.exec(this.buf.slice(this.pos));
        if (!m) return null;
        this.pos += m[0].length;
        return m[1];
      }
      return this.f ? this.f.tok() : null;
    }
    linea() {
      if (this.tipo === 'cin') return leerLinea();
      if (this.tipo === 'ss') {
        if (this.pos >= this.buf.length) return null;
        let k = this.buf.indexOf('\n', this.pos);
        if (k < 0) k = this.buf.length;
        const l = this.buf.slice(this.pos, k);
        this.pos = k + 1;
        return l;
      }
      return this.f ? this.f.linea() : null;
    }
  }
  C.Flujo = Flujo;
  C.cout = null;
  C.cin = null;
  const dblCout = (v, st) => {
    if (st.fixed) return isFinite(v) ? v.toFixed(st.prec) : v !== v ? 'nan' : v > 0 ? 'inf' : '-inf';
    return fmtG(v, st.prec);
  };
  C.dblStr = v => fmtG(v, 6);
  C.esc = (s, v, k) => {
    if (s == null) throw segv('Usaste un flujo nulo');
    if (k === 'm') {
      v(s.st, s);
      return s;
    }
    let t;
    switch (k) {
      case 'i':
        t = String(v);
        break;
      case 'd':
        t = dblCout(v, s.st);
        break;
      case 'c':
        t = String.fromCharCode(v);
        break;
      case 'b':
        t = s.st.boolalpha ? (v ? 'true' : 'false') : v ? '1' : '0';
        break;
      case 'cs':
        t = C.cstr(v);
        break;
      case 'p':
        t = v == null ? '0' : '0x7ffd' + ((v.i || 0) * 4 + 0x5a10).toString(16).padStart(8, '0');
        break;
      default:
        t = v == null ? '' : String(v);
    }
    if (s.st.ancho) {
      t = s.st.izq ? t.padEnd(s.st.ancho, s.st.relleno) : t.padStart(s.st.ancho, s.st.relleno);
      s.st.ancho = 0;
    }
    s.escribe(t);
    return s;
  };
  C.manip = {
    endl: st => {
      void st;
    },
    fixed: st => {
      st.fixed = true;
    },
    scientific: st => {
      st.fixed = false;
    },
    defaultfloat: st => {
      st.fixed = false;
    },
    boolalpha: st => {
      st.boolalpha = true;
    },
    noboolalpha: st => {
      st.boolalpha = false;
    },
    left: st => {
      st.izq = true;
    },
    right: st => {
      st.izq = false;
    },
    setprecision: n => st => {
      st.prec = n;
    },
    setw: n => st => {
      st.ancho = n;
    },
    setfill: c => st => {
      st.relleno = String.fromCharCode(c);
    }
  };
  C.endl = (st, s) => s.escribe('\n');
  C.leeEn = (s, k, fn) => {
    if (!s.ok) return s;
    const t = s.tok();
    if (t === null) {
      s.ok = false;
      return s;
    }
    if (k === 'i') {
      const x = parseInt(t, 10);
      if (isNaN(x)) {
        s.ok = false;
        fn(0);
        return s;
      }
      fn(x);
    } else if (k === 'd') {
      const x = parseFloat(t);
      if (isNaN(x)) {
        s.ok = false;
        fn(0);
        return s;
      }
      fn(x);
    } else if (k === 'c') fn(t.charCodeAt(0));
    else fn(t);
    return s;
  };
  C.getline = (s, fn, delim) => {
    if (!s || !s.ok) return s;
    let l;
    if (s instanceof Flujo && delim !== undefined && s.tipo === 'ss') {
      const d = String.fromCharCode(delim);
      if (s.pos > s.buf.length || (s.pos === s.buf.length && s.buf.length)) {
        s.ok = false;
        return s;
      }
      let k = s.buf.indexOf(d, s.pos);
      if (k < 0) k = s.buf.length;
      l = s.buf.slice(s.pos, k);
      s.pos = k + 1;
    } else l = s.linea();
    if (l === null) {
      s.ok = false;
      return s;
    }
    fn(l);
    return s;
  };
  C.sok = s => !!s && s.ok;

  C.s = {
    substr: (s, a, n) => {
      if (a > s.length) throw L('out_of_range', 'basic_string::substr: __pos (which is ' + a + ') > this->size() (which is ' + s.length + ')');
      return n === undefined ? s.slice(a) : s.substr(a, n);
    },
    at: (s, i) => {
      if (!(i >= 0 && i < s.length)) throw L('out_of_range', 'basic_string::at: __n (which is ' + i + ') >= this->size() (which is ' + s.length + ')');
      return s.charCodeAt(i);
    },
    ch: (s, i) => (i >= 0 && i < s.length ? s.charCodeAt(i) : i === s.length ? 0 : (() => { throw segv('Leíste fuera del texto: posición ' + i + ' pero tiene ' + s.length + ' letras'); })()),
    setch: (s, i, c) => {
      if (!(i >= 0 && i < s.length)) throw segv('Escribiste fuera del texto: posición ' + i + ' pero tiene ' + s.length + ' letras');
      return s.slice(0, i) + String.fromCharCode(c) + s.slice(i + 1);
    },
    find: (s, x, d) => s.indexOf(typeof x === 'number' ? String.fromCharCode(x) : x, d || 0),
    rfind: (s, x) => s.lastIndexOf(typeof x === 'number' ? String.fromCharCode(x) : x),
    replace: (s, a, n, t) => s.slice(0, a) + t + s.slice(a + n),
    insert: (s, a, t) => {
      if (a > s.length) throw L('out_of_range', 'basic_string::insert');
      return s.slice(0, a) + (typeof t === 'number' ? String.fromCharCode(t) : t) + s.slice(a);
    },
    erase: (s, a, n) => (a === undefined ? '' : s.slice(0, a) + (n === undefined ? '' : s.slice(a + n))),
    stoi: t => {
      const m = /^\s*[+-]?\d+/.exec(t);
      if (!m) throw L('invalid_argument', 'stoi');
      const v = parseInt(m[0], 10);
      if (Math.abs(v) > 2147483647) throw L('out_of_range', 'stoi');
      return v;
    },
    stod: t => {
      const m = /^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(t);
      if (!m) throw L('invalid_argument', 'stod');
      return parseFloat(m[0]);
    },
    toStr: (v, t) => (t === 'double' ? v.toFixed(6) : t === 'char' ? String(v) : String(v)),
    upper: s => s.toUpperCase(),
    lower: s => s.toLowerCase()
  };
  C.atoi = s => {
    const m = /^\s*[+-]?\d+/.exec(C.cstr(s));
    return m ? parseInt(m[0], 10) : 0;
  };
  C.atof = s => {
    const m = /^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(C.cstr(s));
    return m ? parseFloat(m[0]) : 0;
  };

  class CMap {
    constructor(ord) {
      this.m = new Map();
      this.ord = ord;
      this.__noCopia = false;
    }
    claves() {
      const k = Array.from(this.m.keys());
      if (this.ord) k.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      return k;
    }
  }
  C.CMap = CMap;
  class CSet {
    constructor(ord) {
      this.s = new Set();
      this.ord = ord;
    }
    lista() {
      const k = Array.from(this.s);
      if (this.ord) k.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      return k;
    }
  }
  C.CSet = CSet;
  C.mapa = (ord, pares) => {
    const m = new CMap(ord);
    (pares || []).forEach(([k, v]) => {
      if (!m.m.has(k)) m.m.set(k, v);
    });
    return m;
  };
  C.conj = (ord, l) => {
    const s = new CSet(ord);
    (l || []).forEach(x => s.s.add(x));
    return s;
  };
  C.mget = (m, k, def) => {
    if (!m.m.has(k)) m.m.set(k, typeof def === 'function' ? def() : def);
    return m.m.get(k);
  };
  C.mat = (m, k) => {
    if (!m.m.has(k)) throw L('out_of_range', 'map::at');
    return m.m.get(k);
  };
  C.MFIN = { __fin: true };
  const par = (m, k) => {
    const o = { first: k };
    Object.defineProperty(o, 'second', { get: () => m.m.get(k), set: v => m.m.set(k, v), enumerable: true });
    return o;
  };
  C.mfind = (m, k) => (m.m.has(k) ? par(m, k) : C.MFIN);
  C.mpares = m => m.claves().map(k => par(m, k));
  C.mbegin = m => {
    const k = m.claves();
    return k.length ? par(m, k[0]) : C.MFIN;
  };
  C.mlast = m => {
    const k = m.claves();
    return k.length ? par(m, k[k.length - 1]) : C.MFIN;
  };
  C.vat = (v, i) => {
    if (!(i >= 0 && i < v.length)) throw L('out_of_range', 'vector::_M_range_check: __n (which is ' + i + ') >= this->size() (which is ' + v.length + ')');
    return v[i];
  };
  C.vback = v => {
    if (!v.length) throw segv('back() en un vector vacío');
    return v[v.length - 1];
  };
  C.vfront = v => {
    if (!v.length) throw segv('front() en un vector vacío');
    return v[0];
  };
  C.vpop = v => {
    if (!v.length) throw segv('pop_back() en un vector vacío');
    v.pop();
  };
  C.vinsert = (v, it, x) => {
    v.splice(it.i, 0, x);
    return it;
  };
  C.verase = (v, it, fin) => {
    if (fin) v.splice(it.i, fin.i - it.i);
    else v.splice(it.i, 1);
    return it;
  };
  const cmpDef = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  C.sort = (a, b, comp) => {
    const sub = a.a.slice(a.i, b.i);
    sub.sort(comp ? (x, y) => (comp(x, y) ? -1 : comp(y, x) ? 1 : 0) : cmpDef);
    for (let k = 0; k < sub.length; k++) a.a[a.i + k] = sub[k];
  };
  C.reverse = (a, b) => {
    const sub = a.a.slice(a.i, b.i).reverse();
    for (let k = 0; k < sub.length; k++) a.a[a.i + k] = sub[k];
  };
  C.find = (a, b, x) => {
    for (let k = a.i; k < b.i; k++) if (a.a[k] === x) return new P(a.a, k);
    return b;
  };
  C.findIf = (a, b, f) => {
    for (let k = a.i; k < b.i; k++) if (f(a.a[k])) return new P(a.a, k);
    return b;
  };
  C.count = (a, b, x) => {
    let n = 0;
    for (let k = a.i; k < b.i; k++) if (a.a[k] === x) n++;
    return n;
  };
  C.countIf = (a, b, f) => {
    let n = 0;
    for (let k = a.i; k < b.i; k++) if (f(a.a[k])) n++;
    return n;
  };
  C.accumulate = (a, b, ini, f) => {
    let r = ini;
    for (let k = a.i; k < b.i; k++) r = f ? f(r, a.a[k]) : r + a.a[k];
    return r;
  };
  C.maxEl = (a, b, menor) => {
    if (a.i >= b.i) return b;
    let m = a.i;
    for (let k = a.i + 1; k < b.i; k++) if (a.a[m] < a.a[k]) m = k;
    return new P(a.a, m);
  };
  C.minEl = (a, b) => {
    if (a.i >= b.i) return b;
    let m = a.i;
    for (let k = a.i + 1; k < b.i; k++) if (a.a[k] < a.a[m]) m = k;
    return new P(a.a, m);
  };
  C.pila = () => [];
  C.top = s => {
    if (!s.length) throw segv('top() en una pila vacía');
    return s[s.length - 1];
  };

  const csDbl = v => {
    if (v !== v) return 'NaN';
    if (v === Infinity) return '∞';
    if (v === -Infinity) return '-∞';
    if (Object.is(v, -0)) return '-0';
    const a = Math.abs(v);
    if (a !== 0 && (a >= 1e15 || a < 1e-4)) {
      let s = v.toExponential();
      const [m, e] = s.split('e');
      return m + 'E' + (e[0] === '-' ? '-' : '+') + e.replace(/^[+-]/, '').padStart(2, '0');
    }
    return String(v);
  };
  C.csDbl = csDbl;
  C.cs = (v, t) => {
    if (v === null || v === undefined) return '';
    switch (t) {
      case 'int':
      case 'long':
        return String(v);
      case 'double':
        return csDbl(v);
      case 'char':
        return String.fromCharCode(v);
      case 'bool':
        return v ? 'True' : 'False';
      case 'string':
        return v;
    }
    if (t && t.startsWith('enum:')) {
      const E = C.enums[t.slice(5)];
      return E && E[v] !== undefined ? E[v] : String(v);
    }
    return C.csObj(v, t);
  };
  C.enums = {};
  C.csObj = (v, t) => {
    if (v === null || v === undefined) return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'boolean') return v ? 'True' : 'False';
    if (typeof v === 'number') return Number.isInteger(v) && !(t === 'double') ? String(v) : csDbl(v);
    if (v.m_ToString_0) return C.cs(v.m_ToString_0(), 'string');
    if (Array.isArray(v)) {
      const el = /^(?:list|arr)<(.*)>$/.exec(t || '');
      const nm = el ? ({ int: 'System.Int32', string: 'System.String', double: 'System.Double', bool: 'System.Boolean', char: 'System.Char' }[el[1]] || el[1]) : 'System.Object';
      return t && t.startsWith('arr<') ? nm + '[]' : 'System.Collections.Generic.List`1[' + nm + ']';
    }
    if (v instanceof Map) return 'System.Collections.Generic.Dictionary`2[System.String,System.Int32]';
    if (v.__anon) return '{ ' + Object.keys(v).filter(k => k !== '__anon').map(k => k + ' = ' + C.csObj(v[k])).join(', ') + ' }';
    if (v.__kv) return '[' + C.csObj(v.f_Key) + ', ' + C.csObj(v.f_Value) + ']';
    if (v.constructor && v.constructor.__nombre) return v instanceof X.Exception ? 'System.' + nombreCs(v) + ': ' + v.f_Message : v.constructor.__nombre;
    if (v instanceof SB) return v.s;
    return String(v);
  };
  const agrupar = (s, d) => {
    const [e, f] = s.split('.');
    return e.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f !== undefined ? '.' + f : '');
  };
  C.fmt = (v, t, f, ancho) => {
    let s;
    if (f && typeof v === 'number') {
      const m = /^([A-Za-z])(\d*)$/.exec(f);
      if (m) {
        const d = m[2] === '' ? null : Number(m[2]);
        switch (m[1].toUpperCase()) {
          case 'F':
            s = v.toFixed(d === null ? 2 : d);
            break;
          case 'N':
            s = agrupar(v.toFixed(d === null ? 2 : d));
            break;
          case 'D':
            s = (v < 0 ? '-' : '') + String(Math.abs(Math.trunc(v))).padStart(d || 0, '0');
            break;
          case 'C':
            s = (v < 0 ? '-$' : '$') + agrupar(Math.abs(v).toFixed(d === null ? 2 : d));
            break;
          case 'P':
            s = agrupar((v * 100).toFixed(d === null ? 2 : d)) + ' %';
            break;
          case 'X':
            s = (Math.trunc(v) >>> 0).toString(16).toUpperCase().padStart(d || 0, '0');
            if (m[1] === 'x') s = s.toLowerCase();
            break;
          case 'E':
            s = v.toExponential(d === null ? 6 : d).replace(/e([+-])(\d+)$/, (x, sg, e) => 'E' + sg + e.padStart(3, '0'));
            break;
          case 'G':
            s = C.cs(v, t);
            break;
          default:
            s = C.cs(v, t);
        }
      } else if (/^[0#,.]+$/.test(f)) {
        const dec = (f.split('.')[1] || '');
        const min = (dec.match(/0/g) || []).length;
        const max = dec.length;
        s = v.toFixed(max);
        if (max > min) s = s.replace(new RegExp('0{1,' + (max - min) + '}$'), '').replace(/\.$/, '');
        if (f.indexOf(',') >= 0) s = agrupar(s);
      } else s = C.cs(v, t);
    } else s = C.cs(v, t);
    if (ancho) s = ancho < 0 ? s.padEnd(-ancho) : s.padStart(ancho);
    return s;
  };
  C.format = (f, args) => String(f).replace(/\{\{|\}\}|\{(\d+)(?:,(-?\d+))?(?::([^}]+))?\}/g, (m, i, a, fm) => {
    if (m === '{{') return '{';
    if (m === '}}') return '}';
    const x = args[Number(i)];
    if (!x) throw L('FormatException', 'Index (zero based) must be greater than or equal to zero and less than the size of the argument list.');
    return C.fmt(x[0], x[1], fm, a ? Number(a) : 0);
  });
  C.parseInt = s => {
    if (s == null) throw L('ArgumentNullException', "Value cannot be null. (Parameter 's')");
    if (!/^\s*[+-]?\d+\s*$/.test(s)) throw L('FormatException', "The input string '" + s + "' was not in a correct format.");
    const v = parseInt(s, 10);
    if (Math.abs(v) > 2147483647) throw L('OverflowException', 'Value was either too large or too small for an Int32.');
    return v;
  };
  C.parseDbl = s => {
    if (s == null) throw L('ArgumentNullException', "Value cannot be null. (Parameter 's')");
    if (!/^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?\s*$/.test(s)) throw L('FormatException', "The input string '" + s + "' was not in a correct format.");
    return parseFloat(s);
  };
  C.parseBool = s => {
    if (/^\s*true\s*$/i.test(s)) return true;
    if (/^\s*false\s*$/i.test(s)) return false;
    throw L('FormatException', "String '" + s + "' was not recognized as a valid Boolean.");
  };
  C.tryParse = (f, s, p, def) => {
    try {
      C.sdr(p, f(s));
      return true;
    } catch (e) {
      C.sdr(p, def);
      return false;
    }
  };
  C.roundCs = (v, d) => {
    const k = Math.pow(10, d || 0);
    const x = v * k;
    let r = Math.round(x);
    if (Math.abs(x % 1) === 0.5) r = 2 * Math.round(x / 2);
    return r / k;
  };
  C.readLine = () => leerLinea();
  C.wl = s => C.escribir(s + '\n');
  C.w = s => C.escribir(s);
  C.lget = (l, i) => {
    if (!(i >= 0 && i < l.length)) throw L('ArgumentOutOfRangeException', 'Index was out of range. Must be non-negative and less than the size of the collection. (Parameter \'index\')');
    return l[i];
  };
  C.lset = (l, i, v) => {
    if (!(i >= 0 && i < l.length)) throw L('ArgumentOutOfRangeException', 'Index was out of range. Must be non-negative and less than the size of the collection. (Parameter \'index\')');
    return (l[i] = v);
  };
  C.dget = (d, k) => {
    if (k == null) throw L('ArgumentNullException', "Value cannot be null. (Parameter 'key')");
    if (!d.has(k)) throw L('KeyNotFoundException', "The given key '" + C.csObj(k) + "' was not present in the dictionary.");
    return d.get(k);
  };
  C.dadd = (d, k, v) => {
    if (d.has(k)) throw L('ArgumentException', 'An item with the same key has already been added. Key: ' + C.csObj(k));
    d.set(k, v);
  };
  C.kv = (k, v) => ({ f_Key: k, f_Value: v, __kv: true });
  C.dpares = d => Array.from(d.entries()).map(([k, v]) => C.kv(k, v));
  C.primero = (l, f) => {
    for (const x of l) if (!f || f(x)) return x;
    throw L('InvalidOperationException', f ? 'Sequence contains no matching element' : 'Sequence contains no elements');
  };
  C.ultimo = (l, f) => {
    for (let i = l.length - 1; i >= 0; i--) if (!f || f(l[i])) return l[i];
    throw L('InvalidOperationException', 'Sequence contains no elements');
  };
  C.maxL = (l, f) => {
    if (!l.length) throw L('InvalidOperationException', 'Sequence contains no elements');
    return Math.max(...l.map(f || (x => x)));
  };
  C.minL = (l, f) => {
    if (!l.length) throw L('InvalidOperationException', 'Sequence contains no elements');
    return Math.min(...l.map(f || (x => x)));
  };
  C.avg = (l, f) => {
    if (!l.length) throw L('InvalidOperationException', 'Sequence contains no elements');
    return l.map(f || (x => x)).reduce((a, b) => a + b, 0) / l.length;
  };
  C.ordenar = (l, f, desc) => {
    const r = l.slice();
    r.sort((a, b) => {
      const x = f(a);
      const y = f(b);
      const c = x < y ? -1 : x > y ? 1 : 0;
      return desc ? -c : c;
    });
    return r;
  };
  C.substring = (s, a, n) => {
    if (a < 0 || a > s.length || (n !== undefined && (n < 0 || a + n > s.length))) throw L('ArgumentOutOfRangeException', n === undefined ? "startIndex cannot be larger than length of string. (Parameter 'startIndex')" : "Index and length must refer to a location within the string. (Parameter 'length')");
    return n === undefined ? s.slice(a) : s.substr(a, n);
  };
  C.split = (s, seps, quitarVacios) => {
    const ps = seps.length ? seps : [' '];
    const re = new RegExp(ps.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'));
    let r = s.split(re);
    if (quitarVacios) r = r.filter(x => x !== '');
    return r;
  };
  class SB {
    constructor(s) {
      this.s = s || '';
      this.__noCopia = true;
    }
    m_ToString_0() { return this.s; }
  }
  C.SB = SB;
  class Rnd {
    constructor(sem) {
      this.s = sem === undefined ? Math.floor(Math.random() * 2147483647) : sem || 1;
    }
    sig() {
      this.s = (this.s * 1103515245 + 12345) % 2147483648;
      return this.s / 2147483648;
    }
  }
  C.Rnd = Rnd;
  let semilla = 1;
  C.rand = () => {
    semilla = (semilla * 1103515245 + 12345) % 2147483648;
    return Math.floor(semilla / 65536) % 32768;
  };
  C.srand = s => {
    semilla = s >>> 0;
  };
  C.time = () => 1767225600;

  const FSX = n => (C.lang === 'cs' ? L(n.startsWith('dir') ? 'DirectoryNotFoundException' : 'FileNotFoundException', n.startsWith('dir') ? "Could not find a part of the path '/app/" + n.slice(4) + "'." : "Could not find file '/app/" + n + "'.") : null);
  C.File = {
    WriteAllText: (p, s) => {
      const r = ruta(p);
      if (!FS.carpetas.has(padre(r))) throw FSX('dir:' + r);
      FS.archivos.set(r, String(s));
    },
    AppendAllText: (p, s) => {
      const r = ruta(p);
      if (!FS.carpetas.has(padre(r))) throw FSX('dir:' + r);
      FS.archivos.set(r, (FS.archivos.get(r) || '') + s);
    },
    ReadAllText: p => {
      const r = ruta(p);
      if (!FS.archivos.has(r)) throw FSX(r);
      return FS.archivos.get(r);
    },
    ReadAllLines: p => {
      const t = C.File.ReadAllText(p);
      const l = t.split(/\r?\n/);
      if (l.length && l[l.length - 1] === '') l.pop();
      return l;
    },
    WriteAllLines: (p, l) => C.File.WriteAllText(p, l.map(x => x + '\n').join('')),
    AppendAllLines: (p, l) => C.File.AppendAllText(p, l.map(x => x + '\n').join('')),
    Exists: p => FS.archivos.has(ruta(p)),
    Delete: p => {
      FS.archivos.delete(ruta(p));
    },
    Copy: (a, b, sobre) => {
      const r = ruta(a);
      if (!FS.archivos.has(r)) throw FSX(r);
      if (FS.archivos.has(ruta(b)) && !sobre) throw L('IOException', "The file '/app/" + ruta(b) + "' already exists.");
      FS.archivos.set(ruta(b), FS.archivos.get(r));
    },
    Move: (a, b) => {
      const r = ruta(a);
      if (!FS.archivos.has(r)) throw FSX(r);
      FS.archivos.set(ruta(b), FS.archivos.get(r));
      FS.archivos.delete(r);
    }
  };
  C.Directory = {
    CreateDirectory: p => mkdirs(ruta(p)),
    Exists: p => FS.carpetas.has(ruta(p)),
    GetFiles: (p, patron) => {
      const r = ruta(p);
      if (!FS.carpetas.has(r)) throw FSX('dir:' + r);
      let l = hijos(r).filter(k => FS.archivos.has(k));
      if (patron && patron !== '*' && patron !== '*.*') {
        const re = new RegExp('^' + patron.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
        l = l.filter(k => re.test(k.split('/').pop()));
      }
      return l;
    },
    GetDirectories: p => {
      const r = ruta(p);
      if (!FS.carpetas.has(r)) throw FSX('dir:' + r);
      return hijos(r).filter(k => FS.carpetas.has(k));
    },
    Delete: (p, rec) => {
      const r = ruta(p);
      if (!FS.carpetas.has(r)) throw FSX('dir:' + r);
      if (hijos(r).length && !rec) throw L('IOException', "Directory not empty : '/app/" + r + "'");
      Array.from(FS.archivos.keys()).forEach(k => {
        if (k.startsWith(r + '/')) FS.archivos.delete(k);
      });
      Array.from(FS.carpetas).forEach(k => {
        if (k === r || k.startsWith(r + '/')) FS.carpetas.delete(k);
      });
    },
    GetCurrentDirectory: () => '/app'
  };
  C.Path = {
    Combine: (...a) => a.filter(x => x !== '').join('/').replace(/\/+/g, '/'),
    GetFileName: p => String(p).split('/').pop(),
    GetFileNameWithoutExtension: p => String(p).split('/').pop().replace(/\.[^.]*$/, ''),
    GetExtension: p => {
      const m = /\.[^./]*$/.exec(String(p).split('/').pop());
      return m ? m[0] : '';
    },
    GetDirectoryName: p => padre(String(p)),
    Join: (...a) => a.join('/')
  };
  C.fsx = {
    exists: p => C.existe(p),
    create_directory: p => {
      const r = ruta(p);
      if (FS.carpetas.has(r)) return false;
      if (!FS.carpetas.has(padre(r))) throw new Duro("terminate called after throwing an instance of 'std::filesystem::__cxx11::filesystem_error'\n  what():  filesystem error: cannot create directory: No such file or directory [" + r + ']', 'filesystem_error');
      FS.carpetas.add(r);
      return true;
    },
    create_directories: p => {
      const r = ruta(p);
      const ya = FS.carpetas.has(r);
      mkdirs(r);
      return !ya;
    },
    is_directory: p => FS.carpetas.has(ruta(p)),
    is_regular_file: p => FS.archivos.has(ruta(p)),
    remove: p => {
      const r = ruta(p);
      if (FS.archivos.has(r)) {
        FS.archivos.delete(r);
        return true;
      }
      if (FS.carpetas.has(r) && !hijos(r).length) {
        FS.carpetas.delete(r);
        return true;
      }
      return false;
    },
    remove_all: p => {
      const r = ruta(p);
      let n = 0;
      Array.from(FS.archivos.keys()).forEach(k => {
        if (k === r || k.startsWith(r + '/')) {
          FS.archivos.delete(k);
          n++;
        }
      });
      Array.from(FS.carpetas).forEach(k => {
        if (k === r || k.startsWith(r + '/')) {
          FS.carpetas.delete(k);
          n++;
        }
      });
      return n;
    },
    file_size: p => (FS.archivos.get(ruta(p)) || '').length,
    rename: (a, b) => C.rename(a, b),
    copy_file: (a, b) => {
      FS.archivos.set(ruta(b), FS.archivos.get(ruta(a)) || '');
      return true;
    },
    lista: p => {
      const r = ruta(p);
      if (!FS.carpetas.has(r)) throw new Duro("terminate called after throwing an instance of 'std::filesystem::__cxx11::filesystem_error'\n  what():  filesystem error: directory iterator cannot open directory: No such file or directory [" + r + ']', 'filesystem_error');
      return hijos(r).map(k => new Ent(k));
    }
  };
  class Ruta {
    constructor(s) {
      this.s = String(s);
      this.__noCopia = true;
    }
    m_string_0() { return this.s; }
    m_filename_0() { return new Ruta(this.s.split('/').pop()); }
    m_extension_0() {
      const m = /\.[^./]*$/.exec(this.s.split('/').pop());
      return new Ruta(m ? m[0] : '');
    }
    m_stem_0() { return new Ruta(this.s.split('/').pop().replace(/\.[^.]*$/, '')); }
    m_parent_path_0() { return new Ruta(padre(this.s)); }
    toString() { return '"' + this.s + '"'; }
  }
  C.Ruta = Ruta;
  class Ent {
    constructor(k) {
      this.k = k;
      this.__noCopia = true;
    }
    m_path_0() { return new Ruta(this.k); }
    m_is_directory_0() { return FS.carpetas.has(this.k); }
    m_is_regular_file_0() { return FS.archivos.has(this.k); }
    m_file_size_0() { return (FS.archivos.get(this.k) || '').length; }
  }

  const web = { rutas: [], app: null };
  C.web = web;
  C.respuestas = [];
  class WebApp {
    constructor() {
      this.__noCopia = true;
      this.rutas = [];
    }
    m_Build_0() { return this; }
    map(m, r, f) {
      this.rutas.push({ m, r, f });
    }
    m_Run_0() {
      C.escribir('info: Now listening on: http://localhost:5000\n');
      (sim.peticiones || []).forEach(p => {
        const r = C.atender(this, p.metodo || 'GET', p.ruta || '/', p.cuerpo || '');
        C.escribir('🌐 ' + (p.metodo || 'GET') + ' ' + (p.ruta || '/') + ' → ' + r.status + ': ' + r.body + '\n');
      });
    }
  }
  C.WebApp = WebApp;
  const aJson = v => {
    if (v === null || v === undefined) return null;
    if (Array.isArray(v)) return v.map(aJson);
    if (v instanceof Map) {
      const o = {};
      v.forEach((x, k) => {
        o[String(k)] = aJson(x);
      });
      return o;
    }
    if (typeof v === 'object') {
      const o = {};
      if (v.__anon) Object.keys(v).filter(k => k !== '__anon').forEach(k => {
        o[k[0].toLowerCase() + k.slice(1)] = aJson(v[k]);
      });
      else {
        let p = v;
        const ks = [];
        while (p && p !== Object.prototype) {
          Object.getOwnPropertyNames(p).forEach(k => {
            if (k.startsWith('f_') && ks.indexOf(k) < 0) ks.push(k);
          });
          p = Object.getPrototypeOf(p);
        }
        ks.forEach(k => {
          const n = k.slice(2);
          o[n[0].toLowerCase() + n.slice(1)] = aJson(v[k]);
        });
      }
      return o;
    }
    return v;
  };
  C.json = v => JSON.stringify(aJson(v));
  class Resultado {
    constructor(status, body, tipo) {
      this.status = status;
      this.body = body;
      this.tipo = tipo;
      this.__noCopia = true;
    }
  }
  C.Results = {
    Ok: v => new Resultado(200, v === undefined ? '' : typeof v === 'string' ? v : C.json(v)),
    NotFound: v => new Resultado(404, v === undefined ? '' : typeof v === 'string' ? v : C.json(v)),
    BadRequest: v => new Resultado(400, v === undefined ? '' : typeof v === 'string' ? v : C.json(v)),
    Created: (u, v) => new Resultado(201, v === undefined ? '' : typeof v === 'string' ? v : C.json(v)),
    Json: v => new Resultado(200, C.json(v)),
    Text: v => new Resultado(200, String(v)),
    Unauthorized: () => new Resultado(401, ''),
    NoContent: () => new Resultado(204, '')
  };
  C.atender = (app, metodo, camino, cuerpo) => {
    const q = camino.indexOf('?');
    const path = q >= 0 ? camino.slice(0, q) : camino;
    const query = {};
    if (q >= 0) camino.slice(q + 1).split('&').forEach(x => {
      const [k, v] = x.split('=');
      query[decodeURIComponent(k)] = decodeURIComponent(v || '');
    });
    for (const rt of app.rutas) {
      if (rt.m !== metodo) continue;
      const nombres = [];
      const re = new RegExp('^' + rt.r.replace(/\{(\w+)(?::\w+)?\}/g, (m, n) => {
        nombres.push(n);
        return '([^/]+)';
      }) + '/?$');
      const m = re.exec(path);
      if (!m) continue;
      const params = {};
      nombres.forEach((n, i) => {
        params[n.toLowerCase()] = decodeURIComponent(m[i + 1]);
      });
      Object.keys(query).forEach(k => {
        if (!(k.toLowerCase() in params)) params[k.toLowerCase()] = query[k];
      });
      let r;
      try {
        r = rt.f({ params, cuerpo });
      } catch (e) {
        if (e && e.__400) {
          const out = { status: 400, body: '' };
          C.respuestas.push(Object.assign({ metodo, camino }, out));
          return out;
        }
        throw e;
      }
      let out;
      if (r instanceof Resultado) out = { status: r.status, body: r.body };
      else if (typeof r === 'string') out = { status: 200, body: r };
      else if (r === undefined) out = { status: 200, body: '' };
      else if (typeof r === 'number' || typeof r === 'boolean') out = { status: 200, body: String(r) };
      else out = { status: 200, body: C.json(r) };
      C.respuestas.push(Object.assign({ metodo, camino }, out));
      return out;
    }
    const out = { status: 404, body: '' };
    C.respuestas.push(Object.assign({ metodo, camino }, out));
    return out;
  };
  C.aObj = (K, o, campos) => {
    const x = new K();
    campos.forEach(c => {
      x['f_' + c] = null;
    });
    if (o && typeof o === 'object') Object.keys(o).forEach(k => {
      const c = campos.find(z => z.toLowerCase() === k.toLowerCase());
      if (c) x['f_' + c] = o[k];
    });
    return x;
  };
  C.param = (ctx, n, t) => {
    const v = ctx.params[n.toLowerCase()];
    if (v === undefined) {
      if (t === 'body') {
        try {
          return JSON.parse(ctx.cuerpo || 'null');
        } catch (e) {
          throw Object.assign(new Error('400'), { __400: true });
        }
      }
      return t === 'int' || t === 'double' ? 0 : null;
    }
    if (t === 'int') {
      if (!/^-?\d+$/.test(v)) throw Object.assign(new Error('400'), { __400: true });
      return parseInt(v, 10);
    }
    if (t === 'double') return parseFloat(v);
    if (t === 'bool') return v === 'true';
    return v;
  };

  let sim = {};
  C.iniciar = (lang, cfg) => {
    C.lang = lang;
    C.ln = 0;
    linea = '';
    cfg = cfg || {};
    sim = cfg.sim || {};
    entradas = (cfg.entradas || []).slice();
    semilla = 1;
    C.respuestas.length = 0;
    C.enums = {};
    FS.archivos.clear();
    FS.carpetas = new Set(['']);
    Object.entries(cfg.archivos || {}).forEach(([k, v]) => {
      const r = ruta(k);
      if (/\/$/.test(k) || v === null) mkdirs(r);
      else {
        mkdirs(padre(r));
        FS.archivos.set(r, v);
      }
    });
    C.cout = new Flujo('cout');
    C.cerr = new Flujo('cerr');
    C.cin = new Flujo('cin');
  };
  C.correr = f => {
    let codigo = 0;
    try {
      codigo = f();
    } catch (e) {
      if (e && e.__salir) throw e;
      const r = C.reporte(e);
      if (r.texto) {
        const x = new Error(r.msg);
        x.__texto = r.texto;
        x.__linea = r.linea;
        x.name = r.tipo;
        throw x;
      }
      throw e;
    } finally {
      C.fin();
    }
    if (C.lang !== 'cs' && typeof codigo === 'number' && codigo !== 0) C.escribir('');
    return codigo;
  };
  C.salir = c => {
    const e = new Error('exit');
    e.__salir = true;
    e.codigo = c;
    throw e;
  };
  return C;
})();
if (typeof self !== 'undefined') self.__C = __C;
