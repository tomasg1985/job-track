/* ==========================================================================
   p16 · Guía para perfiles junior / sin experiencia (recomendaciones de un evaluador)
   - Nivel de la oferta vs. tu nivel · rutina diaria (enviar + practicar) · volumen
   - «Defender todo lo que dice el CV» · CV de una página · manejo de los «no»
   ========================================================================== */
const JR_TIPS = [
  { ic: 'target', h: 'Apunta a tu nivel: pasantía, trainee, junior', p: 'Si estás empezando, busca «pasantía», «trainee», «intern», «junior» o «jr». No te postules a puestos que piden varios años de experiencia: gastas envíos que no van a avanzar.' },
  { ic: 'bolt', h: 'Postula a muchos puestos, no a dos o tres', p: 'Buscar trabajo es un trabajo. Manda muchos CVs de forma constante hasta que te llamen de alguno: en la etapa junior es un juego de volumen, y tus metas diarias están para eso.' },
  { ic: 'shield', h: 'Defiende en la entrevista todo lo que dice tu CV', p: 'Si algo está «inflado» o no lo dominas, sácalo. Cada tecnología y cada logro puede convertirse en una pregunta. Es mejor un CV corto y real que uno largo que no puedes sostener.' },
  { ic: 'check', h: 'Practica entrevistas en paralelo', p: 'Dedica un rato del día a enviar CVs y otro a prepararte. Cuando te llamen tienes que estar listo: usa el Simulador de entrevista (o pídele a cualquier IA que te entreviste) y repite.' },
  { ic: 'file', h: 'Un CV de una sola página', p: 'RRHH, los filtros con IA y quien te entrevista leen poco. Tu CV tiene que generar impacto en pocas palabras: lo más relevante arriba, viñetas cortas, sin relleno.' },
  { ic: 'bulb', h: 'No te frustres: cada «no» enseña', p: 'Un rechazo es información: te prepara mejor para el trabajo que sí vas a conseguir. Anota qué aprendiste y sigue enviando.' }
];
const JR_MOTIV = ['Cada «no» te prepara mejor para el «sí» que va a llegar.', 'Constancia > perfección: hoy un envío más y un rato de práctica.', 'Cuando te llamen, tienes que estar listo: practica un poco todos los días.', 'Buscar trabajo es un trabajo: sigue con el ritmo, aunque no haya respuestas todavía.', 'Si algo del CV no lo puedes defender en una entrevista, mejor sácalo.'];

const pageCount = cv => { try { return cvLayout(cv).filter(p => p.length).length || 1; } catch (e) { return 1; } };

/* Nivel de la oferta frente a tu nivel */
function juniorFit(o, cv) {
  if (!o || !cv) return null; const t = norm(o.title || ''), y = o.years || 0, jr = (typeof isJunior === 'function' ? isJunior(cv) : totalYears(cv) < 2);
  const entry = /(pasant|trainee|intern|junior|\bjr\b|practica|becari|entry|graduate|aprendiz|sin experiencia)/.test(t);
  const senior = /(senior|\bsr\b|semi ?senior|\bssr\b|lead|principal|manager|head of|staff|arquitect|director|jefe)/.test(t);
  if (!jr) return { level: 'ok', short: '', msg: '' };
  if (entry && y <= 2) return { level: 'good', short: 'Ideal para tu nivel', msg: 'Es una búsqueda de nivel inicial (pasantía / trainee / junior): encaja con tu etapa. ¡Postula!' };
  if (senior || y >= 3) return { level: 'bad', short: `Pide ${y >= 3 ? y + '+ años' : 'nivel semi-senior / senior'}`, msg: `Esta oferta ${y >= 3 ? 'pide ' + y + '+ años de experiencia' : 'es de nivel semi-senior o senior'}. Con tu perfil rinde más postular a pasantías, trainee o junior; no gastes envíos aquí.` };
  if (y === 2) return { level: 'warn', short: 'Pide ~2 años', msg: 'Pide cerca de 2 años de experiencia: postula solo si tus proyectos lo respaldan bien.' };
  return { level: 'ok', short: '', msg: '' };
}
const fitBadge = (o, cv) => { const f = juniorFit(o, cv); return f && f.short ? `<span class="badge ${f.level === 'good' ? 'b-ok' : f.level === 'bad' ? 'b-bad' : 'b-warn'}" title="${esc(f.msg)}">${esc(f.short)}</span>` : ''; };
const fitNote = (o, cv) => { const f = juniorFit(o, cv); return f && f.msg ? `<div class="note ${f.level === 'good' ? '' : 'warn'}" style="margin-top:10px"><i data-ic="${f.level === 'good' ? 'check' : 'alert'}"></i><span>${esc(f.msg)}</span></div>` : ''; };

