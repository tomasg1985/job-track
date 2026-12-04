/* ==========================================================================
   p15 · Idiomas del CV: encabezados, etiquetas del editor, detección de idioma,
   verificación previa al envío, campos por corregir y «sin experiencia laboral»
   ========================================================================== */
const CV_LANGS = { es: 'Español', en: 'English', pt: 'Português', fr: 'Français', de: 'Deutsch', it: 'Italiano' };
const LT = {
  es: { certsH: 'Certificaciones y cursos', langH: 'Idiomas', summary: 'Resumen', education: 'Educación', experience: 'Experiencia', projects: 'Proyectos', leadership: 'Liderazgo y actividades', skills: 'Habilidades e intereses', certs: 'Certificaciones:', languages: 'Idiomas:', interests: 'Intereses:', present: 'Presente', additional: 'Complementarias:', and: 'y', name: 'Nombre Apellido', contact: 'Ciudad · email · teléfono' },
  en: { certsH: 'Certifications & Courses', langH: 'Languages', summary: 'Summary', education: 'Education', experience: 'Experience', projects: 'Projects', leadership: 'Leadership & Activities', skills: 'Skills & Interests', certs: 'Certifications:', languages: 'Languages:', interests: 'Interests:', present: 'Present', additional: 'Additional:', and: 'and', name: 'First Last', contact: 'City · email · phone' },
  pt: { certsH: 'Certificações e cursos', langH: 'Idiomas', summary: 'Resumo', education: 'Educação', experience: 'Experiência', projects: 'Projetos', leadership: 'Liderança e atividades', skills: 'Competências e interesses', certs: 'Certificações:', languages: 'Idiomas:', interests: 'Interesses:', present: 'Presente', additional: 'Complementares:', and: 'e', name: 'Nome Sobrenome', contact: 'Cidade · email · telefone' },
  fr: { certsH: 'Certifications et cours', langH: 'Langues', summary: 'Résumé', education: 'Formation', experience: 'Expérience', projects: 'Projets', leadership: 'Leadership et activités', skills: "Compétences et centres d'intérêt", certs: 'Certifications :', languages: 'Langues :', interests: "Centres d'intérêt :", present: 'Présent', additional: 'Complémentaires :', and: 'et', name: 'Prénom Nom', contact: 'Ville · email · téléphone' },
  de: { certsH: 'Zertifikate und Kurse', langH: 'Sprachen', summary: 'Profil', education: 'Ausbildung', experience: 'Berufserfahrung', projects: 'Projekte', leadership: 'Engagement und Aktivitäten', skills: 'Kenntnisse und Interessen', certs: 'Zertifikate:', languages: 'Sprachen:', interests: 'Interessen:', present: 'Heute', additional: 'Zusätzlich:', and: 'und', name: 'Vorname Nachname', contact: 'Ort · E-Mail · Telefon' },
  it: { certsH: 'Certificazioni e corsi', langH: 'Lingue', summary: 'Profilo', education: 'Istruzione', experience: 'Esperienza', projects: 'Progetti', leadership: 'Leadership e attività', skills: 'Competenze e interessi', certs: 'Certificazioni:', languages: 'Lingue:', interests: 'Interessi:', present: 'Presente', additional: 'Complementari:', and: 'e', name: 'Nome Cognome', contact: 'Città · email · telefono' }
};
/* Etiquetas del formulario: español → [en, pt, fr, de, it] */
const ED_I18N = {
  'Datos personales': ['Personal details', 'Dados pessoais', 'Informations personnelles', 'Persönliche Daten', 'Dati personali'],
  'Educación': ['Education', 'Educação', 'Formation', 'Ausbildung', 'Istruzione'],
  'Experiencia': ['Experience', 'Experiência', 'Expérience', 'Berufserfahrung', 'Esperienza'],
  'Liderazgo (opcional)': ['Leadership (optional)', 'Liderança (opcional)', 'Leadership (facultatif)', 'Engagement (optional)', 'Leadership (facoltativo)'],
  'Proyectos (opcional)': ['Projects (optional)', 'Projetos (opcional)', 'Projets (facultatif)', 'Projekte (optional)', 'Progetti (facoltativo)'],
  'Habilidades': ['Skills', 'Competências', 'Compétences', 'Kenntnisse', 'Competenze'],
  'Redacción': ['Writing review', 'Revisão de texto', 'Relecture', 'Textprüfung', 'Revisione del testo'],
  'Etiquetas': ['Keywords', 'Palavras-chave', 'Mots-clés', 'Schlagwörter', 'Parole chiave'],
  'Ajustes': ['Settings', 'Ajustes', 'Paramètres', 'Einstellungen', 'Impostazioni'],
  'Nombre completo': ['Full name', 'Nome completo', 'Nom complet', 'Vollständiger Name', 'Nome completo'],
  'Ciudad, País': ['City, Country', 'Cidade, País', 'Ville, Pays', 'Ort, Land', 'Città, Paese'],
  'Email': ['Email', 'Email', 'Email', 'E-Mail', 'Email'],
  'Teléfono': ['Phone', 'Telefone', 'Téléphone', 'Telefon', 'Telefono'],
  'Portafolio / Web': ['Portfolio / Website', 'Portfólio / Site', 'Portfolio / Site web', 'Portfolio / Website', 'Portfolio / Sito web'],
  'Resumen (opcional, máx. 3 líneas — Harvard puede omitirlo)': ['Summary (optional, max. 3 lines — Harvard style may omit it)', 'Resumo (opcional, máx. 3 linhas)', 'Résumé (facultatif, 3 lignes max.)', 'Profil (optional, max. 3 Zeilen)', 'Profilo (facoltativo, max. 3 righe)'],
  'Puesto objetivo (aparece en el análisis, no en el CV)': ['Target role (used in the analysis, not printed in the CV)', 'Cargo-alvo (só na análise, não aparece no CV)', 'Poste visé (analyse uniquement)', 'Zielposition (nur Analyse, nicht im CV)', 'Ruolo obiettivo (solo analisi)'],
  'Institución': ['Institution', 'Instituição', 'Établissement', 'Institution', 'Istituto'],
  'Ubicación': ['Location', 'Localização', 'Lieu', 'Ort', 'Luogo'],
  'Título / programa': ['Degree / program', 'Curso / grau', 'Diplôme / programme', 'Abschluss / Studiengang', 'Titolo / programma'],
  'Fechas': ['Dates', 'Datas', 'Dates', 'Zeitraum', 'Date'],
  'Detalles (promedio, honores, cursos relevantes)': ['Details (GPA, honors, relevant coursework)', 'Detalhes (média, honras, disciplinas)', 'Détails (moyenne, mentions, cours)', 'Details (Note, Auszeichnungen, Kurse)', 'Dettagli (media, lode, corsi)'],
  'Organización': ['Organization', 'Organização', 'Organisation', 'Organisation', 'Organizzazione'],
  'Puesto': ['Job title', 'Cargo', 'Poste', 'Position', 'Ruolo'],
  'Rol': ['Role', 'Função', 'Rôle', 'Rolle', 'Ruolo'],
  'Fechas (Mmm AAAA – Mmm AAAA)': ['Dates (Mmm YYYY – Mmm YYYY)', 'Datas (Mmm AAAA – Mmm AAAA)', 'Dates (Mmm AAAA – Mmm AAAA)', 'Zeitraum (Mmm JJJJ – Mmm JJJJ)', 'Date (Mmm AAAA – Mmm AAAA)'],
  'Viñetas de logros': ['Achievement bullets', 'Marcadores de conquistas', 'Réalisations', 'Erfolge (Stichpunkte)', 'Risultati'],
  'Viñetas': ['Bullets', 'Marcadores', 'Puces', 'Stichpunkte', 'Punti elenco'],
  'Viñeta': ['Bullet', 'Marcador', 'Puce', 'Punkt', 'Punto'],
  'Agregar': ['Add', 'Adicionar', 'Ajouter', 'Hinzufügen', 'Aggiungi'],
  'Actividad': ['Activity', 'Atividade', 'Activité', 'Aktivität', 'Attività'],
  'Proyecto': ['Project', 'Projeto', 'Projet', 'Projekt', 'Progetto'],
  'Nombre': ['Name', 'Nome', 'Nom', 'Name', 'Nome'],
  'Enlace': ['Link', 'Link', 'Lien', 'Link', 'Link'],
  'Certificaciones y cursos': ['Certifications and courses', 'Certificações e cursos', 'Certifications et cours', 'Zertifikate und Kurse', 'Certificazioni e corsi'],
  'Idiomas': ['Languages', 'Idiomas', 'Langues', 'Sprachen', 'Lingue'],
  'Intereses': ['Interests', 'Interesses', "Centres d'intérêt", 'Interessen', 'Interessi'],
  'Habilidades técnicas': ['Technical skills', 'Competências técnicas', 'Compétences techniques', 'Technische Kenntnisse', 'Competenze tecniche'],
  'Categoría (ej. Backend)': ['Category (e.g. Backend)', 'Categoria (ex. Backend)', 'Catégorie (ex. Backend)', 'Kategorie (z. B. Backend)', 'Categoria (es. Backend)'],
  'Verbo de acción + resultado medible (fórmula XYZ)': ['Action verb + measurable result (XYZ formula)', 'Verbo de ação + resultado mensurável (fórmula XYZ)', "Verbe d'action + résultat mesurable (formule XYZ)", 'Aktionsverb + messbares Ergebnis (XYZ-Formel)', 'Verbo d’azione + risultato misurabile (formula XYZ)'],
  'Normalizar fechas (Mmm AAAA – Presente)': ['Normalize dates (Mmm YYYY – Present)', 'Normalizar datas (Mmm AAAA – Presente)', 'Normaliser les dates (Mmm AAAA – Présent)', 'Daten normalisieren (Mmm JJJJ – Heute)', 'Normalizza le date (Mmm AAAA – Presente)'],
  'Nombre interno del CV': ['Internal CV name', 'Nome interno do CV', 'Nom interne du CV', 'Interner CV-Name', 'Nome interno del CV'],
  'Notas': ['Notes', 'Notas', 'Notes', 'Notizen', 'Note'],
  'Idioma del CV': ['CV language', 'Idioma do CV', 'Langue du CV', 'CV-Sprache', 'Lingua del CV']
};
const LIDX = { en: 0, pt: 1, fr: 2, de: 3, it: 4 };
function cvLang(cv) {
  if (!cv) return 'es';
  if (!cv.lang) cv.lang = detectCvLang(cv);
  return LT[cv.lang] ? cv.lang : 'es';
}
const LL = (cv, k) => (LT[cvLang(cv)] || LT.es)[k];
const Tl = (cv, es) => { const l = cvLang(cv); if (l === 'es') return es; const r = ED_I18N[es]; return r ? r[LIDX[l]] : es; };

