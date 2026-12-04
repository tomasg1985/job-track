/* ==========================================================================
   p9 · Simulador ATS paso a paso, ejemplos en los consejos, perfil junior
   ========================================================================== */

/* ───────────── ejemplos (mal / bien) para los consejos ATS ───────────── */
const ATS_EX = [
  [/Nombre completo/, 'TOMI | Dev', 'Tomás Gabriel Herrera', 'El ATS busca el nombre en la primera línea, en texto normal.'],
  [/Email presente|Email con aspecto/, 'tomi_dev99@hotmail.com', 'tomas.herrera@gmail.com', 'Nombre y apellido, sin números ni apodos.'],
  [/Teléfono/, '11 5555 0000', '+54 11 5555-0000', 'Con prefijo internacional: los filtros de contacto lo validan.'],
  [/Ubicación/, 'Zona Norte', 'Buenos Aires, Argentina', 'Muchos filtros descartan por ciudad/país.'],
  [/Enlace profesional|enlaces a LinkedIn/, 'https://www.linkedin.com/in/tomas-herrera-1a2b3c4d5e6f7g8h9/?originalSubdomain=ar', 'LinkedIn · GitHub · Portafolio (enlaces activos)', 'JobTrack muestra una etiqueta clicable en vez de la dirección larga.'],
  [/emojis|íconos/, '📧 tomas@mail.com  ☎ 11 5555', 'tomas@mail.com · +54 11 5555-0000', 'Los íconos se leen como caracteres basura.'],
  [/formación|Institución y título|institución y título/, 'Estudios universitarios', 'Universidad Tecnológica Nacional — Tecnicatura Universitaria en Programación, 2019 – 2022', 'Institución + título + fechas: así lo clasifica el ATS.'],
  [/Fechas en formato|Fechas legibles/, '03/2023 a la fecha · desde hace unos años', 'Mar 2023 – Presente', 'El ATS suma fechas para calcular tus años de experiencia.'],
  [/fecha de inicio y de fin/, '2022', 'Ene 2022 – Dic 2022', 'Con un solo año no se puede calcular la duración.'],
  [/Rango de fechas/, 'Mar 2024 – Mar 2021', 'Mar 2021 – Mar 2024', 'El inicio va antes del fin.'],
  [/Enlaces con formato/, 'linkedin.com/in/ tomas herrera', 'linkedin.com/in/tomas-herrera', 'Sin espacios y con la dirección completa.'],
  [/Orden cronológico/, '2018 – 2020 primero, 2023 – Presente al final', '2023 – Presente primero, luego 2020 – 2023', 'Lo más reciente va arriba.'],
  [/Educación antes que Experiencia/, 'Experiencia → Educación (sin experiencia relevante)', 'Educación → Proyectos → Experiencia', 'Con poca experiencia, la formación va primero.'],
  [/organización, rol y fechas|Cada puesto|Organización y rol/, 'Backend', 'Tech Studio · Backend Developer · Mar 2023 – Presente', 'Los tres datos juntos permiten calcular tu antigüedad.'],
  [/3–5 viñetas/, '1 sola viñeta: «Programación»', '4 viñetas con logros: API, base de datos, pruebas, despliegue', 'Los puestos recientes concentran el puntaje.'],
  [/verbo de acción/, 'Responsable de la API de pagos', 'Diseñé la API de pagos…', 'Verbo en pasado, 1.ª persona.'],
  [/métricas/, 'Mejoré el rendimiento del sistema', 'Reduje 40 % el tiempo de respuesta (de 800 a 480 ms)', 'Números concretos: %, tiempos, usuarios, dinero.'],
  [/XYZ/, 'Hice reportes de ventas', 'Automaticé los reportes de ventas (de 6 h a 40 min por semana) con Python y Power BI', 'Logré [X], medido por [Y], haciendo [Z].'],
  [/frases débiles/, 'Ayudé a clientes con tareas de hosting', 'Resolví 35 consultas diarias de hosting con 94 % de satisfacción', 'Cambia responsabilidades por logros.'],
  [/máximo 2 líneas/, 'Una viñeta de 60 palabras con todo mezclado…', 'Dos viñetas de 20 palabras cada una', 'Una idea por viñeta.'],
  [/Variedad de verbos/, 'Desarrollé… Desarrollé… Desarrollé…', 'Desarrollé… Automaticé… Migré…', 'Repetir el verbo se lee como falta de alcance.'],
  [/Tecnologías respaldadas/, 'Habilidades: Docker (sin mención en la experiencia)', 'Desplegué la API en contenedores Docker en Render', 'El ATS puntúa más la tecnología cuando aparece en una viñeta.'],
  [/proyecto con nombre|Cada proyecto|Resultado medible en cada proyecto/, 'Proyecto personal', 'JobTrack · Repositorio — panel de postulaciones usado por 40 personas', 'Nombre + enlace + resultado.'],
  [/categoría/, 'JavaScript, Node, Photoshop, Excel, Inglés', 'Backend: Node.js, Express\nBases de datos: PostgreSQL', 'Una línea por categoría ordena la lectura.'],
  [/barras, estrellas/, 'JavaScript ★★★★☆ 80 %', 'JavaScript (uso diario, 3 años)', 'Los porcentajes no son verificables ni legibles.'],
  [/Idiomas con nivel/, 'Inglés', 'Inglés B2 (intermedio-alto)', 'Muchas ofertas filtran por nivel de idioma.'],
  [/Certificaciones/, 'Curso de Node', 'Node.js Application Developer — OpenJS Foundation, 2024', 'Emisor + año.'],
  [/Cantidad razonable/, '70 tecnologías en una lista', '15–25 tecnologías relevantes al puesto', 'Listas enormes parecen relleno de palabras clave.'],
  [/tablas/, 'Tabla de 2 columnas con habilidades', 'Lista lineal con viñetas', 'Las tablas se leen en desorden.'],
  [/columna/, 'Barra lateral con contacto y habilidades', 'Una columna, orden Harvard', 'El orden de lectura es lo primero que rompe un ATS.'],
  [/seleccionable/, 'PDF escaneado como imagen', 'PDF exportado desde Word/Docs o desde JobTrack', 'Si no puedes seleccionar el texto, el ATS tampoco.'],
  [/Extensión/, 'CV de 2 100 palabras (4 páginas)', 'CV de 450–700 palabras (1 página)', 'Menos de 10 años: una página.'],
  [/Encabezados estándar/, '«Mi recorrido» / «Lo que sé hacer»', '«Educación» / «Experiencia» / «Habilidades»', 'El ATS reconoce los nombres de sección estándar.'],
  [/Sin emojis/, '🚀 Proyectos', 'Proyectos', 'Sin símbolos decorativos.']
];
const exFor = msg => { const e = ATS_EX.find(([re]) => re.test(msg)); return e ? { bad: e[1], good: e[2], why: e[3] } : null; };
const exHtml = x => x ? `<div class="chk-ex"><div class="ex-bad"><b>✗ Mal</b><code>${esc(x.bad).replace(/\n/g, '<br>')}</code></div><div class="ex-good"><b>✓ Bien</b><code>${esc(x.good).replace(/\n/g, '<br>')}</code></div><small class="muted">${esc(x.why)}</small></div>` : '';

