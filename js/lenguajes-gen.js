(() => {
  const { ErrComp, lex, Parser, NOMBRE } = Lenguajes;
  const RES = new Set(['arguments', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default', 'delete', 'do', 'else', 'enum', 'eval', 'export', 'extends', 'false', 'finally', 'for', 'function', 'if', 'implements', 'import', 'in', 'instanceof', 'interface', 'let', 'new', 'null', 'package', 'private', 'protected', 'public', 'return', 'static', 'super', 'switch', 'this', 'throw', 'true', 'try', 'typeof', 'var', 'void', 'while', 'with', 'yield', 'undefined', 'NaN', 'Infinity', 'console', 'Math', 'Object', 'Array', 'String', 'Number', 'Boolean', 'Map', 'Set', 'JSON', 'window', 'self', 'globalThis', 'Promise', 'Error', 'Date', 'RegExp', 'Symbol', 'Function', 'require', 'module', 'exports', 'process', 'constructor', 'prototype']);
  const jsId = n => (RES.has(n) ? n + '_' : n);
  const EXC = new Set(['IOException', 'FileNotFoundException', 'NoSuchFileException', 'FileAlreadyExistsException', 'DirectoryNotEmptyException', 'Exception', 'RuntimeException', 'ArithmeticException', 'ArrayIndexOutOfBoundsException', 'StringIndexOutOfBoundsException', 'IndexOutOfBoundsException', 'NullPointerException', 'NumberFormatException', 'IllegalArgumentException', 'IllegalStateException', 'UnsupportedOperationException', 'ClassCastException', 'NoSuchElementException', 'InputMismatchException', 'Throwable', 'Error', 'StackOverflowError', 'NotImplementedError', 'ConcurrentModificationException']);
  const PRIM = { int: 'int', short: 'int', byte: 'int', Integer: 'int', Short: 'int', Byte: 'int', Int: 'int', Int8: 'int', Int16: 'int', Int32: 'int', Int64: 'int', UInt: 'int', UInt8: 'int', long: 'long', Long: 'long', double: 'double', float: 'double', Double: 'double', Float: 'double', CGFloat: 'double', boolean: 'bool', Boolean: 'bool', Bool: 'bool', char: 'char', Character: 'char', Char: 'char', String: 'string', CharSequence: 'string', Substring: 'string', void: 'void', Void: 'void', Unit: 'void', Object: 'any', Any: 'any', AnyObject: 'any', Nothing: 'void', Number: 'double' };
  const partir = (s, sep) => {
    const r = [];
    let p = 0;
    let ini = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '<' || c === '[' || c === '(') p++;
      else if (c === '>' || c === ']' || c === ')') p--;
      else if (c === sep && p === 0) {
        r.push(s.slice(ini, i));
        ini = i + 1;
      }
    }
    r.push(s.slice(ini));
    return r.map(x => x.trim()).filter(x => x !== '');
  };
  function normTipo(t, lang) {
    if (!t) return null;
    t = String(t).trim();
    let opt = false;
    if (lang !== 'java' && /\?$/.test(t)) {
      opt = true;
      t = t.replace(/\?+$/, '');
    }
    let r;
    if (/^fn\(/.test(t)) r = 'fn';
    else if (lang === 'swift' && /^\[.*\]$/.test(t)) {
      const k = partir(t.slice(1, -1), ':');
      r = k.length === 2 ? 'map<' + normTipo(k[0], lang) + ',' + normTipo(k[1], lang) + '>' : 'list<' + normTipo(t.slice(1, -1), lang) + '>';
    } else if (/^\(.*\)$/.test(t)) r = 'tupla';
    else if (/\[\]$/.test(t)) r = 'array<' + normTipo(t.slice(0, -2), lang) + '>';
    else {
      const m = /^([\w.$À-ɏ]+)(?:<(.*)>)?$/.exec(t);
      if (!m) r = 'any';
      else {
        const base = m[1].replace(/^(java\.util\.|java\.lang\.|kotlin\.collections\.|kotlin\.)/, '');
        const a = m[2] ? partir(m[2], ',').map(x => normTipo(x, lang) || 'any') : [];
        if (Object.prototype.hasOwnProperty.call(PRIM, base)) r = PRIM[base];
        else if (base === 'var') r = null;
        else if (/^(List|ArrayList|LinkedList|MutableList|Collection|MutableCollection|Iterable|Sequence|ArrayDeque|Stack|Vector|Queue|Deque)$/.test(base)) r = 'list<' + (a[0] || 'any') + '>';
        else if (/^(Map|HashMap|LinkedHashMap|TreeMap|MutableMap|SortedMap|Dictionary)$/.test(base)) r = 'map<' + (a[0] || 'any') + ',' + (a[1] || 'any') + '>';
        else if (/^(Set|HashSet|LinkedHashSet|TreeSet|MutableSet|SortedSet)$/.test(base)) r = 'set<' + (a[0] || 'any') + '>';
        else if (base === 'Array') r = 'array<' + (a[0] || 'any') + '>';
        else if (/^(Int|Double|Boolean|Char|Long|Float)Array$/.test(base)) r = 'array<' + PRIM[base.replace('Array', '')] + '>';
        else if (base === 'Pair' && a.length === 2) r = 'par<' + a[0] + ',' + a[1] + '>';
        else if ((base === 'Map.Entry' || base === 'Entry') && a.length === 2) r = 'entrada<' + a[0] + ',' + a[1] + '>';
        else if (base === 'Pair' || base === 'Triple' || base === 'Map.Entry' || base === 'Entry') r = 'pair';
        else if (/^(IntRange|ClosedRange|Range|CharRange|ClosedFloatingPointRange|StrideTo|StrideThrough)$/.test(base)) r = 'rango<int>';
        else if (base === 'Optional') r = 'opt<' + (a[0] || 'any') + '>';
        else if (base === 'Scanner' || base === 'Random' || base === 'StringBuilder') r = base;
        else r = base;
      }
    }
    if (r === null) return null;
    return opt && !/^opt</.test(r) ? 'opt<' + r + '>' : r;
  }
  const elemDe = t => {
    const m = /^(?:list|array|set|opt|rango)<(.*)>$/.exec(t || '');
    return m ? m[1] : t === 'string' ? 'char' : null;
  };
  const mapaKV = t => {
    const m = /^map<(.*)>$/.exec(t || '');
    if (!m) return ['any', 'any'];
    const p = partir(m[1], ',');
    return [p[0] || 'any', p[1] || 'any'];
  };
  const esOpt = t => /^opt<.*>$/.test(t || '');
  const sinOpt = t => (esOpt(t) ? elemDe(t) : t);
  const esEntero = t => t === 'int' || t === 'long';
  const esNumT = (t, lang) => t === 'int' || t === 'long' || t === 'double' || (t === 'char' && lang === 'java');
  const esPrim = t => ['int', 'long', 'double', 'bool', 'string', 'char', 'null'].indexOf(t) >= 0;
  const mayor = (a, b) => (a === 'double' || b === 'double' ? 'double' : a === 'long' || b === 'long' ? 'long' : 'int');
  const comun = ts => {
    const v = ts.filter(Boolean);
    if (!v.length) return 'any';
    if (v.every(x => x === v[0])) return v[0];
    if (v.every(x => esNumT(x, 'java'))) return mayor(...v);
    return 'any';
  };
  const NOMT = { int: 'Int', long: 'Long', double: 'Double', bool: 'Boolean', string: 'String', char: 'Char' };
  const nomTipo = (t, lang) => {
    if (!t) return '?';
    if (esOpt(t)) return nomTipo(elemDe(t), lang) + '?';
    if (lang === 'java') return { int: 'int', long: 'long', double: 'double', bool: 'boolean', string: 'String', char: 'char' }[t] || t;
    if (lang === 'swift') return { int: 'Int', long: 'Int', double: 'Double', bool: 'Bool', string: 'String', char: 'Character' }[t] || t;
    return NOMT[t] || t;
  };
  const distancia = (a, b) => {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i].concat(Array(b.length).fill(0)));
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1].toLowerCase() === b[j - 1].toLowerCase() ? 0 : 1));
    return d[a.length][b.length];
  };
  const RET_JAVA = {
    str: { length: 'int', charAt: 'char', indexOf: 'int', lastIndexOf: 'int', compareTo: 'int', compareToIgnoreCase: 'int', contains: 'bool', equals: 'bool', equalsIgnoreCase: 'bool', startsWith: 'bool', endsWith: 'bool', isEmpty: 'bool', isBlank: 'bool', matches: 'bool', substring: 'string', toUpperCase: 'string', toLowerCase: 'string', trim: 'string', strip: 'string', replace: 'string', replaceAll: 'string', repeat: 'string', concat: 'string', split: 'array<string>', toCharArray: 'array<char>', hashCode: 'int', toString: 'string' },
    list: { size: 'int', isEmpty: 'bool', contains: 'bool', indexOf: 'int', lastIndexOf: 'int', add: 'bool', equals: 'bool', toString: 'string' },
    map: { size: 'int', isEmpty: 'bool', containsKey: 'bool', containsValue: 'bool', toString: 'string' },
    set: { size: 'int', isEmpty: 'bool', contains: 'bool', add: 'bool', remove: 'bool', toString: 'string' }
  };
  const RET_KT = {
    str: { length: 'int', indexOf: 'int', lastIndexOf: 'int', count: 'int', compareTo: 'int', code: 'int', digitToInt: 'int', contains: 'bool', startsWith: 'bool', endsWith: 'bool', isEmpty: 'bool', isNotEmpty: 'bool', isBlank: 'bool', isNotBlank: 'bool', equals: 'bool', isDigit: 'bool', isLetter: 'bool', isLetterOrDigit: 'bool', isUpperCase: 'bool', isLowerCase: 'bool', isWhitespace: 'bool', any: 'bool', all: 'bool', none: 'bool', uppercase: 'string', lowercase: 'string', toUpperCase: 'string', toLowerCase: 'string', capitalize: 'string', replaceFirstChar: 'string', substring: 'string', trim: 'string', trimStart: 'string', trimEnd: 'string', replace: 'string', reversed: 'string', repeat: 'string', padStart: 'string', padEnd: 'string', take: 'string', drop: 'string', takeLast: 'string', dropLast: 'string', filter: 'string', format: 'string', trimIndent: 'string', trimMargin: 'string', toString: 'string', toInt: 'int', toLong: 'long', toDouble: 'double', toIntOrNull: 'opt<int>', toDoubleOrNull: 'opt<double>', toBoolean: 'bool', split: 'list<string>', lines: 'list<string>', toList: 'list<char>', first: 'char', last: 'char', uppercaseChar: 'char', lowercaseChar: 'char', firstOrNull: 'opt<char>', lastOrNull: 'opt<char>', get: 'char', plus: 'string' },
    list: { size: 'int', indexOf: 'int', lastIndexOf: 'int', indexOfFirst: 'int', count: 'int', contains: 'bool', isEmpty: 'bool', isNotEmpty: 'bool', any: 'bool', all: 'bool', none: 'bool', add: 'bool', remove: 'bool', containsAll: 'bool', equals: 'bool', average: 'double', joinToString: 'string', toString: 'string', contentToString: 'string', removeAll: 'bool' },
    map: { size: 'int', count: 'int', containsKey: 'bool', containsValue: 'bool', contains: 'bool', isEmpty: 'bool', isNotEmpty: 'bool', any: 'bool', all: 'bool', toString: 'string' },
    set: { size: 'int', contains: 'bool', isEmpty: 'bool', isNotEmpty: 'bool', add: 'bool', remove: 'bool', count: 'int', any: 'bool', all: 'bool', joinToString: 'string' },
    num: { toInt: 'int', toLong: 'long', toDouble: 'double', toFloat: 'double', toString: 'string', toChar: 'char', roundToInt: 'int', pow: 'double', compareTo: 'int', absoluteValue: null, coerceIn: null, coerceAtLeast: null, coerceAtMost: null, rem: null, mod: null, plus: null, minus: null, times: null },
    rango: { contains: 'bool', count: 'int', sum: 'int', isEmpty: 'bool' }
  };
  const RET_SW = {
    str: { count: 'int', isEmpty: 'bool', hasPrefix: 'bool', hasSuffix: 'bool', contains: 'bool', allSatisfy: 'bool', uppercased: 'string', lowercased: 'string', capitalized: 'string', 'replacingOccurrences:of:with': 'string', prefix: 'string', suffix: 'string', dropFirst: 'string', dropLast: 'string', 'trimmingCharacters:in': 'string', filter: 'string', description: 'string', 'split:separator': 'list<string>', split: 'list<string>', 'components:separatedBy': 'list<string>', reversed: 'list<char>', sorted: 'list<char>', first: 'opt<char>', last: 'opt<char>', isNumber: 'bool', isLetter: 'bool', isUppercase: 'bool', isLowercase: 'bool', isWhitespace: 'bool', isPunctuation: 'bool', wholeNumberValue: 'opt<int>', asciiValue: 'opt<int>' },
    list: { count: 'int', isEmpty: 'bool', contains: 'bool', 'contains:where': 'bool', allSatisfy: 'bool', 'firstIndex:of': 'opt<int>', 'firstIndex:where': 'opt<int>', 'lastIndex:of': 'opt<int>', joined: 'string', 'joined:separator': 'string', description: 'string', 'count:where': 'int' },
    map: { count: 'int', isEmpty: 'bool', description: 'string' },
    set: { count: 'int', isEmpty: 'bool', contains: 'bool' },
    num: { 'isMultiple:of': 'bool', rounded: 'double', squareRoot: 'double', 'truncatingRemainder:dividingBy': 'double', description: 'string' },
    rango: { contains: 'bool', count: 'int' }
  };
  const ELEM_RET = {
    java: { get: 'e', remove: 'e', set: 'e', getFirst: 'e', getLast: 'e' },
    kotlin: { get: 'e', first: 'e', last: 'e', random: 'e', removeAt: 'e', removeFirst: 'e', removeLast: 'e', set: 'e', elementAt: 'e', single: 'e', reduce: 'e', maxBy: 'e', minBy: 'e', firstOrNull: 'oe', lastOrNull: 'oe', getOrNull: 'oe', find: 'oe', findLast: 'oe', maxOrNull: 'oe', minOrNull: 'oe', maxByOrNull: 'oe', minByOrNull: 'oe', max: 'e', min: 'e', sum: 'e', filter: 'l', filterNot: 'l', sorted: 'l', sortedDescending: 'l', sortedBy: 'l', sortedByDescending: 'l', reversed: 'l', distinct: 'l', take: 'l', drop: 'l', takeLast: 'l', dropLast: 'l', toMutableList: 'l', toList: 'l', shuffled: 'l', plus: 'l', minus: 'l', subList: 'l', filterIndexed: 'l', takeWhile: 'l', filterNotNull: 'l', toSet: 's', toMutableSet: 's' },
    swift: { 'remove:at': 'e', removeLast: 'e', removeFirst: 'e', min: 'oe', max: 'oe', randomElement: 'oe', 'first:where': 'oe', sorted: 'l', 'sorted:by': 'l', reversed: 'l', filter: 'l', shuffled: 'l', prefix: 'l', suffix: 'l', dropFirst: 'l', dropLast: 'l' }
  };
  const KT_FIRMAS = { joinToString: ['separator', 'prefix', 'postfix', 'limit', 'truncated', 'transform'], padStart: ['length', 'padChar'], padEnd: ['length', 'padChar'], substring: ['startIndex', 'endIndex'], contains: ['other', 'ignoreCase'], replace: ['oldValue', 'newValue', 'ignoreCase'], equals: ['other', 'ignoreCase'], split: ['delimiters'] };

  class Gen {
    constructor(ast, lang) {
      this.ast = ast;
      this.L = lang;
      this.clases = Object.create(null);
      this.funcs = Object.create(null);
      this.ambitos = [new Map()];
      this.clase = null;
      this.estatico = false;
      this.tmp = 0;
      this.romper = [];
      this.enLambda = 0;
      this.ctxTipo = null;
    }
    err(m, l) { throw new ErrComp(m, l); }
    nuevoTmp() { return '__t' + (++this.tmp); }
    abrir() { this.ambitos.push(new Map()); }
    cerrar() { this.ambitos.pop(); }
    declarar(n, t, extra) {
      const top = this.ambitos[this.ambitos.length - 1];
      const prev = this.buscar(n);
      let js = jsId(n);
      if (prev && prev.pre && top.has(n)) js = prev.js;
      else if (prev) js = jsId(n) + '__' + (++this.tmp);
      const info = Object.assign({ t: t || 'any', js }, extra || {});
      top.set(n, info);
      return info;
    }
    buscar(n) {
      for (let i = this.ambitos.length - 1; i >= 0; i--) if (this.ambitos[i].has(n)) return this.ambitos[i].get(n);
      return null;
    }
    nombresVisibles() {
      const s = new Set();
      this.ambitos.forEach(a => a.forEach((v, k) => s.add(k)));
      if (this.clase) this.camposDe(this.clase).forEach(k => s.add(k));
      Object.keys(this.funcs).forEach(k => s.add(k));
      return Array.from(s);
    }
    sugerir(n) {
      const c = this.nombresVisibles().map(x => [x, distancia(x, n)]).filter(x => x[1] <= Math.max(1, Math.floor(n.length / 3))).sort((a, b) => a[1] - b[1]);
      return c.length ? ' ¿Quisiste decir «' + c[0][0] + '»?' : '';
    }
    recolectar() {
      const L = this.L;
      const reg = (c, externa) => {
        const info = { nombre: c.nombre, kind: c.kind, sup: null, campos: Object.create(null), metodos: Object.create(null), ctors: [], nodo: c, externa, inits: [] };
        if (L === 'swift') {
          info.sup = (c.conformidades || []).find(x => this.esClaseNodo(x)) || null;
          info.protocolos = c.conformidades || [];
        } else info.sup = c.sup || null;
        this.clases[c.nombre] = info;
        (c.clases || []).forEach(x => reg(x, c.nombre));
      };
      this.todas = [];
      const recorrer = c => {
        this.todas.push(c);
        (c.clases || []).forEach(recorrer);
      };
      this.ast.decls.filter(d => d.k === 'Clase').forEach(recorrer);
      this.nombresClase = new Set(this.todas.map(c => c.nombre));
      this.ast.decls.filter(d => d.k === 'Clase').forEach(c => reg(c, null));
      this.sobrecargados = new Set();
      this.todas.forEach(c => {
        const vistos = Object.create(null);
        (c.metodos || []).filter(m => !m.init).forEach(m => {
          if (vistos[m.nombre]) this.sobrecargados.add(m.nombre);
          vistos[m.nombre] = true;
        });
      });
      this.todas.forEach(c => {
        const info = this.clases[c.nombre];
        if (L === 'java' || L === 'kotlin') info.protocolos = (c.ints || []).map(x => String(x).replace(/<.*/, ''));
        if (c.kind === 'enum') info.casos = (c.casos || []).map(x => (typeof x === 'string' ? x : x.nombre));
        (c.campos || []).forEach(f => {
          info.campos[f.nombre] = { t: normTipo(f.tipo, L) || (f.init ? this.tipoRapido(f.init, c) : 'any'), estatico: !!f.estatico || (f.mods || []).indexOf('static') >= 0, mutable: L === 'java' ? !f.final : !!f.mutable, getter: !!f.getter, nodo: f };
        });
        if (c.ctorParams) c.ctorParams.forEach(p => {
          if (p.prop) info.campos[p.nombre] = { t: normTipo(p.tipo, L), estatico: false, mutable: p.prop === 'var' };
        });
        if (c.record) c.record.forEach(p => { info.campos[p.nombre] = { t: normTipo(p.tipo, L), estatico: false, mutable: false }; });
        const grupos = Object.create(null);
        (c.metodos || []).forEach(m => { (grupos[m.nombre] = grupos[m.nombre] || []).push(m); });
        Object.keys(grupos).forEach(n => {
          const g = grupos[n];
          info.metodos[n] = g.map(m => ({ nodo: m, params: m.params.map(p => ({ nombre: p.nombre, t: normTipo(p.tipo, L), def: p.def, etiqueta: p.etiqueta, vararg: p.vararg })), ret: m.ret ? normTipo(m.ret, L) : m.exprCuerpo ? undefined : 'void', estatico: !!m.estatico || (m.mods || []).indexOf('static') >= 0, js: this.sobrecargados.has(n) && !m.init ? this.firma(n, m.params) : jsId(n) }));
          if (L !== 'swift' && g.length > 1) {
            const fs = info.metodos[n].map(x => x.js);
            if (new Set(fs).size !== fs.length) this.err('Hay dos métodos «' + n + '» con los mismos tipos de parámetros en ' + c.nombre, g[1].l || c.l);
          }
        });
        if (L === 'java') {
          info.ctors = (c.ctors || []).map(k => ({ nodo: k, params: k.params.map(p => ({ nombre: p.nombre, t: normTipo(p.tipo, L) })), js: this.firma('__c', k.params) }));
          const fs = info.ctors.map(k => k.js);
          if (new Set(fs).size !== fs.length) this.err('Hay dos constructores de ' + c.nombre + ' con los mismos tipos de parámetros', c.l);
          if (c.record && !info.ctors.some(k => k.params.length === c.record.length)) info.ctors.push({ params: c.record.map(p => ({ nombre: p.nombre, t: normTipo(p.tipo, L) })), js: this.firma('__c', c.record), record: true });
          if (!info.ctors.length) info.ctors.push({ params: [], js: '__c0_', defecto: true });
        }
        if (L === 'swift') {
          const inits = (c.metodos || []).filter(m => m.init);
          info.metodos.init && delete info.metodos.init;
          if (inits.length) info.inits = inits.map(m => ({ nodo: m, params: m.params.map(p => ({ nombre: p.nombre, t: normTipo(p.tipo, L), def: p.def, etiqueta: p.etiqueta })), js: '__init_' + m.params.map(p => p.etiqueta || '_').join('_') }));
          else if (c.kind === 'struct' || c.kind === 'class') {
            const almacenados = (c.campos || []).filter(f => !f.getter && !(f.mods || []).some(x => x === 'static'));
            if (c.kind === 'struct') info.inits = [{ memberwise: true, params: almacenados.map(f => ({ nombre: f.nombre, t: info.campos[f.nombre].t, def: f.init ? { k: 'Defecto' } : null, etiqueta: f.nombre })), js: '__init_' + almacenados.map(f => f.nombre).join('_') }];
            else if (info.sup) {
              info.inits = null;
              if (almacenados.some(f => !f.init && !normTipo(f.tipo, L).startsWith('opt<'))) this.err('La clase ' + c.nombre + ' tiene propiedades sin valor inicial. Dales un valor o escribe un init', c.l);
            } else {
              if (almacenados.some(f => !f.init && !String(normTipo(f.tipo, L)).startsWith('opt<'))) this.err('La clase ' + c.nombre + ' necesita un init porque «' + almacenados.find(f => !f.init && !String(normTipo(f.tipo, L)).startsWith('opt<')).nombre + '» no tiene valor inicial', c.l);
              info.inits = [{ params: [], js: '__init_', defecto: true }];
            }
            if (c.kind === 'struct' && almacenados.some(f => f.init)) info.inits.push({ memberwiseVacio: true, params: [], js: '__init_', defecto: true, oculto: !almacenados.every(f => f.init) });
          }
        }
        if (L === 'kotlin') info.ctorParams = (c.ctorParams || []).map(p => ({ nombre: p.nombre, t: normTipo(p.tipo, L), def: p.def }));
      });
      this.ast.decls.filter(d => d.k === 'Func').forEach(f => {
        const previo = this.funcs[f.nombre];
        const info = { nodo: f, params: f.params.map(p => ({ nombre: p.nombre, t: normTipo(p.tipo, L), def: p.def, etiqueta: p.etiqueta, vararg: p.vararg })), ret: f.ret ? normTipo(f.ret, L) : f.exprCuerpo ? undefined : 'void', js: jsId(f.nombre) };
        if (previo) {
          const lista = Array.isArray(previo) ? previo : [previo];
          lista.push(info);
          this.funcs[f.nombre] = lista;
        } else this.funcs[f.nombre] = info;
      });
      Object.keys(this.funcs).forEach(n => {
        const v = this.funcs[n];
        if (Array.isArray(v)) {
          v.forEach(info => { info.js = this.firma(n, info.nodo.params); });
          const firmas = v.map(x => x.js);
          if (new Set(firmas).size !== firmas.length) this.err('Hay dos funciones llamadas ' + n + ' con los mismos parámetros', v[1].nodo.l);
        }
      });
    }
    firma(n, params) {
      if (this.L === 'swift') return jsId(n) + '__' + params.map(p => p.etiqueta || '_').join('_');
      return (n === '__c' ? '__c' : jsId(n) + '__') + params.length + '_' + params.map(p => String(normTipo(p.tipo, this.L) || 'any').replace(/\W+/g, '_')).join('_');
    }
    esClaseNodo(n) { return this.nombresClase && this.nombresClase.has(String(n).replace(/<.*/, '')) && this.todas.find(c => c.nombre === String(n).replace(/<.*/, '')).kind !== 'interface'; }
    tipoRapido(e, c) {
      if (!e) return 'any';
      if (e.k === 'Num') return e.tipo;
      if (e.k === 'Str' || e.k === 'Tpl') return 'string';
      if (e.k === 'Bool') return 'bool';
      if (e.k === 'Chr') return this.L === 'swift' ? 'string' : 'char';
      if (e.k === 'Nombre' && c && c.ctorParams) {
        const p = c.ctorParams.find(x => x.nombre === e.id);
        if (p) return normTipo(p.tipo, this.L) || 'any';
      }
      if (e.k === 'Llamada' && e.f.k === 'Nombre' && this.nombresClase && this.nombresClase.has(e.f.id)) return e.f.id;
      if (e.k === 'Nuevo' && this.nombresClase && this.nombresClase.has(e.clase)) return e.clase;
      if (e.k === 'Paren') return this.tipoRapido(e.e, c);
      if (e.k === 'Un' && e.op === '-') return this.tipoRapido(e.e, c);
      if (e.k === 'ListLit' && e.items.length) {
        const ts = e.items.map(x => this.tipoRapido(x, c));
        return ts.every(x => x === ts[0] && x !== 'any') ? 'list<' + ts[0] + '>' : 'any';
      }
      return 'any';
    }
    camposDe(cn) {
      const r = [];
      let c = this.clases[cn];
      const vistos = new Set();
      while (c && !vistos.has(c.nombre)) {
        vistos.add(c.nombre);
        Object.keys(c.campos).forEach(k => r.push(k));
        c = c.sup ? this.clases[c.sup] : null;
      }
      return r;
    }
    campo(cn, n) {
      let c = this.clases[cn];
      const vistos = new Set();
      while (c && !vistos.has(c.nombre)) {
        vistos.add(c.nombre);
        if (Object.prototype.hasOwnProperty.call(c.campos, n)) return Object.assign({ clase: c.nombre }, c.campos[n]);
        c = c.sup ? this.clases[c.sup] : null;
      }
      return null;
    }
    metodo(cn, n) {
      let c = this.clases[cn];
      const vistos = new Set();
      while (c && !vistos.has(c.nombre)) {
        vistos.add(c.nombre);
        if (Object.prototype.hasOwnProperty.call(c.metodos, n)) return { lista: c.metodos[n], clase: c.nombre };
        c = c.sup ? this.clases[c.sup] : null;
      }
      const buscarEn = (cn2, vistos2) => {
        const info = this.clases[cn2];
        if (!info) return null;
        for (const p of info.protocolos || []) {
          if (vistos2.has(p)) continue;
          vistos2.add(p);
          const pi = this.clases[p];
          if (pi && Object.prototype.hasOwnProperty.call(pi.metodos, n)) return { lista: pi.metodos[n], clase: p };
          const r = buscarEn(p, vistos2);
          if (r) return r;
        }
        return info.sup ? buscarEn(info.sup, vistos2) : null;
      };
      return buscarEn(cn, new Set());
    }
    esSubclase(a, b) {
      let c = this.clases[a];
      while (c) {
        if (c.nombre === b) return true;
        c = c.sup ? this.clases[c.sup] : null;
      }
      return false;
    }
    ln(l) { return l ? '__L.ln = ' + l + '; ' : ''; }
    gen(entradas, archivos) {
      this.recolectar();
      const L = this.L;
      const out = [];
      out.push('__L.salida = console; __L.iniciar(' + JSON.stringify(L) + ', ' + JSON.stringify(entradas || []) + '); __L.fsIni(' + JSON.stringify(archivos || null) + ');');
      out.push('try {');
      const ext = this.todas.find(c => c.kind === 'extension');
      if (ext) this.err('Cobalto aún no soporta extension. Escribe esas funciones dentro del struct o la clase', ext.l);
      const arriba = L === 'java' ? [] : this.ast.decls.filter(d => d.k === 'Var' || d.k === 'Destruct').concat(this.ast.stmts).sort((a, b) => (a.l || 0) - (b.l || 0));
      this.predeclarar(arriba);
      const ifaces = this.todas.filter(c => c.kind === 'interface' && (c.metodos || []).some(m => m.cuerpo || m.exprCuerpo));
      ifaces.forEach(c => out.push(this.interfaz(c)));
      const clases = this.ordenarClases(this.todas.filter(c => c.kind !== 'interface' && c.kind !== 'extension'));
      clases.forEach(c => out.push(this.clase_(c)));
      clases.forEach(c => {
        const vistos = new Set();
        const mezclar = p => {
          if (vistos.has(p)) return;
          vistos.add(p);
          if (ifaces.find(i => i.nombre === p)) out.push('__L.mezclar(' + jsId(c.nombre) + ', ' + jsId(p) + '__def);');
          const pi = this.clases[p];
          if (pi) (pi.protocolos || []).forEach(mezclar);
        };
        (this.clases[c.nombre].protocolos || []).forEach(mezclar);
      });
      if (L === 'java') {
        const main = this.todas.find(c => this.clases[c.nombre].metodos.main && this.clases[c.nombre].metodos.main.some(m => m.estatico));
        if (!main) this.err('Falta el método main. Todo programa de Java empieza en: public static void main(String[] args) { … }', 1);
        const mm = this.clases[main.nombre].metodos.main.find(m => m.estatico);
        out.push('__L.ln = 0; ' + jsId(main.nombre) + '.' + mm.js + '([]);');
      } else {
        arriba.forEach(s => out.push(this.sent(s)));
        this.ast.decls.filter(d => d.k === 'Func').forEach(f => out.push(this.funcion(f, this.funcs[f.nombre])));
        if (L === 'kotlin') {
          if (!this.funcs.main) this.err('Falta la función main. En Kotlin el programa empieza en: fun main() { … }', 1);
          const mi = Array.isArray(this.funcs.main) ? this.funcs.main[0] : this.funcs.main;
          out.push('__L.ln = 0; ' + mi.js + '(' + (mi.params.length ? '[]' : '') + ');');
        }
      }
      out.push('} catch (__e) {');
      out.push('  const __x = __L.nativo(__e);');
      out.push('  if (!(__x && __x.__salir)) { if (__x && typeof __x === "object" && !__x.__linea) __x.__linea = __L.ln; throw __x; }');
      out.push('} finally { __L.fin(); }');
      return out.join('\n');
    }
    predeclarar(lista) {
      const L = this.L;
      lista.forEach(s => {
        if (s.k === 'Var') {
          let t = normTipo(s.tipo, L);
          if (!t && s.init) {
            try {
              t = this.ex(s.init).t;
            } catch (e) {
              t = 'any';
            }
          }
          if (!t || t === 'null') t = 'any';
          this.declarar(s.nombre, t, { mutable: s.mutable, swiftLet: L === 'swift' && !s.mutable, pre: true });
        } else if (s.k === 'Destruct') s.nombres.forEach(n => { if (n !== '_') this.declarar(n, 'any', { mutable: s.mutable, pre: true }); });
      });
      this.tmp = 0;
    }
    interfaz(c) {
      const info = this.clases[c.nombre];
      const ant = this.clase;
      this.clase = c.nombre;
      this.estatico = false;
      const ms = [];
      (c.metodos || []).filter(m => m.cuerpo || m.exprCuerpo).forEach(m => {
        const mi = info.metodos[m.nombre].find(x => x.nodo === m);
        ms.push(this.funcion(m, mi, true));
      });
      (c.campos || []).filter(f => f.getter).forEach(f => ms.push('get ' + jsId(f.nombre) + '() ' + this.cuerpoGetter(f)));
      this.clase = ant;
      return 'const ' + jsId(c.nombre) + '__def = {\n' + ms.join(',\n') + '\n};';
    }
    ordenarClases(cs) {
      const r = [];
      const vistos = new Set();
      const visitar = c => {
        if (vistos.has(c.nombre)) return;
        vistos.add(c.nombre);
        const info = this.clases[c.nombre];
        if (info.sup) {
          const p = cs.find(x => x.nombre === info.sup);
          if (p) visitar(p);
        }
        r.push(c);
      };
      cs.forEach(visitar);
      return r;
    }
    funcion(f, info, comoMetodo) {
      if (Array.isArray(info)) info = info.find(x => x.nodo === f);
      const L = this.L;
      this.abrir();
      const ps = info.params.map((p, i) => {
        const d = this.declarar(p.nombre, p.vararg ? 'list<' + (p.t || 'any') + '>' : p.t, { param: true, mutable: L === 'java' });
        let s = (p.vararg ? '...' : '') + d.js;
        if (p.def && p.def.k !== 'Defecto') s += ' = ' + this.ex(p.def).c;
        return s;
      });
      const previoRet = this.retAct;
      const previoMet = this.metodoAct;
      this.metodoAct = f;
      this.retAct = info.ret;
      let cuerpo;
      if (f.exprCuerpo) {
        const e = this.ex(f.exprCuerpo);
        if (info.ret === undefined) info.ret = e.t;
        cuerpo = '{ return ' + e.c + '; }';
      } else if (f.cuerpo && L === 'swift' && info.ret && info.ret !== 'void' && f.cuerpo.stmts.length === 1 && f.cuerpo.stmts[0].k === 'ExprSent') {
        const st = f.cuerpo.stmts[0];
        const e = this.ex(st.e, info.ret);
        this.conv(e, info.ret, st.l);
        cuerpo = '{ ' + this.ln(st.l) + 'return ' + this.copiaValor(e, st.e).c + '; }';
      } else if (f.cuerpo) cuerpo = this.bloqueC(f.cuerpo, true);
      else cuerpo = '{}';
      this.retAct = previoRet;
      this.metodoAct = previoMet;
      this.cerrar();
      return (comoMetodo ? '' : 'function ') + info.js + '(' + ps.join(', ') + ') ' + cuerpo;
    }
    retDe(info) {
      if (info.ret !== undefined) return info.ret;
      if (info.calculando) return 'any';
      info.calculando = true;
      const f = info.nodo;
      const guard = this.ambitos;
      this.ambitos = [new Map()];
      const claseAnt = this.clase;
      try {
        this.abrir();
        info.params.forEach(p => this.declarar(p.nombre, p.t));
        info.ret = this.ex(f.exprCuerpo).t;
      } catch (e) {
        info.ret = 'any';
      } finally {
        this.ambitos = guard;
        this.clase = claseAnt;
        info.calculando = false;
      }
      return info.ret;
    }
    bloqueC(b, nuevo) {
      if (nuevo !== false) this.abrir();
      const lineas = [];
      const stmts = b.stmts || [];
      for (let i = 0; i < stmts.length; i++) {
        lineas.push(this.sent(stmts[i]));
        this.flujoNulo(stmts[i]);
      }
      if (nuevo !== false) this.cerrar();
      return '{\n' + lineas.join('\n') + '\n}';
    }
    flujoNulo(s) {
      if (this.L !== 'kotlin' || s.k !== 'Si' || s.sino) return;
      const c = s.cond;
      if (c && c.k === 'Bin' && c.op === '==' && c.a.k === 'Nombre' && c.b.k === 'Nulo' && this.saleSiempre(s.entonces)) {
        const v = this.buscar(c.a.id);
        if (v && esOpt(v.t)) this.declarar(c.a.id, sinOpt(v.t), Object.assign({}, v, { t: sinOpt(v.t) }));
      }
    }
    saleSiempre(b) {
      const u = b && b.stmts && b.stmts[b.stmts.length - 1];
      return !!u && (u.k === 'Retorno' || u.k === 'Lanzar' || u.k === 'Romper' || u.k === 'Seguir');
    }
    clase_(c) {
      const L = this.L;
      const info = this.clases[c.nombre];
      const ant = this.clase;
      this.clase = c.nombre;
      let r;
      if (c.kind === 'enum') r = this.enum_(c, info);
      else if (L === 'java') r = this.claseJava(c, info);
      else if (L === 'kotlin') r = this.claseKotlin(c, info);
      else r = this.claseSwift(c, info);
      this.clase = ant;
      return r;
    }
    enum_(c, info) {
      const L = this.L;
      const nombre = jsId(c.nombre);
      const casos = (c.casos || []).map(x => (typeof x === 'string' ? x : x.nombre));
      let raws = null;
      if (L === 'swift') {
        if ((c.casos || []).some(x => x.asoc)) this.err('Cobalto aún no soporta casos de enum con valores asociados', c.l);
        const tipoRaw = (info.protocolos || []).find(p => p === 'Int' || p === 'String' || p === 'Double');
        if (tipoRaw) {
          let n = 0;
          raws = c.casos.map(x => {
            if (x.raw) {
              const v = this.ex(x.raw).c;
              if (tipoRaw === 'Int') n = Number(v) + 1;
              return v;
            }
            if (tipoRaw === 'String') return JSON.stringify(x.nombre);
            return String(n++);
          });
        }
      }
      let s = 'const ' + nombre + ' = __L.enumerar(' + JSON.stringify(c.nombre) + ', ' + JSON.stringify(casos) + (raws ? ', [' + raws.join(', ') + ']' : '') + ');';
      if (L === 'kotlin' && c.ctorParams && c.ctorParams.length) {
        (c.casos || []).forEach(cs => {
          c.ctorParams.forEach((p, i) => {
            const a = cs.args[i];
            s += '\n' + nombre + '.' + cs.nombre + '.' + p.nombre + ' = ' + (a ? this.ex(a.v).c : p.def ? this.ex(p.def).c : 'null') + ';';
          });
        });
      }
      const miembros = [];
      this.estatico = false;
      (c.metodos || []).forEach(m => {
        const mi = info.metodos[m.nombre].find(x => x.nodo === m);
        miembros.push(this.funcion(m, mi, true));
      });
      (c.campos || []).filter(f => f.getter).forEach(f => {
        miembros.push('get ' + f.nombre + '() ' + this.cuerpoGetter(f));
      });
      if (miembros.length) s += '\n{ const __p = {\n' + miembros.join(',\n') + '\n}; ' + nombre + '.values().forEach(__c => Object.setPrototypeOf(__c, __p)); }';
      return s;
    }
    cuerpoGetter(f) {
      this.abrir();
      let r;
      if (f.getter.exprCuerpo) r = '{ return ' + this.ex(f.getter.exprCuerpo).c + '; }';
      else {
        const b = f.getter.cuerpo;
        if (f.getter.implicito && b.stmts.length === 1 && b.stmts[0].k === 'ExprSent') r = '{ return ' + this.ex(b.stmts[0].e).c + '; }';
        else r = this.bloqueC(b, false);
      }
      this.cerrar();
      return r;
    }
    valorDefecto(t) {
      return t === 'int' || t === 'long' || t === 'double' || (t === 'char' && this.L === 'java') ? '0' : t === 'bool' ? 'false' : 'null';
    }
    extiende(info) {
      if (!info.sup) return '';
      if (EXC.has(info.sup)) return ' extends __L.Excepcion';
      if (!this.clases[info.sup]) this.err('No existe la clase ' + info.sup, info.nodo.l);
      return ' extends ' + jsId(info.sup);
    }
    esExcepcion(n) {
      let c = this.clases[n];
      while (c) {
        if (c.sup && EXC.has(c.sup)) return true;
        c = c.sup ? this.clases[c.sup] : null;
      }
      return EXC.has(n);
    }
    claseJava(c, info) {
      const nombre = jsId(c.nombre);
      const partes = [];
      partes.push('static __nombre = ' + JSON.stringify(c.nombre) + ';');
      if (c.record) partes.push('static __record = true; static __datos = ' + JSON.stringify(c.record.map(p => p.nombre)) + '; static __tipos = ' + JSON.stringify(Object.fromEntries(c.record.map(p => [p.nombre, normTipo(p.tipo, 'java')]))) + ';');
      if (this.esExcepcion(c.nombre)) partes.push('constructor() { super(' + JSON.stringify(c.nombre) + ', null); this.__usuario = true; }');
      (c.campos || []).filter(f => !f.estatico).forEach(f => {
        this.estatico = false;
        const t = info.campos[f.nombre].t;
        partes.push(jsId(f.nombre) + ' = ' + (f.init ? this.conv(this.ex(f.init, t), t, f.l).c : this.valorDefecto(t)) + ';');
      });
      info.ctors.forEach(k => {
        this.estatico = false;
        this.enConstructor = true;
        this.abrir();
        const ps = k.params.map(p => this.declarar(p.nombre, p.t, { param: true }).js);
        let cuerpo;
        if (k.record) cuerpo = '{ ' + k.params.map(p => 'this.' + jsId(p.nombre) + ' = ' + jsId(p.nombre) + ';').join(' ') + ' }';
        else if (k.defecto) cuerpo = '{ ' + (info.sup && this.clases[info.sup] ? 'super.__c0_ && super.__c0_(); ' : '') + '}';
        else {
          const stmts = k.nodo.cuerpo.stmts;
          const primero = stmts[0];
          const llamaSuper = primero && primero.k === 'ExprSent' && primero.e.k === 'Llamada' && (primero.e.f.k === 'Super' || primero.e.f.k === 'Este');
          let pre = '';
          if (!llamaSuper && info.sup && this.clases[info.sup]) pre = 'super.__c0_ && super.__c0_(); ';
          if (c.compacto) pre += this.bloqueC(c.compacto, false).slice(1, -1);
          cuerpo = this.bloqueC(k.nodo.cuerpo, false).replace(/^\{/, '{ ' + pre);
          if (c.record) cuerpo = cuerpo.replace(/\}$/, k.params.map(p => 'this.' + jsId(p.nombre) + ' = ' + jsId(p.nombre) + ';').join(' ') + ' }');
        }
        this.cerrar();
        this.enConstructor = false;
        partes.push(k.js + '(' + ps.join(', ') + ') ' + cuerpo);
      });
      (c.metodos || []).forEach(m => {
        if (!m.cuerpo) return;
        const mi = info.metodos[m.nombre].find(x => x.nodo === m);
        this.estatico = mi.estatico;
        partes.push((mi.estatico ? 'static ' : '') + this.funcion(m, mi, true));
      });
      this.estatico = true;
      (c.campos || []).filter(f => f.estatico).forEach(f => {
        const t = info.campos[f.nombre].t;
        partes.push('static ' + jsId(f.nombre) + ' = ' + (f.init ? this.conv(this.ex(f.init, t), t, f.l).c : this.valorDefecto(t)) + ';');
      });
      (c.estaticos || []).forEach(b => partes.push('static ' + this.bloqueC(b)));
      this.estatico = false;
      return 'class ' + nombre + this.extiende(info) + ' {\n' + partes.join('\n') + '\n}';
    }
    claseKotlin(c, info) {
      const nombre = jsId(c.nombre);
      const partes = ['static __nombre = ' + JSON.stringify(c.nombre) + ';'];
      if (c.kind === 'data') {
        const ds = (c.ctorParams || []).filter(p => p.prop).map(p => p.nombre);
        partes.push('static __datos = ' + JSON.stringify(ds) + '; static __tipos = ' + JSON.stringify(Object.fromEntries((c.ctorParams || []).map(p => [p.nombre, normTipo(p.tipo, 'kotlin')]))) + ';');
      }
      this.estatico = false;
      this.abrir();
      const ps = (c.ctorParams || []).map(p => {
        const d = this.declarar(p.nombre, normTipo(p.tipo, 'kotlin'), { param: true, ctor: true });
        return d.js + (p.def ? ' = ' + this.ex(p.def).c : '');
      });
      const cuerpo = [];
      const exc = this.esExcepcion(c.nombre);
      if (info.sup) {
        const args = (c.supArgs || []).map(a => this.ex(a.v).c);
        cuerpo.push(EXC.has(info.sup) ? 'super(' + JSON.stringify(c.nombre) + ', ' + (args[0] || 'null') + ');' : 'super(' + args.join(', ') + ');');
      } else if (exc) cuerpo.push('super(' + JSON.stringify(c.nombre) + ', null);');
      if (exc) cuerpo.push('this.name = ' + JSON.stringify(c.nombre) + '; this.__usuario = true;');
      (c.ctorParams || []).filter(p => p.prop).forEach(p => cuerpo.push('this.' + jsId(p.nombre) + ' = ' + jsId(p.nombre) + ';'));
      this.enConstructor = true;
      (c.inits || []).forEach(x => {
        if (x.k === 'Init') cuerpo.push(this.bloqueC(x.cuerpo));
        else {
          const f = c.campos[x.idx];
          if (f.estatico || f.getter) return;
          const t = info.campos[f.nombre].t;
          const v = f.init ? this.conv(this.ex(f.init, t === 'any' ? null : t), t, f.l) : null;
          if (v && t === 'any' && v.t && v.t !== 'null') info.campos[f.nombre].t = v.t;
          cuerpo.push(this.ln(f.l) + 'this.' + jsId(f.nombre) + ' = ' + (v ? v.c : this.valorDefecto(t)) + ';');
        }
      });
      this.enConstructor = false;
      this.cerrar();
      partes.push('constructor(' + ps.join(', ') + ') {\n' + cuerpo.join('\n') + '\n}');
      (c.campos || []).filter(f => f.getter && !f.estatico).forEach(f => partes.push('get ' + jsId(f.nombre) + '() ' + this.cuerpoGetter(f)));
      (c.metodos || []).forEach(m => {
        const mi = info.metodos[m.nombre].find(x => x.nodo === m);
        if (!m.cuerpo && !m.exprCuerpo) return;
        this.estatico = mi.estatico;
        partes.push((mi.estatico ? 'static ' : '') + this.funcion(m, mi, true));
      });
      this.estatico = true;
      (c.campos || []).filter(f => f.estatico).forEach(f => {
        const t = info.campos[f.nombre].t;
        partes.push('static ' + jsId(f.nombre) + ' = ' + (f.init ? this.ex(f.init, t).c : this.valorDefecto(t)) + ';');
      });
      this.estatico = false;
      if (c.kind === 'object') return 'const ' + nombre + ' = new (class ' + nombre + '__obj' + this.extiende(info) + ' {\n' + partes.join('\n') + '\n})();';
      return 'class ' + nombre + this.extiende(info) + ' {\n' + partes.join('\n') + '\n}';
    }
    claseSwift(c, info) {
      const nombre = jsId(c.nombre);
      const partes = ['static __nombre = ' + JSON.stringify(c.nombre) + ';'];
      const almacenados = (c.campos || []).filter(f => !f.getter && (f.mods || []).indexOf('static') < 0);
      if (c.kind === 'struct') partes.push('static __valor = true; static __datos = ' + JSON.stringify(almacenados.map(f => f.nombre)) + '; static __tipos = ' + JSON.stringify(Object.fromEntries(almacenados.map(f => [f.nombre, info.campos[f.nombre].t]))) + ';');
      this.estatico = false;
      almacenados.forEach(f => {
        const t = info.campos[f.nombre].t;
        const v = f.init ? this.conv(this.ex(f.init, t === 'any' ? null : t), t, f.l) : null;
        if (v && t === 'any' && v.t && v.t !== 'null') info.campos[f.nombre].t = v.t;
        partes.push(jsId(f.nombre) + ' = ' + (v ? v.c : 'null') + ';');
      });
      (info.inits || []).forEach(k => {
        if (k.memberwise) {
          partes.push(k.js + '(' + k.params.map(p => jsId(p.nombre)).join(', ') + ') { ' + k.params.map(p => (p.def ? 'if (' + jsId(p.nombre) + ' !== undefined) ' : '') + 'this.' + jsId(p.nombre) + ' = ' + jsId(p.nombre) + ';').join(' ') + ' }');
          return;
        }
        if (k.defecto) {
          partes.push(k.js + '() { ' + (info.sup ? 'super.__init_ && super.__init_(); ' : '') + '}');
          return;
        }
        this.abrir();
        this.enConstructor = true;
        const ps = k.params.map(p => {
          const d = this.declarar(p.nombre, p.t, { param: true });
          return d.js + (p.def ? ' = ' + this.ex(p.def).c : '');
        });
        const cuerpo = this.bloqueC(k.nodo.cuerpo, false);
        this.enConstructor = false;
        this.cerrar();
        partes.push(k.js + '(' + ps.join(', ') + ') ' + cuerpo);
      });
      (c.campos || []).filter(f => f.getter && (f.mods || []).indexOf('static') < 0).forEach(f => partes.push('get ' + jsId(f.nombre) + '() ' + this.cuerpoGetter(f)));
      (c.metodos || []).filter(m => !m.init).forEach(m => {
        const mi = info.metodos[m.nombre].find(x => x.nodo === m);
        if (!m.cuerpo) return;
        this.estatico = mi.estatico;
        partes.push((mi.estatico ? 'static ' : '') + this.funcion(m, mi, true));
      });
      this.estatico = true;
      (c.campos || []).filter(f => (f.mods || []).indexOf('static') >= 0).forEach(f => {
        const t = info.campos[f.nombre].t;
        partes.push('static ' + (f.getter ? 'get ' + jsId(f.nombre) + '() ' + this.cuerpoGetter(f) : jsId(f.nombre) + ' = ' + (f.init ? this.ex(f.init, t).c : 'null') + ';'));
      });
      this.estatico = false;
      return 'class ' + nombre + this.extiende(info) + ' {\n' + partes.join('\n') + '\n}';
    }
    conv(e, destino, l) {
      const L = this.L;
      if (!destino || destino === 'any' || !e.t || e.t === 'any') return e;
      const d = sinOpt(destino);
      const o = e.t;
      if (o === 'null') {
        if (L !== 'java' && !esOpt(destino) && esPrim(d)) this.err(L === 'kotlin' ? 'null no puede ir en una variable de tipo ' + nomTipo(destino, L) + '. Si puede quedar vacía, ponle ? al tipo: ' + nomTipo(destino, L) + '?' : 'nil no puede ir en una variable de tipo ' + nomTipo(destino, L) + '. Si puede quedar vacía, ponle ? al tipo: ' + nomTipo(destino, L) + '?', l);
        if (L === 'java' && esPrim(d) && d !== 'string') this.err('Un ' + nomTipo(d, L) + ' no puede valer null', l);
        return e;
      }
      if (L !== 'java' && esOpt(o) && !esOpt(destino) && esPrim(d)) this.err(L === 'kotlin' ? 'Ese valor puede ser null y la variable es ' + nomTipo(destino, L) + '. Usa ?: para dar un valor por defecto o !! si estás seguro' : 'Ese valor es opcional (' + nomTipo(o, L) + ') y la variable es ' + nomTipo(destino, L) + '. Desenvuélvelo con if let, ?? o !', l);
      const so = sinOpt(o);
      if (d === so) return e;
      if (d === 'double' && (so === 'int' || so === 'long')) {
        if (L === 'java') return { c: e.c, t: 'double' };
        this.err((L === 'kotlin' ? 'Kotlin' : 'Swift') + ' no convierte solo un ' + nomTipo(so, L) + ' a ' + nomTipo(d, L) + '. Usa ' + (L === 'kotlin' ? '.toDouble()' : 'Double(…)'), l);
      }
      if (d === 'long' && so === 'int') return { c: e.c, t: 'long' };
      if (d === 'int' && L === 'java' && so === 'char') return { c: e.c, t: 'int' };
      if ((d === 'int' || d === 'long') && so === 'double') this.err(L === 'java' ? 'No puedes guardar un double en un ' + d + ' sin convertirlo. Usa (' + d + ') delante del valor' : L === 'kotlin' ? 'Un Double no cabe en una variable Int. Usa .toInt()' : 'Un Double no cabe en una variable Int. Usa Int(…)', l);
      if (esPrim(d) && esPrim(so) && d !== so && !(d === 'char' && so === 'int' && L === 'java')) this.err('Tipos que no combinan: esperaba ' + nomTipo(d, L) + ' y aquí hay ' + nomTipo(so, L), l);
      return e;
    }
    copiaValor(e, nodo) {
      if (this.L !== 'swift' || !nodo || ['Nombre', 'Miembro', 'Indice'].indexOf(nodo.k) < 0) return e;
      const t = sinOpt(e.t || '');
      const info = this.clases[t];
      if (/^(list|map|set|array)</.test(t) || (info && info.kind === 'struct')) return { c: '__L.copia(' + e.c + ')', t: e.t };
      return e;
    }
    sent(s) {
      const L = this.L;
      const ln = this.ln(s.l);
      switch (s.k) {
        case 'Vacia': return '';
        case 'Bloque': return this.bloqueC(s);
        case 'VarJ': return s.vars.map(v => {
          let t = normTipo(v.tipo, 'java');
          let init = null;
          if (v.init) {
            init = v.init.k === 'ArrLit' ? this.arrLit(v.init, t) : this.ex(v.init, t);
            if (t === null) t = init.t;
            init = this.conv(init, t, s.l);
          }
          if (this.buscarLocal(v.nombre)) this.err('Ya existe una variable llamada «' + v.nombre + '» aquí', s.l);
          const d = this.declarar(v.nombre, t || 'any', { mutable: !s.final });
          return ln + 'let ' + d.js + (init ? ' = ' + init.c : '') + ';';
        }).join('\n');
        case 'Var': {
          let t = normTipo(s.tipo, L);
          if (s.init && s.init.k === 'Bin' && s.init.op === '?:' && s.init.b.k === 'Salto') {
            const a = this.ex(s.init.a);
            const tmp = this.nuevoTmp();
            const sal = s.init.b;
            const accion = sal.tipo === 'return' ? (sal.v ? 'return ' + this.ex(sal.v).c + ';' : 'return;') : sal.tipo + ';';
            const previa = this.buscarLocal(s.nombre);
            if (previa && !previa.pre) this.err('Ya declaraste «' + s.nombre + '» aquí', s.l);
            const tt = normTipo(s.tipo, L) || sinOpt(a.t);
            const d = this.declarar(s.nombre, tt, { mutable: s.mutable });
            return ln + 'const ' + tmp + ' = ' + a.c + '; if (' + tmp + ' == null) { ' + accion + ' } ' + (s.mutable ? 'let ' : 'const ') + d.js + ' = ' + tmp + ';';
          }
          let init = s.init ? this.ex(s.init, t) : null;
          if (init) {
            if (t === null) t = init.t === 'null' ? 'any' : init.t;
            init = this.copiaValor(this.conv(init, t, s.l), s.init);
          }
          const previa = this.buscarLocal(s.nombre);
          if (previa && !previa.pre) this.err(L === 'kotlin' ? 'Ya declaraste «' + s.nombre + '» aquí (Conflicting declarations)' : 'Ya declaraste «' + s.nombre + '» aquí (Invalid redeclaration)', s.l);
          if (s.getter) this.err('Cobalto aún no soporta propiedades calculadas fuera de una clase o struct', s.l);
          if (!init && !t) this.err(L === 'kotlin' ? 'Dale un valor inicial a «' + s.nombre + '» o escribe su tipo: val ' + s.nombre + ': Int' : 'Dale un valor inicial a «' + s.nombre + '» o escribe su tipo: var ' + s.nombre + ': Int', s.l);
          const d = this.declarar(s.nombre, t || 'any', { mutable: s.mutable, swiftLet: L === 'swift' && !s.mutable, ro: L === 'kotlin' && this.esSoloLectura(s, init) });
          return ln + (s.mutable || !init ? 'let ' : 'const ') + d.js + (init ? ' = ' + init.c : '') + ';';
        }
        case 'Destruct': {
          const v = this.ex(s.init);
          const ts = this.tiposPartes(v.t, s.nombres.length);
          const ds = s.nombres.map((n, i) => (n === '_' ? '' : this.declarar(n, ts[i], { mutable: s.mutable }).js));
          return ln + (s.mutable ? 'let' : 'const') + ' [' + ds.join(', ') + '] = __L.partes(' + v.c + ', ' + s.nombres.length + ');';
        }
        case 'Asigna': return ln + this.asigna(s) + ';';
        case 'ExprSent': {
          const e = s.e;
          if (L === 'swift' && e.k === 'Llamada' && e.f.k === 'Miembro' && e.f.nombre === 'toggle' && !e.args.length) {
            const o = this.lval(e.f.obj, s.l);
            return ln + o.set('!' + o.get) + ';';
          }
          if (e.k === 'Cuando') return ln + this.cuandoSent(e);
          if (e.k === 'SiExpr') return ln + this.sent({ k: 'Si', l: e.l, cond: e.cond, entonces: e.a, sino: e.b });
          if (e.k === 'Switch') return ln + this.switchSent(e);
          if (e.k === 'Intenta') return ln + this.intenta(e);
          return ln + this.ex(e).c + ';';
        }
        case 'Si': return ln + this.si(s);
        case 'Guardia': {
          if (s.liga) {
            const pre = s.liga.map(g => {
              const v = this.ex(g.init);
              const d = this.declarar(g.nombre, sinOpt(v.t));
              return 'const ' + d.js + ' = ' + v.c + ';';
            });
            const cond = s.liga.map(g => jsId(g.nombre) + ' == null').join(' || ') + (s.cond ? ' || !(' + this.ex(s.cond).c + ')' : '');
            return ln + pre.join(' ') + ' if (' + cond + ') ' + this.bloqueC(s.sino);
          }
          return ln + 'if (!(' + this.cond(s.cond).c + ')) ' + this.bloqueC(s.sino);
        }
        case 'Mientras': {
          this.romper.push('bucle');
          const r = ln + 'while (' + this.cond(s.cond).c + ') ' + this.bloqueC(s.cuerpo);
          this.romper.pop();
          return r;
        }
        case 'Hacer': {
          this.romper.push('bucle');
          const cuerpo = this.bloqueC(s.cuerpo);
          this.romper.pop();
          return ln + 'do ' + cuerpo + ' while (' + this.cond(s.cond).c + ');';
        }
        case 'ParaC': {
          this.abrir();
          let ini = '';
          if (s.ini && s.ini.k === 'VarJ') {
            ini = 'let ' + s.ini.vars.map(v => {
              const t = normTipo(v.tipo, 'java');
              let e = v.init ? this.ex(v.init, t) : null;
              if (e) e = this.conv(e, t || e.t, s.l);
              const d = this.declarar(v.nombre, t || (e && e.t) || 'any', { mutable: !s.ini.final });
              return d.js + (e ? ' = ' + e.c : '');
            }).join(', ');
          } else if (s.ini) ini = s.ini.k === 'Asigna' ? this.asigna(s.ini) : s.ini.k === 'ExprSent' ? this.ex(s.ini.e).c : this.sent(s.ini).replace(/^__L\.ln = \d+; /, '').replace(/;$/, '');
          const cond = s.cond ? this.cond(s.cond).c : '';
          const act = s.act.map(a => (a.k === 'Asigna' ? this.asigna(a) : this.ex(a.e).c)).join(', ');
          this.romper.push('bucle');
          const cuerpo = this.bloqueC(s.cuerpo);
          this.romper.pop();
          this.cerrar();
          return ln + 'for (' + ini + '; ' + cond + '; ' + act + ') ' + cuerpo;
        }
        case 'ParaEn': return ln + this.paraEn(s);
        case 'Switch': return ln + this.switchSent(s);
        case 'Retorno': {
          if (!s.v) return ln + 'return;';
          let v = this.ex(s.v, this.retAct);
          if (this.retAct && this.retAct !== 'void' && this.retAct !== 'any') this.conv(v, this.retAct, s.l);
          v = this.copiaValor(v, s.v);
          if (this.retAct === 'void' && L !== 'kotlin' && !this.enLambda) this.err(L === 'java' ? 'Un método void no regresa valores. Quita el valor del return o cambia void por el tipo' : 'Esta función no dice qué regresa. Agrega -> Tipo después de los paréntesis', s.l);
          return ln + 'return ' + v.c + ';';
        }
        case 'Romper': {
          const top = this.romper[this.romper.length - 1];
          return ln + (top && top !== 'bucle' ? 'break ' + top + ';' : 'break;');
        }
        case 'Seguir': return ln + 'continue;';
        case 'Lanzar': return ln + 'throw ' + this.ex(s.v).c + ';';
        case 'Intenta': return ln + this.intenta(s);
        case 'Rinde': return ln + 'return ' + this.ex(s.v).c + ';';
        case 'DeclLocal': {
          const d = s.d;
          if (!d) this.err('Declaración no válida', s.l);
          if (d.k === 'Func') {
            const info = { nodo: d, params: d.params.map(p => ({ nombre: p.nombre, t: normTipo(p.tipo, L), def: p.def, etiqueta: p.etiqueta })), ret: d.ret ? normTipo(d.ret, L) : d.exprCuerpo ? undefined : 'void', js: jsId(d.nombre) };
            this.declarar(d.nombre, 'fn', { func: info });
            return ln + this.funcion(d, info);
          }
          this.err('Declara las clases fuera de las funciones', s.l);
          break;
        }
        default:
          this.err('No sé generar ' + s.k, s.l);
      }
      return '';
    }
    buscarLocal(n) {
      const top = this.ambitos[this.ambitos.length - 1];
      return top.has(n) ? top.get(n) : null;
    }
    tiposPartes(t, n) {
      if (/^entrada</.test(t || '')) return Lenguajes.util.partir(t.slice(8, -1), ',');
      if (/^par</.test(t || '')) return Lenguajes.util.partir(t.slice(4, -1), ',');
      const info = this.clases[t];
      if (info && info.nodo.kind === 'data') return (info.nodo.ctorParams || []).filter(p => p.prop).map(p => normTipo(p.tipo, this.L));
      if (t === 'pair') return Array(n).fill('any');
      return Array(n).fill(elemDe(t) || 'any');
    }
    cond(e) {
      const c = this.ex(e);
      if (c.t && c.t !== 'bool' && c.t !== 'any' && this.L !== 'java') this.err('La condición debe ser verdadera o falsa (Boolean), pero aquí hay un ' + nomTipo(c.t, this.L), e.l);
      if (c.t && c.t !== 'bool' && c.t !== 'any' && this.L === 'java' && esPrim(c.t)) this.err('La condición debe ser boolean. ¿Usaste = en lugar de ==?', e.l);
      return c;
    }
    si(s) {
      const L = this.L;
      if (s.liga) {
        this.abrir();
        const pre = [];
        const conds = [];
        s.liga.forEach(g => {
          const v = this.ex(g.init);
          if (!esOpt(v.t) && v.t !== 'any' && v.t !== 'null') this.err('if let sirve para opcionales, y «' + g.nombre + '» no es opcional', s.l);
          const d = this.declarar(g.nombre, sinOpt(v.t));
          pre.push('const ' + d.js + ' = ' + v.c + ';');
          conds.push(d.js + ' != null');
        });
        if (s.cond) conds.push('(' + this.cond(s.cond).c + ')');
        const ent = this.bloqueC(s.entonces);
        this.cerrar();
        const sino = s.sino ? ' else ' + this.bloqueC(s.sino) : '';
        return '{ ' + pre.join(' ') + ' if (' + conds.join(' && ') + ') ' + ent + sino + ' }';
      }
      const c = this.cond(s.cond);
      this.abrir();
      if (L === 'kotlin') this.castsNulos(s.cond, true);
      const ent = this.bloqueC(s.entonces);
      this.cerrar();
      let sino = '';
      if (s.sino) {
        this.abrir();
        if (L === 'kotlin') this.castsNulos(s.cond, false);
        sino = ' else ' + this.bloqueC(s.sino);
        this.cerrar();
      }
      return 'if (' + c.c + ') ' + ent + sino;
    }
    castsNulos(c, verdadero) {
      const marcar = n => {
        const v = this.buscar(n);
        if (v && esOpt(v.t)) this.declarar(n, sinOpt(v.t), Object.assign({}, v, { t: sinOpt(v.t) }));
      };
      const rec = (e, pos) => {
        if (!e) return;
        if (e.k === 'Paren') return rec(e.e, pos);
        if (e.k === 'Bin' && e.op === '&&' && pos) {
          rec(e.a, true);
          rec(e.b, true);
        } else if (e.k === 'Bin' && e.op === '||' && !pos) {
          rec(e.a, false);
          rec(e.b, false);
        } else if (e.k === 'Bin' && (e.op === '!=' || e.op === '==') && e.b.k === 'Nulo' && e.a.k === 'Nombre') {
          if ((e.op === '!=') === pos) marcar(e.a.id);
        } else if (e.k === 'Es' && e.e.k === 'Nombre' && pos !== !!e.neg) {
          const v = this.buscar(e.e.id);
          if (v) this.declarar(e.e.id, normTipo(e.tipo, this.L), Object.assign({}, v, { t: normTipo(e.tipo, this.L) }));
        }
      };
      rec(c, verdadero);
    }
    lval(e, l) {
      const L = this.L;
      const msjCampo = (n, f) => (L === 'java' ? 'No puedes cambiar «' + n + '» porque es final' : L === 'kotlin' ? '«' + n + '» es val y no se puede cambiar. Si necesitas cambiarla, declárala con var' : '«' + n + '» es let (constante) y no se puede cambiar. Si necesitas cambiarla, declárala con var');
      const revisarStruct = () => {
        if (L !== 'swift' || !this.clase || this.enConstructor) return;
        const info = this.clases[this.clase];
        const m = this.metodoAct;
        if (info && info.kind === 'struct' && m && !m.mutating && !this.enLambda) this.err('Este método cambia una propiedad del struct. Escribe mutating antes de func: mutating func ' + m.nombre + '(…)', l);
      };
      if (e.k === 'Nombre') {
        const v = this.buscar(e.id);
        if (v) {
          if (v.bucle) this.err('La variable del for (' + e.id + ') no se puede cambiar dentro del ciclo. Usa otra variable', l);
          if (v.mutable === false && !v.ctor) this.err(L === 'java' ? 'No puedes cambiar «' + e.id + '» porque es final' : L === 'kotlin' ? (v.param ? 'Los parámetros de una función no se pueden cambiar (son val). Copia «' + e.id + '» a una var' : '«' + e.id + '» es val y no se puede cambiar. Si necesitas cambiarla, declárala con var') : (v.param ? 'Los parámetros de una función son constantes. Copia «' + e.id + '» a una var' : '«' + e.id + '» es let (constante) y no se puede cambiar. Si necesitas cambiarla, declárala con var'), l);
          return { get: v.js, set: x => v.js + ' = ' + x, t: v.t };
        }
        const r = this.ex(e);
        if (this.clase) {
          const f = this.campo(this.clase, e.id);
          if (f) {
            if (f.mutable === false && !this.enConstructor) this.err(msjCampo(e.id, f), l);
            if (!f.estatico) revisarStruct();
          }
        }
        return { get: r.c, set: x => r.c + ' = ' + x, t: r.t };
      }
      if (e.k === 'Miembro') {
        const r = this.ex(e);
        if (/^__L\.p\(/.test(r.c) || /^\(\(__v\)/.test(r.c)) this.err(e.seguro ? 'No puedes asignar usando ?. — revisa primero que no sea null' : 'No puedes cambiar la propiedad ' + e.nombre, l);
        if (e.obj) {
          const ot = e.obj.k === 'Este' ? this.clase : sinOpt(this.tipoDe(e.obj));
          const f = ot && this.clases[ot] ? this.campo(ot, e.nombre) : null;
          if (f && f.mutable === false && !(this.enConstructor && e.obj.k === 'Este')) this.err(msjCampo(e.nombre, f), l);
          if (f && f.getter) this.err('«' + e.nombre + '» se calcula solo y no se puede cambiar', l);
          if (e.obj.k === 'Este') revisarStruct();
          if (L === 'swift' && e.obj.k === 'Nombre') {
            const base = this.buscar(e.obj.id);
            if (base && (base.swiftLet || base.param) && this.clases[sinOpt(base.t)] && this.clases[sinOpt(base.t)].kind === 'struct') this.err('«' + e.obj.id + '» es ' + (base.param ? 'un parámetro' : 'let') + ' y es un struct: no puedes cambiar sus propiedades. ' + (base.param ? 'Cópialo a una var primero' : 'Declárala con var'), l);
          }
        }
        return { get: r.c, set: x => r.c + ' = ' + x, t: r.t };
      }
      if (e.k === 'Indice') {
        const o = this.ex(e.obj);
        const i = this.ex(e.idx);
        if (L === 'java' && !/^array</.test(o.t) && o.t !== 'any') this.err(/^list</.test(o.t) ? 'En Java las listas no usan corchetes: usa lista.set(i, valor)' : o.t === 'string' ? 'Los String de Java no se pueden cambiar letra por letra' : 'Solo los arreglos usan corchetes [ ]', l);
        if (o.t === 'string') this.err(L === 'kotlin' ? 'Los String de Kotlin no se pueden cambiar letra por letra. Crea un texto nuevo' : 'En Swift no puedes cambiar una letra con corchetes. Crea un texto nuevo', l);
        if (e.obj.k === 'Nombre') {
          const base = this.buscar(e.obj.id);
          if (base && base.ro) this.err('«' + e.obj.id + '» es de solo lectura. Para cambiar elementos créala con ' + (/^map</.test(base.t) ? 'mutableMapOf' : 'mutableListOf'), l);
          if (base && L === 'swift' && (base.swiftLet || base.param) && /^(list|map|set)</.test(base.t)) this.err('«' + e.obj.id + '» es ' + (base.param ? 'un parámetro' : 'let') + ': no puedes cambiar sus elementos. ' + (base.param ? 'Cópiala a una var primero' : 'Declárala con var'), l);
        }
        if (e.obj.k === 'Este' || (e.obj.k === 'Nombre' && !this.buscar(e.obj.id) && this.clase && this.campo(this.clase, e.obj.id))) revisarStruct();
        const t = this.tipoIndice(o.t);
        if (e.def) {
          const d = this.ex(e.def);
          return { get: '((__m, __k) => (__m.has(__k) ? __m.get(__k) : ' + d.c + '))(' + o.c + ', ' + i.c + ')', set: x => '__L.fijar(' + o.c + ', ' + i.c + ', ' + x + ')', t: sinOpt(t) };
        }
        return { get: '__L.idx(' + o.c + ', ' + i.c + ')', set: x => '__L.fijar(' + o.c + ', ' + i.c + ', ' + x + ')', t };
      }
      if (e.k === 'Paren') return this.lval(e.e, l);
      this.err('No se puede asignar a esto', l);
    }
    tipoDe(e) {
      try {
        return this.ex(e).t;
      } catch (er) {
        return 'any';
      }
    }
    enInit() { return this.enConstructor; }
    asigna(s) {
      const L = this.L;
      if (s.obj.k === 'Nombre' && s.obj.id === '_' && s.op === '=') return this.ex(s.v).c;
      const lv = this.lval(s.obj, s.l);
      if (s.op === '=') {
        let v = s.v.k === 'ArrLit' ? this.arrLit(s.v, lv.t) : this.ex(s.v, lv.t);
        v = this.copiaValor(this.conv(v, lv.t, s.l), s.v);
        return lv.set(v.c);
      }
      const op = s.op[0];
      const v = this.ex(s.v);
      const r = this.binOp(op, { c: lv.get, t: lv.t }, v, s.l);
      let c = r.c;
      if (L === 'java' && esEntero(lv.t) && r.t === 'double') c = 'Math.trunc(' + c + ')';
      else if (L !== 'java' && esEntero(lv.t) && r.t === 'double') this.err('No puedes sumar un Double a una variable ' + nomTipo(lv.t, L), s.l);
      if (L === 'java' && lv.t === 'char' && r.t !== 'string') c = '(' + c + ')';
      return lv.set(c);
    }
    paraEn(s) {
      const L = this.L;
      const it = s.it;
      const rango = this.rangoLiteral(it);
      this.abrir();
      let cab;
      let pre = '';
      if (rango && (s.nombre || (s.nombres && s.nombres.length === 1))) {
        const n = s.nombre || s.nombres[0];
        const d = this.declarar(n, rango.t, { mutable: L === 'java', bucle: L !== 'java' });
        const v = d.js;
        if (rango.ch) cab = 'for (let __c = ' + rango.a + '.charCodeAt(0); __c ' + (rango.paso > 0 ? (rango.inc ? '<=' : '<') : rango.inc ? '>=' : '>') + ' ' + rango.b + '.charCodeAt(0); __c += ' + rango.paso + ') { const ' + v + ' = String.fromCharCode(__c);';
        else if (rango.din) cab = 'for (let __p = ' + rango.paso + ', __b = ' + rango.b + ', ' + v + ' = ' + rango.a + '; (__p > 0 ? ' + v + (rango.inc ? ' <= ' : ' < ') + '__b : ' + v + (rango.inc ? ' >= ' : ' > ') + '__b); ' + v + ' += __p) {';
        else cab = 'for (let ' + v + ' = ' + rango.a + '; ' + v + ' ' + (rango.pasoNeg ? (rango.inc ? '>=' : '>') : rango.inc ? '<=' : '<') + ' ' + rango.b + '; ' + v + ' += ' + rango.paso + ') {';
      } else {
        const e = this.ex(it);
        let et;
        if (/^map</.test(e.t)) {
          const kv = mapaKV(e.t);
          et = 'pair';
          if (s.nombres || L === 'swift') this.parTipos = kv;
          this.ultimoKV = kv;
        } else et = elemDe(e.t) || (e.t === 'string' ? 'char' : 'any');
        if (/^rango</.test(e.t)) et = elemDe(e.t);
        if (s.nombres) {
          const tmp = this.nuevoTmp();
          let ts = this.tiposPartes(et, s.nombres.length);
          if (/^map</.test(e.t)) ts = mapaKV(e.t);
          if (et === 'pair' && this.ultimoWithIndex) ts = ['int', this.ultimoWithIndex];
          const ds = s.nombres.map((n, i) => (n === '_' ? null : this.declarar(n, ts[i] || 'any', { mutable: false }).js));
          cab = 'for (const ' + tmp + ' of __L.iter(' + e.c + ')) {';
          pre = 'const [' + ds.map(x => x || '').join(', ') + '] = __L.partes(' + tmp + ', ' + s.nombres.length + ');';
        } else {
          let t = et;
          if (/^map</.test(e.t)) t = 'entrada<' + mapaKV(e.t).join(',') + '>';
          if (L === 'java' && s.tipo) {
            const dt = normTipo(s.tipo, 'java');
            if (dt && dt !== 'pair' && dt !== 'any') {
              if (esPrim(dt) && esPrim(t) && dt !== t && !(dt === 'int' && t === 'char') && !(dt === 'double' && (t === 'int' || t === 'long'))) this.err('El for recorre valores ' + nomTipo(t, 'java') + ' pero la variable es ' + nomTipo(dt, 'java'), s.l);
              t = dt;
            } else if ((t === 'any' || !t) && dt) t = dt;
          }
          const d = this.declarar(s.nombre, t, { mutable: L === 'java', bucle: L !== 'java' });
          cab = 'for (' + (L === 'java' ? 'let ' : 'const ') + d.js + ' of __L.iter(' + e.c + ')) {';
        }
        this.ultimoWithIndex = null;
      }
      if (s.donde) pre += ' if (!(' + this.ex(s.donde).c + ')) continue;';
      this.romper.push('bucle');
      const cuerpo = this.bloqueC(s.cuerpo);
      this.romper.pop();
      this.cerrar();
      return cab + ' ' + pre + ' ' + cuerpo + ' }';
    }
    rangoLiteral(e) {
      const L = this.L;
      let paso = 1;
      let x = e;
      if (x.k === 'Bin' && x.op === 'step') {
        const p = this.ex(x.b);
        paso = p.c;
        x = x.a;
      }
      if (x.k === 'Bin' && ['..', 'until', 'downTo', '..<', '...'].indexOf(x.op) >= 0) {
        const a = this.ex(x.a);
        const b = this.ex(x.b);
        const ch = a.t === 'char' && L !== 'java';
        const neg = x.op === 'downTo';
        const pasoC = neg ? (typeof paso === 'number' ? -paso : '-(' + paso + ')') : paso;
        return { a: a.c, b: b.c, inc: x.op !== 'until' && x.op !== '..<', paso: pasoC, pasoNeg: neg, ch, t: ch ? 'char' : 'int' };
      }
      if (L === 'swift' && x.k === 'Llamada' && x.f.k === 'Nombre' && x.f.id === 'stride') {
        const a = {};
        x.args.forEach(g => { a[g.etiqueta] = this.ex(g.v).c; });
        const por = a.by || '1';
        const pn = Number(String(por).replace(/[()\s]/g, ''));
        const din = isNaN(pn);
        if (a.through !== undefined) return { a: a.from, b: a.through, inc: true, paso: por, pasoNeg: pn < 0, din, t: 'int' };
        if (a.to !== undefined) return { a: a.from, b: a.to, inc: false, paso: por, pasoNeg: pn < 0, din, t: 'int' };
      }
      return null;
    }
    intenta(s) {
      const L = this.L;
      const cuerpo = this.bloqueC(s.bloque);
      let r = 'try ' + cuerpo;
      if (s.atrapa.length) {
        const ramas = s.atrapa.map(a => {
          this.abrir();
          let cond;
          if (L === 'swift') {
            this.declarar('error', 'any');
            cond = a.patron ? '__L.eq(__ex, ' + this.ex(a.patron).c + ')' : 'true';
          } else {
            const d = this.declarar(a.nombre, a.tipos.length === 1 ? normTipo(a.tipos[0], L) : 'Exception');
            cond = a.tipos.map(t => {
              const n = t.replace(/^java\.lang\./, '');
              return this.clases[n] ? '(__ex instanceof ' + jsId(n) + ')' : '__L.es(__ex, ' + JSON.stringify(n) + ')';
            }).join(' || ');
            a.js = d.js;
          }
          const b = this.bloqueC(a.bloque, false);
          this.cerrar();
          return 'if (' + cond + ') { ' + (L === 'swift' ? 'const error = __ex;' : 'const ' + a.js + ' = __ex;') + ' ' + b + ' }';
        });
        r += ' catch (__e) { const __ex = __L.nativo(__e); if (__ex && __ex.__salir) throw __ex; ' + ramas.join(' else ') + ' else throw __ex; }';
      }
      if (s.fin) r += ' finally ' + this.bloqueC(s.fin);
      return r;
    }
    patronIgual(sujeto, p, tSujeto) {
      const L = this.L;
      if (p.k === 'Bin' && ['...', '..<', '..'].indexOf(p.op) >= 0) {
        const a = this.ex(p.a).c;
        const b = this.ex(p.b).c;
        return '(' + sujeto + ' >= ' + a + ' && ' + sujeto + (p.op === '..<' ? ' < ' : ' <= ') + b + ')';
      }
      if (p.k === 'Miembro' && !p.obj) {
        const e = this.enumCaso(p.nombre, tSujeto, p.l);
        return sujeto + ' === ' + e;
      }
      if (p.k === 'Nombre' && L === 'java' && this.clases[tSujeto] && this.clases[tSujeto].kind === 'enum') return sujeto + ' === ' + jsId(tSujeto) + '.' + p.id;
      if (p.k === 'Nombre' && p.id === '_') return 'true';
      const v = this.ex(p);
      return esPrim(v.t) && esPrim(tSujeto) ? sujeto + ' === ' + v.c : '__L.eq(' + sujeto + ', ' + v.c + ')';
    }
    enumCaso(n, tipo, l) {
      const t = sinOpt(tipo || '');
      if (this.clases[t] && this.clases[t].kind === 'enum') {
        if (this.clases[t].casos.indexOf(n) < 0) this.err(t + ' no tiene el caso .' + n, l);
        return jsId(t) + '.' + n;
      }
      const c = Object.values(this.clases).filter(x => x.kind === 'enum' && x.casos.indexOf(n) >= 0);
      if (c.length === 1) return jsId(c[0].nombre) + '.' + n;
      if (n === 'whitespaces' || n === 'whitespacesAndNewlines') return '"' + n + '"';
      this.err('No sé a qué se refiere .' + n, l);
    }
    switchSent(s) {
      const L = this.L;
      const suj = this.ex(s.sujeto);
      if (L === 'java') {
        const esEnum = this.clases[suj.t] && this.clases[suj.t].kind === 'enum';
        const casos = s.casos.map(c => {
          const etqs = c.pats === null ? ['default:'] : c.pats.map(p => {
            if (esEnum && p.k === 'Nombre') return 'case ' + jsId(suj.t) + '.' + p.id + ':';
            const v = this.ex(p);
            return 'case ' + v.c + ':';
          });
          this.abrir();
          const cuerpo = c.cuerpo.map(x => this.sent(x)).join('\n');
          this.cerrar();
          return etqs.join(' ') + ' {\n' + cuerpo + (c.flecha && !s.comoExpr ? '\nbreak;' : '') + '\n}';
        });
        const sw = 'switch (' + suj.c + ') {\n' + casos.join('\n') + '\n}';
        if (s.comoExpr) return '(() => { ' + sw + ' })()';
        return sw;
      }
      const etq = 'sw' + (++this.tmp);
      const tmp = this.nuevoTmp();
      this.romper.push(etq);
      const ramas = s.casos.map(c => {
        this.abrir();
        let cond = 'true';
        const ligas = [];
        if (c.pats) {
          cond = c.pats.map(p => {
            if (p.k === 'Liga') {
              ligas.push('const ' + this.declarar(p.nombre, suj.t).js + ' = ' + tmp + ';');
              return 'true';
            }
            return this.patronIgual(tmp, p, suj.t);
          }).join(' || ');
          if (c.donde) {
            if (ligas.length) cond = '(() => { ' + ligas.join(' ') + ' return ' + this.ex(c.donde).c + '; })()';
            else cond = '(' + cond + ') && (' + this.ex(c.donde).c + ')';
          }
        }
        const cuerpo = c.cuerpo.map(x => this.sent(x)).join('\n');
        this.cerrar();
        return 'if (' + cond + ') {\n' + ligas.join(' ') + cuerpo + '\n}';
      });
      this.romper.pop();
      if (L === 'swift' && !s.casos.some(c => c.pats === null)) {
        const info = this.clases[sinOpt(suj.t)];
        if (!(info && info.kind === 'enum' && info.casos.every(cn => s.casos.some(c => c.pats && c.pats.some(p => p.k === 'Miembro' && p.nombre === cn))))) this.err('En Swift el switch debe cubrir todos los casos: agrega default:', s.l);
      }
      return etq + ': { const ' + tmp + ' = ' + suj.c + ';\n' + ramas.join(' else ') + '\n}';
    }
    condCuando(r, tmp, tSuj) {
      if (!r.conds) return 'true';
      return r.conds.map(c => {
        if (tmp === null) return '(' + this.cond(c.e).c + ')';
        if (c.k === 'En') {
          const rg = this.rangoLiteral(c.e);
          const x = rg && !rg.ch ? '(' + tmp + ' >= ' + rg.a + ' && ' + tmp + (rg.inc ? ' <= ' : ' < ') + rg.b + ')' : '__L.en(' + tmp + ', ' + this.ex(c.e).c + ')';
          return c.neg ? '!' + x : x;
        }
        if (c.k === 'Es') {
          const x = this.esTipo(tmp, normTipo(c.tipo, this.L));
          return c.neg ? '!' + x : x;
        }
        return this.patronIgual(tmp, c.e, tSuj);
      }).join(' || ');
    }
    cuandoSent(e) {
      const tmp = e.sujeto ? this.nuevoTmp() : null;
      const suj = e.sujeto ? this.ex(e.sujeto) : null;
      let pre = '';
      if (e.sujeto) pre = 'const ' + tmp + ' = ' + suj.c + '; ';
      if (e.ligaNombre) pre += 'const ' + this.declarar(e.ligaNombre, suj.t).js + ' = ' + tmp + '; ';
      const ramas = e.ramas.map(r => {
        const cond = this.condCuando(r, tmp, suj && suj.t);
        return 'if (' + cond + ') ' + this.bloqueC(r.cuerpo);
      });
      return '{ ' + pre + ramas.join(' else ') + ' }';
    }
    valorBloque(b, esperado) {
      const stmts = b.stmts;
      if (stmts.length === 1 && stmts[0].k === 'ExprSent') {
        const u = stmts[0].e;
        if (u.k !== 'Cuando' && u.k !== 'SiExpr') return this.ex(u, esperado);
      }
      this.abrir();
      const lineas = [];
      let t = 'void';
      stmts.forEach((s, i) => {
        if (i === stmts.length - 1 && s.k === 'ExprSent') {
          const v = this.ex(s.e, esperado);
          t = v.t;
          lineas.push('return ' + v.c + ';');
        } else if (i === stmts.length - 1 && s.k === 'Si' && s.sino) {
          const v = this.ex({ k: 'SiExpr', l: s.l, cond: s.cond, a: s.entonces, b: s.sino }, esperado);
          t = v.t;
          lineas.push('return ' + v.c + ';');
        } else lineas.push(this.sent(s));
      });
      this.cerrar();
      return { c: '(() => {\n' + lineas.join('\n') + '\n})()', t };
    }
    cuandoExpr(e, esperado) {
      const tmp = e.sujeto ? this.nuevoTmp() : null;
      const suj = e.sujeto ? this.ex(e.sujeto) : null;
      const tipos = [];
      let pre = '';
      if (e.sujeto) pre = 'const ' + tmp + ' = ' + suj.c + '; ';
      if (e.ligaNombre) pre += 'const ' + this.declarar(e.ligaNombre, suj.t).js + ' = ' + tmp + '; ';
      const ramas = e.ramas.map(r => {
        const cond = this.condCuando(r, tmp, suj && suj.t);
        const v = this.valorBloque(r.cuerpo, esperado);
        tipos.push(v.t);
        return 'if (' + cond + ') return ' + v.c + ';';
      });
      if (!e.ramas.some(r => !r.conds)) {
        const info = suj && this.clases[sinOpt(suj.t)];
        const completo = (info && info.kind === 'enum' && info.casos.every(cn => e.ramas.some(r => r.conds && r.conds.some(c => c.k === 'Igual' && c.e.k === 'Miembro' && c.e.nombre === cn)))) || (suj && suj.t === 'bool');
        if (!completo) this.err('Un when que regresa un valor necesita else ->', e.l);
      }
      return { c: '(() => { ' + pre + ramas.join(' ') + ' throw new Error("when sin opción"); })()', t: comun(tipos) };
    }
    esTipo(c, t) {
      const L = this.L;
      t = sinOpt(t);
      if (t === 'string') return '(typeof ' + c + ' === "string")';
      if (t === 'int' || t === 'long') return 'Number.isInteger(' + c + ')';
      if (t === 'double') return '(typeof ' + c + ' === "number")';
      if (t === 'bool') return '(typeof ' + c + ' === "boolean")';
      if (/^(list|array)</.test(t)) return 'Array.isArray(' + c + ')';
      if (/^map</.test(t)) return '(' + c + ' instanceof Map)';
      if (this.clases[t]) return '(' + c + ' instanceof ' + jsId(t) + ')';
      if (EXC.has(t)) return '__L.es(' + c + ', ' + JSON.stringify(t) + ')';
      return '(' + c + ' != null)';
    }
    tipoIndice(t) {
      if (/^map</.test(t || '')) {
        const v = mapaKV(t)[1];
        return this.L === 'java' ? v : 'opt<' + v + '>';
      }
      return elemDe(t) || (t === 'string' ? 'char' : 'any');
    }
    arrLit(n, t) {
      const et = elemDe(normTipo(n.tipo, 'java')) || elemDe(t) || 'any';
      const items = n.items.map(x => (x.k === 'ArrLit' ? this.arrLit(x, et) : this.conv(this.ex(x, et), et, n.l)).c);
      return { c: '__L.arr(' + JSON.stringify(/^array</.test(et) ? 'obj' : et) + ', [' + items.join(', ') + '])', t: 'array<' + et + '>' };
    }
  }
  Lenguajes.Gen = Gen;
  Lenguajes.normTipo = normTipo;
  Lenguajes.util = { elemDe, mapaKV, esOpt, sinOpt, esEntero, esNumT, esPrim, mayor, comun, nomTipo, jsId, EXC, RET_JAVA, RET_KT, RET_SW, ELEM_RET, KT_FIRMAS, partir };
})();

