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
    if (p.kind === 'reg') return [['pos', tx('positiva (a más X, más Y)', 'positive (more X, more Y)')], ['neg', tx('negativa (a más X, menos Y)', 'negative (more X, less Y)')], ['any', tx('sin dirección (hay relación)', 'no direction (there is a relationship)')]];
    if (p.kind === 't') return [['b', tx(`mayor en "${p.g.levels[1]}"`, `higher in "${p.g.levels[1]}"`)], ['a', tx(`mayor en "${p.g.levels[0]}"`, `higher in "${p.g.levels[0]}"`)], ['any', tx('distinta (sin dirección)', 'different (no direction)')]];
    return [['any', tx('existe asociación / diferencia', 'there is an association / difference')]];
  }

  function texts(T, p, dir) {
    const who = T.pop.who;
    if (p.kind === 'reg') {
      const { x, y } = p;
      const concept = dir === 'pos' ? tx(`Entre ${who}, a mayor ${x.label}, mayor ${y.label}.`, `Among ${who}, the higher the ${x.label}, the higher the ${y.label}.`) : dir === 'neg' ? tx(`Entre ${who}, a mayor ${x.label}, menor ${y.label}.`, `Among ${who}, the higher the ${x.label}, the lower the ${y.label}.`) : tx(`Entre ${who}, ${x.label} se relaciona con ${y.label}.`, `Among ${who}, ${x.label} is related to ${y.label}.`);
      return { concept, h0: 'β₁ = 0', h1: dir === 'pos' ? 'β₁ > 0' : dir === 'neg' ? 'β₁ < 0' : 'β₁ ≠ 0',
        h0t: tx(`${x.short} no se relaciona linealmente con ${y.short}: la pendiente en la población es cero.`, `${x.short} is not linearly related to ${y.short}: the slope in the population is zero.`),
        h1t: tx(`La pendiente poblacional es ${dir === 'pos' ? 'positiva' : dir === 'neg' ? 'negativa' : 'distinta de cero'}.`, `The population slope is ${dir === 'pos' ? 'positive' : dir === 'neg' ? 'negative' : 'different from zero'}.`),
        test: tx('Regresión lineal simple (prueba t del coeficiente)', 'Simple linear regression (t-test of the coefficient)'), link: 'regsimple',
        why: tx(`Ambas variables son <b>numéricas</b>. La pendiente β₁ indica cuánto cambia ${y.short} por cada unidad de ${x.short}. Para controlar por otras variables, usarías regresión múltiple.`, `Both variables are <b>numeric</b>. The slope β₁ indicates how much ${y.short} changes for each unit of ${x.short}. To control for other variables, you would use multiple regression.`) };
    }
    if (p.kind === 't') {
      const { y, g } = p; const [A, B] = g.levels;
      const concept = dir === 'b' ? tx(`Entre ${who}, ${y.label} es mayor en "${B}" que en "${A}" (${g.label}).`, `Among ${who}, ${y.label} is higher in "${B}" than in "${A}" (${g.label}).`) : dir === 'a' ? tx(`Entre ${who}, ${y.label} es mayor en "${A}" que en "${B}" (${g.label}).`, `Among ${who}, ${y.label} is higher in "${A}" than in "${B}" (${g.label}).`) : tx(`Entre ${who}, ${y.label} difiere según ${g.label}.`, `Among ${who}, ${y.label} differs by ${g.label}.`);
      return { concept, h0: `μ<sub>${B}</sub> = μ<sub>${A}</sub>`, h1: `μ<sub>${B}</sub> ${dir === 'b' ? '>' : dir === 'a' ? '<' : '≠'} μ<sub>${A}</sub>`,
        h0t: tx(`El promedio de ${y.short} es el mismo en ambos grupos de la población.`, `The average ${y.short} is the same in both groups of the population.`), h1t: tx('Los promedios poblacionales difieren', 'The population averages differ') + (dir === 'any' ? '.' : tx(' en la dirección esperada (prueba unilateral).', ' in the expected direction (one-sided test).')),
        test: tx('t de Student para dos muestras independientes (Welch)', "Student's t-test for two independent samples (Welch)"), link: 'ttest',
        why: tx(`Comparamos el <b>promedio</b> de una variable numérica (${y.short}) entre los dos grupos de una variable dicotómica (${g.label}).`, `We compare the <b>average</b> of a numeric variable (${y.short}) between the two groups of a dichotomous variable (${g.label}).`) + (p.swapped ? tx(` <br><i>Nota:</i> elegiste una variable dicotómica como dependiente; el modelo formal sería una <b>regresión logística</b> (ver <a href="#logit">módulo 4.1</a>). La prueba t responde una pregunta relacionada: ¿difiere ${y.short} entre los grupos?`, ` <br><i>Note:</i> you chose a dichotomous variable as the dependent one; the formal model would be a <b>logistic regression</b> (see <a href="#logit">module 4.1</a>). The t-test answers a related question: does ${y.short} differ between the groups?`) : '') };
    }
    if (p.kind === 'anova') {
      const { y, g } = p;
      return { concept: tx(`Entre ${who}, ${y.label} difiere según ${g.label}.`, `Among ${who}, ${y.label} differs by ${g.label}.`), h0: 'μ₁ = μ₂ = μ₃', h1: tx('al menos una μ es distinta', 'at least one μ is different'),
        h0t: tx(`Los tres niveles de ${g.label} tienen el mismo promedio de ${y.short}.`, `The three levels of ${g.label} have the same average ${y.short}.`), h1t: tx('Al menos un grupo tiene un promedio distinto.', 'At least one group has a different average.'),
        test: tx('ANOVA de un factor (prueba F)', 'One-way ANOVA (F test)'), link: 'anova',
        why: tx(`Comparamos promedios de una variable numérica entre <b>tres o más</b> grupos. El ANOVA generaliza la prueba t a más de dos grupos.`, `We compare averages of a numeric variable across <b>three or more</b> groups. ANOVA generalizes the t-test to more than two groups.`) };
    }
    const { a, b } = p;
    return { concept: tx(`Entre ${who}, ${a.label} está asociada con ${b.label}.`, `Among ${who}, ${a.label} is associated with ${b.label}.`), h0: 'independencia', h1: tx('asociación', 'association'),
      h0t: tx(`La distribución de ${a.short} es la misma en todos los niveles de ${b.short}.`, `The distribution of ${a.short} is the same at all levels of ${b.short}.`), h1t: tx('La distribución de una variable cambia según los niveles de la otra.', 'The distribution of one variable changes across the levels of the other.'),
      test: tx('Prueba χ² de independencia', 'χ² test of independence'), link: 'chi',
      why: tx('Ambas variables son <b>categóricas</b>: comparamos frecuencias observadas con las esperadas si no hubiera relación.', 'Both variables are <b>categorical</b>: we compare observed frequencies with those expected if there were no relationship.') };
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
        tip: { tag: tx('Recta de regresión', 'Regression line'), title: `Ŷ = ${F(M.beta[0], 2)} + ${F(M.beta[1], 3)}·X`, body: tx(`Por cada unidad de ${p.x.short}, ${p.y.short} cambia en promedio ${F(M.beta[1], 3)}. Correlación r = ${F(r, 2)}.`, `For each unit of ${p.x.short}, ${p.y.short} changes on average by ${F(M.beta[1], 3)}. Correlation r = ${F(r, 2)}.`) } }));
      box.appendChild(c.svg);
      pval = M.pvals[1]; sign = Math.sign(M.beta[1]);
      statLine = [['β₁', F(M.beta[1], 3), tx('Pendiente estimada: cambio promedio en Y por cada unidad de X.', 'Estimated slope: average change in Y for each unit of X.')], ['t', F(M.tvals[1], 2), tx('β₁ dividido por su error estándar.', 'β₁ divided by its standard error.')], ['r', F(r, 2), tx('Correlación de Pearson (−1 a 1): fuerza y dirección de la relación lineal.', "Pearson's correlation (−1 to 1): strength and direction of the linear relationship.")], ['R²', F(M.r2, 3), tx(`Proporción de la variación de ${p.y.short} explicada por ${p.x.short}.`, `Proportion of the variation in ${p.y.short} explained by ${p.x.short}.`)]];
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
        c.plot.appendChild(s('rect', { class: 'mean-mark ' + cls, x: c.X(m) - 3, y: cy - 28, width: 6, height: 56, tip: { tag: tx('Media', 'Mean'), title: `${name}: ${F(m, 2)}`, body: tx(`Promedio de ${p.y.short} en este grupo (n = ${v.length}).`, `Average ${p.y.short} in this group (n = ${v.length}).`) } }));
      });
      box.appendChild(c.svg);
      pval = R.p; sign = Math.sign(R.diff);
      statLine = [[tx('Diferencia', 'Difference'), F(R.diff, 2), tx(`Media de "${p.g.levels[1]}" menos media de "${p.g.levels[0]}".`, `Mean of "${p.g.levels[1]}" minus mean of "${p.g.levels[0]}".`)], ['t', F(R.t, 2), tx('Diferencia dividida por su error estándar.', 'Difference divided by its standard error.')], ['gl', F(R.df, 1), tx('Grados de libertad (Welch).', 'Degrees of freedom (Welch).')], [tx('d de Cohen', "Cohen's d"), F(R.diff / Math.sqrt((R.sa ** 2 + R.sb ** 2) / 2), 2), tx('Tamaño del efecto en desviaciones estándar.', 'Effect size in standard deviations.')]];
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
        c.plot.appendChild(s('circle', { class: 'ci-point', cx: c.X(i), cy: c.Y(m), r: 7, tip: { tag: tx('Media e IC 95%', 'Mean and 95% CI'), title: `${p.g.levels[i]}: ${F(m, 2)}`, body: tx(`Intervalo 95%: ${F(m - e, 2)}${tx(' a ', ' to ')}${F(m + e, 2)} (n = ${groups[i].length}).`, `95% interval: ${F(m - e, 2)} to ${F(m + e, 2)} (n = ${groups[i].length}).`) } }));
      });
      box.appendChild(c.svg);
      statLine = [['F', F(Fv, 2), tx('Variación entre grupos ÷ variación dentro de los grupos.', 'Variation between groups ÷ variation within groups.')], ['gl', `${df1}, ${df2}`, tx('Grados de libertad entre y dentro de grupos.', 'Degrees of freedom between and within groups.')], ['η²', F(ssb / (ssb + ssw), 3), tx('Proporción de la variación total explicada por los grupos.', 'Proportion of the total variation explained by the groups.')]];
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
            tip: { tag: tx('Distribución condicional', 'Conditional distribution'), title: `${bl}: ${P(fr)}`, body: tx(`Entre quienes tienen ${p.a.short} = "${lvl}", el ${P(fr)} tiene ${p.b.short} = "${bl}" (${tab[i][j]} de ${R.rows[i]}).`, `Among those with ${p.a.short} = "${lvl}", ${P(fr)} have ${p.b.short} = "${bl}" (${tab[i][j]} of ${R.rows[i]}).`) } }));
          acc += fr;
        });
      });
      box.appendChild(c.svg);
      box.appendChild(h('div', { class: 'legend' }, p.b.levels.map((l, j) => h('span', { class: 'lg seg' + j }, l))));
      statLine = [['χ²', F(R.chi2, 2), tx('Distancia entre la tabla observada y la esperada bajo independencia.', 'Distance between the observed table and the one expected under independence.')], ['gl', R.df, '(filas − 1) × (columnas − 1).'], [tx('V de Cramér', "Cramér's V"), F(R.cramerV, 2), tx('Fuerza de la asociación (0 a 1).', 'Strength of the association (0 to 1).')]];
    }
    // valor p unilateral si hay dirección
    let pShown = pval, oneSided = false;
    if (effect) { oneSided = true; pShown = sign === effect ? pval / 2 : 1 - pval / 2; }
    statLine.push([oneSided ? 'p (unilateral)' : 'p', Stats.fmtP(pShown), oneSided ? tx('Como la hipótesis tiene dirección, usamos el valor p de una cola: sólo cuentan como evidencia los resultados en la dirección esperada.', 'Since the hypothesis has a direction, we use the one-tailed p-value: only results in the expected direction count as evidence.') : tx('Probabilidad de un resultado tan extremo o más si H₀ fuera cierta.', 'Probability of a result this extreme or more if H₀ were true.')]);
    box.appendChild(h('div', { class: 'stats-row' }, statLine.map(([l, v, b]) => App.stat(l, v, { tag: tx('Resultado', 'Result'), title: l, body: b }))));
    let verdict;
    if (pShown < 0.05) verdict = callout('ok', tx(`<b>Los datos apoyan H₁.</b> Con p ${pShown < 0.001 ? '< 0,001' : '= ' + F(pShown, 3)} rechazamos H₀ al 5%. (Recuerda: los datos son simulados.)`, `<b>The data support H₁.</b> With p ${pShown < 0.001 ? '< 0.001' : '= ' + F(pShown, 3)} we reject H₀ at 5%. (Remember: the data are simulated.)`));
    else if (effect && sign !== effect && pval < 0.05) verdict = callout('warn', tx('<b>Sorpresa:</b> hay una relación significativa, pero en la <b>dirección contraria</b> a la que planteaste. No rechazamos H₀ en tu prueba unilateral.', '<b>Surprise:</b> there is a significant relationship, but in the <b>opposite direction</b> to the one you stated. We do not reject H₀ in your one-sided test.'));
    else verdict = callout('note', tx(`<b>No hay evidencia suficiente para rechazar H₀</b> (p = ${F(pShown, 3)}). Prueba con una muestra más grande: ¿cambia la conclusión?`, `<b>There is not enough evidence to reject H₀</b> (p = ${F(pShown, 3)}). Try a larger sample: does the conclusion change?`));
    box.appendChild(verdict);
    return box;
  }

  register({
    id: 'hipotesis', group: 'tools', icon: 'bulb', blurb: tx('Formula H₀ y H₁ y mírala con datos', 'State H₀ and H₁ and look at it with data'), title: tx('Generador de hipótesis', 'Hypothesis generator'), kicker: tx('Herramienta', 'Tool'),
    subtitle: (T) => tx(`Combina variables de tu tema (<b>${T.name}</b>), obtén la hipótesis formal y la prueba adecuada, y luego <b>mírala</b> con datos simulados.`, `Combine variables from your area (<b>${T.name}</b>), get the formal hypothesis and the appropriate test, and then <b>look at it</b> with simulated data.`),
    render(el, T) {
      const vars = Themes.variables(T);
      const typeName = { num: tx('numérica', 'numeric'), bin: tx('dicotómica', 'dichotomous'), cat: tx('categórica', 'categorical') };
      const opt = vars.map((v) => ({ value: v.key, label: `${v.label}  ·  ${typeName[v.type]}` }));
      let depK = 'y', indK = 'x0', dir = 'pos', n = 200, seed = 1;
      const dirBox = h('span'), out = h('div');
      const saved = loadSaved();

      const depSel = select(opt, depK, (v) => { depK = v; resetDir(); render(); }, 'wide');
      const indSel = select(opt, indK, (v) => { indK = v; resetDir(); render(); }, 'wide');
      function resetDir() { const p = plan(vars.find((v) => v.key === depK), vars.find((v) => v.key === indK)); dir = directions(p)[0][0]; }

      el.appendChild(card(tx('1 · Arma tu hipótesis', '1 · Build your hypothesis'),
        h('div', { class: 'hyp-builder' },
          h('label', null, h('span', { class: 'slider-label', tip: { tag: tx('Concepto', 'Concept'), title: tx('Variable dependiente', 'Dependent variable'), body: tx('Lo que quieres explicar: el resultado o fenómeno de interés.', 'What you want to explain: the outcome or phenomenon of interest.') } }, tx('Quiero explicar (variable dependiente)', 'I want to explain (dependent variable)')), depSel),
          h('label', null, h('span', { class: 'slider-label', tip: { tag: tx('Concepto', 'Concept'), title: tx('Variable independiente', 'Independent variable'), body: tx('Lo que crees que influye o se relaciona con la dependiente.', 'What you think influences or is related to the dependent variable.') } }, tx('a partir de (variable independiente)', 'based on (independent variable)')), indSel),
          h('label', null, h('span', { class: 'slider-label', tip: { tag: tx('Concepto', 'Concept'), title: tx('Dirección de la hipótesis', 'Direction of the hypothesis'), body: tx('Una hipótesis <b>direccional</b> (p. ej. "a más X, más Y") es más precisa y se evalúa con una prueba unilateral. Una no direccional sólo afirma que hay relación.', 'A <b>directional</b> hypothesis (e.g. "more X, more Y") is more precise and is evaluated with a one-sided test. A non-directional one only states that there is a relationship.') } }, tx('Relación esperada', 'Expected relationship')), dirBox))));
      el.appendChild(out);

      function render() {
        const dep = vars.find((v) => v.key === depK), ind = vars.find((v) => v.key === indK);
        const p = plan(dep, ind);
        dirBox.innerHTML = '';
        out.innerHTML = '';
        if (p.kind === 'same') { out.appendChild(callout('warn', tx('Elige dos variables distintas.', 'Choose two different variables.'))); return; }
        const dirs = directions(p);
        if (!dirs.find((d) => d[0] === dir)) dir = dirs[0][0];
        dirBox.appendChild(select(dirs.map(([v, l]) => ({ value: v, label: l })), dir, (v) => { dir = v; render(); }, 'wide'));
        const t = texts(T, p, dir);
        const lookBox = h('div');
        const doLook = () => { lookBox.innerHTML = ''; lookBox.appendChild(look(T, p, dir, n, seed)); };
        out.appendChild(card(tx('2 · Tu hipótesis', '2 · Your hypothesis'),
          h('blockquote', { class: 'concept-hyp', tip: { tag: tx('Hipótesis de investigación', 'Research hypothesis'), title: tx('Hipótesis conceptual', 'Conceptual hypothesis'), body: tx('Enunciado sustantivo, en lenguaje de tu disciplina. Debe ser <b>falsable</b>: los datos podrían contradecirla.', 'A substantive statement, in the language of your discipline. It must be <b>falsifiable</b>: the data could contradict it.') } }, t.concept),
          h('div', { class: 'hyp' },
            h('div', { class: 'hyp-item', tip: { tag: tx('Hipótesis nula', 'Null hypothesis'), title: 'H₀', body: t.h0t + tx(' Es la hipótesis que la prueba intenta rechazar.', ' It is the hypothesis the test tries to reject.') } }, h('b', null, 'H₀: '), h('span', { html: t.h0 })),
            h('div', { class: 'hyp-item', tip: { tag: tx('Hipótesis alternativa', 'Alternative hypothesis'), title: 'H₁', body: t.h1t + tx(' Es la traducción estadística de tu hipótesis conceptual.', ' It is the statistical translation of your conceptual hypothesis.') } }, h('b', null, 'H₁: '), h('span', { html: t.h1 }))),
          h('div', { class: 'test-suggest' }, h('span', { class: 'ts-label' }, tx('Prueba sugerida', 'Suggested test')), h('strong', null, t.test), h('p', { html: t.why }), t.link ? h('a', { href: '#' + t.link }, tx('Repasar este módulo →', 'Review this module →')) : null),
          h('div', { class: 'btn-row' },
            button(tx('Mirar la hipótesis con datos', 'Look at the hypothesis with data'), () => { doLook(); }, 'primary'),
            button(tx('Guardar hipótesis', 'Save hypothesis'), () => { saved.unshift({ theme: T.id, depK, indK, dir, text: t.concept }); storeSaved(saved.slice(0, 12)); drawSaved(); }, 'ghost'))));
        out.appendChild(card(tx('3 · Mírala', '3 · Look at it'),
          h('div', { class: 'controls' },
            slider({ label: tx('Tamaño de muestra', 'Sample size'), min: 20, max: 1500, step: 10, value: n, onInput: (v) => { n = v; if (lookBox.firstChild) doLook(); } }),
            button(tx('Nueva muestra', 'New sample'), () => { seed++; doLook(); }, 'ghost')),
          lookBox));
        doLook();
      }
      const savedBox = h('div');
      function drawSaved() {
        savedBox.innerHTML = '';
        const mine = saved.filter((x) => x.theme === T.id);
        if (!mine.length) { savedBox.appendChild(h('p', { class: 'muted' }, tx('Aún no guardas hipótesis en este tema.', 'You have not saved any hypotheses in this area yet.'))); return; }
        savedBox.appendChild(h('ul', { class: 'saved-list' }, mine.map((x) => h('li', null,
          h('button', { type: 'button', class: 'link', onclick: () => { depK = x.depK; indK = x.indK; dir = x.dir; depSel.value = depK; indSel.value = indK; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); } }, x.text)))));
      }
      el.appendChild(card(tx('Mis hipótesis guardadas', 'My saved hypotheses'), savedBox));
      resetDir(); render(); drawSaved();
    },
  });

  function loadSaved() { try { return JSON.parse(App.store.get('ecs-hyp') || '[]'); } catch (e) { return []; } }
  function storeSaved(a) { App.store.set('ecs-hyp', JSON.stringify(a)); }
})();
