/* ==========================================================================
   p17 · Informe de alineación CV ↔ oferta (simulación educativa de un ATS)
   - Requisitos en categorías · CUMPLE / CUMPLE PARCIALMENTE / NO EVIDENCIADO
   - Evidencia citada del CV · puntaje solo de requisitos (separado de la calidad ATS)
   ========================================================================== */
const AL_ST = { C: 'CUMPLE', P: 'CUMPLE PARCIALMENTE', N: 'NO EVIDENCIADO' };
const AL_VAL = { C: 1, P: 0.5, N: 0 };
const alBand = s => s >= 75 ? { k: 'alto', t: 'ALINEACIÓN ALTA', cls: 'b-ok' } : s >= 50 ? { k: 'medio', t: 'ALINEACIÓN MEDIA', cls: 'b-warn' } : { k: 'bajo', t: 'ALINEACIÓN BAJA', cls: 'b-bad' };
const LANG_LVL = [[/(nativ|bilingu)/, 5], [/\bc2\b/, 5], [/(avanzad|advanced|fluid|fluent|\bc1\b|profesional|professional)/, 4], [/\bb2\b|upper/, 3.5], [/(intermedi|conversacional|conversational|\bb1\b)/, 3], [/(basic|elemental|\ba2\b|\ba1\b|beginner)/, 1.5]];
const lvlOf = t => { const n = norm(t); for (const [re, v] of LANG_LVL) if (re.test(n)) return v; return 0; };
const lvlName = v => v >= 5 ? 'nativo / C2' : v >= 4 ? 'avanzado / C1' : v >= 3.5 ? 'B2' : v >= 3 ? 'intermedio / B1' : v > 0 ? 'básico' : 'sin nivel indicado';

