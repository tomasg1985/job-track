/* ==========================================================================
   p12 · Autocorrección ATS: aplica solo arreglos seguros y lista lo que requiere tus datos
   ========================================================================== */
const EMOJI_G = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{FE0F}★☆●▪►◆■]/gu;
const COUNTRY_CODE = { argentina: '54', mexico: '52', chile: '56', colombia: '57', peru: '51', uruguay: '598', paraguay: '595', bolivia: '591', ecuador: '593', venezuela: '58', espana: '34', spain: '34', brasil: '55', brazil: '55', 'estados unidos': '1', usa: '1', eeuu: '1', 'costa rica': '506', panama: '507' };
const titleCase = s => s.toLowerCase().replace(/(^|\s)([a-záéíóúñü])/g, (m, a, b) => a + b.toUpperCase()).replace(/\s(De|Del|La|Las|Los|Y)\s/g, x => x.toLowerCase());
const cleanTxt = v => String(v ?? '').replace(EMOJI_G, '').replace(/[ \t]{2,}/g, ' ').replace(/^[\s•·\-*►▪]+(?=\S)/, '').trim();
function fixName(v) {
  let t = String(v || '').replace(EMOJI_G, '').trim(); if (!t) return v;
  const parts = t.split(/\s*[|·•\/–—]\s*|\s+-\s+/).filter(Boolean); if (parts.length > 1 && parts[0].trim().split(/\s+/).length >= 2) t = parts[0];
  t = t.replace(/\d+/g, '').replace(/[|@]/g, ' ').replace(/\s{2,}/g, ' ').trim();
  if (t === t.toUpperCase() || t === t.toLowerCase()) t = titleCase(t);
  return t;
}
const fixEmail = v => String(v || '').replace(/\s+/g, '').toLowerCase().replace(/^mailto:/, '');
function fixPhone(v, loc) {
  const raw = String(v || '').trim(); if (!raw || /^\+\d/.test(raw)) return raw;
  const country = norm(String(loc || '').split(',').pop() || '').trim(), cc = COUNTRY_CODE[country]; if (!cc) return raw;
  let d = raw.replace(/[^\d]/g, ''); if (!d) return raw;
  if (d.startsWith('00')) return '+' + d.slice(2);
  if (d.startsWith(cc) && d.length >= cc.length + 8) return '+' + d;
  return `+${cc} ${raw.replace(/^[\s(]*0+/, '').replace(/[^\d\s().-]/g, '').trim()}`;
}
const fixLink = v => String(v || '').trim().replace(/\s+/g, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
function weak2past(t) {
  for (const [re, rep] of WEAK_MAP) if (re.test(t)) {
    let verb = rep.trim(), rest = t.replace(re, '').trim(); const w1 = rest.split(/\s+/)[0] || '';
    if (/ing$/i.test(w1) && /^[A-Z]/.test(rep)) return t;
    const pv = /(ar|er|ir)$/i.test(w1) && w1.length > 4 ? inf2past(w1) : ''; if (pv) { verb = pv; rest = rest.slice(w1.length).trim(); }
    rest = rest.replace(/\sy\s([a-záéíóúñ]{5,}(?:ar|er|ir))\b/i, (m, w) => { const q = inf2past(w); return q ? ' y ' + q.toLowerCase() : m; });
    return cap1(verb) + (rest ? ' ' + rest : '');
  }
  return t;
}
function fixBullet(t) { let x = cleanTxt(t); x = weak2past(x); return x ? cap1(x) : x; }
function fixSkills(str) {
  const lines = String(str || '').split('\n').map(l => l.trim()).filter(Boolean), keep = [], loose = [];
  lines.forEach(l => {
    const m = l.match(/^([^:]{2,32}):\s*(.*)$/), cat = m ? cleanTxt(m[1]) : '', body = m ? m[2] : l;
    const items = body.split(/[,;·•|]/).map(x => cleanTxt(x).replace(/\(?\s*\d{1,3}\s*%\s*\)?/g, '').replace(/\(\s*(b[aá]sico|intermedio|avanzado|alto|medio|bajo|experto)\s*\)/gi, '').replace(/\s*[-–]\s*(b[aá]sico|intermedio|avanzado|alto|medio|bajo|experto)\s*$/i, '').replace(/\s{2,}/g, ' ').trim()).filter(Boolean);
    const seen = new Set(), uniq = items.filter(x => { const k = x.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
    if (!uniq.length) return;
    if (cat) keep.push(`${cat}: ${uniq.join(', ')}`); else loose.push(...uniq);
  });
  if (loose.length) { const ix = keep.findIndex(l => /^otras?:/i.test(l)); if (ix >= 0) keep[ix] += ', ' + loose.join(', '); else keep.push('Otras: ' + loose.join(', ')); }
  return keep.join('\n');
}
const sortDesc = arr => { if (!arr.length || arr.some(e => !yearsOf(e.dates || ''))) return arr; return arr.map((e, i) => [e, i]).sort((a, b) => { const x = yearsOf(a[0].dates), y = yearsOf(b[0].dates); return (y.b - x.b) || (y.a - x.a) || (a[1] - b[1]); }).map(p => p[0]); };

/* Devuelve { items, remaining, before, after } sin tocar el CV original */
function atsFixPlan(cv, offer) {
  const items = [], b = cv.basics || {};
  const addF = (group, path, label, after, why) => { const before = getP(cv, path); if (before == null || String(before) === String(after) || (!String(before).trim() && !String(after).trim())) return; items.push({ id: items.length, phase: 1, group, path, label, before: String(before), after: String(after), why: why || '', fn: c => setP(c, path, after) }); };
  // contacto
  addF('Contacto', 'basics.name', 'Nombre', fixName(b.name), 'Solo nombre y apellido, sin símbolos ni cargos.');
  addF('Contacto', 'basics.email', 'Email', fixEmail(b.email), 'Sin espacios y en minúsculas.');
  addF('Contacto', 'basics.phone', 'Teléfono', fixPhone(b.phone, b.location), 'Prefijo internacional deducido de tu país: revísalo.');
  ['linkedin', 'github', 'web'].forEach(k => addF('Contacto', 'basics.' + k, { linkedin: 'LinkedIn', github: 'GitHub', web: 'Portafolio' }[k], fixLink(b[k]), 'Dirección limpia, sin parámetros de seguimiento.'));
  // fechas
  [['experience', 'Experiencia'], ['leadership', 'Actividad'], ['education', 'Educación'], ['projects', 'Proyecto']].forEach(([l, lab]) => (cv[l] || []).forEach((e, i) => { const v = normDate(e.dates, cvLang(cv)); if (v && v !== (e.dates || '').trim() && yearsOf(e.dates || '')) addF('Fechas', `${l}.${i}.dates`, `${lab} ${i + 1}${e.org || e.school || e.name ? ' · ' + (e.org || e.school || e.name) : ''}`, v, 'Formato Mmm AAAA – Mmm AAAA o Presente.'); }));
  // redacción
  if (cv.summary) addF('Redacción', 'summary', 'Resumen', cleanTxt(cv.summary), 'Sin íconos ni símbolos decorativos.');
  [['experience', 'Experiencia'], ['leadership', 'Actividad'], ['projects', 'Proyecto']].forEach(([l, lab]) => (cv[l] || []).forEach((e, i) => (e.bullets || []).forEach((t, j) => { if (t && t.trim()) addF('Redacción', `${l}.${i}.bullets.${j}`, `${lab} ${i + 1} · viñeta ${j + 1}`, fixBullet(t), 'Verbo de acción en pasado, sin viñetas ni íconos duplicados.'); })));
  // habilidades
  if (cv.skills && cv.skills.technical) addF('Habilidades', 'skills.technical', 'Habilidades técnicas', fixSkills(cv.skills.technical), 'Sin porcentajes ni niveles, sin duplicados, una categoría por línea.');
  ['certs', 'languages', 'interests'].forEach(k => { const v = cv.skills && cv.skills[k]; if (v && EMOJI_G.test(v)) { EMOJI_G.lastIndex = 0; addF('Habilidades', 'skills.' + k, { certs: 'Certificaciones', languages: 'Idiomas', interests: 'Intereses' }[k], cleanTxt(v)); } EMOJI_G.lastIndex = 0; });
  // orden y formato (estructural)
  [['experience', 'Experiencia'], ['education', 'Educación'], ['leadership', 'Actividades']].forEach(([l, lab]) => { const cur = cv[l] || [], s = sortDesc(cur); if (cur.length > 1 && s.some((e, i) => e !== cur[i])) items.push({ id: items.length, phase: 2, group: 'Orden y formato', label: `${lab}: orden cronológico inverso`, before: 'Orden actual', after: 'Lo más reciente primero', why: 'El ATS espera lo más reciente arriba.', fn: c => { c[l] = sortDesc(c[l]); } }); });
  const m = cv.meta || {}; if (m.hasTables || m.multiColumn || m.noText || m.emoji) items.push({ id: items.length, phase: 2, group: 'Orden y formato', label: 'Formato de archivo: una columna, sin tablas, texto seleccionable', before: [m.hasTables && 'tablas', m.multiColumn && 'varias columnas', m.noText && 'sin texto', m.emoji && 'íconos'].filter(Boolean).join(', '), after: 'Se exporta desde JobTrack en formato Harvard', why: 'Al descargar el PDF desde JobTrack el archivo se genera de una columna, sin tablas y con texto real.', fn: c => { c.meta = { ...(c.meta || {}), hasTables: false, multiColumn: false, noText: false, emoji: false, ext: 'pdf' }; c.parsedPoorly = false; } });
  const apply = (c, ids) => { const sel = items.filter(x => !ids || ids.includes(x.id)); [1, 2].forEach(ph => sel.filter(x => x.phase === ph).forEach(x => x.fn(c))); return c; };
  const copy = apply(deep(cv));
  const rem = [], seen = new Set(), push = (sec, c, st) => { if (c.ok || seen.has(c.msg)) return; seen.add(c.msg); rem.push({ sec, msg: c.msg, fix: c.fix, go: c.go, act: c.act, sev: c.sev || 'fail', step: st }); };
  Object.values(sectionAudit(copy)).forEach(a => a.checks.forEach(c => push(a.label, c)));
  try { const sim = atsSimulate(copy, offer || null); sim.steps.forEach(s => s.d.forEach(c => push('Paso ' + s.id + ' · ' + s.title, c, s.id))); } catch (e) { }
  rem.sort((x, y) => (x.sev === 'fail' ? 0 : 1) - (y.sev === 'fail' ? 0 : 1));
  const secPass = c => Object.values(sectionAudit(c)).filter(a => a.checks.every(k => k.ok)).length, nSec = Object.keys(sectionAudit(cv)).length;
  return { items, remaining: rem, copy, scoreBefore: analyzeCv(cv).overall, scoreAfter: analyzeCv(copy).overall, secBefore: secPass(cv), secAfter: secPass(copy), nSec, apply };
}
const fxShort = (t, n = 150) => { const s = String(t ?? ''); return s.length > n ? s.slice(0, n) + '…' : s; };
function fixItemsHtml(plan, withBox) {
  const groups = {}; plan.items.forEach(x => (groups[x.group] = groups[x.group] || []).push(x));
  return Object.entries(groups).map(([g, arr]) => `<div class="fx-g"><div class="an-h" style="margin:0">${esc(g)} <span class="muted">· ${arr.length}</span></div>${arr.map(x => `<label class="fx-it">${withBox ? `<input type="checkbox" data-fx="${x.id}" checked>` : ''}<div><b>${esc(x.label)}</b><div class="fx-d"><del>${esc(fxShort(x.before))}</del><span>→</span><ins>${esc(fxShort(x.after))}</ins></div><small class="muted">${esc(x.why)}</small></div></label>`).join('')}</div>`).join('');
}
const remHtml = (plan, withGo) => plan.remaining.length ? plan.remaining.slice(0, 12).map((r, i) => `<div class="fx-rem"><span class="n">${i + 1}</span><div><b>${esc(r.msg)}</b> <span class="badge ${r.sev === 'fail' ? 'b-bad' : 'b-warn'}">${r.sev === 'fail' ? 'Bloquea' : 'Mejora'}</span><div class="muted" style="font-size:12.5px">${esc(r.fix)}</div><small class="muted">${esc(r.sec)}</small></div></div>`).join('') + (plan.remaining.length > 12 ? `<small class="muted">+ ${plan.remaining.length - 12} más</small>` : '') : '<div class="note"><i data-ic="check"></i><span>Con estas correcciones el CV pasa todos los controles de la simulación.</span></div>';

function openAutoFix(cvId, offerId) {
  const cv = getCv(cvId); if (!cv) return toast('Selecciona un CV', 'Elige un CV para corregir.', 'warn');
  const offer = offerId ? getOffer(offerId) : null, plan = atsFixPlan(cv, offer);
  const box = openModal(`${modalHead('Corregir automáticamente', `«${cv.name}»${offer ? ' · ' + offer.title : ''}`)}<div class="m-b">
    <div class="fx-sum"><div><small>Puntaje ATS global</small><b>${plan.scoreBefore} → ${plan.scoreAfter}</b></div><div><small>Secciones sin pendientes</small><b>${plan.secBefore} → ${plan.secAfter} de ${plan.nSec}</b></div><div><small>Correcciones seguras</small><b>${plan.items.length}</b></div><div><small>Requieren tus datos</small><b>${plan.remaining.length}</b></div></div>
    ${plan.items.length ? `<div class="an-h">Se aplicarán estas correcciones (desmarca las que no quieras)</div>${fixItemsHtml(plan, true)}` : '<div class="note"><i data-ic="info"></i><span>No hay correcciones automáticas seguras: lo que falta depende de tus datos.</span></div>'}
    <div class="an-h" style="margin-top:22px">Quedan por completar con tus datos reales</div><div class="muted" style="font-size:12.5px;margin-bottom:8px">JobTrack no inventa cifras, cargos ni idiomas: estos puntos los completas tú en el editor.</div>${remHtml(plan)}</div>
    <div class="m-f"><button class="btn" data-act="close-modal">Cancelar</button><div class="spacer"></div><button class="btn" id="fxApply">Aplicar a este CV</button><button class="btn btn-primary" id="fxNew">Guardar como nueva versión y simular</button></div>`, 'md');
  hydrateIcons(box);
  const ids = () => [...box.querySelectorAll('[data-fx]')].filter(i => i.checked).map(i => +i.dataset.fx);
  const done = (target, msg) => { touch(); closeModal(); renderCurrent(); if ($('#atsCv')) { renderAts(); $('#atsCv').value = target.id; runAtsSim(); } toast('Correcciones aplicadas', msg, 'success'); };
  $('#fxApply', box).onclick = () => { if (!plan.items.length) return closeModal(); plan.apply(cv, ids()); cv.updatedAt = Date.now(); done(cv, `${ids().length} cambio(s) en «${cv.name}». Revisa los pendientes en el editor.`); };
  $('#fxNew', box).onclick = () => { const n = plan.apply(deep(cv), ids()); n.id = uid(); n.name = cv.name.replace(/ \(ATS\)$/, '') + ' (ATS)'; n.createdAt = n.updatedAt = Date.now(); S.cvs.push(n); done(n, `Se creó «${n.name}» y se simuló de nuevo.`); };
}

/* ───────────── tecnologías respaldadas: qué habilidades no aparecen en logros y dónde encajan ───────────── */
const SKILL_THEMES = [
  [/redis|memcached|cach/i, /(rendimiento|latencia|tiempo de respuesta|velocidad|carga|cach|consulta)/i],
  [/docker|kubernetes|aws|azure|gcp|render|ci\/cd|github actions|jenkins|terraform|nginx|devops|vercel|heroku/i, /(desplieg|deploy|servidor|hosting|infraestructura|pipeline|release|entrega|contenedor|cloud|nube|publicaci)/i],
  [/jest|mocha|cypress|selenium|pytest|playwright|vitest|testing|qa\b/i, /(prueba|test|calidad|bug|error|cobertura|regresi|validaci)/i],
  [/postgres|mysql|sql|mongo|sequelize|prisma|orm|oracle|base de datos/i, /(base de datos|consulta|query|datos|reporte|esquema|modelo|tabla|migraci|persisten|registro)/i],
  [/node|express|nest|django|flask|spring|fastapi|laravel|rest|graphql|jwt|api|backend/i, /(api|endpoint|servicio|backend|servidor|autentic|integraci|rest|m[oó]dulo|sistema|pagos)/i],
  [/react|vue|angular|next|svelte|html|css|tailwind|frontend|javascript|typescript/i, /(interfaz|frontend|pantalla|p[aá]gina|web|componente|\bui\b|sitio|usuario|formulario|vista)/i],
  [/figma|sketch|xd\b|photoshop|illustrator|adobe|canva|wireframe|prototip|ux|ui\b/i, /(dise[ñn]|prototip|interfaz|wireframe|usabilidad|marca|pieza|\bux\b|\bui\b|flujo|gr[aá]fic)/i],
  [/git|github|gitlab|jira|scrum|agile|trello|kanban|slack/i, /(equipo|colabor|versiona|c[oó]digo|revisi[oó]n|sprint|tarea|proyecto|coordin|planific)/i],
  [/python|power ?bi|excel|tableau|pandas|looker|analytics/i, /(dato|reporte|dashboard|an[aá]lisis|indicador|automatiz|planilla|m[eé]trica)/i],
  [/postman|swagger|insomnia|openapi/i, /(api|endpoint|documentaci|prueba|integraci)/i]
];
function skillList(technical) {
  const out = [], seen = new Set();
  String(technical || '').split('\n').forEach(l => { const m = l.match(/^([^:]{2,32}):\s*(.*)$/), body = m ? m[2] : l; body.split(/[,;·|]/).map(x => x.trim()).filter(x => x.length >= 2).forEach(x => { const k = norm(x); if (!seen.has(k)) { seen.add(k); out.push(x); } }); });
  return out;
}
function skillBacking(cv) {
  const skills = skillList(cv.skills && cv.skills.technical), bl = [];
  [['experience', 'Experiencia'], ['leadership', 'Actividad'], ['projects', 'Proyecto']].forEach(([l, lab]) => (cv[l] || []).forEach((e, i) => (e.bullets || []).forEach((t, j) => { if (t && t.trim()) bl.push({ list: l, i, j, t, nt: norm(t), label: `${lab} ${i + 1}${e.org || e.name ? ' (' + (e.org || e.name) + ')' : ''} · viñeta ${j + 1}`, kws: new Set((extractKeywords(t, '').keywords || []).map(k => k.k)), grps: new Set((extractKeywords(t, '').keywords || []).map(k => k.grp)) }); })));
  const rx = s => new RegExp('(^|[^a-z0-9+#.])' + escRe(norm(s)) + '($|[^a-z0-9+#])');
  const unbacked = [], backed = [], load = new Map();
  skills.forEach(s => {
    const r = rx(s), kk = (extractKeywords(s, '').keywords || [])[0];
    const hit = bl.some(b => r.test(b.nt) || (kk && b.kws.has(kk.k)));
    if (hit) { backed.push(s); return; }
    let best = null, bs = 0;
    bl.forEach((b, ix) => { let sc = 0; SKILL_THEMES.forEach(([sr, br]) => { if (sr.test(s) && br.test(b.nt)) sc += 3; }); if (kk && b.grps.has(kk.grp)) sc += 2; if (sc) { sc += b.t.split(/\s+/).length >= 8 ? 1 : 0; sc -= (load.get(ix) || 0) * 2; sc -= b.list === 'experience' ? 0 : 0.5; sc -= b.i * 0.2; } if (sc > bs) { bs = sc; best = ix; } });
    if (best !== null) { load.set(best, (load.get(best) || 0) + 1); const b = bl[best]; unbacked.push({ s, best: { list: b.list, i: b.i, j: b.j, label: b.label, path: `${b.list}.${b.i}.bullets.${b.j}` } }); } else unbacked.push({ s, best: null });
  });
  return { total: skills.length, backed, unbacked, ratio: skills.length ? backed.length / skills.length : 1 };
}
const sugText = SB => { const w = SB.unbacked.filter(u => u.best).slice(0, 3).map(u => `${u.s} → ${u.best.label}`), n = SB.unbacked.filter(u => !u.best).map(u => u.s).slice(0, 4); return (w.length ? `Sin respaldo: ${w.join('; ')}. Añade la herramienta solo si la usaste en ese logro (botón 💡 bajo la viñeta).` : '') + (n.length ? ` Sin dónde encajar: ${n.join(', ')} → respáldalas en un proyecto o curso, o quítalas si no puedes defenderlas.` : '') || 'Menciona en las viñetas las herramientas que listas en Habilidades.'; };