/* Rutina del día: enviar + practicar + ánimo */
function practicedToday() { const d0 = new Date(); d0.setHours(0, 0, 0, 0); return (S.interviews || []).filter(h => (h.date || 0) >= d0.getTime()).length; }
function renderRoutine() {
  const g = S.goals, today = sendsOn(new Date()), pr = practicedToday(), rej = S.offers.filter(o => o.status === 'rechazada').length, learned = S.offers.filter(o => o.lesson).length;
  const jr = S.cvs.length ? baseCvs().every(c => totalYears(c) < 2) : true, msg = JR_MOTIV[Math.floor(Date.now() / DAY) % JR_MOTIV.length];
  const pct = Math.min(100, Math.round(100 * today / Math.max(1, g.dMin)));
  const html = `<article class="card routine"><header class="card-h"><div><h3>Tu rutina de hoy</h3><p>Un rato para enviar CVs y otro para prepararte${jr ? ' · apunta a pasantías, trainee y junior' : ''}</p></div></header>
    <div class="rt-grid"><div><b>📨 Enviar CVs</b><div class="bar"><i style="width:${pct}%"></i></div><small class="muted">${today} de ${g.dMin} (mínimo de hoy)</small><div><button class="btn btn-sm" data-act="go-view" data-v="postulaciones" data-tab="cola">Ir a la cola</button></div></div>
    <div><b>🎤 Practicar entrevista</b><div class="bar"><i style="width:${pr ? 100 : 0}%"></i></div><small class="muted">${pr ? `✓ ${pr} práctica(s) hoy` : 'Aún no practicaste hoy'}</small><div><button class="btn btn-sm" data-act="go-view" data-v="entrevista">${pr ? 'Practicar otra vez' : 'Practicar ahora'}</button></div></div></div>
    <div class="note" style="margin-top:12px"><i data-ic="bulb"></i><span>${esc(msg)}${rej ? ` <b>Llevas ${rej} «no»${learned ? ` y ${learned} aprendizaje(s) anotado(s)` : ''}: cada uno te acerca al «sí».</b>` : ''}</span></div></article>`;
  ['#dashRoutine', '#metasRoutine'].forEach(sel => { const el = $(sel); if (el) { el.innerHTML = html; hydrateIcons(el); } });
}

/* Al marcar una oferta como rechazada: ánimo + qué aprendiste */
function onStatusChange(o, prev) {
  try { markStatus(o); } catch (e) { }
  if (o.status !== 'rechazada' || prev === 'rechazada') return;
  const box = openModal(`${modalHead('Un «no» más, un paso más cerca', `${o.title} · ${o.company}`)}<div class="m-b form"><div class="note"><i data-ic="bulb"></i><span>No te frustres: cada rechazo es información y te prepara mejor para el trabajo que sí vas a conseguir. Anota algo que te lleves y sigue enviando.</span></div>
    <label>¿Qué aprendiste? (opcional)<textarea id="rjLesson" rows="3" placeholder="Ej.: me pidieron 3 años de experiencia → busco más pasantías · practicar SQL"></textarea></label></div>
    <div class="m-f"><button class="btn" data-act="close-modal">Cerrar</button><div class="spacer"></div><button class="btn" id="rjClassify">Clasificar el mensaje</button><button class="btn" id="rjPractice">Practicar entrevista</button><button class="btn btn-primary" id="rjSave">Guardar y seguir</button></div>`, 'sm');
  $('#rjSave', box).onclick = () => { const v = $('#rjLesson', box).value.trim(); if (v) { o.lesson = v; o.notes = (o.notes ? o.notes + '\n' : '') + 'Aprendizaje: ' + v; touch(); } closeModal(); renderCurrent(); };
  $('#rjClassify', box).onclick = () => { const v = $('#rjLesson', box).value.trim(); if (v) { o.lesson = v; o.notes = (o.notes ? o.notes + '\n' : '') + 'Aprendizaje: ' + v; touch(); } closeModal(); openReplyClassifier(o.id); };
  $('#rjPractice', box).onclick = () => { const v = $('#rjLesson', box).value.trim(); if (v) { o.lesson = v; o.notes = (o.notes ? o.notes + '\n' : '') + 'Aprendizaje: ' + v; touch(); } closeModal(); go('entrevista'); };
}

