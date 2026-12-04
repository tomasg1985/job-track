/* ==========================================================================
   p19 · Lo que el ATS leyó (comparación) + preguntas eliminatorias del formulario
   ========================================================================== */

/* ---- 4. Comparar lo que el ATS leyó con lo que enviaste ---- */
const PC_HINT = {
  name: 'El ATS no leyó tu nombre. Escríbelo como texto normal en la primera línea del cuerpo (no en el encabezado/pie del documento ni dentro de una imagen).',
  email: 'No apareció tu email. Ponlo como texto simple en el encabezado del cuerpo, sin iconos pegados ni dentro de una caja.',
  phone: 'No apareció tu teléfono (o salió cortado). Escríbelo completo con código de país, en una sola línea y sin imágenes.',
  place: 'La ubicación no se leyó. Usa «Ciudad, País» en texto simple.',
  link: 'Un enlace no se leyó. Pon la URL completa visible (no solo un texto con hipervínculo).',
  role: 'El puesto o la empresa no aparecen. Ponlos en una línea propia («Empresa · Puesto») con las fechas en la misma línea, evitando columnas y tablas.',
  dates: 'Las fechas se leyeron mal o incompletas. Usa «MM/AAAA – MM/AAAA» o «Mes AAAA – Presente» y el mismo formato en todo el CV.',
  edu: 'La formación no se leyó bien. Escribe institución, título y años en líneas simples, con el título completo.',
  skills: 'Habilidades que no se leyeron. Lístalas como texto simple separado por comas, sin iconos, barras de nivel ni gráficos.',
  bullets: 'Viñetas que no se leyeron completas. Usa viñetas simples (• o -) sin columnas ni símbolos raros, y una idea por viñeta.'
};
function parseCompare(cv, pasted) {
  const P = norm(pasted), Pc = P.replace(/[^a-z0-9]+/g, ' '), Pt = new Set(Pc.split(' ').filter(Boolean)), digits = String(pasted).replace(/\D/g, '');
  const items = [];
  const tokHit = v => { const nv = norm(v).replace(/[^a-z0-9]+/g, ' ').trim(); if (!nv) return null; if (Pc.includes(nv)) return 1; const tk = nv.split(' ').filter(t => t.length > 2); if (!tk.length) return null; return tk.filter(t => Pt.has(t)).length / tk.length; };
  const stOf = r => r == null ? null : r >= 0.99 ? 'C' : r >= 0.5 ? 'P' : 'N';
  const add = (grp, label, val, hintKey, st, w = 1) => { if (st) items.push({ grp, label, val: String(val), st, hint: PC_HINT[hintKey], w }); };
  const b = cv.basics || {};
  if (b.name) add('Contacto', 'Nombre', b.name, 'name', stOf(tokHit(b.name)), 2);
  if (b.email) add('Contacto', 'Email', b.email, 'email', P.includes(norm(b.email)) ? 'C' : 'N', 2);
  if (b.phone) { const d = String(b.phone).replace(/\D/g, ''); if (d.length >= 7) add('Contacto', 'Teléfono', b.phone, 'phone', digits.includes(d.slice(-8)) ? 'C' : digits.includes(d.slice(-5)) ? 'P' : 'N', 2); }
  if (b.location) add('Contacto', 'Ubicación', b.location, 'place', stOf(tokHit(b.location)));
  cvLinks(cv).forEach(l => { const core = norm(l.url).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''); add('Contacto', 'Enlace ' + l.kind, l.url, 'link', P.includes(core) ? 'C' : (tokHit(core.split('/').pop() || core) >= 0.99 ? 'P' : 'N')); });
  const yrs = d => { const ys = String(d || '').match(/(?:19|20)\d{2}/g) || []; if (!ys.length) return null; const f = ys.filter(y => P.includes(y)).length; return f === ys.length ? 'C' : f ? 'P' : 'N'; };
  let bulT = 0, bulR = 0; const bulMiss = [];
  [['experience', 'Experiencia'], ['projects', 'Proyectos'], ['leadership', 'Liderazgo']].forEach(([l, lab]) => (cv[l] || []).forEach(e => {
    const nm = [e.role || e.name, e.org].filter(Boolean).join(' · ');
    if (e.role || e.name) add(lab, `${nm}: puesto`, e.role || e.name, 'role', stOf(tokHit(e.role || e.name)), 2);
    if (e.org) add(lab, `${nm}: empresa`, e.org, 'role', stOf(tokHit(e.org)), 2);
    if (e.dates) add(lab, `${nm}: fechas`, e.dates, 'dates', yrs(e.dates), 2);
    (e.bullets || []).filter(x => String(x).trim()).forEach(x => { const tk = norm(x).replace(/[^a-z0-9]+/g, ' ').split(' ').filter(t => t.length > 3); if (!tk.length) return; bulT++; const r = tk.filter(t => Pt.has(t)).length / tk.length; if (r >= 0.7) bulR++; else bulMiss.push(x); });
  }));
  (cv.education || []).forEach(e => { if (e.school) add('Educación', `${e.school}: institución`, e.school, 'edu', stOf(tokHit(e.school)), 1.5); if (e.degree) add('Educación', `${e.school || ''}: título`, e.degree, 'edu', stOf(tokHit(e.degree)), 1.5); if (e.dates) add('Educación', `${e.school || ''}: fechas`, e.dates, 'dates', yrs(e.dates)); });
  const terms = [...new Set(String((cv.skills && cv.skills.technical) || '').split(/\n/).flatMap(l => l.replace(/^[^:]{2,32}:/, '').split(/[,;]/)).map(x => x.trim()).filter(x => x.length > 1))];
  if (terms.length) { const miss = terms.filter(t => !(tokHit(t) >= 0.99)); const f = terms.length - miss.length; add('Habilidades', `Habilidades leídas: ${f}/${terms.length}`, miss.length ? 'No aparecen: ' + miss.slice(0, 12).join(', ') : 'Todas', 'skills', miss.length === 0 ? 'C' : f / terms.length >= 0.6 ? 'P' : 'N', 2); }
  if (bulT) add('Viñetas', `Viñetas leídas: ${bulR}/${bulT}`, bulMiss.length ? 'Ejemplo no leído: «' + quote(bulMiss[0], 70) + '»' : 'Todas', 'bullets', bulR === bulT ? 'C' : bulR / bulT >= 0.6 ? 'P' : 'N', 2);
  const tw = sum(items.map(i => i.w)) || 1, pct = Math.round(100 * sum(items.map(i => i.w * AL_VAL[i.st])) / tw);
  return { items, pct, miss: items.filter(i => i.st !== 'C') };
}
function openParseCompare(cvId, offerId) {
  const o = offerId ? getOffer(offerId) : null, cvs = o ? cvsForOffer(o) : S.cvs; if (!cvs.length) return toast('Sin CVs', 'Sube un CV primero.', 'warn');
  const pre = (o && cvForOffer(o)) || (cvId && getCv(cvId)) || cvs[0];
  const box = openModal(`${modalHead('Comparar con lo que leyó el ATS', 'Verifica si el sistema de la empresa entendió tu CV')}<div class="m-b form">
    <div class="note"><i data-ic="info"></i><span>Al subir tu CV a muchos ATS (Greenhouse, Lever, Workable, Ashby…) aparecen tus datos autocompletados. <b>Copia ahí lo que leyó</b> (nombre, contacto, puestos, fechas, educación, habilidades) y pégalo abajo: comparo lo que leyó con lo que tu CV dice. Es la única forma de ver el parseo real, no una simulación.</span></div>
    <label>CV que subiste<select id="pcCv">${cvs.map(c => `<option value="${c.id}" ${c.id === pre.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
    <label>Lo que leyó el ATS<textarea id="pcText" rows="9" placeholder="Pega aquí el perfil autocompletado o el texto extraído del CV…"></textarea></label><div id="pcOut"></div></div>
    <div class="m-f"><button class="btn" data-act="close-modal">Cerrar</button><div class="spacer"></div><button class="btn btn-primary" id="pcRun">Comparar</button></div>`, 'lg');
  let res = null;
  $('#pcRun', box).onclick = () => {
    const t = $('#pcText', box).value.trim(); if (t.length < 30) return toast('Pega el texto que leyó el ATS', '', 'warn');
    const cv = getCv($('#pcCv', box).value); res = parseCompare(cv, t);
    const ic = { C: '<span class="badge b-ok">Leído</span>', P: '<span class="badge b-warn">Incompleto</span>', N: '<span class="badge b-bad">No leído</span>' };
    const hints = [...new Set(res.miss.map(m => m.hint).filter(Boolean))];
    const grp = {}; res.items.forEach(i => (grp[i.grp] = grp[i.grp] || []).push(i));
    $('#pcOut', box).innerHTML = `<div class="al-top" style="margin-top:12px"><div>${ringSvg({ pct: res.pct / 100, color: bandColor(res.pct), center: res.pct, sub: 'lectura', size: 110, stroke: 11, fs: 28 })}</div><div class="al-meta"><b>${res.pct >= 90 ? 'El ATS entendió casi todo tu CV.' : res.pct >= 70 ? 'El ATS leyó la mayor parte, con fallas.' : 'El ATS perdió partes importantes de tu CV.'}</b><div class="muted" style="font-size:12.5px">${res.miss.length} elemento(s) no se leyeron bien de ${res.items.length}.</div></div></div>
      ${hints.length ? `<div class="an-h">Qué corregir</div><ul class="al-ul">${hints.map(h => `<li>${esc(h)}</li>`).join('')}</ul>` : '<div class="note"><i data-ic="check"></i><span>No hay nada que corregir en el formato.</span></div>'}
      <details style="margin-top:10px"${res.miss.length ? ' open' : ''}><summary><b>Detalle elemento por elemento</b></summary>${Object.entries(grp).map(([g, its]) => `<div class="an-h">${esc(g)}</div><ul class="al-ul">${its.map(i => `<li>${ic[i.st]} <b>${esc(i.label)}</b> <span class="muted">— ${esc(quote(i.val, 90))}</span></li>`).join('')}</ul>`).join('')}</details>
      ${o ? '<div style="margin-top:12px"><button class="btn btn-sm" id="pcSave">Guardar resultado en la oferta</button></div>' : ''}`;
    hydrateIcons($('#pcOut', box));
    const sv = $('#pcSave', box); if (sv) sv.onclick = () => { o.parseCheck = { at: Date.now(), pct: res.pct, missing: res.miss.map(m => m.label).slice(0, 20), cvId: cv.id }; touch(); toast('Guardado', `Lectura del ATS: ${res.pct} %.`, 'success'); };
  };
}

/* ---- 5. Preguntas eliminatorias del formulario ---- */
function kqList(o, cv) {
  const t = norm((o.text || '') + ' ' + (o.title || '')), L = [], add = (id, q, hard, auto, help) => L.push({ id, q, hard, auto: auto || null, help: help || '' });
  let R = null; try { R = cv ? alignReport(o, cv) : null; } catch (e) { }
  if (R) {
    R.reqs.filter(r => r.kind === 'years').forEach(r => add('years', `¿Tienes ${r.years} o más años de experiencia?`, true, { st: r.st, why: r.why }, 'Responde con lo que refleja tu CV; en muchos formularios este campo filtra solo.'));
    R.reqs.filter(r => r.kind === 'kw' && r.kw && r.kw.cat === 'lang').forEach(r => add('lang:' + r.label, `Nivel de idioma: ${r.label}`, !!r.reqLvl, { st: r.st, why: r.why }, 'Declara tu nivel real; te lo pueden verificar en la entrevista.'));
    R.reqs.filter(r => r.kind === 'edu').forEach(r => add('edu', `Formación requerida: ${r.label}`, !!r.must, { st: r.st, why: r.why }));
  }
  if (/(autorizacion de trabajo|work authori|permiso de trabajo|\bvisa\b|authorized to work|legally (authorized|eligible)|ciudadania|residencia legal|right to work|sponsor)/.test(t)) add('auth', '¿Tienes permiso para trabajar en el país de la empresa (o contratan por contractor/remoto internacional)?', true, null, 'Es un descarte duro en casi todos los ATS: confirma antes de postular.');
  if (o.modality && o.modality !== 'Remoto') add('modality', `¿Aceptas la modalidad ${o.modality.toLowerCase()}${o.location ? ' en ' + o.location : ''}?`, o.modality === 'Presencial', null, 'Si vives lejos, el filtro por ubicación suele ser automático.');
  if (o.modality === 'Remoto' && /(timezone|time zone|zona horaria|husos|overlap|horario (de|en)|\bpst\b|\best\b|\bcet\b|gmt)/.test(t)) add('tz', '¿Puedes trabajar en el huso horario / horario que piden?', true, null, 'Mira el horario exacto en la descripción.');
  if (/(certificaci|certified|certificado|licencia)/.test(t)) add('cert', '¿Tienes la certificación o licencia mencionada?', /(requerid|excluyente|indispensable|required|must)/.test(t), null);
  if (/(salario|salary|pretension|compensation|expectativas salariales|rango salarial)/.test(t)) add('salary', '¿Tu pretensión salarial entra en el rango de la oferta?', false, null, 'Responder muy por encima del rango puede descartarte; muy por debajo, te resta valor.');
  if (/(disponibilidad|inmediata|full.?time|tiempo completo|part.?time|medio tiempo|turno|jornada|on.?call|guardias)/.test(t)) add('avail', '¿Tienes la disponibilidad / jornada que piden?', false, null);
  return L;
}
const kqEff = (o, q) => { const a = (o.kqa || {})[q.id]; if (a && a.a) return { a: a.a, src: 'tú', note: a.note || '' }; if (q.auto) return { a: q.auto.st === 'C' ? 'si' : q.auto.st === 'P' ? 'parcial' : 'no', src: 'CV', note: '' }; return { a: '', src: '', note: '' }; };
function kqSummary(o, cv) {
  const L = kqList(o, cv), eff = L.map(q => ({ q, e: kqEff(o, q) }));
  return { total: L.length, hardNo: eff.filter(x => x.q.hard && x.e.a === 'no').map(x => x.q), unanswered: eff.filter(x => !x.e.a).length, soft: eff.filter(x => !x.q.hard && x.e.a === 'no').length };
}
function openKnockouts(offerId) {
  const o = getOffer(offerId); if (!o) return; const cv = cvForOffer(o), L = kqList(o, cv);
  if (!L.length) return toast('Sin preguntas detectadas', 'La oferta no menciona requisitos que suelan filtrarse en el formulario.', 'info');
  const A = deep(o.kqa || {});
  const row = q => { const e = (A[q.id] && A[q.id].a) || ''; const auto = q.auto ? (q.auto.st === 'C' ? 'si' : q.auto.st === 'P' ? 'parcial' : 'no') : ''; return `<div class="cv-match" style="flex-direction:column;align-items:stretch;gap:6px;margin-top:10px" data-q="${esc(q.id)}"><div style="display:flex;gap:8px;align-items:flex-start"><b style="flex:1">${esc(q.q)}${q.hard ? ' <span class="badge b-bad">eliminatoria</span>' : ''}</b><select data-kq="a"><option value="">${q.auto ? 'Según tu CV: ' + ({ si: 'cumples', parcial: 'parcial', no: 'no cumples' })[auto] : 'Sin responder'}</option><option value="si" ${e === 'si' ? 'selected' : ''}>Sí cumplo</option><option value="parcial" ${e === 'parcial' ? 'selected' : ''}>Parcialmente</option><option value="no" ${e === 'no' ? 'selected' : ''}>No cumplo</option></select></div>${q.auto ? `<small class="muted">Tu CV: ${esc(q.auto.why)}</small>` : ''}${q.help ? `<small class="muted">${esc(q.help)}</small>` : ''}</div>`; };
  const box = openModal(`${modalHead('Preguntas eliminatorias del formulario', `${o.title} · ${o.company || ''}`)}<div class="m-b">
    <div class="note"><i data-ic="alert"></i><span>Muchas veces el filtro real no es el CV sino el formulario: una respuesta «No» a una pregunta eliminatoria descarta la postulación sin que nadie la lea. Revisa estas antes de enviar y responde con la verdad.</span></div>
    <div id="kqList">${L.map(row).join('')}</div><div id="kqSum" style="margin-top:12px"></div></div>
    <div class="m-f"><button class="btn" data-act="close-modal">Cerrar</button><div class="spacer"></div><button class="btn btn-primary" id="kqSave">Guardar</button></div>`, 'lg');
  const sum_ = () => { box.querySelectorAll('[data-q]').forEach(d => { const id = d.dataset.q, v = $('[data-kq="a"]', d).value; A[id] = { a: v }; }); const tmp = { ...o, kqa: A }, s = kqSummary(tmp, cv); $('#kqSum', box).innerHTML = s.hardNo.length ? `<div class="note warn"><i data-ic="alert"></i><span><b>Riesgo de descarte automático:</b> ${s.hardNo.map(q => esc(q.q)).join(' · ')}. Si de verdad no cumples, esta oferta probablemente no valga la pena; busca otra.</span></div>` : `<div class="note"><i data-ic="check"></i><span>Ninguna pregunta eliminatoria te deja fuera${s.unanswered ? ` (${s.unanswered} sin responder)` : ''}.</span></div>`; hydrateIcons($('#kqSum', box)); };
  box.addEventListener('change', sum_); sum_();
  $('#kqSave', box).onclick = () => { sum_(); o.kqa = A; touch(); closeModal(); renderCurrent(); toast('Preguntas guardadas', o.title, 'success'); };
}