/* ── detección de idioma por palabras funcionales ── */
const SW = {
  es: 'de la el en con para y los las del por una un al que se su sus como más desde sobre entre mediante durante',
  en: 'the and of with for to in by an at on that from as into over their using through during across within',
  pt: 'de o os as do da dos das em com para e que um uma não por mais como desde sobre entre através durante',
  fr: 'de la le les des et en du un une pour avec dans par sur au aux ce qui que sur entre pendant grâce',
  de: 'der die das und mit für von zu im den dem ein eine auf ist nicht bei durch über',
  it: 'di il la le e con per un una del della dei che in su come più tra durante attraverso'
};
const SWS = Object.fromEntries(Object.entries(SW).map(([k, v]) => [k, new Set(v.split(' '))]));
function langScores(text) {
  const w = String(text || '').toLowerCase().match(/[\p{L}']+/gu) || [], sc = { es: 0, en: 0, pt: 0, fr: 0, de: 0, it: 0 };
  w.forEach(x => { for (const k in SWS) if (SWS[k].has(x)) sc[k]++; });
  if (/[ñ¿¡]/.test(text)) sc.es += 2; if (/[ãõ]|ção|ções/.test(text)) sc.pt += 2; if (/[àèùâêîôûç]|œ/.test(text)) sc.fr += 1; if (/[äöüß]/.test(text)) sc.de += 2;
  if (/\b(ción|ciones|mente)\b|ción\b/.test(text)) sc.es += 1; if (/\b\w+(tion|ing|ment)\b/.test(text)) sc.en += 1;
  return { sc, n: w.length };
}
function detectLangText(text) {
  const { sc, n } = langScores(text); const arr = Object.entries(sc).sort((a, b) => b[1] - a[1]);
  if (n < 4 || arr[0][1] < 2) return null; if (arr[0][1] - arr[1][1] < 1) return null; return arr[0][0];
}
function cvTexts(cv) {
  const out = [];
  if (cv.summary) out.push({ path: 'summary', sec: 'summary', text: cv.summary });
  (cv.education || []).forEach((e, i) => { if (e.details) out.push({ path: `education.${i}.details`, sec: 'education', text: e.details }); });
  [['experience'], ['leadership'], ['projects']].forEach(([l]) => (cv[l] || []).forEach((e, i) => (e.bullets || []).forEach((b, j) => { if (b && b.trim()) out.push({ path: `${l}.${i}.bullets.${j}`, sec: l, text: b }); })));
  if (cv.noExp && cv.noExp.on && cv.noExp.text) out.push({ path: 'noExp.text', sec: 'experience', text: cv.noExp.text });
  return out;
}
function detectCvLang(cv) {
  const t = cvTexts(cv).map(x => x.text).join(' ') + ' ' + ((cv.skills && cv.skills.languages) || '') + ' ' + ((cv.education || []).map(e => e.degree).join(' '));
  return detectLangText(t) || 'es';
}
/* Campos escritos en un idioma distinto al del CV */
function langCheck(cv) {
  const target = cvLang(cv), bad = [];
  cvTexts(cv).forEach(x => { const d = detectLangText(x.text); if (d && d !== target) { const sc = langScores(x.text).sc; if (sc[target] + 1 < sc[d]) bad.push({ ...x, lang: d }); } });
  const SEC = { summary: 'Resumen', education: 'Educación', experience: 'Experiencia', leadership: 'Liderazgo', projects: 'Proyectos' };
  bad.forEach(b => { b.secLabel = SEC[b.sec] || b.sec; });
  return { target, bad };
}
const langName = l => CV_LANGS[l] || l;

/* ── campos individuales por corregir (resaltado en el editor) ── */
function fieldIssues(cv) {
  const M = {}, add = (p, msg, lvl = 'bad') => { if (!M[p]) M[p] = { msg, lvl }; };
  const b = cv.basics || {};
  if (!String(b.name || '').trim()) add('basics.name', 'Falta tu nombre.');
  if (!String(b.email || '').trim()) add('basics.email', 'Falta el email.'); else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim())) add('basics.email', 'Email con formato inválido.');
  if (!String(b.phone || '').trim()) add('basics.phone', 'Falta el teléfono (con prefijo internacional).');
  if (!String(b.location || '').trim()) add('basics.location', 'Falta ciudad y país.');
  if (!(b.linkedin || b.github || b.web)) add('basics.linkedin', 'Agrega al menos un enlace profesional.', 'warn');
  const dateBad = v => v && String(v).trim() && !(typeof DATE_OK !== 'undefined' && DATE_OK.test(String(v).trim()));
  (cv.education || []).forEach((e, i) => { if (!String(e.school || '').trim() && (e.degree || e.dates)) add(`education.${i}.school`, 'Falta la institución.'); if (!String(e.degree || '').trim() && e.school) add(`education.${i}.degree`, 'Falta el título o programa.'); if (!String(e.dates || '').trim() && e.school) add(`education.${i}.dates`, 'Faltan las fechas.'); else if (dateBad(e.dates)) add(`education.${i}.dates`, 'Formato recomendado: 2019 – 2022 o Mar 2019 – Presente.', 'warn'); });
  ['experience', 'leadership'].forEach(l => (cv[l] || []).forEach((e, i) => {
    const any = e.org || e.role || (e.bullets || []).some(x => x.trim()); if (!any) return;
    if (!String(e.org || '').trim()) add(`${l}.${i}.org`, 'Falta la organización.'); if (!String(e.role || '').trim()) add(`${l}.${i}.role`, 'Falta el puesto o rol.');
    if (!String(e.dates || '').trim()) add(`${l}.${i}.dates`, 'Faltan las fechas: el ATS calcula tu antigüedad con ellas.'); else if (dateBad(e.dates)) add(`${l}.${i}.dates`, 'Formato recomendado: Mar 2023 – Presente.', 'warn');
  }));
  (cv.projects || []).forEach((p, i) => { if ((p.bullets || []).some(x => x.trim()) && !String(p.name || '').trim()) add(`projects.${i}.name`, 'Falta el nombre del proyecto.'); });
  ['experience', 'leadership', 'projects'].forEach(l => (cv[l] || []).forEach((e, i) => (e.bullets || []).forEach((t, j) => {
    if (!t || !t.trim()) return; const c = bulletCheck(t), p = `${l}.${i}.bullets.${j}`;
    if (c.weak) add(p, 'Frase débil: empieza con un verbo de impacto.'); else if (!c.verb) add(p, 'Empieza con un verbo de acción en pasado.', l === 'experience' ? 'bad' : 'warn');
    else if (l === 'experience' && !c.xyz) add(p, 'No sigue XYZ: falta ' + c.xyzMiss.map(k => ({ X: 'el logro (X)', Y: 'el resultado medible (Y)', Z: 'el método o herramienta (Z)' })[k]).join(' y ') + '.', 'warn');
    else if (c.long) add(p, 'Muy larga: máximo 2 líneas.', 'warn');
  })));
  if (!/\S/.test((cv.skills && cv.skills.technical) || '')) add('skills.technical', 'Agrega tus habilidades técnicas.');
  langCheck(cv).bad.forEach(x => add(x.path, `Está escrito en ${langName(x.lang)} y el CV es ${langName(cvLang(cv))}.`, 'bad'));
  return M;
}

