// Descarga y extrae el contenido de un portfolio web (HTML) para que JobTrack lo analice.
// Seguridad: solo http(s), sin IPs privadas/locales (protege contra SSRF), tamaño y tiempo limitados.
import dns from 'node:dns/promises';
import net from 'node:net';
import * as cheerio from 'cheerio';

const UA = 'Mozilla/5.0 (compatible; JobTrack-PortfolioCheck/1.0; uso personal)';
const MAX_BYTES = 1_500_000, TIMEOUT = 12000, MAX_PAGES = 8, MAX_EXT = 12;

const privateIp = ip => {
  if (net.isIPv4(ip)) { const [a, b] = ip.split('.').map(Number); return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224; }
  if (net.isIPv6(ip)) { const x = ip.toLowerCase(); return x === '::1' || x === '::' || x.startsWith('fc') || x.startsWith('fd') || x.startsWith('fe80') || (x.startsWith('::ffff:') && privateIp(x.slice(7))); }
  return true;
};
export async function safeUrl(raw) {
  let u; try { u = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw); } catch { throw new Error('La URL no es válida.'); }
  if (!/^https?:$/.test(u.protocol)) throw new Error('Solo se permiten enlaces http o https.');
  if (u.username || u.password) throw new Error('La URL no puede incluir usuario ni contraseña.');
  if (process.env.PF_ALLOW_LOCAL === '1') return u; // solo para pruebas automáticas
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (/^localhost$|\.local$|\.internal$/i.test(host)) throw new Error('No se permiten direcciones locales.');
  const ips = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true }).catch(() => { throw new Error('No se pudo resolver el dominio: ' + host); })).map(a => a.address);
  if (!ips.length || ips.some(privateIp)) throw new Error('No se permiten direcciones locales o privadas.');
  return u;
}

// Una petición con redirecciones manuales (cada salto se vuelve a validar).
async function fetchLimited(url, { method = 'GET', accept = 'text/html,*/*;q=0.8' } = {}) {
  let cur = await safeUrl(url);
  for (let hop = 0; hop < 5; hop++) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), TIMEOUT), t0 = Date.now();
    try {
      const r = await fetch(cur, { method, redirect: 'manual', headers: { 'user-agent': UA, accept, 'accept-language': 'es,en;q=0.8' }, signal: c.signal });
      if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { cur = await safeUrl(new URL(r.headers.get('location'), cur).href); continue; }
      let body = '';
      if (method === 'GET' && /text\/html|application\/xhtml|text\/plain/i.test(r.headers.get('content-type') || 'text/html')) {
        const reader = r.body.getReader(), dec = new TextDecoder(); let n = 0;
        for (;;) { const { done, value } = await reader.read(); if (done) break; n += value.length; body += dec.decode(value, { stream: true }); if (n > MAX_BYTES) { await reader.cancel(); break; } }
        return { status: r.status, url: cur.href, body, bytes: n, ms: Date.now() - t0, type: r.headers.get('content-type') || '' };
      }
      if (method === 'GET') await r.body?.cancel();
      return { status: r.status, url: cur.href, body, bytes: 0, ms: Date.now() - t0, type: r.headers.get('content-type') || '' };
    } catch (e) { const code = e.cause && e.cause.code; throw new Error(e.name === 'AbortError' ? 'El sitio tardó demasiado en responder' : code === 'ENOTFOUND' ? 'No se encontró el dominio' : code === 'ECONNREFUSED' || e.message === 'fetch failed' ? 'No se pudo conectar con el sitio' : e.message); }
    finally { clearTimeout(t); }
  }
  throw new Error('Demasiadas redirecciones');
}

const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
const HEAD = 'h1,h2,h3,h4';

