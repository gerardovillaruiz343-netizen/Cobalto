function fmtJs(v, prof, dentro) {
  prof = prof || 0;
  if (typeof v === 'string') return dentro ? JSON.stringify(v) : v;
  if (v === null) return 'null';
  if (v === undefined) return 'undefined';
  const t = typeof v;
  if (t === 'number' || t === 'boolean') return String(v);
  if (t === 'bigint') return v + 'n';
  if (t === 'symbol') return v.toString();
  if (t === 'function') return 'ƒ ' + (v.name || 'anónima') + '()';
  if (v instanceof Error) return v.name + ': ' + v.message;
  if (prof > 3) return Array.isArray(v) ? '[…]' : '{…}';
  if (Array.isArray(v)) return '[' + v.map(x => fmtJs(x, prof + 1, true)).join(', ') + ']';
  if (v instanceof Map) return 'Map(' + v.size + ') {' + Array.from(v).map(p => fmtJs(p[0], prof + 1, true) + ' => ' + fmtJs(p[1], prof + 1, true)).join(', ') + '}';
  if (v instanceof Set) return 'Set(' + v.size + ') {' + Array.from(v).map(x => fmtJs(x, prof + 1, true)).join(', ') + '}';
  if (v instanceof Date) return v.toString();
  let ks;
  try { ks = Object.keys(v); } catch (e) { return String(v); }
  if (!ks.length) return '{}';
  return '{ ' + ks.map(k => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ': ' + fmtJs(v[k], prof + 1, true)).join(', ') + ' }';
}

function lineaJs(e, desfase) {
  const m = /<anonymous>:(\d+):(\d+)/.exec((e && e.stack) || '');
  if (!m) return null;
  const n = +m[1] - desfase;
  return n > 0 ? n : null;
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
  const rechazo = ev => {
    const e = ev && ev.reason;
    if (!error) error = { tipo: (e && e.name) || 'Error', msg: (e && e.message) || String(e), linea: lineaJs(e, 2) };
    if (ev && ev.preventDefault) ev.preventDefault();
  };
  const G = typeof self !== 'undefined' ? self : typeof globalThis !== 'undefined' ? globalThis : null;
  if (m.espera && G && G.addEventListener) G.addEventListener('unhandledrejection', rechazo);
  try {
    const cuerpo = m.code + '\n;return function () { var __salida = __logs.join("\\n"); return __tests.map(function (__t) { try { return !!eval(__t); } catch (__e) { return false; } }); };';
    const f = new Function('console', '__tests', '__logs', '__src', cuerpo);
    evaluar = f(consola, m.tests || [], logs, m.code);
  } catch (e) {
    error = { tipo: (e && e.name) || 'Error', msg: (e && e.message) || String(e), linea: lineaJs(e, 2) };
  }
  if (m.espera) await new Promise(r => setTimeout(r, m.espera));
  if (m.espera && G && G.removeEventListener) G.removeEventListener('unhandledrejection', rechazo);
  if (evaluar) {
    try { res = evaluar(); } catch (e) { res = []; }
  }
  enviar({ id: m.id, tipo: 'fin', error, res: res || [], out: logs.join('\n') });
}
