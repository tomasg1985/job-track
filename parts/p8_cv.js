/* ==========================================================================
   p8 · CV: enlaces cortos, maquetación única (vista previa = PDF), PDF real,
   reformulador de viñetas (XYZ), revisión ortográfica/gramatical, etiquetas por oferta
   ========================================================================== */

/* ───────────── enlaces ───────────── */
const urlOf = (v, kind) => {
  v = String(v || '').trim(); if (!v) return '';
  if (/^https?:\/\//i.test(v)) return v;
  if (kind === 'linkedin' && !/\./.test(v)) return 'https://www.linkedin.com/in/' + v.replace(/^\/?(in\/)?/, '');
  if (kind === 'github' && !/\./.test(v)) return 'https://github.com/' + v.replace(/^\//, '');
  return 'https://' + v.replace(/^\/+/, '');
};
const shortUrl = u => String(u).replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
const HOST_LABELS = [[/behance\.net/, 'Behance'], [/dribbble\.com/, 'Dribbble'], [/medium\.com/, 'Medium'], [/figma\.com/, 'Figma'], [/github\.com/, 'GitHub'], [/gitlab\.com/, 'GitLab'], [/linkedin\.com/, 'LinkedIn'], [/notion\.(site|so)/, 'Portafolio'], [/(github\.io|vercel\.app|netlify\.app|pages\.dev|onrender\.com)/, 'Portafolio']];
function linkLabel(kind, url, style = 'label') {
  if (style === 'full') return url;
  if (style === 'short') return shortUrl(url);
  const h = HOST_LABELS.find(([re]) => re.test(url));
  if (kind === 'project') return h && h[1] === 'GitHub' ? 'Repositorio' : h && h[1] !== 'Portafolio' ? h[1] : 'Ver proyecto';
  return { linkedin: 'LinkedIn', github: 'GitHub', web: h ? h[1] : 'Portafolio' }[kind] || (h ? h[1] : 'Enlace');
}
function cvLinks(cv) {
  const b = cv.basics || {}, st = cv.linkStyle || 'label';
  return [['linkedin', b.linkedin], ['github', b.github], ['web', b.web]].filter(x => x[1] && String(x[1]).trim()).map(([k, v]) => { const url = urlOf(v, k); return { kind: k, url, label: linkLabel(k, url, st) }; });
}
const projLink = (cv, p) => { const url = urlOf(p.link, 'project'); return url ? { url, label: linkLabel('project', url, cv.linkStyle || 'label') } : null; };

/* ───────────── maquetación única (PDF y vista previa) ───────────── */
const PG = { W: 595.28, H: 841.89, ML: 50, MR: 50, MT: 42, MB: 42, BODY: 10.5 };
let _mctx = null;
const textW = (t, size, f = 'R', sp = 0) => {
  _mctx = _mctx || document.createElement('canvas').getContext('2d');
  _mctx.font = `${f.includes('I') ? 'italic ' : ''}${f.includes('B') ? 'bold ' : ''}${size}px "Times New Roman",Times,"Liberation Serif",serif`;
  return (_mctx.measureText(t).width + sp * t.length) * 1.015;
};
function wrapText(text, size, f, maxW, firstW = maxW) {
  const words = String(text).split(/\s+/).filter(Boolean), lines = []; let cur = '', lim = firstW;
  words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (textW(t, size, f) <= lim || !cur) cur = t; else { lines.push(cur); cur = w; lim = maxW; } });
  if (cur) lines.push(cur); return lines.length ? lines : [''];
}
/* Orden fijo: Experiencia → Proyectos → Educación → Liderazgo → Habilidades → Certificaciones y cursos → Idiomas (último) */
const SEC_DEFAULT = ['experience', 'projects', 'education', 'leadership', 'skills', 'certs', 'languages'];
const sectionSeq = cv => SEC_DEFAULT;
function cvLayout(cv) {
  const { W, H, ML, MR, MT, MB, BODY } = PG, CW = W - ML - MR, pages = [[]]; let y = MT, pi = 0;
  const b = cv.basics || {}, s = cv.skills || {}, LH = 1.27;
  const room = h => { if (y + h > H - MB) { pages.push([]); pi++; y = MT; } };
  const put = o => pages[pi].push(o);
  const txt = (x, base, text, size, f = 'R', extra = {}) => put({ t: 'text', x, y: base, text, size, f, ...extra });
  const baseOf = size => y + size * 0.92;
  // línea centrada compuesta por tramos (con enlaces)
  const centered = (runs, size) => {
    const lines = []; let cur = [], w = 0, sepW = textW(' · ', size);
    runs.forEach(r => { const rw = textW(r.text, size, r.f || 'R'); if (cur.length && w + sepW + rw > CW) { lines.push(cur); cur = []; w = 0; } w += (cur.length ? sepW : 0) + rw; cur.push(r); });
    if (cur.length) lines.push(cur);
    lines.forEach(ln => {
      room(size * LH); const tot = sum(ln.map(r => textW(r.text, size, r.f || 'R'))) + sepW * (ln.length - 1); let x = (W - tot) / 2;
      ln.forEach((r, i) => { if (i) { txt(x, baseOf(size), ' · ', size); x += sepW; } txt(x, baseOf(size), r.text, size, r.f || 'R', r.link ? { link: r.link } : {}); x += textW(r.text, size, r.f || 'R'); });
      y += size * LH;
    });
  };
  const h2 = title => { room(11 * LH + 22); y += 7; const sz = 11; txt(ML, baseOf(sz), title.toUpperCase(), sz, 'B', { sp: 0.6 }); put({ t: 'rule', x1: ML, x2: W - MR, y: y + sz + 1.5 }); y += sz * LH + 3.5; };
  const leftRight = (left, right, size, fl = 'B', fr = 'R', link = null) => {
    if (!left && !right) return; const rw = right ? textW(right, size, fr) + 10 : 0, lines = wrapText(left || '', size, fl, CW - rw);
    lines.forEach((l, i) => { room(size * LH); txt(ML, baseOf(size), l, size, fl, i === 0 && link ? { link } : {}); if (i === 0 && right) txt(W - MR - textW(right, size, fr), baseOf(size), right, size, fr); y += size * LH; });
  };
  const bullet = t => {
    const ind = 13, lines = wrapText(t, BODY, 'R', CW - ind - 2);
    lines.forEach((l, i) => { room(BODY * LH); if (i === 0) txt(ML + 3, baseOf(BODY), '•', BODY); txt(ML + ind, baseOf(BODY), l, BODY); y += BODY * LH; });
  };
  const para = (t, f = 'R') => wrapText(t, BODY, f, CW).forEach(l => { room(BODY * LH); txt(ML, baseOf(BODY), l, BODY, f); y += BODY * LH; });
  const labeled = (label, t) => {
    const lw = textW(label + ' ', BODY, 'B'), lines = wrapText(t, BODY, 'R', CW, CW - lw);
    lines.forEach((l, i) => { room(BODY * LH); if (i === 0) { txt(ML, baseOf(BODY), label, BODY, 'B'); txt(ML + lw, baseOf(BODY), l, BODY); } else txt(ML, baseOf(BODY), l, BODY); y += BODY * LH; });
  };
  const gap = n => { y += n; };
  const bl = a => (a || []).filter(x => x && x.trim());
  const entry = e => {
    room(BODY * LH * 3); leftRight(e.org, e.location, BODY, 'B', 'R'); leftRight(e.role, e.dates, BODY, 'I', 'R'); bl(e.bullets).forEach(bullet); gap(4);
  };
  // encabezado
  { const sz = 20, nm = (b.name || 'Nombre Apellido'); const w = textW(nm, sz, 'B', 0.3); txt((W - w) / 2, baseOf(sz), nm, sz, 'B', { sp: 0.3 }); y += sz * 1.2; }
  const runs = [b.location && { text: b.location }, b.email && { text: b.email, link: 'mailto:' + b.email }, b.phone && { text: b.phone }, ...cvLinks(cv).map(l => ({ text: l.label, link: l.url }))].filter(Boolean);
  centered(runs.length ? runs : [{ text: LL(cv, 'contact') }], 10); gap(2);
  const LB = k => LL(cv, k);
  if (cv.summary && cv.summary.trim()) { h2(LB('summary')); para(cv.summary); }
  const SEC = {
    education: () => { const edu = (cv.education || []).filter(e => e.school || e.degree); if (edu.length) { h2(LB('education')); edu.forEach(e => { room(BODY * LH * 2); leftRight(e.school, e.location, BODY, 'B', 'R'); leftRight(e.degree, e.dates, BODY, 'I', 'R'); if (e.details) para(e.details); gap(4); }); } },
    experience: () => { const exp = (cv.experience || []).filter(e => e.org || e.role || bl(e.bullets).length); if (exp.length) { h2(LB('experience')); exp.forEach(entry); } else if (noExpText(cv)) { h2(LB('experience')); para(noExpText(cv)); gap(4); } },
    projects: () => { const pr = (cv.projects || []).filter(p => p.name || bl(p.bullets).length); if (pr.length) { h2(LB('projects')); pr.forEach(p => { room(BODY * LH * 2); const l = projLink(cv, p); const nameW = textW(p.name || '', BODY, 'B'); room(BODY * LH);
      txt(ML, baseOf(BODY), p.name || '', BODY, 'B'); if (l) { const sepW = textW(' · ', BODY); txt(ML + nameW, baseOf(BODY), ' · ', BODY); txt(ML + nameW + sepW, baseOf(BODY), l.label, BODY, 'R', { link: l.url }); }
      if (p.dates) txt(W - MR - textW(p.dates, BODY), baseOf(BODY), p.dates, BODY); y += BODY * LH; bl(p.bullets).forEach(bullet); gap(4); }); } },
    leadership: () => { const lead = (cv.leadership || []).filter(e => e.org || e.role || bl(e.bullets).length); if (lead.length) { h2(LB('leadership')); lead.forEach(entry); } },
    skills: () => {
      const sk = [];
      if (s.technical && s.technical.trim()) s.technical.split('\n').filter(x => x.trim()).forEach(l => { const m = l.match(/^([^:]{2,32}:)\s*(.*)$/); sk.push(m ? [m[1], m[2]] : ['', l]); });
      if (s.interests) sk.push([LB('interests'), s.interests]);
      if (sk.length) { h2(LB('skills')); sk.forEach(([l, t]) => l ? labeled(l, t) : para(t)); }
    },
    certs: () => { if (s.certs && s.certs.trim()) { h2(LB('certsH')); s.certs.split(/\n|;/).map(x => x.trim()).filter(Boolean).forEach(bullet); } },
    languages: () => { if (s.languages && s.languages.trim()) { h2(LB('langH')); para(s.languages); } }
  };
  sectionSeq(cv).forEach(k => SEC[k] && SEC[k]());
  return pages;
}

