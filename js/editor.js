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
  java: [
    [/\/\/[^\n]*/y, 'com'],
    [/\/\*[\s\S]*?(?:\*\/|$)/y, 'com'],
    [/"""[\s\S]*?(?:"""|$)/y, 'str'],
    [/"(?:\\.|[^\\"\n])*"?/y, 'str'],
    [/'(?:\\.|[^\\'\n])*'?/y, 'str'],
    [/@\w+/y, 'dec'],
    [/\b(?:public|private|protected|static|final|abstract|class|interface|enum|record|extends|implements|new|return|if|else|for|while|do|break|continue|switch|case|default|try|catch|finally|throw|throws|this|super|null|true|false|instanceof|import|package|var|yield|void)\b/y, 'kw'],
    [/\b(?:int|long|double|float|boolean|char|byte|short|String|Integer|Double|Boolean|Character|Object|List|ArrayList|Map|HashMap|Set|HashSet|Scanner|Math|System|Arrays|Collections)\b/y, 'bi'],
    [/\b\d+(?:\.\d+)?[LlFfDd]?\b/y, 'num'],
    [/[A-Za-z_$][\w$]*(?=\s*\()/y, 'fn'],
    [/[A-Za-z_$][\w$]*/y, ''],
    [/[()[\]{}]/y, 'br'],
    [/->|::|==|!=|<=|>=|&&|\|\||\+\+|--|[+\-*/%=<>!?:&|^~]/y, 'op']
  ],
  kotlin: [
    [/\/\/[^\n]*/y, 'com'],
    [/\/\*[\s\S]*?(?:\*\/|$)/y, 'com'],
    [/"""[\s\S]*?(?:"""|$)/y, 'str'],
    [/"(?:\\.|[^\\"\n])*"?/y, 'str'],
    [/'(?:\\.|[^\\'\n])*'?/y, 'str'],
    [/@\w+/y, 'dec'],
    [/\b(?:fun|val|var|class|object|interface|data|enum|sealed|open|abstract|override|private|public|protected|internal|companion|init|constructor|return|if|else|when|for|while|do|in|is|as|break|continue|try|catch|finally|throw|this|super|null|true|false|import|package|by|lateinit|const|vararg|it|step|until|downTo)\b/y, 'kw'],
    [/\b(?:Int|Long|Double|Float|Boolean|Char|String|Unit|Any|List|MutableList|Map|MutableMap|Set|MutableSet|Array|IntArray|Pair|println|print|readLine|readln|listOf|mutableListOf|mapOf|mutableMapOf|setOf|mutableSetOf|arrayOf|repeat)\b/y, 'bi'],
    [/\b\d+(?:\.\d+)?[LlFf]?\b/y, 'num'],
    [/[A-Za-z_][\w]*(?=\s*[({])/y, 'fn'],
    [/[A-Za-z_][\w]*/y, ''],
    [/[()[\]{}]/y, 'br'],
    [/->|\?\.|\?:|!!|\.\.|::|==|!=|<=|>=|&&|\|\||\+\+|--|[+\-*/%=<>!?:&|^~]/y, 'op']
  ],
  swift: [
    [/\/\/[^\n]*/y, 'com'],
    [/\/\*[\s\S]*?(?:\*\/|$)/y, 'com'],
    [/"""[\s\S]*?(?:"""|$)/y, 'str'],
    [/"(?:\\.|[^\\"\n])*"?/y, 'str'],
    [/@\w+/y, 'dec'],
    [/\b(?:func|let|var|struct|class|enum|protocol|extension|init|deinit|self|Self|super|return|if|else|guard|switch|case|default|for|in|while|repeat|break|continue|fallthrough|do|try|catch|throw|throws|import|static|mutating|override|private|public|fileprivate|internal|final|lazy|weak|nil|true|false|as|is|where|some|any|inout|defer)\b/y, 'kw'],
    [/\b(?:Int|Double|Float|Bool|String|Character|Array|Dictionary|Set|Optional|Error|print|readLine|min|max|abs|stride|sqrt|pow)\b/y, 'bi'],
    [/\$\d+/y, 'num'],
    [/\b\d+(?:\.\d+)?\b/y, 'num'],
    [/[A-Za-z_][\w]*(?=\s*[({])/y, 'fn'],
    [/[A-Za-z_][\w]*/y, ''],
    [/[()[\]{}]/y, 'br'],
    [/->|\?\?|\.\.\.|\.\.<|==|!=|<=|>=|&&|\|\||[+\-*/%=<>!?:&|^~]/y, 'op']
  ],
  luau: [
    [/--\[(=*)\[[\s\S]*?(?:\]\1\]|$)/y, 'com'],
    [/--[^\n]*/y, 'com'],
    [/\[(=*)\[[\s\S]*?(?:\]\1\]|$)/y, 'str'],
    [/`(?:\\[\s\S]|[^\\`])*`?/y, 'str'],
    [/"(?:\\.|[^\\"\n])*"?/y, 'str'],
    [/'(?:\\.|[^\\'\n])*'?/y, 'str'],
    [/\b(?:local|function|return|if|then|elseif|else|end|for|in|do|while|repeat|until|break|continue|and|or|not|nil|true|false|type|export|self)\b/y, 'kw'],
    [/\b(?:print|warn|error|pcall|xpcall|pairs|ipairs|tostring|tonumber|typeof|require|setmetatable|getmetatable|game|workspace|script|Instance|Vector3|Vector2|CFrame|Color3|BrickColor|UDim2|Enum|task|wait|math|string|table|coroutine|os|utf8)\b/y, 'bi'],
    [/\b0[xX][0-9a-fA-F_]+\b|\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?\b/y, 'num'],
    [/[A-Za-z_]\w*(?=\s*[({"'`])/y, 'fn'],
    [/[A-Za-z_]\w*/y, ''],
    [/[()[\]{}]/y, 'br'],
    [/\.\.\.|\.\.=|\.\.|==|~=|<=|>=|\/\/=?|[+\-*\/%^]=|::|->|[+\-*\/%^#=<>:]/y, 'op']
  ],
  c: [
    [/\/\/[^\n]*/y, 'com'],
    [/\/\*[\s\S]*?(?:\*\/|$)/y, 'com'],
    [/#\s*\w+[^\n]*/y, 'dec'],
    [/"(?:\\.|[^\\"\n])*"?/y, 'str'],
    [/'(?:\\.|[^\\'\n])*'?/y, 'str'],
    [/\b(?:if|else|for|while|do|switch|case|default|break|continue|return|struct|typedef|enum|union|const|static|sizeof|NULL|true|false|void|goto|extern|unsigned|signed)\b/y, 'kw'],
    [/\b(?:int|char|double|float|long|short|bool|size_t|FILE|DIR|printf|scanf|malloc|free|strlen|strcpy|strcat|strcmp|fopen|fclose|fprintf|fgets)\b/y, 'bi'],
    [/\b0[xX][0-9a-fA-F]+\b|\b\d+(?:\.\d+)?[fFlLuU]*\b/y, 'num'],
    [/[A-Za-z_]\w*(?=\s*\()/y, 'fn'],
    [/[A-Za-z_]\w*/y, ''],
    [/[()[\]{}]/y, 'br'],
    [/->|==|!=|<=|>=|&&|\|\||\+\+|--|<<|>>|[+\-*/%=<>!?:&|^~]/y, 'op']
  ],
  cpp: [
    [/\/\/[^\n]*/y, 'com'],
    [/\/\*[\s\S]*?(?:\*\/|$)/y, 'com'],
    [/#\s*\w+[^\n]*/y, 'dec'],
    [/"(?:\\.|[^\\"\n])*"?/y, 'str'],
    [/'(?:\\.|[^\\'\n])*'?/y, 'str'],
    [/\b(?:if|else|for|while|do|switch|case|default|break|continue|return|struct|class|public|private|protected|virtual|override|const|static|new|delete|this|nullptr|true|false|void|using|namespace|template|typename|try|catch|throw|auto|enum|friend|operator|sizeof)\b/y, 'kw'],
    [/\b(?:int|char|double|float|long|short|bool|string|vector|map|set|pair|cout|cin|endl|std|size_t|ifstream|ofstream|getline|to_string|stoi)\b/y, 'bi'],
    [/\b0[xX][0-9a-fA-F]+\b|\b\d+(?:\.\d+)?[fFlLuU]*\b/y, 'num'],
    [/[A-Za-z_]\w*(?=\s*\()/y, 'fn'],
    [/[A-Za-z_]\w*/y, ''],
    [/[()[\]{}]/y, 'br'],
    [/->|::|==|!=|<=|>=|&&|\|\||\+\+|--|<<|>>|[+\-*/%=<>!?:&|^~]/y, 'op']
  ],
  csharp: [
    [/\/\/[^\n]*/y, 'com'],
    [/\/\*[\s\S]*?(?:\*\/|$)/y, 'com'],
    [/\$?@?"(?:\\.|""|[^\\"\n])*"?/y, 'str'],
    [/'(?:\\.|[^\\'\n])*'?/y, 'str'],
    [/\[\w+(?:\(.*?\))?\]/y, 'dec'],
    [/\b(?:using|namespace|class|struct|interface|record|enum|public|private|protected|internal|static|readonly|const|abstract|virtual|override|sealed|new|return|if|else|for|foreach|in|while|do|switch|case|default|break|continue|try|catch|finally|throw|this|base|null|true|false|void|var|get|set|init|out|ref|is|as|async|await|params)\b/y, 'kw'],
    [/\b(?:int|long|double|float|decimal|bool|char|string|object|List|Dictionary|HashSet|Console|Math|File|Directory|Path|StringBuilder|Exception|WebApplication|Results)\b/y, 'bi'],
    [/\b\d+(?:\.\d+)?[fFdDmMlL]?\b/y, 'num'],
    [/[A-Za-z_]\w*(?=\s*[(<])/y, 'fn'],
    [/[A-Za-z_]\w*/y, ''],
    [/[()[\]{}]/y, 'br'],
    [/=>|\?\?=?|\?\.|==|!=|<=|>=|&&|\|\||\+\+|--|[+\-*/%=<>!?:&|^~]/y, 'op']
  ],
  sql: [
    [/--[^\n]*/y, 'com'],
    [/\/\*[\s\S]*?(?:\*\/|$)/y, 'com'],
    [/'(?:''|[^'])*'?/y, 'str'],
    [/\b(?:SELECT|FROM|WHERE|AND|OR|NOT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|DROP|ALTER|ADD|COLUMN|PRIMARY|KEY|AUTOINCREMENT|NULL|IS|IN|LIKE|BETWEEN|ORDER|BY|ASC|DESC|LIMIT|OFFSET|GROUP|HAVING|AS|JOIN|INNER|LEFT|ON|DISTINCT|UNIQUE|DEFAULT|CASE|WHEN|THEN|ELSE|END|IF|EXISTS|REFERENCES|FOREIGN)\b/iy, 'kw'],
    [/\b(?:INTEGER|TEXT|REAL|BOOLEAN|DATE|VARCHAR|COUNT|SUM|AVG|MIN|MAX|UPPER|LOWER|LENGTH|ROUND|COALESCE)\b/iy, 'bi'],
    [/\b\d+(?:\.\d+)?\b/y, 'num'],
    [/[A-Za-z_]\w*/y, ''],
    [/[()]/y, 'br'],
    [/<>|!=|<=|>=|\|\||[=<>*+\-\/%,;.]/y, 'op']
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
  css: ['⇥', '{', '}', ':', ';', '.', '#', '-', '%', '(', ')', '"', ',', '>'],
  luau: ['⇥', '(', ')', '"', '.', ':', '=', '{', '}', '[', ']', '..', '~=', '#', ',', '`', '+', '-'],
  c: ['⇥', '(', ')', '{', '}', ';', '"', '[', ']', '=', '*', '&', '%', '<', '>', '#', "'", '!', ','],
  cpp: ['⇥', '(', ')', '{', '}', ';', '"', '<<', '>>', '[', ']', '=', '::', '&', '<', '>', '#', "'", '!'],
  csharp: ['⇥', '(', ')', '{', '}', ';', '"', '$', '[', ']', '=', '.', '=>', '<', '>', "'", '!', '&', '|'],
  sql: ['⇥', '*', ',', ';', "'", '(', ')', '=', '<', '>', '%', '.']
};

