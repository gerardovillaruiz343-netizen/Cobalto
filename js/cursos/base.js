const CURSOS = {};
const EJ = {};

function registrarCurso(id, fabrica) {
  const X = (o, x) => (x ? Object.assign(o, x) : o);
  const U = (titulo, desc, lecciones, x) => X({ titulo, desc, lecciones }, x);
  const L = (titulo, ej) => ({ titulo, ej });
  const M = (titulo, ej) => ({ titulo, ej, mision: true });
  const I = (h, p, c, x) => X({ t: 'info', h, p, c }, x);
  const O = (q, o, a, e, c, x) => X({ t: 'op', q, o, a, e, c }, x);
  const H = (q, c, a, o, e, x) => X({ t: 'hueco', q, c, a, o, e }, x);
  const E = (q, c, a, e, x) => X({ t: 'escribe', q, c, a: [].concat(a), e }, x);
  const R = (q, l, e, x) => X({ t: 'orden', q, l, e }, x);
  const P = (q, p, e, x) => X({ t: 'par', q, p, e }, x);
  const C = (q, s, tests, sol, pista, x) => X({ t: 'codigo', q, s, tests, sol, pista }, x);
  const T = (q, tests, sol, pista, x) => X({ t: 'term', q, tests, sol, pista }, x);
  const d = fabrica({ U, L, M, I, O, H, E, R, P, C, T });
  d.id = id;
  d.unidades.forEach((u, i) => {
    u.id = id + '-u' + (i + 1);
    u.n = i + 1;
    u.cid = id;
    u.lecciones.forEach((l, j) => {
      l.id = u.id + '-l' + (j + 1);
      l.n = j + 1;
      l.cid = id;
      l.uid = u.id;
      l.ej.forEach((e, k) => {
        e.id = l.id + '-' + k;
        e.cid = id;
        e.lang = e.l || id;
        EJ[e.id] = e;
      });
    });
  });
  CURSOS[id] = d;
}
