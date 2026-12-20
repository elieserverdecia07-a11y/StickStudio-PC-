const CLAVE = 'stickstudio_proyectos';
const CLAVE_GEMINI = 'stickstudio_gkey';
let proyectos = [];
try { proyectos = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { proyectos = []; }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(proyectos)); return true; } catch (e) { return false; } };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const formato = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');

const DURS = [[5, '5 bloques de 60 s'], [10, '10 bloques de 60 s'], [20, '10 bloques de 120 s']];
const ritmos = dur => [
  ['dinamico', 'Dinámico', dur === 20 ? '4 tomas · 30 s' : '3 tomas · 20 s'],
  ['agil', 'Muy ágil', dur === 20 ? '6 tomas · 20 s' : '4 tomas · 15 s']
];
const ENFOQUES = [
  ['historia_real', 'Historia real', 'Hechos verídicos y relatos reales'],
  ['curiosidades', 'Curiosidades', 'Datos sorprendentes y poco conocidos'],
  ['secretos', 'Secretos que nunca te contaron', 'Revelaciones ocultas tras bambalinas'],
  ['misterios', 'Misterios', 'Enigmas sin resolver y sucesos extraños']
];
const PUBLICOS = [
  ['ninos', 'Para niños', 'Lenguaje sencillo, claro y fácil de entender para un niño'],
  ['adultos', 'Para adultos', 'Análisis profundo, contexto complejo y vocabulario adulto']
];
const NOMBRES = {dashboard:'Inicio', nuevo:'Nuevo Proyecto', escenas:'Escenas y Guion', prompts:'Prompts de Imagen', animaciones:'Animaciones', voz:'Voz en Off', exportar:'Exportar Proyecto', politicas:'Políticas YouTube', config:'Configuración'};
const VISTAS = ['dashboard', 'nuevo', 'config', 'proyecto', 'exportar', 'politicas'];

const nuevoEstado = () => ({fmt:'16:9', dur:5, ritmo:'dinamico', enfoque:'historia_real', publico:'ninos'});
let S = nuevoEstado();
let generando = false;

const inBuscar = document.getElementById('buscar');
const inTema = document.getElementById('tema');
const cont = document.getElementById('proyectos');
const aviso = document.getElementById('aviso');
const botones = document.querySelectorAll('.menu button');

function resumen(p) {
  const enf = ENFOQUES.find(x => x[0] === p.enfoque);
  const extra = '';
  if (p.fmt === '9:16') return 'Reels 9:16 · 6 escenas de 10 s' + extra;
  if (p.fmt === '16:9') {
    const d = DURS.find(x => x[0] === p.dur);
    const r = ritmos(p.dur).find(x => x[0] === p.ritmo);
    return 'YouTube 16:9 · ' + (d ? d[1] : '') + ' · ' + (r ? r[1] : '') + extra;
  }
  return 'Duración: ' + p.duracion + ' min';
}

function dibujar() {
  if (window.StickPol) window.StickPol.tarjeta();
  const q = inBuscar.value.trim().toLowerCase();
  const lista = proyectos.filter(p => (p.nombre + ' ' + (p.titulo || '')).toLowerCase().includes(q));
  document.getElementById('contador').textContent =
    proyectos.length + (proyectos.length === 1 ? ' proyecto' : ' proyectos');
  if (!lista.length) {
    cont.innerHTML = '<div class="vacio">' +
      (proyectos.length ? 'No se encontraron proyectos con ese nombre.' : 'Aún no hay proyectos guardados. Usa «Nuevo Proyecto» en el menú para empezar.') +
      '</div>';
    return;
  }
  cont.innerHTML = lista.map(p => {
    const tema = p.titulo ? '<p class="suave">Tema: ' + esc(p.nombre) + '</p>' : '';
    const pub = p.publico ? '<p class="suave">Público: ' + (p.publico === 'ninos' ? 'niños' : 'adultos') + ' · ' + esc(p.fecha) + '</p>' : '<p class="suave">Creado: ' + esc(p.fecha) + '</p>';
    return `<div class="tarjeta proyecto">
      <h3>🎞️ ${esc(p.titulo || p.nombre)}</h3>
      ${tema}
      <p>${esc(resumen(p))}</p>${pub}
      <div class="acciones">
        <button class="boton primario" data-abrir="${p.id}">Abrir</button>
        <button class="boton peligro" data-borrar="${p.id}">Eliminar</button>
      </div>
    </div>`;
  }).join('');
}

