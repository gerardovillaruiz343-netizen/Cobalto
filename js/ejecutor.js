const PISTAS_ERROR = {
  SyntaxError: 'Error de sintaxis: revisa paréntesis, comillas, dos puntos o llaves que falten o sobren.',
  IndentationError: 'La sangría no es correcta: usa 4 espacios dentro de cada bloque (después de los dos puntos).',
  TabError: 'Mezclaste tabulaciones y espacios en la sangría. Usa solo espacios.',
  NameError: 'Usaste un nombre que no existe. ¿Está bien escrito? ¿Lo creaste antes de usarlo?',
  ReferenceError: 'Usaste un nombre que no existe. ¿Está bien escrito? ¿Lo declaraste antes de usarlo?',
  TypeError: 'Operación con un tipo incorrecto: por ejemplo, sumar texto con número o llamar algo que no es función.',
  ZeroDivisionError: 'No se puede dividir entre cero.',
  IndexError: 'Ese índice no existe. Recuerda que el primero es 0.',
  KeyError: 'Esa clave no existe en el diccionario.',
  ValueError: 'Ese valor no sirve para esa operación, como int("hola").',
  AttributeError: 'Ese valor no tiene ese método o propiedad. Revisa cómo lo escribiste.',
  RangeError: 'Un valor quedó fuera del rango permitido.',
  Tiempo: 'Revisa que cada bucle tenga una condición que en algún momento sea falsa.'
};

function formatoError(er) {
  if (!er) return '';
  return (er.linea ? 'Línea ' + er.linea + ' → ' : '') + er.tipo + ': ' + er.msg;
}

function pistaError(er) {
  return er ? PISTAS_ERROR[er.tipo] || '' : '';
}

const Py = {
  w: null,
  listo: false,
  fallo: null,
  n: 0,
  esperas: new Map(),
  cola: [],
  oyentes: new Set(),
  estado() {
    return this.listo ? 'listo' : this.fallo ? 'fallo' : this.w ? 'cargando' : 'apagado';
  },
  avisar() {
    const e = this.estado();
    this.oyentes.forEach(f => {
      try { f(e); } catch (x) {}
    });
  },
  iniciar() {
    if (this.w) return;
    this.fallo = null;
    try {
      this.w = new Worker('js/workers/py.js');
    } catch (e) {
      this.w = null;
      this.fallo = 'Este navegador no pudo iniciar Python.';
      this.avisar();
      return;
    }
    this.w.onmessage = ev => this.recibir(ev.data);
    this.w.onerror = ev => {
      if (ev && ev.preventDefault) ev.preventDefault();
      this.caer('No se pudo cargar Python. Revisa tu conexión a internet e inténtalo de nuevo.');
    };
    this.avisar();
  },
  recibir(m) {
    if (m.tipo === 'listo') {
      this.listo = true;
      this.avisar();
      this.cola.splice(0).forEach(x => this.despachar(x));
      return;
    }
    if (m.tipo === 'fallo') {
      this.caer('No se pudo cargar Python. Revisa tu conexión a internet e inténtalo de nuevo.');
      return;
    }
    const e = this.esperas.get(m.id);
    if (!e) return;
    clearTimeout(e.timer);
    this.esperas.delete(m.id);
    e.res(m);
  },
  despachar(x) {
    x.timer = setTimeout(() => {
      if (!this.esperas.has(x.id)) return;
      this.esperas.delete(x.id);
      x.res({ id: x.id, out: '', tiempo: true, error: { tipo: 'Tiempo', msg: 'Tu código tardó demasiado. ¿Hay un bucle infinito? Python se reinició.', linea: null } });
      this.reiniciar();
    }, x.limite);
    this.esperas.set(x.id, x);
    this.w.postMessage(x.msg);
  },
  pedir(msg, limite) {
    return new Promise(res => {
      this.iniciar();
      if (!this.w) {
        res({ out: '', error: { tipo: 'Python', msg: this.fallo || 'Python no disponible', linea: null }, res: [] });
        return;
      }
      const id = ++this.n;
      const x = { id, msg: Object.assign({}, msg, { id }), res, limite: limite || 7000 };
      if (this.listo) this.despachar(x);
      else this.cola.push(x);
    });
  },
  caer(motivo) {
    this.fallo = motivo;
    const err = { out: '', res: [], error: { tipo: 'Python', msg: motivo, linea: null } };
    this.cola.splice(0).forEach(x => x.res(err));
    this.esperas.forEach(x => {
      clearTimeout(x.timer);
      x.res(err);
    });
    this.esperas.clear();
    if (this.w) {
      try { this.w.terminate(); } catch (e) {}
    }
    this.w = null;
    this.listo = false;
    this.avisar();
  },
  reiniciar() {
    const pend = Array.from(this.esperas.values());
    this.esperas.clear();
    pend.forEach(x => {
      clearTimeout(x.timer);
      x.res({ out: '', res: [], error: { tipo: 'Tiempo', msg: 'Python se reinició.', linea: null } });
    });
    if (this.w) {
      try { this.w.terminate(); } catch (e) {}
    }
    this.w = null;
    this.listo = false;
    this.iniciar();
  },
  run(code, tests, entradas) {
    return this.pedir({ tipo: 'run', code, tests: tests || [], entradas: entradas || [] });
  },
  repl(code, entradas) {
    return this.pedir({ tipo: 'repl', code, entradas: entradas || [] });
  },
  compila(code) {
    return this.pedir({ tipo: 'compila', code });
  },
  reset() {
    return this.pedir({ tipo: 'reset' });
  },
  check(tests) {
    return this.pedir({ tipo: 'check', tests: tests || [] });
  },
  fs(op, extra) {
    return this.pedir(Object.assign({ tipo: 'fs', op }, extra || {}));
  }
};

