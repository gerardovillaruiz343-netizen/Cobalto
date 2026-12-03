const REGLAS = {
  js: [
    [/\/\/[^\n]*/y, 'com'],
    [/\/\*[\s\S]*?(?:\*\/|$)/y, 'com'],
    [/`(?:\\[\s\S]|[^\\`])*`?/y, 'str'],
    [/"(?:\\.|[^\\"\n])*"?/y, 'str'],
    [/'(?:\\.|[^\\'\n])*'?/y, 'str'],
    [/\b(?:let|const|var|function|return|if|else|for|while|do|break|continue|switch|case|default|new|class|extends|this|of|in|typeof|instanceof|try|catch|finally|throw|async|await|import|export|from|null|undefined|true|false)\b/y, 'kw'],
    [/\b\d+(?:\.\d+)?\b/y, 'num'],
    [/[A-Za-z_$][\w$]*(?=\s*\()/y, 'fn'],
    [/[A-Za-z_$][\w$]*/y, ''],
    [/[()[\]{}]/y, 'br'],
    [/=>|===|!==|==|!=|<=|>=|&&|\|\||\+\+|--|\*\*|[+\-*/%=<>!?:&|^~]/y, 'op']
  ],
  py: [
    [/#[^\n]*/y, 'com'],
    [/(?:[rRbBfFuU]{1,2})?"""[\s\S]*?(?:"""|$)/y, 'str'],
    [/(?:[rRbBfFuU]{1,2})?'''[\s\S]*?(?:'''|$)/y, 'str'],
    [/(?:[rRbBfFuU]{1,2})?"(?:\\.|[^\\"\n])*"?/y, 'str'],
    [/(?:[rRbBfFuU]{1,2})?'(?:\\.|[^\\'\n])*'?/y, 'str'],
    [/\b(?:def|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|import|from|as|class|try|except|finally|raise|with|lambda|pass|break|continue|global|nonlocal|yield|del|assert)\b/y, 'kw'],
    [/\b(?:print|input|len|range|int|str|float|bool|list|dict|set|tuple|type|abs|max|min|sum|round|sorted|reversed|enumerate|zip|open|isinstance|map|filter|any|all|super)\b(?=\s*\()/y, 'bi'],
    [/\b\d+(?:\.\d+)?\b/y, 'num'],
    [/@[\w.]+/y, 'dec'],
    [/[A-Za-z_]\w*(?=\s*\()/y, 'fn'],
    [/[A-Za-z_]\w*/y, ''],
    [/[()[\]{}]/y, 'br'],
    [/==|!=|<=|>=|\/\/|\*\*|->|[+\-*/%=<>:&|^~]/y, 'op']
  ],
  html: [
    [/<!--[\s\S]*?(?:-->|$)/y, 'com'],
    [/<!DOCTYPE[^>]*>?/iy, 'kw'],
    [/<\/?[A-Za-z][\w-]*/y, 'tag'],
    [/\/?>/y, 'tag'],
    [/[A-Za-z_:@][\w:.-]*(?=\s*=)/y, 'attr'],
    [/"[^"]*"?|'[^'\n]*'?/y, 'str'],
    [/&[#\w]+;/y, 'ent']
  ]
};

function resaltar(code, lang) {
  code = String(code == null ? '' : code);
  if (lang === 'css') return resaltarCss(code);
  const reglas = REGLAS[lang === 'web' ? 'js' : lang];
  if (!reglas) return esc(code);
  let i = 0;
  let out = '';
  let prof = 0;
  const n = code.length;
  while (i < n) {
    let m = null;
    let cls = '';
    for (let k = 0; k < reglas.length; k++) {
      const re = reglas[k][0];
      re.lastIndex = i;
      const x = re.exec(code);
      if (x && x[0].length) {
        m = x[0];
        cls = reglas[k][1];
        break;
      }
    }
    if (!m) {
      out += esc(code[i]);
      i++;
      continue;
    }
    if (cls === 'br') {
      if ('([{'.indexOf(m) >= 0) {
        cls = 'b' + (prof % 3);
        prof++;
      } else {
        prof = Math.max(0, prof - 1);
        cls = 'b' + (prof % 3);
      }
    }
    out += cls ? '<span class="tk-' + cls + '">' + esc(m) + '</span>' : esc(m);
    i += m.length;
  }
  return out;
}

function resaltarCss(code) {
  let i = 0;
  let out = '';
  let prof = 0;
  let valor = false;
  const n = code.length;
  const sp = (c, t) => '<span class="tk-' + c + '">' + esc(t) + '</span>';
  while (i < n) {
    const r = code.slice(i);
    let m = null;
    let t = '';
    if ((m = /^\/\*[\s\S]*?(?:\*\/|$)/.exec(r))) out += sp('com', (t = m[0]));
    else if ((m = /^"[^"\n]*"?|^'[^'\n]*'?/.exec(r))) out += sp('str', (t = m[0]));
    else if (r[0] === '{') {
      t = '{';
      out += sp('b' + (prof % 3), t);
      prof++;
      valor = false;
    } else if (r[0] === '}') {
      t = '}';
      prof = Math.max(0, prof - 1);
      out += sp('b' + (prof % 3), t);
      valor = false;
    } else if ((m = /^@[\w-]+/.exec(r))) out += sp('kw', (t = m[0]));
    else if ((m = /^\s+/.exec(r))) out += esc((t = m[0]));
    else {
      const a = r.search(/[{;}]/);
      const esSelector = prof === 0 || (!valor && a >= 0 && r[a] === '{');
      if (esSelector) {
        if ((m = /^::?[\w-]+(?:\([^)]*\))?/.exec(r)) || (m = /^[.#]?[\w-]+/.exec(r)) || (m = /^\[[^\]]*\]?/.exec(r))) out += sp('sel', (t = m[0]));
        else out += sp('op', (t = r[0]));
      } else if (!valor) {
        if ((m = /^--?[\w-]+|^[\w-]+/.exec(r))) out += sp('prop', (t = m[0]));
        else if (r[0] === ':') {
          out += sp('op', (t = ':'));
          valor = true;
        } else out += esc((t = r[0]));
      } else if (r[0] === ';') {
        out += sp('op', (t = ';'));
        valor = false;
      } else if ((m = /^!important/.exec(r))) out += sp('kw', (t = m[0]));
      else if ((m = /^#[0-9a-fA-F]{3,8}\b/.exec(r))) out += sp('num', (t = m[0]));
      else if ((m = /^-?(?:\d+\.?\d*|\.\d+)(?:px|em|rem|%|vh|vw|vmin|vmax|s|ms|deg|fr|ch)?/.exec(r))) out += sp('num', (t = m[0]));
      else if ((m = /^[\w-]+(?=\()/.exec(r))) out += sp('fn', (t = m[0]));
      else if ((m = /^[()]/.exec(r))) out += sp('b' + (prof % 3), (t = m[0]));
      else if ((m = /^--?[\w-]+|^[\w-]+/.exec(r))) out += sp('val', (t = m[0]));
      else out += esc((t = r[0]));
    }
    i += t.length || 1;
  }
  return out;
}

function bloque(c, lang, copiable) {
  return '<div class="bloque">' + (copiable ? '<button class="copiar" type="button" aria-label="Copiar código">' + ic('copy') + '</button>' : '') + '<pre class="codigo"><code>' + resaltar(c, lang) + '</code></pre></div>';
}

const SIMBOLOS = {
  py: ['⇥', '(', ')', ':', '"', '[', ']', '{', '}', '=', '#', '.', ',', '_', '+', '*', "'", '<', '>'],
  js: ['⇥', '(', ')', '{', '}', ';', '"', '[', ']', '=', '.', ',', '=>', '`', '$', '+', "'", '<', '>', '!', '&', '|'],
  html: ['⇥', '<', '>', '/', '=', '"', '!', '-', '&', ';', '#'],
  css: ['⇥', '{', '}', ':', ';', '.', '#', '-', '%', '(', ')', '"', ',', '>']
};

