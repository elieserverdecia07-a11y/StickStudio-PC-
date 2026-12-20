(() => {
  const AUTOR = 'Elieser Verdecia Silveira';
  const main = document.querySelector('#vista-config .contenido');
  if (!main) return;
  const ver = window.STICK_VERSION || '—';
  const ua = navigator.userAgent;
  const mE = /Electron\/([\d.]+)/.exec(ua);
  const mW = /Windows NT ([\d.]+)/.exec(ua);
  const motor = mE ? 'Electron ' + mE[1] : 'Navegador web';
  const sistema = mW ? 'Windows (NT ' + mW[1] + ')' : (navigator.platform || 'desconocido');

  const c = document.createElement('div');
  c.className = 'tarjeta';
  c.style.marginTop = '14px';
  c.innerHTML =
    '<h3>Acerca de</h3>' +
    '<div class="acerca-cab"><img src="icono.png" alt="" width="64" height="64"><div>' +
      '<b style="font-size:16px">StickStudio</b>' +
      '<p class="suave">Estudio de animación Stickman para YouTube y Reels</p>' +
      '<p>Versión <b>' + ver + '</b></p></div></div>' +
    '<div class="acerca-grid">' +
      '<span>Autor</span><span>' + AUTOR + '</span>' +
      '<span>Motor</span><span>' + motor + '</span>' +
      '<span>Sistema</span><span>' + sistema + '</span>' +
      '<span>Proyectos guardados</span><span id="acProy">0</span>' +
      '<span>Tus datos</span><span>Se guardan solo en este equipo</span>' +
      '<span>Inteligencia artificial</span><span>API de Gemini (Google), con tu propia clave</span>' +
    '</div>' +
    '<div class="lbl2">Atajos de teclado</div>' +
    '<div class="atajos">' +
      '<span><kbd>Alt</kbd> + <kbd>N</kbd> Nuevo proyecto</span>' +
      '<span><kbd>Ctrl</kbd> + <kbd>K</kbd> Buscar proyecto</span>' +
      '<span><kbd>Esc</kbd> Cerrar ventana o volver a Inicio</span>' +
      '<span><kbd>Ctrl</kbd> + <kbd>Enter</kbd> Guardar al editar</span>' +
      '<span><kbd>Alt</kbd> + <kbd>F4</kbd> Salir</span>' +
    '</div>' +
    '<div class="lbl2">Ayuda</div>' +
    '<p class="suave">Si algo falla, abre el menú Ayuda → Mostrar registro de errores y envía ese archivo.</p>' +
    '<div style="margin-top:10px"><button type="button" class="boton" id="btnCopiarInfo">Copiar información del programa</button></div>';
  main.appendChild(c);

  function proyectos() {
    try { return (JSON.parse(localStorage.getItem('stickstudio_proyectos')) || []).length; } catch (e) { return 0; }
  }
  function actualizar() { document.getElementById('acProy').textContent = proyectos(); }
  actualizar();
  const vista = document.getElementById('vista-config');
  if (vista && window.MutationObserver) new MutationObserver(actualizar).observe(vista, {attributes: true, attributeFilter: ['hidden']});

  document.getElementById('btnCopiarInfo').addEventListener('click', async e => {
    const b = e.currentTarget;
    const txt = 'StickStudio ' + ver + '\nMotor: ' + motor + '\nSistema: ' + sistema + '\nProyectos guardados: ' + proyectos() +
      '\nTema: ' + (document.documentElement.getAttribute('data-tema') || 'original');
    try { await navigator.clipboard.writeText(txt); b.textContent = '¡Copiado!'; }
    catch (x) { b.textContent = 'No se pudo copiar'; }
    setTimeout(() => { b.textContent = 'Copiar información del programa'; }, 1600);
  });
})();