function opcion(grupo, valor, titulo, sub, activo) {
  return `<button type="button" class="opcion${activo ? ' on' : ''}" data-grupo="${grupo}" data-valor="${valor}" aria-pressed="${activo}"><span class="chk">✓</span><b>${titulo}</b><small>${sub}</small></button>`;
}

function dibujarOpciones() {
  let h = '<div class="lbl">Formato</div><div class="opciones">' +
    opcion('fmt', '16:9', 'YouTube', '16:9', S.fmt === '16:9') +
    opcion('fmt', '9:16', 'Reels', '9:16', S.fmt === '9:16') + '</div>';
  if (S.fmt === '16:9') {
    h += '<div class="lbl">Duración del video</div><div class="opciones">' +
      DURS.map(d => opcion('dur', d[0], d[0] + ' min', d[1] + ' · ' + infoSub(d[0], S.ritmo), S.dur === d[0])).join('') + '</div>';
    h += '<div class="lbl">Ritmo visual (sub-escenas)</div><div class="opciones">' +
      ritmos(S.dur).map(r => opcion('ritmo', r[0], r[1], r[2], S.ritmo === r[0])).join('') + '</div>';
  }
  h += '<div class="lbl">Público / nivel de comprensión</div><div class="opciones">' +
    PUBLICOS.map(p => opcion('publico', p[0], p[1], p[2], S.publico === p[0])).join('') + '</div>';
  document.getElementById('zonaOpciones').innerHTML = h;
}

document.getElementById('zonaOpciones').addEventListener('click', e => {
  if (generando) return;
  const b = e.target.closest('.opcion');
  if (!b) return;
  const g = b.dataset.grupo, v = b.dataset.valor;
  S[g] = g === 'dur' ? Number(v) : v;
  dibujarOpciones();
  const igual = document.querySelector(`.opcion[data-grupo="${g}"][data-valor="${v}"]`);
  if (igual) igual.focus();
});

function mostrar(v) {
  const id = SECCIONES.includes(v) ? 'proyecto' : (VISTAS.includes(v) ? v : 'pronto');
  document.querySelectorAll('.vista').forEach(s => { s.hidden = s.id !== 'vista-' + id; });
  const activo = v === 'proyecto' ? 'dashboard' : v;
  botones.forEach(b => b.classList.toggle('activo', b.dataset.vista === activo));
  if (id === 'pronto') document.getElementById('tituloPronto').textContent = NOMBRES[v] || v;
  if (v === 'nuevo' && !generando) {
    S = nuevoEstado();
    inTema.value = '';
    mensaje('');
    dibujarOpciones();
    inTema.focus();
  }
  if (v === 'dashboard') dibujar();
  if (v === 'exportar' && window.StickExp) window.StickExp.abrir();
  if (SECCIONES.includes(v)) abrirSeccion(v);
  if (v === 'politicas' && window.StickPol) window.StickPol.abrir();
}

function avisoToast(texto, ms) {
  const t = document.getElementById('toast');
  t.textContent = texto;
  t.hidden = false;
  setTimeout(() => { t.hidden = true; }, ms || 3500);
}

function mensaje(texto, esError) {
  aviso.textContent = texto;
  aviso.style.color = esError === false ? '#6b7494' : '';
}