/* ── «No tengo experiencia laboral»: texto honesto en vez de dejar la sección vacía ── */
const NOEXP_EX = {
  es: ['Recién graduado/a de [carrera]; busco mi primera experiencia profesional como [puesto]. Desarrollé proyectos académicos y personales con [tecnologías] (ver «Proyectos»).', 'Sin experiencia laboral formal todavía. Cuento con formación en [área], [N] proyectos publicados en GitHub y práctica constante con [herramientas].', 'Primera oportunidad laboral: trabajos académicos, voluntariado y proyectos propios en [área] que demuestran mis habilidades en [habilidades clave].'],
  en: ['Recent graduate in [field] seeking a first professional role as [position]. Built academic and personal projects using [technologies] (see “Projects”).', 'No formal work experience yet. Trained in [field], with [N] projects published on GitHub and hands-on practice with [tools].', 'Entry-level candidate: coursework, volunteering and self-driven projects in [field] that demonstrate my skills in [key skills].'],
  pt: ['Recém-formado(a) em [curso]; busco a primeira experiência profissional como [cargo]. Desenvolvi projetos acadêmicos e pessoais com [tecnologias] (veja «Projetos»).'],
  fr: ['Jeune diplômé(e) en [domaine], à la recherche d’une première expérience en tant que [poste]. J’ai réalisé des projets académiques et personnels avec [technologies] (voir « Projets »).'],
  de: ['Absolvent/in in [Fach] auf der Suche nach dem Berufseinstieg als [Position]. Akademische und persönliche Projekte mit [Technologien] (siehe „Projekte“).'],
  it: ['Neolaureato/a in [ambito], in cerca della prima esperienza come [ruolo]. Ho realizzato progetti accademici e personali con [tecnologie] (vedi «Progetti»).']
};
const hasRealExp = cv => (cv.experience || []).some(e => e.org || e.role || (e.bullets || []).some(x => x.trim()));
const noExpText = cv => (cv.noExp && cv.noExp.on && String(cv.noExp.text || '').trim()) || '';

