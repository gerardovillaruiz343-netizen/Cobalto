const __U = (() => {
  const U = { ln: 0, salida: null, callar: false };
  const enc = s => {
    const b = new TextEncoder().encode(String(s));
    let r = '';
    for (let i = 0; i < b.length; i++) r += String.fromCharCode(b[i]);
    return r;
  };
  const dec = s => {
    s = String(s);
    if (!/[\x80-\xff]/.test(s)) return s;
    const b = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255;
    return new TextDecoder().decode(b);
  };
  U.enc = enc;
  U.dec = dec;
  class LT {
    constructor() {
      this.h = new Map();
      this.n = 0;
      this.mt = null;
      this.frozen = false;
    }
    get(k) {
      if (k === 0) k = 0;
      return this.h.get(k);
    }
    set(k, v) {
      if (k === undefined || k === null) throw err('table index is nil');
      if (typeof k === 'number') {
        if (isNaN(k)) throw err('table index is NaN');
        if (k === 0) k = 0;
      }
      if (v === undefined || v === null) {
        if (this.h.has(k)) {
          this.h.delete(k);
          if (typeof k === 'number' && Number.isInteger(k) && k >= 1 && k <= this.n) this.n = k - 1;
        }
        return;
      }
      this.h.set(k, v);
      if (k === this.n + 1) {
        let m = this.n + 1;
        while (this.h.has(m + 1)) m++;
        this.n = m;
      }
    }
    lista() {
      const r = [];
      for (let i = 1; i <= this.n; i++) r.push(this.h.get(i));
      return r;
    }
    claves() {
      const r = [];
      for (let i = 1; i <= this.n; i++) r.push(i);
      for (const k of this.h.keys()) if (!(typeof k === 'number' && Number.isInteger(k) && k >= 1 && k <= this.n)) r.push(k);
      return r;
    }
  }
  U.LT = LT;
  class MR {
    constructor(v) { this.v = v; }
  }
  class LErr extends Error {
    constructor(v) {
      super(typeof v === 'string' ? dec(v) : 'error');
      this.v = v;
      this.__lerr = true;
    }
    get __texto() { return dec(tostr(this.v)); }
  }
  class Fin extends Error {
    constructor() {
      super('fin');
      this.__fin = true;
    }
  }
  U.LErr = LErr;
  const pref = () => 'ServerScriptService.Script:' + U.ln + ': ';
  const err = m => new LErr(pref() + m);
  U.err = err;
  U.T = v => v !== undefined && v !== null && v !== false;
  const T = U.T;
  U.mr = a => (a.length === 1 ? a[0] : new MR(a));
  U.uno = x => (x instanceof MR ? x.v[0] : x);
  U.todos = x => (x instanceof MR ? x.v : [x]);
  const todos = U.todos;
  U.fn = (g, n) => {
    g.__gen = true;
    g.__nombre = n;
    return g;
  };
  const fn = U.fn;
  const ids = new WeakMap();
  let nid = 0;
  const hex = o => {
    if (!ids.has(o)) ids.set(o, 0x7f3a0000 + ++nid * 0x58);
    return '0x' + ids.get(o).toString(16).padStart(16, '0');
  };
  const fmtNum = v => {
    if (v !== v) return 'nan';
    if (v === Infinity) return 'inf';
    if (v === -Infinity) return '-inf';
    if (Object.is(v, -0)) return '-0';
    const a = Math.abs(v);
    if (a >= 1e16 || (a < 1e-5 && a !== 0)) {
      let s = v.toExponential();
      s = s.replace(/e([+-])(\d)$/, 'e$10$2');
      return s;
    }
    return String(v);
  };
  U.fmtNum = fmtNum;
  const tipo = v => {
    if (v === undefined || v === null) return 'nil';
    const t = typeof v;
    if (t === 'boolean') return 'boolean';
    if (t === 'number') return 'number';
    if (t === 'string') return 'string';
    if (t === 'function') return 'function';
    if (v instanceof LT) return 'table';
    if (v instanceof Co) return 'thread';
    return 'userdata';
  };
  const tipoR = v => {
    const t = tipo(v);
    if (t !== 'userdata') return t;
    return v.__tipo || 'userdata';
  };
  const meta = (o, k) => (o instanceof LT && o.mt ? o.mt.get(k) : undefined);
  function tostr(v) {
    if (v === undefined || v === null) return 'nil';
    const t = typeof v;
    if (t === 'string') return v;
    if (t === 'number') return fmtNum(v);
    if (t === 'boolean') return String(v);
    if (t === 'function') return (v.__nombre && v.__builtin ? 'function: builtin: ' : 'function: ') + hex(v);
    if (v instanceof LT) {
      const f = meta(v, '__tostring');
      if (f !== undefined) return tostr(sync(f, [v]));
      const nm = meta(v, '__name');
      return (typeof nm === 'string' ? nm : 'table') + ': ' + hex(v);
    }
    if (v instanceof Co) return 'thread: ' + hex(v);
    if (v.__str) return v.__str();
    return 'userdata: ' + hex(v);
  }
  U.tostr = tostr;
  const aNum = s => {
    if (typeof s === 'number') return s;
    if (typeof s !== 'string') return undefined;
    const x = s.trim();
    if (!x) return undefined;
    if (/^[+-]?0[xX][0-9a-fA-F]+$/.test(x)) return parseInt(x, 16);
    if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(x)) return Number(x);
    if (/^[+-]?(inf|nan)$/i.test(x)) return undefined;
    return undefined;
  };
  const NOMBRES = { sum: 'add', res: 'sub', mul: 'mul', div: 'div', idiv: 'idiv', mod: 'mod', pot: 'pow', neg: 'unm' };
  const arit = (op, a, b, f) => {
    if (typeof a === 'number' && typeof b === 'number') return f(a, b);
    const mm = '__' + NOMBRES[op];
    let h = meta(a, mm);
    if (h === undefined) h = meta(b, mm);
    if (h !== undefined) return sync(h, [a, b]);
    if (a && a.__ar) {
      const r = a.__ar(op, b, false);
      if (r !== undefined) return r;
    }
    if (b && b.__ar) {
      const r = b.__ar(op, a, true);
      if (r !== undefined) return r;
    }
    const x = aNum(a);
    const y = aNum(b);
    if (x !== undefined && y !== undefined) return f(x, y);
    const malo = x === undefined ? a : b;
    if (tipo(a) === 'number' || tipo(a) === 'string') throw err('attempt to perform arithmetic (' + NOMBRES[op] + ') on ' + tipoR(a) + ' and ' + tipoR(b));
    throw err('attempt to perform arithmetic (' + NOMBRES[op] + ') on ' + tipoR(malo) + (malo === a ? ' and ' + tipoR(b) : ''));
  };
  U.sum = (a, b) => arit('sum', a, b, (x, y) => x + y);
  U.res = (a, b) => arit('res', a, b, (x, y) => x - y);
  U.mul = (a, b) => arit('mul', a, b, (x, y) => x * y);
  U.div = (a, b) => arit('div', a, b, (x, y) => x / y);
  U.idiv = (a, b) => arit('idiv', a, b, (x, y) => Math.floor(x / y));
  U.mod = (a, b) => arit('mod', a, b, (x, y) => (y === Infinity ? (x >= 0 ? x : y) : y === -Infinity ? (x <= 0 ? x : y) : x - Math.floor(x / y) * y));
  U.pot = (a, b) => arit('pot', a, b, Math.pow);
  U.neg = a => {
    if (typeof a === 'number') return -a;
    const h = meta(a, '__unm');
    if (h !== undefined) return sync(h, [a]);
    if (a && a.__ar) return a.__ar('neg');
    const x = aNum(a);
    if (x !== undefined) return -x;
    throw err('attempt to perform arithmetic (unm) on ' + tipoR(a));
  };
  U.cat = (a, b) => {
    const ta = typeof a;
    const tb = typeof b;
    if ((ta === 'string' || ta === 'number') && (tb === 'string' || tb === 'number')) return (ta === 'number' ? fmtNum(a) : a) + (tb === 'number' ? fmtNum(b) : b);
    let h = meta(a, '__concat');
    if (h === undefined) h = meta(b, '__concat');
    if (h !== undefined) return sync(h, [a, b]);
    throw err('attempt to concatenate ' + tipoR(a) + ' with ' + tipoR(b));
  };
  U.interp = p => p.map(x => tostr(x)).join('');
  const eq = (a, b) => {
    if (a === b) return true;
    if ((a === undefined || a === null) && (b === undefined || b === null)) return true;
    if (a && b && a.__eq && typeof a === 'object' && typeof b === 'object' && a.__tipo === b.__tipo) return a.__eq(b);
    if (a instanceof LT && b instanceof LT) {
      const h = meta(a, '__eq') || meta(b, '__eq');
      if (h !== undefined) return T(sync(h, [a, b]));
    }
    return false;
  };
  U.eq = eq;
  U.ne = (a, b) => !eq(a, b);
  const comp = (op, a, b) => {
    if (typeof a === 'number' && typeof b === 'number') return op === '<' ? a < b : a <= b;
    if (typeof a === 'string' && typeof b === 'string') return op === '<' ? a < b : a <= b;
    const h = meta(a, op === '<' ? '__lt' : '__le') || meta(b, op === '<' ? '__lt' : '__le');
    if (h !== undefined) return T(sync(h, [a, b]));
    throw err('attempt to compare ' + tipoR(a) + ' ' + op + ' ' + tipoR(b));
  };
  U.lt = (a, b) => comp('<', a, b);
  U.le = (a, b) => comp('<=', a, b);
  U.gt = (a, b) => {
    try {
      return comp('<', b, a);
    } catch (e) {
      throw err('attempt to compare ' + tipoR(a) + ' > ' + tipoR(b));
    }
  };
  U.ge = (a, b) => {
    try {
      return comp('<=', b, a);
    } catch (e) {
      throw err('attempt to compare ' + tipoR(a) + ' >= ' + tipoR(b));
    }
  };
  U.len = a => {
    if (typeof a === 'string') return a.length;
    if (a instanceof LT) {
      const h = meta(a, '__len');
      if (h !== undefined) return sync(h, [a]);
      return a.n;
    }
    throw err('attempt to get length of a ' + tipoR(a) + ' value');
  };
  const clave = k => (typeof k === 'string' ? "'" + dec(k) + "'" : tipoR(k));
  const ix = (o, k) => {
    if (o instanceof LT) {
      const v = o.get(k);
      if (v !== undefined) return v;
      if (o.mt) {
        const h = o.mt.get('__index');
        if (h === undefined) return undefined;
        if (typeof h === 'function') return U.uno(sync(h, [o, k]));
        return ix(h, k);
      }
      return undefined;
    }
    if (typeof o === 'string') return STR.get(k);
    if (o !== null && typeof o === 'object' && o.__ix) return o.__ix(k);
    if (o === undefined || o === null) throw err('attempt to index nil with ' + clave(k));
    throw err('attempt to index ' + tipoR(o) + ' with ' + clave(k));
  };
  U.ix = ix;
  const pon = (o, k, v) => {
    if (o instanceof LT) {
      if (o.frozen) throw err('attempt to modify a readonly table');
      if (o.mt && !o.h.has(k)) {
        const h = o.mt.get('__newindex');
        if (h !== undefined) {
          if (typeof h === 'function') sync(h, [o, k, v]);
          else pon(h, k, v);
          return;
        }
      }
      o.set(k, v);
      return;
    }
    if (o !== null && typeof o === 'object' && o.__pon) return o.__pon(k, v);
    if (o === undefined || o === null) throw err('attempt to index nil with ' + clave(k));
    throw err('attempt to index ' + tipoR(o) + ' with ' + clave(k));
  };
  U.pon = pon;
  U.tabla = (arr, kv) => {
    const t = new LT();
    for (let i = 0; i < arr.length; i++) if (arr[i] !== undefined && arr[i] !== null) t.set(i + 1, arr[i]);
    for (const [k, v] of kv) t.set(k, v);
    return t;
  };
  const tabla = U.tabla;
  const deLista = a => tabla(a, []);
  let vueltas = 0;
  U.vuelta = () => {
    if (++vueltas > 3000000) throw err('Script timeout: exhausted allowed execution time');
  };
  U.numFor = (v, cual) => {
    const x = aNum(v);
    if (x === undefined) throw err("invalid 'for' " + cual + " value (number expected, got " + tipoR(v) + ')');
    return x;
  };
  function* call(f, args, nombre) {
    if (typeof f === 'function') {
      if (f.__gen) return yield* f(...args);
      return f(...args);
    }
    const h = meta(f, '__call');
    if (h !== undefined) return yield* call(h, [f].concat(args));
    throw err('attempt to call a ' + tipoR(f) + ' value');
  }
  U.call = call;
  U.mc = function* (o, m, args) {
    if (typeof o === 'string') {
      const f = STR.get(m);
      if (f === undefined) throw err("attempt to call missing method '" + dec(m) + "' of string");
      return yield* call(f, [o].concat(args));
    }
    if (o === undefined || o === null) throw err('attempt to index nil with ' + clave(m));
    const f = ix(o, m);
    if (f === undefined || f === null) throw err("attempt to call missing method '" + dec(m) + "' of " + tipoR(o));
    if (typeof f !== 'function' && !meta(f, '__call')) throw err("attempt to call a " + tipoR(f) + " value");
    return yield* call(f, [o].concat(args));
  };
  function sync(f, args) {
    const g = (function* () { return yield* call(f, args); })();
    let r = g.next();
    while (!r.done) {
      if (r.value && r.value.coyield) throw err('attempt to yield across metamethod/C-call boundary');
      r = g.next(0);
    }
    return r.value;
  }
  U.sync = sync;
  const NEXT = (t, k) => {
    const ks = t.claves();
    let i = k === undefined || k === null ? 0 : ks.indexOf(k) + 1;
    if (k !== undefined && k !== null && i === 0) throw err("invalid key to 'next'");
    for (; i < ks.length; i++) {
      const v = t.get(ks[i]);
      if (v !== undefined) return new MR([ks[i], v]);
    }
    return undefined;
  };
  const IPAIRS = (t, i) => {
    const v = ix(t, i + 1);
    return v === undefined || v === null ? undefined : new MR([i + 1, v]);
  };
  U.iter = vals => {
    let [f, s, c] = vals;
    const deTabla = t => {
      const ks = t.claves();
      let i = 0;
      return {
        next: function* () {
          while (i < ks.length) {
            const k = ks[i++];
            const v = t.get(k);
            if (v !== undefined) return [k, v];
          }
          return null;
        }
      };
    };
    if (f instanceof LT && !meta(f, '__call')) {
      const it = meta(f, '__iter');
      if (it !== undefined) {
        const r = todos(sync(it, [f]));
        return U.iter(r);
      }
      return deTabla(f);
    }
    if (f === NEXT && s instanceof LT) return deTabla(s);
    if (f === IPAIRS) {
      let i = 0;
      return {
        next: function* () {
          const v = s instanceof LT ? s.get(i + 1) : ix(s, i + 1);
          if (v === undefined || v === null) return null;
          i++;
          return [i, v];
        }
      };
    }
    if (typeof f !== 'function' && !meta(f, '__call')) {
      if (f === undefined || f === null) throw err('attempt to iterate over a nil value');
      throw err('attempt to iterate over a ' + tipoR(f) + ' value');
    }
    return {
      next: function* () {
        const r = todos(yield* call(f, [s, c]));
        if (r[0] === undefined || r[0] === null) return null;
        c = r[0];
        return r;
      }
    };
  };

  const pat = (p, ancla) => {
    let r = '';
    let i = 0;
    const CL = { a: 'A-Za-z', d: '0-9', l: 'a-z', s: ' \\t\\n\\r\\f\\v', u: 'A-Z', w: 'A-Za-z0-9', x: '0-9A-Fa-f', p: '!-\\/:-@\\[-`{-~', c: '\\x00-\\x1f\\x7f', g: '!-~' };
    const esc = c => c.replace(/[\\^$.*+?()[\]{}|\/-]/g, '\\$&');
    const clase = (c, dentro) => {
      const lo = c.toLowerCase();
      if (CL[lo]) {
        if (c === lo) return dentro ? CL[lo] : '[' + CL[lo] + ']';
        return dentro ? null : '[^' + CL[lo] + ']';
      }
      return esc(c);
    };
    if (p[0] === '^') {
      r = '^';
      i = 1;
    }
    let caps = 0;
    while (i < p.length) {
      const c = p[i];
      if (c === '%') {
        const n = p[i + 1];
        if (n === undefined) throw err('malformed pattern (ends with \'%\')');
        if (n === 'b') {
          throw err("Cobalto todavía no conoce el patrón %b");
        }
        if (n === 'f') throw err('Cobalto todavía no conoce el patrón %f');
        if (/[1-9]/.test(n)) r += '\\' + n;
        else r += clase(n, false);
        i += 2;
      } else if (c === '[') {
        let j = i + 1;
        let s = '[';
        if (p[j] === '^') {
          s += '^';
          j++;
        }
        let primero = true;
        while (j < p.length && (p[j] !== ']' || primero)) {
          primero = false;
          if (p[j] === '%') {
            const x = clase(p[j + 1], true);
            if (x === null) throw err('Cobalto no conoce clases negadas dentro de [ ]');
            s += x;
            j += 2;
          } else if (p[j + 1] === '-' && p[j + 2] && p[j + 2] !== ']') {
            s += esc(p[j]) + '-' + esc(p[j + 2]);
            j += 3;
          } else {
            s += esc(p[j]);
            j++;
          }
        }
        if (j >= p.length) throw err("malformed pattern (missing ']')");
        r += s + ']';
        i = j + 1;
      } else if (c === '(') {
        if (p[i + 1] === ')') throw err('Cobalto no conoce capturas de posición ()');
        caps++;
        r += '(';
        i++;
      } else if (c === ')') {
        r += ')';
        i++;
      } else if (c === '.') {
        r += '[\\s\\S]';
        i++;
      } else if (c === '$' && i === p.length - 1) {
        r += '$';
        i++;
      } else if ((c === '*' || c === '+' || c === '?' || c === '-') && (r === '' || r === '^' || /[(]$/.test(r))) {
        r += esc(c);
        i++;
      } else if (c === '*' || c === '+' || c === '?') {
        r += c;
        i++;
      } else if (c === '-') {
        r += '*?';
        i++;
      } else {
        r += esc(c);
        i++;
      }
    }
    return { re: r, caps };
  };
  const strArg = (s, n, f) => {
    if (typeof s === 'number') return fmtNum(s);
    if (typeof s !== 'string') throw err("invalid argument #" + n + " to '" + f + "' (string expected, got " + tipoR(s) + ')');
    return s;
  };
  const numArg = (v, n, f, def) => {
    if (v === undefined || v === null) {
      if (def !== undefined) return def;
      throw err("missing argument #" + n + " to '" + f + "' (number expected, got nil)");
    }
    const x = aNum(v);
    if (x === undefined) throw err("invalid argument #" + n + " to '" + f + "' (number expected, got " + tipoR(v) + ')');
    return x;
  };
  const pos = (i, len) => (i >= 0 ? i : Math.max(len + i + 1, 1));
  const sub = (s, i, j) => {
    s = strArg(s, 1, 'sub');
    const L = s.length;
    i = numArg(i, 2, 'sub', 1);
    j = numArg(j, 3, 'sub', -1);
    let a = i < 0 ? Math.max(L + i + 1, 1) : i === 0 ? 1 : i;
    let b = j < 0 ? L + j + 1 : j > L ? L : j;
    return a > b ? '' : s.slice(a - 1, b);
  };
  const fmtG = (v, p, alt) => {
    if (!isFinite(v)) return v !== v ? 'nan' : v > 0 ? 'inf' : '-inf';
    if (p === 0) p = 1;
    if (v === 0) return alt ? (0).toFixed(p - 1) : '0';
    const x = Math.floor(Math.log10(Math.abs(Number(v.toExponential(p - 1)))));
    let s;
    if (p > x && x >= -4) {
      s = v.toFixed(p - 1 - x);
      if (!alt && s.indexOf('.') >= 0) s = s.replace(/\.?0+$/, '');
    } else {
      s = v.toExponential(p - 1);
      let [m, e] = s.split('e');
      if (!alt && m.indexOf('.') >= 0) m = m.replace(/\.?0+$/, '');
      s = m + 'e' + (e[0] === '-' ? '-' : '+') + e.replace(/^[+-]/, '').padStart(2, '0');
    }
    return s;
  };
  U.fmtG = fmtG;
  const format = (f, ...args) => {
    f = strArg(f, 1, 'format');
    let k = 0;
    return f.replace(/%([-+ #0]*)(\d*)(?:\.(\d*))?([diucxXoeEfgGqsa%])/g, (m, fl, an, pr, c) => {
      if (c === '%') return '%';
      const n = k + 2;
      if (k >= args.length) throw err("missing argument #" + n + " to 'format'");
      const v = args[k++];
      let s;
      const p = pr === undefined ? null : Number(pr || 0);
      switch (c) {
        case 'd':
        case 'i':
        case 'u': {
          let x = numArg(v, n, 'format');
          x = Math.trunc(x);
          s = String(Math.abs(x));
          if (p !== null) s = s.padStart(p, '0');
          s = (x < 0 ? '-' : fl.indexOf('+') >= 0 ? '+' : fl.indexOf(' ') >= 0 ? ' ' : '') + s;
          break;
        }
        case 'c':
          s = String.fromCharCode(numArg(v, n, 'format') & 255);
          break;
        case 'x':
        case 'X':
        case 'o': {
          const x = Math.trunc(numArg(v, n, 'format'));
          s = (x >>> 0).toString(c === 'o' ? 8 : 16);
          if (c === 'X') s = s.toUpperCase();
          break;
        }
        case 'e':
        case 'E': {
          const x = numArg(v, n, 'format');
          s = x.toExponential(p === null ? 6 : p).replace(/e([+-])(\d)$/, 'e$10$2');
          if (c === 'E') s = s.toUpperCase();
          if (x >= 0 && fl.indexOf('+') >= 0) s = '+' + s;
          break;
        }
        case 'f': {
          const x = numArg(v, n, 'format');
          s = isFinite(x) ? x.toFixed(p === null ? 6 : p) : fmtNum(x);
          if (x >= 0 && fl.indexOf('+') >= 0) s = '+' + s;
          break;
        }
        case 'g':
        case 'G': {
          const x = numArg(v, n, 'format');
          s = fmtG(x, p === null ? 6 : p, fl.indexOf('#') >= 0);
          if (c === 'G') s = s.toUpperCase();
          break;
        }
        case 'a':
          s = fmtNum(numArg(v, n, 'format'));
          break;
        case 'q':
          s = '"' + strArg(v, n, 'format').replace(/[\\"\n\r\0]/g, x => (x === '\n' ? '\\n' : x === '\r' ? '\\r' : x === '\0' ? '\\0' : '\\' + x)) + '"';
          break;
        case 's':
          s = tostr(v);
          if (p !== null) s = s.slice(0, p);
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
  const buscar = (s, p, ini, plano) => {
    s = strArg(s, 1, 'find');
    p = strArg(p, 2, 'find');
    let i = pos(numArg(ini, 3, 'find', 1), s.length);
    if (i > s.length + 1) return null;
    if (plano || !/[\^$*+?.()[\]%-]/.test(p)) {
      const j = s.indexOf(p, i - 1);
      return j < 0 ? null : { a: j + 1, b: j + p.length, caps: [] };
    }
    const P = pat(p);
    const re = new RegExp(P.re, 'g');
    if (P.re[0] === '^') {
      const re2 = new RegExp(P.re);
      const m = re2.exec(s.slice(i - 1));
      return m ? { a: i, b: i - 1 + m[0].length, caps: m.slice(1), m } : null;
    }
    re.lastIndex = i - 1;
    const m = re.exec(s);
    return m ? { a: m.index + 1, b: m.index + m[0].length, caps: m.slice(1), m } : null;
  };
  const STR = new LT();
  const defs = (t, o) => {
    Object.keys(o).forEach(k => {
      const f = o[k];
      if (typeof f === 'function') {
        f.__nombre = k;
        f.__builtin = true;
      }
      t.set(k, f);
    });
    return t;
  };
  defs(STR, {
    len: s => strArg(s, 1, 'len').length,
    sub,
    upper: s => strArg(s, 1, 'upper').replace(/[a-z]/g, c => c.toUpperCase()),
    lower: s => strArg(s, 1, 'lower').replace(/[A-Z]/g, c => c.toLowerCase()),
    rep: (s, n, sep) => {
      s = strArg(s, 1, 'rep');
      n = Math.floor(numArg(n, 2, 'rep'));
      if (n <= 0) return '';
      if (n > 1e6) throw err("resulting string too large");
      return Array(n).fill(s).join(sep === undefined ? '' : strArg(sep, 3, 'rep'));
    },
    reverse: s => strArg(s, 1, 'reverse').split('').reverse().join(''),
    byte: (s, i, j) => {
      s = strArg(s, 1, 'byte');
      i = pos(numArg(i, 2, 'byte', 1), s.length);
      j = j === undefined ? i : pos(numArg(j, 3, 'byte'), s.length);
      const r = [];
      for (let k = i; k <= Math.min(j, s.length); k++) r.push(s.charCodeAt(k - 1));
      return new MR(r);
    },
    char: (...c) => c.map((x, i) => String.fromCharCode(numArg(x, i + 1, 'char') & 255)).join(''),
    format,
    find: (s, p, ini, plano) => {
      const r = buscar(s, p, ini, T(plano));
      return r ? new MR([r.a, r.b].concat(r.caps)) : undefined;
    },
    match: (s, p, ini) => {
      const r = buscar(s, p, ini, false);
      if (!r) return undefined;
      return r.caps.length ? new MR(r.caps) : String(s).slice(r.a - 1, r.b);
    },
    gmatch: (s, p) => {
      s = strArg(s, 1, 'gmatch');
      p = strArg(p, 2, 'gmatch');
      const P = pat(p);
      const re = new RegExp(P.re, 'g');
      const f = () => {
        if (re.lastIndex > s.length) return undefined;
        const m = re.exec(s);
        if (!m) {
          re.lastIndex = s.length + 1;
          return undefined;
        }
        if (m[0] === '') re.lastIndex++;
        return m.length > 1 ? new MR(m.slice(1)) : m[0];
      };
      return f;
    },
    gsub: (s, p, rep, max) => {
      s = strArg(s, 1, 'gsub');
      p = strArg(p, 2, 'gsub');
      const P = pat(p);
      const re = new RegExp(P.re, 'g');
      let n = 0;
      const lim = max === undefined || max === null ? Infinity : numArg(max, 4, 'gsub');
      const res = s.replace(re, (...m) => {
        const total = m[0];
        const caps = m.slice(1, 1 + P.caps);
        if (n >= lim) return total;
        n++;
        const c0 = caps.length ? caps[0] : total;
        let v;
        if (typeof rep === 'string' || typeof rep === 'number') {
          return String(typeof rep === 'number' ? fmtNum(rep) : rep).replace(/%([0-9%])/g, (x, d) => (d === '%' ? '%' : d === '0' ? total : caps[Number(d) - 1] !== undefined ? caps[Number(d) - 1] : d === '1' ? total : ''));
        }
        if (rep instanceof LT) v = ix(rep, c0);
        else if (typeof rep === 'function' || meta(rep, '__call')) v = U.uno(sync(rep, caps.length ? caps : [total]));
        else throw err("invalid argument #3 to 'gsub' (string/function/table expected, got " + tipoR(rep) + ')');
        if (v === undefined || v === null || v === false) return total;
        if (typeof v === 'number') return fmtNum(v);
        if (typeof v !== 'string') throw err('invalid replacement value (a ' + tipoR(v) + ')');
        return v;
      });
      return new MR([res, n]);
    },
    split: (s, sep) => {
      s = strArg(s, 1, 'split');
      sep = sep === undefined ? ',' : strArg(sep, 2, 'split');
      if (s === '') return tabla([''], []);
      return deLista(sep === '' ? s.split('') : s.split(sep));
    }
  });
  const MATH = defs(new LT(), {
    abs: x => Math.abs(numArg(x, 1, 'abs')),
    ceil: x => Math.ceil(numArg(x, 1, 'ceil')),
    floor: x => Math.floor(numArg(x, 1, 'floor')),
    sqrt: x => Math.sqrt(numArg(x, 1, 'sqrt')),
    pow: (a, b) => Math.pow(numArg(a, 1, 'pow'), numArg(b, 2, 'pow')),
    exp: x => Math.exp(numArg(x, 1, 'exp')),
    log: (x, b) => (b === undefined ? Math.log(numArg(x, 1, 'log')) : b === 10 ? Math.log10(x) : b === 2 ? Math.log2(x) : Math.log(numArg(x, 1, 'log')) / Math.log(numArg(b, 2, 'log'))),
    log10: x => Math.log10(numArg(x, 1, 'log10')),
    sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos,
    atan: (y, x) => (x === undefined ? Math.atan(y) : Math.atan2(y, x)),
    atan2: Math.atan2, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    rad: x => (numArg(x, 1, 'rad') * Math.PI) / 180,
    deg: x => (numArg(x, 1, 'deg') * 180) / Math.PI,
    max: (...a) => {
      if (!a.length) throw err("missing argument #1 to 'max' (number expected, got nil)");
      return Math.max(...a.map((x, i) => numArg(x, i + 1, 'max')));
    },
    min: (...a) => {
      if (!a.length) throw err("missing argument #1 to 'min' (number expected, got nil)");
      return Math.min(...a.map((x, i) => numArg(x, i + 1, 'min')));
    },
    fmod: (a, b) => numArg(a, 1, 'fmod') % numArg(b, 2, 'fmod'),
    modf: x => {
      x = numArg(x, 1, 'modf');
      const i = x >= 0 ? Math.floor(x) : Math.ceil(x);
      return new MR([i, isFinite(x) ? x - i : 0]);
    },
    round: x => {
      x = numArg(x, 1, 'round');
      return x >= 0 ? Math.floor(x + 0.5) : -Math.floor(-x + 0.5);
    },
    sign: x => Math.sign(numArg(x, 1, 'sign')),
    clamp: (x, a, b) => {
      x = numArg(x, 1, 'clamp');
      a = numArg(a, 2, 'clamp');
      b = numArg(b, 3, 'clamp');
      if (a > b) throw err("invalid argument #3 to 'clamp' (max must be greater than or equal to min)");
      return Math.min(Math.max(x, a), b);
    },
    noise: () => 0,
    random: (a, b) => {
      const r = azar();
      if (a === undefined) return r;
      a = Math.floor(numArg(a, 1, 'random'));
      if (b === undefined) {
        if (a < 1) throw err("invalid argument #1 to 'random' (interval is empty)");
        return 1 + Math.floor(r * a);
      }
      b = Math.floor(numArg(b, 2, 'random'));
      if (a > b) throw err("invalid argument #2 to 'random' (interval is empty)");
      return a + Math.floor(r * (b - a + 1));
    },
    randomseed: s => {
      semilla = (numArg(s, 1, 'randomseed') >>> 0) || 1;
    },
    lerp: (a, b, t) => a + (b - a) * t,
    map: (x, a, b, c, d) => c + ((x - a) * (d - c)) / (b - a)
  });
  MATH.set('pi', Math.PI);
  MATH.set('huge', Infinity);
  let semilla = 0;
  const azar = () => {
    if (!semilla) return Math.random();
    semilla ^= semilla << 13;
    semilla ^= semilla >>> 17;
    semilla ^= semilla << 5;
    semilla >>>= 0;
    return semilla / 4294967296;
  };
  const tablaArg = (t, n, f) => {
    if (!(t instanceof LT)) throw err("invalid argument #" + n + " to '" + f + "' (table expected, got " + tipoR(t) + ')');
    if (t.frozen && f !== 'concat' && f !== 'find' && f !== 'unpack' && f !== 'clone' && f !== 'isfrozen') throw err('attempt to modify a readonly table');
    return t;
  };
  const ordenar = (t, c) => {
    tablaArg(t, 1, 'sort');
    const a = t.lista();
    const menor = c === undefined || c === null ? (x, y) => U.lt(x, y) : (x, y) => T(U.uno(sync(c, [x, y])));
    a.sort((x, y) => (menor(x, y) ? -1 : menor(y, x) ? 1 : 0));
    a.forEach((v, i) => t.set(i + 1, v));
  };
  const TABLE = defs(new LT(), {
    insert: (...a) => {
      const t = tablaArg(a[0], 1, 'insert');
      if (a.length === 2) {
        t.set(t.n + 1, a[1]);
        return;
      }
      if (a.length !== 3) throw err("wrong number of arguments to 'insert'");
      const p = numArg(a[1], 2, 'insert');
      const n = t.n;
      if (p < 1 || p > n + 1) throw err("invalid argument #2 to 'insert' (position out of bounds)");
      for (let i = n; i >= p; i--) t.set(i + 1, t.get(i));
      t.set(p, a[2]);
    },
    remove: (t, p) => {
      tablaArg(t, 1, 'remove');
      const n = t.n;
      if (p === undefined) p = n;
      else p = numArg(p, 2, 'remove');
      if (n === 0 && (p === 0 || p === n)) return undefined;
      if (n + 1 === p) {
        const v = t.get(p);
        t.set(p, undefined);
        return v;
      }
      if (p < 1 || p > n + 1) throw err("invalid argument #2 to 'remove' (position out of bounds)");
      const v = t.get(p);
      for (let i = p; i < n; i++) t.set(i, t.get(i + 1));
      t.set(n, undefined);
      return v;
    },
    concat: (t, sep, i, j) => {
      tablaArg(t, 1, 'concat');
      sep = sep === undefined ? '' : strArg(sep, 2, 'concat');
      i = i === undefined ? 1 : numArg(i, 3, 'concat');
      j = j === undefined ? t.n : numArg(j, 4, 'concat');
      const r = [];
      for (let k = i; k <= j; k++) {
        const v = t.get(k);
        if (typeof v === 'number') r.push(fmtNum(v));
        else if (typeof v === 'string') r.push(v);
        else throw err("invalid value (at index " + k + ") in table for 'concat'");
      }
      return r.join(sep);
    },
    sort: (t, c) => ordenar(t, c),
    find: (t, v, ini) => {
      tablaArg(t, 1, 'find');
      for (let i = ini === undefined ? 1 : ini; i <= t.n; i++) if (eq(t.get(i), v)) return i;
      return undefined;
    },
    clear: t => {
      tablaArg(t, 1, 'clear');
      t.h.clear();
      t.n = 0;
    },
    clone: t => {
      tablaArg(t, 1, 'clone');
      const r = new LT();
      t.h.forEach((v, k) => r.h.set(k, v));
      r.n = t.n;
      r.mt = t.mt;
      return r;
    },
    freeze: t => {
      tablaArg(t, 1, 'freeze');
      t.frozen = true;
      return t;
    },
    isfrozen: t => !!(t instanceof LT && t.frozen),
    unpack: (t, i, j) => {
      tablaArg(t, 1, 'unpack');
      i = i === undefined ? 1 : numArg(i, 2, 'unpack');
      j = j === undefined ? t.n : numArg(j, 3, 'unpack');
      const r = [];
      for (let k = i; k <= j; k++) r.push(t.get(k));
      return new MR(r);
    },
    pack: (...a) => {
      const t = deLista(a);
      t.set('n', a.length);
      return t;
    },
    create: (n, v) => {
      const t = new LT();
      for (let i = 1; i <= n; i++) t.set(i, v);
      return t;
    },
    move: (a, f, e, t, b) => {
      b = b || a;
      if (t > f) for (let i = e; i >= f; i--) b.set(t + i - f, a.get(i));
      else for (let i = f; i <= e; i++) b.set(t + i - f, a.get(i));
      return b;
    },
    maxn: t => {
      let m = 0;
      t.h.forEach((v, k) => {
        if (typeof k === 'number' && k > m) m = k;
      });
      return m;
    },
    getn: t => t.n
  });
  class Co {
    constructor(f) {
      this.f = f;
      this.gen = null;
      this.estado = 'suspended';
    }
  }
  const genDe = (f, args) => (function* () { return yield* call(f, args); })();
  const resume = fn(function* (co, ...args) {
    if (!(co instanceof Co)) throw err("invalid argument #1 to 'resume' (thread expected)");
    if (co.estado === 'dead') return new MR([false, 'cannot resume dead coroutine']);
    if (co.estado !== 'suspended') return new MR([false, 'cannot resume non-suspended coroutine']);
    const prev = U.co;
    U.co = co;
    co.estado = 'running';
    if (prev) prev.estado = 'normal';
    try {
      let r;
      if (!co.gen) {
        co.gen = genDe(co.f, args);
        r = co.gen.next();
      } else r = co.gen.next(args);
      while (!r.done && r.value && !r.value.coyield) {
        const w = yield r.value;
        r = co.gen.next(w);
      }
      if (r.done) {
        co.estado = 'dead';
        return new MR([true].concat(todos(r.value === undefined ? new MR([]) : r.value)));
      }
      co.estado = 'suspended';
      return new MR([true].concat(r.value.coyield));
    } catch (e) {
      if (e && (e.__fin || e.__duro)) throw e;
      co.estado = 'dead';
      return new MR([false, valorErr(e)]);
    } finally {
      U.co = prev;
      if (prev) prev.estado = 'running';
    }
  });
  const COROUTINE = defs(new LT(), {
    create: f => new Co(f),
    resume,
    yield: fn(function* (...a) {
      if (!U.co) throw err('attempt to yield from outside a coroutine');
      const r = yield { coyield: a };
      return new MR(r || []);
    }),
    status: co => co.estado,
    running: () => U.co,
    isyieldable: () => !!U.co,
    close: co => {
      co.estado = 'dead';
      return true;
    },
    wrap: f => {
      const co = new Co(f);
      return fn(function* (...a) {
        const r = todos(yield* resume(co, ...a));
        if (!r[0]) throw new LErr(r[1]);
        return new MR(r.slice(1));
      }, 'wrap');
    }
  });
  const valorErr = e => {
    if (e && e.__lerr) return e.v;
    if (e instanceof RangeError) return pref() + 'stack overflow';
    return pref() + String((e && e.message) || e);
  };
  const UTF8 = defs(new LT(), {
    char: (...c) => c.map(x => enc(String.fromCodePoint(x))).join(''),
    len: s => dec(s).length - (dec(s).match(/[\ud800-\udbff]/g) || []).length,
    codepoint: (s, i) => dec(sub(s, i || 1)).codePointAt(0),
    codes: s => {
      const cps = Array.from(dec(s));
      let i = 0;
      let p = 1;
      return () => {
        if (i >= cps.length) return undefined;
        const c = cps[i++];
        const r = new MR([p, c.codePointAt(0)]);
        p += enc(c).length;
        return r;
      };
    }
  });
  UTF8.set('charpattern', '[\x00-\x7F\xC2-\xFD][\x80-\xBF]*');

  const reloj = { t: 0 };
  const hilos = [];
  let seq = 0;
  const nuevoHilo = (gen, wake) => {
    const h = { gen, wake, seq: ++seq, val: undefined };
    hilos.push(h);
    return h;
  };
  let errorFatal = null;
  const paso = h => {
    const prev = U.hilo;
    U.hilo = h;
    try {
      const r = h.gen.next(h.val);
      h.val = undefined;
      if (r.done) {
        const i = hilos.indexOf(h);
        if (i >= 0) hilos.splice(i, 1);
        return;
      }
      const y = r.value;
      vueltas = 0;
      if (y && y.espera !== undefined) {
        const d = Math.max(Number(y.espera) || 0, 0.03);
        h.wake = reloj.t + d;
        h.val = d;
      } else if (y && y.senal) {
        h.wake = Infinity;
        y.senal.esperan.push(h);
      } else if (y && y.coyield) throw err('attempt to yield from outside a coroutine');
      else h.wake = reloj.t;
    } catch (e) {
      const i = hilos.indexOf(h);
      if (i >= 0) hilos.splice(i, 1);
      if (e && e.__fin) throw e;
      if (!errorFatal) errorFatal = e;
      throw new Fin();
    } finally {
      U.hilo = prev;
    }
  };
  const lanzar = (f, args) => {
    if (typeof f === 'function' && !f.__gen) {
      try {
        f(...args);
      } catch (e) {
        if (e && e.__fin) throw e;
        if (!errorFatal) errorFatal = e;
        throw new Fin();
      }
      return;
    }
    const h = nuevoHilo(genDe(f, args), reloj.t);
    paso(h);
  };
  U.lanzar = lanzar;
  const eventos = [];
  const programar = (t, f) => eventos.push({ t, f, seq: ++seq });
  const TASK = defs(new LT(), {
    wait: fn(function* (n) {
      const d = yield { espera: n === undefined ? 0 : numArg(n, 1, 'wait') };
      return d;
    }),
    spawn: (f, ...a) => {
      if (f instanceof Co) {
        sync(resume, [f, ...a]);
        return f;
      }
      lanzar(f, a);
    },
    defer: (f, ...a) => {
      programar(reloj.t, () => lanzar(f, a));
    },
    delay: (t, f, ...a) => {
      programar(reloj.t + (numArg(t, 1, 'delay', 0)), () => lanzar(f, a));
    },
    cancel: () => {}
  });
  const OS = defs(new LT(), {
    time: t => {
      if (t instanceof LT) return Math.floor(Date.UTC(t.get('year'), (t.get('month') || 1) - 1, t.get('day') || 1, t.get('hour') || 12, t.get('min') || 0, t.get('sec') || 0) / 1000);
      return 1767225600 + Math.floor(reloj.t);
    },
    clock: () => reloj.t,
    date: (f, t) => {
      const d = new Date((t === undefined ? 1767225600 + reloj.t : t) * 1000);
      if (f === '*t' || f === '!*t') return tabla([], [['year', d.getUTCFullYear()], ['month', d.getUTCMonth() + 1], ['day', d.getUTCDate()], ['hour', d.getUTCHours()], ['min', d.getUTCMinutes()], ['sec', d.getUTCSeconds()], ['wday', d.getUTCDay() + 1], ['yday', 1], ['isdst', false]]);
      const p = n => String(n).padStart(2, '0');
      return String(f || '%c').replace(/%([YmdHMSyp%cxX])/g, (m, c) => ({ Y: d.getUTCFullYear(), m: p(d.getUTCMonth() + 1), d: p(d.getUTCDate()), H: p(d.getUTCHours()), M: p(d.getUTCMinutes()), S: p(d.getUTCSeconds()), y: p(d.getUTCFullYear() % 100), p: d.getUTCHours() < 12 ? 'AM' : 'PM', '%': '%', c: d.toUTCString(), x: p(d.getUTCMonth() + 1) + '/' + p(d.getUTCDate()) + '/' + p(d.getUTCFullYear() % 100), X: p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ':' + p(d.getUTCSeconds()) }[c]));
    },
    difftime: (a, b) => a - (b || 0)
  });
  const BIT = defs(new LT(), {
    band: (...a) => a.reduce((x, y) => x & y, -1) >>> 0,
    bor: (...a) => a.reduce((x, y) => x | y, 0) >>> 0,
    bxor: (...a) => a.reduce((x, y) => x ^ y, 0) >>> 0,
    bnot: x => ~x >>> 0,
    lshift: (x, n) => (x << n) >>> 0,
    rshift: (x, n) => x >>> n,
    arshift: (x, n) => (x >> n) >>> 0,
    btest: (...a) => a.reduce((x, y) => x & y, -1) !== 0,
    extract: (x, f, w) => (x >>> f) & ((1 << (w || 1)) - 1)
  });

  const decir = (nivel, s) => {
    if (U.callar) return;
    const o = U.salida || console;
    (nivel === 'warn' ? o.warn || o.log : o.log).call(o, s);
  };
  U.decir = decir;
  const aJson = (v, prof) => {
    if ((prof || 0) > 50) throw err('Cannot convert table with cycles to JSON');
    if (v === undefined || v === null) return null;
    if (typeof v === 'string') return dec(v);
    if (typeof v === 'number') {
      if (!isFinite(v)) throw err('Cannot convert NaN or inf to JSON');
      return v;
    }
    if (typeof v === 'boolean') return v;
    if (v instanceof LT) {
      const ks = v.claves();
      if (ks.length && ks.length === v.n) return v.lista().map(x => aJson(x, (prof || 0) + 1));
      if (!ks.length) return [];
      const o = {};
      ks.forEach(k => {
        o[typeof k === 'string' ? dec(k) : String(k)] = aJson(v.get(k), (prof || 0) + 1);
      });
      return o;
    }
    throw err("Cannot convert " + tipoR(v) + " to JSON");
  };
  const deJson = v => {
    if (v === null) return undefined;
    if (typeof v === 'string') return enc(v);
    if (Array.isArray(v)) return deLista(v.map(deJson));
    if (typeof v === 'object') return tabla([], Object.keys(v).map(k => [enc(k), deJson(v[k])]));
    return v;
  };
  U.aJson = aJson;
  U.deJson = deJson;
  const jsonEnc = (v, bonito) => enc(JSON.stringify(aJson(v), null, bonito ? 2 : undefined));
  const jsonDec = s => {
    try {
      return deJson(JSON.parse(dec(strArg(s, 1, 'JSONDecode'))));
    } catch (e) {
      if (e && e.__lerr) throw e;
      throw err("Can't parse JSON");
    }
  };

  const FS = { archivos: new Map(), carpetas: new Set(['']) };
  const ruta = p => {
    p = dec(strArg(p, 1, 'path')).replace(/\\/g, '/');
    const r = [];
    p.split('/').forEach(x => {
      if (!x || x === '.') return;
      if (x === '..') r.pop();
      else r.push(x);
    });
    return r.join('/');
  };
  const padre = p => p.split('/').slice(0, -1).join('/');
  const mkdirs = p => {
    let a = '';
    p.split('/').filter(Boolean).forEach(x => {
      a = a ? a + '/' + x : x;
      FS.carpetas.add(a);
    });
  };
  U.FS = FS;
  U.leer = p => {
    const v = FS.archivos.get(ruta(enc(p)));
    return v === undefined ? null : dec(v);
  };
  U.existe = p => FS.archivos.has(ruta(enc(p))) || FS.carpetas.has(ruta(enc(p)));
  U.esCarpeta = p => FS.carpetas.has(ruta(enc(p)));
  const fsErr = m => err(m);
  const LUNE_FS = defs(new LT(), {
    readFile: p => {
      const r = ruta(p);
      if (!FS.archivos.has(r)) throw fsErr('No such file or directory: ' + r);
      return FS.archivos.get(r);
    },
    writeFile: (p, c) => {
      const r = ruta(p);
      if (!FS.carpetas.has(padre(r))) throw fsErr('No such file or directory: la carpeta "' + padre(r) + '" no existe');
      if (FS.carpetas.has(r)) throw fsErr('Is a directory: ' + r);
      FS.archivos.set(r, typeof c === 'number' ? fmtNum(c) : strArg(c, 2, 'writeFile'));
    },
    readDir: p => {
      const r = p === undefined ? '' : ruta(p);
      if (!FS.carpetas.has(r)) throw fsErr('No such file or directory: ' + r);
      const n = new Set();
      const pre = r ? r + '/' : '';
      FS.archivos.forEach((v, k) => {
        if (k.startsWith(pre) && k.slice(pre.length).indexOf('/') < 0) n.add(k.slice(pre.length));
      });
      FS.carpetas.forEach(k => {
        if (k && k.startsWith(pre) && k.slice(pre.length).indexOf('/') < 0) n.add(k.slice(pre.length));
      });
      return deLista(Array.from(n).sort().map(enc));
    },
    writeDir: p => mkdirs(ruta(p)),
    removeFile: p => {
      const r = ruta(p);
      if (!FS.archivos.has(r)) throw fsErr('No such file or directory: ' + r);
      FS.archivos.delete(r);
    },
    removeDir: p => {
      const r = ruta(p);
      if (!FS.carpetas.has(r)) throw fsErr('No such file or directory: ' + r);
      Array.from(FS.archivos.keys()).forEach(k => {
        if (k.startsWith(r + '/')) FS.archivos.delete(k);
      });
      Array.from(FS.carpetas).forEach(k => {
        if (k === r || k.startsWith(r + '/')) FS.carpetas.delete(k);
      });
    },
    isFile: p => FS.archivos.has(ruta(p)),
    isDir: p => FS.carpetas.has(ruta(p)),
    move: (a, b) => {
      const r = ruta(a);
      const d = ruta(b);
      if (!FS.archivos.has(r)) throw fsErr('No such file or directory: ' + r);
      FS.archivos.set(d, FS.archivos.get(r));
      FS.archivos.delete(r);
    },
    copy: (a, b) => {
      const r = ruta(a);
      if (!FS.archivos.has(r)) throw fsErr('No such file or directory: ' + r);
      FS.archivos.set(ruta(b), FS.archivos.get(r));
    },
    metadata: p => {
      const r = ruta(p);
      const ex = FS.archivos.has(r) || FS.carpetas.has(r);
      return tabla([], [['exists', ex], ['kind', FS.archivos.has(r) ? 'file' : FS.carpetas.has(r) ? 'dir' : undefined]]);
    }
  });

  const WEB = {};
  const pedirWeb = (url, metodo, cuerpo) => {
    const u = dec(url);
    if (WEB[u] !== undefined) {
      const v = WEB[u];
      return { status: 200, body: typeof v === 'string' ? v : JSON.stringify(v) };
    }
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/.test(u) && servidor) {
      const r = atender(metodo || 'GET', u.replace(/^https?:\/\/[^/]+/, '') || '/', cuerpo || '');
      return r;
    }
    if (/^https:\/\/api\.cobalto\.dev\/eco/.test(u)) return { status: 200, body: JSON.stringify({ metodo: metodo || 'GET', cuerpo: cuerpo || '' }) };
    return { status: 404, body: 'Not Found' };
  };
  let servidor = null;
  const respuestas = [];
  U.respuestas = respuestas;
  const atender = (metodo, camino, cuerpo, cab) => {
    const q = camino.indexOf('?');
    const path = q >= 0 ? camino.slice(0, q) : camino;
    const query = new LT();
    if (q >= 0) camino.slice(q + 1).split('&').forEach(p => {
      const [k, v] = p.split('=');
      if (k) query.set(enc(decodeURIComponent(k)), enc(decodeURIComponent(v || '')));
    });
    const req = tabla([], [['method', metodo], ['path', enc(path)], ['query', query], ['headers', tabla([], Object.entries(cab || {}).map(([k, v]) => [enc(k), enc(v)]))], ['body', enc(cuerpo || '')]]);
    let r = U.uno(sync(servidor.f, [req]));
    let status = 200;
    let body = '';
    let headers = {};
    if (typeof r === 'string') body = r;
    else if (r instanceof LT) {
      status = r.get('status') || 200;
      const b = r.get('body');
      body = b === undefined ? '' : tostr(b);
      const h = r.get('headers');
      if (h instanceof LT) h.claves().forEach(k => { headers[dec(k)] = dec(tostr(h.get(k))); });
    }
    const res = { metodo, camino, status, body: dec(body), headers };
    respuestas.push(res);
    return { status, body };
  };
  const NET = defs(new LT(), {
    request: c => {
      let url;
      let metodo = 'GET';
      let cuerpo = '';
      if (typeof c === 'string') url = c;
      else {
        url = ix(c, 'url');
        metodo = dec(ix(c, 'method') || 'GET');
        cuerpo = ix(c, 'body') ? dec(ix(c, 'body')) : '';
      }
      const r = pedirWeb(url, metodo, cuerpo);
      return tabla([], [['ok', r.status >= 200 && r.status < 300], ['statusCode', r.status], ['statusMessage', r.status === 200 ? 'OK' : r.status === 404 ? 'Not Found' : ''], ['body', enc(r.body)], ['headers', new LT()]]);
    },
    serve: (port, h) => {
      let f = h;
      if (h instanceof LT) f = h.get('handleRequest');
      if (typeof f !== 'function') throw err('net.serve necesita una función handleRequest');
      servidor = { port, f };
      decir('log', '🖥️ Servidor escuchando en http://localhost:' + fmtNum(port));
      return tabla([], [['stop', () => { servidor = null; }]]);
    },
    jsonEncode: (v, b) => jsonEnc(v, T(b)),
    jsonDecode: jsonDec,
    urlEncode: s => enc(encodeURIComponent(dec(s))),
    urlDecode: s => enc(decodeURIComponent(dec(s)))
  });
  const SERDE = defs(new LT(), {
    encode: (f, v, b) => {
      if (dec(f) !== 'json') throw err('Cobalto solo conoce el formato "json"');
      return jsonEnc(v, T(b));
    },
    decode: (f, s) => {
      if (dec(f) !== 'json') throw err('Cobalto solo conoce el formato "json"');
      return jsonDec(s);
    }
  });

  class Senal {
    constructor(nombre) {
      this.nombre = nombre;
      this.con = [];
      this.esperan = [];
      this.__tipo = 'RBXScriptSignal';
    }
    __str() { return 'Signal ' + this.nombre; }
    __ix(k) {
      const m = SENAL_M[k];
      if (m) return m;
      throw err(dec(k) + ' is not a valid member of RBXScriptSignal');
    }
    disparar(args) {
      this.con.slice().forEach(c => {
        if (!c.ok) return;
        if (c.once) c.ok = false;
        lanzar(c.f, args);
      });
      const es = this.esperan;
      this.esperan = [];
      es.forEach(h => {
        h.wake = reloj.t;
        h.val = new MR(args);
      });
    }
  }
  class Conexion {
    constructor(s, f, once) {
      this.s = s;
      this.f = f;
      this.ok = true;
      this.once = once;
      this.__tipo = 'RBXScriptConnection';
    }
    __str() { return 'Connection'; }
    __ix(k) {
      if (k === 'Connected') return this.ok;
      if (k === 'Disconnect') return CON_DESC;
      throw err(dec(k) + ' is not a valid member of RBXScriptConnection');
    }
  }
  const CON_DESC = c => {
    c.ok = false;
    const i = c.s.con.indexOf(c);
    if (i >= 0) c.s.con.splice(i, 1);
  };
  const conectar = once => (s, f) => {
    if (!(s instanceof Senal)) throw err('Expected \':\' not \'.\' calling member function Connect');
    if (typeof f !== 'function' && !meta(f, '__call')) throw err('Attempt to connect failed: Passed value is not a function');
    const c = new Conexion(s, f, once);
    s.con.push(c);
    return c;
  };
  const SENAL_M = {
    Connect: conectar(false),
    ConnectParallel: conectar(false),
    Once: conectar(true),
    Wait: fn(function* (s) {
      const r = yield { senal: s };
      return r;
    })
  };

  const r3 = n => Math.round(n * 1000) / 1000;
  class V3 {
    constructor(x, y, z) {
      this.X = x || 0;
      this.Y = y || 0;
      this.Z = z || 0;
      this.__tipo = 'Vector3';
    }
    __str() { return fmtNum(r3(this.X)) + ', ' + fmtNum(r3(this.Y)) + ', ' + fmtNum(r3(this.Z)); }
    __eq(o) { return this.X === o.X && this.Y === o.Y && this.Z === o.Z; }
    get Magnitude() { return Math.hypot(this.X, this.Y, this.Z); }
    __ix(k) {
      switch (k) {
        case 'X': case 'x': return this.X;
        case 'Y': case 'y': return this.Y;
        case 'Z': case 'z': return this.Z;
        case 'Magnitude': case 'magnitude': return this.Magnitude;
        case 'Unit': case 'unit': {
          const m = this.Magnitude;
          return m ? new V3(this.X / m, this.Y / m, this.Z / m) : new V3(NaN, NaN, NaN);
        }
        case 'Dot': return (a, b) => a.X * b.X + a.Y * b.Y + a.Z * b.Z;
        case 'Cross': return (a, b) => new V3(a.Y * b.Z - a.Z * b.Y, a.Z * b.X - a.X * b.Z, a.X * b.Y - a.Y * b.X);
        case 'Lerp': return (a, b, t) => new V3(a.X + (b.X - a.X) * t, a.Y + (b.Y - a.Y) * t, a.Z + (b.Z - a.Z) * t);
        case 'Abs': return a => new V3(Math.abs(a.X), Math.abs(a.Y), Math.abs(a.Z));
        case 'Floor': return a => new V3(Math.floor(a.X), Math.floor(a.Y), Math.floor(a.Z));
      }
      throw err(dec(k) + ' is not a valid member of Vector3');
    }
    __pon(k) { throw err(dec(k) + ' cannot be assigned to'); }
    __ar(op, b, rev) {
      const a = this;
      if (op === 'neg') return new V3(-a.X, -a.Y, -a.Z);
      const f = { sum: (x, y) => x + y, res: (x, y) => x - y, mul: (x, y) => x * y, div: (x, y) => x / y, idiv: (x, y) => Math.floor(x / y) }[op];
      if (!f) return undefined;
      if (b instanceof V3) return rev ? new V3(f(b.X, a.X), f(b.Y, a.Y), f(b.Z, a.Z)) : new V3(f(a.X, b.X), f(a.Y, b.Y), f(a.Z, b.Z));
      if (typeof b === 'number' && (op === 'mul' || op === 'div' || op === 'idiv')) return rev ? new V3(f(b, a.X), f(b, a.Y), f(b, a.Z)) : new V3(f(a.X, b), f(a.Y, b), f(a.Z, b));
      throw err('invalid argument #2 (Vector3 expected, got ' + tipoR(b) + ')');
    }
  }
  class V2 {
    constructor(x, y) {
      this.X = x || 0;
      this.Y = y || 0;
      this.__tipo = 'Vector2';
    }
    __str() { return fmtNum(r3(this.X)) + ', ' + fmtNum(r3(this.Y)); }
    __eq(o) { return this.X === o.X && this.Y === o.Y; }
    __ix(k) {
      if (k === 'X' || k === 'x') return this.X;
      if (k === 'Y' || k === 'y') return this.Y;
      if (k === 'Magnitude') return Math.hypot(this.X, this.Y);
      throw err(dec(k) + ' is not a valid member of Vector2');
    }
    __ar(op, b, rev) {
      const f = { sum: (x, y) => x + y, res: (x, y) => x - y, mul: (x, y) => x * y, div: (x, y) => x / y }[op];
      if (op === 'neg') return new V2(-this.X, -this.Y);
      if (b instanceof V2) return rev ? new V2(f(b.X, this.X), f(b.Y, this.Y)) : new V2(f(this.X, b.X), f(this.Y, b.Y));
      if (typeof b === 'number') return new V2(f(this.X, b), f(this.Y, b));
      return undefined;
    }
  }
  class C3 {
    constructor(r, g, b) {
      this.R = r || 0;
      this.G = g || 0;
      this.B = b || 0;
      this.__tipo = 'Color3';
    }
    __str() { return fmtNum(r3(this.R)) + ', ' + fmtNum(r3(this.G)) + ', ' + fmtNum(r3(this.B)); }
    __eq(o) { return Math.abs(this.R - o.R) < 1e-6 && Math.abs(this.G - o.G) < 1e-6 && Math.abs(this.B - o.B) < 1e-6; }
    __ix(k) {
      if (k === 'R' || k === 'r') return this.R;
      if (k === 'G' || k === 'g') return this.G;
      if (k === 'B' || k === 'b') return this.B;
      if (k === 'ToHex') return c => [c.R, c.G, c.B].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
      if (k === 'Lerp') return (a, b, t) => new C3(a.R + (b.R - a.R) * t, a.G + (b.G - a.G) * t, a.B + (b.B - a.B) * t);
      if (k === 'ToHSV') return c => new MR([0, 0, Math.max(c.R, c.G, c.B)]);
      throw err(dec(k) + ' is not a valid member of Color3');
    }
  }
  const BRICK = { 'Bright red': [196, 40, 28], 'Really red': [255, 0, 0], 'Bright blue': [13, 105, 172], 'Really blue': [0, 0, 255], 'Bright green': [75, 151, 75], 'Lime green': [0, 255, 0], 'Bright yellow': [245, 205, 48], 'New Yeller': [255, 255, 0], 'Bright orange': [218, 133, 65], 'Neon orange': [213, 115, 61], 'Really black': [17, 17, 17], Black: [27, 42, 53], White: [242, 243, 243], 'Institutional white': [248, 248, 248], 'Medium stone grey': [163, 162, 165], 'Dark stone grey': [99, 95, 98], 'Hot pink': [255, 102, 204], Toothpaste: [0, 255, 255], 'Bright violet': [107, 50, 124], 'Reddish brown': [105, 64, 40], Gold: [239, 184, 56] };
  class Brick {
    constructor(n) {
      if (!BRICK[n]) n = 'Medium stone grey';
      this.Name = n;
      const c = BRICK[n];
      this.Color = new C3(c[0] / 255, c[1] / 255, c[2] / 255);
      this.__tipo = 'BrickColor';
    }
    __str() { return this.Name; }
    __eq(o) { return this.Name === o.Name; }
    __ix(k) {
      if (k === 'Name') return enc(this.Name);
      if (k === 'Color') return this.Color;
      if (k === 'Number') return Object.keys(BRICK).indexOf(this.Name) + 1;
      throw err(dec(k) + ' is not a valid member of BrickColor');
    }
  }
  const brickDe = c => {
    let mejor = 'Medium stone grey';
    let d = Infinity;
    Object.keys(BRICK).forEach(n => {
      const b = BRICK[n];
      const x = (b[0] / 255 - c.R) ** 2 + (b[1] / 255 - c.G) ** 2 + (b[2] / 255 - c.B) ** 2;
      if (x < d) {
        d = x;
        mejor = n;
      }
    });
    return new Brick(mejor);
  };
  class CF {
    constructor(p, rot) {
      this.p = p || new V3();
      this.rot = rot || [0, 0, 0];
      this.__tipo = 'CFrame';
    }
    __str() { return this.p.__str() + ', 1, 0, 0, 0, 1, 0, 0, 0, 1'; }
    __eq(o) { return this.p.__eq(o.p); }
    __ix(k) {
      switch (k) {
        case 'Position': case 'p': return this.p;
        case 'X': return this.p.X;
        case 'Y': return this.p.Y;
        case 'Z': return this.p.Z;
        case 'LookVector': return new V3(0, 0, -1);
        case 'RightVector': return new V3(1, 0, 0);
        case 'UpVector': return new V3(0, 1, 0);
        case 'Rotation': return new CF(new V3(), this.rot);
        case 'Inverse': return c => new CF(c.p.__ar('neg'));
        case 'ToWorldSpace': return (a, b) => new CF(a.p.__ar('sum', b.p));
        case 'PointToWorldSpace': return (a, v) => a.p.__ar('sum', v);
        case 'Lerp': return (a, b, t) => new CF(V3.prototype.__ix.call(a.p, 'Lerp')(a.p, b.p, t));
      }
      throw err(dec(k) + ' is not a valid member of CFrame');
    }
    __ar(op, b, rev) {
      if (op === 'sum' && b instanceof V3) return new CF(this.p.__ar('sum', b), this.rot);
      if (op === 'res' && b instanceof V3 && !rev) return new CF(this.p.__ar('res', b), this.rot);
      if (op === 'mul' && b instanceof CF) return rev ? new CF(b.p.__ar('sum', this.p), b.rot) : new CF(this.p.__ar('sum', b.p), this.rot.map((x, i) => x + b.rot[i]));
      if (op === 'mul' && b instanceof V3 && !rev) return this.p.__ar('sum', b);
      return undefined;
    }
  }
  class UD2 {
    constructor(xs, xo, ys, yo) {
      this.v = [xs || 0, xo || 0, ys || 0, yo || 0];
      this.__tipo = 'UDim2';
    }
    __str() { return '{' + fmtNum(this.v[0]) + ', ' + fmtNum(this.v[1]) + '}, {' + fmtNum(this.v[2]) + ', ' + fmtNum(this.v[3]) + '}'; }
    __eq(o) { return this.v.every((x, i) => x === o.v[i]); }
    __ix(k) {
      const ud = (s, o) => tabla([], [['Scale', s], ['Offset', o]]);
      if (k === 'X' || k === 'Width') return ud(this.v[0], this.v[1]);
      if (k === 'Y' || k === 'Height') return ud(this.v[2], this.v[3]);
      throw err(dec(k) + ' is not a valid member of UDim2');
    }
    __ar(op, b) {
      if (b instanceof UD2 && (op === 'sum' || op === 'res')) return new UD2(...this.v.map((x, i) => (op === 'sum' ? x + b.v[i] : x - b.v[i])));
      return undefined;
    }
  }
  class EnumItem {
    constructor(tipo, nombre, valor) {
      this.EnumType = tipo;
      this.Name = nombre;
      this.Value = valor;
      this.__tipo = 'EnumItem';
    }
    __str() { return 'Enum.' + this.EnumType + '.' + this.Name; }
    __ix(k) {
      if (k === 'Name') return enc(this.Name);
      if (k === 'Value') return this.Value;
      if (k === 'EnumType') return ENUMS.__ix(enc(this.EnumType));
      if (k === 'IsA') return (e, n) => dec(n) === e.EnumType;
      throw err(dec(k) + ' is not a valid member of EnumItem');
    }
  }
  const enumCache = {};
  const enumTipo = n => {
    if (enumCache[n]) return enumCache[n];
    const items = {};
    let c = 0;
    const o = {
      __tipo: 'Enum',
      __str: () => n,
      __ix: k => {
        if (k === 'GetEnumItems') return () => deLista(Object.values(items));
        const nm = dec(k);
        if (!items[nm]) items[nm] = new EnumItem(n, nm, c++);
        return items[nm];
      }
    };
    enumCache[n] = o;
    return o;
  };
  const ENUMS = { __tipo: 'Enums', __str: () => 'Enum', __ix: k => enumTipo(dec(k)) };
  class TInfo {
    constructor(t) {
      this.Time = t === undefined ? 1 : t;
      this.__tipo = 'TweenInfo';
    }
    __str() { return 'TweenInfo'; }
    __ix(k) {
      if (k === 'Time') return this.Time;
      throw err(dec(k) + ' is not a valid member of TweenInfo');
    }
  }
  class Rnd {
    constructor(s) {
      this.s = (Number(s) >>> 0) || 12345;
      this.__tipo = 'Random';
    }
    __str() { return 'Random'; }
    sig() {
      this.s ^= this.s << 13;
      this.s ^= this.s >>> 17;
      this.s ^= this.s << 5;
      this.s >>>= 0;
      return this.s / 4294967296;
    }
    __ix(k) {
      if (k === 'NextInteger') return (r, a, b) => a + Math.floor(r.sig() * (b - a + 1));
      if (k === 'NextNumber') return (r, a, b) => (a === undefined ? r.sig() : a + r.sig() * (b - a));
      throw err(dec(k) + ' is not a valid member of Random');
    }
  }

  const BASEPART = () => ({ Position: new V3(0, 0, 0), Size: new V3(4, 1, 2), Color: new C3(163 / 255, 162 / 255, 165 / 255), Anchored: false, CanCollide: true, CanTouch: true, Transparency: 0, Reflectance: 0, Material: ENUMS.__ix('Material').__ix('Plastic'), Orientation: new V3(), Shape: ENUMS.__ix('PartType').__ix('Block'), Massless: false, Locked: false, AssemblyLinearVelocity: new V3() });
  const GUI = () => ({ Size: new UD2(0, 100, 0, 100), Position: new UD2(), BackgroundColor3: new C3(1, 1, 1), BackgroundTransparency: 0, Visible: true, ZIndex: 1, AnchorPoint: new V2(), LayoutOrder: 0 });
  const TEXTO = () => Object.assign(GUI(), { Text: '', TextColor3: new C3(0, 0, 0), TextSize: 14, TextScaled: false, Font: ENUMS.__ix('Font').__ix('SourceSans'), TextTransparency: 0, TextWrapped: false });
  const CLASES = {
    Instance: { props: () => ({ Archivable: true }) },
    DataModel: { sup: 'ServiceProvider', props: () => ({ PlaceId: 0, GameId: 0, JobId: 'cobalto-servidor', CreatorId: 0 }) },
    ServiceProvider: {},
    PVInstance: {},
    BasePart: { sup: 'PVInstance', props: BASEPART, ev: ['Touched', 'TouchEnded'] },
    Part: { sup: 'BasePart' },
    MeshPart: { sup: 'BasePart', props: () => Object.assign(BASEPART(), { MeshId: '', TextureID: '' }) },
    WedgePart: { sup: 'BasePart' },
    TrussPart: { sup: 'BasePart' },
    SpawnLocation: { sup: 'Part', props: () => Object.assign(BASEPART(), { Neutral: true, Duration: 10, Enabled: true }) },
    Model: { sup: 'PVInstance', props: () => ({ PrimaryPart: undefined, WorldPivot: new CF() }) },
    Folder: {},
    Configuration: {},
    Workspace: { sup: 'Model', props: () => ({ Gravity: 196.2, PrimaryPart: undefined, CurrentCamera: undefined, StreamingEnabled: false }) },
    Camera: { props: () => ({ FieldOfView: 70, CFrame: new CF(), CameraType: ENUMS.__ix('CameraType').__ix('Custom') }) },
    Terrain: { sup: 'BasePart' },
    ValueBase: { ev: [] },
    IntValue: { sup: 'ValueBase', props: () => ({ Value: 0 }) },
    NumberValue: { sup: 'ValueBase', props: () => ({ Value: 0 }) },
    StringValue: { sup: 'ValueBase', props: () => ({ Value: '' }) },
    BoolValue: { sup: 'ValueBase', props: () => ({ Value: false }) },
    ObjectValue: { sup: 'ValueBase', props: () => ({ Value: undefined }) },
    Color3Value: { sup: 'ValueBase', props: () => ({ Value: new C3() }) },
    Vector3Value: { sup: 'ValueBase', props: () => ({ Value: new V3() }) },
    CFrameValue: { sup: 'ValueBase', props: () => ({ Value: new CF() }) },
    BaseScript: { props: () => ({ Disabled: false, Enabled: true }) },
    Script: { sup: 'BaseScript' },
    LocalScript: { sup: 'BaseScript' },
    ModuleScript: {},
    Humanoid: { props: () => ({ Health: 100, MaxHealth: 100, WalkSpeed: 16, JumpPower: 50, JumpHeight: 7.2, DisplayName: '', UseJumpPower: false, HipHeight: 2, AutoRotate: true }), ev: ['Died', 'HealthChanged', 'Jumping', 'Running'] },
    Player: { props: () => ({ UserId: 1, DisplayName: '', Character: undefined, Team: undefined, AccountAge: 365, MembershipType: ENUMS.__ix('MembershipType').__ix('None'), RespawnLocation: undefined }), ev: ['CharacterAdded', 'CharacterRemoving', 'Chatted'] },
    Players: { props: () => ({ LocalPlayer: undefined, MaxPlayers: 20, RespawnTime: 5 }), ev: ['PlayerAdded', 'PlayerRemoving'] },
    Backpack: {},
    PlayerGui: {},
    PlayerScripts: {},
    Tool: { props: () => ({ CanBeDropped: true, RequiresHandle: true, ToolTip: '', Enabled: true }), ev: ['Activated', 'Equipped', 'Unequipped'] },
    RemoteEvent: { ev: ['OnServerEvent', 'OnClientEvent'] },
    UnreliableRemoteEvent: { sup: 'RemoteEvent' },
    RemoteFunction: { props: () => ({ OnServerInvoke: undefined, OnClientInvoke: undefined }) },
    BindableEvent: { ev: ['Event'] },
    BindableFunction: { props: () => ({ OnInvoke: undefined }) },
    ScreenGui: { props: () => ({ Enabled: true, ResetOnSpawn: true, IgnoreGuiInset: false, DisplayOrder: 0 }) },
    GuiObject: { props: GUI, ev: ['MouseEnter', 'MouseLeave', 'InputBegan'] },
    Frame: { sup: 'GuiObject' },
    ScrollingFrame: { sup: 'GuiObject', props: () => Object.assign(GUI(), { CanvasSize: new UD2() }) },
    TextLabel: { sup: 'GuiObject', props: TEXTO },
    TextButton: { sup: 'GuiObject', props: TEXTO, ev: ['Activated', 'MouseButton1Click', 'MouseButton1Down', 'MouseButton2Click'] },
    TextBox: { sup: 'GuiObject', props: () => Object.assign(TEXTO(), { PlaceholderText: '', ClearTextOnFocus: true }), ev: ['FocusLost', 'Focused'] },
    ImageLabel: { sup: 'GuiObject', props: () => Object.assign(GUI(), { Image: '', ImageColor3: new C3(1, 1, 1), ImageTransparency: 0 }) },
    ImageButton: { sup: 'GuiObject', props: () => Object.assign(GUI(), { Image: '' }), ev: ['Activated', 'MouseButton1Click'] },
    UICorner: { props: () => ({ CornerRadius: tabla([], [['Scale', 0], ['Offset', 8]]) }) },
    UIListLayout: { props: () => ({ Padding: tabla([], [['Scale', 0], ['Offset', 0]]) }) },
    UIStroke: { props: () => ({ Thickness: 1, Color: new C3() }) },
    BillboardGui: { props: () => ({ Size: new UD2(), StudsOffset: new V3(), AlwaysOnTop: false, Adornee: undefined }) },
    SurfaceGui: { props: () => ({ Face: ENUMS.__ix('NormalId').__ix('Front') }) },
    Sound: { props: () => ({ SoundId: '', Volume: 0.5, Playing: false, Looped: false, PlaybackSpeed: 1, TimeLength: 1 }), ev: ['Ended', 'Played'] },
    PointLight: { props: () => ({ Brightness: 1, Range: 8, Color: new C3(1, 1, 1), Enabled: true }) },
    SpotLight: { sup: 'PointLight' },
    Fire: { props: () => ({ Size: 5, Heat: 9, Color: new C3(236 / 255, 139 / 255, 70 / 255), Enabled: true }) },
    Smoke: { props: () => ({ Size: 1, Color: new C3(1, 1, 1), Enabled: true }) },
    Sparkles: { props: () => ({ Enabled: true }) },
    ParticleEmitter: { props: () => ({ Rate: 20, Enabled: true }) },
    ClickDetector: { props: () => ({ MaxActivationDistance: 32 }), ev: ['MouseClick', 'MouseHoverEnter'] },
    ProximityPrompt: { props: () => ({ ActionText: 'Interact', ObjectText: '', HoldDuration: 0, MaxActivationDistance: 10, KeyboardKeyCode: ENUMS.__ix('KeyCode').__ix('E'), Enabled: true }), ev: ['Triggered', 'PromptShown'] },
    Attachment: { props: () => ({ Position: new V3() }) },
    Weld: { props: () => ({ Part0: undefined, Part1: undefined }) },
    WeldConstraint: { props: () => ({ Part0: undefined, Part1: undefined, Enabled: true }) },
    Team: { props: () => ({ TeamColor: new Brick('White'), AutoAssignable: true }) },
    Teams: {},
    Lighting: { props: () => ({ ClockTime: 14, Brightness: 2, Ambient: new C3(0.27, 0.27, 0.27), FogEnd: 100000, FogColor: new C3(0.75, 0.75, 0.75), TimeOfDay: '14:00:00', GlobalShadows: true }) },
    ReplicatedStorage: {},
    ReplicatedFirst: {},
    ServerScriptService: {},
    ServerStorage: {},
    StarterGui: {},
    StarterPack: {},
    StarterPlayer: { props: () => ({ CharacterWalkSpeed: 16, CharacterJumpPower: 50 }) },
    StarterPlayerScripts: {},
    StarterCharacterScripts: {},
    SoundService: {},
    Chat: {},
    TextChatService: {},
    DataStoreService: {},
    HttpService: { props: () => ({ HttpEnabled: false }) },
    RunService: { ev: ['Heartbeat', 'Stepped', 'RenderStepped'] },
    TweenService: {},
    UserInputService: { props: () => ({ TouchEnabled: false, KeyboardEnabled: true, MouseEnabled: true }), ev: ['InputBegan', 'InputEnded'] },
    Debris: {},
    MarketplaceService: { ev: ['PromptPurchaseFinished'] },
    CollectionService: {},
    PhysicsService: {},
    PathfindingService: {},
    BadgeService: {},
    MessagingService: {},
    Tween: { props: () => ({ PlaybackState: ENUMS.__ix('PlaybackState').__ix('Begin') }), ev: ['Completed'] }
  };
  const SERVICIOS = ['Workspace', 'Players', 'Lighting', 'ReplicatedStorage', 'ReplicatedFirst', 'ServerScriptService', 'ServerStorage', 'StarterGui', 'StarterPack', 'StarterPlayer', 'SoundService', 'Chat', 'Teams', 'TextChatService', 'DataStoreService', 'HttpService', 'RunService', 'TweenService', 'UserInputService', 'Debris', 'MarketplaceService', 'CollectionService', 'PhysicsService', 'PathfindingService', 'BadgeService', 'MessagingService'];
  const cadena = c => {
    const r = [];
    while (c) {
      r.push(c);
      c = CLASES[c] ? CLASES[c].sup || (c === 'Instance' ? null : 'Instance') : null;
    }
    return r;
  };
  const NO_CREABLES = new Set(SERVICIOS.concat(['DataModel', 'Instance', 'BasePart', 'GuiObject', 'ValueBase', 'BaseScript', 'PVInstance', 'ServiceProvider', 'Player', 'Tween', 'Backpack', 'PlayerGui', 'PlayerScripts', 'Terrain']));
  const TODOS = [];
  class Inst {
    constructor(clase, nombre) {
      this.ClassName = clase;
      this.p = { Name: enc(nombre || clase) };
      cadena(clase).reverse().forEach(c => {
        if (CLASES[c] && CLASES[c].props) Object.assign(this.p, CLASES[c].props());
      });
      this.hijos = [];
      this.padre = null;
      this.sen = {};
      this.attrs = new Map();
      this.tags = new Set();
      this.muerto = false;
      this.__tipo = 'Instance';
      TODOS.push(this);
    }
    get Name() { return this.p.Name; }
    __str() { return dec(this.p.Name); }
    es(c) { return cadena(this.ClassName).indexOf(c) >= 0; }
    ruta() {
      const r = [];
      let x = this;
      while (x && x !== JUEGO) {
        r.unshift(dec(x.p.Name));
        x = x.padre;
      }
      return r.join('.');
    }
    senal(n) {
      if (!this.sen[n]) this.sen[n] = new Senal(n);
      return this.sen[n];
    }
    eventos() {
      const r = ['Changed', 'ChildAdded', 'ChildRemoved', 'DescendantAdded', 'DescendantRemoving', 'AncestryChanged', 'Destroying', 'AttributeChanged'];
      cadena(this.ClassName).forEach(c => {
        if (CLASES[c] && CLASES[c].ev) r.push(...CLASES[c].ev);
      });
      return r;
    }
    __ix(k) {
      if (typeof k !== 'string') throw err('invalid argument #1 (string expected, got ' + tipoR(k) + ')');
      const n = dec(k);
      if (n === 'Parent') return this.padre || undefined;
      if (n === 'ClassName') return enc(this.ClassName);
      if (Object.prototype.hasOwnProperty.call(this.p, n)) return this.p[n];
      if (n === 'BrickColor' && this.es('BasePart')) return brickDe(this.p.Color);
      if (n === 'CFrame' && this.es('BasePart')) return new CF(this.p.Position);
      if (n === 'Value' && this.ClassName === 'ObjectValue') return this.p.Value;
      const m = metodo(this, n);
      if (m) return m;
      if (this.eventos().indexOf(n) >= 0) return this.senal(n);
      const h = this.hijos.find(c => c.p.Name === k);
      if (h) return h;
      throw err(n + ' is not a valid member of ' + this.ClassName + ' "' + this.ruta() + '"');
    }
    __pon(k, v) {
      const n = dec(k);
      if (this.muerto && n === 'Parent') throw err('The Parent property of ' + dec(this.p.Name) + ' is locked, current parent: NULL, new parent ' + (v ? dec(v.p.Name) : 'NULL'));
      if (n === 'Parent') return this.ponPadre(v === null ? undefined : v);
      if (n === 'ClassName') throw err('Unable to assign property ClassName. Property is read only');
      if (n === 'BrickColor' && this.es('BasePart')) {
        if (!(v instanceof Brick)) throw err('Unable to assign property BrickColor. BrickColor expected, got ' + tipoR(v));
        return this.cambia('Color', v.Color);
      }
      if (n === 'CFrame' && this.es('BasePart')) {
        if (!(v instanceof CF)) throw err('Unable to assign property CFrame. CFrame expected, got ' + tipoR(v));
        return this.cambia('Position', v.p);
      }
      if (!Object.prototype.hasOwnProperty.call(this.p, n)) {
        if (metodo(this, n) || this.eventos().indexOf(n) >= 0) throw err('Unable to assign property ' + n + '. Property is read only');
        throw err(n + ' is not a valid member of ' + this.ClassName + ' "' + this.ruta() + '"');
      }
      const ant = this.p[n];
      if (n === 'Name') {
        if (typeof v === 'number') v = fmtNum(v);
        if (typeof v !== 'string') throw err('Unable to assign property Name. string expected, got ' + tipoR(v));
      } else if (typeof ant === 'number') {
        const x = aNum(v);
        if (x === undefined) throw err('Unable to assign property ' + n + '. number expected, got ' + tipoR(v));
        v = this.ClassName === 'IntValue' && n === 'Value' ? Math.trunc(x) : x;
        if (n === 'Health' && this.ClassName === 'Humanoid') v = Math.max(0, Math.min(v, this.p.MaxHealth));
      } else if (typeof ant === 'boolean') {
        if (typeof v !== 'boolean') throw err('Unable to assign property ' + n + '. bool expected, got ' + tipoR(v));
      } else if (typeof ant === 'string') {
        if (typeof v === 'number') v = fmtNum(v);
        if (typeof v !== 'string') throw err('Unable to assign property ' + n + '. string expected, got ' + tipoR(v));
      } else if (ant && ant.__tipo && !(v && v.__tipo === ant.__tipo)) {
        if (!(ant.__tipo === 'EnumItem' && v && v.__tipo === 'EnumItem')) throw err('Unable to assign property ' + n + '. ' + ant.__tipo + ' expected, got ' + tipoR(v));
      }
      this.cambia(n, v);
    }
    cambia(n, v) {
      const ant = this.p[n];
      this.p[n] = v;
      if (eq(ant, v)) return;
      if (this.es('ValueBase') && n === 'Value') this.senal('Changed').disparar([v]);
      else this.senal('Changed').disparar([enc(n)]);
      const ps = this.sen['__prop_' + n];
      if (ps) ps.disparar([]);
      if (this.ClassName === 'Humanoid' && n === 'Health') {
        this.senal('HealthChanged').disparar([v]);
        if (v <= 0 && ant > 0) this.senal('Died').disparar([]);
      }
      if (this.ClassName === 'Sound' && n === 'Playing' && v) this.senal('Played').disparar([]);
    }
    ponPadre(v) {
      if (v !== undefined && !(v instanceof Inst)) throw err('Unable to assign property Parent. Instance expected, got ' + tipoR(v));
      if (v === this.padre) return;
      let x = v;
      while (x) {
        if (x === this) throw err('Attempt to set ' + this.ruta() + ' as its own parent');
        x = x.padre;
      }
      const viejo = this.padre;
      if (viejo) {
        viejo.hijos.splice(viejo.hijos.indexOf(this), 1);
        viejo.senal('ChildRemoved').disparar([this]);
        let a = viejo;
        while (a) {
          if (a.sen.DescendantRemoving) a.sen.DescendantRemoving.disparar([this]);
          a = a.padre;
        }
      }
      this.padre = v || null;
      if (v) {
        v.hijos.push(this);
        v.senal('ChildAdded').disparar([this]);
        let a = v;
        while (a) {
          if (a.sen.DescendantAdded) a.sen.DescendantAdded.disparar([this]);
          a = a.padre;
        }
      }
      if (this.sen.AncestryChanged) this.sen.AncestryChanged.disparar([this, v]);
    }
    desc() {
      const r = [];
      const ir = x => x.hijos.forEach(c => {
        r.push(c);
        ir(c);
      });
      ir(this);
      return r;
    }
    clonar() {
      const c = new Inst(this.ClassName);
      Object.keys(this.p).forEach(k => {
        c.p[k] = this.p[k];
      });
      this.attrs.forEach((v, k) => c.attrs.set(k, v));
      this.hijos.forEach(h => {
        if (h.p.Archivable !== false) h.clonar().ponPadre(c);
      });
      return c;
    }
  }
  U.Inst = Inst;
  const instArg = (o, m) => {
    if (!(o instanceof Inst)) throw err("Expected ':' not '.' calling member function " + m);
    return o;
  };
  const MET = {
    Instance: {
      FindFirstChild: (o, n, rec) => {
        instArg(o, 'FindFirstChild');
        const l = T(rec) ? o.desc() : o.hijos;
        return l.find(c => c.p.Name === n);
      },
      FindFirstChildOfClass: (o, c) => instArg(o, 'FindFirstChildOfClass').hijos.find(x => x.ClassName === dec(c)),
      FindFirstChildWhichIsA: (o, c, rec) => (T(rec) ? instArg(o, 'FindFirstChildWhichIsA').desc() : instArg(o, 'FindFirstChildWhichIsA').hijos).find(x => x.es(dec(c))),
      FindFirstAncestor: (o, n) => {
        let x = instArg(o, 'FindFirstAncestor').padre;
        while (x && x.p.Name !== n) x = x.padre;
        return x || undefined;
      },
      FindFirstAncestorOfClass: (o, c) => {
        let x = instArg(o, 'FindFirstAncestorOfClass').padre;
        while (x && x.ClassName !== dec(c)) x = x.padre;
        return x || undefined;
      },
      FindFirstAncestorWhichIsA: (o, c) => {
        let x = instArg(o, 'FindFirstAncestorWhichIsA').padre;
        while (x && !x.es(dec(c))) x = x.padre;
        return x || undefined;
      },
      WaitForChild: fn(function* (o, n, limite) {
        instArg(o, 'WaitForChild');
        const ini = reloj.t;
        let avisado = false;
        while (true) {
          const h = o.hijos.find(c => c.p.Name === n);
          if (h) return h;
          if (limite !== undefined && reloj.t - ini >= limite) return undefined;
          if (!avisado && limite === undefined && reloj.t - ini >= 5) {
            avisado = true;
            decir('warn', 'Infinite yield possible on \'' + o.ruta() + ':WaitForChild("' + dec(n) + '")\'');
          }
          yield { espera: 0.03 };
        }
      }),
      GetChildren: o => deLista(instArg(o, 'GetChildren').hijos.slice()),
      GetDescendants: o => deLista(instArg(o, 'GetDescendants').desc()),
      IsA: (o, c) => instArg(o, 'IsA').es(dec(c)),
      IsDescendantOf: (o, a) => {
        let x = instArg(o, 'IsDescendantOf').padre;
        while (x) {
          if (x === a) return true;
          x = x.padre;
        }
        return false;
      },
      IsAncestorOf: (o, d) => MET.Instance.IsDescendantOf(d, o),
      GetFullName: o => enc(instArg(o, 'GetFullName').ruta()),
      Destroy: o => {
        instArg(o, 'Destroy');
        if (o.sen.Destroying) o.sen.Destroying.disparar([]);
        o.hijos.slice().forEach(h => MET.Instance.Destroy(h));
        o.ponPadre(undefined);
        o.muerto = true;
        Object.values(o.sen).forEach(s => {
          s.con.forEach(c => {
            c.ok = false;
          });
          s.con = [];
        });
      },
      Remove: o => o.ponPadre(undefined),
      ClearAllChildren: o => instArg(o, 'ClearAllChildren').hijos.slice().forEach(h => MET.Instance.Destroy(h)),
      Clone: o => (instArg(o, 'Clone').p.Archivable === false ? undefined : o.clonar()),
      GetAttribute: (o, n) => instArg(o, 'GetAttribute').attrs.get(n),
      SetAttribute: (o, n, v) => {
        instArg(o, 'SetAttribute');
        if (v === undefined || v === null) o.attrs.delete(n);
        else o.attrs.set(n, v);
        o.senal('AttributeChanged').disparar([n]);
        const s = o.sen['__attr_' + n];
        if (s) s.disparar([]);
      },
      GetAttributes: o => tabla([], Array.from(instArg(o, 'GetAttributes').attrs.entries())),
      GetPropertyChangedSignal: (o, n) => {
        instArg(o, 'GetPropertyChangedSignal');
        const k = '__prop_' + dec(n);
        if (!o.sen[k]) o.sen[k] = new Senal(k);
        return o.sen[k];
      },
      GetAttributeChangedSignal: (o, n) => {
        const k = '__attr_' + n;
        if (!o.sen[k]) o.sen[k] = new Senal(k);
        return o.sen[k];
      },
      AddTag: (o, t) => o.tags.add(t),
      RemoveTag: (o, t) => o.tags.delete(t),
      HasTag: (o, t) => o.tags.has(t),
      GetTags: o => deLista(Array.from(o.tags))
    },
    DataModel: {
      GetService: (o, n) => {
        const s = dec(n);
        if (SERVICIOS.indexOf(s) < 0) throw err("'" + s + "' is not a valid Service name");
        let x = JUEGO.hijos.find(c => c.ClassName === s);
        if (!x) {
          x = new Inst(s);
          x.ponPadre(JUEGO);
        }
        return x;
      },
      FindService: (o, n) => JUEGO.hijos.find(c => c.ClassName === dec(n)),
      BindToClose: (o, f) => {
        alCerrar.push(f);
      },
      IsLoaded: () => true
    },
    PVInstance: {
      GetPivot: o => new CF(o.p.Position || new V3()),
      PivotTo: (o, cf) => {
        if (o.es('BasePart')) o.cambia('Position', cf.p);
        else o.desc().forEach(d => {
          if (d.es('BasePart')) d.cambia('Position', cf.p);
        });
      }
    },
    BasePart: {
      GetTouchingParts: () => new LT(),
      GetMass: o => o.p.Size.X * o.p.Size.Y * o.p.Size.Z * 0.7,
      ApplyImpulse: () => {},
      SetNetworkOwner: () => {}
    },
    Model: {
      GetBoundingBox: o => new MR([new CF(), new V3()]),
      GetExtentsSize: () => new V3(4, 5, 2),
      MoveTo: (o, v) => o.desc().forEach(d => {
        if (d.es('BasePart')) d.cambia('Position', v);
      })
    },
    Humanoid: {
      TakeDamage: (o, n) => o.__pon(enc('Health'), o.p.Health - numArg(n, 1, 'TakeDamage')),
      MoveTo: () => {},
      ChangeState: () => {},
      EquipTool: (o, t) => {
        if (o.padre) t.ponPadre(o.padre);
      },
      UnequipTools: () => {},
      LoadAnimation: () => tabla([], [['Play', () => {}], ['Stop', () => {}]])
    },
    Player: {
      Kick: (o, m) => {
        decir('log', '👢 ' + dec(o.p.Name) + ' fue expulsado' + (m ? ': ' + dec(tostr(m)) : ''));
        salirJugador(o);
      },
      LoadCharacter: o => crearPersonaje(o),
      GetMouse: () => tabla([], [['Hit', new CF()], ['Target', undefined]]),
      IsInGroup: () => false,
      GetRankInGroup: () => 0
    },
    Players: {
      GetPlayers: o => deLista(o.hijos.filter(c => c.ClassName === 'Player')),
      GetPlayerFromCharacter: (o, m) => o.hijos.find(c => c.ClassName === 'Player' && c.p.Character === m),
      GetPlayerByUserId: (o, id) => o.hijos.find(c => c.ClassName === 'Player' && c.p.UserId === id),
      FindFirstChild: (o, n, r) => MET.Instance.FindFirstChild(o, n, r),
      GetUserIdFromNameAsync: (o, n) => {
        const p = o.hijos.find(c => c.p.Name === n);
        return p ? p.p.UserId : 1000;
      },
      GetNameFromUserIdAsync: (o, id) => {
        const p = o.hijos.find(c => c.p.UserId === id);
        return p ? p.p.Name : enc('Usuario' + id);
      }
    },
    RemoteEvent: {
      FireServer: (o, ...a) => {
        const j = jugadorLocal();
        if (!j) throw err('FireServer: no hay ningún jugador conectado');
        o.senal('OnServerEvent').disparar([j].concat(a));
      },
      FireClient: (o, j, ...a) => {
        if (!(j instanceof Inst) || j.ClassName !== 'Player') throw err('FireClient: player argument must be a Player object');
        o.senal('OnClientEvent').disparar(a);
      },
      FireAllClients: (o, ...a) => o.senal('OnClientEvent').disparar(a)
    },
    RemoteFunction: {
      InvokeServer: fn(function* (o, ...a) {
        const f = o.p.OnServerInvoke;
        if (!f) throw err('OnServerInvoke no está definido en ' + o.ruta());
        return yield* call(f, [jugadorLocal()].concat(a));
      }),
      InvokeClient: fn(function* (o, j, ...a) {
        const f = o.p.OnClientInvoke;
        if (!f) throw err('OnClientInvoke no está definido en ' + o.ruta());
        return yield* call(f, a);
      })
    },
    BindableEvent: { Fire: (o, ...a) => o.senal('Event').disparar(a) },
    BindableFunction: {
      Invoke: fn(function* (o, ...a) {
        if (!o.p.OnInvoke) throw err('OnInvoke no está definido');
        return yield* call(o.p.OnInvoke, a);
      })
    },
    Sound: {
      Play: o => {
        o.cambia('Playing', true);
        decir('log', '🔊 Sonando: ' + dec(o.p.Name));
        programar(reloj.t + o.p.TimeLength, () => {
          o.p.Playing = false;
          o.senal('Ended').disparar([o.p.SoundId]);
        });
      },
      Stop: o => o.cambia('Playing', false),
      Pause: o => o.cambia('Playing', false),
      Resume: o => o.cambia('Playing', true)
    },
    Tool: { Activate: o => o.senal('Activated').disparar([]) },
    DataStoreService: {
      GetDataStore: (o, n, scope) => dataStore(dec(n) + (scope ? '/' + dec(scope) : '')),
      GetOrderedDataStore: (o, n) => dataStore('ordenado:' + dec(n), true),
      GetGlobalDataStore: () => dataStore('global')
    },
    HttpService: {
      JSONEncode: (o, v) => jsonEnc(v),
      JSONDecode: (o, s) => jsonDec(s),
      GenerateGUID: (o, llaves) => {
        const h = () => Math.floor(azar() * 16).toString(16).toUpperCase();
        const g = [8, 4, 4, 4, 12].map(n => Array.from({ length: n }, h).join('')).join('-');
        return enc(llaves === false ? g : '{' + g + '}');
      },
      UrlEncode: (o, s) => enc(encodeURIComponent(dec(s))),
      GetAsync: fn(function* (o, url) {
        if (!o.p.HttpEnabled) throw err('Http requests are not enabled. Enable via game settings');
        yield { espera: 0.2 };
        const r = pedirWeb(url);
        if (r.status >= 400) throw err('HTTP ' + r.status + ' (' + (r.status === 404 ? 'Not Found' : 'Error') + ')');
        return enc(r.body);
      }),
      PostAsync: fn(function* (o, url, cuerpo) {
        if (!o.p.HttpEnabled) throw err('Http requests are not enabled. Enable via game settings');
        yield { espera: 0.2 };
        const r = pedirWeb(url, 'POST', cuerpo ? dec(cuerpo) : '');
        if (r.status >= 400) throw err('HTTP ' + r.status);
        return enc(r.body);
      }),
      RequestAsync: fn(function* (o, t) {
        if (!o.p.HttpEnabled) throw err('Http requests are not enabled. Enable via game settings');
        yield { espera: 0.2 };
        const r = pedirWeb(ix(t, 'Url'), dec(ix(t, 'Method') || 'GET'), ix(t, 'Body') ? dec(ix(t, 'Body')) : '');
        return tabla([], [['Success', r.status < 400], ['StatusCode', r.status], ['Body', enc(r.body)], ['Headers', new LT()]]);
      })
    },
    RunService: {
      IsServer: () => true,
      IsClient: () => false,
      IsStudio: () => true,
      IsRunning: () => true
    },
    TweenService: {
      Create: (o, inst, info, metas) => {
        const tw = new Inst('Tween');
        tw.obj = inst;
        tw.info = info;
        tw.metas = metas;
        return tw;
      },
      GetValue: (o, a) => a
    },
    Tween: {
      Play: o => {
        const t = o.info instanceof TInfo ? o.info.Time : 1;
        programar(reloj.t + t, () => {
          o.metas.claves().forEach(k => o.obj.__pon(k, o.metas.get(k)));
          o.senal('Completed').disparar([ENUMS.__ix('PlaybackState').__ix('Completed')]);
        });
      },
      Cancel: () => {},
      Pause: () => {}
    },
    Debris: {
      AddItem: (o, i, t) => programar(reloj.t + (t === undefined ? 10 : t), () => {
        if (!i.muerto) MET.Instance.Destroy(i);
      })
    },
    CollectionService: {
      GetTagged: (o, t) => deLista(TODOS.filter(i => i.tags.has(t) && !i.muerto)),
      AddTag: (o, i, t) => i.tags.add(t),
      HasTag: (o, i, t) => i.tags.has(t),
      RemoveTag: (o, i, t) => i.tags.delete(t)
    },
    MarketplaceService: {
      PromptProductPurchase: () => decir('log', '🛒 Se abrió la ventana de compra'),
      PromptGamePassPurchase: () => decir('log', '🛒 Se abrió la ventana de compra'),
      UserOwnsGamePassAsync: () => false
    },
    BadgeService: { AwardBadge: (o, id, b) => decir('log', '🏅 Insignia ' + fmtNum(b) + ' otorgada') },
    UserInputService: { IsKeyDown: () => false, GetMouseLocation: () => new V2() }
  };
  const metodo = (o, n) => {
    for (const c of cadena(o.ClassName)) if (MET[c] && Object.prototype.hasOwnProperty.call(MET[c], n)) return MET[c][n];
    return null;
  };
  const DS = {};
  U.DS = DS;
  const copiaDS = v => {
    if (v === undefined) return undefined;
    if (v instanceof Inst) throw err('Cannot store Instance in data store. Data stores can only accept valid UTF-8 characters.');
    if (typeof v === 'function') throw err('Cannot store function in data store');
    return deJson(aJson(v));
  };
  const dataStore = (n, ordenado) => {
    if (!DS[n]) DS[n] = {};
    const d = DS[n];
    const llave = k => {
      if (typeof k === 'number') k = fmtNum(k);
      if (typeof k !== 'string') throw err('Argument 1 missing or nil');
      return dec(k);
    };
    const o = {
      __tipo: 'Instance',
      __str: () => n,
      __ix: k => {
        const m = {
          GetAsync: fn(function* (s, k) {
            yield { espera: 0.05 };
            return copiaDS(d[llave(k)]);
          }),
          SetAsync: fn(function* (s, k, v) {
            yield { espera: 0.05 };
            d[llave(k)] = copiaDS(v);
          }),
          UpdateAsync: fn(function* (s, k, f) {
            yield { espera: 0.05 };
            const nv = U.uno(yield* call(f, [copiaDS(d[llave(k)])]));
            if (nv !== undefined) d[llave(k)] = copiaDS(nv);
            return copiaDS(d[llave(k)]);
          }),
          IncrementAsync: fn(function* (s, k, x) {
            yield { espera: 0.05 };
            const v = (d[llave(k)] || 0) + (x === undefined ? 1 : x);
            d[llave(k)] = v;
            return v;
          }),
          RemoveAsync: fn(function* (s, k) {
            const v = d[llave(k)];
            delete d[llave(k)];
            return copiaDS(v);
          }),
          GetSortedAsync: (s, asc, tam) => {
            const l = Object.keys(d).map(k => tabla([], [['key', enc(k)], ['value', d[k]]])).sort((a, b) => (T(asc) ? a.get('value') - b.get('value') : b.get('value') - a.get('value'))).slice(0, tam || 50);
            return { __tipo: 'Instance', __str: () => 'Pages', __ix: q => (q === 'GetCurrentPage' ? () => deLista(l) : q === 'IsFinished' ? true : undefined) };
          }
        }[dec(k)];
        if (m) return m;
        if (k === 'Name') return enc(n);
        throw err(dec(k) + ' is not a valid member of DataStore');
      }
    };
    return o;
  };
  U.ds = (n, k) => {
    const v = DS[n] && DS[n][k];
    return v === undefined ? undefined : aJson(v);
  };

  let JUEGO = null;
  let alCerrar = [];
  const jugadorLocal = () => {
    const P = servicio('Players');
    return P.p.LocalPlayer || P.hijos.find(c => c.ClassName === 'Player');
  };
  const servicio = n => JUEGO.hijos.find(c => c.ClassName === n);
  const crearPersonaje = j => {
    const ws = servicio('Workspace');
    if (j.p.Character) MET.Instance.Destroy(j.p.Character);
    const m = new Inst('Model', dec(j.p.Name));
    const h = new Inst('Humanoid');
    h.p.DisplayName = j.p.Name;
    const raiz = new Inst('Part', 'HumanoidRootPart');
    raiz.p.Position = new V3(0, 3, 0);
    raiz.p.Size = new V3(2, 2, 1);
    const cab = new Inst('Part', 'Head');
    cab.p.Position = new V3(0, 4.5, 0);
    const torso = new Inst('Part', 'UpperTorso');
    const pie = new Inst('Part', 'LeftFoot');
    [h, raiz, cab, torso, pie].forEach(x => x.ponPadre(m));
    m.p.PrimaryPart = raiz;
    j.p.Character = m;
    m.ponPadre(ws);
    j.senal('CharacterAdded').disparar([m]);
    return m;
  };
  const entrarJugador = (nombre, id) => {
    const P = servicio('Players');
    const j = new Inst('Player', nombre);
    j.p.UserId = id;
    j.p.DisplayName = enc(nombre);
    const bp = new Inst('Backpack');
    bp.ponPadre(j);
    const pg = new Inst('PlayerGui');
    pg.ponPadre(j);
    const sg = servicio('StarterGui');
    if (sg) sg.hijos.forEach(c => c.clonar().ponPadre(pg));
    const sp = servicio('StarterPack');
    if (sp) sp.hijos.forEach(c => c.clonar().ponPadre(bp));
    j.ponPadre(P);
    if (!P.p.LocalPlayer) P.p.LocalPlayer = j;
    P.senal('PlayerAdded').disparar([j]);
    programar(reloj.t + 0.2, () => {
      if (j.padre) crearPersonaje(j);
    });
    return j;
  };
  const salirJugador = j => {
    const P = servicio('Players');
    if (j.padre !== P) return;
    P.senal('PlayerRemoving').disparar([j]);
    if (j.p.Character) MET.Instance.Destroy(j.p.Character);
    j.ponPadre(undefined);
    if (P.p.LocalPlayer === j) P.p.LocalPlayer = P.hijos.find(c => c.ClassName === 'Player');
  };
  const buscarRuta = r => {
    let x = JUEGO;
    for (const p of String(r).split('.')) {
      if (!x) return null;
      x = x.hijos.find(c => dec(c.p.Name) === p) || null;
    }
    return x;
  };
  U.buscar = r => {
    const x = buscarRuta(r);
    if (!x) return null;
    const o = {};
    Object.keys(x.p).forEach(k => {
      const v = x.p[k];
      o[k] = typeof v === 'string' ? dec(v) : v && v.__str && typeof v === 'object' ? v : v;
    });
    o.ClassName = x.ClassName;
    o.hijos = x.hijos.map(c => dec(c.p.Name));
    o.inst = x;
    return o;
  };
  const crearMundo = () => {
    TODOS.length = 0;
    JUEGO = new Inst('DataModel', 'Game');
    const mk = (c, n, p) => {
      const x = new Inst(c, n);
      if (p) x.ponPadre(p);
      return x;
    };
    SERVICIOS.slice(0, 14).forEach(s => mk(s, s, JUEGO));
    const ws = servicio('Workspace');
    const cam = mk('Camera', 'Camera', ws);
    ws.p.CurrentCamera = cam;
    const bp = mk('Part', 'Baseplate', ws);
    bp.p.Size = new V3(512, 20, 512);
    bp.p.Position = new V3(0, -10, 0);
    bp.p.Anchored = true;
    bp.p.Color = new C3(91 / 255, 91 / 255, 91 / 255);
    const sl = mk('SpawnLocation', 'SpawnLocation', ws);
    sl.p.Anchored = true;
    sl.p.Size = new V3(12, 1, 12);
    mk('Terrain', 'Terrain', ws);
    const sp = servicio('StarterPlayer');
    mk('StarterPlayerScripts', 'StarterPlayerScripts', sp);
    mk('StarterCharacterScripts', 'StarterCharacterScripts', sp);
    const sss = servicio('ServerScriptService');
    const sc = mk('Script', 'Script', sss);
    return sc;
  };
  const modulos = {};
  const cacheMod = new Map();
  U.modulo = (r, f) => {
    modulos[r] = f;
  };
  const requerir = fn(function* (m) {
    if (typeof m === 'string') {
      const n = dec(m);
      if (n === '@lune/fs') return LUNE_FS;
      if (n === '@lune/net') return NET;
      if (n === '@lune/serde') return SERDE;
      if (n === '@lune/process') return tabla([], [['args', new LT()], ['env', tabla([], [['USUARIO', 'axo']])], ['os', 'linux'], ['exit', c => { throw Object.assign(new Fin(), { codigo: c }); }]]);
      if (n === '@lune/stdio') return tabla([], [['write', s => decir('log', dec(s))], ['prompt', () => (entradas.length ? enc(String(entradas.shift())) : undefined)]]);
      if (n === '@lune/task') return TASK;
      throw err("Cobalto no conoce el módulo '" + n + "'");
    }
    if (!(m instanceof Inst) || m.ClassName !== 'ModuleScript') throw err('Attempted to call require with invalid argument(s).');
    if (cacheMod.has(m)) return cacheMod.get(m);
    const f = modulos[m.ruta()];
    if (!f) throw err('Requested module experienced an error while loading: el ModuleScript ' + m.ruta() + ' está vacío');
    const v = U.uno(yield* f());
    if (v === undefined) throw err('Module code did not return exactly one value');
    cacheMod.set(m, v);
    return v;
  });
  let entradas = [];

  const GLOBAL = () => {
    const G = Object.create(null);
    const print = (...a) => decir('log', a.map(x => dec(tostr(x))).join(' '));
    Object.assign(G, {
      print,
      warn: (...a) => decir('warn', a.map(x => dec(tostr(x))).join(' ')),
      error: (v, nivel) => {
        if (typeof v === 'string' && nivel !== 0) throw new LErr(pref() + v);
        throw new LErr(v);
      },
      assert: (v, m, ...r) => {
        if (!T(v)) throw new LErr(m === undefined ? 'assertion failed!' : m);
        return new MR([v, m].concat(r));
      },
      type: v => tipo(v),
      typeof: v => tipoR(v),
      tostring: v => tostr(v),
      tonumber: (v, b) => {
        if (b !== undefined) {
          const n = parseInt(dec(tostr(v)).trim(), b);
          return isNaN(n) ? undefined : n;
        }
        return aNum(v);
      },
      pairs: t => {
        if (!(t instanceof LT)) throw err("invalid argument #1 to 'pairs' (table expected, got " + tipoR(t) + ')');
        return new MR([NEXT, t, undefined]);
      },
      ipairs: t => {
        if (!(t instanceof LT) && !(t && t.__ix)) throw err("invalid argument #1 to 'ipairs' (table expected, got " + tipoR(t) + ')');
        return new MR([IPAIRS, t, 0]);
      },
      next: NEXT,
      select: (n, ...a) => {
        if (n === '#') return a.length;
        n = numArg(n, 1, 'select');
        if (n < 0) n = a.length + n + 1;
        if (n < 1) throw err("invalid argument #1 to 'select' (index out of range)");
        return new MR(a.slice(n - 1));
      },
      unpack: TABLE.get('unpack'),
      rawget: (t, k) => t.get(k),
      rawset: (t, k, v) => {
        t.set(k, v);
        return t;
      },
      rawequal: (a, b) => a === b,
      rawlen: t => (typeof t === 'string' ? t.length : t.n),
      setmetatable: (t, m) => {
        if (!(t instanceof LT)) throw err("invalid argument #1 to 'setmetatable' (table expected, got " + tipoR(t) + ')');
        if (t.mt && t.mt.get('__metatable') !== undefined) throw err('cannot change a protected metatable');
        t.mt = m || null;
        return t;
      },
      getmetatable: t => {
        if (!(t instanceof LT) || !t.mt) return undefined;
        const p = t.mt.get('__metatable');
        return p !== undefined ? p : t.mt;
      },
      pcall: fn(function* (f, ...a) {
        try {
          const r = yield* call(f, a);
          return new MR([true].concat(todos(r === undefined ? new MR([]) : r)));
        } catch (e) {
          if (e && (e.__fin || e.__duro)) throw e;
          return new MR([false, valorErr(e)]);
        }
      }, 'pcall'),
      xpcall: fn(function* (f, h, ...a) {
        try {
          const r = yield* call(f, a);
          return new MR([true].concat(todos(r === undefined ? new MR([]) : r)));
        } catch (e) {
          if (e && (e.__fin || e.__duro)) throw e;
          return new MR([false].concat(todos(yield* call(h, [valorErr(e)]))));
        }
      }, 'xpcall'),
      require: requerir,
      tick: () => 1767225600 + reloj.t,
      time: () => reloj.t,
      elapsedTime: () => reloj.t,
      wait: TASK.get('wait'),
      spawn: f => lanzar(f, []),
      delay: (t, f) => programar(reloj.t + (t || 0), () => lanzar(f, [])),
      collectgarbage: () => 0,
      gcinfo: () => 1024,
      newproxy: () => new LT(),
      string: STR,
      table: TABLE,
      math: MATH,
      coroutine: COROUTINE,
      task: TASK,
      os: OS,
      utf8: UTF8,
      bit32: BIT,
      debug: defs(new LT(), { traceback: m => (m === undefined ? '' : m), info: () => undefined, profilebegin: () => {}, profileend: () => {} }),
      Enum: ENUMS,
      Instance: defs(new LT(), {
        new: (c, p) => {
          const n = dec(strArg(c, 1, 'Instance.new'));
          if (!CLASES[n] || NO_CREABLES.has(n)) throw err('Unable to create an Instance of type "' + n + '"');
          const x = new Inst(n);
          if (p !== undefined) x.__pon(enc('Parent'), p);
          return x;
        }
      }),
      Vector3: defs(new LT(), { new: (x, y, z) => new V3(x || 0, y || 0, z || 0), FromNormalId: () => new V3(0, 1, 0) }),
      Vector2: defs(new LT(), { new: (x, y) => new V2(x || 0, y || 0) }),
      Color3: defs(new LT(), {
        new: (r, g, b) => new C3(r || 0, g || 0, b || 0),
        fromRGB: (r, g, b) => new C3((r || 0) / 255, (g || 0) / 255, (b || 0) / 255),
        fromHSV: (h, s, v) => {
          const f = n => {
            const k = (n + h * 6) % 6;
            return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
          };
          return new C3(f(5), f(3), f(1));
        },
        fromHex: h => {
          const x = dec(h).replace('#', '');
          return new C3(parseInt(x.slice(0, 2), 16) / 255, parseInt(x.slice(2, 4), 16) / 255, parseInt(x.slice(4, 6), 16) / 255);
        }
      }),
      BrickColor: defs(new LT(), {
        new: (a, g, b) => (typeof a === 'string' ? new Brick(dec(a)) : g !== undefined ? brickDe(new C3(a, g, b)) : new Brick('Medium stone grey')),
        random: () => new Brick(Object.keys(BRICK)[Math.floor(azar() * Object.keys(BRICK).length)]),
        Red: () => new Brick('Bright red'),
        Blue: () => new Brick('Bright blue'),
        Green: () => new Brick('Bright green'),
        Yellow: () => new Brick('Bright yellow'),
        White: () => new Brick('White'),
        Black: () => new Brick('Black'),
        Gray: () => new Brick('Medium stone grey')
      }),
      CFrame: defs(new LT(), {
        new: (x, y, z) => (x instanceof V3 ? new CF(x) : new CF(new V3(x || 0, y || 0, z || 0))),
        Angles: (x, y, z) => new CF(new V3(), [x || 0, y || 0, z || 0]),
        fromEulerAnglesXYZ: (x, y, z) => new CF(new V3(), [x || 0, y || 0, z || 0]),
        lookAt: a => new CF(a)
      }),
      UDim2: defs(new LT(), {
        new: (a, b, c, d) => new UD2(a, b, c, d),
        fromScale: (a, b) => new UD2(a, 0, b, 0),
        fromOffset: (a, b) => new UD2(0, a, 0, b)
      }),
      UDim: defs(new LT(), { new: (s, o) => tabla([], [['Scale', s || 0], ['Offset', o || 0]]) }),
      TweenInfo: defs(new LT(), { new: t => new TInfo(t) }),
      Random: defs(new LT(), { new: s => new Rnd(s === undefined ? Math.floor(azar() * 1e9) : s) }),
      NumberRange: defs(new LT(), { new: (a, b) => tabla([], [['Min', a], ['Max', b === undefined ? a : b]]) }),
      ColorSequence: defs(new LT(), { new: c => c }),
      NumberSequence: defs(new LT(), { new: c => c }),
      DateTime: defs(new LT(), { now: () => tabla([], [['UnixTimestamp', 1767225600 + Math.floor(reloj.t)], ['UnixTimestampMillis', (1767225600 + reloj.t) * 1000]]) })
    });
    Object.keys(G).forEach(k => {
      if (typeof G[k] === 'function') {
        G[k].__nombre = G[k].__nombre || k;
        G[k].__builtin = true;
      }
    });
    G._G = new LT();
    G.shared = new LT();
    G._VERSION = 'Luau';
    return G;
  };

  let cfg = {};
  U.iniciar = c => {
    cfg = c || {};
    U.ln = 0;
    U.co = null;
    U.callar = false;
    vueltas = 0;
    semilla = 0;
    reloj.t = 0;
    hilos.length = 0;
    eventos.length = 0;
    alCerrar = [];
    errorFatal = null;
    servidor = null;
    respuestas.length = 0;
    Object.keys(DS).forEach(k => delete DS[k]);
    Object.keys(WEB).forEach(k => delete WEB[k]);
    Object.keys(modulos).forEach(k => delete modulos[k]);
    cacheMod.clear();
    entradas = (cfg.entradas || []).slice();
    FS.archivos.clear();
    FS.carpetas = new Set(['']);
    Object.entries(cfg.archivos || {}).forEach(([k, v]) => {
      const r = ruta(enc(k));
      if (/\/$/.test(k) || v === null) mkdirs(r);
      else {
        mkdirs(padre(r));
        FS.archivos.set(r, enc(v));
      }
    });
    const sim = cfg.sim || {};
    Object.assign(WEB, { 'https://api.cobalto.dev/saludo': { mensaje: '¡Hola desde el servidor!' }, 'https://api.cobalto.dev/hora': { hora: '12:00', zona: 'UTC' }, 'https://api.cobalto.dev/jugador/1': { nombre: 'Axo', nivel: 7, monedas: 250 } }, sim.web || {});
    const sc = crearMundo();
    U.G = GLOBAL();
    U.G.game = JUEGO;
    U.G.Game = JUEGO;
    U.G.workspace = servicio('Workspace');
    U.G.Workspace = U.G.workspace;
    U.G.script = sc;
    if (sim.ds) Object.entries(sim.ds).forEach(([n, d]) => {
      DS[n] = {};
      Object.entries(d).forEach(([k, v]) => {
        DS[n][k] = deJson(v);
      });
    });
  };
  U.correr = (pre, modsFn, main) => {
    if (typeof main !== 'function') {
      main = modsFn;
      modsFn = null;
    }
    const sim = cfg.sim || {};
    const limite = sim.fin || 12;
    let res = null;
    try {
      if (modsFn) modsFn();
      if (pre) {
        U.callar = true;
        const g = pre();
        let r = g.next();
        while (!r.done) r = g.next(0);
        U.callar = false;
      }
      const jugadores = sim.jugadores === undefined ? ['Axo'] : sim.jugadores;
      jugadores.forEach((j, i) => programar(sim.entra !== undefined ? sim.entra : 1 + i * 0.5, () => entrarJugador(enc(j), i + 1)));
      (sim.eventos || []).forEach(ev => programar(ev[0], () => simEvento(ev)));
      (sim.peticiones || []).forEach((p, i) => programar(p.t !== undefined ? p.t : 2 + i * 0.5, () => {
        if (!servidor) throw new LErr('No hay ningún servidor escuchando. Usa net.serve(...)');
        const r = atender(p.metodo || 'GET', p.ruta || '/', p.cuerpo || '', p.cabeceras);
        decir('log', '🌐 ' + (p.metodo || 'GET') + ' ' + (p.ruta || '/') + ' → ' + r.status + ': ' + dec(r.body));
      }));
      const hm = nuevoHilo(main(), 0);
      paso(hm);
      let cerrado = false;
      while (true) {
        let h = null;
        hilos.forEach(x => {
          if (!h || x.wake < h.wake || (x.wake === h.wake && x.seq < h.seq)) h = x;
        });
        let e = null;
        eventos.forEach(x => {
          if (!e || x.t < e.t || (x.t === e.t && x.seq < e.seq)) e = x;
        });
        const th = h && h.wake !== Infinity ? h.wake : Infinity;
        const te = e ? e.t : Infinity;
        const prox = Math.min(th, te);
        if (prox === Infinity || prox > limite) {
          if (cerrado) break;
          cerrado = true;
          reloj.t = Math.max(reloj.t, Math.min(prox, limite));
          eventos.length = 0;
          hilos.length = 0;
          const P = servicio('Players');
          P.hijos.filter(c => c.ClassName === 'Player').forEach(j => P.senal('PlayerRemoving').disparar([j]));
          alCerrar.forEach(f => lanzar(f, []));
          let n = 0;
          while (hilos.length && n++ < 10000) {
            let h2 = null;
            hilos.forEach(x => {
              if (x.wake !== Infinity && (!h2 || x.wake < h2.wake)) h2 = x;
            });
            if (!h2) break;
            reloj.t = Math.max(reloj.t, h2.wake);
            paso(h2);
          }
          break;
        }
        if (te <= th) {
          eventos.splice(eventos.indexOf(e), 1);
          reloj.t = Math.max(reloj.t, e.t);
          try {
            e.f();
          } catch (x) {
            if (x && x.__fin) throw x;
            if (!errorFatal) errorFatal = x;
            throw new Fin();
          }
        } else {
          reloj.t = Math.max(reloj.t, h.wake);
          paso(h);
        }
      }
    } catch (e) {
      if (!(e && e.__fin)) res = e;
    }
    if (errorFatal) res = errorFatal;
    if (res) {
      if (res.__lerr) {
        const ex = new Error(res.__texto);
        ex.__texto = res.__texto;
        ex.__linea = lineaDe(res.__texto);
        ex.name = 'Error';
        throw ex;
      }
      if (res instanceof RangeError) {
        const ex = new Error('stack overflow');
        ex.__texto = pref() + 'stack overflow';
        ex.__linea = U.ln;
        throw ex;
      }
      throw res;
    }
  };
  const lineaDe = t => {
    const m = /Script:(\d+):/.exec(t || '');
    return m ? Number(m[1]) : null;
  };
  const simEvento = ev => {
    const [, tipoEv, a, b, ...resto] = ev;
    const P = servicio('Players');
    const jug = n => P.hijos.find(c => c.ClassName === 'Player' && dec(c.p.Name) === n);
    if (tipoEv === 'jugador') entrarJugador(enc(a), P.hijos.length + 1);
    else if (tipoEv === 'salir') {
      const j = jug(a);
      if (j) salirJugador(j);
    } else if (tipoEv === 'tocar') {
      const parte = servicio('Workspace').desc().find(x => dec(x.p.Name) === a);
      if (!parte) return;
      const j = jug(b || 'Axo');
      const golpe = j && j.p.Character ? j.p.Character.hijos.find(c => dec(c.p.Name) === 'LeftFoot') : (() => {
        const x = new Inst('Part', b || 'Roca');
        x.ponPadre(servicio('Workspace'));
        return x;
      })();
      decir('log', '👟 ' + (b || 'Algo') + ' tocó ' + a);
      parte.senal('Touched').disparar([golpe]);
    } else if (tipoEv === 'remoto') {
      const r = JUEGO.desc().find(x => x.es('RemoteEvent') && dec(x.p.Name) === a);
      if (!r) throw new LErr('No existe el RemoteEvent "' + a + '"');
      r.senal('OnServerEvent').disparar([jug(b || 'Axo')].concat((resto[0] || []).map(v => (typeof v === 'string' ? enc(v) : v))));
    } else if (tipoEv === 'clic') {
      const x = JUEGO.desc().find(i => (i.es('TextButton') || i.es('ImageButton')) && dec(i.p.Name) === a && !i.desc().length);
      const y = x || JUEGO.desc().find(i => i.ClassName === 'ClickDetector' && i.padre && dec(i.padre.p.Name) === a);
      if (!y) return;
      if (y.ClassName === 'ClickDetector') y.senal('MouseClick').disparar([jug(b || 'Axo')]);
      else {
        y.senal('Activated').disparar([]);
        y.senal('MouseButton1Click').disparar([]);
      }
    } else if (tipoEv === 'prompt') {
      const x = JUEGO.desc().find(i => i.ClassName === 'ProximityPrompt' && (dec(i.p.Name) === a || (i.padre && dec(i.padre.p.Name) === a)));
      if (x) x.senal('Triggered').disparar([jug(b || 'Axo')]);
    } else if (tipoEv === 'chat') {
      const j = jug(a);
      if (j) j.senal('Chatted').disparar([enc(b)]);
    } else if (tipoEv === 'daño') {
      const j = jug(a);
      if (j && j.p.Character) {
        const h = j.p.Character.hijos.find(c => c.ClassName === 'Humanoid');
        MET.Humanoid.TakeDamage(h, b);
      }
    }
  };
  return U;
})();
if (typeof self !== 'undefined') self.__U = __U;
