(() => {
  const V = 'https://www.gstatic.com/firebasejs/13.4.0/';
  const CONFIG = {
    apiKey: 'AIzaSyDHL5m6Dv_fM5070ctQJDaoxaKUkvPDQV0',
    authDomain: 'cobalto-55d11.firebaseapp.com',
    projectId: 'cobalto-55d11',
    storageBucket: 'cobalto-55d11.firebasestorage.app',
    messagingSenderId: '607999173911',
    appId: '1:607999173911:web:cf3c91258ea94c211e4352'
  };
  const avisar = (tipo, detalle) => window.dispatchEvent(new CustomEvent(tipo, { detail: detalle }));
  const Nube = { disponible: false, listo: false, usuario: null, error: null };
  window.Nube = Nube;
  const resumen = u => (u ? {
    uid: u.uid,
    correo: u.email || '',
    nombre: u.displayName || '',
    foto: u.photoURL || '',
    proveedor: ((u.providerData || [])[0] || {}).providerId || 'password',
    proveedores: (u.providerData || []).map(x => x.providerId)
  } : null);
  Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-auth.js'), import(V + 'firebase-firestore.js')]).then(([fa, au, fs]) => {
    const app = fa.initializeApp(CONFIG);
    const auth = au.getAuth(app);
    auth.languageCode = 'es';
    let db;
    try {
      db = fs.initializeFirestore(app, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) });
    } catch (e) {
      db = fs.getFirestore(app);
    }
    const google = () => {
      const p = new au.GoogleAuthProvider();
      p.setCustomParameters({ prompt: 'select_account' });
      return p;
    };
    let pendiente = null;
    const guardarPendiente = e => {
      const cred = au.GoogleAuthProvider.credentialFromError(e);
      const correo = (e.customData && e.customData.email) || '';
      if (!cred) return null;
      pendiente = { cred, correo };
      return pendiente;
    };
    Object.assign(Nube, {
      disponible: true,
      get pendiente() { return pendiente ? { correo: pendiente.correo } : null; },
      cancelarVinculo() { pendiente = null; },
      async entrarGoogle() {
        try {
          return await au.signInWithPopup(auth, google());
        } catch (e) {
          if (e && e.code === 'auth/account-exists-with-different-credential' && guardarPendiente(e)) {
            const er = new Error('vincular');
            er.code = 'cobalto/vincular';
            er.correo = pendiente.correo;
            throw er;
          }
          if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) return au.signInWithRedirect(auth, google());
          throw e;
        }
      },
      entrarCorreo: (correo, clave) => au.signInWithEmailAndPassword(auth, correo, clave),
      async entrarYVincular(correo, clave) {
        const r = await au.signInWithEmailAndPassword(auth, correo, clave);
        if (pendiente) {
          const c = pendiente.cred;
          pendiente = null;
          try { await au.linkWithCredential(r.user, c); } catch (e) {
            if (!e || e.code !== 'auth/provider-already-linked') throw e;
          }
          Nube.usuario = resumen(auth.currentUser);
          avisar('cobalto:cuenta', Nube.usuario);
        }
        return r;
      },
      async vincularGoogle() {
        const u = auth.currentUser;
        if (!u) throw new Error('sin sesión');
        let r;
        try {
          r = await au.linkWithPopup(u, google());
        } catch (e) {
          if (e && e.code === 'auth/popup-blocked') return au.linkWithRedirect(u, google());
          throw e;
        }
        try { await au.reload(auth.currentUser); } catch (e) {}
        Nube.usuario = resumen(auth.currentUser);
        avisar('cobalto:cuenta', Nube.usuario);
        return r;
      },
      async crearCuenta(correo, clave, nombre) {
        const r = await au.createUserWithEmailAndPassword(auth, correo, clave);
        if (nombre) {
          try { await au.updateProfile(r.user, { displayName: nombre }); } catch (e) {}
        }
        return r;
      },
      recuperar: correo => au.sendPasswordResetEmail(auth, correo),
      salir: () => au.signOut(auth),
      async leer(uid) {
        const s = await fs.getDoc(fs.doc(db, 'usuarios', uid));
        return s.exists() ? s.data() : null;
      },
      escribir: (uid, datos) => fs.setDoc(fs.doc(db, 'usuarios', uid), Object.assign({}, datos, { actualizado: fs.serverTimestamp() }), { merge: true }),
      borrarCuenta: async () => {
        const u = auth.currentUser;
        if (!u) return;
        try { await fs.deleteDoc(fs.doc(db, 'usuarios', u.uid)); } catch (e) {}
        await au.deleteUser(u);
      }
    });
    au.getRedirectResult(auth).catch(e => avisar('cobalto:cuenta-error', e));
    au.onAuthStateChanged(auth, u => {
      Nube.usuario = resumen(u);
      Nube.listo = true;
      avisar('cobalto:cuenta', Nube.usuario);
    });
    avisar('cobalto:nube', Nube);
  }).catch(e => {
    Nube.error = String((e && e.message) || e);
    Nube.listo = true;
    avisar('cobalto:nube', Nube);
  });
})();