/* ── Asistente XYZ en inglés: el texto insertado en el CV está 100 % en inglés ── */
const FUNC_EX_EN = [
  { re: /(api|endpoint|rest|backend|server|microservice)/i, area: 'IT', fn: 'APIs / backend', ex: 'Designed and shipped 12 REST endpoints in Node.js and Express, cutting response time by 35% (800 to 520 ms) by adding Redis caching.' },
  { re: /(database|sql|postgres|mysql|mongo|query|queries)/i, area: 'IT', fn: 'Databases', ex: 'Optimized 8 critical PostgreSQL queries with indexes and join rewrites, reducing daily reports from 4 s to 600 ms for 40 analysts.' },
  { re: /(deploy|ci\/cd|docker|devops|pipeline|cloud|aws|render)/i, area: 'IT', fn: 'Deployment / DevOps', ex: 'Automated releases with GitHub Actions and Docker, cutting deploy time from 45 to 8 minutes and eliminating manual configuration errors.' },
  { re: /(test|qa|quality|bug|error)/i, area: 'IT', fn: 'Testing and quality', ex: 'Wrote 120 automated tests with Jest, raising coverage from 35% to 82% and reducing production bugs reported by users by 40%.' },
  { re: /(frontend|front-end|interface|react|vue|angular|web|html|css)/i, area: 'IT', fn: 'Frontend / web', ex: 'Rebuilt the checkout UI in React with lazy loading, improving load time by 28% (Lighthouse 61 → 89) and monthly conversion by 9%.' },
  { re: /(design|ux|ui|prototype|figma|wireframe|usability)/i, area: 'Diseño', fn: 'UX / UI', ex: 'Redesigned the sign-up flow in Figma after 12 interviews and 3 usability tests, reducing drop-off by 38% and task time from 4.5 to 2.8 minutes.' },
  { re: /(brand|branding|identity|logo)/i, area: 'Diseño', fn: 'Branding', ex: 'Created the visual identity for 6 small businesses (logo, palette, brand guide), reaching 100% first-round approval and 4.8/5 client satisfaction.' },
  { re: /(customer|support|ticket|client)/i, area: 'General', fn: 'Customer support', ex: 'Resolved 35 daily inquiries at 94% satisfaction, reducing average response time by 20% by standardizing 15 template replies in the CRM.' },
  { re: /(sales|account|negotiat|prospect)/i, area: 'General', fn: 'Sales', ex: 'Won 28 new accounts in 6 months through LinkedIn prospecting and weekly follow-up, beating the quarterly target by 18% and generating USD 42,000 in revenue.' },
  { re: /(project|team|coordinat|manage|lead|plan)/i, area: 'General', fn: 'Project / team management', ex: 'Coordinated a team of 6 across 4 simultaneous projects, delivering 100% of milestones on time and cutting costs by 15% through weekly planning in Jira.' },
  { re: /(data|analy|report|dashboard|metric)/i, area: 'IT', fn: 'Data analysis', ex: 'Built a Power BI dashboard with 14 KPIs that consolidated 5 data sources, saving 10 hours of manual reporting per week for 3 teams.' }
];
const METRICS_EN = {
  IT: [['reducing [X%] response time / errors', 'latency, error rate, deploy time'], ['serving [N] users / [N] requests per day', 'active users, requests, data volume'], ['saving the team [N] hours per week', 'hours saved, tickets closed']],
  'Diseño': [['increasing [X%] conversion / engagement', 'conversion, clicks, reach, NPS'], ['reducing task or production time by [X%]', 'minutes per task, review cycles'], ['delivering [N] assets / screens for [N] clients', 'deliverables, first-round approval']],
  General: [['achieving [X%] more / less [sales, costs, lead time]', 'sales, costs, delivery time'], ['for [N] clients / people / teams', 'clients served, people trained'], ['exceeding the [period] target by [X%]', 'goal attainment, satisfaction']]
};
function rewriteSuggestionsEn(raw, area = 'General', years = 0) {
  let t = String(raw || '').trim().replace(/[.;]+$/, ''); if (!t) return null;
  const c = bulletCheck(t); let verb = '', rest = t;
  for (const [re, rep] of WEAK_MAP) if (re.test(t)) { verb = rep.trim(); rest = t.replace(re, ''); break; }
  if (!verb) { const m = t.match(/^(\S+)\s+(.*)$/); if (c.verb && m) { verb = m[1]; rest = m[2]; } else { verb = { IT: 'Developed', 'Diseño': 'Designed', General: 'Managed' }[area] || 'Managed'; rest = t.charAt(0).toLowerCase() + t.slice(1); } }
  rest = rest.replace(/\s+/g, ' ').trim();
  const tech = (extractKeywords(t, '').keywords || []).filter(k => isTechKw(k)).slice(0, 2).map(k => k.k);
  const zTxt = tech.length ? tech.join(' and ') : (area === 'Diseño' ? '[tool or method: Figma, user research, design system…]' : area === 'IT' ? '[technology or method: Node.js, Docker, automated testing…]' : '[tool or method: Excel, CRM, weekly plan…]');
  const M = METRICS_EN[area] || METRICS_EN.General, V = [], hasMetric = c.metric, miss = c.xyzMiss || [], orig = verb + ' ' + rest;
  const yAdd = (/sales|client|customer|report|document/i.test(t) && area !== 'IT') ? M[2][0] : M[0][0];
  if (!c.xyz) {
    const need = []; if (miss.includes('Y')) need.push(yAdd); if (miss.includes('Z')) need.push('using ' + zTxt);
    V.push({ title: 'Tu viñeta + lo que le falta para ser XYZ', text: `${orig}${need.length ? ', ' + need.join(', ') : ''}.`, why: 'Conserva tu redacción y solo añade lo que falta: resultado medible (Y) y/o método (Z). El texto queda en inglés.' });
  } else V.push({ title: 'Ya es XYZ: versión más clara', text: `${orig}.`, why: 'Cumple X, Y y Z. Verifica que la cifra sea real.' });
  V.push({ title: 'XYZ ordenada (logro → métrica → método)', text: `${verb} ${rest}${hasMetric ? '' : ', ' + M[0][0]}, measured by [${M[0][1].split(',')[0]}], through ${zTxt}.`, why: 'X = lo que lograste · Y = cómo lo mediste · Z = cómo lo hiciste (todo en inglés).' });
  V.push({ title: 'Con alcance y escala', text: `${verb} ${rest} ${M[1][0]}${hasMetric ? '' : ', ' + M[2][0]}.`, why: 'Los números de escala dan contexto al reclutador y al ATS.' });
  V.push({ title: years < 2 ? 'Versión para proyecto / poca experiencia' : 'Versión corta de impacto', text: years < 2 ? `${verb} ${rest} in an academic or personal project ([N] test users / [N] features / [N] weeks), using ${zTxt}.` : `${verb} ${rest} ([${M[0][1].split(',')[0]}: X%]) with ${zTxt}.`, why: years < 2 ? 'Sin experiencia laboral, un proyecto con alcance concreto vale como logro.' : 'Cuando el espacio es poco: verbo, resultado y herramienta.' });
  const fx = FUNC_EX_EN.find(f => f.re.test(t) && (f.area === area || f.area === 'General' || area === 'General')) || FUNC_EX_EN.find(f => f.re.test(t));
  const probs = []; if (!c.verb || c.weak) probs.push('Empieza con un verbo de acción en pasado (Led, Built, Reduced…)'); if (!hasMetric) probs.push('Falta una métrica (%, tiempo, cantidad, dinero)'); if (!c.xyz) probs.push('No sigue XYZ' + (miss.length ? ' (falta ' + miss.map(k => ({ X: 'logro claro', Y: 'resultado medible', Z: 'método/herramienta' })[k]).join(' y ') + ')' : '')); if (c.long) probs.push('Es muy larga: máximo 2 líneas');
  return { problems: probs, variants: V, model: fx ? { fn: fx.fn, ex: fx.ex } : null, lang: 'en' };
}
/* PT / FR / DE / IT: no generamos frases para no mezclar idiomas; solo la guía de la fórmula */
function rewriteSuggestionsGuide(raw) {
  const t = String(raw || '').trim(); if (!t) return null; const c = bulletCheck(t), miss = c.xyzMiss || [];
  const probs = []; if (!c.metric) probs.push('Falta una métrica (%, tiempo, cantidad, dinero)'); if (!c.xyz) probs.push('No sigue XYZ' + (miss.length ? ' (falta ' + miss.map(k => ({ X: 'logro claro', Y: 'resultado medible', Z: 'método/herramienta' })[k]).join(' y ') + ')' : ''));
  return { problems: probs, variants: [], model: null, guide: true };
}