function bloquear(si) {
  generando = si;
  const b = document.getElementById('btnGenerar');
  b.disabled = si;
  b.textContent = si ? 'GENERANDO…' : 'GENERAR CONDICIONES';
  inTema.disabled = si;
  document.getElementById('zonaOpciones').classList.toggle('ocupado', si);
}

async function crear() {
  if (generando) return;
  const tema = inTema.value.trim();
  if (!tema) { mensaje('Escribe el tema de la historia.'); inTema.focus(); return; }
  let clave = '';
  try { clave = localStorage.getItem(CLAVE_GEMINI) || ''; } catch (e) {}
  if (!clave) { mensaje('Primero guarda tu clave de Gemini en ⚙️ Configuración.'); return; }
  if (!navigator.onLine) { mensaje('No hay conexión a Internet.'); return; }
  bloquear(true);
  mensaje('Generando con Gemini… puede tardar hasta un minuto.', false);
  try {
    const out = await window.StickGen.generarCondiciones({
      tema, fmt: S.fmt, dur: S.dur, ritmo: S.ritmo, enfoque: S.enfoque, publico: S.publico
    });
    const p = {
      id: Date.now(),
      nombre: tema.slice(0, 80),
      fecha: new Date().toLocaleDateString('es-ES'),
      fmt: S.fmt,
      dur: S.fmt === '16:9' ? S.dur : null,
      ritmo: S.fmt === '16:9' ? S.ritmo : null,
      enfoque: S.enfoque,
      publico: S.publico,
      titulo: out.titulo,
      publicacion: out.publicacion,
      mini: out.mini,
      cfg: out.cfg,
      escenas: out.escenas
    };
    mensaje('Generando voz en off y animación…', false);
    let incompleto = false;
    try { await window.StickGen.generarAnimacionYVoz(p, t => mensaje(t, false)); } catch (e) { incompleto = true; }
    incompleto = incompleto || p.escenas.some(e => !e.voz);
    proyectos.unshift(p);
    if (!guardar()) {
      proyectos.shift();
      mensaje('No hay espacio para guardar el proyecto.');
    } else {
      inBuscar.value = '';
      verProyecto(p.id);
      avisoToast((incompleto ? 'Proyecto generado (falta voz o animación): ' : 'Proyecto generado: ') + out.titulo.slice(0, 50));
    }
  } catch (e) {
    mensaje(''); ventanaError((e && e.message) || 'No se pudo generar. Intenta de nuevo.');
  }
  bloquear(false);
}

let proyectoActual = null;
let selE = 0, selS = 0;
let campoEdit = null;
let seccion = 'escenas';
const SECCIONES = ['escenas', 'prompts', 'animaciones', 'voz'];
const TITULOS_CAMPO = {titulo: 'Título', pub: 'Descripción para publicación', mini: 'Prompt de miniatura', desc: 'Qué ocurre en el bloque', img: 'Prompt de las imágenes', anim: 'Prompt de las animaciones', voz: 'Voz en off'};

const cabeSub = p => {
  const e = p.escenas[selE] || p.escenas[0];
  const s = e.subs[selS] || e.subs[0];
  return {e: e, s: s, multi: e.subs.length > 1};
};
const promptFinal = (p, e, s) => s.promptEdit || window.StickGen.promptImagen(p, e, s);
const cortoTxt = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n).trimEnd() + '…' : s; };
const fmtT = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

function infoSub(dur, ritmo) {
  const sec = dur === 20 ? 120 : 60;
  const n = ritmo === 'agil' ? (dur === 20 ? 6 : 4) : (dur === 20 ? 4 : 3);
  return n + ' sub-escenas de ' + Math.round(sec / n) + ' s';
}

function tiempoBloque(p, i) {
  const sec = (p.cfg && p.cfg.sec) || 10;
  return sec < 60 ? (i * sec) + '–' + ((i + 1) * sec) + ' s' : fmtT(i * sec) + '–' + fmtT((i + 1) * sec) + ' min';
}

