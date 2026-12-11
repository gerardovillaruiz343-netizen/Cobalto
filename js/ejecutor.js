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
  Tiempo: 'Revisa que cada bucle tenga una condición que en algún momento sea falsa.',
  RecursionError: 'Una función se llama a sí misma sin parar. Revisa que tenga un caso base que detenga la recursión.',
  AssertionError: 'Un assert falló: la condición que revisaste no era verdadera.',
  StopIteration: 'El iterador ya no tiene más elementos. Usa un for o next(it, valor_por_defecto).',
  ModuleNotFoundError: 'Ese módulo no existe o no está instalado. Revisa cómo escribiste el nombre del import.',
  ImportError: 'No se pudo importar eso. Revisa el nombre del módulo y de lo que importas.',
  FileNotFoundError: 'Ese archivo no existe. Revisa el nombre y la carpeta.',
  UnboundLocalError: 'Usaste una variable local antes de darle valor. Si quieres cambiar una de afuera, usa global o nonlocal.',
  NotImplementedError: 'Ese método todavía no está escrito: la clase hija debe implementarlo.',
  OverflowError: 'El número es demasiado grande para esa operación.',
  'Error de compilación': 'El compilador revisa todo antes de ejecutar. Corrige esa línea y vuelve a intentar.',
  ArithmeticException: 'No se puede dividir un número entero entre cero.',
  ArrayIndexOutOfBoundsException: 'Ese índice no existe: el primero es 0 y el último es tamaño - 1.',
  IndexOutOfBoundsException: 'Ese índice no existe: el primero es 0 y el último es tamaño - 1.',
  StringIndexOutOfBoundsException: 'Esa posición no existe en el texto: la primera es 0.',
  NullPointerException: 'Usaste algo que vale null (está vacío). Dale un valor antes de usarlo.',
  NumberFormatException: 'Ese texto no se puede convertir en número.',
  InputMismatchException: 'La entrada no era del tipo que pediste (por ejemplo, letras en lugar de un número).',
  NoSuchElementException: 'Pediste un elemento que no existe: la lista está vacía o ya no hay más entradas.',
  StackOverflowError: 'Una función se llama a sí misma sin parar. Revisa el caso base.',
  UnsupportedOperationException: 'Intentaste cambiar una colección que no se puede modificar (como List.of o listOf).',
  IllegalArgumentException: 'Le pasaste un valor que no es válido a una función.',
  IllegalStateException: 'El programa llegó a un estado que no debería pasar. Lee el mensaje.',
  'Fatal error': 'Swift detuvo el programa. Suele ser un índice fuera de rango, un opcional vacío desenvuelto con ! o una división entre cero.'
};