/* vista previa HTML: copia exacta de la maquetación que usa el PDF */
function renderPaper(cv) {
  const { W, H } = PG, pages = cvLayout(cv), px = v => (v / W * 100).toFixed(3) + 'cqw', py = v => (v / H * 100).toFixed(3) + '%';
  const html = pages.map((items, n) => `<div class="pdfpg" aria-label="Página ${n + 1}">` + items.filter(i => i.text !== '' || i.t === 'rule').map(i => {
    if (i.t === 'rule') return `<i class="pdfrule" style="left:${px(i.x1)};width:${px(i.x2 - i.x1)};top:${py(i.y)}"></i>`;
    const st = `left:${px(i.x)};top:${py(i.y - i.size * 0.86)};font-size:${px(i.size)};${i.f.includes('B') ? 'font-weight:700;' : ''}${i.f.includes('I') ? 'font-style:italic;' : ''}${i.sp ? `letter-spacing:${px(i.sp)};` : ''}`;
    return i.link ? `<a class="pdft pdfl" href="${esc(i.link)}" target="_blank" rel="noopener" style="${st}">${esc(i.text)}</a>` : `<span class="pdft" style="${st}">${esc(i.text)}</span>`;
  }).join('') + `<small class="pdfn">${n + 1}/${pages.length}</small></div>`).join('');
  return `<div class="pdfpages">${html}</div>`;
}

