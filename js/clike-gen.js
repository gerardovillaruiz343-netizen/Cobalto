(() => {
  const { lex, Parser, ErrC, EXC_CS, EXC_CPP } = CLike;
  const J = s => JSON.stringify(s);
  const ENT = new Set(['int', 'long', 'char', 'bool']);
  const NUM = new Set(['int', 'long', 'char', 'bool', 'double']);
  const NOMBRE_T = { int: 'int', long: 'long', double: 'double', char: 'char', bool: 'bool', string: 'string', void: 'void' };
  const sep = t => {
    const r = [];
    let p = 0;
    let a = '';
    for (const c of t) {
      if (c === '<') p++;
      if (c === '>') p--;
      if (c === ',' && !p) {
        r.push(a);
        a = '';
      } else a += c;
    }
    if (a) r.push(a);
    return r;
  };
  const gen1 = t => {
    const m = /^(\w+)<(.*)>$/.exec(t || '');
    return m ? [m[1], sep(m[2])] : [t, []];
  };
  const elem = t => {
    const [b, a] = gen1(t);
    if (['vector', 'arr', 'ptr', 'list', 'set', 'uset', 'hset', 'stack', 'queue', 'iter'].indexOf(b) >= 0) return a[0];
    if (t === 'string') return 'char';
    return 'auto';
  };
  const esSec = t => /^(vector|arr|list)</.test(t || '');
  const esMapa = t => /^(map|umap|dict)</.test(t || '');
  const esConj = t => /^(set|uset|hset)</.test(t || '');

  class Gen {
    constructor(ast, L, op) {
      this.ast = ast;
      this.L = L;
      this.op = op || {};
      this.clases = {};
      this.funcs = {};
      this.globales = {};
      this.enums = {};
      this.constEnum = {};
      this.typedefs = {};
      this.sc = [];
      this.n = 0;
      this.clase = null;
      this.estatico = false;
      this.retT = null;
      this.hoist = null;
      this.cajas = new Set();
      this.inc = ast.incluidos || [];
    }
    err(m, l) { throw new ErrC(m, l); }
    tmp() { return '__t' + ++this.n; }
    norm(tp) {
      if (!tp) return 'auto';
      if (typeof tp === 'string') return tp;
      let n = tp.n;
      let t;
      const A = (tp.args || []).map(x => this.norm(x));
      if (this.typedefs[n]) {
        t = this.typedefs[n];
      } else {
        switch (n) {
          case 'int': case 'short': case 'size_t': case 'byte': case 'uint': case 'unsigned': case 'signed': case 'int32_t': case 'Int32':
            t = 'int';
            break;
          case 'long': case 'int64_t':
            t = 'long';
            break;
          case 'float': case 'double': case 'decimal':
            t = 'double';
            break;
          case 'char': t = 'char'; break;
          case 'bool': t = 'bool'; break;
          case 'void': t = 'void'; break;
          case 'string': t = this.L === 'c' ? 'auto' : 'string'; break;
          case 'auto': case 'var': case 'dynamic': t = 'auto'; break;
          case 'object': t = 'object'; break;
          case 'vector': case 'array': t = 'vector<' + (A[0] || 'auto') + '>'; break;
          case 'map': t = 'map<' + A.join(',') + '>'; break;
          case 'unordered_map': t = 'umap<' + A.join(',') + '>'; break;
          case 'set': t = 'set<' + A[0] + '>'; break;
          case 'unordered_set': t = 'uset<' + A[0] + '>'; break;
          case 'pair': t = 'pair<' + A.join(',') + '>'; break;
          case 'KeyValuePair': t = 'kv<' + A.join(',') + '>'; break;
          case 'stack': t = 'stack<' + A[0] + '>'; break;
          case 'queue': t = 'queue<' + A[0] + '>'; break;
          case 'Queue': t = 'queue<' + A[0] + '>'; break;
          case 'Stack': t = 'stack<' + A[0] + '>'; break;
          case 'List': case 'IList': case 'IEnumerable': case 'ICollection': t = 'list<' + (A[0] || 'auto') + '>'; break;
          case 'Dictionary': case 'IDictionary': t = 'dict<' + A.join(',') + '>'; break;
          case 'HashSet': t = 'hset<' + A[0] + '>'; break;
          case 'StringBuilder': t = 'sb'; break;
          case 'Random': t = 'random'; break;
          case 'Func': case 'Action': case 'Predicate': case 'function': t = 'func<' + A.join(',') + '>'; if (n === 'Action') t = 'func<' + A.concat(['void']).join(',') + '>'; if (n === 'Predicate') t = 'func<' + A[0] + ',bool>'; break;
          case 'ifstream': case 'ofstream': case 'fstream': case 'ostream': case 'istream': t = n; break;
          case 'stringstream': case 'istringstream': case 'ostringstream': t = 'sstream'; break;
          case 'FILE': t = 'FILE'; break;
          case 'DIR': t = 'DIR'; break;
          case 'dirent': t = 'dirent'; break;
          case 'path': t = 'path'; break;
          case 'directory_entry': t = 'dentry'; break;
          case 'StreamWriter': t = 'swriter'; break;
          case 'StreamReader': t = 'sreader'; break;
          case 'WebApplication': t = 'webapp'; break;
          case 'WebApplicationBuilder': t = 'webbuilder'; break;
          case 'IResult': t = 'iresult'; break;
          default:
            if (this.L === 'cs' && EXC_CS.indexOf(n) >= 0 && !this.clases[n]) t = 'exc:' + n;
            else if (this.L === 'cpp' && EXC_CPP.indexOf(n) >= 0 && !this.clases[n]) t = 'exc:' + n;
            else if (this.enums[n]) t = 'enum:' + n;
            else if (this.clases[n]) t = n;
            else this.err('No conozco el tipo «' + n + '»' + (n === 'string' && this.L === 'c' ? '. En C los textos son arreglos de char: char nombre[20]' : n === 'String' ? '' : (this.L === 'cpp' && ['vector', 'string', 'map'].indexOf(n) >= 0 ? '' : '')), tp.l);
        }
      }
      for (let i = 0; i < (tp.ptr || 0); i++) t = 'ptr<' + t + '>';
      for (let i = 0; i < (tp.dims || 0); i++) t = 'arr<' + t + '>';
      return t;
    }
    clasDe(t) {
      if (!t) return null;
      if (t.startsWith('exc:')) return null;
      return this.clases[t] || null;
    }
    def(t) {
      if (ENT.has(t) || t === 'double') return t === 'bool' && this.L !== 'c' ? 'false' : '0';
      if (t.startsWith('enum:')) return '0';
      if (t === 'string') return this.L === 'cs' ? 'null' : '""';
      if (t.startsWith('vector<') || t.startsWith('stack<') || t.startsWith('queue<')) return '[]';
      if (t.startsWith('map<')) return '__C.mapa(true)';
      if (t.startsWith('umap<')) return '__C.mapa(false)';
      if (t.startsWith('set<')) return '__C.conj(true)';
      if (t.startsWith('uset<')) return '__C.conj(false)';
      if (t.startsWith('pair<')) {
        const [, a] = gen1(t);
        return '({ first: ' + this.def(a[0]) + ', second: ' + this.def(a[1]) + ' })';
      }
      if (t === 'sstream') return 'new __C.Flujo("ss")';
      if (t === 'ifstream' || t === 'ofstream' || t === 'fstream') return 'new __C.Flujo(' + J(t) + ')';
      const k = this.clasDe(t);
      if (k && this.L !== 'cs') {
        if (k.ctors.length && !k.ctors.some(c => c.ps.length === 0 || c.ps.every(p => p.def))) return 'null';
        return this.nuevoObj(k, [], 0);
      }
      return 'null';
    }
    tamano(t) {
      if (t === 'char' || t === 'bool') return 1;
      if (t === 'int' || t.startsWith('enum:')) return 4;
      if (t === 'double' || t === 'long' || t.startsWith('ptr<')) return 8;
      const k = this.clasDe(t);
      if (k) {
        let s = 0;
        k.campos.forEach(c => {
          if (!c.est) s += c.dims && c.dims.length ? c.dimsN.reduce((a, b) => a * b, 1) * this.tamano(c.base) : this.tamano(c.t);
        });
        return s || 1;
      }
      if (t === 'string') return 32;
      if (t.startsWith('vector<')) return 24;
      return 8;
    }
    abrir() { this.sc.push(new Map()); }
    cerrar() { this.sc.pop(); }
    decl(n, info, l) {
      const s = this.sc[this.sc.length - 1];
      if (s.has(n) && !info.redecl) this.err('La variable «' + n + '» ya existe en este bloque', l);
      s.set(n, info);
      return info;
    }
    busca(n) {
      for (let i = this.sc.length - 1; i >= 0; i--) if (this.sc[i].has(n)) return this.sc[i].get(n);
      return null;
    }
    jsVar(n) { return 'v_' + n; }

    recolectar() {
      const decls = this.ast.decls;
      decls.forEach(d => {
        if (d.k === 'clase') {
          const nombre = d.nombre || d.alias;
          if (this.clases[nombre]) this.err('La clase ' + nombre + ' ya existe', d.l);
          this.clases[nombre] = { nombre, d, base: d.base, campos: new Map(), metodos: new Map(), ctors: [], tipo: d.tipo, ifaces: d.ifaces || [] };
          if (d.alias && d.alias !== nombre) this.typedefs[d.alias] = nombre;
        } else if (d.k === 'enum') {
          const nm = d.nombre || '__anon' + this.n++;
          this.enums[nm] = d;
          d.vals.forEach(([n, v]) => {
            if (this.L !== 'cs') this.constEnum[n] = { v, t: this.L === 'c' ? 'int' : 'enum:' + nm };
          });
        }
      });
      decls.forEach(d => {
        if (d.k === 'typedef') this.typedefs[d.n] = this.norm(d.t);
      });
      Object.values(this.clases).forEach(k => {
        const d = k.d;
        if (k.base && !this.clases[k.base]) {
          const okExc = (this.L === 'cs' && EXC_CS.indexOf(k.base) >= 0) || (this.L === 'cpp' && EXC_CPP.indexOf(k.base) >= 0);
          if (!okExc) this.err('No existe la clase base «' + k.base + '»', d.l);
          k.baseExc = k.base;
        }
        if (d.primario) {
          d.primario.forEach(p => {
            k.campos.set(p.nombre, { t: this.norm(p.t), acc: 'public', est: false, js: 'f_' + p.nombre, prop: true });
          });
          k.ctors.push({ ps: d.primario.map(p => ({ t: this.norm(p.t), nombre: p.nombre })), js: '__k0', prim: true });
        }
        d.miembros.forEach(m => {
          if (m.k === 'campo') {
            const t0 = this.norm(m.t);
            let t = t0;
            const dimsN = (m.dims || []).map(x => (x ? this.constante(x) : null));
            for (let i = 0; i < dimsN.length; i++) t = 'arr<' + t + '>';
            if (k.campos.has(m.nombre)) this.err('El atributo ' + m.nombre + ' está repetido', m.l);
            k.campos.set(m.nombre, { t, base: t0, dims: m.dims, dimsN, acc: m.acc, est: m.est, cons: m.cons, init: m.init, js: 'f_' + m.nombre, l: m.l });
          } else if (m.k === 'prop') {
            k.campos.set(m.nombre, { t: this.norm(m.t), acc: m.acc, est: m.est, prop: m, js: 'f_' + m.nombre, setAcc: m.set, l: m.l });
          } else if (m.k === 'func') {
            if (!k.metodos.has(m.nombre)) k.metodos.set(m.nombre, []);
            const lista = k.metodos.get(m.nombre);
            const ps = m.params.map(p => ({ t: this.tParam(p), nombre: p.nombre, modo: p.modo || (p.t.ref && (p.t.mods || []).indexOf('const') < 0 ? 'ref' : null), def: p.def }));
            const js = 'm_' + m.nombre + '_' + ps.length + (lista.some(x => x.ps.length === ps.length) ? '_' + lista.length : '');
            lista.push({ ps, ret: this.norm(m.ret), est: m.est, acc: m.acc, js, d: m, abstracto: m.abstracto });
          } else if (m.k === 'ctor') {
            const ps = m.params.map(p => ({ t: this.tParam(p), nombre: p.nombre, modo: p.modo || (p.t.ref && (p.t.mods || []).indexOf('const') < 0 ? 'ref' : null), def: p.def }));
            k.ctors.push({ ps, js: '__k' + k.ctors.length, d: m, acc: m.acc });
          }
        });
      });
      decls.forEach(d => {
        if (d.k === 'func') this.registraFunc(d);
      });
      this.ordenClases();
    }
    tParam(p) {
      let t = this.norm(p.t);
      if (p.dims) for (let i = 0; i < p.dims; i++) t = 'ptr<' + t + '>';
      if (this.L === 'cs' && p.modo === 'params') t = 'arr<' + elem(t) + '>';
      return t;
    }
    registraFunc(d) {
      if (!this.funcs[d.nombre]) this.funcs[d.nombre] = [];
      const lista = this.funcs[d.nombre];
      const ps = d.params.map(p => ({ t: this.tParam(p), nombre: p.nombre, modo: p.modo || (p.t.ref && (p.t.mods || []).indexOf('const') < 0 ? 'ref' : null), def: p.def }));
      const ya = lista.find(x => x.ps.length === ps.length && x.ps.every((p, i) => p.t === ps[i].t));
      if (ya) {
        if (d.cuerpo && ya.d.cuerpo) this.err('La función ' + d.nombre + ' está definida dos veces', d.l);
        if (d.cuerpo) ya.d = d;
        return ya;
      }
      const s = { ps, ret: this.norm(d.ret), js: 'F_' + d.nombre + '_' + lista.length, d };
      lista.push(s);
      return s;
    }
    constante(e) {
      if (e.k === 'num') return e.v;
      if (e.k === 'id' && this.constEnum[e.n]) return this.constEnum[e.n].v;
      if (e.k === 'id' && this.globales[e.n] && this.globales[e.n].valor !== undefined) return this.globales[e.n].valor;
      if (e.k === 'bin') {
        const a = this.constante(e.a);
        const b = this.constante(e.b);
        return { '+': a + b, '-': a - b, '*': a * b, '/': Math.trunc(a / b) }[e.o];
      }
      if (e.k === 'paren') return this.constante(e.e);
      this.err('El tamaño de un arreglo debe ser un número fijo', e.l);
    }
    ordenClases() {
      const r = [];
      const vis = new Set();
      const ir = n => {
        if (vis.has(n)) return;
        vis.add(n);
        const k = this.clases[n];
        if (k.base && this.clases[k.base]) ir(k.base);
        r.push(k);
      };
      Object.keys(this.clases).forEach(ir);
      this.orden = r;
    }
    cadena(k) {
      const r = [];
      while (k) {
        r.push(k);
        k = k.base ? this.clases[k.base] : null;
      }
      return r;
    }
    campo(k, n) {
      for (const c of this.cadena(k)) if (c.campos.has(n)) return Object.assign({ clase: c }, c.campos.get(n));
      return null;
    }
    metodos(k, n) {
      const r = [];
      for (const c of this.cadena(k)) if (c.metodos.has(n)) c.metodos.get(n).forEach(m => {
        if (!r.some(x => x.js === m.js)) r.push(Object.assign({ clase: c }, m));
      });
      return r;
    }
    puedeVer(c, l, nombre) {
      if (c.acc === 'public' || c.acc === 'internal' || !c.acc) return;
      if (this.clase && (this.clase === c.clase || (c.acc === 'protected' && this.cadena(this.clase).indexOf(c.clase) >= 0))) return;
      this.err('«' + nombre + '» es ' + (c.acc === 'private' ? 'privado (private)' : 'protegido (protected)') + ' en ' + c.clase.nombre + ': solo se puede usar dentro de la clase', l);
    }
    compat(t, a, e) {
      if (t === a || t === 'auto' || a === 'auto' || t === 'object' || a === 'object') return 3;
      if (NUM.has(t) && NUM.has(a)) return t === 'double' && a !== 'double' ? 2 : a === 'double' && t !== 'double' ? 0.5 : 2;
      if ((t.startsWith('enum:') && ENT.has(a)) || (a.startsWith('enum:') && ENT.has(t))) return 1;
      if (t === 'string' && (a === 'ptr<char>' || a === 'arr<char>' || a === 'cstr')) return 2;
      if (t === 'ptr<char>' && (a === 'arr<char>' || a === 'cstr' || a === 'string')) return 2;
      if (a === 'null' && (t.startsWith('ptr<') || t === 'string' || this.L === 'cs' || t.startsWith('func'))) return 2;
      if (t.startsWith('ptr<') && a.startsWith('arr<') && elem(t) === elem(a)) return 2;
      if (t.startsWith('ptr<') && a.startsWith('ptr<')) {
        const kt = this.clasDe(elem(t));
        const ka = this.clasDe(elem(a));
        if (kt && ka && this.cadena(ka).indexOf(kt) >= 0) return 1.5;
      }
      if (t.startsWith('func') && (a === 'lambda' || a.startsWith('func'))) return 2;
      if (e && e.k === 'lista') return 1;
      const kt = this.clasDe(t);
      const ka = this.clasDe(a);
      if (kt && ka && this.cadena(ka).indexOf(kt) >= 0) return 1.5;
      if (kt && ka && ka.ifaces.indexOf(kt.nombre) >= 0) return 1.5;
      if (kt && ka) {
        for (const c of this.cadena(ka)) if (c.ifaces.indexOf(kt.nombre) >= 0) return 1.5;
      }
      if (t.startsWith('exc:') || a.startsWith('exc:')) return 1;
      if (/^(vector|list|arr)</.test(t) && /^(vector|list|arr)</.test(a)) return elem(t) === elem(a) || elem(a) === 'auto' ? 1.5 : 0;
      if (gen1(t)[0] === gen1(a)[0]) return 1;
      return 0;
    }
    elegir(sigs, args, nombre, l) {
      const ts = args.map(a => (a.k === 'lambda' ? 'lambda' : a.k === 'null' ? 'null' : a.k === 'lista' ? 'lista' : a.k === 'outdecl' ? (a.t.n === 'var' ? 'auto' : this.norm(a.t)) : this.tipoDe(a)));
      let mejor = null;
      let pm = -1;
      sigs.forEach(s => {
        const min = s.ps.filter(p => !p.def).length;
        const params = s.ps.length && s.ps[s.ps.length - 1].modo === 'params';
        if (args.length < min || (args.length > s.ps.length && !params)) return;
        let p = 0;
        for (let i = 0; i < args.length; i++) {
          const pt = s.ps[Math.min(i, s.ps.length - 1)];
          const tt = params && i >= s.ps.length - 1 && ts[i] !== pt.t ? elem(pt.t) : pt.t;
          const c = ts[i] === 'lista' ? 1 : this.compat(tt, ts[i], args[i]);
          if (!c) {
            p = -1;
            break;
          }
          p += c;
        }
        if (p < 0) return;
        if (args.length === s.ps.length) p += 0.1;
        if (p > pm) {
          pm = p;
          mejor = s;
        }
      });
      if (!mejor) {
        const s0 = sigs[0];
        if (sigs.length === 1) {
          if (args.length !== s0.ps.length && !(args.length >= s0.ps.filter(p => !p.def).length && args.length <= s0.ps.length)) this.err(nombre + ' necesita ' + s0.ps.length + ' valor' + (s0.ps.length === 1 ? '' : 'es') + ' pero le diste ' + args.length, l);
          for (let i = 0; i < args.length; i++) if (!this.compat(s0.ps[i].t, ts[i], args[i])) this.err('El valor ' + (i + 1) + ' de ' + nombre + ' debe ser ' + this.bonito(s0.ps[i].t) + ' pero le diste ' + this.bonito(ts[i]), l);
        }
        this.err('No hay una versión de ' + nombre + ' que reciba (' + ts.map(x => this.bonito(x)).join(', ') + ')', l);
      }
      return mejor;
    }
    bonito(t) {
      if (!t) return '?';
      if (this.L === 'cs') return t.replace(/^list<(.*)>$/, 'List<$1>').replace(/^dict<(.*)>$/, 'Dictionary<$1>').replace(/^arr<(.*)>$/, '$1[]').replace('enum:', '');
      return t.replace(/^ptr<(.*)>$/, '$1*').replace(/^arr<(.*)>$/, '$1[]').replace('enum:', '');
    }

    gen() {
      this.recolectar();
      const out = [];
      const cfg = { entradas: this.op.entradas || [], archivos: this.op.archivos || null, sim: this.op.sim || null };
      out.push('__C.salida = console; __C.iniciar(' + J(this.L) + ', ' + J(cfg) + ');');
      Object.keys(this.enums).forEach(n => {
        const d = this.enums[n];
        out.push('__C.enums[' + J(n) + '] = ' + J(Object.fromEntries(d.vals.map(([a, b]) => [b, a]))) + ';');
      });
      this.abrir();
      this.orden.forEach(k => out.push(this.genClase(k)));
      const glob = [];
      this.ast.decls.forEach(d => {
        if (d.k === 'decl') glob.push(this.genDecl(d, true));
      });
      out.push(glob.join('\n'));
      Object.values(this.funcs).forEach(l => l.forEach(s => {
        if (s.d.cuerpo) out.push(this.genFunc(s));
      }));
      let entrada;
      if (this.L === 'cs') {
        const stm = [];
        this.ast.decls.forEach(d => {
          if (d.k === 'stmts') stm.push(...d.s);
        });
        if (stm.length) {
          const f = { k: 'func', ret: { n: 'void', args: [] }, nombre: 'Main', params: [], cuerpo: { k: 'bloque', s: stm }, l: stm[0].l };
          out.push('function __main() {' + this.cuerpoFunc(f, [], 'void', true) + '}');
          entrada = '__main()';
        } else {
          const k = Object.values(this.clases).find(c => c.metodos.has('Main') && c.metodos.get('Main')[0].est);
          if (!k) this.err('Falta el método static void Main() o código fuera de las clases', 1);
          const m = k.metodos.get('Main')[0];
          entrada = 'C_' + k.nombre + '.' + m.js + '(' + (m.ps.length ? '[]' : '') + ')';
        }
      } else {
        const m = this.funcs.main;
        if (!m || !m[0].d.cuerpo) this.err('Falta la función int main() { ... }: ahí empieza todo programa en ' + (this.L === 'c' ? 'C' : 'C++'), 1);
        if (m[0].ret !== 'int') this.err('main debe regresar int: escribe int main()', m[0].d.l);
        entrada = m[0].js + '(' + (m[0].ps.length ? '1, [__C.lit("programa")]' : '') + ')';
      }
      this.cerrar();
      if (this.L !== 'cs') {
        const usa = (h, re) => {
          if (re.test(this.usado || '') && this.inc.indexOf(h) < 0) return h;
          return null;
        };
        void usa;
      }
      out.push('__C.correr(() => ' + entrada + ');');
      return out.join('\n');
    }
    genClase(k) {
      const ext = k.base ? (this.clases[k.base] ? 'C_' + k.base : this.L === 'cs' ? '__C.X.' + k.base : '__C.X.cpp_' + k.base) : null;
      const prev = this.clase;
      this.clase = k;
      const partes = [];
      const ini = [];
      k.campos.forEach((c, n) => {
        if (c.est || (c.prop && !c.prop.auto)) return;
        ini.push('this.' + c.js + ' = ' + (c.init ? this.conv(c.init, c.t).c : this.defCampo(c)) + ';');
      });
      partes.push('constructor() {' + (ext ? 'super();' : '') + ini.join('') + '}');
      if (!k.ctors.length) {
        let cuerpo = '';
        if (ext) cuerpo = this.clases[k.base] ? 'super.__k0 && super.__k0();' : 'super.__k0();';
        partes.push('__k0() {' + cuerpo + 'return this;}');
      }
      k.ctors.forEach(c => partes.push(this.genCtor(k, c, ext)));
      k.metodos.forEach(lista => lista.forEach(m => {
        if (!m.d.cuerpo) {
          if (!m.abstracto && this.L === 'cpp') {}
          return;
        }
        const prevE = this.estatico;
        this.estatico = !!m.est;
        partes.push((m.est ? 'static ' : '') + m.js + '(' + m.ps.map(p => this.jsVar(p.nombre)).join(', ') + ') {' + this.cuerpoFunc(m.d, m.ps, m.ret) + '}');
        this.estatico = prevE;
      }));
      k.campos.forEach(c => {
        if (!c.prop || c.prop.auto) return;
        const p = c.prop;
        const prevE = this.estatico;
        this.estatico = !!c.est;
        if (p.getExpr || p.getBody) {
          const body = p.getExpr ? { k: 'bloque', s: [{ k: 'return', e: p.getExpr, l: p.l }] } : p.getBody;
          partes.push((c.est ? 'static ' : '') + 'get ' + c.js + '() {' + this.cuerpoFunc({ cuerpo: body, l: p.l }, [], c.t) + '}');
        }
        if (p.setBody) partes.push((c.est ? 'static ' : '') + 'set ' + c.js + '(v_value) {' + this.cuerpoFunc({ cuerpo: p.setBody, l: p.l }, [{ nombre: 'value', t: c.t }], 'void') + '}');
        this.estatico = prevE;
      });
      if (k.tipo === 'record' || k.d.primario) {
        const cs = Array.from(k.campos.values()).filter(c => !c.est);
        partes.push('m_ToString_0() { return ' + J(k.nombre + ' { ') + ' + [' + cs.map(c => J(c.js.slice(2) + ' = ') + ' + __C.cs(this.' + c.js + ', ' + J(c.t) + ')').join(', ') + '].join(", ") + " }"; }');
        partes.push('m_Equals_1(o) { return o instanceof C_' + k.nombre + cs.map(c => ' && o.' + c.js + ' === this.' + c.js).join('') + '; }');
      }
      let r = 'class C_' + k.nombre + (ext ? ' extends ' + ext : '') + ' {' + partes.join('\n') + '}\nC_' + k.nombre + '.__nombre = ' + J(k.nombre) + '; C_' + k.nombre + '.__usuario = true;';
      k.campos.forEach(c => {
        if (!c.est || (c.prop && !c.prop.auto)) return;
        r += 'C_' + k.nombre + '.' + c.js + ' = ' + (c.init ? this.conv(c.init, c.t).c : this.defCampo(c)) + ';';
      });
      this.clase = prev;
      return r;
    }
    defCampo(c) {
      if (c.dimsN && c.dimsN.length) return this.arrDef(c.base, c.dimsN);
      if (this.L === 'cs' && c.t === 'string') return 'null';
      return this.def(c.t);
    }
    arrDef(base, dims) {
      if (dims.length === 1) return '__C.arr(' + dims[0] + ', ' + (this.esValor(base) ? '() => ' + this.def(base) : this.def(base)) + ')';
      return '__C.arr(' + dims[0] + ', () => ' + this.arrDef(base, dims.slice(1)) + ')';
    }
    esValor(t) {
      if (this.L === 'cs') return false;
      return !!this.clasDe(t) || /^(vector|map|umap|set|uset|pair|stack|queue)</.test(t);
    }
    nuevoObj(k, args, l, ini) {
      if (k.d.tipo === 'interface') this.err('No se puede crear un objeto de una interfaz (' + k.nombre + ')', l);
      if (this.metodosAbstractos(k).length) this.err('No se puede crear un objeto de ' + k.nombre + ': es abstracta (le faltan: ' + this.metodosAbstractos(k).join(', ') + ')', l);
      let base = 'new C_' + k.nombre + '()';
      if (!k.ctors.length) {
        if (args.length) {
          if (this.L === 'cs') this.err(k.nombre + ' no tiene un constructor que reciba ' + args.length + ' valores', l);
          const cs = Array.from(k.campos.values()).filter(c => !c.est);
          if (args.length > cs.length) this.err('Demasiados valores para ' + k.nombre, l);
          const t = this.tmp();
          return '((' + t + ' = ' + base + '.__k0()), ' + args.map((a, i) => t + '.' + cs[i].js + ' = ' + (a.k === 'str' && cs[i].t === 'arr<char>' ? '__C.carr(' + J(a.v) + ', ' + (cs[i].dimsN && cs[i].dimsN[0] || 'null') + ')' : this.lista(a, cs[i].t, true).c)).join(', ') + ', ' + t + ')';
        }
        return base + '.__k0()';
      }
      const c = this.elegir(k.ctors, args, 'El constructor de ' + k.nombre, l);
      if (c.acc === 'private' && this.clase !== k) this.err('El constructor de ' + k.nombre + ' es privado', l);
      return base + '.' + c.js + '(' + this.argsCall(c, args, l).join(', ') + ')';
    }
    metodosAbstractos(k) {
      const falt = [];
      const vistos = new Set();
      this.cadena(k).forEach(c => {
        c.metodos.forEach((l, n) => l.forEach(m => {
          const key = n + '/' + m.ps.length;
          if (vistos.has(key)) return;
          vistos.add(key);
          if (!m.d.cuerpo && (m.abstracto || this.L === 'cpp')) falt.push(n);
        }));
      });
      const ifs = [];
      this.cadena(k).forEach(c => c.ifaces.forEach(i => {
        const ki = this.clases[i];
        if (ki) ki.metodos.forEach((l, n) => l.forEach(m => {
          if (!vistos.has(n + '/' + m.ps.length) && !m.d.cuerpo) ifs.push(n);
        }));
      }));
      return falt.concat(ifs);
    }
    genCtor(k, c, ext) {
      const prev = this.estatico;
      this.estatico = false;
      const d = c.d;
      if (c.prim) {
        this.estatico = prev;
        return '__k0(' + c.ps.map(p => this.jsVar(p.nombre)).join(', ') + ') {' + c.ps.map(p => 'this.f_' + p.nombre + ' = ' + this.jsVar(p.nombre) + ';').join('') + 'return this;}';
      }
      let pre = '';
      this.abrir();
      const ps = c.ps.map(p => {
        this.decl(p.nombre, { js: this.jsVar(p.nombre), t: p.t, ref: p.modo === 'ref' || p.modo === 'out' }, d.l);
        return this.jsVar(p.nombre);
      });
      const cajas = this.analizaCajas(d.cuerpo, c.ps);
      let entrada = '';
      c.ps.forEach(p => {
        if (cajas.has(p.nombre) && !(p.modo === 'ref' || p.modo === 'out')) {
          entrada += this.jsVar(p.nombre) + ' = [' + this.jsVar(p.nombre) + '];';
          this.busca(p.nombre).caja = true;
        }
      });
      const prevC = this.cajas;
      this.cajas = cajas;
      const prevH = this.hoist;
      this.hoist = new Set();
      let llamoBase = false;
      if (d.baseArgs) {
        const kb = this.clases[k.base];
        if (kb) {
          const cb = kb.ctors.length ? this.elegir(kb.ctors, d.baseArgs, 'El constructor de ' + kb.nombre, d.l) : null;
          pre += 'super.' + (cb ? cb.js : '__k0') + '(' + (cb ? this.argsCall(cb, d.baseArgs, d.l).join(', ') : '') + ');';
        } else pre += 'super.__k' + d.baseArgs.length + '(' + d.baseArgs.map(a => this.ex(a).c).join(', ') + ');';
        llamoBase = true;
      }
      if (d.thisArgs) {
        const ct = this.elegir(k.ctors.filter(x => x !== c), d.thisArgs, 'El constructor de ' + k.nombre, d.l);
        pre += 'this.' + ct.js + '(' + this.argsCall(ct, d.thisArgs, d.l).join(', ') + ');';
        llamoBase = true;
      }
      (d.ini || []).forEach(it => {
        if (it.n === k.base) {
          const kb = this.clases[k.base];
          if (kb) {
            const cb = kb.ctors.length ? this.elegir(kb.ctors, it.a, 'El constructor de ' + kb.nombre, it.l) : null;
            pre += 'super.' + (cb ? cb.js : '__k0') + '(' + (cb ? this.argsCall(cb, it.a, it.l).join(', ') : '') + ');';
          } else pre += 'super.__k' + it.a.length + '(' + it.a.map(a => this.ex(a).c).join(', ') + ');';
          llamoBase = true;
          return;
        }
        const f = k.campos.get(it.n);
        if (!f) this.err(k.nombre + ' no tiene el atributo «' + it.n + '»', it.l);
        const v = it.a.length === 1 ? this.conv(it.a[0], f.t, true).c : this.construir(f.t, it.a, it.l);
        pre += 'this.' + f.js + ' = ' + v + ';';
      });
      if (!llamoBase && ext) pre = (this.clases[k.base] ? 'super.__k0 && super.__k0();' : 'super.__k0();') + pre;
      const prevR = this.retT;
      this.retT = 'void';
      this.enCtor = true;
      const cuerpo = d.cuerpo.s.map(s => this.st(s)).join('\n');
      this.enCtor = false;
      this.retT = prevR;
      const h = this.hoist.size ? 'let ' + Array.from(this.hoist).join(', ') + ';' : '';
      this.hoist = prevH;
      this.cajas = prevC;
      this.cerrar();
      this.estatico = prev;
      return c.js + '(' + ps.join(', ') + ') {' + h + entrada + pre + cuerpo + '\nreturn this;}';
    }
    genFunc(s) {
      const d = s.d;
      return 'function ' + s.js + '(' + s.ps.map(p => this.jsVar(p.nombre)).join(', ') + ') {' + this.cuerpoFunc(d, s.ps, s.ret) + '}';
    }
    cuerpoFunc(d, ps, ret, principal) {
      this.abrir();
      ps.forEach(p => this.decl(p.nombre, { js: this.jsVar(p.nombre), t: p.t, ref: p.modo === 'ref' || p.modo === 'out' }, d.l));
      const cajas = this.analizaCajas(d.cuerpo, ps);
      let entrada = '';
      ps.forEach(p => {
        if (cajas.has(p.nombre) && !(p.modo === 'ref' || p.modo === 'out')) {
          entrada += this.jsVar(p.nombre) + ' = [' + this.jsVar(p.nombre) + '];';
          this.busca(p.nombre).caja = true;
        }
        if (p.def) entrada += 'if (' + this.jsVar(p.nombre) + ' === undefined) ' + this.jsVar(p.nombre) + ' = ' + this.conv(p.def, p.t).c + ';';
      });
      const prevC = this.cajas;
      this.cajas = cajas;
      const prevR = this.retT;
      this.retT = ret;
      const prevH = this.hoist;
      this.hoist = new Set();
      const locales = [];
      if (principal) d.cuerpo.s.forEach(x => {
        if (x.k === 'funcLocal') locales.push(this.registraLocal(x.f));
      });
      const cuerpo = d.cuerpo.s.map(s => this.st(s)).join('\n');
      const h = this.hoist.size ? 'let ' + Array.from(this.hoist).join(', ') + ';' : '';
      this.hoist = prevH;
      this.retT = prevR;
      this.cajas = prevC;
      this.cerrar();
      let fin = '';
      if (ret !== 'void' && ret !== 'auto' && !this.terminaEnReturn(d.cuerpo) && d.nombre !== 'main') {
        if (this.L === 'cs') this.err('No todas las rutas de ' + (d.nombre || 'la función') + ' regresan un valor: falta un return', d.l);
      }
      if (d.nombre === 'main' && this.L !== 'cs') fin = 'return 0;';
      return h + entrada + cuerpo + '\n' + fin;
    }
    registraLocal(f) {
      const ps = f.params.map(p => ({ t: this.tParam(p), nombre: p.nombre, modo: p.modo, def: p.def }));
      const s = { ps, ret: this.norm(f.ret), js: 'F_' + f.nombre + '_' + ++this.n, d: f };
      if (!this.funcs[f.nombre]) this.funcs[f.nombre] = [];
      this.funcs[f.nombre].push(s);
      f.__sig = s;
      return s;
    }
    terminaEnReturn(b) {
      if (!b) return false;
      if (b.k === 'return' || b.k === 'throw') return true;
      if (b.k === 'bloque') return b.s.length > 0 && this.terminaEnReturn(b.s[b.s.length - 1]);
      if (b.k === 'if') return !!b.b && this.terminaEnReturn(b.a) && this.terminaEnReturn(b.b);
      if (b.k === 'while' && b.c.k === 'bool' && b.c.v) return true;
      if (b.k === 'for' && !b.c) return true;
      if (b.k === 'switch') return b.casos.some(c => !c.v) && b.casos.every(c => c.s.length && this.terminaEnReturn(c.s[c.s.length - 1]));
      if (b.k === 'try') return this.terminaEnReturn(b.b) && b.catches.every(c => this.terminaEnReturn(c.b));
      return false;
    }
    analizaCajas(cuerpo, ps) {
      const r = new Set();
      const refPos = n => {
        const s = [];
        const add = l => l.forEach(x => x.ps.forEach((p, i) => {
          if (p.modo === 'ref' || p.modo === 'out') s.push(i);
        }));
        if (this.funcs[n]) add(this.funcs[n]);
        Object.values(this.clases).forEach(k => {
          if (k.metodos.has(n)) add(k.metodos.get(n));
        });
        if (['swap', 'scanf', 'getline'].indexOf(n) >= 0) return [];
        return s;
      };
      const ir = x => {
        if (!x || typeof x !== 'object') return;
        if (Array.isArray(x)) return x.forEach(ir);
        if (x.k === 'un' && x.o === '&' && x.e.k === 'id') r.add(x.e.n);
        if (x.k === 'call') {
          const n = x.f.k === 'id' ? x.f.n : x.f.k === 'mem' ? x.f.n : null;
          if (n) {
            const pos = refPos(n);
            x.args.forEach((a, i) => {
              if (a.k === 'id' && (pos.indexOf(i) >= 0 || a.modo)) r.add(a.n);
            });
          }
          x.args.forEach(a => {
            if (a.k === 'id' && a.modo) r.add(a.n);
          });
        }
        if (x.k === 'decl') x.vars.forEach(v => {
          if ((v.ref || x.t.ref) && v.init && v.init.k === 'id') r.add(v.init.n);
        });
        if (x.k === 'lambda') return;
        Object.keys(x).forEach(k => {
          if (k !== 'l' && typeof x[k] === 'object') ir(x[k]);
        });
      };
      ir(cuerpo);
      return r;
    }

    st(s) {
      const ln = '__C.ln = ' + s.l + ';';
      switch (s.k) {
        case 'vacio': return '';
        case 'bloque': {
          this.abrir();
          const r = '{' + s.s.map(x => this.st(x)).join('\n') + '}';
          this.cerrar();
          return r;
        }
        case 'decl': return ln + this.genDecl(s);
        case 'funcLocal': {
          const sig = s.f.__sig || this.registraLocal(s.f);
          const prevC = this.clase;
          return 'function ' + sig.js + '(' + sig.ps.map(p => this.jsVar(p.nombre)).join(', ') + ') {' + this.cuerpoFunc(s.f, sig.ps, sig.ret) + '}' + (prevC ? '' : '');
        }
        case 'expr': return ln + this.ex(s.e, { stmt: true }).c + ';';
        case 'if': {
          const c = this.cond(s.c);
          let r = ln + 'if (' + c + ') ' + this.stBloque(s.a);
          if (s.b) r += ' else ' + this.stBloque(s.b);
          return r;
        }
        case 'while': return ln + 'while (' + this.cond(s.c) + ') ' + this.stBloque(s.b);
        case 'dowhile': return ln + 'do ' + this.stBloque(s.b) + ' while (' + this.cond(s.c) + ');';
        case 'for': {
          this.abrir();
          const ini = s.ini ? (s.ini.k === 'decl' ? this.genDecl(s.ini, false, true) : this.ex(s.ini.e, { stmt: true }).c) : '';
          const c = s.c ? this.cond(s.c) : '';
          const paso = s.paso ? this.ex(s.paso, { stmt: true }).c : '';
          const b = this.stBloque(s.b);
          this.cerrar();
          return ln + 'for (' + ini.replace(/;$/, '') + '; ' + c + '; ' + paso + ') ' + b;
        }
        case 'rango': return ln + this.rango(s);
        case 'switch': {
          const e = this.ex(s.e);
          let r = ln + 'switch (' + e.c + ') {';
          this.abrir();
          s.casos.forEach((c, i) => {
            r += (c.v ? 'case ' + this.ex(c.v).c + ':' : 'default:') + c.s.map(x => this.st(x)).join('\n');
            if (this.L === 'cs' && c.s.length && !this.terminaCaso(c.s[c.s.length - 1]) && i < s.casos.length - 1) this.err('En C# cada case debe terminar con break o return', s.l);
          });
          this.cerrar();
          return r + '}';
        }
        case 'break': return 'break;';
        case 'continue': return 'continue;';
        case 'return': {
          if (!s.e) {
            if (this.retT && this.retT !== 'void' && !this.enCtor && this.L === 'cs') this.err('Esta función debe regresar un ' + this.bonito(this.retT), s.l);
            return ln + 'return;';
          }
          if (this.retT === 'void' && !this.enCtor) this.err('Una función void no regresa valores', s.l);
          const v = this.conv(s.e, this.retT || 'auto', true);
          return ln + 'return ' + v.c + ';';
        }
        case 'throw': {
          if (!s.e) return ln + 'throw __e;';
          const e = this.ex(s.e);
          if (this.L === 'cs' && !(e.t.startsWith('exc:') || (this.clasDe(e.t) && this.esExc(this.clasDe(e.t))))) this.err('Solo se pueden lanzar excepciones (new Exception("..."))', s.l);
          if (this.L === 'cpp' && !(e.t.startsWith('exc:') || this.clasDe(e.t))) return ln + 'throw __C.usr(' + e.c + ');';
          return ln + 'throw ' + e.c + ';';
        }
        case 'try': {
          let r = ln + 'try ' + this.stBloque(s.b);
          if (s.catches.length) {
            r += ' catch (__e) { __e = __C.nat(__e); if (__e && (__e.__duro || __e.__salir)) throw __e; ';
            s.catches.forEach((c, i) => {
              this.abrir();
              let cond = 'true';
              let decl = '';
              if (c.t) {
                const t = this.norm(c.t);
                cond = this.instancia('__e', t);
                if (c.nombre) {
                  this.decl(c.nombre, { js: this.jsVar(c.nombre), t }, s.l);
                  decl = 'let ' + this.jsVar(c.nombre) + ' = __e;';
                }
              }
              if (c.filtro) cond = '(' + cond + ') && (' + decl.replace(/^let /, '(').replace(/;$/, ')') + ', ' + this.cond(c.filtro) + ')';
              r += (i ? ' else ' : '') + 'if (' + cond + ') {' + decl + c.b.s.map(x => this.st(x)).join('\n') + '}';
              this.cerrar();
            });
            r += ' else throw __e; }';
          }
          if (s.fin) r += ' finally ' + this.stBloque(s.fin);
          return r;
        }
        case 'delete': {
          this.ex(s.e);
          return '';
        }
      }
      this.err('No sé generar esta instrucción (' + s.k + ')', s.l);
    }
    terminaCaso(s) {
      return s.k === 'break' || s.k === 'return' || s.k === 'throw' || s.k === 'continue' || (s.k === 'bloque' && s.s.length && this.terminaCaso(s.s[s.s.length - 1]));
    }
    esExc(k) {
      for (const c of this.cadena(k)) if (c.baseExc) return true;
      return false;
    }
    instancia(v, t) {
      if (t.startsWith('exc:')) {
        const n = t.slice(4);
        return v + ' instanceof __C.X.' + (this.L === 'cs' ? n : 'cpp_' + n);
      }
      if (this.clasDe(t)) return v + ' instanceof C_' + t;
      if (this.L === 'cpp') {
        if (t === 'int' || t === 'double' || t === 'long') return v + '.__usr && typeof ' + v + '.v === "number"';
        if (t === 'string' || t === 'ptr<char>') return v + '.__usr && (typeof ' + v + '.v === "string" || ' + v + '.v instanceof __C.P)';
      }
      return 'true';
    }
    stBloque(s) {
      if (s.k === 'bloque') return this.st(s);
      this.abrir();
      const r = '{' + this.st(s) + '}';
      this.cerrar();
      return r;
    }
    cond(e) {
      const x = this.ex(e);
      if (x.t === 'void') this.err('Esa expresión no da ningún valor', e.l);
      if (/^(ifstream|ofstream|fstream|istream|sstream)$/.test(x.t)) return '__C.sok(' + x.c + ')';
      if (this.L === 'cs' && x.t !== 'bool' && x.t !== 'auto' && x.t !== 'object') {
        if (e.k === 'asig') this.err('Para comparar usa == (con un solo = se asigna)', e.l);
        this.err('La condición debe ser true o false (bool), pero es ' + this.bonito(x.t), e.l);
      }
      if (e.k === 'asig' && e.o === '=' && this.L !== 'cs' && !(e.b.k === 'call')) {
        this.avisos = (this.avisos || 0) + 1;
      }
      return x.c;
    }
    rango(s) {
      const e = this.ex(s.e);
      let el;
      let lista = e.c;
      let ref = !!s.ref;
      if (esSec(e.t) || /^(stack|queue)</.test(e.t)) el = elem(e.t);
      else if (e.t === 'string') {
        el = 'char';
        if (ref) this.err('Cobalto no puede modificar un string con for (char& c : s). Usa un for con índice: s[i] = ...', s.l);
        lista = 'Array.from(' + e.c + ', __x => __x.charCodeAt(0))';
      } else if (esMapa(e.t)) {
        const [b, a] = gen1(e.t);
        if (b === 'dict') {
          el = 'kv<' + a.join(',') + '>';
          lista = '__C.dpares(' + e.c + ')';
        } else {
          el = 'pair<' + a.join(',') + '>';
          lista = '__C.mpares(' + e.c + ')';
          ref = false;
        }
      } else if (esConj(e.t)) {
        el = elem(e.t);
        lista = gen1(e.t)[0] === 'hset' ? 'Array.from(' + e.c + ')' : e.c + '.lista()';
      } else if (e.t === 'fslist') {
        el = 'dentry';
      } else if (e.t === 'arr<char>' || e.t === 'ptr<char>') {
        el = 'char';
      } else if (e.t === 'auto') el = 'auto';
      else this.err('No se puede recorrer un ' + this.bonito(e.t) + ' con for', s.l);
      if (s.nombres) {
        const [, a] = gen1(el);
        this.abrir();
        const p = this.tmp();
        s.nombres.forEach((n, i) => this.decl(n, i === 1 && esMapa(e.t) && gen1(e.t)[0] !== 'dict' ? { js: p + '_seg', t: a[1], getter: p + '.second', setter: v => p + '.second = ' + v } : { js: this.jsVar(n), t: a[i] }, s.l));
        const cuerpo = this.stBloque(s.b);
        this.cerrar();
        return 'for (const ' + p + ' of ' + lista + ') { let ' + this.jsVar(s.nombres[0]) + ' = ' + p + '.first;' + (s.nombres[1] ? '' : '') + cuerpo + '}';
      }
      let tv = this.norm(s.t);
      if (tv === 'auto') tv = el;
      this.abrir();
      if (ref && (esSec(e.t))) {
        const i = this.tmp();
        const a = this.tmp();
        this.decl(s.nombre, { js: this.jsVar(s.nombre), t: tv, ref: true }, s.l);
        const cuerpo = this.stBloque(s.b);
        this.cerrar();
        return '{ const ' + a + ' = ' + lista + '; for (let ' + i + ' = 0; ' + i + ' < ' + a + '.length; ' + i + '++) { const ' + this.jsVar(s.nombre) + ' = new __C.P(' + a + ', ' + i + ');' + cuerpo + '} }';
      }
      this.decl(s.nombre, { js: this.jsVar(s.nombre), t: tv, foreach: this.L === 'cs' }, s.l);
      const cuerpo = this.stBloque(s.b);
      this.cerrar();
      const copia = this.esValor(tv) && !ref ? '__C.copia(__x)' : '__x';
      return 'for (const __x of ' + lista + ') { let ' + this.jsVar(s.nombre) + ' = ' + copia + ';' + cuerpo + '}';
    }
    genDecl(d, global, enFor) {
      const base = this.norm(d.t);
      const r = [];
      d.vars.forEach(v => {
        let t = base;
        for (let i = 0; i < (v.ptr || 0); i++) t = 'ptr<' + t + '>';
        const dims = v.dims || [];
        const esRef = this.L === 'cpp' && (v.ref || d.t.ref);
        if (t === 'auto' && !v.init && !v.ctor) this.err('Con ' + (this.L === 'cs' ? 'var' : 'auto') + ' hay que darle un valor al crear la variable', d.l);
        if (t === 'void') this.err('Una variable no puede ser void', d.l);
        let code;
        let ta = t;
        if (dims.length) {
          const ns = dims.map(x => (x ? this.constante(x) : null));
          for (let i = 0; i < ns.length; i++) ta = 'arr<' + ta + '>';
          if (ns[0] === null) {
            if (!v.init) this.err('Un arreglo sin tamaño necesita valores iniciales', d.l);
            ns[0] = v.init.k === 'lista' ? v.init.items.length : v.init.k === 'str' ? v.init.v.length + 1 : 0;
          }
          if (v.init && v.init.k === 'str' && t === 'char') code = '__C.carr(' + J(v.init.v) + ', ' + ns[0] + ')';
          else if (v.init && v.init.k === 'lista') code = this.listaArr(v.init, ta, ns);
          else if (v.init) this.err('Un arreglo se inicializa con { ... }', d.l);
          else code = this.arrDef(t, ns);
          t = ta;
        } else if (esRef) {
          if (!v.init) this.err('Una referencia (&) debe apuntar a algo al crearla: int& r = x;', d.l);
          const lv = this.lval(v.init);
          const tv = t === 'auto' ? lv.t : t;
          code = lv.ptr();
          this.registra(d, v, { js: this.jsVar(v.nombre), t: tv, ref: true }, global);
          r.push((global ? 'let ' : 'let ') + this.jsVar(v.nombre) + ' = ' + code + ';');
          return;
        } else if (v.ctor) {
          code = this.construir(t, v.ctor, d.l);
        } else if (v.init) {
          if (t === 'auto') {
            const x = this.ex(v.init);
            if (x.t === 'void') this.err('Esa expresión no da ningún valor', d.l);
            if (x.t === 'null') this.err('No se puede usar var con null', d.l);
            t = x.t === 'cstr' ? (this.L === 'c' ? 'ptr<char>' : 'ptr<char>') : x.t === 'lambda' ? 'func' : x.t;
            if (this.L === 'cpp' && v.init.k === 'str') t = 'ptr<char>';
            code = this.esValor(t) && this.esLv(v.init) ? '__C.copia(' + x.c + ')' : x.c;
            if (x.t === 'cstr') code = '__C.ptr(' + x.c + ')';
          } else {
            code = this.conv(v.init, t, true, v.llaves).c;
          }
        } else if (this.L === 'cs' && !global && !d.campo) {
          code = this.def(t) === 'null' ? 'undefined' : this.def(t);
          if (t === 'string') code = 'null';
        } else code = this.def(t);
        const caja = this.cajas.has(v.nombre) && !global;
        const cons = (d.t.mods || []).indexOf('const') >= 0;
        const info = { js: this.jsVar(v.nombre), t, caja, cons };
        if (cons && v.init && v.init.k === 'num') info.valor = v.init.v;
        this.registra(d, v, info, global);
        r.push('let ' + this.jsVar(v.nombre) + ' = ' + (caja ? '[' + code + ']' : code) + ';');
      });
      return r.join(' ');
    }
    registra(d, v, info, global) {
      if (global) {
        if (this.globales[v.nombre]) this.err('La variable global ' + v.nombre + ' ya existe', d.l);
        this.globales[v.nombre] = info;
      } else this.decl(v.nombre, info, d.l);
    }
    listaArr(li, t, ns) {
      const el = elem(t);
      const n = ns ? ns[0] : null;
      if (n !== null && n !== undefined && li.items.length > n) this.err('Hay más valores (' + li.items.length + ') que espacios en el arreglo (' + n + ')', li.l);
      const items = li.items.map(x => (x.k === 'str' && el === 'arr<char>' ? '__C.carr(' + J(x.v) + ', ' + (ns && ns[1] ? ns[1] : 'null') + ')' : x.k === 'lista' ? (/^arr</.test(el) ? this.listaArr(x, el, ns ? ns.slice(1) : null) : this.lista(x, el).c) : this.conv(x, el).c));
      if (n !== null && n !== undefined && items.length < n) {
        const relleno = /^arr</.test(el) ? this.arrDef(elem(el), ns.slice(1)) : this.def(el);
        for (let i = items.length; i < n; i++) items.push(relleno);
      }
      return '[' + items.join(', ') + ']';
    }
    construir(t, args, l) {
      const k = this.clasDe(t);
      if (k) return this.nuevoObj(k, args, l);
      const [b, a] = gen1(t);
      if (b === 'vector') {
        if (!args.length) return '[]';
        const n = this.conv(args[0], 'int').c;
        if (args.length === 1) return '__C.arr(' + n + ', ' + (this.esValor(a[0]) ? '() => ' + this.def(a[0]) : this.def(a[0])) + ')';
        const v = this.conv(args[1], a[0]);
        return '__C.arr(' + n + ', ' + (this.esValor(a[0]) ? '() => __C.copia(' + v.c + ')' : v.c) + ')';
      }
      if (t === 'string') {
        if (args.length === 2) return '(' + this.conv(args[1], 'char').c + ' >= 0 ? String.fromCharCode(' + this.conv(args[1], 'char').c + ').repeat(' + this.conv(args[0], 'int').c + ') : "")';
        if (args.length === 1) return this.conv(args[0], 'string').c;
        return '""';
      }
      if (t === 'ifstream' || t === 'ofstream' || t === 'fstream') {
        const modo = t === 'ofstream' ? (args[1] && /app/.test(JSON.stringify(args[1])) ? '"a"' : '"w"') : '"r"';
        return 'new __C.Flujo(' + J(t) + ', ' + this.conv(args[0], 'string').c + ', ' + modo + ')';
      }
      if (t === 'sstream') return 'Object.assign(new __C.Flujo("ss"), { buf: ' + (args[0] ? this.conv(args[0], 'string').c : '""') + ' })';
      if (b === 'pair') return '({ first: ' + this.conv(args[0], a[0]).c + ', second: ' + this.conv(args[1], a[1]).c + ' })';
      if (NUM.has(t) && args.length === 1) return this.conv(args[0], t).c;
      if (t === 'path') return 'new __C.Ruta(' + this.conv(args[0], 'string').c + ')';
      this.err('No sé crear un ' + this.bonito(t) + ' así', l);
    }
    lista(li, t, conCopia) {
      if (li.k !== 'lista') return this.conv(li, t, conCopia);
      const [b, a] = gen1(t);
      const items = li.items;
      if (b === 'vector' || b === 'list' || b === 'stack' || b === 'queue') return { c: '[' + items.map(x => this.lista(x, a[0], true).c).join(', ') + ']', t };
      if (b === 'arr') return { c: this.listaArr(li, t, null), t };
      if (b === 'map' || b === 'umap') return { c: '__C.mapa(' + (b === 'map') + ', [' + items.map(x => {
        if (x.k !== 'lista' || x.items.length !== 2) this.err('Cada elemento del map va así: {clave, valor}', li.l);
        return '[' + this.conv(x.items[0], a[0]).c + ', ' + this.lista(x.items[1], a[1], true).c + ']';
      }).join(', ') + '])', t };
      if (b === 'set' || b === 'uset') return { c: '__C.conj(' + (b === 'set') + ', [' + items.map(x => this.conv(x, a[0]).c).join(', ') + '])', t };
      if (b === 'pair') return { c: '({ first: ' + this.lista(items[0], a[0], true).c + ', second: ' + this.lista(items[1], a[1], true).c + ' })', t };
      if (b === 'dict') return { c: 'new Map([' + items.map(x => '[' + this.conv(x.items[0], a[0]).c + ', ' + this.conv(x.items[1], a[1]).c + ']').join(', ') + '])', t };
      if (b === 'hset') return { c: 'new Set([' + items.map(x => this.conv(x, a[0]).c).join(', ') + '])', t };
      const k = this.clasDe(t);
      if (k) return { c: this.nuevoObj(k, items, li.l), t };
      if (NUM.has(t) || t === 'string') {
        if (items.length === 0) return { c: this.def(t), t };
        if (items.length === 1) return this.conv(items[0], t);
      }
      if (t === 'auto') this.err('No sé qué tipo tiene esta lista { }. Escribe el tipo, por ejemplo vector<int>', li.l);
      this.err('No se puede crear un ' + this.bonito(t) + ' con { }', li.l);
    }
    esLv(e) {
      return e.k === 'id' || e.k === 'mem' || e.k === 'idx' || (e.k === 'un' && e.o === '*') || (e.k === 'paren' && this.esLv(e.e));
    }
    conv(e, t, conCopia, llaves) {
      if (e.k === 'lista') return this.lista(e, t, conCopia);
      if (e.k === 'lambda') return this.lambda(e, t);
      if (e.k === 'new' && !e.t && this.L === 'cs') return this.ex(Object.assign({}, e, { tObj: t }));
      if (e.k === 'default' && !e.t) return { c: this.def(t), t };
      const x = this.ex(e, { esperado: t });
      return this.convX(x, t, e, conCopia);
    }
    convX(x, t, e, conCopia) {
      const l = e && e.l;
      if (t === 'auto' || t === x.t) {
        if (conCopia && this.esValor(x.t) && e && this.esLv(e)) return { c: '__C.copia(' + x.c + ')', t: x.t };
        return x;
      }
      if (x.t === 'void') this.err('Esa expresión no da ningún valor (es void)', l);
      if (t === 'double' && ENT.has(x.t)) return { c: x.c, t };
      if (ENT.has(t) && x.t === 'double') {
        if (this.L === 'cs') this.err('No se puede convertir double a ' + this.bonito(t) + ' sin perder decimales. Usa (' + t + ')valor o Convert.ToInt32(valor)', l);
        return { c: 'Math.trunc(' + x.c + ')', t };
      }
      if ((t === 'int' || t === 'long') && (x.t === 'char' || x.t === 'bool' || x.t === 'int' || x.t === 'long')) return { c: x.t === 'bool' ? '(+' + x.c + ')' : x.c, t };
      if (t === 'char' && (x.t === 'int' || x.t === 'long')) {
        if (this.L === 'cs' && !(e && e.k === 'num')) this.err('No se puede convertir int a char sin (char)', l);
        return { c: x.c, t };
      }
      if (t === 'bool' && NUM.has(x.t)) {
        if (this.L === 'cs') this.err('No se puede convertir ' + this.bonito(x.t) + ' a bool', l);
        return { c: '(' + x.c + ' !== 0)', t };
      }
      if (t.startsWith('enum:') && (ENT.has(x.t) || x.t.startsWith('enum:'))) return { c: x.c, t };
      if (ENT.has(t) && x.t.startsWith('enum:')) {
        if (this.L === 'cs') this.err('Para usar un enum como número escribe (int)', l);
        return { c: x.c, t };
      }
      if (t === 'string') {
        if (x.t === 'cstr' || x.t === 'ptr<char>' || x.t === 'arr<char>') return { c: x.t === 'cstr' ? x.c : '__C.cstr(' + x.c + ')', t };
        if (x.t === 'null' && this.L === 'cs') return { c: 'null', t };
        if (x.t === 'char' && this.L === 'cpp') return { c: 'String.fromCharCode(' + x.c + ')', t };
        if (this.L === 'cs' && x.t === 'object') return { c: x.c, t };
        this.err('No se puede guardar un ' + this.bonito(x.t) + ' en un string' + (NUM.has(x.t) ? (this.L === 'cs' ? '. Usa .ToString()' : '. Usa to_string(valor)') : ''), l);
      }
      if (t === 'ptr<char>' && (x.t === 'cstr' || x.t === 'arr<char>' || x.t === 'string')) return { c: '__C.ptr(' + x.c + ')', t };
      if (t === 'arr<char>' && x.t === 'cstr') return { c: '__C.carr(' + x.c + ')', t };
      if (t.startsWith('ptr<') && x.t === 'null') return { c: 'null', t };
      if (t.startsWith('ptr<') && x.t.startsWith('arr<')) return { c: 'new __C.P(' + x.c + ', 0)', t };
      if (t.startsWith('ptr<') && x.t === 'malloc') return { c: '__C.alloc(' + x.c + ', ' + this.tamano(elem(t)) + ', ' + (this.esValor(elem(t)) ? '() => ' + this.def(elem(t)) : this.def(elem(t))) + ')', t };
      if (t.startsWith('ptr<') && x.t.startsWith('ptr<') && this.compat(t, x.t)) return { c: x.c, t };
      if (t.startsWith('ptr<') && x.t === 'ptr<void>') return { c: x.c, t };
      if (x.t === 'null') {
        if (this.L === 'cs' && (this.clasDe(t) || /^(list|dict|arr|hset|sb|func|exc|object|string)/.test(t) || t.startsWith('exc:'))) return { c: 'null', t };
        if (this.L === 'cs' && NUM.has(t)) return { c: 'null', t };
        this.err('No se puede guardar null en un ' + this.bonito(t), l);
      }
      if (this.L === 'cs' && t === 'object') return x;
      if (t.startsWith('func') && x.t.startsWith('func')) return { c: x.c, t };
      const c = this.compat(t, x.t, e);
      if (c) {
        if (conCopia && this.esValor(t) && e && this.esLv(e)) return { c: '__C.copia(' + x.c + ')', t };
        return { c: x.c, t: c >= 1.5 && this.clasDe(t) ? x.t : t };
      }
      this.err('No se puede guardar un ' + this.bonito(x.t) + ' donde va un ' + this.bonito(t), l);
    }
    lambda(e, t) {
      let pts = [];
      let ret = 'auto';
      const [b, a] = gen1(t || '');
      if (b === 'func') {
        pts = a.slice(0, -1);
        ret = a[a.length - 1] || 'auto';
      } else if (t && t.startsWith('lam:')) {
        pts = t.slice(4).split('|');
      }
      this.abrir();
      const ps = e.ps.map((p, i) => {
        const tt = p.t ? this.norm(p.t) : pts[i] || 'auto';
        this.decl(p.nombre, { js: this.jsVar(p.nombre), t: tt, ref: !!(p.t && p.t.ref && this.L === 'cpp' && false) }, e.l);
        return this.jsVar(p.nombre);
      });
      let cuerpo;
      let rt = ret;
      if (e.cuerpo.k === 'bloque') {
        const prevR = this.retT;
        this.retT = e.ret ? this.norm(e.ret) : ret === 'auto' ? 'auto' : ret;
        const prevH = this.hoist;
        this.hoist = new Set();
        cuerpo = '{' + e.cuerpo.s.map(x => this.st(x)).join('\n') + '}';
        const h = this.hoist.size ? 'let ' + Array.from(this.hoist).join(', ') + ';' : '';
        cuerpo = cuerpo.replace(/^\{/, '{' + h);
        this.hoist = prevH;
        this.retT = prevR;
        if (rt === 'auto') {
          const ret1 = this.buscaReturn(e.cuerpo);
          if (ret1) {
            try {
              rt = this.tipoDe(ret1);
            } catch (x) {
              rt = 'auto';
            }
          }
        }
      } else {
        const x = rt !== 'auto' && rt !== 'void' ? this.conv(e.cuerpo, rt) : this.ex(e.cuerpo);
        cuerpo = '(' + x.c + ')';
        if (rt === 'auto') rt = x.t;
      }
      this.cerrar();
      return { c: '((' + ps.join(', ') + ') => ' + cuerpo + ')', t: 'func<' + ps.map((p, i) => (e.ps[i].t ? this.norm(e.ps[i].t) : pts[i] || 'auto')).concat([rt]).join(',') + '>' };
    }
    buscaReturn(b) {
      if (!b || typeof b !== 'object') return null;
      if (b.k === 'return') return b.e;
      if (b.k === 'lambda') return null;
      for (const k of Object.keys(b)) {
        if (k === 'l') continue;
        const v = b[k];
        if (Array.isArray(v)) {
          for (const x of v) {
            const r = this.buscaReturn(x);
            if (r) return r;
          }
        } else if (v && typeof v === 'object') {
          const r = this.buscaReturn(v);
          if (r) return r;
        }
      }
      return null;
    }
    tipoDe(e) {
      const sc = this.sc.map(m => new Map(m));
      const n = this.n;
      const h = this.hoist ? new Set(this.hoist) : null;
      try {
        return this.ex(e).t;
      } finally {
        this.sc = sc;
        this.n = n;
        this.hoist = h;
      }
    }
    lval(e) {
      const l = e.l;
      switch (e.k) {
        case 'paren': return this.lval(e.e);
        case 'id': {
          const v = this.busca(e.n);
          if (v) {
            if (v.getter) return { get: v.getter, set: x => '(' + v.setter(x) + ')', t: v.t, ptr: () => this.err('No se puede apuntar a esto', l) };
            if (v.cons) return { get: v.js, set: () => this.err('«' + e.n + '» es constante (const): no se puede cambiar', l), t: v.t, ptr: () => v.js };
            if (v.foreach) return { get: v.js, set: () => this.err('No se puede cambiar «' + e.n + '»: es la variable del foreach', l), t: v.t, ptr: () => v.js };
            if (v.ref) return { get: v.js + '.a[' + v.js + '.i]', set: x => '(' + v.js + '.a[' + v.js + '.i] = ' + x + ')', t: v.t, ptr: () => v.js };
            if (v.caja) return { get: v.js + '[0]', set: x => '(' + v.js + '[0] = ' + x + ')', t: v.t, ptr: () => 'new __C.P(' + v.js + ', 0)' };
            if (v.t.startsWith('arr<')) return { get: v.js, set: () => this.err('Un arreglo completo no se puede asignar con =. Cambia sus elementos uno por uno' + (v.t === 'arr<char>' ? ' o usa strcpy' : ''), l), t: v.t, ptr: () => 'new __C.P(' + v.js + ', 0)' };
            return { get: v.js, set: x => '(' + v.js + ' = ' + x + ')', t: v.t, ptr: () => this.err('Cobalto no pudo apuntar a ' + e.n, l) };
          }
          const f = this.miembroImplicito(e.n, l);
          if (f) return f;
          const g = this.globales[e.n];
          if (g) {
            if (g.cons) return { get: g.js, set: () => this.err('«' + e.n + '» es constante: no se puede cambiar', l), t: g.t, ptr: () => g.js };
            return { get: g.js, set: x => '(' + g.js + ' = ' + x + ')', t: g.t, ptr: () => 'new __C.P({ get v() { return ' + g.js + '; }, set v(x) { ' + g.js + ' = x; } }, "v")' };
          }
          this.err(this.noExiste(e.n), l);
        }
        case 'mem': {
          const r = this.miembro(e);
          if (!r.lv) this.err('No se puede cambiar ' + e.n, l);
          return r.lv;
        }
        case 'idx': return this.lvIdx(e);
        case 'un':
          if (e.o === '*') {
            const p = this.ex(e.e);
            if (!p.t.startsWith('ptr<') && !p.t.startsWith('arr<')) this.err('Solo se puede usar * con punteros', l);
            const pc = p.t.startsWith('arr<') ? 'new __C.P(' + p.c + ', 0)' : p.c;
            return { get: '__C.dr(' + pc + ')', set: x => '__C.sdr(' + pc + ', ' + x + ')', t: elem(p.t), ptr: () => pc };
          }
      }
      this.err('No se puede asignar un valor a eso', l);
    }
    noExiste(n) {
      if (this.L === 'cpp' && ['cout', 'cin', 'endl', 'string', 'vector'].indexOf(n) >= 0) return '«' + n + '» no existe: falta #include <' + (n === 'vector' ? 'vector' : n === 'string' ? 'string' : 'iostream') + '> y using namespace std;';
      if (this.L === 'c' && n === 'cout') return 'En C no existe cout: usa printf("...")';
      if (this.L === 'c' && (n === 'true' || n === 'false' || n === 'bool')) return 'Para usar bool en C falta #include <stdbool.h>';
      return '«' + n + '» no existe. ¿La declaraste? ¿Está bien escrita?';
    }
    miembroImplicito(n, l) {
      if (!this.clase) return null;
      const c = this.campo(this.clase, n);
      if (!c) return null;
      if (!c.est && this.estatico) this.err('«' + n + '» es un atributo del objeto y no se puede usar en un método static', l);
      const obj = c.est ? 'C_' + c.clase.nombre : 'this';
      return this.lvCampo(obj, c, n, l);
    }
    lvCampo(obj, c, n, l) {
      const acc = obj + '.' + c.js;
      const ro = (c.cons && !this.enCtor) || (c.prop && !c.setAcc && c.prop.auto === false && !c.prop.setBody) || (c.prop && c.prop.auto && !c.setAcc && !this.enCtor) || (c.setAcc === 'private' && this.clase !== c.clase);
      if (c.t.startsWith('arr<') && c.t !== 'arr<char>' && this.L !== 'cs') return { get: acc, set: () => this.err('Un arreglo completo no se puede asignar con =', l), t: c.t, ptr: () => 'new __C.P(' + acc + ', 0)' };
      return {
        get: acc,
        set: x => {
          if (ro) this.err('No se puede cambiar «' + n + '»: es de solo lectura' + (c.setAcc === 'private' ? ' (private set)' : ''), l);
          if (c.t === 'arr<char>') this.err('Un arreglo de char no se asigna con =. Usa strcpy(destino, "texto")', l);
          return '(' + acc + ' = ' + x + ')';
        },
        t: c.t,
        ptr: () => 'new __C.P(' + obj + ', ' + J(c.js) + ')'
      };
    }
    lvIdx(e) {
      const o = this.ex(e.o);
      const i = this.ex(e.i);
      const l = e.l;
      const t = o.t;
      if (esMapa(t)) {
        const [b, a] = gen1(t);
        const k = this.conv(e.i, a[0]).c;
        if (b === 'dict') return { get: '__C.dget(' + o.c + ', ' + k + ')', set: x => o.c + '.set(' + k + ', ' + x + ')', t: a[1], ptr: () => this.err('No se puede apuntar a esto', l) };
        const df = this.esValor(a[1]) ? '() => ' + this.def(a[1]) : this.def(a[1]);
        return { get: '__C.mget(' + o.c + ', ' + k + ', ' + df + ')', set: x => '(' + o.c + '.m.set(' + k + ', ' + x + '), ' + o.c + '.m.get(' + k + '))', t: a[1], ptr: () => 'new __C.P({ get v() { return __C.mget(' + o.c + ', ' + k + ', ' + df + '); }, set v(x) { ' + o.c + '.m.set(' + k + ', x); } }, "v")' };
      }
      if (!NUM.has(i.t) && !i.t.startsWith('enum:') && i.t !== 'auto') this.err('El índice debe ser un número entero', l);
      if (i.t === 'double') this.err('El índice debe ser un entero, no double', l);
      if (t === 'string') {
        const ol = this.esLv(e.o) ? this.lval(e.o) : null;
        if (this.L === 'cs') return { get: '__C.s.ch(' + o.c + ', ' + i.c + ')', set: () => this.err('En C# los strings no se pueden modificar letra por letra. Usa un StringBuilder o crea un string nuevo', l), t: 'char', ptr: () => this.err('x', l) };
        return { get: '__C.s.ch(' + o.c + ', ' + i.c + ')', set: x => (ol ? ol.set('__C.s.setch(' + ol.get + ', ' + i.c + ', ' + x + ')') : this.err('No se puede cambiar', l)), t: 'char', ptr: () => this.err('Cobalto no puede apuntar a una letra de un string', l) };
      }
      if (t === 'sb') return { get: o.c + '.s.charCodeAt(' + i.c + ')', set: x => '(' + o.c + '.s = __C.s.setch(' + o.c + '.s, ' + i.c + ', ' + x + '))', t: 'char', ptr: () => this.err('x', l) };
      if (t.startsWith('ptr<')) return { get: '__C.pix(' + o.c + ', ' + i.c + ')', set: x => '__C.spix(' + o.c + ', ' + i.c + ', ' + x + ')', t: elem(t), ptr: () => '__C.padd(' + o.c + ', ' + i.c + ')' };
      if (t.startsWith('arr<') || t.startsWith('vector<')) return { get: '__C.ix(' + o.c + ', ' + i.c + ')', set: x => '__C.six(' + o.c + ', ' + i.c + ', ' + x + ')', t: elem(t), ptr: () => 'new __C.P(' + o.c + ', ' + i.c + ')' };
      if (t.startsWith('list<')) return { get: '__C.lget(' + o.c + ', ' + i.c + ')', set: x => '__C.lset(' + o.c + ', ' + i.c + ', ' + x + ')', t: elem(t), ptr: () => 'new __C.P(' + o.c + ', ' + i.c + ')' };
      if (t === 'auto') return { get: o.c + '[' + i.c + ']', set: x => '(' + o.c + '[' + i.c + '] = ' + x + ')', t: 'auto', ptr: () => 'new __C.P(' + o.c + ', ' + i.c + ')' };
      this.err('No se puede usar [ ] con un ' + this.bonito(t), l);
    }

    ex(e, op) {
      op = op || {};
      const l = e.l;
      switch (e.k) {
        case 'num': return { c: String(e.v), t: e.nt === 'float' ? 'double' : e.nt };
        case 'chr': return { c: String(e.v), t: 'char' };
        case 'str': return { c: J(e.v), t: this.L === 'cs' ? 'string' : 'cstr' };
        case 'bool': {
          if (this.L === 'c' && this.inc.indexOf('stdbool.h') < 0) this.err('Para usar true y false en C falta #include <stdbool.h>', l);
          return { c: String(e.v), t: 'bool' };
        }
        case 'null': return { c: 'null', t: 'null' };
        case 'paren': return this.ex(e.e, op);
        case 'coma': {
          const xs = e.es.map(x => this.ex(x, op));
          return { c: '(' + xs.map(x => x.c).join(', ') + ')', t: xs[xs.length - 1].t };
        }
        case 'this':
          if (!this.clase || this.estatico) this.err('this solo se puede usar dentro de un método de una clase', l);
          return { c: 'this', t: this.L === 'cpp' ? 'this:' + this.clase.nombre : this.clase.nombre };
        case 'base':
          return { c: 'super', t: 'base:' + (this.clase ? this.clase.base : '') };
        case 'id': return this.exId(e);
        case 'interp': return { c: '(' + e.partes.map(p => (typeof p === 'string' ? J(p) : this.aTexto(this.ex(p.e), p.fmt, p.ancho))).join(' + ') + ')', t: 'string' };
        case 'asig': return this.asig(e);
        case 'cond': {
          const c = this.cond(e.c);
          const a = this.ex(e.a);
          const b = this.ex(e.b);
          let t = a.t === b.t ? a.t : NUM.has(a.t) && NUM.has(b.t) ? (a.t === 'double' || b.t === 'double' ? 'double' : 'int') : a.t === 'null' ? b.t : b.t === 'null' ? a.t : (a.t === 'cstr' && b.t === 'string') || (b.t === 'cstr' && a.t === 'string') ? 'string' : a.t;
          return { c: '(' + c + ' ? ' + (t === 'string' && a.t !== 'string' ? this.convX(a, 'string', e.a).c : a.c) + ' : ' + (t === 'string' && b.t !== 'string' ? this.convX(b, 'string', e.b).c : b.c) + ')', t };
        }
        case 'un': return this.unario(e);
        case 'post': {
          const lv = this.lval(e.e);
          if (!NUM.has(lv.t) && !lv.t.startsWith('ptr<') && lv.t !== 'auto') this.err(e.o + ' solo funciona con números', l);
          const t = this.tmp();
          this.hoist.add(t);
          const nuevo = lv.t.startsWith('ptr<') ? '__C.padd(' + t + ', ' + (e.o === '++' ? 1 : -1) + ')' : this.envolver(t + (e.o === '++' ? ' + 1' : ' - 1'), lv.t);
          return { c: '((' + t + ' = ' + lv.get + '), ' + lv.set(nuevo) + ', ' + t + ')', t: lv.t };
        }
        case 'bin': return this.binario(e);
        case 'call': return this.llamada(e, op);
        case 'idx': {
          const lv = this.lvIdx(e);
          return { c: lv.get, t: lv.t };
        }
        case 'mem': {
          const r = this.miembro(e);
          return { c: r.c, t: r.t };
        }
        case 'cast': return this.cast(e);
        case 'sizeof': {
          if (e.t) return { c: String(this.tamano(this.norm(e.t))), t: 'int' };
          if (e.e.k === 'id') {
            const v = this.busca(e.e.n) || this.globales[e.e.n];
            if (v && v.t.startsWith('arr<')) return { c: v.js + '.length * ' + this.tamano(elem(v.t)), t: 'int' };
          }
          const x = this.ex(e.e);
          if (x.t.startsWith('arr<')) return { c: x.c + '.length * ' + this.tamano(elem(x.t)), t: 'int' };
          return { c: String(this.tamano(x.t)), t: 'int' };
        }
        case 'new': return this.nuevo(e, op);
        case 'newArr': return this.nuevoArr(e, op);
        case 'construye': {
          const t = this.norm(e.t);
          if (e.t.n === 'vector' || /^(map|set|pair|vector)/.test(t)) return this.lista({ k: 'lista', items: e.args, l }, t);
          return { c: this.construir(t, e.args, l), t };
        }
        case 'lista':
          if (op.esperado) return this.lista(e, op.esperado);
          this.err('No sé qué tipo tiene esta lista { }', l);
          break;
        case 'lambda': return this.lambda(e, op.esperado);
        case 'anonimo': return { c: '({ __anon: true, ' + e.props.map(([n, v]) => J(n) + ': ' + this.ex(v).c).join(', ') + ' })', t: 'object' };
        case 'is': {
          const x = this.ex(e.e);
          const t = this.norm(e.t);
          if (e.nombre) {
            this.decl(e.nombre, { js: this.jsVar(e.nombre), t }, l);
            this.hoist.add(this.jsVar(e.nombre));
            return { c: '((' + this.jsVar(e.nombre) + ' = ' + x.c + '), ' + this.esTipo(this.jsVar(e.nombre), t) + ')', t: 'bool' };
          }
          return { c: this.esTipo(x.c, t), t: 'bool' };
        }
        case 'as': {
          const x = this.ex(e.e);
          const t = this.norm(e.t);
          const v = this.tmp();
          this.hoist.add(v);
          return { c: '((' + v + ' = ' + x.c + '), ' + this.esTipo(v, t) + ' ? ' + v + ' : null)', t };
        }
        case 'typeof': return { c: J(this.norm(e.t)), t: 'string' };
        case 'default': return { c: this.def(this.norm(e.t)), t: this.norm(e.t) };
        case 'outdecl': this.err('out solo se usa dentro de una llamada', l);
      }
      this.err('No entiendo esta expresión', l);
    }
    esTipo(v, t) {
      if (t === 'int' || t === 'double' || t === 'long') return 'typeof ' + v + ' === "number"';
      if (t === 'string') return 'typeof ' + v + ' === "string"';
      if (t === 'bool') return 'typeof ' + v + ' === "boolean"';
      if (this.clasDe(t)) return v + ' instanceof C_' + t;
      if (t.startsWith('exc:')) return v + ' instanceof __C.X.' + t.slice(4);
      return v + ' != null';
    }
    envolver(c, t) {
      if (t === 'int') return '(' + c + ') | 0';
      if (t === 'char' && this.L !== 'cs') return '((' + c + ') << 24 >> 24)';
      if (t === 'char') return '((' + c + ') & 65535)';
      return c;
    }
    exId(e) {
      const l = e.l;
      const v = this.busca(e.n);
      if (v) {
        if (v.getter) return { c: v.getter, t: v.t };
        if (v.ref) return { c: v.js + '.a[' + v.js + '.i]', t: v.t };
        if (v.caja) return { c: v.js + '[0]', t: v.t };
        if (v.t === 'func' || v.t.startsWith('func<')) return { c: v.js, t: v.t };
        return { c: v.js, t: v.t };
      }
      const f = this.miembroImplicito(e.n, l);
      if (f) return { c: f.get, t: f.t };
      const g = this.globales[e.n];
      if (g) return { c: g.js, t: g.t };
      if (this.constEnum[e.n]) return { c: String(this.constEnum[e.n].v), t: this.constEnum[e.n].t };
      if (this.L === 'cpp') {
        if (e.n === 'cout' || e.n === 'cerr') {
          if (this.inc.indexOf('iostream') < 0) this.err('Para usar ' + e.n + ' falta #include <iostream>', l);
          return { c: '__C.' + e.n, t: 'ostream' };
        }
        if (e.n === 'cin') {
          if (this.inc.indexOf('iostream') < 0) this.err('Para usar cin falta #include <iostream>', l);
          return { c: '__C.cin', t: 'istream' };
        }
        if (e.n === 'endl') return { c: '__C.endl', t: 'manip' };
        if (['fixed', 'scientific', 'boolalpha', 'noboolalpha', 'left', 'right', 'defaultfloat'].indexOf(e.n) >= 0) return { c: '__C.manip.' + e.n, t: 'manip' };
        if (e.n === 'string::npos' || e.n === 'npos') return { c: '-1', t: 'int' };
        if (/^ios(_base)?::/.test(e.n)) return { c: J(e.n), t: 'iosmode' };
        if (/^numeric_limits::/.test(e.n)) return { c: e.n.endsWith('max') ? '2147483647' : '-2147483648', t: 'int' };
        if (e.n === 'INT_MAX') return { c: '2147483647', t: 'int' };
        if (e.n === 'INT_MIN') return { c: '-2147483648', t: 'int' };
        if (e.n === 'M_PI') return { c: 'Math.PI', t: 'double' };
      }
      if (this.L === 'c') {
        if (e.n === 'stdout') return { c: '__C.STDOUT', t: 'ptr<FILE>' };
        if (e.n === 'stderr') return { c: '__C.STDERR', t: 'ptr<FILE>' };
        if (e.n === 'stdin') return { c: '__C.STDIN', t: 'ptr<FILE>' };
        if (e.n === 'EOF') return { c: '-1', t: 'int' };
        if (e.n === 'INT_MAX') return { c: '2147483647', t: 'int' };
        if (e.n === 'INT_MIN') return { c: '-2147483648', t: 'int' };
        if (e.n === 'RAND_MAX') return { c: '32767', t: 'int' };
        if (e.n === 'M_PI') return { c: 'Math.PI', t: 'double' };
      }
      if (this.L !== 'cs' && e.n.indexOf('::') > 0) {
        const [a, b] = e.n.split('::');
        if (this.enums[a]) {
          const x = this.enums[a].vals.find(z => z[0] === b);
          if (!x) this.err(a + ' no tiene el valor ' + b, l);
          return { c: String(x[1]), t: 'enum:' + a };
        }
        const k = this.clases[a];
        if (k) {
          const c = this.campo(k, b);
          if (c && c.est) return { c: 'C_' + c.clase.nombre + '.' + c.js, t: c.t };
        }
      }
      if (this.funcs[e.n]) {
        const s = this.funcs[e.n][0];
        return { c: s.js, t: 'func<' + s.ps.map(p => p.t).concat([s.ret]).join(',') + '>' };
      }
      if (this.clases[e.n] || this.enums[e.n]) return { c: 'C_' + e.n, t: 'tipo:' + e.n };
      if (this.L === 'cs') {
        const est = ['Console', 'Math', 'String', 'string', 'int', 'double', 'char', 'bool', 'long', 'Convert', 'File', 'Directory', 'Path', 'Environment', 'Array', 'Enumerable', 'Results', 'WebApplication', 'decimal', 'float', 'object', 'DateTime', 'Guid', 'Char', 'Int32', 'Double', 'Boolean', 'JsonSerializer', 'Task'];
        if (est.indexOf(e.n) >= 0) return { c: '__C', t: 'static:' + e.n };
      }
      this.err(this.noExiste(e.n), l);
    }
    asig(e) {
      const l = e.l;
      const lv = this.lval(e.a);
      if (e.o === '=') {
        if (lv.t === 'string' && this.L === 'cpp' && e.b.k === 'chr') return { c: lv.set('String.fromCharCode(' + e.b.v + ')'), t: lv.t };
        const v = this.conv(e.b, lv.t === 'auto' ? 'auto' : lv.t, true);
        return { c: lv.set(v.c), t: lv.t };
      }
      if (e.o === '??=') return { c: lv.set('(' + lv.get + ' ?? ' + this.conv(e.b, lv.t).c + ')'), t: lv.t };
      const op = e.o.slice(0, -1);
      const r = this.binOp(op, { c: lv.get, t: lv.t }, this.ex(e.b), l, e.a, e.b);
      let c = r.c;
      if (ENT.has(lv.t) && r.t === 'double') c = 'Math.trunc(' + c + ')';
      if (lv.t === 'int') c = '(' + c + ') | 0';
      if (lv.t === 'string' && r.t !== 'string') c = this.convX(r, 'string', e).c;
      if (lv.t.startsWith('ptr<') && (op === '+' || op === '-')) c = r.c;
      return { c: lv.set(c), t: lv.t };
    }
    unario(e) {
      const l = e.l;
      switch (e.o) {
        case '!': {
          const x = this.ex(e.e);
          if (this.L === 'cs' && x.t !== 'bool' && x.t !== 'auto') this.err('! solo funciona con bool', l);
          return { c: '!' + this.par(x.c), t: this.L === 'c' ? 'int' : 'bool' };
        }
        case '-': {
          const x = this.ex(e.e);
          if (!NUM.has(x.t) && x.t !== 'auto') this.err('- solo funciona con números', l);
          return { c: '(-' + this.par(x.c) + ')', t: x.t === 'char' || x.t === 'bool' ? 'int' : x.t };
        }
        case '+': return this.ex(e.e);
        case '~': {
          const x = this.ex(e.e);
          return { c: '(~' + this.par(x.c) + ')', t: 'int' };
        }
        case '++':
        case '--': {
          const lv = this.lval(e.e);
          if (!NUM.has(lv.t) && !lv.t.startsWith('ptr<') && lv.t !== 'auto') this.err(e.o + ' solo funciona con números', l);
          const nuevo = lv.t.startsWith('ptr<') ? '__C.padd(' + lv.get + ', ' + (e.o === '++' ? 1 : -1) + ')' : this.envolver(lv.get + (e.o === '++' ? ' + 1' : ' - 1'), lv.t);
          return { c: lv.set(nuevo), t: lv.t };
        }
        case '*': {
          const lv = this.lval(e);
          return { c: lv.get, t: lv.t };
        }
        case '&': {
          if (this.L === 'cs') this.err('C# no usa & para direcciones. Usa ref', l);
          if (e.e.k === 'id' && this.funcs[e.e.n] && !this.busca(e.e.n)) return this.ex(e.e);
          const lv = this.lval(e.e);
          if (lv.t.startsWith('arr<')) return { c: 'new __C.P(' + lv.get + ', 0)', t: 'ptr<' + lv.t + '>' };
          return { c: lv.ptr(), t: 'ptr<' + lv.t + '>' };
        }
      }
    }
    par(c) { return /^[\w.$\[\]]+$/.test(c) ? c : '(' + c + ')'; }
    binario(e) {
      const l = e.l;
      if (e.o === '<<' || e.o === '>>') {
        const a = this.ex(e.a);
        if (/^(ostream|ofstream|fstream|sstream)$/.test(a.t) && e.o === '<<') return this.salidaFlujo(a, e.b, l);
        if (/^(istream|ifstream|fstream|sstream)$/.test(a.t) && e.o === '>>') {
          const lv = this.lval(e.b);
          const k = lv.t === 'int' || lv.t === 'long' ? 'i' : lv.t === 'double' ? 'd' : lv.t === 'char' ? 'c' : 's';
          if (lv.t === 'arr<char>') return { c: '__C.leeEn(' + a.c + ', "s", __v => __C.strcpy(' + lv.get + ', __v))', t: a.t };
          return { c: '__C.leeEn(' + a.c + ', ' + J(k) + ', __v => ' + lv.set('__v') + ')', t: a.t };
        }
        if (a.t === 'ostream' || a.t === 'istream') this.err('cout usa << y cin usa >>', l);
        return this.binOp(e.o, a, this.ex(e.b), l, e.a, e.b);
      }
      if (e.o === '&&' || e.o === '||') {
        const a = this.cond(e.a);
        const b = this.cond(e.b);
        if (this.L === 'c') return { c: '(' + this.par(a) + ' ' + e.o + ' ' + this.par(b) + ' ? 1 : 0)', t: 'int' };
        return { c: '(' + this.bool(a) + ' ' + e.o + ' ' + this.bool(b) + ')', t: 'bool' };
      }
      if (e.o === '??') {
        const a = this.ex(e.a);
        const b = this.ex(e.b);
        return { c: '(' + a.c + ' ?? ' + b.c + ')', t: a.t === 'null' ? b.t : a.t };
      }
      return this.binOp(e.o, this.ex(e.a), this.ex(e.b), l, e.a, e.b);
    }
    bool(c) { return this.L === 'cs' ? this.par(c) : '!!' + this.par(c); }
    salidaFlujo(s, e, l) {
      const x = this.ex(e);
      let k;
      if (x.t === 'manip') {
        if (x.c === '__C.endl') return { c: '__C.esc(' + s.c + ', __C.endl, "m")', t: s.t };
        return { c: '__C.esc(' + s.c + ', ' + x.c + ', "m")', t: s.t };
      }
      if (x.t === 'int' || x.t === 'long' || x.t.startsWith('enum:')) k = 'i';
      else if (x.t === 'double') k = 'd';
      else if (x.t === 'char') k = 'c';
      else if (x.t === 'bool') k = 'b';
      else if (x.t === 'string') k = 's';
      else if (x.t === 'cstr' || x.t === 'arr<char>' || x.t === 'ptr<char>') k = 'cs';
      else if (x.t.startsWith('ptr<') || x.t.startsWith('arr<') || x.t === 'null') k = 'p';
      else if (x.t === 'path') return { c: '__C.esc(' + s.c + ', ' + x.c + '.toString(), "s")', t: s.t };
      else if (x.t === 'void') this.err('Esa función no regresa nada (void): no se puede imprimir', l);
      else if (this.clasDe(x.t)) this.err('cout no sabe imprimir un objeto ' + x.t + '. Imprime sus atributos, por ejemplo obj.nombre', l);
      else if (/^(vector|map|set)/.test(x.t)) this.err('cout no puede imprimir un ' + gen1(x.t)[0] + ' completo. Recórrelo con un for', l);
      else k = 's';
      return { c: '__C.esc(' + s.c + ', ' + x.c + ', ' + J(k) + ')', t: s.t };
    }
    binOp(o, a, b, l, ea, eb) {
      const ta = a.t;
      const tb = b.t;
      if (o === '+' && (ta === 'string' || tb === 'string' || (this.L === 'cs' && (ta === 'object' || tb === 'object') && (ta === 'string' || tb === 'string')))) {
        if (this.L === 'cpp' && ta !== 'string' && tb !== 'string') this.err('No se pueden sumar dos textos entre comillas. Usa string("...") + "..."', l);
        if (this.L === 'cpp' && (NUM.has(ta) && ta !== 'char' || NUM.has(tb) && tb !== 'char')) this.err('En C++ no se puede sumar un número a un string. Usa to_string(numero)', l);
        return { c: '(' + this.aTexto(a) + ' + ' + this.aTexto(b) + ')', t: 'string' };
      }
      if (o === '+' && this.L === 'cs' && (ta === 'string' || tb === 'string')) return { c: '(' + this.aTexto(a) + ' + ' + this.aTexto(b) + ')', t: 'string' };
      if (o === '+' && ta === 'cstr' && tb === 'cstr') this.err(this.L === 'c' ? 'En C no se pueden unir textos con +. Usa strcat o printf' : 'No se pueden sumar dos textos entre comillas. Usa string("...") + "..."', l);
      if (o === '+' && (ta === 'cstr' || tb === 'cstr') && this.L === 'cpp' && (ta === 'string' || tb === 'string')) return { c: '(' + this.aTexto(a) + ' + ' + this.aTexto(b) + ')', t: 'string' };
      if ((ta.startsWith('ptr<') || ta.startsWith('arr<')) && (o === '+' || o === '-') && NUM.has(tb)) {
        const p = ta.startsWith('arr<') ? 'new __C.P(' + a.c + ', 0)' : a.c;
        return { c: '__C.padd(' + p + ', ' + (o === '-' ? '-' : '') + this.par(b.c) + ')', t: 'ptr<' + elem(ta) + '>' };
      }
      if (ta.startsWith('ptr<') && tb.startsWith('ptr<') && o === '-') return { c: '(' + a.c + '.i - ' + b.c + '.i)', t: 'int' };
      if ((o === '==' || o === '!=') && (ta.startsWith('ptr<') || tb.startsWith('ptr<') || ta === 'null' || tb === 'null' || ta === 'mapit' || tb === 'mapit')) {
        if (ta === 'mapit' || tb === 'mapit') return { c: '(' + a.c + (o === '==' ? ' === ' : ' !== ') + b.c + ')', t: 'bool' };
        if ((ta === 'null' || tb === 'null')) return { c: '(' + a.c + (o === '==' ? ' == ' : ' != ') + b.c + ')', t: this.L === 'c' ? 'int' : 'bool' };
        const r = '__C.peq(' + a.c + ', ' + b.c + ')';
        return { c: o === '==' ? r : '!' + r, t: this.L === 'c' ? 'int' : 'bool' };
      }
      if (['<', '>', '<=', '>='].indexOf(o) >= 0 && ta.startsWith('ptr<') && tb.startsWith('ptr<')) return { c: '(' + a.c + '.i ' + o + ' ' + b.c + '.i)', t: 'bool' };
      if (['==', '!=', '<', '>', '<=', '>='].indexOf(o) >= 0) {
        const tcmp = this.L === 'c' ? 'int' : 'bool';
        if (ta === 'string' && tb === 'string' || (ta === 'string' && tb === 'cstr') || (ta === 'cstr' && tb === 'string')) {
          if (this.L === 'cs' && ['<', '>', '<=', '>='].indexOf(o) >= 0) this.err('En C# los strings no se comparan con ' + o + '. Usa string.Compare(a, b) o a.CompareTo(b)', l);
          return { c: '(' + this.aTexto(a) + ' ' + (o === '==' ? '===' : o === '!=' ? '!==' : o) + ' ' + this.aTexto(b) + ')', t: tcmp };
        }
        if ((ta === 'arr<char>' || ta === 'cstr' || ta === 'ptr<char>') && (tb === 'cstr' || tb === 'arr<char>' || tb === 'ptr<char>') && (o === '==' || o === '!=')) this.err('En C los textos no se comparan con ' + o + ' (compara direcciones). Usa strcmp(a, b) == 0', l);
        if (this.L === 'cs' && ((ta === 'string') !== (tb === 'string')) && ta !== 'null' && tb !== 'null' && ta !== 'object' && tb !== 'object' && ta !== 'auto' && tb !== 'auto') this.err('No se puede comparar ' + this.bonito(ta) + ' con ' + this.bonito(tb), l);
        if (this.L === 'cpp' && ((ta === 'string' && NUM.has(tb)) || (tb === 'string' && NUM.has(ta)))) this.err('No se puede comparar un string con un número' + (ta === 'char' || tb === 'char' ? '. Para una letra usa comillas dobles "a" o compara s[0] == \'a\'' : ''), l);
        if (this.clasDe(ta) && this.L === 'cpp' && (o !== '==' && o !== '!=' || true) && this.clasDe(tb)) this.err('Cobalto no sabe comparar objetos ' + ta + ' con ' + o + '. Compara sus atributos', l);
        const jo = o === '==' ? '===' : o === '!=' ? '!==' : o;
        if ((ta === 'bool' && NUM.has(tb) && tb !== 'bool') || (tb === 'bool' && NUM.has(ta) && ta !== 'bool')) return { c: '(+' + this.par(a.c) + ' ' + jo + ' +' + this.par(b.c) + ')', t: tcmp };
        if (ta === 'null' || tb === 'null') return { c: '(' + a.c + ' ' + (o === '==' ? '==' : '!=') + ' ' + b.c + ')', t: tcmp };
        if (this.L === 'cs' && this.clasDe(ta) && this.clasDe(ta).d.primario && (o === '==' || o === '!=')) return { c: (o === '!=' ? '!' : '') + a.c + '.m_Equals_1(' + b.c + ')', t: 'bool' };
        return { c: '(' + this.par(a.c) + ' ' + jo + ' ' + this.par(b.c) + (this.L === 'c' ? ' ? 1 : 0' : '') + ')', t: tcmp };
      }
      const okNum = t => NUM.has(t) || t.startsWith('enum:') || t === 'auto';
      if (!okNum(ta) || !okNum(tb)) {
        if (this.clasDe(ta)) this.err('Cobalto no sabe usar ' + o + ' con objetos ' + ta, l);
        if ((ta === 'string' || tb === 'string') && o !== '+') this.err('No se puede usar ' + o + ' con textos', l);
        if (ta === 'cstr' || tb === 'cstr') this.err(this.L === 'c' ? 'En C no se pueden unir textos con ' + o + '. Usa strcat o sprintf' : 'No se puede usar ' + o + ' con ese texto. Usa string', l);
        this.err('No se puede usar ' + o + ' con ' + this.bonito(ta) + ' y ' + this.bonito(tb), l);
      }
      if (this.L === 'cs' && (ta === 'bool' || tb === 'bool') && ['+', '-', '*', '/', '%'].indexOf(o) >= 0) this.err('No se puede usar ' + o + ' con bool', l);
      const dbl = ta === 'double' || tb === 'double';
      const lng = ta === 'long' || tb === 'long';
      const t = dbl ? 'double' : lng ? 'long' : ta === 'auto' || tb === 'auto' ? 'auto' : 'int';
      const A = this.par(a.c);
      const B = this.par(b.c);
      switch (o) {
        case '+': case '-':
          return { c: t === 'int' ? '((' + A + ' ' + o + ' ' + B + ') | 0)' : '(' + A + ' ' + o + ' ' + B + ')', t };
        case '*':
          return { c: t === 'int' ? 'Math.imul(' + a.c + ', ' + b.c + ')' : '(' + A + ' * ' + B + ')', t };
        case '/':
          if (t === 'double' || t === 'auto') return { c: '(' + A + ' / ' + B + ')', t };
          return { c: (t === 'long' ? '__C.ldiv(' : '__C.idiv(') + a.c + ', ' + b.c + ')', t };
        case '%':
          if (dbl) {
            if (this.L !== 'cs') this.err('% solo funciona con enteros. Para decimales usa fmod(a, b)', l);
            return { c: '(' + A + ' % ' + B + ')', t };
          }
          return { c: '__C.imod(' + a.c + ', ' + b.c + ')', t };
        case '&': case '|': case '^': case '<<': case '>>':
          if (dbl) this.err(o + ' solo funciona con enteros', l);
          if ((o === '&' || o === '|') && ta === 'bool' && tb === 'bool') return { c: '!!(' + A + ' ' + o + ' ' + B + ')', t: 'bool' };
          return { c: '(' + A + ' ' + o + ' ' + B + ')', t: 'int' };
      }
      this.err('Operador desconocido ' + o, l);
    }
    aTexto(x, fmt, ancho) {
      if (this.L === 'cs') {
        if (fmt || ancho) return '__C.fmt(' + x.c + ', ' + J(x.t) + ', ' + J(fmt || null) + ', ' + (ancho || 0) + ')';
        if (x.t === 'string') return '(' + x.c + ' ?? "")';
        return '__C.cs(' + x.c + ', ' + J(x.t) + ')';
      }
      if (x.t === 'string') return x.c;
      if (x.t === 'cstr' || x.t === 'arr<char>' || x.t === 'ptr<char>') return x.t === 'cstr' ? x.c : '__C.cstr(' + x.c + ')';
      if (x.t === 'char') return 'String.fromCharCode(' + x.c + ')';
      return 'String(' + x.c + ')';
    }
    cast(e) {
      const t = this.norm(e.t);
      const x = this.ex(e.e);
      if (t === x.t) return x;
      if (t === 'int' || t === 'long') {
        if (x.t === 'double') return { c: (t === 'int' ? '(Math.trunc(' + x.c + ') | 0)' : 'Math.trunc(' + x.c + ')'), t };
        if (NUM.has(x.t) || x.t.startsWith('enum:') || x.t === 'auto' || x.t === 'object') return { c: x.t === 'bool' ? '(+' + x.c + ')' : x.c, t };
        if (this.L === 'cs' && x.t === 'string') this.err('No se puede convertir un string a int con (int). Usa int.Parse(texto)', e.l);
      }
      if (t === 'double' && (NUM.has(x.t) || x.t === 'auto' || x.t === 'object')) return { c: '(+' + this.par(x.c) + ')', t };
      if (t === 'char' && NUM.has(x.t)) return { c: this.envolver(x.t === 'double' ? 'Math.trunc(' + x.c + ')' : x.c, 'char'), t };
      if (t === 'bool' && NUM.has(x.t)) return { c: '(' + x.c + ' !== 0)', t };
      if (t.startsWith('enum:') && NUM.has(x.t)) return { c: x.c, t };
      if (t.startsWith('ptr<') && (x.t === 'malloc')) return { c: x.c, t: 'malloc' };
      if (t.startsWith('ptr<') && (x.t.startsWith('ptr<') || x.t === 'null')) return { c: x.c, t };
      if (this.clasDe(t) && (this.clasDe(x.t) || x.t === 'object')) {
        const v = this.tmp();
        this.hoist.add(v);
        return { c: '((' + v + ' = ' + x.c + ') instanceof C_' + t + ' ? ' + v + ' : (() => { throw __C.lanza("InvalidCastException", "Unable to cast object of type \'" + ' + v + '.constructor.__nombre + "\' to type \'' + t + '\'."); })())', t };
      }
      if (t === 'string' && this.L === 'cs') return { c: x.c, t };
      if (t === 'string' && this.L === 'cpp' && (x.t === 'cstr' || x.t === 'ptr<char>' || x.t === 'arr<char>')) return { c: this.aTexto(x), t };
      if (t === 'string' && this.L === 'cpp' && x.t === 'char' && e.funcional) this.err('string(c) no funciona con un char. Usa string(1, c)', e.l);
      return this.convX(x, t, e.e);
    }
    argsCall(s, args, l) {
      const r = [];
      args.forEach((a, i) => {
        const p = s.ps[Math.min(i, s.ps.length - 1)];
        if (p.modo === 'params' && !(args.length === s.ps.length && this.compat(p.t, this.tipoDe(a)) >= 1.5)) {
          if (i === s.ps.length - 1) r.push('[' + args.slice(i).map(x => this.conv(x, elem(p.t)).c).join(', ') + ']');
          return;
        }
        if (p.modo === 'ref' || p.modo === 'out') {
          if (this.L === 'cs' && !a.modo && a.k !== 'outdecl') this.err('El parámetro ' + p.nombre + ' es ' + p.modo + ': escribe ' + p.modo + ' antes del valor', l);
          if (a.k === 'outdecl') {
            const t = a.t.n === 'var' ? p.t : this.norm(a.t);
            this.decl(a.nombre, { js: this.jsVar(a.nombre), t, caja: true, redecl: true }, l);
            this.hoist.add(this.jsVar(a.nombre));
            r.push('new __C.P((' + this.jsVar(a.nombre) + ' = [' + this.def(t) + ']), 0)');
            return;
          }
          if (!this.esLv(a)) this.err('Al parámetro ' + p.nombre + ' (por referencia) hay que pasarle una variable', l);
          const lv = this.lval(a);
          if (!this.compat(p.t, lv.t)) this.err('El valor ' + (i + 1) + ' debe ser ' + this.bonito(p.t), l);
          r.push(lv.ptr());
          return;
        }
        if (a.modo) this.err('El parámetro ' + p.nombre + ' no es ' + a.modo, l);
        r.push(this.conv(a, p.t, true).c);
      });
      return r;
    }
    llamada(e, op) {
      const l = e.l;
      const f = e.f;
      if (f.k === 'mem') return this.metodo(f, e.args, l, op);
      if (f.k === 'id') {
        const v = this.busca(f.n);
        if (v && (v.t.startsWith('func') || v.t === 'auto')) {
          const [, a] = gen1(v.t);
          const ret = a.length ? a[a.length - 1] : 'auto';
          return { c: (v.ref ? v.js + '.a[' + v.js + '.i]' : v.caja ? v.js + '[0]' : v.js) + '(' + e.args.map((x, i) => this.conv(x, a[i] || 'auto').c).join(', ') + ')', t: ret };
        }
        if (v) this.err('«' + f.n + '» es una variable, no una función', l);
        if (this.clase) {
          const ms = this.metodos(this.clase, f.n);
          if (ms.length) {
            const m = this.elegir(ms, e.args, f.n, l);
            if (!m.est && this.estatico) this.err(f.n + ' es un método del objeto: no se puede llamar desde un método static', l);
            return { c: (m.est ? 'C_' + m.clase.nombre : 'this') + '.' + m.js + '(' + this.argsCall(m, e.args, l).join(', ') + ')', t: m.ret };
          }
        }
        if (this.funcs[f.n]) {
          const s = this.elegir(this.funcs[f.n], e.args, f.n, l);
          return { c: s.js + '(' + this.argsCall(s, e.args, l).join(', ') + ')', t: s.ret };
        }
        const k = this.clases[f.n];
        if (k && this.L === 'cpp') return { c: this.nuevoObj(k, e.args, l), t: f.n };
        if (this.L !== 'cs') return this.builtin(f.n, e.args, l, f);
        if (this.clases[f.n]) this.err('Para crear un objeto usa new ' + f.n + '(...)', l);
        this.err('La función «' + f.n + '» no existe', l);
      }
      const x = this.ex(f);
      if (x.t.startsWith('func')) {
        const [, a] = gen1(x.t);
        return { c: x.c + '(' + e.args.map((y, i) => this.conv(y, a[i] || 'auto').c).join(', ') + ')', t: a[a.length - 1] || 'auto' };
      }
      this.err('Eso no se puede llamar como función', l);
    }
    A(args, ts) { return args.slice(0, ts.length).map((a, i) => this.conv(a, ts[i] || 'auto').c); }
    pide(n, args, min, max, l) {
      if (args.length < min || args.length > (max === undefined ? min : max)) this.err(n + ' necesita ' + (min === max || max === undefined ? min : min + ' a ' + max) + ' valor' + (min === 1 && (max === undefined || max === 1) ? '' : 'es') + ' pero le diste ' + args.length, l);
    }
    incluye(h, n, l) {
      if (this.inc.indexOf(h) < 0 && !(h === 'string' && this.inc.indexOf('iostream') >= 0) && !(h === 'cmath' && this.inc.indexOf('math.h') >= 0) && !(h === 'algorithm' && false)) this.err('Para usar ' + n + ' falta #include <' + h + '>', l);
    }
    builtin(n, args, l, f) {
      const L = this.L;
      const A = (...ts) => this.A(args, ts);
      const ptrs = () => args.map(a => {
        const x = this.ex(a);
        if (x.t === 'arr<char>') return 'new __C.P(' + x.c + ', 0)';
        return x.c;
      });
      const fmtArgs = desde => '[' + args.slice(desde).map(a => {
        const x = this.ex(a);
        if (x.t === 'string' && L === 'cpp') return x.c;
        if (x.t === 'void') this.err('Esa función no regresa nada', l);
        if (this.clasDe(x.t)) this.err('printf no sabe imprimir un objeto ' + x.t, l);
        return x.c;
      }).join(', ') + ']';
      const strArg = i => {
        const x = this.ex(args[i]);
        if (x.t === 'string' && L === 'c') return x.c;
        return x.c;
      };
      const math1 = fn => {
        this.pide(n, args, 1);
        return { c: fn + '(' + A('double')[0] + ')', t: 'double' };
      };
      switch (n) {
        case 'printf': {
          if (L === 'c') this.incluye('stdio.h', n, l);
          if (!args.length) this.pide(n, args, 1, 99, l);
          const f0 = args[0];
          if (f0.k === 'str') this.revisaFormato(f0.v, args.slice(1), l);
          return { c: '__C.printf(' + strArg(0) + ', ' + fmtArgs(1) + ')', t: 'int' };
        }
        case 'puts': return { c: '__C.printf("%s\\n", [' + strArg(0) + '])', t: 'int' };
        case 'putchar': return { c: '__C.printf("%c", [' + A('int')[0] + '])', t: 'int' };
        case 'getchar': return { c: '__C.getchar()', t: 'int' };
        case 'sprintf': return { c: '__C.sprintfEn(' + ptrs()[0] + ', ' + strArg(1) + ', ' + fmtArgs(2) + ')', t: 'int' };
        case 'snprintf': return { c: '__C.sprintfEn(' + ptrs()[0] + ', ' + strArg(2) + ', ' + fmtArgs(3) + ')', t: 'int' };
        case 'scanf': {
          args.slice(1).forEach(a => {
            const x = this.ex(a);
            if (!x.t.startsWith('ptr<') && x.t !== 'arr<char>') this.err('A scanf hay que pasarle la dirección de la variable: &' + (a.k === 'id' ? a.n : 'variable'), l);
          });
          return { c: '__C.scanf(' + strArg(0) + ', [' + ptrs().slice(1).join(', ') + '])', t: 'int' };
        }
        case 'sscanf': return { c: '__C.sscanf(' + strArg(0) + ', ' + strArg(1) + ', [' + ptrs().slice(2).join(', ') + '])', t: 'int' };
        case 'fopen': this.incluye('stdio.h', n, l); return { c: '__C.fopen(' + strArg(0) + ', ' + strArg(1) + ')', t: 'ptr<FILE>' };
        case 'fprintf': return { c: '__C.fprintf(' + this.ex(args[0]).c + ', ' + strArg(1) + ', ' + fmtArgs(2) + ')', t: 'int' };
        case 'fputs': return { c: '__C.fputs(' + strArg(0) + ', ' + this.ex(args[1]).c + ')', t: 'int' };
        case 'fputc': case 'putc': return { c: '__C.fputc(' + A('int')[0] + ', ' + this.ex(args[1]).c + ')', t: 'int' };
        case 'fgets': return { c: '__C.fgets(' + ptrs()[0] + ', ' + this.ex(args[1]).c + ', ' + this.ex(args[2]).c + ')', t: 'ptr<char>' };
        case 'fgetc': case 'getc': return { c: '__C.fgetc(' + this.ex(args[0]).c + ')', t: 'int' };
        case 'fscanf': return { c: '__C.fscanf(' + this.ex(args[0]).c + ', ' + strArg(1) + ', [' + ptrs().slice(2).join(', ') + '])', t: 'int' };
        case 'feof': return { c: '__C.feof(' + this.ex(args[0]).c + ')', t: 'int' };
        case 'fclose': return { c: '__C.fclose(' + this.ex(args[0]).c + ')', t: 'int' };
        case 'remove': return { c: '__C.remove(' + strArg(0) + ')', t: 'int' };
        case 'rename': return { c: '__C.rename(' + strArg(0) + ', ' + strArg(1) + ')', t: 'int' };
        case 'mkdir': return { c: '__C.mkdir(' + strArg(0) + ')', t: 'int' };
        case 'opendir': return { c: '__C.opendir(' + strArg(0) + ')', t: 'ptr<DIR>' };
        case 'readdir': return { c: '__C.readdir(' + this.ex(args[0]).c + ')', t: 'ptr<dirent>' };
        case 'closedir': return { c: '__C.closedir()', t: 'int' };
        case 'strlen': this.incluye(L === 'c' ? 'string.h' : 'cstring', n, l); return { c: '__C.strlen(' + strArg(0) + ')', t: 'int' };
        case 'strcpy': return { c: '__C.strcpy(' + ptrs()[0] + ', ' + strArg(1) + ')', t: 'ptr<char>' };
        case 'strncpy': return { c: '__C.strncpy(' + ptrs()[0] + ', ' + strArg(1) + ', ' + A('ptr', 'ptr', 'int')[2] + ')', t: 'ptr<char>' };
        case 'strcat': return { c: '__C.strcat(' + ptrs()[0] + ', ' + strArg(1) + ')', t: 'ptr<char>' };
        case 'strcmp': return { c: '__C.strcmp(' + strArg(0) + ', ' + strArg(1) + ')', t: 'int' };
        case 'strncmp': return { c: '__C.strncmp(' + strArg(0) + ', ' + strArg(1) + ', ' + this.ex(args[2]).c + ')', t: 'int' };
        case 'strchr': return { c: '__C.strchr(' + ptrs()[0] + ', ' + this.ex(args[1]).c + ')', t: 'ptr<char>' };
        case 'strstr': return { c: '__C.strstr(' + ptrs()[0] + ', ' + strArg(1) + ')', t: 'ptr<char>' };
        case 'memset': return { c: '__C.memset(' + ptrs()[0] + ', ' + this.ex(args[1]).c + ', ' + this.ex(args[2]).c + ')', t: 'ptr<void>' };
        case 'malloc': this.incluye(L === 'c' ? 'stdlib.h' : 'cstdlib', n, l); return { c: A('int')[0], t: 'malloc' };
        case 'calloc': return { c: '(' + A('int', 'int').join(' * ') + ')', t: 'malloc' };
        case 'realloc': {
          const p = this.ex(args[0]);
          return { c: '((__p, __b) => { const n = Math.floor(__b / ' + this.tamano(elem(p.t)) + '); while (__p.a.length < n) __p.a.push(0); return __p; })(' + p.c + ', ' + A('ptr', 'int')[1] + ')', t: p.t };
        }
        case 'free': this.ex(args[0]); return { c: 'undefined', t: 'void' };
        case 'exit': return { c: '__C.salir(' + A('int')[0] + ')', t: 'void' };
        case 'atoi': return { c: '__C.atoi(' + strArg(0) + ')', t: 'int' };
        case 'atof': return { c: '__C.atof(' + strArg(0) + ')', t: 'double' };
        case 'rand': return { c: '__C.rand()', t: 'int' };
        case 'srand': return { c: '__C.srand(' + A('int')[0] + ')', t: 'void' };
        case 'time': return { c: '__C.time()', t: 'long' };
        case 'abs': {
          const x = this.ex(args[0]);
          return { c: 'Math.abs(' + x.c + ')', t: x.t === 'double' ? 'double' : 'int' };
        }
        case 'fabs': return math1('Math.abs');
        case 'sqrt': if (L === 'c') this.incluye('math.h', n, l); return math1('Math.sqrt');
        case 'floor': return math1('Math.floor');
        case 'ceil': return math1('Math.ceil');
        case 'round': return { c: '((__x) => __x < 0 ? -Math.round(-__x) : Math.round(__x))(' + A('double')[0] + ')', t: 'double' };
        case 'trunc': return math1('Math.trunc');
        case 'sin': return math1('Math.sin');
        case 'cos': return math1('Math.cos');
        case 'tan': return math1('Math.tan');
        case 'log': return math1('Math.log');
        case 'log10': return math1('Math.log10');
        case 'log2': return math1('Math.log2');
        case 'exp': return math1('Math.exp');
        case 'atan2': return { c: 'Math.atan2(' + A('double', 'double').join(', ') + ')', t: 'double' };
        case 'pow': if (L === 'c') this.incluye('math.h', n, l); return { c: 'Math.pow(' + A('double', 'double').join(', ') + ')', t: 'double' };
        case 'fmod': return { c: '(' + A('double', 'double').join(' % ') + ')', t: 'double' };
        case 'hypot': return { c: 'Math.hypot(' + A('double', 'double').join(', ') + ')', t: 'double' };
        case 'isdigit': case 'isalpha': case 'isalnum': case 'isspace': case 'isupper': case 'islower': case 'ispunct':
          return { c: '__C.' + n + '(' + A('int')[0] + ')', t: L === 'c' ? 'int' : 'bool' };
        case 'toupper': case 'tolower': return { c: '__C.' + n + '(' + A('int')[0] + ')', t: L === 'c' ? 'int' : 'char' };
      }
      if (L === 'cpp') {
        switch (n) {
          case 'max': case 'min': {
            if (args.length === 1) {
              const x = this.lista(args[0], 'vector<auto>');
              return { c: 'Math.' + n + '(...' + x.c + ')', t: 'int' };
            }
            const a = this.ex(args[0]);
            const b = this.ex(args[1]);
            if (a.t !== b.t && !(NUM.has(a.t) && NUM.has(b.t) && a.t !== 'double' && b.t !== 'double')) this.err(n + ' necesita dos valores del mismo tipo (' + this.bonito(a.t) + ' y ' + this.bonito(b.t) + ')', l);
            if (a.t === 'string') return { c: '((__a, __b) => ' + (n === 'max' ? '__a < __b ? __b : __a' : '__b < __a ? __b : __a') + ')(' + a.c + ', ' + b.c + ')', t: 'string' };
            return { c: 'Math.' + n + '(' + a.c + ', ' + b.c + ')', t: a.t };
          }
          case 'swap': {
            const a = this.lval(args[0]);
            const b = this.lval(args[1]);
            const t = this.tmp();
            this.hoist.add(t);
            return { c: '((' + t + ' = ' + a.get + '), ' + a.set(b.get) + ', ' + b.set(t) + ', undefined)', t: 'void' };
          }
          case 'to_string': {
            const x = this.ex(args[0]);
            return { c: x.t === 'double' ? '(' + x.c + ').toFixed(6)' : 'String(' + x.c + ')', t: 'string' };
          }
          case 'stoi': return { c: '__C.s.stoi(' + A('string')[0] + ')', t: 'int' };
          case 'stol': case 'stoll': return { c: '__C.s.stoi(' + A('string')[0] + ')', t: 'long' };
          case 'stod': case 'stof': return { c: '__C.s.stod(' + A('string')[0] + ')', t: 'double' };
          case 'getline': {
            const s = this.ex(args[0]);
            const lv = this.lval(args[1]);
            if (lv.t !== 'string') this.err('getline guarda en un string', l);
            return { c: '__C.getline(' + s.c + ', __v => ' + lv.set('__v') + (args[2] ? ', ' + this.ex(args[2]).c : '') + ')', t: s.t };
          }
          case 'make_pair': {
            const a = this.ex(args[0]);
            const b = this.ex(args[1]);
            const ta = a.t === 'cstr' ? 'string' : a.t;
            const tb = b.t === 'cstr' ? 'string' : b.t;
            return { c: '({ first: ' + a.c + ', second: ' + b.c + ' })', t: 'pair<' + ta + ',' + tb + '>' };
          }
          case 'sort': case 'reverse': case 'find': case 'count': case 'accumulate': case 'max_element': case 'min_element': case 'find_if': case 'count_if': case 'stable_sort': {
            if (n !== 'accumulate') this.incluye('algorithm', n, l);
            else this.incluye('numeric', n, l);
            const a = this.ex(args[0]);
            const b = this.ex(args[1]);
            if (!a.t.startsWith('ptr<')) this.err(n + ' recibe el inicio y el fin: ' + n + '(v.begin(), v.end())', l);
            const el = elem(a.t);
            switch (n) {
              case 'sort': case 'stable_sort': return { c: '__C.sort(' + a.c + ', ' + b.c + (args[2] ? ', ' + this.conv(args[2], 'func<' + el + ',' + el + ',bool>').c : '') + ')', t: 'void' };
              case 'reverse': return { c: '__C.reverse(' + a.c + ', ' + b.c + ')', t: 'void' };
              case 'find': return { c: '__C.find(' + a.c + ', ' + b.c + ', ' + this.conv(args[2], el).c + ')', t: a.t };
              case 'find_if': return { c: '__C.findIf(' + a.c + ', ' + b.c + ', ' + this.conv(args[2], 'func<' + el + ',bool>').c + ')', t: a.t };
              case 'count': return { c: '__C.count(' + a.c + ', ' + b.c + ', ' + this.conv(args[2], el).c + ')', t: 'int' };
              case 'count_if': return { c: '__C.countIf(' + a.c + ', ' + b.c + ', ' + this.conv(args[2], 'func<' + el + ',bool>').c + ')', t: 'int' };
              case 'accumulate': {
                const ini = this.ex(args[2]);
                return { c: '__C.accumulate(' + a.c + ', ' + b.c + ', ' + ini.c + (args[3] ? ', ' + this.conv(args[3], 'func<' + ini.t + ',' + el + ',' + ini.t + '>').c : '') + ')', t: ini.t === 'cstr' ? 'string' : ini.t };
              }
              case 'max_element': return { c: '__C.maxEl(' + a.c + ', ' + b.c + ')', t: a.t };
              case 'min_element': return { c: '__C.minEl(' + a.c + ', ' + b.c + ')', t: a.t };
            }
            break;
          }
          case 'begin': case 'end': {
            const x = this.ex(args[0]);
            return { c: 'new __C.P(' + x.c + ', ' + (n === 'begin' ? '0' : x.c + '.length') + ')', t: 'ptr<' + elem(x.t) + '>' };
          }
          case 'setprecision': case 'setw': case 'setfill':
            this.incluye('iomanip', n, l);
            return { c: '__C.manip.' + n + '(' + A('int')[0] + ')', t: 'manip' };
          case 'fs::exists': case 'fs::create_directory': case 'fs::create_directories': case 'fs::is_directory': case 'fs::is_regular_file': case 'fs::remove': case 'fs::remove_all':
            this.incluye('filesystem', n, l);
            return { c: '__C.fsx.' + n.slice(4) + '(' + this.rutaArg(args[0]) + ')', t: n === 'fs::remove_all' ? 'int' : 'bool' };
          case 'fs::file_size': return { c: '__C.fsx.file_size(' + this.rutaArg(args[0]) + ')', t: 'int' };
          case 'fs::rename': case 'fs::copy_file': return { c: '__C.fsx.' + n.slice(4) + '(' + this.rutaArg(args[0]) + ', ' + this.rutaArg(args[1]) + ')', t: 'void' };
          case 'fs::directory_iterator': this.incluye('filesystem', n, l); return { c: '__C.fsx.lista(' + this.rutaArg(args[0]) + ')', t: 'fslist' };
          case 'fs::path': return { c: 'new __C.Ruta(' + this.rutaArg(args[0]) + ')', t: 'path' };
          case 'fs::current_path': return { c: 'new __C.Ruta("/app")', t: 'path' };
          case 'runtime_error': case 'invalid_argument': case 'out_of_range': case 'logic_error': case 'exception':
            return { c: 'new __C.X.cpp_' + n + '(' + (args[0] ? this.aTexto(this.ex(args[0])) : '') + ')', t: 'exc:' + n };
          case 'string': return { c: this.construir('string', args, l), t: 'string' };
          case 'ofstream': case 'ifstream': this.incluye('fstream', n, l); return { c: this.construir(n, args, l), t: n };
        }
        if (/^(vector|map|set|pair)$/.test(n) && f.targs) return { c: this.construir(this.norm({ n, args: f.targs }), args, l), t: this.norm({ n, args: f.targs }) };
      }
      this.err('La función «' + n + '» no existe' + (n === 'cout' ? '' : this.L === 'c' && n === 'print' ? '. En C se usa printf' : this.L === 'cpp' && (n === 'print' || n === 'println') ? '. En C++ se usa cout << ...' : ''), l);
    }
    rutaArg(a) {
      const x = this.ex(a);
      if (x.t === 'path') return x.c + '.s';
      return this.aTexto(x);
    }
    revisaFormato(f, args, l) {
      const specs = f.match(/%[-+ #0]*(\d+|\*)?(\.(\d+|\*))?(hh|h|ll|l|L|z)?[diucxXofeEgGsp%]/g) || [];
      const sp = specs.filter(s => s !== '%%');
      const nStar = sp.reduce((a, s) => a + (s.match(/\*/g) || []).length, 0);
      if (sp.length + nStar !== args.length) this.err('El printf tiene ' + sp.length + ' marcador' + (sp.length === 1 ? '' : 'es') + ' (%d, %s...) pero le diste ' + args.length + ' valor' + (args.length === 1 ? '' : 'es'), l);
      let k = 0;
      sp.forEach(s => {
        k += (s.match(/\*/g) || []).length;
        const c = s[s.length - 1];
        const t = this.tipoDe(args[k++]);
        if (/[diuxXoc]/.test(c) && t === 'double') this.err('El valor ' + k + ' es decimal (double): usa %f en vez de %' + c, l);
        if (/[feEgG]/.test(c) && (t === 'int' || t === 'long' || t === 'char')) this.err('El valor ' + k + ' es entero: usa %d en vez de %' + c + ' (o conviértelo con (double))', l);
        if (c === 's' && NUM.has(t)) this.err('El valor ' + k + ' es un número: usa %d o %f en vez de %s', l);
        if (/[dif]/.test(c) && (t === 'cstr' || t === 'arr<char>' || t === 'ptr<char>' || t === 'string')) this.err('El valor ' + k + ' es un texto: usa %s', l);
      });
    }

    metodo(m, args, l, op) {
      if (this.L === 'cs' && m.o.k === 'id' && !this.busca(m.o.n) && !this.globales[m.o.n] && !(this.clase && this.campo(this.clase, m.o.n))) {
        const r = this.estaticoCs(m.o.n, m.n, args, l, m);
        if (r) return r;
      }
      if (this.L === 'cs' && m.o.k === 'base') {
        const kb = this.clases[this.clase.base];
        if (!kb) {
          return { c: 'super.m_' + m.n + '_' + args.length + '()', t: 'string' };
        }
        const ms = this.metodos(kb, m.n);
        const s = this.elegir(ms, args, m.n, l);
        return { c: 'super.' + s.js + '(' + this.argsCall(s, args, l).join(', ') + ')', t: s.ret };
      }
      const o = this.ex(m.o);
      let t = o.t;
      if (t.startsWith('tipo:')) {
        const k = this.clases[t.slice(5)];
        if (!k) this.err('No existe ' + t.slice(5), l);
        const ms = this.metodos(k, m.n).filter(x => x.est);
        if (!ms.length) this.err(k.nombre + ' no tiene un método static llamado ' + m.n, l);
        const s = this.elegir(ms, args, m.n, l);
        this.puedeVer(s, l, m.n);
        return { c: 'C_' + s.clase.nombre + '.' + s.js + '(' + this.argsCall(s, args, l).join(', ') + ')', t: s.ret };
      }
      let oc = o.c;
      if (t.startsWith('this:')) t = t.slice(5);
      else if (m.op === '->') {
        if (!t.startsWith('ptr<')) this.err('-> es para punteros. Usa . (punto)', l);
        t = elem(t);
        oc = '__C.dr(' + oc + ')';
      } else if (t.startsWith('ptr<') && this.L === 'cpp' && this.clasDe(elem(t))) this.err('Es un puntero: usa -> en vez de .', l);
      const k = this.clasDe(t);
      if (k) {
        const ms = this.metodos(k, m.n);
        if (!ms.length) {
          const c = this.campo(k, m.n);
          if (c && c.t.startsWith('func')) {
            const [, a] = gen1(c.t);
            return { c: oc + '.' + c.js + '(' + args.map((x, i) => this.conv(x, a[i] || 'auto').c).join(', ') + ')', t: a[a.length - 1] };
          }
          if (this.L === 'cs' && m.n === 'ToString' && !args.length) return { c: '__C.csObj(' + oc + ')', t: 'string' };
          if (this.L === 'cs' && m.n === 'GetType') return { c: oc + '.constructor.__nombre', t: 'string' };
          if (this.L === 'cs' && m.n === 'Equals') return { c: '(' + oc + ' === ' + this.ex(args[0]).c + ')', t: 'bool' };
          if (this.esExc(k)) return this.metodoBuiltin({ c: oc, t: 'exc:' + k.base }, m.n, args, l, m);
          this.err(k.nombre + ' no tiene el método «' + m.n + '»', l);
        }
        const s = this.elegir(ms, args, m.n, l);
        this.puedeVer(s, l, m.n);
        if (s.est && this.L === 'cs') this.err(m.n + ' es static: llámalo con ' + s.clase.nombre + '.' + m.n + '(...)', l);
        const opt = m.op === '?.' ? '?.' : '.';
        return { c: oc + opt + s.js + '(' + this.argsCall(s, args, l).join(', ') + ')', t: s.ret };
      }
      return this.metodoBuiltin({ c: oc, t, lvE: m.o, opt: m.op === '?.' }, m.n, args, l, m, op);
    }
    mut(e, f) {
      if (!this.esLv(e)) this.err('No se puede modificar eso', e.l);
      const lv = this.lval(e);
      return lv.set(f(lv.get));
    }
    metodoBuiltin(o, n, args, l, m) {
      const t = o.t;
      const c = o.c;
      const L = this.L;
      const A = (...ts) => this.A(args, ts);
      const [b, ga] = gen1(t);
      const nArgs = (min, max) => this.pide(n, args, min, max, l);
      if (t === 'string' && L === 'cpp') {
        switch (n) {
          case 'length': case 'size': nArgs(0); return { c: c + '.length', t: 'int' };
          case 'empty': return { c: '(' + c + '.length === 0)', t: 'bool' };
          case 'substr': nArgs(1, 2); return { c: '__C.s.substr(' + c + ', ' + A('int', 'int').join(', ') + ')', t: 'string' };
          case 'at': return { c: '__C.s.at(' + c + ', ' + A('int')[0] + ')', t: 'char' };
          case 'find': {
            const x = this.ex(args[0]);
            return { c: '__C.s.find(' + c + ', ' + (x.t === 'char' ? x.c : this.aTexto(x)) + (args[1] ? ', ' + this.ex(args[1]).c : '') + ')', t: 'int' };
          }
          case 'rfind': {
            const x = this.ex(args[0]);
            return { c: '__C.s.rfind(' + c + ', ' + (x.t === 'char' ? x.c : this.aTexto(x)) + ')', t: 'int' };
          }
          case 'c_str': case 'data': return { c, t: 'string' };
          case 'front': return { c: '__C.s.ch(' + c + ', 0)', t: 'char' };
          case 'back': return { c: '__C.s.ch(' + c + ', ' + c + '.length - 1)', t: 'char' };
          case 'compare': return { c: '((__a, __b) => __a < __b ? -1 : __a > __b ? 1 : 0)(' + c + ', ' + this.aTexto(this.ex(args[0])) + ')', t: 'int' };
          case 'append': return { c: this.mut(o.lvE, g => g + ' + ' + this.aTexto(this.ex(args[0]))), t: 'string' };
          case 'push_back': return { c: this.mut(o.lvE, g => g + ' + String.fromCharCode(' + A('char')[0] + ')'), t: 'void' };
          case 'pop_back': return { c: this.mut(o.lvE, g => g + '.slice(0, -1)'), t: 'void' };
          case 'insert': {
            const x = this.ex(args[1]);
            return { c: this.mut(o.lvE, g => '__C.s.insert(' + g + ', ' + A('int')[0] + ', ' + (x.t === 'char' ? x.c : this.aTexto(x)) + ')'), t: 'string' };
          }
          case 'erase': return { c: this.mut(o.lvE, g => '__C.s.erase(' + g + (args.length ? ', ' + A('int', 'int').join(', ') : '') + ')'), t: 'string' };
          case 'replace': return { c: this.mut(o.lvE, g => '__C.s.replace(' + g + ', ' + A('int', 'int')[0] + ', ' + A('int', 'int')[1] + ', ' + this.aTexto(this.ex(args[2])) + ')'), t: 'string' };
          case 'clear': return { c: this.mut(o.lvE, () => '""'), t: 'void' };
          case 'begin': return { c: 'new __C.P(Array.from(' + c + ', __x => __x.charCodeAt(0)), 0)', t: 'ptr<char>' };
        }
        this.err('string no tiene el método ' + n, l);
      }
      if (t === 'string' && L === 'cs') {
        switch (n) {
          case 'ToUpper': return { c: c + '.toUpperCase()', t };
          case 'ToLower': return { c: c + '.toLowerCase()', t };
          case 'Trim': return { c: args.length ? '((__s, __c) => { while (__s.length && __s[0] === __c) __s = __s.slice(1); while (__s.length && __s[__s.length - 1] === __c) __s = __s.slice(0, -1); return __s; })(' + c + ', String.fromCharCode(' + A('char')[0] + '))' : c + '.trim()', t };
          case 'TrimStart': return { c: c + '.trimStart()', t };
          case 'TrimEnd': return { c: c + '.trimEnd()', t };
          case 'Substring': nArgs(1, 2); return { c: '__C.substring(' + c + ', ' + A('int', 'int').join(', ') + ')', t };
          case 'Contains': case 'StartsWith': case 'EndsWith': {
            const x = this.ex(args[0]);
            const s = x.t === 'char' ? 'String.fromCharCode(' + x.c + ')' : x.c;
            return { c: c + '.' + { Contains: 'includes', StartsWith: 'startsWith', EndsWith: 'endsWith' }[n] + '(' + s + ')', t: 'bool' };
          }
          case 'IndexOf': case 'LastIndexOf': {
            const x = this.ex(args[0]);
            const s = x.t === 'char' ? 'String.fromCharCode(' + x.c + ')' : x.c;
            return { c: c + '.' + (n === 'IndexOf' ? 'indexOf' : 'lastIndexOf') + '(' + s + (args[1] ? ', ' + this.ex(args[1]).c : '') + ')', t: 'int' };
          }
          case 'Replace': {
            const a = this.ex(args[0]);
            const bb = this.ex(args[1]);
            const s = x => (x.t === 'char' ? 'String.fromCharCode(' + x.c + ')' : x.c);
            return { c: c + '.split(' + s(a) + ').join(' + s(bb) + ')', t };
          }
          case 'Split': {
            const seps = [];
            let quitar = 'false';
            args.forEach(a => {
              const x = this.ex(a);
              if (x.t === 'char') seps.push('String.fromCharCode(' + x.c + ')');
              else if (x.t === 'string') seps.push(x.c);
              else if (x.t === 'arr<char>' || x.t === 'arr<string>') seps.push('...' + (x.t === 'arr<char>' ? x.c + '.map(__x => String.fromCharCode(__x))' : x.c));
              else if (/RemoveEmptyEntries/.test(x.c)) quitar = 'true';
            });
            return { c: '__C.split(' + c + ', [' + seps.join(', ') + '], ' + quitar + ')', t: 'arr<string>' };
          }
          case 'Insert': return { c: '__C.s.insert(' + c + ', ' + A('int', 'string').join(', ') + ')', t };
          case 'Remove': return { c: '__C.s.erase(' + c + ', ' + A('int', 'int').join(', ') + ')', t };
          case 'PadLeft': case 'PadRight': return { c: c + '.' + (n === 'PadLeft' ? 'padStart' : 'padEnd') + '(' + A('int')[0] + (args[1] ? ', String.fromCharCode(' + A('int', 'char')[1] + ')' : '') + ')', t };
          case 'ToCharArray': return { c: 'Array.from(' + c + ', __x => __x.charCodeAt(0))', t: 'arr<char>' };
          case 'Equals': return { c: '(' + c + ' === ' + A('string')[0] + ')', t: 'bool' };
          case 'CompareTo': return { c: '((__a, __b) => __a < __b ? -1 : __a > __b ? 1 : 0)(' + c + ', ' + A('string')[0] + ')', t: 'int' };
          case 'ToString': return { c, t };
          case 'Count': return { c: (args.length ? 'Array.from(' + c + ', __x => __x.charCodeAt(0)).filter(' + this.conv(args[0], 'func<char,bool>').c + ').length' : c + '.length'), t: 'int' };
          case 'Reverse': return { c: 'Array.from(' + c + ', __x => __x.charCodeAt(0)).reverse()', t: 'list<char>' };
          case 'Distinct': return { c: 'Array.from(new Set(Array.from(' + c + ', __x => __x.charCodeAt(0))))', t: 'list<char>' };
          case 'Where': case 'Select': case 'Any': case 'All': case 'First': case 'Last':
            return this.metodoBuiltin({ c: 'Array.from(' + c + ', __x => __x.charCodeAt(0))', t: 'list<char>' }, n, args, l, m);
        }
        this.err('string no tiene el método ' + n, l);
      }
      if (b === 'vector' || (b === 'arr' && L === 'cpp')) {
        const el = ga[0];
        switch (n) {
          case 'push_back': case 'emplace_back': nArgs(1); return { c: c + '.push(' + this.lista(args[0], el, true).c + ')', t: 'void' };
          case 'pop_back': return { c: '__C.vpop(' + c + ')', t: 'void' };
          case 'size': return { c: c + '.length', t: 'int' };
          case 'empty': return { c: '(' + c + '.length === 0)', t: 'bool' };
          case 'clear': return { c: '(' + c + '.length = 0, undefined)', t: 'void' };
          case 'back': return { c: '__C.vback(' + c + ')', t: el };
          case 'front': return { c: '__C.vfront(' + c + ')', t: el };
          case 'at': return { c: '__C.vat(' + c + ', ' + A('int')[0] + ')', t: el };
          case 'begin': return { c: 'new __C.P(' + c + ', 0)', t: 'ptr<' + el + '>' };
          case 'end': return { c: 'new __C.P(' + c + ', ' + c + '.length)', t: 'ptr<' + el + '>' };
          case 'insert': return { c: '__C.vinsert(' + c + ', ' + this.ex(args[0]).c + ', ' + this.conv(args[1], el, true).c + ')', t: 'ptr<' + el + '>' };
          case 'erase': return { c: '__C.verase(' + c + ', ' + this.ex(args[0]).c + (args[1] ? ', ' + this.ex(args[1]).c : '') + ')', t: 'ptr<' + el + '>' };
          case 'resize': return { c: '((__v, __n) => { while (__v.length > __n) __v.pop(); while (__v.length < __n) __v.push(' + this.def(el) + '); })(' + c + ', ' + A('int')[0] + ')', t: 'void' };
          case 'reserve': return { c: 'undefined', t: 'void' };
          case 'data': return { c: 'new __C.P(' + c + ', 0)', t: 'ptr<' + el + '>' };
        }
        this.err('vector no tiene el método ' + n, l);
      }
      if (b === 'map' || b === 'umap') {
        const [K, V] = ga;
        switch (n) {
          case 'size': return { c: c + '.m.size', t: 'int' };
          case 'empty': return { c: '(' + c + '.m.size === 0)', t: 'bool' };
          case 'count': case 'contains': return { c: (n === 'count' ? '+' : '') + c + '.m.has(' + this.conv(args[0], K).c + ')', t: n === 'count' ? 'int' : 'bool' };
          case 'erase': return { c: '+' + c + '.m.delete(' + this.conv(args[0], K).c + ')', t: 'int' };
          case 'at': return { c: '__C.mat(' + c + ', ' + this.conv(args[0], K).c + ')', t: V };
          case 'find': return { c: '__C.mfind(' + c + ', ' + this.conv(args[0], K).c + ')', t: 'mapit<' + K + ',' + V + '>' };
          case 'end': return { c: '__C.MFIN', t: 'mapit<' + K + ',' + V + '>' };
          case 'begin': return { c: '__C.mbegin(' + c + ')', t: 'mapit<' + K + ',' + V + '>' };
          case 'clear': return { c: c + '.m.clear()', t: 'void' };
          case 'insert': case 'emplace': {
            const p = args.length === 2 ? { c: '({ first: ' + this.conv(args[0], K).c + ', second: ' + this.conv(args[1], V).c + ' })' } : this.lista(args[0], 'pair<' + K + ',' + V + '>');
            return { c: '((__p) => { if (!' + c + '.m.has(__p.first)) ' + c + '.m.set(__p.first, __p.second); })(' + p.c + ')', t: 'void' };
          }
        }
        this.err('map no tiene el método ' + n, l);
      }
      if (b === 'set' || b === 'uset') {
        const el = ga[0];
        switch (n) {
          case 'insert': return { c: c + '.s.add(' + this.conv(args[0], el).c + ')', t: 'void' };
          case 'count': return { c: '+' + c + '.s.has(' + this.conv(args[0], el).c + ')', t: 'int' };
          case 'contains': return { c: c + '.s.has(' + this.conv(args[0], el).c + ')', t: 'bool' };
          case 'erase': return { c: '+' + c + '.s.delete(' + this.conv(args[0], el).c + ')', t: 'int' };
          case 'size': return { c: c + '.s.size', t: 'int' };
          case 'empty': return { c: '(' + c + '.s.size === 0)', t: 'bool' };
          case 'clear': return { c: c + '.s.clear()', t: 'void' };
        }
        this.err('set no tiene el método ' + n, l);
      }
      if ((b === 'stack' || b === 'queue') && L === 'cpp') {
        const el = ga[0];
        switch (n) {
          case 'push': case 'emplace': return { c: c + '.push(' + this.conv(args[0], el, true).c + ')', t: 'void' };
          case 'pop': return { c: '(' + c + (b === 'stack' ? '.pop()' : '.shift()') + ', undefined)', t: 'void' };
          case 'top': return { c: '__C.top(' + c + ')', t: el };
          case 'front': return { c: '__C.vfront(' + c + ')', t: el };
          case 'back': return { c: '__C.vback(' + c + ')', t: el };
          case 'empty': return { c: '(' + c + '.length === 0)', t: 'bool' };
          case 'size': return { c: c + '.length', t: 'int' };
        }
      }
      if (/^(ifstream|ofstream|fstream|sstream|istream|ostream)$/.test(t)) {
        switch (n) {
          case 'is_open': return { c: '!!' + c + '.f', t: 'bool' };
          case 'close': return { c: '(' + c + '.f && (' + c + '.f.abierto = false), undefined)', t: 'void' };
          case 'open': return { c: c + '.abrir(' + this.rutaArg(args[0]) + ', ' + (t === 'ofstream' ? (args[1] ? '"a"' : '"w"') : '"r"') + ')', t: 'void' };
          case 'good': return { c: c + '.ok', t: 'bool' };
          case 'eof': return { c: '!' + c + '.ok', t: 'bool' };
          case 'fail': return { c: '!' + c + '.ok', t: 'bool' };
          case 'str': return { c: c + '.buf', t: 'string' };
          case 'ignore': return { c: 'undefined', t: 'void' };
        }
      }
      if (b === 'mapit') {
        if (n === 'first' || n === 'second') return { c: c + '.' + n, t: ga[n === 'first' ? 0 : 1] };
      }
      if (t === 'path') {
        if (['string', 'filename', 'extension', 'stem', 'parent_path'].indexOf(n) >= 0) return { c: c + '.m_' + n + '_0()', t: n === 'string' ? 'string' : 'path' };
      }
      if (t === 'dentry') {
        if (n === 'path') return { c: c + '.m_path_0()', t: 'path' };
        if (n === 'is_directory' || n === 'is_regular_file') return { c: c + '.m_' + n + '_0()', t: 'bool' };
        if (n === 'file_size') return { c: c + '.m_file_size_0()', t: 'int' };
      }
      if (t.startsWith('exc:')) {
        if (n === 'what') return { c: c + '.m_what_0()', t: 'cstr' };
        if (n === 'ToString') return { c: c + '.m_ToString_0()', t: 'string' };
        if (n === 'GetType') return { c: c + '.constructor.__nombre', t: 'string' };
      }
      if (L === 'cs') return this.metodoCs(o, n, args, l, m);
      if (t === 'auto') return { c: c + '.' + n + '(' + args.map(a => this.ex(a).c).join(', ') + ')', t: 'auto' };
      this.err((this.bonito(t) || 'Esto') + ' no tiene el método ' + n, l);
    }
    metodoCs(o, n, args, l, m) {
      const t = o.t;
      const c = o.c;
      const [b, ga] = gen1(t);
      const A = (...ts) => this.A(args, ts);
      const el = ga[0];
      const lam = (i, ret) => this.conv(args[i], 'func<' + el + ',' + (ret || 'auto') + '>');
      if (NUM.has(t) || t.startsWith('enum:')) {
        if (n === 'ToString') return { c: args.length ? '__C.fmt(' + c + ', ' + J(t) + ', ' + this.ex(args[0]).c + ')' : '__C.cs(' + c + ', ' + J(t) + ')', t: 'string' };
        if (n === 'CompareTo') return { c: '((__a, __b) => __a < __b ? -1 : __a > __b ? 1 : 0)(' + c + ', ' + this.ex(args[0]).c + ')', t: 'int' };
        if (n === 'Equals') return { c: '(' + c + ' === ' + this.ex(args[0]).c + ')', t: 'bool' };
      }
      if (b === 'list' || b === 'arr' || b === 'hset' || b === 'queue' || b === 'stack') {
        const arr = b === 'hset' ? 'Array.from(' + c + ')' : c;
        switch (n) {
          case 'Add':
            if (b === 'arr') this.err('Los arreglos tienen tamaño fijo: no tienen Add. Usa una List<' + el + '>', l);
            if (b === 'hset') return { c: '((__s, __x) => __s.has(__x) ? false : (__s.add(__x), true))(' + c + ', ' + this.conv(args[0], el).c + ')', t: 'bool' };
            return { c: c + '.push(' + this.conv(args[0], el).c + ')', t: 'void' };
          case 'AddRange': return { c: c + '.push(...' + this.ex(args[0]).c + ')', t: 'void' };
          case 'Insert': return { c: '((__l, __i, __x) => { if (__i < 0 || __i > __l.length) throw __C.lanza("ArgumentOutOfRangeException", "Index must be within the bounds of the List. (Parameter \'index\')"); __l.splice(__i, 0, __x); })(' + c + ', ' + A('int')[0] + ', ' + this.conv(args[1], el).c + ')', t: 'void' };
          case 'Remove':
            if (b === 'hset') return { c: c + '.delete(' + this.conv(args[0], el).c + ')', t: 'bool' };
            return { c: '((__l, __x) => { const __i = __l.indexOf(__x); if (__i < 0) return false; __l.splice(__i, 1); return true; })(' + c + ', ' + this.conv(args[0], el).c + ')', t: 'bool' };
          case 'RemoveAt': return { c: '(__C.lget(' + c + ', ' + A('int')[0] + '), ' + c + '.splice(' + A('int')[0] + ', 1), undefined)', t: 'void' };
          case 'RemoveAll': return { c: '((__l, __f) => { const __n = __l.length; const __r = __l.filter(__x => !__f(__x)); __l.length = 0; __l.push(...__r); return __n - __l.length; })(' + c + ', ' + lam(0, 'bool').c + ')', t: 'int' };
          case 'Clear': return { c: b === 'hset' ? c + '.clear()' : '(' + c + '.length = 0, undefined)', t: 'void' };
          case 'Contains': return { c: (b === 'hset' ? c + '.has(' : c + '.includes(') + this.conv(args[0], el).c + ')', t: 'bool' };
          case 'IndexOf': return { c: c + '.indexOf(' + this.conv(args[0], el).c + ')', t: 'int' };
          case 'Sort':
            if (args.length) return { c: c + '.sort(' + this.conv(args[0], 'func<' + el + ',' + el + ',int>').c + ')', t: 'void' };
            return { c: c + '.sort((__a, __b) => __a < __b ? -1 : __a > __b ? 1 : 0)', t: 'void' };
          case 'Reverse': return { c: b === 'list' && m && m.o ? c + '.reverse()' : arr + '.slice().reverse()', t: b === 'list' ? 'void' : 'list<' + el + '>' };
          case 'Find': return { c: '(' + c + '.find(' + lam(0, 'bool').c + ') ?? ' + this.def(el) + ')', t: el };
          case 'FindAll': return { c: c + '.filter(' + lam(0, 'bool').c + ')', t: 'list<' + el + '>' };
          case 'FindIndex': return { c: c + '.findIndex(' + lam(0, 'bool').c + ')', t: 'int' };
          case 'Exists': return { c: c + '.some(' + lam(0, 'bool').c + ')', t: 'bool' };
          case 'ForEach': return { c: c + '.forEach(' + lam(0, 'void').c + ')', t: 'void' };
          case 'ToArray': return { c: arr + '.slice()', t: 'arr<' + el + '>' };
          case 'ToList': return { c: arr + '.slice()', t: 'list<' + el + '>' };
          case 'ToHashSet': return { c: 'new Set(' + arr + ')', t: 'hset<' + el + '>' };
          case 'Where': return { c: arr + '.filter(' + lam(0, 'bool').c + ')', t: 'list<' + el + '>' };
          case 'Select': {
            const f = lam(0);
            const [, fa] = gen1(f.t);
            return { c: arr + '.map(' + f.c + ')', t: 'list<' + (fa[fa.length - 1] || 'auto') + '>' };
          }
          case 'OrderBy': case 'OrderByDescending': return { c: '__C.ordenar(' + arr + ', ' + lam(0).c + ', ' + (n === 'OrderByDescending') + ')', t: 'list<' + el + '>' };
          case 'ThenBy': return { c: arr, t: 'list<' + el + '>' };
          case 'Sum': case 'Average': case 'Max': case 'Min': {
            const f = args.length ? lam(0) : null;
            const rt = f ? gen1(f.t)[1].slice(-1)[0] : el;
            const fn = { Sum: '((__l) => __l.reduce((__a, __b) => __a + __b, 0))', Average: '__C.avg', Max: '__C.maxL', Min: '__C.minL' }[n];
            const src = f ? arr + '.map(' + f.c + ')' : arr;
            return { c: fn + '(' + src + ')', t: n === 'Average' ? 'double' : rt === 'char' ? 'int' : rt };
          }
          case 'Count':
            if (args.length) return { c: arr + '.filter(' + lam(0, 'bool').c + ').length', t: 'int' };
            return { c: (b === 'hset' ? c + '.size' : c + '.length'), t: 'int' };
          case 'Any': return { c: args.length ? arr + '.some(' + lam(0, 'bool').c + ')' : '(' + arr + '.length > 0)', t: 'bool' };
          case 'All': return { c: arr + '.every(' + lam(0, 'bool').c + ')', t: 'bool' };
          case 'First': return { c: '__C.primero(' + arr + (args.length ? ', ' + lam(0, 'bool').c : '') + ')', t: el };
          case 'FirstOrDefault': return { c: '(' + arr + (args.length ? '.find(' + lam(0, 'bool').c + ')' : '[0]') + ' ?? ' + this.def(el) + ')', t: el };
          case 'Last': return { c: '__C.ultimo(' + arr + (args.length ? ', ' + lam(0, 'bool').c : '') + ')', t: el };
          case 'LastOrDefault': return { c: '(' + arr + '[' + arr + '.length - 1] ?? ' + this.def(el) + ')', t: el };
          case 'Take': return { c: arr + '.slice(0, ' + A('int')[0] + ')', t: 'list<' + el + '>' };
          case 'Skip': return { c: arr + '.slice(' + A('int')[0] + ')', t: 'list<' + el + '>' };
          case 'Distinct': return { c: 'Array.from(new Set(' + arr + '))', t: 'list<' + el + '>' };
          case 'Concat': return { c: arr + '.concat(' + this.ex(args[0]).c + ')', t: 'list<' + el + '>' };
          case 'GetRange': return { c: c + '.slice(' + A('int')[0] + ', ' + A('int')[0] + ' + ' + A('int', 'int')[1] + ')', t: 'list<' + el + '>' };
          case 'Enqueue': case 'Push': return { c: c + '.push(' + this.conv(args[0], el).c + ')', t: 'void' };
          case 'Dequeue': return { c: '(' + c + '.length ? ' + c + '.shift() : (() => { throw __C.lanza("InvalidOperationException", "Queue empty."); })())', t: el };
          case 'Pop': return { c: '(' + c + '.length ? ' + c + '.pop() : (() => { throw __C.lanza("InvalidOperationException", "Stack empty."); })())', t: el };
          case 'Peek': return { c: (b === 'stack' ? '__C.vback(' : '__C.vfront(') + c + ')', t: el };
          case 'ToString': return { c: '__C.csObj(' + c + ', ' + J(t) + ')', t: 'string' };
          case 'GroupBy': this.err('Cobalto todavía no conoce GroupBy', l);
        }
      }
      if (b === 'dict') {
        const [K, V] = ga;
        switch (n) {
          case 'Add': return { c: '__C.dadd(' + c + ', ' + this.conv(args[0], K).c + ', ' + this.conv(args[1], V).c + ')', t: 'void' };
          case 'ContainsKey': return { c: c + '.has(' + this.conv(args[0], K).c + ')', t: 'bool' };
          case 'ContainsValue': return { c: 'Array.from(' + c + '.values()).includes(' + this.conv(args[0], V).c + ')', t: 'bool' };
          case 'Remove': return { c: c + '.delete(' + this.conv(args[0], K).c + ')', t: 'bool' };
          case 'Clear': return { c: c + '.clear()', t: 'void' };
          case 'TryGetValue': {
            const kk = this.conv(args[0], K).c;
            const p = this.argsCall({ ps: [{ t: K }, { t: V, modo: 'out', nombre: 'value' }] }, args, l)[1];
            return { c: '((__d, __k, __p) => __d.has(__k) ? (__C.sdr(__p, __d.get(__k)), true) : (__C.sdr(__p, ' + this.def(V) + '), false))(' + c + ', ' + kk + ', ' + p + ')', t: 'bool' };
          }
          case 'GetValueOrDefault': return { c: '(' + c + '.has(' + this.conv(args[0], K).c + ') ? ' + c + '.get(' + this.conv(args[0], K).c + ') : ' + (args[1] ? this.conv(args[1], V).c : this.def(V)) + ')', t: V };
          case 'TryAdd': return { c: '((__d, __k, __v) => __d.has(__k) ? false : (__d.set(__k, __v), true))(' + c + ', ' + this.conv(args[0], K).c + ', ' + this.conv(args[1], V).c + ')', t: 'bool' };
          case 'OrderBy': case 'OrderByDescending': case 'Where': case 'Select': case 'First': case 'Any': case 'Count': case 'Sum': case 'Max': case 'ToList':
            return this.metodoCs({ c: '__C.dpares(' + c + ')', t: 'list<kv<' + K + ',' + V + '>>' }, n, args, l, m);
        }
      }
      if (t === 'sb') {
        switch (n) {
          case 'Append': return { c: '((__b, __s) => (__b.s += __s, __b))(' + c + ', ' + this.aTexto(this.ex(args[0])) + ')', t: 'sb' };
          case 'AppendLine': return { c: '((__b, __s) => (__b.s += __s + "\\n", __b))(' + c + ', ' + (args.length ? this.aTexto(this.ex(args[0])) : '""') + ')', t: 'sb' };
          case 'Insert': return { c: '((__b) => (__b.s = __C.s.insert(__b.s, ' + A('int')[0] + ', ' + this.aTexto(this.ex(args[1])) + '), __b))(' + c + ')', t: 'sb' };
          case 'Remove': return { c: '((__b) => (__b.s = __C.s.erase(__b.s, ' + A('int', 'int').join(', ') + '), __b))(' + c + ')', t: 'sb' };
          case 'Replace': return { c: '((__b) => (__b.s = __b.s.split(' + this.aTexto(this.ex(args[0])) + ').join(' + this.aTexto(this.ex(args[1])) + '), __b))(' + c + ')', t: 'sb' };
          case 'Clear': return { c: '((__b) => (__b.s = "", __b))(' + c + ')', t: 'sb' };
          case 'ToString': return { c: c + '.s', t: 'string' };
        }
      }
      if (t === 'random') {
        if (n === 'Next') {
          if (args.length === 2) return { c: '((__r, __a, __b) => __a + Math.floor(__r.sig() * (__b - __a)))(' + c + ', ' + A('int', 'int').join(', ') + ')', t: 'int' };
          if (args.length === 1) return { c: 'Math.floor(' + c + '.sig() * ' + A('int')[0] + ')', t: 'int' };
          return { c: 'Math.floor(' + c + '.sig() * 2147483647)', t: 'int' };
        }
        if (n === 'NextDouble') return { c: c + '.sig()', t: 'double' };
      }
      if (t === 'swriter') {
        if (n === 'WriteLine' || n === 'Write') return { c: c + '.escribe(' + (args.length ? this.aTexto(this.ex(args[0])) : '""') + (n === 'WriteLine' ? ' + "\\n"' : '') + ')', t: 'void' };
        if (n === 'Close' || n === 'Dispose' || n === 'Flush') return { c: 'undefined', t: 'void' };
      }
      if (t === 'sreader') {
        if (n === 'ReadLine') return { c: '(' + c + '.linea() ?? null)', t: 'string' };
        if (n === 'ReadToEnd') return { c: '((__f) => { const __s = __f.contenido().slice(__f.pos); __f.pos = __f.contenido().length; return __s; })(' + c + ')', t: 'string' };
        if (n === 'Close' || n === 'Dispose') return { c: 'undefined', t: 'void' };
      }
      if (t === 'webbuilder' && n === 'Build') return { c: c + '.m_Build_0()', t: 'webapp' };
      if (t === 'webapp') {
        const verbos = { MapGet: 'GET', MapPost: 'POST', MapPut: 'PUT', MapDelete: 'DELETE' };
        if (verbos[n]) {
          const ruta = this.ex(args[0]);
          const lm = args[1];
          if (lm.k !== 'lambda') this.err(n + ' necesita una ruta y una función flecha: app.' + n + '("/", () => "Hola")', l);
          const pre = lm.ps.map(p => {
            const tt = p.t ? this.norm(p.t) : 'string';
            const esBody = !(NUM.has(tt) || tt === 'string');
            const kc = this.clasDe(tt);
            const v = '__C.param(__ctx, ' + J(p.nombre) + ', ' + J(esBody ? 'body' : tt) + ')';
            return 'const ' + this.jsVar(p.nombre) + ' = ' + (kc ? '__C.aObj(C_' + kc.nombre + ', ' + v + ', ' + J(Array.from(kc.campos.keys())) + ')' : v) + ';';
          });
          this.abrir();
          lm.ps.forEach(p => this.decl(p.nombre, { js: this.jsVar(p.nombre), t: p.t ? this.norm(p.t) : 'string' }, l));
          let cuerpo;
          if (lm.cuerpo.k === 'bloque') {
            const prevR = this.retT;
            this.retT = 'auto';
            cuerpo = lm.cuerpo.s.map(x => this.st(x)).join('\n');
            this.retT = prevR;
          } else cuerpo = 'return ' + this.ex(lm.cuerpo).c + ';';
          this.cerrar();
          return { c: c + '.map(' + J(verbos[n]) + ', ' + ruta.c + ', (__ctx) => {' + pre.join('') + cuerpo + '})', t: 'void' };
        }
        if (n === 'Run') return { c: c + '.m_Run_0()', t: 'void' };
      }
      if (b === 'kv') {
        if (n === 'Key' || n === 'Value') return { c: c + '.f_' + n, t: ga[n === 'Key' ? 0 : 1] };
      }
      if (t === 'object' || t === 'auto') {
        if (n === 'ToString') return { c: '__C.csObj(' + c + ')', t: 'string' };
        if (n === 'GetType') return { c: '(' + c + ').constructor.__nombre', t: 'string' };
        return { c: c + '.m_' + n + '_' + args.length + '(' + args.map(a => this.ex(a).c).join(', ') + ')', t: 'auto' };
      }
      this.err((this.bonito(t) || 'Esto') + ' no tiene el método ' + n, l);
    }
    estaticoCs(cls, n, args, l, m) {
      const A = (...ts) => this.A(args, ts);
      const T1 = () => (args.length ? this.aTexto(this.ex(args[0])) : '""');
      switch (cls) {
        case 'Console':
          switch (n) {
            case 'WriteLine':
              if (args.length > 1 && args[0].k === 'str') return { c: '__C.wl(__C.format(' + J(args[0].v) + ', [' + args.slice(1).map(a => {
                const x = this.ex(a);
                return '[' + x.c + ', ' + J(x.t) + ']';
              }).join(', ') + ']))', t: 'void' };
              return { c: '__C.wl(' + T1() + ')', t: 'void' };
            case 'Write':
              if (args.length > 1 && args[0].k === 'str') return { c: '__C.w(__C.format(' + J(args[0].v) + ', [' + args.slice(1).map(a => {
                const x = this.ex(a);
                return '[' + x.c + ', ' + J(x.t) + ']';
              }).join(', ') + ']))', t: 'void' };
              return { c: '__C.w(' + T1() + ')', t: 'void' };
            case 'ReadLine': return { c: '__C.readLine()', t: 'string' };
            case 'Clear': return { c: 'undefined', t: 'void' };
            case 'ReadKey': return { c: 'undefined', t: 'void' };
          }
          break;
        case 'Math': {
          const d = () => A('double', 'double', 'double');
          switch (n) {
            case 'Abs': case 'Max': case 'Min': {
              const xs = args.map(a => this.ex(a));
              const t = xs.some(x => x.t === 'double') ? 'double' : xs[0].t === 'long' ? 'long' : 'int';
              return { c: 'Math.' + n.toLowerCase() + '(' + xs.map(x => x.c).join(', ') + ')', t };
            }
            case 'Pow': return { c: 'Math.pow(' + d().join(', ') + ')', t: 'double' };
            case 'Sqrt': return { c: 'Math.sqrt(' + d()[0] + ')', t: 'double' };
            case 'Floor': return { c: 'Math.floor(' + d()[0] + ')', t: 'double' };
            case 'Ceiling': return { c: 'Math.ceil(' + d()[0] + ')', t: 'double' };
            case 'Round': return { c: '__C.roundCs(' + A('double', 'int').join(', ') + ')', t: 'double' };
            case 'Truncate': return { c: 'Math.trunc(' + d()[0] + ')', t: 'double' };
            case 'Clamp': {
              const xs = args.map(a => this.ex(a));
              return { c: 'Math.min(Math.max(' + xs[0].c + ', ' + xs[1].c + '), ' + xs[2].c + ')', t: xs.some(x => x.t === 'double') ? 'double' : 'int' };
            }
            case 'Sign': return { c: 'Math.sign(' + d()[0] + ')', t: 'int' };
            case 'Sin': case 'Cos': case 'Tan': case 'Log': case 'Log10': case 'Exp': return { c: 'Math.' + n.toLowerCase() + '(' + d()[0] + ')', t: 'double' };
          }
          break;
        }
        case 'int': case 'Int32': case 'long':
          if (n === 'Parse') return { c: '__C.parseInt(' + A('string')[0] + ')', t: cls === 'long' ? 'long' : 'int' };
          if (n === 'TryParse') {
            const p = this.argsCall({ ps: [{ t: 'string' }, { t: 'int', modo: 'out', nombre: 'result' }] }, args, l)[1];
            return { c: '__C.tryParse(__C.parseInt, ' + this.conv(args[0], 'string').c + ', ' + p + ', 0)', t: 'bool' };
          }
          break;
        case 'double': case 'Double': case 'decimal': case 'float':
          if (n === 'Parse') return { c: '__C.parseDbl(' + A('string')[0] + ')', t: 'double' };
          if (n === 'TryParse') {
            const p = this.argsCall({ ps: [{ t: 'string' }, { t: 'double', modo: 'out', nombre: 'result' }] }, args, l)[1];
            return { c: '__C.tryParse(__C.parseDbl, ' + this.conv(args[0], 'string').c + ', ' + p + ', 0)', t: 'bool' };
          }
          if (n === 'IsNaN') return { c: 'isNaN(' + A('double')[0] + ')', t: 'bool' };
          break;
        case 'bool': case 'Boolean':
          if (n === 'Parse') return { c: '__C.parseBool(' + A('string')[0] + ')', t: 'bool' };
          break;
        case 'char': case 'Char': {
          const re = { IsDigit: 'isdigit', IsLetter: 'isalpha', IsUpper: 'isupper', IsLower: 'islower', IsWhiteSpace: 'isspace', IsLetterOrDigit: 'isalnum', IsPunctuation: 'ispunct' }[n];
          if (re) return { c: '!!__C.' + re + '(' + A('char')[0] + ')', t: 'bool' };
          if (n === 'ToUpper' || n === 'ToLower') return { c: '__C.' + n.toLowerCase().replace('to', 'to') + '(' + A('char')[0] + ')', t: 'char' };
          break;
        }
        case 'String': case 'string':
          switch (n) {
            case 'Join': {
              const s = this.ex(args[0]);
              const sep = s.t === 'char' ? 'String.fromCharCode(' + s.c + ')' : s.c;
              if (args.length === 2) {
                const x = this.ex(args[1]);
                const el2 = elem(x.t);
                return { c: x.c + (x.t.startsWith('hset') ? '' : '') + '.map(__x => __C.cs(__x, ' + J(el2) + ')).join(' + sep + ')', t: 'string' };
              }
              return { c: '[' + args.slice(1).map(a => this.aTexto(this.ex(a))).join(', ') + '].join(' + sep + ')', t: 'string' };
            }
            case 'IsNullOrEmpty': return { c: '((__s) => __s == null || __s === "")(' + A('string')[0] + ')', t: 'bool' };
            case 'IsNullOrWhiteSpace': return { c: '((__s) => __s == null || __s.trim() === "")(' + A('string')[0] + ')', t: 'bool' };
            case 'Concat': return { c: '(' + args.map(a => this.aTexto(this.ex(a))).join(' + ') + ')', t: 'string' };
            case 'Format': return { c: '__C.format(' + A('string')[0] + ', [' + args.slice(1).map(a => {
              const x = this.ex(a);
              return '[' + x.c + ', ' + J(x.t) + ']';
            }).join(', ') + '])', t: 'string' };
            case 'Compare': return { c: '((__a, __b) => __a < __b ? -1 : __a > __b ? 1 : 0)(' + A('string', 'string').join(', ') + ')', t: 'int' };
            case 'Empty': return { c: '""', t: 'string' };
          }
          break;
        case 'Convert':
          switch (n) {
            case 'ToInt32': case 'ToInt64': {
              const x = this.ex(args[0]);
              if (x.t === 'string') return { c: '__C.parseInt(' + x.c + ')', t: 'int' };
              if (x.t === 'double') return { c: '__C.roundCs(' + x.c + ')', t: 'int' };
              return { c: '(+' + this.par(x.c) + ')', t: 'int' };
            }
            case 'ToDouble': case 'ToDecimal': {
              const x = this.ex(args[0]);
              if (x.t === 'string') return { c: '__C.parseDbl(' + x.c + ')', t: 'double' };
              return { c: '(+' + this.par(x.c) + ')', t: 'double' };
            }
            case 'ToString': return { c: T1(), t: 'string' };
            case 'ToBoolean': return { c: '__C.parseBool(' + A('string')[0] + ')', t: 'bool' };
            case 'ToChar': return { c: A('int')[0], t: 'char' };
          }
          break;
        case 'File':
          if (C_FILE[n]) return { c: '__C.File.' + n + '(' + args.map((a, i) => this.conv(a, C_FILE[n][0][i] || 'string').c).join(', ') + ')', t: C_FILE[n][1] };
          break;
        case 'Directory':
          if (C_DIR[n]) return { c: '__C.Directory.' + n + '(' + args.map(a => this.ex(a).c).join(', ') + ')', t: C_DIR[n] };
          break;
        case 'Path':
          if (['Combine', 'GetFileName', 'GetExtension', 'GetFileNameWithoutExtension', 'GetDirectoryName', 'Join'].indexOf(n) >= 0) return { c: '__C.Path.' + n + '(' + A('string', 'string', 'string', 'string').join(', ') + ')', t: 'string' };
          break;
        case 'Array':
          if (n === 'Sort') return { c: this.ex(args[0]).c + '.sort((__a, __b) => __a < __b ? -1 : __a > __b ? 1 : 0)', t: 'void' };
          if (n === 'Reverse') return { c: this.ex(args[0]).c + '.reverse()', t: 'void' };
          if (n === 'IndexOf') return { c: this.ex(args[0]).c + '.indexOf(' + this.ex(args[1]).c + ')', t: 'int' };
          if (n === 'Fill') return { c: this.ex(args[0]).c + '.fill(' + this.ex(args[1]).c + ')', t: 'void' };
          break;
        case 'Enumerable':
          if (n === 'Range') return { c: 'Array.from({ length: ' + A('int', 'int')[1] + ' }, (__x, __i) => ' + A('int')[0] + ' + __i)', t: 'list<int>' };
          if (n === 'Repeat') {
            const x = this.ex(args[0]);
            return { c: 'Array(' + A('auto', 'int')[1] + ').fill(' + x.c + ')', t: 'list<' + x.t + '>' };
          }
          break;
        case 'WebApplication':
          if (n === 'CreateBuilder') return { c: 'new __C.WebApp()', t: 'webbuilder' };
          if (n === 'Create') return { c: 'new __C.WebApp()', t: 'webapp' };
          break;
        case 'Results':
          if (['Ok', 'NotFound', 'BadRequest', 'Created', 'Json', 'Text', 'Unauthorized', 'NoContent'].indexOf(n) >= 0) return { c: '__C.Results.' + n + '(' + args.map(a => this.ex(a).c).join(', ') + ')', t: 'iresult' };
          break;
        case 'JsonSerializer':
          if (n === 'Serialize') return { c: '__C.json(' + this.ex(args[0]).c + ')', t: 'string' };
          break;
        case 'Environment':
          if (n === 'Exit') return { c: '__C.salir(' + A('int')[0] + ')', t: 'void' };
          break;
      }
      if (['Console', 'Math', 'Convert', 'File', 'Directory', 'Path', 'Array', 'Enumerable', 'String', 'string', 'int', 'double', 'char', 'bool', 'Results', 'WebApplication', 'JsonSerializer', 'Environment', 'Char'].indexOf(cls) >= 0) this.err(cls + ' no tiene el método ' + n + (cls === 'Console' && n === 'Writeline' ? '. ¿Querías WriteLine (con L mayúscula)?' : cls === 'Console' && n === 'writeLine' ? '. Va con mayúscula: WriteLine' : ''), l);
      return null;
    }
    miembro(e) {
      const l = e.l;
      if (this.L === 'cs' && e.o.k === 'id' && !this.busca(e.o.n) && !this.globales[e.o.n] && !(this.clase && this.campo(this.clase, e.o.n))) {
        const st = this.propEstatica(e.o.n, e.n, l);
        if (st) return st;
        if (this.enums[e.o.n]) {
          const x = this.enums[e.o.n].vals.find(z => z[0] === e.n);
          if (!x) this.err(e.o.n + ' no tiene el valor ' + e.n, l);
          return { c: String(x[1]), t: 'enum:' + e.o.n };
        }
      }
      const o = this.ex(e.o);
      let t = o.t;
      let oc = o.c;
      if (t.startsWith('tipo:')) {
        const k = this.clases[t.slice(5)];
        const c = k ? this.campo(k, e.n) : null;
        if (!c || !c.est) this.err((k ? k.nombre : t.slice(5)) + ' no tiene el atributo static ' + e.n, l);
        this.puedeVer(c, l, e.n);
        const lv = this.lvCampo('C_' + c.clase.nombre, c, e.n, l);
        return { c: lv.get, t: c.t, lv };
      }
      if (t.startsWith('this:')) t = t.slice(5);
      else if (e.op === '->') {
        if (!t.startsWith('ptr<')) this.err('-> es para punteros. Usa . (punto)', l);
        t = elem(t);
        oc = '__C.dr(' + oc + ')';
      } else if (t.startsWith('ptr<') && this.L !== 'cs') this.err('Es un puntero: usa -> en vez de .', l);
      const k = this.clasDe(t);
      if (k) {
        const c = this.campo(k, e.n);
        if (!c) {
          if (this.metodos(k, e.n).length) this.err(e.n + ' es un método: llámalo con paréntesis ' + e.n + '()', l);
          if (this.esExc(k) && (e.n === 'Message')) return { c: oc + '.f_Message', t: 'string' };
          this.err(k.nombre + ' no tiene el atributo «' + e.n + '»', l);
        }
        if (c.est && this.L === 'cs') this.err(e.n + ' es static: úsalo con ' + c.clase.nombre + '.' + e.n, l);
        this.puedeVer(c, l, e.n);
        const lv = this.lvCampo(oc, c, e.n, l);
        return { c: e.op === '?.' ? oc + '?.' + c.js : lv.get, t: c.t, lv };
      }
      if (t === 'dirent') return { c: oc + '.d_name', t: 'arr<char>' };
      if (/^(pair|mapit)</.test(t)) {
        const [, ga] = gen1(t);
        if (e.n !== 'first' && e.n !== 'second') this.err('Un pair solo tiene first y second', l);
        return { c: oc + '.' + e.n, t: ga[e.n === 'first' ? 0 : 1], lv: { get: oc + '.' + e.n, set: x => '(' + oc + '.' + e.n + ' = ' + x + ')', t: ga[e.n === 'first' ? 0 : 1], ptr: () => 'new __C.P(' + oc + ', ' + J(e.n) + ')' } };
      }
      if (this.L === 'cs') {
        const [b, ga] = gen1(t);
        if (t === 'string' && e.n === 'Length') return { c: oc + '.length', t: 'int' };
        if ((b === 'arr') && e.n === 'Length') return { c: oc + '.length', t: 'int' };
        if ((b === 'list' || b === 'queue' || b === 'stack') && e.n === 'Count') return { c: oc + '.length', t: 'int' };
        if ((b === 'dict') && e.n === 'Count') return { c: oc + '.size', t: 'int' };
        if ((b === 'hset') && e.n === 'Count') return { c: oc + '.size', t: 'int' };
        if (b === 'dict' && e.n === 'Keys') return { c: 'Array.from(' + oc + '.keys())', t: 'list<' + ga[0] + '>' };
        if (b === 'dict' && e.n === 'Values') return { c: 'Array.from(' + oc + '.values())', t: 'list<' + ga[1] + '>' };
        if (b === 'kv' && (e.n === 'Key' || e.n === 'Value')) return { c: oc + '.f_' + e.n, t: ga[e.n === 'Key' ? 0 : 1] };
        if (t === 'sb' && e.n === 'Length') return { c: oc + '.s.length', t: 'int' };
        if (t.startsWith('exc:') && e.n === 'Message') return { c: oc + '.f_Message', t: 'string' };
        if (t.startsWith('exc:') && e.n === 'InnerException') return { c: oc + '.f_InnerException', t: 'exc:Exception' };
        if (t === 'object' || t === 'auto') return { c: oc + '.f_' + e.n, t: 'auto' };
        if (t === 'sreader' && e.n === 'EndOfStream') return { c: '(' + oc + '.pos >= ' + oc + '.contenido().length)', t: 'bool' };
        if (NUM.has(t) && e.n === 'Length') this.err('Un número no tiene Length', l);
      }
      if (this.L === 'cpp' && t === 'string') this.err('Faltan paréntesis: ' + e.n + '()', l);
      if (this.L === 'cpp' && /^(vector|map)/.test(t)) this.err('Faltan paréntesis: ' + e.n + '()', l);
      this.err((this.bonito(t) || 'Esto') + ' no tiene «' + e.n + '»', l);
    }
    propEstatica(cls, n, l) {
      if (cls === 'Math' && n === 'PI') return { c: 'Math.PI', t: 'double' };
      if (cls === 'Math' && n === 'E') return { c: 'Math.E', t: 'double' };
      if ((cls === 'int' || cls === 'Int32') && n === 'MaxValue') return { c: '2147483647', t: 'int' };
      if ((cls === 'int' || cls === 'Int32') && n === 'MinValue') return { c: '-2147483648', t: 'int' };
      if (cls === 'double' && n === 'MaxValue') return { c: 'Number.MAX_VALUE', t: 'double' };
      if (cls === 'double' && n === 'PositiveInfinity') return { c: 'Infinity', t: 'double' };
      if ((cls === 'string' || cls === 'String') && n === 'Empty') return { c: '""', t: 'string' };
      if (cls === 'Environment' && n === 'NewLine') return { c: '"\\n"', t: 'string' };
      if (cls === 'StringSplitOptions') return { c: J(n), t: 'opt' };
      return null;
    }
    nuevo(e, op) {
      const l = e.l;
      let t = e.t ? this.norm(e.t) : op && op.esperado ? op.esperado : e.tObj;
      if (!t || t === 'auto') this.err('new() necesita saber el tipo: escribe new Tipo(...)', l);
      if (this.L === 'cpp' && e.t) {
        const base = this.norm(Object.assign({}, e.t, { ptr: 0 }));
        const k = this.clasDe(base);
        const v = k ? this.nuevoObj(k, e.args, l) : e.args.length ? this.conv(e.args[0], base).c : this.def(base);
        return { c: 'new __C.P([' + v + '], 0)', t: 'ptr<' + base + '>' };
      }
      if (t.startsWith('exc:')) {
        const n = t.slice(4);
        return { c: 'new __C.X.' + n + '().__k' + e.args.length + '(' + e.args.map(a => this.aTexto(this.ex(a))).join(', ') + ')', t };
      }
      const k = this.clasDe(t);
      if (k) {
        let c = this.nuevoObj(k, e.args, l);
        if (e.ini && e.ini.props.length) {
          const v = this.tmp();
          this.hoist.add(v);
          c = '((' + v + ' = ' + c + '), ' + e.ini.props.map(([n, x]) => {
            const f = this.campo(k, n);
            if (!f) this.err(k.nombre + ' no tiene «' + n + '»', l);
            if (f.prop && !f.setAcc && f.prop.auto) {}
            this.puedeVer(f, l, n);
            return v + '.' + f.js + ' = ' + this.conv(x, f.t).c;
          }).join(', ') + ', ' + v + ')';
        }
        return { c, t };
      }
      const [b, ga] = gen1(t);
      const ini = e.ini;
      switch (b) {
        case 'list': case 'queue': case 'stack': {
          let base = e.args.length && !NUM.has(this.tipoDe(e.args[0])) ? this.ex(e.args[0]).c + '.slice()' : '[]';
          if (ini && ini.items.length) base = '[' + ini.items.map(x => this.conv(x, ga[0]).c).join(', ') + ']';
          return { c: base, t };
        }
        case 'dict': {
          const pares = ini ? ini.pares.map(([k, v]) => '[' + this.conv(k, ga[0]).c + ', ' + this.conv(v, ga[1]).c + ']') : [];
          return { c: 'new Map([' + pares.join(', ') + '])', t };
        }
        case 'hset': return { c: 'new Set(' + (ini ? '[' + ini.items.map(x => this.conv(x, ga[0]).c).join(', ') + ']' : e.args.length ? this.ex(e.args[0]).c : '') + ')', t };
      }
      if (t === 'sb') return { c: 'new __C.SB(' + (e.args.length ? this.aTexto(this.ex(e.args[0])) : '') + ')', t };
      if (t === 'random') return { c: 'new __C.Rnd(' + (e.args.length ? this.ex(e.args[0]).c : '') + ')', t };
      if (t === 'string') {
        if (e.args.length === 2) return { c: 'String.fromCharCode(' + A1(this, e.args[0], 'char') + ').repeat(' + A1(this, e.args[1], 'int') + ')', t };
        return { c: '(' + this.ex(e.args[0]).c + ').map(__x => String.fromCharCode(__x)).join("")', t };
      }
      if (t === 'swriter') return { c: '((__f) => { if (!__f) throw __C.lanza("DirectoryNotFoundException", "Could not find a part of the path."); return __f; })(__C.fopen(' + this.ex(e.args[0]).c + ', ' + (e.args[1] && this.tipoDe(e.args[1]) === 'bool' ? '(' + this.ex(e.args[1]).c + ' ? "a" : "w")' : '"w"') + '))', t };
      if (t === 'sreader') return { c: '((__f) => { if (!__f) throw __C.lanza("FileNotFoundException", "Could not find file \'/app/" + ' + this.ex(e.args[0]).c + ' + "\'."); return __f; })(__C.fopen(' + this.ex(e.args[0]).c + ', "r"))', t };
      if (t === 'object') return { c: '({})', t };
      this.err('No se puede crear un ' + this.bonito(t) + ' con new', l);
    }
    nuevoArr(e, op) {
      const l = e.l;
      if (!e.t) {
        const xs = e.items.map(x => this.ex(x));
        const t0 = xs.length ? xs[0].t : 'int';
        return { c: '[' + xs.map(x => x.c).join(', ') + ']', t: 'arr<' + t0 + '>' };
      }
      const base = this.norm(e.t);
      if (this.L === 'cpp') {
        const n = this.conv(e.tam, 'int').c;
        return { c: 'new __C.P(__C.arr(' + n + ', ' + (this.esValor(base) ? '() => ' + this.def(base) : this.def(base)) + '), 0)', t: 'ptr<' + base + '>' };
      }
      let t = base;
      for (let i = 0; i < e.dims; i++) t = 'arr<' + t + '>';
      if (e.items) return { c: '[' + e.items.map(x => (x.k === 'lista' ? this.lista(x, elem(t)).c : this.conv(x, elem(t)).c)).join(', ') + ']', t };
      if (e.tams.length > 1 && e.tams[1]) this.err('Cobalto no conoce los arreglos [,] multidimensionales. Usa int[][] (arreglo de arreglos)', l);
      const n = this.conv(e.tam, 'int').c;
      const df = e.dims > 1 ? 'null' : this.L === 'cs' && base === 'string' ? 'null' : this.def(base);
      return { c: '__C.arr(' + n + ', ' + df + ')', t };
    }
  }
  const A1 = (g, a, t) => g.conv(a, t).c;
  const C_FILE = {
    WriteAllText: [['string', 'string'], 'void'],
    AppendAllText: [['string', 'string'], 'void'],
    ReadAllText: [['string'], 'string'],
    ReadAllLines: [['string'], 'arr<string>'],
    WriteAllLines: [['string', 'auto'], 'void'],
    AppendAllLines: [['string', 'auto'], 'void'],
    Exists: [['string'], 'bool'],
    Delete: [['string'], 'void'],
    Copy: [['string', 'string', 'bool'], 'void'],
    Move: [['string', 'string'], 'void']
  };
  const C_DIR = { CreateDirectory: 'void', Exists: 'bool', GetFiles: 'arr<string>', GetDirectories: 'arr<string>', Delete: 'void', GetCurrentDirectory: 'string' };

  CLike.compilar = (src, lang, op) => {
    try {
      const toks = lex(String(src || ''), lang);
      const ast = new Parser(toks, lang).programa();
      if (lang !== 'cs' && !ast.incluidos.length && /\b(printf|cout|scanf)\b/.test(src)) {
        throw new ErrC(lang === 'c' ? 'Falta #include <stdio.h> al principio para usar printf' : 'Falta #include <iostream> al principio para usar cout', 1);
      }
      const g = new Gen(ast, lang, op);
      return { js: g.gen() };
    } catch (e) {
      if (e instanceof ErrC) return { error: { tipo: 'Error de compilación', msg: e.message, linea: e.linea || null } };
      return { error: { tipo: 'Error de compilación', msg: 'Cobalto no pudo entender este código: ' + (e && e.message ? e.message : String(e)), linea: null, interno: true, stack: e && e.stack } };
    }
  };
  if (typeof Lenguajes !== 'undefined' && !Lenguajes.__clike) {
    const original = Lenguajes.compilar;
    const MAPA = { c: 'c', cpp: 'cpp', csharp: 'cs' };
    Lenguajes.compilar = (src, lang, entradas, op) => (MAPA[lang] ? CLike.compilar(src, MAPA[lang], Object.assign({}, op || {}, { entradas: entradas || [] })) : original(src, lang, entradas, op));
    Lenguajes.__clike = true;
  }
})();