function alCategory(k) {
  if (k.cat === 'lang') return 'Idiomas'; if (k.cat === 'soft') return 'Otras competencias'; if (k.grp === 'Metodologías') return 'Metodologías';
  if (['Lenguajes', 'Frontend', 'Backend', 'Bases de datos', 'Cloud / DevOps'].includes(k.grp)) return 'Tecnologías';
  if (k.cat === 'tool') return 'Herramientas'; return 'Conocimientos técnicos';
}
const alAccent = t => t.replace(/titulo/gi, m => 'Título'.slice(0, 0) + (m[0] === 'T' ? 'Título' : 'título')).replace(/informatica/g, 'informática').replace(/computacion/g, 'computación').replace(/programacion/g, 'programación').replace(/telecomunicaciones/g, 'telecomunicaciones').replace(/electronica/g, 'electrónica').replace(/ingenieria/gi, m => m[0] === 'I' ? 'Ingeniería' : 'ingeniería').replace(/maestria/g, 'maestría').replace(/diseno/g, 'diseño').replace(/tecnicatura/gi, m => m);
const win = (t, i, n = 90) => t.slice(Math.max(0, i - n), i + n);
/* Requisitos explícitos de la oferta */
function extractRequirements(offer) {
  const reqs = [], tx = norm((offer.text || '') + ' ' + (offer.title || ''));
  (offer.keywords || []).filter(k => k.cat !== 'term').forEach(k => {
    const r = { kind: 'kw', cat: alCategory(k), label: k.k, kw: k, must: !!k.must, w: k.must ? 3 : 1 };
    if (k.cat === 'lang') { const m = tx.match(new RegExp(`(?:${escRe(norm(k.k))}|${k.k === 'Inglés' ? 'english' : escRe(norm(k.k))})`)); const ctx = m ? win(tx, m.index, 60) : ''; r.reqLvl = lvlOf(ctx); if (r.reqLvl) { r.label = `${k.k} (${lvlName(r.reqLvl)})`; r.elim = true; r.must = true; r.w = 3; } }
    reqs.push(r);
  });
  if (offer.years) reqs.push({ kind: 'years', cat: 'Experiencia', label: `${offer.years}+ años de experiencia`, must: true, elim: true, w: 3, years: offer.years });
  const em = tx.match(/(ingenier\w*|licenciatur\w*|tecnicatur\w*|bachelor\w*|maestria|master\b|titulo universitario|estudios universitarios|estudiante avanzado|degree|carrera de [a-z ]{4,30})/);
  if (em) { const ctx = win(tx, em.index, 90), fields = (ctx.match(/(sistemas|informatica|computacion|computer science|software|telecomunicaciones|electronica|programacion|diseno)/g) || []); const must = /(requerid|excluyente|indispensable|obligatori|required|must)/.test(ctx);
    reqs.push({ kind: 'edu', cat: 'Formación', label: alAccent(`${em[1].replace(/^\w/, c => c.toUpperCase())}${fields.length ? ' en ' + [...new Set(fields)].join(' / ') : ''}`), must, elim: must, w: must ? 3 : 1, level: em[1], fields }); }
  return reqs;
}
/* Fragmentos del CV con su tipo de evidencia */
function cvSegments(cv) {
  const out = [], add = (kind, where, text, path) => { if (text && String(text).trim()) out.push({ kind, where, path: path || '', text: String(text).trim(), n: norm(text), tok: new Set(tokenize(String(text))) }); };
  [['experience', 'Experiencia'], ['leadership', 'Liderazgo'], ['projects', 'Proyecto']].forEach(([l, lab]) => (cv[l] || []).forEach((e, ei) => { const nm = e.org || e.name || e.role || ''; if (e.role || e.name) add('logro', `${lab} · ${nm}`, [e.role, e.name].filter(Boolean).join(' '), `${l}.${ei}.${l === 'projects' ? 'name' : 'role'}`); (e.bullets || []).forEach((b, bi) => add('logro', `${lab} · ${nm}`, b, `${l}.${ei}.bullets.${bi}`)); }));
  if (noExpText(cv)) add('resumen', 'Experiencia (sin experiencia declarada)', noExpText(cv));
  add('resumen', 'Resumen', cv.summary, 'basics.summary');
  const s = cv.skills || {};
  String(s.technical || '').split('\n').forEach(l => add('lista', 'Habilidades', l, 'skills.technical'));
  String(s.certs || '').split(/\n|;/).forEach(l => add('cert', 'Certificaciones y cursos', l, 'skills.certs'));
  String(s.languages || '').split(/[;,\n]/).forEach(l => add('idioma', 'Idiomas', l, 'skills.languages'));
  (cv.education || []).forEach((e, i) => add('formacion', `Educación · ${e.school || ''}`, [e.degree, e.details].filter(Boolean).join(' · '), `education.${i}.degree`));
  return out;
}
/* Equivalencias español / inglés y alias frecuentes (texto normalizado) */
const SYN = {
  'api rest': ['restful', 'servicios web', 'web services', 'rest api', 'endpoints', 'apis'], 'rest': ['restful', 'api rest', 'servicios web', 'endpoints'], 'agile': ['agil', 'agiles', 'scrum', 'kanban', 'sprint'], 'scrum': ['agil', 'sprints', 'sprint', 'kanban'],
  'trabajo en equipo': ['teamwork', 'colaboracion', 'colabore', 'colaborativo', 'equipo', 'team'], 'comunicacion': ['communication', 'presentaciones', 'stakeholders', 'comunicacion efectiva'], 'liderazgo': ['leadership', 'lidere', 'coordine', 'mentor'],
  'resolucion de problemas': ['problem solving', 'troubleshooting', 'depuracion', 'debugging'], 'ci/cd': ['github actions', 'gitlab ci', 'jenkins', 'pipeline', 'pipelines', 'integracion continua'], 'testing': ['pruebas', 'tests', 'jest', 'mocha', 'pytest', 'unit tests', 'pruebas unitarias'],
  'docker': ['contenedores', 'containers', 'docker compose'], 'postgresql': ['postgres', 'psql'], 'javascript': ['js', 'ecmascript', 'es6'], 'typescript': ['ts'], 'git': ['github', 'gitlab', 'control de versiones', 'version control'], 'sql': ['mysql', 'postgres', 'postgresql', 'sqlite', 'consultas sql'],
  'aws': ['amazon web services', 'ec2', 'lambda'], 'cloud': ['aws', 'azure', 'gcp', 'nube'], 'node.js': ['node', 'nodejs', 'node js'], 'react': ['reactjs', 'react js'], 'mongodb': ['mongo'], 'html': ['html5'], 'css': ['css3']
};
const SYN_STRONG = new Set(['restful', 'rest api', 'api rest', 'postgres', 'psql', 'js', 'ecmascript', 'es6', 'ts', 'node', 'nodejs', 'node js', 'reactjs', 'react js', 'mongo', 'html5', 'css3', 'amazon web services', 'contenedores', 'containers', 'docker compose', 'github actions', 'gitlab ci', 'teamwork', 'leadership', 'communication', 'problem solving']);
function synHit(label, seg) { const alts = SYN[norm(label)]; if (!alts) return null; return alts.find(a => new RegExp('(^|[^a-z0-9])' + escRe(a) + '($|[^a-z0-9])').test(seg.n)) || null; }
const quote = (t, n = 110) => { const x = String(t).replace(/\s+/g, ' '); return x.length > n ? x.slice(0, n - 1) + '…' : x; };
function judgeReq(r, cv, segs, yrs) {
  const res = { ...r, st: 'N', ev: null, why: '' };
  if (r.kind === 'years') {
    if (yrs >= r.years) { res.st = 'C'; res.why = `Tu CV refleja ≈ ${Math.round(yrs * 10) / 10} años.`; }
    else if (yrs >= r.years * 0.5) { res.st = 'P'; res.why = `Tu CV refleja ≈ ${Math.round(yrs * 10) / 10} de ${r.years} años pedidos.`; }
    else res.why = `Tu CV refleja ≈ ${Math.round(yrs * 10) / 10} años (piden ${r.years}+).`;
    return res;
  }
  if (r.kind === 'edu') {
    const ed = segs.filter(s => s.kind === 'formacion'); const txt = norm(ed.map(s => s.text).join(' '));
    const lv = norm(r.level || '').replace(/\w+$/, w => w.slice(0, 6));
    const levelHit = txt && lv && txt.includes(lv.slice(0, 6)), fieldHit = txt && /(programacion|sistemas|informatica|computacion|software|desarrollo|ingenier|computer|engineer|analista)/.test(txt) && (!r.fields.length || r.fields.some(f => txt.includes(f.slice(0, 6))) || /(programacion|software|desarrollo)/.test(txt));
    const cur = (cv.education || []).some(e => /(presente|actual|present|en curso)/i.test(e.dates || ''));
    if (levelHit && fieldHit) { res.st = 'C'; res.ev = ed[0]; res.why = 'Tu formación coincide con lo pedido.'; }
    else if (ed.length && (fieldHit || levelHit || cur)) { res.st = 'P'; res.ev = ed[0]; res.why = cur ? 'Formación relacionada en curso.' : 'Formación relacionada, pero no coincide exactamente con el título pedido.'; }
    else res.why = ed.length ? 'La formación declarada no parece relacionada con lo pedido.' : 'No hay formación registrada en el CV.';
    return res;
  }
  const k = r.kw;
  if (k.cat === 'lang') {
    const seg = segs.find(s => s.kind === 'idioma' && presence(k, s.n, s.tok) >= 0.6);
    if (!seg) { res.why = 'El idioma no aparece en el CV.'; return res; }
    const lv = lvlOf(seg.text); res.ev = seg;
    if (!r.reqLvl || lv >= r.reqLvl) { res.st = lv || !r.reqLvl ? 'C' : 'P'; res.why = `Declaras ${lvlName(lv)}.`; if (!lv && r.reqLvl) res.why = 'Aparece el idioma, pero sin nivel indicado.'; }
    else { res.st = 'P'; res.why = `Declaras ${lvlName(lv)}; piden ${lvlName(r.reqLvl)}.`; }
    return res;
  }
  let best = null, listed = null, equiv = null, synStrong = null;
  for (const s of segs) {
    const p = presence(k, s.n, s.tok);
    if (p >= 0.6) { if (s.kind === 'logro') { best = s; break; } if (!listed) listed = s; } else if (p > 0 && !equiv) equiv = s;
    else { const a = synHit(r.label, s); if (a) { if (SYN_STRONG.has(a) && s.kind === 'logro' && !synStrong) { synStrong = s; res.synAlt = a; } else if (!equiv) { equiv = s; res.synAlt = a; } } }
  }
  if (!best && synStrong) { best = synStrong; res.why = `Equivalente («${res.synAlt}») demostrado en un logro.`; res.st = 'C'; res.ev = best; return res; }
  if (best) { res.st = 'C'; res.ev = best; res.why = 'Demostrado en una viñeta de logro.'; }
  else if (listed) { res.st = 'P'; res.ev = listed; res.why = listed.kind === 'lista' ? 'Solo aparece en tu lista de habilidades, sin un logro que lo respalde.' : `Aparece en «${listed.where}», pero no en un logro de experiencia o proyecto.`; res.listedOnly = true; }
  else if (equiv) { res.st = 'P'; res.ev = equiv; res.why = 'Hay un término equivalente o de la misma familia, pero no el que pide la oferta.'; res.equiv = true; }
  else res.why = 'No aparece en el CV.';
  return res;
}
function alignReport(offer, cv, ovr) {
  const segs = cvSegments(cv), yrs = totalYears(cv), reqs = extractRequirements(offer).map(r => { const j = judgeReq(r, cv, segs, yrs), o = ovr && ovr[r.label]; return o ? { ...j, st: o.st, ev: o.ev, why: o.why, ai: true } : j; });
  const W = x => x.w, tot = sum(reqs.map(W)) || 1, got = sum(reqs.map(x => x.w * AL_VAL[x.st]));
  const score = reqs.length ? Math.round(100 * got / tot) : 0, band = alBand(score);
  const cats = {}; reqs.forEach(r => { const c = cats[r.cat] = cats[r.cat] || { n: 0, w: 0, g: 0 }; c.n++; c.w += r.w; c.g += r.w * AL_VAL[r.st]; });
  Object.values(cats).forEach(c => { c.pct = Math.round(100 * c.g / c.w); });
  const by = st => reqs.filter(r => r.st === st), elim = reqs.filter(r => r.elim);
  const elimFail = elim.filter(r => r.st !== 'C');
  const strengths = by('C').sort((a, b) => b.w - a.w), partial = by('P').sort((a, b) => b.w - a.w), missing = by('N').sort((a, b) => b.w - a.w);
  const imp = [];
  const goOf = r => r.kind === 'years' ? ((cv.experience || []).length ? 'experience.0.bullets.0' : 'experience') : r.kind === 'edu' ? 'education.0.degree' : r.ev && r.ev.path ? r.ev.path : r.kw && r.kw.cat === 'lang' ? 'skills.languages' : 'skills.technical';
  [...missing, ...partial].forEach(r => {
    const _n = imp.length;
    const tag = r.must ? 'Obligatorio' : 'Deseable';
    if (r.kind === 'years') imp.push({ pri: 1, t: `${r.label}: ${r.why} Refuerza con proyectos reales y evalúa si esta oferta corresponde a tu nivel (pasantía, trainee o junior).` });
    else if (r.kind === 'edu') imp.push({ pri: 2, t: `${r.label}: ${r.why} Si estás cursando o tienes cursos relacionados, decláralo con fechas.` });
    else if (r.st === 'N') imp.push({ pri: r.must ? 1 : 3, t: `${tag} · «${r.label}» no está evidenciado. ¿Lo has usado de verdad? Si sí, agrégalo con un proyecto o logro concreto. Si no, no lo inventes: considera practicarlo en un proyecto.` });
    else if (r.listedOnly) imp.push({ pri: r.must ? 2 : 4, t: `${tag} · «${r.label}» solo está en tu lista. Si lo usaste, respáldalo en una viñeta de logro (fórmula XYZ).` });
    else if (r.equiv) imp.push({ pri: 3, t: `${tag} · La oferta pide «${r.label}» y tu CV menciona «${quote(r.ev.text, 50)}». Si lo manejas, nómbralo tal cual aparece en la oferta.` });
    else imp.push({ pri: 3, t: `${tag} · «${r.label}»: ${r.why}` });
    imp.slice(_n).forEach(i => { i.go = goOf(r); i.req = r.label; });
  });
  imp.forEach((i, ix) => { }); 
  imp.sort((a, b) => a.pri - b.pri);
  const an = analyzeCv(cv);
  let concl;
  if (!reqs.length) concl = 'La oferta no contiene requisitos identificables: pega la descripción completa para analizarla.';
  else if (elimFail.length && score < 75) concl = `Riesgo de descarte automático: ${elimFail.slice(0, 3).map(r => r.label).join(', ')} ${elimFail.length === 1 ? 'no está cubierto' : 'no están cubiertos'} del todo. Un ATS con filtros duros podría dejarte fuera antes de que una persona lea tu CV.`;
  else if (score >= 75) concl = 'Es probable que el filtro automático deje pasar este CV a revisión humana: cubre la mayoría de los requisitos con evidencia.';
  else if (score >= 50) concl = 'Zona intermedia: puede pasar o no según la cantidad y el nivel de los demás candidatos. Cubrir los obligatorios no evidenciados puede inclinar la balanza.';
  else concl = 'Es probable que el filtro automático ordene este CV por debajo de otros candidatos. Revisa si esta oferta corresponde a tu nivel antes de invertir tiempo en adaptarla.';
  const summary = `${cv.name} frente a «${offer.title}»${offer.company ? ' · ' + offer.company : ''}: ${strengths.length} requisito(s) cumplido(s), ${partial.length} parcial(es) y ${missing.length} no evidenciado(s) de ${reqs.length}.${elimFail.length ? ' Hay ' + elimFail.length + ' requisito(s) eliminatorio(s) sin cubrir por completo.' : ''}`;
  return { offer, cv, ai: !!(ovr && Object.keys(ovr).length), reqs, score, band, cats, strengths, partial, missing, elim, elimFail, improvements: imp, formatScore: an.overall, summary, conclusion: concl };
}
function alignMarkdown(R) {
  const L = [], li = (a, f) => a.length ? a.map(f) : ['- (ninguno)'];
  L.push(`# Informe de alineación CV ↔ oferta`, `**Puesto objetivo:** ${R.offer.title}${R.offer.company ? ' · ' + R.offer.company : ''}`, `**CV analizado:** ${R.cv.name}`, `**Nivel de alineación:** ${R.band.k}`, `**Puntaje de alineación:** ${R.score}/100 (${R.band.t})`, `**Calidad ATS del CV (formato y redacción):** ${R.formatScore}/100`, '', '## Resumen', R.summary, '', '## Desglose por categoría');
  Object.entries(R.cats).forEach(([c, v]) => L.push(`- ${c}: ${v.pct} % (${v.n} requisito(s))`));
  L.push('', '## Fortalezas', ...li(R.strengths, r => `- ${r.label} — ${r.ev ? 'evidencia: ' + r.ev.where + ' · «' + quote(r.ev.text) + '»' : r.why}`));
  L.push('', '## Requisitos cumplidos parcialmente', ...li(R.partial, r => `- ${r.label} — ${r.why}`));
  L.push('', '## Requisitos solicitados que el CV no evidencia', ...li(R.missing, r => `- ${r.label}${r.must ? ' (obligatorio)' : ''} — ${r.why}`));
  L.push('', '## Áreas de mejora sugeridas', ...li(R.improvements, i => `- ${i.t}`));
  L.push('', '## Conclusión del filtro ATS', R.conclusion, '', '_Simulación educativa de un sistema ATS. El puntaje no representa una probabilidad real de contratación ni una decisión definitiva de selección._');
  return L.join('\n');
}
/* ---- Modo IA opcional: juicio semántico con evidencia verificable ---- */
const ALAI = {};
const alNormTxt = t => norm(String(t || '')).replace(/\s+/g, ' ').trim();
/* Valida la respuesta de la IA: la cita debe existir literalmente en el CV; si no, se descarta */
function alValidateAi(verdicts, R, cv) {
  const segs = cvSegments(cv), ovr = {}, rejected = [];
  (Array.isArray(verdicts) ? verdicts : []).forEach(v => {
    const r = R.reqs.find(x => x.label === v.label); if (!r || r.st === 'C' || r.kind === 'years') return;
    const st = v.state === 'CUMPLE' ? 'C' : v.state === 'PARCIAL' ? 'P' : 'N'; if (st === 'N') return;
    const q = alNormTxt(v.evidence); const seg = q.length >= 8 ? segs.find(s => alNormTxt(s.text).includes(q) || q.includes(alNormTxt(s.text)) && alNormTxt(s.text).length >= 8) : null;
    if (!seg) { rejected.push(r.label); return; }
    let fin = st; if (fin === 'C' && seg.kind !== 'logro') fin = 'P';
    if (AL_VAL[fin] <= AL_VAL[r.st]) return;
    ovr[r.label] = { st: fin, ev: seg, why: 'Evaluación semántica con IA: ' + String(v.reason || 'equivalencia en el CV').slice(0, 160) };
  });
  return { ovr, rejected };
}
async function llmAlign(R, cv, offer) {
  const key = S.settings.llmKey; if (!key) return { error: 'Falta la API key (Ajustes).' };
  const pend = R.reqs.filter(r => r.st !== 'C' && r.kind !== 'years'); if (!pend.length) return { ovr: {}, rejected: [], note: 'No hay requisitos pendientes.' };
  const prompt = `Eres un evaluador ATS. Para cada requisito de la oferta decide si el CV lo evidencia, SOLO con lo que está escrito en el CV (equivalencias semánticas válidas, p. ej. "servicios web" ≈ "API REST"). Nunca inventes. Para CUMPLE o PARCIAL devuelve en "evidence" una cita LITERAL y exacta copiada del CV. Si no hay evidencia, usa "NO".\nResponde SOLO un JSON: [{"label":"<requisito exacto>","state":"CUMPLE|PARCIAL|NO","evidence":"<cita literal>","reason":"<máx 20 palabras>"}]\n\nREQUISITOS:\n${pend.map(r => '- ' + r.label).join('\n')}\n\nCV:\n${cvText(cv)}`;
  try {
    const rs = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model: S.settings.llmModel || 'claude-sonnet-5-5', max_tokens: 1500, messages: [{ role: 'user', content: prompt }] }) });
    if (!rs.ok) throw new Error('HTTP ' + rs.status); const j = await rs.json(); const txt = (j.content && j.content[0] && j.content[0].text) || '';
    const m = txt.match(/\[[\s\S]*\]/); if (!m) throw new Error('Respuesta sin JSON'); return alValidateAi(JSON.parse(m[0]), R, cv);
  } catch (e) { return { error: 'No se pudo usar la IA: ' + e.message }; }
}
/* ---- Pruebas de consistencia del motor ---- */
function alignSelfTest() {
  const out = [], T = (n, ok, d) => out.push({ n, ok: !!ok, d: d || '' });
  const mk = (bul, tech, years) => ({ id: 'st', name: 'Prueba', lang: 'es', summary: '', experience: bul.length ? [{ role: 'Desarrollador', org: 'Acme', dates: years || '01/2023 - 12/2024', bullets: bul }] : [], projects: [], leadership: [], education: [{ school: 'U', degree: 'Ingeniería en Sistemas', dates: '2019 - 2023' }], skills: { technical: tech, certs: '', languages: 'Español: nativo; Inglés: B2' }, noExp: { on: false, text: '' } });
  const offer = { id: 'so', title: 'Backend Jr', company: 'X', text: 'Requisitos: Node.js, PostgreSQL, Docker, Git. Deseable: AWS. Inglés intermedio.', keywords: [{ k: 'Node.js', cat: 'tech', grp: 'Backend', must: true }, { k: 'PostgreSQL', cat: 'tech', grp: 'Bases de datos', must: true }, { k: 'Docker', cat: 'tool', grp: 'Cloud / DevOps', must: true }, { k: 'AWS', cat: 'tech', grp: 'Cloud / DevOps', must: false }], years: 0 };
  try {
    const A = mk([], 'Git'), B = mk(['Desarrollé una API con Node.js y PostgreSQL que redujo 30 % los tiempos de consulta, desplegada con Docker'], 'Node.js, PostgreSQL, Docker, Git, AWS');
    const rA = alignReport(offer, A), rA2 = alignReport(offer, A), rB = alignReport(offer, B);
    T('Determinismo: mismo CV y oferta → mismo puntaje', rA.score === rA2.score && JSON.stringify(rA.reqs.map(r => r.st)) === JSON.stringify(rA2.reqs.map(r => r.st)), rA.score + ' / ' + rA2.score);
    T('Límites: puntaje entre 0 y 100', [rA, rB].every(r => r.score >= 0 && r.score <= 100), rA.score + ', ' + rB.score);
    T('Agregar evidencia sube el puntaje', rB.score > rA.score, `${rA.score} → ${rB.score}`);
    const C = mk(B.experience[0].bullets, 'Git'), rC = alignReport(offer, C);
    T('Quitar habilidades listadas no sube el puntaje', rC.score <= rB.score, `${rB.score} → ${rC.score}`);
    const rD = alignReport(offer, mk(['Mantuve la web de la tienda con HTML y CSS'], 'HTML, CSS'));
    const ev = rD.reqs.filter(r => r.kind === 'kw' && ['Node.js', 'PostgreSQL', 'Docker', 'AWS'].includes(r.label));
    T('Nunca marca CUMPLE una tecnología ausente del CV', ev.every(r => r.st === 'N'), ev.map(r => r.label + ':' + r.st).join(' '));
    T('Cada CUMPLE cita evidencia del CV', rB.reqs.filter(r => r.st === 'C' && r.kind === 'kw').every(r => r.ev && r.ev.text), '');
    const mid = [[0, 'bajo'], [49, 'bajo'], [50, 'medio'], [74, 'medio'], [75, 'alto'], [100, 'alto']].every(([v, k]) => alBand(v).k === k);
    T('Bandas: 0–49 bajo, 50–74 medio, 75–100 alto', mid, '');
    const E = alignReport({ ...offer, keywords: [{ k: 'API REST', cat: 'tech', grp: 'Backend', must: true }], text: 'API REST' }, mk(['Construí servicios web (RESTful) para pagos que atendieron 2 000 usuarios'], 'Git'));
    T('Equivalencias: «RESTful» respalda «API REST» en un logro', E.reqs.some(r => r.label === 'API REST' && r.st === 'C'), E.reqs.map(r => r.label + ':' + r.st).join(' '));
    const E2 = alignReport({ ...offer, keywords: [{ k: 'API REST', cat: 'tech', grp: 'Backend', must: true }], text: 'API REST' }, mk([], 'RESTful'));
    T('Equivalencia solo en lista → parcial, no cumple', E2.reqs.some(r => r.label === 'API REST' && r.st === 'P'), E2.reqs.map(r => r.label + ':' + r.st).join(' '));
    const f = alValidateAi([{ label: 'Docker', state: 'CUMPLE', evidence: 'Experto en Kubernetes en producción', reason: 'x' }], rA, A);
    T('IA: una cita inventada se rechaza', !Object.keys(f.ovr).length && f.rejected.includes('Docker'), '');
  } catch (e) { T('El motor no lanza errores', false, e.message); }
  return out;
}
function openAlignTest() {
  const r = alignSelfTest(), ok = r.filter(x => x.ok).length;
  const box = openModal(`${modalHead('Pruebas de consistencia del análisis', `${ok}/${r.length} correctas`)}<div class="m-b"><ul class="al-ul">${r.map(x => `<li>${x.ok ? '<span class="badge b-ok">OK</span>' : '<span class="badge b-bad">FALLA</span>'} ${esc(x.n)} ${x.d ? `<span class="muted">— ${esc(x.d)}</span>` : ''}</li>`).join('')}</ul><p class="muted" style="font-size:12px">Usan CVs y ofertas de ejemplo internos; no tocan tus datos.</p></div>`, 'md');
  return r;
}
/* Abre el editor del CV y salta al campo indicado (sin tocar contenido) */
function alGoField(cv, path, offerId) {
  closeModal(); openCvEditor(cv.id, false, offerId || '');
  const hop = d => setTimeout(() => { const bx = $('#modalBox'); if (!bx || !bx.querySelector('[data-ed="tab"]')) return; const t = document.createElement('button'); t.style.cssText = 'position:absolute;width:0;height:0;opacity:0;pointer-events:none'; t.dataset.ed = 'goto'; t.dataset.p = path; t.dataset.tabfix = '1'; bx.appendChild(t); t.click(); }, d);
  hop(350);
}
/* Lleva al editor, directo a la primera sección que conviene corregir para esta oferta */
function fixSections(cvId, offerId) {
  const cv = getCv(cvId), o = getOffer(offerId); if (!cv) return;
  const own = o && ownCv(o), tgt = own && own.id !== cv.id && !cv.optimized ? own : cv;
  const R = o ? alignReport(o, tgt) : null, first = R && R.improvements.find(i => i.go);
  if (first) { alGoField(tgt, first.go, offerId); toast('Secciones por corregir', `Empiezas por: ${quote(first.req || first.t, 70)}. Los campos a corregir están resaltados en el editor.`, 'info'); }
  else { closeModal(); openCvEditor(tgt.id, false, offerId); }
}
function openAlignReport(cvId, offerId, keepAi) {
  const cv = getCv(cvId), o = getOffer(offerId); if (!cv || !o) return toast('Falta el CV o la oferta', 'Elige un CV y una oferta para generar el informe.', 'warn');
  const aiKey = cvId + '|' + offerId; if (!keepAi) delete ALAI[aiKey]; const R = alignReport(o, cv, ALAI[aiKey]), stIc = { C: '<span class="badge b-ok">CUMPLE</span>', P: '<span class="badge b-warn">PARCIAL</span>', N: '<span class="badge b-bad">NO EVIDENCIADO</span>' };
  const list = (arr, fn, empty) => arr.length ? `<ul class="al-ul">${arr.map(fn).join('')}</ul>` : `<p class="muted" style="margin:4px 0">${empty}</p>`;
  const box = openModal(`${modalHead('Informe de alineación con la oferta', `${o.title} · ${o.company || ''} — CV «${cv.name}»`)}<div class="m-b al-rep">
    <div class="al-top"><div>${ringSvg({ pct: R.score / 100, color: bandColor(R.score), center: R.score, sub: 'alineación', size: 132, stroke: 12, fs: 32 })}</div>
      <div class="al-meta"><span class="badge ${R.band.cls}" style="font-size:13px">${R.band.t}</span><div><b>nivel_alineacion:</b> ${R.band.k}</div><div class="muted" style="font-size:12.5px">0–49 baja · 50–74 media · 75–100 alta. Mide solo los requisitos explícitos de la oferta frente a la evidencia del CV.</div>
        <div class="al-two"><span>Calidad ATS del CV <b>${R.formatScore}</b>/100</span><small class="muted">Formato y redacción, aparte de la alineación</small></div></div></div>
    <div class="an-h">Resumen del análisis</div><p style="margin:0 0 6px">${esc(R.summary)}</p>${(() => { const ol = offerLang(o); return ol && cvLang(cv) !== ol ? `<div class="note warn" style="margin:6px 0"><i data-ic="alert"></i><span><b>Idioma distinto:</b> la oferta está en ${esc(langName(ol))} y este CV en ${esc(langName(cvLang(cv)))}. Usa un CV en el idioma de la oferta.</span></div>` : ''; })()}${R.ai ? '<div class="note" style="margin:6px 0"><i data-ic="check"></i><span><b>Incluye revisión con IA.</b> Solo se aceptaron cambios respaldados por una cita literal de tu CV.</span></div>' : ''}
    ${sevenHtml(cv, o)}
    <div class="an-h">Qué contribuyó al puntaje</div><div class="al-bars">${Object.entries(R.cats).map(([c, v]) => `<div class="al-bar"><span>${esc(c)}</span><i style="--w:${v.pct}%;--c:${bandColor(v.pct)}"></i><b>${v.pct} %</b></div>`).join('') || '<span class="muted">Sin requisitos identificables.</span>'}</div>
    ${R.elim.length ? `<div class="an-h">Requisitos eliminatorios</div>${list(R.elim, r => `<li>${stIc[r.st]} <b>${esc(r.label)}</b> <span class="muted">— ${esc(r.why)}</span></li>`, '')}` : ''}
    <div class="an-h">Fortalezas</div>${list(R.strengths, r => `<li><b>${esc(r.label)}</b>${r.ev ? ` <span class="muted">— ${esc(r.ev.where)}: «${esc(quote(r.ev.text))}»</span>` : ` <span class="muted">— ${esc(r.why)}</span>`}</li>`, 'Aún no hay requisitos plenamente evidenciados.')}
    <div class="an-h">Requisitos cumplidos parcialmente</div>${list(R.partial, r => `<li><b>${esc(r.label)}</b>${r.must ? ' <span class="badge b-warn">obligatorio</span>' : ''} <span class="muted">— ${esc(r.why)}</span></li>`, 'Ninguno.')}
    <div class="an-h">Requisitos que el CV no evidencia</div>${list(R.missing, r => `<li><b>${esc(r.label)}</b>${r.must ? ' <span class="badge b-bad">obligatorio</span>' : ''} <span class="muted">— ${esc(r.why)}</span></li>`, 'Ninguno: todo lo que pide la oferta aparece en tu CV.')}
    <div class="an-h">Áreas de mejora sugeridas</div>${list(R.improvements.slice(0, 10), i => `<li>${esc(i.t)}${i.go ? ` <button class="btn btn-sm" data-go="${esc(i.go)}">Ir al campo</button>` : ''}</li>`, 'Sin mejoras pendientes.')}
    <div class="note ${R.score >= 75 && !R.elimFail.length ? '' : 'warn'}" style="margin-top:14px"><i data-ic="${R.score >= 75 && !R.elimFail.length ? 'check' : 'alert'}"></i><span><b>Conclusión del filtro ATS:</b> ${esc(R.conclusion)}</span></div>
    <details style="margin-top:12px"><summary><b>Ver todos los requisitos (${R.reqs.length})</b></summary><div class="table-wrap"><table class="tbl"><thead><tr><th>Categoría</th><th>Requisito</th><th>Estado</th><th>Evidencia</th></tr></thead><tbody>${R.reqs.map(r => `<tr><td>${esc(r.cat)}</td><td>${esc(r.label)}${r.must ? ' ★' : ''}</td><td>${stIc[r.st]}</td><td class="muted">${r.ev ? esc(r.ev.where) + ': «' + esc(quote(r.ev.text, 70)) + '»' : esc(r.why)}</td></tr>`).join('')}</tbody></table></div></details>
    <p class="muted" style="font-size:12px;margin:12px 0 0">Simulación educativa de un sistema ATS. El puntaje no representa una probabilidad real de contratación ni una decisión definitiva de selección. ★ = requisito obligatorio. Este análisis no inventa experiencia: lo que no aparece en el CV se marca como no evidenciado.</p></div>
    <div class="m-f"><button class="btn" id="alCopy">Copiar informe</button><button class="btn" id="alDl">Descargar (.md)</button><button class="btn" id="alTest" title="Comprueba que el análisis es estable y coherente">Probar consistencia</button>${S.settings.llmKey ? '<button class="btn" id="alAi">Revisar con IA</button>' : ''}<div class="spacer"></div><button class="btn" id="alFix">Ir a las secciones a corregir</button><button class="btn" id="alEdit">Editar CV</button><button class="btn btn-primary" id="alAdapt">Adaptar CV a esta oferta</button></div>`, 'lg');
  hydrateIcons(box);
  $('#alCopy', box).onclick = async () => { try { await navigator.clipboard.writeText(alignMarkdown(R)); toast('Informe copiado', '', 'success'); } catch (e) { toast('No se pudo copiar', 'Usa «Descargar».', 'warn'); } };
  $('#alDl', box).onclick = () => download(`alineacion-${slug(o.company || 'oferta')}-${slug(o.title)}.md`, alignMarkdown(R), 'text/markdown');
  $('#alTest', box).onclick = () => { openAlignTest(); };
  const aiB = $('#alAi', box); if (aiB) aiB.onclick = async () => {
    if (!confirm('El texto de tu CV y los requisitos de la oferta se enviarán a la API de Anthropic con tu propia clave para hacer la revisión semántica. ¿Continuar?')) return;
    aiB.disabled = true; aiB.textContent = 'Analizando…'; const res = await llmAlign(R, cv, o);
    if (res.error) { aiB.disabled = false; aiB.textContent = 'Revisar con IA'; return toast('Revisión con IA', res.error, 'warn'); }
    ALAI[aiKey] = res.ovr; closeModal(); openAlignReport(cvId, offerId, true);
    const n = Object.keys(res.ovr).length; toast('Revisión con IA', n ? `${n} requisito(s) mejoraron con evidencia citada del CV.${res.rejected.length ? ' Descartadas ' + res.rejected.length + ' respuestas sin cita verificable.' : ''}` : (res.note || 'La IA no encontró evidencia adicional verificable.'), n ? 'success' : 'info');
  };
  box.querySelectorAll('[data-go]').forEach(b => b.onclick = () => alGoField(cv, b.dataset.go, o.id));
  $('#alFix', box).onclick = () => fixSections(cv.id, o.id);
  $('#alEdit', box).onclick = () => { closeModal(); openCvEditor(cv.id, false, o.id); };
  $('#alAdapt', box).onclick = () => { const src = cv.optimized && cv.parentId && getCv(cv.parentId) ? cv.parentId : cv.id; closeModal(); openOptimize(cv.optimized ? cv.id : src, o.id); };
}

