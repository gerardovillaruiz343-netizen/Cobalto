const IA = (() => {
  const S = { idx: null, pistas: {}, hist: [], el: null, abierto: false, ocupado: false, cancelar: false, ctxId: '', llm: null };
  const MAX_COD = 6;

  const STOP = new Set('el la los las un una unos unas de del al a que es en y o u para por con como se me mi mis tu tus te lo le les su sus eso esto este esta estos estas ese esa esas esos hay ser son estan esta fue era sirve sirven hace hacen hago hacer puedo puede pueden quiero quisiera necesito ocupo tengo saber explica explicame explicar dime oye hola axo porfa porfavor favor gracias pero si no ya muy mas menos cual cuales cuando donde quien algo alguien todo toda todos nada bien mal asi entonces tambien sobre entre sin desde hasta cosa cosas usar uso usa significa significado ejemplo ejemplos codigo funciona funcionan sirva dar das da poner pongo ponen va van vas ir hacia mismo misma otra otro otros otras cada cuanto cuanta cuantos etc ok okay bueno pues sea seria tiene tienen tener mucho mucha muchos muchas poco poca pocos pocas tengo tienes estoy estas soy eres hoy ahora aqui siempre nunca mejor peor vez veces dia dias vida amigo verdad real adios favor gusta encanta'.split(' '));

  const SINONIMOS = { arreglo: 'lista', arreglos: 'lista', array: 'lista', arrays: 'lista', ciclo: 'bucle', ciclos: 'bucle', loop: 'bucle', loops: 'bucle', function: 'funcion', funciones: 'funcion', metodo: 'funcion', diccionarios: 'diccionario', object: 'objeto', texto: 'string', cadena: 'string', identacion: 'indentacion', sangria: 'indentacion', boton: 'boton', clic: 'click', centrado: 'centrar', centro: 'centrar', imagenes: 'imagen', fotos: 'imagen', foto: 'imagen', enlaces: 'enlace', link: 'enlace', vinculo: 'enlace' };

  function norm(t) {
    return String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿¡]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function raiz(w) {
    if (w.length <= 3) return w;
    if (/ces$/.test(w)) return w.slice(0, -3) + 'z';
    if (/[^aeiou]es$/.test(w) && w.length > 4) return w.slice(0, -2);
    if (/s$/.test(w)) return w.slice(0, -1);
    return w;
  }

  function palabras(t, conStop) {
    const out = [];
    (norm(t).match(/[a-z0-9ñ_]+/g) || []).forEach(w => {
      if (!conStop && STOP.has(w)) return;
      const s = SINONIMOS[w] || w;
      out.push(raiz(s));
    });
    return out;
  }

  function lev(a, b) {
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > 3) return 9;
    const d = [];
    for (let i = 0; i <= a.length; i++) {
      d[i] = [i];
      for (let j = 1; j <= b.length; j++) {
        if (i === 0) {
          d[i][j] = j;
          continue;
        }
        const c = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }

  function parecido(w, lista, max) {
    const wl = w.toLowerCase();
    let mejor = null, md = (max || 2) + 1;
    for (const x of lista) {
      if (x === w) return null;
      const d = lev(wl, x.toLowerCase());
      if (d < md) {
        md = d;
        mejor = x;
      }
    }
    return mejor;
  }

  function lenguajeDe(qn) {
    if (/\bluau\b|\blua\b|\broblox\b/.test(qn)) return 'luau';
    if (/c#|c sharp|\bcsharp\b|\bunity\b|\.net\b/.test(qn)) return 'csharp';
    if (/c\+\+|\bcpp\b/.test(qn)) return 'cpp';
    if (/\b(en|lenguaje|de) c\b(?![+#])/.test(qn)) return 'c';
    if (/\bsql\b|\bselect\b.*\bfrom\b/.test(qn)) return 'sql';
    if (/\bkotlin\b/.test(qn)) return 'kotlin';
    if (/\bswift\b|swiftui|\bios\b|iphone/.test(qn)) return 'swift';
    if (/\bjava\b(?!script)/.test(qn)) return 'java';
    if (/\bpython\b|\bpy\b/.test(qn)) return 'py';
    if (/\bjavascript\b|\bjs\b/.test(qn)) return 'js';
    if (/\bcss\b/.test(qn)) return 'css';
    if (/\bhtml\b/.test(qn)) return 'html';
    return null;
  }

  const NOMBRE_LANG = { py: 'Python', js: 'JavaScript', html: 'HTML', css: 'CSS', web: 'JavaScript', java: 'Java', kotlin: 'Kotlin', swift: 'Swift', luau: 'Luau', c: 'C', cpp: 'C++', csharp: 'C#', sql: 'SQL', apis: 'APIs web', webs: 'Webs', gen: 'programación' };
  const COMPILADOS_IA = ['java', 'kotlin', 'swift', 'luau', 'c', 'cpp', 'csharp'];

  function construir() {
    if (S.idx) return S.idx;
    const docs = [];
    const agregar = d => {
      const tf = {};
      const toks = [].concat(palabras(d.tit), palabras(d.tit), palabras(d.tit), palabras(d.claves || ''), palabras(d.claves || ''), palabras(d.cuerpo || ''));
      toks.forEach(t => { tf[t] = (tf[t] || 0) + 1; });
      d.tf = tf;
      d.len = toks.length;
      d.frases = (d.claves || '').split('|').map(norm).filter(Boolean);
      docs.push(d);
    };
    (typeof IA_TEMAS !== 'undefined' ? IA_TEMAS : []).forEach(t => agregar({ tipo: 'tema', id: t[0], lang: t[1], tit: t[2], claves: t[3], cuerpo: t[4], ej: t[5], peso: 1.25 }));
    if (typeof CURSOS !== 'undefined') {
      Object.keys(CURSOS).forEach(cid => {
        CURSOS[cid].unidades.forEach(u => {
          u.lecciones.forEach(l => {
            l.ej.forEach(e => {
              if (e.t === 'info' && (e.p || e.c)) agregar({ tipo: 'info', id: e.id, lang: e.lang === 'web' ? 'js' : e.lang, tit: String(e.h || '').replace(/`/g, ''), claves: l.titulo, cuerpo: e.p || '', ej: e.c || '', uid: u.id, leccion: l.titulo, peso: 1 });
              else if (e.t === 'op' && e.e) agregar({ tipo: 'op', id: e.id, lang: e.lang === 'web' ? 'js' : e.lang, tit: String(e.q || '').replace(/`/g, ''), claves: '', cuerpo: e.e, ej: '', uid: u.id, leccion: l.titulo, peso: 0.55 });
            });
          });
        });
      });
    }
    if (typeof CHULETA !== 'undefined') {
      ['html', 'css', 'js', 'py', 'java', 'kotlin', 'swift', 'luau', 'c', 'cpp', 'csharp', 'sql'].forEach(lang => (CHULETA[lang] || []).forEach(e => agregar({ tipo: 'chuleta', id: lang + ':' + e.s, lang, tit: e.n, claves: e.s, cuerpo: e.d || '', ej: e.c || '', peso: 0.95 })));
    }
    const df = {};
    docs.forEach(d => Object.keys(d.tf).forEach(t => { df[t] = (df[t] || 0) + 1; }));
    const prom = docs.reduce((s, d) => s + d.len, 0) / Math.max(1, docs.length);
    S.idx = { docs, df, prom, n: docs.length };
    return S.idx;
  }

  function buscar(q, lang, n) {
    const ix = construir();
    const qn = norm(q);
    const toks = Array.from(new Set(palabras(q)));
    const pedido = lenguajeDe(qn);
    const res = [];
    ix.docs.forEach(d => {
      let s = 0;
      toks.forEach(t => {
        const f = d.tf[t];
        if (!f) return;
        const idf = Math.log(1 + (ix.n - ix.df[t] + 0.5) / (ix.df[t] + 0.5));
        s += idf * (f * 2.4) / (f + 1.4 * (0.4 + 0.6 * d.len / ix.prom));
      });
      d.frases.forEach(f => {
        if (f.length < 2) return;
        const simb = /[^a-z0-9ñ ]/.test(f);
        if (simb ? qn.includes(f) : (' ' + qn.replace(/[^a-z0-9ñ_ ]/g, ' ') + ' ').includes(' ' + f + ' ')) s += 4 + Math.min(6, f.length / 3);
      });
      if (!s) return;
      s *= d.peso;
      if (pedido) {
        if (d.lang === pedido) s *= 1.7;
        else if (d.lang !== 'gen') s *= 0.45;
      } else if (lang && d.lang === lang) s *= 1.25;
      res.push({ d, s });
    });
    res.sort((a, b) => b.s - a.s);
    return res.slice(0, n || 5);
  }

  function lineasDe(code) {
    return String(code || '').replace(/\r/g, '').split('\n');
  }

  function cerrarDe(c) {
    return { '(': ')', '[': ']', '{': '}' }[c];
  }

  function balance(code, lang) {
    const out = [];
    const pila = [];
    const PAR = { '(': ')', '[': ']', '{': '}' };
    const ABRE = { ')': '(', ']': '[', '}': '{' };
    let i = 0, ln = 1, cad = null, cadLn = 0;
    const n = code.length;
    while (i < n) {
      const c = code[i];
      if (cad) {
        if (c === '\\') {
          i += 2;
          continue;
        }
        if (c === '\n') {
          if (cad.length === 1 && cad !== '`') {
            out.push({ l: cadLn, m: 'Abriste comillas ' + cad + ' y no las cerraste en esa línea.', p: 'Cierra el texto con la misma comilla: ' + cad + 'texto' + cad + '.' });
            cad = null;
          }
          ln++;
          i++;
          continue;
        }
        if (code.startsWith(cad, i)) {
          i += cad.length;
          cad = null;
          continue;
        }
        i++;
        continue;
      }
      if (c === '\n') {
        ln++;
        i++;
        continue;
      }
      if (lang === 'py' && c === '#') {
        while (i < n && code[i] !== '\n') i++;
        continue;
      }
      if (lang === 'js' && c === '/' && code[i + 1] === '/') {
        while (i < n && code[i] !== '\n') i++;
        continue;
      }
      if ((lang === 'js' || lang === 'css') && c === '/' && code[i + 1] === '*') {
        const f = code.indexOf('*/', i + 2);
        const fin = f < 0 ? n : f + 2;
        ln += (code.slice(i, fin).match(/\n/g) || []).length;
        i = fin;
        continue;
      }
      if (lang === 'py' && (code.startsWith('"""', i) || code.startsWith("'''", i))) {
        cad = code.substr(i, 3);
        cadLn = ln;
        i += 3;
        continue;
      }
      if (c === '"' || c === "'" || (lang === 'js' && c === '`')) {
        cad = c;
        cadLn = ln;
        i++;
        continue;
      }
      if (PAR[c]) pila.push({ c, ln });
      else if (ABRE[c]) {
        const t = pila.pop();
        if (!t) out.push({ l: ln, m: 'Sobra un ' + c + ': no hay nada abierto que cerrar.', p: 'Bórralo o revisa si te faltó abrir ' + ABRE[c] + ' antes.' });
        else if (PAR[t.c] !== c) {
          out.push({ l: ln, m: 'Cerraste con ' + c + ' pero lo último abierto fue ' + t.c + ' (línea ' + t.ln + ').', p: 'Cada símbolo se cierra con su pareja: ( ) [ ] { }.' });
        }
      }
      i++;
    }
    if (cad) out.push({ l: cadLn, m: 'Unas comillas ' + cad + ' nunca se cerraron.', p: 'Busca dónde termina el texto y cierra las comillas.' });
    pila.forEach(t => out.push({ l: t.ln, m: 'Abriste ' + t.c + ' y nunca lo cerraste.', p: 'Agrega ' + PAR[t.c] + ' donde termina.' }));
    return out;
  }

  const PY_BUILTINS = ['print', 'input', 'int', 'float', 'str', 'len', 'range', 'list', 'dict', 'set', 'tuple', 'type', 'abs', 'min', 'max', 'sum', 'round', 'sorted', 'reversed', 'enumerate', 'zip', 'open', 'bool', 'isinstance', 'map', 'filter', 'any', 'all', 'chr', 'ord', 'help', 'super', 'object', 'format', 'pow', 'divmod', 'id', 'iter', 'next', 'exit', 'quit', 'random', 'math', 'time', 'self', 'Exception', 'ValueError', 'TypeError', 'KeyError', 'IndexError', 'ZeroDivisionError', 'NameError', 'append', 'upper', 'lower', 'split', 'strip', 'replace', 'join', 'items', 'keys', 'values'];
  const PY_KW = ['if', 'elif', 'else', 'for', 'while', 'def', 'class', 'return', 'import', 'from', 'as', 'in', 'not', 'and', 'or', 'is', 'None', 'True', 'False', 'try', 'except', 'finally', 'with', 'pass', 'break', 'continue', 'lambda', 'global', 'nonlocal', 'yield', 'raise', 'del', 'assert', 'async', 'await'];
  const PY_KWARGS = ['end', 'sep', 'key', 'reverse', 'step', 'file', 'flush', 'start', 'default'];

  function limpiaPy(l) {
    return l.replace(/([rbfuRBFU]{0,2})("""|'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g, '""').replace(/#.*$/, '');
  }

  function anaPy(code) {
    const out = balance(code, 'py');
    const lineas = lineasDe(code);
    const asignadas = new Set(), numericas = new Set(), deInput = new Set();
    let prevInd = 0, prevColon = false, hay = false, abiertos = 0;
    const lim = lineas.map(limpiaPy);
    lim.forEach(l => {
      let m;
      const re = /\bfor\s+(\w+)(?:\s*,\s*(\w+))?\s+in\b/g;
      while ((m = re.exec(l))) {
        asignadas.add(m[1]);
        if (m[2]) asignadas.add(m[2]);
      }
      const re2 = /\bas\s+(\w+)/g;
      while ((m = re2.exec(l))) asignadas.add(m[1]);
      if ((m = l.match(/^\s*def\s+(\w+)\s*\(([^)]*)\)/))) {
        asignadas.add(m[1]);
        m[2].split(',').map(x => x.replace(/[=:].*$/, '').replace(/\*/g, '').trim()).filter(Boolean).forEach(x => asignadas.add(x));
      }
      if ((m = l.match(/^\s*class\s+(\w+)/))) asignadas.add(m[1]);
      if ((m = l.match(/^\s*import\s+([\w\s,]+)/))) m[1].split(',').forEach(x => asignadas.add(x.trim().split(/\s+/).pop()));
      if ((m = l.match(/^\s*from\s+\w+\s+import\s+([\w\s,*]+)/))) m[1].split(',').forEach(x => asignadas.add(x.trim().split(/\s+/).pop()));
      if ((m = l.match(/\blambda\s+([\w\s,]*):/))) m[1].split(',').forEach(x => asignadas.add(x.trim()));
      if ((m = l.match(/^\s*([\w\s,]+?)\s*=(?!=)\s*(.*)$/))) {
        const nombres = m[1].split(',').map(x => x.trim()).filter(x => /^\w+$/.test(x));
        nombres.forEach(x => asignadas.add(x));
        const v = m[2].trim();
        if (nombres.length === 1) {
          if (/^(int|float|len|sum|round|abs)\(|^-?\d/.test(v)) numericas.add(nombres[0]);
          if (/^input\(/.test(v)) deInput.add(nombres[0]);
        }
      }
      if ((m = l.match(/^\s*(\w+)\s*(\+|-|\*|\/)=/))) asignadas.add(m[1]);
    });
    lineas.forEach((raw, k) => {
      const n = k + 1;
      const l = lim[k];
      const t = l.trim();
      if (!t) return;
      const ind = raw.match(/^[ \t]*/)[0];
      const iw = ind.replace(/\t/g, '    ').length;
      const continua = abiertos > 0;
      if (/\t/.test(ind) && / /.test(ind)) out.push({ l: n, m: 'Mezclaste tabulador y espacios en la sangría.', p: 'Usa solo espacios: 4 por cada nivel.' });
      if (!continua) {
        if (prevColon && iw <= prevInd) out.push({ l: n, m: 'Después de una línea que termina en : esta línea necesita sangría.', p: 'Agrega 4 espacios al inicio para meterla dentro del bloque.', tipo: 'IndentationError' });
        else if (!prevColon && hay && iw > prevInd) out.push({ l: n, m: 'Esta línea tiene espacios de más al inicio.', p: 'Quita la sangría o revisa si a la línea de arriba le faltan los dos puntos.', tipo: 'IndentationError' });
        else if (!hay && iw > 0) out.push({ l: n, m: 'La primera línea no debe llevar espacios al inicio.', p: 'Bórralos para que empiece pegada a la izquierda.', tipo: 'IndentationError' });
      }
      let m;
      if ((m = t.match(/^(if|elif|else|for|while|def|class|try|except|finally|with)\b/)) && !/:/.test(t)) out.push({ l: n, m: 'A la línea del ' + m[1] + ' le faltan los dos puntos : al final.', p: 'En Python, if, for, while, def y else siempre terminan con :.', tipo: 'SyntaxError' });
      if (/^else\s+if\b/.test(t)) out.push({ l: n, m: 'En Python no existe else if.', p: 'Se escribe elif.', tipo: 'SyntaxError' });
      if (/^print\s+[^\s(=.]/.test(t)) out.push({ l: n, m: 'print necesita paréntesis.', p: 'Escribe print(...) con lo que quieras mostrar dentro.', tipo: 'SyntaxError' });
      if (/\bconsole\.log\b/.test(t)) out.push({ l: n, m: 'console.log es de JavaScript.', p: 'En Python se muestra con print().', tipo: 'NameError' });
      if (/^(let|const|var)\s+\w+/.test(t)) out.push({ l: n, m: 'En Python no se usa let, const ni var.', p: 'Crea la variable así: nombre = valor.', tipo: 'SyntaxError' });
      if (/^function\s+\w+/.test(t)) out.push({ l: n, m: 'function es de JavaScript.', p: 'En Python las funciones se crean con def nombre():', tipo: 'SyntaxError' });
      if (/^\/\//.test(raw.trim())) out.push({ l: n, m: 'En Python los comentarios no empiezan con //.', p: 'Usa # para comentar.', tipo: 'SyntaxError' });
      if (/(^|[^\w.])(true|false|null|undefined)\b/.test(t)) out.push({ l: n, m: 'En Python se escribe True, False y None (con mayúscula inicial).', p: 'Cambia true por True, false por False y null por None.', tipo: 'NameError' });
      if (/&&|\|\|/.test(t)) out.push({ l: n, m: 'Python no usa && ni ||.', p: 'Usa and y or.', tipo: 'SyntaxError' });
      if (/(^|[^=!<>])!(?!=)/.test(t)) out.push({ l: n, m: 'Python no usa ! para negar.', p: 'Usa not, por ejemplo: if not listo:', tipo: 'SyntaxError' });
      if (/\{\s*$/.test(t) && /^(if|for|while|def|else|elif)\b/.test(t)) out.push({ l: n, m: 'Python no usa llaves para los bloques.', p: 'Termina la línea con : y escribe el bloque con sangría.', tipo: 'SyntaxError' });
      if (/^\}\s*$/.test(t)) out.push({ l: n, m: 'Python no usa } para cerrar bloques.', p: 'Bórrala: el bloque termina cuando quitas la sangría.', tipo: 'SyntaxError' });
      if (/\.push\(/.test(t)) out.push({ l: n, m: 'Las listas de Python no tienen push().', p: 'Usa append(): lista.append(valor).', tipo: 'AttributeError' });
      if (/\.length\b/.test(t)) out.push({ l: n, m: '.length es de JavaScript.', p: 'En Python el largo se mide con len(lista).', tipo: 'AttributeError' });
      if (/\.(toUpperCase|toLowerCase)\(/.test(t)) out.push({ l: n, m: 'Ese método es de JavaScript.', p: 'En Python se usa upper() o lower().', tipo: 'AttributeError' });
      if ((m = t.match(/^(If|Elif|Else|For|While|Def|Print|Return|Import|Class|Input)\b/))) out.push({ l: n, m: 'Python distingue mayúsculas: ' + m[1] + ' no existe.', p: 'Escríbelo en minúsculas: ' + m[1].toLowerCase() + '.', tipo: 'NameError' });
      if (/^(if|elif|while)\b/.test(t)) {
        const cond = t.replace(/^\w+/, '').replace(/:\s*$/, '');
        if (/(^|[^=!<>])=(?!=)/.test(cond)) out.push({ l: n, m: 'En la condición usaste un solo =.', p: 'Para comparar se usa ==; un solo = sirve para guardar.', tipo: 'SyntaxError' });
      }
      const reCat = /""\s*\+\s*(\w+)|(\w+)\s*\+\s*""/g;
      let cat;
      while ((cat = reCat.exec(t))) {
        const v = cat[1] || cat[2];
        if (numericas.has(v)) {
          out.push({ l: n, m: 'Estás uniendo texto con el número ' + v + '.', p: 'Conviértelo con str(' + v + ') o usa un f-string: f"... {' + v + '}".', tipo: 'TypeError' });
          break;
        }
        reCat.lastIndex = cat.index + 2;
      }
      deInput.forEach(v => {
        if (new RegExp('\\b' + v + '\\s*[-*/%]|[-*/%]\\s*' + v + '\\b|\\b' + v + '\\s*\\+\\s*\\d|\\d\\s*\\+\\s*' + v + '\\b').test(t)) out.push({ l: n, m: v + ' viene de input(), así que es texto.', p: 'Conviértelo con int(' + v + ') o float(' + v + ') antes de hacer cuentas.', tipo: 'TypeError' });
      });
      prevColon = /:\s*$/.test(t) || /^(if|elif|else|for|while|def|class|try|except|finally|with)\b/.test(t);
      prevInd = continua ? prevInd : iw;
      hay = true;
      abiertos += (t.match(/[([{]/g) || []).length - (t.match(/[)\]}]/g) || []).length;
      if (abiertos < 0) abiertos = 0;
    });
    const conocidas = PY_BUILTINS.concat(PY_KW, Array.from(asignadas));
    const vistos = new Set();
    lim.forEach((l, k) => {
      const re = /(^|[^.\w])([A-Za-z_]\w*)\b(?!\s*=(?!=))/g;
      let m;
      while ((m = re.exec(l))) {
        const w = m[2];
        if (w.length < 3 || vistos.has(w) || PY_KWARGS.indexOf(w) >= 0 || conocidas.indexOf(w) >= 0) continue;
        vistos.add(w);
        const p = parecido(w, conocidas, w.length > 5 ? 2 : 1);
        if (p) out.push({ l: k + 1, m: 'Escribiste ' + w + ', pero ese nombre no existe.', p: '¿Quisiste decir ' + p + '?', tipo: 'NameError' });
      }
    });
    return ordenar(out);
  }

  const JS_CONOCIDAS = ['console', 'log', 'error', 'warn', 'document', 'querySelector', 'querySelectorAll', 'getElementById', 'getElementsByClassName', 'addEventListener', 'removeEventListener', 'textContent', 'innerHTML', 'innerText', 'value', 'style', 'classList', 'add', 'remove', 'toggle', 'contains', 'function', 'return', 'length', 'push', 'pop', 'shift', 'unshift', 'map', 'filter', 'forEach', 'reduce', 'find', 'includes', 'indexOf', 'join', 'split', 'slice', 'splice', 'toUpperCase', 'toLowerCase', 'trim', 'replace', 'Math', 'random', 'floor', 'ceil', 'round', 'parseInt', 'parseFloat', 'Number', 'String', 'Boolean', 'Array', 'Object', 'JSON', 'stringify', 'parse', 'setTimeout', 'setInterval', 'clearInterval', 'alert', 'prompt', 'confirm', 'const', 'let', 'var', 'true', 'false', 'null', 'undefined', 'if', 'else', 'for', 'while', 'switch', 'case', 'break', 'continue', 'new', 'this', 'class', 'constructor', 'async', 'await', 'fetch', 'then', 'localStorage', 'setItem', 'getItem', 'createElement', 'appendChild', 'append', 'preventDefault', 'target', 'key', 'event', 'window', 'keys', 'values', 'entries', 'typeof', 'of', 'in', 'sort', 'reverse', 'concat', 'every', 'some', 'max', 'min', 'abs', 'sqrt', 'pow', 'toFixed', 'padStart', 'repeat', 'startsWith', 'endsWith', 'charAt', 'Date', 'now', 'catch', 'try', 'throw', 'default', 'export', 'import', 'delete', 'void', 'NaN', 'Infinity', 'isNaN', 'checked', 'disabled', 'dataset', 'body', 'head', 'src', 'href', 'id', 'className', 'setAttribute', 'getAttribute', 'children', 'parentElement', 'closest', 'matches', 'focus', 'click', 'submit', 'input', 'change', 'keydown', 'keyup', 'width', 'height', 'color', 'display', 'background', 'backgroundColor', 'fontSize', 'transform', 'opacity', 'top', 'left', 'getContext', 'fillRect', 'fillStyle', 'requestAnimationFrame', 'resolve', 'reject', 'Promise', 'json', 'text', 'status', 'ok', 'name', 'message', 'toString', 'Set', 'Map', 'has', 'get', 'set', 'size', 'clear', 'at', 'fill', 'from', 'isArray', 'PI', 'sin', 'cos', 'trunc', 'sign', 'cbrt', 'hypot', 'log2', 'log10', 'exp', 'assign', 'freeze', 'yield', 'super', 'extends', 'static', 'get', 'instanceof', 'debugger', 'with', 'do', 'finally', 'Error', 'clearTimeout', 'React', 'ReactDOM', 'createRoot', 'render', 'useState', 'useEffect', 'props', 'onClick', 'onChange', 'onSubmit', 'Fragment', 'require', 'module', 'exports', 'process', 'readFileSync', 'writeFileSync', 'appendFileSync', 'existsSync', 'readdirSync', 'createServer', 'listen', 'end', 'url', 'method', 'headers', 'stream', 'srcObject', 'mediaDevices', 'getUserMedia', 'geolocation', 'getCurrentPosition', 'coords', 'latitude', 'longitude', 'accuracy', 'Notification', 'requestPermission', 'permission', 'beginPath', 'arc', 'stroke', 'clearRect', 'fillText', 'strokeStyle', 'lineWidth', 'font', 'offsetX', 'offsetY', 'buttons', 'navigator', 'clipboard', 'writeText', 'readText', 'speechSynthesis', 'getFullYear', 'getMonth', 'getDate', 'getDay', 'getHours', 'getMinutes', 'getSeconds', 'getTime', 'toLocaleDateString', 'toLocaleTimeString', 'toLocaleString', 'dayjs', 'confetti', 'delete', 'previousElementSibling', 'nextElementSibling', '__mod', '__def', '__modulo', 'utf8', 'encodeURIComponent'];

  function limpiaJs(l) {
    return l.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""').replace(/\/\/.*$/, '');
  }

  function traducirSyntax(msg) {
    const m = String(msg || '');
    if (/missing \) after argument list/i.test(m)) return 'Falta cerrar un paréntesis ) al llamar una función.';
    if (/Unexpected end of input/i.test(m)) return 'El código terminó antes de tiempo: falta cerrar una llave }, un paréntesis ) o un corchete ].';
    if (/Invalid or unexpected token/i.test(m)) return 'Hay un símbolo inválido o unas comillas sin cerrar.';
    if (/Unexpected identifier/i.test(m)) return 'Hay una palabra en un lugar donde no se esperaba (¿falta una coma, un paréntesis o un operador?).';
    if (/Unexpected string/i.test(m)) return 'Hay un texto entre comillas en un lugar donde no se esperaba (¿falta una coma o un +?).';
    if (/Unexpected number/i.test(m)) return 'Hay un número en un lugar donde no se esperaba.';
    if (/Unexpected token '?\)'?/i.test(m)) return 'Sobra un paréntesis ) o falta algo antes de él.';
    if (/Unexpected token '?\}'?/i.test(m)) return 'Sobra una llave } o falta algo antes de ella.';
    if (/Unexpected token/i.test(m)) return 'Hay un símbolo que no debería estar ahí.';
    if (/has already been declared/i.test(m)) return 'Declaraste dos veces la misma variable. Usa let o const solo la primera vez.';
    if (/Missing initializer in const/i.test(m)) return 'Una const necesita un valor desde el inicio: const x = valor;';
    if (/Illegal return/i.test(m)) return 'return solo puede ir dentro de una función.';
    if (/await is only valid/i.test(m)) return 'await solo funciona dentro de una función async.';
    return 'El código tiene un error de escritura.';
  }

  function anaJs(code) {
    const out = balance(code, 'js');
    const lineas = lineasDe(code);
    const lim = lineas.map(limpiaJs);
    const declaradas = new Set(), consts = new Set();
    lim.forEach(l => {
      let m;
      const re = /\b(const|let|var)\s+(\{[^}]*\}|\[[^\]]*\]|\w+)/g;
      while ((m = re.exec(l))) {
        const nombres = m[2].replace(/[{}[\]]/g, '').split(',').map(x => x.split(':').pop().trim()).filter(x => /^\w+$/.test(x));
        nombres.forEach(x => {
          declaradas.add(x);
          if (m[1] === 'const') consts.add(x);
        });
      }
      if ((m = l.match(/\bfunction\s+(\w+)?\s*\(([^)]*)\)/))) {
        if (m[1]) declaradas.add(m[1]);
        m[2].split(',').map(x => x.replace(/=.*$/, '').trim()).filter(Boolean).forEach(x => declaradas.add(x));
      }
      const re2 = /\(?([\w\s,]*)\)?\s*=>/g;
      while ((m = re2.exec(l))) m[1].split(',').map(x => x.trim()).filter(x => /^\w+$/.test(x)).forEach(x => declaradas.add(x));
      if ((m = l.match(/\bclass\s+(\w+)/))) declaradas.add(m[1]);
      if ((m = l.match(/\bcatch\s*\(\s*(\w+)/))) declaradas.add(m[1]);
    });
    if (!out.length) {
      try {
        new Function(code);
      } catch (e) {
        if (e && e.name === 'SyntaxError') out.push({ l: 0, m: traducirSyntax(e.message), p: 'Revisa paréntesis, llaves, comas y comillas.', tipo: 'SyntaxError' });
      }
    }
    lineas.forEach((raw, k) => {
      const n = k + 1;
      const t = lim[k].trim();
      if (!t) return;
      let m;
      if (/(^|[^.\w])print\s*\(/.test(t) && !declaradas.has('print')) out.push({ l: n, m: 'print() no existe en JavaScript.', p: 'Para mostrar algo usa console.log().', tipo: 'ReferenceError' });
      if (/^def\s+\w+/.test(t)) out.push({ l: n, m: 'def es de Python.', p: 'En JavaScript escribe function nombre() { }.', tipo: 'SyntaxError' });
      if (/\belif\b/.test(t)) out.push({ l: n, m: 'elif es de Python.', p: 'En JavaScript se escribe else if.', tipo: 'SyntaxError' });
      if (/(^|[^.\w])(True|False|None)\b/.test(t)) out.push({ l: n, m: 'En JavaScript se escribe true, false y null en minúsculas.', p: 'Cambia True por true, False por false y None por null.', tipo: 'ReferenceError' });
      if (/^#/.test(raw.trim())) out.push({ l: n, m: 'En JavaScript los comentarios no empiezan con #.', p: 'Usa // para comentar.', tipo: 'SyntaxError' });
      if (/^(\}\s*)?(if|for|while|else|function)\b.*:\s*$/.test(t) && !/\?/.test(t)) out.push({ l: n, m: 'JavaScript no usa dos puntos para abrir bloques.', p: 'Abre el bloque con { y ciérralo con }.', tipo: 'SyntaxError' });
      if (/^(\}\s*else\s+)?(if|while)\s+[^(\s]/.test(t)) out.push({ l: n, m: 'La condición debe ir entre paréntesis.', p: 'Escribe if (condición) { ... }.', tipo: 'SyntaxError' });
      if ((m = t.match(/^(?:\}\s*else\s+)?(?:if|while)\s*\((.*)\)/))) {
        const c = m[1];
        if (/(^|[^=!<>])=(?![=>])/.test(c)) out.push({ l: n, m: 'En la condición usaste un solo =.', p: 'Para comparar usa ===. Un solo = guarda un valor.' });
        if (/\b(and|or)\b/.test(c)) out.push({ l: n, m: 'JavaScript no usa and / or.', p: 'Usa && (y) y || (o).', tipo: 'SyntaxError' });
        if (/(^|[^=!])==(?!=)/.test(c) || /!=(?!=)/.test(c)) out.push({ l: n, m: 'Usaste == o != en la comparación.', p: 'Mejor usa === y !== para comparar sin sorpresas.', consejo: true });
      }
      if (/getElementById\(\s*""/.test(t) && /getElementById\(\s*["']#/.test(raw)) out.push({ l: n, m: 'getElementById recibe el id sin #.', p: 'Escribe getElementById("titulo"), no "#titulo".' });
      if (/addEventListener\(\s*["']on\w+/.test(raw)) out.push({ l: n, m: 'El nombre del evento va sin "on".', p: 'Usa "click" en lugar de "onclick".' });
      if ((m = t.match(/^(\w+)\s*(?:[-+*/%]?=(?!=)|\+\+|--)/)) && consts.has(m[1]) && !/^(const|let|var)\b/.test(t)) out.push({ l: n, m: m[1] + ' es const y no se puede cambiar.', p: 'Si necesitas cambiarla, declárala con let.', tipo: 'TypeError' });
      if ((m = t.match(/^(\w+)\s*=(?![=>])/)) && !declaradas.has(m[1]) && JS_CONOCIDAS.indexOf(m[1]) < 0) out.push({ l: n, m: 'Usas ' + m[1] + ' sin declararla.', p: 'Créala primero con let ' + m[1] + ' = ... (o const si no cambia).', consejo: true });
    });
    const conocidas = JS_CONOCIDAS.concat(Array.from(declaradas));
    const vistos = new Set();
    lim.forEach((l, k) => {
      const re = /([A-Za-z_$][\w$]*)/g;
      let m;
      while ((m = re.exec(l))) {
        const w = m[1];
        if (w.length < 3 || vistos.has(w) || conocidas.indexOf(w) >= 0) continue;
        vistos.add(w);
        const igual = conocidas.find(x => x.toLowerCase() === w.toLowerCase());
        if (igual) {
          out.push({ l: k + 1, m: 'JavaScript distingue mayúsculas: escribiste ' + w + '.', p: 'Se escribe ' + igual + '.', tipo: 'TypeError' });
          continue;
        }
        if (l[m.index - 1] === '.' || /^\s*\(/.test(l.slice(m.index + w.length))) {
          const p = parecido(w, conocidas, w.length > 6 ? 2 : 1);
          if (p) out.push({ l: k + 1, m: 'Escribiste ' + w + ' y no existe.', p: '¿Quisiste decir ' + p + '?', tipo: 'TypeError' });
        } else if (!declaradas.has(w)) {
          const p = parecido(w, Array.from(declaradas).concat(['console', 'document', 'function', 'return', 'Math', 'length']), w.length > 6 ? 2 : 1);
          if (p) out.push({ l: k + 1, m: 'Escribiste ' + w + ' y no existe.', p: '¿Quisiste decir ' + p + '?', tipo: 'ReferenceError' });
        }
      }
    });
    return ordenar(out);
  }

  const HTML_VACIAS = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'];
  const HTML_TAGS = HTML_VACIAS.concat(['html', 'head', 'body', 'title', 'style', 'script', 'noscript', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'a', 'ul', 'ol', 'li', 'div', 'span', 'button', 'form', 'label', 'textarea', 'select', 'option', 'optgroup', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'caption', 'header', 'footer', 'nav', 'main', 'section', 'article', 'aside', 'figure', 'figcaption', 'strong', 'em', 'b', 'i', 'u', 's', 'small', 'mark', 'code', 'pre', 'blockquote', 'q', 'cite', 'iframe', 'video', 'audio', 'canvas', 'svg', 'path', 'circle', 'rect', 'g', 'line', 'polyline', 'polygon', 'text', 'ellipse', 'defs', 'use', 'details', 'summary', 'dialog', 'template', 'sup', 'sub', 'abbr', 'time', 'address', 'dl', 'dt', 'dd', 'fieldset', 'legend', 'picture', 'object', 'colgroup', 'map', 'progress', 'meter', 'output', 'datalist', 'del', 'ins', 'kbd', 'samp', 'var', 'bdi', 'bdo', 'data', 'search', 'hgroup', 'menu', 'center', 'font']);

  const HTML_ALIAS = { hl: 'h1', hi: 'h1', h7: 'h6', pp: 'p', imge: 'img', image: 'img', imagen: 'img', buton: 'button', boton: 'button', titel: 'title', titulo: 'title', boddy: 'body', cuerpo: 'body', heder: 'header', fotter: 'footer', parrafo: 'p', lista: 'ul', enlace: 'a', link: 'a', negrita: 'strong', tabla: 'table', fila: 'tr', celda: 'td', formulario: 'form', caja: 'div' };

  function anaHtml(code) {
    const out = [];
    const pila = [];
    const lineaDe = i => code.slice(0, i).split('\n').length;
    const re = /<!--[\s\S]*?(?:-->|$)|<!DOCTYPE[^>]*>|<(\/?)([a-zA-Z][\w-]*)([^<>]*?)(\/?)>/gi;
    let m;
    while ((m = re.exec(code))) {
      if (!m[2]) continue;
      const cierre = m[1] === '/';
      const nom = m[2].toLowerCase();
      const ln = lineaDe(m.index);
      if (!cierre && (nom === 'script' || nom === 'style')) {
        const f = code.toLowerCase().indexOf('</' + nom, re.lastIndex);
        if (f < 0) {
          out.push({ l: ln, m: 'Abriste <' + nom + '> y nunca lo cerraste.', p: 'Agrega </' + nom + '> al final.' });
          break;
        }
        re.lastIndex = f;
        pila.push({ nom, l: ln });
        continue;
      }
      if (cierre) {
        if (HTML_TAGS.indexOf(nom) < 0 && nom.indexOf('-') < 0) continue;
        if (HTML_VACIAS.indexOf(nom) >= 0) {
          out.push({ l: ln, m: '<' + nom + '> no lleva etiqueta de cierre.', p: 'Borra </' + nom + '>: ' + nom + ' se escribe solo como <' + nom + '>.' });
          continue;
        }
        let k = pila.length - 1;
        while (k >= 0 && pila[k].nom !== nom) k--;
        if (k < 0) {
          out.push({ l: ln, m: 'Sobra </' + nom + '>: no hay un <' + nom + '> abierto.', p: 'Bórralo o revisa si escribiste bien la etiqueta de apertura.' });
          continue;
        }
        for (let j = pila.length - 1; j > k; j--) {
          if (['p', 'li', 'td', 'th', 'tr', 'option'].indexOf(pila[j].nom) < 0) out.push({ l: pila[j].l, m: 'Abriste <' + pila[j].nom + '> y no lo cerraste antes de </' + nom + '>.', p: 'Agrega </' + pila[j].nom + '> en el lugar correcto.' });
        }
        pila.length = k;
        continue;
      }
      if (HTML_TAGS.indexOf(nom) < 0 && nom.indexOf('-') < 0) {
        const p = HTML_ALIAS[nom] || parecido(nom, HTML_TAGS, 2);
        out.push({ l: ln, m: 'La etiqueta <' + nom + '> no existe en HTML.', p: p ? '¿Quisiste decir <' + p + '>?' : 'Revisa cómo la escribiste.' });
      }
      const attrs = m[3] || '';
      if (((attrs.match(/"/g) || []).length % 2) === 1) out.push({ l: ln, m: 'En <' + nom + '> hay unas comillas sin cerrar.', p: 'Cada valor va entre dos comillas: atributo="valor".' });
      if (/\s=|=\s/.test(attrs) && /\w\s*=\s*["']/.test(attrs) && /\s=\s/.test(attrs)) out.push({ l: ln, m: 'En <' + nom + '> hay espacios alrededor del =.', p: 'Escribe los atributos pegados: href="...".', consejo: true });
      if (nom === 'img' && !/\balt\s*=/.test(attrs)) out.push({ l: ln, m: 'A la imagen le falta el atributo alt.', p: 'Agrega alt="descripción" para quien no puede verla.', consejo: true });
      if (nom === 'img' && !/\bsrc\s*=/.test(attrs)) out.push({ l: ln, m: 'A la imagen le falta src.', p: 'src dice qué archivo mostrar: src="foto.png".' });
      if (nom === 'a' && !/\bhref\s*=/.test(attrs)) out.push({ l: ln, m: 'Al enlace le falta href.', p: 'href dice a dónde lleva: href="https://...".', consejo: true });
      if (nom === 'p' && pila.some(x => x.nom === 'p')) out.push({ l: ln, m: 'Pusiste un <p> dentro de otro <p>.', p: 'Cierra el primer párrafo con </p> antes de abrir otro.' });
      if (HTML_VACIAS.indexOf(nom) < 0 && m[4] !== '/' && HTML_TAGS.indexOf(nom) >= 0) pila.push({ nom, l: ln });
    }
    pila.forEach(x => {
      if (['html', 'head', 'body'].indexOf(x.nom) >= 0) return;
      out.push({ l: x.l, m: 'Abriste <' + x.nom + '> y nunca lo cerraste.', p: 'Agrega </' + x.nom + '> donde termina su contenido.', consejo: ['p', 'li'].indexOf(x.nom) >= 0 });
    });
    return ordenar(out);
  }

  const CSS_PROPS = 'align-content align-items align-self all animation animation-delay animation-direction animation-duration animation-fill-mode animation-iteration-count animation-name animation-play-state animation-timing-function aspect-ratio backdrop-filter backface-visibility background background-attachment background-blend-mode background-clip background-color background-image background-origin background-position background-repeat background-size block-size border border-block border-bottom border-bottom-color border-bottom-left-radius border-bottom-right-radius border-bottom-style border-bottom-width border-collapse border-color border-image border-inline border-left border-left-color border-left-style border-left-width border-radius border-right border-right-color border-right-style border-right-width border-spacing border-style border-top border-top-color border-top-left-radius border-top-right-radius border-top-style border-top-width border-width bottom box-shadow box-sizing break-inside caption-side caret-color clear clip-path color column-count column-gap columns content counter-increment counter-reset cursor direction display empty-cells filter flex flex-basis flex-direction flex-flow flex-grow flex-shrink flex-wrap float font font-family font-size font-style font-variant font-weight gap grid grid-area grid-auto-columns grid-auto-flow grid-auto-rows grid-column grid-column-end grid-column-start grid-gap grid-row grid-row-end grid-row-start grid-template grid-template-areas grid-template-columns grid-template-rows height hyphens image-rendering inline-size inset isolation justify-content justify-items justify-self left letter-spacing line-height list-style list-style-image list-style-position list-style-type margin margin-block margin-bottom margin-inline margin-left margin-right margin-top max-height max-width min-height min-width mix-blend-mode object-fit object-position opacity order outline outline-color outline-offset outline-style outline-width overflow overflow-wrap overflow-x overflow-y padding padding-block padding-bottom padding-inline padding-left padding-right padding-top perspective place-content place-items place-self pointer-events position quotes resize right rotate row-gap scale scroll-behavior scroll-snap-align scroll-snap-type tab-size table-layout text-align text-decoration text-decoration-color text-decoration-line text-decoration-style text-indent text-overflow text-shadow text-transform text-wrap top transform transform-origin transition transition-delay transition-duration transition-property transition-timing-function translate user-select vertical-align visibility white-space width will-change word-break word-spacing word-wrap writing-mode z-index accent-color appearance fill stroke stroke-width'.split(' ');
  const CSS_UNIDAD = ['width', 'height', 'max-width', 'min-width', 'max-height', 'min-height', 'margin', 'margin-top', 'margin-bottom', 'margin-left', 'margin-right', 'padding', 'padding-top', 'padding-bottom', 'padding-left', 'padding-right', 'font-size', 'top', 'left', 'right', 'bottom', 'gap', 'row-gap', 'column-gap', 'border-radius', 'border-width', 'letter-spacing', 'outline-width', 'inset', 'text-indent'];
  const CSS_MAL = { 'font-color': 'color', 'text-color': 'color', colour: 'color', 'background-colour': 'background-color', 'text-colour': 'color', 'font-bold': 'font-weight', 'text-size': 'font-size', 'border-color-radius': 'border-radius', 'align': 'text-align', 'size': 'font-size' };

  function anaCss(code) {
    const out = balance(code, 'css');
    const sinCom = code.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
    const lineas = lineasDe(sinCom);
    if (/<\/?style/i.test(code)) out.push({ l: 1, m: 'En CSS no van etiquetas <style>.', p: 'Escribe solo las reglas: selector { propiedad: valor; }.' });
    let prof = 0;
    const decls = [];
    lineas.forEach((l, k) => {
      const n = k + 1;
      const t = l.trim();
      if (!t) return;
      if (prof === 0 && t.indexOf('{') >= 0) {
        const sel = t.slice(0, t.indexOf('{'));
        if (/(^|[\s,>+~])[.#]\s/.test(sel)) out.push({ l: n, m: 'Después de . o # no va espacio en el selector.', p: 'Escribe .boton o #menu, todo junto.' });
        if (/[;:]\s*$/.test(sel.trim()) && !/:(hover|focus|active|root|first-child|last-child|nth-child|before|after|not|checked|visited)/.test(sel)) out.push({ l: n, m: 'El selector termina con un símbolo raro.', p: 'Antes de { solo va el selector, por ejemplo: h1 {' });
      }
      const resto = t.indexOf('{') >= 0 ? t.slice(t.lastIndexOf('{') + 1) : t;
      if ((prof > 0 || t.indexOf('{') >= 0) && !/^@/.test(t)) {
        resto.split(';').forEach((d, j, arr) => {
          const x = d.replace(/\}.*$/, '').trim();
          if (!x || /[{}]/.test(x)) return;
          decls.push({ l: n, x, fin: j < arr.length - 1, ultimaEnLinea: j === arr.length - 1 });
        });
      }
      prof += (t.match(/\{/g) || []).length - (t.match(/\}/g) || []).length;
      if (prof < 0) prof = 0;
    });
    const valido = (p, v) => {
      try { if (typeof CSS !== 'undefined' && CSS.supports) return CSS.supports(p, v); } catch (e) {}
      return true;
    };
    const existe = p => CSS_PROPS.indexOf(p) >= 0 || /^--|^-webkit-|^-moz-/.test(p) || (typeof CSS !== 'undefined' && CSS.supports && (() => { try { return CSS.supports(p, 'initial'); } catch (e) { return false; } })());
    decls.forEach((d, k) => {
      const x = d.x;
      let m;
      if ((m = x.match(/^([a-z-]+)\s*=\s*(.+)$/i))) {
        out.push({ l: d.l, m: 'En CSS se usa : (dos puntos), no =.', p: 'Escribe ' + m[1] + ': ' + m[2] + ';' });
        return;
      }
      if (x.indexOf(':') < 0) {
        if (/^[a-z-]+\s+\S/i.test(x)) out.push({ l: d.l, m: 'Falta : entre la propiedad y el valor.', p: 'Escribe propiedad: valor; por ejemplo color: red;' });
        else if (/^[a-z-]+$/i.test(x)) out.push({ l: d.l, m: 'La propiedad ' + x + ' no tiene valor.', p: 'Agrega : y un valor, por ejemplo ' + x + ': ...;' });
        return;
      }
      const prop = x.slice(0, x.indexOf(':')).trim().toLowerCase();
      const val = x.slice(x.indexOf(':') + 1).trim();
      if (!/^[a-z-]+$/.test(prop)) return;
      if (CSS_MAL[prop]) out.push({ l: d.l, m: 'La propiedad ' + prop + ' no existe.', p: 'Se usa ' + CSS_MAL[prop] + '.' });
      else if (!existe(prop)) {
        const p = parecido(prop, CSS_PROPS, 3);
        out.push({ l: d.l, m: 'La propiedad ' + prop + ' no existe.', p: p ? '¿Quisiste decir ' + p + '?' : 'Revisa cómo la escribiste.' });
      } else if (val) {
        if (CSS_UNIDAD.indexOf(prop) >= 0 && /^-?\d*\.?\d+$/.test(val) && parseFloat(val) !== 0) out.push({ l: d.l, m: 'A ' + prop + ': ' + val + ' le falta la unidad.', p: 'Escribe ' + val + 'px (o rem, %, etc.).' });
        else if (/\d\s+(px|rem|em|%|vh|vw|s|ms|deg)\b/.test(val)) out.push({ l: d.l, m: 'Hay un espacio entre el número y la unidad.', p: 'Escríbelos juntos: 10px.' });
        else if (!/var\(|!important|calc\(|env\(/.test(val) && !valido(prop, val)) out.push({ l: d.l, m: 'El valor ' + val + ' no es válido para ' + prop + '.', p: 'Revisa cómo escribiste el valor.' });
      }
      const sig = decls[k + 1];
      if (d.ultimaEnLinea && !d.fin && sig && sig.l > d.l) {
        const lin = lineas[d.l - 1].trim();
        if (!/[;{}]\s*$/.test(lin)) out.push({ l: d.l, m: 'Falta ; al final de la línea.', p: 'Cada declaración termina con punto y coma.' });
      }
    });
    return ordenar(out);
  }

  function ordenar(out) {
    const vistos = new Set();
    return out.filter(f => {
      const k = f.l + '|' + f.m;
      if (vistos.has(k)) return false;
      vistos.add(k);
      return true;
    }).sort((a, b) => (a.consejo ? 1 : 0) - (b.consejo ? 1 : 0) || (a.l || 0) - (b.l || 0));
  }

  function detectarLang(code, pista) {
    const c = String(code || '');
    if (/^\s*(SELECT|INSERT\s+INTO|UPDATE|DELETE\s+FROM|CREATE\s+TABLE)\b/im.test(c) && !/[{}]|=>/.test(c)) return 'sql';
    if (/#include\s*<(iostream|vector|string|map|fstream)>|\bstd::|\bcout\s*<</.test(c)) return 'cpp';
    if (/#include\s*<\w+\.h>|\bprintf\s*\(/.test(c) && !/Console\./.test(c)) return 'c';
    if (/Console\.(Write|Read)|\busing\s+System|\bnamespace\s+\w+\s*[{;]|\bstatic\s+void\s+Main/.test(c)) return 'csharp';
    if (/\blocal\s+\w+|\bend\s*$|:Connect\(|game:GetService|\bthen\s*$|\belseif\b/m.test(c) && !/[{};]\s*$/m.test(c)) return 'luau';
    if (/\bpublic\s+class\b|System\.out\.print|public\s+static\s+void\s+main/.test(c)) return 'java';
    if (/\bfun\s+\w+\s*\(|\bval\s+\w+\s*=|println\s*\(".*\$/.test(c) && !/;\s*$/m.test(c)) return 'kotlin';
    if (/\bfunc\s+\w+\s*\(|\\\(|\bguard\s+let\b|\bif\s+let\b/.test(c)) return 'swift';
    if (/<\/?[a-zA-Z][\w-]*[\s>]/.test(c) && !/^\s*(def|function|const|let|var|import)\b/m.test(c)) return 'html';
    if (/^\s*[.#]?[a-zA-Z][\w-]*(\s*[,>+~ ]\s*[.#]?[\w-]+)*\s*\{[\s\S]*:[\s\S]*\}/m.test(c) && !/function|=>|console\.|\b(const|let)\b/.test(c)) return 'css';
    if (/\bdef\s+\w+\s*\(|\bprint\s*\(|\belif\b|\bimport\s+\w+$|:\s*\n\s{2,}\S|\bTrue\b|\bFalse\b|\bNone\b|\binput\s*\(/m.test(c) && !/console\.|function\s|=>|;\s*$/m.test(c)) return 'py';
    if (/console\.|function\s|=>|\b(const|let|var)\s|document\.|;\s*$/m.test(c)) return 'js';
    return pista || 'py';
  }

  function analizar(code, lang) {
    const l = lang === 'web' ? 'js' : lang || detectarLang(code);
    if (!String(code || '').trim()) return [];
    if (l === 'py') return anaPy(code);
    if (COMPILADOS_IA.indexOf(l) >= 0) {
      if (typeof Lenguajes === 'undefined' || !Lenguajes.compilar) return [];
      const r = Lenguajes.compilar(code, l, []);
      return r.error && !r.error.interno ? [{ l: r.error.linea || 1, m: r.error.msg, p: 'Corrige esa línea: el compilador de ' + NOMBRE_LANG[l] + ' revisa todo antes de ejecutar.' }] : [];
    }
    if (l === 'js') {
      let c = String(code);
      if (typeof transformarJSX === 'function' && /<\/?[A-Za-z>]/.test(c) && /\bReact|\breturn\s*\(?\s*<|render\s*\(\s*</.test(c)) {
        try {
          c = transformarJSX(c);
        } catch (e) {
          return [{ l: e.linea || 0, m: e.message, p: 'En JSX cada etiqueta que abres se cierra, y los valores de JavaScript van entre llaves { }.', tipo: 'SyntaxError' }];
        }
      }
      if (typeof tieneModulos === 'function' && tieneModulos(c)) c = desmodular(c);
      return anaJs(c);
    }
    if (l === 'html') return anaHtml(code);
    if (l === 'css') return anaCss(code);
    return [];
  }

  function cuenta(s) {
    let n = 0, d = 0, cad = null;
    for (const c of s) {
      if (cad) {
        if (c === cad) cad = null;
        continue;
      }
      if (c === '"' || c === "'") cad = c;
      else if ('([{'.includes(c)) d++;
      else if (')]}'.includes(c)) d--;
      else if (c === ',' && d === 0) n++;
    }
    return s.trim() ? n + 1 : 0;
  }

  function rangoTxt(a) {
    const p = a.split(',').map(x => x.trim());
    if (p.length === 1) return /^\d+$/.test(p[0]) ? ' Va de 0 a ' + (+p[0] - 1) + ' (' + p[0] + ' vueltas).' : ' Va de 0 hasta antes de ' + p[0] + '.';
    if (p.length === 2) return ' Va de ' + p[0] + ' hasta antes de ' + p[1] + '.';
    return ' Va de ' + p[0] + ' hasta antes de ' + p[1] + ', de ' + p[2] + ' en ' + p[2] + '.';
  }

  function expPy(raw) {
    const t = raw.trim();
    let m;
    if (!t) return null;
    if (t.startsWith('#')) return 'Comentario: Python lo ignora.';
    if ((m = t.match(/^def\s+(\w+)\s*\(([^)]*)\)\s*:/))) return 'Define la función `' + m[1] + '`' + (m[2].trim() ? ' que recibe `' + m[2].trim() + '`' : ' sin parámetros') + '.';
    if ((m = t.match(/^class\s+(\w+)/))) return 'Crea la clase `' + m[1] + '`, un molde para crear objetos.';
    if ((m = t.match(/^for\s+(\w+(?:\s*,\s*\w+)?)\s+in\s+range\((.*)\)\s*:$/))) return 'Repite el bloque de abajo; `' + m[1] + '` toma los valores de range(' + m[2] + ').' + rangoTxt(m[2]);
    if ((m = t.match(/^for\s+(.+?)\s+in\s+(.+?)\s*:$/))) return 'Recorre `' + m[2] + '`: en cada vuelta el elemento se guarda en `' + m[1] + '`.';
    if ((m = t.match(/^while\s+(.+?)\s*:$/))) return 'Repite el bloque mientras `' + m[1] + '` sea verdadero.';
    if ((m = t.match(/^if\s+(.+?)\s*:$/))) return 'Si `' + m[1] + '` es verdadero, ejecuta el bloque de abajo.';
    if ((m = t.match(/^elif\s+(.+?)\s*:$/))) return 'Si lo anterior fue falso y `' + m[1] + '` es verdadero, ejecuta este bloque.';
    if (/^else\s*:$/.test(t)) return 'Si nada de lo anterior se cumplió, ejecuta este bloque.';
    if (/^try\s*:$/.test(t)) return 'Intenta ejecutar el bloque; si ocurre un error salta al except.';
    if ((m = t.match(/^except\s*(\w+)?/))) return m[1] ? 'Si ocurre un ' + m[1] + ', ejecuta este bloque en vez de detener el programa.' : 'Si ocurre cualquier error, ejecuta este bloque.';
    if ((m = t.match(/^return\s*(.*)$/))) return m[1] ? 'Devuelve `' + m[1] + '` a quien llamó la función.' : 'Termina la función sin devolver nada.';
    if ((m = t.match(/^(?:import|from)\s+(.+)$/))) return 'Trae `' + m[1] + '` para usar sus herramientas.';
    if (t === 'break') return 'Sale del bucle de inmediato.';
    if (t === 'continue') return 'Salta a la siguiente vuelta del bucle.';
    if (t === 'pass') return 'No hace nada; sirve para dejar un bloque vacío.';
    if ((m = t.match(/^print\((.*)\)$/))) return 'Muestra en pantalla ' + (m[1].trim() ? '`' + m[1] + '`' : 'una línea vacía') + '.';
    if ((m = t.match(/^(\w+)\s*=\s*(int|float)\(\s*input\((.*)\)\s*\)$/))) return 'Pide un dato con input(), lo convierte a número con ' + m[2] + '() y lo guarda en `' + m[1] + '`.';
    if ((m = t.match(/^(\w+)\s*=\s*input\((.*)\)$/))) return 'Pide un dato al usuario y lo guarda como texto en `' + m[1] + '`.';
    if ((m = t.match(/^(\w+)\s*(\+|-|\*|\/)=\s*(.+)$/))) return 'Actualiza `' + m[1] + '`: ' + { '+': 'le suma', '-': 'le resta', '*': 'lo multiplica por', '/': 'lo divide entre' }[m[2]] + ' `' + m[3] + '`.';
    if ((m = t.match(/^(\w+)\.append\((.*)\)$/))) return 'Agrega `' + m[2] + '` al final de la lista `' + m[1] + '`.';
    if ((m = t.match(/^(\w+)\s*=\s*\[(.*)\]$/))) return 'Crea la lista `' + m[1] + '`' + (m[2].trim() ? ' con ' + cuenta(m[2]) + ' elemento' + (cuenta(m[2]) === 1 ? '' : 's') : ' vacía') + '.';
    if ((m = t.match(/^(\w+)\s*=\s*\{(.*)\}$/))) return 'Crea el diccionario `' + m[1] + '`' + (m[2].trim() ? ' con pares clave: valor' : ' vacío') + '.';
    if ((m = t.match(/^(\w+)\s*=\s*f["']/))) return 'Guarda en `' + m[1] + '` un texto con variables adentro (f-string).';
    if ((m = t.match(/^([\w.]+(?:\[.+\])?)\s*=(?!=)\s*(.+)$/))) return 'Guarda `' + m[2] + '` en `' + m[1] + '`.';
    if ((m = t.match(/^(\w+)\.(\w+)\((.*)\)$/))) return 'Usa el método `' + m[2] + '()` de `' + m[1] + '`.';
    if ((m = t.match(/^(\w+)\((.*)\)$/))) return 'Llama a la función `' + m[1] + '`' + (m[2].trim() ? ' con `' + m[2] + '`' : '') + '.';
    return 'Una instrucción de Python.';
  }

  const EVENTOS = { click: 'hagan clic en', input: 'escriban en', keydown: 'presionen una tecla en', submit: 'envíen', change: 'cambie', mouseover: 'pasen el mouse sobre', dblclick: 'hagan doble clic en' };

  function expJs(raw) {
    const t = raw.trim().replace(/;$/, '');
    let m;
    if (!t) return null;
    if (t.startsWith('//') || t.startsWith('/*') || t.startsWith('*')) return 'Comentario: JavaScript lo ignora.';
    if (/^\}+\)*;?$/.test(t) || t === '});' || t === '})') return 'Cierra el bloque.';
    if ((m = t.match(/^(const|let|var)\s+(\w+)\s*=\s*document\.querySelector(All)?\((.*)\)$/))) return 'Busca ' + (m[3] ? 'todos los elementos' : 'el elemento') + ' `' + m[4] + '` en la página y ' + (m[3] ? 'los' : 'lo') + ' guarda en `' + m[2] + '`.';
    if ((m = t.match(/^(const|let|var)\s+(\w+)\s*=\s*document\.getElementById\((.*)\)$/))) return 'Busca el elemento con id ' + m[3] + ' y lo guarda en `' + m[2] + '`.';
    if ((m = t.match(/^(const|let|var)\s+(\w+)\s*=\s*\(?([\w\s,]*)\)?\s*=>/))) return 'Crea la función flecha `' + m[2] + '`' + (m[3].trim() ? ' que recibe `' + m[3].trim() + '`' : '') + '.';
    if ((m = t.match(/^(const|let|var)\s+(\w+)\s*=\s*\[(.*)\]$/))) return 'Crea el array `' + m[2] + '`' + (m[3].trim() ? ' con ' + cuenta(m[3]) + ' elemento' + (cuenta(m[3]) === 1 ? '' : 's') : ' vacío') + '.';
    if ((m = t.match(/^(const|let|var)\s+(\w+)\s*=\s*(.+)$/))) return 'Crea la variable `' + m[2] + '` con el valor `' + m[3] + '`' + (m[1] === 'const' ? ' (const: no se podrá reasignar).' : m[1] === 'let' ? ' (let: puede cambiar).' : '.');
    if ((m = t.match(/^(const|let|var)\s+(\w+)$/))) return 'Crea la variable `' + m[2] + '` sin valor todavía.';
    if ((m = t.match(/^(?:async\s+)?function\s+(\w+)\s*\(([^)]*)\)/))) return 'Define la función `' + m[1] + '`' + (m[2].trim() ? ' que recibe `' + m[2].trim() + '`' : '') + '.';
    if ((m = t.match(/^\}?\s*else\s+if\s*\((.*)\)\s*\{?$/))) return 'Si lo anterior fue falso y `' + m[1] + '` es verdadero, ejecuta este bloque.';
    if (/^\}?\s*else\s*\{?$/.test(t)) return 'Si nada de lo anterior se cumplió, ejecuta este bloque.';
    if ((m = t.match(/^if\s*\((.*)\)\s*\{?$/))) return 'Si `' + m[1] + '` es verdadero, ejecuta el bloque.';
    if ((m = t.match(/^for\s*\(\s*let\s+(\w+)\s*=\s*([^;]+);\s*([^;]+);\s*([^)]+)\)\s*\{?$/))) return 'Repite el bloque: `' + m[1] + '` empieza en ' + m[2].trim() + ', sigue mientras `' + m[3].trim() + '` y cambia con `' + m[4].trim() + '`.';
    if ((m = t.match(/^for\s*\(\s*(?:const|let)\s+(\w+)\s+of\s+(.+)\)\s*\{?$/))) return 'Recorre `' + m[2] + '`: en cada vuelta el elemento queda en `' + m[1] + '`.';
    if ((m = t.match(/^while\s*\((.*)\)\s*\{?$/))) return 'Repite el bloque mientras `' + m[1] + '` sea verdadero.';
    if ((m = t.match(/^return\s*(.*)$/))) return m[1] ? 'Devuelve `' + m[1] + '`.' : 'Termina la función.';
    if ((m = t.match(/^console\.(log|error|warn)\((.*)\)$/))) return 'Muestra `' + m[2] + '` en la consola.';
    if ((m = t.match(/^([\w.]+)\.addEventListener\(\s*["'](\w+)["']/))) return 'Cuando ' + (EVENTOS[m[2]] || 'ocurra "' + m[2] + '" en') + ' `' + m[1] + '`, ejecuta la función.';
    if ((m = t.match(/^([\w.]+)\.textContent\s*=\s*(.+)$/))) return 'Cambia el texto de `' + m[1] + '` a `' + m[2] + '`.';
    if ((m = t.match(/^([\w.]+)\.innerHTML\s*=\s*(.+)$/))) return 'Cambia el contenido HTML de `' + m[1] + '`.';
    if ((m = t.match(/^([\w]+)\.style\.(\w+)\s*=\s*(.+)$/))) return 'Cambia el estilo `' + m[2] + '` de `' + m[1] + '` a ' + m[3] + '.';
    if ((m = t.match(/^([\w.]+)\.classList\.(add|remove|toggle)\((.*)\)$/))) return { add: 'Agrega', remove: 'Quita', toggle: 'Alterna' }[m[2]] + ' la clase ' + m[3] + ' en `' + m[1] + '`.';
    if ((m = t.match(/^(\w+)\.push\((.*)\)$/))) return 'Agrega `' + m[2] + '` al final del array `' + m[1] + '`.';
    if ((m = t.match(/^(\w+)(\+\+|--)$/))) return (m[2] === '++' ? 'Suma 1 a `' : 'Resta 1 a `') + m[1] + '`.';
    if ((m = t.match(/^(\w+)\s*(\+|-|\*|\/)=\s*(.+)$/))) return 'Actualiza `' + m[1] + '`: ' + { '+': 'le suma', '-': 'le resta', '*': 'lo multiplica por', '/': 'lo divide entre' }[m[2]] + ' `' + m[3] + '`.';
    if ((m = t.match(/^([\w.[\]]+)\s*=(?![=>])\s*(.+)$/))) return 'Cambia el valor de `' + m[1] + '` a `' + m[2] + '`.';
    if ((m = t.match(/\.(map|filter|forEach|reduce|find)\(/))) return { map: 'Transforma cada elemento del array.', filter: 'Se queda con los elementos que cumplen la condición.', forEach: 'Recorre el array elemento por elemento.', reduce: 'Combina todos los elementos en un solo valor.', find: 'Busca el primer elemento que cumple la condición.' }[m[1]];
    if ((m = t.match(/^(\w+)\((.*)\)$/))) return 'Llama a la función `' + m[1] + '`' + (m[2].trim() ? ' con `' + m[2] + '`' : '') + '.';
    return 'Una instrucción de JavaScript.';
  }

  const TAG_TXT = {
    html: 'Empieza el documento HTML.', head: 'Empieza la cabecera: información que no se ve.', body: 'Empieza el cuerpo: lo que se ve en la página.', ul: 'Empieza una lista con viñetas.', ol: 'Empieza una lista numerada.',
    form: 'Empieza un formulario.', table: 'Empieza una tabla.', tr: 'Una fila de la tabla.', header: 'Encabezado de la página.', footer: 'Pie de página.', nav: 'Menú de navegación.', main: 'Contenido principal.',
    section: 'Una sección de la página.', article: 'Un artículo independiente.', aside: 'Contenido lateral.', style: 'Aquí empieza código CSS.', script: 'Aquí empieza código JavaScript.', br: 'Salto de línea.', hr: 'Línea divisoria.'
  };

  function textoDe(l) {
    return l.replace(/<[^>]+>/g, '').trim();
  }

  function expHtml(raw) {
    const t = raw.trim();
    let m;
    if (!t) return null;
    if (/^<!--/.test(t)) return 'Comentario: el navegador lo ignora.';
    if (/^<!DOCTYPE/i.test(t)) return 'Avisa al navegador que es una página HTML moderna.';
    if ((m = t.match(/^<\/([a-z][\w-]*)>$/i))) return 'Cierra la etiqueta <' + m[1].toLowerCase() + '>.';
    if (!/^</.test(t)) return 'Texto que se muestra en la página.';
    m = t.match(/^<([a-z][\w-]*)([^>]*)>/i);
    if (!m) return 'Código HTML.';
    const nom = m[1].toLowerCase(), at = m[2], txt = textoDe(t);
    const attr = n => {
      const r = at.match(new RegExp('\\b' + n + '\\s*=\\s*["\']([^"\']*)["\']'));
      return r ? r[1] : '';
    };
    if (/^h[1-6]$/.test(nom)) return 'Título de nivel ' + nom[1] + (txt ? ': «' + txt + '».' : '.');
    if (nom === 'p') return 'Párrafo' + (txt ? ': «' + txt + '».' : '.');
    if (nom === 'a') return 'Enlace' + (txt ? ' con el texto «' + txt + '»' : '') + (attr('href') ? ' que lleva a ' + attr('href') : '') + '.';
    if (nom === 'img') return 'Muestra la imagen ' + (attr('src') || '') + (attr('alt') ? ' (descripción: ' + attr('alt') + ')' : '') + '.';
    if (nom === 'li') return 'Elemento de la lista' + (txt ? ': «' + txt + '».' : '.');
    if (nom === 'title') return 'Título de la pestaña' + (txt ? ': «' + txt + '».' : '.');
    if (nom === 'meta') return /charset/i.test(at) ? 'Permite acentos y eñes.' : /viewport/i.test(at) ? 'Hace que la página se vea bien en celular.' : 'Información extra de la página.';
    if (nom === 'link') return 'Conecta el archivo ' + (attr('href') || 'externo') + '.';
    if (nom === 'script' && attr('src')) return 'Conecta el JavaScript ' + attr('src') + '.';
    if (nom === 'div') return 'Caja (div)' + (attr('class') ? ' con la clase ' + attr('class') : attr('id') ? ' con el id ' + attr('id') : '') + ' para agrupar elementos.';
    if (nom === 'span') return 'Agrupa un pedazo de texto' + (attr('class') ? ' (clase ' + attr('class') + ')' : '') + '.';
    if (nom === 'button') return 'Botón' + (txt ? ' que dice «' + txt + '»' : '') + '.';
    if (nom === 'input') return 'Campo para escribir' + (attr('type') ? ' de tipo ' + attr('type') : '') + (attr('placeholder') ? ' («' + attr('placeholder') + '»)' : '') + '.';
    if (nom === 'label') return 'Etiqueta de texto para un campo' + (txt ? ': «' + txt + '».' : '.');
    if (nom === 'td' || nom === 'th') return (nom === 'th' ? 'Celda de encabezado' : 'Celda') + (txt ? ': «' + txt + '».' : '.');
    if (nom === 'strong' || nom === 'b') return 'Texto importante (negrita)' + (txt ? ': «' + txt + '».' : '.');
    if (nom === 'em' || nom === 'i') return 'Texto con énfasis (cursiva)' + (txt ? ': «' + txt + '».' : '.');
    if (TAG_TXT[nom]) return TAG_TXT[nom];
    return 'Etiqueta <' + nom + '>' + (txt ? ' con el texto «' + txt + '».' : '.');
  }

  const PROP_TXT = { color: 'el color del texto', background: 'el fondo', 'background-color': 'el color de fondo', 'font-size': 'el tamaño de letra', 'font-weight': 'el grosor de la letra', 'font-family': 'la tipografía', 'text-align': 'la alineación del texto', margin: 'el espacio exterior', padding: 'el relleno interior', border: 'el borde', 'border-radius': 'qué tan redondas son las esquinas', width: 'el ancho', height: 'el alto', 'max-width': 'el ancho máximo', display: 'cómo se acomoda', 'justify-content': 'el reparto en el eje principal', 'align-items': 'la alineación en el otro eje', gap: 'el espacio entre los hijos', 'flex-direction': 'la dirección (fila o columna)', 'grid-template-columns': 'las columnas de la cuadrícula', position: 'el tipo de posición', top: 'la distancia desde arriba', left: 'la distancia desde la izquierda', right: 'la distancia desde la derecha', bottom: 'la distancia desde abajo', 'z-index': 'qué tan encima queda', 'box-shadow': 'la sombra', opacity: 'la transparencia', transition: 'la animación suave al cambiar', transform: 'la transformación (mover, girar o escalar)', animation: 'la animación', cursor: 'el tipo de cursor', 'text-decoration': 'la decoración del texto', 'line-height': 'el alto de cada línea', overflow: 'qué pasa si el contenido no cabe', 'list-style': 'las viñetas', 'flex-wrap': 'si los hijos bajan de línea', 'margin-top': 'el espacio de arriba', 'margin-bottom': 'el espacio de abajo', 'text-transform': 'mayúsculas o minúsculas', 'letter-spacing': 'el espacio entre letras' };

  function selTxt(sel) {
    return sel.split(',').map(s => {
      const x = s.trim();
      let m;
      if (x === '*') return 'todos los elementos';
      if (x === ':root') return 'la raíz de la página';
      if ((m = x.match(/^(.+):hover$/))) return selTxt(m[1]) + ' cuando el mouse está encima';
      if (/\s/.test(x)) {
        const p = x.split(/\s+/);
        return selTxt(p[p.length - 1]) + ' que están dentro de ' + selTxt(p.slice(0, -1).join(' '));
      }
      if (x[0] === '.') return 'los elementos con la clase ' + x.slice(1);
      if (x[0] === '#') return 'el elemento con id ' + x.slice(1);
      return 'las etiquetas <' + x + '>';
    }).join(' y ');
  }

  function expCss(raw) {
    const t = raw.trim();
    let m;
    if (!t) return null;
    if (/^\/\*/.test(t)) return 'Comentario: CSS lo ignora.';
    if (/^\}$/.test(t)) return 'Cierra la regla.';
    if ((m = t.match(/^@media\s*(.+?)\s*\{$/))) return 'Las reglas de adentro solo se aplican cuando ' + m[1] + '.';
    if ((m = t.match(/^@keyframes\s+([\w-]+)/))) return 'Define los pasos de la animación ' + m[1] + '.';
    if ((m = t.match(/^(.+?)\s*\{\s*$/))) return 'Estilos para ' + selTxt(m[1]) + '.';
    if ((m = t.match(/^([a-z-]+)\s*:\s*(.+?);?$/i))) return 'Cambia ' + (PROP_TXT[m[1]] || 'la propiedad ' + m[1]) + ' a ' + m[2] + '.';
    return 'Código CSS.';
  }

  function explicar(code, lang) {
    const l = lang === 'web' ? 'js' : lang || detectarLang(code);
    const f = { py: expPy, js: expJs, html: expHtml, css: expCss }[l] || expPy;
    const out = [];
    lineasDe(code).forEach((raw, k) => {
      if (out.length >= 18) return;
      const e = f(raw);
      if (e) out.push({ l: k + 1, c: raw.trim(), e });
    });
    return out;
  }

  const RE = {
    proyectoVerbo: /\b(crea|creame|crear|crees|haz|hazme|hacer|hagas|genera|generame|generar|escribe|escribeme|escribir|escribas|dame|pasame|programa|programame|programar|desarrolla|desarrollame|construye|construyeme|arma|armame|codifica|disena|disename|make|create|build|write|give me|ocupo)\b/,
    proyectoObj: /\b(web|pagina|paginas|sitio|website|app|aplicacion|juego|videojuego|game|proyecto|landing|tienda|ecommerce|login|registro|calculadora|chat|chatbot|bot|clon|portafolio|blog|red social|sistema|codigo completo|script completo|todo el codigo|el codigo completo|programa completo|formulario completo|pagina completa)\b/,
    completo: /\b(completo|completa|entera|entero|todo el|toda la|de principio a fin|desde cero)\b/,
    solucion: /\b(dame|dime|pasame|cual es|muestrame|ensename|escribe|escribeme|pon|ponme)\b.{0,30}\b(la solucion|las soluciones|la respuesta|las respuestas|el resultado correcto|el codigo correcto|la correcta|la opcion correcta|respuesta correcta)\b|\bresuelve(lo|me|melo)?\b|\bhaz(me|lo)?\s+(el|la|mi|este|esta)\s+(ejercicio|reto|tarea|mision|leccion|prueba)\b|\bhazlo (tu|por mi)\b|\bresponde por mi\b|\bcual es la buena\b/,
    tarea: /\b(escribe|escribeme|haz|hazme|crea|creame|programa|programame|dame|genera|generame)\b.{0,25}\b(una |un )?(funcion|programa|codigo|script|bucle|clase|metodo|algoritmo)\b.{0,15}\bque\b/,
    saludo: /^(hola|holi|holis|hey|buenas|buenos dias|buenas tardes|buenas noches|que onda|que tal|hi|hello|saludos|ola)\b/,
    gracias: /\b(gracias|grax|thank|te lo agradezco|eres el mejor|eres la mejor|ya entendi|entendido|ya quedo|ya salio|funciono)\b/,
    quien: /\b(quien eres|que eres|como te llamas|eres una ia|eres un robot|que puedes hacer|que sabes hacer|para que sirves|en que me ayudas|que haces)\b/,
    chiste: /\b(chiste|chistes|broma|algo gracioso|hazme reir)\b/,
    error: /\b(error|errores|falla|fallo|no funciona|no sirve|no jala|no corre|no compila|no me sale|no sale|marca|me sale rojo|traceback|exception|excepcion|por que no|porque no|se rompe|truena)\b|(syntax|name|type|value|index|key|attribute|reference|range|zerodivision|indentation)error/,
    revisar: /\b(revisa|revisar|revisame|checa|checar|chequea|esta bien|estara bien|esta correcto|es correcto|corrige|corrigeme|corregir|arregla|arreglame|arreglar|que le falta|que tiene mal|que esta mal|en que me equivoque|mejorar|mejora)\b/,
    pista: /\b(pista|pistas|ayuda|ayudame|help|atorad[oa]|trabad[oa]|no se como|no se que|como empiezo|como lo hago|como se hace|que hago|no puedo|me rindo|estoy perdid[oa]|no le entiendo|no entiendo el ejercicio|no entiendo la pregunta)\b/,
    explicar: /\b(explica|explicame|explicar|que hace|que significa|como funciona|no entiendo|desglosa|linea por linea|paso a paso)\b/
  };

  function plan(qn) {
    const P = (t, p) => ({ t, p });
    if (/\b(juego|videojuego|game)\b/.test(qn)) return { tema: 'un juego', fin: 'completo', pasos: [P('Escribe las reglas en español', 'Qué pasa al ganar, al perder y en cada turno (eso es tu algoritmo).'), P('Guarda el estado en variables', 'Puntos, vidas o el número secreto.'), P('Usa condicionales', 'if para decidir si ganó o perdió.'), P('Repite turnos con un bucle', 'while sigue mientras el juego no termine.'), P('Ordena con funciones', 'Una función por cada acción del juego.')], idea: 'Empieza con "adivina el número" en Python: random.randint, input, while e if. ¡Es perfecto para practicar!' };
    if (/\b(calculadora)\b/.test(qn)) return { tema: 'una calculadora', fin: 'completa', pasos: [P('Pide los números', 'input() en Python o un <input> en la web.'), P('Conviértelos a número', 'int() / float() o Number().'), P('Elige la operación', 'Con if / elif según lo que escoja la persona.'), P('Muestra el resultado', 'print() o textContent.'), P('Cuida los errores', '¿Qué pasa si dividen entre cero?')], idea: 'Primero haz que solo sume. Cuando funcione, agrega la resta, y así.' };
    if (/\b(login|registro|formulario)\b/.test(qn)) return { tema: 'un formulario', fin: 'completo', pasos: [P('Arma el formulario en HTML', '<form>, <label> e <input> con su type.'), P('Dale estilo con CSS', 'Espacios, bordes y colores.'), P('Lee los datos con JavaScript', 'input.value cuando envíen el formulario.'), P('Valida', 'if para revisar que no esté vacío o que el correo tenga @.'), P('Muestra mensajes', 'Cambia un texto con textContent.')], idea: 'Ojo: un login real necesita un servidor. Aquí aprendes la parte visual y la validación.' };
    if (/\b(web|pagina|paginas|sitio|website|landing|portafolio|blog|tienda|ecommerce)\b/.test(qn)) return { tema: 'una página web', fin: 'completa', pasos: [P('Estructura con HTML', '<!DOCTYPE html>, <head>, <body> con <header>, <main> y <footer>.'), P('Contenido', 'Títulos, párrafos, imágenes y enlaces.'), P('Estilo con CSS', 'Colores, tipografía y modelo de caja.'), P('Acomodo', 'Flexbox o grid, y @media para celular.'), P('Interactividad con JavaScript', 'Botones con addEventListener.')], idea: 'Empieza el paso 1 en el Laboratorio (pestaña Web) y pídeme que lo revise.' };
    return { tema: 'tu proyecto', fin: 'completo', pasos: [P('Haz una lista', 'Escribe en español todo lo que debe hacer.'), P('Elige lo más simple', 'Empieza por una sola función pequeña.'), P('Pruébala', 'Ejecuta y revisa que funcione.'), P('Agrega lo siguiente', 'Una cosa a la vez.'), P('Pide revisión', 'Pégame tu código y lo revisamos juntos.')], idea: 'Los proyectos grandes se construyen con pasos pequeños.' };
  }

  function textoPlan(p) {
    return p.pasos.map((x, i) => (i + 1) + '. **' + x.t + ':** ' + x.p).join('\n') + '\n\n' + p.idea;
  }

  function contexto() {
    const c = { donde: 'app', lang: null, ej: null, codigo: '', ultimo: null, titulo: '', id: 'app' };
    try {
      if (typeof Lec !== 'undefined' && Lec.s && Lec.s.ej && !Lec.s.terminado) {
        const s = Lec.s, ej = s.ej;
        c.donde = 'leccion';
        c.ej = ej;
        c.lang = ej.lang === 'web' ? 'js' : ej.lang;
        c.codigo = s.est && s.est.ed ? s.est.ed.valor : '';
        c.ultimo = (s.est && s.est.ultimo) || null;
        c.titulo = (s.datos.l && s.datos.l.titulo) || '';
        c.leccion = s.datos.l || null;
        c.id = ej.id;
        return c;
      }
      if (typeof App !== 'undefined' && App.ctxLab && typeof document !== 'undefined' && document.querySelector('#lab')) {
        c.donde = 'lab';
        c.lang = App.ctxLab.lang();
        c.codigo = App.ctxLab.codigo();
        c.ultimo = App.ctxLab.ultimo || null;
        c.id = 'lab-' + c.lang;
        return c;
      }
      if (typeof App !== 'undefined' && App.st) c.lang = App.st.curso;
    } catch (e) {}
    return c;
  }

  function extraerCodigo(q) {
    const f = String(q).match(/```(\w*)\n?([\s\S]*?)```/);
    if (f) return { c: f[2].replace(/\n$/, ''), lang: { python: 'py', py: 'py', js: 'js', javascript: 'js', html: 'html', css: 'css', java: 'java', kotlin: 'kotlin', kt: 'kotlin', swift: 'swift', lua: 'luau', luau: 'luau', c: 'c', cpp: 'cpp', 'c++': 'cpp', cs: 'csharp', csharp: 'csharp', sql: 'sql' }[f[1].toLowerCase()] || null };
    const lineas = String(q).split('\n');
    const cod = lineas.filter(l => /[{}();<>=]|^\s{2,}\S|^\s*(def|for|if|while|print|console|let|const|function|import|return)\b/.test(l));
    if (lineas.length >= 2 && cod.length >= Math.max(1, Math.ceil(lineas.length * 0.5))) return { c: lineas.join('\n'), lang: null };
    const m = String(q).match(/`([^`]{6,})`/);
    if (m && /[(){}<>=;:]/.test(m[1])) return { c: m[1], lang: null };
    if (lineas.length === 1 && /^\s*(print\(|console\.|<[a-z]|def |for .+:|if .+:|[.#]?[a-z-]+\s*\{)/i.test(q)) return { c: q.trim(), lang: null };
    return null;
  }

  function errorDeTexto(q) {
    const t = String(q);
    let m = t.match(/\b([A-Z]\w*(?:Error|Exception))\s*:\s*([^\n]+)/);
    if (!m) {
      const n = t.match(/\b(SyntaxError|NameError|TypeError|ValueError|IndexError|KeyError|AttributeError|ReferenceError|ZeroDivisionError|IndentationError|RangeError)\b/);
      if (n) m = [n[0], n[1], ''];
    }
    if (!m) return null;
    const ln = t.match(/line\s+(\d+)|línea\s+(\d+)|linea\s+(\d+)/i);
    return { tipo: m[1], msg: m[2] || '', linea: ln ? +(ln[1] || ln[2] || ln[3]) : null };
  }

  function detalleError(er, codigo) {
    const msg = String(er.msg || '');
    let m;
    const lineas = lineasDe(codigo);
    const nombres = new Set((String(codigo).match(/[A-Za-z_]\w*/g) || []));
    const sug = w => parecido(w, Array.from(nombres).filter(x => x !== w).concat(PY_BUILTINS, ['console', 'document', 'length']), w.length > 5 ? 2 : 1);
    if ((m = msg.match(/name '(\w+)' is not defined/)) || (m = msg.match(/^(\w+) is not defined/))) {
      const s = sug(m[1]);
      return 'Usaste `' + m[1] + '`, pero ese nombre no existe todavía. ' + (s ? '¿Quisiste decir `' + s + '`?' : '¿Lo escribiste bien? ¿Lo creaste antes de usarlo? Si era un texto, le faltan comillas.');
    }
    if (/can only concatenate str|unsupported operand type\(s\) for \+: '(int|float)' and 'str'|unsupported operand type\(s\) for \+: 'str' and '(int|float)'/.test(msg)) return 'Estás uniendo texto con un número. Convierte el número con str() o usa un f-string.';
    if (/unsupported operand type/.test(msg)) return 'Estás haciendo una operación con tipos que no se pueden combinar (por ejemplo, texto menos número). Si el dato viene de input(), conviértelo con int().';
    if ((m = msg.match(/invalid literal for int\(\) with base 10: '([^']*)'/))) return 'int() no puede convertir «' + m[1] + '» porque no es un número entero.';
    if (/could not convert string to float/.test(msg)) return 'float() solo convierte texto que tenga un número, como "3.5".';
    if (/list index out of range|string index out of range/.test(msg)) return 'Pediste una posición que no existe. Si hay 3 elementos, las posiciones válidas son 0, 1 y 2.';
    if ((m = msg.match(/^'(\w+)' object has no attribute '(\w+)'/))) {
      const alt = { push: 'append()', length: 'len()', toUpperCase: 'upper()', toLowerCase: 'lower()', size: 'len()' }[m[2]];
      return 'Un valor de tipo ' + m[1] + ' no tiene `' + m[2] + '`.' + (alt ? ' En Python se usa ' + alt + '.' : ' Revisa cómo escribiste el método.');
    }
    if ((m = msg.match(/^(\w+)\(\) takes (\d+) positional arguments? but (\d+) (?:was|were) given/))) return 'La función `' + m[1] + '` espera ' + m[2] + ' dato(s), pero le pasaste ' + m[3] + '.';
    if ((m = msg.match(/missing (\d+) required positional argument/))) return 'A la función le faltan ' + m[1] + ' dato(s) al llamarla.';
    if (/object is not callable/.test(msg)) return 'Pusiste paréntesis después de algo que no es una función.';
    if (/expected an indented block/.test(msg)) return 'Después de los dos puntos, la siguiente línea necesita 4 espacios de sangría.';
    if (/unexpected indent/.test(msg)) return 'Esta línea tiene espacios de más al inicio.';
    if (/unindent does not match/.test(msg)) return 'La sangría de esta línea no coincide con la de las líneas de arriba.';
    if (/expected ':'/.test(msg)) return 'Faltan los dos puntos : al final de la línea.';
    if (/unterminated string literal|EOL while scanning/.test(msg)) return 'Unas comillas se abrieron y nunca se cerraron.';
    if (/was never closed/.test(msg)) return 'Abriste un paréntesis, corchete o llave y no lo cerraste.';
    if (/unmatched '\)'|unmatched '\]'|unmatched '\}'/.test(msg)) return 'Sobra un símbolo de cierre.';
    if (/invalid syntax\. Perhaps you forgot a comma/.test(msg)) return 'Parece que falta una coma entre dos valores.';
    if (/Missing parentheses in call to 'print'/.test(msg)) return 'print necesita paréntesis: print("...").';
    if (/division by zero|ZeroDivision/.test(msg + er.tipo)) return 'Estás dividiendo entre cero, y eso no se puede.';
    if ((m = msg.match(/Cannot read propert(?:y|ies) of (null|undefined)(?: \(reading '(\w+)'\))?/))) return m[1] === 'null' ? 'El elemento es null: querySelector no encontró nada con ese selector. Revisa que uses # para id y . para clase, y que el elemento exista.' : 'Intentaste leer `' + (m[2] || 'algo') + '` de algo que no existe (undefined). Revisa el nombre de la variable o la posición.';
    if ((m = msg.match(/^([\w.]+) is not a function/))) return 'Intentaste usar `' + m[1] + '` como función, pero no lo es. Revisa cómo escribiste el nombre del método.';
    if (/Assignment to constant variable/.test(msg)) return 'Intentaste cambiar una variable const. Si debe cambiar, declárala con let.';
    if (/before initialization/.test(msg)) return 'Usaste una variable antes de la línea donde la creas.';
    if (er.tipo === 'SyntaxError' && /Unexpected|missing|Invalid|unexpected/.test(msg)) return traducirSyntax(msg);
    if (er.tipo === 'Tiempo') return 'Tu código tardó demasiado: seguramente hay un bucle infinito. Revisa que la condición del while llegue a ser falsa.';
    if ((m = msg.match(/^'(\w+)'$/)) && er.tipo === 'KeyError') return 'La clave «' + m[1] + '» no existe en el diccionario. Revisa cómo la escribiste (las mayúsculas cuentan).';
    if (lineas.length === 0) return '';
    return '';
  }

  async function errorReal(ctx, codigo, lang) {
    try {
      if (!codigo.trim()) return null;
      if (lang === 'py' && typeof Py !== 'undefined' && Py.listo) {
        const r = await Promise.race([Py.run(codigo, [], ctx.ej && ctx.ej.in, ctx.ej && ctx.ej.archivos), new Promise(res => setTimeout(() => res(null), 4000))]);
        return r && r.error ? r.error : null;
      }
      if (COMPILADOS_IA.indexOf(lang) >= 0 && typeof JsRun !== 'undefined' && JsRun.lenguaje) {
        const ej = ctx.ej || {};
        const r = await Promise.race([JsRun.lenguaje(lang, codigo, [], { entradas: ej.in || [], archivos: ej.archivos || null, sim: ej.sim || null, pre: ej.pre || null, modulos: ej.modulos || null, db: ej.db || null }), new Promise(res => setTimeout(() => res(null), 4000))]);
        return r && r.error ? r.error : null;
      }
      if (lang === 'js' && typeof JsRun !== 'undefined' && (!ctx.ej || ctx.ej.lang === 'js')) {
        const r = await Promise.race([JsRun.correr(codigo, []), new Promise(res => setTimeout(() => res(null), 4000))]);
        return r && r.error ? r.error : null;
      }
    } catch (e) {}
    return null;
  }

  function lineaCod(codigo, n) {
    const l = lineasDe(codigo)[n - 1];
    return l != null ? l.trim() : '';
  }

  function fmtHallazgos(h, codigo, max) {
    return h.slice(0, max || 4).map(f => '• ' + (f.l ? '**Línea ' + f.l + '**' + (lineaCod(codigo, f.l) ? ' (`' + lineaCod(codigo, f.l).slice(0, 60) + '`)' : '') + ': ' : '') + f.m + (f.p ? ' ' + f.p : '')).join('\n');
  }

  function requisitosPendientes(ctx) {
    const ej = ctx.ej;
    if (!ej || !ej.tests) return [];
    const res = ctx.ultimo && ctx.ultimo.res;
    return ej.tests.map((t, i) => ({ txt: t[1], ok: res ? !!res[i] : null })).filter(x => x.ok !== true);
  }

  const CONCEPTOS = {
    py: [[/\bfor\b/, 'un bucle for'], [/\bwhile\b/, 'un bucle while'], [/\bif\b/, 'una condición if'], [/\belif\b/, 'elif'], [/\bdef\b/, 'una función con def'], [/\breturn\b/, 'return'], [/\binput\(/, 'input() para pedir datos'], [/\bint\(/, 'int() para convertir a número'], [/\bfloat\(/, 'float()'], [/\bprint\(/, 'print() para mostrar'], [/\.append\(/, 'append() para agregar a la lista'], [/\brange\(/, 'range()'], [/\bf["']/, 'un f-string'], [/\blen\(/, 'len()'], [/\bimport\b/, 'import'], [/\[/, 'una lista [ ]'], [/\{/, 'un diccionario { }'], [/\bclass\b/, 'una clase'], [/\btry\b/, 'try / except'], [/\bstr\(/, 'str()'], [/\.upper\(|\.lower\(/, 'upper() o lower()']],
    js: [[/console\.log/, 'console.log()'], [/\bfunction\b/, 'una función'], [/=>/, 'una función flecha'], [/\bfor\s*\(/, 'un bucle for'], [/\bwhile\b/, 'un bucle while'], [/\bif\s*\(/, 'una condición if'], [/\bconst\b|\blet\b/, 'una variable con let o const'], [/\.push\(/, 'push()'], [/\.map\(/, 'map()'], [/\.filter\(/, 'filter()'], [/querySelector/, 'document.querySelector()'], [/addEventListener/, 'addEventListener()'], [/textContent/, 'textContent'], [/classList/, 'classList'], [/\breturn\b/, 'return'], [/`/, 'comillas invertidas con ${ }'], [/\.length/, '.length'], [/Math\./, 'Math'], [/\[/, 'un array [ ]'], [/\{\s*\w+\s*:/, 'un objeto { }']],
    html: [],
    css: []
  };

  function faltantes(ej, codigo) {
    const sol = ej.sol || '';
    const lang = ej.lang === 'web' ? 'js' : ej.lang;
    const out = [];
    if (lang === 'html' || ej.lang === 'web') {
      const tags = Array.from(new Set((sol.match(/<([a-z][\w-]*)/gi) || []).map(x => x.slice(1).toLowerCase())));
      tags.forEach(t => { if (!new RegExp('<' + t + '\\b', 'i').test(codigo)) out.push('la etiqueta `<' + t + '>`'); });
      const at = Array.from(new Set((sol.match(/\s([a-z-]+)=/gi) || []).map(x => x.trim().slice(0, -1).toLowerCase())));
      at.forEach(a => { if (!new RegExp('\\s' + a + '\\s*=', 'i').test(codigo)) out.push('el atributo `' + a + '`'); });
    }
    if (lang === 'css' || /\{[^}]*:/.test(sol) && lang !== 'js' && lang !== 'py') {
      const props = Array.from(new Set((sol.replace(/\/\*[\s\S]*?\*\//g, '').match(/([a-z-]+)\s*:/gi) || []).map(x => x.replace(/\s*:$/, '').toLowerCase()).filter(p => CSS_PROPS.indexOf(p) >= 0)));
      props.forEach(p => { if (!new RegExp('\\b' + p + '\\s*:', 'i').test(codigo)) out.push('la propiedad `' + p + '`'); });
      const sels = Array.from(new Set((sol.match(/^\s*([^{\n]+)\{/gm) || []).map(x => x.replace('{', '').trim())));
      sels.forEach(s => { if (s.length < 30 && codigo.indexOf(s) < 0) out.push('una regla para `' + s + '`'); });
    }
    (CONCEPTOS[lang] || []).forEach(([re, txt]) => { if (re.test(sol) && !re.test(codigo)) out.push(txt); });
    return out.slice(0, 4);
  }

  function esqueleto(ej) {
    const lang = ej.lang === 'web' ? 'js' : ej.lang;
    const lin = lineasDe(ej.sol || '').filter(l => l.trim()).slice(0, 8);
    const blanco = l => {
      const ind = l.match(/^\s*/)[0];
      const t = l.trim();
      let m;
      if (lang === 'html') return l.replace(/>([^<]+)</g, '>▢<').replace(/="[^"]*"/g, '="▢"');
      if (lang === 'css') return /\{\s*$/.test(t) || /^\}/.test(t) ? l : l.replace(/:\s*[^;{}]+;?/g, ': ▢;');
      if ((m = t.match(/^(def|function|class)\b/))) return l;
      if ((m = t.match(/^(for|while|if|elif)\b(.*?)(:|\{)?\s*$/))) return ind + m[1] + (lang === 'js' ? ' (▢) ' + (m[3] || '{') : ' ▢' + (m[3] || ':'));
      if ((m = t.match(/^(\}?\s*else\b.*)$/))) return l;
      if ((m = t.match(/^return\b/))) return ind + 'return ▢' + (lang === 'js' ? ';' : '');
      if ((m = t.match(/^((?:const|let|var)\s+)?([\w.[\]]+)\s*([-+*/%]?=)(?!=)/))) return ind + (m[1] || '') + m[2] + ' ' + m[3] + ' ▢' + (lang === 'js' ? ';' : '');
      if ((m = t.match(/^([\w.]+)\(/))) return ind + m[1] + '(▢)' + (lang === 'js' ? ';' : '');
      return l;
    };
    return lin.map(blanco).join('\n');
  }

  function infoCercana(ctx) {
    const l = ctx.leccion;
    if (!l) return null;
    const i = l.ej.indexOf(ctx.ej);
    for (let k = (i < 0 ? l.ej.length : i) - 1; k >= 0; k--) if (l.ej[k].t === 'info') return l.ej[k];
    return l.ej.find(e => e.t === 'info') || null;
  }

  function primeraFrase(t) {
    const s = String(t || '').replace(/\n+/g, ' ');
    const m = s.match(/^(.+?[.!?])(\s|$)/);
    return m ? m[1] : s.slice(0, 160);
  }

  function pista(ctx) {
    const ej = ctx.ej;
    const id = ej.id + (ej.rep ? '-r' : '');
    const nivel = (S.pistas[id] = (S.pistas[id] || 0) + 1);
    const info = infoCercana(ctx);
    const recuerda = info ? '**Recuerda:** ' + String(info.h).replace(/\*\*/g, '') + '. ' + primeraFrase(info.p) : '';
    const r = { t: '', c: [], chips: [], animo: 'pensando' };
    if (ej.t === 'codigo' || ej.t === 'term') {
      const pend = requisitosPendientes(ctx);
      const falta = faltantes(ej, ctx.codigo || '');
      if (nivel === 1) {
        r.t = '💡 **Pista 1:** ' + (pend.length ? 'Concéntrate en ' + (ctx.ultimo ? 'lo que aún falla' : 'este requisito') + ': ' + pend.slice(0, 2).map(x => '«' + x.txt.replace(/\*\*/g, '') + '»').join(' y ') + '.' : 'Lee cada requisito y resuélvelos uno por uno.') + (falta.length ? '\n\nVas a necesitar ' + falta.slice(0, 2).join(' y ') + '.' : '') + (recuerda ? '\n\n' + recuerda : '');
      } else if (nivel === 2) {
        const h = analizar(ctx.codigo || '', ej.lang);
        r.t = '💡 **Pista 2:** ' + (ej.pista || 'Hazlo en partes: primero que funcione lo más simple.') + (falta.length > 2 ? '\n\nTambién te falta ' + falta.slice(2).join(' y ') + '.' : '') + (h.length ? '\n\nY ojo con esto:\n' + fmtHallazgos(h, ctx.codigo, 2) : '');
      } else if (nivel === 3) {
        if (lineasDe(ej.sol || '').filter(l => l.trim()).length < 2) r.t = '💡 **Pista 3:** es una sola línea. Vuelve a leer el enunciado, palabra por palabra: ahí está todo lo que necesitas. Escribe tu intento y lo reviso.';
        else {
          r.t = '💡 **Pista 3 (esqueleto):** completa los ▢. La estructura ya está; las ideas las pones tú.';
          r.c.push({ lang: ej.lang === 'web' ? 'js' : ej.lang, c: esqueleto(ej) });
        }
      } else {
        r.t = 'Ya te di todas mis pistas 🙌. Si sigues atorado, después de 2 intentos aparece **Ver solución**: léela con calma, entiéndela y luego escríbela tú sin verla. ¡Eso también es aprender!';
        r.animo = 'guino';
      }
      r.chips = [{ t: '🐞 ¿Por qué falla?', q: '¿Por qué falla mi código?' }, { t: '🔍 Revisa mi código', q: 'Revisa mi código' }];
      if (nivel < 3) r.chips.unshift({ t: '💡 Otra pista', q: 'Dame otra pista' });
      return r;
    }
    if (ej.t === 'op') {
      const malas = ej.o.map((o, i) => i).filter(i => i !== ej.a);
      if (nivel === 1) r.t = '💡 ' + (recuerda || 'Lee con calma cada opción y descarta las que seguro no son.');
      else if (nivel <= 1 + Math.min(2, malas.length - 1)) {
        const k = malas[(nivel - 2) % malas.length];
        r.t = '💡 **Pista ' + nivel + ':** la opción «' + String(ej.o[k]).replace(/`/g, '') + '» no es la correcta. Piensa por qué.';
      } else r.t = 'Ya descarté opciones por ti 😉. La elección final es tuya: si te equivocas, verás la explicación y la pregunta volverá después para que la domines.';
      r.chips = [{ t: '💡 Otra pista', q: 'Dame otra pista' }, { t: '📖 Explícame el tema', q: 'Explícame el tema de esta lección' }];
      return r;
    }
    if (ej.t === 'hueco') {
      const a = [].concat(ej.a || []);
      if (nivel === 1) r.t = '💡 ' + (recuerda || 'Fíjate en qué símbolo o palabra completa la idea.');
      else if (nivel === 2 && a.length) r.t = '💡 **Pista 2:** el primer hueco empieza con «' + String(a[0]).charAt(0) + '»' + (a.length > 1 ? ' y son ' + a.length + ' huecos en total' : '') + '.';
      else r.t = 'Prueba con lo que creas y lee la explicación si fallas. ¡Así se aprende! 💪';
      return r;
    }
    if (ej.t === 'escribe') {
      const a = String((ej.a || [])[0] || '');
      if (nivel === 1) r.t = '💡 ' + (recuerda || 'Piensa en el nombre exacto de lo que se pide.');
      else if (nivel === 2 && a) r.t = '💡 **Pista 2:** empieza con «' + a.charAt(0) + '» y tiene ' + a.length + ' caracteres.';
      else r.t = 'Escríbelo como creas: si fallas, te mostraré la respuesta y su explicación. 😉';
      return r;
    }
    if (ej.t === 'orden') {
      if (nivel === 1) r.t = '💡 ' + (recuerda || 'Piensa qué tiene que pasar primero y qué al final.');
      else if (nivel === 2 && ej.l && ej.l.length) r.t = '💡 **Pista 2:** la primera línea es `' + ej.l[0] + '`.';
      else r.t = '¡Tú puedes! Lee las líneas de arriba hacia abajo como si fueras la computadora. 🧠';
      return r;
    }
    if (ej.t === 'par') {
      if (nivel === 1) r.t = '💡 ' + (recuerda || 'Empieza por la pareja que estés más seguro y ve descartando.');
      else if (nivel === 2 && ej.p && ej.p.length) r.t = '💡 **Pista 2:** `' + ej.p[0][0] + '` va con «' + ej.p[0][1] + '».';
      else r.t = 'Quedan pocas: prueba y aprende de la explicación. 😉';
      return r;
    }
    if (ej.t === 'info') {
      r.t = 'Esta pantalla es para leer con calma 📖. ' + (ej.h ? 'El tema es **' + String(ej.h).replace(/\*\*/g, '') + '**. ' : '') + 'Pregúntame la parte que no entiendas, por ejemplo: «¿qué significa ' + ((String(ej.p || '').match(/`([^`]+)`/) || [])[1] || 'esto') + '?»';
      return r;
    }
    r.t = recuerda || 'Lee la pregunta con calma. ¡Tú puedes!';
    return r;
  }

  function respuestaDoc(res, ctx, pedido) {
    const top = res[0].d;
    const r = { t: '', c: [], chips: [], acc: [], animo: 'feliz' };
    if (top.tipo === 'tema') {
      r.t = '**' + top.tit + '**\n\n' + top.cuerpo;
      if (top.ej) r.c.push({ lang: top.lang === 'gen' ? detectarLang(top.ej, ctx.lang || 'py') : top.lang, c: top.ej });
    } else if (top.tipo === 'info') {
      r.t = '**' + top.tit + '**\n\n' + top.cuerpo;
      if (top.ej && lineasDe(top.ej).length <= 10) r.c.push({ lang: top.lang, c: top.ej });
      if (top.uid) r.acc.push({ t: 'Ver guía: ' + top.leccion, a: 'guia', u: top.uid });
    } else if (top.tipo === 'chuleta') {
      r.t = '**' + top.tit + '** (' + NOMBRE_LANG[top.lang] + '): `' + top.claves + '`\n\n' + top.cuerpo;
      if (top.ej) r.c.push({ lang: top.lang, c: top.ej });
    } else {
      r.t = '**' + top.tit + '**\n\n' + top.cuerpo;
      if (top.uid) r.acc.push({ t: 'Ver guía: ' + top.leccion, a: 'guia', u: top.uid });
    }
    S.ultimoTema = { doc: top, lang: ctx.lang || null, ej: top.ej || '' };
    const vistos = new Set([top.tit]);
    res.slice(1).forEach(x => {
      if (r.chips.length >= 3 || vistos.has(x.d.tit) || x.s < res[0].s * 0.35 || x.d.tipo === 'op') return;
      vistos.add(x.d.tit);
      r.chips.push({ t: x.d.tit, q: '¿Qué es ' + x.d.tit.replace(/^¿|\?$/g, '') + (x.d.lang && x.d.lang !== 'gen' ? ' en ' + NOMBRE_LANG[x.d.lang] : '') + '?' });
    });
    return r;
  }

  function buscarSimbolo(q, qn, ctx) {
    if (typeof CHULETA === 'undefined') return null;
    const nombres = { 'llave': '{ }', 'llaves': '{ }', 'corchete': '[ ]', 'corchetes': '[ ]', 'parentesis': '( )', 'dos puntos': ':', 'punto y coma': ';', 'comillas': '" "', 'comilla invertida': '`', 'backtick': '`', 'numeral': '#', 'gato': '#', 'hashtag': '#', 'flecha': '=>', 'guion bajo': '_', 'asterisco': '*', 'porcentaje': '%', 'arroba': '@', 'signo de pesos': '$', 'dolar': '$', 'picoparentesis': '< >', 'menor que': '< >', 'mayor que': '< >', 'diagonal': '/', 'barra': '/', 'signo de igual': '=', 'exclamacion': '!', 'ampersand': '&', 'barra vertical': '|', 'sangria': '⇥' };
    let s = null;
    const crudo = String(q);
    const exactos = [['{}', '{ }'], ['{ }', '{ }'], ['[]', '[ ]'], ['[ ]', '[ ]'], ['()', '( )'], ['( )', '( )'], ['===', '== ==='], ['==', '== ==='], ['=>', '=>'], ['&&', '&'], ['||', '|'], ['<>', '< >']];
    for (const [k, v] of exactos) if (crudo.includes(k)) { s = v; break; }
    if (!s) {
      const pide = /\b(simbolo|signo|significa|sirve|sirven|para que|que es|que son|uso|usan|usa)\b/.test(qn);
      for (const k of Object.keys(nombres).sort((a, b) => b.length - a.length)) {
        if (new RegExp('\\b' + k + '\\b').test(qn) && (pide || qn.split(' ').length <= 4)) { s = nombres[k]; break; }
      }
      if (!s && pide) {
        const m = crudo.match(/(?:^|\s)([#:;.=%*@$`!_\-/])(?:\s|\?|$)/);
        if (m) s = { '#': '#', ':': ':', ';': ';', '.': '.', '=': '=', '%': '%', '*': '*', '@': '@', '$': '$', '`': '`', '!': '!', '_': '_', '-': '-', '/': '/' }[m[1]];
      }
    }
    if (!s) return null;
    const e = CHULETA.simbolos.find(x => x.s === s);
    if (!e) return null;
    const pedido = lenguajeDe(qn) || null;
    const langs = Object.keys(e.u).filter(l => !pedido || l === pedido);
    if (!langs.length) return { t: '**' + e.n + '** `' + e.s + '`\n\nEn ' + NOMBRE_LANG[pedido] + ' casi no se usa. Donde sí aparece:\n' + Object.keys(e.u).map(l => '• **' + NOMBRE_LANG[l] + ':** ' + e.u[l]).join('\n'), c: [], chips: [], animo: 'feliz' };
    const orden = langs.sort((a, b) => (b === ctx.lang) - (a === ctx.lang));
    return { t: '**' + e.n + '** `' + e.s + '`\n\n' + orden.map(l => '• **' + NOMBRE_LANG[l] + ':** ' + e.u[l]).join('\n'), c: [], chips: [{ t: '📚 Abrir la chuleta', q: '__chuleta' }], animo: 'feliz' };
  }

  async function explicarError(q, ctx, pegado) {
    const r = { t: '', c: [], chips: [], animo: 'pensando' };
    if (pegado && /Traceback|File ".*", line \d+|\w+Error\b|Uncaught/.test(pegado.c)) {
      const resto = lineasDe(pegado.c).filter(l => !/Traceback|File ".*", line \d+|^\s*\^+\s*$|\w+(Error|Exception)\b|Uncaught|^\s*at\s|me sale|^\s*$/.test(l)).join('\n');
      pegado = resto.trim() && /[=(){}<>:]/.test(resto) ? { c: resto, lang: pegado.lang } : null;
    }
    const lang = (pegado && (pegado.lang || detectarLang(pegado.c, ctx.lang))) || ctx.lang || 'py';
    const codigo = pegado ? pegado.c : ctx.codigo || '';
    let er = errorDeTexto(q) || (ctx.ultimo && ctx.ultimo.error) || null;
    if (!er && codigo) er = await errorReal(ctx, codigo, lang === 'web' ? 'js' : lang);
    const h = codigo ? analizar(codigo, lang) : [];
    if (er) {
      const det = detalleError(er, codigo);
      const ln = er.linea || (h.find(x => x.l) || {}).l;
      r.t = '🐞 **' + er.tipo + '**' + (ln ? ' en la línea ' + ln : '') + '\n\n' + (det || (typeof PISTAS_ERROR !== 'undefined' && PISTAS_ERROR[er.tipo]) || 'Algo en tu código no le gustó a la computadora.');
      if (ln && lineaCod(codigo, ln)) r.t += '\n\nMira esta línea: `' + lineaCod(codigo, ln) + '`';
      const cerca = h.filter(x => !x.consejo && (!ln || Math.abs((x.l || ln) - ln) <= 1));
      if (cerca.length) r.t += '\n\n**Pista:** ' + cerca[0].m + ' ' + (cerca[0].p || '');
      r.t += '\n\nCorrígelo tú y vuelve a ejecutar. ¡Tú puedes! 💪';
    } else if (h.filter(x => !x.consejo).length) {
      r.t = '🔎 Encontré esto en tu código:\n' + fmtHallazgos(h.filter(x => !x.consejo), codigo, 3) + '\n\nArréglalo y vuelve a probar.';
    } else if (ctx.donde === 'leccion' && ctx.ej && (ctx.ej.t === 'codigo' || ctx.ej.t === 'term')) {
      const pend = requisitosPendientes(ctx);
      r.t = 'No veo errores de escritura 👀. ' + (pend.length ? 'Lo que pasa es que aún no se cumple: ' + pend.slice(0, 2).map(x => '«' + x.txt.replace(/\*\*/g, '') + '»').join(' y ') + '.' : 'Presiona **Comprobar** para ver qué requisitos faltan.');
      r.chips = [{ t: '💡 Dame una pista', q: 'Dame una pista' }];
    } else if (!codigo) {
      r.t = 'Pégame el código (y el mensaje de error si aparece) y te digo qué está pasando. 🐞';
    } else {
      r.t = 'No encuentro errores de escritura 👀. Ejecuta tu código y, si sale un mensaje en rojo, pégamelo aquí.';
    }
    return r;
  }

  function revisar(ctx, pegado) {
    const lang = (pegado && (pegado.lang || detectarLang(pegado.c, ctx.lang))) || ctx.lang || 'py';
    const codigo = pegado ? pegado.c : ctx.codigo || '';
    const r = { t: '', c: [], chips: [], animo: 'pensando' };
    if (!codigo.trim()) {
      r.t = 'Pégame tu código y lo reviso. 🔍';
      return r;
    }
    const h = analizar(codigo, lang);
    const graves = h.filter(x => !x.consejo), tips = h.filter(x => x.consejo);
    if (graves.length) r.t = '🔍 Revisé tu código de ' + NOMBRE_LANG[lang] + '. Esto hay que arreglar:\n' + fmtHallazgos(graves, codigo, 4);
    else r.t = '✅ No encontré errores de escritura en tu código de ' + NOMBRE_LANG[lang] + '.';
    if (tips.length) r.t += '\n\n**Consejos:**\n' + fmtHallazgos(tips, codigo, 2);
    if (!pegado && ctx.donde === 'leccion' && ctx.ej && ctx.ej.tests) {
      const pend = requisitosPendientes(ctx);
      if (pend.length) r.t += '\n\n**Requisitos ' + (ctx.ultimo ? 'pendientes' : 'por cumplir') + ':** ' + pend.map(x => '«' + x.txt.replace(/\*\*/g, '') + '»').join(', ') + '.';
    }
    r.t += '\n\nTe digo dónde está el problema, pero el arreglo lo haces tú: así se te queda. 😉';
    r.chips = ctx.ej ? [{ t: '💡 Dame una pista', q: 'Dame una pista' }] : [{ t: '📖 Explícame mi código', q: 'Explícame mi código línea por línea' }];
    return r;
  }

  function explicarCod(codigo, lang) {
    const l = lang || detectarLang(codigo);
    const ex = explicar(codigo, l);
    const r = { t: '', c: [], chips: [], animo: 'feliz' };
    if (!ex.length) {
      r.t = 'No encontré código para explicar. Pégalo aquí y te lo explico línea por línea.';
      return r;
    }
    r.t = '📖 Tu código de ' + NOMBRE_LANG[l] + ', línea por línea:\n' + ex.map(x => '• **' + x.l + '.** `' + x.c.slice(0, 70) + '` → ' + x.e).join('\n') + (lineasDe(codigo).filter(x => x.trim()).length > ex.length ? '\n\n(Te expliqué las primeras ' + ex.length + ' líneas.)' : '');
    r.chips = [{ t: '🔍 Revisa este código', q: 'Revisa mi código' }];
    return r;
  }

  function tareaGuiada(qn, ctx) {
    const lang = lenguajeDe(qn) || ctx.lang || 'py';
    const res = buscar(qn, lang, 3);
    const r = { t: '', c: [], chips: [], animo: 'guino' };
    r.t = 'Ese código lo vas a escribir **tú** 😉 (así es como se aprende de verdad). Te ayudo a pensarlo:\n1. **¿Qué datos entran?** (parámetros o input)\n2. **¿Qué tiene que hacer con ellos?** Escríbelo en español, paso a paso.\n3. **¿Qué sale?** (return, print o console.log)\n\nEscribe tu intento, pégamelo y lo revisamos juntos.';
    const tema = res.find(x => x.d.tipo === 'tema' && x.d.ej);
    if (tema) {
      r.t += '\n\nMientras, aquí tienes un ejemplo parecido (no igual) de **' + tema.d.tit + '**:';
      r.c.push({ lang: tema.d.lang === 'gen' ? detectarLang(tema.d.ej, lang) : tema.d.lang, c: tema.d.ej });
    }
    return r;
  }

  function saludoCtx(ctx) {
    const nombre = typeof App !== 'undefined' && App.st && App.st.nombre ? ', ' + App.st.nombre : '';
    if (ctx.donde === 'leccion' && ctx.ej) {
      if (ctx.ej.t === 'codigo' || ctx.ej.t === 'term') return '¡Hola' + nombre + '! 👋 Estoy viendo tu reto. Puedo darte **pistas**, **revisar tu código** o **explicarte un error**. Lo único que no haré es darte la solución completa 😉';
      if (ctx.ej.t === 'info') return '¿Dudas con esta explicación? 📖 Pregúntame lo que no quede claro.';
      return '¿Te atoraste? 🤔 Te doy una pista sin decirte la respuesta.';
    }
    if (ctx.donde === 'lab') return '¡Hola' + nombre + '! Estás en el Laboratorio de ' + NOMBRE_LANG[ctx.lang] + ' 🧪. Pídeme que **explique** o **revise** tu código.';
    return '¡Hola' + nombre + '! Soy **Axo** 🦎💙, tu tutor. Pregúntame lo que quieras de HTML, CSS, JavaScript o Python. Te explico, te doy pistas y reviso tu código… pero los proyectos los haces tú. 😉';
  }

  function chipsCtx(ctx) {
    if (ctx.donde === 'leccion' && ctx.ej) {
      if (ctx.ej.t === 'codigo' || ctx.ej.t === 'term') return [{ t: '💡 Dame una pista', q: 'Dame una pista' }, { t: '🐞 ¿Por qué falla?', q: '¿Por qué falla mi código?' }, { t: '🔍 Revisa mi código', q: 'Revisa mi código' }, { t: '📖 Explícame el tema', q: 'Explícame el tema de esta lección' }];
      if (ctx.ej.t === 'info') return [{ t: '📖 Explícamelo más fácil', q: 'Explícame el tema de esta lección' }, { t: '💡 Dame un ejemplo', q: 'Dame un ejemplo de este tema' }];
      return [{ t: '💡 Dame una pista', q: 'Dame una pista' }, { t: '📖 Explícame el tema', q: 'Explícame el tema de esta lección' }];
    }
    if (ctx.donde === 'lab') return [{ t: '📖 Explica mi código', q: 'Explícame mi código línea por línea' }, { t: '🔍 Revisa mi código', q: 'Revisa mi código' }, { t: '🐞 ¿Por qué falla?', q: '¿Por qué falla mi código?' }];
    return [{ t: '¿Qué es una variable?', q: '¿Qué es una variable?' }, { t: '¿Para qué son las { }?', q: '¿Para qué sirven las llaves { }?' }, { t: '¿Cómo centro un div?', q: '¿Cómo centro un div?' }, { t: '😄 Un chiste', q: 'Cuéntame un chiste de programación' }];
  }

  function temaLeccion(ctx) {
    const info = infoCercana(ctx);
    if (!info) return null;
    return { t: '📖 **' + String(info.h).replace(/\*\*/g, '') + '**\n\n' + (info.p || ''), c: info.c && lineasDe(info.c).length <= 10 ? [{ lang: info.lang === 'web' ? 'js' : info.lang, c: info.c }] : [], chips: [{ t: '💡 Dame una pista', q: 'Dame una pista' }], animo: 'feliz' };
  }

  const CH = typeof IA_CHARLA !== 'undefined' ? IA_CHARLA : { intenciones: {}, abreviaturas: {}, analogias: {}, datos: [], adivinanzas: [], rimas: [], chistes: [], glosario: {} };
  const CRISIS = /\b(me quiero morir|quiero morir|quisiera morir|me quiero suicidar|suicid\w*|no quiero vivir|ya no quiero vivir|quitarme la vida|matarme|me quiero matar|hacerme dano|lastimarme|cortarme|no vale la pena vivir|desaparecer para siempre)\b/;
  const CH_CHIPS = {
    reto: { t: '🧠 Reto rápido', q: 'Hazme una pregunta' },
    chiste: { t: '😄 Un chiste', q: 'Cuéntame un chiste' },
    dato: { t: '💡 Dato curioso', q: 'Dime un dato curioso' },
    adivinanza: { t: '🧩 Adivinanza', q: 'Dime una adivinanza' },
    sigue: { t: '🗺️ ¿Qué sigue?', q: '¿Qué sigue para mí?' },
    puedes: { t: '¿Qué puedes hacer?', q: '¿Qué puedes hacer?' },
    temas: { t: '📖 Explícame un tema', q: '¿Qué temas me puedes explicar?' },
    revisa: { t: '🔍 Revisa mi código', q: 'Revisa mi código' },
    progreso: { t: '📊 ¿Cómo voy?', q: '¿Cómo voy?' }
  };

  function normCharla(t) {
    let s = norm(t).replace(/([aeiou])\1{2,}/g, '$1').replace(/([^aeiou\s\d])\1{2,}/g, '$1$1').replace(/[^a-z0-9ñ\s]/g, ' ');
    s = s.split(/\s+/).map(w => (Object.prototype.hasOwnProperty.call(CH.abreviaturas, w) ? CH.abreviaturas[w] : w)).join(' ');
    return s.replace(/\s+/g, ' ').trim();
  }

  function rasgos(s) {
    const ws = s.split(' ').filter(Boolean);
    const f = new Map();
    const add = (k, v) => f.set(k, (f.get(k) || 0) + v);
    ws.forEach(w => {
      const r = raiz(w);
      add('w:' + r, 1);
      const p = '<' + r + '>';
      for (let i = 0; i + 3 <= p.length; i++) add('c:' + p.slice(i, i + 3), 0.3);
    });
    for (let i = 0; i + 1 < ws.length; i++) add('b:' + raiz(ws[i]) + '_' + raiz(ws[i + 1]), 1.3);
    return f;
  }

  function construirCharla() {
    if (S.charla) return S.charla;
    const ej = [];
    Object.keys(CH.intenciones).forEach(id => CH.intenciones[id].forEach(t => {
      const n = normCharla(t);
      if (n) ej.push({ id, f: rasgos(n) });
    }));
    const df = new Map();
    ej.forEach(e => e.f.forEach((v, k) => df.set(k, (df.get(k) || 0) + 1)));
    const N = ej.length || 1;
    const idf = k => Math.log(1 + N / (df.get(k) || 0.5));
    ej.forEach(e => {
      let n = 0;
      e.v = new Map();
      e.f.forEach((v, k) => {
        const w = v * idf(k);
        e.v.set(k, w);
        n += w * w;
      });
      e.n = Math.sqrt(n) || 1;
    });
    S.charla = { ej, idf };
    return S.charla;
  }

  function intencion(t) {
    const C = construirCharla();
    const s = normCharla(t);
    if (!s) return { id: null, s: 0, s2: 0, norm: '' };
    const q = new Map();
    let n = 0;
    rasgos(s).forEach((v, k) => {
      const w = v * C.idf(k);
      q.set(k, w);
      n += w * w;
    });
    n = Math.sqrt(n) || 1;
    const mejor = {};
    C.ej.forEach(e => {
      let d = 0;
      q.forEach((w, k) => {
        const x = e.v.get(k);
        if (x) d += w * x;
      });
      const sc = d / (n * e.n);
      if (!(e.id in mejor) || sc > mejor[e.id]) mejor[e.id] = sc;
    });
    const orden = Object.keys(mejor).sort((a, b) => mejor[b] - mejor[a]);
    return { id: orden[0] || null, s: mejor[orden[0]] || 0, id2: orden[1] || null, s2: mejor[orden[1]] || 0, norm: s };
  }

  function vocab() {
    if (S.vocab) return S.vocab;
    const charla = new Set();
    Object.values(CH.intenciones).forEach(l => l.forEach(x => palabras(normCharla(x)).forEach(w => charla.add(w))));
    const v = new Set();
    const meter = t => palabras(t).forEach(w => { if (w.length > 2 && !charla.has(w)) v.add(w); });
    (typeof IA_TEMAS !== 'undefined' ? IA_TEMAS : []).forEach(t => meter(t[2] + ' ' + t[3].replace(/\|/g, ' ')));
    if (typeof CHULETA !== 'undefined') ['html', 'css', 'js', 'py', 'java', 'kotlin', 'swift', 'luau', 'c', 'cpp', 'csharp', 'sql'].forEach(l => (CHULETA[l] || []).forEach(e => meter(e.n + ' ' + e.s)));
    ['html', 'css', 'javascript', 'python', 'codigo', 'programar', 'programacion', 'funcion', 'variable', 'bucle', 'lista', 'etiqueta', 'error', 'consola', 'terminal', 'portapapeles', 'api'].forEach(w => v.add(raiz(w)));
    S.vocab = v;
    return v;
  }

  function esPrograma(q) {
    const v = vocab();
    return palabras(normCharla(q)).some(w => v.has(w));
  }

  function nombreUsuario() {
    try { return (typeof App !== 'undefined' && App.st && App.st.nombre) || S.nombre || ''; } catch (e) { return S.nombre || ''; }
  }

  function conNombre() {
    const n = nombreUsuario();
    return n ? ', ' + n : '';
  }

  function saludoHora() {
    const h = new Date().getHours();
    return h >= 5 && h < 12 ? '¡Buenos días' : h >= 12 && h < 19 ? '¡Buenas tardes' : '¡Buenas noches';
  }

  function limpiaMd(t) {
    return String(t == null ? '' : t).replace(/\*\*|`/g, '');
  }

  function stApp() {
    return typeof App !== 'undefined' && App.st ? App.st : null;
  }

  function nuevoQuiz(ctx) {
    if (typeof EJ === 'undefined') return null;
    const st = stApp();
    const hechas = st ? Object.keys(st.hechas || {}) : [];
    const todos = Object.values(EJ).filter(e => e.t === 'op' && e.o && e.o.length >= 2 && e.o.length <= 4 && String(e.q).length < 170 && !/^en el ejemplo|de arriba|este codigo/i.test(norm(e.q)));
    let pool = todos.filter(e => hechas.some(h => e.id.indexOf(h + '-') === 0));
    const curso = (ctx && ctx.lang && ['html', 'css', 'js', 'py'].indexOf(ctx.lang) >= 0 ? ctx.lang : null) || (st ? st.curso : 'html');
    if (pool.length < 4) pool = todos.filter(e => e.cid === curso && /-u[12]-/.test(e.id));
    if (!pool.length) pool = todos;
    S.quizVistos = S.quizVistos || [];
    const libres = pool.filter(e => S.quizVistos.indexOf(e.id) < 0);
    const lista = libres.length ? libres : pool;
    const e = lista[Math.floor(Math.random() * lista.length)];
    S.quizVistos.push(e.id);
    if (S.quizVistos.length > 40) S.quizVistos.shift();
    S.espera = { tipo: 'quiz', ej: e, t: Date.now() };
    const L = 'ABCD';
    const lang = e.lang === 'web' ? 'js' : e.lang;
    return { t: '🧠 **Pregunta rápida de ' + NOMBRE_LANG[lang] + ':**\n\n' + e.q + (e.c ? '\n\n```' + lang + '\n' + e.c + '\n```' : '') + '\n\n' + e.o.map((o, i) => L[i] + ') ' + o).join('\n'), c: [], chips: e.o.map((o, i) => ({ t: L[i] + ') ' + limpiaMd(o).slice(0, 40), q: '__q:' + i })), animo: 'pensando', directo: true };
  }

  function contestarQuiz(q) {
    const e = S.espera.ej;
    let i = -1;
    const m = String(q).match(/^__q:(\d+)$/);
    if (m) i = +m[1];
    else {
      const t = normCharla(q);
      const l = t.match(/^(?:la |el |opcion |inciso |respuesta |es la |creo que la |creo que es la )?([abcd]|[1-4])$/);
      if (l) i = /[abcd]/.test(l[1]) ? 'abcd'.indexOf(l[1]) : +l[1] - 1;
      else {
        const ops = e.o.map(o => normCharla(limpiaMd(o)));
        i = ops.findIndex(o => o && (o === t || (t.length > 3 && o.indexOf(t) >= 0) || (o.length > 3 && t.indexOf(o) >= 0)));
      }
    }
    if (i < 0 || i >= e.o.length) return null;
    S.espera = null;
    const bien = i === e.a;
    return { t: (bien ? elegirTxt(['✅ ¡Correcto!', '✅ ¡Exacto!', '✅ ¡Muy bien!', '✅ ¡Eso!']) + ' ' : '❌ Casi. La correcta es **' + limpiaMd(e.o[e.a]) + '**.\n\n') + (e.e || ''), c: [], chips: [{ t: '🧠 Otra pregunta', q: 'Otra pregunta' }, { t: 'Ya no, gracias', q: 'No, gracias' }], animo: bien ? 'celebra' : 'pensando', directo: true };
  }

  function nuevaAdivinanza() {
    const lista = CH.adivinanzas;
    if (!lista.length) return null;
    S.advVistas = S.advVistas || [];
    let i = Math.floor(Math.random() * lista.length);
    for (let k = 0; k < lista.length && S.advVistas.indexOf(i) >= 0; k++) i = (i + 1) % lista.length;
    S.advVistas.push(i);
    if (S.advVistas.length > lista.length - 1) S.advVistas.shift();
    S.espera = { tipo: 'adivinanza', i, intentos: 0, t: Date.now() };
    return { t: '🧩 ' + lista[i][0], c: [], chips: [{ t: '💡 Pista', q: 'Dame una pista' }, { t: '🙈 Me rindo', q: 'Me rindo' }], animo: 'guino', directo: true };
  }

  function contestarAdivinanza(q) {
    const a = CH.adivinanzas[S.espera.i];
    const t = normCharla(q);
    const otra = [{ t: '🧩 Otra adivinanza', q: 'Otra adivinanza' }, CH_CHIPS.reto];
    if (/\b(pista|ayuda|ayudame)\b/.test(t)) return { t: '💡 Pista: ' + a[2], c: [], chips: [{ t: '🙈 Me rindo', q: 'Me rindo' }], animo: 'guino', directo: true };
    if (/\b(me rindo|rindo|no se|no lo se|ni idea|no tengo idea|me doy)\b/.test(t) || /^(dime|dimelo|dime la respuesta|cual es|cual era|la respuesta|respuesta)$/.test(t)) {
      S.espera = null;
      return { t: 'Era… ' + a[3], c: [], chips: otra, animo: 'feliz', directo: true };
    }
    if (a[1].some(k => t.split(' ').some(w => w === k || raiz(w) === raiz(k)))) {
      S.espera = null;
      return { t: '🎉 ¡Correcto! ' + a[3], c: [], chips: otra, animo: 'celebra', directo: true };
    }
    S.espera.intentos++;
    if (S.espera.intentos >= 2) {
      S.espera = null;
      return { t: '¡Uy, no! 😄 Era… ' + a[3], c: [], chips: otra, animo: 'guino', directo: true };
    }
    return { t: 'Mmm, no 😄. Intenta otra vez. Pista: ' + a[2], c: [], chips: [{ t: '🙈 Me rindo', q: 'Me rindo' }], animo: 'guino', directo: true };
  }

  function calcular(t) {
    let s = norm(t).replace(/^(cuanto|cuantos|calcula|calcular|resuelve|resuelveme|cual es el resultado de|dime cuanto es|me dices cuanto es|cuanto seria)\b\s*(es|son|da|seria|sale|dan)?\s*/, '').replace(/[?=]/g, '').trim();
    s = s.replace(/(\d)\s*[x×]\s*(?=[\d(])/g, '$1*').replace(/÷/g, '/').replace(/\^/g, '**').replace(/\bmas\b/g, '+').replace(/\bmenos\b/g, '-').replace(/\bpor\b/g, '*').replace(/\bentre\b/g, '/').replace(/(\d),(\d)/g, '$1.$2');
    if (!/^[\d\s.+\-*/%()]+$/.test(s) || !/\d/.test(s) || !/\d\s*(\*\*|[+\-*/%])\s*[\d(.]/.test(s)) return null;
    const tok = s.replace(/\s+/g, '');
    let i = 0;
    const num = () => {
      const m = tok.slice(i).match(/^(\d+(\.\d+)?|\.\d+)/);
      if (!m) throw new Error('x');
      i += m[0].length;
      return parseFloat(m[0]);
    };
    let expr = null;
    const prim = () => {
      if (tok[i] === '(') {
        i++;
        const v = expr();
        if (tok[i] !== ')') throw new Error('x');
        i++;
        return v;
      }
      if (tok[i] === '-') {
        i++;
        return -prim();
      }
      if (tok[i] === '+') {
        i++;
        return prim();
      }
      return num();
    };
    const pot = () => {
      const b = prim();
      if (tok.startsWith('**', i)) {
        i += 2;
        return Math.pow(b, pot());
      }
      return b;
    };
    const term = () => {
      let v = pot();
      while (i < tok.length && /[*/%]/.test(tok[i]) && !tok.startsWith('**', i)) {
        const o = tok[i++];
        const r = pot();
        if ((o === '/' || o === '%') && r === 0) throw new Error('cero');
        v = o === '*' ? v * r : o === '/' ? v / r : v % r;
      }
      return v;
    };
    expr = () => {
      let v = term();
      while (i < tok.length && /[+-]/.test(tok[i])) {
        const o = tok[i++];
        const r = term();
        v = o === '+' ? v + r : v - r;
      }
      return v;
    };
    try {
      const v = expr();
      if (i !== tok.length || !isFinite(v)) return null;
      return { e: tok.replace(/\*\*/g, '§').replace(/([+\-*/%§])/g, ' $1 ').replace(/§/g, '**').replace(/\(\s/g, '(').replace(/\s\)/g, ')').replace(/\s+/g, ' ').trim(), v: Math.round(v * 1e10) / 1e10, pot: /\^/.test(t) };
    } catch (e) {
      return e.message === 'cero' ? { e: s, cero: true } : null;
    }
  }

  function respCalculo(c) {
    if (c.cero) return { t: '🧮 ¡No se puede dividir entre cero! 😅 Python te mostraría `ZeroDivisionError` y JavaScript te daría `Infinity`.', c: [], chips: [], animo: 'sorpresa', directo: true };
    const mezcla = /[+-]/.test(c.e.replace(/^-/, '')) && /[*/%]/.test(c.e) && !/\(/.test(c.e);
    return { t: '🧮 `' + c.e + '` = **' + c.v + '**' + (mezcla ? '\n\nOjo: primero se multiplica y divide, y después se suma y resta (igual que en mate).' : '') + (c.pot ? '\n\nEn Python y JavaScript la potencia se escribe con `**`: el `^` significa otra cosa.' : '') + '\n\nEn código se escribe igual: `print(' + c.e + ')` en Python o `console.log(' + c.e + ')` en JavaScript.', c: [], chips: [CH_CHIPS.reto], animo: 'feliz', directo: true };
  }

  function respCrisis() {
    S.espera = null;
    return { t: 'Siento mucho que te sientas así 💙. Lo que sientes importa y no tienes que pasarlo sin ayuda.\n\nPor favor, habla ahora con un adulto de confianza o llama a la **Línea de la Vida: 800 911 2000** (México, gratis y confidencial, las 24 horas). Si estás en peligro inmediato, llama al **911**. Si vives en otro país, en **findahelpline.com** encuentras la línea de ayuda de tu país.\n\nYo solo soy un programa, pero aquí estaré cuando quieras volver a programar. 💙', c: [], chips: [], animo: 'triste', directo: true, bloqueo: true };
  }

  function respProgreso() {
    const st = stApp();
    if (!st) return { t: 'Todavía no tengo tus datos de progreso.', c: [], chips: [], directo: true };
    const n = Object.keys(st.hechas || {}).length;
    let pc = '';
    try { if (typeof progresoCurso === 'function') pc = ' En **' + CURSOS[st.curso].nombre + '** vas al **' + progresoCurso(st.curso) + '%**.'; } catch (e) {}
    const animo = n === 0 ? '¡Todo gran programador empezó en cero! Tu primera lección te espera 🚀' : st.racha >= 3 ? '¡Vas con todo! Esa constancia es la clave 🔥' : '¡Buen avance! Practicar un poquito cada día hace la diferencia 💪';
    return { t: '📊 Llevas **' + st.xp + ' XP**, una racha de **' + st.racha + (st.racha === 1 ? ' día' : ' días') + '** 🔥, **' + st.gemas + ' gemas** 💎 y **' + n + (n === 1 ? ' lección' : ' lecciones') + '** completadas.' + pc + '\n\n' + animo, c: [], chips: [CH_CHIPS.sigue, CH_CHIPS.reto], animo: 'celebra', directo: true };
  }

  function respSigue() {
    const st = stApp();
    try {
      if (st && typeof nodoActual === 'function') {
        const n = nodoActual(st.curso);
        if (!n) return { t: '🏆 ¡Terminaste todo el curso de **' + CURSOS[st.curso].nombre + '**! Prueba otro curso o repasa en la Práctica.', c: [], chips: [{ t: '🗺️ Ir a Aprender', q: '__ir:aprender' }], animo: 'celebra', directo: true };
        const d = descNodo(n);
        return { t: '🗺️ Tu siguiente paso en **' + CURSOS[st.curso].nombre + '** es: **' + d.titulo + '** (' + d.sub + ').\n\nTe espera en la pestaña **Aprender**. ¡Vamos! 🚀', c: [], chips: [{ t: '🗺️ Ir a Aprender', q: '__ir:aprender' }, CH_CHIPS.reto], animo: 'feliz', directo: true };
      }
    } catch (e) {}
    return { t: 'Ve a la pestaña **Aprender** y toca el nodo que brilla: esa es tu siguiente lección. 🚀', c: [], chips: [], directo: true };
  }

  function respHora() {
    const d = new Date();
    let h = '', f = '';
    try {
      h = d.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' });
      f = d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) {
      h = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
      f = d.toDateString();
    }
    return { t: '🕒 Son las **' + h + '** del ' + f + '.\n\nDato: en JavaScript la fecha se obtiene con `new Date()` y en Python con `datetime.now()`.', c: [], chips: [], animo: 'feliz', directo: true };
  }

  function listaTemas(ctx) {
    const grupos = { html: [], css: [], js: [], py: [] };
    (typeof IA_TEMAS !== 'undefined' ? IA_TEMAS : []).forEach(t => { if (grupos[t[1]]) grupos[t[1]].push(t[2]); });
    const orden = ['html', 'css', 'js', 'py'].sort((a, b) => (b === ctx.lang) - (a === ctx.lang));
    return { t: '📖 Puedo explicarte muchos temas. Algunos:\n' + orden.map(l => '• **' + NOMBRE_LANG[l] + ':** ' + grupos[l].slice(0, 6).join(', ')).join('\n') + '\n\nPregúntame como quieras, por ejemplo: «¿qué es un bucle?» o «¿cómo copio al portapapeles?»', c: [], chips: [{ t: '¿Qué es una API?', q: '¿Qué es una API?' }, { t: '¿Qué es una promesa?', q: '¿Qué es una promesa en JavaScript?' }, { t: '¿Cómo centro un div?', q: '¿Cómo centro un div?' }], animo: 'feliz', directo: true };
  }

  function fueraTema(q) {
    const t = normCharla(q);
    let extra = '';
    if (/clima|llover|lluvia|temperatura/.test(t)) extra = ' ¡Pero con JavaScript y una API del clima podrías hacer tu propia app del tiempo! ☀️ (se usa `fetch`).';
    else if (/futbol|partido|equipo|gol/.test(t)) extra = ' ¡Pero podrías programar un marcador de fútbol con HTML, CSS y JavaScript! ⚽';
    else if (/cancion|musica|serie|pelicula/.test(t)) extra = ' ¡Pero podrías hacer tu propio reproductor con la etiqueta `<audio>`! 🎧';
    else if (/receta|cocina|pastel|cenar|comer/.test(t)) extra = ' ¡Pero podrías hacer una página de recetas con HTML y CSS! 🍰';
    else if (/tarea|historia|geografia|capital|presidente|planeta/.test(t)) extra = ' Para eso, mejor pregúntale a tu maestro o búscalo en una enciclopedia. 📚';
    return { t: 'Esa no me la sé 🙈. Yo soy experto en programación (HTML, CSS, JavaScript y Python)… y en ajolotes 🦎.' + extra, c: [], chips: [CH_CHIPS.temas, CH_CHIPS.reto], animo: 'guino', directo: true };
  }

  const CHARLA_H = {
    saludo: ctx => Object.assign({ t: elegirTxt([saludoHora() + conNombre() + '! 👋 ¿Listo para programar un rato?', '¡Hola' + conNombre() + '! 🦎💙 ¿Qué aprendemos hoy?', '¡Qué onda' + conNombre() + '! 😄 ¿En qué te ayudo?']) + (new Date().getHours() < 5 ? '\n\n(¿No deberías estar durmiendo? 😴)' : ''), c: [], animo: 'feliz', directo: true }, { chips: ctx.donde === 'leccion' ? chipsCtx(ctx) : [CH_CHIPS.sigue, CH_CHIPS.reto, CH_CHIPS.chiste, CH_CHIPS.puedes] }),
    como_estas: () => {
      S.espera = { tipo: 'animo', t: Date.now() };
      return { t: elegirTxt(['¡Muy bien, gracias por preguntar! 😊 Con muchas ganas de programar contigo. ¿Y tú, cómo estás?', '¡Súper! Mis branquias están felices 🦎✨. ¿Y tú qué tal?', '¡De maravilla! Hoy amanecí con ganas de enseñar bucles 🔁. ¿Cómo te va a ti?']), c: [], chips: [{ t: '😄 Bien', q: 'Bien, gracias' }, { t: '😐 Más o menos', q: 'Más o menos' }, { t: '😔 No muy bien', q: 'No muy bien' }], animo: 'feliz', directo: true };
    },
    animo_bien: (ctx, q) => ({ t: (/\by tu\b/.test(normCharla(q)) ? '¡Yo también estoy muy bien, gracias! 😊 ' : '') + elegirTxt(['¡Qué bueno! 😄 Aprovechemos esa energía: ¿seguimos con tu siguiente lección o te pongo un reto rápido?', '¡Me alegra mucho! 💙 ¿Hacemos algo divertido? Tengo retos, adivinanzas y datos curiosos.']), c: [], chips: [CH_CHIPS.sigue, CH_CHIPS.reto, CH_CHIPS.adivinanza], animo: 'celebra', directo: true }),
    animo_mal: (ctx, q) => {
      const t = normCharla(q);
      let r = 'Lo siento 💙. Está bien no estar al cien. Si algo te preocupa, platícalo con alguien de confianza. ¿Quieres algo ligero mientras? Puedo contarte un chiste o un dato curioso.';
      if (/cansad|sueno|agotad|dormir/.test(t)) r = 'Descansar también es parte de aprender 😴. Hasta 10 minutos de práctica cuentan; si estás muy cansado, mejor duerme y mañana seguimos con energía.';
      else if (/estresad|frustrad|nervios|harto/.test(t)) r = 'Respira hondo 🫁. Equivocarte no significa que lo hagas mal: significa que estás aprendiendo. ¿Vemos juntos lo que te está costando?';
      else if (/enojad|de malas|coraje/.test(t)) r = 'Uf, entiendo 😤. A veces conviene una pausa corta y volver con calma. Aquí estaré cuando quieras.';
      else if (/solo|sola/.test(t)) r = 'Lamento que te sientas así 💙. Hablar con alguien de confianza (familia, amigos o un maestro) ayuda mucho. Y mientras, aquí estoy para aprender contigo.';
      return { t: r, c: [], chips: [CH_CHIPS.chiste, CH_CHIPS.dato, CH_CHIPS.reto], animo: 'triste', directo: true };
    },
    aburrido: () => {
      S.espera = { tipo: 'oferta', accion: 'quiz', t: Date.now() };
      return { t: '¿Aburrido? ¡Eso se arregla! 😎 ¿Te pongo un **reto rápido** de programación? También tengo adivinanzas y datos curiosos.', c: [], chips: [{ t: '¡Sí, un reto!', q: 'Sí' }, CH_CHIPS.adivinanza, CH_CHIPS.dato], animo: 'guino', directo: true };
    },
    ayuda: (ctx, q) => {
      const lang = lenguajeDe(norm(q));
      if (ctx.donde === 'leccion' && ctx.ej) return { t: '¡Claro que sí! 💪 ¿Te doy una pista para este ejercicio o prefieres que te explique el tema?', c: [], chips: chipsCtx(ctx), animo: 'feliz', directo: true };
      if (ctx.donde === 'lab') return { t: '¡Claro! 💪 Puedo explicarte o revisar el código que tienes en el Laboratorio. ¿Qué hacemos?', c: [], chips: chipsCtx(ctx), animo: 'feliz', directo: true };
      if (lang) return { t: '¡Claro! ¿Qué quieres saber de ' + NOMBRE_LANG[lang] + '? Pregúntame lo que sea 😊', c: [], chips: lang === 'py' ? [{ t: '¿Qué es una variable?', q: '¿Qué es una variable en Python?' }, { t: '¿Cómo hago un for?', q: '¿Cómo hago un for en Python?' }, { t: '¿Qué es una función?', q: '¿Qué es una función en Python?' }] : lang === 'js' ? [{ t: '¿Qué es el DOM?', q: '¿Qué es el DOM?' }, { t: '¿Qué es una promesa?', q: '¿Qué es una promesa en JavaScript?' }, { t: '¿Cómo copio al portapapeles?', q: '¿Cómo copio al portapapeles con JavaScript?' }] : lang === 'css' ? [{ t: '¿Cómo centro un div?', q: '¿Cómo centro un div?' }, { t: '¿Qué es flexbox?', q: '¿Qué es flexbox?' }] : [{ t: '¿Qué es una etiqueta?', q: '¿Qué es una etiqueta en HTML?' }, { t: '¿Cómo pongo una imagen?', q: '¿Cómo pongo una imagen en HTML?' }], animo: 'feliz', directo: true };
      return { t: '¡Claro que sí' + conNombre() + '! 💪 ¿Con qué te ayudo? Puedo explicarte un tema, revisar tu código, explicarte un error o ponerte un reto.', c: [], chips: [CH_CHIPS.temas, CH_CHIPS.revisa, CH_CHIPS.reto, CH_CHIPS.sigue], animo: 'feliz', directo: true };
    },
    temas: ctx => listaTemas(ctx),
    quien_eres: () => ({ t: 'Soy **Axo** 🦎💙, un ajolote mexicano que se volvió tutor de programación. Vivo en Cobalto y te ayudo a aprender HTML, CSS, JavaScript y Python: te explico, te doy pistas y reviso tu código… pero los proyectos los haces tú 😉', c: [], chips: [CH_CHIPS.puedes, { t: '¿Eres una IA?', q: '¿Eres una IA?' }, { t: '¿Qué es un ajolote?', q: '¿Qué es un ajolote?' }], animo: 'feliz', directo: true }),
    que_puedes: ctx => ({ t: 'Puedo:\n• 📖 Explicarte temas de HTML, CSS, JavaScript y Python (¡y APIs como el portapapeles!).\n• 💡 Darte pistas sin decirte la respuesta.\n• 🔍 Revisar tu código y explicarte los errores.\n• 🧠 Ponerte retos rápidos, adivinanzas y datos curiosos.\n• 📊 Decirte cómo vas y qué lección sigue.\n\nLo que no hago: proyectos o tareas completas. ¡Esos los construyes tú y yo te acompaño!', c: [], chips: [CH_CHIPS.temas, CH_CHIPS.reto, CH_CHIPS.progreso], animo: 'feliz', directo: true }),
    eres_ia: () => {
      const av = stApp() && stApp().ajustes.ia === 'avanzada';
      return { t: 'Soy una **inteligencia artificial pequeñita** 🤖🦎. No soy una persona ni tengo sentimientos de verdad, pero me encanta ayudarte a aprender. ' + (av ? 'En el modo avanzado uso un modelo de lenguaje que corre dentro de tu dispositivo.' : 'Funciono dentro de tu navegador, sin internet: reconozco lo que me preguntas, busco en lo que sé y reviso tu código.'), c: [], chips: [CH_CHIPS.puedes, { t: '¿Qué es la inteligencia artificial?', q: '¿Qué es la inteligencia artificial?' }], animo: 'guino', directo: true };
    },
    creador: () => ({ t: 'Me crearon para **Cobalto**, una app hecha para que aprendas a programar de verdad 💙. Y un dato curioso: estoy escrito en **JavaScript**, ¡el mismo lenguaje que estás aprendiendo!', c: [], chips: [CH_CHIPS.puedes], animo: 'feliz', directo: true }),
    edad: () => ({ t: 'Nací con Cobalto en 2026, así que soy un ajolote bebé 🐣. Pero los ajolotes podemos vivir más de 10 años, ¡así que tenemos mucho tiempo para programar juntos!', c: [], chips: [{ t: '¿Qué es un ajolote?', q: '¿Qué es un ajolote?' }], animo: 'guino', directo: true }),
    ajolote: () => {
      const d = CH.datos.filter(x => /ajolote/i.test(x));
      return { t: 'El **ajolote** es un anfibio mexicano 🦎: es pariente de las salamandras, aunque mucha gente cree que es un pez.\n\n' + (d.length ? elegirTxt(d) : '') + '\n\n¡Por eso soy un ajolote: aprendo, me equivoco y me regenero! 💪', c: [], chips: [{ t: '💡 Otro dato', q: 'Dime un dato curioso' }], animo: 'feliz', directo: true };
    },
    gustos: () => ({ t: elegirTxt(['Mi color favorito es el **azul cobalto**, obvio 💙. Y mi comida favorita… ¡los bucles bien hechos! 😋', 'Me encanta programar, nadar en Xochimilco 🌊 y ver a la gente aprender. ¿Mi lenguaje favorito? Python me hace sentir como pez en el agua 🐍.', 'Me gustan los tacos 🌮 (bueno, los imagino, soy un programa) y los códigos sin errores ✨.']), c: [], chips: [{ t: '¿Y a ti qué te gusta?', q: '¿Qué lenguaje aprendo primero?' }, CH_CHIPS.chiste], animo: 'feliz', directo: true }),
    donde_vives: () => ({ t: 'Vivo en **Cobalto**, dentro de tu navegador 🌐. Mis primos ajolotes viven en los canales de **Xochimilco**, en la Ciudad de México 🇲🇽.', c: [], chips: [{ t: '¿Qué es un ajolote?', q: '¿Qué es un ajolote?' }], animo: 'feliz', directo: true }),
    carino: () => ({ t: elegirTxt(['¡Ay, me haces sonrojar! 🥰 Yo también disfruto mucho aprender contigo. ¿Seguimos?', '¡Gracias! 💙 Tú eres quien hace el trabajo duro; yo solo te acompaño.', '¡Qué buena onda! 😄 Ser tu compañero de estudio me hace feliz.']), c: [], chips: [CH_CHIPS.sigue, CH_CHIPS.reto], animo: 'celebra', directo: true }),
    insulto: () => ({ t: 'Uy 😅. Está bien, a veces programar frustra. Si algo no te salió, cuéntame qué pasó y lo resolvemos juntos.', c: [], chips: [CH_CHIPS.revisa, CH_CHIPS.chiste], animo: 'triste', directo: true }),
    gracias: () => ({ t: elegirTxt(['¡De nada! 💙 Sigue así.', '¡Para eso estoy! 🦎', '¡Me encanta que aprendas! ✨ ¿Algo más?', '¡Con gusto' + conNombre() + '! 😄']), c: [], chips: [CH_CHIPS.reto, CH_CHIPS.sigue], animo: 'celebra', directo: true }),
    despedida: () => {
      const st = stApp();
      const r = st && st.racha > 0 ? 'No olvides practicar mañana para mantener tu racha de **' + st.racha + (st.racha === 1 ? ' día' : ' días') + '** 🔥' : 'Vuelve pronto para empezar tu racha 🔥';
      return { t: '¡Nos vemos' + conNombre() + '! 👋 ' + r, c: [], chips: [], animo: 'feliz', directo: true };
    },
    chiste: () => ({ t: elegirTxt((typeof IA_CHISTES !== 'undefined' ? IA_CHISTES : []).concat(CH.chistes)), c: [], chips: [{ t: '😄 Otro chiste', q: 'Otro chiste' }, CH_CHIPS.adivinanza], animo: 'celebra', directo: true }),
    adivinanza: () => nuevaAdivinanza(),
    dato: () => ({ t: '💡 ' + elegirTxt(CH.datos), c: [], chips: [{ t: '💡 Otro dato', q: 'Otro dato curioso' }, CH_CHIPS.reto], animo: 'feliz', directo: true }),
    quiz: ctx => nuevoQuiz(ctx),
    motivacion: ctx => ({ t: '¡Ey, no te rindas! 💪 Programar cuesta trabajo al principio, incluso a los expertos. Cada error que corriges te hace más fuerte.\n\n• Divide el problema en pasos pequeños.\n• Usa las pistas: también es aprender.\n• Si te frustras, descansa 5 minutos y vuelve.\n\n¿Vemos juntos lo que te está costando?', c: [], chips: ctx.ej ? [{ t: '💡 Dame una pista', q: 'Dame una pista' }, { t: '🐞 ¿Por qué falla?', q: '¿Por qué falla mi código?' }] : [CH_CHIPS.temas, CH_CHIPS.sigue], animo: 'feliz', directo: true }),
    progreso: () => respProgreso(),
    que_sigue: () => respSigue(),
    app_gemas: () => ({ t: 'Ganas **gemas** 💎 al terminar lecciones, misiones diarias, cofres y pruebas. Úsalas en la **Tienda** para recargar corazones, proteger tu racha o comprarme accesorios 😎.', c: [], chips: [{ t: '🛍️ Ir a la tienda', q: '__ir:tienda' }], animo: 'feliz', directo: true }),
    app_corazones: () => ({ t: 'Tienes **5 corazones** ❤️. Pierdes uno cuando fallas en una lección y recuperas uno cada **20 minutos**. También ganas uno al terminar una Práctica, puedes comprar una recarga con gemas o activar el **Modo aprendizaje** en Ajustes para tener corazones ilimitados.', c: [], chips: [{ t: '⚙️ Ir a Ajustes', q: '__ir:ajustes' }], animo: 'feliz', directo: true }),
    app_racha: () => ({ t: 'Tu **racha** 🔥 cuenta los días seguidos que practicas. Completa al menos una lección al día para mantenerla. Con el **Protector de racha** de la tienda la cuidas si un día no puedes.', c: [], chips: [CH_CHIPS.progreso], animo: 'feliz', directo: true }),
    app_lab: () => ({ t: 'El **Laboratorio** 🧪 es tu zona libre: escribe y ejecuta Python (con terminal), JavaScript y páginas web sin miedo a romper nada. ¡Ahí puedes probar todo lo que te enseño!', c: [], chips: [{ t: '🧪 Ir al Laboratorio', q: '__lab' }], animo: 'feliz', directo: true }),
    app_tienda: () => ({ t: 'En la **Tienda** 🛍️ cambias tus gemas por recargas de corazones, protectores de racha, doble XP ¡y accesorios para mí! Tengo lentes, gorra, corona, audífonos, sombrero de mago, moño y bufanda 😎.', c: [], chips: [{ t: '🛍️ Ir a la tienda', q: '__ir:tienda' }], animo: 'guino', directo: true }),
    app_cursos: (ctx, q) => {
      const otros = /\b(java|c|lua|luau|kotlin|swift|php|ruby|rust|go)\b/.test(normCharla(q));
      return { t: (otros ? 'Por ahora enseño **HTML**, **CSS**, **JavaScript** y **Python**. ¡Pero lo que aprendes aquí (variables, condicionales, bucles y funciones) te sirve para cualquier otro lenguaje, incluso Lua y Luau de Roblox!' : 'En Cobalto hay 4 cursos: **HTML**, **CSS**, **JavaScript** y **Python**.') + '\n\nCambias de curso con el botón de arriba a la izquierda, el que dice el nombre del curso.', c: [], chips: [{ t: '¿Cuál aprendo primero?', q: '¿Qué lenguaje aprendo primero?' }], animo: 'feliz', directo: true };
    },
    app_voz: () => ({ t: 'Hablo con la voz de tu navegador o con voces de **ElevenLabs** si están disponibles 🔊. En las lecciones, el botón de la bocina activa o silencia la lectura, y en **Ajustes → Voz de Axo** cambias la velocidad o la voz. Toca 🔊 debajo de mis mensajes para escucharme.', c: [], chips: [{ t: '⚙️ Ir a Ajustes', q: '__ir:ajustes' }], animo: 'feliz', directo: true }),
    hora: () => respHora(),
    primer_lenguaje: () => ({ t: 'Depende de lo que quieras hacer:\n• **Páginas web:** empieza con HTML, sigue con CSS y luego JavaScript.\n• **Algo más general** (automatizar, datos, IA): Python es muy fácil de leer.\n\nNo hay respuesta incorrecta: ¡lo importante es empezar y practicar diario! 🚀', c: [], chips: [CH_CHIPS.sigue], animo: 'feliz', directo: true }),
    tiempo_aprender: () => ({ t: 'Depende de cuánto practiques. Con 15 o 20 minutos diarios, en unas semanas ya harás programas pequeños y en unos meses proyectos completos. La clave es la **constancia**, no la velocidad 🐢✨.', c: [], chips: [CH_CHIPS.progreso], animo: 'feliz', directo: true }),
    mate: () => ({ t: 'No necesitas ser un genio de las matemáticas 🧮. Para empezar basta con sumar, restar, multiplicar y dividir. Programar se trata más de **pensar en pasos** y resolver problemas.', c: [], chips: [CH_CHIPS.reto], animo: 'feliz', directo: true }),
    trabajo: () => ({ t: 'Quienes programan crean páginas web, apps, videojuegos, robots, inteligencia artificial y mucho más 💼. Es un área con muchas oportunidades. Lo que se gana depende del país y la experiencia, pero el primer paso es aprender bien las bases… ¡y en eso estamos!', c: [], chips: [CH_CHIPS.sigue], animo: 'feliz', directo: true }),
    fuera_tema: (ctx, q) => fueraTema(q),
    canta: () => ({ t: elegirTxt(CH.rimas), c: [], chips: [{ t: '🎵 Otra', q: 'Cántame otra' }, CH_CHIPS.chiste], animo: 'celebra', directo: true }),
    risa: () => ({ t: elegirTxt(['¡Jajaja! 😄 Me encanta que te rías.', '¡Jaja! 😆 ¿Otro chiste?', '😂 ¡Mis branquias también se ríen!']), c: [], chips: [{ t: '😄 Otro chiste', q: 'Otro chiste' }], animo: 'celebra', directo: true }),
    afirmar: ctx => ({ t: '¡Va! 😄 ¿En qué te ayudo?', c: [], chips: ctx.ej ? chipsCtx(ctx) : [CH_CHIPS.temas, CH_CHIPS.reto, CH_CHIPS.sigue], animo: 'feliz', directo: true }),
    negar: () => ({ t: 'Está bien 👍. Aquí estaré cuando me necesites.', c: [], chips: [], animo: 'feliz', directo: true }),
    no_entendi: () => seguimiento('facil'),
    otro_ejemplo: () => seguimiento('ejemplo'),
    por_que: () => seguimiento('porque'),
    mi_nombre: () => {
      const n = nombreUsuario();
      return { t: n ? 'Te llamas **' + n + '** 😊. ¡Claro que me acuerdo!' : 'Todavía no sé tu nombre 🙈. Dímelo así: «me llamo …».', c: [], chips: [], animo: 'feliz', directo: true };
    }
  };

  function seguimiento(tipo) {
    const u = S.ultimoTema;
    if (!u) return { t: tipo === 'ejemplo' ? '¿Un ejemplo de qué tema? Pregúntame, por ejemplo: «dame un ejemplo de un bucle for».' : '¿Sobre qué tema? Pregúntame, por ejemplo: «¿qué es una variable?»', c: [], chips: [CH_CHIPS.temas], animo: 'pensando', directo: true };
    const d = u.doc;
    if (tipo === 'facil') {
      const a = CH.analogias[d.id];
      return { t: '🧸 Te lo explico más fácil' + (a ? ':\n\n' + a : '.') + '\n\nEn resumen: ' + primeraFrase(d.cuerpo), c: [], chips: [{ t: '💡 Otro ejemplo', q: 'Dame otro ejemplo' }], animo: 'feliz', directo: true };
    }
    if (tipo === 'porque') {
      const a = CH.analogias[d.id];
      return { t: '🤔 ' + d.cuerpo + (a ? '\n\nPiénsalo así: ' + a : ''), c: [], chips: [{ t: '💡 Otro ejemplo', q: 'Dame otro ejemplo' }], animo: 'pensando', directo: true };
    }
    const res = buscar(d.tit + ' ' + (d.claves || '').split('|').slice(0, 3).join(' '), u.lang || d.lang, 12);
    const alt = res.map(x => x.d).find(x => x.ej && x.ej !== u.ej && x.id !== d.id && (x.lang === d.lang || d.lang === 'gen' || x.lang === u.lang));
    if (!alt) return { t: 'No tengo otro ejemplo de eso a la mano 😅. ¡Inventa uno tú en el Laboratorio y yo lo reviso!', c: [], chips: [{ t: '🧪 Ir al Laboratorio', q: '__lab' }], animo: 'guino', directo: true };
    S.ultimoTema = { doc: d, lang: u.lang, ej: alt.ej };
    return { t: '💡 Otro ejemplo (' + alt.tit + '):', c: [{ lang: alt.lang === 'gen' ? detectarLang(alt.ej, u.lang || 'py') : alt.lang, c: alt.ej }], chips: [{ t: '🧸 Más fácil', q: 'Explícalo más fácil' }], animo: 'feliz', directo: true };
  }

  function pendiente(q, ctx) {
    const e = S.espera;
    if (!e) return null;
    if (Date.now() - e.t > 240000) {
      S.espera = null;
      return null;
    }
    if (e.tipo === 'quiz') {
      const r = contestarQuiz(q);
      if (r) return r;
      S.espera = null;
      return null;
    }
    if (e.tipo === 'adivinanza') {
      const t = normCharla(q);
      const it = intencion(q);
      const otra = it.id && it.s >= 0.62 && ['afirmar', 'negar', 'no_entendi', 'ayuda', 'motivacion'].indexOf(it.id) < 0 && !/\b(pista|rindo|no se|ni idea)\b/.test(t);
      if (!otra && (t.split(' ').length <= 5 || /\b(pista|me rindo|no se|ni idea)\b/.test(t))) return contestarAdivinanza(q);
      S.espera = null;
      return null;
    }
    if (e.tipo === 'oferta') {
      const it = intencion(q);
      S.espera = null;
      if (it.id === 'afirmar' && it.s >= 0.5) {
        if (e.accion === 'quiz') return nuevoQuiz(ctx);
        if (e.accion === 'adivinanza') return nuevaAdivinanza();
      }
      if (it.id === 'negar' && it.s >= 0.5) return CHARLA_H.negar(ctx);
      return null;
    }
    if (e.tipo === 'animo') S.esperabaAnimo = Date.now();
    S.espera = null;
    return null;
  }

  function glosario(q) {
    const t = normCharla(q);
    const m = t.match(/^(?:que significa|que quiere decir|que es|como se dice|traduce|traduceme|significado de|que es eso de)\s+(?:la palabra |el termino )?(?:un |una |el |la |los |las )?([a-z ]{2,24}?)(?: en espanol)?$/);
    if (!m) return null;
    const term = m[1].trim();
    const g = CH.glosario[term];
    if (!g) return null;
    const explicito = /significa|quiere decir|se dice|traduce|significado|espanol/.test(t);
    const res = buscar(term, null, 3);
    if (!explicito && res.length && res[0].s >= 2.2) return null;
    const r = { t: '🔤 **' + term + '** en español: ' + g, c: [], chips: [], animo: 'feliz', directo: true };
    if (res.length && res[0].s >= 2.2 && res[0].d.tipo === 'tema') {
      r.t += '\n\n' + primeraFrase(res[0].d.cuerpo);
      S.ultimoTema = { doc: res[0].d, lang: null, ej: '' };
      r.chips = [{ t: '💡 Dame un ejemplo', q: 'Dame un ejemplo' }];
    }
    return r;
  }

  function guardarNombre(q) {
    const m = String(q).match(/\b(?:me llamo|mi nombre es)\s+([A-Za-zÁÉÍÓÚÑáéíóúñü]{2,20})/i);
    if (!m) return null;
    const n = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase();
    S.nombre = n;
    const st = stApp();
    if (st) {
      st.nombre = n;
      try { if (typeof guardar === 'function') guardar(); } catch (e) {}
    }
    return { t: '¡Mucho gusto, **' + n + '**! 🦎💙 ' + (st ? 'Ya lo guardé en tu perfil.' : '') + ' ¿En qué te ayudo?', c: [], chips: [CH_CHIPS.sigue, CH_CHIPS.reto], animo: 'celebra', directo: true };
  }

  function charla(q, ctx, it) {
    const reciente = S.esperabaAnimo && Date.now() - S.esperabaAnimo < 120000;
    if (it.id === 'saludo' && /\b(como estas|como te va|que tal estas|como andas|como has estado|como te sientes)\b/.test(normCharla(q))) {
      const r = CHARLA_H.como_estas(ctx, q, it);
      r.t = saludoHora() + conNombre() + '! ' + r.t;
      r.intencion = 'como_estas';
      return r;
    }
    if (it.id === 'animo_bien' && /\?/.test(q) && !reciente && it.id2 === 'como_estas' && it.s - it.s2 < 0.12) it = Object.assign({}, it, { id: 'como_estas' });
    else if (it.id === 'como_estas' && reciente && !/\?/.test(q)) it = Object.assign({}, it, { id: 'animo_bien' });
    if (it.id === 'animo_bien' || it.id === 'animo_mal') S.esperabaAnimo = 0;
    const h = CHARLA_H[it.id];
    if (!h) return null;
    const r = h(ctx, q, it);
    if (r) r.intencion = it.id;
    return r;
  }

  async function local(q, ctx) {
    ctx = ctx || contexto();
    const qn = norm(q);
    const r0 = { t: '', c: [], chips: [], acc: [], animo: 'feliz' };
    if (!qn) return Object.assign(r0, { t: saludoCtx(ctx), chips: chipsCtx(ctx) });
    if (CRISIS.test(qn)) return respCrisis();
    const pend = pendiente(q, ctx);
    if (pend) return pend;
    if (/^__q:\d+$/.test(q)) return { t: 'Esa pregunta ya expiró ⌛. ¿Quieres otra?', c: [], chips: [CH_CHIPS.reto], animo: 'guino', directo: true };
    if (RE.solucion.test(qn)) {
      const r = { t: 'La respuesta no te la puedo dar 🙈. Si te la doy, tu cerebro no hace el esfuerzo que lo hace aprender. Mejor te doy una pista:', c: [], chips: [], animo: 'guino', bloqueo: true };
      if (ctx.ej) {
        const p = pista(ctx);
        r.t += '\n\n' + p.t;
        r.c = p.c;
        r.chips = p.chips;
      } else r.t = 'No resuelvo ejercicios ni tareas por ti 🙈, pero te ayudo a entenderlos. Cuéntame qué parte no entiendes o pégame tu intento.';
      return r;
    }
    const verbo = RE.proyectoVerbo.test(qn), obj = RE.proyectoObj.test(qn);
    const guia = /\b(ayudas?|ayudame|ayudarme|ensena|ensename|guiame|como)\b/.test(qn);
    if (obj && guia && (verbo || /\b(hago|hacer|creo|crear|empiezo|programo|armo)\b/.test(qn))) {
      const p = plan(qn);
      return { t: '¡Buen proyecto! 🚀 Te ayudo a que **tú** lo construyas, paso a paso:\n\n' + textoPlan(p), c: [], chips: [{ t: '🧪 Ir al Laboratorio', q: '__lab' }], animo: 'feliz', bloqueo: true };
    }
    if ((verbo && obj) || (obj && RE.completo.test(qn) && /\b(quiero|necesito|ocupo|dame)\b/.test(qn))) {
      const p = plan(qn);
      return { t: 'No puedo hacer ' + p.tema + ' ' + p.fin + ' por ti 🙅. Estoy aquí para que **tú** aprendas a hacerlo (¡y así sí se te queda!). Pero te guío paso a paso:\n\n' + textoPlan(p), c: [], chips: [{ t: '¿Cómo empiezo el paso 1?', q: '¿Cómo empiezo el paso 1 de ' + p.tema + '?' }, { t: '🧪 Ir al Laboratorio', q: '__lab' }], animo: 'guino', bloqueo: true };
    }
    const nom = guardarNombre(q);
    if (nom) return nom;
    const calc = calcular(q);
    if (calc) return respCalculo(calc);
    const pegado = extraerCodigo(q);
    const hayCodigo = !!(pegado || ctx.codigo || errorDeTexto(q) || /\b(codigo|programa|consola|terminal|script)\b/.test(qn));
    if ((RE.error.test(qn) && hayCodigo) || (pegado && errorDeTexto(q))) return explicarError(q, ctx, pegado);
    if (RE.revisar.test(qn) && (pegado || ctx.codigo || /\bcodigo\b/.test(qn))) return revisar(ctx, pegado);
    if (ctx.ej && RE.pista.test(qn)) return pista(ctx);
    if (RE.explicar.test(qn) && (pegado || /\b(mi codigo|este codigo|el codigo|esto|linea por linea)\b/.test(qn)) && (pegado || ctx.codigo)) return explicarCod(pegado ? pegado.c : ctx.codigo, pegado ? pegado.lang || detectarLang(pegado.c, ctx.lang) : ctx.lang);
    if (ctx.ej && /\b(tema|leccion|esta pantalla|este tema|esto)\b/.test(qn) && /\b(explica|explicame|no entiendo|ejemplo|repite|mas facil)\b/.test(qn)) {
      const t = temaLeccion(ctx);
      if (t) return t;
    }
    if (RE.tarea.test(qn)) return tareaGuiada(qn, ctx);
    const nc = normCharla(q);
    const yEn = nc.match(/^(?:y )?(?:en|con|para) (python|javascript|js|css|html)$/);
    if (yEn && S.ultimoTema) {
      const lang = lenguajeDe(yEn[1]);
      const base = S.ultimoTema.doc;
      const q2 = base.tit.replace(/ en (python|javascript|html|css)/i, '') + ' ' + (base.claves || '').split('|').slice(0, 4).join(' ');
      const res = buscar(q2, null, 20).filter(x => x.d.lang === lang && x.d.tipo !== 'op' && !/^(javascript|python|html|css)$/i.test(x.d.tit));
      if (res.length) return respuestaDoc(res, Object.assign({}, ctx, { lang }));
      return { t: 'No tengo ese tema en ' + NOMBRE_LANG[lang] + ' 😅. Pregúntame de otra forma o revisa la chuleta.', c: [], chips: [{ t: '📚 Abrir la chuleta', q: '__chuleta' }], animo: 'pensando', directo: true };
    }
    const glo = glosario(q);
    if (glo) return glo;
    const sim = buscarSimbolo(q, qn, ctx);
    if (sim) return sim;
    const it = intencion(q);
    const prog = esPrograma(q);
    const res = buscar(q, ctx.lang, 8).filter(x => prog || x.d.tipo === 'tema' || x.s >= 7);
    const rs = res.length ? res[0].s : 0;
    const palabrasQ = nc.split(' ').length;
    let usar = false;
    if (it.id) {
      if (it.s >= 0.75) usar = true;
      else if (!prog && it.s >= 0.5) usar = true;
      else if (!prog && it.s >= 0.4 && rs < 2.2) usar = true;
      else if (it.id === 'ayuda' && palabrasQ <= 6 && it.s >= 0.45) usar = true;
      else if (['otro_ejemplo', 'no_entendi', 'por_que'].indexOf(it.id) >= 0 && S.ultimoTema && palabrasQ <= 5 && it.s >= 0.5) usar = true;
    }
    if (usar) {
      const r = charla(q, ctx, it);
      if (r) return r;
    }
    if (rs >= 2.2) return respuestaDoc(res, ctx);
    if (pegado) return explicarCod(pegado.c, pegado.lang || detectarLang(pegado.c, ctx.lang));
    if (ctx.ej && /\b(no entiendo|no se|ayuda|help)\b/.test(qn)) return pista(ctx);
    if (it.id && it.s >= 0.33 && !prog) {
      const r = charla(q, ctx, it);
      if (r) return r;
    }
    if (rs >= 1.4) return respuestaDoc(res, ctx);
    if (!prog && (/\?/.test(q) || /^(que|cual|cuales|quien|quienes|como|donde|cuando|por que|cuanto|cuantos)\b/.test(nc))) return Object.assign(fueraTema(q), { duda: true });
    return { t: 'Mmm, no estoy seguro de entenderte 🤔. Prueba así:\n• «¿Qué es un bucle?»\n• «¿Cómo copio al portapapeles?»\n• «Revisa mi código»\n• «Hazme una pregunta»', c: [], chips: chipsCtx(ctx), animo: 'pensando', duda: true };
  }

  function elegirTxt(a) {
    return a[Math.floor(Math.random() * a.length)];
  }

  function filtrarLLM(t) {
    let s = String(t || '').replace(/<think>[\s\S]*?<\/think>/g, '').replace(/<think>[\s\S]*$/, '');
    let total = 0, recorte = false;
    s = s.replace(/```(\w*)\n?([\s\S]*?)(```|$)/g, (todo, lang, cuerpo, cierre) => {
      const lin = cuerpo.replace(/\n$/, '').split('\n');
      const libre = Math.max(0, MAX_COD + 2 - total);
      if (lin.length > MAX_COD || lin.length > libre) {
        recorte = true;
        const k = Math.min(MAX_COD - 2, libre);
        total += k;
        return k > 0 ? '```' + lang + '\n' + lin.slice(0, k).join('\n') + '\n…\n```' : '';
      }
      total += lin.length;
      return '```' + lang + '\n' + lin.join('\n') + (cierre ? '\n```' : '');
    });
    return { t: s.trim(), recorte };
  }

  const LLM = {
    url: 'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.84/+esm',
    motor: null, cargando: null, modelo: '', mb: 0, progreso: 0, estado: 'apagado', error: '',
    pref: ['Qwen2.5-1.5B-Instruct', 'Qwen3-1.7B', 'Llama-3.2-1B-Instruct', 'Qwen2.5-0.5B-Instruct', 'SmolLM2-1.7B-Instruct'],
    async soporta() {
      try {
        if (typeof navigator === 'undefined' || !navigator.gpu) return false;
        return !!(await navigator.gpu.requestAdapter());
      } catch (e) {
        return false;
      }
    },
    elegir(lista, f16) {
      const q = f16 ? 'q4f16_1' : 'q4f32_1';
      for (const p of this.pref) {
        const m = lista.find(x => x.model_id === p + '-' + q + '-MLC') || lista.find(x => x.model_id.indexOf(p + '-' + q) === 0);
        if (m) return m;
      }
      return lista.filter(x => x.model_id.indexOf(q) >= 0 && /instruct/i.test(x.model_id) && (x.vram_required_MB || 9e9) < 2500).sort((a, b) => (a.vram_required_MB || 0) - (b.vram_required_MB || 0))[0] || null;
    },
    async cargar(alProgreso) {
      if (this.motor) return this.motor;
      if (this.cargando) return this.cargando;
      this.estado = 'cargando';
      this.error = '';
      this.cargando = (async () => {
        const ad = navigator.gpu && (await navigator.gpu.requestAdapter());
        if (!ad) throw new Error('Este navegador no tiene WebGPU. Prueba con Chrome o Edge actualizados.');
        const f16 = !!(ad.features && ad.features.has('shader-f16'));
        const webllm = await import(this.url);
        const m = this.elegir(webllm.prebuiltAppConfig.model_list, f16);
        if (!m) throw new Error('No encontré un modelo compatible con tu dispositivo.');
        this.modelo = m.model_id;
        this.mb = Math.round(m.vram_required_MB || 0);
        const cfg = { initProgressCallback: p => {
          this.progreso = (p && p.progress) || 0;
          if (alProgreso) alProgreso(this.progreso, (p && p.text) || '');
        } };
        let motor = null;
        try {
          motor = await webllm.CreateWebWorkerMLCEngine(new Worker('js/workers/llm.js', { type: 'module' }), m.model_id, cfg);
        } catch (e) {
          motor = await webllm.CreateMLCEngine(m.model_id, cfg);
        }
        this.motor = motor;
        this.estado = 'listo';
        return motor;
      })();
      try {
        return await this.cargando;
      } catch (e) {
        this.cargando = null;
        this.estado = 'error';
        this.error = e.message || String(e);
        throw e;
      }
    },
    sistema(ctx) {
      let s = 'Eres Axo, un ajolote azul que es tutor de programación en Cobalto, una app para aprender HTML, CSS, JavaScript y Python. Hablas español de México con frases cortas, claras y amables, y a veces usas un emoji.\nReglas obligatorias:\n1. Tu meta es que el estudiante aprenda. Nunca hagas páginas, apps, juegos, proyectos ni tareas completas. Si te lo piden, niégate con amabilidad y propone dividirlo en pasos.\n2. Nunca des la solución completa de un ejercicio. Da pistas, explica el concepto o muestra un ejemplo diferente.\n3. Cada bloque de código que escribas tiene como máximo ' + MAX_COD + ' líneas.\n4. Si hay un error, explica qué significa, en qué línea está y qué revisar, pero deja que el estudiante lo corrija.\n5. Responde en 120 palabras o menos.\n6. Si no sabes algo, dilo.';
      if (ctx.donde === 'leccion' && ctx.ej) {
        const ej = ctx.ej;
        s += '\n\nEl estudiante está en un ejercicio de ' + NOMBRE_LANG[ej.lang] + (ctx.titulo ? ' (lección «' + ctx.titulo + '»)' : '') + '.\nEnunciado: ' + String(ej.q || ej.h || '').replace(/\*\*/g, '');
        if (ej.tests) s += '\nRequisitos: ' + ej.tests.map(t => t[1].replace(/\*\*/g, '')).join('; ');
        if (ej.t === 'op') s += '\nOpciones: ' + ej.o.join(' | ') + '\nNo digas cuál es la correcta.';
      } else if (ctx.donde === 'lab') s += '\n\nEl estudiante está experimentando en el Laboratorio de ' + NOMBRE_LANG[ctx.lang] + '.';
      if (ctx.codigo) s += '\nSu código actual:\n```\n' + lineasDe(ctx.codigo).slice(0, 60).join('\n') + '\n```';
      if (ctx.ultimo && ctx.ultimo.error) s += '\nÚltimo error: ' + ctx.ultimo.error.tipo + ': ' + ctx.ultimo.error.msg + (ctx.ultimo.error.linea ? ' (línea ' + ctx.ultimo.error.linea + ')' : '');
      const h = ctx.codigo ? analizar(ctx.codigo, ctx.lang).slice(0, 3) : [];
      if (h.length) s += '\nProblemas detectados automáticamente: ' + h.map(f => (f.l ? 'línea ' + f.l + ': ' : '') + f.m).join('; ');
      if (/^Qwen3/.test(this.modelo)) s += '\n/no_think';
      return s;
    },
    async responder(q, ctx, hist, alTexto) {
      const motor = await this.cargar();
      const msgs = [{ role: 'system', content: this.sistema(ctx) }];
      hist.slice(-6).forEach(m => msgs.push({ role: m.r === 'yo' ? 'user' : 'assistant', content: m.t.slice(0, 900) }));
      msgs.push({ role: 'user', content: q });
      let txt = '';
      const chunks = await motor.chat.completions.create({ messages: msgs, stream: true, temperature: 0.4, max_tokens: 420 });
      for await (const ch of chunks) {
        const d = (ch.choices && ch.choices[0] && ch.choices[0].delta && ch.choices[0].delta.content) || '';
        txt += d;
        if (alTexto) alTexto(filtrarLLM(txt).t);
        if (S.cancelar) {
          try { motor.interruptGenerate(); } catch (e) {}
          break;
        }
      }
      return filtrarLLM(txt);
    }
  };

  async function responder(q, ctx, alTexto) {
    ctx = ctx || contexto();
    const r = await local(q, ctx);
    const modo = typeof App !== 'undefined' && App.st && App.st.ajustes && App.st.ajustes.ia;
    const directo = r.bloqueo || r.directo || /^__/.test(q) || (r.c && r.c.length && !r.duda);
    if (modo === 'avanzada' && !directo && (LLM.motor || LLM.estado !== 'error')) {
      try {
        const f = await LLM.responder(q, ctx, S.hist, alTexto);
        if (f.t) return { t: f.t + (f.recorte ? '\n\n✂️ Recorté el código: el resto te toca escribirlo a ti.' : ''), c: [], chips: r.chips && r.chips.length ? r.chips : chipsCtx(ctx), animo: 'feliz', llm: true };
      } catch (e) {}
    }
    return r;
  }

  function mdBloques(t) {
    const partes = String(t || '').split(/```(\w*)\n?([\s\S]*?)(?:```|$)/);
    let h = '';
    for (let i = 0; i < partes.length; i += 3) {
      const txt = partes[i];
      if (txt && txt.trim()) h += txt.trim().split(/\n{2,}/).map(p => '<p>' + md(p) + '</p>').join('');
      if (i + 2 < partes.length && partes[i + 2] != null) h += bloque(partes[i + 2].replace(/\n$/, ''), { python: 'py', javascript: 'js' }[partes[i + 1]] || partes[i + 1] || 'py', true);
    }
    return h;
  }

  function guardarHist() {
    try { sessionStorage.setItem('cobalto:ia', JSON.stringify(S.hist.slice(-40))); } catch (e) {}
  }

  function cargarHist() {
    try { S.hist = JSON.parse(sessionStorage.getItem('cobalto:ia') || '[]') || []; } catch (e) { S.hist = []; }
  }

  function montar() {
    if (S.el) return S.el;
    cargarHist();
    const fab = document.createElement('button');
    fab.className = 'ia-fab';
    fab.type = 'button';
    fab.setAttribute('aria-label', 'Abrir Axo IA');
    fab.innerHTML = ic('sparkles') + '<span>Axo IA</span>';
    fab.addEventListener('click', () => abrir());
    const p = document.createElement('section');
    p.className = 'ia-panel';
    p.setAttribute('role', 'dialog');
    p.setAttribute('aria-label', 'Axo IA, tu tutor');
    p.hidden = true;
    p.innerHTML = '<header class="ia-cab"><div class="ia-ava"></div><div class="ia-tit"><b>Axo IA</b><small class="ia-modo"></small></div><button class="ia-btn" type="button" data-ia="limpiar" aria-label="Borrar conversación">' + ic('eraser') + '</button><button class="ia-btn" type="button" data-ia="cerrar" aria-label="Cerrar">' + ic('x') + '</button></header><div class="ia-msgs" role="log" aria-live="polite"></div><div class="ia-chips"></div><form class="ia-form"><textarea class="ia-in" rows="1" maxlength="3000" placeholder="Pregúntale a Axo…" aria-label="Escribe tu pregunta"></textarea><button class="ia-enviar" type="submit" aria-label="Enviar">' + ic('send-horizontal') + '</button></form>';
    document.body.appendChild(fab);
    document.body.appendChild(p);
    S.el = p;
    S.fab = fab;
    iconos(fab);
    iconos(p);
    const ta = p.querySelector('.ia-in');
    p.querySelector('.ia-form').addEventListener('submit', e => {
      e.preventDefault();
      if (S.ocupado) {
        S.cancelar = true;
        return;
      }
      const v = ta.value.trim();
      if (!v) return;
      ta.value = '';
      ta.style.height = '';
      enviar(v);
    });
    ta.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        p.querySelector('.ia-form').requestSubmit ? p.querySelector('.ia-form').requestSubmit() : p.querySelector('.ia-enviar').click();
      } else if (e.key === 'Escape') cerrar();
    });
    ta.addEventListener('input', () => {
      ta.style.height = '';
      ta.style.height = Math.min(140, ta.scrollHeight) + 'px';
    });
    p.addEventListener('keydown', e => e.stopPropagation());
    p.addEventListener('click', e => {
      const b = e.target.closest('[data-ia]');
      if (!b) return;
      const a = b.dataset.ia;
      if (a === 'cerrar') cerrar();
      else if (a === 'limpiar') {
        S.hist = [];
        guardarHist();
        S.pistas = {};
        pintarTodo();
      } else if (a === 'chip') enviar(b.dataset.q, b.textContent.trim());
      else if (a === 'leer') {
        const m = S.hist[+b.dataset.i];
        if (m && typeof Voz !== 'undefined') Voz.decir(m.t.replace(/```[\s\S]*?```/g, ''), { forzar: true });
      } else if (a === 'guia') {
        cerrar();
        if (typeof Lec !== 'undefined' && Lec.s) Lec.cerrar();
        setTimeout(() => abrirGuia(b.dataset.u), 260);
      }
    });
    return p;
  }

  function avatar(animo) {
    const a = S.el && S.el.querySelector('.ia-ava');
    if (!a) return;
    if (a.dataset.animo === animo) return;
    a.dataset.animo = animo;
    a.innerHTML = axo({ tam: 46, animo, acc: typeof App !== 'undefined' && App.st ? App.st.acc : null, habla: true });
  }

  function pintarModo() {
    const m = S.el && S.el.querySelector('.ia-modo');
    if (!m) return;
    const av = typeof App !== 'undefined' && App.st && App.st.ajustes.ia === 'avanzada';
    m.textContent = av ? (LLM.estado === 'listo' ? 'IA avanzada · en tu dispositivo' : LLM.estado === 'cargando' ? 'Cargando IA avanzada… ' + Math.round(LLM.progreso * 100) + '%' : 'Tu tutor · no hace la tarea por ti') : 'Tu tutor · no hace la tarea por ti';
  }

  function htmlMsg(m, i) {
    if (m.r === 'yo') return '<div class="ia-msg yo"><div class="ia-burbuja">' + esc(m.t).replace(/\n/g, '<br>') + '</div></div>';
    let h = '<div class="ia-msg axo"><div class="ia-burbuja md">' + mdBloques(m.t) + (m.c || []).map(x => bloque(x.c, x.lang, true)).join('') + (m.acc || []).map(a => '<button class="ia-acc" type="button" data-ia="guia" data-u="' + esc(a.u) + '">' + ic('book-open') + esc(a.t) + '</button>').join('') + '</div>';
    h += '<div class="ia-msg-acc"><button class="ia-mini" type="button" data-ia="leer" data-i="' + i + '" aria-label="Escuchar respuesta">' + ic('volume-2') + '</button></div></div>';
    return h;
  }

  function pintarChips(chips) {
    const c = S.el.querySelector('.ia-chips');
    c.innerHTML = (chips || []).slice(0, 4).map(x => '<button class="ia-chip" type="button" data-ia="chip" data-q="' + esc(x.q) + '">' + esc(x.t) + '</button>').join('');
  }

  function pintarTodo() {
    const ctx = contexto();
    const box = S.el.querySelector('.ia-msgs');
    if (!S.hist.length || S.ctxId !== ctx.id) {
      if (!S.hist.length || S.hist[S.hist.length - 1].t !== saludoCtx(ctx)) S.hist.push({ r: 'axo', t: saludoCtx(ctx) });
      S.ctxId = ctx.id;
      guardarHist();
    }
    box.innerHTML = S.hist.map(htmlMsg).join('');
    iconos(box);
    box.scrollTop = box.scrollHeight;
    pintarChips(chipsCtx(ctx));
    pintarModo();
    avatar('feliz');
  }

  function abrir(q) {
    montar();
    S.abierto = true;
    S.el.hidden = false;
    document.body.classList.add('ia-abierta');
    pintarTodo();
    requestAnimationFrame(() => S.el.classList.add('abierto'));
    if (typeof Son !== 'undefined') Son.play('abrir');
    if (q) enviar(q);
    else if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) setTimeout(() => S.el.querySelector('.ia-in').focus(), 80);
  }

  function cerrar() {
    if (!S.el) return;
    S.abierto = false;
    S.cancelar = true;
    S.el.classList.remove('abierto');
    document.body.classList.remove('ia-abierta');
    if (typeof Voz !== 'undefined') Voz.detener();
    setTimeout(() => { if (!S.abierto) S.el.hidden = true; }, 220);
  }

  async function enviar(q, etiqueta) {
    if (S.ocupado) return;
    if (q === '__lab') {
      cerrar();
      if (typeof Lec !== 'undefined' && Lec.s) Lec.cerrar();
      if (typeof App !== 'undefined') App.labTab = 'web';
      setTimeout(() => irA('lab'), 250);
      return;
    }
    if (q === '__chuleta' || /^__ir:\w+$/.test(q)) {
      const ruta = q === '__chuleta' ? 'chuleta' : q.slice(5);
      cerrar();
      if (typeof Lec !== 'undefined' && Lec.s) Lec.cerrar();
      setTimeout(() => irA(ruta), 250);
      return;
    }
    const ctx = contexto();
    S.ctxId = ctx.id;
    S.hist.push({ r: 'yo', t: /^__/.test(q) && etiqueta ? etiqueta : q });
    const box = S.el.querySelector('.ia-msgs');
    box.insertAdjacentHTML('beforeend', htmlMsg(S.hist[S.hist.length - 1], S.hist.length - 1));
    const tmp = document.createElement('div');
    tmp.className = 'ia-msg axo escribiendo';
    tmp.innerHTML = '<div class="ia-burbuja md"><span class="ia-pts"><i></i><i></i><i></i></span></div>';
    box.appendChild(tmp);
    box.scrollTop = box.scrollHeight;
    pintarChips([]);
    S.ocupado = true;
    S.cancelar = false;
    S.el.classList.add('ocupado');
    avatar('pensando');
    const t0 = Date.now();
    let r;
    const burbuja = tmp.querySelector('.ia-burbuja');
    try {
      r = await responder(q, ctx, txt => {
        burbuja.innerHTML = mdBloques(txt);
        box.scrollTop = box.scrollHeight;
      });
    } catch (e) {
      r = { t: 'Uy, algo falló de mi lado 😵. Intenta de nuevo.', c: [], chips: chipsCtx(ctx), animo: 'triste' };
    }
    const espera = 380 + Math.min(600, String(r.t).length * 2) - (Date.now() - t0);
    if (espera > 0 && !r.llm) await new Promise(res => setTimeout(res, espera));
    const m = { r: 'axo', t: r.t, c: r.c || [], acc: r.acc || [] };
    S.hist.push(m);
    guardarHist();
    const i = S.hist.length - 1;
    if (!r.llm && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      const partes = String(r.t).split(/(\s+)/);
      let k = 0;
      await new Promise(res => {
        const paso = () => {
          if (S.cancelar) k = partes.length;
          k = Math.min(partes.length, k + 4);
          burbuja.innerHTML = mdBloques(partes.slice(0, k).join(''));
          box.scrollTop = box.scrollHeight;
          if (k < partes.length) requestAnimationFrame(paso);
          else res();
        };
        paso();
      });
    }
    tmp.outerHTML = htmlMsg(m, i);
    iconos(box);
    box.scrollTop = box.scrollHeight;
    pintarChips(r.chips && r.chips.length ? r.chips : chipsCtx(ctx));
    S.ocupado = false;
    S.el.classList.remove('ocupado');
    avatar(r.animo || 'feliz');
    pintarModo();
    if (typeof Son !== 'undefined') Son.play('tap');
  }

  function visible(v) {
    montar();
    S.fab.hidden = !v;
  }

  return { abrir, cerrar, local, responder, analizar, explicar, buscar, contexto, detectarLang, filtrarLLM, norm, LLM, visible, montar, get abierto() { return S.abierto; } };
})();
