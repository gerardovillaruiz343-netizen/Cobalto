const SQL = (() => {
  class ErrS extends Error {
    constructor(m, l) {
      super(m);
      this.linea = l;
    }
  }
  const KW = new Set(['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'DROP', 'ALTER', 'ADD', 'COLUMN', 'PRIMARY', 'KEY', 'AUTOINCREMENT', 'NULL', 'IS', 'IN', 'LIKE', 'BETWEEN', 'ORDER', 'BY', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'GROUP', 'HAVING', 'AS', 'JOIN', 'INNER', 'LEFT', 'ON', 'DISTINCT', 'UNIQUE', 'DEFAULT', 'TRUE', 'FALSE', 'IF', 'EXISTS', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'REFERENCES', 'FOREIGN', 'CHECK', 'RENAME', 'TO']);
  function lex(src) {
    const T = [];
    let i = 0;
    let l = 1;
    const n = src.length;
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
        while (i < n && src[i] !== '\n') i++;
        continue;
      }
      if (c === '/' && src[i + 1] === '*') {
        const f = src.indexOf('*/', i + 2);
        if (f < 0) throw new ErrS('Falta cerrar el comentario con */', l);
        l += (src.slice(i, f).match(/\n/g) || []).length;
        i = f + 2;
        continue;
      }
      if (/[A-Za-z_áéíóúñÁÉÍÓÚÑ]/.test(c)) {
        let j = i;
        while (j < n && /[A-Za-z0-9_áéíóúñÁÉÍÓÚÑ]/.test(src[j])) j++;
        const w = src.slice(i, j);
        T.push(KW.has(w.toUpperCase()) ? { t: 'k', v: w.toUpperCase(), l } : { t: 'id', v: w, l });
        i = j;
        continue;
      }
      if (c === '"' || c === '`' || c === '[') {
        const cierre = c === '[' ? ']' : c;
        const f = src.indexOf(cierre, i + 1);
        if (f < 0) throw new ErrS('Falta cerrar el nombre con ' + cierre, l);
        T.push({ t: 'id', v: src.slice(i + 1, f), l });
        i = f + 1;
        continue;
      }
      if (/\d/.test(c) || (c === '.' && /\d/.test(src[i + 1] || ''))) {
        const m = /^\d*\.?\d+(?:[eE][+-]?\d+)?|^\d+\./.exec(src.slice(i));
        T.push({ t: 'num', v: Number(m[0]), real: /[.eE]/.test(m[0]), l });
        i += m[0].length;
        continue;
      }
      if (c === "'") {
        let s = '';
        let j = i + 1;
        while (true) {
          if (j >= n) throw new ErrS("Falta cerrar el texto con '", l);
          if (src[j] === "'") {
            if (src[j + 1] === "'") {
              s += "'";
              j += 2;
              continue;
            }
            break;
          }
          if (src[j] === '\n') l++;
          s += src[j++];
        }
        T.push({ t: 'str', v: s, l });
        i = j + 1;
        continue;
      }
      const op = ['<>', '!=', '<=', '>=', '==', '||'].find(o => src.startsWith(o, i)) || (/[=<>+\-*\/%(),.;]/.test(c) ? c : null);
      if (!op) throw new ErrS('Símbolo inesperado: ' + c, l);
      T.push({ t: 'op', v: op, l });
      i += op.length;
    }
    T.push({ t: 'eof', v: '<fin>', l });
    return T;
  }
  class Parser {
    constructor(T) {
      this.T = T;
      this.i = 0;
    }
    get t() { return this.T[this.i]; }
    ver(k) { return this.T[this.i + (k || 0)]; }
    es(v, k) {
      const t = this.ver(k);
      return (t.t === 'k' || t.t === 'op') && t.v === v;
    }
    sig() { return this.T[this.i++]; }
    error(m) { throw new ErrS(m, this.t.l); }
    desc(t) { return t.t === 'eof' ? 'el final' : t.t === 'str' ? "'" + t.v + "'" : '«' + t.v + '»'; }
    espera(v, ctx) {
      if (this.es(v)) return this.sig();
      if (v === ';' || (v === ')' && this.t.t === 'eof')) this.error('Falta «' + v + '»' + (ctx ? ' ' + ctx : ''));
      this.error('Se esperaba «' + v + '»' + (ctx ? ' ' + ctx : '') + ' pero llegó ' + this.desc(this.t));
    }
    nombre(ctx) {
      if (this.t.t === 'id') return this.sig().v;
      if (this.t.t === 'k') this.error('«' + this.t.v + '» es una palabra reservada de SQL; no se puede usar como nombre' + (ctx ? ' ' + ctx : ''));
      this.error('Se esperaba un nombre' + (ctx ? ' ' + ctx : '') + ' pero llegó ' + this.desc(this.t));
    }
    todo() {
      const r = [];
      while (this.t.t !== 'eof') {
        if (this.es(';')) {
          this.sig();
          continue;
        }
        const l = this.t.l;
        const s = this.sentencia();
        s.l = l;
        r.push(s);
        if (!this.es(';') && this.t.t !== 'eof') this.error('Falta ; al final de la instrucción de la línea ' + l + ' (llegó ' + this.desc(this.t) + ')');
      }
      return r;
    }
    sentencia() {
      const t = this.t;
      if (t.t !== 'k') {
        if (t.t === 'id' && /^(selec|selct|slect|insrt|updte)/i.test(t.v)) this.error('¿Querías escribir ' + (/^s/i.test(t.v) ? 'SELECT' : /^i/i.test(t.v) ? 'INSERT' : 'UPDATE') + '?');
        this.error('Una instrucción SQL empieza con SELECT, INSERT, UPDATE, DELETE o CREATE, pero llegó ' + this.desc(t));
      }
      switch (t.v) {
        case 'SELECT': return this.select();
        case 'INSERT': return this.insert();
        case 'UPDATE': return this.update();
        case 'DELETE': return this.delete();
        case 'CREATE': return this.create();
        case 'DROP': {
          this.sig();
          this.espera('TABLE');
          let si = false;
          if (this.es('IF')) {
            this.sig();
            this.espera('EXISTS');
            si = true;
          }
          return { k: 'drop', tabla: this.nombre('de la tabla'), si };
        }
        case 'ALTER': {
          this.sig();
          this.espera('TABLE');
          const tabla = this.nombre();
          if (this.es('RENAME')) {
            this.sig();
            this.espera('TO');
            return { k: 'renombrar', tabla, nuevo: this.nombre() };
          }
          this.espera('ADD');
          if (this.es('COLUMN')) this.sig();
          return { k: 'alter', tabla, col: this.columna() };
        }
      }
      this.error('No conozco la instrucción ' + t.v);
    }
    columna() {
      const c = { n: this.nombre('de la columna'), tipo: 'TEXT' };
      if (this.t.t === 'id') {
        c.tipo = this.sig().v.toUpperCase();
        if (this.es('(')) {
          this.sig();
          while (!this.es(')')) this.sig();
          this.sig();
        }
      }
      while (true) {
        if (this.es('PRIMARY')) {
          this.sig();
          this.espera('KEY');
          c.pk = true;
          if (this.es('AUTOINCREMENT')) {
            this.sig();
            c.auto = true;
          }
          if (/INT/.test(c.tipo)) c.auto = true;
        } else if (this.es('NOT')) {
          this.sig();
          this.espera('NULL');
          c.nn = true;
        } else if (this.es('UNIQUE')) {
          this.sig();
          c.unico = true;
        } else if (this.es('DEFAULT')) {
          this.sig();
          c.def = this.primario();
        } else if (this.es('REFERENCES')) {
          this.sig();
          c.ref = this.nombre();
          if (this.es('(')) {
            this.sig();
            this.nombre();
            this.espera(')');
          }
        } else if (this.es('CHECK')) {
          this.sig();
          this.espera('(');
          c.check = this.expr();
          this.espera(')');
        } else break;
      }
      return c;
    }
    create() {
      this.sig();
      this.espera('TABLE', 'después de CREATE');
      let si = false;
      if (this.es('IF')) {
        this.sig();
        this.espera('NOT');
        this.espera('EXISTS');
        si = true;
      }
      const tabla = this.nombre('de la tabla');
      this.espera('(', 'para listar las columnas');
      const cols = [];
      while (!this.es(')')) {
        if (this.es('FOREIGN') || this.es('PRIMARY') || this.es('UNIQUE')) {
          let p = 0;
          while (!(this.es(',') && p === 0) && !(this.es(')') && p === 0)) {
            if (this.es('(')) p++;
            if (this.es(')')) p--;
            this.sig();
          }
        } else cols.push(this.columna());
        if (this.es(',')) this.sig();
        else break;
      }
      this.espera(')', 'para cerrar la lista de columnas');
      return { k: 'create', tabla, cols, si };
    }
    insert() {
      this.sig();
      this.espera('INTO', 'después de INSERT');
      const tabla = this.nombre('de la tabla');
      let cols = null;
      if (this.es('(')) {
        this.sig();
        cols = [];
        while (!this.es(')')) {
          cols.push(this.nombre('de la columna'));
          if (this.es(',')) this.sig();
          else break;
        }
        this.espera(')');
      }
      if (this.es('SELECT')) return { k: 'insert', tabla, cols, sel: this.select() };
      this.espera('VALUES', 'antes de los valores');
      const filas = [];
      do {
        if (filas.length) this.sig();
        this.espera('(', 'para abrir los valores');
        const f = [];
        while (!this.es(')')) {
          f.push(this.expr());
          if (this.es(',')) this.sig();
          else break;
        }
        this.espera(')', 'para cerrar los valores');
        filas.push(f);
      } while (this.es(','));
      return { k: 'insert', tabla, cols, filas };
    }
    update() {
      this.sig();
      const tabla = this.nombre('de la tabla');
      this.espera('SET', 'después del nombre de la tabla');
      const sets = [];
      do {
        if (sets.length) this.sig();
        const c = this.nombre('de la columna');
        if (this.es('==')) this.error('En SET se usa un solo =');
        this.espera('=');
        sets.push([c, this.expr()]);
      } while (this.es(','));
      let where = null;
      if (this.es('WHERE')) {
        this.sig();
        where = this.expr();
      }
      return { k: 'update', tabla, sets, where };
    }
    delete() {
      this.sig();
      this.espera('FROM', 'después de DELETE');
      const tabla = this.nombre('de la tabla');
      let where = null;
      if (this.es('WHERE')) {
        this.sig();
        where = this.expr();
      }
      return { k: 'delete', tabla, where };
    }
    select() {
      this.sig();
      const s = { k: 'select', cols: [], joins: [], distinct: false };
      if (this.es('DISTINCT')) {
        this.sig();
        s.distinct = true;
      }
      do {
        if (s.cols.length) this.sig();
        if (this.es('*')) {
          this.sig();
          s.cols.push({ todo: true });
          continue;
        }
        if (this.t.t === 'id' && this.es('.', 1) && this.es('*', 2)) {
          const t = this.sig().v;
          this.sig();
          this.sig();
          s.cols.push({ todo: true, de: t });
          continue;
        }
        const e = this.expr();
        let alias = null;
        if (this.es('AS')) {
          this.sig();
          alias = this.t.t === 'str' ? this.sig().v : this.nombre('del alias');
        } else if (this.t.t === 'id') alias = this.sig().v;
        s.cols.push({ e, alias });
      } while (this.es(','));
      if (this.es('FROM')) {
        this.sig();
        s.from = this.tablaRef();
        while (this.es('JOIN') || this.es('INNER') || this.es('LEFT') || this.es(',')) {
          let tipo = 'inner';
          if (this.es(',')) {
            this.sig();
            s.joins.push({ tipo: 'cross', t: this.tablaRef() });
            continue;
          }
          if (this.es('LEFT')) {
            this.sig();
            tipo = 'left';
          } else if (this.es('INNER')) this.sig();
          this.espera('JOIN');
          const t = this.tablaRef();
          this.espera('ON', 'después de la tabla del JOIN');
          s.joins.push({ tipo, t, on: this.expr() });
        }
      }
      if (this.es('WHERE')) {
        this.sig();
        s.where = this.expr();
      }
      if (this.es('GROUP')) {
        this.sig();
        this.espera('BY');
        s.group = [];
        do {
          if (s.group.length) this.sig();
          s.group.push(this.expr());
        } while (this.es(','));
      }
      if (this.es('HAVING')) {
        this.sig();
        s.having = this.expr();
      }
      if (this.es('ORDER')) {
        this.sig();
        this.espera('BY', 'después de ORDER');
        s.order = [];
        do {
          if (s.order.length) this.sig();
          const e = this.expr();
          let desc = false;
          if (this.es('ASC')) this.sig();
          else if (this.es('DESC')) {
            this.sig();
            desc = true;
          }
          s.order.push({ e, desc });
        } while (this.es(','));
      }
      if (this.es('LIMIT')) {
        this.sig();
        s.limit = this.expr();
        if (this.es('OFFSET')) {
          this.sig();
          s.offset = this.expr();
        } else if (this.es(',')) {
          this.sig();
          s.offset = s.limit;
          s.limit = this.expr();
        }
      }
      return s;
    }
    tablaRef() {
      const n = this.nombre('de la tabla');
      let alias = n;
      if (this.es('AS')) {
        this.sig();
        alias = this.nombre();
      } else if (this.t.t === 'id') alias = this.sig().v;
      return { n, alias };
    }
    expr() { return this.or(); }
    or() {
      let a = this.and();
      while (this.es('OR')) {
        this.sig();
        a = { k: 'bin', o: 'OR', a, b: this.and() };
      }
      return a;
    }
    and() {
      let a = this.not();
      while (this.es('AND')) {
        this.sig();
        a = { k: 'bin', o: 'AND', a, b: this.not() };
      }
      return a;
    }
    not() {
      if (this.es('NOT')) {
        this.sig();
        return { k: 'not', e: this.not() };
      }
      return this.comp();
    }
    comp() {
      let a = this.suma();
      while (true) {
        const t = this.t;
        if (t.t === 'op' && ['=', '==', '!=', '<>', '<', '<=', '>', '>='].indexOf(t.v) >= 0) {
          this.sig();
          a = { k: 'bin', o: t.v === '==' ? '=' : t.v === '<>' ? '!=' : t.v, a, b: this.suma() };
          continue;
        }
        let neg = false;
        if (this.es('NOT') && (this.es('LIKE', 1) || this.es('IN', 1) || this.es('BETWEEN', 1))) {
          this.sig();
          neg = true;
        }
        if (this.es('IS')) {
          this.sig();
          let n2 = false;
          if (this.es('NOT')) {
            this.sig();
            n2 = true;
          }
          this.espera('NULL', 'después de IS');
          a = { k: 'isnull', e: a, neg: n2 };
          continue;
        }
        if (this.es('LIKE')) {
          this.sig();
          a = { k: 'like', e: a, p: this.suma(), neg };
          continue;
        }
        if (this.es('IN')) {
          this.sig();
          this.espera('(');
          if (this.es('SELECT')) {
            const sub = this.select();
            this.espera(')');
            a = { k: 'in', e: a, sub, neg };
            continue;
          }
          const l = [];
          while (!this.es(')')) {
            l.push(this.expr());
            if (this.es(',')) this.sig();
            else break;
          }
          this.espera(')');
          a = { k: 'in', e: a, l, neg };
          continue;
        }
        if (this.es('BETWEEN')) {
          this.sig();
          const x = this.suma();
          this.espera('AND', 'en BETWEEN');
          a = { k: 'between', e: a, x, y: this.suma(), neg };
          continue;
        }
        if (t.t === 'op' && t.v === '=' && this.es('=', 1)) this.error('En SQL se compara con un solo =');
        break;
      }
      return a;
    }
    suma() {
      let a = this.mult();
      while (this.es('+') || this.es('-') || this.es('||')) {
        const o = this.sig().v;
        a = { k: 'bin', o, a, b: this.mult() };
      }
      return a;
    }
    mult() {
      let a = this.unario();
      while (this.es('*') || this.es('/') || this.es('%')) {
        const o = this.sig().v;
        a = { k: 'bin', o, a, b: this.unario() };
      }
      return a;
    }
    unario() {
      if (this.es('-')) {
        this.sig();
        return { k: 'neg', e: this.unario() };
      }
      return this.primario();
    }
    primario() {
      const t = this.t;
      if (t.t === 'num') {
        this.sig();
        return { k: 'lit', v: t.v, real: t.real };
      }
      if (t.t === 'str') {
        this.sig();
        return { k: 'lit', v: t.v };
      }
      if (this.es('NULL')) {
        this.sig();
        return { k: 'lit', v: null };
      }
      if (this.es('TRUE') || this.es('FALSE')) {
        this.sig();
        return { k: 'lit', v: t.v === 'TRUE' ? 1 : 0 };
      }
      if (this.es('(')) {
        this.sig();
        if (this.es('SELECT')) {
          const s = this.select();
          this.espera(')');
          return { k: 'sub', s };
        }
        const e = this.expr();
        this.espera(')', 'para cerrar el paréntesis');
        return e;
      }
      if (this.es('CASE')) {
        this.sig();
        const ramas = [];
        let base = null;
        if (!this.es('WHEN')) base = this.expr();
        while (this.es('WHEN')) {
          this.sig();
          const c = this.expr();
          this.espera('THEN');
          ramas.push([c, this.expr()]);
        }
        let otro = null;
        if (this.es('ELSE')) {
          this.sig();
          otro = this.expr();
        }
        this.espera('END', 'para cerrar el CASE');
        return { k: 'case', base, ramas, otro };
      }
      if (t.t === 'id') {
        this.sig();
        if (this.es('(')) {
          this.sig();
          const f = t.v.toUpperCase();
          let distinct = false;
          if (this.es('DISTINCT')) {
            this.sig();
            distinct = true;
          }
          const args = [];
          if (this.es('*')) {
            this.sig();
            args.push({ k: 'todo' });
          } else {
            while (!this.es(')')) {
              args.push(this.expr());
              if (this.es(',')) this.sig();
              else break;
            }
          }
          this.espera(')', 'para cerrar ' + f + '(');
          return { k: 'fn', f, args, distinct, l: t.l };
        }
        if (this.es('.')) {
          this.sig();
          return { k: 'col', t: t.v, c: this.nombre('de la columna'), l: t.l };
        }
        return { k: 'col', c: t.v, l: t.l };
      }
      if (t.t === 'eof') this.error('La instrucción terminó antes de tiempo');
      if (t.t === 'k' && t.v === 'FROM') this.error('Falta algo antes de FROM (¿qué columnas quieres?)');
      this.error('No se esperaba ' + this.desc(t));
    }
  }
  const AGG = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'GROUP_CONCAT']);
  const tieneAgg = e => {
    if (!e || typeof e !== 'object') return false;
    if (e.k === 'fn' && AGG.has(e.f)) return true;
    if (e.k === 'sub') return false;
    return Object.values(e).some(v => (Array.isArray(v) ? v.some(tieneAgg) : typeof v === 'object' && tieneAgg(v)));
  };
  class BD {
    constructor(ini) {
      this.tablas = {};
      Object.entries(ini || {}).forEach(([n, t]) => {
        this.tablas[n.toLowerCase()] = { n, cols: t.cols.map(c => (typeof c === 'string' ? { n: c, tipo: 'TEXT' } : Object.assign({}, c))), filas: t.filas.map(f => Object.assign({}, f)), seq: t.filas.length };
        const tb = this.tablas[n.toLowerCase()];
        tb.cols.forEach(c => {
          if (c.pk && /INT/.test(c.tipo || '')) c.auto = true;
        });
        const pk = tb.cols.find(c => c.pk);
        if (pk) tb.seq = Math.max(0, ...tb.filas.map(f => Number(f[pk.n]) || 0));
      });
    }
    tabla(n) {
      const t = this.tablas[String(n).toLowerCase()];
      if (!t) throw new ErrS('No existe la tabla «' + n + '»' + (Object.keys(this.tablas).length ? '. Tablas: ' + Object.values(this.tablas).map(x => x.n).join(', ') : ''));
      return t;
    }
    colDe(t, n) {
      const c = t.cols.find(x => x.n.toLowerCase() === String(n).toLowerCase());
      if (!c) throw new ErrS('La tabla ' + t.n + ' no tiene la columna «' + n + '». Columnas: ' + t.cols.map(x => x.n).join(', '));
      return c;
    }
    ejecutar(s) {
      switch (s.k) {
        case 'create': {
          if (this.tablas[s.tabla.toLowerCase()]) {
            if (s.si) return { msg: '' };
            throw new ErrS('La tabla ' + s.tabla + ' ya existe');
          }
          this.tablas[s.tabla.toLowerCase()] = { n: s.tabla, cols: s.cols, filas: [], seq: 0 };
          return { msg: '✔ Tabla ' + s.tabla + ' creada' };
        }
        case 'drop': {
          if (!this.tablas[s.tabla.toLowerCase()]) {
            if (s.si) return { msg: '' };
            throw new ErrS('No existe la tabla «' + s.tabla + '»');
          }
          delete this.tablas[s.tabla.toLowerCase()];
          return { msg: '✔ Tabla ' + s.tabla + ' borrada' };
        }
        case 'alter': {
          const t = this.tabla(s.tabla);
          t.cols.push(s.col);
          t.filas.forEach(f => {
            f[s.col.n] = s.col.def ? this.eval(s.col.def, {}) : null;
          });
          return { msg: '✔ Columna ' + s.col.n + ' agregada' };
        }
        case 'renombrar': {
          const t = this.tabla(s.tabla);
          delete this.tablas[s.tabla.toLowerCase()];
          t.n = s.nuevo;
          this.tablas[s.nuevo.toLowerCase()] = t;
          return { msg: '✔ Tabla renombrada a ' + s.nuevo };
        }
        case 'insert': {
          const t = this.tabla(s.tabla);
          const cols = s.cols ? s.cols.map(c => this.colDe(t, c)) : t.cols;
          const vals = s.sel ? this.select(s.sel).filas.map(f => f) : s.filas.map(f => f.map(e => this.eval(e, {})));
          vals.forEach(v => {
            if (v.length !== cols.length) throw new ErrS('Diste ' + v.length + ' valores pero hay ' + cols.length + ' columnas' + (s.cols ? '' : ' (' + cols.map(c => c.n).join(', ') + ')'));
            const f = {};
            t.cols.forEach(c => {
              f[c.n] = c.def ? this.eval(c.def, {}) : null;
            });
            cols.forEach((c, i) => {
              f[c.n] = this.conv(v[i], c);
            });
            t.cols.forEach(c => {
              if (c.auto && (f[c.n] === null || f[c.n] === undefined)) f[c.n] = ++t.seq;
              else if (c.auto && typeof f[c.n] === 'number' && f[c.n] > t.seq) t.seq = f[c.n];
              if ((c.nn || c.pk) && f[c.n] === null) throw new ErrS('NOT NULL: la columna ' + c.n + ' no puede quedar vacía');
              if ((c.unico || c.pk) && t.filas.some(x => x[c.n] === f[c.n])) throw new ErrS('UNIQUE: ya existe una fila con ' + c.n + ' = ' + fmt(f[c.n]));
              if (c.check && !this.verdad(this.eval(c.check, { fila: { [t.n]: f }, tablas: [{ alias: t.n, t }] }))) throw new ErrS('CHECK: el valor de ' + c.n + ' no cumple la regla');
            });
            t.filas.push(f);
          });
          return { msg: '✔ ' + vals.length + (vals.length === 1 ? ' fila insertada' : ' filas insertadas'), n: vals.length };
        }
        case 'update': {
          const t = this.tabla(s.tabla);
          const sets = s.sets.map(([c, e]) => [this.colDe(t, c), e]);
          let n = 0;
          t.filas.forEach(f => {
            const ctx = { fila: { [t.n]: f }, tablas: [{ alias: t.n, t }] };
            if (s.where && !this.verdad(this.eval(s.where, ctx))) return;
            const nuevos = sets.map(([c, e]) => [c, this.conv(this.eval(e, ctx), c)]);
            nuevos.forEach(([c, v]) => {
              f[c.n] = v;
            });
            n++;
          });
          return { msg: '✔ ' + n + (n === 1 ? ' fila actualizada' : ' filas actualizadas') + (s.where ? '' : ' (¡sin WHERE cambian todas!)'), n };
        }
        case 'delete': {
          const t = this.tabla(s.tabla);
          const antes = t.filas.length;
          t.filas = t.filas.filter(f => s.where && !this.verdad(this.eval(s.where, { fila: { [t.n]: f }, tablas: [{ alias: t.n, t }] })));
          const n = antes - t.filas.length;
          return { msg: '✔ ' + n + (n === 1 ? ' fila borrada' : ' filas borradas') + (s.where ? '' : ' (¡sin WHERE se borra todo!)'), n };
        }
        case 'select': return this.select(s);
      }
    }
    conv(v, c) {
      if (v === null || v === undefined) return null;
      if (/INT|REAL|NUM|FLOAT|DOUB|DEC/.test(c.tipo || '') && typeof v === 'string' && v.trim() !== '' && !isNaN(Number(v))) return Number(v);
      if (/INT/.test(c.tipo || '') && typeof v === 'number' && Number.isInteger(v)) return v;
      if (/BOOL/.test(c.tipo || '') && typeof v === 'boolean') return v ? 1 : 0;
      return v;
    }
    verdad(v) { return v !== null && v !== undefined && v !== 0 && v !== false && v !== '0'; }
    col(ctx, t, c) {
      if (ctx.extra && t === undefined) {
        const k = Object.keys(ctx.extra).find(x => x.toLowerCase() === c.toLowerCase());
        if (k !== undefined) return ctx.extra[k];
      }
      const tablas = ctx.tablas || [];
      if (t !== undefined) {
        const x = tablas.find(z => z.alias.toLowerCase() === t.toLowerCase());
        if (!x) throw new ErrS('No conozco la tabla o alias «' + t + '» en ' + t + '.' + c);
        const cc = this.colDe(x.t, c);
        const fila = ctx.fila[x.alias];
        return fila ? fila[cc.n] : null;
      }
      const hay = tablas.filter(z => z.t.cols.some(y => y.n.toLowerCase() === c.toLowerCase()));
      if (!hay.length) {
        if (ctx.padre) return this.col(ctx.padre, t, c);
        if (/^(si|no|yes|true|false)$/i.test(c)) throw new ErrS('«' + c + '» no es una columna. Si es un texto, va entre comillas simples: \'' + c + '\'');
        throw new ErrS('No existe la columna «' + c + '»' + (tablas.length ? ' (columnas: ' + tablas.map(z => z.t.cols.map(y => y.n).join(', ')).join(' | ') + ')' : '') + '. Si es un texto, ponlo entre comillas simples: \'' + c + '\'');
      }
      if (hay.length > 1) throw new ErrS('La columna «' + c + '» está en varias tablas: escribe tabla.' + c);
      const cc = hay[0].t.cols.find(y => y.n.toLowerCase() === c.toLowerCase());
      const fila = ctx.fila[hay[0].alias];
      return fila ? fila[cc.n] : null;
    }
    eval(e, ctx) {
      switch (e.k) {
        case 'lit': return e.v;
        case 'col': return this.col(ctx, e.t, e.c);
        case 'neg': {
          const v = this.eval(e.e, ctx);
          return v === null ? null : -v;
        }
        case 'not': {
          const v = this.eval(e.e, ctx);
          return v === null ? null : this.verdad(v) ? 0 : 1;
        }
        case 'isnull': {
          const v = this.eval(e.e, ctx);
          return (v === null || v === undefined) !== e.neg ? 1 : 0;
        }
        case 'like': {
          const v = this.eval(e.e, ctx);
          const p = this.eval(e.p, ctx);
          if (v === null || p === null) return null;
          const re = new RegExp('^' + String(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'is');
          return re.test(String(v)) !== e.neg ? 1 : 0;
        }
        case 'in': {
          const v = this.eval(e.e, ctx);
          if (v === null) return null;
          const l = e.sub ? this.select(e.sub, ctx).filas.map(f => f[0]) : e.l.map(x => this.eval(x, ctx));
          return l.some(x => igual(x, v)) !== e.neg ? 1 : 0;
        }
        case 'between': {
          const v = this.eval(e.e, ctx);
          const x = this.eval(e.x, ctx);
          const y = this.eval(e.y, ctx);
          if (v === null) return null;
          return (cmp(v, x) >= 0 && cmp(v, y) <= 0) !== e.neg ? 1 : 0;
        }
        case 'case': {
          const b = e.base ? this.eval(e.base, ctx) : undefined;
          for (const [c, r] of e.ramas) {
            const v = this.eval(c, ctx);
            if (e.base ? igual(b, v) : this.verdad(v)) return this.eval(r, ctx);
          }
          return e.otro ? this.eval(e.otro, ctx) : null;
        }
        case 'sub': {
          const r = this.select(e.s, ctx);
          return r.filas.length ? r.filas[0][0] : null;
        }
        case 'bin': {
          if (e.o === 'AND') {
            const a = this.eval(e.a, ctx);
            if (a !== null && !this.verdad(a)) return 0;
            const b = this.eval(e.b, ctx);
            if (b !== null && !this.verdad(b)) return 0;
            return a === null || b === null ? null : 1;
          }
          if (e.o === 'OR') {
            const a = this.eval(e.a, ctx);
            if (this.verdad(a)) return 1;
            const b = this.eval(e.b, ctx);
            if (this.verdad(b)) return 1;
            return a === null || b === null ? null : 0;
          }
          const a = this.eval(e.a, ctx);
          const b = this.eval(e.b, ctx);
          if (a === null || b === null) return null;
          switch (e.o) {
            case '||': return fmt(a) + fmt(b);
            case '=': return igual(a, b) ? 1 : 0;
            case '!=': return igual(a, b) ? 0 : 1;
            case '<': return cmp(a, b) < 0 ? 1 : 0;
            case '<=': return cmp(a, b) <= 0 ? 1 : 0;
            case '>': return cmp(a, b) > 0 ? 1 : 0;
            case '>=': return cmp(a, b) >= 0 ? 1 : 0;
          }
          const x = typeof a === 'number' ? a : Number(a) || 0;
          const y = typeof b === 'number' ? b : Number(b) || 0;
          switch (e.o) {
            case '+': return x + y;
            case '-': return x - y;
            case '*': return x * y;
            case '/':
              if (y === 0) return null;
              return Number.isInteger(x) && Number.isInteger(y) && !(e.a.real || e.b.real) ? Math.trunc(x / y) : x / y;
            case '%': return y === 0 ? null : x % y;
          }
          break;
        }
        case 'fn': return this.fn(e, ctx);
        case 'todo': return 1;
      }
      throw new ErrS('Expresión desconocida');
    }
    fn(e, ctx) {
      const f = e.f;
      if (AGG.has(f)) {
        if (!ctx.grupo) throw new ErrS(f + '() solo se puede usar en el SELECT o en HAVING');
        let vals = e.args[0] && e.args[0].k === 'todo' ? ctx.grupo.map(() => 1) : ctx.grupo.map(fila => this.eval(e.args[0], Object.assign({}, ctx, { fila, grupo: null }))).filter(v => v !== null && v !== undefined);
        if (e.distinct) vals = Array.from(new Set(vals));
        switch (f) {
          case 'COUNT': return vals.length;
          case 'SUM': return vals.length ? vals.reduce((a, b) => a + Number(b), 0) : null;
          case 'AVG': return vals.length ? vals.reduce((a, b) => a + Number(b), 0) / vals.length : null;
          case 'MIN': return vals.length ? vals.reduce((a, b) => (cmp(b, a) < 0 ? b : a)) : null;
          case 'MAX': return vals.length ? vals.reduce((a, b) => (cmp(b, a) > 0 ? b : a)) : null;
          case 'GROUP_CONCAT': return vals.map(fmt).join(e.args[1] ? this.eval(e.args[1], ctx) : ',');
        }
      }
      const a = e.args.map(x => this.eval(x, ctx));
      switch (f) {
        case 'UPPER': return a[0] === null ? null : String(a[0]).toUpperCase();
        case 'LOWER': return a[0] === null ? null : String(a[0]).toLowerCase();
        case 'LENGTH': return a[0] === null ? null : String(a[0]).length;
        case 'ROUND': {
          if (a[0] === null) return null;
          const k = Math.pow(10, a[1] || 0);
          return Math.round(a[0] * k) / k;
        }
        case 'ABS': return a[0] === null ? null : Math.abs(a[0]);
        case 'COALESCE': case 'IFNULL': return a.find(x => x !== null && x !== undefined) ?? null;
        case 'SUBSTR': case 'SUBSTRING': return a[0] === null ? null : String(a[0]).substr(a[1] - 1, a[2] === undefined ? undefined : a[2]);
        case 'TRIM': return a[0] === null ? null : String(a[0]).trim();
        case 'REPLACE': return a[0] === null ? null : String(a[0]).split(String(a[1])).join(String(a[2]));
        case 'CONCAT': return a.map(x => (x === null ? '' : fmt(x))).join('');
        case 'NOW': case 'DATETIME': return '2026-01-01 12:00:00';
        case 'DATE': return '2026-01-01';
        case 'RANDOM': return 4;
      }
      throw new ErrS('No conozco la función ' + f + '()');
    }
    select(s, padre) {
      let tablas = [];
      let filas = [{}];
      if (s.from) {
        const t0 = this.tabla(s.from.n);
        tablas.push({ alias: s.from.alias, t: t0 });
        filas = t0.filas.map(f => ({ [s.from.alias]: f }));
        s.joins.forEach(j => {
          const t = this.tabla(j.t.n);
          const nt = tablas.concat([{ alias: j.t.alias, t }]);
          const r = [];
          filas.forEach(f => {
            let alguna = false;
            t.filas.forEach(g => {
              const fila = Object.assign({}, f, { [j.t.alias]: g });
              if (j.tipo === 'cross' || this.verdad(this.eval(j.on, { fila, tablas: nt, padre }))) {
                r.push(fila);
                alguna = true;
              }
            });
            if (!alguna && j.tipo === 'left') r.push(Object.assign({}, f, { [j.t.alias]: null }));
          });
          filas = r;
          tablas = nt;
        });
      }
      const C = (fila, extra) => ({ fila, tablas, padre, extra });
      if (s.where) {
        if (tieneAgg(s.where)) throw new ErrS('No se pueden usar COUNT, SUM… en WHERE. Usa HAVING después de GROUP BY');
        filas = filas.filter(f => this.verdad(this.eval(s.where, C(f))));
      }
      const columnas = [];
      const exprs = [];
      s.cols.forEach(c => {
        if (c.todo) {
          const ts = c.de ? tablas.filter(z => z.alias.toLowerCase() === c.de.toLowerCase()) : tablas;
          if (c.de && !ts.length) throw new ErrS('No conozco la tabla «' + c.de + '»');
          if (!s.from) throw new ErrS('SELECT * necesita FROM tabla');
          ts.forEach(z => z.t.cols.forEach(col => {
            columnas.push(col.n);
            exprs.push({ k: 'col', t: z.alias, c: col.n });
          }));
        } else {
          columnas.push(c.alias || nombreExpr(c.e));
          exprs.push(c.e);
        }
      });
      const agrupa = s.group || exprs.some(tieneAgg) || (s.having && tieneAgg(s.having));
      let res = [];
      if (agrupa) {
        const grupos = new Map();
        if (s.group) {
          filas.forEach(f => {
            const k = JSON.stringify(s.group.map(g => this.eval(g, C(f))));
            if (!grupos.has(k)) grupos.set(k, []);
            grupos.get(k).push(f);
          });
        } else grupos.set('', filas);
        grupos.forEach(g => {
          const ctx = Object.assign(C(g[0] || {}), { grupo: g });
          if (!g.length) ctx.fila = {};
          const vals = exprs.map(e => this.eval(e, ctx));
          const extra = {};
          columnas.forEach((c, i) => {
            extra[c] = vals[i];
          });
          if (s.having && !this.verdad(this.eval(s.having, Object.assign({}, ctx, { extra })))) return;
          res.push({ vals, ctx: Object.assign({}, ctx, { extra }) });
        });
      } else {
        res = filas.map(f => {
          const vals = exprs.map(e => this.eval(e, C(f)));
          const extra = {};
          columnas.forEach((c, i) => {
            extra[c] = vals[i];
          });
          return { vals, ctx: C(f, extra) };
        });
      }
      if (s.distinct) {
        const vistos = new Set();
        res = res.filter(r => {
          const k = JSON.stringify(r.vals);
          if (vistos.has(k)) return false;
          vistos.add(k);
          return true;
        });
      }
      if (s.order) {
        const claves = res.map(r => s.order.map(o => (o.e.k === 'lit' && typeof o.e.v === 'number' ? r.vals[o.e.v - 1] : this.eval(o.e, r.ctx))));
        const idx = res.map((r, i) => i);
        idx.sort((a, b) => {
          for (let k = 0; k < s.order.length; k++) {
            const x = claves[a][k];
            const y = claves[b][k];
            let c = x === null && y === null ? 0 : x === null ? -1 : y === null ? 1 : cmp(x, y);
            if (s.order[k].desc) c = -c;
            if (c) return c;
          }
          return a - b;
        });
        res = idx.map(i => res[i]);
      }
      if (s.limit) {
        const off = s.offset ? this.eval(s.offset, {}) : 0;
        res = res.slice(off, off + this.eval(s.limit, {}));
      }
      return { cols: columnas, filas: res.map(r => r.vals) };
    }
  }
  const nombreExpr = e => {
    if (e.k === 'col') return e.c;
    if (e.k === 'fn') return e.f + '(' + e.args.map(a => (a.k === 'todo' ? '*' : nombreExpr(a))).join(', ') + ')';
    if (e.k === 'lit') return e.v === null ? 'NULL' : typeof e.v === 'string' ? "'" + e.v + "'" : String(e.v);
    if (e.k === 'bin') return nombreExpr(e.a) + ' ' + e.o + ' ' + nombreExpr(e.b);
    return 'expr';
  };
  const igual = (a, b) => (typeof a === 'number' || typeof b === 'number' ? Number(a) === Number(b) && String(a).trim() !== '' && String(b).trim() !== '' : a === b);
  const cmp = (a, b) => {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (typeof a === 'number' && !isNaN(Number(b))) return a - Number(b);
    if (typeof b === 'number' && !isNaN(Number(a))) return Number(a) - b;
    const x = String(a);
    const y = String(b);
    return x < y ? -1 : x > y ? 1 : 0;
  };
  const fmt = v => (v === null || v === undefined ? 'NULL' : typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(Math.round(v * 1e10) / 1e10)) : String(v));
  const ancho = s => Array.from(s).length;
  const tablaTexto = r => {
    if (!r.cols.length) return '';
    const celdas = r.filas.map(f => f.map(fmt));
    const w = r.cols.map((c, i) => Math.max(ancho(c), ...celdas.map(f => ancho(f[i]))));
    const lin = (a, b, c) => a + w.map(x => '─'.repeat(x + 2)).join(b) + c;
    const fila = vs => '│' + vs.map((v, i) => ' ' + (typeof r.filas[0] !== 'undefined' && typeof vs === 'object' ? v : v) + ' '.repeat(w[i] - ancho(v)) + ' ').join('│') + '│';
    const out = [lin('┌', '┬', '┐'), fila(r.cols), lin('├', '┼', '┤')];
    celdas.forEach(f => out.push(fila(f)));
    out.push(lin('└', '┴', '┘'));
    out.push('(' + r.filas.length + (r.filas.length === 1 ? ' fila)' : ' filas)'));
    return out.join('\n');
  };
  const compilar = (src, op) => {
    op = op || {};
    const salida = [];
    const res = [];
    let bd;
    try {
      bd = new BD(op.db);
      const sts = new Parser(lex(String(src || ''))).todo();
      if (!sts.length) throw new ErrS('Escribe una instrucción SQL, por ejemplo: SELECT * FROM tabla;', 1);
      for (const s of sts) {
        try {
          const r = bd.ejecutar(s);
          if (s.k === 'select') {
            salida.push(tablaTexto(r));
            res.push(r);
          } else if (r.msg) salida.push(r.msg);
        } catch (e) {
          if (e instanceof ErrS && !e.linea) e.linea = s.l;
          throw e;
        }
      }
    } catch (e) {
      if (e instanceof ErrS) {
        const js = salida.map(x => 'console.log(' + JSON.stringify(x) + ');').join('\n') + '\nconst __e = new Error(' + JSON.stringify(e.message) + '); __e.__texto = ' + JSON.stringify('Error: ' + e.message) + '; __e.__linea = ' + (e.linea || 'null') + '; __e.name = "Error SQL"; throw __e;';
        return { js };
      }
      return { error: { tipo: 'Error de SQL', msg: 'Cobalto no pudo entender este SQL: ' + e.message, linea: null, interno: true } };
    }
    const tablas = {};
    Object.values(bd.tablas).forEach(t => {
      tablas[t.n.toLowerCase()] = t.filas;
    });
    const js = 'const __res = ' + JSON.stringify(res) + ';\nconst __db = ' + JSON.stringify(tablas) + ';\nconst __ultimo = __res[__res.length - 1] || { cols: [], filas: [] };\n' + salida.map(x => 'console.log(' + JSON.stringify(x) + ');').join('\n');
    return { js };
  };
  return { lex, Parser, BD, compilar, tablaTexto };
})();
if (typeof Lenguajes !== 'undefined' && !Lenguajes.__sql) {
  const original = Lenguajes.compilar;
  Lenguajes.compilar = (src, lang, entradas, op) => (lang === 'sql' ? SQL.compilar(src, op || {}) : original(src, lang, entradas, op));
  Lenguajes.__sql = true;
}
