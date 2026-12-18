(function () {
  'use strict';
  const { h, s, chart, card, lead, register, select, button, callout, slider } = App;
  const F = Stats.fmt, P = (x) => Stats.pctFmt(x);

  /** Determina qué prueba corresponde a un par de variables. */
  function plan(dep, ind) {
    const t = [dep.type, ind.type];
    if (dep.key === ind.key) return { kind: 'same' };
    if (t[0] === 'num' && t[1] === 'num') return { kind: 'reg', y: dep, x: ind };
    if (t.includes('num') && t.includes('bin')) return { kind: 't', y: t[0] === 'num' ? dep : ind, g: t[0] === 'bin' ? dep : ind, swapped: t[0] === 'bin' };
    if (t.includes('num') && t.includes('cat')) return { kind: 'anova', y: t[0] === 'num' ? dep : ind, g: t[0] === 'cat' ? dep : ind, swapped: t[0] === 'cat' };
    return { kind: 'chi', a: dep, b: ind };
  }
  function directions(p) {
    if (p.kind === 'reg') return [['pos', 'positiva (a más X, más Y)'], ['neg', 'negativa (a más X, menos Y)'], ['any', 'sin dirección (hay relación)']];
    if (p.kind === 't') return [['b', `mayor en "${p.g.levels[1]}"`], ['a', `mayor en "${p.g.levels[0]}"`], ['any', 'distinta (sin dirección)']];
    return [['any', 'existe asociación / diferencia']];
  }

  function texts(T, p, dir) {
    const who = T.pop.who;
    if (p.kind === 'reg') {
      const { x, y } = p;
      const concept = dir === 'pos' ? `Entre ${who}, a mayor ${x.label}, mayor ${y.label}.` : dir === 'neg' ? `Entre ${who}, a mayor ${x.label}, menor ${y.label}.` : `Entre ${who}, ${x.label} se relaciona con ${y.label}.`;
      return { concept, h0: 'β₁ = 0', h1: dir === 'pos' ? 'β₁ > 0' : dir === 'neg' ? 'β₁ < 0' : 'β₁ ≠ 0',
        h0t: `${x.short} no se relaciona linealmente con ${y.short}: la pendiente en la población es cero.`,
        h1t: `La pendiente poblacional es ${dir === 'pos' ? 'positiva' : dir === 'neg' ? 'negativa' : 'distinta de cero'}.`,
        test: 'Regresión lineal simple (prueba t del coeficiente)', link: 'regsimple',
        why: `Ambas variables son <b>numéricas</b>. La pendiente β₁ indica cuánto cambia ${y.short} por cada unidad de ${x.short}. Para controlar por otras variables, usarías regresión múltiple.` };
    }
    if (p.kind === 't') {
      const { y, g } = p; const [A, B] = g.levels;
      const concept = dir === 'b' ? `Entre ${who}, ${y.label} es mayor en "${B}" que en "${A}" (${g.label}).` : dir === 'a' ? `Entre ${who}, ${y.label} es mayor en "${A}" que en "${B}" (${g.label}).` : `Entre ${who}, ${y.label} difiere según ${g.label}.`;
      return { concept, h0: `μ<sub>${B}</sub> = μ<sub>${A}</sub>`, h1: `μ<sub>${B}</sub> ${dir === 'b' ? '>' : dir === 'a' ? '<' : '≠'} μ<sub>${A}</sub>`,
        h0t: `El promedio de ${y.short} es el mismo en ambos grupos de la población.`, h1t: 'Los promedios poblacionales difieren' + (dir === 'any' ? '.' : ' en la dirección esperada (prueba unilateral).'),
        test: 't de Student para dos muestras independientes (Welch)', link: 'ttest',
        why: `Comparamos el <b>promedio</b> de una variable numérica (${y.short}) entre los dos grupos de una variable dicotómica (${g.label}).` + (p.swapped ? ` <br><i>Nota:</i> elegiste una variable dicotómica como dependiente; el modelo formal sería una <b>regresión logística</b> (ver <a href="#logit">módulo 4.1</a>). La prueba t responde una pregunta relacionada: ¿difiere ${y.short} entre los grupos?` : '') };
    }
    if (p.kind === 'anova') {
      const { y, g } = p;
      return { concept: `Entre ${who}, ${y.label} difiere según ${g.label}.`, h0: 'μ₁ = μ₂ = μ₃', h1: 'al menos una μ es distinta',
        h0t: `Los tres niveles de ${g.label} tienen el mismo promedio de ${y.short}.`, h1t: 'Al menos un grupo tiene un promedio distinto.',
        test: 'ANOVA de un factor (prueba F)', link: 'anova',
        why: `Comparamos promedios de una variable numérica entre <b>tres o más</b> grupos. El ANOVA generaliza la prueba t a más de dos grupos.` };
    }
    const { a, b } = p;
    return { concept: `Entre ${who}, ${a.label} está asociada con ${b.label}.`, h0: 'independencia', h1: 'asociación',
      h0t: `La distribución de ${a.short} es la misma en todos los niveles de ${b.short}.`, h1t: 'La distribución de una variable cambia según los niveles de la otra.',
      test: 'Prueba χ² de independencia', link: 'chi',
      why: 'Ambas variables son <b>categóricas</b>: comparamos frecuencias observadas con las esperadas si no hubiera relación.' };
  }

  // ---------- Visualización + prueba ----------
  function look(T, p, dir, n, seed) {
    const data = Themes.generate(T, n, seed);
    const box = h('div', { class: 'look' });
    let pval, sign, statLine, effect;
    if (p.kind === 'reg') {
      const x = data.map(p.x.get), y = data.map(p.y.get), M = Stats.ols(y, [x]);
      const r = Stats.corr(x, y);
      const xl = Math.min(...x), xh = Math.max(...x), yl = Math.min(...y), yh = Math.max(...y);
      const c = chart({ x: [xl, xh], y: [yl, yh], h: 300, xLabel: p.x.label, yLabel: p.y.short });
      x.forEach((v, i) => c.plot.appendChild(s('circle', { class: 'pt ga faint', cx: c.X(v), cy: c.Y(y[i]), r: 3 })));
      c.plot.appendChild(s('line', { class: 'reg-line', x1: c.X(xl), x2: c.X(xh), y1: c.Y(M.beta[0] + M.beta[1] * xl), y2: c.Y(M.beta[0] + M.beta[1] * xh),
        tip: { tag: 'Recta de regresión', title: `Ŷ = ${F(M.beta[0], 2)} + ${F(M.beta[1], 3)}·X`, body: `Por cada unidad de ${p.x.short}, ${p.y.short} cambia en promedio ${F(M.beta[1], 3)}. Correlación r = ${F(r, 2)}.` } }));
      box.appendChild(c.svg);
      pval = M.pvals[1]; sign = Math.sign(M.beta[1]);
      statLine = [['β₁', F(M.beta[1], 3), 'Pendiente estimada: cambio promedio en Y por cada unidad de X.'], ['t', F(M.tvals[1], 2), 'β₁ dividido por su error estándar.'], ['r', F(r, 2), 'Correlación de Pearson (−1 a 1): fuerza y dirección de la relación lineal.'], ['R²', F(M.r2, 3), `Proporción de la variación de ${p.y.short} explicada por ${p.x.short}.`]];
      effect = { pos: 1, neg: -1 }[dir];
    } else if (p.kind === 't') {
      const A = data.filter((r) => p.g.get(r) === 0).map(p.y.get), B = data.filter((r) => p.g.get(r) === 1).map(p.y.get);
      const R = Stats.tTestWelch(A, B);
      const all = A.concat(B), lo = Math.min(...all), hi = Math.max(...all);
      const c = chart({ x: [lo, hi], y: [0, 2], h: 200, m: { t: 10, r: 16, b: 40, l: 130 }, yTicks: [], xLabel: p.y.label });
      const jr = Stats.rng(seed + 1);
      [[A, p.g.levels[0], 'ga', 0.6, R.ma], [B, p.g.levels[1], 'gb', 1.45, R.mb]].forEach(([v, name, cls, yc, m]) => {
        const cy = c.Y(yc);
        c.plot.appendChild(s('text', { x: 122, y: cy + 4, 'text-anchor': 'end', class: 'bar-label' }, name));
        v.forEach((val) => c.plot.appendChild(s('circle', { class: 'pt faint ' + cls, cx: c.X(val), cy: cy + (jr() - 0.5) * 46, r: 2.6 })));
        c.plot.appendChild(s('rect', { class: 'mean-mark ' + cls, x: c.X(m) - 3, y: cy - 28, width: 6, height: 56, tip: { tag: 'Media', title: `${name}: ${F(m, 2)}`, body: `Promedio de ${p.y.short} en este grupo (n = ${v.length}).` } }));
      });
      box.appendChild(c.svg);
      pval = R.p; sign = Math.sign(R.diff);
      statLine = [['Diferencia', F(R.diff, 2), `Media de "${p.g.levels[1]}" menos media de "${p.g.levels[0]}".`], ['t', F(R.t, 2), 'Diferencia dividida por su error estándar.'], ['gl', F(R.df, 1), 'Grados de libertad (Welch).'], ['d de Cohen', F(R.diff / Math.sqrt((R.sa ** 2 + R.sb ** 2) / 2), 2), 'Tamaño del efecto en desviaciones estándar.']];
      effect = { b: 1, a: -1 }[dir];
    } else if (p.kind === 'anova') {
      const k = p.g.levels.length, groups = p.g.levels.map((_, i) => data.filter((r) => p.g.get(r) === i).map(p.y.get));
      const all = groups.flat(), gm = Stats.mean(all);
      const ssb = Stats.sum(groups.map((g) => g.length * (Stats.mean(g) - gm) ** 2)), ssw = Stats.sum(groups.map((g) => Stats.sum(g.map((v) => (v - Stats.mean(g)) ** 2))));
      const df1 = k - 1, df2 = all.length - k, Fv = (ssb / df1) / (ssw / df2);
      pval = 1 - Stats.fCdf(Fv, df1, df2);
      const ms = groups.map((g) => [Stats.mean(g), Stats.sd(g) / Math.sqrt(g.length) * 1.96]);
      const lo = Math.min(...ms.map(([m, e]) => m - e)), hi = Math.max(...ms.map(([m, e]) => m + e)), pad = (hi - lo) * 0.3;
      const c = chart({ x: [-0.5, k - 0.5], y: [lo - pad, hi + pad], h: 260, xTicks: p.g.levels.map((_, i) => i), xFmt: (i) => p.g.levels[i], yLabel: p.y.short });
      ms.forEach(([m, e], i) => {
        c.plot.appendChild(s('line', { class: 'ci-line', x1: c.X(i), x2: c.X(i), y1: c.Y(m - e), y2: c.Y(m + e) }));
        c.plot.appendChild(s('circle', { class: 'ci-point', cx: c.X(i), cy: c.Y(m), r: 7, tip: { tag: 'Media e IC 95%', title: `${p.g.levels[i]}: ${F(m, 2)}`, body: `Intervalo 95%: ${F(m - e, 2)} a ${F(m + e, 2)} (n = ${groups[i].length}).` } }));
      });
      box.appendChild(c.svg);
      statLine = [['F', F(Fv, 2), 'Variación entre grupos ÷ variación dentro de los grupos.'], ['gl', `${df1}, ${df2}`, 'Grados de libertad entre y dentro de grupos.'], ['η²', F(ssb / (ssb + ssw), 3), 'Proporción de la variación total explicada por los grupos.']];
    } else {
      const tab = p.a.levels.map(() => p.b.levels.map(() => 0));
      data.forEach((r) => { tab[p.a.get(r)][p.b.get(r)]++; });
      const R = Stats.chiSquare(tab);
      pval = R.p;
      const c = chart({ x: [0, 1], y: [0, 1], h: 40 + p.a.levels.length * 50, m: { t: 10, r: 16, b: 30, l: 140 }, yTicks: [], xTicks: [0, 0.25, 0.5, 0.75, 1], xFmt: (v) => F(v * 100, 0) + '%' });
      p.a.levels.forEach((lvl, i) => {
        const y0 = 14 + i * 50; let acc = 0;
        c.plot.appendChild(s('text', { x: 132, y: y0 + 19, 'text-anchor': 'end', class: 'bar-label' }, lvl));
        p.b.levels.forEach((bl, j) => {
          const fr = tab[i][j] / R.rows[i];
          c.plot.appendChild(s('rect', { class: 'bar seg' + j, x: c.X(acc), width: c.X(acc + fr) - c.X(acc), y: y0, height: 30,
            tip: { tag: 'Distribución condicional', title: `${bl}: ${P(fr)}`, body: `Entre quienes tienen ${p.a.short} = "${lvl}", el ${P(fr)} tiene ${p.b.short} = "${bl}" (${tab[i][j]} de ${R.rows[i]}).` } }));
          acc += fr;
        });
      });
      box.appendChild(c.svg);
      box.appendChild(h('div', { class: 'legend' }, p.b.levels.map((l, j) => h('span', { class: 'lg seg' + j }, l))));
      statLine = [['χ²', F(R.chi2, 2), 'Distancia entre la tabla observada y la esperada bajo independencia.'], ['gl', R.df, '(filas − 1) × (columnas − 1).'], ['V de Cramér', F(R.cramerV, 2), 'Fuerza de la asociación (0 a 1).']];
    }
    // valor p unilateral si hay dirección
    let pShown = pval, oneSided = false;
    if (effect) { oneSided = true; pShown = sign === effect ? pval / 2 : 1 - pval / 2; }
    statLine.push([oneSided ? 'p (unilateral)' : 'p', Stats.fmtP(pShown), oneSided ? 'Como la hipótesis tiene dirección, usamos el valor p de una cola: sólo cuentan como evidencia los resultados en la dirección esperada.' : 'Probabilidad de un resultado tan extremo o más si H₀ fuera cierta.']);
    box.appendChild(h('div', { class: 'stats-row' }, statLine.map(([l, v, b]) => App.stat(l, v, { tag: 'Resultado', title: l, body: b }))));
    let verdict;
    if (pShown < 0.05) verdict = callout('ok', `<b>Los datos apoyan H₁.</b> Con p ${pShown < 0.001 ? '< 0,001' : '= ' + F(pShown, 3)} rechazamos H₀ al 5%. (Recuerda: los datos son simulados.)`);
    else if (effect && sign !== effect && pval < 0.05) verdict = callout('warn', '<b>Sorpresa:</b> hay una relación significativa, pero en la <b>dirección contraria</b> a la que planteaste. No rechazamos H₀ en tu prueba unilateral.');
    else verdict = callout('note', `<b>No hay evidencia suficiente para rechazar H₀</b> (p = ${F(pShown, 3)}). Prueba con una muestra más grande: ¿cambia la conclusión?`);
    box.appendChild(verdict);
    return box;
  }

  register({
    id: 'hipotesis', group: 'tools', icon: 'bulb', blurb: 'Formula H₀ y H₁ y mírala con datos', title: 'Generador de hipótesis', kicker: 'Herramienta',
    subtitle: (T) => `Combina variables de tu tema (<b>${T.name}</b>), obtén la hipótesis formal y la prueba adecuada, y luego <b>mírala</b> con datos simulados.`,
    render(el, T) {
      const vars = Themes.variables(T);
      const typeName = { num: 'numérica', bin: 'dicotómica', cat: 'categórica' };
      const opt = vars.map((v) => ({ value: v.key, label: `${v.label}  ·  ${typeName[v.type]}` }));
      let depK = 'y', indK = 'x0', dir = 'pos', n = 200, seed = 1;
      const dirBox = h('span'), out = h('div');
      const saved = loadSaved();

      const depSel = select(opt, depK, (v) => { depK = v; resetDir(); render(); }, 'wide');
      const indSel = select(opt, indK, (v) => { indK = v; resetDir(); render(); }, 'wide');
      function resetDir() { const p = plan(vars.find((v) => v.key === depK), vars.find((v) => v.key === indK)); dir = directions(p)[0][0]; }

      el.appendChild(card('1 · Arma tu hipótesis',
        h('div', { class: 'hyp-builder' },
          h('label', null, h('span', { class: 'slider-label', tip: { tag: 'Concepto', title: 'Variable dependiente', body: 'Lo que quieres explicar: el resultado o fenómeno de interés.' } }, 'Quiero explicar (variable dependiente)'), depSel),
          h('label', null, h('span', { class: 'slider-label', tip: { tag: 'Concepto', title: 'Variable independiente', body: 'Lo que crees que influye o se relaciona con la dependiente.' } }, 'a partir de (variable independiente)'), indSel),
          h('label', null, h('span', { class: 'slider-label', tip: { tag: 'Concepto', title: 'Dirección de la hipótesis', body: 'Una hipótesis <b>direccional</b> (p. ej. "a más X, más Y") es más precisa y se evalúa con una prueba unilateral. Una no direccional sólo afirma que hay relación.' } }, 'Relación esperada'), dirBox))));
      el.appendChild(out);

      function render() {
        const dep = vars.find((v) => v.key === depK), ind = vars.find((v) => v.key === indK);
        const p = plan(dep, ind);
        dirBox.innerHTML = '';
        out.innerHTML = '';
        if (p.kind === 'same') { out.appendChild(callout('warn', 'Elige dos variables distintas.')); return; }
        const dirs = directions(p);
        if (!dirs.find((d) => d[0] === dir)) dir = dirs[0][0];
        dirBox.appendChild(select(dirs.map(([v, l]) => ({ value: v, label: l })), dir, (v) => { dir = v; render(); }, 'wide'));
        const t = texts(T, p, dir);
        const lookBox = h('div');
        const doLook = () => { lookBox.innerHTML = ''; lookBox.appendChild(look(T, p, dir, n, seed)); };
        out.appendChild(card('2 · Tu hipótesis',
          h('blockquote', { class: 'concept-hyp', tip: { tag: 'Hipótesis de investigación', title: 'Hipótesis conceptual', body: 'Enunciado sustantivo, en lenguaje de tu disciplina. Debe ser <b>falsable</b>: los datos podrían contradecirla.' } }, t.concept),
          h('div', { class: 'hyp' },
            h('div', { class: 'hyp-item', tip: { tag: 'Hipótesis nula', title: 'H₀', body: t.h0t + ' Es la hipótesis que la prueba intenta rechazar.' } }, h('b', null, 'H₀: '), h('span', { html: t.h0 })),
            h('div', { class: 'hyp-item', tip: { tag: 'Hipótesis alternativa', title: 'H₁', body: t.h1t + ' Es la traducción estadística de tu hipótesis conceptual.' } }, h('b', null, 'H₁: '), h('span', { html: t.h1 }))),
          h('div', { class: 'test-suggest' }, h('span', { class: 'ts-label' }, 'Prueba sugerida'), h('strong', null, t.test), h('p', { html: t.why }), t.link ? h('a', { href: '#' + t.link }, 'Repasar este módulo →') : null),
          h('div', { class: 'btn-row' },
            button('Mirar la hipótesis con datos', () => { doLook(); }, 'primary'),
            button('Guardar hipótesis', () => { saved.unshift({ theme: T.id, depK, indK, dir, text: t.concept }); storeSaved(saved.slice(0, 12)); drawSaved(); }, 'ghost'))));
        out.appendChild(card('3 · Mírala',
          h('div', { class: 'controls' },
            slider({ label: 'Tamaño de muestra', min: 20, max: 1500, step: 10, value: n, onInput: (v) => { n = v; if (lookBox.firstChild) doLook(); } }),
            button('Nueva muestra', () => { seed++; doLook(); }, 'ghost')),
          lookBox));
        doLook();
      }
      const savedBox = h('div');
      function drawSaved() {
        savedBox.innerHTML = '';
        const mine = saved.filter((x) => x.theme === T.id);
        if (!mine.length) { savedBox.appendChild(h('p', { class: 'muted' }, 'Aún no guardas hipótesis en este tema.')); return; }
        savedBox.appendChild(h('ul', { class: 'saved-list' }, mine.map((x) => h('li', null,
          h('button', { type: 'button', class: 'link', onclick: () => { depK = x.depK; indK = x.indK; dir = x.dir; depSel.value = depK; indSel.value = indK; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); } }, x.text)))));
      }
      el.appendChild(card('Mis hipótesis guardadas', savedBox));
      resetDir(); render(); drawSaved();
    },
  });

  function loadSaved() { try { return JSON.parse(App.store.get('ecs-hyp') || '[]'); } catch (e) { return []; } }
  function storeSaved(a) { App.store.set('ecs-hyp', JSON.stringify(a)); }
})();