async function copiar(texto, b, etiqueta) {
  try { await navigator.clipboard.writeText(texto); b.textContent = '¡Copiado!'; }
  catch (x) { b.textContent = 'No se pudo copiar'; }
  setTimeout(() => { b.textContent = etiqueta; }, 1600);
}

function campo(titulo, id, valor, filas, botones, extra) {
  const v = String(valor || '');
  const f = Math.max(filas, Math.min(18, Math.ceil(v.length / 85) + 1));
  return '<div class="campo"><div class="rot">' + esc(titulo) + '</div>' +
    '<textarea id="ta-' + id + '" rows="' + f + '" readonly placeholder="Pendiente de generar" aria-label="' + esc(titulo) + '">' + esc(v) + '</textarea>' +
    '<div class="fila-btns">' + botones + '</div>' + (extra || '') + '</div>';
}
const bCopiar = id => '<button class="bt" type="button" data-c="' + id + '" data-a="copiar">Copiar</button>';
const bEditar = id => '<button class="bt prim" type="button" data-c="' + id + '" data-a="editar">Editar</button>';

function actualizarLateral() {
  const el = document.getElementById('proyAct');
  if (!el) return;
  if (proyectoActual) {
    el.hidden = false;
    document.getElementById('proyActNombre').textContent = cortoTxt(proyectoActual.titulo || proyectoActual.nombre, 38);
  } else {
    el.hidden = true;
  }
}

function actualizarCabecera() {
  const p = proyectoActual;
  document.getElementById('pTitulo').textContent = NOMBRES[seccion] || '';
  document.getElementById('pSub').textContent = p ? ((p.titulo || p.nombre) + ' · ' + resumen(p)) : 'Sin proyecto abierto';
  document.getElementById('btnVolver').textContent = 'Cambiar de proyecto';
  actualizarLateral();
}

function aplicarCampo(p, id, valor) {
  const c = cabeSub(p);
  if (id === 'titulo') p.titulo = valor.trim() || p.titulo;
  else if (id === 'mini') p.mini = valor;
  else if (id === 'pub') p.publicacion = valor;
  else if (id === 'desc') c.e.desc = valor.trim();
  else if (id === 'voz') c.e.voz = valor.trim();
  else if (id === 'anim') { if (c.multi) c.s.anim = valor.trim(); else c.e.anim = valor.trim(); }
  else if (id === 'img') {
    const base = window.StickGen.promptImagen(p, c.e, c.s);
    c.s.promptEdit = (valor.trim() && valor.trim() !== base) ? valor.trim() : undefined;
  }
  guardar();
  actualizarCabecera();
}

const chipsEscenas = p => '<div class="campo"><div class="rot">Escenas</div><div class="chips-n">' +
  p.escenas.map((x, i) => '<button class="chip-n' + (i === selE ? ' on' : '') + '" type="button" data-se="' + i + '" aria-pressed="' + (i === selE) + '">' + (i + 1) + '</button>').join('') +
  '</div></div>';
const chipsSubs = (p, e) => '<div class="campo"><div class="rot">Sub-escenas</div><div class="chips-n">' +
  e.subs.map((x, j) => '<button class="chip-s' + (j === selS ? ' on' : '') + '" type="button" data-ss="' + j + '" aria-pressed="' + (j === selS) + '">' + esc(x.codigo) + '</button>').join('') +
  '</div></div>';
const infoBloque = (p, i) => '<p class="bloque-info">Bloque ' + (i + 1) + ' · ' + esc(tiempoBloque(p, i)) + '</p>';