/* ───────────── parsing de campos: reglas únicas para el simulador y la auditoría por sección ───────────── */
const MON3 = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const MON_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MON_KEY = { ene: 0, jan: 0, feb: 1, mar: 2, abr: 3, apr: 3, may: 4, jun: 5, jul: 6, ago: 7, aug: 7, set: 8, sep: 8, oct: 9, nov: 10, dic: 11, dec: 11 };
const DATE_PART = '(?:(?:Ene|Feb|Mar|Abr|May|Jun|Jul|Ago|Sep|Oct|Nov|Dic|Jan|Apr|Aug|Dec)\\.?\\s)?(?:19|20)\\d{2}';
const DATE_OK = new RegExp(`^${DATE_PART}(?:\\s*[–-]\\s*(?:${DATE_PART}|Presente|Present|Présent|Heute))?$`);
function normDate(str, lang) {
  const PR = (typeof LT !== 'undefined' && LT[lang] ? LT[lang].present : 'Presente');
  const s = String(str || '').trim(); if (!s) return null;
  const cur = /(presente|actual|actualidad|present|présent|heute|current|hoy|now|la fecha|date|en curso|atualmente|attuale)/i.test(s);
  const re = /(?:(\d{1,2})\s*[\/.-]\s*|([A-Za-zÁÉÍÓÚáéíóú]{3,10})\.?\s+(?:de\s+|del\s+)?)?((?:19|20)\d{2})/g, parts = []; let m;
  while ((m = re.exec(s))) { let mo = null; if (m[1] && +m[1] >= 1 && +m[1] <= 12) mo = +m[1] - 1; else if (m[2]) { const k = norm(m[2]).slice(0, 3); if (k in MON_KEY) mo = MON_KEY[k]; } parts.push((mo !== null ? (lang === 'en' ? MON_EN : MON3)[mo] + ' ' : '') + m[3]); }
  if (!parts.length) return null;
  if (parts.length === 1) return cur ? `${parts[0]} – ${PR}` : parts[0];
  return `${parts[0]} – ${cur && !/\d{4}.*\d{4}/.test(s) ? PR : parts[1]}`;
}
function parseAudit(cv) {
  const b = cv.basics || {}, jr = isJunior(cv), now = new Date().getFullYear();
  const K = (ok, msg, fix, sev, x) => ({ ok: !!ok, msg, fix: fix || '', sev: sev || (ok ? 'ok' : 'fail'), ...(x || {}) });
  const list = (arr, lab, f) => arr.map((e, i) => f(e) ? '' : `${lab} ${i + 1}${e.org || e.name || e.school ? ' («' + (e.org || e.name || e.school) + '»)' : ''}`).filter(Boolean);
  const where = a => a.length ? ` Revisa: ${a.slice(0, 4).join(', ')}${a.length > 4 ? '…' : ''}.` : '';
  const nm = (b.name || '').trim(), em = (b.email || '').trim(), ph = (b.phone || '').trim();
  const contact = [
    K(nm && nm.split(/\s+/).length >= 2 && nm.split(/\s+/).length <= 6 && !/[\d|@/\\]/.test(nm), 'Nombre completo visible', 'Escribe nombre y apellido en la primera línea, sin títulos, números ni símbolos (“Tomás Herrera”, no “TOMI | Dev”).', null, { go: 'basics.name' }),
    K(/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(em), em ? 'Email presente' : 'Email presente', em ? 'El email no tiene un formato válido: revisa @ y dominio.' : 'Agrega un email visible en el encabezado.', null, { go: 'basics.email' }),
    K(!em || !/\d{3,}|_{2,}/.test(em.split('@')[0]), 'Email con aspecto profesional', 'Usa nombre.apellido@… sin números ni apodos.', 'warn', { go: 'basics.email' }),
    K(/^\+\d[\d\s().-]{7,}$/.test(ph), 'Teléfono con prefijo internacional', 'Formato +54 11 5555-0000: el parser separa el prefijo del número.', ph ? 'warn' : 'fail', { go: 'basics.phone' }),
    K(/\S+,\s*\S+/.test(b.location || ''), 'Ubicación con ciudad y país', 'Ejemplo: Buenos Aires, Argentina (los filtros por zona usan estos dos datos).', 'warn', { go: 'basics.location' })
  ];
  const links = [b.linkedin, b.github, b.web].filter(Boolean);
  if (links.length) contact.push(K(links.every(l => /(\.[a-z]{2,}|linkedin|github)/i.test(l) && !/\s/.test(l.trim())), 'Enlaces con formato válido', 'Cada enlace debe ser una dirección sin espacios (linkedin.com/in/usuario).', 'warn', { go: b.linkedin ? 'basics.linkedin' : b.github ? 'basics.github' : 'basics.web' }));
  const jobBlock = (arr, lab, key) => {
    const o = [];
    const G = (pred, f) => { const i = arr.findIndex(e => !pred(e)); return i < 0 ? {} : { go: `${key}.${i}.${f}` }; };
    const firstMiss = (() => { for (let i = 0; i < arr.length; i++) { const e = arr[i]; if (!(e.org || '').trim()) return { go: `${key}.${i}.org` }; if (!(e.role || '').trim()) return { go: `${key}.${i}.role` }; if (!yearsOf(e.dates || '')) return { go: `${key}.${i}.dates` }; } return {}; })();
    const DT = { act: 'norm-dates', actLabel: 'Normalizar fechas' };
    if (!arr.length) return o;
    const noOrg = list(arr, lab, e => (e.org || '').trim()), noRole = list(arr, lab, e => (e.role || '').trim()), noDate = list(arr, lab, e => yearsOf(e.dates || '')), badFmt = list(arr, lab, e => !yearsOf(e.dates || '') || DATE_OK.test((e.dates || '').trim())), noRange = list(arr, lab, e => !yearsOf(e.dates || '') || /–/.test(normDate(e.dates) || '')), rev = list(arr, lab, e => { const ys = ((e.dates || '').match(/(?:19|20)\d{2}/g) || []).map(Number); return !(ys.length >= 2 && ys[0] > ys[1]) && !ys.some(y => y > now + 1); });
    o.push(K(!noOrg.length && !noRole.length && !noDate.length, 'Cada puesto con organización, rol y fechas', `Faltan datos que el parser necesita para calcular tu antigüedad.${where([...new Set([...noOrg, ...noRole, ...noDate])])}`, jr ? 'warn' : 'fail', firstMiss));
    o.push(K(!badFmt.length, 'Fechas en formato Mmm AAAA – Mmm AAAA o Presente', `El ATS lee mejor “Mar 2023 – Presente”. Formatos como “03/2023 a la fecha” se interpretan mal. Usa el botón «Normalizar fechas».${where(badFmt)}`, 'warn', { ...G(e => !yearsOf(e.dates || '') || DATE_OK.test((e.dates || '').trim()), 'dates'), ...DT }));
    o.push(K(!noRange.length, 'Cada puesto con fecha de inicio y de fin', `Un solo año no permite calcular duración: indica inicio – fin o Presente.${where(noRange)}`, 'warn', { ...G(e => !yearsOf(e.dates || '') || /–/.test(normDate(e.dates) || ''), 'dates'), ...DT }));
    o.push(K(!rev.length, 'Rango de fechas coherente', `El inicio debe ser anterior al fin y no estar en el futuro.${where(rev)}`, null, G(e => { const ys = ((e.dates || '').match(/(?:19|20)\d{2}/g) || []).map(Number); return !(ys.length >= 2 && ys[0] > ys[1]) && !ys.some(y => y > now + 1); }, 'dates')));
    return o;
  };
  const edu = cv.education || [];
  const education = edu.length ? (() => {
    const noS = list(edu, 'Formación', e => (e.school || '').trim()), noD = list(edu, 'Formación', e => (e.degree || '').trim()), noY = list(edu, 'Formación', e => yearsOf(e.dates || '')), bad = list(edu, 'Formación', e => !yearsOf(e.dates || '') || DATE_OK.test((e.dates || '').trim()));
    return [
      K(!noS.length && !noD.length, 'Cada formación tiene institución y título', `Completa institución y título o programa.${where([...new Set([...noS, ...noD])])}`, null, (() => { const i = edu.findIndex(e => !(e.school || '').trim() || !(e.degree || '').trim()); return i < 0 ? {} : { go: `education.${i}.${(edu[i].school || '').trim() ? 'degree' : 'school'}` }; })()),
      K(!noY.length, 'Fechas legibles en cada formación', `Incluye un año (aunque sea de finalización prevista): “en curso” sin año se pierde.${where(noY)}`, 'warn', (() => { const i = edu.findIndex(e => !yearsOf(e.dates || '')); return i < 0 ? {} : { go: `education.${i}.dates` }; })()),
      K(!bad.length, 'Fechas en formato AAAA – AAAA', `Usa “2019 – 2022” o “2022 – Presente”.${where(bad)}`, 'warn', (() => { const i = edu.findIndex(e => yearsOf(e.dates || '') && !DATE_OK.test((e.dates || '').trim())); return i < 0 ? {} : { go: `education.${i}.dates`, act: 'norm-dates', actLabel: 'Normalizar fechas' }; })())
    ];
  })() : [];
  return { contact, experience: jobBlock(cv.experience || [], 'Puesto', 'experience'), leadership: jobBlock(cv.leadership || [], 'Actividad', 'leadership'), education };
}
function parsedRowsHtml(cv) {
  const rows = [...(cv.experience || []).map(e => ['Experiencia', e]), ...(cv.leadership || []).map(e => ['Actividad', e])];
  const ed = (cv.education || []).map(e => ['Educación', { org: e.school, role: e.degree, dates: e.dates }]);
  const all = rows.concat(ed); if (!all.length) return '';
  const cell = (v, ok) => `<td class="${ok ? '' : 'pr-bad'}">${v ? esc(v) : '<i>no detectado</i>'}</td>`;
  return `<table class="ats-parsed"><thead><tr><th>Bloque</th><th>Organización</th><th>Rol / título</th><th>Fechas leídas</th><th>Duración</th><th></th></tr></thead><tbody>${all.map(([k, e]) => { const y = yearsOf(e.dates || ''), okd = y && DATE_OK.test((e.dates || '').trim()), nd = normDate(e.dates); const dur = y ? `${y.b - y.a || '<1'} año${y.b - y.a === 1 ? '' : 's'}` : '—'; return `<tr><td>${k}</td>${cell(e.org, (e.org || '').trim())}${cell(e.role, (e.role || '').trim())}${cell(e.dates, okd)}<td>${dur}</td><td>${okd ? '<span class="badge b-ok">✓</span>' : y ? `<span class="badge b-warn" title="Formato sugerido">→ ${esc(nd || '')}</span>` : '<span class="badge b-bad">✗</span>'}</td></tr>`; }).join('')}</tbody></table>`;
}

