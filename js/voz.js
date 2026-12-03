const Voz = (() => {
  const CLAVE = 'cobalto:voz';
  const S = { idx: null, pidx: null, audio: null, ctx: null, an: null, datos: null, raf: 0, tk: 0, habla: false, pulso: 0, oyentes: new Set(), urls: new Map(), avisado: '', modo: '' };
  const soporta = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

  function conf() {
    try { return JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (e) { return {}; }
  }

  function guardarConf(c) {
    try { localStorage.setItem(CLAVE, JSON.stringify(c || {})); } catch (e) {}
  }

  function ajustes() {
    return (typeof App !== 'undefined' && App.st && App.st.ajustes) || {};
  }

  function avisar() {
    S.oyentes.forEach(f => {
      try { f(S.habla); } catch (e) {}
    });
  }

  function vocesNavegador() {
    if (!soporta()) return [];
    return speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang));
  }

  function elegirVoz() {
    const vs = vocesNavegador();
    const c = conf();
    if (c.nav) {
      const v = vs.find(x => x.voiceURI === c.nav);
      if (v) return v;
    }
    const nota = v => (/es[-_]MX/i.test(v.lang) ? 40 : /es[-_](US|419)/i.test(v.lang) ? 32 : /es[-_]ES/i.test(v.lang) ? 12 : 22) + (/natural|online|neural|google|premium|enhanced|paulina|dalia|jorge/i.test(v.name) ? 15 : 0) + (v.localService ? 0 : 3);
    return vs.slice().sort((a, b) => nota(b) - nota(a))[0] || null;
  }

  function indice() {
    if (S.idx) return Promise.resolve(S.idx);
    if (!S.pidx) {
      S.pidx = fetch('voces/indice.json', { cache: 'no-cache' })
        .then(r => (r.ok ? r.json() : {}))
        .catch(() => ({}))
        .then(d => (S.idx = d && d.archivos ? d : { archivos: {} }));
    }
    return S.pidx;
  }

  function ponerBoca(v) {
    try { if (typeof Axo3D !== 'undefined') Axo3D.voz = v; } catch (e) {}
  }

  function bucleBoca() {
    S.raf = 0;
    if (!S.habla) {
      ponerBoca(0);
      return;
    }
    let v = 0;
    const t = performance.now() / 1000;
    if (S.an && S.audio && !S.audio.paused) {
      S.an.getByteTimeDomainData(S.datos);
      let s = 0;
      for (let i = 0; i < S.datos.length; i++) {
        const x = (S.datos[i] - 128) / 128;
        s += x * x;
      }
      v = Math.min(1, Math.sqrt(s / S.datos.length) * 5);
    } else {
      S.pulso *= 0.86;
      v = Math.max(S.pulso, 0.2 + Math.abs(Math.sin(t * 15)) * 0.45);
    }
    ponerBoca(v);
    S.raf = requestAnimationFrame(bucleBoca);
  }

  function empezar() {
    S.habla = true;
    avisar();
    if (!S.raf) S.raf = requestAnimationFrame(bucleBoca);
  }

  function fin() {
    S.habla = false;
    ponerBoca(0);
    avisar();
  }

  function conectar(au) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!S.ctx) S.ctx = new AC();
      if (S.ctx.state !== 'running') S.ctx.resume();
      if (S.ctx.state !== 'running') return;
      if (!S.an) {
        S.an = S.ctx.createAnalyser();
        S.an.fftSize = 512;
        S.datos = new Uint8Array(S.an.fftSize);
        S.an.connect(S.ctx.destination);
      }
      S.ctx.createMediaElementSource(au).connect(S.an);
    } catch (e) {}
  }

  function reproducir(url, tk) {
    return new Promise(res => {
      const au = new Audio();
      au.preload = 'auto';
      au.crossOrigin = 'anonymous';
      au.src = url;
      try { au.playbackRate = Math.max(0.7, Math.min(1.4, ajustes().vozVel || 1)); } catch (e) {}
      S.audio = au;
      conectar(au);
      au.onended = () => { if (S.audio === au) fin(); };
      au.onerror = () => {
        if (S.audio === au) S.audio = null;
        res(false);
      };
      const p = au.play();
      const ok = () => {
        if (tk !== S.tk) {
          au.pause();
          return res(true);
        }
        S.modo = 'audio';
        empezar();
        res(true);
      };
      if (p && p.then) p.then(ok, () => res(false));
      else ok();
    });
  }

  function navegador(txt, tk) {
    if (!soporta()) return false;
    const a = ajustes();
    const u = new SpeechSynthesisUtterance(txt);
    const v = elegirVoz();
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    } else u.lang = 'es-MX';
    u.rate = Math.max(0.7, Math.min(1.4, a.vozVel || 1));
    u.pitch = 1.08;
    u.onstart = () => {
      if (tk !== S.tk) return;
      S.modo = 'navegador';
      empezar();
    };
    u.onboundary = () => { S.pulso = 1; };
    u.onend = u.onerror = () => { if (tk === S.tk) fin(); };
    setTimeout(() => {
      if (tk === S.tk) speechSynthesis.speak(u);
    }, 60);
    return true;
  }

  async function errorEleven(r) {
    let d = '';
    try {
      const j = await r.json();
      d = JSON.stringify(j.detail || j);
    } catch (e) {}
    if (r.status === 401) return /permission|missing/i.test(d) ? 'ElevenLabs: tu clave no tiene permiso de texto a voz.' : 'ElevenLabs: tu clave no es válida.';
    if (r.status === 402 || /quota|credit/i.test(d)) return 'ElevenLabs: se acabaron tus créditos de este mes.';
    if (r.status === 403 || /free|library|paid/i.test(d)) return 'ElevenLabs: esa voz no se puede usar con el plan gratis. Elige una voz predeterminada.';
    if (r.status === 429) return 'ElevenLabs: demasiadas solicitudes. Espera un momento.';
    return 'ElevenLabs no respondió (' + r.status + ').';
  }

  async function eleven(txt, c, h) {
    const modelo = c.modelo || 'eleven_flash_v2_5';
    const clave = 'https://cobalto.voz/' + encodeURIComponent(c.voz) + '/' + modelo + '/' + h;
    if (S.urls.has(clave)) return S.urls.get(clave);
    let blob = null;
    try {
      const cache = await caches.open('cobalto-voces');
      const r = await cache.match(clave);
      if (r) blob = await r.blob();
    } catch (e) {}
    if (!blob) {
      const cuerpo = { text: txt, model_id: modelo, voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.1, use_speaker_boost: true } };
      if (/flash_v2_5|turbo_v2_5/.test(modelo)) cuerpo.language_code = 'es';
      const r = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + encodeURIComponent(c.voz) + '?output_format=mp3_44100_64', {
        method: 'POST',
        headers: { 'xi-api-key': c.clave, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify(cuerpo)
      });
      if (!r.ok) throw new Error(await errorEleven(r));
      blob = await r.blob();
      try {
        const cache = await caches.open('cobalto-voces');
        await cache.put(clave, new Response(blob, { headers: { 'Content-Type': 'audio/mpeg' } }));
      } catch (e) {}
    }
    const url = URL.createObjectURL(blob);
    S.urls.set(clave, url);
    return url;
  }

  async function vocesEleven(clave) {
    const r = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': clave } });
    if (!r.ok) throw new Error(await errorEleven(r));
    const j = await r.json();
    const nota = v => (v.labels && /es/.test(v.labels.language || '') ? 20 : 0) + (/latin|mexic|spanish|español/i.test(JSON.stringify(v.labels || {}) + v.name) ? 10 : 0) + (v.category === 'premade' ? 5 : 0);
    return (j.voices || []).map(v => ({ id: v.voice_id, nombre: v.name, cat: v.category, labels: v.labels || {}, nota: nota(v) })).sort((a, b) => b.nota - a.nota);
  }

  function detener() {
    S.tk++;
    if (S.audio) {
      try { S.audio.pause(); } catch (e) {}
      S.audio = null;
    }
    if (soporta()) {
      try { speechSynthesis.cancel(); } catch (e) {}
    }
    if (S.habla) fin();
  }

  async function decir(txt, op) {
    op = op || {};
    detener();
    const a = ajustes();
    if (a.voz === false && !op.forzar) return false;
    const limpio = VozTexto.hablado(txt);
    if (!limpio) return false;
    const tk = S.tk;
    const h = VozTexto.hash(limpio);
    const idx = await indice();
    if (tk !== S.tk) return false;
    if (idx.archivos[h] && (await reproducir('voces/' + idx.archivos[h], tk))) return true;
    if (tk !== S.tk) return false;
    const c = conf();
    if (a.vozProv === 'elevenlabs' && c.clave && c.voz) {
      try {
        const url = await eleven(limpio, c, h);
        if (tk !== S.tk) return false;
        if (await reproducir(url, tk)) return true;
      } catch (e) {
        if (S.avisado !== e.message) {
          S.avisado = e.message;
          if (typeof toast === 'function') toast(e.message + ' Uso la voz del navegador.', 'info', 4200);
        }
      }
    }
    if (tk !== S.tk) return false;
    return navegador(limpio, tk);
  }

  if (soporta()) {
    try {
      speechSynthesis.getVoices();
      speechSynthesis.addEventListener('voiceschanged', () => avisar());
    } catch (e) {}
  }

  return {
    decir,
    detener,
    conf,
    guardarConf,
    vocesNavegador,
    vocesEleven,
    indice,
    alCambiar(f) {
      S.oyentes.add(f);
      return () => S.oyentes.delete(f);
    },
    get hablando() { return S.habla; },
    get soporta() { return soporta(); }
  };
})();
