(() => {
  const CLAVE = 'stickstudio_tema';
  const AJ = 'stickstudio_ajustes';
  const POR_DEFECTO = {acento: null, esq: null, anim: true, foco: false, blur: false};
  const $ = id => document.getElementById(id);

  // [id, nombre, fondo, tarjeta, texto, suave, acento, acento2, borde, oscuro]
  const BASE = [
    ['original', 'Original (claro)'],
    ['noche', 'Noche dorada', '#0a1b44', '#12285f', '#f6f1e0', '#aab4d0', '#f2c230', '#f7d560', '#24407f', '#0b1f4b'],
    ['bosque', 'Bosque esmeralda', '#0b2a1f', '#123a2b', '#eaf6ee', '#9cc7ad', '#7ddc8a', '#b6f0bd', '#1f5a42', '#0b2a1f'],
    ['atardecer', 'Atardecer coral', '#2a0f2e', '#3d1a44', '#fff0e6', '#d2a8c8', '#ff9a56', '#ffc27a', '#5a2a63', '#2a0f2e'],
    ['oceano', 'Océano turquesa', '#062a3a', '#0c3d52', '#e8f8fb', '#9cc7d2', '#3ed0e0', '#8fe8f0', '#14586f', '#062a3a'],
    ['carbon', 'Carbón y plata', '#151517', '#222226', '#f4f4f6', '#9a9aa2', '#c9ced6', '#e6e9ee', '#3a3a40', '#151517'],
    ['marfil', 'Marfil solar', '#fbf6e9', '#ffffff', '#0b1f4b', '#5a6785', '#d9a406', '#f2c230', '#eadfbd', '#0b1f4b'],
    ['rubi', 'Rubí imperial', '#2c0914', '#420e1e', '#fff0f4', '#d8a7b5', '#ff5c8a', '#ff8fab', '#6e1a34', '#2c0914'],
    ['amatista', 'Amatista nocturna', '#1b1035', '#2a1952', '#f4efff', '#b8a6df', '#b388ff', '#d1b3ff', '#482b8a', '#1b1035'],
    ['arena', 'Arena del desierto', '#2e2414', '#44351e', '#fcf6e8', '#d4c29a', '#eab349', '#f5ca73', '#6b5431', '#2e2414'],
    ['glaciar', 'Glaciar ártico', '#0b2230', '#13364b', '#f0f9ff', '#9bc6de', '#66d9ff', '#99e6ff', '#215878', '#0b2230'],
    ['rojo_neon', 'Rojo neón', '#0a0406', '#16070b', '#fff1f3', '#c99aa3', '#ff1e38', '#ff5266', '#230a12', '#0a0406']
  ];

  const VIDRIO = [
    {id: 'cristal_claro', nombre: 'Cristal líquido claro', claro: true, p: ['#e6edf7', '#3b82f6', '#1b2a44'], v: {
      '--fondo': '#e6edf7',
      '--fondo-g': 'radial-gradient(1100px 560px at 8% -5%, rgba(255,255,255,.95), transparent 60%), radial-gradient(900px 520px at 100% 105%, rgba(170,205,245,.75), transparent 58%), linear-gradient(160deg,#eef3fa,#dce6f3)',
      '--tarjeta': 'rgba(255,255,255,.58)', '--dialogo': '#f3f7fc', '--texto': '#1b2a44', '--suave': '#5b6b86',
      '--borde': 'rgba(110,140,185,.32)', '--azul': '#3b82f6', '--morado': '#6aa9ff', '--onac': '#ffffff', '--hover': 'rgba(255,255,255,.7)',
      '--rc': '22px', '--rb': '999px', '--bft': 'blur(18px) saturate(1.5)',
      '--brillo': '0 10px 30px rgba(70,105,160,.18), inset 0 1px 1px rgba(255,255,255,.95)',
      '--aura': '0 4px 14px rgba(70,105,160,.16), inset 0 1px 1px rgba(255,255,255,.95)',
      '--glow': '0 6px 18px rgba(59,130,246,.38), inset 0 1px 1px rgba(255,255,255,.5)'
    }},
    {id: 'cristal_pastel', nombre: 'Cristal pastel', claro: true, p: ['#f1e9e3', '#7c6cf2', '#2a2540'], v: {
      '--fondo': '#efe8e3',
      '--fondo-g': 'radial-gradient(900px 560px at 95% 0%, rgba(160,175,215,.55), transparent 60%), radial-gradient(800px 560px at 0% 100%, rgba(255,205,180,.65), transparent 60%), linear-gradient(160deg,#f5eee8,#e8e3ee)',
      '--tarjeta': 'rgba(255,255,255,.55)', '--dialogo': '#f6f1ee', '--texto': '#2a2540', '--suave': '#6b6585',
      '--borde': 'rgba(130,120,170,.3)', '--azul': '#7c6cf2', '--morado': '#4fc3a9', '--onac': '#ffffff', '--hover': 'rgba(255,255,255,.7)',
      '--rc': '24px', '--rb': '999px', '--bft': 'blur(16px) saturate(1.4)',
      '--brillo': '0 10px 30px rgba(110,90,170,.16), inset 0 1px 1px rgba(255,255,255,.95)',
      '--aura': '0 4px 14px rgba(110,90,170,.16), inset 0 1px 1px rgba(255,255,255,.95)',
      '--glow': '0 6px 18px rgba(124,108,242,.4), inset 0 1px 1px rgba(255,255,255,.5)'
    }},
    {id: 'cristal_oscuro', nombre: 'Cristal líquido oscuro', claro: false, p: ['#0b0a24', '#7c5cff', '#35d0ff'], v: {
      '--fondo': '#0b0a24',
      '--fondo-g': 'radial-gradient(900px 600px at 0% 105%, rgba(255,115,60,.38), transparent 55%), radial-gradient(900px 600px at 100% -5%, rgba(60,110,255,.5), transparent 55%), linear-gradient(160deg,#0a0820,#18114c)',
      '--tarjeta': 'rgba(40,32,105,.45)', '--dialogo': '#1a1652', '--texto': '#f4f1ff', '--suave': '#b9b3e6',
      '--borde': 'rgba(160,140,255,.45)', '--azul': '#7c5cff', '--morado': '#35d0ff', '--onac': '#ffffff', '--hover': 'rgba(124,92,255,.22)', '--rojo': '#ff9b7a',
      '--rc': '22px', '--rb': '999px', '--bft': 'blur(18px) saturate(1.4)',
      '--brillo': '0 12px 36px rgba(0,0,0,.45), inset 0 1px 1px rgba(255,255,255,.16)',
      '--aura': 'inset 0 1px 1px rgba(255,255,255,.14)',
      '--glow': '0 0 20px rgba(124,92,255,.6)'
    }},
    {id: 'neon_cristal', nombre: 'Neón brillante', claro: false, p: ['#090b12', '#1fb6ff', '#a855f7'], v: {
      '--fondo': '#090b12',
      '--fondo-g': 'radial-gradient(1000px 600px at 15% 0%, #1b2140, transparent 60%), linear-gradient(180deg,#0c0f1a,#07080d)',
      '--tarjeta': 'rgba(14,17,28,.92)', '--dialogo': '#0e111c', '--texto': '#f2f5ff', '--suave': '#98a2c4',
      '--borde': 'rgba(70,140,255,.5)', '--azul': '#1fb6ff', '--morado': '#a855f7', '--onac': '#ffffff', '--hover': 'rgba(45,212,255,.14)', '--rojo': '#ff8a7a',
      '--rc': '22px', '--rb': '999px',
      '--brillo': '0 0 22px rgba(45,212,255,.12), inset 0 1px 1px rgba(255,255,255,.1)',
      '--aura': '0 0 12px rgba(45,212,255,.4), inset 0 1px 1px rgba(255,255,255,.12)',
      '--glow': '0 0 22px rgba(168,85,247,.65)'
    }},
    {id: 'gamer', nombre: 'Panel gamer', claro: false, p: ['#16171b', '#ff6a2b', '#ff3d81'], v: {
      '--fondo': '#16171b',
      '--fondo-g': 'linear-gradient(160deg,#1b1c21,#121317)',
      '--tarjeta': '#23252b', '--dialogo': '#23252b', '--texto': '#f1f1f4', '--suave': '#8f93a3',
      '--borde': '#2f323a', '--azul': '#ff6a2b', '--morado': '#ff3d81', '--onac': '#ffffff', '--hover': '#2c2f37', '--rojo': '#ff9b7a',
      '--rc': '18px', '--rb': '12px',
      '--brillo': '0 12px 26px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.05)',
      '--aura': 'inset 0 1px 0 rgba(255,255,255,.05), 0 4px 10px rgba(0,0,0,.3)',
      '--glow': '0 6px 20px rgba(255,90,70,.45)'
    }},
    {id: 'vidrio', nombre: 'Vidrio esmerilado', claro: true, p: ['#b9b5ae', '#2a2c32', '#ffffff'], v: {
      '--fondo': '#a9a59f',
      '--fondo-g': 'radial-gradient(900px 620px at 28% 18%, rgba(255,255,255,.55), transparent 62%), linear-gradient(135deg,#bfbbb4,#8f8c87)',
      '--tarjeta': 'rgba(255,255,255,.4)', '--dialogo': '#e8e6e2', '--texto': '#232327', '--suave': '#55555c',
      '--borde': 'rgba(255,255,255,.6)', '--azul': '#2a2c32', '--morado': '#4a4d57', '--onac': '#ffffff', '--hover': 'rgba(255,255,255,.55)',
      '--rc': '26px', '--rb': '999px', '--bft': 'blur(28px) saturate(1.6)',
      '--brillo': '0 14px 40px rgba(40,38,34,.22), inset 0 1px 1px rgba(255,255,255,.7)',
      '--aura': 'inset 0 1px 1px rgba(255,255,255,.7)',
      '--glow': '0 6px 18px rgba(30,30,34,.35)'
    }},
    {id: 'coral_cristal', nombre: 'Coral oscuro', claro: false, p: ['#14171c', '#ff6b5b', '#eef1f6'], v: {
      '--fondo': '#14171c',
      '--fondo-g': 'radial-gradient(900px 520px at 18% -5%, rgba(120,150,195,.28), transparent 60%), linear-gradient(160deg,#1c2129,#0f1216)',
      '--tarjeta': 'rgba(40,46,58,.62)', '--dialogo': '#232a35', '--texto': '#eef1f6', '--suave': '#9aa3b2',
      '--borde': 'rgba(255,255,255,.13)', '--azul': '#ff6b5b', '--morado': '#ff9a82', '--onac': '#ffffff', '--hover': 'rgba(255,107,91,.16)', '--rojo': '#ff9b7a',
      '--rc': '20px', '--rb': '14px', '--bft': 'blur(18px) saturate(1.3)',
      '--brillo': '0 12px 34px rgba(0,0,0,.4), inset 0 1px 1px rgba(255,255,255,.08)',
      '--aura': 'inset 0 1px 1px rgba(255,255,255,.08)',
      '--glow': '0 0 20px rgba(255,107,91,.5)'
    }}
  ];

  const LISTA_BASE = BASE.map(t => ({id: t[0], nombre: t[1], p: t.length > 2 ? [t[2], t[6], t[4]] : ['#f4f6fb', '#4a6cf7', '#1b2340']}));
  const ACENTOS = [['Azul', '#3b82f6'], ['Verde', '#22c55e'], ['Amarillo', '#eab308'], ['Naranja', '#f97316'], ['Rojo', '#ef4444'], ['Magenta', '#d946ef'], ['Violeta', '#8b5cf6'], ['Turquesa', '#06b6d4'], ['Coral', '#ff6b5b']];
  const VARS = ['--fondo', '--fondo-g', '--tarjeta', '--dialogo', '--texto', '--suave', '--azul', '--morado', '--borde', '--onac', '--hover', '--rojo', '--rc', '--rb', '--bft', '--brillo', '--aura', '--glow'];

  let aj = Object.assign({}, POR_DEFECTO);
  try { aj = Object.assign({}, POR_DEFECTO, JSON.parse(localStorage.getItem(AJ) || '{}')); } catch (e) {}
  const guardarAj = () => { try { localStorage.setItem(AJ, JSON.stringify(aj)); } catch (e) {} };
  const actual = () => document.documentElement.getAttribute('data-tema') || 'original';
  const marca = (n, on) => { const r = document.documentElement; if (on) r.setAttribute(n, ''); else r.removeAttribute(n); };
  const lum = h => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };

  function varsBase(t) {
    return {'--fondo': t[2], '--tarjeta': t[3], '--texto': t[4], '--suave': t[5], '--azul': t[6], '--morado': t[7], '--borde': t[8], '--onac': t[9],
      '--rojo': t[0] === 'marfil' ? '#b3341a' : '#ff9b7a',
      '--hover': 'color-mix(in srgb, ' + t[6] + ' 14%, ' + t[3] + ')'};
  }

  function aplicarAjustes() {
    const r = document.documentElement;
    if (aj.acento) {
      r.style.setProperty('--azul', aj.acento);
      r.style.setProperty('--morado', 'color-mix(in srgb, ' + aj.acento + ' 70%, #ffffff)');
      r.style.setProperty('--onac', lum(aj.acento) > 0.62 ? '#1b1b1b' : '#ffffff');
    }
    if (aj.esq !== null) {
      r.style.setProperty('--rc', aj.esq + 'px');
      r.style.setProperty('--rb', Math.round(aj.esq * 0.8) + 'px');
    }
    marca('data-anim', aj.anim);
    marca('data-foco', aj.foco);
    marca('data-blur', aj.blur);
  }

  function sincronizar() {
    const act = actual();
    document.querySelectorAll('.tema-b').forEach(b => {
      const on = b.dataset.tema === act;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('.ok').textContent = on ? '✓' : '';
    });
    document.querySelectorAll('.acento').forEach(b => {
      const on = (b.dataset.acento || null) === aj.acento;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const sl = $('esq');
    if (sl) {
      const base = aj.esq !== null ? aj.esq : (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--rc'), 10) || 12);
      sl.value = base;
      $('esqVal').textContent = aj.esq !== null ? base + ' px' : 'del tema (' + base + ' px)';
    }
    document.querySelectorAll('.sw').forEach(b => b.setAttribute('aria-checked', String(!!aj[b.dataset.sw])));
  }

  function aplicar(id) {
    const r = document.documentElement;
    VARS.forEach(v => r.style.removeProperty(v));
    let claro = true, v = {};
    const g = VIDRIO.find(x => x.id === id);
    if (g) { v = g.v; claro = !!g.claro; }
    else {
      const t = BASE.find(x => x[0] === id) || BASE[0];
      id = t[0];
      if (t.length > 2) { v = varsBase(t); claro = t[0] === 'marfil'; }
    }
    Object.keys(v).forEach(k => r.style.setProperty(k, v[k]));
    r.style.colorScheme = claro ? 'light' : 'dark';
    r.setAttribute('data-tema', id);
    try { localStorage.setItem(CLAVE, id); } catch (e) {}
    aplicarAjustes();
    sincronizar();
  }

  const boton = t => '<button type="button" class="tema-b" data-tema="' + t.id + '" aria-pressed="false"><span class="puntos">' +
    t.p.map(c => '<i style="background:' + c + '"></i>').join('') + '</span><b>' + t.nombre + '</b><span class="ok"></span></button>';
  const fila = (k, titulo, sub) => '<div class="fila-sw"><div><b>' + titulo + '</b><small>' + sub + '</small></div><button type="button" class="sw" role="switch" aria-checked="false" aria-label="' + titulo + '" data-sw="' + k + '"></button></div>';

  function tarjeta() {
    const main = document.querySelector('#vista-config .contenido');
    if (!main) return;
    const c = document.createElement('div');
    c.className = 'tarjeta';
    c.style.cssText = 'max-width:640px;margin-top:14px';
    c.innerHTML =
      '<h3>Tema de la interfaz</h3><p class="suave">Elige los colores y el estilo del programa. Todo se guarda en este equipo.</p>' +
      '<div class="lbl2">Colores</div><div class="temas">' + LISTA_BASE.map(boton).join('') + '</div>' +
      '<div class="lbl2">Cristal y neón</div><div class="temas">' + VIDRIO.map(boton).join('') + '</div>' +
      '<div class="lbl2">Color de acento</div><div class="acentos">' +
        ACENTOS.map(a => '<button type="button" class="acento" data-acento="' + a[1] + '" aria-label="' + a[0] + '" title="' + a[0] + '" style="background:' + a[1] + '"></button>').join('') +
        '<button type="button" class="acento del-tema" data-acento="">Del tema</button></div>' +
      '<div class="lbl2">Esquinas: <span id="esqVal"></span></div><input type="range" id="esq" min="4" max="26" step="1" aria-label="Redondez de las esquinas">' +
      '<div class="lbl2">Efectos</div>' +
      fila('anim', 'Animaciones suaves', 'Transiciones fluidas al pasar el cursor y pulsar.') +
      fila('foco', 'Anillos de foco resaltados', 'Resalta con más fuerza lo seleccionado con el teclado.') +
      fila('blur', 'Desenfoque de cristal', 'Vidrio esmerilado en los temas de cristal. Usa más recursos: actívalo solo si va fluido.') +
      '<div style="margin-top:12px"><button type="button" class="boton" id="btnRestablecer">Restablecer ajustes</button></div>';
    main.appendChild(c);
    c.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.tema) aplicar(b.dataset.tema);
      else if (b.dataset.acento !== undefined) {
        const v = b.dataset.acento || null;
        aj.acento = (aj.acento === v) ? null : v;
        guardarAj();
        aplicar(actual());
      } else if (b.dataset.sw) {
        aj[b.dataset.sw] = !aj[b.dataset.sw];
        guardarAj();
        aplicarAjustes();
        sincronizar();
      } else if (b.id === 'btnRestablecer') {
        aj = Object.assign({}, POR_DEFECTO);
        guardarAj();
        aplicar(actual());
      }
    });
    c.addEventListener('input', e => {
      if (e.target.id === 'esq') {
        aj.esq = Number(e.target.value);
        guardarAj();
        aplicarAjustes();
        sincronizar();
      }
    });
  }

  tarjeta();
  let guardado = 'original';
  try { guardado = localStorage.getItem(CLAVE) || 'original'; } catch (e) {}
  aplicar(guardado);
})();