/* ───────────── perfil con poca o nula experiencia ───────────── */
const isJunior = cv => totalYears(cv) < 2;
function juniorTips(cv) {
  const A = cv.area, des = A === 'Diseño', it = A === 'IT';
  const proj = it ? 'Desarrollé una API REST con Node.js y PostgreSQL en el proyecto final del bootcamp: 6 endpoints, 40 pruebas automatizadas y despliegue en Render, usada por 15 compañeros.' : des ? 'Rediseñé la app de un comercio local en Figma tras 8 entrevistas, reduciendo de 5 a 3 pasos el flujo de compra; presentado en un caso de estudio en Behance.' : 'Organicé el inventario de un comercio familiar en Excel con 300 productos, reduciendo 50 % el tiempo de reposición durante 3 meses.';
  return [
    ['Ordena el CV para que lo mejor vaya arriba', 'Educación → Proyectos → Experiencia/Prácticas → Habilidades. Sin experiencia laboral, los proyectos pasan a ser tu “experiencia”.', 'Educación · Proyectos · Voluntariado · Habilidades'],
    ['Convierte proyectos y estudios en logros (fórmula XYZ)', 'Un proyecto académico o personal vale como experiencia si indicas alcance, herramienta y resultado.', proj],
    ['Escribe un resumen objetivo de 2 líneas', 'Dice a qué puesto aspiras y qué aportas; ayuda al ATS a asociarte con el título de la oferta.', it ? 'Desarrollador backend junior (Node.js/PostgreSQL) con 3 proyectos desplegados y bootcamp Full Stack; busco mi primera posición en un equipo de producto.' : des ? 'Diseñador UX/UI junior con portafolio de 4 casos en Behance y dominio de Figma; busco sumarme a un equipo de producto digital.' : 'Profesional junior orientado a [área]; busco mi primera experiencia aportando organización, atención al detalle y herramientas de ofimática.'],
    ['Cursos, bootcamps y certificaciones cuentan', 'Con año y emisor, el ATS los lee como formación relevante.', 'Bootcamp Full Stack — Digital House, 2022 · Certificación Node.js — OpenJS Foundation, 2024'],
    ['Suma voluntariado, hackathons, comunidades y trabajos informales', 'Todo trabajo real (freelance, familiar, ayudantía) se redacta con verbo + resultado, aunque no tenga contrato.', 'Mentoricé a 12 estudiantes en fundamentos de JavaScript como voluntario en una comunidad de programación (2022 – Presente).'],
    ['Respalda cada habilidad con evidencia', 'No listes tecnologías sueltas: cada una debe aparecer en un proyecto, curso o práctica.', 'Habilidades: Docker → viñeta: “Desplegué la API en contenedores Docker en Render”.'],
    [it ? 'Enlaza GitHub con proyectos limpios' : des ? 'Enlaza tu portafolio con 3–4 casos de estudio' : 'Enlaza tu LinkedIn completo', 'Para perfiles junior, el enlace es la prueba de lo que dices.', it ? 'GitHub · README claro, capturas y demo en vivo' : des ? 'Behance · Problema → proceso → resultado' : 'LinkedIn · foto, titular y recomendaciones'],
    ['Usa las palabras de la oferta en tus proyectos', 'Lee la oferta y refleja con honestidad lo que sí hiciste con esas herramientas (curso, proyecto, práctica).', 'Oferta: “Node.js, Express, SQL” → Proyecto: “API con Node.js, Express y PostgreSQL”.'],
    ['Evita huecos sin explicar y mentir en el nivel', 'Si estudias, indica “2023 – Presente (finalización prevista 2026)”. No exageres: en la entrevista te piden demostrarlo.', 'Ingeniería en Sistemas (en curso) — UTN, 2022 – 2027 (3.º año aprobado)']
  ];
}
const juniorHtml = cv => `<div class="tip audit jr"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h4>🌱 Perfil con poca o nula experiencia</h4><span class="badge b-info">${Math.round(totalYears(cv) * 10) / 10} años detectados</span></div><p>Tu CV puede puntuar bien en un ATS sin experiencia laboral: se trata de mostrar evidencia (proyectos, estudios, práctica) con las mismas reglas de palabras clave y métricas.</p>${juniorTips(cv).map(([h, w, ex]) => `<div class="chk no" style="margin-top:8px"><i>★</i><div><b>${esc(h)}</b> <span class="muted">${esc(w)}</span><div class="chk-ex"><div class="ex-good"><b>Ejemplo</b><code>${esc(ex)}</code></div></div></div></div>`).join('')}</div>`;

