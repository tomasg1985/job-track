/* ==========================================================================
   p11 · Sistema de diseño (referencia viva dentro de la app)
   ========================================================================== */
const DS_COLORS = [
  ['Marca', [['--ultra-50', 'Ultramar 50'], ['--ultra-100', 'Ultramar 100'], ['--ultra-400', 'Ultramar 400'], ['--ultra-500', 'Ultramar 500 · primario'], ['--ultra-600', 'Ultramar 600 · hover'], ['--ultra-700', 'Ultramar 700']]],
  ['Tinta (neutros)', [['--ink-950', 'Tinta 950 · barra lateral'], ['--ink-900', 'Tinta 900'], ['--ink-700', 'Tinta 700'], ['--ink-500', 'Tinta 500 · texto secundario'], ['--ink-400', 'Tinta 400 · texto terciario'], ['--ink-200', 'Tinta 200 · líneas'], ['--ink-50', 'Tinta 50 · fondo']]],
  ['Escala de puntaje ATS', [['--band-ok', '80–100 · listo para entrevista'], ['--band-hi', '76–79 · zona alta'], ['--band-mid', '60–75 · riesgo moderado'], ['--band-low', '< 60 · no pasa el filtro']]],
  ['Apoyo', [['--mint-500', 'Menta'], ['--sky-500', 'Cielo'], ['--violet-500', 'Violeta'], ['--amber-500', 'Ámbar'], ['--coral-500', 'Coral']]]
];
const DS_TYPE = [['--fs-3xl', 'Cifra grande', '40 px · Bricolage 600', 'h'], ['--fs-2xl', 'Cifra de tarjeta', '30 px · Bricolage 600', 'h'], ['--fs-xl', 'Título de pantalla', '24 px · Bricolage 600', 'h'], ['--fs-lg', 'Título de bloque', '19 px · Bricolage 600', 'h'], ['--fs-md', 'Subtítulo', '16 px · Instrument Sans 600', 'b'], ['--fs-base', 'Texto base: leer, comparar y decidir con calma', '14 px · Instrument Sans 400', 'b'], ['--fs-sm', 'Texto de apoyo, ayudas y etiquetas', '12.5 px · Instrument Sans 500', 'b'], ['--fs-xs', 'Notas mínimas', '11.5 px', 'b']];
function renderDS() {
  const box = $('#dsBody'); if (!box) return; const cs = getComputedStyle(document.documentElement);
  const val = v => cs.getPropertyValue(v).trim() || '';
  const hex = v => { const d = document.createElement('i'); d.style.color = `var(${v})`; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); const m = c.match(/\d+(\.\d+)?/g); return m ? '#' + m.slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join('').toUpperCase() : c; };
  box.innerHTML = `
  <article class="card ds-sec"><header class="card-h"><div><h3>Principios</h3><p>Cuatro reglas que explican las decisiones visuales de JobTrack</p></div></header>
    <div class="ds-pr">
      <div><b>El color significa algo</b><p>El color de marca guía las acciones. Los colores de puntaje (verde, azul, ámbar, coral) solo aparecen para decir qué tan cerca estás de pasar un filtro ATS: en anillos, barras, insignias y pasos del simulador.</p></div>
      <div><b>Una jerarquía de formas</b><p>Cuanto más grande el contenedor, más redondo: tarjetas 20 px, grupos 14 px, controles 10 px, etiquetas en píldora. Así se lee qué contiene a qué.</p></div>
      <div><b>Datos primero, decoración después</b><p>Sin degradados ni círculos de relleno. Las cifras usan números tabulares para que se alineen al compararlas.</p></div>
      <div><b>El CV es el protagonista</b><p>La vista previa del documento es una hoja blanca idéntica al PDF. Todo lo demás es una interfaz neutra que no compite con ella.</p></div>
    </div></article>
  <article class="card ds-sec"><header class="card-h"><div><h3>Color</h3><p>Se usan los tokens semánticos (--primary, --ok, --bad…); las primitivas solo para definir escalas</p></div></header>
    ${DS_COLORS.map(([g, list]) => `<div class="an-h" style="margin-top:14px">${g}</div><div class="ds-sw">${list.map(([v, n]) => `<div><i style="background:var(${v})"></i><b>${n}</b><small>${v} · ${hex(v)}</small></div>`).join('')}</div>`).join('')}
    <div class="an-h" style="margin-top:18px">Estados</div><div class="ds-states">${[['Correcto', 'ok'], ['Información', 'info'], ['Atención', 'warn'], ['Error', 'bad']].map(([n, k]) => `<div style="background:var(--${k}-bg);color:var(--${k})"><b>${n}</b><small>--${k} sobre --${k}-bg</small></div>`).join('')}</div>
  </article>
  <article class="card ds-sec"><header class="card-h"><div><h3>Tipografía</h3><p>Bricolage Grotesque para títulos y cifras; Instrument Sans para leer. Escala de razón ≈ 1,2</p></div></header>
    <div class="ds-type">${DS_TYPE.map(([t, s, m, f]) => `<div><span style="font:${f === 'h' ? '600' : '500'} var(${t})/1.2 var(${f === 'h' ? '--font-h' : '--font'})">${s}</span><small>${t} · ${m}</small></div>`).join('')}</div></article>
  <div class="grid" style="grid-template-columns:1fr 1fr;gap:20px">
  <article class="card ds-sec"><header class="card-h"><div><h3>Espaciado y forma</h3><p>Base de 4 px · radios por tamaño de contenedor</p></div></header>
    <div class="ds-sp">${[1, 2, 3, 4, 5, 6, 8, 10].map(n => `<div><i style="width:var(--s-${n});height:var(--s-${n})"></i><small>--s-${n} · ${n * 4}px</small></div>`).join('')}</div>
    <div class="ds-rad">${[['--r-xs', 'Etiqueta interna'], ['--r-sm', 'Control'], ['--r', 'Grupo'], ['--r-lg', 'Tarjeta'], ['--r-pill', 'Píldora']].map(([r, n]) => `<div><i style="border-radius:var(${r})"></i><b>${n}</b><small>${r}</small></div>`).join('')}</div>
    <div class="ds-el"><div style="box-shadow:var(--shadow-1)">Elevación 1</div><div style="box-shadow:var(--shadow)">Elevación 2</div><div style="box-shadow:var(--shadow-lg)">Elevación 3</div></div></article>
  <article class="card ds-sec"><header class="card-h"><div><h3>Escala de puntaje</h3><p>El componente más importante del producto: dice si tu CV pasa</p></div></header>
    <div class="ds-score">${[[92, 'Listo para entrevista'], [77, 'Zona alta · afina detalles'], [66, 'Riesgo moderado'], [41, 'No pasa el filtro']].map(([s, l]) => `<div>${ringSvg({ pct: s / 100, color: bandColor(s), center: s, size: 74, stroke: 8, fs: 18 })}<div><span class="badge ${bandOf(s).cls}">${l}</span><small>${s}/100</small></div></div>`).join('')}</div>
    <div class="note" style="margin-top:12px"><i data-ic="info"></i><span>Nunca se usa verde para algo que no sea “pasa” ni coral para algo que no sea “falla o error”.</span></div></article></div>
  <article class="card ds-sec"><header class="card-h"><div><h3>Componentes</h3><p>Los mismos que usa toda la aplicación</p></div></header>
    <div class="an-h">Botones</div><div class="btn-group ds-row"><button class="btn btn-primary">Guardar cambios</button><button class="btn">Cancelar</button><button class="btn btn-ghost">Ver detalle</button><button class="btn btn-danger">Eliminar CV</button><button class="btn" disabled>Deshabilitado</button><button class="btn btn-sm">Pequeño</button></div>
    <div class="an-h" style="margin-top:16px">Campos</div><div class="grid" style="grid-template-columns:repeat(3,1fr);gap:14px"><label>Puesto<input placeholder="Desarrollador backend"></label><label>Modalidad<select><option>Remoto</option><option>Híbrido</option></select></label><label>Resumen<textarea rows="2" placeholder="Dos líneas sobre ti"></textarea></label></div>
    <div class="an-h" style="margin-top:16px">Insignias, chips y etiquetas</div><div class="chips ds-row"><span class="badge b-ok">Procesada</span><span class="badge b-info">En espera</span><span class="badge b-warn">Riesgo</span><span class="badge b-bad">No pasa</span><span class="badge b-mute">N/D</span><span class="chip">IT</span><span class="chip toggle on">LinkedIn</span><span class="chip toggle">Indeed</span><span class="tag-chip tg-ok">Node.js</span><span class="tag-chip tg-mid">Docker</span><span class="tag-chip tg-no">Kubernetes</span></div>
    <div class="an-h" style="margin-top:16px">Avisos y estados vacíos</div><div class="grid" style="grid-template-columns:1fr 1fr;gap:14px"><div class="note warn"><i data-ic="info"></i><span><b>El servidor no responde.</b> Ejecuta <code>npm start</code> dentro de <code>server/</code> y vuelve a intentarlo.</span></div><div class="empty" style="padding:14px"><i data-ic="file"></i><p>Aún no tienes CVs. Sube un PDF o DOCX para empezar el análisis.</p></div></div>
    <div class="an-h" style="margin-top:16px">Pasos del simulador</div><div class="ats-flow"><div class="ats-step pass"><div class="ats-n">1</div><div class="ats-b"><h4>Recepción del archivo <span class="badge b-ok">✓ Pasa</span></h4><p>Estado correcto: borde verde.</p></div></div><div class="ats-step warn"><div class="ats-n">2</div><div class="ats-b"><h4>Extracción del texto <span class="badge b-warn">! Riesgo</span></h4><p>Estado de riesgo: borde ámbar.</p></div></div><div class="ats-step fail"><div class="ats-n">3</div><div class="ats-b"><h4>Filtros eliminatorios <span class="badge b-bad">✗ Falla</span></h4><p>Estado de falla: borde coral.</p></div></div></div>
  </article>
  <article class="card ds-sec"><header class="card-h"><div><h3>Voz y tono</h3><p>Texto de interfaz escrito para quien busca trabajo, no para quien programó el sistema</p></div></header>
    <div class="ds-voice"><div><b>Una acción, un nombre</b><p>Si el botón dice «Guardar cambios», el aviso dice «Cambios guardados». El mismo verbo en todo el flujo.</p></div><div><b>Los errores explican y orientan</b><p>«El servidor no responde. Ejecuta npm start…» en vez de «Error de conexión».</p></div><div><b>Lo vacío invita a actuar</b><p>«Aún no tienes CVs. Sube un PDF o DOCX para empezar.»</p></div><div><b>Sin promesas que no se cumplen</b><p>La auto-postulación «registra», no «envía». Se dice exactamente lo que ocurre.</p></div></div></article>`;
  hydrateIcons(box);
}
