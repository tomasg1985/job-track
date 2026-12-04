/* ==========================================================================
   p20 · ATS de la empresa (por URL) · checklist de portafolio (diseño) · pruebas A/B de CV
   ========================================================================== */

/* ---- 3. Identificar el ATS por el enlace de postulación ---- */
const ATS_DB = [
  { id: 'workday', name: 'Workday', re: /myworkdayjobs\.com|\.myworkday\.com|workday\.com\/.*jobs/i, risk: 'alto', tips: ['Suele pedir crear una cuenta y volver a escribir tu experiencia aunque subas el CV: prepara tus fechas y puestos a mano.', 'Lee peor los CVs con columnas, tablas o encabezados gráficos: usa una sola columna.', 'Usa fechas «MM/AAAA» y títulos de sección estándar (Experiencia, Educación, Habilidades).'] },
  { id: 'greenhouse', name: 'Greenhouse', re: /greenhouse\.io|grnh\.se/i, risk: 'bajo', tips: ['Autocompleta tu perfil con el CV: revisa que nombre, contacto y puestos salieron bien.', 'Tiene muchas preguntas personalizadas del formulario: respóndelas con cuidado, algunas filtran.', 'Un reclutador suele ver tu CV original: cuida también el aspecto del PDF.'] },
  { id: 'lever', name: 'Lever', re: /jobs\.lever\.co|lever\.co/i, risk: 'bajo', tips: ['Lee el CV para autocompletar: verifica los campos antes de enviar.', 'Los reclutadores buscan por palabras en el CV: usa los mismos términos de la oferta (sin inventar).', 'Suele tener preguntas adicionales al final del formulario.'] },
  { id: 'workable', name: 'Workable', re: /workable\.com/i, risk: 'bajo', tips: ['Suele puntuar o resaltar coincidencias de requisitos: cubre los obligatorios con evidencia.', 'Revisa las preguntas del formulario: pueden marcar descartes.'] },
  { id: 'ashby', name: 'Ashby', re: /ashbyhq\.com/i, risk: 'bajo', tips: ['Parsea PDF razonablemente bien: un CV simple de una columna basta.', 'Presta atención a las preguntas personalizadas del formulario.'] },
  { id: 'smartrecruiters', name: 'SmartRecruiters', re: /smartrecruiters\.com/i, risk: 'medio', tips: ['Tiene preguntas de filtro al inicio: responde con la verdad, descartan rápido.', 'Evita encabezados y pies de página con datos de contacto.'] },
  { id: 'teamtailor', name: 'Teamtailor', re: /teamtailor\.com/i, risk: 'bajo', tips: ['Formulario simple: suele pedir carta o respuestas cortas; úsalas para conectar con la oferta.'] },
  { id: 'recruitee', name: 'Recruitee', re: /recruitee\.com/i, risk: 'bajo', tips: ['Formulario sencillo con preguntas opcionales: completa todas las que puedas.'] },
  { id: 'bamboohr', name: 'BambooHR', re: /bamboohr\.com/i, risk: 'medio', tips: ['Pide muchos campos a mano (educación, empleos): ten tus datos a la vista.'] },
  { id: 'breezy', name: 'Breezy HR', re: /breezy\.hr/i, risk: 'medio', tips: ['Puede puntuar por preguntas del cuestionario: respóndelas completas.'] },
  { id: 'jazz', name: 'JazzHR', re: /applytojob\.com|jazzhr\.com/i, risk: 'medio', tips: ['Parseo básico: evita diseños complejos y usa texto plano en el CV.'] },
  { id: 'jobvite', name: 'Jobvite', re: /jobvite\.com/i, risk: 'medio', tips: ['Evita columnas y tablas: el parseo es literal.'] },
  { id: 'icims', name: 'iCIMS', re: /icims\.com/i, risk: 'alto', tips: ['ATS tradicional con búsqueda por palabras clave: usa los términos exactos de la oferta.', 'Evita tablas, columnas, imágenes y encabezados/pies de página.'] },
  { id: 'taleo', name: 'Taleo (Oracle)', re: /taleo\.net|oraclecloud\.com\/hcmUI/i, risk: 'alto', tips: ['Sistema antiguo y estricto: texto plano, sin tablas ni gráficos, secciones con títulos estándar.', 'Suele repetir tus datos en formularios largos: ten todo preparado.'] },
  { id: 'successfactors', name: 'SAP SuccessFactors', re: /successfactors\.(com|eu)/i, risk: 'alto', tips: ['Parsea de forma estricta: una columna, títulos estándar y fechas consistentes.'] },
  { id: 'personio', name: 'Personio', re: /personio\.(de|com)/i, risk: 'bajo', tips: ['Formulario claro: revisa los campos opcionales, algunos equipos los miran.'] },
  { id: 'linkedin', name: 'LinkedIn (Easy Apply / ofertas)', re: /linkedin\.com\/jobs/i, risk: 'medio', tips: ['Las preguntas de filtro (años, idioma, permiso) deciden mucho: responde con la verdad.', 'Tu perfil de LinkedIn también se revisa: que coincida con el CV.', 'Postular en las primeras horas ayuda: el reclutador ve primero a los recientes.'] },
  { id: 'indeed', name: 'Indeed', re: /indeed\.com/i, risk: 'medio', tips: ['Muchas postulaciones redirigen al ATS de la empresa: revisa a dónde te lleva.', 'Responde las preguntas de filtro con la verdad.'] },
  { id: 'computrabajo', name: 'Computrabajo', re: /computrabajo\./i, risk: 'medio', tips: ['Portal de empleo, no ATS: la empresa suele filtrar a mano. Un resumen claro arriba ayuda.'] },
  { id: 'bumeran', name: 'Bumeran / Zonajobs', re: /bumeran\.|zonajobs\./i, risk: 'medio', tips: ['Portal de empleo: completa el perfil al 100 % y responde el cuestionario si lo pide.'] },
  { id: 'getonbrd', name: 'GetOnBoard', re: /getonbrd\.com/i, risk: 'bajo', tips: ['Portal de tecnología con perfil propio: mantenlo alineado con tu CV.'] },
  { id: 'hunty', name: 'Hunty', re: /hunty\.(com|app)/i, risk: 'medio', tips: ['Plataforma de reclutamiento masivo con IA: usa las mismas palabras del aviso para describir lo que sí sabes hacer, sin inventar.'] }
];
function detectAts(url) {
  const u = String(url || '').trim(); if (!u) return null;
  return ATS_DB.find(a => a.re.test(u)) || null;
}
const atsBadge = o => { const a = detectAts(o && o.url); return a ? `<span class="badge ${a.risk === 'alto' ? 'b-warn' : 'b-info'}" title="ATS detectado por el enlace. Riesgo de lectura del CV: ${a.risk}">ATS: ${esc(a.name)}</span>` : ''; };
const atsHtml = o => { const a = detectAts(o && o.url); if (!a) return ''; return `<div class="note ${a.risk === 'alto' ? 'warn' : ''}" style="margin-top:10px"><i data-ic="${a.risk === 'alto' ? 'alert' : 'info'}"></i><span><b>ATS detectado: ${esc(a.name)}</b> (riesgo de lectura del CV: ${a.risk}). ${a.tips.map(esc).join(' ')}</span></div>`; };

