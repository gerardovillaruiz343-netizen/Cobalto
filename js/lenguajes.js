const Lenguajes = (() => {
  const NOMBRE = { java: 'Java', kotlin: 'Kotlin', swift: 'Swift' };
  class ErrComp extends Error {
    constructor(msg, linea) {
      super(msg);
      this.name = 'Error de compilación';
      this.linea = linea || 0;
    }
  }
  const OPS = ['>>>=', '<<=', '>>=', '===', '!==', '...', '..<', '?.', '?:', '??', '!!', '->', '::', '++', '--', '&&', '||', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '..', '<<', '+', '-', '*', '/', '%', '=', '<', '>', '!', '&', '|', '^', '~', '?', ':', ';', ',', '.', '(', ')', '{', '}', '[', ']'];
  const LETRA = /[A-Za-z_À-ɏͰ-Ͽ]/;
  const ID = /[\w$À-ɏͰ-Ͽ]/;

  function lex(src, lang) {
    const T = [];
    let i = 0;
    let l = 1;
    const n = src.length;
    const tok = (t, v, x) => { T.push(Object.assign({ t, v, l }, x || {})); };
    const escape = () => {
      const c = src[i + 1];
      const M = { n: '\n', t: '\t', r: '\r', '"': '"', "'": "'", '\\': '\\', '0': '\0', b: '\b', f: '\f', $: '$' };
      if (c === 'u') {
        if (src[i + 2] === '{') {
          const f = src.indexOf('}', i + 3);
          const cod = parseInt(src.slice(i + 3, f), 16);
          i = f + 1;
          return String.fromCodePoint(cod);
        }
        const cod = parseInt(src.slice(i + 2, i + 6), 16);
        i += 6;
        return String.fromCharCode(cod);
      }
      if (c === '(' && lang === 'swift') return null;
      if (M[c] === undefined) throw new ErrComp('Secuencia de escape desconocida: \\' + c, l);
      i += 2;
      return M[c];
    };
    const balance = (abre, cierra) => {
      let p = 1;
      const s = i;
      while (i < n && p > 0) {
        const c = src[i];
        if (c === '"') {
          i++;
          while (i < n && src[i] !== '"') {
            if (src[i] === '\\') i++;
            i++;
          }
        } else if (c === abre) p++;
        else if (c === cierra) p--;
        else if (c === '\n') throw new ErrComp('Falta cerrar ' + abre + ' dentro del texto', l);
        i++;
      }
      if (p > 0) throw new ErrComp('Falta cerrar ' + abre + ' dentro del texto', l);
      return src.slice(s, i - 1);
    };
    while (i < n) {
      const c = src[i];
      if (c === '\n') {
        tok('nl', '\n');
        i++;
        l++;
        continue;
      }
      if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === ' ') {
        i++;
        continue;
      }
      if (c === '/' && src[i + 1] === '/') {
        while (i < n && src[i] !== '\n') i++;
        continue;
      }
      if (c === '/' && src[i + 1] === '*') {
        const l0 = l;
        let p = 1;
        i += 2;
        while (i < n && p > 0) {
          if (src[i] === '\n') l++;
          if (lang !== 'java' && src[i] === '/' && src[i + 1] === '*') {
            p++;
            i += 2;
            continue;
          }
          if (src[i] === '*' && src[i + 1] === '/') {
            p--;
            i += 2;
            continue;
          }
          i++;
        }
        if (p > 0) throw new ErrComp('Abriste un comentario con /* pero falta cerrarlo con */', l0);
        continue;
      }
      if (/[0-9]/.test(c)) {
        const s = i;
        let tipo = 'int';
        let v;
        if (c === '0' && /[xX]/.test(src[i + 1] || '')) {
          i += 2;
          while (/[0-9a-fA-F_]/.test(src[i] || '')) i++;
          v = parseInt(src.slice(s + 2, i).replace(/_/g, ''), 16);
        } else if (c === '0' && /[bB]/.test(src[i + 1] || '')) {
          i += 2;
          while (/[01_]/.test(src[i] || '')) i++;
          v = parseInt(src.slice(s + 2, i).replace(/_/g, ''), 2);
        } else {
          while (/[0-9_]/.test(src[i] || '')) i++;
          if (src[i] === '.' && /[0-9]/.test(src[i + 1] || '')) {
            tipo = 'double';
            i++;
            while (/[0-9_]/.test(src[i] || '')) i++;
          }
          if (/[eE]/.test(src[i] || '') && /[0-9+-]/.test(src[i + 1] || '')) {
            tipo = 'double';
            i++;
            if (/[+-]/.test(src[i])) i++;
            while (/[0-9]/.test(src[i] || '')) i++;
          }
          v = parseFloat(src.slice(s, i).replace(/_/g, ''));
        }
        if (lang !== 'swift' && /[lL]/.test(src[i] || '') && !ID.test(src[i + 1] || '')) {
          i++;
          if (tipo === 'int') tipo = 'long';
        } else if (lang !== 'swift' && /[fFdD]/.test(src[i] || '') && !ID.test(src[i + 1] || '') && !(lang === 'kotlin' && /[dD]/.test(src[i]))) {
          i++;
          tipo = 'double';
        }
        tok('num', v, { tipo });
        continue;
      }
      if (LETRA.test(c) || (c === '$' && lang !== 'kotlin')) {
        const s = i;
        i++;
        while (i < n && ID.test(src[i])) i++;
        tok('id', src.slice(s, i));
        continue;
      }
      if (c === '`' && lang !== 'java') {
        const f = src.indexOf('`', i + 1);
        if (f < 0) throw new ErrComp('Falta cerrar la comilla invertida `', l);
        tok('id', src.slice(i + 1, f));
        i = f + 1;
        continue;
      }
      if (c === '@') {
        i++;
        while (i < n && ID.test(src[i])) i++;
        if (src[i] === '(') {
          i++;
          balance('(', ')');
        }
        continue;
      }
      if (c === '"') {
        const l0 = l;
        const triple = src.startsWith('"""', i);
        const partes = [];
        let txt = '';
        if (triple) {
          i += 3;
          const fin = src.indexOf('"""', i);
          if (fin < 0) throw new ErrComp('Falta cerrar el texto de varias líneas con """', l0);
          let cuerpo = src.slice(i, fin);
          l += (cuerpo.match(/\n/g) || []).length;
          i = fin + 3;
          if (lang === 'swift') {
            const lineas = cuerpo.split('\n');
            if (lineas.length && lineas[0].trim() === '') lineas.shift();
            const ultima = lineas.length ? lineas[lineas.length - 1] : '';
            let sangria = '';
            if (/^[ \t]*$/.test(ultima)) {
              sangria = ultima;
              lineas.pop();
            }
            cuerpo = lineas.map(x => (x.startsWith(sangria) ? x.slice(sangria.length) : x.trimStart())).join('\n');
          }
          let j = 0;
          while (j < cuerpo.length) {
            if (lang === 'kotlin' && cuerpo[j] === '$' && (cuerpo[j + 1] === '{' || LETRA.test(cuerpo[j + 1] || ''))) {
              if (txt) partes.push(txt);
              txt = '';
              if (cuerpo[j + 1] === '{') {
                let p = 1;
                let k = j + 2;
                while (k < cuerpo.length && p > 0) {
                  if (cuerpo[k] === '{') p++;
                  else if (cuerpo[k] === '}') p--;
                  k++;
                }
                partes.push({ e: cuerpo.slice(j + 2, k - 1), l: l0 });
                j = k;
              } else {
                let k = j + 1;
                while (k < cuerpo.length && ID.test(cuerpo[k]) && cuerpo[k] !== '$') k++;
                partes.push({ e: cuerpo.slice(j + 1, k), l: l0 });
                j = k;
              }
              continue;
            }
            if (lang === 'swift' && cuerpo[j] === '\\' && cuerpo[j + 1] === '(') {
              if (txt) partes.push(txt);
              txt = '';
              let p = 1;
              let k = j + 2;
              while (k < cuerpo.length && p > 0) {
                if (cuerpo[k] === '(') p++;
                else if (cuerpo[k] === ')') p--;
                k++;
              }
              partes.push({ e: cuerpo.slice(j + 2, k - 1), l: l0 });
              j = k;
              continue;
            }
            if (lang === 'swift' && cuerpo[j] === '\\') {
              const M = { n: '\n', t: '\t', '"': '"', '\\': '\\' };
              txt += M[cuerpo[j + 1]] !== undefined ? M[cuerpo[j + 1]] : cuerpo[j + 1];
              j += 2;
              continue;
            }
            txt += cuerpo[j];
            j++;
          }
        } else {
          i++;
          while (i < n && src[i] !== '"') {
            const ch = src[i];
            if (ch === '\n') throw new ErrComp('Falta cerrar las comillas " del texto', l0);
            if (ch === '\\') {
              if (lang === 'swift' && src[i + 1] === '(') {
                if (txt) partes.push(txt);
                txt = '';
                i += 2;
                partes.push({ e: balance('(', ')'), l });
                continue;
              }
              txt += escape();
              continue;
            }
            if (lang === 'kotlin' && ch === '$' && (src[i + 1] === '{' || LETRA.test(src[i + 1] || ''))) {
              if (txt) partes.push(txt);
              txt = '';
              if (src[i + 1] === '{') {
                i += 2;
                partes.push({ e: balance('{', '}'), l });
              } else {
                const s = ++i;
                while (i < n && ID.test(src[i]) && src[i] !== '$') i++;
                partes.push({ e: src.slice(s, i), l });
              }
              continue;
            }
            txt += ch;
            i++;
          }
          if (i >= n) throw new ErrComp('Falta cerrar las comillas " del texto', l0);
          i++;
        }
        if (txt || !partes.length) partes.push(txt);
        if (partes.every(x => typeof x === 'string')) tok('str', partes.join(''));
        else tok('tpl', partes);
        continue;
      }
      if (c === "'") {
        if (lang === 'swift') throw new ErrComp('En Swift los textos y caracteres van entre comillas dobles: "a"', l);
        i++;
        let v;
        if (src[i] === '\\') v = escape();
        else {
          v = String.fromCodePoint(src.codePointAt(i));
          i += v.length;
        }
        if (src[i] !== "'") throw new ErrComp(lang === 'java' ? 'Un char lleva un solo carácter entre comillas simples. Para textos usa comillas dobles: "hola"' : 'Un Char lleva un solo carácter entre comillas simples. Para textos usa comillas dobles: "hola"', l);
        i++;
        tok('chr', v);
        continue;
      }
      const op = OPS.find(o => src.startsWith(o, i));
      if (op) {
        tok('op', op);
        i += op.length;
        continue;
      }
      throw new ErrComp('No entiendo el carácter «' + c + '»', l);
    }
    tok('nl', '\n');
    tok('fin', '');
    return T;
  }

  const MOD_JAVA = ['public', 'private', 'protected', 'static', 'final', 'abstract', 'synchronized', 'native', 'transient', 'volatile', 'strictfp', 'default', 'sealed', 'non-sealed'];
  const MOD_KT = ['public', 'private', 'protected', 'internal', 'open', 'override', 'abstract', 'final', 'data', 'sealed', 'inline', 'suspend', 'lateinit', 'const', 'enum', 'inner', 'operator', 'infix', 'tailrec', 'external', 'annotation', 'value'];
  const MOD_SW = ['public', 'private', 'fileprivate', 'internal', 'open', 'final', 'static', 'class', 'override', 'mutating', 'nonmutating', 'lazy', 'weak', 'unowned', 'required', 'convenience', 'dynamic', 'optional', 'indirect'];
  const PRIM_JAVA = ['int', 'long', 'short', 'byte', 'double', 'float', 'boolean', 'char', 'void', 'var'];

  class Parser {
    constructor(T, lang) {
      this.lang = lang;
      this.T = lang === 'java' ? T.filter(t => t.t !== 'nl') : T;
      this.i = 0;
    }
    get t() { return this.T[this.i]; }
    ver(k) { return this.T[Math.min(this.i + (k || 0), this.T.length - 1)]; }
    es(v, k) {
      const t = this.ver(k);
      return (t.t === 'op' || t.t === 'id') && t.v === v;
    }
    esId(k) { return this.ver(k).t === 'id'; }
    sig() { return this.T[this.i++]; }
    error(m, t) { throw new ErrComp(m, (t || this.t).l); }
    toma(v) {
      if (this.es(v)) {
        this.i++;
        return true;
      }
      return false;
    }
    espera(v, msg) {
      if (this.es(v)) return this.sig();
      const t = this.t;
      const visto = t.t === 'fin' ? 'el final del código' : t.t === 'nl' ? 'un salto de línea' : '«' + (t.t === 'str' ? '"' + t.v + '"' : t.t === 'tpl' ? 'un texto' : t.v) + '»';
      this.error(msg || 'Esperaba «' + v + '» pero encontré ' + visto + (v === ';' ? '. En Java cada instrucción termina con punto y coma ;' : ''));
    }
    nombre(msg) {
      if (this.t.t !== 'id') this.error(msg || 'Esperaba un nombre');
      return this.sig().v;
    }
    nl() {
      while (this.t.t === 'nl' || (this.lang !== 'java' && this.es(';'))) this.i++;
    }
    soloNl() {
      while (this.t.t === 'nl') this.i++;
    }
    finSent() {
      if (this.lang === 'java') return this.espera(';');
      if (this.toma(';')) return this.nl();
      if (this.t.t === 'nl') return this.nl();
      if (this.es('}') || this.t.t === 'fin') return;
      this.error('Pon cada instrucción en su propia línea (o sepáralas con ;)');
    }
    finArchivo() { return this.t.t === 'fin'; }
    programa() {
      const decls = [];
      const stmts = [];
      this.nl();
      while (!this.finArchivo()) {
        const l = this.t.l;
        if (this.es('import') || this.es('package')) {
          while (!this.finArchivo() && this.t.t !== 'nl' && !this.es(';')) this.i++;
          this.toma(';');
          this.nl();
          continue;
        }
        if (this.lang === 'java') {
          decls.push(this.declJava());
        } else if (this.lang === 'kotlin') {
          const d = this.declKotlin(true);
          if (d) decls.push(d);
          else if (this.es('val') || this.es('var')) stmts.push(this.varKotlin());
          else this.error('En Kotlin el código va dentro de una función. Escríbelo dentro de fun main() { }');
        } else {
          const d = this.declSwift(true);
          if (d) decls.push(d);
          else stmts.push(this.sentencia());
        }
        if (decls.length && !decls[decls.length - 1].l) decls[decls.length - 1].l = l;
        this.nl();
      }
      return { k: 'Programa', decls, stmts };
    }
    mods(lista) {
      const m = [];
      for (;;) {
        if (this.esId() && lista.indexOf(this.t.v) >= 0 && !(this.lang === 'swift' && this.t.v === 'class' && !this.esModClaseSwift())) m.push(this.sig().v);
        else if (this.lang !== 'java' && this.t.t === 'nl' && m.length) this.soloNl();
        else break;
      }
      return m;
    }
    esModClaseSwift() {
      const s = this.ver(1);
      return s.t === 'id' && ['func', 'var', 'let', 'static'].indexOf(s.v) >= 0;
    }
    tipoJava() {
      let nombre = this.nombre('Esperaba un tipo');
      while (this.es('.') && this.esId(1)) {
        this.i++;
        nombre += '.' + this.sig().v;
      }
      let args = [];
      if (this.es('<')) {
        this.i++;
        if (!this.es('>')) {
          for (;;) {
            if (this.toma('?')) {
              if (this.toma('extends') || this.toma('super')) args.push(this.tipoJava());
              else args.push('Object');
            } else args.push(this.tipoJava());
            if (!this.toma(',')) break;
          }
        }
        this.espera('>');
      }
      let t = args.length ? nombre + '<' + args.join(',') + '>' : nombre;
      while (this.es('[') && this.es(']', 1)) {
        this.i += 2;
        t += '[]';
      }
      if (this.toma('...')) t += '[]';
      return t;
    }
    tipoKotlin() {
      let t;
      if (this.es('(')) {
        this.i++;
        const ps = [];
        while (!this.es(')')) {
          ps.push(this.tipoKotlin());
          if (!this.toma(',')) break;
        }
        this.espera(')');
        this.espera('->');
        const r = this.tipoKotlin();
        t = 'fn(' + ps.join(',') + ')->' + r;
      } else {
        t = this.nombre('Esperaba un tipo');
        while (this.es('.') && this.esId(1)) {
          this.i++;
          t += '.' + this.sig().v;
        }
        if (this.es('<')) {
          this.i++;
          const a = [];
          while (!this.es('>')) {
            if (this.toma('*')) a.push('Any');
            else {
              this.toma('out');
              this.toma('in');
              a.push(this.tipoKotlin());
            }
            if (!this.toma(',')) break;
          }
          this.espera('>');
          t += '<' + a.join(',') + '>';
        }
      }
      if (this.toma('?')) t += '?';
      return t;
    }
    tipoSwift() {
      let t;
      if (this.toma('some') || this.toma('any')) return this.tipoSwift();
      if (this.es('[')) {
        this.i++;
        const a = this.tipoSwift();
        if (this.toma(':')) {
          const b = this.tipoSwift();
          this.espera(']');
          t = '[' + a + ':' + b + ']';
        } else {
          this.espera(']');
          t = '[' + a + ']';
        }
      } else if (this.es('(')) {
        this.i++;
        const ps = [];
        while (!this.es(')')) {
          if (this.esId() && this.es(':', 1)) this.i += 2;
          ps.push(this.tipoSwift());
          if (!this.toma(',')) break;
        }
        this.espera(')');
        if (this.toma('->')) t = 'fn(' + ps.join(',') + ')->' + this.tipoSwift();
        else t = ps.length === 1 ? ps[0] : '(' + ps.join(',') + ')';
      } else {
        t = this.nombre('Esperaba un tipo');
        while (this.es('.') && this.esId(1)) {
          this.i++;
          t += '.' + this.sig().v;
        }
        if (this.es('<')) {
          this.i++;
          const a = [];
          while (!this.es('>')) {
            a.push(this.tipoSwift());
            if (!this.toma(',')) break;
          }
          this.espera('>');
          t += '<' + a.join(',') + '>';
        }
      }
      while (this.es('?') || this.es('!')) {
        this.i++;
        t += '?';
      }
      return t;
    }
    tipo() {
      return this.lang === 'java' ? this.tipoJava() : this.lang === 'kotlin' ? this.tipoKotlin() : this.tipoSwift();
    }
    pareceDeclJava() {
      const ini = this.i;
      try {
        if (this.es('final')) this.i++;
        if (!this.esId()) return false;
        const palabra = this.t.v;
        if (['return', 'new', 'throw', 'if', 'while', 'for', 'do', 'switch', 'break', 'continue', 'try', 'else', 'case', 'default', 'this', 'super', 'true', 'false', 'null', 'yield'].indexOf(palabra) >= 0) return false;
        this.tipoJava();
        return this.esId() && (this.es('=', 1) || this.es(';', 1) || this.es(',', 1) || this.es(':', 1));
      } catch (e) {
        return false;
      } finally {
        this.i = ini;
      }
    }
    declJava() {
      const l = this.t.l;
      const m = this.mods(MOD_JAVA);
      if (this.toma('class')) return this.claseJava(m, l, 'class');
      if (this.toma('interface')) return this.claseJava(m, l, 'interface');
      if (this.toma('enum')) return this.enumJava(m, l);
      if (this.toma('record')) return this.recordJava(m, l);
      this.error('Aquí esperaba una clase: public class Main { … }');
    }
    claseJava(m, l, kind) {
      const nombre = this.nombre('Esperaba el nombre de la clase');
      if (this.es('<')) {
        this.i++;
        let p = 1;
        while (p > 0 && !this.finArchivo()) {
          if (this.es('<')) p++;
          else if (this.es('>')) p--;
          this.i++;
        }
      }
      let sup = null;
      const ints = [];
      if (this.toma('extends')) {
        sup = this.tipoJava().replace(/<.*/, '');
        while (this.toma(',')) this.tipoJava();
      }
      if (this.toma('implements')) {
        do ints.push(this.tipoJava()); while (this.toma(','));
      }
      const c = { k: 'Clase', l, nombre, kind, sup, ints, campos: [], metodos: [], ctors: [], estaticos: [], clases: [], mods: m };
      this.espera('{', 'Después del nombre de la clase va una llave {');
      while (!this.es('}')) {
        if (this.finArchivo()) this.error('Falta cerrar la clase ' + nombre + ' con }', { l });
        this.miembroJava(c);
      }
      this.espera('}');
      return c;
    }
    recordJava(m, l) {
      const nombre = this.nombre();
      this.espera('(');
      const ps = [];
      while (!this.es(')')) {
        const t = this.tipoJava();
        ps.push({ nombre: this.nombre(), tipo: t });
        if (!this.toma(',')) break;
      }
      this.espera(')');
      const c = { k: 'Clase', l, nombre, kind: 'record', sup: null, ints: [], campos: ps.map(p => ({ nombre: p.nombre, tipo: p.tipo, init: null, estatico: false, final: true })), metodos: [], ctors: [], estaticos: [], clases: [], mods: m, record: ps };
      if (this.toma('implements')) do this.tipoJava(); while (this.toma(','));
      this.espera('{');
      while (!this.es('}')) this.miembroJava(c);
      this.espera('}');
      return c;
    }
    enumJava(m, l) {
      const nombre = this.nombre();
      this.espera('{');
      const casos = [];
      while (this.esId()) {
        casos.push(this.sig().v);
        if (this.es('(')) this.error('Cobalto aún no soporta enums con valores entre paréntesis');
        if (!this.toma(',')) break;
      }
      this.toma(';');
      const c = { k: 'Clase', l, nombre, kind: 'enum', casos, campos: [], metodos: [], ctors: [], estaticos: [], clases: [], mods: m };
      while (!this.es('}')) this.miembroJava(c);
      this.espera('}');
      return c;
    }
    miembroJava(c) {
      const l = this.t.l;
      if (this.toma(';')) return;
      const m = this.mods(MOD_JAVA);
      if (this.es('class') || this.es('interface') || this.es('enum') || this.es('record')) {
        const kw = this.sig().v;
        c.clases.push(kw === 'enum' ? this.enumJava(m, l) : kw === 'record' ? this.recordJava(m, l) : this.claseJava(m, l, kw));
        return;
      }
      if (this.es('{')) {
        const b = this.bloque();
        if (m.indexOf('static') >= 0) c.estaticos.push(b);
        return;
      }
      if (this.es('<')) {
        this.i++;
        while (!this.es('>')) this.i++;
        this.i++;
      }
      if (this.esId() && this.t.v === c.nombre && this.es('(', 1)) {
        this.i++;
        const ps = this.paramsJava();
        if (this.toma('throws')) do this.tipoJava(); while (this.toma(','));
        c.ctors.push({ l, params: ps, cuerpo: this.bloque(), mods: m });
        return;
      }
      if (c.record && this.esId() && this.t.v === c.nombre && this.es('{', 1)) {
        this.i++;
        c.compacto = this.bloque();
        return;
      }
      const tipo = this.tipoJava();
      const nombre = this.nombre('Esperaba el nombre del método o del atributo');
      if (this.es('(')) {
        const ps = this.paramsJava();
        if (this.toma('throws')) do this.tipoJava(); while (this.toma(','));
        let cuerpo = null;
        if (!this.toma(';')) cuerpo = this.bloque();
        c.metodos.push({ k: 'Func', l, nombre, params: ps, ret: tipo, cuerpo, estatico: m.indexOf('static') >= 0, abstracto: !cuerpo });
        return;
      }
      let nom = nombre;
      for (;;) {
        let t = tipo;
        while (this.es('[') && this.es(']', 1)) {
          this.i += 2;
          t += '[]';
        }
        let init = null;
        if (this.toma('=')) init = this.es('{') ? this.inicialArreglo(t) : this.expr();
        c.campos.push({ l, nombre: nom, tipo: t, init, estatico: m.indexOf('static') >= 0, final: m.indexOf('final') >= 0 });
        if (!this.toma(',')) break;
        nom = this.nombre();
      }
      this.espera(';');
    }
    paramsJava() {
      this.espera('(');
      const ps = [];
      while (!this.es(')')) {
        this.toma('final');
        const t = this.tipoJava();
        ps.push({ nombre: this.nombre('Esperaba el nombre del parámetro'), tipo: t, vararg: /\[\]$/.test(t) && this.T[this.i - 2] && this.T[this.i - 2].v === '...' });
        if (!this.toma(',')) break;
      }
      this.espera(')', 'Falta cerrar los paréntesis de los parámetros');
      return ps;
    }
    inicialArreglo(t) {
      const l = this.t.l;
      this.espera('{');
      const items = [];
      const sub = t.replace(/\[\]$/, '');
      while (!this.es('}')) {
        items.push(this.es('{') ? this.inicialArreglo(sub) : this.expr());
        if (!this.toma(',')) break;
      }
      this.espera('}');
      return { k: 'ArrLit', l, tipo: t, items };
    }
    declKotlin(arriba) {
      const ini = this.i;
      const l = this.t.l;
      const m = this.mods(MOD_KT);
      if (this.es('fun')) {
        this.i++;
        return this.funcKotlin(m, l);
      }
      if (this.es('class') || this.es('interface') || this.es('object')) {
        const kw = this.sig().v;
        return this.claseKotlin(m, l, kw);
      }
      if (this.es('enum') && this.es('class', 1)) {
        this.i += 2;
        return this.claseKotlin(m.concat(['enum']), l, 'class');
      }
      if (this.es('companion')) {
        this.i++;
        this.espera('object');
        if (this.esId()) this.i++;
        const c = this.cuerpoClaseKotlin({ campos: [], metodos: [], clases: [], inits: [] });
        return { k: 'Companion', l, c };
      }
      if (m.length && (this.es('val') || this.es('var'))) {
        const v = this.varKotlin();
        v.mods = m;
        return v;
      }
      this.i = ini;
      return null;
    }
    funcKotlin(m, l) {
      if (this.es('<')) {
        this.i++;
        while (!this.es('>')) this.i++;
        this.i++;
      }
      let recv = null;
      let nombre = this.nombre('Esperaba el nombre de la función');
      if (this.es('.')) {
        this.i++;
        recv = nombre;
        nombre = this.nombre();
      }
      this.espera('(');
      const ps = [];
      this.soloNl();
      while (!this.es(')')) {
        const pm = this.mods(['vararg', 'val', 'var', 'crossinline', 'noinline']);
        const pn = this.nombre('Esperaba el nombre del parámetro');
        this.espera(':', 'En Kotlin cada parámetro lleva su tipo: ' + pn + ': Int');
        const pt = this.tipoKotlin();
        let def = null;
        if (this.toma('=')) def = this.expr();
        ps.push({ nombre: pn, tipo: pt, def, vararg: pm.indexOf('vararg') >= 0 });
        this.soloNl();
        if (!this.toma(',')) break;
        this.soloNl();
      }
      this.espera(')', 'Falta cerrar los paréntesis de los parámetros');
      let ret = null;
      if (this.toma(':')) ret = this.tipoKotlin();
      let cuerpo = null;
      let exprCuerpo = null;
      if (this.toma('=')) {
        this.soloNl();
        exprCuerpo = this.expr();
      } else if (this.es('{')) cuerpo = this.bloque();
      return { k: 'Func', l, nombre, params: ps, ret, cuerpo, exprCuerpo, mods: m, recv, estatico: false };
    }
    claseKotlin(m, l, kw) {
      const nombre = this.nombre('Esperaba el nombre de la clase');
      const c = { k: 'Clase', l, nombre, kind: kw === 'object' ? 'object' : kw === 'interface' ? 'interface' : m.indexOf('enum') >= 0 ? 'enum' : m.indexOf('data') >= 0 ? 'data' : 'class', mods: m, ctorParams: null, sup: null, supArgs: [], ints: [], campos: [], metodos: [], clases: [], inits: [], estaticos: [], casos: [] };
      if (this.es('<')) {
        this.i++;
        while (!this.es('>')) this.i++;
        this.i++;
      }
      this.mods(['private', 'public', 'internal', 'protected']);
      this.toma('constructor');
      if (this.es('(')) {
        this.i++;
        c.ctorParams = [];
        this.soloNl();
        while (!this.es(')')) {
          const pm = this.mods(['private', 'public', 'protected', 'internal', 'override', 'open']);
          let prop = null;
          if (this.toma('val')) prop = 'val';
          else if (this.toma('var')) prop = 'var';
          const pn = this.nombre();
          this.espera(':');
          const pt = this.tipoKotlin();
          let def = null;
          if (this.toma('=')) def = this.expr();
          c.ctorParams.push({ nombre: pn, tipo: pt, def, prop, mods: pm });
          this.soloNl();
          if (!this.toma(',')) break;
          this.soloNl();
        }
        this.espera(')');
      }
      if (this.toma(':')) {
        this.soloNl();
        for (;;) {
          const t = this.tipoKotlin().replace(/<.*/, '');
          if (this.es('(')) {
            c.sup = t;
            c.supArgs = this.args().args;
          } else c.ints.push(t);
          this.soloNl();
          if (!this.toma(',')) break;
          this.soloNl();
        }
      }
      if (this.es('{') || (this.t.t === 'nl' && this.ver(1).v === '{' && c.kind !== 'data')) {
        this.soloNl();
        this.cuerpoClaseKotlin(c);
      }
      return c;
    }
    cuerpoClaseKotlin(c) {
      this.espera('{');
      this.nl();
      if (c.kind === 'enum') {
        while (this.esId()) {
          const nom = this.sig().v;
          if (this.es('(')) {
            const a = this.args().args;
            c.casos.push({ nombre: nom, args: a });
          } else c.casos.push({ nombre: nom, args: [] });
          this.nl();
          if (!this.toma(',')) break;
          this.nl();
        }
        this.toma(';');
        this.nl();
      }
      while (!this.es('}')) {
        if (this.finArchivo()) this.error('Falta cerrar la clase con }');
        const l = this.t.l;
        if (this.es('init')) {
          this.i++;
          c.inits.push({ k: 'Init', l, cuerpo: this.bloque() });
        } else {
          const d = this.declKotlin(false);
          if (d) {
            if (d.k === 'Func') c.metodos.push(d);
            else if (d.k === 'Clase') c.clases.push(d);
            else if (d.k === 'Companion') {
              d.c.campos.forEach(x => { x.estatico = true; c.campos.push(x); });
              d.c.metodos.forEach(x => { x.estatico = true; c.metodos.push(x); });
            } else if (d.k === 'Var') {
              c.campos.push(this.campoDeVar(d));
              c.inits.push({ k: 'CampoInit', idx: c.campos.length - 1 });
            }
          } else if (this.es('val') || this.es('var')) {
            c.campos.push(this.campoDeVar(this.varKotlin()));
            c.inits.push({ k: 'CampoInit', idx: c.campos.length - 1 });
          } else this.error('Dentro de una clase van propiedades (val/var), funciones (fun) o bloques init');
        }
        this.nl();
      }
      this.espera('}');
      return c;
    }
    campoDeVar(d) {
      return { l: d.l, nombre: d.nombre, tipo: d.tipo, init: d.init, mutable: d.mutable, estatico: false, getter: d.getter, mods: d.mods || [] };
    }
    varKotlin() {
      const l = this.t.l;
      const mutable = this.sig().v === 'var';
      if (this.es('(')) {
        this.i++;
        const nombres = [];
        while (!this.es(')')) {
          nombres.push(this.nombre());
          if (this.toma(':')) this.tipoKotlin();
          if (!this.toma(',')) break;
        }
        this.espera(')');
        this.espera('=');
        this.soloNl();
        return { k: 'Destruct', l, nombres, init: this.expr(), mutable };
      }
      const nombre = this.nombre('Esperaba el nombre de la variable');
      let tipo = null;
      if (this.toma(':')) tipo = this.tipoKotlin();
      let init = null;
      let getter = null;
      if (this.toma('=')) {
        this.soloNl();
        init = this.expr();
      } else if (this.es('by')) this.error('Cobalto aún no soporta «by»');
      for (let vuelta = 0; vuelta < 2; vuelta++) {
        let j = 0;
        while (this.ver(j).t === 'nl') j++;
        const a = this.ver(j);
        const b = this.ver(j + 1);
        const esGet = a.t === 'id' && a.v === 'get' && b.v === '(';
        const esSet = a.t === 'id' && (a.v === 'set' || (['private', 'protected', 'internal'].indexOf(a.v) >= 0 && b.v === 'set'));
        if (!esGet && !esSet) break;
        this.soloNl();
        if (esGet) {
          this.i += 2;
          this.espera(')');
          if (this.toma('=')) getter = { exprCuerpo: this.expr() };
          else getter = { cuerpo: this.bloque() };
        } else {
          if (this.t.v !== 'set') this.i++;
          this.i++;
          if (this.es('(')) this.error('Cobalto aún no soporta set personalizado. Usa una función para cambiar el valor');
        }
      }
      return { k: 'Var', l, nombre, tipo, init, mutable, getter };
    }
    declSwift(arriba) {
      const ini = this.i;
      const l = this.t.l;
      const m = this.mods(MOD_SW);
      if (this.es('func')) {
        this.i++;
        return this.funcSwift(m, l);
      }
      if (this.es('init') && (this.es('(', 1) || this.es('?', 1))) {
        this.i++;
        this.toma('?');
        const f = this.funcSwift(m, l, 'init');
        f.init = true;
        return f;
      }
      if (this.es('struct') || this.es('class') || this.es('enum') || this.es('protocol') || this.es('extension')) {
        const kw = this.sig().v;
        return this.claseSwift(m, l, kw);
      }
      if (m.length && (this.es('var') || this.es('let'))) {
        const v = this.varSwift();
        v.mods = m;
        return v;
      }
      this.i = ini;
      return null;
    }
    funcSwift(m, l, nombreFijo) {
      const nombre = nombreFijo || this.nombre('Esperaba el nombre de la función');
      if (this.es('<')) {
        this.i++;
        while (!this.es('>')) this.i++;
        this.i++;
      }
      this.espera('(');
      const ps = [];
      this.soloNl();
      while (!this.es(')')) {
        let etiqueta = this.nombre('Esperaba el nombre del parámetro');
        let interno = etiqueta;
        if (this.esId()) interno = this.sig().v;
        this.espera(':', 'En Swift cada parámetro lleva su tipo: ' + interno + ': Int');
        this.toma('inout');
        const pt = this.tipoSwift();
        const variadic = this.toma('...');
        let def = null;
        if (this.toma('=')) def = this.expr();
        ps.push({ nombre: interno, etiqueta: etiqueta === '_' ? null : etiqueta, tipo: pt, def, vararg: variadic });
        this.soloNl();
        if (!this.toma(',')) break;
        this.soloNl();
      }
      this.espera(')', 'Falta cerrar los paréntesis de los parámetros');
      this.toma('throws');
      this.toma('rethrows');
      let ret = null;
      if (this.toma('->')) ret = this.tipoSwift();
      let cuerpo = null;
      if (this.es('{')) cuerpo = this.bloque();
      return { k: 'Func', l, nombre, params: ps, ret, cuerpo, mods: m, estatico: m.indexOf('static') >= 0 || m.indexOf('class') >= 0, mutating: m.indexOf('mutating') >= 0 };
    }
    claseSwift(m, l, kw) {
      const nombre = this.tipoSwift().replace(/<.*/, '');
      const c = { k: 'Clase', l, nombre, kind: kw === 'struct' ? 'struct' : kw === 'enum' ? 'enum' : kw === 'protocol' ? 'interface' : kw === 'extension' ? 'extension' : 'class', mods: m, sup: null, campos: [], metodos: [], clases: [], inits: [], casos: [], conformidades: [] };
      if (this.toma(':')) {
        for (;;) {
          const t = this.tipoSwift();
          c.conformidades.push(t);
          if (!this.toma(',')) break;
        }
      }
      if (this.es('where')) while (!this.es('{')) this.i++;
      this.soloNl();
      this.espera('{');
      this.nl();
      while (!this.es('}')) {
        if (this.finArchivo()) this.error('Falta cerrar ' + nombre + ' con }', { l });
        const ll = this.t.l;
        if (this.es('case')) {
          this.i++;
          for (;;) {
            const cn = this.nombre();
            let raw;
            let asoc = null;
            if (this.es('(')) {
              this.i++;
              asoc = [];
              while (!this.es(')')) {
                if (this.esId() && this.es(':', 1)) this.i += 2;
                asoc.push(this.tipoSwift());
                if (!this.toma(',')) break;
              }
              this.espera(')');
            }
            if (this.toma('=')) raw = this.expr();
            c.casos.push({ nombre: cn, raw, asoc });
            if (!this.toma(',')) break;
          }
        } else {
          const d = this.declSwift(false);
          if (d) {
            if (d.k === 'Func') c.metodos.push(d);
            else if (d.k === 'Clase') c.clases.push(d);
            else if (d.k === 'Var') c.campos.push(d);
          } else if (this.es('var') || this.es('let')) c.campos.push(this.varSwift());
          else this.error('Dentro de ' + nombre + ' van propiedades (var/let), funciones (func) o init');
        }
        this.nl();
      }
      this.espera('}');
      return c;
    }
    varSwift() {
      const l = this.t.l;
      const mutable = this.sig().v === 'var';
      const mods = [];
      if (this.es('(')) {
        this.i++;
        const nombres = [];
        while (!this.es(')')) {
          nombres.push(this.nombre());
          if (!this.toma(',')) break;
        }
        this.espera(')');
        this.espera('=');
        return { k: 'Destruct', l, nombres, init: this.expr(), mutable };
      }
      const nombre = this.nombre('Esperaba el nombre de la ' + (mutable ? 'variable' : 'constante'));
      let tipo = null;
      if (this.toma(':')) tipo = this.tipoSwift();
      let init = null;
      let getter = null;
      if (this.toma('=')) {
        this.soloNl();
        init = this.expr();
      }
      if (this.es('{') && !init) {
        const b = this.bloqueGetterSwift();
        getter = b;
      }
      const v = { k: 'Var', l, nombre, tipo, init, mutable, getter, mods };
      if (this.es(',') && this.esId(1)) this.error('Declara una ' + (mutable ? 'variable' : 'constante') + ' por línea');
      return v;
    }
    bloqueGetterSwift() {
      const ini = this.i;
      this.espera('{');
      this.nl();
      if (this.es('get') || this.es('set') || this.es('willSet') || this.es('didSet')) {
        let g = null;
        while (!this.es('}')) {
          const kw = this.sig().v;
          if (this.es('(')) {
            this.i++;
            this.nombre();
            this.espera(')');
          }
          const b = this.bloque();
          if (kw === 'get') g = { cuerpo: b };
          this.nl();
        }
        this.espera('}');
        return g;
      }
      this.i = ini;
      return { cuerpo: this.bloque(), implicito: true };
    }
    bloque() {
      const l = this.t.l;
      this.espera('{', 'Aquí va una llave { para abrir el bloque');
      const stmts = [];
      this.nl();
      while (!this.es('}')) {
        if (this.finArchivo()) this.error('Falta cerrar la llave { que abriste en la línea ' + l, this.t);
        stmts.push(this.sentencia());
        this.nl();
      }
      this.espera('}');
      return { k: 'Bloque', l, stmts };
    }
    cuerpoControl() {
      if (this.lang !== 'java') this.soloNl();
      if (this.es('{')) return this.bloque();
      if (this.lang === 'swift') this.error('En Swift el cuerpo de if, for y while siempre va entre llaves { }');
      const s = this.sentencia(this.lang !== 'java');
      return { k: 'Bloque', l: s.l, stmts: [s] };
    }
    sentencia(sinFin) {
      const t = this.t;
      const l = t.l;
      const L = this.lang;
      if (this.es('{') && L === 'java') return this.bloque();
      if (this.es(';') && L === 'java') {
        this.i++;
        return { k: 'Vacia', l };
      }
      if (this.es('if')) return this.siSent();
      if (this.es('while')) {
        this.i++;
        const cond = this.condicion();
        const cuerpo = this.cuerpoControl();
        return { k: 'Mientras', l, cond, cuerpo };
      }
      if (this.es('do') && L !== 'swift') {
        this.i++;
        const cuerpo = this.cuerpoControl();
        if (L !== 'java') this.soloNl();
        this.espera('while');
        const cond = this.condicion();
        if (L === 'java') this.espera(';');
        return { k: 'Hacer', l, cuerpo, cond };
      }
      if (this.es('repeat') && L === 'swift') {
        this.i++;
        const cuerpo = this.bloque();
        this.soloNl();
        this.espera('while');
        return { k: 'Hacer', l, cuerpo, cond: this.expr({ sinLambda: true }) };
      }
      if (this.es('for')) return this.paraSent();
      if (this.es('switch') && L !== 'kotlin') return this.switchSent(false);
      if (this.es('when') && L === 'kotlin') return { k: 'ExprSent', l, e: this.cuando() };
      if (this.es('return')) {
        this.i++;
        let v = null;
        if (!(this.t.t === 'nl' || this.es(';') || this.es('}') || this.finArchivo())) v = this.expr();
        if (!sinFin) this.finSent();
        return { k: 'Retorno', l, v };
      }
      if (this.es('break') || this.es('continue')) {
        const kw = this.sig().v;
        if (this.esId() && this.t.t !== 'nl' && L === 'java') this.i++;
        if (!sinFin) this.finSent();
        return { k: kw === 'break' ? 'Romper' : 'Seguir', l };
      }
      if (this.es('throw')) {
        this.i++;
        const v = this.expr();
        if (!sinFin) this.finSent();
        return { k: 'Lanzar', l, v };
      }
      if (this.es('try') && L !== 'swift' && (this.es('{', 1) || (L === 'kotlin' && this.ver(1).t === 'nl'))) return this.intentar();
      if (this.es('do') && L === 'swift') return this.intentarSwift();
      if (this.es('guard') && L === 'swift') return this.guardia();
      if (this.es('defer') && L === 'swift') this.error('Cobalto aún no soporta defer');
      if (this.es('yield') && L === 'java') {
        this.i++;
        const v = this.expr();
        this.espera(';');
        return { k: 'Rinde', l, v };
      }
      if (L === 'java' && this.pareceDeclJava()) {
        const s = this.varJava();
        if (!sinFin) this.espera(';');
        return s;
      }
      if (L === 'kotlin' && (this.es('val') || this.es('var'))) {
        const s = this.varKotlin();
        if (!sinFin) this.finSent();
        return s;
      }
      if (L === 'swift' && (this.es('var') || this.es('let'))) {
        const s = this.varSwift();
        if (!sinFin) this.finSent();
        return s;
      }
      if (L === 'kotlin' && (this.es('fun') || this.es('class') || this.es('data'))) {
        const d = this.declKotlin(false);
        return { k: 'DeclLocal', l, d };
      }
      if (L === 'swift' && (this.es('func') || this.es('struct') || this.es('class') || this.es('enum'))) {
        const d = this.declSwift(false);
        return { k: 'DeclLocal', l, d };
      }
      const e = this.expr();
      const ops = ['=', '+=', '-=', '*=', '/=', '%='];
      if (this.t.t === 'op' && ops.indexOf(this.t.v) >= 0) {
        const op = this.sig().v;
        if (L !== 'java') this.soloNl();
        const v = this.es('{') && L === 'java' ? this.inicialArreglo('?[]') : this.expr();
        if (!sinFin) this.finSent();
        return { k: 'Asigna', l, obj: e, op, v };
      }
      if (!sinFin) this.finSent();
      return { k: 'ExprSent', l, e };
    }
    varJava() {
      const l = this.t.l;
      const final = this.toma('final');
      const tipo = this.tipoJava();
      const vars = [];
      for (;;) {
        const nombre = this.nombre();
        let t = tipo;
        while (this.es('[') && this.es(']', 1)) {
          this.i += 2;
          t += '[]';
        }
        let init = null;
        if (this.toma('=')) init = this.es('{') ? this.inicialArreglo(t) : this.expr();
        vars.push({ nombre, tipo: t, init });
        if (!this.toma(',')) break;
      }
      return { k: 'VarJ', l, vars, final };
    }
    condicion() {
      if (this.lang === 'swift') return this.expr({ sinLambda: true });
      this.espera('(', 'La condición va entre paréntesis ( )');
      this.soloNl();
      const e = this.expr();
      this.soloNl();
      if (this.es('=')) this.error('Para comparar usa == (dos signos de igual). Un solo = guarda un valor');
      this.espera(')', 'Falta cerrar el paréntesis de la condición');
      return e;
    }
    siSent() {
      const l = this.t.l;
      this.i++;
      let cond;
      let liga = null;
      if (this.lang === 'swift' && (this.es('let') || this.es('var'))) {
        liga = [];
        do {
          this.toma('let');
          this.toma('var');
          const n = this.nombre();
          let init = null;
          if (this.toma('=')) init = this.expr({ sinLambda: true });
          liga.push({ nombre: n, init: init || { k: 'Nombre', l, id: n } });
        } while (this.toma(',') && (this.es('let') || this.es('var')));
        cond = null;
        if (this.T[this.i - 1].v === ',') cond = this.expr({ sinLambda: true });
      } else cond = this.condicion();
      const entonces = this.cuerpoControl();
      let sino = null;
      const ini = this.i;
      if (this.lang !== 'java') this.soloNl();
      if (this.toma('else')) {
        if (this.lang !== 'java') this.soloNl();
        sino = this.es('if') ? { k: 'Bloque', l: this.t.l, stmts: [this.siSent()] } : this.cuerpoControl();
      } else this.i = ini;
      return { k: 'Si', l, cond, liga, entonces, sino };
    }
    guardia() {
      const l = this.t.l;
      this.i++;
      let liga = null;
      let cond = null;
      if (this.es('let') || this.es('var')) {
        liga = [];
        do {
          this.toma('let');
          this.toma('var');
          const n = this.nombre();
          let init = null;
          if (this.toma('=')) init = this.expr({ sinLambda: true });
          liga.push({ nombre: n, init: init || { k: 'Nombre', l, id: n } });
        } while (this.toma(',') && (this.es('let') || this.es('var')));
        if (this.T[this.i - 1].v === ',') cond = this.expr({ sinLambda: true });
      } else cond = this.expr({ sinLambda: true });
      this.espera('else', 'guard necesita else { … }');
      const sino = this.bloque();
      return { k: 'Guardia', l, liga, cond, sino };
    }
    paraSent() {
      const l = this.t.l;
      this.i++;
      const L = this.lang;
      if (L === 'java') {
        this.espera('(');
        if (this.pareceDeclJava() && this.esForEachJava()) {
          this.toma('final');
          const tipo = this.tipoJava();
          const nombre = this.nombre();
          this.espera(':');
          const it = this.expr();
          this.espera(')');
          return { k: 'ParaEn', l, nombre, tipo, it, cuerpo: this.cuerpoControl() };
        }
        let ini = null;
        if (!this.es(';')) ini = this.pareceDeclJava() ? this.varJava() : this.sentencia(true);
        this.espera(';');
        const cond = this.es(';') ? null : this.expr();
        this.espera(';');
        const act = [];
        while (!this.es(')')) {
          act.push(this.sentencia(true));
          if (!this.toma(',')) break;
        }
        this.espera(')');
        return { k: 'ParaC', l, ini, cond, act, cuerpo: this.cuerpoControl() };
      }
      const par = L === 'kotlin';
      if (par) this.espera('(', 'En Kotlin el for va así: for (i in 1..5)');
      let nombre = null;
      let nombres = null;
      if (this.es('(')) {
        this.i++;
        nombres = [];
        while (!this.es(')')) {
          nombres.push(this.nombre());
          if (this.toma(':')) this.tipo();
          if (!this.toma(',')) break;
        }
        this.espera(')');
      } else {
        nombre = this.nombre('Esperaba el nombre de la variable del for');
        if (this.toma(':')) this.tipo();
      }
      this.espera('in', L === 'kotlin' ? 'En Kotlin el for va así: for (i in 1..5)' : 'En Swift el for va así: for i in 1...5');
      const it = this.expr({ sinLambda: !par });
      let donde = null;
      if (L === 'swift' && this.toma('where')) donde = this.expr({ sinLambda: true });
      if (par) this.espera(')');
      return { k: 'ParaEn', l, nombre, nombres, it, donde, cuerpo: this.cuerpoControl() };
    }
    esForEachJava() {
      const ini = this.i;
      try {
        this.toma('final');
        this.tipoJava();
        this.nombre();
        return this.es(':');
      } catch (e) {
        return false;
      } finally {
        this.i = ini;
      }
    }
    switchSent(comoExpr) {
      const l = this.t.l;
      this.i++;
      const L = this.lang;
      const sujeto = L === 'swift' ? this.expr({ sinLambda: true }) : this.condicion();
      this.soloNl();
      this.espera('{');
      this.nl();
      const casos = [];
      while (!this.es('}')) {
        const cl = this.t.l;
        let pats = null;
        let donde = null;
        if (this.toma('default')) pats = null;
        else {
          this.espera('case', 'Dentro de un switch cada opción empieza con case');
          pats = [];
          do {
            this.nl();
            if (L === 'swift' && this.es('let')) {
              this.i++;
              pats.push({ k: 'Liga', nombre: this.nombre() });
            } else if (L === 'swift' && this.es('.') && this.esId(1)) {
              this.i++;
              const nom = this.sig().v;
              let ligas = null;
              if (this.es('(')) {
                this.i++;
                ligas = [];
                while (!this.es(')')) {
                  this.toma('let');
                  this.toma('var');
                  ligas.push(this.nombre());
                  if (!this.toma(',')) break;
                }
                this.espera(')');
              }
              pats.push({ k: 'Miembro', obj: null, nombre: nom, l: cl, ligas });
            } else pats.push(this.expr({ sinLambda: true, sinTernario: L !== 'java' }));
          } while (this.toma(','));
          if (L === 'swift' && this.toma('where')) donde = this.expr({ sinLambda: true });
        }
        let flecha = false;
        if (L === 'java' && this.toma('->')) flecha = true;
        else this.espera(':', L === 'java' ? 'Después de cada case va : o ->' : 'Después de cada case va dos puntos :');
        let cuerpo;
        if (flecha) {
          if (this.es('{')) cuerpo = this.bloque().stmts;
          else if (this.es('throw')) cuerpo = [this.sentencia()];
          else {
            const e = this.expr();
            this.espera(';');
            cuerpo = [{ k: comoExpr ? 'Rinde' : 'ExprSent', l: cl, v: e, e }];
          }
        } else {
          cuerpo = [];
          this.nl();
          while (!this.es('case') && !this.es('default') && !this.es('}')) {
            cuerpo.push(this.sentencia());
            this.nl();
          }
        }
        casos.push({ l: cl, pats, cuerpo, flecha, donde });
        this.nl();
      }
      this.espera('}');
      if (L === 'swift') casos.forEach(c => { c.flecha = true; });
      return { k: 'Switch', l, sujeto, casos, comoExpr };
    }
    cuando() {
      const l = this.t.l;
      this.i++;
      let sujeto = null;
      let ligaNombre = null;
      if (this.es('(')) {
        this.i++;
        if ((this.es('val') || this.es('var')) && this.esId(1)) {
          this.i++;
          ligaNombre = this.nombre();
          this.espera('=');
        }
        sujeto = this.expr();
        this.espera(')');
      }
      this.soloNl();
      this.espera('{');
      this.nl();
      const ramas = [];
      while (!this.es('}')) {
        const rl = this.t.l;
        let conds = null;
        if (this.toma('else')) conds = null;
        else {
          conds = [];
          do {
            this.nl();
            if (this.es('in') || (this.es('!') && this.es('in', 1))) {
              const neg = this.toma('!');
              this.i++;
              conds.push({ k: 'En', neg, e: this.expr() });
            } else if (this.es('is') || (this.es('!') && this.es('is', 1))) {
              const neg = this.toma('!');
              this.i++;
              conds.push({ k: 'Es', neg, tipo: this.tipoKotlin() });
            } else conds.push({ k: 'Igual', e: this.expr() });
          } while (this.toma(','));
        }
        this.espera('->', 'En un when cada opción lleva una flecha ->');
        this.soloNl();
        let cuerpo;
        if (this.es('{')) cuerpo = this.bloque();
        else {
          const s = this.sentencia(true);
          cuerpo = { k: 'Bloque', l: rl, stmts: [s] };
        }
        ramas.push({ l: rl, conds, cuerpo });
        this.nl();
      }
      this.espera('}');
      return { k: 'Cuando', l, sujeto, ligaNombre, ramas };
    }
    intentar() {
      const l = this.t.l;
      this.i++;
      this.soloNl();
      const bloque = this.bloque();
      const atrapa = [];
      let fin = null;
      for (;;) {
        const ini = this.i;
        if (this.lang !== 'java') this.soloNl();
        if (this.toma('catch')) {
          this.espera('(');
          let tipos = [];
          let nombre;
          if (this.lang === 'java') {
            this.toma('final');
            tipos.push(this.tipoJava());
            while (this.toma('|')) tipos.push(this.tipoJava());
            nombre = this.nombre();
          } else {
            nombre = this.nombre();
            this.espera(':');
            tipos.push(this.tipoKotlin());
          }
          this.espera(')');
          atrapa.push({ tipos, nombre, bloque: this.bloque() });
        } else if (this.toma('finally')) {
          fin = this.bloque();
          break;
        } else {
          this.i = ini;
          break;
        }
      }
      if (!atrapa.length && !fin) this.error('Después de try va catch o finally');
      return { k: 'Intenta', l, bloque, atrapa, fin };
    }
    intentarSwift() {
      const l = this.t.l;
      this.i++;
      const bloque = this.bloque();
      const atrapa = [];
      for (;;) {
        const ini = this.i;
        this.soloNl();
        if (this.toma('catch')) {
          let patron = null;
          if (!this.es('{')) patron = this.expr({ sinLambda: true });
          atrapa.push({ patron, nombre: 'error', bloque: this.bloque() });
        } else {
          this.i = ini;
          break;
        }
      }
      return { k: 'Intenta', l, bloque, atrapa, fin: null, swift: true };
    }
    args() {
      this.espera('(');
      const args = [];
      this.soloNl();
      while (!this.es(')')) {
        let etiqueta = null;
        if (this.lang !== 'java' && this.esId() && (this.lang === 'swift' ? this.es(':', 1) : this.es('=', 1) && !this.es('==', 1))) {
          etiqueta = this.sig().v;
          this.i++;
        }
        let valor;
        if (this.lang === 'swift' && this.t.t === 'op' && ['+', '-', '*', '/', '<', '>', '<=', '>=', '=='].indexOf(this.t.v) >= 0 && (this.es(')', 1) || this.es(',', 1))) {
          valor = { k: 'OpFn', l: this.t.l, op: this.sig().v };
        } else valor = this.expr();
        args.push({ etiqueta, v: valor });
        this.soloNl();
        if (!this.toma(',')) break;
        this.soloNl();
      }
      this.espera(')', 'Falta cerrar el paréntesis de la llamada');
      return { args };
    }
    expr(op) {
      op = op || {};
      return this.binario(0, op);
    }
    prec(t, op) {
      const L = this.lang;
      if (t.t === 'id') {
        if (L === 'kotlin') {
          if (t.v === 'in' || t.v === 'is') return 6;
          if (['until', 'downTo', 'step', 'to', 'and', 'or', 'xor', 'shl', 'shr'].indexOf(t.v) >= 0) return 8;
          if (t.v === 'as') return 12;
        }
        if (L === 'swift' && (t.v === 'is' || t.v === 'as')) return 8.5;
        if (L === 'java' && t.v === 'instanceof') return 5;
        return -1;
      }
      if (t.t !== 'op') return -1;
      switch (t.v) {
        case '?': return L === 'kotlin' || op.sinTernario ? -1 : 1;
        case '||': return 2;
        case '&&': return 3;
        case '==': case '!=': case '===': case '!==': return 4;
        case '<': case '>': case '<=': case '>=': return 5;
        case '?:': return L === 'kotlin' ? 7 : -1;
        case '??': return L === 'swift' ? 7 : -1;
        case '..': return L === 'kotlin' ? 9 : -1;
        case '..<': return L !== 'java' ? 9 : -1;
        case '...': return L === 'swift' ? 9 : -1;
        case '+': case '-': return 10;
        case '*': case '/': case '%': return 11;
        case '&': case '|': case '^': return L === 'java' ? 3.5 : -1;
        default: return -1;
      }
    }
    binario(min, op) {
      let izq = this.unario(op);
      for (;;) {
        let t = this.t;
        if (t.t === 'nl' && this.lang !== 'java') {
          let k = 0;
          while (this.ver(k).t === 'nl') k++;
          const s = this.ver(k);
          if (s.t === 'op' && ['.', '?.', '?:', '&&', '||', '??', '+', '*', '/', '%', '==', '!=', '..', '...', '..<'].indexOf(s.v) >= 0) {
            if (s.v === '.' || s.v === '?.') {
              this.soloNl();
              izq = this.postfijo(izq, op);
              continue;
            }
            this.soloNl();
            t = this.t;
          } else break;
        }
        if (this.lang === 'kotlin' && t.t === 'op' && t.v === '!' && (this.es('in', 1) || this.es('is', 1))) {
          if (min > 6) break;
          this.i += 2;
          const kw = this.T[this.i - 1].v;
          izq = kw === 'is' ? { k: 'Es', l: t.l, e: izq, tipo: this.tipoKotlin(), neg: true } : { k: 'Bin', l: t.l, op: '!in', a: izq, b: this.binario(7, op) };
          continue;
        }
        const p = this.prec(t, op);
        if (p < 0 || p < min || (p === min && t.v !== '?' && t.v !== '?:' && t.v !== '??')) break;
        this.i++;
        const l = t.l;
        if (t.v === '?') {
          this.soloNl();
          const a = this.expr(op);
          this.soloNl();
          this.espera(':');
          this.soloNl();
          const b = this.binario(1, op);
          izq = { k: 'Tern', l, c: izq, a, b };
          continue;
        }
        if (t.t === 'id' && (t.v === 'is' || t.v === 'instanceof')) {
          const tipo = this.tipo();
          izq = { k: 'Es', l, e: izq, tipo };
          continue;
        }
        if (t.t === 'id' && t.v === 'as') {
          let modo = '';
          if (this.toma('?')) modo = '?';
          else if (this.toma('!')) modo = '!';
          izq = { k: 'Como', l, e: izq, tipo: this.tipo(), modo };
          continue;
        }
        this.soloNl();
        const der = this.binario(t.v === '?:' || t.v === '??' ? p : p + 0.01, op);
        izq = { k: 'Bin', l, op: t.v, a: izq, b: der };
      }
      return izq;
    }
    unario(op) {
      const t = this.t;
      const l = t.l;
      if (t.t === 'op' && ['-', '+', '!', '~'].indexOf(t.v) >= 0) {
        this.i++;
        const e = this.unario(op);
        if (t.v === '-' && e.k === 'Num') return Object.assign({}, e, { v: -e.v });
        return { k: 'Un', l, op: t.v, e };
      }
      if (t.t === 'op' && (t.v === '++' || t.v === '--')) {
        if (this.lang === 'swift') this.error('Swift no tiene ' + t.v + '. Usa ' + (t.v === '++' ? 'x += 1' : 'x -= 1'));
        this.i++;
        return { k: 'Inc', l, op: t.v, e: this.unario(op), pre: true };
      }
      if (this.lang === 'swift' && (this.es('try') || this.es('await'))) {
        this.i++;
        let modo = '';
        if (this.toma('?')) modo = '?';
        else this.toma('!');
        const e = this.unario(op);
        return modo === '?' ? { k: 'TryOpt', l, e } : e;
      }
      if (this.lang === 'java' && this.es('(') && this.esCastJava()) {
        this.i++;
        const tipo = this.tipoJava();
        this.espera(')');
        return { k: 'Cast', l, tipo, e: this.unario(op) };
      }
      return this.postfijo(this.primario(op), op);
    }
    esCastJava() {
      const ini = this.i;
      try {
        this.i++;
        if (!this.esId()) return false;
        const p = this.t.v;
        this.tipoJava();
        if (!this.es(')')) return false;
        if (PRIM_JAVA.indexOf(p) >= 0) return true;
        const s = this.ver(1);
        return /^[A-Z]/.test(p) && (s.t === 'id' || s.t === 'num' || s.t === 'str' || (s.t === 'op' && s.v === '('));
      } catch (e) {
        return false;
      } finally {
        this.i = ini;
      }
    }
    postfijo(e, op) {
      for (;;) {
        const t = this.t;
        const l = t.l;
        if (this.es('.') || this.es('?.')) {
          const seguro = this.sig().v === '?.';
          if (this.lang !== 'java') this.soloNl();
          if (this.t.t === 'num') {
            e = { k: 'Miembro', l, obj: e, nombre: String(this.sig().v), seguro };
            continue;
          }
          if (this.lang === 'java' && this.es('<')) {
            this.i++;
            while (!this.es('>')) this.i++;
            this.i++;
          }
          if (this.es('class') && this.lang === 'java') {
            this.i++;
            e = { k: 'Miembro', l, obj: e, nombre: 'class', seguro };
            continue;
          }
          const nombre = this.nombre('Después del punto va un nombre');
          e = { k: 'Miembro', l, obj: e, nombre, seguro };
          continue;
        }
        if (this.es('(') ) {
          const a = this.args();
          e = { k: 'Llamada', l, f: e, args: a.args };
          if (this.lang !== 'java' && !op.sinLambda && this.es('{')) e.args.push({ etiqueta: null, v: this.lambda(), trailing: true });
          continue;
        }
        if (this.lang !== 'java' && !op.sinLambda && this.es('{') && (e.k === 'Nombre' || e.k === 'Miembro')) {
          e = { k: 'Llamada', l, f: e, args: [{ etiqueta: null, v: this.lambda(), trailing: true }] };
          continue;
        }
        if (this.es('[')) {
          this.i++;
          this.soloNl();
          const idx = this.expr();
          this.soloNl();
          let def = null;
          if (this.lang === 'swift' && this.es(',') && this.es('default', 1) && this.es(':', 2)) {
            this.i += 3;
            def = this.expr();
            this.soloNl();
          }
          this.espera(']');
          e = { k: 'Indice', l, obj: e, idx, def };
          continue;
        }
        if ((this.es('++') || this.es('--')) && this.lang === 'swift') this.error('Swift no tiene ' + this.t.v + '. Usa ' + (this.t.v === '++' ? 'x += 1' : 'x -= 1'));
        if ((this.es('++') || this.es('--')) && this.lang !== 'swift') {
          e = { k: 'Inc', l, op: this.sig().v, e, pre: false };
          continue;
        }
        if (this.lang === 'kotlin' && this.es('!!')) {
          this.i++;
          e = { k: 'NoNulo', l, e };
          continue;
        }
        if (this.lang === 'swift' && this.es('!') && !this.es('=', 1)) {
          this.i++;
          e = { k: 'NoNulo', l, e };
          continue;
        }
        if (this.lang === 'swift' && this.es('?') && (this.es('.', 1) || this.es('[', 1))) {
          this.i++;
          continue;
        }
        if (this.lang !== 'swift' && this.es('::')) {
          this.i++;
          const n = this.nombre();
          e = { k: 'Ref', l, obj: e, nombre: n };
          continue;
        }
        break;
      }
      return e;
    }
    lambda() {
      const l = this.t.l;
      this.espera('{');
      this.soloNl();
      let params = null;
      const ini = this.i;
      const L = this.lang;
      if (L === 'kotlin') {
        const ps = [];
        let ok = false;
        try {
          for (;;) {
            if (this.es('(')) {
              this.i++;
              const sub = [];
              while (!this.es(')')) {
                sub.push(this.nombre());
                if (!this.toma(',')) break;
              }
              this.espera(')');
              ps.push({ destructura: sub });
            } else if (this.esId()) {
              const n = this.sig().v;
              if (this.toma(':')) this.tipoKotlin();
              ps.push({ nombre: n });
            } else break;
            if (!this.toma(',')) break;
          }
          ok = this.es('->');
        } catch (er) {
          ok = false;
        }
        if (ok && ps.length) {
          this.i++;
          params = ps;
        } else if (ok && !ps.length) {
          this.i++;
          params = [];
        } else this.i = ini;
      } else {
        let ok = false;
        const ps = [];
        try {
          if (this.es('(')) {
            this.i++;
            while (!this.es(')')) {
              ps.push({ nombre: this.nombre() });
              if (this.toma(':')) this.tipoSwift();
              if (!this.toma(',')) break;
            }
            this.espera(')');
          } else {
            while (this.esId()) {
              ps.push({ nombre: this.sig().v });
              if (!this.toma(',')) break;
            }
          }
          if (this.toma('->')) this.tipoSwift();
          ok = this.es('in');
        } catch (er) {
          ok = false;
        }
        if (ok) {
          this.i++;
          params = ps;
        } else this.i = ini;
      }
      const stmts = [];
      this.nl();
      while (!this.es('}')) {
        if (this.finArchivo()) this.error('Falta cerrar la llave } de la lambda', { l });
        stmts.push(this.sentencia());
        this.nl();
      }
      this.espera('}');
      return { k: 'Lambda', l, params, cuerpo: { k: 'Bloque', l, stmts } };
    }
    primario(op) {
      const t = this.t;
      const l = t.l;
      const L = this.lang;
      if (t.t === 'num') {
        this.i++;
        return { k: 'Num', l, v: t.v, tipo: t.tipo };
      }
      if (t.t === 'str') {
        this.i++;
        return { k: 'Str', l, v: t.v };
      }
      if (t.t === 'chr') {
        this.i++;
        return { k: 'Chr', l, v: t.v };
      }
      if (t.t === 'tpl') {
        this.i++;
        const partes = t.v.map(p => {
          if (typeof p === 'string') return p;
          const sub = new Parser(lex(p.e, L).map(x => Object.assign(x, { l: p.l })), L);
          sub.nl();
          const e = sub.expr();
          sub.nl();
          if (!sub.finArchivo()) sub.error('Revisa la expresión dentro del texto: ' + p.e);
          return e;
        });
        return { k: 'Tpl', l, partes };
      }
      if (t.t === 'op') {
        if (t.v === '(') {
          this.i++;
          this.soloNl();
          if (L === 'java' && (this.es(')') && this.es('->', 1))) {
            this.i += 2;
            return this.lambdaJava([], l);
          }
          if (L === 'java' && this.esLambdaJava()) {
            const ps = [];
            while (!this.es(')')) {
              if (this.esId() && this.esId(1)) this.tipoJava();
              ps.push({ nombre: this.nombre() });
              if (!this.toma(',')) break;
            }
            this.espera(')');
            this.espera('->');
            return this.lambdaJava(ps, l);
          }
          if (L === 'swift' && this.es(')')) {
            this.i++;
            return { k: 'Tupla', l, items: [] };
          }
          let etq = null;
          if (L === 'swift' && this.esId() && this.es(':', 1)) {
            etq = this.sig().v;
            this.i++;
          }
          const e = this.expr();
          this.soloNl();
          if (L === 'swift' && this.es(',')) {
            const items = [{ etiqueta: etq, v: e }];
            while (this.toma(',')) {
              this.soloNl();
              let et = null;
              if (this.esId() && this.es(':', 1)) {
                et = this.sig().v;
                this.i++;
              }
              items.push({ etiqueta: et, v: this.expr() });
              this.soloNl();
            }
            this.espera(')');
            return { k: 'Tupla', l, items };
          }
          this.espera(')', 'Falta cerrar el paréntesis )');
          return { k: 'Paren', l, e };
        }
        if (t.v === '[' && L !== 'java') {
          this.i++;
          this.soloNl();
          if (L === 'swift' && this.es(':') && this.es(']', 1)) {
            this.i += 2;
            return { k: 'MapLit', l, pares: [] };
          }
          const items = [];
          let mapa = false;
          while (!this.es(']')) {
            const a = this.expr();
            if (L === 'swift' && this.toma(':')) {
              mapa = true;
              this.soloNl();
              items.push([a, this.expr()]);
            } else items.push(a);
            this.soloNl();
            if (!this.toma(',')) break;
            this.soloNl();
          }
          this.espera(']', 'Falta cerrar el corchete ]');
          return mapa ? { k: 'MapLit', l, pares: items } : { k: 'ListLit', l, items };
        }
        if (t.v === '.' && L === 'swift' && this.esId(1)) {
          this.i++;
          return { k: 'Miembro', l, obj: null, nombre: this.sig().v };
        }
        if (t.v === '{' && L !== 'java') return this.lambda();
        if (t.v === '::' && L === 'kotlin') {
          this.i++;
          return { k: 'Ref', l, obj: null, nombre: this.nombre() };
        }
        this.error(t.v === ';' && L !== 'java' ? 'Aquí falta una expresión' : 'No esperaba «' + t.v + '» aquí');
      }
      if (t.t === 'id') {
        const v = t.v;
        if (v === 'true' || v === 'false') {
          this.i++;
          return { k: 'Bool', l, v: v === 'true' };
        }
        if ((v === 'null' && L !== 'swift') || (v === 'nil' && L === 'swift')) {
          this.i++;
          return { k: 'Nulo', l };
        }
        if (v === 'this' || (v === 'self' && L === 'swift')) {
          this.i++;
          return { k: 'Este', l };
        }
        if (v === 'super') {
          this.i++;
          return { k: 'Super', l };
        }
        if (v === 'new' && L === 'java') return this.nuevoJava();
        if (v === 'if' && L === 'kotlin') return this.siExpr();
        if (v === 'when' && L === 'kotlin') return this.cuando();
        if (v === 'switch' && L === 'java') return this.switchSent(true);
        if (v === 'try' && L === 'kotlin') return this.intentar();
        if (v === 'object' && L === 'kotlin') this.error('Cobalto aún no soporta objetos anónimos');
        if (L === 'java' && this.es('->', 1)) {
          this.i += 2;
          return this.lambdaJava([{ nombre: v }], l);
        }
        if (L === 'kotlin' && (v === 'throw' || v === 'return' || v === 'break' || v === 'continue')) {
          this.i++;
          if (v === 'throw') return { k: 'Throw', l, e: this.expr(op) };
          if (v === 'return' && !(this.t.t === 'nl' || this.es(')') || this.es('}') || this.es(',') || this.finArchivo())) return { k: 'Salto', l, tipo: 'return', v: this.expr(op) };
          return { k: 'Salto', l, tipo: v };
        }
        if (L !== 'java' && this.es('<', 1) && /^[A-Za-z]/.test(v)) {
          const ini = this.i;
          try {
            this.i += 2;
            const gen = [];
            while (!this.es('>')) {
              gen.push(this.tipo());
              if (!this.toma(',')) break;
            }
            this.espera('>');
            if (this.es('(')) return { k: 'Nombre', l, id: v, gen };
          } catch (e) {}
          this.i = ini;
        }
        this.i++;
        return { k: 'Nombre', l, id: v };
      }
      if (t.t === 'nl') this.error('La línea terminó antes de tiempo: falta algo aquí');
      if (t.t === 'fin') this.error('El código terminó antes de tiempo');
      this.error('No esperaba esto aquí');
    }
    esLambdaJava() {
      const ini = this.i;
      try {
        let k = 0;
        while (!this.es(')', k) && k < 40) {
          if (this.ver(k).t === 'fin') return false;
          k++;
        }
        return this.es('->', k + 1);
      } finally {
        this.i = ini;
      }
    }
    lambdaJava(ps, l) {
      let cuerpo;
      if (this.es('{')) cuerpo = this.bloque();
      else {
        const e = this.expr();
        cuerpo = { k: 'Bloque', l, stmts: [{ k: 'ExprSent', l, e, implicita: true }] };
      }
      return { k: 'Lambda', l, params: ps, cuerpo, java: true };
    }
    siExpr() {
      const l = this.t.l;
      this.i++;
      const cond = this.condicion();
      this.soloNl();
      const a = this.es('{') ? this.bloque() : { k: 'Bloque', l, stmts: [{ k: 'ExprSent', l, e: this.expr() }] };
      const ini = this.i;
      this.soloNl();
      if (!this.toma('else')) {
        this.i = ini;
        return { k: 'SiExpr', l, cond, a, b: null };
      }
      this.soloNl();
      const b = this.es('{') ? this.bloque() : this.es('if') ? { k: 'Bloque', l, stmts: [{ k: 'ExprSent', l, e: this.siExpr() }] } : { k: 'Bloque', l, stmts: [{ k: 'ExprSent', l, e: this.expr() }] };
      return { k: 'SiExpr', l, cond, a, b };
    }
    nuevoJava() {
      const l = this.t.l;
      this.i++;
      let nombre = this.nombre('Después de new va el nombre de la clase');
      while (this.es('.') && this.esId(1)) {
        this.i++;
        nombre += '.' + this.sig().v;
      }
      let gen = '';
      if (this.es('<')) {
        const ini = this.i;
        this.i++;
        let p = 1;
        while (p > 0) {
          if (this.es('<')) p++;
          else if (this.es('>')) p--;
          this.i++;
        }
        gen = this.T.slice(ini, this.i).map(x => x.v).join('');
      }
      if (this.es('[')) {
        const dims = [];
        while (this.es('[')) {
          this.i++;
          if (this.es(']')) {
            this.i++;
            dims.push(null);
          } else {
            dims.push(this.expr());
            this.espera(']');
          }
        }
        const tipo = nombre + '[]'.repeat(dims.length);
        if (this.es('{')) return this.inicialArreglo(tipo);
        return { k: 'ArrNuevo', l, base: nombre, dims };
      }
      const a = this.args();
      if (this.es('{')) this.error('Cobalto aún no soporta clases anónimas');
      return { k: 'Nuevo', l, clase: nombre, gen, args: a.args };
    }
  }

  return { NOMBRE, ErrComp, lex, Parser, MOD_JAVA };
})();
