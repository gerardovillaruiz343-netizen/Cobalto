function fmtJs(v, prof, dentro) {
  prof = prof || 0;
  if (typeof v === 'string') return dentro ? JSON.stringify(v) : v;
  if (v === null) return 'null';
  if (v === undefined) return 'undefined';
  const t = typeof v;
  if (t === 'number' || t === 'boolean') return String(v);
  if (t === 'bigint') return v + 'n';
  if (t === 'symbol') return v.toString();
  if (t === 'function') return (/^class\b/.test(Function.prototype.toString.call(v)) ? 'class ' : 'ƒ ') + (v.name || 'anónima') + (/^class\b/.test(Function.prototype.toString.call(v)) ? '' : '()');
  if (v instanceof Error) return v.name + ': ' + v.message;
  if (prof > 3) return Array.isArray(v) ? '[…]' : '{…}';
  if (Array.isArray(v)) return '[' + v.map(x => fmtJs(x, prof + 1, true)).join(', ') + ']';
  if (v instanceof Map) return 'Map(' + v.size + ') {' + Array.from(v).map(p => fmtJs(p[0], prof + 1, true) + ' => ' + fmtJs(p[1], prof + 1, true)).join(', ') + '}';
  if (v instanceof Set) return 'Set(' + v.size + ') {' + Array.from(v).map(x => fmtJs(x, prof + 1, true)).join(', ') + '}';
  if (v instanceof Date) return isNaN(v) ? 'Invalid Date' : v.toString();
  if (typeof Promise !== 'undefined' && v instanceof Promise) return 'Promise { <pendiente> }';
  let ks;
  try { ks = Object.keys(v); } catch (e) { return String(v); }
  const nombre = typeof v.constructor === 'function' && v.constructor.name && v.constructor.name !== 'Object' ? v.constructor.name + ' ' : '';
  if (!ks.length) return nombre + '{}';
  return nombre + '{ ' + ks.map(k => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ': ' + fmtJs(v[k], prof + 1, true)).join(', ') + ' }';
}

function lineaJs(e, desfase) {
  const m = /<anonymous>:(\d+):(\d+)/.exec((e && e.stack) || '');
  if (!m) return null;
  const n = +m[1] - desfase;
  return n > 0 ? n : null;
}

