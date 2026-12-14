(() => {
  const $ = id => document.getElementById(id);
  const LIB = {docx: 'lib/docx.js', pptx: 'lib/pptxgen.js', pdf: 'lib/pdf-lib.js'};
  const cargados = {};
  function cargar(k) {
    if (cargados[k]) return cargados[k];
    cargados[k] = new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = LIB[k];
      s.onload = ok;
      s.onerror = () => { delete cargados[k]; no(new Error('No se pudo cargar el generador de archivos (' + k + ').')); };
      document.head.appendChild(s);
    });
    return cargados[k];
  }
  const slug = s => String(s || 'proyecto').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'proyecto';

  function datos(p) {
    const yt = p.fmt === '16:9';
    const sec = (p.cfg && p.cfg.sec) || 10;
    const fmtT = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    const tiempo = i => sec < 60 ? (i * sec) + '–' + ((i + 1) * sec) + ' s' : fmtT(i * sec) + '–' + fmtT((i + 1) * sec) + ' min';
    return {
      titulo: p.titulo || p.nombre,
      pub: p.publicacion || '',
      mini: p.mini || '',
      yt: yt,
      esc: p.escenas.map((e, i) => {
        const multi = e.subs.length > 1;
        return {
          n: i + 1,
          nombre: e.nombre,
          t: tiempo(i),
          desc: e.desc || '',
          voz: e.voz || '',
          img: multi ? '' : promptFinal(p, e, e.subs[0]),
          anim: multi ? '' : (e.anim || ''),
          subs: multi ? e.subs.map(s => ({codigo: s.codigo, rango: s.rango, plano: s.plano, img: promptFinal(p, e, s), anim: s.anim || ''})) : []
        };
      })
    };
  }

  function campos(e) {
    const a = [['Tiempo', e.t], ['Descripción', e.desc], ['Voz en off', e.voz]];
    if (e.img) a.push(['Prompt de imagen', e.img]);
    e.subs.forEach(s => a.push(['Sub-escena ' + s.codigo + ' · ' + s.rango + ' · ' + s.plano + ' (imagen)', s.img]));
    if (e.anim) a.push(['Prompt de animación', e.anim]);
    e.subs.forEach(s => { if (s.anim) a.push(['Sub-escena ' + s.codigo + ' (animación)', s.anim]); });
    return a.filter(x => x[1]);
  }

  function aTexto(d) {
    let t = d.titulo + '\n\nPUBLICACIÓN\n' + d.pub + '\n';
    if (d.mini) t += '\nPROMPT DE MINIATURA\n' + d.mini + '\n';
    d.esc.forEach(e => {
      t += '\n=== ESCENA ' + e.n + ' · ' + e.nombre + ' ===\n';
      campos(e).forEach(x => { t += '\n' + x[0] + ':\n' + x[1] + '\n'; });
    });
    return t;
  }

  async function mkDocx(d) {
    await cargar('docx');
    const D = window.docx, H = D.HeadingLevel, ch = [];
    const P = t => String(t).split('\n').forEach(l => ch.push(new D.Paragraph({children: [new D.TextRun(l)]})));
    const h = (t, lv) => ch.push(new D.Paragraph({heading: lv || H.HEADING_1, children: [new D.TextRun(t)]}));
    h(d.titulo, H.TITLE);
    h('Publicación');
    P(d.pub);
    if (d.mini) { h('Prompt de miniatura'); P(d.mini); }
    d.esc.forEach(e => {
      h('Escena ' + e.n + ' · ' + e.nombre + ' (' + e.t + ')', H.HEADING_2);
      campos(e).forEach(x => {
        ch.push(new D.Paragraph({children: [new D.TextRun({text: x[0], bold: true})]}));
        P(x[1]);
      });
    });
    return D.Packer.toBlob(new D.Document({sections: [{children: ch}]}));
  }

  async function mkPdf(d) {
    await cargar('pdf');
    const PL = window.PDFLib;
    const doc = await PL.PDFDocument.create();
    const f = await doc.embedFont(PL.StandardFonts.Helvetica);
    const fb = await doc.embedFont(PL.StandardFonts.HelveticaBold);
    const safe = t => String(t).replace(/[–—]/g, '-').replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, '...').replace(/[•●·]/g, '-').replace(/[^\n\x20-\x7E\u00A1-\u00FF]/g, '');
    const tinta = PL.rgb(0.11, 0.14, 0.25), azul = PL.rgb(0.29, 0.42, 0.97);
    let pg = doc.addPage([595, 842]), y = 790;
    const para = (t, font, size, col, gap) => {
      safe(t).split('\n').forEach(linea => {
        let ln = '';
        const out = () => {
          if (y < 56) { pg = doc.addPage([595, 842]); y = 790; }
          pg.drawText(ln, {x: 50, y: y, size: size, font: font, color: col});
          y -= size * 1.45;
          ln = '';
        };
        linea.split(' ').forEach(w => {
          const c = ln ? ln + ' ' + w : w;
          if (font.widthOfTextAtSize(c, size) > 495 && ln) { out(); ln = w; } else ln = c;
        });
        out();
      });
      y -= gap;
    };
    para(d.titulo, fb, 20, tinta, 10);
    para('Publicación', fb, 14, azul, 2);
    para(d.pub, f, 11, tinta, 12);
    if (d.mini) { para('Prompt de miniatura', fb, 14, azul, 2); para(d.mini, f, 11, tinta, 12); }
    d.esc.forEach(e => {
      para('Escena ' + e.n + ' · ' + e.nombre + ' (' + e.t + ')', fb, 14, azul, 2);
      campos(e).forEach(x => { para(x[0], fb, 11, tinta, 0); para(x[1], f, 11, tinta, 6); });
      y -= 8;
    });
    return doc.save();
  }

  async function mkPptx(d) {
    await cargar('pptx');
    const p = new window.PptxGenJS();
    if (d.yt) p.layout = 'LAYOUT_16x9';
    else { p.defineLayout({name: 'REEL', width: 5.625, height: 10}); p.layout = 'REEL'; }
    const W = d.yt ? 10 : 5.625, Hh = d.yt ? 5.625 : 10, m = 0.4;
    const AZUL = '4A6CF7', TINTA = '1B2340', FONDO = 'F4F6FB';
    const slide = (titulo, cuerpo, fs) => {
      const s = p.addSlide();
      s.background = {color: FONDO};
      s.addText(titulo, {x: m, y: 0.3, w: W - 2 * m, h: 0.9, fontSize: d.yt ? 24 : 20, bold: true, color: AZUL, fontFace: 'Arial', valign: 'top', fit: 'shrink'});
      s.addText(cuerpo, {x: m, y: 1.3, w: W - 2 * m, h: Hh - 1.7, fontSize: fs, color: TINTA, fontFace: 'Arial', valign: 'top', fit: 'shrink'});
    };
    const runs = arr => arr.filter(x => x[1]).flatMap(x => [
      {text: x[0], options: {bold: true, color: AZUL, breakLine: true}},
      {text: String(x[1]), options: {breakLine: true}},
      {text: ' ', options: {breakLine: true}}
    ]);
    const t = p.addSlide();
    t.background = {color: FONDO};
    t.addText(d.titulo, {x: m, y: Hh * 0.3, w: W - 2 * m, h: Hh * 0.3, fontSize: d.yt ? 32 : 26, bold: true, color: AZUL, fontFace: 'Arial', align: 'center', valign: 'middle', fit: 'shrink'});
    t.addText('StickStudio', {x: m, y: Hh * 0.62, w: W - 2 * m, h: 0.6, fontSize: 18, color: TINTA, fontFace: 'Arial', align: 'center'});
    slide('Publicación', d.pub, d.yt ? 14 : 12);
    if (d.mini) slide('Prompt de miniatura', d.mini, d.yt ? 14 : 12);
    d.esc.forEach(e => {
      slide('Escena ' + e.n + ' · ' + e.nombre, runs([['Tiempo', e.t], ['Descripción', e.desc], ['Voz en off', e.voz]]), d.yt ? 14 : 11);
      if (e.subs.length) {
        e.subs.forEach(s => slide('Escena ' + e.n + ' · sub-escena ' + s.codigo,
          runs([['Tiempo', s.rango + ' · ' + s.plano], ['Prompt de imagen', s.img], ['Prompt de animación', s.anim]]), d.yt ? 10 : 9));
      } else {
        slide('Escena ' + e.n + ' · prompts', runs([['Prompt de imagen', e.img], ['Prompt de animación', e.anim]]), d.yt ? 10 : 9);
      }
    });
    return p.write({outputType: 'arraybuffer'});
  }

  function guardarArchivo(nombre, data) {
    const blob = data instanceof Blob ? data : new Blob([data], {type: typeof data === 'string' ? 'text/plain;charset=utf-8' : 'application/octet-stream'});
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
  }

  const botones = document.querySelectorAll('.exbtn');
  function estado(txt, error) {
    const e = $('expEstado');
    e.textContent = txt;
    e.className = error ? 'aviso' : 'suave';
  }

  function abrir() {
    const sel = $('expProyecto');
    const lista = proyectos.filter(p => p.escenas && p.escenas.length);
    sel.innerHTML = lista.map(p => '<option value="' + esc(p.id) + '">' + esc(p.titulo || p.nombre) + ' · ' + esc(p.fecha) + '</option>').join('');
    if (proyectoActual && lista.includes(proyectoActual)) sel.value = String(proyectoActual.id);
    const hay = lista.length > 0;
    sel.disabled = !hay;
    botones.forEach(b => { b.disabled = !hay; });
    estado(hay ? '' : 'No hay proyectos con contenido generado para exportar.', !hay);
  }

  async function exportar(k) {
    const p = proyectos.find(x => String(x.id) === $('expProyecto').value);
    if (!p) return;
    botones.forEach(b => { b.disabled = true; });
    estado('Preparando archivo…');
    try {
      const d = datos(p);
      let nombre = slug(d.titulo), data;
      if (k === 'txt') { data = aTexto(d); nombre += '.txt'; }
      else if (k === 'docx') { data = await mkDocx(d); nombre += '.docx'; }
      else if (k === 'pdf') { data = await mkPdf(d); nombre += '.pdf'; }
      else { data = await mkPptx(d); nombre += '.pptx'; }
      guardarArchivo(nombre, data);
      estado('✓ Archivo listo: ' + nombre);
    } catch (e) {
      estado('No se pudo crear el archivo: ' + ((e && e.message) || 'error desconocido'), true);
    }
    botones.forEach(b => { b.disabled = false; });
  }

  botones.forEach(b => b.addEventListener('click', () => exportar(b.dataset.k)));
  window.StickExp = {abrir};
})();
