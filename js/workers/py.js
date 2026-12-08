const BASES = [
  'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
  'https://cdn.jsdelivr.net/npm/pyodide@0.26.4/'
];

const PRELUDIO = `
import sys, io, json, codeop, builtins, os

_cob = {'g': None, 'out': '', 'hist': []}

def _cob_ns():
    return {'__name__': '__main__', '__builtins__': builtins}

def _cob_err(e):
    tipo = type(e).__name__
    linea = None
    if isinstance(e, SyntaxError):
        msg = e.msg
        if e.filename == '<cobalto>':
            linea = e.lineno
    else:
        msg = str(e)
        tb = e.__traceback__
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == '<cobalto>':
                linea = tb.tb_lineno
            tb = tb.tb_next
    return {'tipo': tipo, 'msg': msg, 'linea': linea}

def _cob_correr(fn, entradas):
    buf = io.StringIO()
    viejo = (sys.stdout, sys.stderr)
    sys.stdout = buf
    sys.stderr = buf
    cola = [str(x) for x in (entradas or [])]
    def _entrada(p=''):
        buf.write(str(p))
        v = cola.pop(0) if cola else ''
        buf.write(v + chr(10))
        return v
    error = None
    try:
        fn(_entrada)
    except SystemExit:
        pass
    except BaseException as e:
        error = _cob_err(e)
    finally:
        sys.stdout, sys.stderr = viejo
    out = buf.getvalue()
    if len(out) > 20000:
        out = out[:20000] + chr(10) + '... (salida recortada)'
    return out, error

def _cob_eval(tests, g):
    res = []
    for t in tests:
        try:
            res.append(bool(eval(t, g)))
        except BaseException:
            res.append(False)
    return res

def _cob_carpeta(archivos):
    import os, shutil
    base = '/home/pyodide/cob'
    shutil.rmtree(base, ignore_errors=True)
    os.makedirs(base, exist_ok=True)
    os.chdir(base)
    for k, v in (archivos or {}).items():
        if k.endswith('/') or v is None:
            os.makedirs(k, exist_ok=True)
            continue
        d = os.path.dirname(k)
        if d:
            os.makedirs(d, exist_ok=True)
        with open(k, 'w', encoding='utf-8') as f:
            f.write(v)

def _cob_run(js):
    m = json.loads(js)
    code = m.get('code', '')
    _cob_carpeta(m.get('archivos'))
    g = _cob_ns()
    def fn(entrada):
        g['input'] = entrada
        exec(compile(code, '<cobalto>', 'exec'), g)
    out, error = _cob_correr(fn, m.get('entradas'))
    g['__salida'] = out
    g['__src'] = code
    res = _cob_eval(m.get('tests') or [], g)
    return json.dumps({'out': out, 'error': error, 'res': res})

def _cob_reset(js):
    _cob['g'] = _cob_ns()
    _cob['out'] = ''
    _cob['hist'] = []
    return json.dumps({'ok': True})

def _cob_compila(js):
    m = json.loads(js)
    try:
        c = codeop.compile_command(m.get('code', ''), '<cobalto>', 'single')
    except (SyntaxError, OverflowError, ValueError) as e:
        return json.dumps({'error': _cob_err(e)})
    return json.dumps({'mas': c is None})

def _cob_repl(js):
    m = json.loads(js)
    code = m.get('code', '')
    if _cob['g'] is None:
        _cob_reset('{}')
    try:
        c = codeop.compile_command(code, '<cobalto>', 'single')
    except (SyntaxError, OverflowError, ValueError) as e:
        er = _cob_err(e)
        _cob['hist'].append(code)
        _cob['out'] += er['tipo'] + ': ' + er['msg'] + chr(10)
        return json.dumps({'out': '', 'error': er})
    if c is None:
        return json.dumps({'mas': True})
    _cob['hist'].append(code)
    g = _cob['g']
    def fn(entrada):
        g['input'] = entrada
        exec(c, g)
    out, error = _cob_correr(fn, m.get('entradas'))
    _cob['out'] += out
    if error:
        _cob['out'] += error['tipo'] + ': ' + error['msg'] + chr(10)
    return json.dumps({'out': out, 'error': error})

def _cob_check(js):
    m = json.loads(js)
    g = _cob['g'] if _cob['g'] is not None else _cob_ns()
    g['__salida'] = _cob['out']
    g['__hist'] = list(_cob['hist'])
    return json.dumps({'res': _cob_eval(m.get('tests') or [], g)})

def _cob_fs(js):
    m = json.loads(js)
    op = m.get('op')
    nombre = m.get('nombre', '')
    try:
        if op == 'write':
            with open(nombre, 'w', encoding='utf-8') as f:
                f.write(m.get('code', ''))
            return json.dumps({'out': ''})
        if op == 'ls':
            return json.dumps({'out': '  '.join(sorted(x for x in os.listdir('.') if not x.startswith('.')))})
        if op == 'cat':
            with open(nombre, encoding='utf-8') as f:
                return json.dumps({'out': f.read()})
        if op == 'rm':
            os.remove(nombre)
            return json.dumps({'out': ''})
    except BaseException as e:
        return json.dumps({'out': '', 'error': _cob_err(e)})
    return json.dumps({'out': '', 'error': {'tipo': 'Comando', 'msg': 'no reconocido', 'linea': None}})
`;

let py = null;

const listo = (async () => {
  let ultimo = null;
  for (const base of BASES) {
    try {
      importScripts(base + 'pyodide.js');
      py = await loadPyodide({ indexURL: base });
      py.runPython(PRELUDIO);
      return;
    } catch (e) {
      ultimo = e;
    }
  }
  throw ultimo || new Error('Python no disponible');
})();

listo.then(
  () => self.postMessage({ tipo: 'listo' }),
  e => self.postMessage({ tipo: 'fallo', msg: String((e && e.message) || e) })
);

self.onmessage = async ev => {
  const m = ev.data;
  try {
    await listo;
  } catch (e) {
    return;
  }
  try {
    const f = py.globals.get('_cob_' + m.tipo);
    if (!f) throw new Error('Operación desconocida');
    const r = f(JSON.stringify(m));
    if (f.destroy) f.destroy();
    self.postMessage(Object.assign({ id: m.id }, JSON.parse(r)));
  } catch (e) {
    self.postMessage({ id: m.id, out: '', error: { tipo: 'Interno', msg: String((e && e.message) || e), linea: null } });
  }
};