function renderProyecto() {
  const d = document.getElementById('pDetalle');
  const y = d.scrollTop;
  const p = proyectoActual;
  if (!p) {
    d.innerHTML = '<div class="contenedor-pv"><div class="vacio">Abre o crea un proyecto para trabajar con este apartado.</div>' +
      '<div class="fila-btns"><button class="bt prim" type="button" data-ir="dashboard">Ir a Inicio</button><button class="bt" type="button" data-ir="nuevo">Nuevo proyecto</button></div></div>';
    return;
  }
  if (selE >= p.escenas.length) selE = 0;
  if (selS >= p.escenas[selE].subs.length) selS = 0;
  const c = cabeSub(p);
  const e = c.e, s = c.s, multi = c.multi;
  const falta = p.escenas.some(x => !x.voz || (x.subs.length > 1 ? x.subs.some(z => !z.anim) : !x.anim));
  let h = '<div class="contenedor-pv">';
  if (falta && (seccion === 'animaciones' || seccion === 'voz')) {
    h += '<div class="campo"><div class="rot">Falta voz en off o animación</div><button class="bt prim" id="btnCompletar" type="button" style="width:100%">Completar voz y animación</button></div>';
  }
  if (seccion === 'escenas') {
    h += campo('Título', 'titulo', p.titulo || p.nombre, 2,
      '<button class="bt" type="button" data-c="titulo" data-a="cambiar">Cambiar</button>' + bCopiar('titulo') + bEditar('titulo'));
    h += campo('Descripción para publicación', 'pub', p.publicacion, 6, bCopiar('pub') + bEditar('pub'));
    h += chipsEscenas(p) + infoBloque(p, selE);
    h += campo('Qué ocurre en el bloque', 'desc', e.desc, 4, bCopiar('desc') + bEditar('desc'));
    h += '<div class="campo"><div class="rot">Sub-escenas</div>' +
      e.subs.map(x => '<div class="sub-fila"><b>' + esc(x.codigo) + '</b> · ' + esc(multi ? x.plano : 'Escena completa') + ' <span class="suave">(' + esc(x.rango) + ')</span></div>').join('') + '</div>';
  } else if (seccion === 'prompts') {
    if (p.mini) h += campo('Prompt de miniatura', 'mini', p.mini, 5, bCopiar('mini') + bEditar('mini'));
    h += chipsEscenas(p) + infoBloque(p, selE);
    if (multi) h += chipsSubs(p, e);
    h += campo('Prompt de la imagen ' + s.codigo, 'img', promptFinal(p, e, s), 7, bCopiar('img') + bEditar('img'));
  } else if (seccion === 'animaciones') {
    h += chipsEscenas(p) + infoBloque(p, selE);
    if (multi) h += chipsSubs(p, e);
    h += campo('Prompt de la animación ' + s.codigo, 'anim', multi ? s.anim : e.anim, 4, bCopiar('anim') + bEditar('anim'));
  } else if (seccion === 'voz') {
    const txt = String(e.voz || '').trim();
    const pal = txt ? txt.split(/\s+/).length : 0;
    h += chipsEscenas(p) + infoBloque(p, selE);
    h += campo('Voz en off · Bloque ' + (selE + 1), 'voz', e.voz, 6, bCopiar('voz') + bEditar('voz'),
      '<p class="suave" style="margin-top:6px">' + pal + ' palabras · lectura aproximada: ' + Math.round(pal / 2.5) + ' s</p>');
  }
  h += '</div>';
  d.innerHTML = h;
  d.scrollTop = y;
  const bc = document.getElementById('btnCompletar');
  if (bc) bc.onclick = async () => {
    bc.disabled = true;
    bc.textContent = 'GENERANDO…';
    try { await window.StickGen.generarAnimacionYVoz(p, x => { bc.textContent = x; }); guardar(); }
    catch (err) { avisoToast('No se pudo completar. Intenta de nuevo.'); }
    renderProyecto();
  };
}

function abrirSeccion(v) {
  seccion = v;
  actualizarCabecera();
  renderProyecto();
  document.getElementById('pDetalle').scrollTop = 0;
}

function verProyecto(id) {
  const p = proyectos.find(x => String(x.id) === String(id));
  if (!p) return;
  if (!p.escenas) { avisoToast('Este proyecto no tiene contenido generado.'); return; }
  proyectoActual = p;
  selE = 0; selS = 0;
  actualizarLateral();
  mostrar('escenas');
}

