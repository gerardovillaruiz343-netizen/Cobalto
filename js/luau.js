const Luau = (() => {
  class ErrL extends Error {
    constructor(msg, linea) {
      super(msg);
      this.linea = linea;
    }
  }
  const PAL = new Set(['and', 'break', 'do', 'else', 'elseif', 'end', 'false', 'for', 'function', 'if', 'in', 'local', 'nil', 'not', 'or', 'repeat', 'return', 'then', 'true', 'until', 'while']);
  const bytes = s => {
    const b = new TextEncoder().encode(s);
    let r = '';
    for (let i = 0; i < b.length; i++) r += String.fromCharCode(b[i]);
    return r;
  };
  const OPS = ['...', '..=', '//=', '==', '~=', '<=', '>=', '..', '::', '->', '+=', '-=', '*=', '/=', '%=', '^=', '//', '+', '-', '*', '/', '%', '^', '#', '<', '>', '=', '(', ')', '{', '}', '[', ']', ';', ':', ',', '.', '?', '|', '&', '@'];
  function lex(src) {
    const T = [];
    let i = 0;
    let l = 1;
    const n = src.length;
    const push = (t, v, x) => T.push(Object.assign({ t, v, l }, x || {}));
    const largo = () => {
      const m = /^\[(=*)\[/.exec(src.slice(i));
      if (!m) return null;
      const cierre = ']' + m[1] + ']';
      const ini = i + m[0].length;
      const fin = src.indexOf(cierre, ini);
      if (fin < 0) throw new ErrL('Falta cerrar el texto largo con ' + cierre, l);
      let s = src.slice(ini, fin);
      if (s[0] === '\n') s = s.slice(1);
      const lin = (src.slice(i, fin + cierre.length).match(/\n/g) || []).length;
      i = fin + cierre.length;
      return { s, lin };
    };
    const escape = (q) => {
      const c = src[i + 1];
      const M = { n: '\n', t: '\t', r: '\r', a: '\x07', b: '\b', f: '\f', v: '\v', '\\': '\\', '"': '"', "'": "'", '`': '`', '{': '{', '\n': '\n' };
      if (c in M) {
        if (c === '\n') l++;
        i += 2;
        return M[c];
      }
      if (c === 'x') {
        const h = src.slice(i + 2, i + 4);
        i += 4;
        return String.fromCharCode(parseInt(h, 16));
      }
      if (c === 'z') {
        i += 2;
        while (/\s/.test(src[i] || '')) {
          if (src[i] === '\n') l++;
          i++;
        }
        return '';
      }
      if (c === 'u' && src[i + 2] === '{') {
        const f = src.indexOf('}', i);
        const cp = parseInt(src.slice(i + 3, f), 16);
        i = f + 1;
        return bytes(String.fromCodePoint(cp));
      }
      if (/\d/.test(c || '')) {
        const m = /^\d{1,3}/.exec(src.slice(i + 1));
        i += 1 + m[0].length;
        return String.fromCharCode(Number(m[0]) & 255);
      }
      throw new ErrL('Escape desconocido \\' + c + ' dentro del texto', l);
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
      if (c === '-' && src[i + 1] === '-') {
        i += 2;
        if (src[i] === '[') {
          const r = largo();
          if (r) {
            l += r.lin;
            continue;
          }
        }
        while (i < n && src[i] !== '\n') i++;
        continue;
      }
      if (/[A-Za-z_]/.test(c)) {
        let j = i;
        while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++;
        const w = src.slice(i, j);
        push(PAL.has(w) ? 'k' : 'id', w);
        i = j;
        continue;
      }
      if (/\d/.test(c) || (c === '.' && /\d/.test(src[i + 1] || ''))) {
        let m = /^0[xX][0-9a-fA-F_]+/.exec(src.slice(i)) || /^0[bB][01_]+/.exec(src.slice(i)) || /^(\d[\d_]*)?(\.[\d_]*)?([eE][+-]?\d+)?/.exec(src.slice(i));
        let s = m[0].replace(/_/g, '');
        let v = /^0[bB]/.test(s) ? parseInt(s.slice(2), 2) : Number(s);
        if (isNaN(v)) throw new ErrL('Número mal escrito: ' + m[0], l);
        push('num', v);
        i += m[0].length;
        if (/[A-Za-z_]/.test(src[i] || '')) throw new ErrL('Número mal escrito: ' + m[0] + src[i], l);
        continue;
      }
      if (c === '"' || c === "'") {
        let s = '';
        const l0 = l;
        i++;
        while (true) {
          if (i >= n || src[i] === '\n') throw new ErrL('Falta cerrar el texto con ' + c, l0);
          if (src[i] === c) break;
          if (src[i] === '\\') s += escape(c);
          else {
            let j = i;
            while (j < n && src[j] !== c && src[j] !== '\\' && src[j] !== '\n') j++;
            s += bytes(src.slice(i, j));
            i = j;
          }
        }
        i++;
        push('str', s);
        continue;
      }
      if (c === '[' && /^\[=*\[/.test(src.slice(i))) {
        const l0 = l;
        const r = largo();
        l += r.lin;
        T.push({ t: 'str', v: bytes(r.s), l: l0 });
        continue;
      }
      if (c === '`') {
        const partes = [];
        let s = '';
        const l0 = l;
        i++;
        while (true) {
          if (i >= n) throw new ErrL('Falta cerrar el texto con `', l0);
          const ch = src[i];
          if (ch === '`') break;
          if (ch === '\\') {
            s += escape('`');
            continue;
          }
          if (ch === '{') {
            partes.push(s);
            s = '';
            let p = 1;
            let j = i + 1;
            while (j < n && p) {
              if (src[j] === '{') p++;
              else if (src[j] === '}') p--;
              else if (src[j] === '"' || src[j] === "'") {
                const q = src[j];
                j++;
                while (j < n && src[j] !== q) j += src[j] === '\\' ? 2 : 1;
              }
              if (p) j++;
            }
            if (p) throw new ErrL('Falta cerrar { dentro del texto con `', l0);
            partes.push({ src: src.slice(i + 1, j), l });
            i = j + 1;
            continue;
          }
          if (ch === '\n') l++;
          s += bytes(ch);
          i++;
        }
        i++;
        partes.push(s);
        T.push({ t: 'interp', v: partes, l: l0 });
        continue;
      }
      const op = OPS.find(o => src.startsWith(o, i));
      if (!op) {
        if (c === '!' && src[i + 1] === '=') throw new ErrL('En Luau "distinto de" se escribe ~= (no !=)', l);
        if (c === '!') throw new ErrL('En Luau la negación se escribe not (no !)', l);
        if (c === '&' || c === '|') throw new ErrL('En Luau se usa and / or (no && ni ||)', l);
        if (/[^\x00-\x7f]/.test(c)) throw new ErrL('Los nombres en Luau solo pueden usar letras sin acentos ni ñ (escribe "' + c + '" de otra forma)', l);
        throw new ErrL('Símbolo inesperado: ' + c, l);
      }
      if ((op === '&' && src[i + 1] === '&') || (op === '|' && src[i + 1] === '|')) throw new ErrL('En Luau se usa and / or (no && ni ||)', l);
      push('op', op);
      i += op.length;
    }
    push('eof', '<fin>');
    return T;
  }

  const PREC = { or: [1, 1], and: [2, 2], '<': [3, 3], '>': [3, 3], '<=': [3, 3], '>=': [3, 3], '~=': [3, 3], '==': [3, 3], '..': [5, 4], '+': [6, 6], '-': [6, 6], '*': [7, 7], '/': [7, 7], '//': [7, 7], '%': [7, 7], '^': [10, 9] };
  const UNARIA = 8;

  class Parser {
    constructor(T) {
      this.T = T;
      this.i = 0;
    }
    get t() { return this.T[this.i]; }
    ver(k) { return this.T[this.i + (k || 0)]; }
    es(v, k) {
      const t = this.ver(k);
      return (t.t === 'op' || t.t === 'k') && t.v === v;
    }
    sig() { return this.T[this.i++]; }
    error(m, t) { throw new ErrL(m, (t || this.t).l); }
    desc(t) {
      if (t.t === 'eof') return 'el final del código';
      if (t.t === 'str') return 'un texto';
      return '«' + t.v + '»';
    }
    espera(v, ctx) {
      if (this.es(v)) return this.sig();
      const t = this.t;
      let m = 'Se esperaba «' + v + '»' + (ctx ? ' ' + ctx : '') + ' pero llegó ' + this.desc(t);
      if (v === 'end' && t.t === 'eof') m = 'Falta un «end»' + (ctx ? ' ' + ctx : '');
      if (v === 'then' && (this.es('{') || this.es('do'))) m = 'Después de la condición del if va «then»';
      if (v === 'do' && this.es('{')) m = 'En Luau los ciclos no usan llaves: for ... do ... end';
      if (v === ')' && t.t === 'op' && t.v === '=') m = 'Para comparar usa == (con un solo = se asigna)';
      this.error(m);
    }
    nombre(ctx) {
      if (this.t.t === 'id') return this.sig().v;
      if (this.t.t === 'k') this.error('«' + this.t.v + '» es una palabra reservada de Luau; no se puede usar como nombre');
      this.error('Se esperaba un nombre' + (ctx ? ' ' + ctx : '') + ' pero llegó ' + this.desc(this.t));
    }
    tipo() {
      if (this.es('?')) this.sig();
      this.tipoSimple();
      while (true) {
        if (this.es('?')) {
          this.sig();
          continue;
        }
        if (this.es('|') || this.es('&')) {
          this.sig();
          this.tipoSimple();
          continue;
        }
        break;
      }
    }
    tipoSimple() {
      const t = this.t;
      if (this.es('{')) {
        this.sig();
        while (!this.es('}')) {
          if (this.es('[')) {
            this.sig();
            this.tipo();
            this.espera(']');
            this.espera(':');
            this.tipo();
          } else if ((t.t === 'id' || this.t.t === 'id' || this.t.t === 'k') && this.es(':', 1)) {
            this.sig();
            this.sig();
            this.tipo();
          } else this.tipo();
          if (this.es(',') || this.es(';')) this.sig();
          else break;
        }
        this.espera('}');
        return;
      }
      if (this.es('(')) {
        this.sig();
        while (!this.es(')')) {
          if (this.t.t === 'id' && this.es(':', 1)) {
            this.sig();
            this.sig();
          }
          if (this.es('...')) this.sig();
          this.tipo();
          if (this.es(',')) this.sig();
          else break;
        }
        this.espera(')');
        if (this.es('->')) {
          this.sig();
          this.tipo();
        }
        return;
      }
      if (this.es('<')) {
        this.genericos();
        this.tipoSimple();
        return;
      }
      if (this.es('...')) {
        this.sig();
        this.tipo();
        return;
      }
      if (t.t === 'str' || this.es('nil') || this.es('true') || this.es('false')) {
        this.sig();
        return;
      }
      if (t.t === 'id') {
        this.sig();
        if (t.v === 'typeof' && this.es('(')) {
          let p = 0;
          do {
            if (this.es('(')) p++;
            if (this.es(')')) p--;
            this.sig();
          } while (p > 0 && this.t.t !== 'eof');
          return;
        }
        while (this.es('.')) {
          this.sig();
          this.nombre();
        }
        if (this.es('<')) this.genericos();
        return;
      }
      this.error('Tipo mal escrito: llegó ' + this.desc(t));
    }
    genericos() {
      this.espera('<');
      while (!this.es('>')) {
        if (this.es('...')) this.sig();
        this.tipo();
        if (this.es('...')) this.sig();
        if (this.es('=')) {
          this.sig();
          this.tipo();
        }
        if (this.es(',')) this.sig();
        else break;
      }
      this.espera('>');
    }
    programa() {
      const b = this.bloque();
      if (this.t.t !== 'eof') {
        if (this.es('end')) this.error('Sobra un «end»: no hay nada abierto que cerrar');
        this.error('No se esperaba ' + this.desc(this.t));
      }
      return b;
    }
    finBloque() {
      return this.t.t === 'eof' || this.es('end') || this.es('else') || this.es('elseif') || this.es('until');
    }
    bloque() {
      const s = [];
      while (!this.finBloque()) {
        if (this.es(';')) {
          this.sig();
          continue;
        }
        if (this.es('return')) {
          const t = this.sig();
          const ex = this.finBloque() || this.es(';') ? [] : this.lista();
          if (this.es(';')) this.sig();
          s.push({ k: 'return', ex, l: t.l });
          if (!this.finBloque()) this.error('Después de return no puede haber más código en el mismo bloque');
          break;
        }
        s.push(this.sentencia());
      }
      return s;
    }
    lista() {
      const r = [this.expr()];
      while (this.es(',')) {
        this.sig();
        r.push(this.expr());
      }
      return r;
    }
    params() {
      if (this.es('<')) this.genericos();
      this.espera('(', 'para abrir los parámetros');
      const p = [];
      let va = false;
      while (!this.es(')')) {
        if (this.es('...')) {
          this.sig();
          va = true;
          if (this.es(':')) {
            this.sig();
            this.tipo();
          }
          break;
        }
        p.push(this.nombre('de parámetro'));
        if (this.es(':')) {
          this.sig();
          this.tipo();
        }
        if (this.es(',')) this.sig();
        else break;
      }
      this.espera(')', 'para cerrar los parámetros');
      if (this.es(':')) {
        this.sig();
        this.tipo();
      }
      return { p, va };
    }
    funcion(l, nombre) {
      const { p, va } = this.params();
      const cuerpo = this.bloque();
      this.espera('end', 'para cerrar la función' + (nombre ? ' ' + nombre : ''));
      return { k: 'func', p, va, cuerpo, l, nombre };
    }
    sentencia() {
      const t = this.t;
      const l = t.l;
      if (t.t === 'id' && (t.v === 'type' || t.v === 'export') && (this.ver(1).t === 'id' || (t.v === 'export' && this.ver(1).v === 'type'))) {
        if (t.v === 'export') this.sig();
        if (this.t.v === 'type') {
          this.sig();
          if (this.t.t === 'id' && this.t.v === 'function') {
            this.sig();
            this.nombre();
            this.funcion(l);
            return { k: 'nada', l };
          }
          this.nombre();
          if (this.es('<')) this.genericos();
          this.espera('=');
          this.tipo();
          return { k: 'nada', l };
        }
      }
      if (t.t === 'id' && t.v === 'continue' && !this.es('=', 1) && !this.es('(', 1) && !this.es('.', 1) && !this.es('[', 1) && !this.es(':', 1)) {
        this.sig();
        return { k: 'continue', l };
      }
      if (t.t === 'k') {
        switch (t.v) {
          case 'local': {
            this.sig();
            if (this.es('function')) {
              this.sig();
              const n = this.nombre('de la función');
              return { k: 'localfunc', n, f: this.funcion(l, n), l };
            }
            const ns = [];
            do {
              if (ns.length) this.sig();
              ns.push(this.nombre('de variable'));
              if (this.es('<')) {
                this.sig();
                this.nombre();
                this.espera('>');
              }
              if (this.es(':')) {
                this.sig();
                this.tipo();
              }
            } while (this.es(','));
            let ex = [];
            if (this.es('=')) {
              this.sig();
              ex = this.lista();
            } else if (this.es('==')) this.error('Para guardar un valor usa un solo =');
            return { k: 'local', ns, ex, l };
          }
          case 'function': {
            this.sig();
            let obj = { k: 'nombre', n: this.nombre('de la función'), l };
            let nom = obj.n;
            let metodo = false;
            while (this.es('.') || this.es(':')) {
              const dos = this.sig().v === ':';
              const k = this.nombre();
              nom += (dos ? ':' : '.') + k;
              obj = { k: 'index', o: obj, i: { k: 'str', v: k }, l };
              if (dos) {
                metodo = true;
                break;
              }
            }
            const f = this.funcion(l, nom);
            if (metodo) f.p.unshift('self');
            return { k: 'asig', objs: [obj], ex: [f], l };
          }
          case 'if': {
            this.sig();
            const ramas = [];
            const c = this.expr();
            this.espera('then', 'después de la condición del if');
            ramas.push({ c, b: this.bloque() });
            let otro = null;
            while (true) {
              if (this.es('elseif')) {
                this.sig();
                const c2 = this.expr();
                this.espera('then', 'después de la condición del elseif');
                ramas.push({ c: c2, b: this.bloque() });
                continue;
              }
              if (this.es('else')) {
                this.sig();
                if (this.es('if')) this.error('En Luau se escribe elseif (junto), no «else if»');
                otro = this.bloque();
              }
              break;
            }
            this.espera('end', 'para cerrar el if de la línea ' + l);
            return { k: 'if', ramas, otro, l };
          }
          case 'while': {
            this.sig();
            const c = this.expr();
            this.espera('do', 'después de la condición del while');
            const b = this.bloque();
            this.espera('end', 'para cerrar el while de la línea ' + l);
            return { k: 'while', c, b, l };
          }
          case 'repeat': {
            this.sig();
            const b = this.bloque();
            this.espera('until', 'para cerrar el repeat');
            return { k: 'repeat', b, c: this.expr(), l };
          }
          case 'do': {
            this.sig();
            const b = this.bloque();
            this.espera('end', 'para cerrar el do');
            return { k: 'do', b, l };
          }
          case 'for': {
            this.sig();
            const n1 = this.nombre('de la variable del for');
            if (this.es(':')) {
              this.sig();
              this.tipo();
            }
            if (this.es('=')) {
              this.sig();
              const a = this.expr();
              this.espera(',', 'entre el inicio y el final del for');
              const b = this.expr();
              let c = null;
              if (this.es(',')) {
                this.sig();
                c = this.expr();
              }
              this.espera('do', 'en el for');
              const cuerpo = this.bloque();
              this.espera('end', 'para cerrar el for de la línea ' + l);
              return { k: 'fornum', v: n1, a, b, c, cuerpo, l };
            }
            const ns = [n1];
            while (this.es(',')) {
              this.sig();
              ns.push(this.nombre());
              if (this.es(':')) {
                this.sig();
                this.tipo();
              }
            }
            this.espera('in', 'en el for (for i, v in ...)');
            const ex = this.lista();
            this.espera('do', 'en el for');
            const cuerpo = this.bloque();
            this.espera('end', 'para cerrar el for de la línea ' + l);
            return { k: 'forin', ns, ex, cuerpo, l };
          }
          case 'break':
            this.sig();
            return { k: 'break', l };
        }
      }
      const e = this.sufijo();
      if (this.es('=') || this.es(',')) {
        const objs = [e];
        while (this.es(',')) {
          this.sig();
          objs.push(this.sufijo());
        }
        if (!this.es('=')) this.espera('=');
        this.sig();
        objs.forEach(o => {
          if (o.k !== 'nombre' && o.k !== 'index') this.error('No se puede asignar un valor a eso', t);
        });
        return { k: 'asig', objs, ex: this.lista(), l };
      }
      const comp = ['+=', '-=', '*=', '/=', '//=', '%=', '^=', '..='].find(o => this.es(o));
      if (comp) {
        this.sig();
        if (e.k !== 'nombre' && e.k !== 'index') this.error('No se puede asignar un valor a eso', t);
        return { k: 'comp', o: comp.slice(0, -1), obj: e, ex: this.expr(), l };
      }
      if (this.es('++') || (this.es('+') && this.es('+', 1))) this.error('Luau no tiene ++. Usa x += 1');
      if (e.k !== 'call' && e.k !== 'mcall') {
        if (this.es('==')) this.error('Para guardar un valor usa un solo =');
        if (e.k === 'nombre' && this.t.t !== 'eof' && this.t.l === l && (this.t.t === 'str' || this.t.t === 'id' || this.t.t === 'num')) this.error('¿Olvidaste los paréntesis? Escribe ' + e.n + '(...)');
        this.error('Esta línea no hace nada: se esperaba una llamada a función o una asignación', t);
      }
      return { k: 'expr', e, l };
    }
    expr(lim) {
      lim = lim || 0;
      let izq;
      const t = this.t;
      if (this.es('not') || this.es('-') || this.es('#')) {
        this.sig();
        izq = { k: 'un', o: t.v, e: this.expr(UNARIA), l: t.l };
      } else izq = this.simple();
      while (true) {
        const o = this.t;
        const v = o.v;
        if (!((o.t === 'op' || o.t === 'k') && PREC[v])) {
          if (o.t === 'op' && o.v === '=' && this.ver(1).t === 'op' && this.ver(1).v === '=') this.error('Para comparar se escribe == (junto)');
          break;
        }
        const [pi, pd] = PREC[v];
        if (pi <= lim) break;
        this.sig();
        const der = this.expr(pd);
        izq = { k: 'bin', o: v, a: izq, b: der, l: o.l };
      }
      if (this.es('::')) {
        this.sig();
        this.tipo();
      }
      return izq;
    }
    simple() {
      const t = this.t;
      if (t.t === 'num') {
        this.sig();
        return { k: 'num', v: t.v };
      }
      if (t.t === 'str') {
        this.sig();
        return { k: 'str', v: t.v };
      }
      if (t.t === 'interp') {
        this.sig();
        return {
          k: 'interp',
          partes: t.v.map(p => {
            if (typeof p === 'string') return p;
            const T2 = lex(p.src).map(x => Object.assign(x, { l: x.l + p.l - 1 }));
            const P2 = new Parser(T2);
            const e = P2.expr();
            if (P2.t.t !== 'eof') P2.error('Expresión mal escrita dentro de { }');
            return e;
          }),
          l: t.l
        };
      }
      if (this.es('nil')) {
        this.sig();
        return { k: 'nil' };
      }
      if (this.es('true') || this.es('false')) {
        this.sig();
        return { k: 'bool', v: t.v === 'true' };
      }
      if (this.es('...')) {
        this.sig();
        return { k: 'va', l: t.l };
      }
      if (this.es('+')) this.error(this.es('+', -1) ? 'Luau no tiene ++. Usa x += 1' : 'Sobra un + o falta un valor antes de él');
      if (this.es('function')) {
        this.sig();
        return this.funcion(t.l);
      }
      if (this.es('{')) return this.tabla();
      if (this.es('if')) {
        this.sig();
        const c = this.expr();
        this.espera('then', 'en el if de una línea');
        const a = this.expr();
        const ramas = [{ c, a }];
        while (this.es('elseif')) {
          this.sig();
          const c2 = this.expr();
          this.espera('then');
          ramas.push({ c: c2, a: this.expr() });
        }
        this.espera('else', 'en el if de una línea (siempre lleva else)');
        return { k: 'ifex', ramas, otro: this.expr(), l: t.l };
      }
      return this.sufijo();
    }
    primario() {
      const t = this.t;
      if (t.t === 'id') {
        this.sig();
        return { k: 'nombre', n: t.v, l: t.l };
      }
      if (this.es('(')) {
        this.sig();
        const e = this.expr();
        this.espera(')', 'para cerrar el paréntesis');
        return { k: 'paren', e, l: t.l };
      }
      if (t.t === 'eof') this.error('El código terminó antes de tiempo: falta algo al final');
      if (this.es('end')) this.error('Sobra un «end» o falta algo antes de él');
      if (this.es('=')) this.error('Falta el nombre antes del =');
      this.error('No se esperaba ' + this.desc(t));
    }
    sufijo() {
      let e = this.primario();
      while (true) {
        const t = this.t;
        if (this.es('.')) {
          this.sig();
          const k = this.t.t === 'id' || this.t.t === 'k' ? this.sig().v : this.nombre('después del punto');
          e = { k: 'index', o: e, i: { k: 'str', v: k }, l: t.l, campo: k };
        } else if (this.es('[')) {
          this.sig();
          const i = this.expr();
          this.espera(']', 'para cerrar el índice');
          e = { k: 'index', o: e, i, l: t.l };
        } else if (this.es(':') && this.ver(1).t === 'id' && (this.es('(', 2) || this.ver(2).t === 'str' || this.es('{', 2))) {
          this.sig();
          const m = this.sig().v;
          e = { k: 'mcall', o: e, m, args: this.args(), l: t.l };
        } else if (this.es('(') || t.t === 'str' || this.es('{')) {
          e = { k: 'call', f: e, args: this.args(), l: t.l };
        } else break;
      }
      return e;
    }
    args() {
      if (this.t.t === 'str') return [{ k: 'str', v: this.sig().v }];
      if (this.es('{')) return [this.tabla()];
      const ab = this.espera('(');
      const a = [];
      while (!this.es(')')) {
        a.push(this.expr());
        if (this.es(',')) this.sig();
        else break;
      }
      this.espera(')', 'para cerrar el ( de la línea ' + ab.l);
      return a;
    }
    tabla() {
      const t = this.espera('{');
      const items = [];
      while (!this.es('}')) {
        if (this.es('[')) {
          this.sig();
          const k = this.expr();
          this.espera(']');
          this.espera('=', 'en la tabla');
          items.push({ k, v: this.expr() });
        } else if ((this.t.t === 'id' || this.t.t === 'k') && this.es('=', 1)) {
          const k = this.sig().v;
          this.sig();
          items.push({ k: { k: 'str', v: k }, v: this.expr() });
        } else items.push({ v: this.expr() });
        if (this.es(',') || this.es(';')) this.sig();
        else if (!this.es('}')) this.error('En una tabla los elementos se separan con comas');
      }
      this.espera('}', 'para cerrar la tabla');
      return { k: 'tabla', items, l: t.l };
    }
  }

  const J = s => JSON.stringify(s);
  class Gen {
    constructor() {
      this.n = 0;
      this.sc = [new Map()];
      this.fnVa = [false];
    }
    nuevo(n) {
      const j = n.replace(/[^A-Za-z0-9_]/g, '_') + '$' + ++this.n;
      this.sc[this.sc.length - 1].set(n, j);
      return j;
    }
    busca(n) {
      for (let i = this.sc.length - 1; i >= 0; i--) if (this.sc[i].has(n)) return this.sc[i].get(n);
      return null;
    }
    abrir() { this.sc.push(new Map()); }
    cerrar() { this.sc.pop(); }
    bloque(b) {
      this.abrir();
      const r = b.map(s => this.st(s)).join('\n');
      this.cerrar();
      return r;
    }
    multi(es) {
      if (!es.length) return '[]';
      const ult = es[es.length - 1];
      const prim = es.slice(0, -1).map(e => this.ex(e));
      if (ult.k === 'call' || ult.k === 'mcall') return '[' + prim.concat(['...__U.todos(' + this.ex(ult, true) + ')']).join(', ') + ']';
      if (ult.k === 'va') return '[' + prim.concat(['...__va']).join(', ') + ']';
      return '[' + prim.concat([this.ex(ult)]).join(', ') + ']';
    }
    asigna(o, v) {
      if (o.k === 'nombre') {
        const j = this.busca(o.n);
        if (j) return j + ' = ' + v + ';';
        return '__U.G[' + J(o.n) + '] = ' + v + ';';
      }
      return '__U.pon(' + this.ex(o.o) + ', ' + this.ex(o.i) + ', ' + v + ');';
    }
    st(s) {
      const ln = '__U.ln = ' + s.l + ';';
      switch (s.k) {
        case 'nada': return '';
        case 'local': {
          if (s.ns.length === 1 && s.ex.length <= 1) {
            const v = s.ex.length ? this.ex(s.ex[0]) : 'undefined';
            return ln + 'let ' + this.nuevo(s.ns[0]) + ' = ' + v + ';';
          }
          const tmp = '__m' + ++this.n;
          const v = this.multi(s.ex);
          return ln + 'const ' + tmp + ' = ' + v + ';' + s.ns.map((n, i) => 'let ' + this.nuevo(n) + ' = ' + tmp + '[' + i + '];').join('');
        }
        case 'localfunc': {
          const j = this.nuevo(s.n);
          return ln + 'let ' + j + '; ' + j + ' = ' + this.ex(s.f) + ';';
        }
        case 'asig': {
          if (s.objs.length === 1 && s.ex.length === 1) return ln + this.asigna(s.objs[0], this.ex(s.ex[0]));
          const tmp = '__m' + ++this.n;
          return ln + 'const ' + tmp + ' = ' + this.multi(s.ex) + ';' + s.objs.map((o, i) => this.asigna(o, tmp + '[' + i + ']')).join('');
        }
        case 'comp': {
          const o = s.obj;
          const F = { '+': 'sum', '-': 'res', '*': 'mul', '/': 'div', '//': 'idiv', '%': 'mod', '^': 'pot', '..': 'cat' }[s.o];
          if (o.k === 'nombre') return ln + this.asigna(o, '__U.' + F + '(' + this.ex(o) + ', ' + this.ex(s.ex) + ')');
          const a = '__o' + ++this.n;
          const b = '__k' + this.n;
          return ln + '{ const ' + a + ' = ' + this.ex(o.o) + '; const ' + b + ' = ' + this.ex(o.i) + '; __U.pon(' + a + ', ' + b + ', __U.' + F + '(__U.ix(' + a + ', ' + b + '), ' + this.ex(s.ex) + ')); }';
        }
        case 'expr': return ln + this.ex(s.e, true) + ';';
        case 'return': {
          if (!s.ex.length) return ln + 'return;';
          if (s.ex.length === 1) {
            const e = s.ex[0];
            if (e.k === 'call' || e.k === 'mcall') return ln + 'return ' + this.ex(e, true) + ';';
            if (e.k === 'va') return ln + 'return __U.mr(__va);';
            return ln + 'return ' + this.ex(e) + ';';
          }
          return ln + 'return __U.mr(' + this.multi(s.ex) + ');';
        }
        case 'break': return 'break;';
        case 'continue': return 'continue;';
        case 'do': return '{' + this.bloque(s.b) + '}';
        case 'if': {
          let r = '';
          s.ramas.forEach((rm, i) => {
            r += (i ? ' else ' : ln) + 'if (__U.T(' + this.ex(rm.c) + ')) {' + this.bloque(rm.b) + '}';
          });
          if (s.otro) r += ' else {' + this.bloque(s.otro) + '}';
          return r;
        }
        case 'while': return ln + 'while (__U.T(' + this.ex(s.c) + ')) {__U.vuelta();' + this.bloque(s.b) + '}';
        case 'repeat': {
          this.abrir();
          const cuerpo = s.b.map(x => this.st(x)).join('\n');
          const c = this.ex(s.c);
          this.cerrar();
          return ln + 'while (true) {__U.vuelta();' + cuerpo + '\nif (__U.T(' + c + ')) break;}';
        }
        case 'fornum': {
          const i = '__i' + ++this.n;
          const f = '__f' + this.n;
          const p = '__p' + this.n;
          const a = this.ex(s.a);
          const b = this.ex(s.b);
          const c = s.c ? this.ex(s.c) : '1';
          this.abrir();
          const v = this.nuevo(s.v);
          const cuerpo = s.cuerpo.map(x => this.st(x)).join('\n');
          this.cerrar();
          return ln + '{ let ' + i + ' = __U.numFor(' + a + ', "inicial"); const ' + f + ' = __U.numFor(' + b + ', "final"); const ' + p + ' = __U.numFor(' + c + ', "de paso"); if (' + p + ' === 0) throw __U.err("el paso del for no puede ser 0"); for (; ' + p + ' > 0 ? ' + i + ' <= ' + f + ' : ' + i + ' >= ' + f + '; ' + i + ' += ' + p + ') {__U.vuelta(); let ' + v + ' = ' + i + ';' + cuerpo + '} }';
        }
        case 'forin': {
          const it = '__it' + ++this.n;
          const r = '__r' + this.n;
          const ex = this.multi(s.ex);
          this.abrir();
          const vs = s.ns.map(n => this.nuevo(n));
          const cuerpo = s.cuerpo.map(x => this.st(x)).join('\n');
          this.cerrar();
          return ln + '{ const ' + it + ' = __U.iter(' + ex + '); while (true) { __U.vuelta(); const ' + r + ' = ' + it + '.next ? (yield* ' + it + '.next()) : null; if (' + r + ' === null) break; ' + vs.map((v, i) => 'let ' + v + ' = ' + r + '[' + i + '];').join('') + cuerpo + '} }';
        }
      }
      throw new ErrL('Sentencia desconocida', s.l);
    }
    ex(e, multi) {
      switch (e.k) {
        case 'num': return Object.is(e.v, -0) ? '-0' : isFinite(e.v) ? String(e.v) : 'Infinity';
        case 'str': return J(e.v);
        case 'nil': return 'undefined';
        case 'bool': return String(e.v);
        case 'va':
          if (!this.fnVa[this.fnVa.length - 1]) throw new ErrL('«...» solo se puede usar dentro de una función con ... en sus parámetros', e.l);
          return '__va[0]';
        case 'paren': return this.ex(e.e);
        case 'nombre': {
          const j = this.busca(e.n);
          if (j) return j;
          return '__U.G[' + J(e.n) + ']';
        }
        case 'index': return '__U.ix(' + this.ex(e.o) + ', ' + this.ex(e.i) + ', ' + e.l + ')';
        case 'call': {
          const nombre = e.f.k === 'nombre' ? e.f.n : e.f.k === 'index' && e.f.campo ? e.f.campo : '';
          const c = '(yield* __U.call(' + this.ex(e.f) + ', ' + this.multi(e.args) + ', ' + J(nombre) + '))';
          return multi ? c : '__U.uno' + c;
        }
        case 'mcall': {
          const c = '(yield* __U.mc(' + this.ex(e.o) + ', ' + J(e.m) + ', ' + this.multi(e.args) + '))';
          return multi ? c : '__U.uno' + c;
        }
        case 'un': {
          const a = this.ex(e.e);
          if (e.o === 'not') return '!__U.T(' + a + ')';
          if (e.o === '-') return '__U.neg(' + a + ')';
          return '__U.len(' + a + ')';
        }
        case 'bin': {
          const a = this.ex(e.a);
          const b = this.ex(e.b);
          switch (e.o) {
            case 'and': {
              const t = '__t' + ++this.n;
              return '((' + t + ' = ' + a + '), __U.T(' + t + ') ? ' + b + ' : ' + t + ')';
            }
            case 'or': {
              const t = '__t' + ++this.n;
              return '((' + t + ' = ' + a + '), __U.T(' + t + ') ? ' + t + ' : ' + b + ')';
            }
          }
          const F = { '+': 'sum', '-': 'res', '*': 'mul', '/': 'div', '//': 'idiv', '%': 'mod', '^': 'pot', '..': 'cat', '==': 'eq', '~=': 'ne', '<': 'lt', '>': 'gt', '<=': 'le', '>=': 'ge' }[e.o];
          return '__U.' + F + '(' + a + ', ' + b + ')';
        }
        case 'ifex': {
          let r = '';
          e.ramas.forEach(rm => {
            r += '__U.T(' + this.ex(rm.c) + ') ? ' + this.ex(rm.a) + ' : ';
          });
          return '(' + r + this.ex(e.otro) + ')';
        }
        case 'interp': return '__U.interp([' + e.partes.map(p => (typeof p === 'string' ? J(p) : this.ex(p))).join(', ') + '])';
        case 'tabla': {
          const arr = [];
          const kv = [];
          e.items.forEach((it, i) => {
            if (it.k) kv.push('[' + this.ex(it.k) + ', ' + this.ex(it.v) + ']');
            else if (i === e.items.length - 1 && (it.v.k === 'call' || it.v.k === 'mcall')) arr.push('...__U.todos(' + this.ex(it.v, true) + ')');
            else if (i === e.items.length - 1 && it.v.k === 'va') arr.push('...__va');
            else arr.push(this.ex(it.v));
          });
          return '__U.tabla([' + arr.join(', ') + '], [' + kv.join(', ') + '])';
        }
        case 'func': {
          this.abrir();
          this.fnVa.push(e.va);
          const ps = e.p.map(p => this.nuevo(p));
          const cuerpo = e.cuerpo.map(x => this.st(x)).join('\n');
          this.fnVa.pop();
          this.cerrar();
          const vars = this.temps(cuerpo);
          return '__U.fn(function* (' + ps.concat(e.va ? ['...__va'] : []).join(', ') + ') {' + vars + cuerpo + '}, ' + J(e.nombre || '') + ')';
        }
      }
      throw new ErrL('Expresión desconocida', e.l);
    }
    temps(cuerpo) {
      const m = new Set();
      const re = /__t\d+/g;
      let x;
      const sinFn = cuerpo;
      while ((x = re.exec(sinFn))) m.add(x[0]);
      return m.size ? 'let ' + Array.from(m).join(', ') + ';' : '';
    }
  }

  function compilar(src, op) {
    op = op || {};
    try {
      const ast = new Parser(lex(String(src || ''))).programa();
      const g = new Gen();
      const cuerpo = ast.map(s => g.st(s)).join('\n');
      let pre = '';
      if (op.pre) {
        const g2 = new Gen();
        g2.n = 100000;
        const a2 = new Parser(lex(op.pre)).programa();
        const c2 = a2.map(s => g2.st(s)).join('\n');
        pre = 'function* () {' + g2.temps(c2) + c2 + '}';
      }
      let mods = '';
      Object.keys(op.modulos || {}).forEach(r => {
        const g3 = new Gen();
        g3.n = 200000 + mods.length;
        let a3;
        try {
          a3 = new Parser(lex(op.modulos[r])).programa();
        } catch (e) {
          throw new ErrL('Error en el ModuleScript ' + r + ': ' + e.message, null);
        }
        const c3 = a3.map(x => g3.st(x)).join('\n');
        mods += '__U.modulo(' + J(r) + ', function* () {' + g3.temps(c3) + c3 + '});';
      });
      const cfg = { entradas: op.entradas || [], archivos: op.archivos || null, sim: op.sim || null };
      const js = '__U.salida = console; __U.iniciar(' + J(cfg) + ');\n__U.correr(' + (pre || 'null') + ', function () {' + mods + '}, function* () {' + g.temps(cuerpo) + cuerpo + '\n});';
      return { js };
    } catch (e) {
      if (e instanceof ErrL) return { error: { tipo: 'Error de sintaxis', msg: e.message, texto: 'ServerScriptService.Script:' + e.linea + ': ' + e.message, linea: e.linea || null } };
      return { error: { tipo: 'Error de sintaxis', msg: 'Cobalto no pudo entender este código: ' + (e && e.message ? e.message : String(e)), linea: null, interno: true } };
    }
  }
  return { lex, Parser, compilar };
})();
if (typeof Lenguajes !== 'undefined' && !Lenguajes.__luau) {
  const original = Lenguajes.compilar;
  Lenguajes.compilar = (src, lang, entradas, op) => (lang === 'luau' ? Luau.compilar(src, Object.assign({}, op || {}, { entradas: entradas || [] })) : original(src, lang, entradas, op));
  Lenguajes.__luau = true;
}