// Secciones: cada encabezado con el texto y los enlaces de su "tarjeta".
function sectionsOf($, base) {
  const out = [];
  $(HEAD).each((_, el) => {
    const h = $(el), title = clean(h.text()); if (!title || title.length > 140) return;
    let box = h;
    while (box.parent().length && !box.parent().is('body,html,main') && box.parent().find(HEAD).length === 1) box = box.parent();
    let text, links;
    if (box.is(el)) { // estructura plana: texto hermano hasta el siguiente encabezado
      const sib = h.nextUntil(HEAD); text = clean(sib.text()); links = sib.find('a[href]').add(sib.filter('a[href]'));
    } else { const c = box.clone(); c.find(HEAD).first().remove(); text = clean(c.text()); links = box.find('a[href]'); }
    const ls = []; links.each((_, a) => { const href = $(a).attr('href'); if (!href || /^(#|javascript:)/i.test(href)) return; try { ls.push({ url: new URL(href, base).href, text: clean($(a).text()).slice(0, 60) }); } catch { /* */ } });
    out.push({ h: title, lvl: +el.tagName[1], text: text.slice(0, 1200), links: ls.slice(0, 8) });
  });
  return out.slice(0, 60);
}

export function extractPage(html, pageUrl, ms = 0, bytes = 0) {
  const $ = cheerio.load(html), base = pageUrl;
  const scripts = $('script[src]').length, root = $('#root,#app,#__next,#__nuxt,app-root').length > 0;
  const metas = n => clean($(`meta[name="${n}"],meta[property="${n}"]`).attr('content'));
  const secs = sectionsOf($, base);
  $('script,style,noscript,svg,template,iframe').remove();
  const text = clean($('body').text());
  const links = []; $('a[href]').each((_, a) => { const href = $(a).attr('href'); if (!href || /^(#|javascript:)/i.test(href)) return; try { const u = new URL(href, base); links.push({ url: u.href, text: clean($(a).text()).slice(0, 60) }); } catch { /* */ } });
  const imgs = $('img'), noAlt = imgs.filter((_, i) => !clean($(i).attr('alt'))).length;
  return {
    url: pageUrl, title: clean($('title').first().text()), desc: metas('description') || metas('og:description'), ogImage: !!metas('og:image'),
    lang: clean($('html').attr('lang')).slice(0, 8), viewport: $('meta[name="viewport"]').length > 0,
    h1: $('h1').map((_, e) => clean($(e).text())).get().slice(0, 3), text: text.slice(0, 9000), textLen: text.length,
    sections: secs, links: links.slice(0, 200), imgs: imgs.length, imgsNoAlt: noAlt, scripts, spaSuspect: root && text.length < 400 || (scripts > 3 && text.length < 200),
    ms, bytes, mailto: $('a[href^="mailto:"]').length > 0
  };
}

const PROJ_PATH = /(proyect|project|work|trabajo|case|caso|portfolio|portafolio|works|p\/)/i;
const SKIP_PATH = /(\.(pdf|png|jpe?g|gif|svg|webp|zip|mp4)$|\/(blog|tag|category|wp-admin|wp-json|feed)\b|^mailto:|^tel:)/i;

export async function crawlPortfolio(rawUrl, { getHtml } = {}) {
  const start = await safeUrl(rawUrl), origin = start.origin, pages = [], seen = new Set(), notes = [];
  const queue = [start.href];
  const visit = async href => {
    const key = href.replace(/#.*$/, '').replace(/\/$/, ''); if (seen.has(key)) return null; seen.add(key);
    const r = await fetchLimited(href);
    if (r.status >= 400) { notes.push(`${href} respondió HTTP ${r.status}`); return { fail: r.status }; }
    let p = extractPage(r.body, r.url, r.ms, r.bytes);
    if (p.spaSuspect && getHtml) { // sitio hecho con JavaScript: se intenta con navegador real
      try { const h = await getHtml(r.url, {}); const q = extractPage(h, r.url, r.ms, r.bytes); if (q.textLen > p.textLen) { q.rendered = true; p = q; } } catch { notes.push('Este sitio carga su contenido con JavaScript y no se pudo abrir con navegador (instala Chromium: npx playwright install chromium).'); }
    }
    pages.push(p); return p;
  };
  const first = await visit(queue.shift());
  if (!first || first.fail) throw new Error(first ? `La página respondió HTTP ${first.fail}.` : 'No se pudo abrir la página.');
  // enlaces internos (incluye los de cada tarjeta), priorizando los que parecen proyectos
  const cand = new Map();
  const consider = l => { try { const u = new URL(l.url); if (u.origin !== origin || SKIP_PATH.test(u.pathname + u.search)) return; const k = u.href.replace(/#.*$/, '').replace(/\/$/, ''); if (k === start.href.replace(/\/$/, '') || seen.has(k)) return; cand.set(k, (cand.get(k) || 0) + (PROJ_PATH.test(u.pathname) ? 2 : 1)); } catch { /* */ } };
  first.links.forEach(consider);
  const next = [...cand.entries()].sort((a, b) => b[1] - a[1]).slice(0, MAX_PAGES - 1).map(x => x[0]);
  for (const h of next) { try { const p = await visit(h); if (p && !p.fail) p.links.forEach(consider); } catch (e) { notes.push(`${h}: ${e.message}`); } }
  // comprobación de enlaces externos (demos y repos)
  const ext = new Map(); pages.forEach(p => { [...p.links, ...p.sections.flatMap(s => s.links)].forEach(l => { try { const u = new URL(l.url); if (u.origin === origin || !/^https?:$/.test(u.protocol)) return; if (/(linkedin\.com|twitter\.com|x\.com|instagram\.com|facebook\.com|wa\.me|whatsapp|mailto)/i.test(u.hostname)) return; ext.set(u.href.replace(/#.*$/, ''), 1); } catch { /* */ } }); });
  const checks = [];
  for (const u of [...ext.keys()].slice(0, MAX_EXT)) {
    try { let r = await fetchLimited(u, { method: 'HEAD' }); if (r.status === 405 || r.status === 403 || r.status === 501) r = await fetchLimited(u, { method: 'GET' }); checks.push({ url: u, status: r.status, ms: r.ms }); }
    catch (e) { checks.push({ url: u, status: 0, error: e.message }); }
  }
  return { ok: true, url: start.href, at: Date.now(), https: start.protocol === 'https:', pages, checks, notes, rendered: pages.some(p => p.rendered) };
}