/* ── Verificación previa al envío ── */
/* Idioma en que está escrita la oferta (null si no se puede saber) */
function offerLang(o) {
  if (!o) return null; const t = (o.text || '') + ' ' + (o.title || ''); if (t.trim().length < 60) return null;
  return detectLangText(t) || (isEs(t) ? 'es' : 'en');
}
/* Prefiere los CVs escritos en el idioma de la oferta (si hay alguno) */
function langPrefer(offer, cvs) { const ol = offerLang(offer); if (!ol) return cvs; const same = cvs.filter(c => cvLang(c) === ol); return same.length ? same : cvs; }
function cvForOffer(o) { return ownCv(o) || (o.cvId && getCv(o.cvId)) || (bestMatch(o) || {}).cv || null; }
function sendReview(cv, o) {
  if (!cv) return { cv: null, issues: [], bad: [], fields: 0, offerLang: null, mismatch: false };
  const lc = langCheck(cv), oLang = o ? offerLang(o) : null, FI = fieldIssues(cv);
  const fields = Object.values(FI).filter(v => v.lvl === 'bad').length, issues = [];
  const mismatch = !!(oLang && cvLang(cv) !== oLang && (o.text || '').length > 80);
  if (mismatch) issues.push(`La oferta parece estar en ${langName(oLang)} y tu CV está en ${langName(cvLang(cv))}. Si la empresa pide ${langName(oLang)}, usa o crea la versión en ese idioma.`);
  if (lc.bad.length) issues.push(`${lc.bad.length} texto(s) están escritos en otro idioma distinto a ${langName(lc.target)}: ${lc.bad.slice(0, 3).map(x => `${x.secLabel} («${x.text.slice(0, 38)}…» en ${langName(x.lang)})`).join('; ')}${lc.bad.length > 3 ? '…' : ''}.`);
  if (fields) issues.push(`${fields} campo(s) obligatorio(s) sin completar o con errores (resaltados en rojo en el editor).`);
  try { const ub = skillBacking(cv).unbacked.map(u => u.s); if (ub.length) issues.push(`Defiéndelo en la entrevista: ${ub.length} habilidad(es) no aparecen en ninguna viñeta (${ub.slice(0, 4).join(', ')}${ub.length > 4 ? '…' : ''}). Si no las dominas, quítalas del CV.`); } catch (e) { }
  { const pg = pageCount(cv); if (pg > 1) issues.push(`El CV ocupa ${pg} páginas. Lo ideal es 1: RRHH y los filtros con IA leen poco y debe generar impacto en pocas palabras.`); }
  if (/\[[^\]]{2,}\]/.test(cvPlain(cv))) issues.push('Quedan [corchetes] sin completar en el texto del CV.');
  return { cv, issues, bad: lc.bad, fields, offerLang: oLang, mismatch };
}
function verifyNote(cv, o) {
  const r = sendReview(cv, o);
  return `<div class="note ${r.issues.length ? 'warn' : ''}" style="margin-bottom:14px"><i data-ic="${r.issues.length ? 'alert' : 'info'}"></i><span><b>Verifica el CV antes de enviarlo.</b> Comprueba que todas las secciones estén en un solo idioma (${esc(langName(cvLang(cv)))}) y que los datos sean reales.${r.issues.length ? '<br>' + r.issues.map(x => '• ' + esc(x)).join('<br>') : ''}</span></div>`;
}
function verifySend(offers) {
  return new Promise(resolve => {
    const rows = offers.map(o => ({ o, r: sendReview(cvForOffer(o), o) })).filter(x => x.r.cv);
    let done = false; const fin = v => { if (done) return; done = true; resolve(v); };
    const bad = rows.filter(x => x.r.issues.length);
    const minA = S.settings.minAlign == null ? 50 : S.settings.minAlign; rows.forEach(x => { x.al = matchOffer(x.o, x.r.cv).score; }); const low = rows.filter(x => x.al < minA);
    const box = openModal(`${modalHead('Verifica tu CV antes de enviar', offers.length > 1 ? `${offers.length} postulaciones` : (offers[0] ? offers[0].title + ' · ' + offers[0].company : ''))}<div class="m-b">
      <div class="note ${bad.length ? 'warn' : ''}"><i data-ic="${bad.length ? 'alert' : 'info'}"></i><span>${bad.length ? 'Encontré cosas para revisar antes de enviar.' : 'No detecté problemas automáticos, pero conviene una última lectura.'} Si envías un CV en español, no debe tener secciones en otro idioma (y viceversa).</span></div>
      ${rows.slice(0, 8).map(({ o, r }) => `<div class="cv-match" style="flex-direction:column;align-items:flex-start;gap:4px;margin-top:10px"><b>${esc(o.title)} · ${esc(o.company)}<small>CV: ${esc(r.cv.name)} · idioma ${esc(langName(cvLang(r.cv)))}${r.offerLang ? ' · oferta en ' + esc(langName(r.offerLang)) : ''}</small></b>${r.issues.length ? r.issues.map(x => `<span style="font-size:12.5px">⚠ ${esc(x)}</span>`).join('') : '<span class="muted" style="font-size:12.5px">✓ Sin problemas detectados</span>'}</div>`).join('')}
      ${low.length ? `<div class="note warn" style="margin-top:10px"><i data-ic="alert"></i><span><b>Alineación baja (< ${minA} %):</b> ${low.slice(0, 5).map(x => `${esc(x.o.title)} (${x.al} %)`).join(', ')}${low.length > 5 ? '…' : ''}. Con poca coincidencia suele ser mejor adaptar el CV o elegir otra oferta que sí cumplas. <label style="display:inline-flex;gap:6px;align-items:center;margin-left:6px">Umbral de aviso <input type="number" id="vsMin" min="0" max="100" value="${minA}" style="width:64px"> %</label></span></div>` : `<small class="muted" style="display:block;margin-top:8px">Alineación ≥ ${minA} % en todas. <label>Umbral <input type="number" id="vsMin" min="0" max="100" value="${minA}" style="width:56px"> %</label></small>`}
      ${(() => { const k = rows.map(x => ({ o: x.o, s: kqSummary(x.o, x.r.cv) })).filter(x => x.s.hardNo.length); return k.length ? `<div class="note warn" style="margin-top:10px"><i data-ic="alert"></i><span><b>Preguntas eliminatorias del formulario:</b> ${k.slice(0, 4).map(x => esc(x.o.title) + ' (' + x.s.hardNo.map(q => esc(q.q)).join('; ') + ')').join(' · ')}. Con una respuesta «No» el ATS suele descartar sin leer tu CV.</span></div>` : ''; })()}
      ${(() => { const d = rows.filter(x => isDesignOffer(x.o)); if (!d.length) return ''; const s = pfStatus(d[0].r.cv, d[0].o); return s.pct < 70 ? `<div class="note warn" style="margin-top:10px"><i data-ic="alert"></i><span><b>Portafolio:</b> es un rol de diseño y tu checklist de portafolio está en ${s.pct} %. En diseño suele decidir el portafolio, no el CV.</span></div>` : ''; })()}
      ${offers.length === 1 && rows[0] ? sevenHtml(rows[0].r.cv, rows[0].o) : ''}
      ${rows.length > 8 ? `<small class="muted">…y ${rows.length - 8} más.</small>` : ''}
      <div class="an-h" style="margin-top:16px">Revisión rápida</div>
      <ul class="muted" style="font-size:13px;margin:0;padding-left:18px;line-height:1.7"><li>Lee el PDF completo: nombre, email, teléfono y enlaces correctos.</li><li>Todas las secciones y viñetas en el mismo idioma.</li><li>Puedo defender en la entrevista cada tecnología, cifra y logro. Si algo está «inflado», lo saco.</li><li>El CV ocupa una sola página y se entiende en pocos segundos.</li><li>Sin [corchetes] ni texto de ejemplo.</li></ul>
      ${low.length ? '<label class="check" style="margin-top:14px"><input type="checkbox" id="vsLow"><span>Entiendo que la alineación es baja y quiero postular igual</span></label>' : ''}
      <label class="check" style="margin-top:14px"><input type="checkbox" id="vsOk"><span>Revisé mi CV y está completo y en el idioma correcto</span></label></div>
      <div class="m-f"><button class="btn" id="vsCancel">Cancelar</button><div class="spacer"></div>${bad.length ? '<button class="btn" id="vsEdit">Revisar en el editor</button>' : ''}<button class="btn btn-primary" id="vsGo" disabled>Continuar con el envío</button></div>`, 'md');
    modalOnClose = () => fin(false);
    const gate = () => { $('#vsGo', box).disabled = !($('#vsOk', box).checked && (!$('#vsLow', box) || $('#vsLow', box).checked)); }; $('#vsOk', box).onchange = gate; const lw = $('#vsLow', box); if (lw) lw.onchange = gate; const mn = $('#vsMin', box); if (mn) mn.onchange = () => { S.settings.minAlign = clamp(+mn.value || 0, 0, 100); persist(); toast('Umbral guardado', `Avisaré cuando la alineación sea menor a ${S.settings.minAlign} %.`, 'success'); };
    $('#vsCancel', box).onclick = () => closeModal();
    const ed = $('#vsEdit', box); if (ed) ed.onclick = () => { const cid = bad[0].r.cv.id; closeModal(); openCvEditor(cid); };
    $('#vsGo', box).onclick = () => { fin(true); modalOnClose = null; closeModal(); };
  });
}