(() => {
  const G = Lenguajes.Gen.prototype;
  const { elemDe, mapaKV, esOpt, sinOpt, esEntero, esNumT, esPrim, mayor, comun, nomTipo, jsId, EXC, RET_JAVA, RET_KT, RET_SW, ELEM_RET, KT_FIRMAS } = Lenguajes.util;
  const normTipo = Lenguajes.normTipo;
  const S = x => JSON.stringify(x);
  G.ex = function (n, esperado) {
    const L = this.L;
    switch (n.k) {
      case 'Num': return { c: n.v < 0 ? '(' + n.v + ')' : String(n.v), t: esperado === 'double' && n.tipo === 'int' && L === 'swift' ? 'double' : esperado === 'long' && n.tipo === 'int' ? 'long' : n.tipo, lit: true };
      case 'Str': return { c: S(n.v), t: L === 'swift' && esperado === 'char' && Array.from(n.v).length === 1 ? 'char' : 'string' };
      case 'Chr': return L === 'java' ? { c: String(n.v.charCodeAt(0)), t: 'char' } : { c: S(n.v), t: 'char' };
      case 'Bool': return { c: String(n.v), t: 'bool' };
      case 'Nulo': return { c: 'null', t: 'null' };
      case 'Tpl': return { c: '(' + n.partes.map(p => (typeof p === 'string' ? S(p) : this.aTexto(this.ex(p)))).join(' + ') + ')', t: 'string' };
      case 'Paren': {
        const e = this.ex(n.e, esperado);
        return { c: '(' + e.c + ')', t: e.t };
      }
      case 'Nombre': return this.nombre(n);
      case 'Este': {
        if (!this.clase) this.err(L === 'swift' ? 'self solo existe dentro de un struct o una clase' : 'this solo existe dentro de una clase', n.l);
        if (this.estatico && L === 'java') this.err('No puedes usar this dentro de un método static', n.l);
        return { c: 'this', t: this.clase };
      }
      case 'Miembro': return this.miembro(n, esperado);
      case 'Llamada': return this.llamada(n, esperado);
      case 'Indice': {
        const o = this.ex(n.obj);
        if (L === 'swift' && o.t === 'string') this.err('En Swift no puedes usar texto[0]. Convierte el texto en arreglo: Array(texto)[0]', n.l);
        if (L !== 'java' && esOpt(o.t)) this.err(L === 'kotlin' ? 'Puede ser null: usa ?. o !! antes de los corchetes' : 'Es opcional: desenvuélvelo antes de usar los corchetes', n.l);
        const i = this.ex(n.idx);
        if (n.def) {
          if (!/^map</.test(o.t) && o.t !== 'any') this.err('default: solo funciona con diccionarios', n.l);
          const d = this.ex(n.def, mapaKV(o.t)[1]);
          return { c: '((__m, __k) => (__m.has(__k) ? __m.get(__k) : ' + d.c + '))(' + o.c + ', ' + i.c + ')', t: mapaKV(o.t)[1] };
        }
        if (/^rango</.test(i.t) && L !== 'java') return { c: '__L.m(' + o.c + ', "slice", [' + i.c + '])', t: o.t === 'string' ? 'string' : 'list<' + (elemDe(o.t) || 'any') + '>' };
        if (L === 'java' && !/^array</.test(o.t) && o.t !== 'any') this.err(o.t === 'string' ? 'En Java los textos no usan corchetes: usa texto.charAt(i)' : /^list</.test(o.t) ? 'En Java las listas no usan corchetes: usa lista.get(i)' : 'Solo los arreglos usan corchetes [ ]', n.l);
        return { c: '__L.idx(' + o.c + ', ' + i.c + ')', t: this.tipoIndice(o.t) };
      }
      case 'Bin': return this.bin(n, esperado);
      case 'Un': {
        const e = this.ex(n.e);
        if (n.op === '!' && e.t !== 'bool' && e.t !== 'any') this.err('El operador ! solo funciona con verdadero/falso', n.l);
        if ((n.op === '-' || n.op === '+') && !esNumT(e.t, L) && e.t !== 'any') this.err('El signo ' + n.op + ' solo funciona con números', n.l);
        return { c: '(' + n.op + e.c + ')', t: n.op === '!' ? 'bool' : e.t === 'char' ? 'int' : e.t };
      }
      case 'Inc': {
        const lv = this.lval(n.e, n.l);
        if (!esNumT(lv.t, L) && lv.t !== 'any') this.err(n.op + ' solo funciona con números', n.l);
        if (n.e.k === 'Indice') return { c: lv.set(lv.get + (n.op === '++' ? ' + 1' : ' - 1')), t: lv.t };
        return { c: n.pre ? '(' + n.op + lv.get + ')' : '(' + lv.get + n.op + ')', t: lv.t };
      }
      case 'Tern': {
        const c = this.cond(n.c);
        const a = this.ex(n.a, esperado);
        const b = this.ex(n.b, esperado);
        return { c: '(' + c.c + ' ? ' + a.c + ' : ' + b.c + ')', t: a.t === 'null' ? (L === 'java' ? b.t : 'opt<' + b.t + '>') : b.t === 'null' ? (L === 'java' ? a.t : 'opt<' + a.t + '>') : comun([a.t, b.t]) };
      }
      case 'Es': {
        const e = this.ex(n.e);
        const x = this.esTipo(e.c, normTipo(n.tipo, L));
        return { c: n.neg ? '!' + x : x, t: 'bool' };
      }
      case 'Como': {
        const e = this.ex(n.e);
        const t = normTipo(n.tipo, L);
        if (n.modo === '?') return { c: '((__v) => ' + this.esTipo('__v', t) + ' ? __v : null)(' + e.c + ')', t: 'opt<' + sinOpt(t) + '>' };
        if ((t === 'int' || t === 'double') && L !== 'java' && esNumT(e.t, L) && e.t !== t) this.err(L === 'kotlin' ? 'Para convertir números usa .toInt() o .toDouble()' : 'Para convertir números usa Int(…) o Double(…)', n.l);
        return { c: e.c, t };
      }
      case 'Cast': {
        const e = this.ex(n.e);
        const t = normTipo(n.tipo, 'java');
        if (t === 'int' || t === 'long') return { c: e.t === 'double' || e.t === 'any' ? 'Math.trunc(' + e.c + ')' : e.c, t };
        if (t === 'double') return { c: e.c, t: 'double' };
        if (t === 'char') return { c: e.t === 'double' ? 'Math.trunc(' + e.c + ')' : e.c, t: 'char' };
        if (t === 'string' && esPrim(e.t) && e.t !== 'string') this.err('No puedes convertir un ' + nomTipo(e.t, 'java') + ' a String con (String). Usa String.valueOf(…)', n.l);
        return { c: e.c, t };
      }
      case 'NoNulo': {
        const e = this.ex(n.e);
        return { c: '__L.nn(' + e.c + ')', t: sinOpt(e.t) };
      }
      case 'Lambda': return this.lambda(n, esperado);
      case 'ListLit': {
        const et = elemDe(esperado);
        const items = n.items.map((x, i) => {
          const e = this.ex(x, et);
          if (et && esPrim(sinOpt(et))) this.conv(e, et, x.l || n.l);
          return this.copiaValor(e, x);
        });
        let t = et || comun(items.map(x => x.t));
        if (!et && L === 'swift' && items.some(x => x.t === 'double') && items.every(x => x.t === 'double' || (x.t === 'int' && x.lit))) t = 'double';
        if (!et && L !== 'java' && items.length && !items.every(x => sinOpt(x.t) === sinOpt(items[0].t))) {
          const ts = items.map(x => x.t);
          if (ts.some(x => x === 'null')) t = 'opt<' + comun(ts.filter(x => x !== 'null')) + '>';
          else if (L === 'swift' && ts.every(x => esPrim(x)) && t === 'any') this.err('Los arreglos de Swift guardan un solo tipo de dato. Aquí mezclaste ' + Array.from(new Set(ts.map(x => nomTipo(x, L)))).join(' y '), n.l);
        }
        return { c: '[' + items.map(x => x.c).join(', ') + ']', t: 'list<' + (t === 'null' ? 'any' : t) + '>' };
      }
      case 'MapLit': {
        const kv = mapaKV(esperado);
        const ps = n.pares.map(p => [this.ex(p[0], kv[0]), this.ex(p[1], kv[1])]);
        const kt = esperado ? kv[0] : comun(ps.map(p => p[0].t));
        const vt = esperado ? kv[1] : comun(ps.map(p => p[1].t));
        return { c: '__L.mapa("linked", [' + ps.map(p => '[' + p[0].c + ', ' + p[1].c + ']').join(', ') + '])', t: 'map<' + kt + ',' + vt + '>' };
      }
      case 'Tupla': {
        const items = n.items.map(x => this.ex(x.v));
        return { c: '__L.tupla([' + items.map(x => x.c).join(', ') + '], ' + S(n.items.map(x => x.etiqueta)) + ')', t: 'tupla' };
      }
      case 'Nuevo': return this.nuevo(n, esperado);
      case 'ArrLit': return this.arrLit(n, esperado);
      case 'ArrNuevo': {
        const base = normTipo(n.base, 'java');
        const dims = n.dims;
        if (!dims[0]) this.err('Falta el tamaño del arreglo: new ' + n.base + '[5]', n.l);
        const crear = i => {
          if (i === dims.length - 1) return '__L.arreglo(' + S(base) + ', ' + this.ex(dims[i]).c + ')';
          if (!dims[i + 1]) return '__L.arreglo("obj", ' + this.ex(dims[i]).c + ')';
          return '__L.arreglo("obj", ' + this.ex(dims[i]).c + ', () => ' + crear(i + 1) + ')';
        };
        return { c: crear(0), t: 'array<'.repeat(dims.length) + base + '>'.repeat(dims.length) };
      }
      case 'SiExpr': {
        if (!n.b) this.err('Un if que regresa un valor necesita else', n.l);
        const c = this.cond(n.cond);
        this.abrir();
        this.castsNulos(n.cond, true);
        const a = this.valorBloque(n.a, esperado);
        this.cerrar();
        this.abrir();
        this.castsNulos(n.cond, false);
        const b = this.valorBloque(n.b, esperado);
        this.cerrar();
        return { c: '(' + c.c + ' ? ' + a.c + ' : ' + b.c + ')', t: a.t === 'null' ? 'opt<' + b.t + '>' : b.t === 'null' ? 'opt<' + a.t + '>' : comun([a.t, b.t]) };
      }
      case 'Cuando': return this.cuandoExpr(n, esperado);
      case 'Switch': {
        const r = this.switchSent(n);
        return { c: r, t: esperado || 'any' };
      }
      case 'Intenta': {
        const r = this.intenta(n);
        return { c: '(() => { ' + r + ' })()', t: 'any' };
      }
      case 'Ref': {
        if (n.obj) this.err('Cobalto aún no soporta referencias a métodos con ::', n.l);
        const f = this.funcs[n.nombre];
        if (!f) this.err('No existe la función ' + n.nombre, n.l);
        return { c: (Array.isArray(f) ? f[0] : f).js, t: 'fn' };
      }
      case 'OpFn': return { c: '((a, b) => a ' + (n.op === '==' ? '===' : n.op) + ' b)', t: 'fn' };
      case 'TryOpt': {
        const e = this.ex(n.e);
        return { c: '(() => { try { return ' + e.c + '; } catch (__e) { return null; } })()', t: 'opt<' + sinOpt(e.t) + '>' };
      }
      case 'Throw': return { c: '(() => { throw ' + this.ex(n.e).c + '; })()', t: 'nada' };
      case 'Salto': return this.err('Cobalto solo acepta ' + n.tipo + ' después de ?: al declarar una variable: val x = valor ?: ' + n.tipo, n.l);
      case 'Super': this.err(L === 'swift' ? 'super va seguido de un punto: super.metodo()' : 'super va seguido de un punto o de paréntesis', n.l);
      default:
        this.err('No entiendo esta expresión', n.l);
    }
  };
  G.aTexto = function (e) {
    if (e.t === 'string') return e.c;
    return '__L.s(' + e.c + ', ' + S(e.t || 'any') + ')';
  };
  const GLOBAL_JAVA = ['Files', 'Path', 'Paths', 'Math', 'System', 'Integer', 'Double', 'String', 'Arrays', 'Collections', 'List', 'Map', 'Set', 'Character', 'Boolean', 'Long', 'Objects', 'Thread', 'Float', 'Short', 'Byte', 'Collectors', 'IntStream', 'Stream'];
  G.nombre = function (n) {
    const L = this.L;
    const id = n.id;
    const v = this.buscar(id);
    if (v) return { c: v.js, t: v.t, info: v };
    if (this.clase && this.clases[this.clase].kind === 'enum' && !this.estatico) {
      if (id === 'name' && L === 'kotlin') return { c: 'this.name', t: 'string' };
      if (id === 'ordinal' && L !== 'swift') return { c: 'this.ordinal', t: 'int' };
      if (id === 'rawValue' && L === 'swift') return { c: 'this.rawValue', t: 'any' };
    }
    if (this.clase) {
      let cn = this.clase;
      while (cn) {
        const f = this.campo(cn, id);
        if (f) {
          if (f.estatico) return { c: jsId(f.clase) + '.' + jsId(id), t: f.t };
          if (this.estatico) this.err(L === 'java' ? 'No puedes usar el atributo «' + id + '» dentro de un método static. Hazlo static o crea un objeto' : 'No puedes usar «' + id + '» aquí', n.l);
          return { c: 'this.' + jsId(id), t: f.t };
        }
        const externa = this.clases[cn] && this.clases[cn].externa;
        cn = externa;
      }
    }
    if (this.clases[id]) return { c: jsId(id), t: 'clase:' + id };
    if (this.funcs[id]) return { c: (Array.isArray(this.funcs[id]) ? this.funcs[id][0] : this.funcs[id]).js, t: 'fn' };
    if (L === 'java' && GLOBAL_JAVA.indexOf(id) >= 0) return { c: id, t: 'clase:' + id };
    if (L === 'kotlin') {
      if (id === 'PI') return { c: 'Math.PI', t: 'double' };
      if (id === 'E') return { c: 'Math.E', t: 'double' };
      if (['Int', 'Double', 'String', 'Math', 'Random', 'Char', 'Long', 'Boolean', 'Integer', 'System'].indexOf(id) >= 0) return { c: id, t: 'clase:' + id };
    }
    if (L === 'swift' && ['Int', 'Double', 'String', 'Bool', 'Character', 'Float', 'Array', 'Set', 'Dictionary', 'CGFloat', 'FileManager'].indexOf(id) >= 0) return { c: id, t: 'clase:' + id };
    if (id === 'it' && L === 'kotlin') this.err('«it» solo existe dentro de una lambda de un solo parámetro', n.l);
    const pista = this.sugerir(id);
    if (L === 'java') this.err('No existe «' + id + '». ¿La declaraste antes de usarla?' + pista, n.l);
    if (L === 'kotlin') this.err('No existe «' + id + '» (Unresolved reference).' + pista, n.l);
    this.err('No existe «' + id + '» (Cannot find \'' + id + '\' in scope).' + pista, n.l);
  };
  G.bin = function (n, esperado) {
    const L = this.L;
    const op = n.op;
    if (op === '&&' || op === '||') {
      const a = this.cond(n.a);
      this.abrir();
      if (L === 'kotlin') this.castsNulos(n.a, op === '&&');
      const b = this.cond(n.b);
      this.cerrar();
      return { c: '(' + a.c + ' ' + op + ' ' + b.c + ')', t: 'bool' };
    }
    if (op === '?:' || op === '??') {
      const a = this.ex(n.a, esperado);
      const b = this.ex(n.b, sinOpt(a.t));
      return { c: '(' + a.c + ' ?? ' + b.c + ')', t: b.t === 'nada' ? sinOpt(a.t) : b.t === 'null' ? a.t : esOpt(b.t) ? b.t : sinOpt(a.t) === 'any' ? b.t : sinOpt(a.t) };
    }
    if (['..', 'until', 'downTo', '..<', '...'].indexOf(op) >= 0) {
      const a = this.ex(n.a);
      const b = this.ex(n.b);
      const paso = op === 'downTo' ? '-1' : '1';
      return { c: '__L.rango(' + a.c + ', ' + b.c + ', ' + paso + ', ' + (op !== 'until' && op !== '..<') + ')', t: 'rango<' + (a.t === 'char' ? 'char' : 'int') + '>' };
    }
    if (op === 'step') {
      const a = this.ex(n.a);
      const b = this.ex(n.b);
      return { c: '__L.paso(' + a.c + ', ' + b.c + ')', t: a.t };
    }
    if (op === 'to') {
      const a = this.ex(n.a);
      const b = this.ex(n.b);
      return { c: '__L.par(' + a.c + ', ' + b.c + ')', t: 'pair', kv: [a.t, b.t] };
    }
    if (op === 'in' || op === '!in') {
      const a = this.ex(n.a);
      const rg = this.rangoLiteral(n.b);
      let c;
      if (rg && !rg.ch) c = '(' + a.c + ' >= ' + rg.a + ' && ' + a.c + (rg.inc ? ' <= ' : ' < ') + rg.b + ')';
      else c = '__L.en(' + a.c + ', ' + this.ex(n.b).c + ')';
      return { c: op === '!in' ? '!' + c : c, t: 'bool' };
    }
    if (op === 'and' || op === 'or' || op === 'xor') {
      const a = this.ex(n.a);
      const b = this.ex(n.b);
      return { c: '(' + a.c + (op === 'and' ? ' && ' : op === 'or' ? ' || ' : ' !== ') + b.c + ')', t: 'bool' };
    }
    const a = this.ex(n.a);
    const b = this.ex(n.b);
    return this.binOp(op, a, b, n.l);
  };
  G.binOp = function (op, a, b, l) {
    const L = this.L;
    let ta = a.t || 'any';
    let tb = b.t || 'any';
    if (L === 'swift' || L === 'kotlin') {
      if (L === 'swift' && ta === 'int' && a.lit && tb === 'double') ta = 'double';
      if (L === 'swift' && tb === 'int' && b.lit && ta === 'double') tb = 'double';
      if (ta === 'int' && a.lit && tb === 'long') ta = 'long';
      if (tb === 'int' && b.lit && ta === 'long') tb = 'long';
    }
    const nombreT = t => nomTipo(t, L);
    if (L !== 'java' && ['+', '-', '*', '/', '%', '<', '>', '<=', '>='].indexOf(op) >= 0 && (esOpt(ta) || esOpt(tb))) this.err(L === 'kotlin' ? 'Ese valor puede ser null: Kotlin no te deja operar con él. Usa ?: para dar un valor por defecto o !! si estás seguro' : 'Ese valor es opcional: desenvuélvelo con if let, ?? o ! antes de operar', l);
    if (['==', '!=', '===', '!=='].indexOf(op) >= 0) {
      if (L !== 'java' && esPrim(ta) && esPrim(tb) && ta !== tb && ta !== 'null' && tb !== 'null' && !(esNumT(ta, 'java') && esNumT(tb, 'java') && L === 'kotlin' && false)) {
        if (!(esNumT(ta, L) && esNumT(tb, L) && ta === tb)) this.err('No puedes comparar un ' + nombreT(ta) + ' con un ' + nombreT(tb), l);
      }
      const neg = op === '!=' || op === '!==';
      if (L === 'java' || op === '===' || op === '!==' || (esPrim(ta) && esPrim(tb)) || ta === 'null' || tb === 'null') {
        if (ta === 'null' || tb === 'null') return { c: '(' + a.c + (neg ? ' != ' : ' == ') + b.c + ')', t: 'bool' };
        return { c: '(' + a.c + (neg ? ' !== ' : ' === ') + b.c + ')', t: 'bool' };
      }
      return { c: (neg ? '!' : '') + '__L.eq(' + a.c + ', ' + b.c + ')', t: 'bool' };
    }
    if (['<', '>', '<=', '>='].indexOf(op) >= 0) {
      if (L === 'java' && (ta === 'string' || tb === 'string')) this.err('En Java los textos no se comparan con ' + op + '. Usa texto.compareTo(otro)', l);
      if (esPrim(ta) && esPrim(tb) && ta !== tb && !(esNumT(ta, L) && esNumT(tb, L))) this.err('No puedes comparar un ' + nombreT(ta) + ' con un ' + nombreT(tb), l);
      if (L === 'swift' && esNumT(ta, L) && esNumT(tb, L) && ta !== tb) this.err('Swift no compara un ' + nombreT(ta) + ' con un ' + nombreT(tb) + ' directamente. Convierte uno de los dos', l);
      return { c: '(' + a.c + ' ' + op + ' ' + b.c + ')', t: 'bool' };
    }
    if (op === '+' && (ta === 'string' || tb === 'string')) {
      if (L === 'swift' && (ta !== 'string' || tb !== 'string') && ta !== 'any' && tb !== 'any') this.err('En Swift solo puedes unir textos con textos. Usa String(' + (ta === 'string' ? 'valor' : 'valor') + ') o interpolación: "\\(valor)"', l);
      if (L === 'kotlin' && ta !== 'string' && ta !== 'any') this.err('En Kotlin el texto va primero o usa plantillas: "$valor"', l);
      return { c: '(' + this.aTexto(a) + ' + ' + this.aTexto(b) + ')', t: 'string' };
    }
    if (L !== 'java' && (op === '+' || op === '-') && /^(list|array|set|map)</.test(sinOpt(ta))) {
      if (L === 'swift') {
        if (op === '-' || !/^(list|array)</.test(tb)) this.err('En Swift solo puedes sumar arreglos con arreglos: a + b', l);
        return { c: '[...' + a.c + ', ...' + b.c + ']', t: ta };
      }
      return { c: '__L.m(' + a.c + ', ' + (op === '+' ? '"plus"' : '"minus"') + ', [' + b.c + '])', t: /^array</.test(ta) ? 'list<' + elemDe(ta) + '>' : ta };
    }
    if (L === 'kotlin' && ta === 'char' && (op === '+' || op === '-') && esEntero(tb)) return { c: 'String.fromCharCode(' + a.c + '.charCodeAt(0) ' + op + ' ' + b.c + ')', t: 'char' };
    if (L === 'kotlin' && ta === 'char' && tb === 'char' && op === '-') return { c: '(' + a.c + '.charCodeAt(0) - ' + b.c + '.charCodeAt(0))', t: 'int' };
    const num = t => esNumT(t, L) || t === 'any';
    if (!num(ta) || !num(tb)) {
      if (ta === 'any' || tb === 'any') return { c: op === '+' ? '__L.mas(' + a.c + ', ' + b.c + ')' : '(' + a.c + ' ' + op + ' ' + b.c + ')', t: 'any' };
      this.err('El operador ' + op + ' no funciona entre ' + nombreT(ta) + ' y ' + nombreT(tb), l);
    }
    if (L === 'swift' && ta !== 'any' && tb !== 'any' && ta !== tb) this.err('Swift no mezcla ' + nombreT(ta) + ' y ' + nombreT(tb) + ' en una operación. Convierte uno: Double(x) o Int(x)', l);
    if (L === 'kotlin' && (ta === 'char' || tb === 'char')) this.err('En Kotlin no puedes hacer cuentas con un Char así. Usa c.code para su número', l);
    const t = ta === 'any' || tb === 'any' ? 'any' : mayor(ta === 'char' ? 'int' : ta, tb === 'char' ? 'int' : tb);
    if (op === '/') {
      if (t === 'int' || t === 'long') return { c: '__L.div(' + a.c + ', ' + b.c + ')', t };
      if (t === 'any') return { c: '__L.dv(' + a.c + ', ' + b.c + ')', t: 'any' };
      return { c: '(' + a.c + ' / ' + b.c + ')', t };
    }
    if (op === '%') {
      if (t === 'int' || t === 'long') return { c: '__L.mod(' + a.c + ', ' + b.c + ')', t };
      if (L === 'swift' && t === 'double') this.err('En Swift % no funciona con Double. Usa a.truncatingRemainder(dividingBy: b)', l);
      return { c: '(' + a.c + ' % ' + b.c + ')', t };
    }
    if (t === 'int' && L !== 'swift') {
      if (op === '*') return { c: 'Math.imul(' + a.c + ', ' + b.c + ')', t };
      return { c: '((' + a.c + ' ' + op + ' ' + b.c + ') | 0)', t };
    }
    return { c: '(' + a.c + ' ' + op + ' ' + b.c + ')', t };
  };
})();

