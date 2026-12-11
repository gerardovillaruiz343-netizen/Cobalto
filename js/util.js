const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function md(s) {
  const cod = [];
  let h = esc(s).replace(/\n?```[a-z]*\n([\s\S]*?)\n?```\n?|``\s?([\s\S]+?)\s?``|`([^`\n]+)`/g, (_, blo, a, b) => {
    cod.push(blo != null ? { t: blo, b: true } : { t: a != null ? a : b });
    return '\u0001' + (cod.length - 1) + '\u0002';
  });
  h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  return h.replace(/\u0001(\d+)\u0002/g, (_, i) => cod[+i].b ? '<code class="cod-bloque">' + cod[+i].t + '</code>' : '<code>' + cod[+i].t + '</code>');
}

function ic(nombre, cls) {
  return '<i data-lucide="' + nombre + '" class="ic ' + (cls || '') + '"></i>';
}

function pascal(n) {
  return n.split('-').map(p => p.charAt(0).toUpperCase() + p.slice(1)).join('');
}

function iconos(raiz) {
  const L = window.lucide;
  if (!L) return;
  const r = raiz || document;
  const els = r.querySelectorAll('i[data-lucide]');
  if (!els.length) return;
  if (L.createElement && L.icons) {
    els.forEach(el => {
      const nodo = L.icons[pascal(el.getAttribute('data-lucide'))];
      if (!nodo) return;
      const svg = L.createElement(nodo);
      svg.setAttribute('class', ('lucide ' + (el.getAttribute('class') || '')).trim());
      svg.setAttribute('aria-hidden', 'true');
      el.replaceWith(svg);
    });
  } else if (L.createIcons) {
    L.createIcons();
  }
}

function hoy(d) {
  const x = d || new Date();
  return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
}

function diasEntre(a, b) {
  const pa = a.split('-').map(Number);
  const pb = b.split('-').map(Number);
  return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 86400000);
}

function sumarDias(d, n) {
  const p = d.split('-').map(Number);
  return hoy(new Date(p[0], p[1] - 1, p[2] + n));
}

function semilla(txt) {
  let h = 1779033703 ^ txt.length;
  for (let i = 0; i < txt.length; i++) {
    h = Math.imul(h ^ txt.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function barajar(a, rnd) {
  const r = rnd || Math.random;
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    const t = b[i];
    b[i] = b[j];
    b[j] = t;
  }
  return b;
}

const elegir = (a, rnd) => a[Math.floor((rnd || Math.random)() * a.length)];
const esperar = ms => new Promise(r => setTimeout(r, ms));
const num = n => Number(n).toLocaleString('es-MX');
const reducido = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

function debounce(f, ms) {
  let t;
  return function (...a) {
    clearTimeout(t);
    t = setTimeout(() => f.apply(this, a), ms);
  };
}

function mmss(s) {
  const m = Math.floor(s / 60);
  return m + ':' + String(s % 60).padStart(2, '0');
}

function msHastaManana() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d;
}

function duracion(ms) {
  const h = Math.floor(ms / 3600000);
  const m = Math.max(1, Math.ceil((ms % 3600000) / 60000));
  return h ? h + ' h ' + m + ' min' : m + ' min';
}

function sinAcentos(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function llenar(c, a) {
  let i = 0;
  return String(c).replace(/▢/g, () => (a[i] != null ? a[i++] : ''));
}

function copiarTexto(t) {
  const viejo = () => {
    const ta = document.createElement('textarea');
    ta.value = t;
    ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    ta.remove();
    return ok;
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(t).then(() => true, () => viejo());
  }
  return Promise.resolve(viejo());
}