/* ───────────── PDF real (texto seleccionable, enlaces activos) ───────────── */
const WIN1252 = { '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87, 'ˆ': 0x88, '‰': 0x89, 'Š': 0x8A, '‹': 0x8B, 'Œ': 0x8C, 'Ž': 0x8E, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98, '™': 0x99, 'š': 0x9A, '›': 0x9B, 'œ': 0x9C, 'ž': 0x9E, 'Ÿ': 0x9F };
function pdfText(s) {
  let o = '(';
  for (const ch of String(s)) {
    let c = WIN1252[ch] || ch.codePointAt(0); if (c > 255) c = 63; if (c < 32) c = 32;
    o += (c === 40 || c === 41 || c === 92 ? '\\' : '') + String.fromCharCode(c);
  }
  return o + ')';
}
const f2 = n => (Math.round(n * 100) / 100).toString();
const buildPdf = cv => pdfFromPages(cvLayout(cv), (cv.basics && cv.basics.name || cv.name || 'CV') + ' - CV', (cv.basics && cv.basics.name) || '');
function pdfFromPages(pages, titleStr, authorStr) {
  const H = PG.H, W = PG.W, FONT = { R: 'F1', B: 'F2', I: 'F3', BI: 'F4' };
  const objs = []; const add = body => { objs.push(body); return objs.length; };
  const catalog = add(''), pagesObj = add(''), fonts = ['Times-Roman', 'Times-Bold', 'Times-Italic', 'Times-BoldItalic'].map(n => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`));
  const info = add(`<< /Title ${pdfText(titleStr)} /Author ${pdfText(authorStr)} /Producer (JobTrack) >>`);
  const kids = [];
  pages.forEach(items => {
    let c = '0 g\n', annots = [];
    items.forEach(i => {
      if (i.t === 'rule') { c += `0.6 w 0 G ${f2(i.x1)} ${f2(H - i.y)} m ${f2(i.x2)} ${f2(H - i.y)} l S\n`; return; }
      if (!i.text) return;
      const fk = FONT[i.f] || 'F1', yy = H - i.y, w = textW(i.text, i.size, i.f, i.sp || 0) / 1.015;
      c += `BT ${i.link ? '0.05 0.2 0.6 rg' : '0 g'} /${fk} ${f2(i.size)} Tf ${f2(i.sp || 0)} Tc ${f2(i.x)} ${f2(yy)} Td ${pdfText(i.text)} Tj ET\n`;
      if (i.link) {
        c += `0.4 w 0.05 0.2 0.6 RG ${f2(i.x)} ${f2(yy - 1.5)} m ${f2(i.x + w)} ${f2(yy - 1.5)} l S\n`;
        const url = i.link.replace(/[^\x20-\x7E]/g, ch => encodeURIComponent(ch));
        annots.push(add(`<< /Type /Annot /Subtype /Link /Rect [${f2(i.x)} ${f2(yy - 3)} ${f2(i.x + w)} ${f2(yy + i.size)}] /Border [0 0 0] /A << /S /URI /URI ${pdfText(url)} >> >>`));
      }
    });
    const content = add(`<< /Length ${c.length} >>\nstream\n${c}endstream`);
    kids.push(add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${fonts[0]} 0 R /F2 ${fonts[1]} 0 R /F3 ${fonts[2]} 0 R /F4 ${fonts[3]} 0 R >> >> /Contents ${content} 0 R${annots.length ? ` /Annots [${annots.map(a => a + ' 0 R').join(' ')}]` : ''} >>`));
  });
  objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesObj} 0 R /Lang (es) >>`;
  objs[pagesObj - 1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
  let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'; const offs = [];
  objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const bytes = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
  return new Blob([bytes], { type: 'application/pdf' });
}

/* ───────────── reformulador de viñetas (XYZ) ───────────── */
const FUNC_EX = [
  { re: /(api|endpoint|rest|backend|servidor|microserv)/i, area: 'IT', fn: 'APIs / backend', ex: 'Diseñé e implementé 12 endpoints REST en Node.js y Express, reduciendo 35 % el tiempo de respuesta (de 800 a 520 ms) al incorporar caché con Redis.' },
  { re: /(base de datos|sql|postgres|mysql|mongo|consulta|query)/i, area: 'IT', fn: 'Bases de datos', ex: 'Optimicé 8 consultas críticas en PostgreSQL con índices y reescritura de joins, bajando de 4 s a 600 ms los reportes diarios que usaban 40 analistas.' },
  { re: /(deploy|despliegue|ci\/cd|docker|devops|pipeline|servidor|cloud|aws|render)/i, area: 'IT', fn: 'Despliegue / DevOps', ex: 'Automaticé el despliegue con GitHub Actions y Docker, reduciendo de 45 a 8 minutos cada release y eliminando 100 % de los errores manuales de configuración.' },
  { re: /(test|prueba|qa|calidad|bug|error)/i, area: 'IT', fn: 'Pruebas y calidad', ex: 'Escribí 120 pruebas automatizadas con Jest que elevaron la cobertura de 35 % a 82 % y redujeron 40 % los bugs reportados por usuarios en producción.' },
  { re: /(frontend|interfaz|react|vue|angular|web|pagina|página|html|css)/i, area: 'IT', fn: 'Frontend / web', ex: 'Reconstruí la interfaz de checkout en React con carga diferida, mejorando 28 % el tiempo de carga (Lighthouse 61 → 89) y 9 % la conversión mensual.' },
  { re: /(dise[nñ]|ux|ui|prototip|figma|wireframe|usabilidad)/i, area: 'Diseño', fn: 'UX / UI', ex: 'Rediseñé el flujo de registro en Figma tras 12 entrevistas y 3 pruebas de usabilidad, reduciendo 38 % el abandono y el tiempo de tarea de 4,5 a 2,8 minutos.' },
  { re: /(marca|branding|identidad|logo|manual de marca)/i, area: 'Diseño', fn: 'Identidad / branding', ex: 'Creé la identidad visual de 6 marcas de pymes (logo, paleta y manual), alcanzando 100 % de aprobación en primera ronda y 4,8/5 de satisfacción del cliente.' },
  { re: /(redes|social|contenido|instagram|campa[nñ]a|marketing|publicaci)/i, area: 'General', fn: 'Contenido / redes', ex: 'Diseñé 90 piezas gráficas mensuales para Instagram y LinkedIn, aumentando 45 % el alcance orgánico y 22 % la interacción en 3 meses con tableros de Canva y calendario editorial.' },
  { re: /(atenci[oó]n|cliente|soporte|reclamo|ticket)/i, area: 'General', fn: 'Atención al cliente', ex: 'Resolví 35 consultas diarias con 94 % de satisfacción, reduciendo 20 % el tiempo medio de respuesta al estandarizar 15 respuestas modelo en el CRM.' },
  { re: /(venta|comercial|cuenta|negoci|prospect)/i, area: 'General', fn: 'Ventas', ex: 'Capté 28 cuentas nuevas en 6 meses mediante prospección en LinkedIn y seguimiento semanal, superando 18 % la meta trimestral y generando USD 42 000 en ingresos.' },
  { re: /(proyecto|equipo|coordin|gesti|liderazgo|lider|planific)/i, area: 'General', fn: 'Gestión de proyectos / equipo', ex: 'Coordiné un equipo de 6 personas en 4 proyectos simultáneos, entregando 100 % de los hitos a tiempo y reduciendo 15 % los costos mediante planificación semanal en Jira.' },
  { re: /(capacit|ense[nñ]|mentor|docen|taller)/i, area: 'General', fn: 'Capacitación / mentoría', ex: 'Capacité a 25 colaboradores en 5 talleres prácticos, elevando 30 % la autonomía medida en evaluaciones y reduciendo a la mitad las consultas repetidas al equipo.' },
  { re: /(document|administr|archivo|factur|carga de datos|planilla|excel)/i, area: 'General', fn: 'Administración / documentos', ex: 'Digitalicé y ordené 1 200 documentos en Google Drive con una nomenclatura estándar, reduciendo de 15 a 3 minutos la búsqueda de archivos y evitando 100 % de duplicados.' },
  { re: /(dato|analis|an[aá]lisis|reporte|dashboard|metric|estad)/i, area: 'IT', fn: 'Análisis de datos', ex: 'Construí un dashboard en Power BI con 14 indicadores que consolidó 5 fuentes de datos, ahorrando 10 horas semanales de reportes manuales a 3 áreas.' }
];
const METRICS = {
  IT: [['reduciendo [X %] el tiempo de respuesta / los errores', 'latencia, tasa de errores, tiempo de despliegue'], ['atendiendo a [N] usuarios / [N] peticiones por día', 'usuarios activos, peticiones, volumen de datos'], ['ahorrando [N] horas por semana al equipo', 'horas ahorradas, tickets cerrados']],
  'Diseño': [['aumentando [X %] la conversión / interacción', 'conversión, clics, alcance, NPS'], ['reduciendo [X %] el tiempo de la tarea o de producción', 'minutos por tarea, ciclos de revisión'], ['entregando [N] piezas / pantallas para [N] clientes', 'piezas entregadas, aprobación en primera ronda']],
  General: [['logrando [X %] más / menos [ventas, costos, tiempos]', 'ventas, costos, tiempo de entrega'], ['para [N] clientes / personas / áreas', 'clientes atendidos, personas capacitadas'], ['superando [X %] la meta de [período]', 'cumplimiento de metas, satisfacción']]
};
function pickVerb(t, area) {
  const m = { IT: 'Desarrollé', 'Diseño': 'Diseñé', General: 'Gestioné' }; if (/^(el|la|los|las|un|una)\b/i.test(t)) return m[area] || 'Gestioné'; return m[area] || 'Gestioné';
}
const IRR = { mantener: 'Mantuve', hacer: 'Hice', tener: 'Tuve', reducir: 'Reduje', producir: 'Produje', conducir: 'Conduje', traducir: 'Traduje', poner: 'Puse', ser: 'Fui', estar: 'Estuve', dar: 'Di', ver: 'Vi', ir: 'Fui', crear: 'Creé', leer: 'Leí', proveer: 'Proveí', obtener: 'Obtuve', mejorar: 'Mejoré' };
function inf2past(w) {
  const x = w.toLowerCase(); if (IRR[x]) return IRR[x];
  let r; if (/zar$/.test(x)) r = x.slice(0, -3) + 'cé'; else if (/car$/.test(x)) r = x.slice(0, -3) + 'qué'; else if (/gar$/.test(x)) r = x.slice(0, -3) + 'gué'; else if (/ar$/.test(x)) r = x.slice(0, -2) + 'é'; else if (/[ei]r$/.test(x)) r = x.slice(0, -2) + 'í'; else return '';
  return cap1(r);
}
function rewriteSuggestions(raw, area = 'General', years = 0, lang = 'es') {
  if (lang === 'en') return rewriteSuggestionsEn(raw, area, years); if (lang !== 'es') return rewriteSuggestionsGuide(raw);
  let t = String(raw || '').trim().replace(/[.;]+$/, ''); if (!t) return null;
  const c = bulletCheck(t); let verb = '', rest = t;
  for (const [re, rep] of WEAK_MAP) if (re.test(t)) { verb = rep.trim(); rest = t.replace(re, ''); const w1 = rest.split(/\s+/)[0], pv = /(ar|er|ir)$/i.test(w1) && w1.length > 4 ? inf2past(w1) : ''; if (pv) { verb = pv; rest = rest.slice(w1.length).trim(); } break; }
  if (!verb) { const m = t.match(/^(\S+)\s+(.*)$/); if (c.verb && m) { verb = m[1]; rest = m[2]; } else { verb = pickVerb(t, area); rest = t.charAt(0).toLowerCase() + t.slice(1); } }
  rest = rest.replace(/\s+/g, ' ').trim();
  const tech = (extractKeywords(t, '').keywords || []).filter(k => isTechKw(k)).slice(0, 2).map(k => k.k);
  const zTxt = tech.length ? tech.join(' y ') : (area === 'Diseño' ? '[herramienta o método: Figma, investigación, sistema de diseño…]' : area === 'IT' ? '[tecnología o método: Node.js, Docker, pruebas automatizadas…]' : '[herramienta o método: Excel, CRM, plan semanal…]');
  const M = METRICS[area] || METRICS.General, V = [];
  const hasMetric = c.metric;
  const miss = c.xyzMiss || [], orig = verb + ' ' + rest;
  const yAdd = (/venta|cliente|comercial|report|document|atenci/i.test(t) && area !== 'IT') ? M[2][0] : M[0][0], zAdd = tech.length ? `usando ${zTxt}` : `usando ${zTxt}`;
  if (!c.xyz) {
    const need = []; if (miss.includes('Y')) need.push(yAdd); if (miss.includes('Z')) need.push(zAdd);
    V.push({ title: 'Tu viñeta + lo que le falta para ser XYZ', text: `${orig}${need.length ? ', ' + need.join(', ') : ''}.`, why: `Conserva tu redacción y solo añade ${need.length === 2 ? 'el resultado medible (Y) y el método (Z)' : miss.includes('Y') ? 'el resultado medible (Y)' : 'el método o herramienta (Z)'}.` });
  } else {
    V.push({ title: 'Ya es XYZ: versión más clara', text: `${orig}.`, why: 'Cumple X, Y y Z. Verifica que la cifra sea real y que el resultado vaya antes que la herramienta.' });
  }
  V.push({ title: 'XYZ ordenada (logro → métrica → método)', text: `${verb} ${rest}${hasMetric ? '' : ', ' + M[0][0]}, medido por [${M[0][1].split(',')[0]}], mediante ${zTxt}.`, why: 'X = lo que lograste · Y = cómo lo mediste · Z = lo que hiciste para lograrlo.' });
  V.push({ title: 'Con alcance y escala', text: `${verb} ${rest} ${M[1][0]}${hasMetric ? '' : ', ' + M[2][0]}.`, why: 'Los números de escala (usuarios, equipos, volumen) dan contexto al reclutador y al ATS.' });
  V.push({ title: years < 2 ? 'Versión para proyecto / poca experiencia' : 'Versión corta de impacto', text: years < 2 ? `${verb} ${rest} en un proyecto ${area === 'Diseño' ? 'académico o personal' : 'académico, personal o de bootcamp'} ([N] usuarios de prueba / [N] funciones / [N] semanas), usando ${zTxt}.` : `${verb} ${rest} ([${M[0][1].split(',')[0]}: X %]) con ${zTxt}.`, why: years < 2 ? 'Sin experiencia laboral, un proyecto con alcance concreto vale como logro: indica cuántos usuarios, funciones o semanas.' : 'Cuando el espacio es poco, deja el verbo, el resultado y la herramienta.' });
  const fx = FUNC_EX.find(f => f.re.test(t) && (f.area === area || f.area === 'General' || area === 'General')) || FUNC_EX.find(f => f.re.test(t));
  const probs = []; if (!c.verb || c.weak) probs.push('Empieza con un verbo de acción en pasado'); if (!hasMetric) probs.push('Falta una métrica (%, tiempo, cantidad, dinero)'); if (!c.xyz) probs.push('No sigue XYZ' + (c.xyzMiss && c.xyzMiss.length ? ' (falta ' + c.xyzMiss.map(k => ({ X: 'logro claro', Y: 'resultado medible', Z: 'método/herramienta' })[k]).join(' y ') + ')' : '')); if (c.long) probs.push('Es muy larga: máximo 2 líneas');
  return { problems: probs, variants: V, model: fx ? { fn: fx.fn, ex: fx.ex } : null };
}
const rwHtml = (r, attrs) => !r ? '' : `<div class="rw-box">${r.guide ? '<div class="note"><i data-ic="info"></i><span>El asistente de reescritura genera frases en español e inglés. Para este idioma sigue la fórmula: <b>logré [X], medido por [Y], mediante [Z]</b>, escrita directamente en el idioma del CV.</span></div>' : ''}${r.problems.length ? `<div class="rw-pr">${r.problems.map(p => `<span class="badge b-warn">${esc(p)}</span>`).join('')}</div>` : '<div class="rw-pr"><span class="badge b-ok">✓ Ya cumple lo básico; aun así puedes pulirla</span></div>'}` +
  r.variants.map((v, i) => `<div class="rw-v"><b>${esc(v.title)}</b><p>${esc(v.text).replace(/\[([^\]]+)\]/g, '<mark>[$1]</mark>')}</p><small class="muted">${esc(v.why)}</small><div><button class="btn btn-sm" data-ed="rw-use" ${attrs} data-v="${i}">Usar esta y completar los [corchetes]</button></div></div>`).join('') +
  (r.model ? `<div class="rw-v rw-model"><b>Ejemplo real: ${esc(r.model.fn)}</b><p>${esc(r.model.ex)}</p><small class="muted">Cifras de ejemplo: reemplázalas por las tuyas; no inventes datos que no puedas defender en entrevista.</small></div>` : '') +
  `<small class="muted">Si no tienes la cifra exacta, usa un rango o estimación honesta (“≈ 30 %”, “más de 20 usuarios”).</small></div>`;

/* ───────────── revisor de ortografía y gramática ───────────── */
const SPELL_ES = { tambien: 'también', ademas: 'además', asi: 'así', analisis: 'análisis', metodologia: 'metodología', metodologias: 'metodologías', tecnologia: 'tecnología', tecnologias: 'tecnologías', informatica: 'informática', tecnico: 'técnico', tecnica: 'técnica', tecnicas: 'técnicas', tecnicos: 'técnicos', basico: 'básico', basica: 'básica', codigo: 'código', codigos: 'códigos', pagina: 'página', paginas: 'páginas', linea: 'línea', lineas: 'líneas', area: 'área', areas: 'áreas', exito: 'éxito', numero: 'número', ingles: 'inglés', frances: 'francés', aleman: 'alemán', portugues: 'portugués', telefono: 'teléfono', electronico: 'electrónico', dinamico: 'dinámico', automatico: 'automático', automaticos: 'automáticos', rapido: 'rápido', estadisticas: 'estadísticas', estadistica: 'estadística', matematicas: 'matemáticas', logistica: 'logística', grafico: 'gráfico', graficos: 'gráficos', graficas: 'gráficas', diseno: 'diseño', disenos: 'diseños', disenar: 'diseñar', anos: 'años', ano: 'año', companeros: 'compañeros', companero: 'compañero', espanol: 'español', economia: 'economía', categoria: 'categoría', garantia: 'garantía', energia: 'energía', compania: 'compañía', ingenieria: 'ingeniería', psicologia: 'psicología', biologia: 'biología', administracion: 'administración', gestion: 'gestión', cuestion: 'cuestión', arquitectonico: 'arquitectónico', analitica: 'analítica', unico: 'único', desarollo: 'desarrollo', desarollar: 'desarrollar', desarollador: 'desarrollador', experiensia: 'experiencia', esperiencia: 'experiencia', aprendisaje: 'aprendizaje', conocimento: 'conocimiento', implementacion: 'implementación' };
const SPELL_EN = { teh: 'the', recieve: 'receive', seperate: 'separate', definately: 'definitely', occured: 'occurred', managment: 'management', developement: 'development', experiance: 'experience', responsability: 'responsibility', acheived: 'achieved', enviroment: 'environment', sucessful: 'successful', bussiness: 'business', comunication: 'communication', langauge: 'language', knowlege: 'knowledge', begining: 'beginning', collegue: 'colleague', thier: 'their', aplication: 'application', databse: 'database', maintainance: 'maintenance', independant: 'independent' };
const TECH_CASE = ['JavaScript', 'TypeScript', 'Node.js', 'GitHub', 'GitLab', 'LinkedIn', 'MySQL', 'PostgreSQL', 'MongoDB', 'WordPress', 'Figma', 'Docker', 'React', 'Angular', 'Python', 'HTML', 'CSS', 'SQL', 'API', 'APIs', 'AWS', 'UI', 'UX', 'Photoshop', 'Illustrator', 'Kubernetes', 'Jira', 'Excel', 'PowerPoint', 'Sequelize', 'Express', 'Redis', 'Jenkins'];
const TECH_MAP = new Map(TECH_CASE.map(t => [t.toLowerCase(), t]).concat([['nodejs', 'Node.js'], ['postgres', 'PostgreSQL'], ['java script', 'JavaScript'], ['git hub', 'GitHub']]));
const VAGUE = [[/\b(varios|varias|muchos|muchas|diversos|diversas|algunos|algunas|bastantes?)\b/i, 'Cuantifica: cambia “varios/muchos” por una cifra o rango (“12 clientes”).'], [/\b(etc\.?|entre otros|y m[aá]s|y otras cosas)\b/i, 'Evita “etc.” y “entre otros”: nombra lo importante; el ATS solo lee lo escrito.'], [/\b(tareas varias|cosas|diferentes tareas|distintas tareas)\b/i, 'Frase vaga: describe la tarea concreta y su resultado.'], [/\b(mejor[eé] mucho|gran(des)? cantidad|a veces|bastante)\b/i, 'Impreciso: sustituye por una métrica (“mejoré 25 %”).'], [/\b(many|several|various|some|a lot of)\b/i, 'Vague quantity: use a number or range (“12 clients”).']];
const CLICHE = /\b(proactiv[oa]|din[aá]mic[oa]|apasionad[oa]|orientad[oa] a resultados|trabajo en equipo|buen[ao]s? comunicador|team player|hard-?working|detail-?oriented|go-?getter|self-?motivated|results-?driven)\b/i;
const STOPW = new Set('para como entre desde hasta sobre cuando donde porque pero sino este esta estos estas ellos ellas tiene tienen hacer with that this from have been were their which would about into'.split(' '));
const accentMap = (() => { const m = new Map(); ACTION.forEach(v => { const n = norm(v); if (n !== v) m.set(n, v); }); return m; })();
const escRe = x => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wre = w => new RegExp(`(?<![\\p{L}])${escRe(w)}(?![\\p{L}])`, 'gu');
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const matchCase = (src, rep) => (src === src.toUpperCase() && src.length > 1 ? rep.toUpperCase() : /^[A-ZÁÉÍÓÚÑ]/.test(src) ? cap1(rep) : rep);
function verbClass(w) {
  const x = String(w || '').toLowerCase().replace(/[^a-záéíóúñü]/g, ''); if (x.length < 4) return '';
  if (/(ción|sión|miento|ncia)$/.test(x)) return 'sustantivo'; if (/(ando|iendo)$/.test(x)) return 'gerundio'; if (/[éí]$/.test(x)) return 'pasado (1.ª persona)'; if (/ó$/.test(x)) return 'pasado (3.ª persona)';
  if (/(ar|er|ir)$/.test(x) && x.length > 4) return 'infinitivo'; if (/^[a-z]{3,}ed$/.test(x)) return 'past'; if (/^[a-z]{3,}ing$/.test(x)) return 'gerund'; return '';
}
function textFields(cv) {
  const F = [];
  if (cv.summary) F.push({ path: 'summary', text: cv.summary, label: 'Resumen', kind: 'para' });
  [['experience', 'Experiencia'], ['leadership', 'Liderazgo'], ['projects', 'Proyecto']].forEach(([l, nm]) => (cv[l] || []).forEach((e, i) => (e.bullets || []).forEach((b, j) => { if (b && b.trim()) F.push({ path: `${l}.${i}.bullets.${j}`, text: b, label: `${nm} ${i + 1} (${e.org || e.name || e.role || '—'}) · viñeta ${j + 1}`, kind: 'bullet', group: `${l}.${i}`, dates: e.dates }); })));
  (cv.education || []).forEach((e, i) => { if (e.details) F.push({ path: `education.${i}.details`, text: e.details, label: `Educación ${i + 1}`, kind: 'para' }); });
  return F;
}
const isEs = t => { const w = String(t).toLowerCase().match(/[\p{L}]+/gu) || []; const es = w.filter(x => /^(de|la|el|en|con|para|y|los|las|del|por|una|un|al|que|se)$/.test(x)).length, en = w.filter(x => /^(the|and|of|with|for|to|in|by|a|an|at|on|that|using)$/.test(x)).length; return es >= en; };
function proofread(cv) {
  const out = [], F = textFields(cv);
  const add = (f, kind, msg, o = {}) => out.push({ path: f.path, where: f.label, kind, msg, ...o });
  F.forEach(f => {
    const t = f.text;
    if (/ {2,}/.test(t)) add(f, 'ortografía', 'Espacios dobles.', { bad: t.match(/ {2,}/)[0], fix: x => x.replace(/ {2,}/g, ' ') });
    if (/\s[,.;:](?=\s|$)/.test(t)) add(f, 'gramática', 'Espacio antes de un signo de puntuación.', { bad: t.match(/\s[,.;:]/)[0], fix: x => x.replace(/\s+([,.;:])/g, '$1') });
    if (/[\p{L}][,;:][\p{L}]/u.test(t)) add(f, 'gramática', 'Falta un espacio después de la coma, punto y coma o dos puntos.', { bad: t.match(/[\p{L}][,;:][\p{L}]/u)[0], fix: x => x.replace(/([\p{L}])([,;:])(?=[\p{L}])/gu, '$1$2 ') });
    const rep = t.match(/(?<![\p{L}])([\p{L}]{2,})\s+\1(?![\p{L}])/iu); if (rep) add(f, 'repetición', `Palabra repetida: «${rep[0]}».`, { bad: rep[0], fix: x => x.replace(/(?<![\p{L}])([\p{L}]{2,})\s+\1(?![\p{L}])/giu, '$1') });
    if (/!{1,}/.test(t)) add(f, 'estilo', 'Evita signos de exclamación en un CV.', { bad: '!', fix: x => x.replace(/!+/g, '') });
    if (/^\s*(yo|mi|me)\b/i.test(t)) add(f, 'estilo', 'Evita la primera persona explícita (“Yo desarrollé…”): empieza directo con el verbo.', { bad: t.match(/^\s*(yo|mi|me)\b/i)[0], fix: x => cap1(x.replace(/^\s*(yo)\s+/i, '')) });
    if (f.kind === 'bullet') {
      if (/^[a-záéíóúñ]/.test(t.trim())) add(f, 'ortografía', 'La viñeta empieza con minúscula.', { bad: t.trim().split(' ')[0], fix: x => cap1(x.trim()) });
      const first = t.trim().split(/\s+/)[0].replace(/[^\p{L}]/gu, '');
      const acc = accentMap.get(norm(first)); if (acc && first.toLowerCase() !== acc && /[eao]$/i.test(first)) add(f, 'ortografía', `Verbo sin tilde al inicio: «${first}» → «${matchCase(first, acc)}» (pasado, 1.ª persona).`, { bad: first, sug: matchCase(first, acc), fix: x => x.replace(new RegExp('^\\s*' + first), matchCase(first, acc)) });
      for (const [re, rep2] of WEAK_MAP) if (re.test(t.trim())) { add(f, 'verbo débil', `Frase débil al inicio: «${t.trim().match(re)[0].trim()}».`, { bad: t.trim().match(re)[0], sug: rep2.trim(), fix: x => x.trim().replace(re, rep2) }); break; }
      if (WEAK_RE.test(t.trim()) && !WEAK_MAP.some(([re]) => re.test(t.trim()))) add(f, 'verbo débil', 'Frase débil: cámbiala por un verbo de impacto (Lideré, Implementé, Reduje…).');
    }
    // palabras con error conocido
    const seen = new Set(), ES = isEs(t);
    (t.match(/[\p{L}.]+/gu) || []).forEach(w0 => {
      const w = w0.replace(/\.+$/, ''), lw = w.toLowerCase(); if (!w || seen.has(lw)) return;
      const es = SPELL_ES[lw], en = SPELL_EN[lw], tc = TECH_MAP.get(lw), rx = wre(w);
      const mk = sug => { seen.add(lw); add(f, 'ortografía', `«${w}» → «${sug}».`, { bad: w, sug, fix: x => x.replace(rx, sug) }); };
      if (es && lw !== es && ES) mk(matchCase(w, es));
      else if (en) mk(matchCase(w, en));
      else if (ES && /^[\p{L}]{3,}(cion|sion)$/iu.test(w)) mk(w.replace(/cion$/i, 'ción').replace(/sion$/i, 'sión'));
      else if (tc && w !== tc && lw !== 'express') { seen.add(lw); add(f, 'estilo', `Escribe «${tc}» tal como se escribe la herramienta.`, { bad: w, sug: tc, fix: x => x.replace(rx, tc) }); }
    });
    VAGUE.forEach(([re, msg]) => { const m = t.match(re); if (m) add(f, 'frase vaga', `«${m[0]}»: ${msg}`); });
    const cl = t.match(CLICHE); if (cl) add(f, 'estilo', `«${cl[0]}» es un cliché: demuéstralo con un logro concreto en vez de declararlo.`);
    const words = (t.toLowerCase().match(/[\p{L}]{6,}/gu) || []).filter(w => !STOPW.has(w)), cnt = {}; words.forEach(w => cnt[w] = (cnt[w] || 0) + 1);
    const dup = Object.entries(cnt).filter(([, n]) => n >= 2)[0]; if (dup) add(f, 'repetición', `La palabra «${dup[0]}» aparece ${dup[1]} veces en la misma frase: usa un sinónimo.`);
    if (f.kind === 'bullet' && t.trim().split(/\s+/).length > 32) add(f, 'estilo', 'Viñeta muy larga (más de 32 palabras): divídela en dos.');
  });
  // consistencia de tiempos verbales y puntuación por puesto
  const groups = {}; F.filter(f => f.kind === 'bullet').forEach(f => (groups[f.group] = groups[f.group] || []).push(f));
  Object.values(groups).forEach(g => {
    if (g.length < 2) return;
    const cls = g.map(f => verbClass(f.text.trim().split(/\s+/)[0])), counts = {}; cls.filter(Boolean).forEach(c => counts[c] = (counts[c] || 0) + 1);
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    if (top && Object.keys(counts).length > 1) g.forEach((f, i) => { if (cls[i] && cls[i] !== top[0]) add(f, 'tiempo verbal', `Inconsistencia de tiempos verbales: la mayoría de este puesto usa ${top[0]} y esta viñeta usa ${cls[i]} («${f.text.trim().split(/\s+/)[0]}»). Unifica la forma (en CV se recomienda pasado en 1.ª persona: «Desarrollé…»; en el puesto actual, presente).`); });
    const ends = g.map(f => /[.]$/.test(f.text.trim())), withDot = ends.filter(Boolean).length;
    if (withDot && withDot < g.length) g.forEach((f, i) => { if (ends[i] === (withDot < g.length / 2)) add(f, 'gramática', 'Puntuación inconsistente: algunas viñetas de este puesto terminan en punto y otras no.', { fix: x => (withDot >= g.length / 2 ? (x.trim().endsWith('.') ? x : x.trim() + '.') : x.trim().replace(/\.$/, '')) }); });
  });
  const verbs = {}; F.filter(f => f.kind === 'bullet').forEach(f => { const w = norm(f.text.trim().split(/\s+/)[0]); if (w.length > 3) verbs[w] = (verbs[w] || 0) + 1; });
  Object.entries(verbs).filter(([, n]) => n >= 3).forEach(([w, n]) => out.push({ path: '', where: 'Todo el CV', kind: 'repetición', msg: `Empiezas ${n} viñetas con «${w}»: alterna verbos (Diseñé, Construí, Automaticé, Migré…).` }));
  return out;
}
const PF_KIND = { 'ortografía': 'b-bad', 'gramática': 'b-bad', 'verbo débil': 'b-warn', 'repetición': 'b-warn', 'frase vaga': 'b-warn', 'tiempo verbal': 'b-warn', 'estilo': 'b-info' };
function proofHtml(list) {
  if (!list.length) return '<div class="note"><i data-ic="check"></i><span>No se detectaron errores con las reglas del revisor. Aun así, usa el corrector de tu navegador (subrayado rojo) y pide a otra persona que lo lea.</span></div>';
  const by = {}; list.forEach(x => by[x.kind] = (by[x.kind] || 0) + 1);
  return `<div class="pf-sum">${Object.entries(by).map(([k, n]) => `<span class="badge ${PF_KIND[k] || 'b-mute'}">${n} ${k}</span>`).join('')}</div>` + list.map((x, i) => `<div class="pf-it"><span class="badge ${PF_KIND[x.kind] || 'b-mute'}">${x.kind}</span><div><b>${esc(x.where)}</b><p>${esc(x.msg)}</p></div>${x.fix && x.path ? `<button class="btn btn-sm" data-ed="pf-fix" data-i="${i}">Corregir</button>` : ''}</div>`).join('');
}

/* ───────────── etiquetas (keywords) del CV frente a una oferta ───────────── */
function offerTags(cv, offer) {
  const m = matchOffer(offer, cv), bul = allBullets(cv), skills = String(cv.skills && cv.skills.technical || '');
  const where = k => { const n = norm(k); const b = bul.find(x => norm(x).includes(n)); if (b) return 'viñeta: «' + (b.length > 60 ? b.slice(0, 60) + '…' : b) + '»'; if (norm(skills).includes(n)) return 'sección Habilidades'; if (norm(cvText(cv)).includes(n)) return 'otra sección'; return ''; };
  return { m, present: m.matched.map(i => ({ ...i, at: where(i.k) })), partial: m.partial, missing: m.missing.filter(i => i.cat !== 'term') };
}
const tagsHtml = (cv, offer, junior) => {
  const t = offerTags(cv, offer);
  const chip = (cls, i, extra = '') => `<span class="tag-chip ${cls}" title="${esc(i.at || '')}">${esc(i.k)}${i.must ? ' <small>obligatoria</small>' : ''}${extra}</span>`;
  return `<div class="tg-box"><h5>✓ Ya están en tu CV (${t.present.length})</h5><div class="tg-row">${t.present.map(i => chip('tg-ok', i)).join('') || '<small class="muted">Ninguna todavía.</small>'}</div>` +
    (t.partial.length ? `<h5>◐ Parcialmente (tecnología de la misma familia) (${t.partial.length})</h5><div class="tg-row">${t.partial.map(i => chip('tg-mid', i, ` <button class="tg-add" data-ed="tag-add" data-k="${esc(i.k)}" title="Agregar a Habilidades (solo si la dominas)">＋</button>`)).join('')}</div>` : '') +
    `<h5>✕ Faltan en tu CV (${t.missing.length}) — agrégalas solo si realmente las tienes</h5><div class="tg-row">${t.missing.map(i => chip('tg-no', i, ` <button class="tg-add" data-ed="tag-add" data-k="${esc(i.k)}" title="Agregar a Habilidades">＋</button>`)).join('') || '<small class="muted">No faltan palabras clave importantes.</small>'}</div>` +
    `<div class="note" style="margin-top:8px"><i data-ic="info"></i><span>${junior ? 'Con poca experiencia, respalda cada etiqueta en un <b>proyecto</b>, curso o práctica: “Desarrollé una API REST con <b>Node.js</b> en el proyecto final…”.' : 'Para que la etiqueta puntúe más, además de listarla en Habilidades úsala dentro de una viñeta con resultado (el ATS valora el contexto).'}</span></div></div>`;
};
