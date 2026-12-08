const Axo3D = (() => {
  const S = { ok: null, gl: null, u: {}, a: {}, n: {}, raiz: null, inst: [], raf: 0, mo: null, io: null, ro: null, activo: true, voz: 0, ptr: { x: 0, y: 0, t: -1e9 }, lento: false, red: false, salto: 0, cola: false, vista: null, ojo: [0, 0.78, 4.7] };
  const ahora = () => performance.now() / 1000;
  const C = {
    piel: [0.42, 0.6, 1], piel2: [0.32, 0.5, 0.96], panza: [0.87, 0.92, 1], branquia: [1, 0.5, 0.69], fronda: [1, 0.74, 0.85],
    mejilla: [1, 0.58, 0.74], ojo: [0.05, 0.09, 0.22], blanco: [1, 1, 1], boca: [0.1, 0.11, 0.27], lengua: [1, 0.46, 0.62],
    mancha: [0.3, 0.47, 0.93], linea: [0.06, 0.12, 0.31], lagrima: [0.5, 0.82, 1], oro: [1, 0.74, 0.08], oro2: [0.86, 0.58, 0.02],
    rojo: [1, 0.31, 0.38], rojo2: [0.88, 0.22, 0.3], morado: [0.5, 0.32, 1], morado2: [0.36, 0.19, 0.84], rosa: [1, 0.48, 0.67],
    rosa2: [1, 0.3, 0.55], marino: [0.06, 0.1, 0.25], pantalla: [0.09, 0.3, 0.86], base: [0.24, 0.3, 0.47], verde: [0.06, 0.73, 0.5], azul: [0.3, 0.49, 1]
  };

  function mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
      for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b0 + a[4 + r] * b1 + a[8 + r] * b2 + a[12 + r] * b3;
    }
    return o;
  }

  function trs(p, r, s) {
    const cx = Math.cos(r[0]), sx = Math.sin(r[0]), cy = Math.cos(r[1]), sy = Math.sin(r[1]), cz = Math.cos(r[2]), sz = Math.sin(r[2]);
    const r00 = cy * cz + sy * sx * sz, r01 = -cy * sz + sy * sx * cz, r02 = sy * cx;
    const r10 = cx * sz, r11 = cx * cz, r12 = -sx;
    const r20 = -sy * cz + cy * sx * sz, r21 = sy * sz + cy * sx * cz, r22 = cy * cx;
    return new Float32Array([r00 * s[0], r10 * s[0], r20 * s[0], 0, r01 * s[1], r11 * s[1], r21 * s[1], 0, r02 * s[2], r12 * s[2], r22 * s[2], 0, p[0], p[1], p[2], 1]);
  }

  function normal3(m) {
    const a00 = m[0], a10 = m[1], a20 = m[2], a01 = m[4], a11 = m[5], a21 = m[6], a02 = m[8], a12 = m[9], a22 = m[10];
    const c00 = a11 * a22 - a12 * a21, c01 = -(a10 * a22 - a12 * a20), c02 = a10 * a21 - a11 * a20;
    const c10 = -(a01 * a22 - a02 * a21), c11 = a00 * a22 - a02 * a20, c12 = -(a00 * a21 - a01 * a20);
    const c20 = a01 * a12 - a02 * a11, c21 = -(a00 * a12 - a02 * a10), c22 = a00 * a11 - a01 * a10;
    const det = a00 * c00 + a01 * c01 + a02 * c02 || 1;
    return new Float32Array([c00 / det, c10 / det, c20 / det, c01 / det, c11 / det, c21 / det, c02 / det, c12 / det, c22 / det]);
  }

  function persp(fov, asp, n, f) {
    const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f);
    return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]);
  }

  function mirar(e, c, u) {
    let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]];
    let l = Math.hypot(z[0], z[1], z[2]);
    z = z.map(v => v / l);
    let x = [u[1] * z[2] - u[2] * z[1], u[2] * z[0] - u[0] * z[2], u[0] * z[1] - u[1] * z[0]];
    l = Math.hypot(x[0], x[1], x[2]);
    x = x.map(v => v / l);
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    const d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -d(x, e), -d(y, e), -d(z, e), 1]);
  }

  function rejilla(nu, nv, f) {
    const g = { p: [], n: [], i: [] };
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const r = f(i / nu, j / nv);
        g.p.push(r[0], r[1], r[2]);
        g.n.push(r[3], r[4], r[5]);
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + nu + 1;
        g.i.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    return g;
  }

  function esfera(nu, nv) {
    return rejilla(nu || 30, nv || 20, (u, v) => {
      const th = v * Math.PI, ph = u * Math.PI * 2;
      const x = Math.sin(th) * Math.sin(ph), y = Math.cos(th), z = Math.sin(th) * Math.cos(ph);
      return [x, y, z, x, y, z];
    });
  }

  function torno(perfil, nu) {
    const n = perfil.length;
    const nor = perfil.map((p, j) => {
      const a = perfil[Math.max(0, j - 1)], b = perfil[Math.min(n - 1, j + 1)];
      const tr = b[0] - a[0], ty = b[1] - a[1];
      const l = Math.hypot(tr, ty) || 1;
      return [-ty / l, tr / l];
    });
    return rejilla(nu || 30, n - 1, (u, v) => {
      const j = Math.round(v * (n - 1));
      const ph = u * Math.PI * 2, s = Math.sin(ph), c = Math.cos(ph);
      const p = perfil[j], q = nor[j];
      return [p[0] * s, p[1], p[0] * c, q[0] * s, q[1], q[0] * c];
    });
  }

  function toro(R, r, a0, a1, nu, nv) {
    return rejilla(nu || 28, nv || 10, (u, v) => {
      const a = a0 + (a1 - a0) * u, b = v * Math.PI * 2;
      const dx = Math.cos(a) * Math.cos(b), dy = Math.sin(a) * Math.cos(b), dz = Math.sin(b);
      return [Math.cos(a) * R + dx * r, Math.sin(a) * R + dy * r, dz * r, dx, dy, dz];
    });
  }

  function tubo(p0, p1, p2, r0, r1, nu, nv) {
    const pt = t => [0, 1, 2].map(k => (1 - t) * (1 - t) * p0[k] + 2 * (1 - t) * t * p1[k] + t * t * p2[k]);
    const tg = t => {
      const d = [0, 1, 2].map(k => 2 * (1 - t) * (p1[k] - p0[k]) + 2 * t * (p2[k] - p1[k]));
      const l = Math.hypot(d[0], d[1], d[2]) || 1;
      return d.map(x => x / l);
    };
    return rejilla(nv || 12, nu || 14, (u, v) => {
      const c = pt(v), T = tg(v);
      const N = [-T[1], T[0], 0];
      const ln = Math.hypot(N[0], N[1]) || 1;
      N[0] /= ln;
      N[1] /= ln;
      const B = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]];
      const a = u * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const d = [N[0] * ca + B[0] * sa, N[1] * ca + B[1] * sa, N[2] * ca + B[2] * sa];
      const r = r0 + (r1 - r0) * Math.pow(v, 0.8);
      return [c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r, d[0], d[1], d[2]];
    });
  }

  function caja() {
    const g = { p: [], n: [], i: [] };
    const caras = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]];
    caras.forEach(([e, s]) => {
      const u = (e + 1) % 3, w = (e + 2) % 3;
      const base = g.p.length / 3;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => {
        const p = [0, 0, 0], n = [0, 0, 0];
        p[e] = 0.5 * s;
        p[u] = 0.5 * a;
        p[w] = 0.5 * b;
        n[e] = s;
        g.p.push(p[0], p[1], p[2]);
        g.n.push(n[0], n[1], n[2]);
      });
      g.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
    return g;
  }

  function aplicar(g, m) {
    const nm = normal3(m), p = [], n = [];
    for (let k = 0; k < g.p.length; k += 3) {
      const x = g.p[k], y = g.p[k + 1], z = g.p[k + 2];
      p.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
      const a = g.n[k], b = g.n[k + 1], c = g.n[k + 2];
      const nx = nm[0] * a + nm[3] * b + nm[6] * c, ny = nm[1] * a + nm[4] * b + nm[7] * c, nz = nm[2] * a + nm[5] * b + nm[8] * c;
      const l = Math.hypot(nx, ny, nz) || 1;
      n.push(nx / l, ny / l, nz / l);
    }
    return { p, n, i: g.i.slice() };
  }

  function mover(g, dy) {
    return aplicar(g, trs([0, dy, 0], [0, 0, 0], [1, 1, 1]));
  }

  function unir(lista) {
    const o = { p: [], n: [], i: [] };
    lista.forEach(g => {
      const base = o.p.length / 3;
      for (let k = 0; k < g.p.length; k++) {
        o.p.push(g.p[k]);
        o.n.push(g.n[k]);
      }
      g.i.forEach(x => o.i.push(x + base));
    });
    return o;
  }

  function orientar(g) {
    for (let k = 0; k < g.i.length; k += 3) {
      const a = g.i[k] * 3, b = g.i[k + 1] * 3, c = g.i[k + 2] * 3;
      const ux = g.p[b] - g.p[a], uy = g.p[b + 1] - g.p[a + 1], uz = g.p[b + 2] - g.p[a + 2];
      const vx = g.p[c] - g.p[a], vy = g.p[c + 1] - g.p[a + 1], vz = g.p[c + 2] - g.p[a + 2];
      const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
      const nx = g.n[a] + g.n[b] + g.n[c], ny = g.n[a + 1] + g.n[b + 1] + g.n[c + 1], nz = g.n[a + 2] + g.n[b + 2] + g.n[c + 2];
      if (fx * nx + fy * ny + fz * nz < 0) {
        const t = g.i[k + 1];
        g.i[k + 1] = g.i[k + 2];
        g.i[k + 2] = t;
      }
    }
    return g;
  }

  function subir(g) {
    const gl = S.gl;
    orientar(g);
    const m = { n: g.i.length };
    m.vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.p), gl.STATIC_DRAW);
    m.nb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, m.nb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.n), gl.STATIC_DRAW);
    m.ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.i), gl.STATIC_DRAW);
    return m;
  }

  function programa() {
    const gl = S.gl;
    const vs = 'attribute vec3 aP;attribute vec3 aN;uniform mat4 uM;uniform mat4 uVP;uniform mat3 uNM;uniform float uG;varying vec3 vN;varying vec3 vW;void main(){vec3 n=normalize(uNM*aN);vec4 w=uM*vec4(aP,1.0);w.xyz+=n*uG;vN=n;vW=w.xyz;gl_Position=uVP*w;}';
    const fs = 'precision mediump float;uniform vec3 uC;uniform vec3 uE;uniform float uF;uniform float uS;uniform float uA;varying vec3 vN;varying vec3 vW;void main(){if(uF>0.5){gl_FragColor=vec4(uC*uA,uA);return;}vec3 n=normalize(vN);vec3 v=normalize(uE-vW);vec3 l=normalize(vec3(-0.45,0.85,0.6));float d=dot(n,l);float a=smoothstep(-0.2,0.25,d);float b=smoothstep(0.62,0.8,d);vec3 col=mix(uC*vec3(0.6,0.65,0.88),uC,a);col=mix(col,min(uC*1.1+0.06,vec3(1.0)),b*0.5);float r=pow(1.0-clamp(dot(n,v),0.0,1.0),2.6);col+=vec3(0.62,0.78,1.0)*r*0.3;vec3 h=normalize(l+v);col+=smoothstep(0.94,0.975,dot(n,h))*uS*0.65;col*=0.9+0.1*smoothstep(-0.9,0.3,n.y);gl_FragColor=vec4(min(col,vec3(1.0)),1.0);}';
    const sh = (t, src) => {
      const s = gl.createShader(t);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    ['uM', 'uVP', 'uNM', 'uG', 'uC', 'uE', 'uF', 'uS', 'uA'].forEach(k => { S.u[k] = gl.getUniformLocation(p, k); });
    S.a.p = gl.getAttribLocation(p, 'aP');
    S.a.n = gl.getAttribLocation(p, 'aN');
    gl.enableVertexAttribArray(S.a.p);
    gl.enableVertexAttribArray(S.a.n);
  }

  function nodo(padre, malla, color, pos, esc, rot, ex) {
    const n = Object.assign({ malla, color, pos: pos || [0, 0, 0], esc: esc || [1, 1, 1], rot: rot || [0, 0, 0], hijos: [], vis: true, co: 1, br: 0.25, flat: false, ea: null }, ex || {});
    n.base = { pos: n.pos.slice(), rot: n.rot.slice(), esc: n.esc.slice() };
    if (padre) padre.hijos.push(n);
    return n;
  }

  function reset(n) {
    n.pos = n.base.pos.slice();
    n.rot = n.base.rot.slice();
    n.ea = null;
    n.hijos.forEach(reset);
  }

  const CAB = { a: 0.62, b: 0.47, c: 0.5, y: 0.34 };

  function sup(x, y) {
    const k = 1 - (x * x) / (CAB.a * CAB.a) - ((y - CAB.y) * (y - CAB.y)) / (CAB.b * CAB.b);
    return CAB.c * Math.sqrt(Math.max(0, k));
  }

  function haciaNormal(x, y) {
    const z = sup(x, y);
    let n = [x / (CAB.a * CAB.a), (y - CAB.y) / (CAB.b * CAB.b), z / (CAB.c * CAB.c)];
    const l = Math.hypot(n[0], n[1], n[2]);
    n = n.map(v => v / l);
    return [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0];
  }

  function modelo() {
    const M = {
      esf: subir(esfera()),
      esfB: subir(esfera(16, 10)),
      sonrisa: subir(mover(toro(0.072, 0.02, Math.PI * 1.16, Math.PI * 1.84, 20, 8), 0.072)),
      triste: subir(mover(toro(0.07, 0.019, Math.PI * 0.2, Math.PI * 0.8, 18, 8), -0.07)),
      plana: subir(mover(toro(0.22, 0.018, Math.PI * 1.41, Math.PI * 1.59, 10, 8), 0.22)),
      arco: subir(mover(toro(0.075, 0.021, Math.PI * 0.12, Math.PI * 0.88, 18, 8), -0.05)),
      anillo: subir(toro(0.13, 0.021, 0, Math.PI * 2, 32, 8)),
      puente: subir(toro(0.12, 0.016, Math.PI * 0.2, Math.PI * 0.8, 14, 6)),
      banda: subir(toro(0.5, 0.034, Math.PI * 0.02, Math.PI * 0.98, 40, 10)),
      bufanda: subir(toro(0.32, 0.075, 0, Math.PI * 2, 36, 12)),
      cupula: subir(torno([[0, 0.32], [0.16, 0.3], [0.3, 0.25], [0.4, 0.17], [0.47, 0.08], [0.5, 0], [0.49, -0.03]], 30)),
      cono: subir(torno([[0, 0.78], [0.05, 0.66], [0.13, 0.44], [0.24, 0.2], [0.34, 0.03], [0.36, 0]], 30)),
      disco: subir(torno([[0, 0.025], [0.9, 0.025], [1, 0], [0.9, -0.025], [0, -0.025]], 36)),
      aro: subir(torno([[0.26, 0.13], [0.275, 0.12], [0.275, 0.01], [0.26, 0], [0.24, 0.01], [0.24, 0.12], [0.26, 0.13]], 36)),
      pico: subir(torno([[0, 0.15], [0.03, 0.09], [0.065, 0]], 12)),
      cil: subir(torno([[0, 0.5], [0.85, 0.5], [1, 0.4], [1, -0.4], [0.85, -0.5], [0, -0.5]], 24)),
      caja: subir(caja())
    };
    const gb = tubo([0, 0, 0], [0.21, 0.07, 0], [0.4, 0.03, 0], 0.07, 0.04, 14, 12);
    const punta = aplicar(esfera(14, 10), trs([0.4, 0.03, 0], [0, 0, 0], [0.042, 0.042, 0.042]));
    M.branquia = subir(unir([gb, punta]));
    const fr = [];
    [[0.3, -1], [0.46, 1], [0.6, -1], [0.74, 1], [0.86, -1]].forEach(([t, s]) => {
      const x = 0.4 * t + 0.02, y = 0.07 * 2 * t * (1 - t) + 0.03 * t * t + s * (0.05 - 0.02 * t);
      fr.push(aplicar(esfera(12, 8), trs([x, y, 0], [0, 0, s * 0.75], [0.064 - 0.02 * t, 0.028, 0.03])));
    });
    M.frondas = subir(unir(fr));
    S.m = M;

    const N = {};
    const raiz = nodo(null, null);
    N.raiz = raiz;
    N.cuerpo = nodo(raiz, M.esf, C.piel, [0, -0.08, 0], [0.42, 0.36, 0.36]);
    N.panza = nodo(N.cuerpo, M.esf, C.panza, [0, -0.04, 0.2], [0.27, 0.24, 0.18], [0, 0, 0], { co: 0.55, br: 0.1 });
    N.pieI = nodo(N.cuerpo, M.esfB, C.piel2, [-0.2, -0.34, 0.1], [0.13, 0.07, 0.16]);
    N.pieD = nodo(N.cuerpo, M.esfB, C.piel2, [0.2, -0.34, 0.1], [0.13, 0.07, 0.16]);
    N.cola = nodo(N.cuerpo, null, null, [0.1, -0.16, -0.24], null, [0, 0.75, 0]);
    nodo(N.cola, M.esfB, C.piel, [0, 0, -0.2], [0.1, 0.09, 0.28]);
    nodo(N.cola, M.esfB, C.fronda, [0, 0.07, -0.22], [0.02, 0.1, 0.27], [0, 0, 0], { co: 0.6 });
    N.brazoI = nodo(N.cuerpo, null, null, [-0.33, 0.1, 0.1], null, [0, 0, -0.45]);
    N.brazoD = nodo(N.cuerpo, null, null, [0.33, 0.1, 0.1], null, [0, 0, 0.45]);
    nodo(N.brazoI, M.esfB, C.piel2, [0, -0.13, 0], [0.085, 0.17, 0.085]);
    nodo(N.brazoD, M.esfB, C.piel2, [0, -0.13, 0], [0.085, 0.17, 0.085]);
    N.bufanda = nodo(N.cuerpo, null, null, [0, 0.27, 0.0]);
    nodo(N.bufanda, M.bufanda, C.rojo, [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0], { br: 0.1 });
    nodo(N.bufanda, M.esfB, C.rojo2, [0.17, -0.17, 0.3], [0.07, 0.2, 0.045], [0.25, 0, 0.3], { br: 0.1 });

    N.cabeza = nodo(raiz, null, null, [0, 0.28, 0]);
    N.craneo = nodo(N.cabeza, M.esf, C.piel, [0, CAB.y, 0], [CAB.a, CAB.b, CAB.c], [0, 0, 0], { br: 0.3 });
    [[0.17, 0.66], [0.29, 0.58], [-0.25, 0.62], [0.06, 0.74]].forEach(([x, y]) => {
      nodo(N.cabeza, M.esfB, C.mancha, [x, y, sup(x, y) - 0.008], [0.03, 0.03, 0.014], haciaNormal(x, y), { co: 0, br: 0 });
    });
    const ojo = s => {
      const x = 0.245 * s, y = 0.36;
      const o = nodo(N.cabeza, M.esf, C.ojo, [x, y, sup(x, y) - 0.025], [0.098, 0.112, 0.06], [0, 0.42 * s, 0], { co: 0, br: 1 });
      o.b1 = nodo(o, M.esfB, C.blanco, [0.032, 0.042, 0.052], [0.032, 0.036, 0.016], [0, 0, 0], { co: 0, flat: true });
      o.b2 = nodo(o, M.esfB, C.blanco, [-0.03, -0.036, 0.05], [0.015, 0.015, 0.01], [0, 0, 0], { co: 0, flat: true });
      return o;
    };
    N.ojoI = ojo(-1);
    N.ojoD = ojo(1);
    N.arcoI = nodo(N.cabeza, M.arco, C.ojo, [-0.245, 0.36, sup(0.245, 0.36) + 0.004], [1, 1, 1], [0.05, -0.42, 0], { co: 0, br: 0.4 });
    N.arcoD = nodo(N.cabeza, M.arco, C.ojo, [0.245, 0.36, sup(0.245, 0.36) + 0.004], [1, 1, 1], [0.05, 0.42, 0], { co: 0, br: 0.4 });
    N.cejas = nodo(N.cabeza, null, null);
    nodo(N.cejas, M.esfB, C.ojo, [-0.235, 0.5, sup(0.235, 0.5) + 0.01], [0.07, 0.017, 0.02], [0, -0.4, 0.42], { co: 0 });
    nodo(N.cejas, M.esfB, C.ojo, [0.235, 0.5, sup(0.235, 0.5) + 0.01], [0.07, 0.017, 0.02], [0, 0.4, -0.42], { co: 0 });
    N.lagrima = nodo(N.cabeza, M.esfB, C.lagrima, [-0.33, 0.22, sup(0.33, 0.22) + 0.02], [0.03, 0.045, 0.025], [0, -0.6, 0], { co: 0, br: 1 });
    const yb = 0.19;
    const zb = sup(0, yb);
    N.bSonrisa = nodo(N.cabeza, M.sonrisa, C.boca, [0, yb, zb + 0.002], [1, 1, 1], [0.34, 0, 0], { co: 0 });
    N.bTriste = nodo(N.cabeza, M.triste, C.boca, [0, yb - 0.02, sup(0, yb - 0.02) + 0.002], [1, 1, 1], [0.36, 0, 0], { co: 0 });
    N.bPlana = nodo(N.cabeza, M.plana, C.boca, [0.025, yb + 0.005, zb + 0.002], [1, 1, 1], [0.34, 0, 0], { co: 0 });
    N.bAbierta = nodo(N.cabeza, null, null, [0, yb + 0.005, zb - 0.03], null, [0.34, 0, 0]);
    N.bAbiertaM = nodo(N.bAbierta, M.esf, C.boca, [0, 0, 0], [0.095, 0.065, 0.05], [0, 0, 0], { co: 0, br: 0.2 });
    N.lengua = nodo(N.bAbierta, M.esfB, C.lengua, [0, -0.032, 0.022], [0.055, 0.026, 0.032], [0, 0, 0], { co: 0, br: 0.2 });
    N.bO = nodo(N.cabeza, M.esf, C.boca, [0, yb + 0.005, zb - 0.025], [0.045, 0.058, 0.04], [0.34, 0, 0], { co: 0 });
    [-1, 1].forEach(s => {
      const x = 0.4 * s, y = 0.22;
      nodo(N.cabeza, M.esfB, C.mejilla, [x, y, sup(x, y) - 0.012], [0.085, 0.047, 0.03], haciaNormal(x, y), { co: 0, br: 0 });
    });
    N.branquias = [];
    [[35, 0.78], [6, 0.14], [-24, -0.42]].forEach(([g, ang], k) => {
      const t = g * Math.PI / 180;
      [-1, 1].forEach(s => {
        const x = Math.cos(t) * CAB.a * 0.9 * s, y = CAB.y + Math.sin(t) * CAB.b * 0.9;
        const piv = nodo(N.cabeza, null, null, [x, y, -0.07], null, [0, s > 0 ? 0.35 : Math.PI - 0.35, ang]);
        nodo(piv, M.branquia, C.branquia, [0, 0, 0], [1, 1, 1], [0, 0, 0], { br: 0.35 });
        nodo(piv, M.frondas, C.fronda, [0, 0, 0], [1, 1, 1], [0, 0, 0], { co: 0.7, br: 0.2 });
        piv.k = k;
        piv.s = s;
        piv.ang = ang;
        N.branquias.push(piv);
      });
    });

    N.acc = {};
    const g = N.acc.gafas = nodo(N.cabeza, null, null);
    [-1, 1].forEach(s => {
      const x = 0.245 * s, y = 0.36;
      nodo(g, M.anillo, C.marino, [x, y, sup(x, y) + 0.035], [1, 1, 1], [0, 0.42 * s, 0], { co: 0.5, br: 0.8 });
    });
    nodo(g, M.puente, C.marino, [0, 0.3, sup(0, 0.4) + 0.035], [1, 1, 1], [0, 0, 0], { co: 0.5, br: 0.8 });
    const le = N.lentes = nodo(N.cabeza, null, null);
    [-1, 1].forEach(s => {
      const x = 0.245 * s, y = 0.36;
      nodo(le, M.disco, C.marino, [x, y, sup(x, y) + 0.04], [0.125, 1.4, 0.1], [Math.PI / 2, 0, -0.42 * s], { co: 0.2, br: 1 });
      nodo(le, M.anillo, C.marino, [x, y, sup(x, y) + 0.036], [1, 0.8, 1], [0, 0.42 * s, 0], { co: 0.5, br: 0.8 });
    });
    nodo(le, M.puente, C.marino, [0, 0.3, sup(0, 0.4) + 0.035], [1, 1, 1], [0, 0, 0], { co: 0.5, br: 0.8 });
    const go = N.acc.gorra = nodo(N.cabeza, null, null, [0, 0.6, -0.03], null, [-0.2, 0.55, 0.06]);
    nodo(go, M.cupula, C.oro, [0, 0, 0], [1.06, 1, 0.92], [0, 0, 0], { br: 0.4 });
    nodo(go, M.esfB, C.oro2, [0, 0.32, 0], [0.045, 0.03, 0.045]);
    nodo(go, M.disco, C.oro2, [0, 0.005, 0.38], [0.3, 1, 0.24], [0.12, 0, 0], { br: 0.3 });
    const co = N.acc.corona = nodo(N.cabeza, null, null, [0, 0.76, 0], null, [0, 0, 0.08]);
    nodo(co, M.aro, C.oro, [0, 0, 0], [1, 1, 1], [0, 0, 0], { br: 0.7 });
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2;
      nodo(co, M.pico, C.oro, [Math.sin(a) * 0.255, 0.12, Math.cos(a) * 0.255], [1, 1, 1], [0, 0, 0], { br: 0.7 });
    }
    nodo(co, M.esfB, C.rojo, [0, 0.065, 0.28], [0.03, 0.03, 0.02], [0, 0, 0], { co: 0, br: 1 });
    nodo(co, M.esfB, C.azul, [-0.17, 0.065, 0.22], [0.024, 0.024, 0.016], [0, -0.66, 0], { co: 0, br: 1 });
    nodo(co, M.esfB, C.verde, [0.17, 0.065, 0.22], [0.024, 0.024, 0.016], [0, 0.66, 0], { co: 0, br: 1 });
    const au = N.acc.audifonos = nodo(N.cabeza, null, null, [0, 0.59, -0.02]);
    nodo(au, M.banda, C.marino, [0, 0, 0], [1.08, 0.5, 1], [0, 0, 0], { br: 0.6 });
    [-1, 1].forEach(s => {
      nodo(au, M.cil, C.rojo, [0.54 * s, 0.02, 0], [0.12, 0.1, 0.12], [0, 0, Math.PI / 2], { br: 0.4 });
      nodo(au, M.esfB, C.marino, [0.6 * s, 0.02, 0], [0.025, 0.08, 0.08], [0, 0, 0], { co: 0.5 });
    });
    const ma = N.acc.mago = nodo(N.cabeza, null, null, [0, 0.72, -0.03], null, [-0.1, 0, -0.12]);
    nodo(ma, M.cono, C.morado, [0, 0, 0], [1, 1, 1], [0, 0, 0], { br: 0.3 });
    nodo(ma, M.disco, C.morado2, [0, 0.01, 0], [0.56, 1, 0.5], [0, 0, 0], { br: 0.2 });
    [[0, 0.82, 0.01, 0.045], [-0.09, 0.4, 0.22, 0.03], [0.13, 0.25, 0.25, 0.024]].forEach(([x, y, z, r]) => {
      nodo(ma, M.esfB, C.oro, [x, y, z], [r, r, r * 0.6], [0, 0, 0], { co: 0.5, br: 1 });
    });
    const mo = N.acc.mono = nodo(N.cabeza, null, null, [0.3, 0.75, 0.2], null, [0.35, 0.35, -0.4]);
    nodo(mo, M.esfB, C.rosa, [-0.13, 0, 0], [0.15, 0.095, 0.06], [0, 0, 0.35], { br: 0.4 });
    nodo(mo, M.esfB, C.rosa, [0.13, 0, 0], [0.15, 0.095, 0.06], [0, 0, -0.35], { br: 0.4 });
    nodo(mo, M.esfB, C.rosa2, [0, 0, 0.02], [0.062, 0.062, 0.062], [0, 0, 0], { br: 0.5 });
    N.acc.bufanda = N.bufanda;

    const lap = N.laptop = nodo(raiz, null, null, [0, -0.2, 0.55], null, [-0.08, 0, 0]);
    nodo(lap, M.caja, C.marino, [0, 0.02, 0], [0.66, 0.44, 0.035], [0, 0, 0], { co: 0.6, br: 0.4 });
    nodo(lap, M.caja, C.pantalla, [0, 0.03, 0.02], [0.58, 0.36, 0.01], [0, 0, 0], { co: 0, flat: true });
    [[-0.13, 0.055, 0.6], [-0.13, 0.005, -0.6], [0.13, 0.055, -0.6], [0.13, 0.005, 0.6], [0.01, 0.03, 1.15]].forEach(([x, y, r]) => {
      nodo(lap, M.caja, C.blanco, [x, y, 0.03], [0.11, 0.024, 0.01], [0, 0, r], { co: 0, flat: true });
    });
    nodo(lap, M.caja, C.base, [0, -0.24, 0.05], [0.76, 0.045, 0.16], [0.1, 0, 0], { co: 0.6 });
    S.n = N;
    S.raiz = raiz;
  }

  function iniciar() {
    if (S.ok !== null) return S.ok;
    try {
      const cv = document.createElement('canvas');
      cv.width = 256;
      cv.height = 288;
      const op = { alpha: true, antialias: true, premultipliedAlpha: true, depth: true, powerPreference: 'low-power' };
      let gl = cv.getContext('webgl', Object.assign({ failIfMajorPerformanceCaveat: true }, op));
      if (!gl) {
        gl = cv.getContext('webgl', op);
        S.lento = true;
      }
      if (!gl) throw new Error('sin webgl');
      S.gl = gl;
      programa();
      modelo();
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.enable(gl.SCISSOR_TEST);
      S.vista = mirar(S.ojo, [0, 0.6, 0], [0, 1, 0]);
      cv.addEventListener('webglcontextlost', e => {
        e.preventDefault();
        perder();
      });
      try {
        S.red = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (window.matchMedia('(pointer: coarse)').matches) S.lento = true;
      } catch (e) {}
      window.addEventListener('pointermove', e => {
        S.ptr.x = e.clientX;
        S.ptr.y = e.clientY;
        S.ptr.t = ahora();
      }, { passive: true });
      window.addEventListener('pointerdown', e => {
        S.ptr.x = e.clientX;
        S.ptr.y = e.clientY;
        S.ptr.t = ahora();
      }, { passive: true });
      document.addEventListener('visibilitychange', () => { if (!document.hidden) arrancar(); });
      S.io = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
        es.forEach(e => {
          const i = S.inst.find(x => x.el === e.target);
          if (i) i.visible = e.isIntersecting;
        });
        arrancar();
      }) : null;
      S.ro = 'ResizeObserver' in window ? new ResizeObserver(es => {
        es.forEach(e => {
          const i = S.inst.find(x => x.el === e.target);
          if (i) medir(i);
        });
      }) : null;
      S.ok = true;
    } catch (e) {
      S.ok = false;
      S.gl = null;
    }
    return S.ok;
  }

  function perder() {
    S.ok = false;
    S.inst.forEach(quitar);
    S.inst = [];
    if (S.mo) S.mo.disconnect();
  }

  function medir(i) {
    const dpr = Math.min(window.devicePixelRatio || 1, S.lento ? 1.5 : 2);
    const w = Math.max(8, Math.round((i.el.clientWidth || i.op.w || 100) * dpr));
    const h = Math.max(8, Math.round((i.el.clientHeight || i.op.h || 112) * dpr));
    if (w !== i.w || h !== i.h) {
      i.w = w;
      i.h = h;
      i.cv.width = w;
      i.cv.height = h;
      i.dibujado = false;
    }
  }

  function asegurar(w, h) {
    const cv = S.gl.canvas;
    if (cv.width < w || cv.height < h) {
      cv.width = Math.max(cv.width, w);
      cv.height = Math.max(cv.height, h);
    }
  }

  function matrices(n, W) {
    const L = trs(n.pos, n.rot, [1, 1, 1]);
    n.W = W ? mul(W, L) : L;
    n.hijos.forEach(h => matrices(h, n.W));
  }

  function dibujarNodo(n, vp, lista) {
    if (!n.vis) return;
    if (n.malla) lista.push(n);
    n.hijos.forEach(h => dibujarNodo(h, vp, lista));
  }

  function malla(m) {
    const gl = S.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
    gl.vertexAttribPointer(S.a.p, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.nb);
    gl.vertexAttribPointer(S.a.n, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
  }

  function pintar(n, grosor) {
    const gl = S.gl, U = S.u;
    const e = n.ea ? [n.esc[0] * n.ea[0], n.esc[1] * n.ea[1], n.esc[2] * n.ea[2]] : n.esc;
    const M = mul(n.W, trs([0, 0, 0], [0, 0, 0], e));
    malla(n.malla);
    gl.uniformMatrix4fv(U.uM, false, M);
    gl.uniformMatrix3fv(U.uNM, false, normal3(M));
    if (grosor > 0 && n.co > 0) {
      gl.cullFace(gl.FRONT);
      gl.uniform1f(U.uG, grosor * n.co);
      gl.uniform1f(U.uF, 1);
      gl.uniform1f(U.uA, 1);
      gl.uniform3fv(U.uC, C.linea);
      gl.drawElements(gl.TRIANGLES, n.malla.n, gl.UNSIGNED_SHORT, 0);
    }
    gl.cullFace(gl.BACK);
    gl.uniform1f(U.uG, 0);
    gl.uniform1f(U.uF, n.flat ? 1 : 0);
    gl.uniform1f(U.uA, 1);
    gl.uniform1f(U.uS, n.br);
    gl.uniform3fv(U.uC, n.color);
    gl.drawElements(gl.TRIANGLES, n.malla.n, gl.UNSIGNED_SHORT, 0);
  }

  function sombra(y, vp) {
    const gl = S.gl, U = S.u;
    const k = Math.max(0.55, 1 - y * 1.4);
    const M = trs([0, -0.5, 0.05], [0, 0, 0], [0.56 * k, 0.001, 0.26 * k]);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    malla(S.m.esfB);
    gl.uniformMatrix4fv(U.uM, false, M);
    gl.uniformMatrix3fv(U.uNM, false, normal3(M));
    gl.uniform1f(U.uG, 0);
    gl.uniform1f(U.uF, 1);
    gl.uniform1f(U.uA, 0.13 * k);
    gl.uniform3fv(U.uC, C.linea);
    gl.cullFace(gl.BACK);
    gl.drawElements(gl.TRIANGLES, S.m.esfB.n, gl.UNSIGNED_SHORT, 0);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }

  function posar(i, t) {
    const N = S.n, op = i.op;
    reset(S.raiz);
    let animo = op.animo || 'normal';
    const tr = t - (i.reac || -99);
    if (tr < 1.4) animo = 'celebra';
    const k = S.red ? 0.2 : 1;
    const resp = Math.sin(t * 2.1 + i.fase);
    let y = 0, sq = 1, yaw = -0.18, cx = 0, cz = 0, bI = -0.45, bD = 0.45, bIx = 0, bDx = 0, gS = 0.08, gV = 2.6, gA = 0, cola = Math.sin(t * 1.8 + i.fase) * 0.28, mi = 0;
    if (animo === 'normal' || animo === 'guino') {
      y = (resp * 0.5 + 0.5) * 0.035 * k;
      cz = Math.sin(t * 0.8 + i.fase) * 0.05 * k;
      bI = -0.45 - resp * 0.06 * k;
      bD = 0.45 + resp * 0.06 * k;
    } else if (animo === 'feliz') {
      const b = Math.abs(Math.sin(t * 3.1 + i.fase));
      y = b * 0.07 * k;
      sq = 1 + (b < 0.15 ? -0.04 : 0.02) * k;
      bI = -0.85 + Math.sin(t * 6.2) * 0.2 * k;
      bD = 0.85 - Math.sin(t * 6.2) * 0.2 * k;
      cz = Math.sin(t * 3.1) * 0.08 * k;
      gS = 0.15;
      gV = 4.2;
    } else if (animo === 'celebra') {
      const p = (t * 1.45 + i.fase) % 1;
      y = 4 * p * (1 - p) * (op.acc === 'mago' ? 0.12 : op.acc === 'corona' ? 0.24 : 0.34) * k;
      sq = 1 + (p < 0.07 || p > 0.93 ? -0.09 : 0.05) * k;
      bI = -2.55 + Math.sin(t * 13) * 0.28;
      bD = 2.55 - Math.sin(t * 13) * 0.28;
      yaw += Math.sin(t * 1.45 * Math.PI) * 0.3 * k;
      gA = 0.18;
      gS = 0.2;
      gV = 9;
      cz = Math.sin(t * 2.9) * 0.1 * k;
    } else if (animo === 'triste') {
      y = (resp * 0.5 + 0.5) * 0.012 * k;
      cx = 0.2;
      bI = -0.18;
      bD = 0.18;
      gA = -0.32;
      gS = 0.03;
      gV = 1.3;
      cola = Math.sin(t * 0.9) * 0.08;
      mi = -0.5;
    } else if (animo === 'pensando') {
      y = (resp * 0.5 + 0.5) * 0.015 * k;
      cz = 0.17 + Math.sin(t * 0.9) * 0.04 * k;
      cx = -0.1;
      bD = 3.8;
      bDx = 1.0;
      mi = 0.6;
    } else if (animo === 'sorpresa') {
      const p = Math.min(1, (t - i.t0) * 3.5);
      sq = 1 + Math.sin(p * Math.PI) * 0.12 * k;
      y = (resp * 0.5 + 0.5) * 0.02 * k;
      gA = 0.32;
      bI = -1.35;
      bD = 1.35;
    }
    if (op.brazos === 'saluda' && tr >= 1.4) bD = 2.45 + Math.sin(t * 8.5) * 0.4 * k;
    if (op.brazos === 'arriba' && tr >= 1.4) {
      bI = -2.5 + Math.sin(t * 8) * 0.18;
      bD = 2.5 - Math.sin(t * 8) * 0.18;
    }
    const lap = op.pose === 'laptop';
    if (lap) {
      bI = -0.2;
      bD = 0.2;
      bIx = -1.05 + Math.sin(t * 9) * 0.06;
      bDx = -1.05 - Math.sin(t * 9) * 0.06;
    }
    const m = i.mira;
    yaw += m.x * 0.32;
    N.raiz.pos = [0, y, 0];
    N.raiz.rot = [0, yaw, 0];
    N.cuerpo.ea = [1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)];
    N.cabeza.pos = [0, 0.28 + (sq - 1) * 0.3, 0];
    N.cabeza.rot = [cx + m.y * 0.22, m.x * 0.25, cz];
    N.brazoI.rot = [bIx, 0, bI];
    N.brazoD.rot = [bDx, 0, bD];
    N.cola.rot = [0, 0.75 + cola, 0];
    N.branquias.forEach(b => {
      let off = Math.sin(t * gV + b.k * 0.7 + i.fase) * gS * k;
      off += gA > 0 ? gA * [1, 0.3, -0.8][b.k] : gA;
      b.rot = [0, b.base.rot[1], b.ang + off];
    });
    let ojos = 'abiertos', boca = 'sonrisa';
    if (animo === 'feliz' || animo === 'celebra') {
      ojos = 'arcos';
      boca = 'abierta';
    } else if (animo === 'guino') {
      ojos = 'guino';
      boca = 'abierta';
    } else if (animo === 'triste') boca = 'triste';
    else if (animo === 'pensando') boca = 'plana';
    else if (animo === 'sorpresa') boca = 'o';
    let ab = 1;
    if (op.habla && S.voz > 0.02) {
      boca = 'abierta';
      ab = 0.3 + Math.min(1, S.voz) * 0.9;
    }
    if (t > i.parp + 0.14) i.parp = t + 1.8 + Math.random() * 3.4;
    const pd = t - i.parp;
    const parp = pd >= 0 && pd < 0.14 ? 1 - Math.sin(pd / 0.14 * Math.PI) * 0.92 : 1;
    const ox = m.x * 0.03, oy = m.y * -0.025 + mi * 0.03;
    [N.ojoI, N.ojoD].forEach(o => {
      o.vis = ojos === 'abiertos' || (ojos === 'guino' && o === N.ojoD);
      o.pos = [o.base.pos[0] + ox, o.base.pos[1] + oy, o.base.pos[2]];
      const big = animo === 'sorpresa' ? 1.12 : 1;
      o.ea = [big, big * parp, 1];
      o.b1.vis = o.b2.vis = parp > 0.5;
      o.b1.pos = [o.b1.base.pos[0], o.b1.base.pos[1] * parp, o.b1.base.pos[2]];
    });
    N.arcoI.vis = ojos === 'arcos' || ojos === 'guino';
    N.arcoD.vis = ojos === 'arcos';
    N.cejas.vis = animo === 'triste';
    N.lagrima.vis = animo === 'triste';
    if (animo === 'triste') {
      const lp = (t * 0.45 + i.fase) % 1;
      N.lagrima.pos = [N.lagrima.base.pos[0], N.lagrima.base.pos[1] - lp * 0.12, N.lagrima.base.pos[2]];
      N.lagrima.ea = [1, 1, 1].map(() => Math.min(1, lp * 4));
    }
    N.bSonrisa.vis = boca === 'sonrisa';
    N.bTriste.vis = boca === 'triste';
    N.bPlana.vis = boca === 'plana';
    N.bO.vis = boca === 'o';
    N.bAbierta.vis = boca === 'abierta';
    N.bAbiertaM.ea = [animo === 'celebra' ? 1.12 : 1, ab * (animo === 'celebra' ? 1.15 : 1), 1];
    N.lengua.vis = ab > 0.6;
    Object.keys(N.acc).forEach(a => { N.acc[a].vis = op.acc === a; });
    N.lentes.vis = !!op.lentes;
    if (op.lentes && op.lentesCae) {
      const pc = Math.min(1, Math.max(0, (t - i.t0) / 0.55));
      const caida = pc < 1 ? (1 - pc) * (1 - pc) * 0.7 - Math.sin(pc * Math.PI) * 0.03 : 0;
      N.lentes.pos = [0, caida, 0];
    }
    N.laptop.vis = lap;
    return y;
  }

  function dibujar(i, t) {
    const gl = S.gl;
    if (!i.fijo) medir(i);
    const w = i.w, h = i.h;
    asegurar(w, h);
    const H = gl.canvas.height;
    gl.viewport(0, 0, w, h);
    gl.scissor(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const vp = mul(persp(0.52, w / h, 1, 12), S.vista);
    gl.uniformMatrix4fv(S.u.uVP, false, vp);
    gl.uniform3fv(S.u.uE, S.ojo);
    const y = posar(i, t);
    matrices(S.raiz, null);
    sombra(y, vp);
    const lista = [];
    dibujarNodo(S.raiz, vp, lista);
    const px = 2.46 / (h || 1);
    const grosor = px * Math.min(3.2, 1.1 + h / 150);
    lista.forEach(n => pintar(n, grosor));
    i.ctx.clearRect(0, 0, w, h);
    i.ctx.drawImage(gl.canvas, 0, H - h, w, h, 0, 0, w, h);
    if (!i.dibujado) {
      i.dibujado = true;
      i.el.classList.add('listo3d');
    }
  }

  function mirada(i, t) {
    const r = i.el.getBoundingClientRect();
    let tx = Math.sin(t * 0.45 + i.fase) * 0.18, ty = Math.sin(t * 0.33 + i.fase * 2) * 0.1;
    if (t - S.ptr.t < 6 && r.width) {
      const cx = r.left + r.width / 2, cy = r.top + r.height * 0.42;
      const d = Math.max(240, Math.min(window.innerWidth, 900) * 0.45);
      tx = Math.max(-1, Math.min(1, (S.ptr.x - cx) / d));
      ty = Math.max(-1, Math.min(1, (S.ptr.y - cy) / d));
    }
    if (S.red) {
      tx *= 0.4;
      ty *= 0.4;
    }
    i.mira.x += (tx - i.mira.x) * 0.08;
    i.mira.y += (ty - i.mira.y) * 0.08;
  }

  function bucle() {
    S.raf = 0;
    if (!S.ok || document.hidden) return;
    const t = ahora();
    S.inst = S.inst.filter(i => {
      if (i.el.isConnected) return true;
      quitar(i);
      return false;
    });
    const capa = document.querySelector('.modal-fondo') || document.querySelector('#lx') || document.querySelector('.onb');
    const vivas = S.inst.filter(i => i.visible && (!capa || capa.contains(i.el) || !!i.el.closest('.ia-panel')));
    if (!vivas.length) {
      if (S.inst.some(i => i.visible)) S.raf = setTimeout(() => {
        S.raf = 0;
        arrancar();
      }, 400);
      return;
    }
    S.cola = !S.cola;
    let anim = false;
    vivas.forEach(i => {
      const quieto = i.op.anim === false;
      if (quieto && i.dibujado) return;
      anim = anim || !quieto;
      if (S.lento && S.cola && i.dibujado) return;
      if (!quieto) mirada(i, t);
      try { dibujar(i, quieto ? 0.6 : t); } catch (e) {}
    });
    if (anim) S.raf = requestAnimationFrame(bucle);
  }

  function arrancar() {
    if (!S.raf && S.ok) S.raf = requestAnimationFrame(bucle);
  }

  function quitar(i) {
    if (S.io) S.io.unobserve(i.el);
    if (S.ro) S.ro.unobserve(i.el);
    if (i.cv.parentNode) i.cv.remove();
    i.el.classList.remove('listo3d');
    delete i.el.dataset.axo3dOn;
  }

  function crear(el) {
    el.dataset.axo3dOn = '1';
    let op = {};
    try { op = JSON.parse(el.dataset.axo3d || '{}'); } catch (e) {}
    const cv = document.createElement('canvas');
    cv.className = 'axo-cv';
    cv.setAttribute('aria-hidden', 'true');
    el.appendChild(cv);
    const i = { el, cv, ctx: cv.getContext('2d'), op, w: 0, h: 0, mira: { x: 0, y: 0 }, fase: Math.random() * 6, parp: ahora() + 1 + Math.random() * 2, t0: ahora(), visible: true, dibujado: false };
    cv.addEventListener('pointerdown', () => {
      i.reac = ahora();
      arrancar();
      try { if (window.Son) Son.play('tap'); } catch (e) {}
    });
    medir(i);
    if (S.io) S.io.observe(el);
    if (S.ro) S.ro.observe(el);
    S.inst.push(i);
  }

  function hidratar(raiz) {
    if (!S.activo || !iniciar()) return;
    const r = raiz || document;
    const els = r.querySelectorAll ? r.querySelectorAll('[data-axo3d]:not([data-axo3d-on])') : [];
    els.forEach(crear);
    if (r.matches && r.matches('[data-axo3d]:not([data-axo3d-on])')) crear(r);
    arrancar();
  }

  function vigilar() {
    if (S.mo || !('MutationObserver' in window)) return;
    let pend = false;
    S.mo = new MutationObserver(() => {
      if (pend) return;
      pend = true;
      requestAnimationFrame(() => {
        pend = false;
        hidratar(document);
      });
    });
    S.mo.observe(document.documentElement, { childList: true, subtree: true });
  }

  function encender() {
    S.activo = true;
    if (!iniciar()) return false;
    vigilar();
    hidratar(document);
    return true;
  }

  function apagar() {
    S.activo = false;
    if (S.mo) {
      S.mo.disconnect();
      S.mo = null;
    }
    S.inst.forEach(quitar);
    S.inst = [];
  }

  function foto(op, w, h) {
    if (!iniciar()) return null;
    const cv = document.createElement('canvas');
    const i = { el: document.createElement('span'), cv, ctx: null, op: op || {}, w: w || 400, h: h || 448, mira: { x: (op && op.mx) || 0, y: (op && op.my) || 0 }, fase: 0, parp: 1e9, t0: 0, visible: true, dibujado: true, fijo: true };
    cv.width = i.w;
    cv.height = i.h;
    i.ctx = cv.getContext('2d');
    dibujar(i, (op && op.t) || 0.8);
    return cv.toDataURL('image/png');
  }

  return {
    encender,
    apagar,
    hidratar,
    foto,
    get ok() { return iniciar(); },
    get activo() { return S.activo && S.ok; },
    set voz(v) {
      S.voz = v;
      if (v > 0.02) arrancar();
    },
    get voz() { return S.voz; }
  };
})();
