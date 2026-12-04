/* ==========================================================================
   p18 · Laboratorio de resultados + clasificador de respuestas
   - Cruza qué enviaste (alineación, frescura, nivel, idioma, CV) con lo que pasó
   - Clasifica mensajes de rechazo: plantilla/personalizado, motivo, revisión humana/automática
   ========================================================================== */
const LAB_POS = ['entrevista', 'oferta'];

/* Foto de lo que enviaste, tomada al postular (para no depender de cambios posteriores del CV) */
function snapApply(o) {
  if (!o || o.snap) return;
  const cv = ownCv(o) || (o.cvId && getCv(o.cvId)); if (!cv) return;
  let sc = null; try { sc = matchOffer(o, cv).score; } catch (e) { }
  const fj = typeof juniorFit === 'function' ? juniorFit(o, cv) : null, at = o.appliedAt || Date.now(), ol = offerLang(o), par = cv.parentId && getCv(cv.parentId);
  o.snap = { score: sc, cvId: cv.id, cvName: (par || cv).name, fresh: o.postedAt ? (at - o.postedAt) / HOUR : null, level: fj ? fj.level : 'ok', langMatch: ol ? cvLang(cv) === ol : null, portal: o.portal || 'Otro', ats: (detectAts(o.url) || {}).name || null, at };
}
function markStatus(o) {
  if (!o) return;
  if (APPLIED.includes(o.status)) snapApply(o);
  if (RESPONDED.includes(o.status) && !o.respondedAt) o.respondedAt = Date.now();
}

/* ---- Clasificador de mensajes de respuesta ---- */
const RJ_REASONS = [
  ['Nivel / experiencia', /(senior|\bnivel\b|\blevel\b|seniority|more experienc|mas experiencia|anos de experiencia|years of experience|experience level)/],
  ['Portafolio / estilo', /(portfolio|portafolio|work samples|muestras de trabajo|\bstyle\b|\bestilo\b|design direction)/],
  ['Perfil / habilidades', /(skills? (gap|set|required|match)|lack of|falta de|required skills|habilidades (requeridas|necesarias)|\bbackground\b|qualifications|calificaciones|requisitos (tecnicos|del puesto)|technical requirements|\bstack\b)/],
  ['Otros candidatos más alineados', /(other candidates|otros candidatos|more closely|mas alineados|better match|mejor encaje|continuar con otros|move forward with)/],
  ['Puesto cerrado / en pausa', /(position (has been )?(filled|closed|cancel)|vacante (cubierta|cerrada)|on hold|puesto (cubierto|cancelado)|ya cubrimos|no longer (hiring|available)|ya no esta disponible)/],
  ['Ubicación / permiso de trabajo', /(location|ubicacion|\bvisa\b|work authori|autorizacion|relocat|residen|time ?zone|zona horaria)/],
  ['Idioma', /(\blanguage\b|\bidioma\b|english level|nivel de ingles)/],
  ['Salario', /(salary|salario|compensation|remuneracion|expectativas salariales)/]
];
const RJ_GENERIC = /(thank you for (your )?(interest|applying|time)|gracias por (tu |su )?(interes|postular|postulacion|tiempo)|other candidates|otros candidatos|best of luck|mucho exito|we wish you|te deseamos|le deseamos|keep your (resume|cv)|future (opportunit|roles)|futuras (oportunidades|vacantes)|encourage you to (re)?apply|animamos a|we regret|lamentamos|have decided to|hemos decidido|decidimos|the [a-z ]{2,30} team|el equipo de|dear candidate|estimad[oa] candidat|warm regards|saludos cordiales|keep honing|best regards)/g;
const RJ_SUGG = {
  'Nivel / experiencia': 'El rechazo fue por nivel. Prioriza ofertas de tu nivel (el sistema marca «Ideal para tu nivel») y refuerza con proyectos reales lo que te falta en años.',
  'Portafolio / estilo': 'Lo que pesó fue el portafolio, no el filtro del CV. Muestra 2–3 casos completos: problema, tu rol concreto, proceso y resultado, y apunta al nivel que pide el puesto.',
  'Perfil / habilidades': 'Revisa en el informe de alineación qué requisitos obligatorios quedaron sin evidencia y respáldalos con logros (solo lo que de verdad usaste).',
  'Otros candidatos más alineados': 'Hubo candidatos con mejor encaje. Postula antes (ventana de 96 h) y sube la alineación con el informe antes de enviar.',
  'Puesto cerrado / en pausa': 'No fue por ti. Postula pronto a las ofertas nuevas: las primeras postulaciones se revisan primero.',
  'Ubicación / permiso de trabajo': 'Filtra por ubicación y permiso de trabajo antes de postular; es un descarte duro en muchos ATS.',
  'Idioma': 'Revisa el nivel de idioma que piden y decláralo con honestidad en Idiomas.',
  'Salario': 'Alinea la pretensión salarial con el rango de la oferta antes de postular.'
};
function classifyReply(text, delayDays) {
  const n = norm(text || ''), gen = (n.match(RJ_GENERIC) || []).length;
  const reasons = RJ_REASONS.filter(([, re]) => re.test(n)).map(r => r[0]);
  const concrete = reasons.some(r => ['Nivel / experiencia', 'Portafolio / estilo', 'Perfil / habilidades'].includes(r));
  const reviewed = /(after reviewing|having reviewed|reviewed your|revisamos|tras revisar|despues de revisar|luego de revisar|reviewing your (work|portfolio))/.test(n);
  const tone = gen >= 3 ? (concrete ? 'Plantilla con motivo concreto' : 'Plantilla') : gen === 2 ? (concrete ? 'Plantilla con motivo concreto' : 'Plantilla probable') : 'Personalizado';
  let human = 0, auto = 0;
  if (delayDays != null) { if (delayDays >= 2) human++; if (delayDays >= 3) human++; if (delayDays < 0.5) auto += 2; else if (delayDays < 1) auto++; }
  if (concrete) human++; if (reviewed) human++; if (tone === 'Personalizado') human++;
  if (tone.startsWith('Plantilla') && !concrete && !reviewed) auto++;
  const verdict = human >= 3 ? 'Revisión humana probable' : (auto >= 2 && human <= 1) ? 'Filtro automático probable' : 'No concluyente';
  return { tone, reasons, verdict, delayDays: delayDays == null ? null : Math.round(delayDays * 10) / 10, sugg: reasons.map(r => RJ_SUGG[r]).filter(Boolean), kind: /(entrevista|interview|siguiente etapa|next step|schedule a call|agendar)/.test(n) && !/(unfortunately|lamentamos|no continuar|not (be )?moving forward|decided to move forward with other)/.test(n) ? 'positivo' : 'rechazo' };
}

