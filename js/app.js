/* =========================================================
   Núcleo de la app: DOM helpers, tooltips explicativos,
   gráficos SVG, ejercicios, temas y navegación.
   ========================================================= */
(function () {
  'use strict';

  // ---------- DOM helpers ----------
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    applyAttrs(el, attrs);
    append(el, kids);
    return el;
  }
  const SVGNS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, ...kids) {
    const el = document.createElementNS(SVGNS, tag);
    applyAttrs(el, attrs, true);
    append(el, kids);
    return el;
  }
  function applyAttrs(el, attrs, isSvg) {
    if (!attrs) return;
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'tip') tip(el, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'class' && isSvg) el.setAttribute('class', v);
      else if (k === 'class') el.className = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  function append(el, kids) {
    for (const k of kids.flat(Infinity)) {
      if (k === null || k === undefined || k === false) continue;
      el.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
    }
  }

  // ---------- Tooltips explicativos ----------
  // tip(el, {title, body, tag}) — body puede ser string (HTML) o función que devuelve string.
  const TIPS = new WeakMap();
  function tip(el, t) { TIPS.set(el, t); el.classList.add('has-tip'); return el; }
  let tipBox, hotEl = null, pinned = false;
  function initTips() {
    tipBox = h('div', { class: 'tipbox', role: 'tooltip' });
    document.body.appendChild(tipBox);
    const findTip = (node) => {
      while (node && node !== document.body) {
        if (TIPS.has(node)) return node;
        node = node.parentNode;
      }
      return null;
    };
    document.addEventListener('mouseover', (e) => {
      if (pinned) return;
      const el = findTip(e.target);
      if (el !== hotEl) { setHot(el); }
    });
    document.addEventListener('mousemove', (e) => { if (hotEl && !pinned) place(e.clientX, e.clientY); });
    // táctil: tocar para fijar/soltar
    document.addEventListener('click', (e) => {
      const el = findTip(e.target);
      if (e.pointerType === 'mouse' || (e.pointerType === undefined && !('ontouchstart' in window))) return;
      if (el) { pinned = true; setHot(el); const r = el.getBoundingClientRect(); place(r.left + r.width / 2, r.bottom); }
      else { pinned = false; setHot(null); }
    });
    window.addEventListener('scroll', () => { if (!pinned) setHot(null); }, { passive: true });
  }
  function setHot(el) {
    if (hotEl) hotEl.classList.remove('tip-hot');
    hotEl = el;
    if (!el) { tipBox.classList.remove('show'); return; }
    el.classList.add('tip-hot');
    const t = TIPS.get(el);
    const body = typeof t.body === 'function' ? t.body() : t.body;
    tipBox.innerHTML = (t.tag ? `<div class="tip-tag">${t.tag}</div>` : '') +
      (t.title ? `<div class="tip-title">${t.title}</div>` : '') +
      (body ? `<div class="tip-body">${body}</div>` : '');
    tipBox.classList.add('show');
  }
  function place(x, y) {
    const pad = 14, w = tipBox.offsetWidth, hh = tipBox.offsetHeight;
    let left = x + pad, top = y + pad;
    if (left + w > window.innerWidth - 8) left = x - w - pad;
    if (left < 8) left = 8;
    if (top + hh > window.innerHeight - 8) top = y - hh - pad;
    if (top < 8) top = 8;
    tipBox.style.left = left + 'px'; tipBox.style.top = top + 'px';
  }

  // ---------- Fórmulas con términos explicables ----------
  // parts: string | {t: 'html', title, body, cls}
  function formula(parts, cls = '') {
    return h('div', { class: 'formula ' + cls }, parts.map((p) => {
      if (typeof p === 'string') return h('span', { class: 'f-op', html: p });
      return h('span', { class: 'f-term ' + (p.cls || ''), html: p.t, tip: { title: p.title, body: p.body, tag: p.tag || tx('Fórmula', 'Formula') } });
    }));
  }

  // ---------- Escalas y ejes ----------
  function scale(d0, d1, r0, r1) {
    const f = (v) => r0 + (v - d0) / (d1 - d0) * (r1 - r0);
    f.inv = (p) => d0 + (p - r0) / (r1 - r0) * (d1 - d0);
    f.domain = [d0, d1];
    return f;
  }
  function niceTicks(lo, hi, count = 6) {
    const span = hi - lo; if (span <= 0) return [lo];
    const step0 = span / count, mag = 10 ** Math.floor(Math.log10(step0));
    const err = step0 / mag;
    const step = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * mag;
    const out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(+v.toFixed(10));
    return out;
  }
  /** Crea un lienzo SVG con márgenes y ejes. */
  function chart({ w = 640, h: H = 320, m = { t: 16, r: 16, b: 44, l: 56 }, x, y, xLabel, yLabel, xTicks, yTicks, xFmt, yFmt, grid = true }) {
    // En pantallas angostas se dibuja más angosto (misma altura) para que el texto no quede diminuto
    if (window.innerWidth < 600 && w >= 600) w = 440;
    const svg = s('svg', { viewBox: `0 0 ${w} ${H}`, class: 'chart', preserveAspectRatio: 'xMidYMid meet' });
    const X = scale(x[0], x[1], m.l, w - m.r), Y = scale(y[0], y[1], H - m.b, m.t);
    const gGrid = s('g', { class: 'grid' }), gAx = s('g', { class: 'axis' });
    const xt = xTicks || niceTicks(x[0], x[1], Math.max(3, Math.round((w - m.l - m.r) / 90)));
    const yt = yTicks || niceTicks(y[0], y[1], 5);
    xt.forEach((t) => {
      if (grid) gGrid.appendChild(s('line', { x1: X(t), x2: X(t), y1: m.t, y2: H - m.b }));
      gAx.appendChild(s('text', { x: X(t), y: H - m.b + 18, 'text-anchor': 'middle' }, xFmt ? xFmt(t) : Stats.fmt(t, Number.isInteger(t) ? 0 : 1)));
    });
    yt.forEach((t) => {
      if (grid) gGrid.appendChild(s('line', { x1: m.l, x2: w - m.r, y1: Y(t), y2: Y(t) }));
      gAx.appendChild(s('text', { x: m.l - 8, y: Y(t) + 4, 'text-anchor': 'end' }, yFmt ? yFmt(t) : Stats.fmt(t, Number.isInteger(t) ? 0 : 2)));
    });
    gAx.appendChild(s('line', { x1: m.l, x2: w - m.r, y1: H - m.b, y2: H - m.b, class: 'baseline' }));
    if (xLabel) gAx.appendChild(s('text', { x: (m.l + w - m.r) / 2, y: H - 6, 'text-anchor': 'middle', class: 'axis-label', style: xLabel.length * 7.6 > w ? `font-size:${Math.max(10, w / xLabel.length * 1.85).toFixed(1)}px` : null }, xLabel));
    if (yLabel) gAx.appendChild(s('text', { x: -(m.t + H - m.b) / 2, y: 14, transform: 'rotate(-90)', 'text-anchor': 'middle', class: 'axis-label' }, yLabel));
    svg.append(gGrid, gAx);
    const plot = s('g', { class: 'plot' });
    svg.appendChild(plot);
    return { svg, X, Y, plot, w, H, m };
  }
  function pathFrom(pts) { return pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(''); }

  // ---------- Componentes ----------
  function card(title, ...kids) { return h('section', { class: 'card' }, title ? h('h3', null, title) : null, kids); }

  // ---------- Profundidad dentro de un módulo ----------
  // 1 = Esencial (lo mínimo para avanzar), 2 = Profundiza, 3 = Detalle técnico
  const DEPTH = {
    1: { label: tx('Esencial', 'Essential'), icon: '●', body: tx('Lo mínimo que necesitas para entender este tema y avanzar al siguiente.', 'The minimum you need to understand this topic and move on to the next one.') },
    2: { label: tx('Profundiza', 'Go deeper'), icon: '◆', body: tx('Amplía la comprensión: fórmulas, matices e interpretación más fina. Útil, pero puedes volver después.', 'Broadens your understanding: formulas, nuances and finer interpretation. Useful, but you can come back to it later.') },
    3: { label: tx('Detalle técnico', 'Technical detail'), icon: '▲', body: tx('Aspectos matemáticos o técnicos. Para quienes quieren saber "cómo funciona por dentro".', 'Mathematical or technical aspects, for those who want to know "how it works inside".') },
  };
  function dcard(d, title, ...kids) { return depth(d, card(title, ...kids)); }
  function depth(d, el) {
    el.classList.add('depth-' + d);
    el.dataset.depth = d;
    const info = DEPTH[d];
    const badge = h('span', { class: 'depth-badge d' + d, tip: { tag: tx('Nivel de profundidad', 'Depth level'), title: info.icon + ' ' + info.label, body: info.body } }, info.icon + ' ' + info.label);
    el.insertBefore(badge, el.firstChild);
    return el;
  }
  function lead(html) { return h('p', { class: 'lead', html }); }
  function callout(kind, html) { return h('div', { class: 'callout ' + kind, html }); }
  function slider({ label, min, max, step, value, onInput, fmt }) {
    const out = h('output', null, fmt ? fmt(value) : value);
    const inp = h('input', { type: 'range', min, max, step, value });
    inp.addEventListener('input', () => { const v = +inp.value; out.textContent = fmt ? fmt(v) : v; onInput(v); });
    return h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, label), inp, out);
  }
  function select(options, value, onChange, cls = '') {
    const el = h('select', { class: cls, onchange: () => onChange(el.value) },
      options.map((o) => h('option', { value: o.value, selected: o.value === value }, o.label)));
    return el;
  }
  function button(label, onClick, cls = '') { return h('button', { class: 'btn ' + cls, onclick: onClick, type: 'button' }, label); }
  function stat(label, value, tipObj) { return h('div', { class: 'stat', tip: tipObj }, h('div', { class: 'stat-v' }, value), h('div', { class: 'stat-l' }, label)); }

  /**
   * Ejercicio de opción múltiple. La estructura es fija, el contenido
   * viene del tema activo.
   */
  function exercise({ title = tx('Ejercicio', 'Exercise'), question, options, hint }) {
    const fb = h('div', { class: 'ex-feedback' });
    const opts = options.map((o, i) => {
      const b = h('button', { class: 'ex-opt', type: 'button' }, h('span', { class: 'ex-letter' }, 'ABCDE'[i]), h('span', { html: o.text }));
      b.addEventListener('click', () => {
        opts.forEach((x) => x.classList.remove('picked'));
        b.classList.add('picked');
        b.classList.toggle('right', !!o.correct);
        b.classList.toggle('wrong', !o.correct);
        fb.className = 'ex-feedback show ' + (o.correct ? 'ok' : 'no');
        fb.innerHTML = (o.correct ? tx('<strong>¡Correcto!</strong> ', '<strong>Correct!</strong> ') : tx('<strong>No exactamente.</strong> ', '<strong>Not quite.</strong> ')) + (o.why || '');
      });
      return b;
    });
    return h('section', { class: 'card exercise' },
      h('div', { class: 'ex-head' }, h('span', { class: 'ex-badge' }, '✎'), h('h3', null, title)),
      h('p', { class: 'ex-q', html: question }),
      hint ? h('p', { class: 'ex-hint', html: hint }) : null,
      h('div', { class: 'ex-opts' }, opts), fb);
  }
  function shuffle(arr, seed) { const r = Stats.rng(seed); const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = r.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ---------- Estado: tema ----------
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } },
  };
  let themeId = store.get('ecs-theme');
  const theme = () => Themes.byId(themeId);
  function setTheme(id) { themeId = id; store.set('ecs-theme', id); renderHeader(); route(); }

  // ---------- Módulos y navegación ----------
  const MODULES = [];
  function register(mod) { MODULES.push(mod); }

  // ---------- Progreso (módulos visitados) ----------
  function visited() { try { return JSON.parse(store.get('ecs-visited') || '[]'); } catch (e) { return []; } }
  function markVisited(id) { const v = visited(); if (!v.includes(id)) { v.push(id); store.set('ecs-visited', JSON.stringify(v)); } }

  function basalDots(id) {
    const b = Curriculum.basal(id);
    return h('span', { class: 'basal-dots b' + b }, [1, 2, 3, 4, 5].map((i) => h('i', { class: i <= b ? 'on' : '' })));
  }

  const ico = (name, size) => h('span', { class: 'ico', html: Icons.svg(name, size) });

  /** Siguiente módulo recomendado: el primero disponible que aún no se ha abierto. */
  /** Ruta de estudio elegida en la portada, o null si se sigue el programa completo. */
  function studyRoute() { return Curriculum.ROUTES.find((r) => r.id === store.get('ecs-route')) || null; }
  function setRoute(id) { store.set('ecs-route', id || ''); renderHeader(); renderNav(); }
  function continueNode() {
    const seen = visited(), ready = Curriculum.ordered(), R = studyRoute();
    // al terminar la ruta, continúa con el módulo que ella misma sugiere
    const inRoute = R && R.mods.concat(R.after.filter((p) => Curriculum.byId(p))).find((id) => !seen.includes(id));
    if (inRoute) return Curriculum.byId(inRoute);
    return ready.find((n) => !seen.includes(n.id)) || ready[ready.length - 1];
  }
  /** Estado de un nivel: completado, en curso o pendiente. */
  function levelStatus(L) {
    const seen = visited(), mods = Curriculum.NODES.filter((n) => n.level === L.n && n.status === 'ready');
    const done = mods.filter((n) => seen.includes(n.id)).length;
    const status = mods.length && done === mods.length ? 'done' : (done > 0 || continueNode().level === L.n) ? 'progress' : 'pending';
    return { done, total: mods.length, status, label: { done: tx('Completado', 'Completed'), progress: tx('En curso', 'In progress'), pending: tx('Pendiente', 'Pending') }[status] };
  }

  // ---------- Panel lateral: barra de niveles + índice plegable ----------
  let panelLevel = null;
  let navCollapsed = store.get('ecs-nav') === 'min';
  function applyNavMode() { document.body.classList.toggle('nav-min', navCollapsed); }
  // La dirección puede llevar un lugar dentro de la página: #modulo/f3 (ficha), #modulo/s2 (sección), #glosario/icc (término)
  const hashParts = () => location.hash.slice(1).split('/');
  function currentNode() { return Curriculum.byId(hashParts()[0]); }

  function renderNav() {
    const nav = document.getElementById('nav');
    nav.innerHTML = '';
    const cur = currentNode(), seen = visited();
    const lvl = panelLevel || (cur ? cur.level : continueNode().level);
    const bar = h('div', { class: 'lvlbar' },
      h('button', { type: 'button', class: 'lvl-toggle', 'aria-label': navCollapsed ? tx('Mostrar el índice', 'Show the index') : tx('Plegar el índice', 'Collapse the index'),
        tip: { tag: tx('Índice', 'Index'), title: navCollapsed ? tx('Mostrar el índice', 'Show the index') : tx('Plegar el índice', 'Collapse the index'), body: tx('Puedes plegar el índice para leer con más espacio. La barra de niveles queda visible.', 'You can collapse the index to read with more space. The level bar stays visible.') },
        onclick: () => { navCollapsed = !navCollapsed; store.set('ecs-nav', navCollapsed ? 'min' : 'full'); applyNavMode(); renderNav(); } }, ico('panel', 20)),
      Curriculum.LEVELS.map((L) => {
        const st = levelStatus(L);
        return h('button', { type: 'button', class: `lvl-btn lv${L.n} ${st.status}${L.n === lvl ? ' on' : ''}`, 'aria-label': tx(`Nivel ${L.n}: ${L.name}`, `Level ${L.n}: ${L.name}`),
          tip: { tag: tx(`Nivel ${L.n} · ${st.label}`, `Level ${L.n} · ${st.label}`), title: L.name, body: tx(`${st.done} de ${st.total} módulos abiertos.`, `${st.done} of ${st.total} modules opened.`) },
          onclick: () => { panelLevel = L.n; if (navCollapsed) { navCollapsed = false; store.set('ecs-nav', 'full'); applyNavMode(); } renderNav(); } }, String(L.n));
      }));
    const L = Curriculum.LEVELS[lvl - 1], st = levelStatus(L);
    const panel = h('div', { class: `lvlpanel lv${lvl}` },
      h('div', { class: 'lp-head' }, h('span', { class: 'lp-kicker' }, tx(`Nivel ${L.n} · ${st.label}`, `Level ${L.n} · ${st.label}`)), h('strong', null, L.name)),
      h('ol', { class: 'lp-list' }, Curriculum.NODES.filter((n) => n.level === L.n).map((n) => {
        const isCur = cur && cur.id === n.id, done = seen.includes(n.id);
        const li = h('li', { class: 'lp-item' + (isCur ? ' current' : '') + (done ? ' done' : '') + (n.status === 'soon' ? ' soon' : '') },
          h('a', { href: '#' + n.id }, h('span', { class: 'lp-dot' }, done && !isCur ? ico('check', 12) : null), h('span', { class: 'lp-code' }, n.code), h('span', { class: 'lp-title' }, n.title)));
        if (isCur) li.appendChild(h('ol', { class: 'lp-sections', id: 'lp-sections' }));
        return li;
      })),
      h('a', { class: 'lp-foot', href: '#inicio' }, tx('Ver el programa completo', 'See the full program'), ico('arrowRight', 16)),
      h('div', { class: 'lp-tools' }, h('span', { class: 'lp-kicker' }, tx('Herramientas', 'Tools')),
        MODULES.filter((m) => m.group === 'tools').map((m) => h('a', { href: '#' + m.id }, ico(m.icon, 18), m.title)), h('a', { href: '#autor' }, ico('user', 18), tx('Sobre el autor', 'About the author'))));
    nav.append(bar, panel);
  }

  // ---------- Barra superior ----------
  function renderHeader() {
    const T = theme(), top = document.getElementById('topnav');
    top.innerHTML = '';
    const tools = MODULES.filter((m) => m.group === 'tools');
    const dd = h('details', { class: 'tools-dd' },
      h('summary', null, tx('Herramientas', 'Tools'), ico('chevDown', 16)),
      h('div', { class: 'dd-menu' }, tools.map((m) => h('a', { href: '#' + m.id, onclick: () => { dd.open = false; } },
        ico(m.icon, 20), h('span', null, h('strong', null, m.title), m.blurb ? h('small', null, m.blurb) : null)))));
    const nx = continueNode();
    top.append(
      h('a', { href: '#inicio', class: 'tn-link', 'data-id': 'inicio' }, tx('Programa', 'Program')),
      dd,
      h('a', { href: '#autor', class: 'tn-link', 'data-id': 'autor' }, tx('Sobre el autor', 'About the author')),
      h('button', { type: 'button', class: 'search-btn', onclick: () => Buscador.open(), title: tx('Buscar (Ctrl + K)', 'Search (Ctrl + K)'), 'aria-label': tx('Buscar en el sitio', 'Search the site') }, ico('search', 19), h('span', null, tx('Buscar', 'Search'))),
      h('button', { type: 'button', class: 'area-chip', onclick: openThemePicker, 'aria-label': tx(`Área de los ejemplos: ${T.name}. Cambiar`, `Area of the examples: ${T.name}. Change`) },
        ico(Icons.theme(T.id), 18), h('span', { class: 'ac-text' }, tx('Área: ', 'Area: '), h('strong', null, T.name)), ico('chevDown', 14)),
      h('a', { href: '#' + nx.id, class: 'btn-continue' }, h('span', { class: 'bc-label' }, tx('Continuar', 'Continue')), h('span', { class: 'bc-mod' }, `: ${nx.code} ${nx.title}`), ico('arrowRight', 16)));
    top.appendChild(h('div', { class: 'lang-switch', role: 'group', 'aria-label': tx('Idioma', 'Language') },
      [['es', 'ES', 'Español'], ['en', 'EN', 'English']].map(([l, lbl, full]) => h('button', { type: 'button', class: LANG === l ? 'on' : '', 'aria-pressed': LANG === l ? 'true' : 'false', title: full, onclick: () => { if (LANG !== l) setLang(l); } }, lbl))));
    const id = hashParts()[0] || 'inicio';
    top.querySelectorAll('.tn-link').forEach((a) => a.classList.toggle('on', a.dataset.id === id));
  }
  document.addEventListener('click', (e) => {
    document.querySelectorAll('details.tools-dd[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  });

  function themeGrid(onPick) {
    return h('div', { class: 'theme-grid' }, Themes.list.map((t) =>
      h('button', { class: 'theme-card' + (t.id === themeId ? ' active' : ''), type: 'button', onclick: () => onPick(t.id) },
        ico(Icons.theme(t.id), 26), h('strong', null, t.name), h('small', null, t.tagline))));
  }
  function openThemePicker() {
    const close = () => ov.remove();
    const ov = h('div', { class: 'overlay', onclick: (e) => { if (e.target === ov) close(); } },
      h('div', { class: 'modal', role: 'dialog', 'aria-label': tx('Elegir el área de los ejemplos', 'Choose the area of the examples') },
        h('div', { class: 'modal-head' }, h('h2', null, tx('Elige el área de tus ejemplos', 'Choose the area for your examples')), h('button', { type: 'button', class: 'btn ghost', 'aria-label': tx('Cerrar', 'Close'), onclick: close }, ico('x', 18))),
        h('p', { class: 'muted' }, tx('Los conceptos y ejercicios son los mismos en todas las áreas: cambian las variables y los ejemplos.', 'The concepts and exercises are the same in every area: only the variables and examples change.')),
        themeGrid((id) => { close(); setTheme(id); })));
    document.body.appendChild(ov);
  }

  // Modo de lectura: 'core' (esencial), 'mid' (esencial + profundizar) o 'all' (todo)
  let readMode = store.get('ecs-read') || 'all';
  function applyReadMode() { document.body.classList.toggle('mode-core', readMode === 'core'); document.body.classList.toggle('mode-mid', readMode === 'mid'); }

  function nodeChip(id) {
    const n = Curriculum.byId(id);
    return h('a', { href: '#' + id, class: 'chip-link' + (n.status === 'soon' ? ' soon' : '') + (visited().includes(id) ? ' seen' : ''),
      tip: { tag: tx(`Nivel ${n.level} · ${n.code}`, `Level ${n.level} · ${n.code}`), title: n.title, body: n.summary + (n.status === 'soon' ? tx('<br><i>Próximamente.</i>', '<br><i>Coming soon.</i>') : '') } }, n.code + ' ' + n.title);
  }

  function moduleHead(mod, node, T) {
    const L = Curriculum.LEVELS[node.level - 1];
    const deps = Curriculum.dependents(node.id), b = Curriculum.basal(node.id);
    const readSeg = h('div', { class: 'seg small' }, [['core', tx('● Lo esencial', '● Essentials')], ['mid', tx('◆ + Profundizar', '◆ + Go deeper')], ['all', tx('▲ Todo', '▲ Everything')]].map(([k, lbl]) => {
      const btn = h('button', { type: 'button', class: readMode === k ? 'on' : '', onclick: () => { readMode = k; store.set('ecs-read', k); applyReadMode(); readSeg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === btn)); } }, lbl);
      return btn;
    }));
    return h('header', { class: 'mod-head' },
      h('div', { class: 'mod-kicker' }, h('span', { class: 'lvl-pill' }, tx('Nivel ', 'Level ') + L.n), tx(` ${L.name} · Módulo ${node.code}`, ` ${L.name} · Module ${node.code}`)),
      h('h1', null, node.title),
      mod && mod.subtitle ? h('p', { class: 'mod-sub', html: typeof mod.subtitle === 'function' ? mod.subtitle(T) : mod.subtitle }) : h('p', { class: 'mod-sub' }, node.summary),
      h('div', { class: 'mod-meta' },
        h('div', { class: 'meta-item', tip: { tag: tx('Basalidad', 'How foundational'), title: `${Curriculum.BASAL_LABEL[b]} (${b}/5)`, body: deps.length ? tx(`<b>${deps.length}</b> módulos del sitio se apoyan, directa o indirectamente, en este. Mientras más basal, más importante es dominarlo antes de seguir.`, `<b>${deps.length}</b> modules of the site build on this one, directly or indirectly. The more foundational it is, the more important it is to master it before moving on.`) : tx('Ningún otro módulo depende de este: es un conocimiento <b>incremental</b>, que agrega herramientas sobre una base ya construida.', 'No other module depends on this one: it is <b>incremental</b> knowledge that adds tools on top of an existing foundation.') } },
          h('span', { class: 'meta-label' }, tx('¿Qué tan basal?', 'How foundational?')), basalDots(node.id), h('span', { class: 'meta-val' }, Curriculum.BASAL_LABEL[b])),
        h('div', { class: 'meta-item' }, h('span', { class: 'meta-label' }, tx('Conviene saber antes', 'Good to know first')),
          node.req.length ? h('span', { class: 'chips' }, node.req.map(nodeChip)) : h('span', { class: 'meta-val' }, tx('Nada: es un punto de partida', 'Nothing: it is a starting point'))),
        deps.length ? h('div', { class: 'meta-item' }, h('span', { class: 'meta-label' }, tx('Te prepara para', 'Prepares you for')),
          h('span', { class: 'chips' }, Curriculum.NODES.filter((n) => n.req.includes(node.id)).map((n) => nodeChip(n.id)))) : null),
      node.status === 'ready' ? h('div', { class: 'read-mode' }, h('span', { class: 'meta-label', tip: { tag: tx('Cómo leer este módulo', 'How to read this module'), title: tx('Capas de profundidad', 'Depth layers'), body: tx('Cada bloque está marcado como <b>● Esencial</b>, <b>◆ Profundiza</b> o <b>▲ Detalle técnico</b>. En una primera lectura puedes quedarte con lo esencial y volver después por el resto.', 'Each block is marked as <b>● Essential</b>, <b>◆ Go deeper</b> or <b>▲ Technical detail</b>. On a first read you can stick to the essentials and come back for the rest later.') } }, tx('Ver:', 'View:')), readSeg) : null);
  }

  /** Lleva al lugar indicado en la dirección, lo abre y lo destaca un momento. */
  function jump() {
    const sub = hashParts()[1], body = document.querySelector('.mod-body');
    if (!sub || !body) { window.scrollTo(0, 0); return; }
    const m = sub.match(/^([fs])(\d+)$/);
    const el = m && currentNode() ? (m[1] === 'f' ? body.querySelectorAll('.ficha')[+m[2]] : body.querySelector(`[data-sec="${m[2]}"]`)) : [...body.querySelectorAll('[data-key]')].find((x) => x.dataset.key === sub);
    if (!el) { window.scrollTo(0, 0); return; }
    // si el modo de lectura lo oculta, se muestra todo el módulo
    if (!el.getClientRects().length) { const all = document.querySelector('.read-mode .seg button:last-child'); if (all) all.click(); }
    if (el.tagName === 'DETAILS') el.open = true;
    el.classList.add('found');
    setTimeout(() => { el.scrollIntoView({ block: 'start' }); const sm = el.querySelector(':scope > summary'); if (sm) sm.focus({ preventScroll: true }); }, 60);
    setTimeout(() => el.classList.remove('found'), 2600);
  }

  let shownId = null;
  function onHash() {
    const id = hashParts()[0] || 'inicio';
    if (id === shownId) { document.body.classList.remove('nav-open'); jump(); } else { route(); if (hashParts()[1]) jump(); }
  }

  function route() {
    const id = hashParts()[0] || 'inicio';
    shownId = id;
    const node = Curriculum.byId(id);
    let mod = MODULES.find((m) => m.id === id);
    if (!mod && !node) mod = MODULES[0];
    const curId = mod ? mod.id : node.id;
    document.body.classList.toggle('page-home', curId === 'inicio');
    if (node && node.status === 'ready') markVisited(node.id);
    panelLevel = null;
    renderNav();
    renderHeader();
    const main = document.getElementById('main');
    main.innerHTML = '';
    setHot(null); pinned = false;
    const T = theme();
    if (node) {
      main.appendChild(moduleHead(mod, node, T));
    } else {
      main.appendChild(h('header', { class: 'mod-head' },
        h('div', { class: 'mod-kicker' }, mod.kicker || ''), h('h1', null, mod.title),
        mod.subtitle ? h('p', { class: 'mod-sub', html: typeof mod.subtitle === 'function' ? mod.subtitle(T) : mod.subtitle }) : null));
    }
    const body = h('div', { class: 'mod-body' });
    main.appendChild(body);
    if (mod) mod.render(body, T);
    else body.appendChild(soonPage(node));
    [...body.children].filter((c) => c.classList.contains('card')).forEach((c, i) => { c.dataset.sec = i; });
    if (mod && window.Learn) Learn.decorate(body, node, T, mod);
    if (node && node.status === 'ready') wireSections(body);
    else if (onScroll) { window.removeEventListener('scroll', onScroll); onScroll = null; }
    // navegación anterior / siguiente en la ruta (sólo módulos disponibles)
    const learn = Curriculum.ordered();
    const i = node ? learn.indexOf(node) : null;
    if (i !== null) {
      const prev = i > 0 ? learn[i - 1] : null, next = learn[i + 1];
      main.appendChild(h('nav', { class: 'pager' },
        prev ? h('a', { href: '#' + prev.id }, '← ' + prev.code + ' ' + prev.title) : h('span'),
        next ? h('a', { href: '#' + next.id }, (i === -1 ? tx('Comenzar: ', 'Start: ') : '') + next.code + ' ' + next.title + ' →') : h('span')));
    }
    window.scrollTo(0, 0);
    document.body.classList.remove('nav-open');
  }

  // ---------- Avance dentro del módulo ----------
  let onScroll = null;
  function wireSections(body) {
    const cards = [...body.querySelectorAll(':scope > .card')].filter((c) => c.querySelector('h3') || c.dataset.title);
    if (!cards.length) return;
    const titleOf = (c) => c.dataset.title || c.querySelector('h3').textContent;
    cards.forEach((c, i) => { if (!c.id) c.id = 'sec-' + i; });
    const list = document.getElementById('lp-sections');
    const items = cards.map((c) => {
      const li = h('li', { class: c.dataset.depth ? 'depth-' + c.dataset.depth : '' },
        h('a', { href: '#', onclick: (e) => { e.preventDefault(); c.scrollIntoView({ behavior: 'smooth', block: 'start' }); document.body.classList.remove('nav-open'); } }, titleOf(c)));
      if (list) list.appendChild(li);
      return li;
    });
    const label = h('span', { class: 'mp-label' }), fill = h('div', { class: 'mp-fill' });
    const next = h('button', { type: 'button', class: 'mp-next' }, tx('Siguiente sección', 'Next section'), ico('chevDown', 16));
    const prog = h('div', { class: 'mod-progress' }, h('div', { class: 'mp-row' }, label, next), h('div', { class: 'mp-track' }, fill));
    body.parentNode.insertBefore(prog, body);
    let curIdx = 0;
    const shown = () => cards.filter((c) => c.offsetParent);
    const update = () => {
      const vc = shown(); if (!vc.length) return;
      const y = window.innerHeight * 0.35; let idx = 0;
      vc.forEach((c, i) => { if (c.getBoundingClientRect().top < y) idx = i; });
      curIdx = idx;
      label.textContent = tx(`Sección ${idx + 1} de ${vc.length} · ${titleOf(vc[idx])}`, `Section ${idx + 1} of ${vc.length} · ${titleOf(vc[idx])}`);
      fill.style.width = ((idx + 1) / vc.length * 100) + '%';
      items.forEach((li, i) => { li.classList.toggle('on', cards[i] === vc[idx]); li.style.display = cards[i].offsetParent ? '' : 'none'; });
      next.style.visibility = idx < vc.length - 1 ? 'visible' : 'hidden';
    };
    next.addEventListener('click', () => { const n = shown()[curIdx + 1]; if (n) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    if (onScroll) window.removeEventListener('scroll', onScroll);
    onScroll = update;
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    setTimeout(update, 80);
  }

  function soonPage(node) {
    return h('section', { class: 'card soon-card' },
      h('h3', null, tx('Módulo en preparación', 'Module in preparation')),
      h('p', null, tx('Este módulo forma parte del programa de estudio, pero aún no está disponible. Mientras tanto, revisa sus prerrequisitos (arriba).', 'This module is part of the study program but is not available yet. In the meantime, review its prerequisites (above).')),
      h('p', null, h('a', { href: '#inicio' }, tx('Volver al programa de estudio', 'Back to the study program'))));
  }

  function start() {
    initTips();
    applyReadMode();
    applyNavMode();
    if (!themeId) themeId = 'educacion';
    const fn = document.getElementById('foot-note');
    if (fn) fn.textContent = tx('Recurso educativo abierto. Los datos de los ejemplos son simulados.', 'Open educational resource. The data in the examples are simulated.');
    const fa = document.getElementById('foot-author');
    if (fa) fa.textContent = tx('Sobre el autor', 'About the author');
    document.querySelector('meta[name=description]')?.setAttribute('content', tx('Un aula abierta para aprender estadística desde las preguntas de las ciencias sociales.', 'An open classroom for learning statistics through the questions of the social sciences.'));
    document.getElementById('topnav')?.setAttribute('aria-label', tx('Principal', 'Main'));
    document.getElementById('nav')?.setAttribute('aria-label', tx('Módulos', 'Modules'));
    document.querySelector('.brand')?.setAttribute('aria-label', tx('aula_datos_sociales, inicio', 'aula_datos_sociales, home'));
    const mb = document.getElementById('menu-btn');
    mb.setAttribute('aria-label', tx('Abrir el índice', 'Open the index'));
    mb.innerHTML = Icons.svg('menu', 22);
    mb.addEventListener('click', () => document.body.classList.toggle('nav-open'));
    window.addEventListener('hashchange', onHash);
    onHash();
  }

  window.App = {
    h, s, tip, formula, scale, niceTicks, chart, pathFrom, card, lead, callout, slider, select, button, stat,
    exercise, shuffle, register, modules: () => MODULES, jump, theme, setTheme, themeGrid, openThemePicker, start, store,
    depth, dcard, DEPTH, basalDots, visited, nodeChip, continueNode, studyRoute, setRoute, levelStatus, ico,
    get themeChosen() { return !!store.get('ecs-theme'); },
  };
})();
