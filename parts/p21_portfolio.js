/* ==========================================================================
   p21 · Analizador de portfolio por URL
   El servidor descarga la web (/api/portfolio); aquí se audita, se cruza con
   cada oferta (requisitos demostrados en proyectos reales) y se da un veredicto.
   ========================================================================== */
const pfSt = () => { const p = S.portfolio || (S.portfolio = { checks: {} }); if (!p.checks) p.checks = {}; return p; };
const PF_GENERIC = /^(sobre\s*mi|about|acerca|contacto|contact|skills?|habilidades|experiencia|experience|educacion|education|stack|tecnologias|technologies|servicios|services|testimonios|footer|menu|navegacion|hola|hi\b|hello|inicio|home|formacion|certificaciones|cursos|idiomas|lenguajes|redes|social|escribeme|trabajemos|let.?s|newsletter|suscri)/;
const PF_PROJ_H = /^(mis\s+|my\s+|selected\s+|featured\s+|proyectos?\s+)?(proyectos?|projects?|trabajos?|work|works|portfolio|portafolio|casos?(\s+de\s+estudio)?|case\s+studies|destacados?)\b/;
const PF_PROBLEM = /(problema|desafio|reto\b|necesidad|objetivo|contexto|challenge|problem|goal|motivacion|para que|permite|resuelve|solves|allows)/;
const PF_RESULT = /(resultado|logr|reduj|mejor[eo]|aument|ahorr|usuarios|impacto|result|impact|reduced|increased|improved|users|\d+\s?%|\d+x\b|desplegad|deployed|produccion|production)/;
const PF_ROLEW = /(desarrollador|developer|backend|back-end|frontend|front-end|full\s?-?stack|ingenier|engineer|dise[nñ]ador|designer|programador|analista|analyst|devops|qa\b|data\b|ux\b|ui\b)/;
const PF_HOSTING = /(netlify|vercel|onrender|render\.com|herokuapp|github\.io|pages\.dev|railway|fly\.dev|web\.app|firebaseapp|azurewebsites|surge\.sh|cyclic|glitch)/;
const PF_SOCIAL = /(linkedin\.com|twitter\.com|x\.com|instagram\.com|facebook\.com|wa\.me|whatsapp|youtube\.com|t\.me|medium\.com|dev\.to)/;
const pfTechs = n => DICT.filter(e => e.cat !== 'soft' && e.cat !== 'lang' && e.test(n)).map(e => e.k);
const pfHost = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };

function pfCompact(raw) {
  return {
    url: raw.url, at: raw.at || Date.now(), https: !!raw.https, rendered: !!raw.rendered, notes: (raw.notes || []).slice(0, 6), checks: (raw.checks || []).slice(0, 14),
    pages: (raw.pages || []).slice(0, 8).map(p => ({
      url: p.url, title: p.title, desc: p.desc, ogImage: p.ogImage, lang: p.lang, viewport: p.viewport, h1: p.h1, text: String(p.text || '').slice(0, 4500), textLen: p.textLen,
      sections: (p.sections || []).slice(0, 40).map(s => ({ h: s.h, lvl: s.lvl, text: String(s.text || '').slice(0, 500), links: (s.links || []).slice(0, 6) })),
      links: (p.links || []).slice(0, 70), imgs: p.imgs, imgsNoAlt: p.imgsNoAlt, spaSuspect: p.spaSuspect, rendered: p.rendered, ms: p.ms, bytes: p.bytes, mailto: p.mailto
    }))
  };
}

