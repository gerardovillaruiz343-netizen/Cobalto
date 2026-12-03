import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const op = (n, d) => {
  const i = args.indexOf('--' + n);
  return i >= 0 && args[i + 1] !== undefined && !args[i + 1].startsWith('--') ? args[i + 1] : d;
};
const bandera = n => args.includes('--' + n);
const CLAVE = process.env.ELEVENLABS_API_KEY || '';
const API = 'https://api.elevenlabs.io/v1';
const carpeta = path.join(raiz, 'voces');
const archivoIndice = path.join(carpeta, 'indice.json');

function cargarCursos() {
  const ctx = vm.createContext({ console });
  ['js/voz-texto.js', 'js/cursos/base.js', 'js/cursos/html.js', 'js/cursos/css.js', 'js/cursos/js.js', 'js/cursos/py.js'].forEach(f => {
    vm.runInContext(fs.readFileSync(path.join(raiz, f), 'utf8'), ctx, { filename: f });
  });
  return { VozTexto: vm.runInContext('VozTexto', ctx), CURSOS: vm.runInContext('CURSOS', ctx) };
}

function leerIndice() {
  try { return JSON.parse(fs.readFileSync(archivoIndice, 'utf8')); } catch (e) { return { archivos: {} }; }
}

function guardarIndice(idx) {
  fs.mkdirSync(carpeta, { recursive: true });
  idx.actualizado = new Date().toISOString();
  fs.writeFileSync(archivoIndice, JSON.stringify(idx, null, 1) + '\n');
}

function textos(VozTexto, CURSOS, filtro) {
  const lista = [];
  const vistos = new Set();
  ['html', 'css', 'js', 'py'].filter(c => !filtro || filtro.split(',').includes(c)).forEach(cid => {
    CURSOS[cid].unidades.forEach(u => {
      u.lecciones.forEach(l => {
        l.ej.forEach(ej => {
          const t = VozTexto.hablado(VozTexto.deEjercicio(ej));
          if (!t) return;
          const h = VozTexto.hash(t);
          if (vistos.has(h)) return;
          vistos.add(h);
          lista.push({ h, t, donde: l.id, tipo: ej.t });
        });
      });
    });
  });
  return lista;
}

async function pedir(ruta, opciones) {
  const r = await fetch(API + ruta, Object.assign({}, opciones, { headers: Object.assign({ 'xi-api-key': CLAVE }, (opciones || {}).headers || {}) }));
  if (r.ok) return r;
  let d = '';
  try { d = JSON.stringify((await r.json()).detail || ''); } catch (e) {}
  const e = new Error('ElevenLabs respondió ' + r.status + ' ' + d);
  e.status = r.status;
  e.detalle = d;
  throw e;
}

async function voces() {
  const r = await pedir('/voices');
  const j = await r.json();
  return j.voices || [];
}

async function elegirVoz() {
  const lista = await voces();
  const nota = v => {
    const t = JSON.stringify(v.labels || {}) + ' ' + v.name;
    const es = /"language":"es"|spanish|español|latin|mexic/i.test(t) ? 20 : 0;
    const cat = { generated: 12, cloned: 12, premade: 8 }[v.category] || 0;
    return es + cat;
  };
  lista.sort((a, b) => nota(b) - nota(a));
  if (!lista.length) throw new Error('Tu cuenta de ElevenLabs no tiene voces disponibles.');
  return lista[0];
}

async function generar(t, voz, modelo) {
  const cuerpo = { text: t, model_id: modelo, voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.1, use_speaker_boost: true } };
  if (/flash_v2_5|turbo_v2_5/.test(modelo)) cuerpo.language_code = 'es';
  for (let intento = 0; intento < 4; intento++) {
    try {
      const r = await pedir('/text-to-speech/' + encodeURIComponent(voz) + '?output_format=mp3_44100_64', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify(cuerpo)
      });
      return Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (e.status === 429 && intento < 3) {
        await new Promise(r => setTimeout(r, 4000 * (intento + 1)));
        continue;
      }
      throw e;
    }
  }
  return null;
}