/* Puntaje global de un CV: 50 % calidad propia (formato + redacción) y 50 % alineación media con tus ofertas activas */
function cvGlobal(cv) {
  const a = analyzeCv(cv), offs = S.offers.filter(o => !['rechazada', 'descartada'].includes(o.status));
  if (!offs.length) return { score: a.overall, quality: a.overall, align: null, n: 0 };
  const al = Math.round(sum(offs.map(o => matchOffer(o, cv).score)) / offs.length);
  return { score: Math.round((a.overall + al) / 2), quality: a.overall, align: al, n: offs.length };
}

/* Vocabulario que la oferta repite y el CV no usa (para dar instrucciones concretas) */
function vocabGap(offer, cv, n = 8) {
  const cvTok = new Set(tokenize(cvText(cv))), cvN = norm(cvText(cv)), kw = new Set((offer.keywords || []).map(k => norm(k.k)));
  const cnt = new Map(); tokenize((offer.title || '') + ' ' + (offer.text || '')).forEach(t => { if (t.length >= 5) cnt.set(t, (cnt.get(t) || 0) + 1); });
  const stem = t => t.replace(/(ciones|cion|mente|ando|iendo|ados|adas|ado|ada|es|s)$/, '');
  return [...cnt.entries()].filter(([t]) => !cvTok.has(t) && !cvN.includes(stem(t).slice(0, 6)) && !kw.has(t) && !/^(empresa|equipo|puesto|oferta|buscamos|requisitos|ofrecemos|beneficios|trabajo|persona|personas|company|candidate|looking|about|years|experiencia|conocimientos|hibrido|remoto|presencial|jornada|salario|modalidad|senior|junior)$/.test(t))
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length).slice(0, n).map(x => x[0]);
}