/* ---- Modelo: proyectos detectados ---- */
function pfModel(scan) {
  const pages = scan.pages || [], home = pages[0] || { sections: [], links: [], text: '' }, origin = (() => { try { return new URL(scan.url).origin; } catch { return ''; } })();
  const byUrl = new Map(pages.map(p => [String(p.url).replace(/#.*$/, '').replace(/\/$/, ''), p]));
  const mk = (name, text, links, extra = '') => {
    let repo = '', demo = '', caseUrl = '', casePage = null;
    (links || []).forEach(l => {
      let u; try { u = new URL(l.url); } catch { return; }
      if (/(^|\.)github\.com$/.test(u.hostname) && u.pathname.split('/').filter(Boolean).length >= 2) { repo = repo || l.url; return; }
      if (u.origin !== origin) { if (PF_SOCIAL.test(u.hostname) || /github\.com$/.test(u.hostname)) return; if (!demo || PF_HOSTING.test(u.hostname)) demo = l.url; return; }
      if (u.pathname.length > 1) { const k = l.url.replace(/#.*$/, '').replace(/\/$/, ''); if (!caseUrl) { caseUrl = l.url; casePage = byUrl.get(k) || null; } }
    });
    const full = [name, text, casePage ? casePage.text : '', repo ? decodeURIComponent(new URL(repo).pathname.replace(/[-_]/g, ' ')) : '', extra].join(' '), n = norm(full), words = norm(text + ' ' + (casePage ? casePage.text : '')).split(/\s+/).filter(Boolean).length;
    const techs = pfTechs(n);
    return { name: name.slice(0, 80), text: String(text).slice(0, 600), n, tok: new Set(tokenize(full)), words, repo, demo, caseUrl, techs, problem: PF_PROBLEM.test(n), result: PF_RESULT.test(n), q: 0 };
  };
  const secs = home.sections || [], projects = [];
  const pi = secs.findIndex(s => PF_PROJ_H.test(norm(s.h)));
  if (pi >= 0) { for (let i = pi + 1; i < secs.length && secs[i].lvl > secs[pi].lvl; i++) projects.push(mk(secs[i].h, secs[i].text, secs[i].links)); }
  if (!projects.length) secs.filter(s => s.lvl >= 2 && !PF_GENERIC.test(norm(s.h)) && !PF_PROJ_H.test(norm(s.h))).forEach(s => {
    const hasLink = (s.links || []).some(l => { try { const u = new URL(l.url); return u.origin !== origin ? !PF_SOCIAL.test(u.hostname) : u.pathname.length > 1; } catch { return false; } });
    if (hasLink || (s.lvl >= 3 && s.text.length >= 80)) projects.push(mk(s.h, s.text, s.links));
  });
  if (!projects.length) pages.slice(1).filter(p => p.textLen >= 150 && PF_PROBLEM.test(norm(p.text)) || /proyect|project|case/i.test(p.url)).forEach(p => projects.push(mk(p.h1[0] || p.title || p.url, p.text.slice(0, 600), p.links)));
  const seen = new Set(); const list = projects.filter(p => { const k = norm(p.name); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 12);
  list.forEach(p => { p.q = ((p.words >= 25 ? 1 : 0) + (p.techs.length >= 2 ? 1 : 0) + (p.demo ? 1 : 0) + (p.repo ? 1 : 0) + (p.problem || p.result ? 1 : 0)) / 5; });
  const allN = norm(pages.map(p => p.text).join(' ')), lang = detectLangText(home.text || '') || null;
  return { projects: list, all: { n: allN, tok: new Set(tokenize(pages.map(p => p.text).join(' '))) }, techs: pfTechs(allN), lang, origin, home };
}

/* ---- Auditoría (capa A, sin IA) ---- */
function pfAudit(scan, M, cv) {
  const home = M.home, ch = [], P = M.projects, share = f => P.length ? P.filter(f).length / P.length : 0;
  const add = (id, cat, w, st, t, tip) => ch.push({ id, cat, w, st, t, tip: st === 'ok' ? '' : tip });
  const hn = norm((home.h1 || []).join(' ') + ' ' + (home.text || '').slice(0, 500) + ' ' + (home.title || ''));
  add('title', 'Primera impresión', 1, home.title && home.desc ? 'ok' : home.title || home.desc ? 'part' : 'bad', 'Título y descripción de la página', 'Agrega <title> y meta descripción con tu nombre y rol: es lo que ve quien te busca en Google o recibe el enlace.');
  add('role', 'Primera impresión', 2, PF_ROLEW.test(hn) ? 'ok' : 'bad', 'En los primeros segundos se entiende tu rol', 'Pon arriba, bien visible, quién eres y qué haces (ej. «Desarrollador backend · Node.js y PostgreSQL»). Quien revisa decide en pocos segundos.');
  const email = /[\w.+-]+@[\w-]+\.[\w.-]+/.test(home.text || '') || home.mailto, li = (home.links || []).some(l => /linkedin\.com/i.test(l.url));
  add('contact', 'Primera impresión', 2, email ? 'ok' : li ? 'part' : 'bad', 'Forma de contactarte', 'Muestra tu email y tu LinkedIn en la portada. Si cuesta contactarte, el portfolio no sirve.');
  const gh = (home.links || []).some(l => /github\.com\/[^/]+\/?$/i.test(l.url));
  add('github', 'Primera impresión', 1, gh ? 'ok' : 'part', 'Enlace a tu GitHub', 'Enlaza tu perfil de GitHub; en roles técnicos casi siempre lo revisan.');
  const cvl = (home.links || []).some(l => /\.pdf(\?|$)/i.test(l.url) || /\b(cv|curr[ií]culum|resume)\b/i.test(l.text));
  add('cv', 'Primera impresión', 1, cvl ? 'ok' : 'part', 'CV descargable', 'Agrega un botón «Descargar CV» con el mismo PDF que envías a las ofertas.');
  add('count', 'Proyectos', 2, P.length >= 3 ? 'ok' : P.length === 2 ? 'part' : 'bad', `Proyectos detectados: ${P.length}`, P.length ? 'Muestra al menos 3 proyectos propios (mejor pocos y buenos).' : 'No se detectaron proyectos. Usa un encabezado «Proyectos» y un título por cada uno para que se puedan leer.');
  const f = (id, w, t, pred, tip) => { if (!P.length) return; const s = share(pred); add(id, 'Proyectos', w, s >= 0.7 ? 'ok' : s >= 0.4 ? 'part' : 'bad', `${t} (${Math.round(s * 100)} % de tus proyectos)`, tip); };
  f('desc', 2, 'Descripción de cada proyecto', p => p.words >= 25, 'Describe cada proyecto en 2–4 frases: qué es, para quién y qué hiciste tú.');
  f('tech', 1, 'Tecnologías visibles en cada proyecto', p => p.techs.length >= 2, 'Lista el stack de cada proyecto con los mismos nombres que usan las ofertas (Node.js, PostgreSQL, Docker…).');
  f('demo', 2, 'Demo en vivo', p => !!p.demo, 'Publica una demo (Render, Vercel, Netlify, GitHub Pages) al menos de tus 2 mejores proyectos. Quien revisa casi nunca clona un repo.');
  f('repo', 1, 'Repositorio enlazado', p => !!p.repo, 'Enlaza el repositorio de GitHub de cada proyecto, con un README claro.');
  f('story', 2, 'Problema y resultado', p => p.problem || p.result, 'Cuenta qué problema resuelve y qué lograste (usuarios, tiempos, despliegue en producción, aprendizaje).');
  add('https', 'Calidad técnica', 1, scan.https ? 'ok' : 'bad', 'Conexión segura (HTTPS)', 'Publica el sitio con HTTPS; los navegadores marcan como «no seguro» el resto.');
  add('viewport', 'Calidad técnica', 1, home.viewport ? 'ok' : 'bad', 'Preparado para celular', 'Agrega <meta name="viewport"> y revisa el diseño en móvil: gran parte de las visitas vienen del teléfono.');
  const na = home.imgs ? home.imgsNoAlt / home.imgs : 0;
  add('alt', 'Calidad técnica', 1, na <= 0.2 ? 'ok' : na <= 0.5 ? 'part' : 'bad', home.imgs ? `Imágenes con texto alternativo (${home.imgs - home.imgsNoAlt} de ${home.imgs})` : 'Imágenes con texto alternativo', 'Agrega el atributo alt a las imágenes (accesibilidad y SEO).');
  const slow = home.ms > 3500 || home.bytes > 1.4e6 ? 'bad' : home.ms > 1500 || home.bytes > 800e3 ? 'part' : 'ok';
  add('speed', 'Calidad técnica', 1, slow, `Carga de la portada: ${home.ms ? (home.ms / 1000).toFixed(1) + ' s' : 'n/d'}`, 'Comprime las imágenes y evita archivos pesados: si tarda, la persona se va antes de ver tus proyectos.');
  const bad = (scan.checks || []).filter(c => (c.status === 0 || c.status >= 400) && ![401, 403, 429, 999].includes(c.status));
  add('broken', 'Calidad técnica', 2, bad.length ? 'bad' : 'ok', bad.length ? `Enlaces rotos: ${bad.length}` : 'Enlaces externos funcionando', bad.map(c => `${c.url} → ${c.status || c.error || 'sin respuesta'}${/github\.com/.test(c.url) && c.status === 404 ? ' (repo privado o mal escrito)' : ''}`).join(' · ') + ' Corrígelos o quítalos: una demo caída pesa más que no tener demo.');
  const spa = scan.pages.some(p => p.spaSuspect && !p.rendered), spaR = scan.rendered;
  add('spa', 'Calidad técnica', 2, spa ? 'bad' : spaR ? 'part' : 'ok', spa ? 'El contenido no se pudo leer sin JavaScript' : spaR ? 'El contenido solo aparece al ejecutar JavaScript' : 'Contenido legible directamente', 'Tu sitio carga el contenido con JavaScript: buscadores y herramientas simples pueden ver una página vacía. Considera renderizado en servidor o generación estática.');
  if (cv) {
    const web = [cv.basics && cv.basics.web, cv.basics && cv.basics.github].filter(Boolean).join(' ').toLowerCase(), h = pfHost(scan.url);
    add('cvlink', 'Coherencia con tu CV', 1, h && web.includes(h) ? 'ok' : 'part', 'Tu CV enlaza a este portfolio', 'Pon la URL de tu portfolio en el CV (sección de contacto). Hoy un reclutador no tiene cómo llegar a él.');
    const cvT = pfTechs(norm(cvText(cv))), miss = cvT.filter(t => !M.techs.includes(t)), cov = cvT.length ? 1 - miss.length / cvT.length : 1;
    add('cvtech', 'Coherencia con tu CV', 1, cov >= 0.7 ? 'ok' : cov >= 0.4 ? 'part' : 'bad', `Tecnologías del CV que el portfolio también muestra (${cvT.length - miss.length} de ${cvT.length})`, `Tu CV menciona ${miss.slice(0, 6).join(', ')} y el portfolio no. Muéstralas en algún proyecto o quítalas del CV si no las dominas.`);
  }
  const VAL = { ok: 1, part: 0.5, bad: 0 }, tw = ch.reduce((a, c) => a + c.w, 0) || 1;
  return { checks: ch, score: Math.round(100 * ch.reduce((a, c) => a + c.w * VAL[c.st], 0) / tw) };
}

/* ---- Veredicto frente a una oferta ---- */
function pfVerdict(offer, cv, scan) {
  const M = pfModel(scan), aud = pfAudit(scan, M, cv), R = alignReport(offer, cv), rest = { name: 'tu portfolio', n: M.all.n, tok: M.all.tok };
  const techReqs = R.reqs.filter(r => r.kind === 'kw' && r.kw && r.kw.cat !== 'lang' && r.kw.cat !== 'soft');
  const hit = (r, u) => presence(r.kw, u.n, u.tok) >= 0.6 || !!synHit(r.label, u);
  const ev = r => { const p = M.projects.find(p => hit(r, p)); if (p) return { lv: 'proj', p }; return hit(r, rest) ? { lv: 'mention' } : { lv: 'none' }; };
  const rows = techReqs.map(r => ({ r, e: ev(r) })), VL = { proj: 1, mention: 0.5, none: 0 }, tw = rows.reduce((a, x) => a + x.r.w, 0);
  const unreadable = M.all.n.length < 150;
  const pfEvid = unreadable || !tw ? null : Math.round(100 * rows.reduce((a, x) => a + x.r.w * VL[x.e.lv], 0) / tw);
  const wA = 0.55, wE = pfEvid == null ? 0 : 0.3, wQ = 0.15, tot = wA + wE + wQ;
  const score = Math.round((wA * R.score + wE * (pfEvid || 0) + wQ * aud.score) / tot);
  const rel = M.projects.map(p => ({ p, sc: rows.filter(x => x.e.p === p || hit(x.r, p)).reduce((a, x) => a + x.r.w, 0), labels: rows.filter(x => hit(x.r, p)).map(x => x.r.label) })).filter(x => x.sc > 0).sort((a, b) => b.sc - a.sc);
  const elimN = R.elimFail.filter(r => r.st === 'N'), yrsN = elimN.some(r => r.kind === 'years');
  let tier = score >= 70 ? 'go' : score >= 50 ? 'fix' : 'no'; if (elimN.length && tier === 'go') tier = 'fix'; if (yrsN && tier !== 'no') tier = 'fix';
  if (unreadable && tier === 'go') tier = 'fix';
  if (pfEvid != null && pfEvid < 20 && tier === 'go') tier = 'fix';
  if (pfEvid === 0 && rows.length >= 3) tier = 'no';
  if (yrsN && R.score < 60) tier = 'no';
  const adv = [], best = rel[0] && rel[0].p, bestName = best ? `«${best.name}»` : 'tu proyecto más cercano';
  if (unreadable) adv.push({ pri: 0, t: 'No se pudo leer el contenido de tu portfolio (probablemente se carga con JavaScript), así que no se pudo comprobar qué demuestra. Si quien lo revisa usa herramientas simples, tampoco lo verá: considera renderizado en servidor o una versión estática.' });
  if (yrsN) adv.push({ pri: 0, t: `${elimN.find(r => r.kind === 'years').label}: ${elimN.find(r => r.kind === 'years').why} Es un requisito eliminatorio y el portfolio no lo compensa del todo; si postulas, hazlo sabiendo que es un riesgo alto.` });
  const unshown = []; if (!unreadable) rows.filter(x => x.r.must && x.r.st !== 'N' && x.e.lv !== 'proj').forEach(x => unshown.push(x.r.label));
  if (unshown.length) adv.push({ pri: 1, t: `Tu CV dice ${unshown.slice(0, 6).map(l => '«' + l + '»').join(', ')} pero tu portfolio ${unshown.length > 1 ? 'no lo muestra' : 'no lo muestra'} en ningún proyecto. Agrega a ${bestName} qué hiciste con ${unshown.length > 1 ? 'cada uno' : 'eso'} y con qué resultado.` });
  if (!unreadable) rows.filter(x => x.r.must).sort((a, b) => b.r.w - a.r.w).forEach(x => {
    const L = x.r.label, inCv = x.r.st !== 'N';
    if (inCv) return;
    if (x.e.lv === 'proj') adv.push({ pri: 1, t: `Tu portfolio demuestra «${L}» (proyecto «${x.e.p.name}») pero tu CV no lo dice. Agrégalo a la viñeta de ese proyecto en el CV: sube tu alineación sin inventar nada.` });
    else if (x.e.lv === 'mention') adv.push({ pri: 2, t: `«${L}» aparece en tu portfolio pero no en el CV ni en un proyecto. Si lo usaste, súmalo a un proyecto y al CV.` });
    else adv.push({ pri: 2, t: `Obligatorio · «${L}» no aparece ni en tu CV ni en tu portfolio. Si lo manejas, muéstralo; si no, un proyecto pequeño que lo use puede cambiar este veredicto.` });
  });
  rows.filter(x => !x.r.must && x.e.lv === 'none').slice(0, 2).forEach(x => adv.push({ pri: 4, t: `Deseable · «${x.r.label}» no está en tu portfolio. Si lo sabes, mencionarlo en un proyecto suma.` }));
  if (best) {
    const gaps = [!best.demo && 'demo en vivo', !best.repo && 'repositorio', !(best.problem || best.result) && 'problema y resultado', best.words < 25 && 'una descripción más completa'].filter(Boolean);
    if (gaps.length) adv.push({ pri: 2, t: `${bestName} es tu proyecto más cercano a esta oferta y le falta: ${gaps.join(', ')}. Es el que más va a mirar quien revise.` });
    if (rel.length > 1 && M.projects[0] !== best) adv.push({ pri: 3, t: `Pon ${bestName} primero en tu portfolio: es el más relacionado con esta oferta (${rel[0].labels.slice(0, 4).join(', ')}).` });
    const cvWeb = cv.basics && cv.basics.web; if (best.caseUrl && cvWeb && pfHost(cvWeb) === pfHost(scan.url) && /^\/?$/.test((() => { try { return new URL(/^https?:/.test(cvWeb) ? cvWeb : 'https://' + cvWeb).pathname; } catch { return '/'; } })())) adv.push({ pri: 3, t: `Para esta oferta, enlaza desde el CV directamente a ${bestName} (${best.caseUrl}) y no solo a la portada.` });
  } else if (!M.projects.length && !unreadable) adv.push({ pri: 1, t: 'No se detectaron proyectos en tu portfolio: con esa base, esta oferta (y casi cualquiera) pierde fuerza. Primero agrega proyectos con encabezado y descripción.' });
  const ol = offerLang(offer); if (ol && M.lang && ol !== M.lang) adv.push({ pri: 3, t: `La oferta está en ${ol === 'en' ? 'inglés' : 'español'} y tu portfolio en ${M.lang === 'en' ? 'inglés' : 'español'}. Considera una versión en ${ol === 'en' ? 'inglés' : 'español'} (o al menos la portada y los proyectos que más se parecen).`, });
  aud.checks.filter(c => c.st === 'bad' && c.w >= 2 && !['count', 'desc', 'demo', 'story'].includes(c.id)).slice(0, 2).forEach(c => adv.push({ pri: 2, t: `${c.t}. ${c.tip}` }));
  if (isDesignOffer(offer)) adv.push({ pri: 3, t: 'Es un rol de diseño: además de esto, revisa la «Checklist de portafolio» (estructura de los casos de estudio).' });
  adv.sort((a, b) => a.pri - b.pri);
  const concl = { go: 'Con lo que muestran tu CV y tu portfolio, esta postulación tiene buenas bases: postula, y aplica los ajustes de abajo si te da el tiempo.', fix: 'Hay base, pero conviene corregir algunos puntos antes de enviar: los consejos de abajo son los que más cambian el resultado.', no: 'Hoy no se recomienda postular a esta oferta: faltan requisitos importantes o no están respaldados. Mejor invertir el tiempo en ofertas más alineadas o en reforzar lo que falta.' }[tier];
  return { tier, score, align: R.score, pfEvid, quality: aud.score, rows, rel: rel.slice(0, 3), adv: adv.slice(0, 9), concl, aud, M, R };
}

/* ---- Descarga desde el servidor ---- */
async function pfFetch(url) {
  const bases = [...new Set([SYNC.enabled && syncBase(), sameOrigin(), ((S.settings.radar || {}).bk || {}).url].filter(Boolean))]; let last = '';
  for (const b of bases) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 100000);
    try {
      const r = await fetch(b + '/api/portfolio', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(SYNC.key ? { Authorization: 'Bearer ' + SYNC.key } : {}) }, body: JSON.stringify({ url }), signal: ctl.signal });
      const j = await r.json().catch(() => ({})); if (r.ok && j.ok) return j;
      if ([400, 422, 429].includes(r.status)) { const e = new Error(j.error || 'No se pudo analizar.'); e.final = true; throw e; }
      last = r.status === 401 ? 'La clave de acceso del servidor fue rechazada (revisa Ajustes → Sincronización).' : (j.error || 'HTTP ' + r.status);
    } catch (e) { if (e.final) throw e; last = e.name === 'AbortError' ? 'El servidor tardó demasiado.' : 'No hay conexión con el servidor.'; }
    finally { clearTimeout(to); }
  }
  throw new Error((last || 'No hay servidor disponible.') + ' Inicia el servidor (carpeta server/: npm start) y vuelve a intentar.');
}

/* ---- Interfaz ---- */
const PF_TIER = { go: ['b-ok', '✅ Postula', 'var(--green)'], fix: ['b-warn', '🛠 Postula mejorando primero', 'var(--amber)'], no: ['b-bad', '⛔ No se recomienda por ahora', 'var(--rose)'] };
function pfChecksHtml(aud) {
  const ic = { ok: ['✓', 'var(--green)'], part: ['~', 'var(--amber)'], bad: ['✗', 'var(--rose)'] }, cats = [...new Set(aud.checks.map(c => c.cat))];
  return cats.map(cat => `<div class="al-cat"><b>${esc(cat)}</b>${aud.checks.filter(c => c.cat === cat).map(c => `<div style="display:flex;gap:8px;margin:6px 0;font-size:13px"><span style="color:${ic[c.st][1]};font-weight:700;width:14px">${ic[c.st][0]}</span><span>${esc(c.t)}${c.tip ? `<div class="muted" style="font-size:12px">${esc(c.tip)}</div>` : ''}</span></div>`).join('')}</div>`).join('');
}
function pfProjectsHtml(M) {
  if (!M.projects.length) return '<div class="muted" style="font-size:13px">No se detectaron proyectos.</div>';
  const b = (ok, t) => `<span class="badge ${ok ? 'b-ok' : 'b-bad'}" style="margin-right:4px">${ok ? '✓' : '✗'} ${t}</span>`;
  return M.projects.map(p => `<div style="padding:8px 0;border-top:1px solid var(--line)"><b>${esc(p.name)}</b> <span class="muted" style="font-size:12px">· ${p.techs.slice(0, 6).map(esc).join(', ') || 'sin tecnologías visibles'}</span><div style="margin-top:4px">${b(!!p.demo, 'demo')}${b(!!p.repo, 'repo')}${b(p.words >= 25, 'descripción')}${b(p.problem || p.result, 'problema/resultado')}</div></div>`).join('');
}
function pfVerdictHtml(V, offer, cv) {
  const t = PF_TIER[V.tier], sub = (l, v) => `<div style="text-align:center"><div style="font-size:20px;font-weight:700;color:${v == null ? 'var(--muted)' : bandColor(v)}">${v == null ? '—' : v + ' %'}</div><div class="muted" style="font-size:11.5px">${l}</div></div>`;
  const evl = { proj: '<span class="badge b-ok">en proyecto</span>', mention: '<span class="badge b-warn">solo mencionado</span>', none: '<span class="badge b-bad">no aparece</span>' }, cvl = { C: '<span class="badge b-ok">cumple</span>', P: '<span class="badge b-warn">parcial</span>', N: '<span class="badge b-bad">no evidenciado</span>' };
  return `<div class="al-top" style="margin:6px 0 10px"><div>${ringSvg({ pct: V.score / 100, color: t[2], center: V.score, sub: 'estimado', size: 104, stroke: 10, fs: 26 })}</div><div class="al-meta"><span class="badge ${t[0]}" style="font-size:13px">${t[1]}</span><div style="margin-top:6px;font-size:13.5px">${esc(V.concl)}</div></div></div>
  <div style="display:flex;gap:18px;justify-content:space-around;margin:8px 0 12px">${sub('CV ↔ oferta', V.align)}${sub('Portfolio demuestra', V.pfEvid)}${sub('Calidad del portfolio', V.quality)}</div>
  ${V.rel.length ? `<h4 style="margin:12px 0 4px">Proyectos a destacar en esta postulación</h4>${V.rel.map(x => `<div style="font-size:13px;margin:4px 0">• <b>${esc(x.p.name)}</b> <span class="muted">— cubre ${x.labels.slice(0, 5).map(esc).join(', ')}</span></div>`).join('')}` : ''}
  <h4 style="margin:14px 0 4px">Qué hacer para esta oferta</h4>${V.adv.length ? V.adv.map(a => `<div style="font-size:13px;margin:6px 0">→ ${esc(a.t)}</div>`).join('') : '<div class="muted" style="font-size:13px">Sin ajustes importantes.</div>'}
  ${V.rows.length ? `<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:600">Requisitos técnicos: CV vs portfolio</summary><table style="width:100%;font-size:12.5px;margin-top:6px;border-collapse:collapse"><tr class="muted"><td>Requisito</td><td>CV</td><td>Portfolio</td></tr>${V.rows.map(x => `<tr style="border-top:1px solid var(--line)"><td>${esc(x.r.label)}${x.r.must ? ' <small class="muted">(oblig.)</small>' : ''}</td><td>${cvl[x.r.st]}</td><td>${evl[x.e.lv]}${x.e.p ? ` <small class="muted">${esc(x.e.p.name)}</small>` : ''}</td></tr>`).join('')}</table></details>` : ''}
  <div class="muted" style="font-size:11.5px;margin-top:12px">Estimación orientativa: combina tu alineación de CV, lo que tu portfolio demuestra y su calidad. No predice la decisión de ninguna empresa.</div>`;
}
function openPortfolioAnalyzer(offerId) {
  const o = offerId ? getOffer(offerId) : null, cv = o ? (cvForOffer(o) || baseCvs()[0]) : baseCvs()[0], st = pfSt();
  const guess = st.url || (cv && cv.basics && cv.basics.web) || '';
  const box = openModal(`${modalHead('Analizar mi portfolio', o ? `${o.title} · ${o.company || ''}` : 'Auditoría general')}<div class="m-b">
    <div class="note"><i data-ic="info"></i><span>Pega la URL de tu portfolio. El servidor la descarga, lee tus proyectos y los compara con ${o ? 'esta oferta' : 'tu CV'}. No modifica nada en tu sitio.</span></div>
    <div style="display:flex;gap:8px;margin:10px 0"><input id="pfUrl" placeholder="https://tu-portfolio.com" value="${esc(guess)}" style="flex:1"><button class="btn btn-primary" id="pfGo">${st.scan ? 'Volver a analizar' : 'Analizar'}</button></div>
    <div id="pfMsg" class="muted" style="font-size:12.5px"></div><div id="pfOut"></div></div><div class="m-f"><button class="btn" data-act="close-modal">Cerrar</button></div>`, 'lg');
  const draw = () => {
    const sc = st.scan, out = $('#pfOut', box); if (!sc) { out.innerHTML = ''; return; }
    const days = Math.floor((Date.now() - (sc.at || 0)) / 864e5);
    let h = `<div class="muted" style="font-size:12px;margin:6px 0">Analizado ${days <= 0 ? 'hoy' : 'hace ' + days + ' día(s)'} · ${sc.pages.length} página(s) leída(s)${sc.rendered ? ' (con navegador)' : ''}${days > 14 ? ' · <b>puede estar desactualizado, vuelve a analizar</b>' : ''}</div>`;
    if (o && cv) { const V = pfVerdict(o, cv, sc); h += pfVerdictHtml(V, o, cv) + `<details style="margin-top:14px"><summary style="cursor:pointer;font-weight:600">Auditoría completa del portfolio (${V.aud.score} %)</summary><div style="margin-top:8px">${pfChecksHtml(V.aud)}<h4 style="margin:12px 0 2px">Proyectos detectados</h4>${pfProjectsHtml(V.M)}</div></details>`; }
    else { const M = pfModel(sc), A = pfAudit(sc, M, cv); h += `<div class="al-top" style="margin:8px 0"><div>${ringSvg({ pct: A.score / 100, color: bandColor(A.score), center: A.score, sub: 'calidad', size: 96, stroke: 10, fs: 24 })}</div><div class="al-meta"><b>Calidad de tu portfolio</b><div class="muted" style="font-size:12.5px">Abre una oferta y pulsa «Analizar mi portfolio» para ver el veredicto de esa postulación.</div></div></div>${pfChecksHtml(A)}<h4 style="margin:12px 0 2px">Proyectos detectados</h4>${pfProjectsHtml(M)}`; }
    if ((sc.notes || []).length) h += `<div class="muted" style="font-size:12px;margin-top:8px">Notas: ${sc.notes.map(esc).join(' · ')}</div>`;
    out.innerHTML = h;
  };
  draw();
  const go = async () => {
    const url = $('#pfUrl', box).value.trim(), btn = $('#pfGo', box), msg = $('#pfMsg', box); if (!url) return toast('Falta la URL', 'Pega el enlace de tu portfolio.', 'warn');
    btn.disabled = true; msg.textContent = 'Leyendo tu portfolio… puede tardar hasta un minuto si el sitio usa JavaScript.';
    try { const raw = await pfFetch(url); st.url = raw.url || url; st.scan = pfCompact(raw); persist(); msg.textContent = ''; draw(); }
    catch (e) { msg.innerHTML = `<span style="color:var(--rose)">${esc(e.message)}</span>`; }
    finally { btn.disabled = false; btn.textContent = 'Volver a analizar'; }
  };
  $('#pfGo', box).onclick = go; $('#pfUrl', box).addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
}
