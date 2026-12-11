const BASES = [
  'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
  'https://cdn.jsdelivr.net/npm/pyodide@0.26.4/'
];

const PRELUDIO = `
import sys, io, json, codeop, builtins, os

_cob = {'g': None, 'out': '', 'hist': []}

import warnings
warnings.filterwarnings('ignore', message='(?s).*Pyarrow will become a required dependency')

def _cob_preparar_extras():
    import asyncio, threading, types
    import concurrent.futures as cf
    from asyncio import events

    class _SelVirtual:
        def __init__(self, loop):
            self.loop = loop
        def select(self, timeout):
            if timeout is None:
                raise RuntimeError('Todas las tareas están esperando algo que nunca llega (bloqueo total).')
            if timeout > 0:
                self.loop._cob_t += timeout
            self.loop._cob_vueltas += 1
            if self.loop._cob_vueltas > 2000000:
                raise RuntimeError('El ciclo de eventos dio demasiadas vueltas (¿un bucle infinito con await?).')
            return []
        def close(self):
            pass

    class _LoopVirtual(asyncio.BaseEventLoop):
        def __init__(self):
            super().__init__()
            self._cob_t = 0.0
            self._cob_vueltas = 0
            self._selector = _SelVirtual(self)
        def time(self):
            return self._cob_t
        def _process_events(self, event_list):
            pass
        def _write_to_self(self):
            pass

    def run(main, *, debug=None, loop_factory=None):
        previo = events._get_running_loop()
        events._set_running_loop(None)
        try:
            with asyncio.Runner(debug=debug, loop_factory=_LoopVirtual) as r:
                return r.run(main)
        finally:
            events._set_running_loop(previo)

    asyncio.run = run
    asyncio._cob_LoopVirtual = _LoopVirtual

    def start(self):
        if not self._initialized:
            raise RuntimeError('thread.__init__() not called')
        if self._started.is_set():
            raise RuntimeError('threads can only be started once')
        self._started.set()
        anterior = threading.current_thread
        threading.current_thread = lambda: self
        try:
            self.run()
        except SystemExit:
            pass
        except BaseException as e:
            threading.excepthook(threading.ExceptHookArgs([type(e), e, e.__traceback__, self]))
        finally:
            threading.current_thread = anterior
            self._is_stopped = True

    threading.Thread.start = start

    class EjecutorSecuencial(cf.Executor):
        def __init__(self, max_workers=None, thread_name_prefix='', initializer=None, initargs=(), **kw):
            self._cerrado = False
            if initializer is not None:
                initializer(*initargs)
        def submit(self, fn, /, *args, **kwargs):
            if self._cerrado:
                raise RuntimeError('cannot schedule new futures after shutdown')
            f = cf.Future()
            try:
                f.set_result(fn(*args, **kwargs))
            except BaseException as e:
                f.set_exception(e)
            return f
        def shutdown(self, wait=True, *, cancel_futures=False):
            self._cerrado = True

    cf.ThreadPoolExecutor = EjecutorSecuencial
    cf.ProcessPoolExecutor = EjecutorSecuencial

_cob_preparar_extras()

def _cob_lanza(f, *a, **k):
    try:
        f(*a, **k)
    except BaseException as e:
        return e
    return None

def _cob_limpiar_logging():
    if 'logging' not in sys.modules:
        return
    import logging
    for lg in [logging.root] + [x for x in logging.Logger.manager.loggerDict.values() if isinstance(x, logging.Logger)]:
        for h in lg.handlers[:]:
            lg.removeHandler(h)
        lg.setLevel(logging.NOTSET)
        lg.disabled = False
        lg.propagate = True
    logging.root.setLevel(logging.WARNING)
    logging.disable(logging.NOTSET)

def _cob_refrescar():
    h = sys.modules.get('hashlib')
    if h is not None and not hasattr(h, 'pbkdf2_hmac'):
        for n in ('hashlib', 'hmac', 'secrets'):
            sys.modules.pop(n, None)

def _cob_limpiar_modulos(base):
    import importlib
    for nombre, m in list(sys.modules.items()):
        f = getattr(m, '__file__', None) or ''
        if f.startswith(base):
            del sys.modules[nombre]
    if base not in sys.path:
        sys.path.insert(0, base)
    importlib.invalidate_caches()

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
    import types
    m = json.loads(js)
    code = m.get('code', '')
    _cob_carpeta(m.get('archivos'))
    _cob_limpiar_modulos(os.getcwd())
    _cob_limpiar_logging()
    mod = types.ModuleType('__main__')
    mod.__dict__['__builtins__'] = builtins
    g = mod.__dict__
    def fn(entrada):
        g['input'] = entrada
        viejo = sys.modules.get('__main__')
        sys.modules['__main__'] = mod
        try:
            exec(compile(code, '<cobalto>', 'exec'), g)
        finally:
            if viejo is not None:
                sys.modules['__main__'] = viejo
    out, error = _cob_correr(fn, m.get('entradas'))
    g['__salida'] = out
    g['__src'] = code
    g['__lanza'] = _cob_lanza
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
  if (m.code && (m.tipo === 'run' || m.tipo === 'repl') && /^\s*(import|from)\s/m.test(m.code)) {
    try {
      await py.loadPackagesFromImports(m.code);
      if (/\bzoneinfo\b/.test(m.code)) await py.loadPackage('tzdata');
      if (/\b(hashlib|hmac|secrets)\b/.test(m.code)) {
        await py.loadPackage('hashlib');
        py.globals.get('_cob_refrescar')();
      }
    } catch (e) {}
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
