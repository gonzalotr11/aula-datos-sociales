/* =========================================================
   Buscador del sitio.
   - El índice se arma en el navegador, la primera vez que se abre,
     a partir del contenido real de los módulos (en el idioma y el
     área activos). No hay ningún archivo que mantener al día.
   - Cada resultado enlaza a un lugar preciso:
       #modulo          el módulo
       #modulo/s2       una sección
       #modulo/f3       una ficha de "Para saber más"
       #glosario/icc    un término
       #bibliografia/x  una obra
   ========================================================= */
(function () {
  'use strict';
  const { h, ico } = App;

  // ---------- Texto ----------
  const GREEK = { 'α': tx('alfa', 'alpha'), 'β': 'beta', 'γ': 'gamma', 'η': 'eta', 'λ': 'lambda', 'μ': 'mu', 'ρ': 'rho', 'σ': 'sigma', 'τ': 'tau', 'φ': 'phi', 'χ': 'chi', 'ω': 'omega' };
  /** minúsculas, sin tildes ni signos; χ² → chi2, R² → r2 */
  const norm = (t) => t.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[α-ω]/g, (c) => GREEK[c] || c).replace(/[^a-z0-9]+/g, ' ').trim();
  const STOP = new Set((tx('a al como con cual cuales cuando cuanto cuantos de del el en entre es esta este hacer hago la las lo los me mi para por que se si son su un una y yo interpreto interpretar interpreta calculo calcular calcula uso usar usa leo leer significa saber elegir elijo hace quiere decir', 'a an and are between can do does for how i in is it my of on should the to what when which why with interpret calculate compute use read mean means choose know does'.replace(' mean ', ' '))).split(' '));
  const strip = (html) => { const d = document.createElement('template'); d.innerHTML = html; return d.content.textContent; };
  /** Texto visible de un elemento, sin los gráficos. */
  function textOf(el) {
    const out = [];
    (function walk(n) {
      n.childNodes.forEach((c) => {
        if (c.nodeType === 3) out.push(c.textContent);
        else if (c.nodeType === 1 && c.tagName !== 'svg') { const inl = /^(B|I|EM|STRONG|SUB|SUP|A|CODE|SPAN)$/.test(c.tagName); if (!inl) out.push(' '); walk(c); if (!inl) out.push(' '); }
      });
    })(el);
    return out.join('').replace(/\s+/g, ' ').trim();
  }

  // ---------- Formas distintas de decir lo mismo ----------
  // Las que parten con ~ sirven para buscar, pero no se usan como reemplazo (son demasiado generales).
  const ALIAS = [
    ['valor p', 'p valor', 'pvalor', 'p value', 'pvalue', 'valor de p'],
    ['boxplot', 'box plot', 'diagrama de caja', 'diagrama de cajas', 'grafico de caja', 'grafico de cajas', 'caja y bigotes'],
    ['chi cuadrado', 'chi 2', 'chi2', 'ji cuadrado', 'chi squared', 'chi square'],
    ['desviacion estandar', 'desviacion tipica', 'standard deviation'],
    ['error estandar', 'error tipico', 'standard error'],
    ['promedio', 'media', 'mean', 'average'],
    ['moda', 'mode'], ['mediana', 'median'],
    ['odds ratio', 'razon de odds', 'razon de momios', 'razon de chances', 'razon de probabilidades', 'momios'],
    ['regresion logistica', 'logit', 'logistic regression', 'regresion binaria'],
    ['regresion lineal', 'mco', 'ols', 'minimos cuadrados', 'linear regression', 'least squares'],
    ['intervalo de confianza', 'intervalos de confianza', 'ic 95', 'confidence interval'],
    ['prueba t', 't de student', 't student', 't test', 'test t'],
    ['mann whitney', 'u de mann whitney', 'suma de rangos', 'rank sum'],
    ['dummy', 'variable ficticia', 'dicotomica', 'binaria', 'indicator variable'],
    ['multicolinealidad', 'colinealidad', 'vif', 'multicollinearity', 'collinearity'],
    ['heterocedasticidad', 'heteroscedasticidad', 'homocedasticidad', 'varianza constante', 'heteroskedasticity', 'heteroscedasticity', 'homoskedasticity', 'constant variance'],
    ['likert', 'escala ordinal', 'variable ordinal', 'ordinal'],
    ['multinivel', 'jerarquico', 'modelos mixtos', 'modelo mixto', 'efectos mixtos', 'hlm', 'multilevel', 'mixed model', 'hierarchical'],
    ['tamano muestral', 'tamano de la muestra', 'tamano de muestra', '~cuantos casos', 'cuantos casos necesito', '~cuantas personas', '~a cuantas personas', 'sample size'],
    ['tamano del efecto', 'tamano de efecto', 'effect size', 'd de cohen', 'cohen'],
    ['normalidad', 'distribucion normal', 'campana de gauss', 'gaussiana', 'normal distribution', 'normality', 'bell curve'],
    ['valor atipico', 'valores atipicos', 'atipico', 'outlier', 'casos extremos', 'caso influyente'],
    ['datos perdidos', 'valores perdidos', 'missing', 'casos perdidos', 'missing data'],
    ['potencia', 'poder estadistico', 'power'],
    ['r2', 'r cuadrado', 'r squared', 'coeficiente de determinacion', 'varianza explicada'],
    ['alfa de cronbach', 'cronbach', 'consistencia interna', 'cronbach s alpha', 'cronbachs alpha', 'internal consistency'],
    ['confiabilidad', 'fiabilidad', 'reliability'], ['indice', 'escala sumativa', 'index', 'summated scale'],
    ['item inverso', 'recodificar', 'invertir', 'reverse coding', 'recode'],
    ['analisis factorial', 'afe', 'efa', 'factor analysis'], ['analisis confirmatorio', 'afc', 'cfa', 'analisis factorial confirmatorio', 'confirmatory factor analysis', 'ecuaciones estructurales', 'sem'],
    ['componentes principales', 'acp', 'pca', 'principal components'],
    ['poisson', 'modelo de conteo', 'modelos de conteo', 'conteo', 'conteos', 'count model', 'count models', 'count data'], ['binomial negativa', 'negative binomial', 'nbreg'],
    ['razon de tasas', 'irr', 'tasa de incidencia', 'rate ratio', 'incidence rate ratio'], ['sobredispersion', 'overdispersion'], ['exceso de ceros', 'inflado en cero', 'zip', 'zero inflated', 'excess zeros'],
    ['icc', 'correlacion intraclase', 'intraclass correlation'],
    ['kruskal wallis', 'kruskal'], ['tabla cruzada', 'tabla de contingencia', 'crosstab', 'cross tabulation', 'contingency table'],
    ['grados de libertad', 'gl', 'degrees of freedom', 'df'],
    ['ponderar', 'factor de expansion', 'factores de expansion', 'ponderadores', 'weights', 'pesos muestrales'],
    ['variable de control', 'variables de control', 'controlar por', 'confusora', 'confounder', 'control variable'],
    ['mediacion', 'mediador', 'mediadora', 'mediation', 'mediator'],
    ['moderacion', 'interaccion', 'moderadora', 'moderation', 'interaction'],
    ['asimetria', 'sesgada', 'skewness', 'skewed'],
  ];
  const stem = (w) => (/^\d/.test(w) ? w : w.length > 6 && w.endsWith('es') ? w.slice(0, -2) : w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w);
  const words = (q) => { const all = q.split(' ').filter(Boolean), k = all.filter((w) => !STOP.has(w)); return (k.length ? k : all).map(stem); };
  /** La consulta y sus equivalentes, como listas de palabras. */
  function variants(q) {
    const list = [{ w: words(q), k: 1 }], pad = ` ${q} `;
    if (q === 'or') list[0] = { w: ['odds', 'ratio'], k: 1 };
    if (q === 'ic' || q === 'ci') list.push({ w: tx(['intervalo', 'confianza'], ['confidence', 'interval']), k: 1 });
    ALIAS.forEach((g) => { const a = g.map((x) => x.replace('~', '')).filter((x) => pad.includes(` ${x} `)).sort((x, y) => y.length - x.length)[0]; if (a) g.forEach((b) => { if (b !== a && b[0] !== '~') list.push({ w: words(pad.replace(` ${a} `, ` ${b} `).trim()), k: 0.85 }); }); });
    return list;
  }

  // ---------- Índice ----------
  // tipo: mod (módulo), sec (sección), ficha, glos (término), tool (herramienta), ref (obra)
  let index = null, notify = () => {}; // notify: a quién avisar mientras se arma el índice
  const entry = (type, href, title, where, text, extra) => ({ type, href, title, where, text, nt: ` ${norm(title)} `, nx: ` ${norm(extra || '')} `, nb: ` ${norm(text)} ` });
  const label = (n) => `${n.code} ${n.title}`;

  function build(onStep) {
    notify = onStep;
    const T = App.theme();
    if (index && index.theme === T.id) { notify(); return; }
    const me = index = { theme: T.id, items: [], done: false }, nodes = Curriculum.ordered(), mods = App.modules();
    nodes.forEach((n) => {
      const make = (window.Content || {})[n.id], C = make ? make(T, Learn.G) : {};
      me.items.push(entry('mod', '#' + n.id, n.title, tx(`Nivel ${n.level} · Módulo ${n.code}`, `Level ${n.level} · Module ${n.code}`), n.summary + ' ' + strip([C.idea, C.para, C.cuando].filter(Boolean).join(' '))));
    });
    mods.filter((m) => m.group === 'tools').forEach((m) => me.items.push(entry('tool', '#' + m.id, m.title, tx('Herramienta', 'Tool'), m.blurb || '')));
    me.items.push(entry('tool', '#autor', tx('Sobre el autor', 'About the author'), tx('Página', 'Page'), 'Gonzalo Torres'));
    Object.keys(Learn.GLOSSARY).forEach((k) => me.items.push(entry('glos', '#glosario/' + k, Learn.GLOSSARY[k].t, tx('Glosario', 'Glossary'), strip(Learn.glossaryBody(k, T)))));
    if (window.Formulario) Formulario.ITEMS.forEach((e) => me.items.push(entry('form', '#formulario/' + e.key, e.name, `${tx('Formulario', 'Formula sheet')} · ${label(Curriculum.byId(e.mod))}`, strip(Formulario.math(e.use) + (e.ex ? ` ${tx('Ejemplo', 'Example')}: ${Formulario.math(e.ex)}` : '')), tx('fórmula formulario', 'formula sheet'))));
    if (window.Refs) Object.keys(Refs.REFS).forEach((k) => { const r = Refs.REFS[k]; me.items.push(entry('ref', '#bibliografia/' + k, r.title, `${tx('Bibliografía', 'Bibliography')} · ${r.year}`, `${r.authors} ${r.about || ''}`, r.authors)); });
    // Los módulos se recorren de a uno para no congelar la página.
    let i = 0;
    const step = () => {
      if (index !== me) return;
      const n = nodes[i++];
      if (!n) { me.done = true; notify(); return; }
      try {
        const mod = mods.find((m) => m.id === n.id), box = h('div');
        if (mod) {
          mod.render(box, T);
          [...box.children].filter((c) => c.classList.contains('card')).forEach((c, j) => {
            if (c.fichas) c.fichas.forEach((f, k) => { const b = h('div'); [f.body()].flat(Infinity).forEach((x) => x && b.append(x)); me.items.push(entry('ficha', `#${n.id}/f${k}`, f.q, `${label(n)} · ${f.topic}`, textOf(b), f.topic)); });
            else if (!c.classList.contains('exercise') && !c.classList.contains('practice') && c.querySelector('h3')) { const t = c.querySelector('h3').textContent; me.items.push(entry('sec', `#${n.id}/s${j}`, t, label(n), textOf(c).replace(t, '').replace(/^\W*(Esencial|Essential)\s*/, ''))); }
          });
        }
      } catch (e) { console.error('Buscador:', n.id, e); }
      notify();
      setTimeout(step, 0);
    };
    setTimeout(step, 0);
  }

  // ---------- Búsqueda ----------
  // Las palabras cortas (or, t, p, r2) deben coincidir completas; las demás, desde el comienzo.
  const has = (field, w) => field.includes(w.length <= 2 ? ` ${w} ` : ` ${w}`);
  // La palabra completa (o su plural) vale más que el comienzo de otra: 'media' frente a 'mediador'
  const whole = (field, w) => field.includes(` ${w} `) || field.includes(` ${w}s `) || field.includes(` ${w}es `);
  const count = (field, w) => Math.min(6, field.split(w.length <= 2 ? ` ${w} ` : ` ${w}`).length - 1);
  const BASE = { mod: 14, glos: 10, ficha: 8, form: 5, sec: 6, tool: 6, ref: 0 };
  function score(it, w, partial) {
    let inT = 0, inX = 0, inB = 0, n = 0, miss = 0;
    for (const x of w) { if (whole(it.nt, x)) inT++; else if (has(it.nt, x)) inT += 0.7; else if (has(it.nx, x)) inX++; else if (has(it.nb, x)) inB++; else if (partial) { miss++; continue; } else return 0; n += count(it.nb, x); }
    if (miss * 2 > w.length || miss === w.length) return 0;
    const len = it.nt.trim().split(' ').length, phrase = ' ' + w.join(' ');
    let p = (60 * inT + 38 * inX + 8 * inB) / w.length + BASE[it.type] + Math.min(12, 2 * n / w.length);
    if (inT >= 0.7 * w.length) p += 30 * Math.min(1, w.length / len);
    if (w.length > 1) p += it.nt.includes(phrase) ? 12 : it.nb.includes(phrase) ? 14 : 0;
    return p;
  }
  function find(q, partial) {
    const vs = variants(q);
    return index.items.map((it) => { let best = 0, w = null; vs.forEach((v) => { const p = score(it, v.w, partial) * v.k; if (p > best) { best = p; w = v.w; } }); return { it, p: best, w }; }).filter((r) => r.p > 0).sort((a, b) => b.p - a.p);
  }
  function distance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
    return prev[b.length];
  }
  /** Corrige errores de tipeo con las palabras del propio sitio. */
  function correct(q) {
    const freq = new Map(), known = (w) => index.items.some((it) => has(it.nt, stem(w)) || has(it.nx, stem(w)) || has(it.nb, stem(w)));
    let changed = false;
    const out = q.split(' ').map((w) => {
      if (w.length < 4 || STOP.has(w) || known(w)) return w;
      if (!freq.size) index.items.forEach((it) => (it.nt + it.nx + it.nb).split(' ').forEach((x) => { if (x.length > 3) freq.set(x, (freq.get(x) || 0) + 1); }));
      const max = w.length >= 8 ? 2 : 1; let best = null, bd = max + 1, bf = 0;
      freq.forEach((f, x) => { const d = distance(w, x, max); if (d < bd || (d === bd && d <= max && f > bf)) { best = x; bd = d; bf = f; } });
      if (best && bd <= max) { changed = true; return best; }
      return w;
    }).join(' ');
    return changed ? out : null;
  }
  /** Fragmento del texto alrededor de la primera coincidencia, con las palabras marcadas. */
  function snippet(it, w) {
    const ws = it.text.split(' '), hit = (x) => norm(x).split(' ').some((p) => w.some((q) => (q.length <= 2 ? p === q : p.startsWith(q))));
    const at = Math.max(0, ws.findIndex(hit)), from = at > 9 ? at - 6 : 0, part = ws.slice(from, from + 24);
    const el = h('span', { class: 'sr-snip' }, from ? '… ' : '');
    part.forEach((x) => el.append(hit(x) ? h('mark', null, x) : x, ' '));
    if (from + 24 < ws.length) el.append('…');
    return el;
  }

  // ---------- Ventana ----------
  const ICON = { mod: 'layers', sec: 'chart', ficha: 'bulb', form: 'formula', glos: 'book', tool: 'tools', ref: 'library' };
  const KIND = { form: tx('Fórmula', 'Formula'), mod: tx('Módulo', 'Module'), sec: tx('Sección', 'Section'), ficha: tx('Ficha', 'Card'), glos: tx('Término', 'Term'), tool: tx('Herramienta', 'Tool'), ref: tx('Lectura', 'Reading') };
  const EXAMPLES = tx(['valor p', 'boxplot', 'Likert', 'tamaño muestral', 'odds ratio', 'variables de control'], ['p-value', 'boxplot', 'Likert', 'sample size', 'odds ratio', 'control variables']);
  let ov = null, last = '';

  function open() {
    if (ov) return;
    document.querySelectorAll('.overlay').forEach((x) => x.remove());
    const back = document.activeElement;
    let sel = 0, max = 10, links = [];
    const input = h('input', { type: 'search', class: 'sr-input', placeholder: tx('Busca un tema, un término o una pregunta', 'Search for a topic, a term or a question'), 'aria-label': tx('Buscar en el sitio', 'Search the site'), role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'sr-list', 'aria-autocomplete': 'list', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'go' });
    input.value = last;
    const info = h('div', { class: 'sr-info', role: 'status' }), list = h('div', { class: 'sr-list', id: 'sr-list', role: 'listbox', 'aria-label': tx('Resultados', 'Results') });
    const close = () => { if (!ov) return; ov.remove(); ov = null; document.body.classList.remove('searching'); if (back && back.isConnected) back.focus({ preventScroll: true }); };
    const mark = (i, scroll) => { sel = i; links.forEach((a, k) => { a.classList.toggle('on', k === i); a.setAttribute('aria-selected', k === i ? 'true' : 'false'); }); if (links[i]) { input.setAttribute('aria-activedescendant', links[i].id); if (scroll) links[i].scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant'); };
    const draw = () => {
      if (!ov) return;
      const raw = input.value.trim(), q = norm(raw); last = input.value;
      list.innerHTML = ''; links = []; info.innerHTML = '';
      if (!q) {
        info.append(tx('Por ejemplo:', 'For example:'));
        list.append(h('div', { class: 'sr-ex' }, EXAMPLES.map((e) => h('button', { type: 'button', onclick: () => { input.value = e; max = 10; sel = 0; draw(); input.focus(); } }, e))));
        mark(-1); return;
      }
      let res = find(q), fixed = null;
      if (!res.length && index.done) { fixed = correct(q); if (fixed) res = find(fixed); if (!res.length) { fixed = null; res = find(q, true); } }
      if (!res.length) {
        if (!index.done) { info.append(tx('Buscando…', 'Searching…')); mark(-1); return; }
        info.append(tx(`Sin resultados para "${raw}".`, `No results for "${raw}".`));
        list.append(h('p', { class: 'sr-none' }, tx('Prueba con menos palabras o con otra forma de decirlo. También puedes revisar el ', 'Try fewer words or another way of saying it. You can also check the '), h('a', { href: '#glosario', onclick: close }, tx('glosario', 'glossary')), tx(' o la guía ', ' or the guide '), h('a', { href: '#guia', onclick: close }, tx('¿Qué prueba uso?', 'Which test should I use?')), '.'));
        mark(-1); return;
      }
      if (fixed) info.append(tx('Mostrando resultados para ', 'Showing results for '), h('b', null, fixed), '.');
      else info.append(res.length === 1 ? tx('1 resultado', '1 result') : tx(`${res.length} resultados`, `${res.length} results`), index.done ? '' : '…');
      links = res.slice(0, max).map(({ it, w }, i) => h('a', { href: it.href, class: 'sr-item t-' + it.type, id: 'sr-' + i, role: 'option', tabindex: '-1',
        onmousemove: () => { if (sel !== i) mark(i); },
        onclick: (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); go(it.href); } },
        ico(ICON[it.type], 20), h('span', { class: 'sr-body' }, h('span', { class: 'sr-top' }, h('strong', null, it.title), h('em', null, KIND[it.type])), h('small', null, it.where), snippet(it, w))));
      list.append(...links);
      if (res.length > max) list.append(h('button', { type: 'button', class: 'sr-more', onclick: () => { const k = max; max += 20; draw(); mark(k, true); input.focus(); } }, tx('Ver más resultados', 'See more results')));
      mark(Math.min(sel, links.length - 1));
    };
    const go = (href) => { close(); if (location.hash === href) App.jump(); else location.hash = href; };
    input.addEventListener('input', () => { sel = 0; max = 10; list.scrollTop = 0; draw(); });
    ov = h('div', { class: 'overlay search-ov', onclick: (e) => { if (e.target === ov) close(); } },
      h('div', { class: 'search-box', role: 'dialog', 'aria-modal': 'true', 'aria-label': tx('Buscador', 'Search') },
        h('div', { class: 'sr-head' }, ico('search', 22), input, h('button', { type: 'button', class: 'sr-close', 'aria-label': tx('Cerrar', 'Close'), onclick: close }, ico('x', 20))),
        info, list,
        h('div', { class: 'sr-foot' }, h('span', null, h('kbd', null, '↑'), h('kbd', null, '↓'), tx(' moverse', ' move')), h('span', null, h('kbd', null, 'Enter'), tx(' abrir', ' open')), h('span', null, h('kbd', null, 'Esc'), tx(' cerrar', ' close')))));
    ov.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!links.length) return; e.preventDefault(); mark((sel + (e.key === 'ArrowDown' ? 1 : links.length - 1)) % links.length, true); input.focus(); }
      else if (e.key === 'Enter' && e.target === input) { e.preventDefault(); if (links[sel]) go(links[sel].getAttribute('href')); }
      else if (e.key === 'Tab') { const f = [...ov.querySelectorAll('input, button, .sr-none a')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); }
    });
    document.body.append(ov); document.body.classList.add('searching');
    input.focus(); input.select();
    build(draw); draw();
  }

  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey) || (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey)) { e.preventDefault(); open(); }
  });
  window.Buscador = { open, build, find: (q) => find(norm(q)), correct: (q) => correct(norm(q)), get index() { return index; } };
})();