function crearEditor(caja, op) {
  op = op || {};
  const lang = op.lang || 'js';
  const ind = lang === 'py' ? '    ' : '  ';
  const sims = SIMBOLOS[lang === 'web' ? 'js' : lang] || SIMBOLOS.js;
  caja.innerHTML = '<div class="ed"><div class="ed-scroll"><div class="ed-num" aria-hidden="true"></div><div class="ed-celda"><pre class="ed-hl" aria-hidden="true"></pre><textarea class="ed-ta" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Editor de código"></textarea></div></div>' +
    (op.simbolos === false ? '' : '<div class="ed-sims" aria-label="Símbolos">' + sims.map(s => '<button type="button" class="sim" data-s="' + esc(s) + '">' + esc(s) + '</button>').join('') + '</div>') + '</div>';
  const ta = $('.ed-ta', caja);
  const hl = $('.ed-hl', caja);
  const num = $('.ed-num', caja);
  let lineas = 0;
  const pintar = () => {
    const v = ta.value;
    hl.innerHTML = resaltar(v, lang) + '\n ';
    const n = v.split('\n').length;
    if (n !== lineas) {
      lineas = n;
      let s = '';
      for (let i = 1; i <= n; i++) s += i + '\n';
      num.textContent = s;
    }
  };
  const insertar = t => {
    ta.focus();
    let ok = false;
    try { ok = document.execCommand('insertText', false, t); } catch (e) {}
    if (!ok) {
      ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };
  const borrarSel = () => {
    let ok = false;
    try { ok = document.execCommand('delete'); } catch (e) {}
    if (!ok) {
      ta.setRangeText('', ta.selectionStart, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };
  ta.value = op.codigo || '';
  pintar();
  ta.addEventListener('input', () => {
    pintar();
    if (op.alCambiar) op.alCambiar(ta.value);
  });
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      if (e.shiftKey) {
        const v = ta.value;
        const s = ta.selectionStart;
        const ini = v.lastIndexOf('\n', s - 1) + 1;
        const lead = (v.slice(ini).match(/^ */) || [''])[0];
        const q = Math.min(lead.length, ind.length);
        if (q) {
          ta.setSelectionRange(ini, ini + q);
          borrarSel();
          const p = Math.max(ini, s - q);
          ta.setSelectionRange(p, p);
        }
      } else insertar(ind);
      return;
    }
    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.isComposing) {
      e.preventDefault();
      const v = ta.value;
      const s = ta.selectionStart;
      const ini = v.lastIndexOf('\n', s - 1) + 1;
      const lin = v.slice(ini, s);
      const sang = (lin.match(/^[ \t]*/) || [''])[0];
      const prev = lin.replace(/\s+$/, '');
      const ult = prev.slice(-1);
      const sig = v.charAt(ta.selectionEnd);
      const pares = { '{': '}', '[': ']', '(': ')' };
      if (lang === 'py') {
        insertar('\n' + sang + (ult === ':' ? ind : ''));
        return;
      }
      if (ult && pares[ult]) {
        if (sig === pares[ult]) {
          insertar('\n' + sang + ind + '\n' + sang);
          const p = ta.selectionStart - (1 + sang.length);
          ta.setSelectionRange(p, p);
        } else insertar('\n' + sang + ind);
        return;
      }
      if (lang === 'html' && ult === '>') {
        const t = /<([a-zA-Z][\w-]*)[^<>]*>$/.exec(prev);
        const vacio = t && /^(br|img|input|meta|link|hr|source|area|col|wbr)$/i.test(t[1]);
        if (t && !vacio && !/^<\//.test(t[0])) {
          if (v.slice(ta.selectionEnd, ta.selectionEnd + 2) === '</') {
            insertar('\n' + sang + ind + '\n' + sang);
            const p = ta.selectionStart - (1 + sang.length);
            ta.setSelectionRange(p, p);
          } else insertar('\n' + sang + ind);
          return;
        }
      }
      insertar('\n' + sang);
    }
  });
  $$('.sim', caja).forEach(b => {
    b.addEventListener('pointerdown', e => e.preventDefault());
    b.addEventListener('click', () => {
      const s = b.dataset.s;
      insertar(s === '⇥' ? ind : s);
      Son.play('tecla');
    });
  });
  return {
    get valor() { return ta.value; },
    set valor(v) {
      ta.value = v;
      pintar();
      if (op.alCambiar) op.alCambiar(v);
    },
    foco() { ta.focus(); },
    ta
  };
}

