(() => {
  const KEY = 'stickstudio_gkey';
  const MODELOS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.5-flash-lite'];
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const transitorio = (st, msg) => [429, 500, 502, 503, 504].includes(st) ||
    /high demand|overloaded|unavailable|try again later|temporarily|rate limit|resource_exhausted/i.test(String(msg || ''));

  const GUARDA = 'REGLAS OBLIGATORIAS DE POLÍTICAS DE YOUTUBE (Lineamientos de la Comunidad e Idoneidad para Anunciantes): 1) Cero violencia gráfica explícita, sangre, heridas abiertas, cadáveres, tortura o armas apuntando en primer plano (incluso en relatos históricos o bíblicos, representa los conflictos de forma épica, simbólica y apta para todo público). 2) Cero lenguaje vulgar, insultos, discursos de odio, acoso, autolesiones, contenido sexual, desnudez o riesgos a menores. 3) Los primeros 30 segundos del guion, el título y la miniatura deben tener un tono narrativo limpio y educativo/épico sin sensacionalismo violento ni clickbait engañoso. 4) Estilo visual estrictamente ilustrado/animado 2D Stickman (nunca fotorrealista de personas reales) y sin suplantar voces de personas reales.';
  const ESTILO_MINIATURA = 'Miniatura de YouTube en formato horizontal 16:9 de altísimo impacto visual, energía y contraste. Estilo ilustración 2D animada a todo color con contornos negros gruesos y limpios. Personajes Stickman con cabeza blanca/clara, SIEMPRE con ojos marcados, cejas expresivas y boca abierta o tensa según la emoción, extremidades negras delgadas, expresiones faciales intensas y ropa o accesorios temáticos sutiles (como túnicas, armaduras, capas o herramientas según el tema), en poses dramáticas de confrontación, sorpresa o acción. Escenario épico y detallado a todo color con iluminación dramática, resplandores, humo o polvo, líneas de tensión centrales y flechas o efectos visuales que guían la mirada hacia los puntos clave. Incluye texto en español corto, grande, bold y muy legible con contorno grueso negro y relleno vibrante (amarillo, rojo o degradado cálido) repartido limpiamente sin tapar rostros ni acciones principales: título corto arriba y contraste principal abajo, con palabras reales del tema y sin corchetes ni etiquetas. Sin humanos realistas, sin marcas de agua, sin fondos blancos vacíos y sin párrafos largos de texto.';

  const ENF_NOMBRE = {historia_real: 'Historia real', curiosidades: 'Curiosidades', secretos: 'Secretos que nunca te contaron', misterios: 'Misterios'};
  const ENF_GUIA = {
    historia_real: 'Relata hechos verídicos, cronología clara, protagonistas Stickman y contexto histórico o real verificable mediante acción visual y narración. Básate SIEMPRE en la historia real y en hechos conocidos: no inventes sucesos, personajes ni fechas.',
    curiosidades: 'Destaca datos sorprendentes, contrastes y descubrimientos curiosos mostrados con acciones visuales de los Stickman.',
    secretos: 'Revela detalles ocultos y giros poco conocidos construyendo intriga visual con los personajes Stickman.',
    misterios: 'Plantea enigmas, pistas y suspenso progresivo mediante posturas, miradas y escenarios 2D atmosféricos.'
  };

  function configurar(fmt, dur, ritmo) {
    if (fmt !== '16:9') return {n: 6, sec: 10, sub: 1};
    const base = dur === 5 ? {n: 5, sec: 60} : (dur === 10 ? {n: 10, sec: 60} : {n: 10, sec: 120});
    const sub = ritmo === 'agil' ? (dur === 20 ? 6 : 4) : (dur === 20 ? 4 : 3);
    return Object.assign(base, {sub});
  }

  function armarPrompt(o, c) {
    const yt = o.fmt === '16:9';
    const fmtStr = yt ? 'horizontal 16:9' : 'vertical 9:16';
    const total = c.n * c.sec;
    const durDesc = yt
      ? `historia Stickman para YouTube de ${o.dur} minutos (${total} segundos en total, ${c.n} bloques de ${c.sec} segundos cada uno)`
      : `historia Stickman vertical de ${total} segundos en total (${c.n} escenas de ${c.sec} segundos cada una)`;
    const ninos = o.publico === 'ninos';
    const pubNombre = ninos ? 'Para niños' : 'Para adultos';
    const pubRegla = ninos
      ? (o.enfoque === 'historia_real'
        ? 'PÚBLICO INFANTIL (PARA NIÑOS): Cuenta la historia real como un relato animado de Stickman claro, entretenido y fácil de seguir para niños, con acciones expresivas, escenarios 2D coloridos y cero texto en pantalla.'
        : 'PÚBLICO INFANTIL (PARA NIÑOS): Lenguaje claro y cercano para niños, con acción visual fácil de entender, personajes Stickman expresivos y escenarios 2D coloridos sin texto.')
      : 'PÚBLICO ADULTO (PARA ADULTOS): Narrativa madura, contexto sólido y ritmo atractivo para audiencia adulta de YouTube, manteniendo siempre la estética Stickman 2D sin 3D realista ni texto en pantalla.';
    const subInstr = yt && c.sub > 1
      ? `,"sub_escenas":[{"plano":"tipo de plano o acción Stickman","prompt_imagen":"toma visual de ${Math.round(c.sec / c.sub)} s de historia Stickman en escenario 2D colorido y detallado (sin texto, sin diálogos, sin sangre ni violencia gráfica ni fondo blanco vacío; Stickman descrito por rol, ropa/accesorios, postura y gesto)"}] (con ${c.sub} sub-escenas por bloque)`
      : '';
    const mini = yt
      ? ',"prompt_miniatura":"prompt detallado para miniatura horizontal 16:9 de historia Stickman con alto impacto y contraste, escenario 2D épico a todo color, resplandores, humo o polvo, líneas de tensión centrales y flechas o efectos visuales que guíen la mirada, sin sangre ni violencia explícita, incluyendo texto corto real en español arriba y contraste principal corto abajo (sin corchetes ni etiquetas)"'
      : '';
    const palabras = c.sec >= 60 ? '60 a 85' : '35 a 55';
    return `Eres creador de historias Stickman para YouTube en el enfoque «${ENF_NOMBRE[o.enfoque] || 'Historia real'}» y público «${pubNombre}» para ${durDesc}. Tema: «${o.tema}». ${GUARDA} Regla del enfoque: ${ENF_GUIA[o.enfoque] || ENF_GUIA.historia_real} Regla del público: ${pubRegla} Reglas obligatorias de historia Stickman: NO hay diálogos de personajes ni texto dentro de la imagen; la historia avanza por acciones, lenguaje corporal, gestos, escenarios 2D coloridos y detallados, y narración en español. Nunca uses fondo blanco vacío ni 3D fotográfico. Responde SOLO con JSON válido en español: {"titulo":"título curioso, limpio y apto para anunciantes (máx. 8 palabras) para YouTube","publicacion":"descripción para publicación en español con emojis, palabras clave en **doble asterisco**, etiquetas y EXACTAMENTE 4 hashtags al final"${mini},"escenas":[{"nombre":"nombre breve del tramo","descripcion":"qué ocurre en la historia Stickman en este tramo de ${c.sec} segundos: acciones, gestos y cambios visuales en escenario 2D colorido y detallado (sin violencia gráfica, sin 3D realista ni mencionar efectos de edición ajenos a la historia Stickman), en unas ${palabras} palabras","prompt_imagen":"prompt independiente en español para generar UNA imagen ${fmtStr} de historia Stickman (escenario 2D colorido y detallado, sin fondo blanco vacío, sin texto ni globos, sin sangre ni heridas abiertas; Stickman descrito solo por rol, ropa o accesorios, postura y gesto)"${subInstr}}]} con EXACTAMENTE ${c.n} bloques/escenas de ${c.sec} segundos cada una: gancho inicial, desarrollo progresivo y cierre claro.`;
  }

  async function llamar(prompt) {
    let key = '';
    try { key = localStorage.getItem(KEY) || ''; } catch (e) {}
    if (!key) throw new Error('Primero guarda tu clave de Gemini en Configuración.');
    let ultimo = '';
    for (const modelo of MODELOS) {
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(modelo) + ':generateContent?key=' + encodeURIComponent(key);
      for (let i = 0; i < 2; i++) {
        const ctl = new AbortController();
        const tm = setTimeout(() => ctl.abort(), 120000);
        let res, data;
        try {
          res = await fetch(url, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({contents: [{parts: [{text: prompt}]}], generationConfig: {responseMimeType: 'application/json'}}),
            signal: ctl.signal
          });
          data = await res.json().catch(() => ({}));
        } catch (e) {
          clearTimeout(tm);
          throw new Error(e.name === 'AbortError' ? 'Gemini tardó demasiado en responder. Intenta de nuevo.' : 'No se pudo conectar con Gemini. Revisa tu Internet.');
        }
        clearTimeout(tm);
        if (res.ok) {
          const partes = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
          return partes.map(x => x.text || '').join('\n').trim();
        }
        const msg = (data.error && data.error.message) || ('Error ' + res.status);
        ultimo = msg;
        if (res.status === 404) break;
        if (!transitorio(res.status, msg)) throw new Error('Gemini respondió: ' + msg);
        if (i === 0) await espera(1100);
      }
    }
    throw new Error('Los servidores de Gemini están saturados (' + (ultimo || 'alta demanda') + '). Intenta de nuevo en unos segundos.');
  }

  async function preguntar(prompt) {
    const crudo = await llamar(prompt);
    const t = String(crudo).replace(/`{3}(?:json)?/g, '').trim();
    const i = t.indexOf('{'), j = t.lastIndexOf('}');
    if (i < 0 || j < i) throw new Error('Gemini no devolvió un resultado válido. Intenta de nuevo.');
    try { return JSON.parse(t.slice(i, j + 1)); }
    catch (e) { throw new Error('Gemini devolvió un texto que no se pudo leer. Intenta de nuevo.'); }
  }

  function normalizar(d, o, c) {
    if (!d || !d.titulo || !Array.isArray(d.escenas) || !d.escenas.length)
      throw new Error('Gemini no devolvió un resultado completo. Intenta de nuevo.');
    const yt = o.fmt === '16:9';
    const plan = ['Plano general del entorno', 'Reacción y postura del Stickman', 'Detalle o símbolo clave', 'Giro o cierre del bloque', 'Contraste visual o transición', 'Remate antes del corte'];
    const escenas = d.escenas.slice(0, c.n).map((e, i) => {
      const lista = Array.isArray(e.sub_escenas) ? e.sub_escenas : [];
      const total = yt ? Math.max(1, c.sub) : 1;
      const paso = Math.round(c.sec / total);
      const subs = [];
      for (let j = 0; j < total; j++) {
        const it = lista[j] || {};
        const ini = j * paso, fin = j === total - 1 ? c.sec : (j + 1) * paso;
        subs.push({
          codigo: (i + 1) + '.' + (j + 1),
          rango: ini + '–' + fin + ' s del bloque',
          plano: String(it.plano || (plan[j % plan.length] + (total > 1 ? ' (' + (j + 1) + '/' + total + ')' : ''))).trim(),
          prompt: String(it.prompt_imagen || e.prompt_imagen || e.descripcion || '').trim()
        });
      }
      return {
        nombre: String(e.nombre || ('Bloque ' + (i + 1))),
        desc: String(e.descripcion || '').trim(),
        prompt: String(e.prompt_imagen || '').trim(),
        subs
      };
    });
    return {
      titulo: String(d.titulo).trim(),
      publicacion: String(d.publicacion || '').trim(),
      mini: yt ? (String(d.prompt_miniatura || '').trim() + ' ' + ESTILO_MINIATURA + ' Formato: horizontal 16:9.').trim() : '',
      cfg: c,
      escenas
    };
  }

  async function generarCondiciones(o) {
    const c = configurar(o.fmt, o.dur, o.ritmo);
    const d = await preguntar(armarPrompt(Object.assign({}, o, {enfoque: 'historia_real'}), c));
    return normalizar(d, o, c);
  }

  const COLA = ' Sin diálogo ni texto en pantalla; Stickman 2D constante.';
  const FALLA_ANIM = 'Movimiento suave de cámara y acción corporal clara del Stickman sobre el escenario 2D colorido.';
  const txt = x => typeof x === 'string' ? x.trim() : ((x && (x.prompt || x.texto || x.animacion)) ? String(x.prompt || x.texto || x.animacion).trim() : '');

  async function porLotes(indices, tam, fn) {
    for (let i = 0; i < indices.length; i += tam) {
      await Promise.allSettled(indices.slice(i, i + tam).map(fn));
    }
  }

  async function generarAnimacionYVoz(p, progreso) {
    const avisar = t => { if (typeof progreso === 'function') progreso(t); };
    const bl = p.escenas, n = bl.length, sec = (p.cfg && p.cfg.sec) || 10;
    const ninos = p.publico === 'ninos';
    const yt = p.fmt === '16:9';
    const usaSub = yt && bl.some(e => e.subs && e.subs.length > 1);
    const cab = `Historia Stickman para ${yt ? 'YouTube (16:9)' : 'Reels (9:16)'}. Tema: «${p.nombre}». Título: «${p.titulo}». ${GUARDA} ${ninos ? 'Público: PARA NIÑOS (historia real contada como cuento animado de Stickman claro y entretenido). ' : ''}`;
    const uno = i => `Escena ${i + 1} (${bl[i].nombre}): ${bl[i].desc}`;
    const todos = [...bl.keys()];
    const comoVoz = ninos
      ? `la narración de voz en off en español de esa escena para decirse en unos ${sec} segundos (unas ${Math.round(sec * 2.2)} palabras), contando la historia real como un relato animado emocionante y fácil de entender para niños, sin diálogos de personajes, sin violencia gráfica ni indicaciones técnicas`
      : `la narración de voz en off en español de esa escena para decirse en unos ${sec} segundos (unas ${Math.round(sec * 2.5)} palabras), contando la historia con tono fluido, apto para anunciantes y natural para YouTube (especialmente limpio en los primeros segundos), sin diálogos de personajes ni indicaciones técnicas`;
    const comoAnim = `un prompt directo para animar esta escena Stickman durante ${sec} segundos (movimiento de cámara, acción corporal del Stickman sin diálogo ni violencia gráfica y ritmo sobre escenario 2D colorido, sin texto)`;

    const genVoz = async () => {
      const faltan = todos.filter(i => !bl[i].voz);
      if (!faltan.length) return;
      avisar('Generando voz en off…');
      if (sec < 60) {
        const d = await preguntar(`Eres narrador y guionista de historias Stickman para YouTube. ${cab}Escenas:\n${bl.map((_, i) => uno(i)).join('\n')}\nPara cada escena, en orden, escribe en español ${comoVoz}. Responde SOLO con JSON válido: {"textos":["..."]} con EXACTAMENTE ${n} textos.`);
        if (Array.isArray(d.textos)) d.textos.slice(0, n).forEach((t, i) => { const v = txt(t); if (v && !bl[i].voz) bl[i].voz = v; });
      } else {
        let hechos = 0;
        await porLotes(faltan, 3, async i => {
          const pedir = `Eres narrador y guionista de historias Stickman para YouTube. ${cab}${uno(i)}\nEscribe en español ${comoVoz}. Responde SOLO con JSON válido: {"texto":"..."}`;
          for (let k = 0; k < 2; k++) {
            try {
              const d = await preguntar(pedir);
              const v = txt(d && d.texto);
              if (v) { bl[i].voz = v; break; }
            } catch (e) {}
          }
          hechos++;
          avisar('Voz en off ' + hechos + '/' + faltan.length + '…');
        });
      }
    };

    const genAnim = async () => {
      if (usaSub) {
        const faltan = todos.filter(i => bl[i].subs.some(s => !s.anim));
        if (!faltan.length) return;
        let hechos = 0;
        await porLotes(faltan, 3, async i => {
          const e = bl[i];
          const lista = e.subs.map(s => `Sub-escena ${s.codigo} (${s.rango}, ${s.plano}): ${s.prompt}`).join('\n');
          const pedir = `Eres director de animación Stickman para YouTube en español${ninos ? ' para público infantil' : ''}. ${cab}${uno(i)}\nEste bloque dura ${sec} segundos y se divide en ${e.subs.length} sub-escenas:\n${lista}\nEscribe un prompt de animación conciso y directo para CADA sub-escena en orden: movimiento de cámara, acción física/gesto del Stickman sin diálogo ni violencia gráfica y ritmo acorde a su duración en segundos sobre escenario 2D colorido (sin texto ni subtítulos). Responde SOLO con JSON válido: {"sub_animaciones":["..."]} con ${e.subs.length} textos.`;
          let items = [];
          try { const d = await preguntar(pedir); items = Array.isArray(d.sub_animaciones) ? d.sub_animaciones : []; } catch (x) {}
          e.subs.forEach((s, j) => { if (!s.anim) s.anim = (txt(items[j]) || FALLA_ANIM) + COLA; });
          hechos++;
          avisar('Animación ' + hechos + '/' + faltan.length + '…');
        });
      } else if (sec < 60) {
        const faltan = todos.filter(i => !bl[i].anim);
        if (!faltan.length) return;
        avisar('Generando animación…');
        let lista = [];
        try {
          const d = await preguntar(`Eres director de animación Stickman para YouTube. ${cab}Escenas:\n${bl.map((_, i) => uno(i)).join('\n')}\nPara cada escena, en orden, escribe en español ${comoAnim}. Responde SOLO con JSON válido: {"textos":["..."]} con EXACTAMENTE ${n} textos.`);
          lista = Array.isArray(d.textos) ? d.textos : [];
        } catch (e) {}
        todos.forEach(i => { if (!bl[i].anim) bl[i].anim = (txt(lista[i]) || FALLA_ANIM) + COLA; });
      } else {
        const faltan = todos.filter(i => !bl[i].anim);
        if (!faltan.length) return;
        let hechos = 0;
        await porLotes(faltan, 3, async i => {
          const pedir = `Eres director de animación Stickman para YouTube. ${cab}${uno(i)}\nEscribe en español ${comoAnim}. Responde SOLO con JSON válido: {"texto":"..."}`;
          let v = '';
          for (let k = 0; k < 2 && !v; k++) {
            try { const d = await preguntar(pedir); v = txt(d && d.texto); } catch (e) {}
          }
          bl[i].anim = (v || FALLA_ANIM) + COLA;
          hechos++;
          avisar('Animación ' + hechos + '/' + faltan.length + '…');
        });
      }
    };

    try { await genVoz(); } catch (e) {}
    try { await genAnim(); } catch (e) {}
  }

  const ESTILO = 'Estilo visual: historia animada Stickman para YouTube en formato 16:9 sobre escenarios 2D coloridos, ricos y detallados (arquitectura, naturaleza, objetos y luces con profundidad; nunca fondo blanco vacío ni 3D realista), con iluminación cinematográfica limpia y sin ningún texto, letras ni globos de diálogo dentro de la imagen.';
  const PERSONAJE = 'Personajes: Stickman tradicionales de cabeza blanca redonda de contorno negro firme, SIEMPRE con rostro visible y expresivo que incluya dos ojos negros definidos, cejas expresivas y boca visible acorde a la emoción de la escena (sorpresa, seriedad, preocupación, determinación o asombro), nunca cabeza vacía ni sin rasgos faciales; cuerpo y extremidades en negro de trazo limpio y uniforme, con proporciones consistentes y ropa o accesorios temáticos sutiles según el relato; sin humanos realistas y sin diálogos escritos, narrando mediante expresión facial, postura, gesto y acción física.';

  function promptImagen(p, e, s) {
    const fmtTxt = p.fmt === '16:9' ? 'horizontal 16:9' : 'vertical 9:16';
    const multi = e.subs && e.subs.length > 1;
    const base = multi ? (s.prompt + ' ' + s.plano + '.') : (e.prompt || s.prompt);
    return (base + ' ' + ESTILO + ' ' + PERSONAJE + ' Formato: ' + fmtTxt + '.').trim();
  }

  function aBlob(b64, mime) {
    const bin = atob(b64);
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return new Blob([u8], {type: mime});
  }

  async function generarImagen(prompt, fmt) {
    let key = '';
    try { key = localStorage.getItem(KEY) || ''; } catch (e) {}
    if (!key) throw new Error('Primero guarda tu clave de Gemini en Configuración.');
    const segura = prompt + ' Sin violencia gráfica, sin sangre, sin heridas abiertas, estilo animación Stickman 2D apto para todo público.';
    const aspecto = fmt === '16:9' ? '16:9' : '9:16';
    const modelos = ['gemini-3.5-flash-image', 'gemini-2.5-flash-image'];
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(key));
      const d = await r.json().catch(() => ({}));
      (d.models || []).forEach(m => {
        const nombre = String(m.name || '').replace(/^models\//, '');
        const metodos = Array.isArray(m.supportedGenerationMethods) ? m.supportedGenerationMethods : [];
        if (/image/i.test(nombre) && metodos.includes('generateContent') && !modelos.includes(nombre)) modelos.push(nombre);
      });
    } catch (e) {}
    let ultimo = '';
    for (const modelo of modelos) {
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(modelo) + ':generateContent?key=' + encodeURIComponent(key);
      for (let i = 0; i < 2; i++) {
        const ctl = new AbortController();
        const tm = setTimeout(() => ctl.abort(), 120000);
        let res, data;
        try {
          res = await fetch(url, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({contents: [{parts: [{text: segura}]}], generationConfig: {responseModalities: ['IMAGE'], imageConfig: {aspectRatio: aspecto}}}),
            signal: ctl.signal
          });
          data = await res.json().catch(() => ({}));
        } catch (e) {
          clearTimeout(tm);
          throw new Error(e.name === 'AbortError' ? 'La imagen tardó demasiado. Intenta de nuevo.' : 'No se pudo conectar con Gemini. Revisa tu Internet.');
        }
        clearTimeout(tm);
        if (res.ok) {
          const partes = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
          for (const pt of partes) {
            const dato = pt.inlineData || pt.inline_data;
            if (dato && dato.data) return aBlob(dato.data, dato.mimeType || dato.mime_type || 'image/png');
          }
          ultimo = 'El modelo ' + modelo + ' no devolvió una imagen.';
          break;
        }
        const msg = (data.error && data.error.message) || ('Error ' + res.status);
        ultimo = msg;
        if (res.status === 404) break;
        if (transitorio(res.status, msg) && i === 0) { await espera(1500); continue; }
        break;
      }
    }
    if (/quota|billing|limit: 0|exceeded/i.test(ultimo))
      throw new Error('Tu clave no tiene cuota para generar imágenes (puede requerir activar facturación en Google AI Studio). Detalle: ' + ultimo);
    throw new Error(ultimo || 'No se pudo generar la imagen.');
  }

  async function nuevoTitulo(p) {
    const prompt = `Eres creador de historias Stickman para YouTube. Tema: «${p.nombre}». Título actual: «${p.titulo}». ${GUARDA} Propón UN título distinto al actual, curioso, limpio y apto para anunciantes (máx. 8 palabras), basado en la historia real. Responde SOLO con JSON válido en español: {"titulo":"..."}`;
    const d = await preguntar(prompt);
    const nt = txt(d && d.titulo);
    if (!nt) throw new Error('Gemini no devolvió un resultado completo. Intenta de nuevo.');
    return nt;
  }

  window.StickGen = {generarCondiciones, generarAnimacionYVoz, generarImagen, promptImagen, nuevoTitulo};
})();