const JsRun = {
  w: null,
  n: 0,
  esperas: new Map(),
  sinWorker: false,
  vivo: false,
  iniciar() {
    if (this.w || this.sinWorker) return;
    try {
      this.w = new Worker('js/workers/js.js');
      this.w.onmessage = ev => this.recibir(ev.data);
      this.w.onerror = ev => {
        if (ev && ev.preventDefault) ev.preventDefault();
        if (!this.vivo) {
          this.sinWorker = true;
          this.rescatar();
        }
      };
    } catch (e) {
      this.w = null;
      this.sinWorker = true;
    }
  },
  recibir(m) {
    this.vivo = true;
    const e = this.esperas.get(m.id);
    if (!e) return;
    if (m.tipo === 'log') {
      if (e.alLog) e.alLog(m);
      return;
    }
    clearTimeout(e.timer);
    this.esperas.delete(m.id);
    e.res(m);
  },
  local(e) {
    ejecutarJs(e.msg, m => {
      if (m.tipo === 'log') {
        if (e.alLog) e.alLog(m);
      } else e.res(m);
    });
  },
  rescatar() {
    const pend = Array.from(this.esperas.values());
    this.esperas.clear();
    if (this.w) {
      try { this.w.terminate(); } catch (x) {}
    }
    this.w = null;
    pend.forEach(e => {
      clearTimeout(e.timer);
      this.local(e);
    });
  },
  correr(code, tests, op) {
    op = op || {};
    const t2 = (tests || []).map(t => t.replace(/\bsrc\b/g, '__src'));
    return new Promise(res => {
      this.iniciar();
      const id = ++this.n;
      const e = { res, alLog: op.alLog, msg: { id, code, tests: t2, espera: op.espera || 0 } };
      if (this.sinWorker) {
        this.local(e);
        return;
      }
      e.timer = setTimeout(() => {
        if (!this.esperas.has(id)) return;
        this.esperas.delete(id);
        if (this.w) {
          try { this.w.terminate(); } catch (x) {}
        }
        this.w = null;
        const resto = Array.from(this.esperas.values());
        this.esperas.clear();
        resto.forEach(x => {
          clearTimeout(x.timer);
          x.res({ tipo: 'fin', res: [], out: '', error: { tipo: 'Tiempo', msg: 'La consola se reinició.', linea: null } });
        });
        res({ tipo: 'fin', res: [], out: '', error: { tipo: 'Tiempo', msg: 'Tu código tardó demasiado. ¿Hay un bucle infinito?', linea: null } });
      }, (op.limite || 3000) + (op.espera || 0));
      this.esperas.set(id, e);
      this.w.postMessage(e.msg);
    });
  }
};