/* ---- 6. Checklist de portafolio para roles de diseño ---- */
const PF_ITEMS = [
  { id: 'link', t: 'El portafolio tiene un enlace público que abre sin contraseña', auto: true },
  { id: 'cases', t: 'Muestra 2–3 casos completos (mejor pocos y buenos que muchos)' },
  { id: 'problem', t: 'Cada caso explica el problema y el contexto' },
  { id: 'role', t: 'Cada caso deja claro cuál fue tu rol (qué hiciste tú y qué el equipo)' },
  { id: 'process', t: 'Cada caso enseña el proceso: investigación, bocetos, iteraciones, decisiones' },
  { id: 'result', t: 'Cada caso cierra con un resultado (métricas, aprendizaje o impacto)' },
  { id: 'best', t: 'El mejor caso va primero (se mira poco tiempo)' },
  { id: 'direct', t: 'El CV enlaza al caso o sección más afín a la oferta, no solo a la portada' },
  { id: 'recent', t: 'El trabajo mostrado es reciente y representa el estilo que pide la oferta' },
  { id: 'fast', t: 'Carga rápido y se ve bien en el celular' },
  { id: 'real', t: 'Todo lo publicado es tuyo o está claramente atribuido (sin trabajo ajeno)' }
];
const PF_SENIOR = [
  { id: 'impact', t: 'Los casos muestran impacto en el negocio con números, no solo estética' },
  { id: 'lead', t: 'Hay evidencia de liderazgo: decisiones difíciles, trabajo con otras áreas, mentoría' },
  { id: 'strategy', t: 'Se ve criterio estratégico: por qué elegiste ese camino y qué descartaste' }
];
const isDesignOffer = o => o && (o.area === 'Diseño' || /(dise[nñ]|design|ux|\bui\b|creativ|brand|motion|ilustr)/.test(norm(o.title || '')));
const isSeniorOffer = o => o && /(senior|\bsr\b|lead|principal|head of|director|jefe)/.test(norm(o.title || '')) ;
function pfStatus(cv, o) {
  const st = S.portfolio || (S.portfolio = { checks: {} }), items = [...PF_ITEMS, ...(isSeniorOffer(o) ? PF_SENIOR : [])];
  const hasLink = cv && (cvLinks(cv).some(l => /(behance|dribbble|figma|notion|framer|cargo|webflow|adobe|portfolio|portafolio|medium|\.dev|\.design|\.co|\.com)/i.test(l.url) && l.kind !== 'linkedin' && l.kind !== 'github') || /(behance|dribbble)/i.test(cvText(cv)));
  const rows = items.map(i => ({ ...i, ok: i.auto ? !!hasLink : !!st.checks[i.id] }));
  return { rows, done: rows.filter(r => r.ok).length, total: rows.length, pct: Math.round(100 * rows.filter(r => r.ok).length / rows.length), senior: isSeniorOffer(o) };
}
function openPortfolio(offerId, cvId) {
  const o = offerId ? getOffer(offerId) : null, cv = (o && cvForOffer(o)) || (cvId && getCv(cvId)) || baseCvs()[0];
  const box = openModal(`${modalHead('Checklist de portafolio', o ? `${o.title} · ${o.company || ''}` : 'Roles de diseño')}<div class="m-b">
    <div class="note"><i data-ic="info"></i><span>Un ATS no evalúa tu portafolio: lo mira una persona, y suele decidir ahí. Revisa estos puntos con honestidad${o && isSeniorOffer(o) ? '. Esta oferta es de nivel senior: se agregaron criterios de impacto y liderazgo.' : '.'}</span></div>
    <div id="pfBody"></div></div><div class="m-f"><button class="btn" data-act="close-modal">Cerrar</button></div>`, 'md');
  const draw = () => { const s = pfStatus(cv, o); $('#pfBody', box).innerHTML = `<div class="al-top" style="margin:10px 0"><div>${ringSvg({ pct: s.pct / 100, color: bandColor(s.pct), center: s.pct, sub: 'listo', size: 96, stroke: 10, fs: 24 })}</div><div class="al-meta"><b>${s.done} de ${s.total} puntos cubiertos</b><div class="muted" style="font-size:12.5px">${s.pct >= 80 ? 'Tu portafolio está bien encaminado.' : 'Completa los puntos pendientes antes de postular a un rol de diseño.'}</div></div></div>` + s.rows.map(r => `<label class="check" style="margin-top:8px"><input type="checkbox" data-pf="${r.id}" ${r.ok ? 'checked' : ''} ${r.auto ? 'disabled' : ''}><span>${esc(r.t)}${r.auto ? ' <small class="muted">(se detecta por el enlace de tu CV)</small>' : ''}</span></label>`).join(''); };
  draw(); box.addEventListener('change', e => { const id = e.target.dataset && e.target.dataset.pf; if (!id) return; (S.portfolio || (S.portfolio = { checks: {} })).checks[id] = e.target.checked; persist(); draw(); });
}

