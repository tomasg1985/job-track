/* ==========================================================================
   p10 · Paquete de postulación: carta de presentación + email por oferta
   ========================================================================== */
function letterLayout(L) {
  const { W, H, ML, MR, MT, MB } = PG, CW = W - ML - MR, pages = [[]]; let y = MT + 8, pi = 0; const SZ = 11, LH = 1.42;
  const room = h => { if (y + h > H - MB) { pages.push([]); pi++; y = MT; } };
  const put = (text, size = SZ, f = 'R', x = ML, extra = {}) => { room(size * LH); pages[pi].push({ t: 'text', x, y: y + size * 0.92, text, size, f, ...extra }); y += size * LH; };
  put(L.name || '', 18, 'B'); y += 2;
  if (L.contact) put(L.contact, 10);
  if (L.links && L.links.length) { room(14); let x = ML; L.links.forEach((l, i) => { if (i) { pages[pi].push({ t: 'text', x, y: y + 9.2, text: ' · ', size: 10, f: 'R' }); x += textW(' · ', 10); } pages[pi].push({ t: 'text', x, y: y + 9.2, text: l.label, size: 10, f: 'R', link: l.url }); x += textW(l.label, 10); }); y += 14; }
  pages[pi].push({ t: 'rule', x1: ML, x2: W - MR, y: y + 3 }); y += 16;
  if (L.date) { put(L.date, SZ); y += 6; }
  String(L.body || '').split(/\n/).forEach(par => { if (!par.trim()) { y += 6; return; } wrapText(par, SZ, 'R', CW).forEach(l => put(l)); });
  return pages;
}
const letterPdf = L => pdfFromPages(letterLayout(L), `Carta de presentación - ${L.name}`, L.name || '');