const Web = {
  BASE: '<style>html{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0c1a3d;line-height:1.45}body{margin:12px}img{max-width:100%}</style>',
  CONSOLA: '<script>window.__logs=[];(function(){function f(x){try{return typeof x==="object"&&x!==null?JSON.stringify(x):String(x)}catch(e){return String(x)}}["log","info","warn","error"].forEach(function(k){var o=console[k];console[k]=function(){var a=[].slice.call(arguments).map(f).join(" ");window.__logs.push(a);try{parent.postMessage({cobalto:"log",nivel:k,s:a},"*")}catch(e){}if(o)o.apply(console,arguments)}});window.addEventListener("error",function(e){var s="Error: "+e.message+(e.lineno?" (línea "+e.lineno+")":"");window.__logs.push(s);try{parent.postMessage({cobalto:"log",nivel:"error",s:s},"*")}catch(x){}})})();<\/script>',
  ALMACEN: '<script>(function(){function hacer(real,pre){var lista=function(){try{return Object.keys(real).filter(function(x){return x.indexOf(pre)===0})}catch(e){return[]}};var s={getItem:function(k){try{return real.getItem(pre+k)}catch(e){return null}},setItem:function(k,v){try{real.setItem(pre+k,String(v))}catch(e){}},removeItem:function(k){try{real.removeItem(pre+k)}catch(e){}},clear:function(){lista().forEach(function(x){try{real.removeItem(x)}catch(e){}})},key:function(n){var l=lista();return l[n]==null?null:l[n].slice(pre.length)}};Object.defineProperty(s,"length",{get:function(){return lista().length}});return s}try{var L=window.localStorage,S=window.sessionStorage;Object.defineProperty(window,"localStorage",{value:hacer(L,"cobalto-lab:"),configurable:true});Object.defineProperty(window,"sessionStorage",{value:hacer(S,"cobalto-lab:"),configurable:true})}catch(e){}})();<\/script>',
  PORTAPAPELES: '<script>(function(){var c={writeText:function(t){window.__copiado=String(t);window.__copias=(window.__copias||0)+1;return Promise.resolve()},readText:function(){window.__lecturas=(window.__lecturas||0)+1;return Promise.resolve(window.__pegar!=null?String(window.__pegar):"Texto del portapapeles")},write:function(){window.__copias=(window.__copias||0)+1;return Promise.resolve()},read:function(){return Promise.resolve([])}};try{Object.defineProperty(navigator,"clipboard",{value:c,configurable:true})}catch(e){try{Object.defineProperty(Navigator.prototype,"clipboard",{get:function(){return c},configurable:true})}catch(x){}}})();<\/script>',
  documento(code, op) {
    op = op || {};
    const c = String(code == null ? '' : code);
    const cab = '<meta charset="utf-8">' + this.BASE + this.CONSOLA + this.ALMACEN + (op.simular ? this.PORTAPAPELES : '');
    if (op.lang === 'css') {
      return '<!DOCTYPE html><html lang="es"><head>' + cab + '<style>' + c + '</style></head><body>' + (op.html || '') + '</body></html>';
    }
    if (op.lang === 'web') {
      return '<!DOCTYPE html><html lang="es"><head>' + cab + (op.css ? '<style>' + op.css + '</style>' : '') + '</head><body>' + (op.html || '') + '<script>' + c.replace(/<\/script/gi, '<\\/script') + '<\/script></body></html>';
    }
    if (/<head[^>]*>/i.test(c)) return c.replace(/<head[^>]*>/i, m => m + cab);
    if (/<html[^>]*>/i.test(c)) return c.replace(/<html[^>]*>/i, m => m + '<head>' + cab + '</head>');
    if (/<!doctype[^>]*>/i.test(c)) return c.replace(/<!doctype[^>]*>/i, m => m + cab);
    return '<!DOCTYPE html><html lang="es"><head>' + cab + '</head><body>' + c + '</body></html>';
  },
  ayudantes(d, w, code) {
    const q = s => d.querySelector(s);
    return {
      doc: d,
      win: w,
      q,
      qa: s => Array.from(d.querySelectorAll(s)),
      txt: s => {
        const e = q(s);
        return e ? e.textContent.trim() : '';
      },
      css: (s, p) => {
        const e = q(s);
        return e ? w.getComputedStyle(e).getPropertyValue(p).trim() : '';
      },
      src: code,
      salida: (w.__logs || []).join('\n'),
      espera: ms => new Promise(r => w.setTimeout(r, ms || 0))
    };
  },
  probar(code, tests, op) {
    op = op || {};
    return new Promise(res => {
      const f = document.createElement('iframe');
      f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
      f.setAttribute('aria-hidden', 'true');
      f.tabIndex = -1;
      f.style.cssText = 'position:fixed;left:-10000px;top:0;width:420px;height:640px;border:0;visibility:hidden';
      let hecho = false;
      const evaluar = () => {
        if (hecho) return;
        hecho = true;
        setTimeout(async () => {
          const resultado = [];
          let out = '';
          try {
            const d = f.contentDocument;
            const w = f.contentWindow;
            const a = this.ayudantes(d, w, String(code));
            const nombres = Object.keys(a);
            const valores = nombres.map(k => a[k]);
            for (const t of tests) {
              let v = false;
              try {
                v = new Function(...nombres, 'return (' + t + ');')(...valores);
                if (v && typeof v.then === 'function') v = await Promise.race([Promise.resolve(v).then(Boolean, () => false), new Promise(r => setTimeout(() => r(false), 2500))]);
              } catch (e) {
                v = false;
              }
              resultado.push(!!v);
            }
            out = (w.__logs || []).join('\n');
          } catch (e) {
            while (resultado.length < tests.length) resultado.push(false);
          }
          f.remove();
          res({ res: resultado, out, error: null });
        }, 40);
      };
      f.srcdoc = this.documento(code, Object.assign({}, op, { simular: true }));
      f.onload = evaluar;
      document.body.appendChild(f);
      setTimeout(evaluar, 3000);
    });
  }
};

function previsualizar(f, code, op) {
  op = op || {};
  if (!f.getAttribute('sandbox')) f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
  if (!f.getAttribute('allow')) f.setAttribute('allow', 'clipboard-read; clipboard-write');
  f.onload = () => {
    try {
      const h = f.contentDocument.documentElement.scrollHeight;
      f.style.height = Math.min(op.max || 340, Math.max(op.min || 72, h + 6)) + 'px';
    } catch (e) {}
  };
  f.srcdoc = Web.documento(code, op);
}
