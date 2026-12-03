function transformarJSX(src) {
  src = String(src == null ? '' : src);
  const n = src.length;
  let i = 0;
  const CLAVES = { return: 1, yield: 1, await: 1, case: 1, default: 1, typeof: 1, void: 1, delete: 1, in: 1, of: 1, new: 1, else: 1, do: 1, throw: 1, instanceof: 1 };
  const ENT = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", copy: '©', reg: '®', hearts: '♥', times: '×', middot: '·', hellip: '…', laquo: '«', raquo: '»' };
  const esId = c => /[A-Za-z_$]/.test(c || '');
  const esIdC = c => /[\w$]/.test(c || '');
  const fallo = (msg, pos) => {
    const e = new SyntaxError(msg);
    e.linea = src.slice(0, pos == null ? i : pos).split('\n').length;
    throw e;
  };
  const contar = t => (t.match(/\n/g) || []).length;
  const entidades = t => t.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const c = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return isNaN(c) ? m : String.fromCodePoint(c);
    }
    return Object.prototype.hasOwnProperty.call(ENT, e) ? ENT[e] : m;
  });
  const limpiarTexto = t => {
    const lineas = t.split(/\r\n|\n|\r/);
    let ultima = 0;
    lineas.forEach((l, k) => { if (/[^ \t]/.test(l)) ultima = k; });
    let s = '';
    lineas.forEach((l, k) => {
      let x = l.replace(/\t/g, ' ');
      if (k !== 0) x = x.replace(/^ +/, '');
      if (k !== lineas.length - 1) x = x.replace(/ +$/, '');
      if (x) {
        if (k !== ultima) x += ' ';
        s += x;
      }
    });
    return s;
  };
  const espacios = () => { while (i < n && /\s/.test(src[i])) i++; };
  const nombre = () => {
    const s = i;
    while (i < n && /[\w$.\-:]/.test(src[i])) i++;
    return src.slice(s, i);
  };
  const cadena = q => {
    const s = i;
    i++;
    while (i < n && src[i] !== q) {
      if (src[i] === '\\') i++;
      else if (src[i] === '\n') fallo('Falta cerrar las comillas ' + q, s);
      i++;
    }
    if (i >= n) fallo('Falta cerrar las comillas ' + q, s);
    i++;
    return src.slice(s, i);
  };
  let js;
  const plantilla = () => {
    const s = i;
    let out = '`';
    i++;
    while (i < n && src[i] !== '`') {
      if (src[i] === '\\') {
        out += src[i] + (src[i + 1] || '');
        i += 2;
        continue;
      }
      if (src[i] === '$' && src[i + 1] === '{') {
        i += 2;
        out += '${' + js('}') + '}';
        i++;
        continue;
      }
      out += src[i];
      i++;
    }
    if (i >= n) fallo('Falta cerrar la plantilla con `', s);
    i++;
    return out + '`';
  };
  const objeto = props => {
    if (!props.length) return 'null';
    return '{ ' + props.map(p => (p.resto != null ? '...' + p.resto : (/^[A-Za-z_$][\w$]*$/.test(p.k) ? p.k : JSON.stringify(p.k)) + ': ' + p.v)).join(', ') + ' }';
  };
  let elemento;
  const hijos = (etiqueta, ini) => {
    const r = [];
    for (;;) {
      if (i >= n) fallo(etiqueta ? 'Abriste <' + etiqueta + '> pero no la cerraste: falta </' + etiqueta + '>' : 'Abriste un fragmento <> pero falta cerrarlo con </>', ini);
      if (src[i] === '<' && src[i + 1] === '/') {
        const p = i;
        i += 2;
        espacios();
        const cierre = nombre();
        espacios();
        if (src[i] !== '>') fallo('A la etiqueta de cierre </' + cierre + ' le falta el >', p);
        i++;
        if (cierre !== etiqueta) {
          if (!etiqueta) fallo('Abriste un fragmento <> pero cerraste con </' + cierre + '>', p);
          fallo(cierre ? 'Abriste <' + etiqueta + '> pero cerraste </' + cierre + '>' : 'Abriste <' + etiqueta + '> pero cerraste con </>', p);
        }
        return r;
      }
      if (src[i] === '<') {
        r.push(elemento());
        continue;
      }
      if (src[i] === '{') {
        i++;
        const e = js('}');
        i++;
        if (e.replace(/\/\*[\s\S]*?\*\//g, '').trim()) r.push('(' + e + ')');
        continue;
      }
      const s = i;
      while (i < n && src[i] !== '<' && src[i] !== '{') i++;
      const t = limpiarTexto(src.slice(s, i));
      if (t) r.push(JSON.stringify(entidades(t)));
    }
  };
  elemento = () => {
    const ini = i;
    i++;
    let res;
    if (src[i] === '>') {
      i++;
      res = 'React.createElement(' + ['React.Fragment', 'null'].concat(hijos('', ini)).join(', ') + ')';
    } else {
      const etiqueta = nombre();
      const props = [];
      let cerrada = false;
      for (;;) {
        espacios();
        if (i >= n) fallo('Falta cerrar la etiqueta <' + etiqueta + '> con >', ini);
        if (src[i] === '/' && src[i + 1] === '>') {
          i += 2;
          cerrada = true;
          break;
        }
        if (src[i] === '>') {
          i++;
          break;
        }
        if (src[i] === '{') {
          i++;
          espacios();
          if (src.slice(i, i + 3) !== '...') fallo('Dentro de <' + etiqueta + '>, las llaves { } van como valor de un atributo, por ejemplo: valor={dato}');
          i += 3;
          const e = js('}');
          i++;
          props.push({ resto: e.trim() });
          continue;
        }
        if (!esId(src[i])) fallo('Hay algo raro dentro de la etiqueta <' + etiqueta + '>: «' + src[i] + '»');
        const p = nombre();
        espacios();
        let v = 'true';
        if (src[i] === '=') {
          i++;
          espacios();
          if (src[i] === '"' || src[i] === "'") {
            const q = src[i];
            const f = src.indexOf(q, i + 1);
            if (f < 0) fallo('Falta cerrar las comillas del atributo ' + p);
            v = JSON.stringify(entidades(src.slice(i + 1, f)));
            i = f + 1;
          } else if (src[i] === '{') {
            i++;
            const e = js('}');
            i++;
            if (!e.trim()) fallo('El atributo ' + p + ' tiene las llaves vacías { }');
            v = '(' + e + ')';
          } else if (src[i] === '<') {
            v = elemento();
          } else {
            fallo('Al atributo ' + p + ' le falta su valor: usa comillas "…" o llaves {…}');
          }
        }
        props.push({ k: p, v });
      }
      const tag = /^[a-z]/.test(etiqueta) && etiqueta.indexOf('.') < 0 ? JSON.stringify(etiqueta) : etiqueta;
      const args = [tag, objeto(props)];
      if (!cerrada) args.push.apply(args, hijos(etiqueta, ini));
      res = 'React.createElement(' + args.join(', ') + ')';
    }
    const falta = contar(src.slice(ini, i)) - contar(res);
    return res + (falta > 0 ? '\n'.repeat(falta) : '');
  };
  js = alto => {
    let out = '';
    let prof = 0;
    let prev = 'expr';
    while (i < n) {
      const c = src[i];
      if (alto && c === alto && prof === 0) return out;
      if (c === ' ' || c === '\t' || c === '\n' || c === '\r') {
        out += c;
        i++;
        continue;
      }
      if (c === '/' && src[i + 1] === '/') {
        const f = src.indexOf('\n', i);
        const e = f < 0 ? n : f;
        out += src.slice(i, e);
        i = e;
        continue;
      }
      if (c === '/' && src[i + 1] === '*') {
        const f = src.indexOf('*/', i + 2);
        const e = f < 0 ? n : f + 2;
        out += src.slice(i, e);
        i = e;
        continue;
      }
      if (c === '"' || c === "'") {
        out += cadena(c);
        prev = 'val';
        continue;
      }
      if (c === '`') {
        out += plantilla();
        prev = 'val';
        continue;
      }
      if (c === '<' && prev === 'expr' && (esId(src[i + 1]) || src[i + 1] === '>')) {
        out += elemento();
        prev = 'val';
        continue;
      }
      if (esId(c)) {
        const s = i;
        while (i < n && esIdC(src[i])) i++;
        const w = src.slice(s, i);
        out += w;
        prev = prev !== 'punto' && CLAVES[w] ? 'expr' : 'val';
        continue;
      }
      if (/[0-9]/.test(c)) {
        const s = i;
        while (i < n && /[\w.]/.test(src[i])) i++;
        out += src.slice(s, i);
        prev = 'val';
        continue;
      }
      if (c === '{' || c === '(' || c === '[') {
        if (c === '{') prof++;
        out += c;
        i++;
        prev = 'expr';
        continue;
      }
      if (c === '}' || c === ')' || c === ']') {
        if (c === '}') prof--;
        out += c;
        i++;
        prev = 'val';
        continue;
      }
      if (c === '=' && src[i + 1] === '>') {
        out += '=>';
        i += 2;
        prev = 'expr';
        continue;
      }
      if (c === '.' && src[i + 1] !== '.') {
        out += c;
        i++;
        prev = 'punto';
        continue;
      }
      out += c;
      i++;
      prev = 'expr';
    }
    if (alto) fallo('Falta cerrar una llave }');
    return out;
  };
  return js(null);
}
