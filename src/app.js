const CLAVE = 'stickstudio_proyectos';
let proyectos = [];
try { proyectos = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { proyectos = []; }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(proyectos)); } catch (e) {} };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const inBuscar = document.getElementById('buscar');
const cont = document.getElementById('proyectos');
const modal = document.getElementById('modal');
const inNombre = document.getElementById('nombre');

function dibujar() {
  const q = inBuscar.value.trim().toLowerCase();
  const lista = proyectos.filter(p => p.nombre.toLowerCase().includes(q));
  document.getElementById('contador').textContent =
    proyectos.length + (proyectos.length === 1 ? ' proyecto' : ' proyectos');
  if (!lista.length) {
    cont.innerHTML = '<div class="vacio">' +
      (proyectos.length ? 'No se encontraron proyectos con ese nombre.' : 'Aún no hay proyectos guardados. Pulsa «Crear proyecto» para empezar.') +
      '</div>';
    return;
  }
  cont.innerHTML = lista.map(p =>
    `<div class="tarjeta proyecto">
      <h3>🎞️ ${esc(p.nombre)}</h3>
      <p class="suave">Creado: ${esc(p.fecha)}</p>
      <p>Duración: ${p.duracion} min · ${p.duracion} bloques</p>
      <div class="acciones">
        <button class="boton primario" data-abrir="${p.id}">Abrir</button>
        <button class="boton peligro" data-borrar="${p.id}">Eliminar</button>
      </div>
    </div>`).join('');
}

function abrirModal() { modal.hidden = false; inNombre.value = ''; inNombre.focus(); }
function cerrarModal() { modal.hidden = true; }

document.getElementById('btnCancelar').addEventListener('click', cerrarModal);
document.getElementById('formNuevo').addEventListener('submit', e => {
  e.preventDefault();
  const nombre = inNombre.value.trim();
  if (!nombre) return;
  proyectos.unshift({
    id: Date.now(),
    nombre,
    duracion: Number(document.getElementById('duracion').value),
    fecha: new Date().toLocaleDateString('es-ES')
  });
  guardar();
  cerrarModal();
  inBuscar.value = '';
  dibujar();
});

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
    alert('Aquí se abrirá el proyecto (lo construimos en la siguiente fase).');
  }
});

const botones = document.querySelectorAll('.menu button');
botones.forEach(b => b.addEventListener('click', () => {
  botones.forEach(x => x.classList.remove('activo'));
  b.classList.add('activo');
  if (b.dataset.vista === 'nuevo') abrirModal();
}));

inBuscar.addEventListener('input', dibujar);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !modal.hidden) cerrarModal();
  if (e.ctrlKey && e.key.toLowerCase() === 'k') { e.preventDefault(); inBuscar.focus(); }
});
dibujar();
