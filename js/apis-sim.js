function simuladorApis(W) {
  if (W.__simApis) return;
  W.__simApis = true;
  const N = W.navigator;
  const D = W.document;
  const sim = (W.__sim = { registros: [] });
  const anota = (k, v) => {
    sim[k] = v;
    sim.registros.push(k);
  };
  const luego = (f, ms) => W.setTimeout(f, ms == null ? 30 : ms);
  const ok = v => Promise.resolve(v);
  const fijar = (o, k, v) => {
    try {
      Object.defineProperty(o, k, { value: v, configurable: true, writable: true });
    } catch (e) {
      try { o[k] = v; } catch (x) {}
    }
  };
  const siFalta = (o, k, v) => { if (!(k in o)) fijar(o, k, v); };
  const texto = s => new TextEncoder().encode(s);
  const emisor = o => {
    const oy = {};
    o.addEventListener = (t, f) => { (oy[t] = oy[t] || []).push(f); };
    o.removeEventListener = (t, f) => { oy[t] = (oy[t] || []).filter(x => x !== f); };
    o.dispatchEvent = ev => {
      (oy[ev.type] || []).forEach(f => f.call(o, ev));
      const h = o['on' + ev.type];
      if (typeof h === 'function') h.call(o, ev);
      return true;
    };
    return o;
  };
  const evento = (tipo, extra) => {
    const ev = new Event(tipo);
    Object.keys(extra || {}).forEach(k => Object.defineProperty(ev, k, { value: extra[k], configurable: true }));
    return ev;
  };
  ['table', 'count', 'timeEnd', 'group', 'dir'].forEach(k => {
    const o = W.console[k];
    const cuentas = {};
    const inicio = {};
    if (k === 'timeEnd') {
      const t = W.console.time;
      W.console.time = n => { inicio[n || 'default'] = W.performance.now(); if (t) t.call(W.console, n); };
    }
    W.console[k] = function (a, b) {
      if (k === 'table') W.console.log(Array.isArray(a) ? a.map(x => JSON.stringify(x)).join('\n') : JSON.stringify(a));
      else if (k === 'count') { const n = a || 'default'; cuentas[n] = (cuentas[n] || 0) + 1; W.console.log(n + ': ' + cuentas[n]); }
      else if (k === 'timeEnd') W.console.log((a || 'default') + ': ' + (W.performance.now() - (inicio[a || 'default'] || 0)).toFixed(2) + ' ms');
      else if (k === 'group') W.console.log('▸ ' + (a == null ? '' : a));
      else W.console.log(a);
      if (o && k !== 'table' && k !== 'count' && k !== 'timeEnd' && k !== 'group') return o.call(W.console, a, b);
    };
  });
  fijar(N, 'bluetooth', {
    getAvailability: () => ok(true),
    requestDevice(op) {
      anota('bluetooth', op || {});
      const car = emisor({ uuid: 'battery_level', value: null, readValue() { const d = new DataView(new ArrayBuffer(1)); d.setUint8(0, 87); this.value = d; return ok(d); }, writeValue(v) { anota('bluetoothEscrito', v); return ok(); }, startNotifications() { luego(() => { const d = new DataView(new ArrayBuffer(1)); d.setUint8(0, 86); this.value = d; this.dispatchEvent(evento('characteristicvaluechanged', { target: this })); }); return ok(this); } });
      const servicio = { uuid: 'battery_service', getCharacteristic: () => ok(car) };
      const servidor = { connected: true, getPrimaryService: () => ok(servicio), disconnect() { this.connected = false; } };
      return ok(emisor({ id: 'axo-01', name: 'Pulsera Axo', gatt: { connect: () => ok(servidor), connected: false } }));
    }
  });
  fijar(N, 'usb', {
    getDevices: () => ok([]),
    requestDevice(op) {
      anota('usb', op || {});
      return ok({ productName: 'Arduino Axo', manufacturerName: 'Cobalto', vendorId: 0x2341, productId: 0x0043, opened: false, open() { this.opened = true; return ok(); }, close() { this.opened = false; return ok(); }, selectConfiguration: () => ok(), claimInterface: () => ok(), transferOut(ep, datos) { anota('usbEnviado', datos); return ok({ status: 'ok', bytesWritten: datos.byteLength || datos.length || 0 }); }, transferIn: () => ok({ status: 'ok', data: new DataView(texto('LISTO').buffer) }) });
    }
  });
  fijar(N, 'serial', {
    getPorts: () => ok([]),
    requestPort(op) {
      anota('serial', op || {});
      const escrito = [];
      return ok({
        getInfo: () => ({ usbVendorId: 0x2341, usbProductId: 0x0043 }),
        open(o) { anota('serialAbierto', o); return ok(); },
        close: () => ok(),
        writable: new WritableStream({ write(c) { escrito.push(typeof c === 'string' ? c : new TextDecoder().decode(c)); anota('serialEscrito', escrito.join('')); } }),
        readable: new ReadableStream({ start(c) { c.enqueue(texto('Hola desde la placa\n')); c.close(); } })
      });
    }
  });
  fijar(N, 'hid', {
    getDevices: () => ok([]),
    requestDevice(op) {
      anota('hid', op || {});
      const d = emisor({ productName: 'Control Axo', vendorId: 0x054c, productId: 0x09cc, opened: false, open() { this.opened = true; luego(() => this.dispatchEvent(evento('inputreport', { reportId: 1, data: new DataView(new Uint8Array([1, 128, 64]).buffer), device: this }))); return ok(); }, close: () => ok(), sendReport(id, datos) { anota('hidEnviado', { id, datos }); return ok(); } });
      return ok([d]);
    }
  });
  W.NDEFReader = class {
    constructor() { emisor(this); }
    scan() {
      anota('nfcEscaneo', true);
      luego(() => this.dispatchEvent(evento('reading', { serialNumber: '04:a2:19:b3', message: { records: [{ recordType: 'text', lang: 'es', encoding: 'utf-8', data: new DataView(texto('Hola NFC').buffer) }] } })));
      return ok();
    }
    write(m) { anota('nfcEscrito', m); return ok(); }
  };
  const sensor = (nombre, lectura) => class {
    constructor(op) {
      emisor(this);
      this.frequency = op && op.frequency;
      this.activated = false;
      this.hasReading = false;
    }
    start() {
      this.activated = true;
      anota('sensor' + nombre, true);
      luego(() => {
        Object.assign(this, lectura, { hasReading: true, timestamp: W.performance.now() });
        this.dispatchEvent(evento('activate'));
        this.dispatchEvent(evento('reading'));
      });
    }
    stop() { this.activated = false; }
  };
  W.Accelerometer = sensor('Accelerometer', { x: 0.3, y: 9.6, z: 0.8 });
  W.LinearAccelerationSensor = sensor('LinearAcceleration', { x: 0.1, y: 0.2, z: 0 });
  W.GravitySensor = sensor('Gravity', { x: 0, y: 9.81, z: 0 });
  W.Gyroscope = sensor('Gyroscope', { x: 0.02, y: -0.01, z: 1.5 });
  W.Magnetometer = sensor('Magnetometer', { x: 22.5, y: -4.1, z: 40.2 });
  W.AmbientLightSensor = sensor('AmbientLight', { illuminance: 320 });
  W.AbsoluteOrientationSensor = sensor('AbsoluteOrientation', { quaternion: [0, 0, 0.38, 0.92] });
  const agregar = W.addEventListener.bind(W);
  W.addEventListener = function (tipo, f, op) {
    agregar(tipo, f, op);
    if (tipo === 'deviceorientation') luego(() => W.dispatchEvent(evento('deviceorientation', { alpha: 90, beta: 45, gamma: -10, absolute: false })));
    if (tipo === 'devicemotion') luego(() => W.dispatchEvent(evento('devicemotion', { acceleration: { x: 0.2, y: 0.1, z: 0 }, accelerationIncludingGravity: { x: 0.2, y: 9.8, z: 0 }, rotationRate: { alpha: 0, beta: 0, gamma: 0 }, interval: 16 })));
    if (tipo === 'gamepadconnected') luego(() => W.dispatchEvent(evento('gamepadconnected', { gamepad: N.getGamepads()[0] })));
  };
  siFalta(N, 'deviceMemory', 8);
  fijar(N, 'getBattery', () => ok(emisor({ level: 0.76, charging: true, chargingTime: 1800, dischargingTime: Infinity })));
  fijar(N, 'vibrate', p => { anota('vibrar', p); return true; });
  fijar(N, 'wakeLock', { request(t) { anota('wakeLock', t || 'screen'); return ok(emisor({ type: t || 'screen', released: false, release() { this.released = true; anota('wakeLockLiberado', true); this.dispatchEvent(evento('release')); return ok(); } })); } });
  const control = { id: 'Control Axo (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: 0, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === 0, touched: i === 0, value: i === 0 ? 1 : 0 })), axes: [0.5, -0.25, 0, 0], vibrationActuator: { playEffect(t, o) { anota('vibracionControl', o); return ok('complete'); } } };
  fijar(N, 'getGamepads', () => [control, null, null, null]);
  W.IdleDetector = class {
    constructor() { emisor(this); this.userState = null; this.screenState = null; }
    static requestPermission() { return ok('granted'); }
    start(o) { anota('idle', o || {}); luego(() => { this.userState = 'idle'; this.screenState = 'locked'; this.dispatchEvent(evento('change')); }); return ok(); }
  };
  W.PressureObserver = class {
    constructor(cb) { this.cb = cb; }
    observe(fuente) { anota('presion', fuente); luego(() => this.cb([{ source: fuente, state: 'nominal', time: W.performance.now() }], this)); return ok(); }
    disconnect() {}
    static get knownSources() { return ['cpu']; }
  };
  fijar(N, 'contacts', { getProperties: () => ok(['name', 'email', 'tel']), select(p, o) { anota('contactos', { p, o }); return ok([{ name: ['Ana López'], email: ['ana@correo.mx'], tel: ['555-1010'] }, { name: ['Leo Pérez'], email: ['leo@correo.mx'], tel: ['555-2020'] }].slice(0, o && o.multiple ? 2 : 1)); } });
  W.EyeDropper = class { open() { anota('gotero', true); return ok({ sRGBHex: '#1f6feb' }); } };
  fijar(N, 'share', d => { anota('compartir', d); return ok(); });
  fijar(N, 'canShare', () => true);
  fijar(N, 'setAppBadge', n => { anota('insignia', n == null ? true : n); return ok(); });
  fijar(N, 'clearAppBadge', () => { anota('insignia', 0); return ok(); });
  const orient = emisor({ type: 'portrait-primary', angle: 0, lock(o) { anota('orientacion', o); this.type = /landscape/.test(o) ? 'landscape-primary' : 'portrait-primary'; this.angle = /landscape/.test(o) ? 90 : 0; this.dispatchEvent(evento('change')); return ok(); }, unlock() { anota('orientacion', 'libre'); } });
  try { Object.defineProperty(W.screen, 'orientation', { value: orient, configurable: true }); } catch (e) {}
  fijar(W, 'getScreenDetails', () => { const s = [{ label: 'Pantalla principal', width: 1920, height: 1080, left: 0, top: 0, isPrimary: true, isInternal: true }, { label: 'Monitor externo', width: 2560, height: 1440, left: 1920, top: 0, isPrimary: false, isInternal: false }]; return ok(emisor({ screens: s, currentScreen: s[0] })); });
  let pantallaCompleta = null;
  let punteroBloqueado = null;
  try {
    Object.defineProperty(D, 'fullscreenElement', { get: () => pantallaCompleta, configurable: true });
    Object.defineProperty(D, 'pointerLockElement', { get: () => punteroBloqueado, configurable: true });
    Object.defineProperty(D, 'fullscreenEnabled', { get: () => true, configurable: true });
  } catch (e) {}
  W.Element.prototype.requestFullscreen = function () { pantallaCompleta = this; anota('pantallaCompleta', true); luego(() => D.dispatchEvent(new Event('fullscreenchange')), 0); return ok(); };
  D.exitFullscreen = () => { pantallaCompleta = null; anota('pantallaCompleta', false); luego(() => D.dispatchEvent(new Event('fullscreenchange')), 0); return ok(); };
  W.Element.prototype.requestPointerLock = function () { punteroBloqueado = this; anota('punteroBloqueado', true); luego(() => D.dispatchEvent(new Event('pointerlockchange')), 0); return ok(); };
  D.exitPointerLock = () => { punteroBloqueado = null; luego(() => D.dispatchEvent(new Event('pointerlockchange')), 0); };
  fijar(N, 'keyboard', { getLayoutMap: () => ok(new Map([['KeyQ', 'q'], ['KeyW', 'w'], ['KeyA', 'a'], ['KeyZ', 'z'], ['Semicolon', 'ñ']])), lock(k) { anota('tecladoBloqueado', k || 'todas'); return ok(); }, unlock() {} });
  let pip = null;
  try { Object.defineProperty(D, 'pictureInPictureElement', { get: () => pip, configurable: true }); } catch (e) {}
  D.pictureInPictureEnabled = true;
  W.HTMLVideoElement.prototype.requestPictureInPicture = function () { pip = this; anota('pip', true); return ok(emisor({ width: 320, height: 180 })); };
  D.exitPictureInPicture = () => { pip = null; return ok(); };
  fijar(W, 'documentPictureInPicture', emisor({ window: null, requestWindow(o) { anota('pipDocumento', o || {}); const d = D.implementation.createHTMLDocument('Ventana flotante'); this.window = { document: d, width: (o && o.width) || 300, height: (o && o.height) || 200, close() {} }; return ok(this.window); } }));
  W.PaymentRequest = class {
    constructor(metodos, detalles, opciones) { emisor(this); this.methodData = metodos; this.details = detalles; this.options = opciones || {}; anota('pago', { metodos, detalles }); }
    canMakePayment() { return ok(true); }
    show() { return ok({ methodName: (this.methodData[0] || {}).supportedMethods || 'https://pagos.cobalto.test', details: { token: 'tok_axo_123' }, payerName: this.options.requestPayerName ? 'Ana López' : null, payerEmail: this.options.requestPayerEmail ? 'ana@correo.mx' : null, complete: r => { anota('pagoCompletado', r || 'success'); return ok(); } }); }
    abort() { return ok(); }
  };
  const credencial = (tipo, extra) => Object.assign({ id: 'cred-axo-01', type: tipo, rawId: texto('cred-axo-01').buffer }, extra || {});
  fijar(N, 'credentials', {
    create(o) { anota('credencialCreada', o); if (o && o.publicKey) return ok(credencial('public-key', { authenticatorAttachment: 'platform', response: { clientDataJSON: texto('{"type":"webauthn.create"}').buffer, attestationObject: new ArrayBuffer(8), getTransports: () => ['internal'] } })); if (o && o.password) return ok(credencial('password', { name: o.password.name, password: o.password.password })); return ok(null); },
    get(o) {
      anota('credencialPedida', o);
      if (o && o.identity) return ok({ type: 'identity', token: 'fedcm-token-axo', configURL: ((o.identity.providers || [])[0] || {}).configURL });
      if (o && o.otp) return ok({ type: 'otp', code: '482915' });
      if (o && o.publicKey) return ok(credencial('public-key', { response: { clientDataJSON: texto('{"type":"webauthn.get"}').buffer, authenticatorData: new ArrayBuffer(8), signature: new ArrayBuffer(8), userHandle: texto('ana').buffer } }));
      if (o && o.password) return ok(credencial('password', { name: 'Ana', password: '••••••' }));
      return ok(null);
    },
    store(c) { anota('credencialGuardada', c); return ok(c); },
    preventSilentAccess: () => ok()
  });
  W.PasswordCredential = class { constructor(d) { Object.assign(this, d, { type: 'password' }); } };
  if (!W.PublicKeyCredential) W.PublicKeyCredential = class {};
  W.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable = () => ok(true);
  const estados = { geolocation: 'granted', notifications: 'prompt', camera: 'prompt', microphone: 'denied', 'clipboard-read': 'granted', 'clipboard-write': 'granted' };
  fijar(N, 'permissions', { query(d) { anota('permiso', d && d.name); return ok(emisor({ name: d && d.name, state: estados[d && d.name] || 'prompt' })); } });
  const DIC = { hola: 'hello', mundo: 'world', gato: 'cat', perro: 'dog', casa: 'house', gracias: 'thank you', amigo: 'friend', 'buenos días': 'good morning', programar: 'to code', me: 'I', gusta: 'like', el: 'the', la: 'the' };
  const traducir = t => {
    let r = String(t).toLowerCase();
    Object.keys(DIC).sort((a, b) => b.length - a.length).forEach(k => { r = r.replace(new RegExp('\\b' + k + '\\b', 'g'), DIC[k]); });
    return r.charAt(0).toUpperCase() + r.slice(1);
  };
  fijar(W, 'Translator', { availability: () => ok('available'), create(o) { anota('traductor', o); return ok({ sourceLanguage: o && o.sourceLanguage, targetLanguage: o && o.targetLanguage, translate: t => ok(traducir(t)), destroy() {} }); } });
  fijar(W, 'LanguageDetector', { availability: () => ok('available'), create: () => ok({ detect: t => ok(/\b(the|and|is|hello)\b/i.test(t) ? [{ detectedLanguage: 'en', confidence: 0.97 }, { detectedLanguage: 'es', confidence: 0.02 }] : [{ detectedLanguage: 'es', confidence: 0.96 }, { detectedLanguage: 'pt', confidence: 0.03 }]) }) });
  fijar(W, 'Summarizer', { availability: () => ok('available'), create(o) { anota('resumidor', o || {}); return ok({ summarize: t => ok('• ' + String(t).split(/(?<=[.!?])\s+/)[0]), destroy() {} }); } });
  fijar(W, 'LanguageModel', { availability: () => ok('available'), params: () => ok({ defaultTopK: 3, maxTopK: 8, defaultTemperature: 1 }), create(o) { anota('modelo', o || {}); return ok({ prompt: t => ok('Respuesta de práctica a: "' + t + '"'), promptStreaming: t => new ReadableStream({ start(c) { ['Respuesta ', 'por ', 'partes']. forEach(x => c.enqueue(x)); c.close(); } }), destroy() {} }); } });
  D.browsingTopics = () => { anota('temas', true); return ok([{ topic: 186, version: 'chrome.2:1:2', taxonomyVersion: '2', modelVersion: '1', configVersion: 'chrome.2' }]); };
  D.hasPrivateToken = () => ok(false);
  if (!W.SpeechSynthesisUtterance) W.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.lang = ''; this.rate = 1; this.pitch = 1; } };
  fijar(W, 'speechSynthesis', { speaking: false, getVoices: () => [{ name: 'Voz de práctica', lang: 'es-MX', default: true }], speak(u) { anota('hablar', u.text); luego(() => { if (typeof u.onend === 'function') u.onend(evento('end')); }); }, cancel() {}, pause() {}, resume() {} });
  W.SpeechRecognition = W.webkitSpeechRecognition = class {
    constructor() { emisor(this); this.lang = 'es-MX'; this.interimResults = false; }
    start() { anota('escuchar', this.lang); luego(() => this.dispatchEvent(evento('result', { resultIndex: 0, results: [[{ transcript: 'hola axo', confidence: 0.92 }]] }))); luego(() => this.dispatchEvent(evento('end')), 60); }
    stop() {}
    abort() {}
  };
  fijar(N, 'requestMIDIAccess', o => {
    anota('midi', o || {});
    const entrada = emisor({ id: 'in-1', name: 'Teclado Axo', manufacturer: 'Cobalto', type: 'input', state: 'connected' });
    const salida = { id: 'out-1', name: 'Sintetizador Axo', type: 'output', state: 'connected', send(d) { anota('midiEnviado', Array.from(d)); } };
    luego(() => entrada.dispatchEvent(evento('midimessage', { data: new Uint8Array([144, 60, 100]), timeStamp: 0 })), 60);
    return ok(emisor({ inputs: new Map([['in-1', entrada]]), outputs: new Map([['out-1', salida]]), sysexEnabled: false }));
  });
  if (!W.MediaMetadata) W.MediaMetadata = class { constructor(d) { Object.assign(this, d); } };
  const acciones = {};
  fijar(N, 'mediaSession', { metadata: null, playbackState: 'none', setActionHandler(a, f) { acciones[a] = f; anota('accionesMedia', Object.keys(acciones)); }, setPositionState(p) { anota('posicionMedia', p); } });
  fijar(N, 'mediaCapabilities', { decodingInfo: c => ok({ supported: true, smooth: true, powerEfficient: !!(c && c.video && /vp9|av01/i.test(c.video.contentType || '')) }), encodingInfo: () => ok({ supported: true, smooth: true, powerEfficient: true }) });
  fijar(N, 'getAutoplayPolicy', () => 'allowed-muted');
  W.ImageCapture = class {
    constructor(track) { this.track = track; }
    takePhoto() { anota('foto', true); return ok(new Blob([new Uint8Array([255, 216, 255])], { type: 'image/jpeg' })); }
    grabFrame() { const c = D.createElement('canvas'); c.width = 320; c.height = 240; return W.createImageBitmap(c); }
    getPhotoCapabilities() { return ok({ imageWidth: { min: 640, max: 4032 }, fillLightMode: ['auto', 'flash'] }); }
  };
  W.PresentationRequest = class {
    constructor(urls) { this.urls = [].concat(urls); }
    start() { anota('presentacion', this.urls); return ok(emisor({ id: 'pres-1', state: 'connected', url: this.urls[0], send(m) { anota('presentacionEnviado', m); }, close() { this.state = 'closed'; }, terminate() { this.state = 'terminated'; } })); }
    getAvailability() { return ok(emisor({ value: true })); }
  };
  try {
    Object.defineProperty(W.HTMLMediaElement.prototype, 'remote', { configurable: true, get() { if (!this.__remoto) this.__remoto = emisor({ state: 'disconnected', watchAvailability: cb => { luego(() => cb(true)); return ok(1); }, cancelWatchAvailability: () => ok(), prompt: () => { anota('remoto', true); this.__remoto.state = 'connected'; return ok(); } }); return this.__remoto; } });
  } catch (e) {}
  fijar(N, 'connection', emisor({ effectiveType: '4g', downlink: 10, rtt: 50, saveData: false, type: 'wifi' }));
  fijar(N, 'sendBeacon', (url, datos) => { anota('beacon', { url, datos: typeof datos === 'string' ? datos : '[datos]' }); return true; });
  const registro = {
    scope: W.location.href, active: { state: 'activated', scriptURL: 'sw.js' }, installing: null, waiting: null,
    pushManager: { subscribe(o) { anota('push', o || {}); return ok({ endpoint: 'https://push.cobalto.test/axo-123', expirationTime: null, toJSON: () => ({ endpoint: 'https://push.cobalto.test/axo-123', keys: { p256dh: 'BEl6...', auth: 'k8J...' } }), unsubscribe: () => ok(true) }); }, getSubscription: () => ok(null), permissionState: () => ok('granted') },
    sync: { register(t) { anota('sync', t); return ok(); }, getTags: () => ok(sim.sync ? [sim.sync] : []) },
    periodicSync: { register(t, o) { anota('periodicSync', { t, o }); return ok(); }, getTags: () => ok([]) },
    backgroundFetch: { fetch(id, urls, o) { anota('backgroundFetch', { id, urls, o }); return ok(emisor({ id, uploadTotal: 0, downloadTotal: (o && o.downloadTotal) || 0, downloaded: 0, result: '', failureReason: '' })); } },
    index: { items: [], add(it) { this.items.push(it); anota('indice', this.items.map(x => x.id)); return ok(); }, getAll() { return ok(this.items.slice()); }, delete(id) { this.items = this.items.filter(x => x.id !== id); return ok(); } },
    showNotification(t, o) { anota('notificacionSW', { t, o }); return ok(); },
    update: () => ok(), unregister: () => ok(true)
  };
  fijar(N, 'serviceWorker', emisor({ controller: null, ready: ok(registro), register(url, o) { anota('swRegistrado', { url, o }); return ok(registro); }, getRegistration: () => ok(registro) }));
  const BASE_ECO = 'wss://eco.cobalto.test';
  const WSReal = W.WebSocket;
  W.WebSocket = function (url, p) {
    if (String(url).indexOf(BASE_ECO) !== 0) return new WSReal(url, p);
    const ws = emisor({ url: String(url), readyState: 0, protocol: '', bufferedAmount: 0, binaryType: 'blob', send(m) { anota('wsEnviado', m); luego(() => ws.dispatchEvent(evento('message', { data: 'Eco: ' + m }))); }, close(c) { ws.readyState = 3; luego(() => ws.dispatchEvent(evento('close', { code: c || 1000, wasClean: true }))); } });
    luego(() => { ws.readyState = 1; ws.dispatchEvent(evento('open')); });
    return ws;
  };
  W.WebSocket.CONNECTING = 0;
  W.WebSocket.OPEN = 1;
  W.WebSocket.CLOSING = 2;
  W.WebSocket.CLOSED = 3;
  const ESReal = W.EventSource;
  W.EventSource = function (url) {
    if (String(url).indexOf('https://api.cobalto.test/eventos') !== 0) return new ESReal(url);
    const es = emisor({ url: String(url), readyState: 0, close() { es.readyState = 2; } });
    luego(() => { es.readyState = 1; es.dispatchEvent(evento('open')); });
    [1, 2, 3].forEach(i => luego(() => { if (es.readyState === 1) es.dispatchEvent(evento('message', { data: JSON.stringify({ hora: '12:0' + i, temperatura: 20 + i }), lastEventId: String(i) })); }, 40 * i));
    return es;
  };
  W.WebTransport = class {
    constructor(url) {
      this.url = url;
      anota('webtransport', url);
      this.ready = ok();
      this.closed = new Promise(() => {});
      const eco = () => { const t = new TransformStream(); return { readable: t.readable, writable: t.writable }; };
      const dg = eco();
      this.datagrams = { readable: dg.readable, writable: dg.writable, maxDatagramSize: 1200 };
      this.createBidirectionalStream = () => ok(eco());
      this.createUnidirectionalStream = () => ok(new WritableStream({ write(c) { anota('wtEnviado', new TextDecoder().decode(c)); } }));
    }
    close() { anota('webtransportCerrado', true); }
  };
  const XHRReal = W.XMLHttpRequest;
  W.XMLHttpRequest = function () {
    const real = new XHRReal();
    const x = emisor({ readyState: 0, status: 0, statusText: '', responseText: '', response: null, responseType: '', timeout: 0, upload: emisor({}) });
    let met = 'GET';
    let ruta = '';
    let cab = {};
    x.open = (m, u) => { met = m; ruta = String(u); x.readyState = 1; };
    x.setRequestHeader = (k, v) => { cab[k] = v; };
    x.getResponseHeader = k => (/content-type/i.test(k) ? 'application/json; charset=utf-8' : null);
    x.getAllResponseHeaders = () => 'content-type: application/json; charset=utf-8\r\n';
    x.abort = () => {};
    x.send = cuerpo => {
      if (ruta.indexOf('https://api.cobalto.test') !== 0) {
        ['onload', 'onerror', 'onreadystatechange'].forEach(k => { if (x[k]) real[k] = x[k]; });
        real.open(met, ruta);
        Object.keys(cab).forEach(k => real.setRequestHeader(k, cab[k]));
        return real.send(cuerpo);
      }
      W.fetch(ruta, { method: met, body: cuerpo, headers: cab }).then(r => r.text().then(t => {
        x.status = r.status;
        x.statusText = r.status === 200 ? 'OK' : '';
        x.responseText = t;
        x.response = x.responseType === 'json' ? JSON.parse(t) : t;
        x.readyState = 4;
        x.dispatchEvent(evento('readystatechange'));
        x.dispatchEvent(evento('load'));
        x.dispatchEvent(evento('loadend'));
      }), () => { x.readyState = 4; x.dispatchEvent(evento('error')); });
    };
    return x;
  };
  W.XMLHttpRequest.DONE = 4;
  if (!W.URLPattern) {
    W.URLPattern = class {
      constructor(p) {
        this.pathname = typeof p === 'string' ? p : (p && p.pathname) || '*';
        const nombres = [];
        const re = this.pathname.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\\\*|\*/g, '.*').replace(/:(\w+)/g, (m, n) => { nombres.push(n); return '([^/]+)'; });
        this.re = new RegExp('^' + re + '$');
        this.nombres = nombres;
      }
      test(u) { return this.exec(u) !== null; }
      exec(u) {
        let camino = typeof u === 'string' ? u : (u && u.pathname) || '';
        try { camino = new URL(camino, 'https://x.test').pathname; } catch (e) {}
        const m = this.re.exec(camino);
        if (!m) return null;
        const groups = {};
        this.nombres.forEach((n, i) => { groups[n] = m[i + 1]; });
        return { pathname: { input: camino, groups } };
      }
    };
  }
  if (!W.cookieStore) {
    const galletas = new Map();
    fijar(W, 'cookieStore', emisor({ get: n => ok(galletas.has(n) ? { name: n, value: galletas.get(n) } : null), getAll: () => ok(Array.from(galletas, p => ({ name: p[0], value: p[1] }))), set(n, v) { if (typeof n === 'object') { v = n.value; n = n.name; } galletas.set(n, String(v)); anota('cookie', n); return ok(); }, delete(n) { galletas.delete(typeof n === 'object' ? n.name : n); return ok(); } }));
  }
  if (!D.hasStorageAccess) D.hasStorageAccess = () => ok(false);
  D.requestStorageAccess = () => { anota('accesoAlmacen', true); return ok(); };
  const archivo = (nombre, contenido, tipo) => new File([contenido], nombre, { type: tipo || 'text/plain', lastModified: Date.now() });
  const manejador = (nombre, contenido) => ({ kind: 'file', name: nombre, getFile: () => ok(archivo(nombre, contenido)), createWritable: () => { let buf = ''; return ok({ write(d) { buf += typeof d === 'string' ? d : (d && d.data) || ''; return ok(); }, close() { anota('archivoGuardado', { nombre, contenido: buf }); return ok(); } }); }, queryPermission: () => ok('granted'), requestPermission: () => ok('granted'), isSameEntry: () => ok(false) });
  fijar(W, 'showOpenFilePicker', o => { anota('abrirArchivo', o || {}); return ok([manejador('notas.txt', 'Comprar tortillas\nEstudiar Kotlin\nPasear a Axo')]); });
  fijar(W, 'showSaveFilePicker', o => { anota('guardarArchivo', o || {}); return ok(manejador((o && o.suggestedName) || 'sin-titulo.txt', '')); });
  fijar(W, 'showDirectoryPicker', () => {
    const items = [manejador('foto.png', 'PNG'), manejador('tarea.txt', 'Hacer la tarea'), { kind: 'directory', name: 'musica' }];
    return ok({ kind: 'directory', name: 'Proyecto', values: async function* () { for (const i of items) yield i; }, entries: async function* () { for (const i of items) yield [i.name, i]; }, getFileHandle: n => ok(manejador(n, '')), [Symbol.asyncIterator]: async function* () { for (const i of items) yield [i.name, i]; } });
  });
  fijar(W, 'launchQueue', { setConsumer(cb) { anota('archivosAbiertos', true); luego(() => cb({ files: [manejador('receta.txt', 'Tacos al pastor')], targetURL: W.location.href })); } });
  const gpu = { requestAdapter() { return ok({ info: { vendor: 'cobalto', architecture: 'practica', description: 'GPU de práctica' }, features: new Set(['texture-compression-bc']), limits: { maxTextureDimension2D: 8192, maxBindGroups: 4 }, isFallbackAdapter: false, requestDevice() { return ok(emisor({ label: 'Dispositivo de práctica', queue: { submit() { anota('gpuEnviado', true); }, writeBuffer() {} }, createShaderModule: d => ({ label: d && d.label, code: d && d.code }), createBuffer: d => ({ size: d.size, usage: d.usage, destroy() {} }), lost: new Promise(() => {}), destroy() {} })); } }); }, getPreferredCanvasFormat: () => 'bgra8unorm' };
  fijar(N, 'gpu', gpu);
  W.GPUBufferUsage = W.GPUBufferUsage || { MAP_READ: 1, MAP_WRITE: 2, COPY_SRC: 4, COPY_DST: 8, INDEX: 16, VERTEX: 32, UNIFORM: 64, STORAGE: 128 };
  fijar(N, 'xr', emisor({ isSessionSupported: m => ok(m === 'inline' || m === 'immersive-vr'), requestSession(m, o) { anota('xr', { m, o }); return ok(emisor({ mode: m, visibilityState: 'visible', requestReferenceSpace: t => ok({ type: t }), requestAnimationFrame: f => W.setTimeout(() => f(W.performance.now(), { session: null }), 16), updateRenderState() {}, end() { anota('xrFin', true); return ok(); } })); } }));
  W.BarcodeDetector = class { constructor(o) { this.formats = (o && o.formats) || ['qr_code']; } static getSupportedFormats() { return ok(['qr_code', 'ean_13', 'code_128']); } detect() { anota('codigo', true); return ok([{ rawValue: 'https://cobalto.app', format: 'qr_code', boundingBox: { x: 10, y: 10, width: 120, height: 120 }, cornerPoints: [] }]); } };
  W.FaceDetector = class { detect() { return ok([{ boundingBox: { x: 40, y: 30, width: 90, height: 90 }, landmarks: [{ type: 'eye' }, { type: 'eye' }, { type: 'mouth' }] }]); } };
  W.TextDetector = class { detect() { return ok([{ rawValue: 'ALTO', boundingBox: { x: 5, y: 5, width: 60, height: 20 } }]); } };
  fijar(W, 'queryLocalFonts', o => { anota('fuentes', o || {}); return ok([{ family: 'Inter', fullName: 'Inter Regular', postscriptName: 'Inter-Regular', style: 'Regular' }, { family: 'Inter', fullName: 'Inter Bold', postscriptName: 'Inter-Bold', style: 'Bold' }, { family: 'Fira Code', fullName: 'Fira Code', postscriptName: 'FiraCode-Regular', style: 'Regular' }]); });
  if (!W.scheduler) fijar(W, 'scheduler', { postTask(f, o) { const p = (o && o.priority) || 'user-visible'; return new Promise(r => W.setTimeout(() => r(f()), p === 'user-blocking' ? 0 : p === 'background' ? 20 : 5)); }, yield: () => new Promise(r => W.setTimeout(r, 0)) });
  if (!W.requestIdleCallback) W.requestIdleCallback = f => W.setTimeout(() => f({ didTimeout: false, timeRemaining: () => 12 }), 1);
  if (!W.ReportingObserver) W.ReportingObserver = class { constructor(cb) { this.cb = cb; } observe() {} disconnect() {} takeRecords() { return []; } };
  if (!N.ml) fijar(N, 'ml', { createContext: () => ok({ compute(g, ent) { const out = {}; Object.keys(g.salidas).forEach(k => { out[k] = g.salidas[k](ent); }); return ok({ inputs: ent, outputs: out }); } }) });
  W.MLGraphBuilder = class {
    constructor(ctx) { this.ctx = ctx; }
    input(n) { return e => e[n]; }
    constant(desc, datos) { return () => datos; }
    add(a, b) { return e => Float32Array.from(a(e), (x, i) => x + b(e)[i]); }
    mul(a, b) { return e => Float32Array.from(a(e), (x, i) => x * b(e)[i]); }
    relu(a) { return e => Float32Array.from(a(e), x => Math.max(0, x)); }
    build(salidas) { return ok({ salidas }); }
  };
}