async function main() {
  const { VozTexto, CURSOS } = cargarCursos();
  const idx = leerIndice();
  if (bandera('rehacer')) idx.archivos = {};
  idx.archivos = idx.archivos || {};
  const todos = textos(VozTexto, CURSOS, op('curso', ''));
  const pendientes = todos.filter(x => !idx.archivos[x.h] || !fs.existsSync(path.join(carpeta, idx.archivos[x.h])));
  const totalPend = pendientes.reduce((s, x) => s + x.t.length, 0);
  const maximo = Math.max(0, parseInt(op('max', process.env.MAX_CARACTERES || '7000'), 10) || 0);
  console.log('Textos del curso: ' + todos.length + ' · ya con voz: ' + (todos.length - pendientes.length) + ' · pendientes: ' + pendientes.length + ' (' + totalPend + ' caracteres)');
  if (bandera('estimar')) {
    let suma = 0, n = 0;
    for (const x of pendientes) {
      if (suma + x.t.length > maximo) break;
      suma += x.t.length;
      n++;
    }
    console.log('Con un máximo de ' + maximo + ' caracteres se generarían ' + n + ' audios (' + suma + ' caracteres).');
    return;
  }
  if (!CLAVE) {
    console.error('Falta la variable ELEVENLABS_API_KEY con tu clave de ElevenLabs.');
    process.exit(1);
  }
  if (bandera('listar-voces')) {
    (await voces()).forEach(v => console.log(v.voice_id + '  ' + v.name + '  [' + v.category + ']  ' + JSON.stringify(v.labels || {})));
    return;
  }
  let voz = op('voz', process.env.ELEVENLABS_VOICE_ID || '');
  if (!voz) {
    const v = await elegirVoz();
    voz = v.voice_id;
    console.log('Voz elegida automáticamente: ' + v.name + ' (' + voz + ')');
  }
  const modelo = op('modelo', process.env.ELEVENLABS_MODEL || 'eleven_flash_v2_5');
  if (idx.voz && idx.voz !== voz && Object.keys(idx.archivos).length) console.log('Aviso: hay audios hechos con otra voz (' + idx.voz + '). Usa --rehacer para regenerarlos todos.');
  idx.voz = voz;
  idx.modelo = modelo;
  fs.mkdirSync(carpeta, { recursive: true });
  let usados = 0, hechos = 0;
  for (const x of pendientes) {
    if (usados + x.t.length > maximo) break;
    try {
      const audio = await generar(x.t, voz, modelo);
      fs.writeFileSync(path.join(carpeta, x.h + '.mp3'), audio);
      idx.archivos[x.h] = x.h + '.mp3';
      idx.caracteres = (idx.caracteres || 0) + x.t.length;
      usados += x.t.length;
      hechos++;
      if (hechos % 10 === 0) guardarIndice(idx);
      console.log('✓ ' + x.donde + ' (' + x.tipo + ') ' + x.t.slice(0, 60));
    } catch (e) {
      guardarIndice(idx);
      if (e.status === 401) console.error('Tu clave de ElevenLabs no es válida o no tiene permiso de texto a voz.');
      else if (e.status === 402 || /quota|credit/i.test(e.detalle || '')) console.error('Se acabaron los créditos de ElevenLabs de este mes. Vuelve a correrlo cuando se renueven.');
      else if (e.status === 403 || /free|library/i.test(e.detalle || '')) console.error('Esa voz no se puede usar con tu plan. Elige una voz predeterminada con --voz (usa --listar-voces).');
      else console.error(e.message);
      break;
    }
  }
  guardarIndice(idx);
  const faltan = pendientes.length - hechos;
  console.log('Listo: ' + hechos + ' audios nuevos (' + usados + ' caracteres). Faltan ' + faltan + '.');
}

main().catch(e => {
  console.error(e.message || e);
  process.exit(1);
});