function abrirEditor(id) {
  const ta = document.getElementById('ta-' + id);
  if (!ta) return;
  campoEdit = id;
  document.getElementById('mdTitulo').textContent = 'Editar: ' + (TITULOS_CAMPO[id] || '');
  const t = document.getElementById('mdTexto');
  t.value = ta.value;
  t.rows = 2;
  document.getElementById('modalEditar').hidden = false;
  t.focus();
  if (typeof ajustarAlto === 'function') ajustarAlto(t);
}
function cerrarEditor() {
  document.getElementById('modalEditar').hidden = true;
  campoEdit = null;
}
function guardarEditor() {
  const p = proyectoActual;
  if (p && campoEdit) {
    aplicarCampo(p, campoEdit, document.getElementById('mdTexto').value);
    cerrarEditor();
    renderProyecto();
    avisoToast('Cambios guardados');
  } else {
    cerrarEditor();
  }
}
document.getElementById('mdGuardar').addEventListener('click', guardarEditor);
document.getElementById('mdCancelar').addEventListener('click', cerrarEditor);
document.addEventListener('keydown', ev => {
  if (document.getElementById('modalEditar').hidden) return;
  if (ev.key === 'Escape') { ev.stopPropagation(); cerrarEditor(); }
  else if (ev.ctrlKey && ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); guardarEditor(); }
}, true);

async function accionCampo(p, b) {
  const id = b.dataset.c, acc = b.dataset.a;
  const ta = document.getElementById('ta-' + id);
  if (!ta) return;
  if (acc === 'copiar') {
    copiar(ta.value, b, 'Copiar');
  } else if (acc === 'editar') {
    abrirEditor(id);
  } else if (acc === 'cambiar') {
    const et = b.textContent;
    b.disabled = true;
    b.textContent = 'Cambiando…';
    try {
      const nt = await window.StickGen.nuevoTitulo(p);
      aplicarCampo(p, 'titulo', nt);
      renderProyecto();
      avisoToast('Título cambiado');
      return;
    } catch (x) {
      ventanaError((x && x.message) || 'No se pudo cambiar el título.');
    }
    b.disabled = false;
    b.textContent = et;
  }
}

document.getElementById('pDetalle').addEventListener('click', async ev => {
  const b = ev.target.closest('button');
  if (!b) return;
  if (b.dataset.ir) { mostrar(b.dataset.ir); return; }
  const p = proyectoActual;
  if (!p) return;
  if (b.dataset.se !== undefined) {
    selE = Number(b.dataset.se); selS = 0;
    renderProyecto();
  } else if (b.dataset.ss !== undefined) {
    selS = Number(b.dataset.ss);
    renderProyecto();
  } else if (b.dataset.a) {
    await accionCampo(p, b);
  }
});

document.getElementById('btnGenerar').addEventListener('click', crear);
document.getElementById('btnVolver').addEventListener('click', () => mostrar('dashboard'));
inTema.addEventListener('keydown', e => { if (e.key === 'Enter') crear(); });
inTema.addEventListener('input', () => { mensaje(''); });
document.getElementById('btnRevisar').addEventListener('click', () => mostrar('politicas'));

cont.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.borrar) {
    if (confirm('¿Eliminar este proyecto? No se puede deshacer.')) {
      proyectos = proyectos.filter(p => String(p.id) !== b.dataset.borrar);
      try { window.StickDB.borrarProyecto(b.dataset.borrar); } catch (x) {}
      if (proyectoActual && String(proyectoActual.id) === b.dataset.borrar) { proyectoActual = null; actualizarLateral(); }
      guardar();
      dibujar();
    }
  } else if (b.dataset.abrir) {
    verProyecto(b.dataset.abrir);
  }
});

