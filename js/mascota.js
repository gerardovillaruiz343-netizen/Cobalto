let axoN = 0;

const AXO_ACC = {
  gafas: '<g class="acc"><rect x="55" y="72" width="40" height="30" rx="12" fill="#cfe4ff" fill-opacity=".35" stroke="#0c1a3d" stroke-width="5"/><rect x="105" y="72" width="40" height="30" rx="12" fill="#cfe4ff" fill-opacity=".35" stroke="#0c1a3d" stroke-width="5"/><path d="M95 84q5-5 10 0" stroke="#0c1a3d" stroke-width="5" fill="none"/></g>',
  gorra: '<g class="acc"><path d="M47 60q3-46 53-48q50 2 53 48z" fill="#ffb800"/><path d="M48 58q52-15 104 0" stroke="#d99400" stroke-width="5" fill="none"/><path d="M138 52q36-5 48 10q-22 7-50 3z" fill="#d99400"/><circle cx="100" cy="13" r="5" fill="#d99400"/></g>',
  corona: '<g class="acc"><path d="M64 50l6-36 16 17 14-26 14 26 16-17 6 36z" fill="#ffc83d" stroke="#d99400" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="40" r="5" fill="#ff4d5e"/><circle cx="80" cy="42" r="4" fill="#4d7cff"/><circle cx="120" cy="42" r="4" fill="#10b981"/></g>',
  audifonos: '<g class="acc"><path d="M40 92q0-76 60-76t60 76" stroke="#0c1a3d" stroke-width="9" fill="none" stroke-linecap="round"/><rect x="25" y="78" width="25" height="38" rx="11" fill="#ff4d5e"/><rect x="150" y="78" width="25" height="38" rx="11" fill="#ff4d5e"/><rect x="30" y="84" width="8" height="26" rx="4" fill="#fff" opacity=".35"/></g>',
  mago: '<g class="acc"><path d="M58 52l44-74 38 74z" fill="#7c4dff"/><ellipse cx="100" cy="52" rx="54" ry="10" fill="#5b2fd6"/><path d="M100-4l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd479"/><circle cx="84" cy="28" r="3" fill="#ffd479"/><circle cx="116" cy="34" r="2.5" fill="#ffd479"/></g>',
  mono: '<g class="acc"><path d="M122 40l-22-15v30z" fill="#ff7aa8"/><path d="M122 40l22-15v30z" fill="#ff7aa8"/><circle cx="122" cy="40" r="7" fill="#ff4d8a"/></g>',
  bufanda: '<g class="acc"><path d="M58 124q42 20 84 0l3 15q-45 22-90 0z" fill="#ff4d5e"/><path d="M116 136l12 32-15 3-7-31z" fill="#e23b4c"/><path d="M62 128q38 16 76 0" stroke="#fff" stroke-width="3" opacity=".35" fill="none"/></g>'
};

