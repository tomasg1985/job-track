/* ==========================================================================
   p13 · Sincronización entre dispositivos (servidor + PostgreSQL)
   El navegador sigue guardando en localStorage; el servidor es la copia compartida.
   ========================================================================== */
const SYNC_KEY = 'jobtrack.sync';
const SYNC = (() => { let c = {}; try { c = JSON.parse(localStorage.getItem(SYNC_KEY) || '{}'); } catch (e) { /* */ } return { url: '', key: '', enabled: false, version: 0, dirty: false, dismissed: false, ...c, status: 'off', last: 0, msg: '', busy: false, again: false }; })();
const syncSave = () => { try { localStorage.setItem(SYNC_KEY, JSON.stringify({ url: SYNC.url, key: SYNC.key, enabled: SYNC.enabled, version: SYNC.version, dirty: SYNC.dirty, dismissed: SYNC.dismissed })); } catch (e) { /* */ } };
const syncBase = () => String(SYNC.url || '').replace(/\/+$/, '');
const sameOrigin = () => /^https?:/.test(location.protocol) ? location.origin : '';
async function syncApi(path, opt = {}) {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000);
  try {
    const r = await fetch(syncBase() + path, { ...opt, signal: ctl.signal, headers: { Authorization: 'Bearer ' + SYNC.key, ...(opt.body ? { 'Content-Type': 'application/json' } : {}) } });
    let j = null; try { j = await r.json(); } catch (e) { /* */ } return { status: r.status, ok: r.ok, j: j || {} };
  } finally { clearTimeout(to); }
}
const syncPayload = () => { const d = deep(S); if (d.settings) { d.settings.llmKey = ''; if (d.settings.radar && d.settings.radar.bk) delete d.settings.radar.bk.url; } return d; };
const isDemoState = o => !o || (!(o.cvs || []).length && !(o.offers || []).length) || (!!o.demo && (o.cvs || []).every(c => c.demo));
const stSummary = o => { const n = o && o.cvs ? o.cvs.length : 0, m = o && o.offers ? o.offers.length : 0, t = Math.max(0, ...((o && o.cvs) || []).map(c => c.updatedAt || 0), ...((o && o.offers) || []).map(x => x.createdAt || 0)); return `${n} CV${n === 1 ? '' : 's'} · ${m} oferta${m === 1 ? '' : 's'}${t ? ' · último cambio ' + new Date(t).toLocaleString('es') : ''}`; };

