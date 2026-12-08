const __FB = (() => {
  const F = {};
  let st = null;
  class FirebaseError extends Error {
    constructor(code, msg) {
      super(msg || 'Firebase: Error (' + code + ').');
      this.code = code;
      this.name = 'FirebaseError';
    }
  }
  const tarde = v => new Promise(r => setTimeout(() => r(v), 5));
  const falla = e => new Promise((r, x) => setTimeout(() => x(e), 5));
  const log = s => st && st.consola && st.consola.log(s);
  const copia = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v, (k, x) => (x instanceof Timestamp ? { __ts: x.ms } : x)), (k, x) => (x && typeof x === 'object' && '__ts' in x ? new Timestamp(x.__ts) : x)));
  class Timestamp {
    constructor(ms) { this.ms = ms; }
    toDate() { return new Date(this.ms); }
    toMillis() { return this.ms; }
    get seconds() { return Math.floor(this.ms / 1000); }
    toString() { return 'Timestamp(seconds=' + this.seconds + ')'; }
    toJSON() { return new Date(this.ms).toISOString(); }
  }
  F.reset = (cfg, consola) => {
    cfg = cfg || {};
    st = { usuarios: [], actual: null, oyAuth: [], docs: new Map(), oyDocs: [], storage: new Map(), rt: {}, oyRt: [], reglas: cfg.reglas || 'abiertas', google: cfg.google || { email: 'axo@gmail.com', nombre: 'Axo Cobalto' }, consola, n: 0, reloj: 1767268800000, iniciado: false };
    (cfg.usuarios || []).forEach(u => st.usuarios.push({ uid: u.uid || 'uid' + (++st.n), email: u.email, pass: u.pass, displayName: u.nombre || null, providers: u.providers || ['password'] }));
    Object.entries(cfg.docs || {}).forEach(([p, d]) => st.docs.set(p, copia(d)));
    if (cfg.rt) st.rt = copia(cfg.rt);
    Object.entries(cfg.archivos || {}).forEach(([p, d]) => st.storage.set(p, d));
    if (cfg.sesion) st.actual = st.usuarios.find(u => u.email === cfg.sesion) || null;
  };
  const vistaUser = u => (u ? {
    uid: u.uid,
    email: u.email,
    displayName: u.displayName,
    photoURL: u.photoURL || null,
    emailVerified: !!u.verificado,
    providerData: u.providers.map(p => ({ providerId: p, email: u.email })),
    getIdToken: () => tarde('token-' + u.uid),
    __u: u
  } : null);
  const avisarAuth = () => {
    const v = vistaUser(st.actual);
    st.oyAuth.slice().forEach(cb => setTimeout(() => cb(v), 1));
  };
  const auth = { get currentUser() { return vistaUser(st.actual); }, languageCode: 'es', __auth: true };
  const correoOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e || ''));
  const entrar = u => {
    st.actual = u;
    avisarAuth();
    return { user: vistaUser(u) };
  };
  class GoogleAuthProvider {
    constructor() {
      this.providerId = 'google.com';
    }
    setCustomParameters() { return this; }
    addScope() { return this; }
    static credentialFromError(e) { return e && e.customData ? { providerId: 'google.com', email: e.customData.email } : null; }
    static credentialFromResult() { return { providerId: 'google.com', accessToken: 'token' }; }
  }
  GoogleAuthProvider.PROVIDER_ID = 'google.com';
  const AUTH = {
    getAuth: () => auth,
    GoogleAuthProvider,
    createUserWithEmailAndPassword: (a, email, pass) => {
      if (!correoOk(email)) return falla(new FirebaseError('auth/invalid-email'));
      if (String(pass || '').length < 6) return falla(new FirebaseError('auth/weak-password', 'Firebase: Password should be at least 6 characters (auth/weak-password).'));
      if (st.usuarios.some(u => u.email === email)) return falla(new FirebaseError('auth/email-already-in-use'));
      const u = { uid: 'uid' + (++st.n) + 'x' + String(email).length, email, pass, displayName: null, providers: ['password'] };
      st.usuarios.push(u);
      log('👤 Usuario creado: ' + email);
      return tarde(entrar(u));
    },
    signInWithEmailAndPassword: (a, email, pass) => {
      if (!correoOk(email)) return falla(new FirebaseError('auth/invalid-email'));
      const u = st.usuarios.find(x => x.email === email && x.providers.indexOf('password') >= 0);
      if (!u || u.pass !== pass) return falla(new FirebaseError('auth/invalid-credential'));
      return tarde(entrar(u));
    },
    signInWithPopup: (a, prov) => {
      const g = st.google;
      const u = st.usuarios.find(x => x.email === g.email);
      if (u && u.providers.indexOf('google.com') < 0) {
        const e = new FirebaseError('auth/account-exists-with-different-credential');
        e.customData = { email: g.email };
        return falla(e);
      }
      if (u) return tarde(entrar(u));
      const n = { uid: 'g' + (++st.n) + 'google', email: g.email, displayName: g.nombre, photoURL: 'https://lh3.googleusercontent.com/a/axo', providers: ['google.com'], verificado: true };
      st.usuarios.push(n);
      log('👤 Usuario creado con Google: ' + g.email);
      return tarde(entrar(n));
    },
    signInWithRedirect: (a, p) => AUTH.signInWithPopup(a, p),
    getRedirectResult: () => tarde(null),
    linkWithCredential: (user, cred) => {
      const u = user && user.__u;
      if (!u) return falla(new FirebaseError('auth/user-token-expired'));
      if (u.providers.indexOf(cred.providerId) >= 0) return falla(new FirebaseError('auth/provider-already-linked'));
      u.providers.push(cred.providerId);
      log('🔗 ' + cred.providerId + ' vinculado a ' + u.email);
      return tarde({ user: vistaUser(u) });
    },
    linkWithPopup: (user, prov) => AUTH.linkWithCredential(user, { providerId: 'google.com' }),
    signOut: () => {
      st.actual = null;
      avisarAuth();
      return tarde();
    },
    onAuthStateChanged: (a, cb) => {
      st.oyAuth.push(cb);
      setTimeout(() => cb(vistaUser(st.actual)), 1);
      return () => {
        st.oyAuth = st.oyAuth.filter(x => x !== cb);
      };
    },
    updateProfile: (user, p) => {
      Object.assign(user.__u, p.displayName !== undefined ? { displayName: p.displayName } : {}, p.photoURL !== undefined ? { photoURL: p.photoURL } : {});
      Object.assign(user, { displayName: user.__u.displayName, photoURL: user.__u.photoURL || null });
      return tarde();
    },
    sendPasswordResetEmail: (a, email) => {
      if (!correoOk(email)) return falla(new FirebaseError('auth/invalid-email'));
      log('📧 Se envió un correo para cambiar la contraseña a ' + email);
      return tarde();
    },
    sendEmailVerification: user => {
      log('📧 Correo de verificación enviado a ' + user.email);
      return tarde();
    },
    deleteUser: user => {
      st.usuarios = st.usuarios.filter(u => u !== user.__u);
      if (st.actual === user.__u) st.actual = null;
      avisarAuth();
      return tarde();
    },
    setPersistence: () => tarde(),
    browserLocalPersistence: 'LOCAL',
    browserSessionPersistence: 'SESSION'
  };

  const db = { __db: true, type: 'firestore' };
  const segs = p => p.split('/').filter(Boolean);
  const refDoc = path => ({ type: 'document', path, id: segs(path).pop(), get parent() { return refCol(segs(path).slice(0, -1).join('/')); }, firestore: db });
  const refCol = path => ({ type: 'collection', path, id: segs(path).pop(), firestore: db });
  const nuevoId = () => {
    const a = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let s = '';
    let x = ++st.n * 7919 + 104729;
    for (let i = 0; i < 20; i++) {
      x = (x * 1103515245 + 12345) % 2147483648;
      s += a[x % a.length];
    }
    return s;
  };
  const permiso = (path, escribe) => {
    if (st.reglas === 'abiertas') return null;
    if (st.reglas === 'cerradas') return new FirebaseError('permission-denied', 'Missing or insufficient permissions.');
    if (!st.actual) return new FirebaseError('permission-denied', 'Missing or insufficient permissions.');
    if (st.reglas === 'privadas') {
      const s = segs(path);
      if (s[0] === 'usuarios' && s[1] && s[1] !== st.actual.uid) return new FirebaseError('permission-denied', 'Missing or insufficient permissions.');
      if (s[0] === 'publico' && escribe) return new FirebaseError('permission-denied', 'Missing or insufficient permissions.');
    }
    return null;
  };
  class Centinela {
    constructor(tipo, v) {
      this.tipo = tipo;
      this.v = v;
    }
  }
  const aplicar = (viejo, cambios, merge) => {
    const r = merge && viejo ? copia(viejo) : {};
    Object.keys(cambios).forEach(k => {
      const v = cambios[k];
      const partes = k.split('.');
      let o = r;
      for (let i = 0; i < partes.length - 1; i++) {
        if (typeof o[partes[i]] !== 'object' || !o[partes[i]]) o[partes[i]] = {};
        o = o[partes[i]];
      }
      const ult = partes[partes.length - 1];
      if (v instanceof Centinela) {
        if (v.tipo === 'ts') o[ult] = new Timestamp(st.reloj);
        else if (v.tipo === 'inc') o[ult] = (typeof o[ult] === 'number' ? o[ult] : 0) + v.v;
        else if (v.tipo === 'union') o[ult] = (Array.isArray(o[ult]) ? o[ult] : []).concat(v.v.filter(x => !(o[ult] || []).some(y => JSON.stringify(y) === JSON.stringify(x))));
        else if (v.tipo === 'remove') o[ult] = (Array.isArray(o[ult]) ? o[ult] : []).filter(y => !v.v.some(x => JSON.stringify(x) === JSON.stringify(y)));
        else if (v.tipo === 'del') delete o[ult];
      } else if (v !== undefined) o[ult] = v && typeof v === 'object' && !(v instanceof Timestamp) && !Array.isArray(v) && merge ? aplicar(o[ult], v, true) : copia(v);
      else throw new FirebaseError('invalid-argument', 'Function setDoc() called with invalid data. Unsupported field value: undefined (found in field ' + k + ')');
    });
    return r;
  };
  const snapDoc = path => {
    const d = st.docs.get(path);
    return { id: segs(path).pop(), ref: refDoc(path), exists: () => d !== undefined, data: () => (d === undefined ? undefined : copia(d)), get: k => (d ? d[k] : undefined) };
  };
  const avisarDocs = () => {
    st.oyDocs.slice().forEach(o => setTimeout(() => {
      const nuevo = o.q.type === 'document' ? JSON.stringify(st.docs.get(o.q.path)) : JSON.stringify(consulta(o.q).map(s => [s.id, s.data()]));
      if (nuevo !== o.ultimo) {
        o.ultimo = nuevo;
        o.cb(o.q.type === 'document' ? snapDoc(o.q.path) : snapQ(o.q));
      }
    }, 1));
  };
  const escribir = (path, f) => {
    const e = permiso(path, true);
    if (e) return falla(e);
    try {
      f();
    } catch (x) {
      return falla(x);
    }
    avisarDocs();
    return tarde();
  };
  const val = (o, campo) => campo.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
  const consulta = q => {
    const col = q.type === 'query' ? q.col : q;
    const pre = col.path + '/';
    let r = [];
    st.docs.forEach((d, p) => {
      if (p.startsWith(pre) && p.slice(pre.length).indexOf('/') < 0) r.push(snapDoc(p));
    });
    if (q.type === 'query') {
      q.c.forEach(c => {
        if (c.t === 'where') r = r.filter(s => {
          const v = val(s.data(), c.campo);
          switch (c.op) {
            case '==': return JSON.stringify(v) === JSON.stringify(c.v);
            case '!=': return v !== undefined && JSON.stringify(v) !== JSON.stringify(c.v);
            case '<': return v < c.v;
            case '<=': return v <= c.v;
            case '>': return v > c.v;
            case '>=': return v >= c.v;
            case 'array-contains': return Array.isArray(v) && v.includes(c.v);
            case 'in': return c.v.includes(v);
            case 'not-in': return !c.v.includes(v);
            case 'array-contains-any': return Array.isArray(v) && c.v.some(x => v.includes(x));
          }
          throw new FirebaseError('invalid-argument', 'Invalid query. Operator "' + c.op + '" is not valid');
        });
      });
      const ords = q.c.filter(c => c.t === 'orderBy');
      if (ords.length) {
        r = r.filter(s => ords.every(o => val(s.data(), o.campo) !== undefined));
        r.sort((a, b) => {
          for (const o of ords) {
            const x = val(a.data(), o.campo);
            const y = val(b.data(), o.campo);
            const c = x < y ? -1 : x > y ? 1 : 0;
            if (c) return o.dir === 'desc' ? -c : c;
          }
          return 0;
        });
      }
      const lim = q.c.find(c => c.t === 'limit');
      if (lim) r = r.slice(0, lim.n);
    }
    return r;
  };
  const snapQ = q => {
    const docs = consulta(q);
    return { docs, size: docs.length, empty: !docs.length, forEach: f => docs.forEach(f) };
  };
  const pathDe = (base, resto) => {
    const b = base && base.path !== undefined ? base.path : '';
    return segs([b].concat(resto).join('/')).join('/');
  };
  const FS = {
    getFirestore: () => db,
    initializeFirestore: () => db,
    persistentLocalCache: () => ({}),
    persistentMultipleTabManager: () => ({}),
    collection: (base, ...resto) => {
      const p = pathDe(base, resto);
      if (segs(p).length % 2 !== 1) throw new FirebaseError('invalid-argument', 'Invalid collection reference. Collection references must have an odd number of segments, but ' + p + ' has ' + segs(p).length + '.');
      return refCol(p);
    },
    doc: (base, ...resto) => {
      let p = pathDe(base, resto);
      if (base && base.type === 'collection' && !resto.length) p = p + '/' + nuevoId();
      if (segs(p).length % 2 !== 0) throw new FirebaseError('invalid-argument', 'Invalid document reference. Document references must have an even number of segments, but ' + p + ' has ' + segs(p).length + '.');
      return refDoc(p);
    },
    setDoc: (ref, data, op) => escribir(ref.path, () => {
      st.docs.set(ref.path, aplicar(st.docs.get(ref.path), data, op && op.merge));
      log('🔥 Guardado en ' + ref.path);
    }),
    addDoc: (col, data) => {
      const ref = refDoc(col.path + '/' + nuevoId());
      return FS.setDoc(ref, data).then(() => ref);
    },
    updateDoc: (ref, data) => escribir(ref.path, () => {
      if (!st.docs.has(ref.path)) throw new FirebaseError('not-found', 'No document to update: ' + ref.path);
      st.docs.set(ref.path, aplicar(st.docs.get(ref.path), data, true));
      log('🔥 Actualizado ' + ref.path);
    }),
    deleteDoc: ref => escribir(ref.path, () => {
      st.docs.delete(ref.path);
      log('🔥 Borrado ' + ref.path);
    }),
    getDoc: ref => {
      const e = permiso(ref.path, false);
      if (e) return falla(e);
      return tarde(snapDoc(ref.path));
    },
    getDocs: q => {
      const col = q.type === 'query' ? q.col : q;
      const e = permiso(col.path, false);
      if (e) return falla(e);
      return tarde(snapQ(q));
    },
    query: (col, ...c) => ({ type: 'query', col, c }),
    where: (campo, op, v) => ({ t: 'where', campo, op, v }),
    orderBy: (campo, dir) => ({ t: 'orderBy', campo, dir: dir || 'asc' }),
    limit: n => ({ t: 'limit', n }),
    onSnapshot: (q, cb) => {
      const o = { q, cb, ultimo: q.type === 'document' ? JSON.stringify(st.docs.get(q.path)) : JSON.stringify(consulta(q).map(s => [s.id, s.data()])) };
      const ini = q.type === 'document' ? snapDoc(q.path) : snapQ(q);
      st.oyDocs.push(o);
      setTimeout(() => cb(ini), 1);
      return () => {
        st.oyDocs = st.oyDocs.filter(x => x !== o);
      };
    },
    serverTimestamp: () => new Centinela('ts'),
    increment: n => new Centinela('inc', n),
    arrayUnion: (...v) => new Centinela('union', v),
    arrayRemove: (...v) => new Centinela('remove', v),
    deleteField: () => new Centinela('del'),
    Timestamp: { now: () => new Timestamp(st.reloj), fromDate: d => new Timestamp(d.getTime()) }
  };
  const almacen = { __storage: true };
  const sref = (base, p) => {
    const path = segs((base && base.fullPath ? base.fullPath + '/' : '') + (p || '')).join('/');
    return { fullPath: path, name: segs(path).pop() || '', storage: almacen };
  };
  const STO = {
    getStorage: () => almacen,
    ref: (base, p) => sref(base && base.__storage ? null : base, p),
    uploadString: (r, s) => {
      if (!st.actual && st.reglas !== 'abiertas') return falla(new FirebaseError('storage/unauthorized', 'Firebase Storage: User does not have permission to access \'' + r.fullPath + '\'. (storage/unauthorized)'));
      st.storage.set(r.fullPath, String(s));
      log('📦 Subido ' + r.fullPath);
      return tarde({ ref: r, metadata: { fullPath: r.fullPath, size: String(s).length } });
    },
    uploadBytes: (r, b) => STO.uploadString(r, typeof b === 'string' ? b : '[' + ((b && (b.size || b.length || b.byteLength)) || 0) + ' bytes]'),
    getDownloadURL: r => {
      if (!st.storage.has(r.fullPath)) return falla(new FirebaseError('storage/object-not-found', 'Firebase Storage: Object \'' + r.fullPath + '\' does not exist. (storage/object-not-found)'));
      return tarde('https://firebasestorage.googleapis.com/v0/b/mi-app.appspot.com/o/' + encodeURIComponent(r.fullPath) + '?alt=media');
    },
    deleteObject: r => {
      if (!st.storage.has(r.fullPath)) return falla(new FirebaseError('storage/object-not-found'));
      st.storage.delete(r.fullPath);
      log('📦 Borrado ' + r.fullPath);
      return tarde();
    },
    listAll: r => {
      const pre = r.fullPath ? r.fullPath + '/' : '';
      const items = [];
      const prefijos = new Set();
      st.storage.forEach((v, k) => {
        if (!k.startsWith(pre)) return;
        const resto = k.slice(pre.length);
        if (resto.indexOf('/') < 0) items.push(sref(null, k));
        else prefijos.add(pre + resto.split('/')[0]);
      });
      return tarde({ items, prefixes: Array.from(prefijos).map(p => sref(null, p)) });
    }
  };
  const rtdb = { __rtdb: true };
  const rref = (p) => {
    const path = segs(p || '').join('/');
    return { path, key: segs(path).pop() || null, __rref: true };
  };
  const rget = path => segs(path).reduce((o, k) => (o == null ? undefined : o[k]), st.rt);
  const rset = (path, v) => {
    const s = segs(path);
    if (!s.length) {
      st.rt = v === null ? {} : copia(v);
      return;
    }
    let o = st.rt;
    for (let i = 0; i < s.length - 1; i++) {
      if (typeof o[s[i]] !== 'object' || o[s[i]] === null) o[s[i]] = {};
      o = o[s[i]];
    }
    if (v === null || v === undefined) delete o[s[s.length - 1]];
    else o[s[s.length - 1]] = copia(v);
  };
  const rsnap = path => {
    const v = rget(path);
    return { key: segs(path).pop() || null, val: () => (v === undefined ? null : copia(v)), exists: () => v !== undefined, forEach: f => Object.keys(v || {}).forEach(k => f(rsnap(path + '/' + k))) };
  };
  const avisarRt = () => st.oyRt.slice().forEach(o => setTimeout(() => {
    const n = JSON.stringify(rget(o.path));
    if (n !== o.ultimo) {
      o.ultimo = n;
      o.cb(rsnap(o.path));
    }
  }, 1));
  const RTDB = {
    getDatabase: () => rtdb,
    ref: (d, p) => rref(p),
    child: (r, p) => rref(r.path + '/' + p),
    set: (r, v) => {
      rset(r.path, v);
      log('⚡ ' + (r.path || '/') + ' = ' + JSON.stringify(v));
      avisarRt();
      return tarde();
    },
    update: (r, v) => {
      Object.keys(v).forEach(k => rset(r.path + '/' + k, v[k]));
      avisarRt();
      return tarde();
    },
    remove: r => {
      rset(r.path, null);
      avisarRt();
      return tarde();
    },
    push: (r, v) => {
      const n = rref(r.path + '/-N' + nuevoId().slice(0, 8));
      if (v !== undefined) {
        rset(n.path, v);
        avisarRt();
      }
      return Object.assign(tarde(n), n);
    },
    get: r => tarde(rsnap(r.path)),
    onValue: (r, cb) => {
      const o = { path: r.path, cb, ultimo: JSON.stringify(rget(r.path)) };
      st.oyRt.push(o);
      const ini = rsnap(r.path);
      const v0 = ini.val();
      setTimeout(() => cb({ key: ini.key, val: () => v0, exists: () => v0 !== null, forEach: ini.forEach }), 1);
      return () => {
        st.oyRt = st.oyRt.filter(x => x !== o);
      };
    },
    increment: n => ({ __inc: n })
  };
  const APP = {
    initializeApp: (config, nombre) => {
      if (!config || !config.apiKey || !config.projectId) throw new FirebaseError('app/invalid-app-argument', 'Firebase: falta apiKey o projectId en la configuración.');
      st.iniciado = true;
      return { name: nombre || '[DEFAULT]', options: config };
    },
    getApp: () => ({ name: '[DEFAULT]', options: {} }),
    getApps: () => (st.iniciado ? [{ name: '[DEFAULT]' }] : [])
  };
  const ANA = {
    getAnalytics: () => ({ __analytics: true }),
    logEvent: (a, n, p) => log('📊 Evento: ' + n + (p ? ' ' + JSON.stringify(p) : ''))
  };
  const MODS = { app: APP, auth: AUTH, firestore: FS, storage: STO, database: RTDB, analytics: ANA };
  F.modulo = spec => {
    let m = /firebase-(app|auth|firestore|storage|database|analytics)\.js/.exec(spec) || /^(?:@firebase|firebase)\/(app|auth|firestore|storage|database|analytics)(?:\/lite)?$/.exec(spec);
    if (!m) return null;
    if (!st) F.reset({});
    return MODS[m[1]];
  };
  F.doc = p => (st.docs.has(p) ? JSON.parse(JSON.stringify(st.docs.get(p))) : null);
  F.docs = pre => {
    const r = {};
    st.docs.forEach((d, p) => {
      if (p.startsWith(pre + '/') && p.slice(pre.length + 1).indexOf('/') < 0) r[p.slice(pre.length + 1)] = JSON.parse(JSON.stringify(d));
    });
    return r;
  };
  F.usuarios = () => st.usuarios.map(u => ({ uid: u.uid, email: u.email, nombre: u.displayName, providers: u.providers.slice() }));
  F.actual = () => (st.actual ? { uid: st.actual.uid, email: st.actual.email, nombre: st.actual.displayName } : null);
  F.archivo = p => (st.storage.has(p) ? st.storage.get(p) : null);
  F.rt = p => {
    const v = rget(p || '');
    return v === undefined ? null : JSON.parse(JSON.stringify(v));
  };
  F.iniciado = () => !!(st && st.iniciado);
  F.FirebaseError = FirebaseError;
  return F;
})();
if (typeof self !== 'undefined') self.__FB = __FB;