function contarInputs(c) {
  return (String(c).match(/\binput\s*\(/g) || []).length;
}

function crearTerminal(caja, op) {
  op = op || {};
  let modo = op.modo || 'py';
  const conShell = modo === 'shell';
  let buffer = [];
  const hist = [];
  let hi = 0;
  let ocupado = false;
  let pidiendo = null;
  let avisoCarga = false;
  caja.innerHTML = '<div class="term"><div class="term-cab"><span class="term-pts" aria-hidden="true"><i></i><i></i><i></i></span><span class="term-tit">' + esc(op.titulo || 'Terminal') + '</span><span class="term-estado"></span><button class="term-btn" type="button" data-t="limpiar" aria-label="Limpiar terminal" title="Limpiar">' + ic('eraser') + '</button></div><div class="term-cuerpo"><div class="term-out" role="log" aria-live="polite"></div><div class="term-linea"><span class="term-ps"></span><input class="term-in" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" enterkeyhint="send" aria-label="Escribe un comando"></div></div></div>';
  const raiz = $('.term', caja);
  const out = $('.term-out', caja);
  const inp = $('.term-in', caja);
  const ps = $('.term-ps', caja);
  const cuerpo = $('.term-cuerpo', caja);
  const est = $('.term-estado', caja);
  iconos(caja);
  const prompt = () => (pidiendo ? 'entrada ›' : modo === 'shell' ? 'axo@cobalto:~$' : buffer.length ? '...' : '>>>');
  const actPs = () => {
    ps.textContent = prompt();
    ps.className = 'term-ps ' + (pidiendo ? 'pide' : modo);
  };
  const bajar = () => { cuerpo.scrollTop = cuerpo.scrollHeight; };
  const escribir = (txt, cls) => {
    if (txt == null || txt === '') return;
    const d = document.createElement('div');
    d.className = 'term-l ' + (cls || '');
    d.textContent = String(txt).replace(/\n$/, '');
    out.appendChild(d);
    bajar();
  };
  const error = er => {
    escribir(formatoError(er), 'term-err');
    const p = pistaError(er);
    if (p) escribir('Pista: ' + p, 'term-pista');
  };
  const limpiar = () => { out.innerHTML = ''; };
  const pintarEstado = s => {
    est.textContent = s === 'cargando' ? 'cargando Python…' : s === 'listo' ? 'Python 3.12' : s === 'fallo' ? 'sin conexión' : '';
    est.className = 'term-estado ' + s;
  };
  const oyente = s => pintarEstado(s);
  Py.oyentes.add(oyente);
  pintarEstado(Py.estado());
  const avisarCarga = () => {
    if (!Py.listo && !avisoCarga) {
      avisoCarga = true;
      escribir('Preparando Python en tu navegador… solo tarda la primera vez.', 'term-dim');
    }
  };
  const pedirEntradas = n => new Promise(res => {
    pidiendo = { n, vals: [], res };
    actPs();
    escribir(n === 1 ? 'Tu código pide 1 dato: escríbelo y presiona Enter.' : 'Tu código pide ' + n + ' datos: escríbelos uno por uno.', 'term-info');
    inp.focus();
  });
  const sincronizar = async () => {
    if (!op.archivos) return;
    const a = op.archivos();
    for (const nombre in a) await Py.fs('write', { nombre, code: a[nombre] });
  };
  const correrArchivo = async nombre => {
    avisarCarga();
    await sincronizar();
    const r = await Py.fs('cat', { nombre });
    if (r.error) {
      escribir("python: no se encontró el archivo '" + nombre + "'", 'term-err');
      return;
    }
    const n = contarInputs(r.out);
    const entradas = n ? await pedirEntradas(n) : [];
    const x = await Py.run(r.out, [], entradas);
    if (x.out) escribir(x.out, 'term-sal');
    if (x.error) error(x.error);
    if (!x.out && !x.error) escribir('(el programa terminó sin mostrar nada; usa print para ver resultados)', 'term-dim');
    if (op.alEjecutar) op.alEjecutar(r.out, x);
  };
  const shell = async cmd => {
    if (!cmd) return;
    const partes = cmd.split(/\s+/);
    const c = partes[0];
    const args = partes.slice(1);
    if (c === 'help' || c === 'ayuda') {
      escribir('Comandos disponibles:\n  python            abre el intérprete de Python (>>>)\n  python main.py    ejecuta tu archivo\n  ls                lista los archivos\n  cat archivo       muestra un archivo\n  echo texto        repite el texto\n  clear             limpia la pantalla\n  pwd, whoami, date', 'term-info');
      return;
    }
    if (c === 'clear' || c === 'cls') return limpiar();
    if (c === 'echo') return escribir(args.join(' '));
    if (c === 'whoami') return escribir((window.App && App.st && App.st.nombre) || 'axo');
    if (c === 'pwd') return escribir('/home/pyodide');
    if (c === 'date') return escribir(new Date().toLocaleString('es-MX'));
    if (c === 'python' || c === 'python3' || c === 'py') {
      if (!args.length) {
        modo = 'py';
        actPs();
        escribir('Python 3.12 en tu navegador. Escribe exit() para volver a la terminal.', 'term-info');
        avisarCarga();
        Py.iniciar();
        return;
      }
      return correrArchivo(args[0]);
    }
    if (c === 'ls' || c === 'dir') {
      avisarCarga();
      await sincronizar();
      const r = await Py.fs('ls');
      return r.error ? error(r.error) : escribir(r.out || '(carpeta vacía)');
    }
    if (c === 'cat') {
      if (!args[0]) return escribir('cat: escribe el nombre de un archivo', 'term-err');
      avisarCarga();
      await sincronizar();
      const r = await Py.fs('cat', { nombre: args[0] });
      return r.error ? escribir('cat: ' + args[0] + ': no existe', 'term-err') : escribir(r.out || '(archivo vacío)');
    }
    if (c === 'rm') {
      if (!args[0]) return escribir('rm: escribe el nombre de un archivo', 'term-err');
      const r = await Py.fs('rm', { nombre: args[0] });
      return r.error ? escribir('rm: ' + args[0] + ': no existe', 'term-err') : escribir('Archivo borrado', 'term-dim');
    }
    if (c === 'node' || c === 'npm' || c === 'pip') return escribir('En esta terminal corre Python. Para JavaScript usa la pestaña JavaScript del laboratorio.', 'term-dim');
    escribir(c + ': comando no encontrado. Escribe help para ver los comandos.', 'term-err');
    if (/[("'=+*]/.test(cmd)) escribir('Pista: eso parece código de Python. Primero escribe python y presiona Enter para abrir el intérprete (>>>).', 'term-pista');
  };
  const ejecutarPy = async codigo => {
    const n = contarInputs(codigo);
    let entradas = [];
    if (n) {
      const c = await Py.compila(codigo);
      if (c.mas) return { mas: true };
      if (!c.error) entradas = await pedirEntradas(n);
    }
    return Py.repl(codigo, entradas);
  };
  const enviar = async linea => {
    if (pidiendo) {
      escribir('entrada › ' + linea, 'term-eco');
      pidiendo.vals.push(linea);
      if (pidiendo.vals.length >= pidiendo.n) {
        const p = pidiendo;
        pidiendo = null;
        actPs();
        p.res(p.vals);
      }
      return;
    }
    escribir(prompt() + ' ' + linea, 'term-eco');
    if (linea.trim()) {
      hist.push(linea);
      if (hist.length > 100) hist.shift();
    }
    hi = hist.length;
    if (modo === 'shell') {
      ocupado = true;
      try { await shell(linea.trim()); } finally { ocupado = false; }
      actPs();
      return;
    }
    if (!buffer.length && /^\s*(exit|quit)\(\s*\)\s*$/.test(linea)) {
      if (conShell) {
        modo = 'shell';
        actPs();
      } else escribir('Aquí la terminal siempre está en Python. Sigue con el reto.', 'term-dim');
      return;
    }
    if (!buffer.length && !linea.trim()) return;
    buffer.push(linea);
    const codigo = buffer.join('\n');
    ocupado = true;
    avisarCarga();
    let r;
    try { r = await ejecutarPy(codigo); } finally { ocupado = false; }
    if (r.mas) {
      actPs();
      return;
    }
    buffer = [];
    if (r.out) escribir(r.out, 'term-sal');
    if (r.error) error(r.error);
    actPs();
    if (op.alEjecutar) op.alEjecutar(codigo, r);
  };
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (ocupado && !pidiendo) return;
      const v = inp.value;
      inp.value = '';
      enviar(v);
    } else if (e.key === 'ArrowUp') {
      if (hist.length && !pidiendo) {
        e.preventDefault();
        hi = Math.max(0, hi - 1);
        inp.value = hist[hi] || '';
      }
    } else if (e.key === 'ArrowDown') {
      if (!pidiendo) {
        e.preventDefault();
        hi = Math.min(hist.length, hi + 1);
        inp.value = hist[hi] || '';
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      inp.setRangeText('    ', inp.selectionStart, inp.selectionEnd, 'end');
    } else if (e.ctrlKey && (e.key === 'c' || e.key === 'C') && inp.selectionStart === inp.selectionEnd) {
      if (buffer.length || inp.value) {
        e.preventDefault();
        escribir(prompt() + ' ' + inp.value + '^C', 'term-eco');
        buffer = [];
        inp.value = '';
        actPs();
      }
    } else if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) {
      e.preventDefault();
      limpiar();
    }
  });
  inp.addEventListener('paste', async e => {
    const t = (e.clipboardData || window.clipboardData).getData('text');
    if (!t || t.indexOf('\n') < 0) return;
    e.preventDefault();
    const lineas = t.replace(/\r/g, '').split('\n');
    if (lineas[lineas.length - 1] === '') lineas.pop();
    for (const l of lineas) await enviar(l);
  });
  raiz.addEventListener('click', e => {
    if (e.target.closest('[data-t="limpiar"]')) {
      limpiar();
      inp.focus();
      return;
    }
    if (!String(window.getSelection ? window.getSelection() : '') && !e.target.closest('button')) inp.focus({ preventScroll: true });
  });
  actPs();
  if (op.bienvenida) escribir(op.bienvenida, 'term-info');
  return {
    escribir,
    limpiar,
    foco: () => inp.focus(),
    ejecutarArchivo: async nombre => {
      if (ocupado) return;
      escribir('▶ python ' + nombre, 'term-eco');
      ocupado = true;
      try { await correrArchivo(nombre); } finally { ocupado = false; }
    },
    simular: async lineas => {
      for (const l of lineas) await enviar(l);
    },
    destruir: () => { Py.oyentes.delete(oyente); },
    get modo() { return modo; }
  };
}
