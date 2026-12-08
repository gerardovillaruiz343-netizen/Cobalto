const CLike = (() => {
  class ErrC extends Error {
    constructor(msg, linea) {
      super(msg);
      this.linea = linea;
    }
  }
  const OPS = ['<<=', '>>=', '...', '??=', '->', '::', '++', '--', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '??', '?.', '=>', '+', '-', '*', '/', '%', '<', '>', '=', '!', '&', '|', '^', '~', '?', ':', ';', ',', '.', '(', ')', '{', '}', '[', ']', '#', '@'];
  const ESC = { n: '\n', t: '\t', r: '\r', '0': '\0', '\\': '\\', "'": "'", '"': '"', a: '\x07', b: '\b', f: '\f', v: '\v', '?': '?' };

  function lex(src, lang) {
    const T = [];
    let i = 0;
    let l = 1;
    const n = src.length;
    const macros = {};
    const push = (t, v, x) => T.push(Object.assign({ t, v, l }, x || {}));
    const escape = () => {
      const c = src[i + 1];
      if (c === 'x') {
        const m = /^[0-9a-fA-F]+/.exec(src.slice(i + 2));
        i += 2 + m[0].length;
        return String.fromCharCode(parseInt(m[0], 16));
      }
      if (c === 'u') {
        const h = src.slice(i + 2, i + 6);
        i += 6;
        return String.fromCharCode(parseInt(h, 16));
      }
      if (c in ESC) {
        i += 2;
        return ESC[c];
      }
      throw new ErrC('Escape desconocido \\' + c, l);
    };
    const cadena = (verb) => {
      let s = '';
      const l0 = l;
      while (true) {
        if (i >= n) throw new ErrC('Falta cerrar el texto con "', l0);
        const c = src[i];
        if (verb) {
          if (c === '"') {
            if (src[i + 1] === '"') {
              s += '"';
              i += 2;
              continue;
            }
            break;
          }
          if (c === '\n') l++;
          s += c;
          i++;
          continue;
        }
        if (c === '\n') throw new ErrC('Falta cerrar el texto con "', l0);
        if (c === '"') break;
        if (c === '\\') s += escape();
        else {
          s += c;
          i++;
        }
      }
      i++;
      return s;
    };
    while (i < n) {
      const c = src[i];
      if (c === '\n') {
        l++;
        i++;
        continue;
      }
      if (/\s/.test(c)) {
        i++;
        continue;
      }
      if (c === '/' && src[i + 1] === '/') {
        while (i < n && src[i] !== '\n') i++;
        continue;
      }
      if (c === '/' && src[i + 1] === '*') {
        const f = src.indexOf('*/', i + 2);
        if (f < 0) throw new ErrC('Falta cerrar el comentario con */', l);
        l += (src.slice(i, f).match(/\n/g) || []).length;
        i = f + 2;
        continue;
      }
      if (c === '#' && lang !== 'cs') {
        let j = i;
        while (j < n && src[j] !== '\n') j++;
        const linea = src.slice(i, j).trim();
        const m = /^#\s*define\s+([A-Za-z_]\w*)(\(?)\s*(.*)$/.exec(linea);
        if (m) {
          if (m[2]) throw new ErrC('Cobalto no conoce macros con parámetros. Usa una función.', l);
          macros[m[1]] = lex(m[3], lang).slice(0, -1).map(t => Object.assign(t, { l }));
        } else push('pp', linea);
        i = j;
        continue;
      }
      if (c === '#' && lang === 'cs') {
        while (i < n && src[i] !== '\n') i++;
        continue;
      }
      if (/[A-Za-z_]/.test(c) || (c === '@' && lang === 'cs' && /[A-Za-z_]/.test(src[i + 1] || ''))) {
        if (c === '@') i++;
        let j = i;
        while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++;
        const w = src.slice(i, j);
        i = j;
        if (macros[w]) {
          macros[w].forEach(t => T.push(Object.assign({}, t, { l })));
          continue;
        }
        push('id', w);
        continue;
      }
      if (/\d/.test(c) || (c === '.' && /\d/.test(src[i + 1] || ''))) {
        const m = /^0[xX][0-9a-fA-F']+|^0[bB][01']+|^(\d[\d']*)?(\.\d*)?([eE][+-]?\d+)?/.exec(src.slice(i));
        let s = m[0].replace(/'/g, '');
        i += m[0].length;
        let v = /^0[bB]/.test(s) ? parseInt(s.slice(2), 2) : Number(s);
        let t = /[.eE]/.test(s) && !/^0[xX]/.test(s) ? 'double' : 'int';
        const suf = /^[uUlLfFdDmM]+/.exec(src.slice(i));
        if (suf) {
          i += suf[0].length;
          const x = suf[0].toLowerCase();
          if (x.indexOf('f') >= 0) t = 'float';
          else if (x.indexOf('d') >= 0 || x.indexOf('m') >= 0) t = 'double';
          else if (x.indexOf('l') >= 0 && t === 'int') t = 'long';
        }
        if (/^0\d/.test(s) && t === 'int') v = parseInt(s, 8);
        if (t === 'int' && Math.abs(v) > 2147483647) t = 'long';
        push('num', v, { nt: t });
        if (/[A-Za-z_]/.test(src[i] || '')) throw new ErrC('Número mal escrito: ' + m[0] + src[i], l);
        continue;
      }
      if (c === "'") {
        i++;
        let v;
        if (src[i] === '\\') v = escape();
        else {
          v = src[i];
          i++;
        }
        if (src[i] !== "'") throw new ErrC(lang === 'cs' ? 'Un char lleva un solo carácter entre comillas simples. Para textos usa comillas dobles: "hola"' : 'Un char lleva un solo carácter entre comillas simples. Para textos usa comillas dobles: "hola"', l);
        i++;
        push('chr', v.charCodeAt(0));
        continue;
      }
      if (lang === 'cs' && (c === '$' || (c === '@' && src[i + 1] === '$')) && (src[i + 1] === '"' || src[i + 2] === '"' || (src[i + 1] === '@' && src[i + 2] === '"'))) {
        const verb = src.slice(i, i + 3).indexOf('@') >= 0;
        i += verb ? 3 : 2;
        const l0 = l;
        const partes = [];
        let s = '';
        while (true) {
          if (i >= n) throw new ErrC('Falta cerrar el texto con "', l0);
          const ch = src[i];
          if (ch === '"') {
            if (verb && src[i + 1] === '"') {
              s += '"';
              i += 2;
              continue;
            }
            break;
          }
          if (!verb && ch === '\n') throw new ErrC('Falta cerrar el texto con "', l0);
          if (ch === '{' && src[i + 1] === '{') {
            s += '{';
            i += 2;
            continue;
          }
          if (ch === '}' && src[i + 1] === '}') {
            s += '}';
            i += 2;
            continue;
          }
          if (ch === '{') {
            partes.push(s);
            s = '';
            let p = 1;
            let j = i + 1;
            let ternario = 0;
            let corte = -1;
            while (j < n && p) {
              const x = src[j];
              if (x === '"') {
                j++;
                while (j < n && src[j] !== '"') j += src[j] === '\\' ? 2 : 1;
              } else if (x === '(' || x === '[' || x === '{') p++;
              else if (x === ')' || x === ']' || x === '}') p--;
              else if (x === '?' && p === 1) ternario++;
              else if ((x === ':' || x === ',') && p === 1 && corte < 0) {
                if (x === ':' && ternario) ternario--;
                else corte = j;
              }
              if (p) j++;
            }
            if (p) throw new ErrC('Falta cerrar { dentro del texto $"..."', l0);
            const expr = src.slice(i + 1, corte >= 0 ? corte : j);
            let resto = corte >= 0 ? src.slice(corte, j) : '';
            let ancho = null;
            let fmt = null;
            const ma = /^,\s*(-?\d+)/.exec(resto);
            if (ma) {
              ancho = Number(ma[1]);
              resto = resto.slice(ma[0].length);
            }
            if (resto[0] === ':') fmt = resto.slice(1);
            partes.push({ src: expr, l, ancho, fmt });
            i = j + 1;
            continue;
          }
          if (!verb && ch === '\\') {
            s += escape();
            continue;
          }
          if (ch === '\n') l++;
          s += ch;
          i++;
        }
        i++;
        partes.push(s);
        T.push({ t: 'interp', v: partes, l: l0 });
        continue;
      }
      if (c === '"' || (c === '@' && src[i + 1] === '"' && lang === 'cs')) {
        const verb = c === '@';
        i += verb ? 2 : 1;
        const l0 = l;
        const s = cadena(verb);
        const prev = T[T.length - 1];
        if (prev && prev.t === 'str' && lang !== 'cs') prev.v += s;
        else T.push({ t: 'str', v: s, l: l0 });
        continue;
      }
      const op = OPS.find(o => src.startsWith(o, i));
      if (!op) throw new ErrC('Símbolo inesperado: ' + c, l);
      if (op === '?.' && /\d/.test(src[i + 2] || '')) {
        push('op', '?');
        i += 1;
        continue;
      }
      push('op', op);
      i += op.length;
    }
    push('eof', '<fin>');
    return T;
  }

  const PRIM = {
    c: ['int', 'char', 'double', 'float', 'void', 'long', 'short', 'unsigned', 'signed', 'bool', '_Bool', 'size_t', 'FILE', 'DIR'],
    cpp: ['int', 'char', 'double', 'float', 'void', 'long', 'short', 'unsigned', 'signed', 'bool', 'size_t', 'auto', 'string', 'vector', 'map', 'unordered_map', 'set', 'unordered_set', 'pair', 'stack', 'queue', 'ifstream', 'ofstream', 'fstream', 'ostream', 'istream', 'exception', 'runtime_error', 'invalid_argument', 'out_of_range', 'logic_error', 'function', 'FILE', 'path', 'directory_entry', 'stringstream', 'istringstream', 'ostringstream', 'array'],
    cs: ['int', 'char', 'double', 'float', 'decimal', 'void', 'long', 'short', 'byte', 'uint', 'bool', 'string', 'String', 'object', 'var', 'dynamic', 'List', 'Dictionary', 'HashSet', 'Queue', 'Stack', 'StringBuilder', 'Func', 'Action', 'Exception', 'StreamWriter', 'StreamReader', 'Random', 'WebApplication', 'WebApplicationBuilder', 'IResult', 'Int32', 'Double', 'Boolean', 'KeyValuePair', 'Predicate', 'IEnumerable', 'IList', 'Tuple', 'FileInfo', 'DirectoryInfo', 'HttpContext', 'HttpRequest']
  };
  const EXC_CS = ['Exception', 'FormatException', 'DivideByZeroException', 'IndexOutOfRangeException', 'ArgumentOutOfRangeException', 'ArgumentException', 'ArgumentNullException', 'KeyNotFoundException', 'NullReferenceException', 'InvalidOperationException', 'FileNotFoundException', 'DirectoryNotFoundException', 'IOException', 'OverflowException', 'NotImplementedException', 'InvalidCastException', 'UnauthorizedAccessException'];
  const EXC_CPP = ['exception', 'runtime_error', 'invalid_argument', 'out_of_range', 'logic_error', 'length_error', 'domain_error', 'overflow_error', 'bad_alloc'];

  class Parser {
    constructor(T, lang) {
      this.T = T;
      this.i = 0;
      this.L = lang;
      this.tipos = new Set(PRIM[lang]);
      if (lang === 'cs') EXC_CS.forEach(e => this.tipos.add(e));
      if (lang === 'cpp') EXC_CPP.forEach(e => this.tipos.add(e));
      this.alias = {};
      this.incluidos = [];
      for (let k = 0; k < T.length - 1; k++) {
        const t = T[k];
        if (t.t === 'id' && (t.v === 'struct' || t.v === 'class' || t.v === 'enum' || t.v === 'interface' || t.v === 'record') && T[k + 1].t === 'id') this.tipos.add(T[k + 1].v === 'class' && T[k + 2] ? T[k + 2].v : T[k + 1].v);
        if (t.t === 'id' && t.v === 'typedef') {
          let p = 0;
          let j = k + 1;
          while (j < T.length && !(T[j].v === ';' && p === 0)) {
            if (T[j].v === '{') p++;
            if (T[j].v === '}') p--;
            j++;
          }
          if (T[j - 1] && T[j - 1].t === 'id') this.tipos.add(T[j - 1].v);
        }
      }
    }
    get t() { return this.T[this.i]; }
    ver(k) { return this.T[Math.min(this.i + (k || 0), this.T.length - 1)]; }
    es(v, k) {
      const t = this.ver(k);
      return (t.t === 'op' || t.t === 'id') && t.v === v;
    }
    sig() { return this.T[this.i++]; }
    error(m, t) { throw new ErrC(m, (t || this.t).l); }
    desc(t) {
      if (t.t === 'eof') return 'el final del código';
      if (t.t === 'str') return 'un texto';
      return '«' + t.v + '»';
    }
    espera(v, ctx) {
      if (this.es(v)) return this.sig();
      const t = this.t;
      if (v === ';') {
        const p = this.T[this.i - 1];
        this.error('Falta un punto y coma ; al final de la línea ' + p.l, p);
      }
      if (v === '}' && t.t === 'eof') this.error('Falta cerrar una llave }' + (ctx ? ' ' + ctx : ''));
      if (v === ')' && t.t === 'op' && t.v === ';') this.error('Falta cerrar el paréntesis )');
      this.error('Se esperaba «' + v + '»' + (ctx ? ' ' + ctx : '') + ' pero llegó ' + this.desc(t));
    }
    nombre(ctx) {
      if (this.t.t === 'id') return this.sig().v;
      this.error('Se esperaba un nombre' + (ctx ? ' ' + ctx : '') + ' pero llegó ' + this.desc(this.t));
    }
    cierraAngulo() {
      if (this.es('>')) return this.sig();
      if (this.es('>>')) {
        const t = this.t;
        this.T.splice(this.i, 1, { t: 'op', v: '>', l: t.l }, { t: 'op', v: '>', l: t.l });
        return this.sig();
      }
      if (this.es('>=') || this.es('>>=')) this.error('Escribe un espacio entre > y =');
      this.espera('>');
    }
    esTipoNombre(t) {
      if (!t || t.t !== 'id') return false;
      if (this.tipos.has(t.v)) return true;
      if (t.v === 'std' || t.v === 'const' || t.v === 'struct' || t.v === 'static' || t.v === 'unsigned') return true;
      if (this.alias[t.v]) return true;
      return false;
    }
    tipoBase() {
      const t = this.t;
      let n;
      let mods = [];
      while (this.es('const') || this.es('static') || this.es('constexpr') || this.es('volatile') || this.es('readonly') || this.es('inline') || this.es('mutable')) mods.push(this.sig().v);
      if (this.es('struct') || this.es('enum')) this.sig();
      if (this.es('std') && this.es('::', 1)) {
        this.sig();
        this.sig();
      }
      if (this.t.t === 'id' && this.alias[this.t.v] && this.es('::', 1)) {
        this.sig();
        this.sig();
      }
      if (this.es('filesystem') && this.es('::', 1)) {
        this.sig();
        this.sig();
      }
      if (this.es('System') && this.es('.', 1)) {
        this.sig();
        this.sig();
      }
      if (this.es('unsigned') || this.es('signed')) {
        this.sig();
        n = 'int';
        if (this.es('int') || this.es('char') || this.es('long') || this.es('short')) n = this.sig().v;
        if (n === 'long' && this.es('long')) this.sig();
        if ((n === 'long' || n === 'short') && this.es('int')) this.sig();
        return { n: n === 'short' ? 'int' : n, args: [], mods };
      }
      if (this.es('long')) {
        this.sig();
        if (this.es('long')) this.sig();
        if (this.es('double')) {
          this.sig();
          return { n: 'double', args: [], mods };
        }
        if (this.es('int')) this.sig();
        return { n: 'long', args: [], mods };
      }
      if (this.es('short')) {
        this.sig();
        if (this.es('int')) this.sig();
        return { n: 'int', args: [], mods };
      }
      if (this.t.t !== 'id') return null;
      n = this.sig().v;
      if (n === 'String') n = 'string';
      if (n === 'Int32') n = 'int';
      if (n === 'Double') n = 'double';
      if (n === 'Boolean') n = 'bool';
      if (n === '_Bool') n = 'bool';
      const args = [];
      if (n === 'function' && this.es('<')) {
        this.sig();
        const ret = this.tipo();
        this.espera('(');
        while (!this.es(')')) {
          args.push(this.tipo());
          if (this.es(',')) this.sig();
          else break;
        }
        this.espera(')');
        this.cierraAngulo();
        args.push(ret);
        return { n, args, mods, l: t.l };
      }
      if (this.es('<') && (this.tipos.has(n) || /^[A-Z]/.test(n))) {
        this.sig();
        while (!this.es('>') && !this.es('>>')) {
          if (this.t.t === 'num') {
            args.push({ n: String(this.sig().v), args: [] });
          } else {
            const a = this.tipo();
            if (!a) this.error('Tipo mal escrito dentro de < >');
            args.push(a);
          }
          if (this.es(',')) this.sig();
          else break;
        }
        this.cierraAngulo();
      }
      return { n, args, mods, l: t.l };
    }
    tipo() {
      const b = this.tipoBase();
      if (!b) return null;
      if (b.n === 'function' && b.args.length === 0 && this.es('(')) return null;
      let ptr = 0;
      while (true) {
        if (this.es('const')) {
          this.sig();
          continue;
        }
        if (this.es('*')) {
          this.sig();
          ptr++;
          continue;
        }
        break;
      }
      let ref = false;
      if (this.es('&') && this.L === 'cpp') {
        this.sig();
        ref = true;
      } else if (this.es('&&') && this.L === 'cpp') {
        this.sig();
        ref = true;
      }
      let nul = false;
      if (this.L === 'cs' && this.es('?') && (this.ver(1).t === 'id' || this.es('[', 1) || this.es('>', 1) || this.es(',', 1) || this.es(')', 1))) {
        this.sig();
        nul = true;
      }
      let dims = 0;
      if (this.L === 'cs') {
        while (this.es('[') && this.es(']', 1)) {
          this.sig();
          this.sig();
          dims++;
        }
      }
      return Object.assign(b, { ptr, ref, dims, nul });
    }
    intentaTipo() {
      const g = this.i;
      try {
        if (!this.esTipoNombre(this.t) && !(this.t.t === 'id' && /^[A-Z]/.test(this.t.v) && this.L === 'cs')) return null;
        const t = this.tipo();
        if (t && this.t.t === 'id' && (this.L !== 'cs' || !['in', 'is', 'as'].includes(this.t.v))) return t;
        if (t && this.L === 'cpp' && this.es('[') && false) return t;
      } catch (e) {
        if (!(e instanceof ErrC)) throw e;
      }
      this.i = g;
      return null;
    }
    programa() {
      const decls = [];
      while (this.t.t !== 'eof') {
        const d = this.declTop();
        if (Array.isArray(d)) decls.push(...d);
        else if (d) decls.push(d);
      }
      return { decls, incluidos: this.incluidos };
    }
    declTop(dentroNs) {
      const t = this.t;
      if (t.t === 'pp') {
        this.sig();
        const m = /^#\s*include\s*[<"]([^>"]+)[>"]/.exec(t.v);
        if (m) this.incluidos.push(m[1]);
        else if (!/^#\s*(pragma|ifndef|ifdef|endif|if|else|undef)/.test(t.v)) this.error('Cobalto no entiende esta línea: ' + t.v, t);
        return null;
      }
      if (this.es(';')) {
        this.sig();
        return null;
      }
      if (this.es('using')) {
        if (this.L === 'cs' && (this.es('(', 1) || this.esTipoNombre(this.ver(1)) && this.ver(2).t === 'id')) return { k: 'stmts', s: [this.sentencia()] };
        this.sig();
        if (this.es('namespace')) {
          this.sig();
          this.nombreCalificado();
          this.espera(';');
          return null;
        }
        if (this.es('static')) this.sig();
        if (this.t.t === 'id' && this.es('=', 1)) {
          const a = this.sig().v;
          this.sig();
          const r = this.nombreCalificado();
          this.alias[a] = r;
          this.espera(';');
          return null;
        }
        this.nombreCalificado();
        this.espera(';');
        return null;
      }
      if (this.es('namespace')) {
        this.sig();
        if (this.t.t === 'id' && this.es('=', 1)) {
          const a = this.sig().v;
          this.sig();
          this.alias[a] = this.nombreCalificado();
          this.espera(';');
          return null;
        }
        this.nombreCalificado();
        if (this.es(';')) {
          this.sig();
          return null;
        }
        this.espera('{');
        const r = [];
        while (!this.es('}')) {
          if (this.t.t === 'eof') this.espera('}');
          const d = this.declTop(true);
          if (Array.isArray(d)) r.push(...d);
          else if (d) r.push(d);
        }
        this.sig();
        return r;
      }
      if (this.es('template')) this.error('Cobalto todavía no conoce las plantillas (template)');
      if (this.es('typedef')) return this.typedef();
      const mods = this.mods();
      if (this.es('struct') || this.es('class') || this.es('interface') || this.es('record')) {
        if ((this.es('struct') && this.L === 'c') || (this.ver(2) && this.es('{', 2)) || this.es(':', 2) || this.es(';', 2) || this.es('class') || this.es('interface') || this.es('record') || this.es('(', 2)) {
          if (!(this.es('struct') && this.ver(2).t === 'id' && !this.es('{', 2) && !this.es(':', 2) && !this.es(';', 2))) return this.clase(mods);
        }
      }
      if (this.es('enum')) return this.enumDecl();
      if (this.L === 'cs' && !this.esTipoNombre(this.t) && !(this.t.t === 'id' && this.ver(1).t === 'id')) return { k: 'stmts', s: [this.sentencia()] };
      const g = this.i;
      const tp = this.intentaTipo();
      if (!tp) {
        if (this.L === 'cs') {
          this.i = g;
          return { k: 'stmts', s: [this.sentencia()] };
        }
        this.error('Se esperaba una función o declaración pero llegó ' + this.desc(this.t));
      }
      const nm = this.nombre();
      if (this.es('(')) {
        const f = this.funcion(tp, nm, mods);
        if (this.L === 'cs' && !f.cuerpo) return null;
        return f;
      }
      this.i = g;
      if (this.L === 'cs') return { k: 'stmts', s: [this.sentencia()] };
      const d = this.declaracion(true);
      d.global = true;
      return d;
    }
    nombreCalificado() {
      let s = this.nombre();
      while (this.es('.') || this.es('::')) {
        this.sig();
        s += '::' + this.nombre();
      }
      return s;
    }
    mods() {
      const m = [];
      const M = ['public', 'private', 'protected', 'internal', 'static', 'virtual', 'override', 'abstract', 'sealed', 'readonly', 'const', 'inline', 'extern', 'async', 'partial', 'new', 'explicit', 'friend', 'constexpr'];
      while (this.t.t === 'id' && M.indexOf(this.t.v) >= 0) {
        if (this.t.v === 'new' && this.L === 'cs' && !this.esTipoNombre(this.ver(1)) && !/^[A-Z]/.test(this.ver(1).v || '')) break;
        if (this.t.v === 'const' && this.L !== 'cs') break;
        if (this.t.v === 'new' && this.L !== 'cs') break;
        if (this.t.v === 'public' && this.es(':', 1)) break;
        if (this.t.v === 'private' && this.es(':', 1)) break;
        if (this.t.v === 'protected' && this.es(':', 1)) break;
        m.push(this.sig().v);
      }
      return m;
    }
    typedef() {
      const l = this.sig().l;
      if (this.es('struct')) {
        const c = this.clase([], true);
        const alias = this.nombre('del typedef');
        this.espera(';');
        if (!c.nombre) c.nombre = alias;
        else this.alias[alias] = c.nombre;
        c.alias = alias;
        return c;
      }
      if (this.es('enum')) {
        const e = this.enumDecl(true);
        e.nombre = e.nombre || this.nombre();
        this.espera(';');
        return e;
      }
      const t = this.tipo();
      const n = this.nombre();
      this.espera(';');
      return { k: 'typedef', t, n, l };
    }
    enumDecl(enTypedef) {
      const l = this.sig().l;
      if (this.es('class') || this.es('struct')) this.sig();
      const nombre = this.t.t === 'id' ? this.sig().v : null;
      if (this.es(':')) {
        this.sig();
        this.tipo();
      }
      this.espera('{');
      const vals = [];
      let v = 0;
      while (!this.es('}')) {
        const n = this.nombre('del valor del enum');
        if (this.es('=')) {
          this.sig();
          const neg = this.es('-') ? (this.sig(), -1) : 1;
          v = neg * this.sig().v;
        }
        vals.push([n, v++]);
        if (this.es(',')) this.sig();
        else break;
      }
      this.espera('}');
      if (!enTypedef && this.L !== 'cs') this.espera(';');
      else if (this.es(';')) this.sig();
      if (nombre) this.tipos.add(nombre);
      return { k: 'enum', nombre, vals, l };
    }
    clase(mods, enTypedef) {
      const kw = this.sig();
      const tipo = kw.v;
      const nombre = this.t.t === 'id' ? this.sig().v : null;
      if (nombre) this.tipos.add(nombre);
      let base = null;
      const ifaces = [];
      let primario = null;
      if (this.es('(') && this.L === 'cs') {
        primario = this.params();
      }
      if (this.es(':')) {
        this.sig();
        do {
          if (this.es(',')) this.sig();
          while (this.es('public') || this.es('private') || this.es('protected') || this.es('virtual')) this.sig();
          const b = this.nombre('de la clase base');
          if (this.es('(') && this.L === 'cs') {
            this.argsLlamada();
          }
          if (!base && (this.L !== 'cs' || !/^I[A-Z]/.test(b))) base = b;
          else ifaces.push(b);
        } while (this.es(','));
      }
      if (this.es(';') && primario) {
        this.sig();
        return { k: 'clase', tipo, nombre, base, ifaces, miembros: [], primario, l: kw.l, mods };
      }
      this.espera('{', 'para abrir la ' + (tipo === 'struct' ? 'estructura' : 'clase'));
      const miembros = [];
      let acc = tipo === 'class' && this.L === 'cpp' ? 'private' : this.L === 'cs' ? 'private' : 'public';
      while (!this.es('}')) {
        if (this.t.t === 'eof') this.espera('}', 'de la clase ' + nombre);
        if ((this.es('public') || this.es('private') || this.es('protected')) && this.es(':', 1)) {
          acc = this.sig().v;
          this.sig();
          continue;
        }
        if (this.es(';')) {
          this.sig();
          continue;
        }
        miembros.push(...this.miembro(nombre, acc, tipo));
      }
      this.espera('}');
      if (this.L !== 'cs' && !enTypedef) {
        if (this.t.t === 'id' && !this.es(';')) {
          const vars = [];
          while (this.t.t === 'id') {
            vars.push(this.sig().v);
            if (this.es(',')) this.sig();
          }
          this.espera(';');
          return [{ k: 'clase', tipo, nombre, base, ifaces, miembros, l: kw.l, mods }, { k: 'decl', t: { n: nombre, args: [], ptr: 0 }, vars: vars.map(v => ({ nombre: v, l: kw.l })), l: kw.l, global: true }];
        }
        this.espera(';', 'al final de la ' + (tipo === 'struct' ? 'estructura' : 'clase'));
      } else if (this.es(';') && !enTypedef) this.sig();
      return { k: 'clase', tipo, nombre, base, ifaces, miembros, l: kw.l, mods, primario };
    }
    miembro(clase, accPorDefecto, tipoClase) {
      const l = this.t.l;
      const mods = this.mods();
      let acc = ['public', 'private', 'protected', 'internal'].find(m => mods.indexOf(m) >= 0) || accPorDefecto;
      if (tipoClase === 'interface') acc = 'public';
      const est = mods.indexOf('static') >= 0;
      if (this.es('class') || this.es('struct') || this.es('enum')) this.error('Cobalto no conoce clases dentro de clases. Declárala afuera.');
      if (this.es('~')) {
        this.sig();
        this.nombre();
        this.params();
        this.bloque();
        return [];
      }
      if (this.t.t === 'id' && this.t.v === clase && this.es('(', 1)) {
        this.sig();
        const ps = this.params();
        let ini = [];
        let baseArgs = null;
        let thisArgs = null;
        if (this.es(':')) {
          this.sig();
          if (this.L === 'cs') {
            const w = this.nombre();
            const a = this.argsLlamada();
            if (w === 'base') baseArgs = a;
            else thisArgs = a;
          } else {
            do {
              if (this.es(',')) this.sig();
              const n = this.nombre('en la lista de inicialización');
              const abre = this.es('{') ? '{' : '(';
              const a = abre === '{' ? (this.sig(), this.listaHasta('}')) : this.argsLlamada();
              ini.push({ n, a, l });
            } while (this.es(','));
          }
        }
        if (this.es('=') && this.es('default', 1)) {
          this.sig();
          this.sig();
          this.espera(';');
          return [{ k: 'ctor', params: ps, cuerpo: { k: 'bloque', s: [] }, ini, acc, l }];
        }
        let cuerpo;
        if (this.es('=>')) {
          this.sig();
          cuerpo = { k: 'bloque', s: [{ k: 'expr', e: this.expr(), l }] };
          this.espera(';');
        } else cuerpo = this.bloque();
        return [{ k: 'ctor', params: ps, cuerpo, ini, baseArgs, thisArgs, acc, l, est }];
      }
      const tp = this.tipo();
      if (!tp) this.error('Se esperaba un atributo o un método dentro de la clase pero llegó ' + this.desc(this.t));
      if (this.es('operator')) this.error('Cobalto todavía no conoce la sobrecarga de operadores');
      const nm = this.nombre('del atributo o método');
      if (this.es('(')) {
        const f = this.funcion(tp, nm, mods);
        f.acc = acc;
        f.est = est;
        if (tipoClase === 'interface' && !f.cuerpo) f.abstracto = true;
        if (mods.indexOf('abstract') >= 0) f.abstracto = true;
        return [f];
      }
      if (this.L === 'cs' && (this.es('{') || this.es('=>'))) {
        const p = { k: 'prop', t: tp, nombre: nm, acc, est, l, get: true, set: false, auto: true };
        if (this.es('=>')) {
          this.sig();
          p.getExpr = this.expr();
          p.auto = false;
          this.espera(';');
          return [p];
        }
        this.sig();
        while (!this.es('}')) {
          const m2 = this.mods();
          const w = this.nombre();
          if (w === 'get') {
            if (this.es(';')) this.sig();
            else if (this.es('=>')) {
              this.sig();
              p.getExpr = this.expr();
              p.auto = false;
              this.espera(';');
            } else {
              p.getBody = this.bloque();
              p.auto = false;
            }
          } else if (w === 'set' || w === 'init') {
            p.set = m2.indexOf('private') >= 0 ? 'private' : true;
            if (this.es(';')) this.sig();
            else if (this.es('=>')) {
              this.sig();
              p.setBody = { k: 'bloque', s: [{ k: 'expr', e: this.expr(), l }] };
              p.auto = false;
              this.espera(';');
            } else {
              p.setBody = this.bloque();
              p.auto = false;
            }
          } else this.error('En una propiedad solo van get y set');
        }
        this.sig();
        if (this.es('=')) {
          this.sig();
          p.init = this.expr();
          this.espera(';');
        }
        if (tipoClase === 'interface') return [];
        return [p];
      }
      const vars = [{ nombre: nm, l }];
      this.varResto(vars[0], tp);
      while (this.es(',')) {
        this.sig();
        const v = { nombre: this.nombre(), l };
        this.varResto(v, tp);
        vars.push(v);
      }
      this.espera(';');
      return vars.map(v => ({ k: 'campo', t: tp, nombre: v.nombre, init: v.init, dims: v.dims, acc, est, l, cons: mods.indexOf('const') >= 0 || mods.indexOf('readonly') >= 0 || (tp.mods || []).indexOf('const') >= 0 }));
    }
    params() {
      this.espera('(', 'para los parámetros');
      const ps = [];
      if (this.es('void') && this.es(')', 1)) this.sig();
      while (!this.es(')')) {
        let modo = null;
        if (this.es('ref') || this.es('out') || this.es('in') || this.es('params') || this.es('this')) modo = this.sig().v;
        const t = this.tipo();
        if (!t) this.error('Se esperaba el tipo del parámetro pero llegó ' + this.desc(this.t));
        let n = this.t.t === 'id' ? this.sig().v : '_p' + ps.length;
        let dims = 0;
        while (this.es('[')) {
          this.sig();
          if (!this.es(']')) this.expr();
          this.espera(']');
          dims++;
        }
        let def = null;
        if (this.es('=')) {
          this.sig();
          def = this.expr();
        }
        ps.push({ t, nombre: n, modo, dims, def });
        if (this.es(',')) this.sig();
        else break;
      }
      this.espera(')', 'para cerrar los parámetros');
      return ps;
    }
    funcion(tp, nm, mods) {
      const l = this.t.l;
      const ps = this.params();
      while (this.es('const') || this.es('override') || this.es('noexcept') || this.es('final')) this.sig();
      let cuerpo = null;
      if (this.es(';')) this.sig();
      else if (this.es('=') && this.ver(1).t === 'num') {
        this.sig();
        this.sig();
        this.espera(';');
      } else if (this.es('=>')) {
        this.sig();
        const e = this.expr();
        this.espera(';');
        cuerpo = { k: 'bloque', s: [tp.n === 'void' ? { k: 'expr', e, l } : { k: 'return', e, l }] };
      } else cuerpo = this.bloque();
      return { k: 'func', ret: tp, nombre: nm, params: ps, cuerpo, mods: mods || [], l, est: (mods || []).indexOf('static') >= 0, virt: (mods || []).indexOf('virtual') >= 0 || (mods || []).indexOf('override') >= 0 || (mods || []).indexOf('abstract') >= 0 };
    }
    bloque() {
      const a = this.espera('{', 'para abrir el bloque');
      const s = [];
      while (!this.es('}')) {
        if (this.t.t === 'eof') this.error('Falta cerrar la llave { de la línea ' + a.l);
        s.push(this.sentencia());
      }
      this.sig();
      return { k: 'bloque', s, l: a.l };
    }
    varResto(v, tp) {
      v.dims = [];
      while (this.es('[')) {
        this.sig();
        v.dims.push(this.es(']') ? null : this.expr());
        this.espera(']');
      }
      if (this.es('=')) {
        this.sig();
        v.init = this.es('{') ? this.lista() : this.expr();
      } else if (this.es('{') && this.L !== 'c') {
        v.init = this.lista();
        v.llaves = true;
      } else if (this.es('(') && this.L === 'cpp') {
        v.ctor = this.argsLlamada();
      }
    }
    lista() {
      const t = this.espera('{');
      return { k: 'lista', items: this.listaHasta('}'), l: t.l };
    }
    listaHasta(fin) {
      const items = [];
      while (!this.es(fin)) {
        items.push(this.es('{') ? this.lista() : this.expr());
        if (this.es(',')) this.sig();
        else break;
      }
      this.espera(fin);
      return items;
    }
    declaracion(conPuntoComa, tp) {
      const l = this.t.l;
      tp = tp || this.tipo();
      const vars = [];
      do {
        if (vars.length) this.sig();
        let ptr = 0;
        while (this.es('*')) {
          this.sig();
          ptr++;
        }
        let ref = false;
        if (this.es('&')) {
          this.sig();
          ref = true;
        }
        const v = { nombre: this.nombre('de la variable'), l, ptr, ref };
        this.varResto(v, tp);
        vars.push(v);
      } while (this.es(','));
      if (conPuntoComa) this.espera(';');
      return { k: 'decl', t: tp, vars, l };
    }
    esDeclaracion() {
      const g = this.i;
      const t0 = this.t;
      if (t0.t !== 'id') return null;
      if (['return', 'if', 'while', 'for', 'do', 'switch', 'break', 'continue', 'new', 'delete', 'throw', 'this', 'base', 'true', 'false', 'null', 'nullptr', 'sizeof', 'typeof', 'cout', 'cin', 'printf', 'await'].indexOf(t0.v) >= 0) return null;
      try {
        const tp = this.tipo();
        if (tp && tp.n === 'auto' && this.es('[')) {
          this.i = g;
          return tp;
        }
        if (tp && this.t.t === 'id' && (this.L !== 'cs' || ['in', 'is', 'as'].indexOf(this.t.v) < 0)) {
          const nx = this.ver(1);
          if ((nx.t === 'op' && ['=', ';', ',', '[', '(', '{', ':', ')'].indexOf(nx.v) >= 0) || (nx.t === 'id' && nx.v === 'in')) {
            this.i = g;
            return tp;
          }
        }
        if (tp && (this.es('*') || this.es('&')) && this.ver(1).t === 'id' && (this.esTipoNombre(t0) || this.tipos.has(tp.n))) {
          this.i = g;
          return tp;
        }
      } catch (e) {
        if (!(e instanceof ErrC)) throw e;
      }
      this.i = g;
      return null;
    }
    sentencia() {
      const t = this.t;
      const l = t.l;
      if (this.es('{')) return this.bloque();
      if (this.es(';')) {
        this.sig();
        return { k: 'vacio', l };
      }
      if (t.t === 'id') {
        switch (t.v) {
          case 'if': {
            this.sig();
            this.espera('(', 'después de if');
            const c = this.expr();
            this.espera(')', 'para cerrar la condición del if');
            const a = this.sentencia();
            let b = null;
            if (this.es('else')) {
              this.sig();
              b = this.sentencia();
            }
            return { k: 'if', c, a, b, l };
          }
          case 'while': {
            this.sig();
            this.espera('(', 'después de while');
            const c = this.expr();
            this.espera(')', 'para cerrar la condición del while');
            return { k: 'while', c, b: this.sentencia(), l };
          }
          case 'do': {
            this.sig();
            const b = this.sentencia();
            if (!this.es('while')) this.espera('while', 'después del do');
            this.sig();
            this.espera('(');
            const c = this.expr();
            this.espera(')');
            this.espera(';');
            return { k: 'dowhile', c, b, l };
          }
          case 'foreach': {
            this.sig();
            this.espera('(');
            const tp = this.tipo();
            const n = this.nombre();
            if (!this.es('in')) this.espera('in', 'en el foreach (foreach (var x in lista))');
            this.sig();
            const e = this.expr();
            this.espera(')');
            return { k: 'rango', t: tp, nombre: n, e, b: this.sentencia(), l };
          }
          case 'for': {
            this.sig();
            this.espera('(', 'después de for');
            let ini = null;
            const tp = this.es(';') ? null : this.esDeclaracion();
            if (tp) {
              const g = this.i;
              this.tipo();
              let ref = false;
              if (this.es('&')) {
                this.sig();
                ref = true;
              }
              if (this.es('[') && this.L === 'cpp') {
                this.sig();
                const ns = [];
                while (!this.es(']')) {
                  ns.push(this.nombre());
                  if (this.es(',')) this.sig();
                }
                this.sig();
                this.espera(':');
                const e = this.expr();
                this.espera(')');
                return { k: 'rango', t: tp, nombres: ns, ref: ref || tp.ref, e, b: this.sentencia(), l };
              }
              const n = this.nombre();
              if (this.es(':') && this.L === 'cpp') {
                this.sig();
                const e = this.expr();
                this.espera(')');
                return { k: 'rango', t: tp, nombre: n, ref: ref || tp.ref, e, b: this.sentencia(), l };
              }
              if (this.es('in') && this.L === 'cs') this.error('En C# para recorrer una lista se usa foreach (var x in lista)');
              this.i = g;
              ini = this.declaracion(false);
            } else if (!this.es(';')) ini = { k: 'expr', e: this.listaComas(), l };
            this.espera(';', 'en el for');
            const c = this.es(';') ? null : this.expr();
            this.espera(';', 'en el for');
            const paso = this.es(')') ? null : this.listaComas();
            this.espera(')', 'para cerrar el for');
            return { k: 'for', ini, c, paso, b: this.sentencia(), l };
          }
          case 'switch': {
            this.sig();
            this.espera('(');
            const e = this.expr();
            this.espera(')');
            this.espera('{');
            const casos = [];
            while (!this.es('}')) {
              if (this.es('case')) {
                this.sig();
                const v = this.expr();
                this.espera(':', 'después del case');
                casos.push({ v, s: [] });
              } else if (this.es('default')) {
                this.sig();
                this.espera(':');
                casos.push({ v: null, s: [] });
              } else {
                if (!casos.length) this.error('Dentro de switch primero va un case');
                casos[casos.length - 1].s.push(this.sentencia());
              }
            }
            this.sig();
            return { k: 'switch', e, casos, l };
          }
          case 'break':
            this.sig();
            this.espera(';');
            return { k: 'break', l };
          case 'continue':
            this.sig();
            this.espera(';');
            return { k: 'continue', l };
          case 'return': {
            this.sig();
            const e = this.es(';') ? null : this.es('{') ? this.lista() : this.expr();
            this.espera(';');
            return { k: 'return', e, l };
          }
          case 'throw': {
            this.sig();
            const e = this.es(';') ? null : this.expr();
            this.espera(';');
            return { k: 'throw', e, l };
          }
          case 'try': {
            this.sig();
            const b = this.bloque();
            const catches = [];
            let fin = null;
            while (this.es('catch')) {
              this.sig();
              let tp = null;
              let n = null;
              if (this.es('(')) {
                this.sig();
                if (this.es('...')) this.sig();
                else {
                  tp = this.tipo();
                  if (this.t.t === 'id') n = this.sig().v;
                }
                this.espera(')');
              }
              let filtro = null;
              if (this.es('when')) {
                this.sig();
                this.espera('(');
                filtro = this.expr();
                this.espera(')');
              }
              catches.push({ t: tp, nombre: n, b: this.bloque(), filtro });
            }
            if (this.es('finally')) {
              this.sig();
              fin = this.bloque();
            }
            if (!catches.length && !fin) this.error('Después de try va un catch');
            return { k: 'try', b, catches, fin, l };
          }
          case 'using': {
            if (this.L !== 'cs') break;
            this.sig();
            if (this.es('(')) {
              this.sig();
              const d = this.declaracion(false);
              this.espera(')');
              return { k: 'bloque', s: [d, this.sentencia()], l };
            }
            return this.declaracion(true);
          }
          case 'delete': {
            this.sig();
            if (this.es('[')) {
              this.sig();
              this.espera(']');
            }
            const e = this.expr();
            this.espera(';');
            return { k: 'delete', e, l };
          }
          case 'goto':
            this.error('Cobalto no usa goto. Usa ciclos y funciones.');
        }
      }
      if (this.L === 'cs' && this.es('const')) this.sig();
      const tp = this.esDeclaracion();
      if (tp) {
        const g = this.i;
        const tt = this.tipo();
        if (this.t.t === 'id' && this.es('(', 1) && this.L === 'cs') {
          const nm = this.sig().v;
          const f = this.funcion(tt, nm, []);
          return { k: 'funcLocal', f, l };
        }
        this.i = g;
        return this.declaracion(true);
      }
      const e = this.listaComas();
      this.espera(';');
      return { k: 'expr', e, l };
    }
    listaComas() {
      const e = this.expr();
      if (!this.es(',')) return e;
      const es = [e];
      while (this.es(',')) {
        this.sig();
        es.push(this.expr());
      }
      return { k: 'coma', es, l: e.l };
    }
    expr() { return this.asignacion(); }
    asignacion() {
      if (this.L === 'cs') {
        const lam = this.intentaLambdaCs();
        if (lam) return lam;
      }
      const izq = this.ternario();
      const t = this.t;
      if (t.t === 'op' && ['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=', '??='].indexOf(t.v) >= 0) {
        this.sig();
        const der = this.es('{') && this.L !== 'c' ? this.lista() : this.asignacion();
        return { k: 'asig', o: t.v, a: izq, b: der, l: t.l };
      }
      return izq;
    }
    intentaLambdaCs() {
      const t = this.t;
      if (t.t === 'id' && this.es('=>', 1)) {
        this.sig();
        this.sig();
        return { k: 'lambda', ps: [{ nombre: t.v }], cuerpo: this.cuerpoLambda(), l: t.l };
      }
      if (this.es('(')) {
        let p = 0;
        let j = this.i;
        do {
          const x = this.T[j];
          if (x.t === 'op' && x.v === '(') p++;
          if (x.t === 'op' && x.v === ')') p--;
          j++;
        } while (p > 0 && j < this.T.length);
        if (this.T[j] && this.T[j].t === 'op' && this.T[j].v === '=>') {
          this.sig();
          const ps = [];
          while (!this.es(')')) {
            let tp = null;
            if (this.t.t === 'id' && this.ver(1).t === 'id') tp = this.tipo();
            ps.push({ nombre: this.nombre(), t: tp });
            if (this.es(',')) this.sig();
          }
          this.sig();
          this.sig();
          return { k: 'lambda', ps, cuerpo: this.cuerpoLambda(), l: t.l };
        }
      }
      return null;
    }
    cuerpoLambda() {
      if (this.es('{')) return this.bloque();
      return this.expr();
    }
    ternario() {
      const c = this.binario(0);
      if (this.es('?')) {
        const t = this.sig();
        const a = this.asignacion();
        this.espera(':', 'en el operador ? :');
        const b = this.asignacion();
        return { k: 'cond', c, a, b, l: t.l };
      }
      return c;
    }
    binario(nivel) {
      const N = [['??'], ['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>=', 'is', 'as'], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
      if (nivel >= N.length) return this.unario();
      let a = this.binario(nivel + 1);
      while (true) {
        const t = this.t;
        if (!((t.t === 'op' || (t.t === 'id' && this.L === 'cs' && (t.v === 'is' || t.v === 'as'))) && N[nivel].indexOf(t.v) >= 0)) break;
        this.sig();
        if (t.v === 'is' || t.v === 'as') {
          if (t.v === 'is' && this.es('not')) {
            this.sig();
            const tp = this.tipo();
            a = { k: 'un', o: '!', e: { k: 'is', e: a, t: tp, l: t.l }, l: t.l };
            continue;
          }
          if (t.v === 'is' && (this.es('null'))) {
            this.sig();
            a = { k: 'bin', o: '==', a, b: { k: 'null' }, l: t.l };
            continue;
          }
          const tp = this.tipo();
          let n = null;
          if (t.v === 'is' && this.t.t === 'id' && !['and', 'or'].includes(this.t.v)) n = this.sig().v;
          a = { k: t.v, e: a, t: tp, nombre: n, l: t.l };
          continue;
        }
        const b = nivel === 0 ? this.binario(0) : this.binario(nivel + 1);
        a = { k: 'bin', o: t.v, a, b, l: t.l };
      }
      return a;
    }
    esCast() {
      if (!this.es('(')) return null;
      const g = this.i;
      this.sig();
      const t0 = this.t;
      if (!(this.esTipoNombre(t0) && (PRIM[this.L].indexOf(t0.v) >= 0 || this.tipos.has(t0.v) || t0.v === 'const' || t0.v === 'unsigned' || t0.v === 'struct' || t0.v === 'std'))) {
        this.i = g;
        return null;
      }
      try {
        const tp = this.tipo();
        if (tp && this.es(')')) {
          this.sig();
          const n = this.t;
          if (n.t === 'id' || n.t === 'num' || n.t === 'str' || n.t === 'chr' || (n.t === 'op' && ['(', '!', '~', '-', '*', '&'].indexOf(n.v) >= 0)) return tp;
        }
      } catch (e) {
        if (!(e instanceof ErrC)) throw e;
      }
      this.i = g;
      return null;
    }
    unario() {
      const t = this.t;
      if (t.t === 'op' && ['!', '-', '+', '~', '++', '--', '*', '&'].indexOf(t.v) >= 0) {
        this.sig();
        const e = this.unario();
        return { k: 'un', o: t.v, e, l: t.l };
      }
      if (t.t === 'id' && t.v === 'sizeof') {
        this.sig();
        if (this.es('(')) {
          const g = this.i;
          this.sig();
          const tp = this.esTipoNombre(this.t) ? this.tipo() : null;
          if (tp && this.es(')')) {
            this.sig();
            return { k: 'sizeof', t: tp, l: t.l };
          }
          this.i = g;
        }
        return { k: 'sizeof', e: this.unario(), l: t.l };
      }
      if (t.t === 'id' && t.v === 'await') {
        this.sig();
        return this.unario();
      }
      const ct = this.esCast();
      if (ct) return { k: 'cast', t: ct, e: this.unario(), l: t.l };
      return this.postfijo();
    }
    argsLlamada() {
      this.espera('(');
      const a = [];
      while (!this.es(')')) {
        let modo = null;
        if (this.L === 'cs' && (this.es('ref') || this.es('out')) && this.ver(1).t === 'id') {
          modo = this.sig().v;
          if (modo === 'out' && (this.esTipoNombre(this.t) || this.es('var')) && this.ver(1).t === 'id') {
            const tp = this.tipo();
            const n = this.sig().v;
            a.push({ k: 'outdecl', t: tp, nombre: n, l: this.t.l, modo });
            if (this.es(',')) this.sig();
            continue;
          }
        }
        if (this.L === 'cs' && this.t.t === 'id' && this.es(':', 1)) {
          const nm = this.sig().v;
          this.sig();
          const e = this.expr();
          e.etiqueta = nm;
          a.push(e);
        } else {
          const e = this.es('{') && this.L === 'cpp' ? this.lista() : this.expr();
          if (modo) e.modo = modo;
          a.push(e);
        }
        if (this.es(',')) this.sig();
        else break;
      }
      this.espera(')', 'para cerrar la llamada');
      return a;
    }
    postfijo() {
      let e = this.primario();
      while (true) {
        const t = this.t;
        if (this.es('(')) {
          e = { k: 'call', f: e, args: this.argsLlamada(), l: t.l };
        } else if (this.es('[')) {
          this.sig();
          const i = this.expr();
          this.espera(']', 'para cerrar el índice');
          e = { k: 'idx', o: e, i, l: t.l };
        } else if (this.es('.') || this.es('->') || this.es('?.')) {
          this.sig();
          const n = this.nombre('después de ' + t.v);
          let targs = null;
          if (this.es('<') && this.L === 'cs' && /^[A-Z]/.test(n)) {
            const g = this.i;
            try {
              this.sig();
              targs = [];
              while (!this.es('>')) {
                targs.push(this.tipo());
                if (this.es(',')) this.sig();
                else break;
              }
              this.cierraAngulo();
              if (!this.es('(')) throw new ErrC('x');
            } catch (x) {
              this.i = g;
              targs = null;
            }
          }
          e = { k: 'mem', o: e, n, op: t.v, l: t.l, targs };
        } else if (this.es('++') || this.es('--')) {
          this.sig();
          e = { k: 'post', o: t.v, e, l: t.l };
        } else if (this.es('!') && this.L === 'cs' && (this.es('.', 1) || this.es(';', 1) || this.es(')', 1))) {
          this.sig();
        } else break;
      }
      return e;
    }
    primario() {
      const t = this.t;
      if (t.t === 'num') {
        this.sig();
        return { k: 'num', v: t.v, nt: t.nt, l: t.l };
      }
      if (t.t === 'chr') {
        this.sig();
        return { k: 'chr', v: t.v, l: t.l };
      }
      if (t.t === 'str') {
        this.sig();
        return { k: 'str', v: t.v, l: t.l };
      }
      if (t.t === 'interp') {
        this.sig();
        return {
          k: 'interp',
          partes: t.v.map(p => {
            if (typeof p === 'string') return p;
            const T2 = lex(p.src, 'cs').map(x => Object.assign(x, { l: x.l + p.l - 1 }));
            const P2 = new Parser(T2, 'cs');
            P2.tipos = this.tipos;
            const e = P2.expr();
            if (P2.t.t !== 'eof') P2.error('Expresión mal escrita dentro de { }');
            return { e, ancho: p.ancho, fmt: p.fmt };
          }),
          l: t.l
        };
      }
      if (this.es('(')) {
        this.sig();
        const e = this.listaComas();
        this.espera(')', 'para cerrar el paréntesis');
        return { k: 'paren', e, l: t.l };
      }
      if (this.es('[') && this.L === 'cpp') {
        this.sig();
        let cap = '';
        while (!this.es(']')) cap += this.sig().v;
        this.sig();
        let ps = [];
        if (this.es('(')) ps = this.params();
        while (this.es('mutable') || this.es('noexcept')) this.sig();
        let ret = null;
        if (this.es('->')) {
          this.sig();
          ret = this.tipo();
        }
        return { k: 'lambda', ps: ps.map(p => ({ nombre: p.nombre, t: p.t })), cuerpo: this.bloque(), ret, l: t.l, cap };
      }
      if (this.es('{') && this.L !== 'c') return this.lista();
      if (t.t !== 'id') {
        if (t.t === 'eof') this.error('El código terminó antes de tiempo');
        if (this.es(')')) this.error('Sobra un paréntesis ) o falta algo antes de él');
        if (this.es('}')) this.error('Falta algo antes de }');
        this.error('No se esperaba ' + this.desc(t));
      }
      switch (t.v) {
        case 'true':
        case 'false':
          this.sig();
          return { k: 'bool', v: t.v === 'true', l: t.l };
        case 'null':
        case 'nullptr':
        case 'NULL':
          this.sig();
          return { k: 'null', l: t.l };
        case 'this':
          this.sig();
          return { k: 'this', l: t.l };
        case 'base':
          if (this.L === 'cs') {
            this.sig();
            return { k: 'base', l: t.l };
          }
          break;
        case 'new':
          return this.nuevo();
        case 'typeof':
          if (this.L === 'cs') {
            this.sig();
            this.espera('(');
            const tp = this.tipo();
            this.espera(')');
            return { k: 'typeof', t: tp, l: t.l };
          }
          break;
        case 'nameof': {
          this.sig();
          this.espera('(');
          let n = this.nombre();
          while (this.es('.')) {
            this.sig();
            n = this.nombre();
          }
          this.espera(')');
          return { k: 'str', v: n, l: t.l };
        }
        case 'default':
          if (this.L === 'cs') {
            this.sig();
            if (this.es('(')) {
              this.sig();
              const tp = this.tipo();
              this.espera(')');
              return { k: 'default', t: tp, l: t.l };
            }
            return { k: 'default', t: null, l: t.l };
          }
          break;
        case 'static_cast':
        case 'dynamic_cast':
        case 'reinterpret_cast':
        case 'const_cast': {
          this.sig();
          this.espera('<');
          const tp = this.tipo();
          this.cierraAngulo();
          this.espera('(');
          const e = this.expr();
          this.espera(')');
          return { k: 'cast', t: tp, e, l: t.l };
        }
      }
      if (this.L !== 'cs' && ['int', 'double', 'float', 'char', 'long', 'bool', 'string'].indexOf(t.v) >= 0 && this.es('(', 1)) {
        this.sig();
        this.sig();
        const e = this.expr();
        this.espera(')');
        return { k: 'cast', t: { n: t.v === 'string' ? 'string' : t.v, args: [], ptr: 0 }, e, l: t.l, funcional: true };
      }
      if (this.L === 'cs' && ['int', 'double', 'string', 'char', 'bool', 'long', 'float', 'decimal', 'object'].indexOf(t.v) >= 0 && this.es('.', 1)) {
        this.sig();
        return { k: 'id', n: t.v === 'string' ? 'String' : t.v, l: t.l, tipo: true };
      }
      let n = this.sig().v;
      if (n === 'std' && this.es('::')) {
        this.sig();
        n = this.nombre();
      }
      if (this.alias[n] && this.es('::')) {
        this.sig();
        n = this.alias[n].replace(/^std::/, '') + '::' + this.nombre();
      }
      while (this.es('::')) {
        this.sig();
        n += '::' + this.nombre();
      }
      n = n.replace(/^std::/, '').replace(/^filesystem::/, 'fs::');
      if (this.es('<') && this.L === 'cpp' && ['vector', 'map', 'set', 'pair', 'make_pair', 'unordered_map', 'stack', 'queue', 'function', 'numeric_limits'].indexOf(n) >= 0) {
        const g = this.i;
        try {
          this.sig();
          const args = [];
          while (!this.es('>') && !this.es('>>')) {
            args.push(this.tipo());
            if (this.es(',')) this.sig();
          }
          this.cierraAngulo();
          if (this.es('(') || this.es('{') || this.es('::')) {
            if (this.es('::')) {
              this.sig();
              n += '::' + this.nombre();
            }
            const e = { k: 'id', n, targs: args, l: t.l };
            if (this.es('{')) return { k: 'construye', t: { n, args, ptr: 0 }, args: this.lista().items, l: t.l };
            return e;
          }
        } catch (x) {
          if (!(x instanceof ErrC)) throw x;
        }
        this.i = g;
      }
      if (this.L === 'cpp' && this.tipos.has(n) && this.es('{') && /^[A-Z]/.test(n)) {
        return { k: 'construye', t: { n, args: [], ptr: 0 }, args: this.lista().items, l: t.l };
      }
      return { k: 'id', n, l: t.l };
    }
    nuevo() {
      const t = this.sig();
      if (this.L === 'cs' && this.es('(')) {
        const a = this.argsLlamada();
        let ini = null;
        if (this.es('{')) ini = this.inicializador();
        return { k: 'new', t: null, args: a, ini, l: t.l };
      }
      if (this.L === 'cs' && this.es('{')) {
        this.sig();
        const props = [];
        while (!this.es('}')) {
          const n = this.nombre();
          let v;
          if (this.es('=')) {
            this.sig();
            v = this.expr();
          } else v = { k: 'id', n, l: t.l };
          props.push([n, v]);
          if (this.es(',')) this.sig();
        }
        this.sig();
        return { k: 'anonimo', props, l: t.l };
      }
      if (this.L === 'cs' && this.es('[') && this.es(']', 1)) {
        this.sig();
        this.sig();
        const li = this.lista();
        return { k: 'newArr', t: null, items: li.items, l: t.l };
      }
      const tp = this.tipoBase();
      if (!tp) this.error('Después de new va un tipo');
      let ptr = 0;
      while (this.es('*')) {
        this.sig();
        ptr++;
      }
      tp.ptr = ptr;
      if (this.es('[')) {
        this.sig();
        const tam = this.es(']') ? null : this.expr();
        this.espera(']');
        let dims = 1;
        const tams = [tam];
        while (this.es('[')) {
          this.sig();
          tams.push(this.es(']') ? null : this.expr());
          this.espera(']');
          dims++;
        }
        let items = null;
        if (this.es('{')) items = this.lista().items;
        return { k: 'newArr', t: tp, tam, tams, items, dims, l: t.l };
      }
      let args = [];
      if (this.es('(')) args = this.argsLlamada();
      let ini = null;
      if (this.es('{')) {
        if (this.L === 'cs') ini = this.inicializador();
        else args = this.lista().items;
      }
      return { k: 'new', t: tp, args, ini, l: t.l };
    }
    inicializador() {
      this.espera('{');
      const r = { props: [], items: [], pares: [] };
      while (!this.es('}')) {
        if (this.t.t === 'id' && this.es('=', 1)) {
          const n = this.sig().v;
          this.sig();
          r.props.push([n, this.expr()]);
        } else if (this.es('[')) {
          this.sig();
          const k = this.expr();
          this.espera(']');
          this.espera('=');
          r.pares.push([k, this.expr()]);
        } else if (this.es('{')) {
          this.sig();
          const k = this.expr();
          this.espera(',');
          const v = this.expr();
          this.espera('}');
          r.pares.push([k, v]);
        } else r.items.push(this.expr());
        if (this.es(',')) this.sig();
        else break;
      }
      this.espera('}');
      return r;
    }
  }
  return { lex, Parser, ErrC, PRIM, EXC_CS, EXC_CPP };
})();
