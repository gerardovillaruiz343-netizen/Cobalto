const VozTexto = (() => {
  const SIMB = {
    '()': 'paréntesis', '( )': 'paréntesis', '(': 'abre paréntesis', ')': 'cierra paréntesis',
    '{}': 'llaves', '{ }': 'llaves', '{': 'abre llave', '}': 'cierra llave',
    '[]': 'corchetes', '[ ]': 'corchetes', '[': 'abre corchete', ']': 'cierra corchete',
    '<>': 'menor que y mayor que', '< >': 'menor que y mayor que', '<': 'menor que', '>': 'mayor que',
    '<=': 'menor o igual que', '>=': 'mayor o igual que', '=': 'signo igual', '==': 'doble igual', '===': 'triple igual',
    '!=': 'diferente de', '!==': 'diferente estricto', '=>': 'flecha', '+': 'más', '-': 'menos', '*': 'asterisco',
    '**': 'doble asterisco', '/': 'diagonal', '//': 'doble diagonal', '%': 'porcentaje', '+=': 'más igual', '-=': 'menos igual',
    '++': 'más más', '--': 'menos menos', '&&': 'y lógico', '||': 'o lógico', '!': 'signo de exclamación', '#': 'numeral',
    ';': 'punto y coma', ':': 'dos puntos', '.': 'punto', ',': 'coma', '"': 'comillas', "'": 'comilla simple',
    '`': 'comilla invertida', '_': 'guion bajo', '$': 'signo de pesos', '${}': 'signo de pesos con llaves', '\\n': 'barra n',
    '/* */': 'diagonal asterisco', '<!-- -->': 'comentario de HTML', '...': 'tres puntos', '>>>': 'tres signos de mayor que',
    '?': 'signo de interrogación', '@': 'arroba', '&': 'ampersand', '|': 'barra vertical', '\\': 'barra invertida', '?.': 'signo de interrogación y punto'
  };

  function codigo(c) {
    const t = String(c || '').trim();
    if (SIMB[t]) return SIMB[t];
    let s = t.replace(/<!DOCTYPE[^>]*>/gi, ' doctype ').replace(/<!--[\s\S]*?-->/g, ' comentario ');
    s = s.replace(/<\/\s*([a-z][\w-]*)\s*>/gi, ' cierre de $1 ').replace(/<([a-z][\w-]*)[^>]*>/gi, ' etiqueta $1 ');
    s = s.replace(/\(\s*\)/g, ' paréntesis ').replace(/\{\s*\}/g, ' llaves ').replace(/\[\s*\]/g, ' corchetes ');
    s = s.replace(/===/g, ' triple igual ').replace(/!==/g, ' diferente estricto ').replace(/==/g, ' doble igual ').replace(/!=/g, ' diferente de ');
    s = s.replace(/=>/g, ' flecha ').replace(/<=/g, ' menor o igual que ').replace(/>=/g, ' mayor o igual que ').replace(/\+=/g, ' más igual ');
    s = s.replace(/\+\+/g, ' más más ').replace(/&&/g, ' y ').replace(/\|\|/g, ' o ').replace(/\*\*/g, ' doble asterisco ');
    s = s.replace(/(\w)\.(\w)/g, '$1 punto $2').replace(/(\w)\.(\w)/g, '$1 punto $2');
    s = s.replace(/=/g, ' igual ').replace(/#/g, ' numeral ').replace(/_/g, ' guion bajo ').replace(/[(){}[\];"'`]/g, ' ');
    s = s.replace(/\s*:\s*$/, ' dos puntos').replace(/</g, ' menor que ').replace(/>/g, ' mayor que ').replace(/\+/g, ' más ').replace(/\*/g, ' por ');
    return s.replace(/\s+/g, ' ').trim();
  }

  function hablado(txt) {
    let s = String(txt == null ? '' : txt);
    s = s.replace(/```[\s\S]*?```/g, ' Mira el ejemplo de código. ');
    s = s.replace(/``\s?([\s\S]+?)\s?``|`([^`\n]+)`/g, (_, a, b) => ' ' + codigo(a != null ? a : b) + ' ');
    s = s.replace(/\*\*|__/g, '').replace(/▢/g, ' espacio en blanco ');
    s = s.replace(/(\d+)\s?px\b/g, '$1 píxeles').replace(/\bJS\b/g, 'JavaScript').replace(/→/g, ', ').replace(/•/g, '. ');
    s = s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '');
    s = s.replace(/(^|\s)([\p{L}\d]+)(?:\s+\2)+(?=[\s.,;:!?]|$)/giu, '$1$2');
    s = s.replace(/\s*\n+\s*/g, '. ').replace(/([.!?:;,])\s*\./g, '$1').replace(/\s+([.,;:!?])/g, '$1').replace(/\s+/g, ' ').trim();
    return s;
  }

  function hash(s) {
    let h = 0x811c9dc5;
    const t = String(s);
    for (let i = 0; i < t.length; i++) {
      h ^= t.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function deEjercicio(ej) {
    if (!ej) return '';
    if (ej.t === 'info') return [ej.h, ej.p, ej.c ? 'Mira el ejemplo de código.' : ''].filter(Boolean).join('\n');
    return ej.q || '';
  }

  return { hablado, hash, codigo, deEjercicio };
})();