function buildPackage(cv, offer, opt = {}) {
  const b = cv.basics || {}, m = matchOffer(offer, cv), es = isEs(offer.text || offer.title), yrs = Math.round(totalYears(cv) * 10) / 10, jr = yrs < 2;
  const top = m.matched.slice(0, 4).map(i => i.k), list = a => a.length > 1 ? a.slice(0, -1).join(', ') + (es ? ' y ' : ' and ') + a[a.length - 1] : (a[0] || (es ? 'las tecnologías y herramientas del puesto' : 'the tools and skills of the role'));
  const bl = allBullets(cv), good = bl.filter(x => bulletCheck(x).xyz), best = good[0] || bl.find(x => bulletCheck(x).metric) || bl[0], second = good[1] || bl.filter(x => bulletCheck(x).metric)[1];
  const lc = s => s ? s.charAt(0).toLowerCase() + s.slice(1).replace(/\.$/, '') : '';
  const proj = (cv.projects || [])[0], link = cvLinks(cv)[0];
  const hello = opt.contactName ? (es ? `Estimado/a ${opt.contactName}:` : `Dear ${opt.contactName},`) : (es ? `Estimado equipo de selección de ${offer.company}:` : `Dear ${offer.company} hiring team,`);
  const why = opt.motive && opt.motive.trim() ? opt.motive.trim() : (es ? `[Escribe aquí 1 frase real sobre ${offer.company}: su producto, misión, tecnología o cultura que te atrae]` : `[Add one real sentence about ${offer.company}: product, mission, stack or culture that attracts you]`);
  const exp1 = jr
    ? (es ? `Si bien estoy comenzando mi carrera, he desarrollado ${proj ? `el proyecto «${proj.name}»` : 'proyectos propios'} y formación en ${list(top)}, áreas centrales para este puesto.` : `Although I am starting my career, I have built ${proj ? `the project “${proj.name}”` : 'personal projects'} and trained in ${list(top)}, which are central to this role.`)
    : (es ? `Cuento con ${yrs} años de experiencia y trabajo habitualmente con ${list(top)}, que son centrales para esta posición.` : `I bring ${yrs} years of experience working with ${list(top)}, which are central to this role.`);
  const par2 = best ? (es ? `Entre mis logros: ${lc(best)}.${second ? ` Además, ${lc(second)}.` : ''}` : `Among my achievements: ${lc(best)}.${second ? ` I also ${lc(second)}.` : ''}`) : '';
  const missing = m.missing.filter(i => i.must).slice(0, 2).map(i => i.k);
  const par3 = missing.length ? (es ? `Aunque aún estoy profundizando en ${list(missing)}, aprendo rápido y ya trabajo en ello.` : `Although I am still deepening my knowledge of ${list(missing)}, I learn quickly and I am working on it.`) : '';
  const today = new Date().toLocaleDateString(es ? 'es-AR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  const sign = es ? 'Saludos cordiales,' : 'Kind regards,', contact = [b.location, b.email, b.phone].filter(Boolean).join(' · ');
  const body = [hello, '', es ? `Me dirijo a ustedes para postularme al puesto de ${offer.title} en ${offer.company}. ${exp1}` : `I am writing to apply for the ${offer.title} position at ${offer.company}. ${exp1}`, '', par2, par2 ? '' : null, par3, par3 ? '' : null, why, '', es ? 'Adjunto mi CV y quedo a disposición para una entrevista cuando lo consideren oportuno.' : 'I attach my CV and remain available for an interview at your convenience.', '', sign, b.name || ''].filter(x => x !== null).join('\n').replace(/\n{3,}/g, '\n\n');
  const subject = es ? `Postulación: ${offer.title} — ${b.name || ''}` : `Application: ${offer.title} — ${b.name || ''}`;
  const sum1 = best ? (es ? ` Un logro reciente: ${lc(best)}.` : ` A recent achievement: ${lc(best)}.`) : '';
  const emailBody = [hello, '', es ? `Me postulo al puesto de ${offer.title}. ${jr ? `Soy un perfil junior con proyectos y formación en ${list(top)}.` : `Tengo ${yrs} años de experiencia con ${list(top)}.`}${sum1}` : `I am applying for the ${offer.title} role. ${jr ? `I am a junior profile with projects and training in ${list(top)}.` : `I have ${yrs} years of experience with ${list(top)}.`}${sum1}`, '', es ? 'Adjunto mi CV (PDF) y carta de presentación.' : 'Please find my CV (PDF) and cover letter attached.', link ? (es ? `Puedes ver mi trabajo en: ${link.url}` : `You can see my work at: ${link.url}`) : null, '', sign, b.name || '', [b.phone, b.email].filter(Boolean).join(' · ')].filter(x => x !== null).join('\n').replace(/\n{3,}/g, '\n\n');
  return { letter: body, subject, email: emailBody, header: { name: b.name || '', contact, links: cvLinks(cv), date: today }, es };
}
function openPackage(cvId, offerId) {
  const o = getOffer(offerId), c0 = getCv(cvId), own = ownCv(o), cv = (own && (!c0 || c0.id === own.parentId)) ? own : c0; if (!cv || !o) return toast('Falta el CV o la oferta', 'Carga primero la oferta en Postulaciones.', 'warn');
  const st = { contactName: o.contactName || '', motive: o.motive || '', to: o.contactEmail || '' }; let pk = buildPackage(cv, o, st);
  const box = openModal(`${modalHead('Paquete de postulación', `${esc(cv.name)} → ${esc(o.title)} · ${esc(o.company)}`)}
  <div class="m-b">${verifyNote(cv, o)}<div class="grid" style="grid-template-columns:300px 1fr;gap:20px"><div class="form" style="gap:12px">
    <label>Email de la empresa / reclutador<input id="pkTo" type="email" value="${esc(st.to)}" placeholder="talento@empresa.com"></label>
    <label>Nombre del reclutador (opcional)<input id="pkName" value="${esc(st.contactName)}" placeholder="Laura Gómez"></label>
    <label>¿Por qué esta empresa? (1–2 frases reales)<textarea id="pkMotive" rows="4" placeholder="Me atrae vuestro enfoque en…">${esc(st.motive)}</textarea></label>
    <div class="note"><i data-ic="info"></i><span>Personaliza el motivo: es lo que más diferencia una carta. El resto se genera con tu CV y las palabras clave de la oferta.</span></div></div>
    <div><div class="ed-tabs" id="pkTabs"><button data-pk="letter" class="on">Carta de presentación</button><button data-pk="email">Email</button></div>
      <div id="pkLetter"><textarea id="pkLetterTx" rows="17" spellcheck="true" lang="es"></textarea><div class="btn-group" style="margin-top:10px"><button class="btn" id="pkCopyL">${ico('copy')}Copiar</button><button class="btn" id="pkPdfL">${ico('download')}Carta PDF</button><button class="btn" id="pkTxtL">.txt</button></div></div>
      <div id="pkEmail" hidden><label>Asunto<input id="pkSubj" spellcheck="true" lang="es"></label><textarea id="pkEmailTx" rows="13" spellcheck="true" lang="es" style="margin-top:8px"></textarea><div class="btn-group" style="margin-top:10px"><button class="btn" id="pkCopyE">${ico('copy')}Copiar</button><button class="btn btn-primary" id="pkMail">Abrir en mi correo</button><button class="btn" id="pkGmail">Abrir en Gmail</button></div><small class="muted" style="display:block;margin-top:6px">Los navegadores no permiten adjuntar archivos automáticamente: descarga primero el CV y la carta (botón de abajo) y arrástralos al correo.</small></div>
    </div></div></div>
  <div class="m-f"><button class="btn" data-act="close-modal">Cerrar</button><div class="spacer"></div><button class="btn" id="pkSave">Guardar en la oferta</button><button class="btn btn-primary" id="pkAll">${ico('download')}Descargar CV + carta (PDF)</button></div>`, 'md');
  hydrateIcons(box);
  const fill = () => { pk = buildPackage(cv, o, st); $('#pkLetterTx', box).value = pk.letter; $('#pkSubj', box).value = pk.subject; $('#pkEmailTx', box).value = pk.email; };
  fill();
  const upd = () => { st.to = $('#pkTo', box).value.trim(); st.contactName = $('#pkName', box).value.trim(); st.motive = $('#pkMotive', box).value; fill(); };
  ['pkName', 'pkMotive'].forEach(id => $('#' + id, box).addEventListener('input', debounce(upd, 250)));
  $('#pkTo', box).addEventListener('input', () => { st.to = $('#pkTo', box).value.trim(); });
  $('#pkTabs', box).addEventListener('click', e => { const t = e.target.closest('[data-pk]'); if (!t) return; $$('#pkTabs button', box).forEach(x => x.classList.toggle('on', x === t)); $('#pkLetter', box).hidden = t.dataset.pk !== 'letter'; $('#pkEmail', box).hidden = t.dataset.pk !== 'email'; });
  const copy = (t, msg) => { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copiado', msg, 'success')).catch(() => { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('Copiado', msg, 'success'); } catch { toast('No se pudo copiar', 'Selecciona el texto y copia manualmente.', 'warn'); } ta.remove(); }); };
  const L = () => ({ ...pk.header, body: $('#pkLetterTx', box).value });
  $('#pkCopyL', box).onclick = () => copy($('#pkLetterTx', box).value, 'Carta copiada.');
  $('#pkCopyE', box).onclick = () => copy(`Asunto: ${$('#pkSubj', box).value}\n\n${$('#pkEmailTx', box).value}`, 'Email copiado.');
  $('#pkPdfL', box).onclick = () => download(`carta-${slug(o.company)}.pdf`, letterPdf(L()), 'application/pdf');
  $('#pkTxtL', box).onclick = () => download(`carta-${slug(o.company)}.txt`, $('#pkLetterTx', box).value);
  const mailParams = () => `subject=${encodeURIComponent($('#pkSubj', box).value)}&body=${encodeURIComponent($('#pkEmailTx', box).value)}`;
  $('#pkMail', box).onclick = () => { location.href = `mailto:${encodeURIComponent($('#pkTo', box).value.trim())}?${mailParams()}`; };
  $('#pkGmail', box).onclick = () => window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent($('#pkTo', box).value.trim())}&${mailParams()}`, '_blank', 'noopener');
  $('#pkAll', box).onclick = () => { exportCv(cv, 'pdf'); setTimeout(() => download(`carta-${slug(o.company)}.pdf`, letterPdf(L()), 'application/pdf'), 600); };
  $('#pkSave', box).onclick = () => { o.cover = $('#pkLetterTx', box).value; o.email = { subject: $('#pkSubj', box).value, body: $('#pkEmailTx', box).value }; o.contactEmail = $('#pkTo', box).value.trim(); o.contactName = st.contactName; o.motive = st.motive; o.cvId = cv.id; touch(); toast('Guardado', 'La carta y el email quedaron en la oferta.', 'success'); };
}
