(() => {
  const KEY = 'stickstudio_gkey';
  const $ = id => document.getElementById(id);
  const leer = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  const enmascarar = k => k.length > 8 ? k.slice(0, 4) + '…' + k.slice(-4) : '••••';

  function estado(txt, ok) {
    const e = $('estadoClave');
    e.textContent = txt;
    e.style.color = ok === true ? '#1e9e6a' : (ok === false ? '#d64545' : '');
  }
  function tarjeta(ms, texto, clase) {
    $('pingVal').textContent = ms;
    const t = $('pingEtq');
    t.textContent = texto;
    t.className = 'etiqueta' + (clase ? ' ' + clase : '');
  }

  async function probar() {
    const k = leer();
    if (!k) { estado('Primero guarda tu clave.', false); return; }
    if (!navigator.onLine) {
      tarjeta('–', 'Sin conexión', 'sin');
      estado('No hay conexión a Internet.', false);
      return;
    }
    estado('Probando conexión…');
    const t0 = performance.now();
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(k));
      const ms = Math.round(performance.now() - t0);
      if (r.ok) {
        tarjeta(ms, ms < 400 ? 'Óptima' : (ms < 1200 ? 'Buena' : 'Lenta'), ms < 1200 ? '' : 'lenta');
        estado('Conectado a Gemini en ' + ms + ' ms.', true);
      } else {
        const d = await r.json().catch(() => ({}));
        const m = (d.error && d.error.message) || ('Error ' + r.status);
        tarjeta('–', 'Sin acceso', 'sin');
        estado('Gemini respondió: ' + m, false);
      }
    } catch (e) {
      tarjeta('–', 'Sin conexión', 'sin');
      estado('No se pudo conectar. Revisa tu Internet.', false);
    }
  }

  $('btnVer').addEventListener('click', () => {
    const i = $('gkey');
    const ver = i.type === 'password';
    i.type = ver ? 'text' : 'password';
    $('btnVer').textContent = ver ? 'Ocultar' : 'Mostrar';
  });

  $('btnGuardarClave').addEventListener('click', () => {
    const v = $('gkey').value.trim();
    if (!v) { estado('Escribe o pega tu clave.', false); $('gkey').focus(); return; }
    try { localStorage.setItem(KEY, v); } catch (e) { estado('No se pudo guardar la clave.', false); return; }
    $('gkey').value = '';
    $('gkey').type = 'password';
    $('btnVer').textContent = 'Mostrar';
    estado('Clave guardada: ' + enmascarar(v), true);
    probar();
  });

  $('btnProbar').addEventListener('click', probar);

  $('btnBorrarClave').addEventListener('click', () => {
    if (!leer()) { estado('No hay clave guardada.', false); return; }
    if (confirm('¿Borrar la clave guardada en este equipo?')) {
      try { localStorage.removeItem(KEY); } catch (e) {}
      estado('Clave borrada.');
      tarjeta('–', 'Sin clave', 'sin');
    }
  });

  $('gkey').addEventListener('keydown', e => { if (e.key === 'Enter') $('btnGuardarClave').click(); });

  const k = leer();
  if (k) { estado('Clave guardada: ' + enmascarar(k), true); setTimeout(probar, 500); }
  else { estado('Aún no hay clave guardada.'); tarjeta('–', 'Sin clave', 'sin'); }
})();