/* ───────────── simulación del proceso del ATS ───────────── */
const PHI = z => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
const LANG_RE = [[/ingl[eé]s|english/i, 'Inglés'], [/portugu[eé]s|portuguese/i, 'Portugués'], [/franc[eé]s|french/i, 'Francés'], [/alem[aá]n|german/i, 'Alemán']];
const edPlace = g => { const [t, i, , j] = String(g).split('.'); return ({ skills: 'pestaña Habilidades', experience: `pestaña Experiencia${i != null && !isNaN(i) ? ', puesto ' + (+i + 1) : ''}${j != null ? ', viñeta ' + (+j + 1) : ''}`, projects: 'pestaña Proyectos', education: 'pestaña Educación', basics: 'pestaña Datos personales (resumen)', leadership: 'pestaña Liderazgo' })[t] || 'el editor del CV'; };
function atsSimulate(cv, offer) {
  const an = analyzeCv(cv), b = cv.basics || {}, m0 = cv.meta || {}, S_ = [];
  const D = (ok, msg, fix, sev) => ({ ok: !!ok, msg, fix: fix || '', sev: sev || (ok ? 'ok' : 'fail') });
  const stat = d => d.some(x => !x.ok && x.sev === 'fail') ? 'fail' : d.some(x => !x.ok) ? 'warn' : 'pass';
  const step = (id, title, what, d, extra = {}) => S_.push({ id, title, what, d, st: stat(d), ...extra });
  const ext = (m0.ext || 'manual').toLowerCase();
  // 1 recepción
  step(1, 'Recepción del archivo', 'El ATS recibe el archivo y comprueba que sea un formato que puede abrir.', [
    D(['pdf', 'docx', 'txt', 'manual', 'json', 'md'].includes(ext), `Formato «.${ext === 'manual' ? 'pdf/docx (generado)' : ext}»`, 'Usa PDF con texto o .docx; evita .pages, .odt, imágenes y archivos protegidos.'),
    D(!m0.noText, 'El archivo contiene texto seleccionable', 'Exporta el CV como PDF desde Word/Docs; un escaneo se lee como imagen vacía.'),
    D(!cv.fileName || !/\s{2,}|[^\w.\- ()áéíóúñÁÉÍÓÚÑ]/.test(cv.fileName), 'Nombre de archivo limpio', 'Usa «Nombre-Apellido-CV.pdf», sin símbolos raros.', 'warn')
  ]);
  // 2 extracción
  const plain = cvPlain(cv);
  step(2, 'Extracción del texto', 'El ATS convierte el archivo en texto plano, de arriba abajo y de izquierda a derecha. Aquí ves ese texto.', [
    D(!m0.hasTables, 'Sin tablas ni separadores “|”', 'Las tablas se leen mezclando celdas: usa texto lineal.'),
    D(!m0.multiColumn, 'Una sola columna', 'Dos columnas intercalan líneas de cada una: usa orden Harvard.'),
    D(!m0.emoji, 'Sin emojis ni íconos', 'Quítalos: aparecen como caracteres basura.', 'warn'),
    D(plain.split(/\s+/).length >= 120, `Texto extraído suficiente (${plain.split(/\s+/).length} palabras)`, 'Si el texto extraído es muy corto, el parser perdió contenido.')
  ], { view: `<pre class="ats-pre">${esc(plain.slice(0, 1600))}${plain.length > 1600 ? '\n…' : ''}</pre>` });
  // 3 secciones
  const has = { edu: (cv.education || []).length, exp: (cv.experience || []).length, sk: /\S/.test(Object.values(cv.skills || {}).join('')), pr: (cv.projects || []).length };
  const jr = isJunior(cv);
  step(3, 'Reconocimiento de secciones', 'Busca encabezados estándar para clasificar cada bloque (Educación, Experiencia, Habilidades…).', [
    D(has.exp || jr || !!noExpText(cv), 'Sección «Experiencia»', 'Usa exactamente «Experiencia» / «Experience». Si no tienes, agrega «Proyectos» o «Prácticas».', has.exp ? 'ok' : 'fail'),
    D(has.edu, 'Sección «Educación»', 'Agrega tu formación principal, aunque sea un curso.'),
    D(has.sk, 'Sección «Habilidades»', 'Añade «Habilidades» con las herramientas en texto plano.'),
    D(has.pr || has.exp, has.exp ? 'Proyectos (opcional: ya tienes experiencia)' : 'Proyectos (necesarios: no hay experiencia que evaluar)', 'Sin experiencia laboral, agrega 2–3 proyectos con enlace y resultado.', 'fail'),
    D(!cv.parsedPoorly, 'Encabezados reconocidos sin ambigüedad', 'Revisa el orden de secciones en el editor.', 'warn')
  ]);
  // 4 campos
  const exps = (cv.experience || []).concat(cv.leadership || []), yrs = an.stats.years;
  const PA = parseAudit(cv), toD = c => D(c.ok, c.msg, c.fix, c.ok ? 'ok' : c.sev);
  step(4, 'Extracción de campos (parsing)', 'Separa nombre, contacto, puestos, empresas, fechas y estudios; con las fechas calcula cuántos años de experiencia tienes.', [
    ...PA.contact.map(toD), ...PA.experience.map(toD), ...PA.leadership.map(toD), ...PA.education.map(toD),
    D(exps.length || jr, exps.length ? 'Hay puestos para extraer' : 'Sin puestos registrados', 'Agrega al menos un puesto, práctica o proyecto con fechas.', jr ? 'warn' : 'fail'),
    D(true, `El ATS calcularía ≈ ${Math.round(yrs * 10) / 10} años de experiencia`, '')
  ], { view: `${parsedRowsHtml(cv)}<div class="ats-fields">${[['Nombre', b.name], ['Email', b.email], ['Teléfono', b.phone], ['Ubicación', b.location], ['Enlaces', cvLinks(cv).map(l => l.label).join(' · ')], ['Experiencia calculada', `≈ ${Math.round(yrs * 10) / 10} años`], ['Último puesto', exps[0] ? `${exps[0].role || '—'} @ ${exps[0].org || '—'}` : '—'], ['Formación', (cv.education || [])[0] ? `${cv.education[0].degree || '—'} · ${cv.education[0].school || ''}` : '—']].map(([k, v]) => `<div><small>${k}</small><b class="${v ? '' : 'miss'}">${esc(v || 'No detectado')}</b></div>`).join('')}</div>` });
  // 5-7 requieren oferta
  let m = null, score = null;
  if (offer) {
    m = matchOffer(offer, cv); const AR = alignReport(offer, cv); score = AR.score; // mismo puntaje que el informe de alineación
    const txt = offer.text || '', K = [];
    const minY = offer.years || 0; K.push(D(!minY || yrs >= minY, minY ? `Años de experiencia: piden ${minY}+, tu CV refleja ≈ ${Math.round(yrs * 10) / 10}` : 'Años de experiencia: la oferta no fija mínimo', jr ? 'Con menos años, destaca proyectos y prácticas, y postula igual a roles junior/trainee.' : 'Si tienes más experiencia, detállala con fechas completas.', minY && yrs < minY * 0.6 ? 'fail' : 'warn'));
    LANG_RE.forEach(([re, nm]) => { if (re.test(txt)) { const ok = re.test(String(cv.skills && cv.skills.languages || '')); K.push(D(ok, `Idioma requerido: ${nm}${ok ? ' (presente en tu CV)' : ' (no aparece en tu CV)'}`, `Añade «${nm} B2» en Idiomas si realmente lo tienes.`)); } });
    if (/(t[ií]tulo|licenciatura|ingenier[ií]a|universitari[oa]|bachelor|degree|terciari[oa]|tecnicatura|grado)/i.test(txt)) K.push(D((cv.education || []).some(e => /(licenciatura|ingenier|tecnicatura|universit|grado|bachelor|degree|tecnolog|master|m[aá]ster|diplomatura|bootcamp)/i.test(e.degree + ' ' + e.school)), 'Formación: la oferta pide estudios formales', 'Indica título, institución y estado (“en curso”, año previsto).', 'warn'));
    if (/(certificaci[oó]n|certificado|certified)/i.test(txt)) K.push(D(!!(cv.skills && cv.skills.certs), 'Certificaciones mencionadas en la oferta', 'Agrega certificaciones con emisor y año.', 'warn'));
    if (offer.modality && offer.modality !== 'Remoto' && offer.location && b.location) { const t = s => norm(s).split(/[^a-z]+/).filter(x => x.length > 3); const ok = t(offer.location).some(x => t(b.location).includes(x)); K.push(D(ok, `Ubicación: oferta ${offer.modality.toLowerCase()} en ${offer.location}`, 'Si estás dispuesto a mudarte o viajar, indícalo en el resumen.', 'warn')); }
    const tt = norm(offer.title).split(/[^a-z0-9+#.]+/).filter(t => t.length > 3 && !STOP.has(t)), cvN = norm(cvText(cv));
    K.push(D(!tt.length || tt.some(t => cvN.includes(t)), 'Coincidencia con el título del puesto', `Incluye «${offer.title}» o un título equivalente en tu puesto objetivo/resumen.`, 'warn'));
    const sen = /(senior|\bsr\b|lead|l[ií]der|principal)/i.test(offer.title); K.push(D(!sen || yrs >= 4, sen ? 'Seniority: la oferta es senior' : 'Seniority compatible con la oferta', 'Postula a roles semi-senior/junior o muestra liderazgo con resultados medibles.', 'warn'));
    step(5, 'Filtros eliminatorios (knockout)', 'Antes de puntuar, el ATS descarta a quien no cumple requisitos duros: años, idioma, ubicación, formación.', K, { offerNeeded: true });
    const must = m.missing.filter(i => i.must), cov = m.coverage;
    step(6, 'Coincidencia de palabras clave', 'Compara los términos de la oferta con los de tu CV (con sinónimos). Las obligatorias pesan más.', [
      D(cov >= 70, `Cobertura de la oferta: ${cov} %`, `Te faltan ${m.missing.filter(i => i.cat !== 'term').slice(0, 6).map(i => '«' + i.k + '»').join(', ') || 'varias palabras clave'}. Agrégalas en Habilidades y, mejor, dentro de una viñeta de Experiencia/Proyectos donde las hayas usado de verdad (solo lo que puedas defender en una entrevista).`, cov >= 45 ? 'warn' : 'fail'),
      D(!must.length, must.length ? `Faltan ${must.length} requisito(s) obligatorio(s): ${must.slice(0, 5).map(i => i.k).join(', ')}` : 'No faltan requisitos obligatorios', `Obligatorios sin evidencia: ${must.slice(0, 5).map(i => '«' + i.k + '»').join(', ')}. Si los usaste, súmalos en Habilidades y en una viñeta con resultado (fórmula XYZ); si no, no los inventes: practícalos en un proyecto propio y agrégalo luego.`, must.length >= 3 ? 'fail' : 'warn'),
      ...AR.improvements.filter(i => i.go).slice(0, 5).map(i => D(false, `Pendiente en «${i.req}»`, `${i.t} Dónde: ${edPlace(i.go)}.`, i.pri <= 1 ? 'fail' : 'warn')),
      D(!m.stuffing, m.stuffing ? 'Posible saturación de palabras clave' : 'Sin saturación de palabras clave', 'Repetir una keyword 9+ veces se detecta y se penaliza.', 'warn'),
      (() => { const vg = vocabGap(offer, cv, 8); return D(m.cosine >= 35, `Lenguaje poco parecido al de la oferta (similitud ${m.cosine} %)`, vg.length ? `La oferta repite estos términos y tu CV no los usa: ${vg.map(x => '«' + x + '»').join(', ')}. Para cada uno, si de verdad hiciste esa tarea, reescribe una viñeta de Experiencia o Proyectos con esa palabra (ej.: «Implementé … usando …, logrando …»). Si no la hiciste, déjala fuera.` : 'Reescribe 2–3 viñetas de Experiencia o Proyectos usando las mismas palabras con que la oferta describe las tareas.', 'warn'); })()
    ], { view: `<div class="tg-box"><div class="tg-row">${m.matched.slice(0, 14).map(i => `<span class="tag-chip tg-ok">${esc(i.k)}</span>`).join('')}${m.partial.slice(0, 6).map(i => `<span class="tag-chip tg-mid">${esc(i.k)}</span>`).join('')}${m.missing.filter(i => i.cat !== 'term').slice(0, 12).map(i => `<span class="tag-chip tg-no">${esc(i.k)}${i.must ? ' <small>obligatoria</small>' : ''}</span>`).join('')}</div><small class="muted">Verde: presentes · Amarillo: parcial · Rojo: faltan</small></div>`, offerNeeded: true });
    const pct = Math.round(PHI((score - 52) / 16) * 100), band = bandOf(score);
    step(7, 'Puntaje y ranking', 'El ATS ordena a los candidatos por puntaje y muestra primero a los mejores. Es el mismo puntaje del Informe de alineación: 75–100 alta · 50–74 media · 0–49 baja.', [
      D(score >= 75, `Tu puntaje de alineación: ${score}/100 (${alBand(score).t.toLowerCase()})`, 'Corrige primero los pasos en rojo; cada requisito obligatorio evidenciado sube bastante el puntaje. Abre el Informe de alineación para ver el detalle.', score >= 50 ? 'warn' : 'fail'),
      D(pct >= 70, `Posición estimada: mejor que ≈ ${pct} % de los candidatos típicos`, 'Estimación orientativa; depende de quién más postule.', 'warn')
    ], { view: `<div style="display:flex;gap:16px;align-items:center">${ringSvg({ pct: score / 100, color: bandColor(score), center: score, sub: 'puntaje', size: 110, stroke: 11 })}<div class="ats-bar"><i style="width:${pct}%"></i><span>≈ percentil ${pct}</span></div></div>`, offerNeeded: true });
  }
  // 8 reclutador
  const fails = S_.filter(s => s.st === 'fail'), blocked = fails[0];
  const reach = !blocked && (score == null || score >= 50) ? (score != null && score < 75 ? 'maybe' : 'yes') : 'no';
  const top = (m ? m.matched.map(i => i.k) : (extractKeywords(cvText(cv), '').keywords || []).filter(k => k.cat !== 'term').map(k => k.k)).slice(0, 6);
  const lastJob = exps[0], lb = lastJob ? (lastJob.bullets || []).filter(Boolean).slice(0, 3) : [];
  const flags = []; if (an.stats.metR < 0.4) flags.push('Pocas métricas en las viñetas'); if (an.stats.weakN) flags.push('Frases débiles (“responsable de…”)'); if (!b.email) flags.push('Sin email'); if (an.stats.words < 180) flags.push('CV muy corto'); if (jr && !has.pr) flags.push('Sin proyectos que respalden la poca experiencia');
  step(8, 'Revisión del reclutador (6–10 segundos)', 'Si el ATS lo deja pasar, una persona lo mira muy rápido: nombre, último puesto, años, estudios y logros.', [
    D(reach !== 'no', reach === 'yes' ? 'Tu CV llega a la pila del reclutador' : reach === 'maybe' ? 'Llegaría solo si hay pocos candidatos mejor puntuados' : `Se detiene antes: ${blocked ? 'paso ' + blocked.id + ' · ' + blocked.title : 'ranking bajo'}`, reach === 'no' ? 'Corrige el primer paso en rojo y vuelve a simular.' : 'Mejora logros y palabras clave para pasar de “quizá” a “seguro”.', reach === 'maybe' ? 'warn' : 'fail'),
    D(!flags.length, flags.length ? 'Señales de alerta: ' + flags.join(' · ') : 'Sin señales de alerta rápidas', 'Cada alerta resta credibilidad en la lectura rápida.', 'warn')
  ], { view: `<div class="rec-card"><div class="rc-h"><b>${esc(b.name || 'Candidato')}</b><span>${esc(lastJob ? `${lastJob.role || ''} · ${lastJob.org || ''}` : (cv.education || [])[0] ? ((cv.education[0].degree || '') + ' · ' + (cv.education[0].school || '')) : '—')}</span></div><div class="rc-g"><div><small>Experiencia</small><b>≈ ${Math.round(yrs * 10) / 10} años</b></div><div><small>Ubicación</small><b>${esc(b.location || '—')}</b></div><div><small>Match</small><b>${score != null ? score + ' %' : '—'}</b></div></div><div class="tg-row">${top.map(k => `<span class="tag-chip tg-ok">${esc(k)}</span>`).join('') || '<small class="muted">Sin habilidades detectadas</small>'}</div>${lb.length ? `<ul>${lb.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`, final: true });
  return { steps: S_, reach, blocked, score, an, jr };
}

/* ───────────── pantalla del simulador ───────────── */
const ATS_UI = { running: false };
function renderAts() {
  const cs = $('#atsCv'), os = $('#atsOffer'), pc = cs.value, po = os.value;
  const ad = S.cvs.filter(c => c.optimized && getOffer(c.targetOfferId));
  cs.innerHTML = (baseCvs().length ? `<optgroup label="Mis CVs originales">${baseCvs().map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</optgroup>` : '') + (ad.length ? `<optgroup label="CVs adaptados a una oferta">${ad.map(c => { const of = getOffer(c.targetOfferId); return `<option value="${c.id}">★ ${esc(of.company)} · ${esc(of.title)}</option>`; }).join('')}</optgroup>` : '') || '<option value="">Sin CVs</option>';
  os.innerHTML = '<option value="">Sin oferta (solo lectura y formato del CV)</option>' + [...S.offers].sort((a, b) => b.createdAt - a.createdAt).map(o => `<option value="${o.id}">${esc(o.title)} — ${esc(o.company)}</option>`).join('');
  if (pc && getCv(pc)) cs.value = pc; if (po && getOffer(po)) os.value = po;
  if (!os.dataset.bound) { os.dataset.bound = 1; os.addEventListener('change', () => { const of = getOffer(os.value), own = of && ownCv(of); if (own) cs.value = own.id; }); }
}
const ST_ICON = { pass: ['b-ok', '✓ Pasa'], warn: ['b-warn', '! Riesgo'], fail: ['b-bad', '✗ Falla'] };
async function runAtsSim(e) {
  if (e) e.preventDefault(); if (ATS_UI.running) return;
  const cv = getCv($('#atsCv').value); if (!cv) return toast('Selecciona un CV', 'Sube o crea un CV primero.', 'warn');
  const offer = getOffer($('#atsOffer').value) || null; ATS_UI.running = true;
  const box = $('#atsFlow'), res = atsSimulate(cv, offer); box.innerHTML = ''; $('#atsVerdict').hidden = true;
  $('#atsStatus').textContent = `Simulando el proceso para «${cv.name}»${offer ? ' → ' + offer.title + ' · ' + offer.company : ''}…`;
  if (!offer) box.insertAdjacentHTML('beforeend', '<div class="note warn" style="margin-bottom:12px"><i data-ic="info"></i><span>Elige una <b>oferta</b> para simular también los filtros eliminatorios, las palabras clave y el ranking (pasos 5 a 7).</span></div>');
  for (const s of res.steps) {
    const row = document.createElement('div'); row.className = 'ats-step run'; row.innerHTML = `<div class="ats-n">${s.id}</div><div class="ats-b"><h4>${esc(s.title)} <span class="typing"><i></i><i></i><i></i></span></h4><p>${esc(s.what)}</p></div>`;
    box.appendChild(row); row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await sleep(420);
    const [cls, lab] = ST_ICON[s.st];
    row.className = 'ats-step ' + s.st; row.innerHTML = `<div class="ats-n">${s.id}</div><div class="ats-b"><h4>${esc(s.title)} <span class="badge ${cls}">${lab}</span></h4><p>${esc(s.what)}</p>${s.view || ''}<div class="ats-checks">${s.d.map(c => `<div class="chk ${c.ok ? 'ok' : 'no'}"><i>${c.ok ? '✓' : c.sev === 'warn' ? '!' : '✗'}</i><div><b>${esc(c.msg)}</b>${c.ok ? '' : `<span class="muted"> ${esc(c.fix)}</span>${exHtml(exFor(c.msg))}`}</div></div>`).join('')}</div></div>`;
    if (s.id === 4 && s.st !== 'pass') row.querySelector('.ats-b').insertAdjacentHTML('beforeend', `<div class="ats-fixbar"><span>Puedo corregir automáticamente nombre, email, teléfono, fechas, enlaces y orden. Lo que dependa de tus datos queda listado.</span><button class="btn btn-sm btn-primary" data-act="ats-fix" data-cv="${cv.id}" data-offer="${offer ? offer.id : ''}">⚡ Corregir automáticamente</button></div>`);
    if (s.st === 'fail' && res.blocked && s === res.blocked) row.insertAdjacentHTML('beforeend', '<div class="ats-stop">⛔ Aquí se detendría el proceso real</div>');
  }
  // veredicto
  const V = { yes: ['b-ok', '✅ Tu CV llegaría al reclutador', 'Supera los filtros automáticos con buen puntaje.'], maybe: ['b-warn', '⚠️ Llegaría con riesgo', 'Pasa los filtros duros pero queda en zona media: depende de cuántos candidatos haya.'], no: ['b-bad', '⛔ Se quedaría en el filtro del ATS', res.blocked ? `El primer punto de falla es el paso ${res.blocked.id}: ${res.blocked.title}.` : 'El puntaje queda por debajo del umbral de alineación media (50).'] }[res.reach];
  const fixes = res.steps.flatMap(s => s.d.filter(c => !c.ok).map(c => ({ s, c }))).sort((a, b) => (a.c.sev === 'fail' ? 0 : 1) - (b.c.sev === 'fail' ? 0 : 1) || a.s.id - b.s.id).slice(0, 8);
  const vb = $('#atsVerdict'); vb.hidden = false;
  vb.innerHTML = `<header class="card-h"><div><h3>${V[1]}</h3><p>${esc(V[2])}</p></div><span class="badge ${V[0]}">${res.reach === 'yes' ? 'Pasa' : res.reach === 'maybe' ? 'Riesgo' : 'No pasa'}</span></header>
  <div class="an-h">Dónde estás fallando y cómo corregirlo (por prioridad)</div>
  ${fixes.length ? fixes.map((f, i) => `<div class="cons-list"><div class="it"><div class="n">${i + 1}</div><div><b>Paso ${f.s.id} · ${esc(f.c.msg)}</b><div class="muted" style="font-size:12.5px">${esc(f.c.fix)}</div>${exHtml(exFor(f.c.msg))}</div></div></div>`).join('') : '<div class="note"><i data-ic="check"></i><span>No hay correcciones pendientes en esta simulación.</span></div>'}
  <div class="btn-group" style="margin-top:14px"><button class="btn btn-primary" data-act="ats-fix" data-cv="${cv.id}" data-offer="${offer ? offer.id : ''}">⚡ Corregir automáticamente</button><button class="btn" data-act="cv-edit" data-id="${cv.id}" data-offer="${offer ? offer.id : ''}">Abrir el editor del CV</button><button class="btn btn-primary" data-act="fix-sections" data-cv="${cv.id}" data-offer="${offer ? offer.id : ''}">🎯 Ir a las secciones a corregir</button>${offer ? `<button class="btn btn-primary" data-act="align-open" data-cv="${cv.id}" data-offer="${offer.id}">📋 Informe de alineación</button>` : ''}${offer ? `<button class="btn" data-act="kq-open" data-offer="${offer.id}">🧾 Preguntas del formulario</button>` : ''}<button class="btn" data-act="parse-open" data-cv="${cv.id}" data-offer="${offer ? offer.id : ''}">🔍 Comparar con lo que leyó el ATS</button>${offer && isDesignOffer(offer) ? `<button class="btn" data-act="pf-open" data-offer="${offer.id}" data-cv="${cv.id}">🎨 Checklist de portafolio</button>` : ''}${offer ? `<button class="btn" data-act="ats-opt" data-cv="${cv.id}" data-offer="${offer.id}">Optimizar para esta oferta</button><button class="btn" data-act="pack-open" data-cv="${cv.id}" data-offer="${offer.id}">Carta y email para esta oferta</button>` : ''}</div>
  ${res.jr ? `<div style="margin-top:16px">${juniorHtml(cv)}</div>` : ''}`;
  hydrateIcons(vb); vb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); $('#atsStatus').textContent = 'Simulación completada.'; ATS_UI.running = false;
}