function openReplyClassifier(offerId) {
  const cand = S.offers.filter(o => APPLIED.includes(o.status)).sort((a, b) => (b.appliedAt || 0) - (a.appliedAt || 0));
  if (!cand.length) return toast('Sin postulaciones', 'Registra primero una postulación enviada para clasificar su respuesta.', 'warn');
  const sel = offerId && cand.find(o => o.id === offerId) ? offerId : cand[0].id, today = new Date().toISOString().slice(0, 10);
  const box = openModal(`${modalHead('Clasificar una respuesta', 'Pega el mensaje que recibiste y lo analizo')}<div class="m-b form">
    <label>Postulación<select id="rcOffer">${cand.map(o => `<option value="${o.id}" ${o.id === sel ? 'selected' : ''}>${esc(o.title)} — ${esc(o.company || '')}${o.appliedAt ? ' · enviada ' + new Date(o.appliedAt).toLocaleDateString('es') : ''}</option>`).join('')}</select></label>
    <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px"><label>Fecha de envío<input type="date" id="rcSent"></label><label>Fecha en que respondieron<input type="date" id="rcGot" value="${today}"></label></div>
    <label>Mensaje<textarea id="rcText" rows="9" placeholder="Pega aquí el correo completo…"></textarea></label>
    <div id="rcOut"></div></div>
    <div class="m-f"><button class="btn" data-act="close-modal">Cerrar</button><div class="spacer"></div><button class="btn" id="rcRun">Analizar</button><button class="btn btn-primary" id="rcSave" disabled>Guardar en la oferta</button></div>`, 'md');
  const setSent = () => { const o = getOffer($('#rcOffer', box).value); $('#rcSent', box).value = o && o.appliedAt ? new Date(o.appliedAt).toISOString().slice(0, 10) : ''; };
  setSent(); $('#rcOffer', box).onchange = setSent;
  let last = null;
  $('#rcRun', box).onclick = () => {
    const t = $('#rcText', box).value.trim(); if (t.length < 20) return toast('Pega el mensaje completo', '', 'warn');
    const s = $('#rcSent', box).value, g = $('#rcGot', box).value, d = s && g ? (new Date(g) - new Date(s)) / DAY : null;
    last = classifyReply(t, d); last.text = t; last.at = g ? new Date(g + 'T12:00:00').getTime() : Date.now();
    $('#rcOut', box).innerHTML = `<div class="an-h">Resultado</div><div class="chips"><span class="badge ${last.kind === 'positivo' ? 'b-ok' : 'b-bad'}">${last.kind === 'positivo' ? 'Avanzas' : 'Rechazo'}</span><span class="badge b-info">${esc(last.tone)}</span><span class="badge ${last.verdict.startsWith('Revisión') ? 'b-prim' : last.verdict.startsWith('Filtro') ? 'b-warn' : 'b-mute'}">${esc(last.verdict)}</span>${last.delayDays != null ? `<span class="badge b-mute">${last.delayDays} día(s) de espera</span>` : ''}</div>
      <p style="margin:8px 0 4px"><b>Motivos detectados:</b> ${last.reasons.length ? last.reasons.map(esc).join(' · ') : 'el mensaje no da un motivo concreto'}</p>
      ${last.sugg.length ? `<ul class="al-ul">${last.sugg.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      <small class="muted">Es una estimación por palabras y tiempos, no una certeza: un mensaje de plantilla puede venir de una persona que marcó «rechazar».</small>`;
    $('#rcSave', box).disabled = false;
  };
  $('#rcSave', box).onclick = () => {
    if (!last) return; const o = getOffer($('#rcOffer', box).value); if (!o) return;
    o.reply = { text: last.text, at: last.at, tone: last.tone, reasons: last.reasons, verdict: last.verdict, delayDays: last.delayDays, kind: last.kind };
    o.respondedAt = last.at; if (!RESPONDED.includes(o.status)) o.status = last.kind === 'positivo' ? 'entrevista' : 'rechazada';
    if (!o.lesson && last.reasons.length) { o.lesson = last.reasons.join(' · '); o.notes = (o.notes ? o.notes + '\n' : '') + 'Respuesta clasificada: ' + last.tone + ' · ' + last.verdict + ' · ' + last.reasons.join(', '); }
    markStatus(o); touch(); closeModal(); renderCurrent(); toast('Respuesta guardada', `${o.title}: ${last.verdict}`, 'success');
  };
}

/* ---- Laboratorio ---- */
function labRows() {
  return S.offers.filter(o => APPLIED.includes(o.status)).map(o => {
    let sn = o.snap; if (!sn) { const t = { ...o }; t.snap = null; try { snapApply(t); sn = t.snap; } catch (e) { } }
    return { o, sn: sn || {}, resp: RESPONDED.includes(o.status), pos: LAB_POS.includes(o.status) };
  });
}
function labGroups(rows, keyFn, order) {
  const m = new Map(); rows.forEach(r => { const k = keyFn(r); if (k == null) return; const g = m.get(k) || { k, n: 0, resp: 0, pos: 0 }; g.n++; if (r.resp) g.resp++; if (r.pos) g.pos++; m.set(k, g); });
  const arr = [...m.values()]; if (order) arr.sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k)); else arr.sort((a, b) => b.n - a.n);
  return arr;
}
const pctOf = (a, b) => b ? Math.round(100 * a / b) : 0;
function labAnalysis() {
  const rows = labRows(), N = rows.length, resp = rows.filter(r => r.resp).length, pos = rows.filter(r => r.pos).length;
  const bandS = r => r.sn.score == null ? null : r.sn.score >= 75 ? 'Alineación alta (≥ 75)' : r.sn.score >= 50 ? 'Alineación media (50–74)' : 'Alineación baja (< 50)';
  const freshS = r => r.sn.fresh == null ? 'Fecha de publicación N/D' : r.sn.fresh <= 24 ? 'Primeras 24 h' : r.sn.fresh <= WINDOW_H ? 'Entre 24 y 96 h' : 'Pasadas las 96 h';
  const lvlS = r => r.sn.level === 'bad' ? 'Nivel por encima del tuyo' : r.sn.level === 'warn' ? 'Nivel justo' : 'Nivel adecuado';
  const langS = r => r.sn.langMatch == null ? null : r.sn.langMatch ? 'CV en el idioma de la oferta' : 'CV en otro idioma';
  const feats = [
    ['Alineación con la oferta', labGroups(rows, bandS, ['Alineación alta (≥ 75)', 'Alineación media (50–74)', 'Alineación baja (< 50)'])],
    ['Frescura al postular', labGroups(rows, freshS, ['Primeras 24 h', 'Entre 24 y 96 h', 'Pasadas las 96 h', 'Fecha de publicación N/D'])],
    ['Nivel de la oferta', labGroups(rows, lvlS, ['Nivel adecuado', 'Nivel justo', 'Nivel por encima del tuyo'])],
    ['Idioma del CV', labGroups(rows, langS, ['CV en el idioma de la oferta', 'CV en otro idioma'])],
    ['CV usado', labGroups(rows, r => r.sn.cvName || null).slice(0, 6)],
    ['Portal', labGroups(rows, r => r.sn.portal || 'Otro').slice(0, 6)],
    ['ATS de la empresa', labGroups(rows, r => r.sn.ats || (detectAts(r.o.url) || {}).name || null).slice(0, 6)]
  ];
  const insights = []; const MINN = 5;
  feats.forEach(([name, gs]) => { const ok = gs.filter(g => g.n >= MINN); if (ok.length < 2) return; const rr = g => pctOf(g.resp, g.n), best = [...ok].sort((a, b) => rr(b) - rr(a))[0], worst = [...ok].sort((a, b) => rr(a) - rr(b))[0]; if (rr(best) - rr(worst) >= 15) insights.push(`${name}: «${best.k}» obtuvo respuesta en ${rr(best)} % de los casos (${best.n}) frente a ${rr(worst)} % en «${worst.k}» (${worst.n}).`); });
  const rep = S.offers.filter(o => o.reply), ds = rows.filter(r => r.o.respondedAt && r.o.appliedAt).map(r => (r.o.respondedAt - r.o.appliedAt) / DAY).sort((a, b) => a - b);
  const reasons = {}; rep.forEach(o => (o.reply.reasons || []).forEach(x => { reasons[x] = (reasons[x] || 0) + 1; }));
  const verdicts = {}; rep.forEach(o => { verdicts[o.reply.verdict] = (verdicts[o.reply.verdict] || 0) + 1; });
  return { rows, N, resp, pos, feats, insights, rep, reasons, verdicts, medDays: ds.length ? ds[Math.floor(ds.length / 2)] : null };
}
function renderLab() {
  const el = $('#labBox'); if (!el) return; const A = labAnalysis();
  const cell = g => `<tr><td>${esc(g.k)}</td><td class="num">${g.n}</td><td class="num">${g.n < 5 ? `<span class="muted" title="Muy pocos casos">${pctOf(g.resp, g.n)} % (n bajo)</span>` : pctOf(g.resp, g.n) + ' %'}</td><td class="num">${pctOf(g.pos, g.n)} %</td></tr>`;
  el.innerHTML = `<div class="card"><header class="card-h"><div><h3>Laboratorio de resultados</h3><p>Qué enviaste frente a lo que pasó: así se ve qué funciona en tu búsqueda</p></div><button class="btn" data-act="reply-open">Clasificar una respuesta</button></header>
    ${A.N < 20 ? `<div class="note warn"><i data-ic="alert"></i><span><b>Pocos datos (${A.N} postulaciones).</b> Con menos de 20–30 envíos las diferencias pueden ser casualidad. Úsalo como pista, no como regla.</span></div>` : ''}
    <div class="kpis kpis-4" style="margin:10px 0"><div class="kpi"><small>Postulaciones</small><b>${A.N}</b></div><div class="kpi"><small>Con respuesta</small><b>${pctOf(A.resp, A.N)} %</b></div><div class="kpi"><small>Entrevistas u ofertas</small><b>${pctOf(A.pos, A.N)} %</b></div><div class="kpi"><small>Espera mediana</small><b>${A.medDays == null ? '—' : (Math.round(A.medDays * 10) / 10) + ' d'}</b></div></div>
    <div class="an-h">Patrones detectados</div>${A.insights.length ? `<ul class="al-ul">${A.insights.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="muted" style="margin:4px 0">Todavía no hay diferencias claras (hacen falta al menos 5 casos por grupo y 15 puntos de diferencia).</p>'}
    ${A.rep.length ? `<div class="an-h">Respuestas clasificadas (${A.rep.length})</div><div class="chips">${Object.entries(A.verdicts).map(([k, v]) => `<span class="badge b-prim">${esc(k)}: ${v}</span>`).join('')}${Object.entries(A.reasons).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span class="badge b-mute">${esc(k)}: ${v}</span>`).join('')}</div>` : '<p class="muted" style="margin:10px 0 0">Aún no clasificaste ninguna respuesta. Pega un mensaje de rechazo o de entrevista para sumarlo al análisis.</p>'}
    <details style="margin-top:12px"><summary><b>Ver el detalle por factor</b></summary>${A.feats.map(([name, gs]) => gs.length ? `<div class="an-h">${esc(name)}</div><div class="table-wrap"><table class="tbl"><thead><tr><th>Grupo</th><th class="num">Envíos</th><th class="num">Con respuesta</th><th class="num">Entrevista/oferta</th></tr></thead><tbody>${gs.map(cell).join('')}</tbody></table></div>` : '').join('')}</details>
    <p class="muted" style="font-size:12px;margin:10px 0 0">Correlación no es causa: quien postula pronto o con buena alineación también suele elegir mejor las ofertas. Las ofertas de demostración distorsionan estos números.</p></div><div id="abBox" style="margin-top:14px"></div>`;
  try { renderAb(); } catch (e) { console.error(e); }
  hydrateIcons(el);
}