const SYNC_TXT = { off: ['Sin sincronizar', 'Los datos solo viven en este navegador.'], ok: ['Sincronizado', ''], pending: ['Cambios pendientes', 'Se enviarán en unos segundos.'], syncing: ['Sincronizando…', ''], offline: ['Sin conexión', 'Tus cambios se guardan aquí y se enviarán al reconectar.'], auth: ['Clave rechazada', 'Vuelve a conectar con la clave de acceso.'], error: ['Error del servidor', ''], conflict: ['Conflicto', 'Hay cambios distintos en el servidor.'] };
function setStatus(st, msg) {
  SYNC.status = st; SYNC.msg = msg || '';
  const chip = $('#syncChip'); if (chip) { chip.hidden = !SYNC.enabled && st === 'off' && !sameOrigin(); chip.dataset.st = st; chip.title = (SYNC_TXT[st] || [''])[0] + (msg ? ' · ' + msg : ''); }
  renderSyncBox();
}
function renderSyncBox() {
  const box = $('#syncBox'); if (!box) return; const [t, d] = SYNC_TXT[SYNC.status] || ['', ''];
  const ago = SYNC.last ? `Última sincronización: ${new Date(SYNC.last).toLocaleTimeString('es')}.` : '';
  box.innerHTML = SYNC.enabled
    ? `<div class="sync-st" data-st="${SYNC.status}"><span class="dot"></span><b>${esc(t)}</b><small class="muted">${esc(SYNC.msg || d)} ${esc(ago)}</small></div><div class="muted" style="font-size:12.5px;margin:6px 0 14px">Servidor: ${esc(syncBase())}</div><div class="btn-group"><button class="btn btn-primary" data-act="sync-now">Sincronizar ahora</button><button class="btn" data-act="sync-off">Desconectar este dispositivo</button></div>`
    : `<form class="form" id="syncForm"><label>Dirección del servidor<input id="syncUrl" value="${esc(SYNC.url || sameOrigin())}" placeholder="https://jobtrack.onrender.com" autocomplete="off"></label><label>Clave de acceso<input id="syncPass" type="password" placeholder="La que definiste en ACCESS_KEY" autocomplete="current-password"></label><button class="btn btn-primary" type="submit">Conectar y sincronizar</button></form>`;
}
function syncAdopt(data, version) {
  const keep = { llm: S.settings.llmKey, bk: S.settings.radar.bk.url };
  try { localStorage.setItem(KEY + '.bak', JSON.stringify(S)); } catch (e) { /* */ }
  const D = DEFAULTS(), o = data, st = o.settings || {}, rd = st.radar || {};
  S = { ...D, ...o, goals: { ...D.goals, ...(o.goals || {}) }, settings: { ...D.settings, ...st, llmKey: keep.llm, auto: { ...D.settings.auto, ...(st.auto || {}) }, radar: { ...D.settings.radar, ...rd, bk: { ...D.settings.radar.bk, ...(rd.bk || {}), url: keep.bk } } } };
  SYNC.version = version; SYNC.dirty = false; syncSave();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* */ }
  cacheV++; MATCH_CACHE.clear(); IDF_CACHE = null; applyTheme(); renderCurrent();
}
function syncMerge(local, remote) {
  const by = (a, b, ts) => { const m = new Map(); [...(b || []), ...(a || [])].forEach(x => { const p = m.get(x.id); if (!p || ts(x) >= ts(p)) m.set(x.id, x); }); return [...m.values()]; };
  return { ...remote, ...local, cvs: by(local.cvs, remote.cvs, c => c.updatedAt || c.createdAt || 0), offers: by(local.offers, remote.offers, o => o.updatedAt || o.createdAt || 0), sends: { ...(remote.sends || {}), ...(local.sends || {}) }, interviews: by(local.interviews, remote.interviews, x => x.date || 0), demo: false };
}
function syncConflict(remote, fromConnect) {
  setStatus('conflict');
  const box = openModal(`${modalHead('¿Qué datos conservar?', 'Este dispositivo y el servidor tienen cambios distintos')}<div class="m-b">
    <div class="fx-sum" style="grid-template-columns:1fr 1fr"><div><small>Este dispositivo</small><b style="font-size:14px">${esc(stSummary(S))}</b></div><div><small>Servidor</small><b style="font-size:14px">${esc(stSummary(remote.data))}</b></div></div>
    <div class="note"><i data-ic="info"></i><span><b>Combinar</b> junta los CVs y ofertas de ambos (si un elemento está en los dos, gana el más reciente). Lo que hayas borrado en uno puede volver a aparecer. Antes de reemplazar algo, se guarda una copia local de seguridad.</span></div></div>
    <div class="m-f"><button class="btn" id="scServer">Usar los del servidor</button><button class="btn" id="scLocal">Usar los de este dispositivo</button><div class="spacer"></div><button class="btn btn-primary" id="scMerge">Combinar ambos</button></div>`, 'md');
  hydrateIcons(box);
  const fin = () => { closeModal(); };
  $('#scServer', box).onclick = () => { syncAdopt(remote.data, remote.version); setStatus('ok'); SYNC.last = Date.now(); fin(); toast('Datos del servidor cargados', 'Se guardó una copia previa en este navegador.', 'success'); };
  $('#scLocal', box).onclick = async () => { SYNC.version = remote.version; SYNC.dirty = true; syncSave(); fin(); await syncPush(); toast('Servidor actualizado', 'Ahora tiene los datos de este dispositivo.', 'success'); };
  $('#scMerge', box).onclick = async () => { const m = syncMerge(syncPayload(), remote.data); syncAdopt(m, remote.version); SYNC.dirty = true; syncSave(); fin(); await syncPush(); toast('Datos combinados', 'CVs y ofertas de ambos quedaron guardados.', 'success'); };
}
async function syncPush() {
  if (!SYNC.enabled) return; if (SYNC.busy) { SYNC.again = true; return; }
  SYNC.busy = true; setStatus('syncing');
  try {
    const r = await syncApi('/api/state', { method: 'PUT', body: JSON.stringify({ data: syncPayload(), baseVersion: SYNC.version }) });
    if (r.status === 409) syncConflict(r.j);
    else if (r.status === 401) setStatus('auth');
    else if (r.ok && r.j.ok) { SYNC.version = r.j.version; SYNC.dirty = SYNC.again; SYNC.last = Date.now(); syncSave(); setStatus('ok'); }
    else setStatus('error', r.j.error || 'Código ' + r.status);
  } catch (e) { setStatus('offline'); }
  finally { SYNC.busy = false; if (SYNC.again) { SYNC.again = false; syncPushSoon(); } }
}
const syncPushSoon = debounce(() => syncPush(), 1500);
function syncSchedule() { if (!SYNC.enabled) return; SYNC.dirty = true; syncSave(); if (SYNC.busy) SYNC.again = true; else { setStatus('pending'); syncPushSoon(); } }
async function syncPull() {
  if (!SYNC.enabled || SYNC.busy) return;
  try {
    const r = await syncApi('/api/state?since=' + SYNC.version);
    if (r.status === 401) return setStatus('auth');
    if (!r.ok) return setStatus('error', r.j.error);
    if (r.j.unchanged) { if (SYNC.dirty) syncPushSoon(); else { SYNC.last = Date.now(); setStatus('ok'); } return; }
    if (r.j.data == null) { if (!isDemoState(S)) { SYNC.version = 0; await syncPush(); } return; }
    if (SYNC.dirty) return syncConflict(r.j);
    syncAdopt(r.j.data, r.j.version); SYNC.last = Date.now(); setStatus('ok'); toast('Datos actualizados', 'Se cargaron los cambios hechos en otro dispositivo.', 'info');
  } catch (e) { setStatus('offline'); }
}
async function syncConnect(url, key) {
  SYNC.url = String(url || '').trim().replace(/\/+$/, ''); SYNC.key = String(key || '');
  if (!/^https?:\/\//.test(SYNC.url)) throw new Error('Escribe la dirección completa, con http:// o https://');
  let r; try { r = await syncApi('/api/state'); } catch (e) { throw new Error('No se pudo conectar con el servidor.'); }
  if (r.status === 401) throw new Error('Clave de acceso incorrecta.');
  if (r.status === 503) throw new Error(r.j.error || 'El servidor no está configurado.');
  if (!r.ok) throw new Error(r.j.error || 'El servidor respondió ' + r.status);
  SYNC.enabled = true; SYNC.dismissed = true;
  if (r.j.data == null) { SYNC.version = 0; SYNC.dirty = !isDemoState(S); syncSave(); if (SYNC.dirty) await syncPush(); else setStatus('ok'); return; }
  if (isDemoState(S)) { syncAdopt(r.j.data, r.j.version); SYNC.last = Date.now(); setStatus('ok'); toast('Conectado', 'Se cargaron tus datos desde el servidor.', 'success'); return; }
  SYNC.version = r.j.version; SYNC.dirty = true; syncSave(); syncConflict(r.j, true);
}
function syncPrompt() {
  const box = openModal(`${modalHead('Conectar con tu servidor', 'Para ver los mismos datos en tu PC y tu teléfono')}<form id="spForm"><div class="m-b form"><label>Dirección del servidor<input id="spUrl" value="${esc(sameOrigin())}" autocomplete="off"></label><label>Clave de acceso<input id="spKey" type="password" autocomplete="current-password" autofocus></label><small class="muted" id="spErr" style="color:var(--danger,#C0283F)"></small></div><div class="m-f"><button class="btn" type="button" id="spLater">Ahora no</button><div class="spacer"></div><button class="btn btn-primary" type="submit">Conectar</button></div></form>`);
  $('#spLater', box).onclick = () => { SYNC.dismissed = true; syncSave(); closeModal(); };
  $('#spForm', box).onsubmit = async e => { e.preventDefault(); const b = e.submitter; if (b) b.disabled = true; try { await syncConnect($('#spUrl', box).value, $('#spKey', box).value); if ($('#spUrl', box)) closeModal(); } catch (err) { $('#spErr', box).textContent = err.message; if (b) b.disabled = false; } };
}
async function syncBoot() {
  setStatus(SYNC.enabled ? 'syncing' : 'off');
  if (SYNC.enabled) { await syncPull(); if (SYNC.dirty && SYNC.status !== 'conflict') syncPushSoon(); }
  else if (sameOrigin() && !SYNC.dismissed) { try { const h = await (await fetch('/api/health')).json(); if (h && h.sync && h.sync.available && h.sync.needsKey !== undefined) syncPrompt(); } catch (e) { /* servidor sin sincronización */ } }
  setStatus(SYNC.status);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncPull(); });
  window.addEventListener('online', () => syncSchedule());
  setInterval(() => { if (!document.hidden) syncPull(); }, 45000);
}
const _rs0 = renderSettings; renderSettings = function () { _rs0(); renderSyncBox(); };