function crearEditor(caja, op) {
  op = op || {};
  const lang = op.lang || 'js';
  const ind = ['py', 'luau', 'c', 'cpp', 'csharp'].indexOf(lang) >= 0 ? '    ' : '  ';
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
      if (lang === 'luau' && /(\bthen|\bdo|\belse|\brepeat|\bfunction\s*[\w.:]*\s*\([^)]*\)(\s*:\s*[\w?]+)?)$/.test(prev)) {
        insertar('\n' + sang + ind);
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

const NPM_PAQUETES = {
  dayjs: ['1.11.13', 1],
  'canvas-confetti': ['1.9.3', 1],
  lodash: ['4.17.21', 1],
  express: ['4.21.2', 65],
  chalk: ['5.4.1', 1],
  react: ['18.3.1', 3],
  'react-dom': ['18.3.1', 2],
  axios: ['1.7.9', 9],
  nodemon: ['3.1.9', 29],
  vite: ['6.0.3', 11],
  three: ['0.171.0', 1],
  'chart.js': ['4.4.7', 2],
  uuid: ['11.0.3', 1],
  typescript: ['5.7.2', 1]
};

function revisarTermJs(tests, st) {
  const archivo = n => (Object.prototype.hasOwnProperty.call(st.archivos, n) ? st.archivos[n] : null);
  const json = n => {
    try { return JSON.parse(st.archivos[n]); } catch (e) { return null; }
  };
  const dep = n => {
    const p = json('package.json');
    return p ? (p.dependencies || {})[n] || (p.devDependencies || {})[n] || null : null;
  };
  const salida = st.salida.join('\n');
  const cmds = st.cmds.slice();
  return tests.map(t => {
    try { return !!new Function('archivo', 'json', 'dep', 'salida', 'cmds', 'return (' + t + ');')(archivo, json, dep, salida, cmds); } catch (e) { return false; }
  });
}

function crearShellNodo(inicial, escribir, limpiar) {
  const est = { archivos: Object.assign({}, inicial || {}), cmds: [], salida: [] };
  const out = (t, cls) => {
    if (t == null || t === '') return;
    est.salida.push(String(t));
    escribir(t, cls);
  };
  const tiene = k => Object.prototype.hasOwnProperty.call(est.archivos, k);
  const pj = () => {
    try { return JSON.parse(est.archivos['package.json']); } catch (e) { return null; }
  };
  const guardarPj = o => { est.archivos['package.json'] = JSON.stringify(o, null, 2) + '\n'; };
  const tokens = c => {
    const r = [];
    String(c).replace(/"([^"]*)"|'([^']*)'|(\S+)/g, (m, a, b, x) => {
      r.push(a != null ? a : b != null ? b : x);
      return m;
    });
    return r;
  };
  const sinPj = () => {
    out('npm error code ENOENT\nnpm error Could not read package.json: no existe /home/axo/proyecto/package.json', 'term-err');
    out('Pista: primero crea tu proyecto con npm init -y', 'term-pista');
  };
  const nivel = n => (n === 'error' ? 'term-err' : n === 'warn' ? 'term-pista' : 'term-sal');
  const correrCodigo = async (code, extra) => {
    let hubo = false;
    const asinc = /setTimeout|setInterval|await|\.then\(|listen\(|readFile\(|promises/.test(code);
    const r = await JsRun.correr(code, [], Object.assign({ node: true, archivos: est.archivos, espera: asinc ? 900 : 60, limite: 4000, alLog: m => { hubo = true; out(m.s, nivel(m.nivel)); } }, extra || {}));
    if (r.archivos) est.archivos = Object.assign({}, r.archivos);
    if (r.error) {
      out(formatoError(r.error), 'term-err');
      const p = pistaError(r.error);
      if (p) out('Pista: ' + p, 'term-pista');
    }
    return { hubo, r };
  };
  const node = async a => {
    if (!a.length) {
      out('Este Node de práctica ejecuta archivos. Escribe, por ejemplo: node app.js', 'term-info');
      return;
    }
    if (a[0] === '-v' || a[0] === '--version') {
      out('v22.11.0');
      return;
    }
    if (a[0] === '-e' || a[0] === '--eval' || a[0] === '-p' || a[0] === '--print') {
      const code = a.slice(1).join(' ');
      await correrCodigo(a[0] === '-p' || a[0] === '--print' ? 'console.log(' + code + ')' : code);
      return;
    }
    const k = a[0].replace(/^\.\//, '');
    if (!tiene(k)) {
      out("node:internal/modules/cjs/loader\nError: Cannot find module '/home/axo/proyecto/" + k + "'", 'term-err');
      out('Pista: revisa el nombre con ls. Los archivos de este proyecto son: ' + Object.keys(est.archivos).join(', '), 'term-pista');
      return;
    }
    const x = await correrCodigo(est.archivos[k], { archivo: k, argv: a.slice(1) });
    if (!x.hubo && !x.r.error) out('(el programa terminó sin mostrar nada)', 'term-dim');
  };
  const npm = async (a, linea) => {
    const sub = a[0];
    if (!sub || sub === 'help' || sub === '-h') {
      out('Uso: npm <comando>\n\n  npm init -y            crea package.json\n  npm install paquete    instala una librería\n  npm uninstall paquete  quita una librería\n  npm run script         ejecuta un script de package.json\n  npm start / npm test   atajos de npm run\n  npm list               muestra lo instalado\n  npm pkg set k=v        cambia package.json', 'term-info');
      return;
    }
    if (sub === '-v' || sub === '--version') {
      out('10.9.0');
      return;
    }
    if (sub === 'init' && !(a[1] && /vite|react/.test(a[1]))) {
      const viejo = pj() || {};
      const p = { name: 'proyecto', version: '1.0.0', main: 'index.js', scripts: { test: 'echo "Error: no test specified" && exit 1' }, keywords: [], author: '', license: 'ISC', description: '' };
      if (viejo.dependencies) p.dependencies = viejo.dependencies;
      if (viejo.devDependencies) p.devDependencies = viejo.devDependencies;
      guardarPj(p);
      if (a.indexOf('-y') < 0 && a.indexOf('--yes') < 0) out('Con -y npm acepta todas las respuestas. Aquí las acepté por ti.', 'term-dim');
      out('Wrote to /home/axo/proyecto/package.json:\n\n' + est.archivos['package.json']);
      return;
    }
    if (sub === 'install' || sub === 'i' || sub === 'add') {
      const dev = a.some(x => x === '-D' || x === '--save-dev');
      const nombres = a.slice(1).filter(x => x.charAt(0) !== '-');
      let p = pj();
      if (!nombres.length) {
        if (!p) return sinPj();
        const n = Object.keys(Object.assign({}, p.dependencies, p.devDependencies)).length;
        out(n ? '\nadded ' + n + ' packages, and audited ' + (n + 1) + ' packages in 1s\n\nfound 0 vulnerabilities' : '\nup to date, audited 1 package in 300ms\n\nfound 0 vulnerabilities');
        return;
      }
      p = p || {};
      let total = 0;
      for (const x of nombres) {
        const m = /^(@?[^@]+)(?:@(.+))?$/.exec(x);
        const nom = m[1].toLowerCase();
        const info = NPM_PAQUETES[nom];
        if (!info) {
          out('npm error code E404\nnpm error 404 Not Found - GET https://registry.npmjs.org/' + nom + ' - Not found', 'term-err');
          out('Pista: revisa que el nombre esté bien escrito. En este npm de práctica hay: ' + Object.keys(NPM_PAQUETES).join(', '), 'term-pista');
          return;
        }
        const campo = dev ? 'devDependencies' : 'dependencies';
        const d = Object.assign({}, p[campo] || {});
        d[nom] = '^' + (m[2] && m[2] !== 'latest' ? m[2].replace(/^\^/, '') : info[0]);
        p[campo] = d;
        total += info[1];
      }
      guardarPj(p);
      est.archivos['package-lock.json'] = JSON.stringify({ name: p.name || 'proyecto', lockfileVersion: 3, requires: true }, null, 2) + '\n';
      out('\nadded ' + total + (total === 1 ? ' package' : ' packages') + ', and audited ' + (total + 1) + ' packages in 1s\n\nfound 0 vulnerabilities');
      return;
    }
    if (sub === 'uninstall' || sub === 'remove' || sub === 'rm' || sub === 'un') {
      const p = pj();
      if (!p) return sinPj();
      let quitado = 0;
      a.slice(1).filter(x => x.charAt(0) !== '-').forEach(nom => {
        ['dependencies', 'devDependencies'].forEach(k => {
          if (p[k] && p[k][nom]) {
            delete p[k][nom];
            quitado++;
          }
        });
      });
      guardarPj(p);
      out(quitado ? '\nremoved ' + quitado + (quitado === 1 ? ' package' : ' packages') + ', and audited 1 package in 400ms\n\nfound 0 vulnerabilities' : '\nup to date, audited 1 package in 200ms\n\nfound 0 vulnerabilities');
      return;
    }
    if (sub === 'list' || sub === 'ls') {
      const p = pj();
      if (!p) return sinPj();
      const d = Object.assign({}, p.dependencies, p.devDependencies);
      const ks = Object.keys(d);
      out((p.name || 'proyecto') + '@' + (p.version || '1.0.0') + ' /home/axo/proyecto\n' + (ks.length ? ks.map((k, i) => (i === ks.length - 1 ? '└── ' : '├── ') + k + '@' + String(d[k]).replace(/^\^/, '')).join('\n') : '└── (empty)'));
      return;
    }
    if (sub === 'pkg') {
      const m = /^npm\s+pkg\s+set\s+([\w.\-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|(\S+))/.exec(linea);
      if (!m) {
        out('Usa: npm pkg set clave=valor   por ejemplo: npm pkg set scripts.start="node app.js"', 'term-info');
        return;
      }
      const p = pj();
      if (!p) return sinPj();
      const ruta = m[1].split('.');
      const valor = m[2] != null ? m[2] : m[3] != null ? m[3] : m[4];
      let o = p;
      ruta.slice(0, -1).forEach(k => {
        if (!o[k] || typeof o[k] !== 'object') o[k] = {};
        o = o[k];
      });
      o[ruta[ruta.length - 1]] = valor;
      guardarPj(p);
      return;
    }
    if (sub === 'run' || sub === 'run-script' || sub === 'start' || sub === 'test' || sub === 't') {
      const nombre = sub === 'start' ? 'start' : sub === 'test' || sub === 't' ? 'test' : a[1];
      const p = pj();
      if (!p) return sinPj();
      const sc = p.scripts || {};
      if (!nombre) {
        const ks = Object.keys(sc);
        out(ks.length ? 'Scripts de proyecto:\n' + ks.map(k => '  ' + k + '\n    ' + sc[k]).join('\n') : 'Este proyecto no tiene scripts.');
        return;
      }
      if (!sc[nombre]) {
        out('npm error Missing script: "' + nombre + '"', 'term-err');
        out('Pista: agrégalo con npm pkg set scripts.' + nombre + '="node app.js"', 'term-pista');
        return;
      }
      out('\n> ' + (p.name || 'proyecto') + '@' + (p.version || '1.0.0') + ' ' + nombre + '\n> ' + sc[nombre] + '\n', 'term-dim');
      for (const parte of sc[nombre].split('&&')) await comando(parte.trim(), false);
      return;
    }
    if (sub === 'create' || sub === 'init') {
      const app = a.slice(2).filter(x => x.charAt(0) !== '-')[0] || 'mi-app';
      if (/vite/.test(a[1] || '')) {
        out('\n> npx create-vite ' + app + '\n\n◇  Scaffolding project in /home/axo/proyecto/' + app + '...\n└  Done. Now run:\n\n  cd ' + app + '\n  npm install\n  npm run dev\n');
        out('Esto es una simulación: en tu computadora se crearía la carpeta ' + app + ' con un proyecto de React listo.', 'term-dim');
        est.vite = app;
        return;
      }
      out('En este npm de práctica puedes usar: npm create vite@latest mi-app -- --template react', 'term-info');
      return;
    }
    out('Unknown command: "' + sub + '"\n\nPara ver los comandos escribe: npm help', 'term-err');
  };
  const comando = async (linea, guardar) => {
    if (!linea) return;
    if (guardar !== false) est.cmds.push(linea);
    if (linea.indexOf('&&') >= 0 && !/^npm\s+pkg/.test(linea)) {
      for (const parte of linea.split('&&')) await comando(parte.trim(), false);
      return;
    }
    const a = tokens(linea);
    const c = a[0];
    const args = a.slice(1);
    if (c === 'help' || c === 'ayuda') {
      out('Comandos de esta terminal:\n  node archivo.js       ejecuta un archivo con Node\n  node -v               versión de Node\n  npm init -y           crea package.json\n  npm install paquete   instala una librería\n  npm uninstall paquete quita una librería\n  npm run script        ejecuta un script de package.json\n  npm start             atajo de npm run start\n  npm list              librerías instaladas\n  npm pkg set k=v       cambia package.json\n  ls, cat, echo, touch, rm, pwd, clear', 'term-info');
      return;
    }
    if (c === 'clear' || c === 'cls') return limpiar();
    if (c === 'node') return node(args);
    if (c === 'npm') return npm(args, linea);
    if (c === 'npx') {
      if (/create-vite/.test(args[0] || '')) return npm(['create', 'vite'].concat(args.slice(1)), linea);
      out('npx descarga y ejecuta un paquete sin instalarlo. En esta terminal de práctica prueba: npm create vite@latest mi-app -- --template react', 'term-info');
      return;
    }
    if (c === 'echo') return out(args.join(' '));
    if (c === 'exit') return;
    if (c === 'pwd') return out('/home/axo/proyecto');
    if (c === 'whoami') return out((window.App && App.st && App.st.nombre) || 'axo');
    if (c === 'date') return out(new Date().toLocaleString('es-MX'));
    if (c === 'ls' || c === 'dir') {
      const p = pj();
      const deps = Object.keys(Object.assign({}, p && p.dependencies, p && p.devDependencies));
      if (args[0] === 'node_modules') return out(deps.length ? deps.join('  ') : 'ls: no existe node_modules (instala algo con npm install)');
      const lista = Object.keys(est.archivos).sort();
      if (deps.length) lista.unshift('node_modules/');
      if (est.vite) lista.unshift(est.vite + '/');
      return out(lista.length ? lista.join('  ') : '(carpeta vacía)');
    }
    if (c === 'cat') {
      if (!args[0]) return out('cat: escribe el nombre de un archivo', 'term-err');
      return tiene(args[0]) ? out(est.archivos[args[0]] || '(archivo vacío)') : out('cat: ' + args[0] + ': No such file or directory', 'term-err');
    }
    if (c === 'touch') {
      args.forEach(n => { if (!tiene(n)) est.archivos[n] = ''; });
      return;
    }
    if (c === 'rm') {
      if (!args[0]) return out('rm: escribe el nombre de un archivo', 'term-err');
      if (!tiene(args[0])) return out("rm: cannot remove '" + args[0] + "': No such file or directory", 'term-err');
      delete est.archivos[args[0]];
      return;
    }
    if (c === 'mkdir' || c === 'cd') return out(c + ': en esta terminal de práctica todo vive en una sola carpeta.', 'term-dim');
    if (c === 'python' || c === 'python3' || c === 'pip') return out('Esta terminal es de Node.js. Para Python usa el curso de Python.', 'term-dim');
    out(c + ': command not found. Escribe help para ver los comandos.', 'term-err');
    if (/[(=;{]/.test(linea)) out('Pista: eso parece código de JavaScript. Guárdalo en un archivo y ejecútalo con node archivo.js', 'term-pista');
  };
  return { est, comando };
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
  const prompt = () => (pidiendo ? 'entrada ›' : modo === 'node' ? 'axo@cobalto:~/proyecto$' : modo === 'shell' ? 'axo@cobalto:~$' : buffer.length ? '...' : '>>>');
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
  const nodo = modo === 'node' ? crearShellNodo(op.inicial, (t, c) => escribir(t, c), () => limpiar()) : null;
  if (nodo) {
    est.textContent = 'Node.js 22';
    est.className = 'term-estado listo';
  } else {
    Py.oyentes.add(oyente);
    pintarEstado(Py.estado());
  }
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
    if (modo === 'node') {
      ocupado = true;
      try { await nodo.comando(linea.trim()); } finally { ocupado = false; }
      actPs();
      if (op.alEjecutar) op.alEjecutar(linea, {});
      return;
    }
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
    estado: () => (nodo ? nodo.est : null),
    get modo() { return modo; }
  };
}
