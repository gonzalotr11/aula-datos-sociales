/* =========================================================
   Componentes de la estructura común de cada módulo:
   1. App.hook      "Para qué sirve": pregunta cotidiana + mini caso.
   2. App.steps     "Hazlo paso a paso": cálculo que se revela con clics.
   3. App.fichas    "Para saber más": fichas cerradas, por profundidad.
   4. App.practice  "Practica": varios ejercicios, uno a la vez.
   Además: segmented control, tabla simple, boxplot e histograma.
   ========================================================= */
(function () {
  'use strict';
  const { h, s, chart, button, exercise, ico } = App;

  /** Botones excluyentes. options: [[valor, texto]] */
  function seg(options, value, onPick, cls = '') {
    const box = h('div', { class: 'seg ' + cls, role: 'group' }, options.map(([k, lbl]) => {
      const b = h('button', { type: 'button', class: k === value ? 'on' : '', 'aria-pressed': k === value ? 'true' : 'false', onclick: () => {
        [...box.children].forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        onPick(k);
      } }, lbl);
      return b;
    }));
    return box;
  }

  /** Tabla simple: encabezados y filas con HTML. */
  function table(head, rows) {
    return h('div', { class: 'table-wrap' }, h('table', { class: 'mini-table' },
      h('thead', null, h('tr', null, head.map((x) => h('th', { scope: 'col', html: x })))),
      h('tbody', null, rows.map((r) => h('tr', null, r.map((x, i) => (i ? h('td', { html: x }) : h('th', { scope: 'row', html: x }))))))));
  }

  /** Par de bloques de código R / Stata. */
  function code(r, stata) {
    return h('div', { class: 'code-pair' },
      h('div', null, h('div', { class: 'f-caption' }, 'R'), h('pre', { class: 'code' }, r)),
      h('div', null, h('div', { class: 'f-caption' }, 'Stata'), h('pre', { class: 'code' }, stata)));
  }

  // ---------- 1. Para qué sirve ----------
  /** hook({ question, lead, visual, answer, others: [] }) */
  function hook({ question, lead, visual, answer, others }) {
    return h('section', { class: 'card hook-card', 'data-title': tx('Para qué sirve', 'What it is for') },
      h('div', { class: 'intro-kicker' }, ico('bulb', 16), tx(' Para qué sirve', ' What it is for')),
      h('h2', { class: 'hook-q', html: question }),
      lead ? h('p', { class: 'lead', html: lead }) : null,
      visual,
      answer ? h('p', { class: 'hook-a', html: answer }) : null,
      others ? h('div', { class: 'hook-more' }, h('strong', null, tx('Con esto también puedes responder:', 'This also lets you answer:')),
        h('ul', null, others.map((o) => h('li', { html: o })))) : null);
  }

  // ---------- 2. Hazlo paso a paso ----------
  /** steps({ lead, tabs: [{ label, intro, steps: [{ t, r }] }] })  t: instrucción, r: resultado (HTML o nodo) */
  function steps({ title, lead, tabs }) {
    const host = h('div');
    const draw = (tab) => {
      host.innerHTML = '';
      let shown = 0;
      const items = tab.steps.map((st) => {
        const res = h('div', { class: 'st-res' });
        const btn = button(tx('Ver el resultado', 'Show the result'), () => reveal(items.indexOf(it) + 1), 'st-btn');
        const li = h('li', { class: 'st-item' }, h('div', { class: 'st-t', html: st.t }), btn, res);
        const it = { li, res, btn, st };
        return it;
      });
      const all = button(tx('Mostrar todos los pasos', 'Show all steps'), () => reveal(items.length), 'ghost');
      const reveal = (n) => {
        for (let i = shown; i < n; i++) {
          const r = items[i].st.r;
          if (r instanceof Node) items[i].res.appendChild(r); else items[i].res.innerHTML = r;
        }
        shown = Math.max(shown, n);
        paint();
      };
      const paint = () => {
        items.forEach((it, i) => { it.li.classList.toggle('done', i < shown); it.li.classList.toggle('now', i === shown); it.btn.style.display = i === shown ? '' : 'none'; });
        all.style.display = shown < items.length ? '' : 'none';
      };
      if (tab.intro) host.appendChild(tab.intro instanceof Node ? tab.intro : h('p', { html: tab.intro }));
      host.append(h('ol', { class: 'st-list' }, items.map((x) => x.li)), all);
      paint();
    };
    const card = App.dcard(1, title || tx('Hazlo paso a paso', 'Work it out step by step'),
      lead ? App.lead(lead) : null,
      tabs.length > 1 ? seg(tabs.map((t, i) => [i, t.label]), 0, (i) => draw(tabs[i])) : null, host);
    card.classList.add('steps-card');
    draw(tabs[0]);
    return card;
  }

  // ---------- 3. Para saber más ----------
  /** fichas([{ d: 2|3, q, topic, min, body: () => [nodos] }]) — el contenido se crea al abrir. */
  function fichas(list) {
    const items = list.map((f) => {
      const box = h('div', { class: 'fi-body' });
      const d = h('details', { class: 'ficha depth-' + f.d },
        h('summary', null,
          h('span', { class: 'depth-badge d' + f.d, title: App.DEPTH[f.d].label }, App.DEPTH[f.d].icon),
          h('span', { class: 'fi-q' }, h('strong', null, f.q), h('small', null, `${f.topic} · ${f.min} min`)),
          h('span', { class: 'fi-chev' }, ico('chevDown', 18))),
        box);
      d.addEventListener('toggle', () => { if (d.open && !box.childNodes.length) [f.body()].flat(Infinity).forEach((x) => x && box.appendChild(x)); });
      return d;
    });
    const card = h('section', { class: 'card depth-2 fichas-card', 'data-depth': '2' },
      h('h3', null, tx('Para saber más', 'To learn more')),
      App.lead(tx('Nada de esto es necesario para avanzar. Abre la pregunta que te interese: <b>◆</b> profundiza y <b>▲</b> es detalle técnico.', 'None of this is required to move on. Open whichever question interests you: <b>◆</b> goes deeper and <b>▲</b> is technical detail.')),
      h('div', { class: 'fi-list' }, items));
    card.fichas = list; // lo usa el buscador
    return card;
  }
  const p = (html) => h('p', { html });
  /** Recuadro "Error frecuente" de cada ficha. */
  const mistake = (html) => App.callout('warn', `<b>${tx('Error frecuente:', 'Common mistake:')}</b> ${html}`);

  // ---------- 4. Practica ----------
  /** Ejercicio de respuesta numérica. wrong: [[valor, explicación]] */
  function numeric({ title, question, hint, answer, tol = 0.01, unit = '', why, wrong = [] }) {
    const fb = h('div', { class: 'ex-feedback', role: 'status' });
    const inp = h('input', { type: 'text', inputmode: 'decimal', class: 'ex-input', 'aria-label': tx('Tu respuesta', 'Your answer') });
    const near = (a, b) => Math.abs(a - b) <= tol + 1e-9;
    const check = () => {
      const v = parseFloat(inp.value.trim().replace(',', '.'));
      if (!isFinite(v)) { fb.className = 'ex-feedback show no'; fb.textContent = tx('Escribe un número.', 'Type a number.'); return; }
      const ok = near(v, answer), w = wrong.find(([x]) => near(v, x));
      fb.className = 'ex-feedback show ' + (ok ? 'ok' : 'no');
      fb.innerHTML = ok ? tx('<strong>¡Correcto!</strong> ', '<strong>Correct!</strong> ') + why
        : tx('<strong>No exactamente.</strong> ', '<strong>Not quite.</strong> ') + (w ? w[1] : (hint || tx('Revisa los pasos e inténtalo de nuevo.', 'Check the steps and try again.')));
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    return h('section', { class: 'card exercise' },
      h('div', { class: 'ex-head' }, h('span', { class: 'ex-badge' }, '✎'), h('h3', null, title)),
      h('div', { class: 'ex-q', html: question }),
      h('div', { class: 'ex-num' }, inp, unit ? h('span', null, unit) : null, button(tx('Comprobar', 'Check'), check, 'primary')), fb);
  }

  /** practice([{ type: 'num'|'opt', title, visual, ... }]) — sin puntajes: sólo explicaciones. */
  function practice(list) {
    const views = list.map((e) => {
      const el = e.type === 'num' ? numeric(e) : exercise(e);
      el.classList.remove('card', 'exercise'); el.classList.add('pr-item');
      if (e.visual) el.insertBefore(e.visual, el.querySelector('.ex-opts, .ex-num'));
      const t = el.querySelector('h3'); t.replaceWith(h('h4', null, t.textContent));
      return el;
    });
    let i = 0;
    const dots = h('div', { class: 'pr-dots' }, list.map((e, k) => h('button', { type: 'button', 'aria-label': tx(`Ejercicio ${k + 1}: ${e.title}`, `Exercise ${k + 1}: ${e.title}`), onclick: () => go(k) }, String(k + 1))));
    const prev = button(tx('← Anterior', '← Previous'), () => go(i - 1), 'ghost'), next = button(tx('Siguiente →', 'Next →'), () => go(i + 1), 'primary');
    const go = (k) => {
      i = k;
      views.forEach((v, j) => { v.style.display = j === i ? '' : 'none'; });
      [...dots.children].forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-current', j === i ? 'true' : 'false'); });
      prev.style.visibility = i ? 'visible' : 'hidden'; next.style.visibility = i < views.length - 1 ? 'visible' : 'hidden';
    };
    const card = h('section', { class: 'card exercise practice' },
      h('h3', null, tx('Practica', 'Practice')),
      App.lead(tx('Puedes equivocarte sin problema: cada respuesta explica el porqué.', 'It is fine to get things wrong: every answer explains why.')),
      dots, views, h('div', { class: 'pr-nav' }, prev, next));
    go(0);
    return card;
  }

  // ---------- Gráficos descriptivos ----------
  /** Dibuja un histograma en un chart ya creado. cls(bin) permite colorear. */
  function drawHist(c, bins, { cls, tip } = {}) {
    bins.forEach((b) => {
      const w = c.X(b.x1) - c.X(b.x0);
      c.plot.appendChild(s('rect', { class: 'bar ' + (cls ? cls(b) : ''), x: c.X(b.x0) + 0.5, width: Math.max(0.5, w - 1), y: c.Y(b.n), height: Math.max(0, c.Y(0) - c.Y(b.n)), tip: tip ? tip(b) : null }));
    });
  }
  /**
   * Dibuja un boxplot horizontal centrado en cy (px).
   * parts: qué piezas mostrar. tips(b): explicaciones por pieza.
   */
  function drawBox(c, b, cy, hh, { parts = { med: 1, box: 1, whisk: 1, out: 1 }, tips = {}, cls = '' } = {}) {
    const g = s('g', { class: 'bx ' + cls }), X = c.X;
    if (parts.whisk) {
      const wh = (x0, x1, t) => { const k = s('g', { class: 'bx-w', tip: t });
        k.append(s('line', { x1: X(x0), x2: X(x1), y1: cy, y2: cy }), s('line', { x1: X(x1), x2: X(x1), y1: cy - hh / 4, y2: cy + hh / 4 }),
          s('rect', { x: Math.min(X(x0), X(x1)), width: Math.max(6, Math.abs(X(x1) - X(x0))), y: cy - hh / 4, height: hh / 2, fill: 'transparent' }));
        g.appendChild(k); };
      wh(b.q1, b.lo, tips.lo); wh(b.q3, b.hi, tips.hi);
    }
    if (parts.box) g.appendChild(s('rect', { class: 'bx-box', x: X(b.q1), width: Math.max(1, X(b.q3) - X(b.q1)), y: cy - hh / 2, height: hh, rx: 3, tip: tips.box }));
    if (parts.med) g.appendChild(s('line', { class: 'bx-med', x1: X(b.med), x2: X(b.med), y1: cy - hh / 2, y2: cy + hh / 2, tip: tips.med }));
    if (parts.out) b.out.forEach((v) => g.appendChild(s('circle', { class: 'bx-out', cx: X(v), cy, r: 4, tip: tips.out ? tips.out(v) : null })));
    c.plot.appendChild(g);
    return g;
  }
  /** Línea vertical con etiqueta. */
  function vline(c, x, cls, label, tip, dy = 0, side) {
    const px = c.X(x), right = side ? side === 'der' : px < c.w * 0.72;
    c.plot.appendChild(s('line', { class: cls, x1: px, x2: px, y1: c.m.t, y2: c.H - c.m.b, tip }));
    if (label) c.plot.appendChild(s('text', { class: 'vl-label', x: px + (right ? 6 : -6), y: c.m.t + 12 + dy, 'text-anchor': right ? 'start' : 'end' }, label));
  }

  /** Afirmaciones para juzgar: [[texto, esCorrecta, porqué]] */
  function judge(list, labels = [tx('Correcta', 'Correct'), tx('Incorrecta', 'Incorrect')]) {
    return h('div', { class: 'q-list' }, list.map(([text, ok, why]) => {
      const fb = h('p', { class: 'q-fb', role: 'status' });
      const bs = labels.map((l, i) => h('button', { type: 'button', onclick: () => {
        const right = (i === 0) === ok;
        bs.forEach((b, j) => { b.className = j === i ? 'on ' + (right ? 'ok' : 'no') : ''; });
        fb.innerHTML = (right ? tx('<b>Así es.</b> ', '<b>That is right.</b> ') : tx('<b>Míralo de nuevo.</b> ', '<b>Look again.</b> ')) + why;
      } }, l));
      return h('div', { class: 'q-row' }, h('div', { class: 'q-name', html: text }), h('div', { class: 'q-btns' }, bs), fb);
    }));
  }
  /** Curva de una función en un chart ya creado. */
  const curveOf = (c, fn, a, b, cls = 'curve strong', n = 160) => c.plot.appendChild(s('path', { class: cls, d: App.pathFrom(Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [c.X(x), c.Y(fn(x))]; })) }));
  /** Área bajo una función. */
  const areaOf = (c, fn, a, b, cls, n = 80) => c.plot.appendChild(s('path', { class: 'region ' + cls, d: App.pathFrom([[c.X(a), c.Y(0)], ...Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [c.X(x), c.Y(fn(x))]; }), [c.X(b), c.Y(0)]]) + 'Z' }));
  /** n valores normales con media 0 y DE 1 exactas. */
  const zExact = (n, seed) => { const r = Stats.rng(seed), v = Array.from({ length: n }, () => r.normal()), m = Stats.mean(v), d = Stats.sd(v); return v.map((x) => (x - m) / d); };
  /** Fila de resultados que se puede volver a llenar. */
  const statRow = () => { const el = h('div', { class: 'stats-row' }); return { el, set: (...xs) => { el.innerHTML = ''; el.append(...xs.map(([l, v]) => App.stat(l, v))); } }; };

  Object.assign(App, { judge, curveOf, areaOf, zExact, statRow });
  Object.assign(App, { seg, table, code, hook, steps, fichas, para: p, mistake, numeric, practice, drawHist, drawBox, vline });
})();