function axo(op) {
  op = op || {};
  const animo = op.animo || 'normal';
  const tam = op.tam || 120;
  const id = 'axg' + (++axoN);
  const brazos = op.brazos || (animo === 'celebra' ? 'arriba' : 'abajo');
  const tinta = '#0c1a3d';
  const ojo = x => '<circle cx="' + x + '" cy="88" r="11" fill="' + tinta + '"/><circle cx="' + (x + 4) + '" cy="83.5" r="4" fill="#fff"/><circle cx="' + (x - 3.5) + '" cy="92" r="1.8" fill="#fff" opacity=".75"/>';
  const ojoArco = x => '<path d="M' + (x - 11) + ' 91q11-14 22 0" stroke="' + tinta + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
  const sonrisa = '<path d="M88 107q12 10 24 0" stroke="' + tinta + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
  const abierta = '<path d="M85 103q15 24 30 0z" fill="' + tinta + '"/><path d="M92 112q8 7 16 0q-8-5-16 0z" fill="#ff7aa8"/>';
  const caras = {
    normal: [ojo(76) + ojo(124), sonrisa],
    feliz: [ojoArco(76) + ojoArco(124), abierta],
    celebra: [ojoArco(76) + ojoArco(124), abierta],
    guino: [ojoArco(76) + ojo(124), abierta],
    triste: [ojo(76) + ojo(124) + '<path d="M62 72l20 7M138 72l-20 7" stroke="' + tinta + '" stroke-width="5" stroke-linecap="round"/>', '<path d="M88 115q12-10 24 0" stroke="' + tinta + '" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M63 99q-7 11 0 15q7-4 0-15z" fill="#7fd0ff"/>'],
    pensando: ['<circle cx="79" cy="85" r="11" fill="' + tinta + '"/><circle cx="84" cy="80" r="4" fill="#fff"/><circle cx="127" cy="85" r="11" fill="' + tinta + '"/><circle cx="132" cy="80" r="4" fill="#fff"/>', '<path d="M92 111q8-4 16 0" stroke="' + tinta + '" stroke-width="5" fill="none" stroke-linecap="round"/>'],
    sorpresa: [ojo(76) + ojo(124), '<ellipse cx="100" cy="111" rx="7" ry="9" fill="' + tinta + '"/>']
  };
  const cara = caras[animo] || caras.normal;
  const brazo = (cx, cy, rot, cls) => '<ellipse class="' + (cls || '') + '" cx="' + cx + '" cy="' + cy + '" rx="10" ry="17" fill="#3d6ee8" transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"/>';
  const abajo = brazo(58, 150, 32) + brazo(142, 150, -32);
  const arriba = '<g class="axo-arriba">' + brazo(40, 116, -38) + brazo(160, 116, 38) + '</g>';
  const saludo = '<g class="axo-saludo">' + brazo(162, 114, 30) + '</g>';
  const gI = ['M50 72q-24-8-34-28', 'M42 90q-26 0-38-12', 'M48 108q-22 10-36 4'];
  const gD = ['M150 72q24-8 34-28', 'M158 90q26 0 38-12', 'M152 108q22 10 36 4'];
  const branq = (ds, cls) => '<g class="' + cls + '" fill="none" stroke-linecap="round">' + ds.map(d => '<path d="' + d + '" stroke="#ff7aa8" stroke-width="12"/>').join('') + ds.map(d => '<path d="' + d + '" stroke="#ffc6da" stroke-width="4"/>').join('') + '</g>';
  const laptop = op.pose === 'laptop' ? '<g class="axo-laptop"><rect x="60" y="146" width="80" height="44" rx="7" fill="#0c1a3d"/><rect x="66" y="151" width="68" height="33" rx="4" fill="#1747d1"/><path d="M84 162l-7 6 7 6M116 162l7 6-7 6M105 159l-10 18" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="48" y="188" width="104" height="8" rx="4" fill="#3a4a73"/></g>' : '';
  const acc = op.acc && AXO_ACC[op.acc] ? AXO_ACC[op.acc] : '';
  const lentes = op.lentes ? '<g class="axo-lentes' + (op.lentesCae ? ' cae' : '') + '"><path d="M50 74h100" stroke="#0c1a3d" stroke-width="5" stroke-linecap="round"/><path d="M54 74h42q2 0 2 3q-1 22-21 24q-21 1-24-23q0-4 1-4z" fill="#0c1a3d"/><path d="M104 74h42q1 0 1 4q-3 24-24 23q-20-2-21-24q0-3 2-3z" fill="#0c1a3d"/><path d="M62 80l12 0M60 86l6 0" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".55"/><path d="M112 80l12 0M110 86l6 0" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".55"/><path d="M96 78q4-4 8 0" stroke="#0c1a3d" stroke-width="5" fill="none"/></g>' : '';
  const datos = { animo, brazos: op.brazos || null, acc: op.acc || null, pose: op.pose || null, anim: op.anim !== false, habla: !!op.habla, lentes: !!op.lentes, lentesCae: !!op.lentesCae };
  return '<span class="axo axo-caja ' + (op.cls || '') + '" style="width:' + tam + 'px;height:' + Math.round(tam * 1.12) + 'px" data-axo3d="' + JSON.stringify(datos).replace(/"/g, '&quot;') + '" role="img" aria-label="Axo, el ajolote"><svg class="axo-svg' + (op.anim === false ? '' : ' axo-anim') + ' axo-' + animo + ' ' + (op.cls || '') + '" width="' + tam + '" height="' + Math.round(tam * 1.12) + '" viewBox="0 -24 200 224" aria-hidden="true">' +
    '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7aa7ff"/><stop offset="1" stop-color="#3b6be6"/></linearGradient></defs>' +
    '<ellipse class="axo-sombra" cx="100" cy="194" rx="52" ry="7" fill="' + tinta + '" opacity=".12"/>' +
    '<g class="axo-todo">' +
    '<path d="M134 158c28 6 50-4 56-26c-12 10-32 14-54 12z" fill="url(#' + id + ')"/>' +
    '<ellipse cx="100" cy="150" rx="46" ry="38" fill="url(#' + id + ')"/>' +
    '<ellipse cx="100" cy="158" rx="28" ry="23" fill="#d7e5ff"/>' +
    '<ellipse cx="78" cy="185" rx="14" ry="8" fill="#3b6be6"/>' +
    '<ellipse cx="122" cy="185" rx="14" ry="8" fill="#3b6be6"/>' +
    (brazos === 'abajo' ? abajo : brazos === 'saluda' ? brazo(58, 150, 32) : '') +
    branq(gI, 'axo-bi') + branq(gD, 'axo-bd') +
    '<ellipse cx="100" cy="88" rx="62" ry="48" fill="url(#' + id + ')"/>' +
    '<ellipse cx="80" cy="60" rx="24" ry="9" fill="#fff" opacity=".22" transform="rotate(-12 80 60)"/>' +
    '<circle cx="116" cy="52" r="3.4" fill="#3b6be6" opacity=".45"/><circle cx="127" cy="60" r="2.4" fill="#3b6be6" opacity=".45"/><circle cx="70" cy="66" r="2.4" fill="#3b6be6" opacity=".45"/>' +
    '<g class="axo-ojos">' + cara[0] + '</g>' +
    '<g class="axo-boca">' + cara[1] + '</g>' +
    '<ellipse cx="60" cy="106" rx="10" ry="6" fill="#ff7aa8" opacity=".55"/>' +
    '<ellipse cx="140" cy="106" rx="10" ry="6" fill="#ff7aa8" opacity=".55"/>' +
    (brazos === 'arriba' ? arriba : brazos === 'saluda' ? saludo : '') +
    laptop + acc + lentes +
    '</g></svg></span>';
}
