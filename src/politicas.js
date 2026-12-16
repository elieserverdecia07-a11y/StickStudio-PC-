(() => {
  const $ = id => document.getElementById(id);
  const REGLAS = {
    version: '2026.1',
    bloqueo: [
      {cat: 'Violencia gráfica / gore', re: /\b(sangre\s+abundante|desmembr\w*|mutilaci\w*|decapit\w*|cad[aá]ver\w*|v[ií]sceras|tortura\w*|masacre|ba[nñ]o\s+de\s+sangre|heridas?\s+abiertas?|gore|ejecutar\s+a\s+sangre|disparar\s+a\s+matar)\b/gi},
      {cat: 'Autolesión o peligro grave', re: /\b(suicidi\w*|autolesi\w*|cortarse\s+las\s+venas|quitarse\s+la\s+vida|fabricar\s+(?:una\s+)?bomba|explosivo\s+casero)\b/gi},
      {cat: 'Contenido sexual / desnudez', re: /\b(pornograf\w*|desnudez|desnudo\s+expl[ií]cito|sexo\s+expl[ií]cito|acto\s+sexual|er[oó]tic\w*)\b/gi},
      {cat: 'Odio, acoso o extremismo', re: /\b(supremac[ií]a\s+racial|limpieza\s+[eé]tnica|terroris\w+|exterminar\s+a\s+los|esv[aá]stica)\b/gi}
    ],
    aviso: [
      {cat: 'Violencia dramatizada / armas (riesgo de ícono amarillo)', re: /\b(sangre|sangrient\w*|matar|asesin\w*|cad[aá]ver|herid\w+|golpiza|apu[nñ]al\w*|espada\s+ensangrentada|arma\s+apuntando|disparo\w*|guerra\s+cruenta|brutal\s+batalla|cr[aá]neo\s+roto|piedra\s+en\s+la\s+frente)\b/gi,
       consejo: 'Sustituye detalles crudos por acción épica o simbólica (por ejemplo, duelo decisivo, tensión dramática, victoria histórica).'},
      {cat: 'Lenguaje fuerte / tono sensacionalista', re: /\b(maldit\w*|idiota\w*|est[uú]pid\w*|mierda|carajo|puta\w*|infierno\s+sangriento|muerte\s+horrible)\b/gi,
       consejo: 'Usa lenguaje narrativo limpio, especialmente en el título, la miniatura y los primeros 30 segundos.'},
      {cat: 'Fotorrealismo / posible etiqueta de IA', re: /\b(fotorrealista|fotograf[ií]a\s+real|imagen\s+real|ultra\s+realista|hyperrealistic|photorealistic|persona\s+real)\b/gi,
       consejo: 'Mantén el estilo ilustración 2D Stickman; si parece real, YouTube exige la etiqueta de contenido alterado o sintético.'}
    ],
    reemplazos: [
      [/\bbatalla\s+sangrienta\b/gi, 'enfrentamiento épico'],
      [/\bguerra\s+sangrienta\b/gi, 'conflicto histórico'],
      [/\bmatar\s+a\b/gi, 'vencer a'],
      [/\basesinar\s+a\b/gi, 'derrotar a'],
      [/\bcon\s+sangre\b/gi, 'con intensidad dramática'],
      [/\bsangre\b/gi, 'polvo y tensión'],
      [/\bheridas?\s+graves?\b/gi, 'agotamiento tras el duelo'],
      [/\bcad[aá]ver(?:es)?\b/gi, 'guerrero caído en la distancia'],
      [/\bdesmembr\w*/gi, 'derrotado'],
      [/\bmutilaci\w*/gi, 'impacto'],
      [/\bdecapit\w*/gi, 'derrota final'],
      [/\bbrutal\b/gi, 'intenso'],
      [/\bfotorrealista\b/gi, 'ilustración 2D estilizada'],
      [/\bphotorealistic\b/gi, '2D animated illustration']
    ]
  };

  const negado = (t, i) => /\b(?:sin|ni|cero|evita|evitar|nunca|no)\s+(?:[^\s.,;:]+\s+){0,3}$/i.test(t.slice(Math.max(0, i - 40), i));
  const corto = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n).trimEnd() + '…' : s; };

  function buscar(area, texto, critico) {
    const t = String(texto || '').trim();
    const out = [];
    if (!t) return out;
    const hallar = (reglas, nivel) => reglas.forEach(r => {
      const terminos = new Set();
      for (const m of t.matchAll(r.re)) {
        if (!negado(t, m.index)) terminos.add(m[0].toLowerCase());
      }
      if (terminos.size) out.push({
        nivel: nivel,
        area: area,
        cat: r.cat + (nivel === 'aviso' && critico ? ' (zona crítica: inicio o miniatura)' : ''),
        terminos: Array.from(terminos),
        consejo: nivel === 'bloqueo' ? 'Elimina o reformula estos términos antes de generar o publicar.' : r.consejo
      });
    });
    hallar(REGLAS.bloqueo, 'bloqueo');
    hallar(REGLAS.aviso, 'aviso');
    return out;
  }

  function campos(p) {
    const a = [];
    const add = (area, obj, clave, critico) => { if (obj && obj[clave]) a.push({area: area, obj: obj, clave: clave, critico: critico}); };
    add('Título', p, 'titulo', true);
    if (p.fmt === '16:9') add('Prompt de miniatura', p, 'mini', true);
    add('Publicación', p, 'publicacion', false);
    p.escenas.forEach((e, i) => {
      const c = i === 0, n = i + 1, multi = e.subs.length > 1;
      add('Escena ' + n + ' (Descripción)', e, 'desc', c);
      add('Escena ' + n + ' (Voz en off)', e, 'voz', c);
      add('Escena ' + n + ' (Imagen)', e, 'prompt', c);
      add('Escena ' + n + ' (Animación)', e, 'anim', c);
      e.subs.forEach(s => {
        if (multi) add('Sub-escena ' + s.codigo + ' (Imagen)', s, 'prompt', c);
        add('Sub-escena ' + s.codigo + ' (Imagen editada)', s, 'promptEdit', c);
        if (multi) add('Sub-escena ' + s.codigo + ' (Animación)', s, 'anim', c);
      });
    });
    return a;
  }

  function revisar(p) {
    const issues = [];
    campos(p).forEach(c => buscar(c.area, c.obj[c.clave], c.critico).forEach(x => issues.push(x)));
    const estado = issues.some(x => x.nivel === 'bloqueo') ? 'bloqueo' : (issues.length ? 'aviso' : 'ok');
    return {estado: estado, issues: issues};
  }

  function reemplazar(texto) {
    let out = String(texto);
    REGLAS.reemplazos.forEach(([re, rep]) => {
      out = out.replace(re, (...a) => (negado(a[a.length - 1], a[a.length - 2]) ? a[0] : rep));
    });
    return out;
  }

  function suavizar(p) {
    let cambios = 0;
    campos(p).forEach(c => {
      const antes = String(c.obj[c.clave]);
      const despues = reemplazar(antes);
      if (despues !== antes) { c.obj[c.clave] = despues; cambios++; }
    });
    if (cambios) guardar();
    return cambios;
  }

  const textoEstado = e => e === 'bloqueo' ? 'Bloqueado' : (e === 'aviso' ? 'Con advertencias' : 'Apto para monetización');

  function tarjeta() {
    const el = $('polTarjeta');
    if (!el) return;
    const p = proyectos.find(x => x.escenas && x.escenas.length);
    if (!p) { el.textContent = 'Sin proyectos para revisar'; return; }
    const r = revisar(p);
    const n = r.issues.length;
    el.innerHTML = esc(textoEstado(r.estado)) + ' · ' + n + (n === 1 ? ' alerta' : ' alertas') + '<br>Proyecto: ' + esc(corto(p.titulo || p.nombre, 40));
  }

  const elegido = () => proyectos.find(x => String(x.id) === $('polProyecto').value);

  function mostrarResultado() {
    const p = elegido();
    const cont = $('polResultado');
    if (!p) { cont.innerHTML = '<div class="vacio">No hay proyectos con contenido generado para revisar.</div>'; return; }
    const r = revisar(p);
    const cl = {ok: 'pol-ok', aviso: 'pol-warn', bloqueo: 'pol-block'}[r.estado];
    const tit = {ok: '✔ Apto para monetización', aviso: '⚠️ Con advertencias', bloqueo: '⛔ Bloqueado: hay términos que YouTube no admite'}[r.estado];
    const n = r.issues.length;
    let h = '<div class="estado-pol ' + cl + '">' + tit + ' · ' + n + (n === 1 ? ' alerta' : ' alertas') + '</div>';
    if (!n) h += '<div class="tarjeta"><p>No se encontraron términos de riesgo en el título, la publicación, la miniatura, las escenas ni los prompts.</p></div>';
    r.issues.slice(0, 80).forEach(i => {
      h += '<div class="tarjeta" style="margin-bottom:10px"><span class="chip ' + (i.nivel === 'bloqueo' ? 'rojo">Bloqueo' : 'ambar">Advertencia') + '</span> <b>' + esc(i.area) + '</b>' +
        '<p class="suave">' + esc(i.cat) + '</p><p>Términos: <b>' + esc(i.terminos.join(', ')) + '</b></p><p class="suave">' + esc(i.consejo) + '</p></div>';
    });
    if (n > 80) h += '<p class="suave">Se muestran las primeras 80 alertas de ' + n + '.</p>';
    h += '<p class="suave" style="margin-top:12px">Reglas activas (versión ' + REGLAS.version + '): ' +
      REGLAS.bloqueo.concat(REGLAS.aviso).map(x => esc(x.cat)).join(' · ') + '. Las frases con «sin», «ni» o «nunca» delante (por ejemplo, «sin sangre») no se marcan.</p>';
    cont.innerHTML = h;
  }

  function abrir() {
    const sel = $('polProyecto');
    const lista = proyectos.filter(p => p.escenas && p.escenas.length);
    sel.innerHTML = lista.map(p => '<option value="' + esc(p.id) + '">' + esc(p.titulo || p.nombre) + ' · ' + esc(p.fecha) + '</option>').join('');
    if (proyectoActual && lista.includes(proyectoActual)) sel.value = String(proyectoActual.id);
    sel.disabled = !lista.length;
    $('btnPolRevisar').disabled = !lista.length;
    $('btnPolSuavizar').disabled = !lista.length;
    mostrarResultado();
  }

  $('btnPolRevisar').addEventListener('click', mostrarResultado);
  $('polProyecto').addEventListener('change', mostrarResultado);
  $('btnPolSuavizar').addEventListener('click', () => {
    const p = elegido();
    if (!p) return;
    if (!confirm('Se reemplazarán automáticamente las palabras de riesgo del proyecto por otras más suaves. ¿Continuar?')) return;
    const n = suavizar(p);
    avisoToast(n ? n + (n === 1 ? ' texto suavizado' : ' textos suavizados') : 'No había términos para reemplazar');
    mostrarResultado();
    tarjeta();
  });

  window.StickPol = {abrir, tarjeta};
  tarjeta();
})();