(() => {
  const G = Lenguajes.Gen.prototype;
  const { elemDe, mapaKV, esOpt, sinOpt, esEntero, esNumT, esPrim, mayor, comun, nomTipo, jsId, EXC, RET_JAVA, RET_KT, RET_SW, ELEM_RET, KT_FIRMAS } = Lenguajes.util;
  const normTipo = Lenguajes.normTipo;
  const S = x => JSON.stringify(x);
  const cat = t => {
    t = sinOpt(t || '');
    if (t === 'string' || t === 'char') return 'str';
    if (/^(list|array)</.test(t)) return 'list';
    if (/^map</.test(t)) return 'map';
    if (/^set</.test(t)) return 'set';
    if (/^rango</.test(t)) return 'rango';
    if (t === 'int' || t === 'long' || t === 'double') return 'num';
    return null;
  };
  G.retBuiltin = function (t, nombre, args, lamT) {
    const L = this.L;
    const c = cat(t);
    const tabla = L === 'java' ? RET_JAVA : L === 'kotlin' ? RET_KT : RET_SW;
    if (c && tabla[c] && Object.prototype.hasOwnProperty.call(tabla[c], nombre)) {
      const r = tabla[c][nombre];
      if (r === null) return sinOpt(t);
      return r;
    }
    const e = elemDe(sinOpt(t)) || 'any';
    const er = ELEM_RET[L][nombre];
    if (er === 'e') return /^map</.test(sinOpt(t)) && L === 'java' ? mapaKV(t)[1] : e;
    if (er === 'oe') return 'opt<' + e + '>';
    if (er === 'l') return c === 'str' && L === 'swift' ? 'list<char>' : 'list<' + e + '>';
    if (er === 's') return 'set<' + e + '>';
    if (c === 'map' && L === 'java' && (nombre === 'get' || nombre === 'getOrDefault' || nombre === 'remove' || nombre === 'put')) return mapaKV(t)[1];
    if (c === 'map' && L === 'java' && nombre === 'keySet') return 'set<' + mapaKV(t)[0] + '>';
    if (c === 'map' && L === 'java' && nombre === 'values') return 'list<' + mapaKV(t)[1] + '>';
    if (c === 'map' && L === 'java' && nombre === 'entrySet') return 'list<entrada<' + mapaKV(t).join(',') + '>>';
    if (c === 'map' && L === 'kotlin') {
      const kv = mapaKV(t);
      if (nombre === 'get' || nombre === 'remove') return 'opt<' + kv[1] + '>';
      if (nombre === 'getOrDefault' || nombre === 'getValue' || nombre === 'getOrElse' || nombre === 'getOrPut') return kv[1];
      if (nombre === 'filter' || nombre === 'filterKeys' || nombre === 'filterValues' || nombre === 'toSortedMap') return t;
      if (nombre === 'mapValues') return 'map<' + kv[0] + ',' + (lamT || 'any') + '>';
      if (nombre === 'map') return 'list<' + (lamT || 'any') + '>';
    }
    if (c === 'map' && L === 'swift') {
      const kv = mapaKV(t);
      if (nombre === 'removeValue:forKey' || nombre === 'updateValue:forKey') return 'opt<' + kv[1] + '>';
      if (nombre === 'sorted:by') return 'list<entrada<' + kv.join(',') + '>>';
      if (nombre === 'filter') return t;
      if (nombre === 'map') return 'list<' + (lamT || 'any') + '>';
      if (nombre === 'mapValues') return 'map<' + kv[0] + ',' + (lamT || 'any') + '>';
    }
    if (nombre === 'map' || nombre === 'mapIndexed' || nombre === 'mapNotNull' || nombre === 'compactMap') return 'list<' + (lamT || 'any') + '>';
    if (nombre === 'sumOf') return lamT || 'int';
    if (nombre === 'maxOf' || nombre === 'minOf') return lamT || 'int';
    if (nombre === 'withIndex' || nombre === 'enumerated') return 'list<par<int,' + e + '>>';
    if (nombre === 'reduce' && L === 'swift') return lamT || (args && args[0] && args[0].t) || 'any';
    if (nombre === 'fold') return (args && args[0] && args[0].t) || 'any';
    if (nombre === 'groupBy') return 'map<' + (lamT || 'any') + ',list<' + e + '>>';
    if (nombre === 'chunked') return 'list<list<' + e + '>>';
    if (nombre === 'zip') return 'list<par<' + e + ',' + ((args && args[0] && (elemDe(args[0].t) || (args[0].t === 'string' ? 'char' : null))) || 'any') + '>>';
    if (nombre === 'partition') return 'par<list<' + e + '>,list<' + e + '>>';
    if (/^optj</.test(t)) return /^(isPresent|isEmpty)$/.test(nombre) ? 'bool' : nombre === 'ifPresent' ? 'void' : elemDe(t.replace(/^optj/, 'opt')) || 'any';
    if (/^entrada</.test(t) || /^par</.test(t)) {
      const kv = Lenguajes.util.partir(t.slice(t.indexOf('<') + 1, -1), ',');
      if (/^(getKey|component1)$/.test(nombre)) return kv[0];
      if (/^(getValue|component2)$/.test(nombre)) return kv[1];
    }
    if (L === 'java' && c === 'list') {
      if (/^(filter|sorted|distinct|limit|skip|boxed|toList)$/.test(nombre)) return 'list<' + e + '>';
      if (nombre === 'mapToInt') return 'list<int>';
      if (nombre === 'mapToDouble') return 'list<double>';
      if (nombre === 'count') return 'long';
      if (nombre === 'sum') return e;
      if (/^(anyMatch|allMatch|noneMatch)$/.test(nombre)) return 'bool';
      if (nombre === 'average') return 'optj<double>';
      if (/^(max|min|findFirst)$/.test(nombre)) return 'optj<' + e + '>';
      if (nombre === 'reduce') return args && args.length === 2 ? args[0].t : 'optj<' + e + '>';
      if (nombre === 'collect') {
        const k = args && args[0] && args[0].t;
        return k === 'col:str' ? 'string' : k === 'col:set' ? 'set<' + e + '>' : 'list<' + e + '>';
      }
    }
    if (c === 'set' && /^(union|intersection|subtracting|intersect|subtract|plus|minus)$/.test(nombre)) return t;
    if (nombre === 'keys' && L === 'swift') return 'list<' + mapaKV(t)[0] + '>';
    if (nombre === 'values' && L === 'swift') return 'list<' + mapaKV(t)[1] + '>';
    if (nombre === 'indices') return 'rango<int>';
    if (nombre === 'toString' || nombre === 'description') return 'string';
    if (nombre === 'hashCode' || nombre === 'compareTo') return 'int';
    if (nombre === 'equals') return 'bool';
    return 'any';
  };
  const PROP_KT = { size: 'int', length: 'int', lastIndex: 'int', code: 'int' };
  const PROP_SW = { count: 'int', isEmpty: 'bool', description: 'string', capitalized: 'string', isNumber: 'bool', isLetter: 'bool', isUppercase: 'bool', isLowercase: 'bool', isWhitespace: 'bool', isPunctuation: 'bool', wholeNumberValue: 'opt<int>', asciiValue: 'opt<int>', lowerBound: 'int', upperBound: 'int' };
  G.miembro = function (n, esperado) {
    const L = this.L;
    if (!n.obj) return { c: this.enumCaso(n.nombre, esperado, n.l), t: sinOpt(esperado) || 'any' };
    if (n.obj.k === 'Super') {
      if (!this.clase) this.err('super solo existe dentro de una clase', n.l);
      const info = this.clases[this.clase];
      const f = info.sup && this.campo(info.sup, n.nombre);
      return { c: 'super.' + jsId(n.nombre), t: f ? f.t : 'any' };
    }
    const o = this.ex(n.obj);
    const nm = n.nombre;
    if (/^clase:/.test(o.t)) return this.estaticoMiembro(o.t.slice(6), nm, n);
    if (L !== 'java' && esOpt(o.t) && !n.seguro) this.err(L === 'kotlin' ? '«' + this.textoNodo(n.obj) + '» puede ser null. Usa ?.' + nm + ' o !!.' + nm : '«' + this.textoNodo(n.obj) + '» es opcional. Usa ?.' + nm + ', if let o !', n.l);
    const t = sinOpt(o.t);
    const envolver = (cuerpo, tipo) => {
      if (!n.seguro) return { c: cuerpo(o.c), t: tipo };
      return { c: '((__v) => __v == null ? null : ' + cuerpo('__v') + ')(' + o.c + ')', t: tipo && tipo !== 'any' && !esOpt(tipo) ? 'opt<' + tipo + '>' : tipo };
    };
    const info = this.clases[t];
    if (info && info.kind !== 'enum') {
      const f = this.campo(t, nm);
      if (f) return envolver(x => x + '.' + jsId(nm), f.t);
      if (L !== 'java' && this.metodo(t, nm)) return envolver(x => x + '.' + jsId(nm) + '.bind(' + x + ')', 'fn');
      if (L === 'swift' && nm === 'description') return envolver(x => '__L.s(' + x + ')', 'string');
      if (info.kind !== 'interface') this.err(t + ' no tiene una propiedad llamada «' + nm + '».' + this.sugerirDe(this.camposDe(t), nm), n.l);
    }
    if (info && info.kind === 'enum') {
      if (nm === 'ordinal' || nm === 'rawValue') return envolver(x => x + '.' + (nm === 'ordinal' ? 'ordinal' : 'rawValue'), nm === 'ordinal' ? 'int' : 'any');
      if (nm === 'name') return envolver(x => x + '.name', 'string');
      const f = this.campo(t, nm);
      if (f) return envolver(x => x + '.' + jsId(nm), f.t);
      if (info.nodo.ctorParams) {
        const p = info.nodo.ctorParams.find(x => x.nombre === nm);
        if (p) return envolver(x => x + '.' + jsId(nm), normTipo(p.tipo, L));
      }
    }
    if (t === 'tupla' || t === 'pair' || /^entrada</.test(t) || /^par</.test(t)) {
      const kv = /^entrada</.test(t) ? Lenguajes.util.partir(t.slice(8, -1), ',') : /^par</.test(t) ? Lenguajes.util.partir(t.slice(4, -1), ',') : ['any', 'any'];
      if (/^\d+$/.test(nm)) return envolver(x => x + '[' + nm + ']', 'any');
      if (nm === 'key' || nm === 'first' || nm === 'offset' || nm === 'index') return envolver(x => x + '.' + (nm === 'offset' || nm === 'index' ? '__v[0]' : nm), kv[0]);
      if (nm === 'value' || nm === 'second' || nm === 'element') return envolver(x => x + '.' + (nm === 'element' || (nm === 'value' && !/^entrada</.test(t)) ? '__v[1]' : nm), kv[1]);
      return envolver(x => x + '.' + jsId(nm), 'any');
    }
    if (L === 'java') {
      if (nm === 'length' && /^array</.test(t)) return { c: o.c + '.length', t: 'int' };
      if (nm === 'length' && t === 'string') this.err('En Java length() de un String lleva paréntesis: texto.length()', n.l);
      if (nm === 'length' || nm === 'size') this.err(/^list</.test(t) ? 'En Java el tamaño de una lista es lista.size()' : 'Revisa: ' + nm + ' necesita paréntesis', n.l);
      if (t !== 'any' && t !== 'StringBuilder') this.err('No existe .' + nm + ' aquí. ¿Le faltan los paréntesis ()?', n.l);
      return { c: o.c + '.' + jsId(nm), t: 'any' };
    }
    if (L === 'kotlin' && t === 'File') {
      const P = { name: 'string', path: 'string', isDirectory: 'bool', isFile: 'bool', extension: 'string', nameWithoutExtension: 'string', parent: 'opt<string>' };
      if (!P[nm]) this.err('File no tiene la propiedad ' + nm + '. Tiene: ' + Object.keys(P).join(', ') + (nm === 'length' ? '. Usa length()' : ''), n.l);
      return envolver(x => x + '.k_' + nm, P[nm]);
    }
    let rt = 'any';
    if (L === 'kotlin') rt = PROP_KT[nm] || (nm === 'indices' ? 'rango<int>' : nm === 'keys' ? 'set<' + mapaKV(t)[0] + '>' : nm === 'values' ? 'list<' + mapaKV(t)[1] + '>' : nm === 'entries' ? 'list<entrada<' + mapaKV(t).join(',') + '>>' : nm === 'first' || nm === 'last' ? 'int' : 'any');
    else rt = PROP_SW[nm] || (nm === 'first' || nm === 'last' ? 'opt<' + (elemDe(t) || (t === 'string' ? 'char' : 'any')) + '>' : nm === 'keys' ? 'list<' + mapaKV(t)[0] + '>' : nm === 'values' ? 'list<' + mapaKV(t)[1] + '>' : nm === 'indices' ? 'rango<int>' : 'any');
    if (L === 'kotlin' && (nm === 'length' && /^(list|array)</.test(t))) this.err('En Kotlin el tamaño de una lista es .size', n.l);
    if (L === 'kotlin' && (nm === 'size' && t === 'string')) this.err('En Kotlin el largo de un texto es .length', n.l);
    if (L === 'swift' && (nm === 'length' || nm === 'size')) this.err('En Swift el tamaño se pide con .count', n.l);
    return envolver(x => '__L.p(' + x + ', ' + S(nm) + ')', rt);
  };
  G.textoNodo = function (e) {
    if (e.k === 'Nombre') return e.id;
    if (e.k === 'Miembro') return (e.obj ? this.textoNodo(e.obj) : '') + '.' + e.nombre;
    if (e.k === 'Este') return this.L === 'swift' ? 'self' : 'this';
    return 'ese valor';
  };
  G.sugerirDe = function (lista, n) {
    const d = (a, b) => {
      const m = Array.from({ length: a.length + 1 }, (_, i) => [i].concat(Array(b.length).fill(0)));
      for (let j = 1; j <= b.length; j++) m[0][j] = j;
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1].toLowerCase() === b[j - 1].toLowerCase() ? 0 : 1));
      return m[a.length][b.length];
    };
    const c = lista.map(x => [x, d(x, n)]).filter(x => x[1] <= Math.max(1, Math.floor(n.length / 3))).sort((a, b) => a[1] - b[1]);
    return c.length ? ' ¿Quisiste decir «' + c[0][0] + '»?' : '';
  };
  G.estaticoMiembro = function (cn, nm, n) {
    const L = this.L;
    const K = {
      'Math.PI': ['Math.PI', 'double'], 'Math.E': ['Math.E', 'double'],
      'Integer.MAX_VALUE': ['2147483647', 'int'], 'Integer.MIN_VALUE': ['(-2147483648)', 'int'], 'Long.MAX_VALUE': ['9007199254740991', 'long'],
      'Double.MAX_VALUE': ['Number.MAX_VALUE', 'double'], 'Double.MIN_VALUE': ['Number.MIN_VALUE', 'double'], 'Double.POSITIVE_INFINITY': ['Infinity', 'double'], 'Double.NaN': ['NaN', 'double'],
      'Int.MAX_VALUE': ['2147483647', 'int'], 'Int.MIN_VALUE': ['(-2147483648)', 'int'], 'Int.max': ['9223372036854775807', 'int'], 'Int.min': ['(-9223372036854775808)', 'int'],
      'Double.pi': ['Math.PI', 'double'], 'Double.infinity': ['Infinity', 'double'], 'Double.greatestFiniteMagnitude': ['Number.MAX_VALUE', 'double'], 'Float.pi': ['Math.PI', 'double'],
      'System.out': ['__L', 'salida'], 'System.err': ['__L', 'salida'], 'System.in': ['null', 'any'],
      'FileManager.default': ['__L.FM', 'FileManager']
    };
    const k = cn + '.' + nm;
    if (K[k]) return { c: K[k][0], t: K[k][1] };
    const info = this.clases[cn];
    if (info) {
      if (info.kind === 'enum') {
        if (info.casos.indexOf(nm) >= 0) return { c: jsId(cn) + '.' + nm, t: cn };
        if (nm === 'entries' || nm === 'allCases') return { c: jsId(cn) + '.' + nm, t: 'list<' + cn + '>' };
        this.err(cn + ' no tiene el caso ' + nm, n.l);
      }
      const f = this.campo(cn, nm);
      if (f) {
        if (!f.estatico && !(info.kind === 'object')) this.err('«' + nm + '» no es static: necesitas un objeto de ' + cn, n.l);
        return { c: jsId(f.clase) + '.' + jsId(nm), t: f.t };
      }
      this.err(cn + ' no tiene «' + nm + '»', n.l);
    }
    this.err('No existe ' + k, n.l);
  };
  G.mapearArgs = function (params, args, l, quien, etiquetas) {
    const L = this.L;
    const out = new Array(params.length).fill(undefined);
    let pos = 0;
    const libres = [];
    args.forEach(a => {
      if (L === 'swift') return;
      if (a.etiqueta && L === 'kotlin') {
        const i = params.findIndex(p => p.nombre === a.etiqueta);
        if (i < 0) this.err(quien + ' no tiene un parámetro llamado «' + a.etiqueta + '»', l);
        out[i] = a;
      } else if (a.trailing) out[params.length - 1] = a;
      else libres.push(a);
    });
    if (L === 'swift') {
      let j = 0;
      const pend = args.slice();
      params.forEach((p, i) => {
        const a = pend[0];
        if (!a) return;
        if (a.trailing && i === params.length - 1) {
          out[i] = pend.shift();
          return;
        }
        if (p.etiqueta) {
          if (a.etiqueta === p.etiqueta) out[i] = pend.shift();
          else if (!p.def) {
            if (a.etiqueta) this.err(quien + ': esperaba la etiqueta «' + p.etiqueta + ':» pero escribiste «' + a.etiqueta + ':»', l);
            this.err(quien + ': falta la etiqueta «' + p.etiqueta + ':». Escríbela así: ' + p.etiqueta + ': valor', l);
          }
        } else {
          if (a.etiqueta && !p.def) this.err(quien + ': este parámetro va sin etiqueta. Quita «' + a.etiqueta + ':»', l);
          if (!a.etiqueta) out[i] = pend.shift();
        }
        j++;
      });
      if (pend.length) this.err(quien + ': sobran argumentos o una etiqueta está mal escrita' + (pend[0].etiqueta ? ' («' + pend[0].etiqueta + ':»)' : ''), l);
    } else {
      libres.forEach(a => {
        while (pos < params.length && out[pos] !== undefined) pos++;
        if (pos >= params.length) {
          if (params.length && params[params.length - 1].vararg) {
            out.push(a);
            return;
          }
          this.err(quien + ' recibe ' + params.length + ' parámetro' + (params.length === 1 ? '' : 's') + ' y le diste ' + args.length, l);
        }
        out[pos++] = a;
      });
    }
    params.forEach((p, i) => {
      if (out[i] === undefined && !p.def && !p.vararg) this.err(quien + ': falta el parámetro «' + p.nombre + '»' + (L === 'swift' && p.etiqueta ? ' (' + p.etiqueta + ':)' : ''), l);
    });
    while (out.length && out[out.length - 1] === undefined) out.pop();
    return out;
  };
  G.genArgs = function (params, mapeados) {
    return mapeados.map((a, i) => {
      if (a === undefined) return 'undefined';
      const p = params[Math.min(i, params.length - 1)] || {};
      const t = p.vararg ? p.t : p.t;
      const e = this.ex(a.v, t);
      if (t && esPrim(sinOpt(t))) this.conv(e, t, a.v.l);
      return this.copiaValor(e, a.v).c;
    }).join(', ');
  };
  G.elegir = function (lista, args, l, quien) {
    const L = this.L;
    if (lista.length === 1) return lista[0];
    if (L === 'swift') {
      const etq = args.filter(a => !a.trailing).map(a => a.etiqueta || '_').join('_');
      const c = lista.find(m => m.params.map(p => p.etiqueta || '_').join('_') === etq) || lista.find(m => m.params.length >= args.length && m.params.filter(p => !p.def).length <= args.length);
      if (!c) this.err(quien + ': ninguna versión coincide con esas etiquetas', l);
      return c;
    }
    const posibles = lista.filter(m => (m.params.length === args.length || (m.params.length >= args.length && m.params.filter(p => !p.def).length <= args.length) || (m.params.length && m.params[m.params.length - 1].vararg && args.length >= m.params.length - 1)));
    if (!posibles.length) this.err(quien + ' no tiene una versión con ' + args.length + ' parámetro' + (args.length === 1 ? '' : 's'), l);
    if (posibles.length === 1) return posibles[0];
    const tipos = args.map(a => (a.v.k === 'Lambda' ? { t: 'fn' } : { t: this.tipoDe(a.v), lit: a.v.k === 'Num' }));
    return this.elegirPorTipos(posibles, tipos, l, quien, false);
  };
  G.puntaje = function (pt, at, lit) {
    const L = this.L;
    if (!pt || pt === 'any' || !at || at === 'any') return 2;
    const p = sinOpt(pt);
    const a = sinOpt(at);
    if (p === a) return esOpt(at) && !esOpt(pt) && L !== 'java' ? Infinity : 0;
    if (a === 'null') return esPrim(p) && p !== 'string' && !esOpt(pt) ? Infinity : 1;
    if (L === 'java') {
      if (a === 'int' && (p === 'long' || p === 'double')) return 1;
      if (a === 'long' && p === 'double') return 1;
      if (a === 'char' && (p === 'int' || p === 'long' || p === 'double')) return 1;
    } else if (lit && a === 'int' && (p === 'long' || (p === 'double' && L === 'swift'))) return 1;
    if (this.clases[a] && this.esSubclase(a, p)) return 1;
    if (this.clases[a] && (this.clases[a].protocolos || []).indexOf(p) >= 0) return 1;
    if (/^(list|array)</.test(p) && /^(list|array)</.test(a)) return 1;
    if (/^map</.test(p) && /^map</.test(a)) return 1;
    if (/^set</.test(p) && /^set</.test(a)) return 1;
    if (esPrim(p) || esPrim(a)) return Infinity;
    return 3;
  };
  G.elegirPorTipos = function (lista, tipos, l, quien, ctor) {
    const L = this.L;
    const cands = lista.filter(m => m.params.length === tipos.length || (m.params.length > tipos.length && m.params.slice(tipos.length).every(p => p.def)));
    if (!cands.length) {
      const nom = q => q + '(' + lista.map(x => x.params.map(p => nomTipo(p.t, L)).join(', ')).join(') o ' + q + '(') + ')';
      this.err(ctor ? quien + ' no tiene un constructor con ' + tipos.length + ' parámetro' + (tipos.length === 1 ? '' : 's') + '. Tiene: ' + nom(quien) : quien + ' no tiene una versión con ' + tipos.length + ' parámetros', l);
    }
    let mejor = null;
    let pm = Infinity;
    cands.forEach(m => {
      const p = tipos.reduce((acc, a, i) => acc + this.puntaje(m.params[i] && m.params[i].t, a.t, a.lit), 0);
      if (p < pm) {
        pm = p;
        mejor = m;
      }
    });
    if (!mejor || pm === Infinity) {
      if (cands.length === 1 && !lista.some(x => x !== cands[0])) return cands[0];
      this.err((ctor ? 'Ningún constructor de ' : 'Ninguna versión de ') + quien + ' recibe (' + tipos.map(a => nomTipo(a.t, L)).join(', ') + ')', l);
    }
    return mejor;
  };
  G.llamarUsuario = function (info, n, objC) {
    const quien = (info.nodo && info.nodo.nombre) || 'La función';
    const m = this.mapearArgs(info.params, n.args, n.l, quien);
    const ret = this.retDe(info);
    return { c: (objC ? objC + '.' : '') + info.js + '(' + this.genArgs(info.params, m) + ')', t: ret };
  };
  G.llamada = function (n, esperado) {
    const L = this.L;
    const f = n.f;
    if (f.k === 'Nombre') {
      const id = f.id;
      const local = this.buscar(id);
      if (local) {
        if (local.func) return this.llamarUsuario(local.func, n);
        return { c: local.js + '(' + n.args.map(a => this.ex(a.v).c).join(', ') + ')', t: 'any' };
      }
      if (this.clase && L !== 'java') {
        const m = this.metodo(this.clase, id);
        if (m) {
          const mi = this.elegir(m.lista, n.args, n.l, id);
          return this.llamarUsuario(mi, n, mi.estatico ? jsId(m.clase) : 'this');
        }
      }
      if (L === 'java' && this.clase) {
        let cn = this.clase;
        while (cn) {
          const m = this.metodo(cn, id);
          if (m) {
            const mi = this.elegir(m.lista, n.args, n.l, id);
            if (!mi.estatico && this.estatico) this.err('No puedes llamar al método «' + id + '» desde un método static. Hazlo static o crea un objeto', n.l);
            return this.llamarUsuario(mi, n, mi.estatico ? jsId(m.clase) : 'this');
          }
          cn = this.clases[cn] && this.clases[cn].externa;
        }
        const rec = this.clases[this.clase] && this.clases[this.clase].nodo.record;
        if (rec && !n.args.length && rec.some(p => p.nombre === id)) return { c: 'this.' + jsId(id), t: this.clases[this.clase].campos[id].t };
        if (id === 'super' || id === 'this') this.err(id + '(…) solo va en la primera línea de un constructor', n.l);
      }
      if (this.funcs[id]) {
        const lista = Array.isArray(this.funcs[id]) ? this.funcs[id] : [this.funcs[id]];
        return this.llamarUsuario(this.elegir(lista, n.args, n.l, id), n);
      }
      if (this.clases[id] && L !== 'java') return this.construir(id, n);
      const b = this.builtinGlobal(id, n, esperado);
      if (b) return b;
      if (L === 'java') this.err('No existe el método «' + id + '».' + this.sugerir(id), n.l);
      this.err('No existe la función «' + id + '».' + this.sugerir(id), n.l);
    }
    if (f.k === 'Este' && L === 'java') {
      const info = this.clases[this.clase];
      const args = n.args.map(a => this.ex(a.v));
      const k = this.elegirPorTipos(info.ctors, args, n.l, this.clase, true);
      return { c: 'this.' + k.js + '(' + args.map(a => a.c).join(', ') + ')', t: 'void' };
    }
    if (f.k === 'Super' && L === 'java') {
      const info = this.clases[this.clase];
      const args = n.args.map(a => this.ex(a.v));
      if (EXC.has(info.sup)) return { c: args.length ? 'super.__c1(' + args[0].c + ')' : 'super.__c0()', t: 'void' };
      const sup = this.clases[info.sup];
      if (!sup) this.err('Esta clase no hereda de otra', n.l);
      const k = this.elegirPorTipos(sup.ctors, args, n.l, info.sup, true);
      return { c: 'super.' + k.js + '(' + args.map(a => a.c).join(', ') + ')', t: 'void' };
    }
    if (f.k === 'Miembro') {
      if (f.obj && f.obj.k === 'Super') {
        if (L === 'swift' && f.nombre === 'init') {
          const info = this.clases[this.clase];
          const sup = this.clases[info.sup];
          if (!sup) this.err('Esta clase no hereda de otra', n.l);
          const k = this.elegir(this.initsDe(info.sup), n.args, n.l, 'init');
          return { c: 'super.' + k.js + '(' + this.genArgs(k.params, this.mapearArgs(k.params, n.args, n.l, 'init')) + ')', t: 'void' };
        }
        const info = this.clases[this.clase];
        const m = info.sup && this.metodo(info.sup, f.nombre);
        if (m) {
          const mi = this.elegir(m.lista, n.args, n.l, f.nombre);
          return this.llamarUsuario(mi, n, 'super');
        }
        return { c: 'super.' + jsId(f.nombre) + '(' + n.args.map(a => this.ex(a.v).c).join(', ') + ')', t: 'any' };
      }
      if (!f.obj) {
        const e = this.miembro(f, esperado);
        return { c: e.c, t: e.t };
      }
      const est = this.llamadaEstatica(f, n, esperado);
      if (est) return est;
      const o = this.ex(f.obj);
      if (L !== 'java' && esOpt(o.t) && !f.seguro) this.err(L === 'kotlin' ? '«' + this.textoNodo(f.obj) + '» puede ser null. Usa ?.' + f.nombre + '(…) o !!.' + f.nombre + '(…)' : '«' + this.textoNodo(f.obj) + '» es opcional. Usa ?.' + f.nombre + '(…) o desenvuélvelo', n.l);
      if (o.t === 'salida') return this.imprimirJava(f.nombre, n);
      const t = sinOpt(o.t);
      const envolver = (cuerpo, tipo) => {
        if (!f.seguro) return { c: cuerpo(o.c), t: tipo };
        return { c: '((__v) => __v == null ? null : ' + cuerpo('__v') + ')(' + o.c + ')', t: tipo && tipo !== 'any' && tipo !== 'void' && !esOpt(tipo) ? 'opt<' + tipo + '>' : tipo };
      };
      const info = this.clases[t];
      if (info) {
        if (L === 'kotlin' && f.nombre === 'copy' && info.nodo.kind === 'data') {
          const props = {};
          n.args.forEach(a => { props[a.etiqueta || '?'] = this.ex(a.v).c; });
          return envolver(x => '__L.copiaData(' + x + ', {' + Object.keys(props).map(k => jsId(k) + ': ' + props[k]).join(', ') + '})', t);
        }
        const m = this.metodo(t, f.nombre);
        if (m) {
          const mi = this.elegir(m.lista, n.args, n.l, f.nombre);
          const r = this.llamarUsuario(mi, n, '__X__');
          return envolver(x => r.c.replace(/^__X__/, x), r.t);
        }
        if (info.nodo.record && !n.args.length && info.nodo.record.some(p => p.nombre === f.nombre)) return envolver(x => x + '.' + jsId(f.nombre), info.campos[f.nombre].t);
        const campo = this.campo(t, f.nombre);
        if (campo && campo.t === 'fn') return envolver(x => x + '.' + jsId(f.nombre) + '(' + n.args.map(a => this.ex(a.v).c).join(', ') + ')', 'any');
        if (!['toString', 'equals', 'hashCode', 'getClass', 'name', 'ordinal', 'getMessage', 'component1', 'component2', 'let', 'also', 'takeIf', 'takeUnless', 'apply', 'run', 'compareTo', 'printStackTrace'].includes(f.nombre) && info.kind !== 'interface' && !this.esExcepcion(t)) this.err(t + ' no tiene un método llamado «' + f.nombre + '».' + this.sugerirDe(Object.keys(info.metodos).concat(this.camposDe(t)), f.nombre), n.l);
      }
      return this.llamadaBuiltin(o, t, f, n, envolver);
    }
    const fe = this.ex(f);
    return { c: fe.c + '(' + n.args.map(a => this.ex(a.v).c).join(', ') + ')', t: 'any' };
  };
  G.construir = function (cn, n) {
    const L = this.L;
    const info = this.clases[cn];
    if (info.kind === 'interface') this.err('No puedes crear objetos de una interfaz', n.l);
    if (info.kind === 'enum') this.err('Los enums no se crean con paréntesis: usa ' + cn + '.caso', n.l);
    if (L === 'kotlin') {
      if ((info.nodo.mods || []).indexOf('abstract') >= 0) this.err('No puedes crear objetos de una clase abstract', n.l);
      const ps = info.ctorParams || [];
      const m = this.mapearArgs(ps, n.args, n.l, cn);
      if (this.esExcepcion(cn) && !this.clases[cn].nodo.ctorParams) return { c: 'new ' + jsId(cn) + '()', t: cn };
      return { c: 'new ' + jsId(cn) + '(' + this.genArgs(ps, m) + ')', t: cn };
    }
    const inits = this.initsDe(cn);
    if (!inits || !inits.length) this.err(cn + ' no tiene init', n.l);
    const visibles = inits.filter(k => !k.oculto);
    const k = this.elegir(visibles, n.args, n.l, cn);
    const m = this.mapearArgs(k.params, n.args, n.l, cn);
    return { c: '__L.nuevo(' + jsId(cn) + ', ' + S(k.js) + ', [' + this.genArgs(k.params, m) + '])', t: cn };
  };
  G.initsDe = function (cn) {
    let info = this.clases[cn];
    while (info && !info.inits && info.sup) info = this.clases[info.sup];
    return info ? info.inits || [] : [];
  };
  G.nuevo = function (n, esperado) {
    const L = this.L;
    const cn = n.clase.replace(/^java\.(util|lang)\./, '');
    const args = n.args.map(a => (a.v.k === 'Lambda' ? { c: 'null', t: 'fn' } : this.ex(a.v)));
    const gen = (n.gen || '').replace(/^<|>$/g, '');
    const tgen = gen ? normTipo(cn + '<' + gen + '>', 'java') : null;
    const segun = (re, def) => (tgen ? tgen : esperado && re.test(esperado) ? esperado : def);
    if (/^(ArrayList|LinkedList|ArrayDeque|Stack|Vector|PriorityQueue)$/.test(cn)) return { c: args.length && !esNumT(args[0].t, 'java') ? 'Array.from(__L.iter(' + args[0].c + '))' : '[]', t: segun(/^list</, 'list<any>') };
    if (/^(HashMap|LinkedHashMap|TreeMap)$/.test(cn)) return { c: '__L.mapa(' + S(cn === 'HashMap' ? 'hash' : cn === 'TreeMap' ? 'tree' : 'linked') + (args.length && /^map</.test(args[0].t) ? ', Array.from(' + args[0].c + ')' : '') + ')', t: segun(/^map</, 'map<any,any>') };
    if (/^(HashSet|LinkedHashSet|TreeSet)$/.test(cn)) return { c: '__L.conjunto(' + S(cn === 'HashSet' ? 'hash' : cn === 'TreeSet' ? 'tree' : 'linked') + (args.length && !esNumT(args[0].t, 'java') ? ', Array.from(__L.iter(' + args[0].c + '))' : '') + ')', t: segun(/^set</, 'set<any>') };
    if (cn === 'StringBuilder' || cn === 'StringBuffer') return { c: 'new __L.SB(' + (args[0] ? args[0].c : '') + ')', t: 'StringBuilder' };
    if (cn === 'Scanner') return { c: 'new __L.Escaner()', t: 'Scanner' };
    if (cn === 'File') return { c: 'new __L.Archivo(' + args.map(a => a.t === 'File' ? a.c + '.ruta' : a.c).join(', ') + ')', t: 'File' };
    if (cn === 'Random') return { c: 'new __L.Azar()', t: 'Random' };
    if (cn === 'Object') return { c: '({})', t: 'any' };
    if (cn === 'String') return { c: args.length ? '__L.cadena(' + args[0].c + ')' : '""', t: 'string' };
    if (EXC.has(cn)) return { c: '__L.exc(' + S(cn) + ', ' + (args[0] ? args[0].c : 'null') + ')', t: cn };
    const info = this.clases[cn];
    if (!info) this.err('No existe la clase «' + cn + '».' + this.sugerirDe(Object.keys(this.clases), cn), n.l);
    if (info.kind === 'interface' || (info.nodo.mods || []).indexOf('abstract') >= 0) this.err('No puedes crear objetos de ' + cn + ' porque es ' + (info.kind === 'interface' ? 'una interfaz' : 'abstracta'), n.l);
    const k = this.elegirPorTipos(info.ctors, args, n.l, cn, true);
    k.params.forEach((p, i) => this.conv(args[i], p.t, n.l));
    return { c: '__L.nuevo(' + jsId(cn) + ', ' + S(k.js) + ', [' + args.map(a => a.c).join(', ') + '])', t: cn };
  };
  G.imprimirJava = function (nombre, n) {
    const args = n.args.map(a => this.ex(a.v));
    if (nombre === 'println') {
      if (args.length > 1) this.err('println recibe un solo valor. Únelos con +', n.l);
      return { c: '__L.escribir(' + (args.length ? this.aTexto(args[0]) + ' + "\\n"' : '"\\n"') + ')', t: 'void' };
    }
    if (nombre === 'print') {
      if (args.length !== 1) this.err('print recibe un solo valor', n.l);
      return { c: '__L.escribir(' + this.aTexto(args[0]) + ')', t: 'void' };
    }
    if (nombre === 'printf' || nombre === 'format') return { c: '__L.escribir(__L.fmt(' + args[0].c + ', [' + args.slice(1).map(a => a.c).join(', ') + ']))', t: 'void' };
    this.err('System.out no tiene ' + nombre + '. Usa println, print o printf', n.l);
  };
  G.llamadaEstatica = function (f, n, esperado) {
    const L = this.L;
    if (!f.obj || (f.obj.k !== 'Nombre' && !(f.obj.k === 'Miembro' && f.obj.obj && f.obj.obj.k === 'Nombre'))) return null;
    if (f.obj.k === 'Nombre' && this.buscar(f.obj.id)) return null;
    const cn = f.obj.k === 'Nombre' ? f.obj.id : null;
    const nm = f.nombre;
    if (f.obj.k === 'Miembro') {
      const base = f.obj.obj.id + '.' + f.obj.nombre;
      if (base === 'System.out' || base === 'System.err') return this.imprimirJava(nm, n);
      return null;
    }
    const args = () => n.args.map(a => this.ex(a.v));
    const A = () => args().map(a => a.c).join(', ');
    if (this.clases[cn]) {
      const info = this.clases[cn];
      if (info.kind === 'enum') {
        if (nm === 'values' || nm === 'entries') return { c: jsId(cn) + '.values()', t: 'list<' + cn + '>' };
        if (nm === 'valueOf') return { c: jsId(cn) + '.valueOf(' + A() + ')', t: cn };
      }
      const m = this.metodo(cn, nm);
      if (m) {
        const mi = this.elegir(m.lista, n.args, n.l, nm);
        if (!mi.estatico && info.kind !== 'object') this.err('«' + nm + '» no es static: necesitas un objeto de ' + cn, n.l);
        return this.llamarUsuario(mi, n, jsId(m.clase));
      }
      return null;
    }
    const k = cn + '.' + nm;
    const num1 = () => {
      const a = args();
      return { a, t: a.length ? (a.every(x => x.t === 'int') ? 'int' : a.some(x => x.t === 'long') && !a.some(x => x.t === 'double') ? 'long' : 'double') : 'double' };
    };
    if (cn === 'Math') {
      const r = num1();
      const c = r.a.map(x => x.c).join(', ');
      const M = { sqrt: 'double', pow: 'double', cbrt: 'double', floor: 'double', ceil: 'double', random: 'double', sin: 'double', cos: 'double', tan: 'double', log: 'double', log10: 'double', exp: 'double', hypot: 'double', toRadians: 'double', toDegrees: 'double', signum: 'double', atan: 'double', atan2: 'double', asin: 'double', acos: 'double', rint: 'double' };
      if (nm === 'abs' || nm === 'max' || nm === 'min') return { c: 'Math.' + nm + '(' + c + ')', t: r.t };
      if (nm === 'round') return { c: 'Math.round(' + c + ')', t: L === 'java' ? 'long' : 'int' };
      if (nm === 'floorDiv') return { c: 'Math.floor(' + r.a[0].c + ' / ' + r.a[1].c + ')', t: 'int' };
      if (nm === 'floorMod') return { c: '((' + r.a[0].c + ' % ' + r.a[1].c + ' + ' + r.a[1].c + ') % ' + r.a[1].c + ')', t: 'int' };
      if (nm === 'toRadians') return { c: '(' + c + ' * Math.PI / 180)', t: 'double' };
      if (nm === 'toDegrees') return { c: '(' + c + ' * 180 / Math.PI)', t: 'double' };
      if (nm === 'rint') return { c: 'Math.round(' + c + ')', t: 'double' };
      if (M[nm]) return { c: 'Math.' + nm + '(' + c + ')', t: M[nm] };
      this.err('Math no tiene ' + nm, n.l);
    }
    if (L === 'java') {
      const a = args();
      const T = {
        'Integer.parseInt': () => ({ c: '__L.num(' + a[0].c + ', "int")', t: 'int' }),
        'Integer.valueOf': () => ({ c: a[0].t === 'string' ? '__L.num(' + a[0].c + ', "int")' : a[0].c, t: 'int' }),
        'Integer.toString': () => ({ c: 'String(' + a[0].c + ')', t: 'string' }),
        'Integer.max': () => ({ c: 'Math.max(' + A() + ')', t: 'int' }),
        'Integer.min': () => ({ c: 'Math.min(' + A() + ')', t: 'int' }),
        'Integer.sum': () => ({ c: '(' + a[0].c + ' + ' + a[1].c + ')', t: 'int' }),
        'Long.parseLong': () => ({ c: '__L.num(' + a[0].c + ', "int")', t: 'long' }),
        'Double.parseDouble': () => ({ c: '__L.num(' + a[0].c + ', "double")', t: 'double' }),
        'Double.valueOf': () => ({ c: a[0].t === 'string' ? '__L.num(' + a[0].c + ', "double")' : a[0].c, t: 'double' }),
        'Double.toString': () => ({ c: '__L.s(' + a[0].c + ', "double")', t: 'string' }),
        'Boolean.parseBoolean': () => ({ c: '(String(' + a[0].c + ').toLowerCase() === "true")', t: 'bool' }),
        'String.valueOf': () => ({ c: a.length ? this.aTexto(a[0]) : '""', t: 'string' }),
        'String.format': () => ({ c: '__L.fmt(' + a[0].c + ', [' + a.slice(1).map(x => x.c).join(', ') + '])', t: 'string' }),
        'String.join': () => ({ c: (a.length === 2 && !esPrim(a[1].t) ? 'Array.from(__L.iter(' + a[1].c + '))' : '[' + a.slice(1).map(x => x.c).join(', ') + ']') + '.map(x => __L.s(x)).join(' + a[0].c + ')', t: 'string' }),
        'Character.isDigit': () => ({ c: '/^[0-9]$/.test(String.fromCharCode(' + a[0].c + '))', t: 'bool' }),
        'Character.isLetter': () => ({ c: '/^\\p{L}$/u.test(String.fromCharCode(' + a[0].c + '))', t: 'bool' }),
        'Character.isLetterOrDigit': () => ({ c: '/^[\\p{L}0-9]$/u.test(String.fromCharCode(' + a[0].c + '))', t: 'bool' }),
        'Character.isUpperCase': () => ({ c: '((c) => c !== c.toLowerCase())(String.fromCharCode(' + a[0].c + '))', t: 'bool' }),
        'Character.isLowerCase': () => ({ c: '((c) => c !== c.toUpperCase())(String.fromCharCode(' + a[0].c + '))', t: 'bool' }),
        'Character.isWhitespace': () => ({ c: '/^\\s$/.test(String.fromCharCode(' + a[0].c + '))', t: 'bool' }),
        'Character.toUpperCase': () => ({ c: 'String.fromCharCode(' + a[0].c + ').toUpperCase().charCodeAt(0)', t: 'char' }),
        'Character.toLowerCase': () => ({ c: 'String.fromCharCode(' + a[0].c + ').toLowerCase().charCodeAt(0)', t: 'char' }),
        'Character.getNumericValue': () => ({ c: 'parseInt(String.fromCharCode(' + a[0].c + '), 36)', t: 'int' }),
        'Character.toString': () => ({ c: 'String.fromCharCode(' + a[0].c + ')', t: 'string' }),
        'Arrays.toString': () => ({ c: '__L.s(Array.from(' + a[0].c + '), ' + S('list<' + (elemDe(a[0].t) || 'any') + '>') + ')', t: 'string' }),
        'Arrays.sort': () => ({ c: a[0].c + '.sort((x, y) => (x < y ? -1 : x > y ? 1 : 0))', t: 'void' }),
        'Arrays.fill': () => ({ c: a[0].c + '.fill(' + a[1].c + ')', t: 'void' }),
        'Arrays.asList': () => ({ c: (a.length === 1 && /^array</.test(a[0].t) ? 'Array.from(' + a[0].c + ')' : '[' + A() + ']'), t: 'list<' + (a.length === 1 && /^array</.test(a[0].t) ? elemDe(a[0].t) : comun(a.map(x => x.t))) + '>' }),
        'Arrays.copyOf': () => ({ c: '__L.arr(' + S(elemDe(a[0].t) || 'obj') + ', Array.from({ length: ' + a[1].c + ' }, (_, i) => i < ' + a[0].c + '.length ? ' + a[0].c + '[i] : 0))', t: a[0].t }),
        'Arrays.stream': () => ({ c: 'Array.from(' + a[0].c + ')', t: 'list<' + (elemDe(a[0].t) || 'any') + '>' }),
        'Collections.sort': () => ({ c: a[1] ? '__L.m(' + a[0].c + ', "sort", [' + a[1].c + '])' : a[0].c + '.sort((x, y) => (x < y ? -1 : x > y ? 1 : 0))', t: 'void' }),
        'Collectors.toList': () => ({ c: '((__a) => __a.slice())', t: 'col:list' }),
        'Collectors.toSet': () => ({ c: '((__a) => __L.conjunto("hash", __a))', t: 'col:set' }),
        'Collectors.joining': () => ({ c: '((__a) => __a.map(x => __L.s(x)).join(' + (a[0] ? a[0].c : '""') + '))', t: 'col:str' }),
        'IntStream.range': () => ({ c: '((__x, __y) => Array.from({ length: Math.max(0, __y - __x) }, (_, i) => __x + i))(' + A() + ')', t: 'list<int>' }),
        'IntStream.rangeClosed': () => ({ c: '((__x, __y) => Array.from({ length: Math.max(0, __y - __x + 1) }, (_, i) => __x + i))(' + A() + ')', t: 'list<int>' }),
        'IntStream.of': () => ({ c: '[' + A() + ']', t: 'list<int>' }),
        'Stream.of': () => ({ c: '[' + A() + ']', t: 'list<' + comun(a.map(x => x.t)) + '>' }),
        'Collections.reverse': () => ({ c: a[0].c + '.reverse()', t: 'void' }),
        'Collections.shuffle': () => ({ c: a[0].c + '.sort(() => Math.random() - 0.5)', t: 'void' }),
        'Collections.max': () => ({ c: '__L.m(' + a[0].c + ', "max", [])', t: elemDe(a[0].t) || 'any' }),
        'Collections.min': () => ({ c: '__L.m(' + a[0].c + ', "min", [])', t: elemDe(a[0].t) || 'any' }),
        'List.of': () => ({ c: '__L.inmutable([' + A() + '])', t: 'list<' + comun(a.map(x => x.t)) + '>' }),
        'Set.of': () => ({ c: '__L.conjunto("linked", [' + A() + '])', t: 'set<' + comun(a.map(x => x.t)) + '>' }),
        'Map.of': () => {
          const ps = [];
          for (let i = 0; i < a.length; i += 2) ps.push('[' + a[i].c + ', ' + a[i + 1].c + ']');
          return { c: '__L.mapa("linked", [' + ps.join(', ') + '])', t: 'map<' + (a[0] ? a[0].t : 'any') + ',' + (a[1] ? a[1].t : 'any') + '>' };
        },
        'Path.of': () => ({ c: '__L.ruta(' + A() + ')', t: 'string' }),
        'Paths.get': () => ({ c: '__L.ruta(' + A() + ')', t: 'string' }),
        'Files.readString': () => ({ c: '__L.F.leer(' + a[0].c + ')', t: 'string' }),
        'Files.writeString': () => ({ c: '__L.F.escribir(' + a[0].c + ', __L.s(' + a[1].c + '))', t: 'string' }),
        'Files.readAllLines': () => ({ c: '__L.F.lineas(' + a[0].c + ')', t: 'list<string>' }),
        'Files.write': () => ({ c: '__L.F.escribirLineas(' + a[0].c + ', ' + a[1].c + ')', t: 'string' }),
        'Files.exists': () => ({ c: '__L.F.existe(' + a[0].c + ')', t: 'bool' }),
        'Files.notExists': () => ({ c: '!__L.F.existe(' + a[0].c + ')', t: 'bool' }),
        'Files.isDirectory': () => ({ c: '__L.F.esCarpeta(' + a[0].c + ')', t: 'bool' }),
        'Files.isRegularFile': () => ({ c: '__L.F.esArchivo(' + a[0].c + ')', t: 'bool' }),
        'Files.createDirectory': () => ({ c: '__L.F.crearCarpeta(' + a[0].c + ', false)', t: 'string' }),
        'Files.createDirectories': () => ({ c: '__L.F.crearCarpeta(' + a[0].c + ', true)', t: 'string' }),
        'Files.createFile': () => ({ c: '__L.F.crearArchivo(' + a[0].c + ')', t: 'string' }),
        'Files.delete': () => ({ c: '__L.F.borrar(' + a[0].c + ', true)', t: 'void' }),
        'Files.deleteIfExists': () => ({ c: '__L.F.borrar(' + a[0].c + ', false)', t: 'bool' }),
        'Files.list': () => ({ c: '__L.F.lista(' + a[0].c + ')', t: 'list<string>' }),
        'Files.copy': () => ({ c: '__L.F.copiar(' + a[0].c + ', ' + a[1].c + ')', t: 'string' }),
        'Files.move': () => ({ c: '__L.F.mover(' + a[0].c + ', ' + a[1].c + ')', t: 'string' }),
        'Files.size': () => ({ c: '__L.F.tam(' + a[0].c + ')', t: 'long' }),
        'Objects.equals': () => ({ c: '__L.eq(' + A() + ')', t: 'bool' }),
        'Objects.isNull': () => ({ c: '(' + a[0].c + ' == null)', t: 'bool' }),
        'Thread.sleep': () => ({ c: 'undefined', t: 'void' }),
        'System.currentTimeMillis': () => ({ c: 'Date.now()', t: 'long' }),
        'System.nanoTime': () => ({ c: 'Math.round(performance.now() * 1e6)', t: 'long' }),
        'System.exit': () => ({ c: '__L.salir()', t: 'void' })
      };
      if (T[k]) return T[k]();
      if (['Math', 'Integer', 'Double', 'String', 'Arrays', 'Collections', 'List', 'Set', 'Map', 'Character', 'Boolean', 'Long', 'Objects', 'Thread', 'System', 'Collectors', 'IntStream', 'Stream'].indexOf(cn) >= 0) this.err(cn + ' no tiene el método ' + nm + ' (o Cobalto aún no lo conoce)', n.l);
      return null;
    }
    if (L === 'kotlin') {
      const a = args();
      if (k === 'String.format') return { c: '__L.fmt(' + a[0].c + ', [' + a.slice(1).map(x => x.c).join(', ') + '])', t: 'string' };
      if (k === 'Random.nextInt') return { c: a.length === 2 ? '__L.azar(' + a[0].c + ', ' + a[1].c + ' - 1)' : 'Math.floor(Math.random() * ' + a[0].c + ')', t: 'int' };
      if (k === 'Random.nextDouble') return { c: 'Math.random()', t: 'double' };
      if (k === 'Random.nextBoolean') return { c: '(Math.random() < 0.5)', t: 'bool' };
      if (k === 'Integer.parseInt') return { c: '__L.num(' + a[0].c + ', "int")', t: 'int' };
      if (k === 'System.currentTimeMillis') return { c: 'Date.now()', t: 'long' };
      return null;
    }
    if (L === 'swift') {
      const ar = n.args;
      if ((cn === 'Int' || cn === 'Double') && nm === 'random') {
        const r = ar[0] && this.rangoLiteral(ar[0].v);
        if (r && cn === 'Int') return { c: '__L.azar(' + r.a + ', ' + r.b + (r.inc ? '' : ' - 1') + ')', t: 'int' };
        if (r) return { c: '(' + r.a + ' + Math.random() * (' + r.b + ' - ' + r.a + '))', t: 'double' };
        const e = this.ex(ar[0].v);
        return { c: '__L.m(' + e.c + ', "randomElement", [])', t: cn === 'Int' ? 'int' : 'double' };
      }
      if (cn === 'Bool' && nm === 'random') return { c: '(Math.random() < 0.5)', t: 'bool' };
      return null;
    }
    return null;
  };
})();