botones.forEach(b => b.addEventListener('click', () => mostrar(b.dataset.vista)));
inBuscar.addEventListener('input', dibujar);
document.addEventListener('keydown', e => {
  if (e.ctrlKey && e.key.toLowerCase() === 'k') { e.preventDefault(); mostrar('dashboard'); inBuscar.focus(); }
  if (e.altKey && e.key.toLowerCase() === 'n') { e.preventDefault(); mostrar('nuevo'); }
  if (e.key === 'Escape' && document.getElementById('vista-dashboard').hidden) mostrar('dashboard');
});
dibujar();

function bannerError(txt) {
  const b = document.getElementById('banner');
  if (!b) return;
  b.textContent = '⚠️ ' + txt + '  (toca para cerrar)';
  b.hidden = false;
}
document.getElementById('banner').addEventListener('click', e => { e.currentTarget.hidden = true; });
window.addEventListener('error', e => bannerError('Error del programa: ' + e.message));
window.addEventListener('unhandledrejection', e => bannerError('Error: ' + ((e.reason && e.reason.message) || e.reason)));

function explicarError(msg) {
  const m = String(msg || '');
  const t = m.toLowerCase();
  const img = /image|imagen|imágenes/.test(t);
  let espera = '';
  const rr = m.match(/retry in ((?:\d+h)?(?:\d+m)?(?:[\d.]+s)?)/i);
  if (rr && rr[1]) {
    const h = (rr[1].match(/(\d+)h/) || [])[1];
    const mi = (rr[1].match(/(\d+)m/) || [])[1];
    const s = (rr[1].match(/([\d.]+)s/) || [])[1];
    if (h) espera = h + ' h ' + (mi || 0) + ' min';
    else if (mi) espera = mi + ' min';
    else if (s) espera = Math.ceil(Number(s)) + ' s';
  }
  if (/api key not valid|api_key_invalid|invalid api key/.test(t))
    return {titulo: 'La clave de Gemini no es válida', cuerpo:
      '<p>Google no reconoce la clave guardada. Puede estar mal copiada o haber sido eliminada.</p>' +
      '<p><b>Qué hacer:</b> entra a <b>⚙️ Configuración</b>, borra la clave, pega una nueva y pulsa <b>Guardar clave</b>.</p>'};
  if (/primero guarda tu clave/.test(t))
    return {titulo: 'Falta la clave de Gemini', cuerpo:
      '<p>Todavía no hay una clave guardada en este equipo.</p><p><b>Qué hacer:</b> entra a <b>⚙️ Configuración</b>, pega tu clave y pulsa <b>Guardar clave</b>.</p>'};
  if (/quota|exceeded|rate.?limit|resource_exhausted|cuota/.test(t)) {
    const sinCuota = /limit: 0/.test(t);
    const porMin = /per minute|por minuto/.test(t);
    const porDia = /per day|por día|por dia/.test(t);
    if (sinCuota) {
      return {titulo: img ? 'No tienes cuota para generar imágenes' : 'No tienes cuota para este modelo de Gemini', cuerpo:
        '<p>Tu clave de Gemini está en el <b>plan gratuito</b>, y para este modelo ese plan tiene un límite de <b>0 solicitudes</b>: no permite ' + (img ? 'generar imágenes' : 'usarlo') + '.</p>' +
        '<p><b>Qué puedes hacer:</b></p><ul>' +
        '<li>Activar la <b>facturación</b> de tu proyecto en Google AI Studio (aistudio.google.com) y volver a intentarlo.</li>' +
        '<li>Usar otra clave que sí tenga acceso' + (img ? ' a la generación de imágenes' : '') + '.</li></ul>' +
        (espera ? '<p class="suave">Google indica que podrías reintentar en unos ' + espera + ', pero con límite 0 es probable que siga fallando hasta cambiar de plan.</p>' : '')};
    }
    if (porMin && !porDia) {
      return {titulo: 'Demasiadas solicitudes seguidas', cuerpo:
        '<p>Se enviaron muchas solicitudes a Gemini en muy poco tiempo.</p><p><b>Qué hacer:</b> espera ' + (espera || 'un minuto') + ' y vuelve a intentarlo.</p>'};
    }
    return {titulo: 'Se agotó la cuota de Gemini', cuerpo:
      '<p>Tu clave alcanzó su límite de uso' + (porDia ? ' del día' : '') + ' para ' + (img ? 'imágenes' : 'este modelo') + '.</p>' +
      '<p><b>Qué hacer:</b> espera' + (espera ? ' unos ' + espera : ' hasta que se renueve el límite') + ', o activa la facturación en Google AI Studio (aistudio.google.com).</p>'};
  }
  if (/permission|forbidden|permission_denied|not allowed|403/.test(t))
    return {titulo: 'Tu clave no tiene permiso', cuerpo:
      '<p>Google rechazó la solicitud: la clave no tiene permiso para usar este modelo o servicio.</p><p><b>Qué hacer:</b> prueba con otra clave o revisa en Google AI Studio que el proyecto tenga acceso.</p>'};
  if (/tardó demasiado|timeout|aborted/.test(t))
    return {titulo: 'Gemini tardó demasiado', cuerpo:
      '<p>Pasaron más de 2 minutos sin recibir respuesta.</p><p><b>Qué hacer:</b> vuelve a intentarlo. Si se repite, revisa tu conexión a Internet.</p>'};
  if (/no se pudo conectar|failed to fetch|network|sin conexión|no hay conexión/.test(t))
    return {titulo: 'Sin conexión con Gemini', cuerpo:
      '<p>El programa no pudo comunicarse con Gemini.</p><p><b>Qué hacer:</b> revisa que la laptop tenga Internet y vuelve a intentarlo.</p>'};
  if (/saturados|high demand|overloaded|unavailable|try again later/.test(t))
    return {titulo: 'Gemini está saturado', cuerpo:
      '<p>Los servidores de Gemini tienen mucha demanda en este momento.</p><p><b>Qué hacer:</b> espera unos segundos y vuelve a intentarlo.</p>'};
  if (/no devolvió|no devolvi/.test(t))
    return {titulo: img ? 'Gemini no creó la imagen' : 'Gemini no devolvió un resultado completo', cuerpo:
      '<p>' + (img ? 'El modelo no entregó ninguna imagen; a veces bloquea el contenido por sus filtros de seguridad.' : 'La respuesta llegó incompleta o con un formato que no se pudo leer.') + '</p>' +
      '<p><b>Qué hacer:</b> vuelve a intentarlo.</p>'};
  return {titulo: 'No se pudo completar la acción', cuerpo:
    '<p>Gemini devolvió un error que no pude traducir.</p><p>Abre <b>Ver detalle técnico</b> para ver el mensaje original.</p>'};
}

function ventanaError(msg, extra) {
  const x = explicarError(msg);
  document.getElementById('meTitulo').textContent = '⚠️ ' + x.titulo;
  document.getElementById('meTexto').innerHTML = x.cuerpo + (extra ? '<p>' + esc(extra) + '</p>' : '');
  document.getElementById('meDetalle').textContent = String(msg || '');
  const d = document.querySelector('#modalError details');
  if (d) d.open = false;
  document.getElementById('modalError').hidden = false;
  document.getElementById('meCerrar').focus();
}
const cerrarError = () => { document.getElementById('modalError').hidden = true; };
document.getElementById('meCerrar').addEventListener('click', cerrarError);
document.getElementById('modalError').addEventListener('click', e => { if (e.target.id === 'modalError') cerrarError(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !document.getElementById('modalError').hidden) { e.stopPropagation(); cerrarError(); }
}, true);

function ajustarAlto(t) { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }
document.getElementById('mdTexto').addEventListener('input', e => ajustarAlto(e.target));
window.addEventListener('resize', () => {
  if (!document.getElementById('modalEditar').hidden) ajustarAlto(document.getElementById('mdTexto'));
});