/* ---- 7. Pruebas A/B de CV ---- */
const wilson = (k, n) => { if (!n) return [0, 0]; const z = 1.96, p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), m = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [Math.max(0, (c - m) / d), Math.min(1, (c + m) / d)]; };
function abArms(t) {
  const arm = a => { const os = S.offers.filter(o => o.abId === t.id && o.abArm === a && APPLIED.includes(o.status)); const resp = os.filter(o => RESPONDED.includes(o.status)).length, pos = os.filter(o => LAB_POS.includes(o.status)).length; return { a, n: os.length, resp, pos, ci: wilson(resp, os.length) }; };
  return { A: arm('A'), B: arm('B') };
}
function abVerdict(r) {
  const A = r.A, B = r.B; if (A.n < 10 || B.n < 10) return `Faltan envíos: necesitas al menos 10 por versión para sacar una conclusión (hoy A ${A.n}, B ${B.n}).`;
  const rA = A.resp / A.n, rB = B.resp / B.n, sep = A.ci[0] > B.ci[1] || B.ci[0] > A.ci[1];
  if (!sep) return `No hay diferencia concluyente (A ${Math.round(rA * 100)} % · B ${Math.round(rB * 100)} %): los intervalos se solapan. Sigue enviando o considéralas equivalentes.`;
  return `La versión ${rA > rB ? 'A' : 'B'} responde mejor (${Math.round(Math.max(rA, rB) * 100)} % frente a ${Math.round(Math.min(rA, rB) * 100)} %) y la diferencia ya es estadísticamente clara.`;
}
function openAbCreate() {
  const cvs = baseCvs(); if (cvs.length < 2) return toast('Necesitas dos CVs', 'Crea una segunda versión de tu CV para compararla.', 'warn');
  const box = openModal(`${modalHead('Nueva prueba A/B de CV', 'Compara dos versiones enviándolas a ofertas parecidas')}<div class="m-b form"><label>Nombre<input id="abName" placeholder="Ej.: resumen corto vs. resumen con métricas"></label>
    <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px"><label>Versión A<select id="abA">${cvs.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label><label>Versión B<select id="abB">${cvs.map((c, i) => `<option value="${c.id}" ${i === 1 ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label></div>
    <div class="note"><i data-ic="info"></i><span>Para que la prueba valga, las dos versiones deben estar en el mismo idioma y cambiar <b>una sola cosa</b>. Se reparten a las ofertas en espera de forma alternada.</span></div></div>
    <div class="m-f"><button class="btn" data-act="close-modal">Cancelar</button><div class="spacer"></div><button class="btn btn-primary" id="abGo">Crear y repartir</button></div>`, 'md');
  $('#abGo', box).onclick = () => {
    const a = getCv($('#abA', box).value), b = getCv($('#abB', box).value); if (!a || !b || a.id === b.id) return toast('Elige dos CVs distintos', '', 'warn');
    if (cvLang(a) !== cvLang(b)) return toast('Idiomas distintos', 'Las dos versiones deben estar en el mismo idioma; si no, no se sabe qué causó la diferencia.', 'warn');
    const t = { id: uid(), name: $('#abName', box).value.trim() || `${a.name} vs ${b.name}`, cvA: a.id, cvB: b.id, at: Date.now() }; (S.abTests = S.abTests || []).push(t);
    const n = abAssign(t); touch(); closeModal(); renderCurrent(); toast('Prueba A/B creada', `${n} oferta(s) en espera repartidas entre A y B.`, 'success');
  };
}
function abAssign(t) {
  const a = getCv(t.cvA), l = cvLang(a); let n = 0, k = S.offers.filter(o => o.abId === t.id).length;
  S.offers.filter(o => o.status === 'en_espera' && !o.abId && (!offerLang(o) || offerLang(o) === l) && !ownCv(o)).forEach(o => { const arm = k++ % 2 ? 'B' : 'A'; o.abId = t.id; o.abArm = arm; o.cvId = arm === 'A' ? t.cvA : t.cvB; n++; });
  return n;
}
function renderAb() {
  const el = $('#abBox'); if (!el) return; const tests = S.abTests || [];
  el.innerHTML = `<div class="card"><header class="card-h"><div><h3>Pruebas A/B de CV</h3><p>Dos versiones, ofertas parecidas, un solo cambio: así sabes cuál funciona</p></div><button class="btn" data-act="ab-new">Nueva prueba</button></header>
    ${tests.length ? tests.map(t => { const r = abArms(t), ca = getCv(t.cvA), cb = getCv(t.cvB), pend = S.offers.filter(o => o.abId === t.id && o.status === 'en_espera').length;
      const row = x => `<tr><td><b>${x.a}</b> · ${esc(((x.a === 'A' ? ca : cb) || {}).name || '(CV eliminado)')}</td><td class="num">${x.n}</td><td class="num">${x.n ? Math.round(100 * x.resp / x.n) + ' %' : '—'}</td><td class="num">${x.n ? Math.round(100 * x.ci[0]) + '–' + Math.round(100 * x.ci[1]) + ' %' : '—'}</td><td class="num">${x.n ? Math.round(100 * x.pos / x.n) + ' %' : '—'}</td></tr>`;
      return `<div style="margin-top:14px"><b>${esc(t.name)}</b> <small class="muted">· ${new Date(t.at).toLocaleDateString('es')} · ${pend} en espera</small><div class="table-wrap"><table class="tbl"><thead><tr><th>Versión</th><th class="num">Envíos</th><th class="num">Con respuesta</th><th class="num">Rango probable</th><th class="num">Entrevista/oferta</th></tr></thead><tbody>${row(r.A)}${row(r.B)}</tbody></table></div><div class="note" style="margin-top:6px"><i data-ic="info"></i><span>${esc(abVerdict(r))}</span></div><div style="margin-top:6px"><button class="btn btn-sm" data-act="ab-more" data-id="${t.id}">Repartir ofertas nuevas</button> <button class="btn btn-sm btn-danger" data-act="ab-del" data-id="${t.id}">Eliminar prueba</button></div></div>`; }).join('') : '<p class="muted" style="margin:8px 0 0">Aún no hay pruebas. Con una prueba A/B envías la versión A y la B a ofertas parecidas y comparas cuántas responden. Hacen falta unos 10 envíos por versión para ver algo claro.</p>'}</div>`;
  hydrateIcons(el);
}