(() => {
  const G = Lenguajes.Gen.prototype;
  const { elemDe, mapaKV, esOpt, sinOpt, esEntero, esNumT, esPrim, mayor, comun, nomTipo, jsId, EXC, KT_FIRMAS } = Lenguajes.util;
  const normTipo = Lenguajes.normTipo;
  const S = x => JSON.stringify(x);
  const cat = t => {
    t = sinOpt(t || '');
    if (t === 'string' || t === 'char') return 'str';
    if (/^(list|array)</.test(t)) return 'list';
    if (/^map</.test(t)) return 'map';
    if (/^set</.test(t)) return 'set';
    if (/^rango</.test(t)) return 'rango';
    if (t === 'int' || t === 'long' || t === 'double') return 'num';
    return null;
  };
  const recorrer = (nodo, f, raiz) => {
    if (!nodo || typeof nodo !== 'object') return false;
    if (Array.isArray(nodo)) return nodo.some(x => recorrer(x, f, raiz));
    if (nodo !== raiz && nodo.k === 'Lambda') return false;
    if (f(nodo)) return true;
    return Object.keys(nodo).some(k => k !== 'l' && recorrer(nodo[k], f, raiz));
  };
  G.usaNombre = function (cuerpo, nombre) {
    return recorrer(cuerpo, x => x.k === 'Nombre' && x.id === nombre, cuerpo);
  };
  G.maxDolar = function (cuerpo) {
    let m = -1;
    recorrer(cuerpo, x => {
      if (x.k === 'Nombre' && /^\$\d+$/.test(x.id)) m = Math.max(m, +x.id.slice(1));
      return false;
    }, cuerpo);
    return m;
  };
  G.lambda = function (n, hint) {
    const L = this.L;
    hint = hint && typeof hint === 'object' ? hint : {};
    const pts = hint.params || [];
    this.abrir();
    this.enLambda = (this.enLambda || 0) + 1;
    const prevRet = this.retAct;
    this.retAct = undefined;
    const ps = [];
    const pre = [];
    if (n.params === null) {
      if (L === 'kotlin') {
        if (pts.length === 1 || this.usaNombre(n.cuerpo, 'it')) ps.push(this.declarar('it', pts[0] || 'any', { mutable: false, param: true }).js);
      } else {
        const max = this.maxDolar(n.cuerpo);
        for (let i = 0; i <= max; i++) ps.push(this.declarar('$' + i, pts[i] || 'any', { mutable: false, param: true }).js);
      }
    } else {
      n.params.forEach((p, i) => {
        if (p.destructura) {
          const tmp = this.nuevoTmp();
          const ts = this.tiposPartes(pts[i] || 'any', p.destructura.length);
          const ds = p.destructura.map((x, j) => (x === '_' ? '' : this.declarar(x, ts[j] || 'any', { mutable: false }).js));
          pre.push('const [' + ds.join(', ') + '] = __L.partes(' + tmp + ', ' + p.destructura.length + ');');
          ps.push(tmp);
        } else ps.push(p.nombre === '_' ? '__x' + i : this.declarar(p.nombre, pts[i] || 'any', { mutable: L === 'java', param: true }).js);
      });
    }
    const r = this.cuerpoLambda(n.cuerpo, !!n.java, pre);
    this.retAct = prevRet;
    this.enLambda--;
    this.cerrar();
    return { c: '((' + ps.join(', ') + ') => ' + r.c + ')', t: 'fn', ret: r.t };
  };
  G.cuerpoLambda = function (b, java, pre) {
    const L = this.L;
    const stmts = b.stmts;
    const simple = s => s.k === 'ExprSent' && ['Cuando', 'SiExpr', 'Switch', 'Intenta'].indexOf(s.e.k) < 0 && (!java || s.implicita);
    if (!pre.length && stmts.length === 1 && simple(stmts[0])) {
      const e = this.ex(stmts[0].e);
      return { c: /^\{/.test(e.c) ? '(' + e.c + ')' : e.c, t: e.t };
    }
    const lineas = pre.slice();
    let t = 'void';
    stmts.forEach((s, i) => {
      const ultimo = i === stmts.length - 1;
      if (ultimo && s.k === 'ExprSent' && (!java || s.implicita)) {
        if (s.e.k === 'Cuando' && !s.e.ramas.some(r => !r.conds)) {
          lineas.push(this.sent(s));
          return;
        }
        const v = s.e.k === 'SiExpr' && !s.e.b ? null : this.ex(s.e);
        if (!v) {
          lineas.push(this.sent(s));
          return;
        }
        t = v.t;
        lineas.push(this.ln(s.l) + 'return ' + v.c + ';');
      } else if (ultimo && s.k === 'Si' && s.sino && !s.liga && L === 'kotlin') {
        const v = this.ex({ k: 'SiExpr', l: s.l, cond: s.cond, a: s.entonces, b: s.sino });
        t = v.t;
        lineas.push(this.ln(s.l) + 'return ' + v.c + ';');
      } else lineas.push(this.sent(s));
    });
    return { c: '{\n' + lineas.join('\n') + '\n}', t };
  };
  G.esSoloLectura = function (s, init) {
    if (s.tipo) return /^(List|Set|Map|Collection|Iterable)\b/.test(String(s.tipo));
    return !!(init && init.ro);
  };
  G.hintLambda = function (t, nm, previos, nps) {
    const L = this.L;
    const tt = sinOpt(t || '');
    const c = cat(tt);
    const e = c === 'str' ? 'char' : elemDe(tt) || 'any';
    if (c === 'map') {
      const kv = mapaKV(tt);
      const ent = 'entrada<' + kv[0] + ',' + kv[1] + '>';
      if (L === 'java' && nm === 'forEach') return [kv[0], kv[1]];
      if (L === 'java' && nm === 'merge') return [kv[1], kv[1]];
      if (L === 'java' && /^computeIf/.test(nm)) return [kv[0]];
      if (nm === 'filterKeys') return [kv[0]];
      if (nm === 'filterValues' || (L === 'swift' && nm === 'mapValues')) return [kv[1]];
      if (nm === 'getOrPut' || nm === 'getOrElse') return [];
      if (L === 'swift' && /^sorted/.test(nm)) return [ent, ent];
      return nps >= 2 ? [kv[0], kv[1]] : [ent];
    }
    if (nm === 'mapIndexed' || nm === 'forEachIndexed' || nm === 'filterIndexed') return ['int', e];
    if (nm === 'fold') return [previos[0] ? previos[0].t : 'any', e];
    if (nm === 'reduce') return L === 'swift' || (L === 'java' && previos.length) ? [previos[0] ? previos[0].t : e, e] : [e, e];
    if (/^(sorted:by|sort:by|min:by|max:by|sortWith)$/.test(nm) || (L === 'java' && /^(sort|sorted|max|min)$/.test(nm))) return [e, e];
    return [e];
  };
  const TRAIL_SW = { sorted: 'by', sort: 'by', first: 'where', firstIndex: 'where', lastIndex: 'where', last: 'where', contains: 'where', removeAll: 'where', count: 'where', min: 'by', max: 'by', drop: 'while', prefix: 'while' };
  const MUT_SW = ['append', 'insert', 'remove', 'removeAll', 'removeLast', 'removeFirst', 'sort', 'reverse', 'shuffle', 'swapAt', 'removeValue', 'updateValue', 'popLast'];
  const MUT_KT = ['add', 'addAll', 'remove', 'removeAt', 'removeIf', 'removeAll', 'clear', 'set', 'put', 'putAll', 'sort', 'sortBy', 'sortDescending', 'shuffle', 'reverse', 'removeFirst', 'removeLast', 'retainAll', 'getOrPut', 'fill'];
  G.llamadaBuiltin = function (o, t, f, n, envolver) {
    const L = this.L;
    const nm = f.nombre;
    const tt = sinOpt(t);
    if (L === 'kotlin' && ['let', 'also', 'takeIf', 'takeUnless', 'apply', 'run'].indexOf(nm) >= 0) {
      const lam = n.args[0] && n.args[0].v;
      if (!lam || lam.k !== 'Lambda') this.err(nm + ' necesita una lambda entre llaves { }', n.l);
      if (nm === 'apply' || nm === 'run') this.err('Cobalto aún no soporta ' + nm + ' { }. Usa let { } o escribe el código directo', n.l);
      const fn = this.lambda(lam, { params: [tt] });
      if (nm === 'let') return envolver(x => '(' + fn.c + ')(' + x + ')', fn.ret);
      if (nm === 'also') return envolver(x => '((__o) => ((' + fn.c + ')(__o), __o))(' + x + ')', tt);
      return envolver(x => '((__o) => ((' + fn.c + ')(__o) ? ' + (nm === 'takeIf' ? '__o : null' : 'null : __o') + '))(' + x + ')', 'opt<' + tt + '>');
    }
    if (f.obj && f.obj.k === 'Nombre') {
      const base = this.buscar(f.obj.id);
      if (base && L === 'swift' && (base.swiftLet || base.param) && /^(list|map|set)</.test(base.t) && MUT_SW.indexOf(nm) >= 0) this.err('«' + f.obj.id + '» es ' + (base.param ? 'un parámetro' : 'let (constante)') + ': no puedes cambiarla con ' + nm + '. ' + (base.param ? 'Cópiala a una var primero' : 'Declárala con var'), n.l);
      if (base && L === 'kotlin' && base.ro && MUT_KT.indexOf(nm) >= 0) this.err('«' + f.obj.id + '» es de solo lectura y no tiene ' + nm + '. Créala con ' + (/^map</.test(base.t) ? 'mutableMapOf' : /^set</.test(base.t) ? 'mutableSetOf' : 'mutableListOf'), n.l);
    }
    if (L === 'swift' && tt === 'string' && nm === 'write' && n.args.length && n.args[0].etiqueta === 'toFile') {
      const p = this.ex(n.args[0].v);
      return envolver(x => '__L.F.escribir(' + p.c + ', ' + x + ')', 'void');
    }
    if (L === 'swift' && tt === 'FileManager') {
      const et = n.args.map(a => a.etiqueta || '_').join(':');
      const v = i => this.ex(n.args[i].v).c;
      const K = {
        'fileExists:atPath': () => ['__L.F.existe(' + v(0) + ')', 'bool'],
        'createDirectory:atPath:withIntermediateDirectories': () => ['__L.F.crearCarpeta(' + v(0) + ', ' + v(1) + ')', 'void'],
        'createDirectory:atPath:withIntermediateDirectories:attributes': () => ['__L.F.crearCarpeta(' + v(0) + ', ' + v(1) + ')', 'void'],
        'contentsOfDirectory:atPath': () => ['__L.F.lista(' + v(0) + ').map(k => k.split("/").pop())', 'list<string>'],
        'removeItem:atPath': () => ['__L.F.borrar(' + v(0) + ', true)', 'void'],
        'copyItem:atPath:toPath': () => ['__L.F.copiar(' + v(0) + ', ' + v(1) + ')', 'void'],
        'moveItem:atPath:toPath': () => ['__L.F.mover(' + v(0) + ', ' + v(1) + ')', 'void']
      };
      const k = nm + ':' + et;
      if (!K[k]) this.err('FileManager no tiene ' + nm + '(' + et.split(':').map(x => x + ':').join('') + '). Tiene: fileExists(atPath:), createDirectory(atPath:withIntermediateDirectories:), contentsOfDirectory(atPath:), removeItem(atPath:), copyItem(atPath:toPath:), moveItem(atPath:toPath:)', n.l);
      const r = K[k]();
      return envolver(() => r[0], r[1]);
    }
    if ((L === 'java' || L === 'kotlin') && tt === 'File') {
      const T = L === 'java' ? { exists: 'bool', mkdir: 'bool', mkdirs: 'bool', list: 'array<string>', listFiles: 'array<File>', isDirectory: 'bool', isFile: 'bool', delete: 'bool', getName: 'string', getPath: 'string', getParent: 'string', length: 'long', createNewFile: 'bool', renameTo: 'bool', toString: 'string' } : { exists: 'bool', mkdir: 'bool', mkdirs: 'bool', list: 'opt<array<string>>', listFiles: 'opt<array<File>>', delete: 'bool', deleteRecursively: 'bool', length: 'long', createNewFile: 'bool', renameTo: 'bool', readText: 'string', writeText: 'void', appendText: 'void', readLines: 'list<string>', toString: 'string' };
      if (!Object.prototype.hasOwnProperty.call(T, nm)) this.err('File no tiene el método ' + nm + '. Tiene: ' + Object.keys(T).join(', '), n.l);
      const as = n.args.map(a => this.ex(a.v));
      return envolver(x => x + '.' + nm + '(' + as.map(a => (a.t === 'File' ? a.c + '.ruta' : a.c)).join(', ') + ')', T[nm]);
    }
    if (L === 'java' && (tt === 'Scanner' || tt === 'Random' || tt === 'StringBuilder')) {
      const T = {
        Scanner: { nextInt: 'int', nextDouble: 'double', nextLine: 'string', next: 'string', nextBoolean: 'bool', hasNext: 'bool', hasNextLine: 'bool', hasNextInt: 'bool', close: 'void' },
        Random: { nextInt: 'int', nextDouble: 'double', nextBoolean: 'bool' },
        StringBuilder: { append: 'StringBuilder', insert: 'StringBuilder', reverse: 'StringBuilder', deleteCharAt: 'StringBuilder', toString: 'string', length: 'int', charAt: 'char', isEmpty: 'bool', setLength: 'void' }
      }[tt];
      if (!Object.prototype.hasOwnProperty.call(T, nm)) this.err(tt + ' no tiene el método ' + nm + '. Tiene: ' + Object.keys(T).join(', '), n.l);
      const as = n.args.map(a => this.ex(a.v));
      return envolver(x => x + '.' + nm + '(' + as.map(a => a.c).join(', ') + ')', T[nm]);
    }
    let lista = n.args.slice();
    let key = nm;
    if (L === 'swift') key = nm + n.args.map(a => (a.trailing ? TRAIL_SW[nm] || null : a.etiqueta)).filter(Boolean).map(x => ':' + x).join('');
    else if (L === 'kotlin' && KT_FIRMAS[nm] && n.args.some(a => a.etiqueta || (a.trailing && KT_FIRMAS[nm].indexOf('transform') >= 0))) {
      const firma = KT_FIRMAS[nm];
      const arr = [];
      let pos = 0;
      n.args.forEach(a => {
        if (a.etiqueta) {
          const i = firma.indexOf(a.etiqueta);
          if (i < 0) this.err(nm + ' no tiene un parámetro llamado «' + a.etiqueta + '»', n.l);
          arr[i] = a;
        } else if (a.trailing && firma.indexOf('transform') >= 0) arr[firma.indexOf('transform')] = a;
        else {
          while (arr[pos]) pos++;
          arr[pos++] = a;
        }
      });
      lista = Array.from(arr);
    } else if (n.args.some(a => a.etiqueta)) this.err('Cobalto aún no soporta argumentos con nombre en ' + nm, n.l);
    const c = cat(tt);
    const e = c === 'str' ? 'char' : elemDe(tt);
    const kv = c === 'map' ? mapaKV(tt) : null;
    const esperaArg = i => {
      if ((c === 'list' || c === 'set') && e && ['add', 'append', 'contains', 'indexOf', 'insert', 'push', 'lastIndexOf'].indexOf(nm) >= 0 && i === (nm === 'add' && lista.length === 2 ? 1 : 0)) return e;
      if (kv && ['put', 'getOrDefault', 'set', 'containsKey', 'get', 'remove'].indexOf(nm) >= 0) return kv[i] || null;
      if (kv && nm === 'updateValue') return i === 0 ? kv[1] : kv[0];
      return null;
    };
    const gen = [];
    lista.forEach((a, i) => {
      if (!a) {
        gen.push({ c: 'undefined', t: 'void' });
        return;
      }
      if (a.v.k === 'Lambda') {
        const nps = a.v.params ? a.v.params.length : L === 'swift' ? this.maxDolar(a.v.cuerpo) + 1 : 1;
        gen.push(this.lambda(a.v, { params: this.hintLambda(tt, key, gen, nps) }));
        return;
      }
      const esp = esperaArg(i);
      const v = this.ex(a.v, esp);
      if (esp && esPrim(sinOpt(esp)) && v.t !== 'any') this.conv(v, esp, a.v.l || n.l);
      gen.push(this.copiaValor(v, a.v));
    });
    const lam = gen.find(g => g && g.t === 'fn' && g.ret !== undefined);
    let rt = this.retBuiltin(tt, key, gen, lam ? lam.ret : undefined);
    if (L === 'java' && c === 'str' && nm === 'chars') this.err('Cobalto aún no soporta chars(). Usa toCharArray()', n.l);
    if (L === 'java' && /^array</.test(tt) && (nm === 'length' || nm === 'size')) this.err('Los arreglos de Java usan .length sin paréntesis: arreglo.length', n.l);
    if (L === 'java' && /^list</.test(tt) && nm === 'length') this.err('En Java el tamaño de una lista es lista.size()', n.l);
    if (L === 'java' && c === 'str' && nm === 'size') this.err('En Java el largo de un texto es texto.length()', n.l);
    if (L === 'kotlin' && c === 'list' && (nm === 'sum' || nm === 'max' || nm === 'min') && e === 'char') rt = 'char';
    return envolver(x => '__L.m(' + x + ', ' + S(key) + ', [' + gen.map(g => g.c).join(', ') + '])', rt);
  };
  G.refMetodo = function (n) {
    const L = this.L;
    const nm = n.nombre;
    const o = n.obj;
    if (o.k === 'Miembro' && o.obj && o.obj.k === 'Nombre' && o.obj.id === 'System' && (o.nombre === 'out' || o.nombre === 'err')) {
      if (nm === 'println') return { c: '((x) => __L.escribir(__L.s(x) + "\\n"))', t: 'fn' };
      if (nm === 'print') return { c: '((x) => __L.escribir(__L.s(x)))', t: 'fn' };
    }
    if (o.k === 'Nombre' && !this.buscar(o.id)) {
      const cn = o.id;
      const info = this.clases[cn];
      if (info) {
        const f = this.campo(cn, nm);
        if (f && !f.estatico) return { c: '((x) => x.' + jsId(nm) + ')', t: 'fn', ret: f.t };
        const m = this.metodo(cn, nm);
        if (m) {
          const mi = m.lista[0];
          if (mi.estatico) return { c: '((...a) => ' + jsId(m.clase) + '.' + mi.js + '(...a))', t: 'fn', ret: mi.ret };
          return { c: '((x, ...a) => x.' + mi.js + '(...a))', t: 'fn', ret: mi.ret };
        }
        this.err(cn + ' no tiene «' + nm + '»', n.l);
      }
      const T = {
        'Integer::parseInt': ['((s) => __L.num(s, "int"))', 'int'], 'Integer::valueOf': ['((s) => __L.num(String(s), "int"))', 'int'], 'Double::parseDouble': ['((s) => __L.num(s, "double"))', 'double'],
        'Integer::sum': ['((a, b) => a + b)', 'int'], 'Double::sum': ['((a, b) => a + b)', 'double'], 'Integer::max': ['((a, b) => Math.max(a, b))', 'int'], 'Integer::min': ['((a, b) => Math.min(a, b))', 'int'],
        'Math::max': ['((a, b) => Math.max(a, b))', 'any'], 'Math::min': ['((a, b) => Math.min(a, b))', 'any'], 'Math::abs': ['((x) => Math.abs(x))', 'any'], 'Math::sqrt': ['((x) => Math.sqrt(x))', 'double'],
        'Integer::compare': ['((a, b) => a - b)', 'int'], 'String::valueOf': ['((x) => __L.s(x))', 'string'], 'String::length': ['((s) => s.length)', 'int'], 'Integer::toString': ['((x) => String(x))', 'string']
      };
      const k = cn + '::' + nm;
      if (T[k]) return { c: T[k][0], t: 'fn', ret: T[k][1] };
      if (['String', 'Integer', 'Double', 'Character', 'Object', 'Boolean', 'Long', 'Int', 'Char'].indexOf(cn) >= 0) return { c: '((x, ...a) => __L.m(x, ' + S(nm) + ', a))', t: 'fn', ret: cn === 'String' ? (/^(toUpperCase|toLowerCase|trim|uppercase|lowercase|strip)$/.test(nm) ? 'string' : nm === 'length' ? 'int' : 'any') : 'any' };
    }
    const ob = this.ex(o);
    const info = this.clases[sinOpt(ob.t)];
    if (info) {
      const m = this.metodo(sinOpt(ob.t), nm);
      if (m) return { c: '((...a) => (' + ob.c + ').' + m.lista[0].js + '(...a))', t: 'fn', ret: m.lista[0].ret };
    }
    return { c: '((...a) => __L.m(' + ob.c + ', ' + S(nm) + ', a))', t: 'fn' };
  };
  G.builtinGlobal = function (id, n, esperado) {
    if (this.L === 'kotlin') return this.globalKotlin(id, n, esperado);
    if (this.L === 'swift') return this.globalSwift(id, n, esperado);
    return null;
  };
  const MATE = { sqrt: 'double', cbrt: 'double', exp: 'double', ln: 'double', log: 'double', log10: 'double', log2: 'double', sin: 'double', cos: 'double', tan: 'double', asin: 'double', acos: 'double', atan: 'double', atan2: 'double', hypot: 'double', floor: 'double', ceil: 'double', truncate: 'double', pow: 'double' };
  G.mate = function (id, args, l) {
    const L = this.L;
    const c = args.map(a => a.c).join(', ');
    if (id === 'abs') return { c: 'Math.abs(' + c + ')', t: args[0] ? args[0].t : 'int' };
    if (id === 'max' || id === 'min' || id === 'maxOf' || id === 'minOf') {
      if (args.length < 2) this.err(id + ' necesita al menos dos valores', l);
      let ts = args.map(a => a.t);
      if (L === 'swift' && ts.some(x => x === 'double')) ts = args.map(a => (a.t === 'int' && a.lit ? 'double' : a.t));
      if (L !== 'java' && ts.every(x => esNumT(x, L)) && new Set(ts).size > 1) this.err(id + ' necesita valores del mismo tipo. Aquí mezclaste ' + Array.from(new Set(ts.map(x => nomTipo(x, L)))).join(' y '), l);
      return { c: 'Math.' + (id.indexOf('max') === 0 ? 'max' : 'min') + '(' + c + ')', t: ts.every(x => esNumT(x, L)) ? mayor(...ts) : comun(ts) };
    }
    if (id === 'round') return { c: (L === 'kotlin' ? '__L.redondeoPar(' : '__L.redondeo(') + c + ')', t: 'double' };
    if (id === 'ln') return { c: 'Math.log(' + c + ')', t: 'double' };
    if (id === 'truncate') return { c: 'Math.trunc(' + c + ')', t: 'double' };
    if (MATE[id]) return { c: 'Math.' + id + '(' + c + ')', t: 'double' };
    return null;
  };
  G.coleccion = function (tipo, items, et, ro) {
    return { c: (ro ? '__L.inmutable(' : '') + '[' + items.map(x => x.c).join(', ') + ']' + (ro ? ')' : ''), t: tipo + '<' + et + '>', ro };
  };
  G.globalKotlin = function (id, n, esperado) {
    const A = n.args;
    if (id === 'File') {
      const as = A.map(a => this.ex(a.v));
      return { c: 'new __L.Archivo(' + as.map(a => (a.t === 'File' ? a.c + '.ruta' : a.c)).join(', ') + ')', t: 'File' };
    }
    if (n.f && n.f.gen && n.f.gen.length) {
      const g = n.f.gen.map(x => normTipo(x, 'kotlin') || 'any');
      if (/Map/.test(id) || id === 'mapOf' || id === 'emptyMap') esperado = 'map<' + g[0] + ',' + (g[1] || 'any') + '>';
      else if (/Set/.test(id) || id === 'setOf' || id === 'emptySet') esperado = 'set<' + g[0] + '>';
      else if (/^(arrayOf|emptyArray|Array)$/.test(id)) esperado = 'array<' + g[0] + '>';
      else esperado = 'list<' + g[0] + '>';
    }
    const ex = (a, t) => this.ex(a.v, t);
    const exc = (nombre, msg) => '__L.exc(' + S(nombre) + ', ' + msg + ')';
    switch (id) {
      case 'println':
      case 'print': {
        if (A.length > 1) this.err(id + ' recibe un solo valor. Únelos con una plantilla: println("$a $b")', n.l);
        const v = A.length ? this.aTexto(ex(A[0])) : '""';
        return { c: '__L.escribir(' + v + (id === 'println' ? ' + "\\n"' : '') + ')', t: 'void' };
      }
      case 'readLine': return { c: '__L.leer()', t: 'opt<string>' };
      case 'readln': return { c: '(__L.leer() ?? "")', t: 'string' };
      case 'listOf':
      case 'mutableListOf':
      case 'arrayListOf':
      case 'emptyList':
      case 'mutableSetOf':
      case 'setOf':
      case 'hashSetOf':
      case 'sortedSetOf':
      case 'linkedSetOf':
      case 'emptySet':
      case 'listOfNotNull': {
        const conj = /^(mutableSetOf|setOf|hashSetOf|sortedSetOf|linkedSetOf|emptySet)$/.test(id);
        const et0 = elemDe(esperado);
        const items = A.map(a => {
          const v = ex(a, et0);
          if (et0 && esPrim(sinOpt(et0))) this.conv(v, et0, n.l);
          return v;
        });
        let et = et0 || (items.length ? comun(items.map(x => x.t)) : 'any');
        if (!et0 && items.some(x => x.t === 'null')) et = 'opt<' + comun(items.filter(x => x.t !== 'null').map(x => x.t)) + '>';
        if (id === 'listOfNotNull') et = sinOpt(et);
        const ro = id === 'listOf' || id === 'emptyList' || id === 'setOf' || id === 'emptySet' || id === 'listOfNotNull';
        if (conj) return { c: '__L.conjunto(' + S(id === 'hashSetOf' ? 'hash' : id === 'sortedSetOf' ? 'tree' : 'linked') + ', [' + items.map(x => x.c).join(', ') + '])', t: 'set<' + et + '>', ro };
        const r = this.coleccion('list', items, et, ro && id !== 'listOfNotNull');
        if (id === 'listOfNotNull') r.c = r.c + '.filter(x => x != null)';
        r.ro = ro;
        return r;
      }
      case 'arrayOf':
      case 'intArrayOf':
      case 'doubleArrayOf':
      case 'booleanArrayOf':
      case 'charArrayOf':
      case 'longArrayOf':
      case 'emptyArray': {
        const base = { intArrayOf: 'int', doubleArrayOf: 'double', booleanArrayOf: 'bool', charArrayOf: 'char', longArrayOf: 'long' }[id];
        const et0 = base || elemDe(esperado);
        const items = A.map(a => {
          const v = ex(a, et0);
          if (et0 && esPrim(et0)) this.conv(v, et0, n.l);
          return v;
        });
        const et = et0 || (items.length ? comun(items.map(x => x.t)) : 'any');
        return { c: '__L.arr(' + S(base || (et === 'string' ? 'string' : 'obj')) + ', [' + items.map(x => x.c).join(', ') + '])', t: 'array<' + et + '>' };
      }
      case 'IntArray':
      case 'DoubleArray':
      case 'BooleanArray':
      case 'CharArray':
      case 'LongArray':
      case 'Array':
      case 'List':
      case 'MutableList': {
        if (!A.length) this.err(id + ' necesita el tamaño: ' + id + '(5)', n.l);
        const tam = ex(A[0]);
        if (tam.t !== 'int' && tam.t !== 'any') this.err('El tamaño debe ser un Int', n.l);
        const fn = A[1] ? this.lambda(A[1].v, { params: ['int'] }) : null;
        const base = { IntArray: 'int', DoubleArray: 'double', BooleanArray: 'bool', CharArray: 'char', LongArray: 'long' }[id];
        if ((id === 'Array' || id === 'List' || id === 'MutableList') && !fn) this.err(id + '(n) necesita una lambda para llenar cada lugar: ' + id + '(3) { it * 2 }', n.l);
        const et = base || (fn ? fn.ret : 'any') || 'any';
        if (id === 'List' || id === 'MutableList') return { c: 'Array.from({ length: ' + tam.c + ' }, (_, __i) => (' + fn.c + ')(__i))', t: 'list<' + et + '>', ro: id === 'List' };
        return { c: '__L.arreglo(' + S(base === 'char' ? 'obj' : base || 'obj') + ', ' + tam.c + (fn ? ', ' + fn.c : base === 'char' ? ', "\\u0000"' : '') + ')', t: 'array<' + et + '>' };
      }
      case 'mapOf':
      case 'mutableMapOf':
      case 'hashMapOf':
      case 'linkedMapOf':
      case 'sortedMapOf':
      case 'emptyMap': {
        const kv = /^map</.test(esperado || '') ? mapaKV(esperado) : [null, null];
        const pares = A.map(a => {
          if (a.v.k === 'Bin' && a.v.op === 'to') {
            const k = this.ex(a.v.a, kv[0]);
            const v = this.ex(a.v.b, kv[1]);
            if (kv[1] && esPrim(sinOpt(kv[1]))) this.conv(v, kv[1], n.l);
            return { c: '[' + k.c + ', ' + v.c + ']', kt: k.t, vt: v.t };
          }
          const p = this.ex(a.v);
          return { c: '((p) => [p.first, p.second])(' + p.c + ')', kt: 'any', vt: 'any' };
        });
        const kt = kv[0] || (pares.length ? comun(pares.map(p => p.kt)) : 'any');
        const vt = kv[1] || (pares.length ? comun(pares.map(p => p.vt)) : 'any');
        return { c: '__L.mapa(' + S(id === 'hashMapOf' ? 'hash' : id === 'sortedMapOf' ? 'tree' : 'linked') + ', [' + pares.map(p => p.c).join(', ') + '])', t: 'map<' + kt + ',' + vt + '>', ro: id === 'mapOf' || id === 'emptyMap' };
      }
      case 'Pair': {
        if (A.length !== 2) this.err('Pair recibe dos valores', n.l);
        const a = ex(A[0]);
        const b = ex(A[1]);
        return { c: '__L.par(' + a.c + ', ' + b.c + ')', t: 'par<' + a.t + ',' + b.t + '>' };
      }
      case 'Triple': {
        const v = A.map(a => ex(a));
        return { c: '__L.tupla([' + v.map(x => x.c).join(', ') + '], ["first", "second", "third"])', t: 'tupla' };
      }
      case 'repeat': {
        if (A.length !== 2 || A[1].v.k !== 'Lambda') this.err('repeat se usa así: repeat(3) { … }', n.l);
        const veces = ex(A[0]);
        const fn = this.lambda(A[1].v, { params: ['int'] });
        return { c: '((__n, __f) => { for (let __i = 0; __i < __n; __i++) __f(__i); })(' + veces.c + ', ' + fn.c + ')', t: 'void' };
      }
      case 'require':
      case 'check': {
        const cond = this.cond(A[0].v);
        const msg = A[1] ? '(' + this.lambda(A[1].v, {}).c + ')()' : S(id === 'require' ? 'Failed requirement.' : 'Check failed.');
        return { c: '((__c) => { if (!__c) throw ' + exc(id === 'require' ? 'IllegalArgumentException' : 'IllegalStateException', '__L.s(' + msg + ')') + '; })(' + cond.c + ')', t: 'void' };
      }
      case 'error': return { c: '(() => { throw ' + exc('IllegalStateException', '__L.s(' + ex(A[0]).c + ')') + '; })()', t: 'void' };
      case 'TODO': return { c: '(() => { throw ' + exc('NotImplementedError', A.length ? '"An operation is not implemented: " + ' + ex(A[0]).c : '"An operation is not implemented."') + '; })()', t: 'void' };
      case 'run': {
        const fn = this.lambda(A[0].v, {});
        return { c: '(' + fn.c + ')()', t: fn.ret };
      }
      case 'Char': return { c: 'String.fromCharCode(' + ex(A[0]).c + ')', t: 'char' };
      case 'String': return { c: '__L.cadena(' + ex(A[0]).c + ')', t: 'string' };
      case 'buildString':
      case 'with':
      case 'lazy':
        this.err('Cobalto aún no soporta ' + id + '. Escríbelo de otra forma', n.l);
        break;
      default:
    }
    if (EXC.has(id)) return { c: exc(id, A.length ? ex(A[0]).c : 'null'), t: id };
    const m = this.mate(id, A.map(a => ex(a)), n.l);
    if (m) return m;
    return null;
  };
  G.globalSwift = function (id, n, esperado) {
    const A = n.args;
    const ex = (a, t) => this.ex(a.v, t);
    if (id === 'String' && A.length && A[0].etiqueta === 'contentsOfFile') return { c: '__L.F.leer(' + ex(A[0]).c + ')', t: 'string', lanza: true };
    switch (id) {
      case 'print': {
        let sep = '" "';
        let term = '"\\n"';
        const vals = [];
        A.forEach(a => {
          if (a.etiqueta === 'separator') sep = ex(a).c;
          else if (a.etiqueta === 'terminator') term = ex(a).c;
          else if (a.etiqueta) this.err('print no tiene la etiqueta «' + a.etiqueta + ':». Tiene separator: y terminator:', n.l);
          else vals.push(this.aTexto(ex(a)));
        });
        return { c: '__L.escribir([' + vals.join(', ') + '].join(' + sep + ') + ' + term + ')', t: 'void' };
      }
      case 'readLine': return { c: '__L.leer()', t: 'opt<string>' };
      case 'Int':
      case 'Double':
      case 'Float':
      case 'Int64':
      case 'CGFloat': {
        const tipo = id === 'Int' || id === 'Int64' ? 'int' : 'double';
        if (!A.length) return { c: '0', t: tipo };
        if (A[0].etiqueta) this.err(id + '(…) no lleva etiqueta aquí', n.l);
        const a = ex(A[0]);
        if (esOpt(a.t)) this.err('Ese valor es opcional. Desenvuélvelo antes de convertirlo (con ?? o if let)', n.l);
        if (a.t === 'string') return { c: '__L.num(' + a.c + ', ' + S(tipo) + ')', t: 'opt<' + tipo + '>' };
        if (a.t === 'char') this.err('Para convertir una letra en número usa ' + (tipo === 'int' ? 'Int(String(letra)) o letra.wholeNumberValue' : 'Double(String(letra))'), n.l);
        if (a.t === 'bool') this.err('Swift no convierte Bool a número', n.l);
        if (tipo === 'int') return { c: a.t === 'double' || a.t === 'any' ? 'Math.trunc(' + a.c + ')' : a.c, t: 'int' };
        return { c: a.c, t: 'double' };
      }
      case 'String': {
        if (!A.length) return { c: '""', t: 'string' };
        const a0 = A[0];
        if (a0.etiqueta === 'repeating') {
          const v = ex(a0);
          const cnt = A.find(x => x.etiqueta === 'count');
          if (!cnt) this.err('Falta count: String(repeating: "a", count: 3)', n.l);
          return { c: 'String(' + v.c + ').repeat(' + ex(cnt).c + ')', t: 'string' };
        }
        if (a0.etiqueta === 'format') return { c: '__L.fmt(' + ex(a0).c + ', [' + A.slice(1).map(x => ex(x).c).join(', ') + '])', t: 'string' };
        if (a0.etiqueta === 'describing') return { c: this.aTexto(ex(a0)), t: 'string' };
        if (a0.etiqueta) this.err('String(…) no tiene la etiqueta «' + a0.etiqueta + ':»', n.l);
        const a = ex(a0);
        if (esOpt(a.t)) this.err('Ese valor es opcional. Desenvuélvelo antes (o usa String(describing:))', n.l);
        if (/^(list|array)<char>$/.test(a.t)) return { c: '__L.cadena(' + a.c + ')', t: 'string' };
        return { c: this.aTexto(a), t: 'string' };
      }
      case 'Character': {
        const a = ex(A[0], 'char');
        return { c: a.c, t: 'char' };
      }
      case 'Bool': {
        const a = ex(A[0]);
        return a.t === 'string' ? { c: '((s) => (s === "true" ? true : s === "false" ? false : null))(' + a.c + ')', t: 'opt<bool>' } : { c: a.c, t: 'bool' };
      }
      case 'Array':
      case 'Set': {
        if (A.length && A[0].etiqueta === 'repeating') {
          const v = ex(A[0]);
          const cnt = A.find(x => x.etiqueta === 'count');
          if (!cnt) this.err('Falta count: Array(repeating: 0, count: 5)', n.l);
          return { c: 'Array.from({ length: ' + ex(cnt).c + ' }, () => __L.copia(' + v.c + '))', t: 'list<' + v.t + '>' };
        }
        if (!A.length) return { c: id === 'Set' ? '__L.conjunto("linked", [])' : '[]', t: (id === 'Set' ? 'set<' : 'list<') + (elemDe(esperado) || 'any') + '>' };
        const a = ex(A[0]);
        const et = a.t === 'string' ? 'char' : /^map</.test(a.t) ? 'entrada<' + mapaKV(a.t).join(',') + '>' : elemDe(a.t) || 'any';
        if (id === 'Set') return { c: '__L.conjunto("linked", Array.from(__L.iter(' + a.c + ')))', t: 'set<' + et + '>' };
        return { c: 'Array.from(__L.iter(' + a.c + '))', t: 'list<' + et + '>' };
      }
      case 'zip': {
        const a = ex(A[0]);
        const b = ex(A[1]);
        const ea = a.t === 'string' ? 'char' : elemDe(a.t) || 'any';
        const eb = b.t === 'string' ? 'char' : elemDe(b.t) || 'any';
        return { c: '((x, y) => { const a = Array.from(__L.iter(x)), b = Array.from(__L.iter(y)); return a.slice(0, Math.min(a.length, b.length)).map((v, i) => __L.par(v, b[i])); })(' + a.c + ', ' + b.c + ')', t: 'list<par<' + ea + ',' + eb + '>>' };
      }
      case 'stride': {
        const o = {};
        A.forEach(a => { o[a.etiqueta] = ex(a); });
        if (!o.from || !(o.to || o.through) || !o.by) this.err('stride se usa así: stride(from: 0, to: 10, by: 2)', n.l);
        const fin = o.to || o.through;
        const t = [o.from, fin, o.by].some(x => x.t === 'double') ? 'double' : 'int';
        return { c: '__L.stride(' + o.from.c + ', ' + fin.c + ', ' + o.by.c + ', ' + !!o.through + ')', t: 'list<' + t + '>' };
      }
      case 'fatalError': return { c: '(() => { throw __L.fatal(' + (A.length ? ex(A[0]).c : '""') + '); })()', t: 'void' };
      case 'precondition':
      case 'assert': {
        const cond = this.cond(A[0].v);
        const msg = A[1] ? ex(A[1]).c : '""';
        return { c: '((__c, __m) => { if (!__c) throw __L.fatal(' + S(id === 'assert' ? 'Assertion failed' : 'Precondition failed') + ' + (__m ? ": " + __m : "")); })(' + cond.c + ', ' + msg + ')', t: 'void' };
      }
      default:
    }
    const m = this.mate(id, A.map(a => ex(a)), n.l);
    if (m) return m;
    return null;
  };
  const tipoLiteral = n => {
    if (!n) return null;
    if (n.k === 'Nombre') return n.id;
    if (n.k === 'ListLit' && n.items.length === 1) {
      const t = tipoLiteral(n.items[0]);
      return t ? '[' + t + ']' : null;
    }
    if (n.k === 'MapLit' && n.pares.length === 1) {
      const a = tipoLiteral(n.pares[0][0]);
      const b = tipoLiteral(n.pares[0][1]);
      return a && b ? '[' + a + ':' + b + ']' : null;
    }
    return null;
  };
  const llamadaOriginal = G.llamada;
  G.llamada = function (n, esperado) {
    const L = this.L;
    const f = n.f;
    if (L === 'swift' && (f.k === 'ListLit' || f.k === 'MapLit')) {
      const t = tipoLiteral(f);
      if (!t) this.err('Para crear una colección vacía escribe el tipo: [Int]() o [String: Int]()', n.l);
      const nt = normTipo(t, 'swift');
      if (n.args.length) this.err('Las colecciones vacías se crean sin nada entre los paréntesis: ' + t + '()', n.l);
      return { c: /^map</.test(nt) ? '__L.mapa("linked", [])' : '[]', t: nt };
    }
    if (L === 'swift' && f.k === 'Nombre' && this.clases[f.id] && this.clases[f.id].kind === 'enum' && !this.buscar(f.id)) {
      const a = n.args[0];
      if (!a || a.etiqueta !== 'rawValue') this.err('Los enums se crean así: ' + f.id + '(rawValue: valor) o ' + f.id + '.caso', n.l);
      const v = this.ex(a.v);
      return { c: '((v) => ' + jsId(f.id) + '.values().find(c => c.rawValue === v) ?? null)(' + v.c + ')', t: 'opt<' + f.id + '>' };
    }
    return llamadaOriginal.call(this, n, esperado);
  };
  const exOriginal = G.ex;
  G.ex = function (n, esperado) {
    if (n.k === 'Ref' && n.obj) return this.refMetodo(n);
    return exOriginal.call(this, n, esperado);
  };
  Lenguajes.compilar = (src, lang, entradas, op) => {
    try {
      const toks = Lenguajes.lex(String(src || ''), lang);
      const ast = new Lenguajes.Parser(toks, lang).programa();
      const g = new Lenguajes.Gen(ast, lang);
      return { js: g.gen(entradas, op && op.archivos) };
    } catch (e) {
      if (e instanceof Lenguajes.ErrComp) return { error: { tipo: 'Error de compilación', msg: e.message, linea: e.linea || null } };
      return { error: { tipo: 'Error de compilación', msg: 'Cobalto no pudo entender este código: ' + (e && e.message ? e.message : String(e)), linea: null, interno: true } };
    }
  };
})();
