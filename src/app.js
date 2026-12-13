const CLAVE = 'stickstudio_proyectos';
let proyectos = [];
try { proyectos = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { proyectos = []; }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(proyectos)); } catch (e) {} };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const DURS = [[5, '5 bloques de 60 s'], [10, '10 bloques de 60 s'], [20, '10 bloques de 120 s']];
const ritmos = dur => [
  ['dinamico', 'Dinámico', dur === 20 ? '4 tomas · 30 s' : '3 tomas · 20 s'],
  ['agil', 'Muy ágil', dur === 20 ? '6 tomas · 20 s' : '4 tomas · 15 s']
];
const PUBLICOS = [
  ['ninos', 'Para niños', 'Lenguaje sencillo, claro y fácil de entender para un niño'],
  ['adultos', 'Para adultos', 'Análisis profundo, contexto complejo y vocabulario adulto']
];
const NOMBRES = {dashboard:'Inicio', nuevo:'Nuevo Proyecto', escenas:'Escenas y Guion', prompts:'Prompts de Imagen', animaciones:'Animaciones', voz:'Voz en Off', exportar:'Exportar Proyecto', politicas:'Políticas YouTube', config:'Configuración'};

let S = {fmt:'16:9', dur:5, ritmo:'dinamico', publico:'ninos'};
const inBuscar = document.getElementById('buscar');
const inTema = document.getElementById('tema');
const cont = document.getElementById('proyectos');
const aviso = document.getElementById('aviso');
const botones = document.querySelectorAll('.menu button');

function resumen(p) {
  if (p.fmt === '9:16') return 'Reels 9:16 · 6 escenas de 10 s';
  if (p.fmt === '16:9') {
    const d = DURS.find(x => x[0] === p.dur);
    const r = ritmos(p.dur).find(x => x[0] === p.ritmo);
    return 'YouTube 16:9 · ' + (d ? d[1] : '') + ' · ' + (r ? r[1] : '');
  }
  return 'Duración: ' + p.duracion + ' min';
}

function dibujar() {
  const q = inBuscar.value.trim().toLowerCase();
  const lista = proyectos.filter(p => p.nombre.toLowerCase().includes(q));
  document.getElementById('contador').textContent =
    proyectos.length + (proyectos.length === 1 ? ' proyecto' : ' proyectos');
  if (!lista.length) {
    cont.innerHTML = '<div class="vacio">' +
      (proyectos.length ? 'No se encontraron proyectos con ese nombre.' : 'Aún no hay proyectos guardados. Usa «Nuevo Proyecto» en el menú para empezar.') +
      '</div>';
    return;
  }
  cont.innerHTML = lista.map(p => {
    const pub = p.publico ? '<p class="suave">Público: ' + (p.publico === 'ninos' ? 'niños' : 'adultos') + '</p>' : '';
    return `<div class="tarjeta proyecto">
      <h3>🎞️ ${esc(p.nombre)}</h3>
      <p class="suave">Creado: ${esc(p.fecha)}</p>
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
      DURS.map(d => opcion('dur', d[0], d[1], d[0] + ' minutos', S.dur === d[0])).join('') + '</div>';
    h += '<div class="lbl">Ritmo</div><div class="opciones">' +
      ritmos(S.dur).map(r => opcion('ritmo', r[0], r[1], r[2], S.ritmo === r[0])).join('') + '</div>';
  }
  h += '<div class="lbl">Público / nivel de comprensión</div><div class="opciones">' +
    PUBLICOS.map(p => opcion('publico', p[0], p[1], p[2], S.publico === p[0])).join('') + '</div>';
  document.getElementById('zonaOpciones').innerHTML = h;
}

document.getElementById('zonaOpciones').addEventListener('click', e => {
  const b = e.target.closest('.opcion');
  if (!b) return;
  const g = b.dataset.grupo, v = b.dataset.valor;
  S[g] = g === 'dur' ? Number(v) : v;
  dibujarOpciones();
  const igual = document.querySelector(`.opcion[data-grupo="${g}"][data-valor="${v}"]`);
  if (igual) igual.focus();
});

function mostrar(v) {
  const id = (v === 'dashboard' || v === 'nuevo') ? v : 'pronto';
  document.querySelectorAll('.vista').forEach(s => { s.hidden = s.id !== 'vista-' + id; });
  botones.forEach(b => b.classList.toggle('activo', b.dataset.vista === v));
  if (id === 'pronto') document.getElementById('tituloPronto').textContent = NOMBRES[v] || v;
  if (v === 'nuevo') {
    S = {fmt:'16:9', dur:5, ritmo:'dinamico', publico:'ninos'};
    inTema.value = '';
    aviso.textContent = '';
    dibujarOpciones();
    inTema.focus();
  }
  if (v === 'dashboard') dibujar();
}

function avisoToast(texto) {
  const t = document.getElementById('toast');
  t.textContent = texto;
  t.hidden = false;
  setTimeout(() => { t.hidden = true; }, 3000);
}

function crear() {
  const tema = inTema.value.trim();
  if (!tema) {
    aviso.textContent = 'Escribe el tema de la historia.';
    inTema.focus();
    return;
  }
  proyectos.unshift({
    id: Date.now(),
    nombre: tema.slice(0, 60),
    fecha: new Date().toLocaleDateString('es-ES'),
    fmt: S.fmt,
    dur: S.fmt === '16:9' ? S.dur : null,
    ritmo: S.fmt === '16:9' ? S.ritmo : null,
    publico: S.publico
  });
  guardar();
  inBuscar.value = '';
  mostrar('dashboard');
  avisoToast('Proyecto creado: ' + tema.slice(0, 40));
}

document.getElementById('btnGenerar').addEventListener('click', crear);
inTema.addEventListener('keydown', e => { if (e.key === 'Enter') crear(); });
inTema.addEventListener('input', () => { aviso.textContent = ''; });
document.getElementById('btnRevisar').addEventListener('click', () => mostrar('politicas'));

cont.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.borrar) {
    if (confirm('¿Eliminar este proyecto? No se puede deshacer.')) {
      proyectos = proyectos.filter(p => String(p.id) !== b.dataset.borrar);
      guardar();
      dibujar();
    }
  } else if (b.dataset.abrir) {
    alert('Aquí se abrirá el proyecto (lo construimos en una fase próxima).');
  }
});

botones.forEach(b => b.addEventListener('click', () => mostrar(b.dataset.vista)));
inBuscar.addEventListener('input', dibujar);
document.addEventListener('keydown', e => {
  if (e.ctrlKey && e.key.toLowerCase() === 'k') { e.preventDefault(); mostrar('dashboard'); inBuscar.focus(); }
  if (e.altKey && e.key.toLowerCase() === 'n') { e.preventDefault(); mostrar('nuevo'); }
  if (e.key === 'Escape' && !document.getElementById('vista-dashboard').hidden === false) mostrar('dashboard');
});
dibujar();