function formatoError(er) {
  if (!er) return '';
  return (er.linea ? 'Línea ' + er.linea + ' → ' : '') + (er.texto || er.tipo + ': ' + er.msg);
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
  pesado(code) {
    return /^\s*(import|from)\s+(sqlite3|numpy|pandas|matplotlib|scipy|sklearn|zoneinfo|hashlib|hmac|ssl|lzma)\b/m.test(code || '') ? 90000 : undefined;
  },
  run(code, tests, entradas, archivos) {
    return this.pedir({ tipo: 'run', code, tests: tests || [], entradas: entradas || [], archivos: archivos || null }, this.pesado(code));
  },
  repl(code, entradas) {
    return this.pedir({ tipo: 'repl', code, entradas: entradas || [] }, this.pesado(code));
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
    if (typeof window !== 'undefined') instalarApiPractica(window);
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
  lenguaje(lang, src, tests, op) {
    op = op || {};
    if (typeof Lenguajes === 'undefined' || !Lenguajes.compilar) return Promise.resolve({ tipo: 'fin', res: [], out: '', error: { tipo: 'Error', msg: 'El compilador de práctica no cargó. Recarga la página.', linea: null } });
    const r = Lenguajes.compilar(src, lang, op.entradas || [], op);
    if (r.error) return Promise.resolve({ tipo: 'fin', res: (tests || []).map(() => false), out: '', error: r.error, compilacion: true });
    return this.correr(r.js, tests, Object.assign({}, op, { lang, src }));
  },
  correr(code, tests, op) {
    op = op || {};
    const t2 = (tests || []).map(t => t.replace(/\bsrc\b/g, '__src'));
    return new Promise(res => {
      this.iniciar();
      const id = ++this.n;
      const e = { res, alLog: op.alLog, msg: { id, code, tests: t2, espera: op.espera || 0, node: !!op.node, archivos: op.archivos || null, modulos: op.modulos || null, entrada: op.entrada || null, archivo: op.archivo || null, argv: op.argv || null, peticiones: op.peticiones || null, fb: op.fb || null, lang: op.lang || null, src: op.src == null ? null : op.src } };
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
  PERMISOS: 'clipboard-read; clipboard-write; geolocation; camera; microphone; autoplay; fullscreen',
  BASE: '<style>html{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0c1a3d;line-height:1.45}body{margin:12px}img{max-width:100%}</style>',
  CONSOLA: '<script>window.__logs=[];(function(){function f(x){try{return typeof x==="object"&&x!==null?JSON.stringify(x):String(x)}catch(e){return String(x)}}["log","info","warn","error"].forEach(function(k){var o=console[k];console[k]=function(){var a=[].slice.call(arguments).map(f).join(" ");window.__logs.push(a);try{parent.postMessage({cobalto:"log",nivel:k,s:a},"*")}catch(e){}if(o)o.apply(console,arguments)}});window.addEventListener("error",function(e){var s="Error: "+e.message+(e.lineno?" (línea "+e.lineno+")":"");window.__logs.push(s);try{parent.postMessage({cobalto:"log",nivel:"error",s:s},"*")}catch(x){}})})();<\/script>',
  ALMACEN: '<script>(function(){function hacer(real,pre){var lista=function(){try{return Object.keys(real).filter(function(x){return x.indexOf(pre)===0})}catch(e){return[]}};var s={getItem:function(k){try{return real.getItem(pre+k)}catch(e){return null}},setItem:function(k,v){try{real.setItem(pre+k,String(v))}catch(e){}},removeItem:function(k){try{real.removeItem(pre+k)}catch(e){}},clear:function(){lista().forEach(function(x){try{real.removeItem(x)}catch(e){}})},key:function(n){var l=lista();return l[n]==null?null:l[n].slice(pre.length)}};Object.defineProperty(s,"length",{get:function(){return lista().length}});return s}try{var L=window.localStorage,S=window.sessionStorage;Object.defineProperty(window,"localStorage",{value:hacer(L,"cobalto-lab:"),configurable:true});Object.defineProperty(window,"sessionStorage",{value:hacer(S,"cobalto-lab:"),configurable:true})}catch(e){}})();<\/script>',
  PORTAPAPELES: '<script>(function(){var c={writeText:function(t){window.__copiado=String(t);window.__copias=(window.__copias||0)+1;return Promise.resolve()},readText:function(){window.__lecturas=(window.__lecturas||0)+1;return Promise.resolve(window.__pegar!=null?String(window.__pegar):"Texto del portapapeles")},write:function(){window.__copias=(window.__copias||0)+1;return Promise.resolve()},read:function(){return Promise.resolve([])}};try{Object.defineProperty(navigator,"clipboard",{value:c,configurable:true})}catch(e){try{Object.defineProperty(Navigator.prototype,"clipboard",{get:function(){return c},configurable:true})}catch(x){}}})();<\/script>',
  SENSORES: '<script>(function(){window.__notificaciones=[];var geo={getCurrentPosition:function(ok,mal){if(typeof ok!=="function")throw new TypeError("Failed to execute getCurrentPosition on Geolocation: 1 argument required, but only 0 present.");window.__ubicaciones=(window.__ubicaciones||0)+1;setTimeout(function(){if(window.__denegar){if(mal)mal({code:1,message:"User denied Geolocation",PERMISSION_DENIED:1,POSITION_UNAVAILABLE:2,TIMEOUT:3});return}ok({coords:{latitude:19.4326,longitude:-99.1332,accuracy:25,altitude:null,altitudeAccuracy:null,heading:null,speed:null},timestamp:Date.now()})},30)},watchPosition:function(ok,mal){this.getCurrentPosition(ok,mal);return 1},clearWatch:function(){}};try{Object.defineProperty(navigator,"geolocation",{value:geo,configurable:true})}catch(e){}function Noti(t,o){o=o||{};this.title=t;this.body=o.body||"";this.icon=o.icon||"";window.__notificaciones.push({titulo:t,body:this.body,icon:this.icon});var y=this;setTimeout(function(){if(typeof y.onshow==="function")y.onshow()},10)}Noti.prototype.close=function(){};Noti.prototype.addEventListener=function(){};Noti.permission="default";Noti.requestPermission=function(cb){Noti.permission=window.__denegar?"denied":"granted";if(cb)cb(Noti.permission);return Promise.resolve(Noti.permission)};try{Object.defineProperty(window,"Notification",{value:Noti,configurable:true,writable:true})}catch(e){window.Notification=Noti}var md={getUserMedia:function(c){window.__camara=c||{};if(window.__denegar){var x=new Error("Permission denied");x.name="NotAllowedError";return Promise.reject(x)}var cv=document.createElement("canvas");cv.width=320;cv.height=240;var g=cv.getContext("2d");g.fillStyle="#1f6feb";g.fillRect(0,0,320,240);g.fillStyle="#ffffff";g.font="bold 26px sans-serif";g.fillText("Cámara de práctica",40,128);var s=cv.captureStream?cv.captureStream(15):new MediaStream();return Promise.resolve(s)},enumerateDevices:function(){return Promise.resolve([{kind:"videoinput",label:"Cámara de práctica",deviceId:"axo"}])}};try{Object.defineProperty(navigator,"mediaDevices",{value:md,configurable:true})}catch(e){}window.addEventListener("load",function(){window.confetti=function(o){window.__confeti=(window.__confeti||0)+1;window.__confetiOpciones=o;return Promise.resolve()}})})();<\/script>',
  MODS: '<script>window.__modulo={exports:{}};window.__mod=function(s){var k=String(s).replace(/^node:/,"");var m={"react":window.React,"react-dom":window.ReactDOM,"react-dom/client":window.ReactDOM,"canvas-confetti":window.confetti,"dayjs":window.dayjs};if(m[k])return m[k];throw new Error("No se encontró el módulo: "+s)};window.__def=function(s){var e=window.__mod(s);return e&&e.default!==undefined?e.default:e};<\/script>',
  LIBS: {
    react: 'https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js',
    'react-dom': 'https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js',
    confetti: 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js',
    dayjs: 'https://cdn.jsdelivr.net/npm/dayjs@1.11.13/dayjs.min.js'
  },
  red() {
    if (!this._red) this._red = '<script>(' + String(instalarApiPractica) + ')(window);<\/script>';
    return this._red;
  },
  usaLibs(code, op) {
    op = op || {};
    const c = String(code || '');
    const l = [];
    if (op.react || (op.lang === 'web' && /\bReact(DOM)?\b|from\s*['"]react/.test(c))) l.push('react', 'react-dom');
    (op.libs || []).forEach(x => { if (l.indexOf(x) < 0) l.push(x); });
    if (op.lang === 'web' && !op.libs) {
      if (/\bconfetti\s*\(/.test(c)) l.push('confetti');
      if (/\bdayjs\s*\(/.test(c)) l.push('dayjs');
    }
    return l;
  },
  preparar(code, op) {
    const libs = this.usaLibs(code, op);
    const react = libs.indexOf('react') >= 0;
    let js = String(code);
    let fallo = null;
    try {
      if (react) js = transformarJSX(js);
      if (tieneModulos(js)) js = desmodular(js);
    } catch (e) {
      fallo = e;
    }
    const cab = libs.map(x => '<script src="' + this.LIBS[x] + '"><\/script>').join('') + (react || tieneModulos(code) ? this.MODS : '');
    const script = fallo
      ? '<script>console.error(' + JSON.stringify((fallo.linea ? 'Línea ' + fallo.linea + ' → ' : '') + (fallo.name || 'SyntaxError') + ': ' + fallo.message).replace(/<\//g, '<\\/') + ')<\/script>'
      : '<script>' + js.replace(/<\/script/gi, '<\\/script') + '<\/script>';
    return { cab, script };
  },
  documento(code, op) {
    op = op || {};
    const c = String(code == null ? '' : code);
    const cab = '<meta charset="utf-8">' + this.BASE + this.CONSOLA + this.ALMACEN + this.red() + (op.simular || op.apis ? this.PORTAPAPELES + this.SENSORES : '') + (op.apis && typeof simuladorApis === 'function' ? '<script>(' + String(simuladorApis) + ')(window);<\/script>' : '');
    if (op.lang === 'css') {
      return '<!DOCTYPE html><html lang="es"><head>' + cab + '<style>' + c + '</style></head><body>' + (op.html || '') + '</body></html>';
    }
    if (op.lang === 'web') {
      const p = this.preparar(c, op);
      return '<!DOCTYPE html><html lang="es"><head>' + cab + p.cab + (op.css ? '<style>' + op.css + '</style>' : '') + '</head><body>' + (op.html || '') + p.script + '</body></html>';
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
      espera: ms => new Promise(r => w.setTimeout(r, ms || 0)),
      pixel: (s, x, y) => {
        const e = q(s);
        if (!e || !e.getContext) return '';
        try {
          const p = e.getContext('2d').getImageData(x, y, 1, 1).data;
          return p[3] === 0 ? 'transparente' : 'rgb(' + p[0] + ', ' + p[1] + ', ' + p[2] + ')';
        } catch (err) {
          return '';
        }
      },
      escribir: (s, v) => {
        const e = q(s);
        if (!e) return false;
        const proto = e.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
        const d = Object.getOwnPropertyDescriptor(proto, 'value');
        if (d && d.set) d.set.call(e, v);
        else e.value = v;
        e.dispatchEvent(new w.Event('input', { bubbles: true }));
        e.dispatchEvent(new w.Event('change', { bubbles: true }));
        return true;
      }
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
      setTimeout(evaluar, this.usaLibs(code, op).length || /<script[^>]+src=/i.test(String(code)) ? 15000 : 3000);
    });
  }
};

function previsualizar(f, code, op) {
  op = op || {};
  if (!f.getAttribute('sandbox')) f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
  f.setAttribute('allow', Web.PERMISOS);
  f.onload = () => {
    try {
      const h = f.contentDocument.documentElement.scrollHeight;
      f.style.height = Math.min(op.max || 340, Math.max(op.min || 72, h + 6)) + 'px';
    } catch (e) {}
  };
  f.srcdoc = Web.documento(code, op);
}