/* ---- Ventana de 96 h: las primeras postulaciones se revisan primero ---- */
const WINDOW_H = 96;
const freshInfo = h => {
  if (h == null || isNaN(h)) return { cls: 'b-mute', t: 'Fecha N/D', score: 40, title: 'La fuente no indica cuándo se publicó.' };
  if (h <= WINDOW_H) { const left = Math.max(0, Math.round(WINDOW_H - h)); return { cls: h <= 24 ? 'b-ok' : 'b-info', t: `${h < 1 ? '< 1' : Math.round(h)} h · quedan ${left} h de ventana`, score: h <= 24 ? 100 : 100 - ((h - 24) / 72) * 45, title: 'Postular en las primeras 96 h suele dar más chances de que revisen tu CV.' }; }
  return { cls: 'b-mute', t: `hace ${Math.round(h / 24)} d · ventana pasada`, score: 20, title: 'Pasaron más de 96 h: puede que ya estén entrevistando. Aplica igual si encaja bien.' };
};
const radarPrio = x => Math.round(0.7 * (x.relevance || 0) + 0.3 * freshInfo(x.hoursAgo).score);
const offerHours = o => o && o.postedAt ? (Date.now() - o.postedAt) / HOUR : null;
const freshBadge = o => { const f = freshInfo(offerHours(o)); return o.postedAt ? `<span class="badge ${f.cls}" title="${esc(f.title)}">⏱ ${esc(f.t)}</span>` : ''; };

/* ---- Vista de 7 segundos: lo primero que ve un reclutador ---- */
function sevenSecond(cv, offer) {
  const b = cv.basics || {}, ex = (cv.experience || [])[0], role = (ex && ex.role) || cv.targetRole || '';
  const lines = [b.name, cv.targetRole || role, ex ? [ex.role, ex.org].filter(Boolean).join(' · ') : (noExpText(cv) ? 'Sin experiencia laboral declarada' : ''), (cv.summary || '').split(/[.\n]/)[0]].filter(x => x && String(x).trim()).slice(0, 4);
  const tt = offer ? norm(offer.title).split(/[^a-z0-9+#.]+/).filter(t => t.length > 3 && !STOP.has(t) && !/^(junior|senior|semi|trainee|remoto|developer|desarrollador|desarrolladora)$/.test(t)) : [];
  const top = norm(lines.join(' '));
  const checks = [];
  if (offer && tt.length) { const ok = tt.some(t => top.includes(t)); checks.push({ ok, t: ok ? 'El cargo de arriba coincide con el de la oferta.' : `Arriba no aparece nada parecido a «${offer.title}». Si de verdad apuntas a ese rol, ponlo en tu «Puesto objetivo» o en la primera línea del resumen.` }); }
  const b0 = ex && (ex.bullets || []).find(x => String(x).trim());
  if (b0) checks.push({ ok: /\d/.test(b0), t: /\d/.test(b0) ? 'Tu primera viñeta ya trae un número.' : 'Tu primera viñeta no tiene ningún número: pon primero tu logro más medible.' });
  if (!lines.length) checks.push({ ok: false, t: 'No hay nada arriba que diga quién eres y para qué rol.' });
  return { lines, checks };
}
const sevenHtml = (cv, offer) => { const v = sevenSecond(cv, offer); return `<div class="an-h">Vista de 7 segundos</div><div class="note" style="flex-direction:column;align-items:flex-start;gap:2px"><small class="muted">Un reclutador mira primero tu cargo y tu empresa más reciente. Esto es lo que ve arriba:</small>${v.lines.map(l => `<div style="font-weight:600">${esc(quote(l, 90))}</div>`).join('') || '<div class="muted">(vacío)</div>'}</div>${v.checks.map(c => `<div class="note ${c.ok ? '' : 'warn'}" style="margin-top:6px"><i data-ic="${c.ok ? 'check' : 'alert'}"></i><span>${esc(c.t)}</span></div>`).join('')}`; };