function instalarApiPractica(G) {
  if (!G || (G.fetch && G.fetch.__practica)) return;
  const BASE = 'https://api.cobalto.test';
  const usuarios = [
    { id: 1, nombre: 'Ana', ciudad: 'Monterrey', puntos: 120 },
    { id: 2, nombre: 'Leo', ciudad: 'Guadalajara', puntos: 95 },
    { id: 3, nombre: 'Sofi', ciudad: 'CDMX', puntos: 150 }
  ];
  const productos = [
    { id: 1, nombre: 'Taco', precio: 25, emoji: '🌮' },
    { id: 2, nombre: 'Elote', precio: 30, emoji: '🌽' },
    { id: 3, nombre: 'Horchata', precio: 20, emoji: '🥤' },
    { id: 4, nombre: 'Paleta', precio: 15, emoji: '🍭' }
  ];
  const climas = {
    cdmx: ['CDMX', 22, 'soleado', '☀️'],
    monterrey: ['Monterrey', 31, 'caluroso', '🔥'],
    guadalajara: ['Guadalajara', 25, 'nublado', '⛅'],
    merida: ['Mérida', 33, 'húmedo', '🌴']
  };
  const chistes = [
    '¿Qué le dice un bit a otro? Nos vemos en el bus 🚌',
    '¿Por qué la computadora fue al doctor? Porque tenía un virus 🤒',
    '¿Cuál es el animal más antiguo? La cebra, porque está en blanco y negro 🦓'
  ];
  const mensajes = [];
  let nChiste = 0;
  const llave = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '');
  const responder = (estado, datos) => {
    const cuerpo = JSON.stringify(datos);
    if (typeof G.Response === 'function') return new G.Response(cuerpo, { status: estado, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
    return {
      ok: estado >= 200 && estado < 300,
      status: estado,
      statusText: '',
      headers: { get: k => (/content-type/i.test(k) ? 'application/json; charset=utf-8' : null) },
      json: () => Promise.resolve(JSON.parse(cuerpo)),
      text: () => Promise.resolve(cuerpo)
    };
  };
  const ruta = (metodo, camino, params, cuerpo) => {
    if (camino === '/axo') return [200, { nombre: 'Axo', especie: 'ajolote', edad: 3, color: 'azul', lenguajes: ['HTML', 'CSS', 'JavaScript', 'Python'] }];
    if (camino === '/usuarios') return [200, usuarios];
    const u = /^\/usuarios\/(\d+)$/.exec(camino);
    if (u) {
      const x = usuarios.find(v => v.id === Number(u[1]));
      return x ? [200, x] : [404, { error: 'Usuario no encontrado' }];
    }
    if (camino === '/productos') return [200, productos];
    if (camino === '/clima') {
      const c = climas[llave(params.get('ciudad') || 'cdmx')];
      return c ? [200, { ciudad: c[0], temperatura: c[1], cielo: c[2], emoji: c[3] }] : [404, { error: 'Ciudad no encontrada' }];
    }
    if (camino === '/chiste') return [200, { chiste: chistes[nChiste++ % chistes.length] }];
    if (camino === '/mensajes') {
      if (metodo === 'POST') {
        let d = null;
        try { d = JSON.parse(cuerpo || ''); } catch (e) { d = null; }
        if (!d || typeof d !== 'object' || !d.texto) return [400, { error: 'Falta el texto' }];
        const nuevo = Object.assign({ id: 101 + mensajes.length }, d, { recibido: true });
        mensajes.push(nuevo);
        return [201, nuevo];
      }
      return [200, mensajes];
    }
    return [404, { error: 'No encontrado' }];
  };
  const real = typeof G.fetch === 'function' ? G.fetch.bind(G) : null;
  const practica = function (entrada, op) {
    const url = String(entrada && typeof entrada === 'object' && entrada.url ? entrada.url : entrada);
    if (url.indexOf(BASE) !== 0) return real ? real(entrada, op) : Promise.reject(new TypeError('Failed to fetch'));
    op = op || {};
    const metodo = String(op.method || (entrada && entrada.method) || 'GET').toUpperCase();
    let u;
    try { u = new URL(url); } catch (e) { return Promise.reject(new TypeError('Failed to fetch')); }
    const camino = u.pathname.replace(/\/+$/, '') || '/';
    return new Promise((ok, mal) => {
      setTimeout(() => {
        if (camino === '/sin-internet') {
          mal(new TypeError('Failed to fetch'));
          return;
        }
        const r = ruta(metodo, camino, u.searchParams, typeof op.body === 'string' ? op.body : null);
        ok(responder(r[0], r[1]));
      }, 120);
    });
  };
  practica.__practica = true;
  try { G.fetch = practica; } catch (e) {}
}

function tieneModulos(c) {
  return /^[ \t]*(import\s*[\w${*'"]|export\s)/m.test(String(c || ''));
}

function desmodular(c) {
  const exp = [];
  const lista = s => s.split(',').map(x => x.trim()).filter(Boolean);
  const llaves = s => lista(s).map(x => x.replace(/^([\w$]+)\s+as\s+([\w$]+)$/, '$1: $2')).join(', ');
  const nl = m => '\n'.repeat((m.match(/\n/g) || []).length);
  const cita = f => JSON.stringify(f);
  let s = String(c);
  s = s.replace(/^([ \t]*)import\s+([\w$]+)\s*,\s*\{([^}]*)\}\s*from\s*(['"])([^'"\n]+)\4[ \t]*;?/gm, (m, a, d, l, q, f) => a + 'const ' + d + ' = __def(' + cita(f) + '); const { ' + llaves(l) + ' } = __mod(' + cita(f) + ');' + nl(m));
  s = s.replace(/^([ \t]*)import\s*\{([^}]*)\}\s*from\s*(['"])([^'"\n]+)\3[ \t]*;?/gm, (m, a, l, q, f) => a + 'const { ' + llaves(l) + ' } = __mod(' + cita(f) + ');' + nl(m));
  s = s.replace(/^([ \t]*)import\s*\*\s*as\s+([\w$]+)\s+from\s*(['"])([^'"\n]+)\3[ \t]*;?/gm, (m, a, n, q, f) => a + 'const ' + n + ' = __mod(' + cita(f) + ');');
  s = s.replace(/^([ \t]*)import\s+([\w$]+)\s+from\s*(['"])([^'"\n]+)\3[ \t]*;?/gm, (m, a, n, q, f) => a + 'const ' + n + ' = __def(' + cita(f) + ');');
  s = s.replace(/^([ \t]*)import\s*(['"])([^'"\n]+)\2[ \t]*;?/gm, (m, a, q, f) => a + '__mod(' + cita(f) + ');');
  s = s.replace(/^([ \t]*)export\s+default\s+((?:async\s+)?function\b\s*\*?\s*([\w$]+)|class\s+([\w$]+))/gm, (m, a, d, fn, cl) => {
    exp.push(['default', fn || cl]);
    return a + d;
  });
  s = s.replace(/^([ \t]*)export\s+default\s+/gm, (m, a) => a + '__modulo.exports.default = ');
  s = s.replace(/^([ \t]*)export\s+((?:async\s+)?function\b\s*\*?\s*([\w$]+)|class\s+([\w$]+))/gm, (m, a, d, fn, cl) => {
    exp.push([fn || cl, fn || cl]);
    return a + d;
  });
  s = s.replace(/^([ \t]*)export\s+(const|let|var)\s+([\w$]+)/gm, (m, a, k, n) => {
    exp.push([n, n]);
    return a + k + ' ' + n;
  });
  s = s.replace(/^([ \t]*)export\s*\{([^}]*)\}[ \t]*;?/gm, (m, a, l) => {
    lista(l).forEach(x => {
      const p = x.split(/\s+as\s+/);
      exp.push([(p[1] || p[0]).trim(), p[0].trim()]);
    });
    return a + nl(m);
  });
  if (exp.length) s += '\n;' + exp.map(p => '__modulo.exports[' + cita(p[0]) + '] = ' + p[1] + ';').join(' ');
  return s;
}

function crearNodo(m, salida) {
  const casa = '/home/axo/proyecto';
  const archivos = {};
  const carpetas = new Set(['']);
  const unirR = t => {
    const pila = [];
    String(t).split('/').forEach(x => {
      if (x === '..') pila.pop();
      else if (x && x !== '.') pila.push(x);
    });
    return pila.join('/');
  };
  const ruta = p => unirR(String(p).replace(/^\/home\/axo\/proyecto\/?/, ''));
  const padreR = k => k.split('/').slice(0, -1).join('/');
  const mkdirs = k => {
    let a = '';
    k.split('/').filter(Boolean).forEach(x => {
      a = a ? a + '/' + x : x;
      carpetas.add(a);
    });
  };
  Object.keys(m.archivos || {}).forEach(k => {
    const r = ruta(k);
    if (/\/$/.test(k) || m.archivos[k] === null) mkdirs(r);
    else {
      mkdirs(padreR(r));
      archivos[r] = m.archivos[k];
    }
  });
  const tiene = k => Object.prototype.hasOwnProperty.call(archivos, k);
  const hijosR = r => {
    const pre = r ? r + '/' : '';
    const n = new Set();
    Object.keys(archivos).forEach(k => {
      if (k.startsWith(pre) && k.slice(pre.length).indexOf('/') < 0) n.add(k.slice(pre.length));
    });
    carpetas.forEach(k => {
      if (k && k.startsWith(pre) && k.slice(pre.length).indexOf('/') < 0) n.add(k.slice(pre.length));
    });
    return Array.from(n).sort();
  };
  const errFs = (codigo, msg, p, op) => {
    const e = new Error(codigo + ': ' + msg + ', ' + op + " '" + p + "'");
    e.code = codigo;
    e.syscall = op;
    e.path = String(p);
    return e;
  };
  const sinArchivo = (p, op) => {
    const e = new Error('ENOENT: no such file or directory, ' + op + " '" + p + "'");
    e.code = 'ENOENT';
    e.syscall = op;
    e.path = String(p);
    return e;
  };
  const leer = p => {
    const k = ruta(p);
    if (carpetas.has(k)) throw errFs('EISDIR', 'illegal operation on a directory', p, 'read');
    if (!tiene(k)) throw sinArchivo(p, 'open');
    return archivos[k];
  };
  const escribir = (p, d) => {
    const k = ruta(p);
    if (!carpetas.has(padreR(k))) throw sinArchivo(p, 'open');
    if (carpetas.has(k)) throw errFs('EISDIR', 'illegal operation on a directory', p, 'open');
    archivos[k] = typeof d === 'string' ? d : String(d);
  };
  const tarde = f => new Promise((ok, mal) => setTimeout(() => {
    try { ok(f()); } catch (e) { mal(e); }
  }, 15));
  const fs = {
    readFileSync: p => leer(p),
    writeFileSync: (p, d) => escribir(p, d),
    appendFileSync: (p, d) => {
      const k = ruta(p);
      if (!carpetas.has(padreR(k))) throw sinArchivo(p, 'open');
      archivos[k] = (tiene(k) ? archivos[k] : '') + String(d);
    },
    existsSync: p => tiene(ruta(p)) || carpetas.has(ruta(p)),
    readdirSync: p => {
      const k = ruta(p === undefined ? '.' : p);
      if (!carpetas.has(k)) throw tiene(k) ? errFs('ENOTDIR', 'not a directory', p, 'scandir') : sinArchivo(p, 'scandir');
      return hijosR(k);
    },
    unlinkSync: p => {
      leer(p);
      delete archivos[ruta(p)];
    },
    mkdirSync: (p, op) => {
      const k = ruta(p);
      const rec = op && op.recursive;
      if (carpetas.has(k) || tiene(k)) {
        if (rec) return undefined;
        throw errFs('EEXIST', 'file already exists', p, 'mkdir');
      }
      if (!rec && !carpetas.has(padreR(k))) throw sinArchivo(p, 'mkdir');
      mkdirs(k);
      return rec ? String(p) : undefined;
    },
    rmSync: (p, op) => {
      const k = ruta(p);
      if (tiene(k)) {
        delete archivos[k];
        return;
      }
      if (carpetas.has(k)) {
        if (hijosR(k).length && !(op && op.recursive)) throw errFs('ENOTEMPTY', 'directory not empty', p, 'rmdir');
        Object.keys(archivos).forEach(x => { if (x.startsWith(k + '/')) delete archivos[x]; });
        Array.from(carpetas).forEach(x => { if (x === k || x.startsWith(k + '/')) carpetas.delete(x); });
        return;
      }
      if (!(op && op.force)) throw sinArchivo(p, 'rm');
    },
    renameSync: (a, b) => {
      const v = leer(a);
      escribir(b, v);
      delete archivos[ruta(a)];
    },
    copyFileSync: (a, b) => escribir(b, leer(a)),
    statSync: p => {
      const k = ruta(p);
      if (carpetas.has(k)) return { size: 4096, isFile: () => false, isDirectory: () => true };
      const v = leer(p);
      return { size: v.length, isFile: () => true, isDirectory: () => false };
    },
    readFile: (p, a, b) => {
      const cb = typeof a === 'function' ? a : b;
      tarde(() => leer(p)).then(v => cb && cb(null, v), e => cb && cb(e));
    },
    writeFile: (p, d, a, b) => {
      const cb = typeof a === 'function' ? a : b;
      tarde(() => escribir(p, d)).then(() => cb && cb(null), e => cb && cb(e));
    }
  };
  fs.promises = {
    readFile: p => tarde(() => leer(p)),
    writeFile: (p, d) => tarde(() => escribir(p, d)),
    appendFile: (p, d) => tarde(() => fs.appendFileSync(p, d)),
    readdir: p => tarde(() => fs.readdirSync(p)),
    mkdir: (p, op) => tarde(() => fs.mkdirSync(p, op)),
    rm: (p, op) => tarde(() => fs.rmSync(p, op)),
    rename: (a, b) => tarde(() => fs.renameSync(a, b)),
    unlink: p => tarde(() => fs.unlinkSync(p))
  };
  const unir = t => {
    const pila = [];
    t.split('/').forEach(x => {
      if (x === '..') pila.pop();
      else if (x && x !== '.') pila.push(x);
    });
    return pila.join('/');
  };
  const path = {
    sep: '/',
    delimiter: ':',
    join: (...p) => {
      const t = p.map(String).join('/');
      const r = unir(t);
      return t.charAt(0) === '/' ? '/' + r : r || '.';
    },
    resolve: (...p) => {
      let b = casa;
      p.map(String).forEach(x => { b = x.charAt(0) === '/' ? x : b + '/' + x; });
      return '/' + unir(b);
    },
    basename: (p, ext) => {
      let b = String(p).split('/').filter(Boolean).pop() || '';
      if (ext && b.slice(-ext.length) === ext) b = b.slice(0, -ext.length);
      return b;
    },
    extname: p => {
      const b = String(p).split('/').pop();
      const i = b.lastIndexOf('.');
      return i > 0 ? b.slice(i) : '';
    },
    dirname: p => {
      const s = String(p).split('/');
      s.pop();
      return s.join('/') || (String(p).charAt(0) === '/' ? '/' : '.');
    }
  };
  const os = {
    EOL: '\n',
    platform: () => 'linux',
    type: () => 'Linux',
    arch: () => 'x64',
    release: () => '6.8.0-cobalto',
    hostname: () => 'cobalto',
    homedir: () => '/home/axo',
    tmpdir: () => '/tmp',
    uptime: () => 7200,
    totalmem: () => 8589934592,
    freemem: () => 4294967296,
    cpus: () => Array.from({ length: 8 }, () => ({ model: 'Cobalto Turbo 3000', speed: 2400 })),
    userInfo: () => ({ username: 'axo', homedir: '/home/axo', shell: '/bin/bash' })
  };
  const inicio = Date.now();
  const process = {
    argv: ['/usr/bin/node', casa + '/' + String(m.archivo || 'app.js').replace(/^\.\//, '')].concat(m.argv || []),
    env: { USER: 'axo', HOME: '/home/axo', LANG: 'es_MX.UTF-8', NODE_ENV: 'development' },
    platform: 'linux',
    arch: 'x64',
    pid: 4242,
    version: 'v22.11.0',
    versions: { node: '22.11.0', v8: '12.4.254.21' },
    exitCode: 0,
    cwd: () => casa,
    uptime: () => (Date.now() - inicio) / 1000,
    memoryUsage: () => ({ rss: 41943040, heapTotal: 8388608, heapUsed: 5242880, external: 1048576 }),
    exit: c => { throw { __salir: true, codigo: c || 0 }; },
    nextTick: (f, ...a) => { Promise.resolve().then(() => f(...a)); },
    stdout: { write: s => { salida('log', [String(s).replace(/\n$/, '')]); return true; } },
    stderr: { write: s => { salida('error', [String(s).replace(/\n$/, '')]); return true; } }
  };
  process.on = () => process;
  const respuestas = [];
  const peticiones = m.peticiones && m.peticiones.length ? m.peticiones : [{ method: 'GET', url: '/' }];
  const http = {
    STATUS_CODES: { 200: 'OK', 201: 'Created', 301: 'Moved Permanently', 400: 'Bad Request', 404: 'Not Found', 500: 'Internal Server Error' },
    respuestas,
    createServer: manejador => {
      const srv = { puerto: null };
      const visitar = p => {
        const req = { method: String(p.method || 'GET').toUpperCase(), url: p.url || '/', headers: Object.assign({ host: 'localhost:' + srv.puerto, 'user-agent': 'Navegador de práctica' }, p.headers || {}) };
        const oyentes = {};
        const cuerpoReq = p.body == null ? '' : typeof p.body === 'string' ? p.body : JSON.stringify(p.body);
        req.on = (ev, f) => {
          (oyentes[ev] = oyentes[ev] || []).push(f);
          if (ev === 'end' && !req.__prog) {
            req.__prog = true;
            setTimeout(() => {
              if (cuerpoReq) (oyentes.data || []).forEach(g => g(cuerpoReq));
              (oyentes.end || []).forEach(g => g());
            }, 5);
          }
          return req;
        };
        const cab = {};
        let cuerpo = '';
        let fin = false;
        const res = {
          statusCode: 200,
          setHeader: (k, v) => { cab[String(k).toLowerCase()] = v; return res; },
          getHeader: k => cab[String(k).toLowerCase()],
          writeHead: (c, h) => {
            res.statusCode = c;
            if (h && typeof h === 'object') Object.keys(h).forEach(k => { cab[k.toLowerCase()] = h[k]; });
            return res;
          },
          write: d => { cuerpo += String(d); return true; },
          end: d => {
            if (fin) return res;
            fin = true;
            if (d != null) cuerpo += String(d);
            respuestas.push({ metodo: req.method, url: req.url, estado: res.statusCode, cabeceras: cab, cuerpo });
            salida('log', ['🌐 [navegador] ' + req.method + ' ' + req.url + ' → ' + res.statusCode + ': ' + cuerpo]);
            return res;
          }
        };
        try { manejador(req, res); } catch (e) { salida('error', [e]); }
      };
      srv.listen = (puerto, ...resto) => {
        srv.puerto = puerto || 3000;
        const cb = resto.filter(x => typeof x === 'function')[0];
        setTimeout(() => {
          if (cb) {
            try { cb(); } catch (e) { salida('error', [e]); }
          }
          peticiones.forEach((p, i) => setTimeout(() => visitar(p), 80 * (i + 1)));
        }, 10);
        return srv;
      };
      srv.on = () => srv;
      srv.close = cb => { if (cb) cb(); return srv; };
      srv.address = () => ({ port: srv.puerto, address: '::' });
      return srv;
    }
  };
  return { casa, archivos, carpetas, process, nativos: { fs, 'fs/promises': fs.promises, path, os, http } };
}

function crearModulos(m, consola, nodo) {
  const fuentes = {};
  const cache = {};
  const clave = s => String(s).replace(/^node:/, '').replace(/^(\.\/)+/, '').replace(/^\/home\/axo\/proyecto\//, '').replace(/\.(m?js|cjs)$/, '');
  const poner = (k, v) => { fuentes[clave(k)] = String(v); };
  Object.keys(m.modulos || {}).forEach(k => poner(k, m.modulos[k]));
  if (nodo) Object.keys(nodo.archivos).forEach(k => { if (/\.(m?js|cjs)$/.test(k) && !(clave(k) in fuentes)) poner(k, nodo.archivos[k]); });
  if (m.entrada && m.archivo) poner(m.archivo, m.code);
  const principal = { exports: {} };
  const mod = spec => {
    const k = clave(spec);
    if (cache[k]) return cache[k].exports;
    if (nodo && /\.json$/.test(k) && Object.prototype.hasOwnProperty.call(nodo.archivos, k)) return JSON.parse(nodo.archivos[k]);
    if (Object.prototype.hasOwnProperty.call(fuentes, k)) {
      const modulo = { exports: {} };
      cache[k] = modulo;
      const cod = tieneModulos(fuentes[k]) ? desmodular(fuentes[k]) : fuentes[k];
      const nombres = ['console', '__mod', '__def', '__modulo'].concat(nodo ? ['require', 'module', 'exports', 'process', '__dirname', '__filename'] : []);
      const valores = [consola, mod, def, modulo].concat(nodo ? [mod, modulo, modulo.exports, nodo.process, nodo.casa, nodo.casa + '/' + k + '.js'] : []);
      new Function(...nombres, cod)(...valores);
      return modulo.exports;
    }
    if (nodo && Object.prototype.hasOwnProperty.call(nodo.nativos, k)) return nodo.nativos[k];
    if (typeof __FB !== 'undefined') {
      const fb = __FB.modulo(spec);
      if (fb) return fb;
    }
    const e = new Error(nodo ? "Cannot find module '" + spec + "'" : 'No se encontró el módulo "' + spec + '"');
    e.code = 'MODULE_NOT_FOUND';
    throw e;
  };
  const def = spec => {
    const e = mod(spec);
    return e && e.default !== undefined ? e.default : e;
  };
  return { mod, def, principal };
}

async function ejecutarJs(m, enviar) {
  const logs = [];
  const salida = (nivel, args) => {
    const s = args.map(a => fmtJs(a)).join(' ');
    logs.push(s);
    enviar({ id: m.id, tipo: 'log', nivel, s });
  };
  const consola = {
    log: (...a) => salida('log', a),
    info: (...a) => salida('log', a),
    debug: (...a) => salida('log', a),
    warn: (...a) => salida('warn', a),
    error: (...a) => salida('error', a),
    table: (...a) => salida('log', a),
    clear: () => {}
  };
  let error = null;
  let res = [];
  let evaluar = null;
  if (typeof __FB !== 'undefined') __FB.reset(m.fb || null, consola);
  let nodo = null;
  const rechazo = ev => {
    const e = ev && ev.reason;
    if (e && e.__salir) {
      if (ev.preventDefault) ev.preventDefault();
      return;
    }
    if (!error) error = { tipo: (e && e.name) || 'Error', msg: (e && e.message) || String(e), linea: lineaJs(e, 2) };
    if (ev && ev.preventDefault) ev.preventDefault();
  };
  const G = typeof self !== 'undefined' ? self : typeof globalThis !== 'undefined' ? globalThis : null;
  if (m.espera && G && G.addEventListener) G.addEventListener('unhandledrejection', rechazo);
  try {
    nodo = m.node ? crearNodo(m, salida) : null;
    const mods = crearModulos(m, consola, nodo);
    let codigo = m.entrada ? String((m.modulos || {})[m.entrada] || '') : String(m.code);
    if (tieneModulos(codigo)) codigo = desmodular(codigo);
    const cuerpo = codigo + '\n;return function () { var __salida = __logs.join("\\n"); return __tests.map(function (__t) { try { return !!eval(__t); } catch (__e) { return false; } }); };';
    const nombres = ['console', '__tests', '__logs', '__src', '__mod', '__def', '__modulo'].concat(nodo ? ['require', 'module', 'exports', 'process', '__dirname', '__filename'] : []);
    const valores = [consola, m.tests || [], logs, m.src != null ? m.src : m.code, mods.mod, mods.def, mods.principal].concat(nodo ? [mods.mod, mods.principal, mods.principal.exports, nodo.process, nodo.casa, nodo.casa + '/' + String(m.archivo || 'app.js').replace(/^\.\//, '')] : []);
    let fn;
    try {
      fn = new Function(...nombres, cuerpo);
    } catch (e) {
      if (!(e instanceof SyntaxError && /\bawait\b/.test(codigo))) throw e;
      fn = new Function(...nombres, '(async () => {\n' + codigo + '\n})();\n;return function () { var __salida = __logs.join("\\n"); return __tests.map(function (__t) { try { return !!eval(__t); } catch (__e) { return false; } }); };');
    }
    evaluar = fn(...valores);
  } catch (e) {
    if (m.lang && typeof __L !== 'undefined') {
      if (!(e && e.__salir)) {
        const r = __L.reporte(e);
        error = { tipo: r.tipo, msg: r.msg, texto: r.texto, linea: r.linea };
      }
    } else if (!(e && e.__salir)) error = { tipo: (e && e.name) || 'Error', msg: (e && e.message) || String(e), linea: lineaJs(e, 2) };
  }
  if (m.espera) await new Promise(r => setTimeout(r, m.espera));
  if (m.espera && G && G.removeEventListener) G.removeEventListener('unhandledrejection', rechazo);
  if (evaluar) {
    try { res = evaluar(); } catch (e) { res = []; }
  }
  enviar({ id: m.id, tipo: 'fin', error, res: res || [], out: logs.join('\n'), archivos: nodo ? nodo.archivos : undefined });
}
