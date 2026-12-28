(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout, dcard, button, table, hook, steps, fichas, practice, statRow } = App;
  const F = Stats.fmt;

  function oneWay(groups) {
    const all = groups.flat(), N = all.length, k = groups.length, gm = Stats.mean(all);
    const means = groups.map((g) => Stats.mean(g));
    const ssb = Stats.sum(groups.map((g, j) => g.length * (means[j] - gm) ** 2));
    const ssw = Stats.sum(groups.map((g, j) => Stats.sum(g.map((v) => (v - means[j]) ** 2))));
    const dfb = k - 1, dfw = N - k, msb = ssb / dfb, msw = ssw / dfw, Fv = msb / msw;
    return { N, k, gm, means, sds: groups.map((g) => Stats.sd(g)), ns: groups.map((g) => g.length), ssb, ssw, sst: ssb + ssw, dfb, dfw, msb, msw, F: Fv, p: 1 - Stats.fCdf(Fv, dfb, dfw), eta2: ssb / (ssb + ssw) };
  }

  // ---------- Para qué sirve ----------
  function hookCard(T) {
    const Y = T.y, Lv = T.cat1.levels, sg = T.cat1.yShift, k = 0.38 / Math.max(...sg.map(Math.abs)), fy = (v) => F(v, Math.max(1, Y.dec)), g = Lv.map((_, i) => App.zExact(25, 60 + i).map((z) => Y.mean + Y.sd * (sg[i] * k + 0.9 * z))), all0 = g.flat(), r = Stats.rng(19), J = all0.map(() => r() - 0.5);
    const gap = (v) => { const m = [0, 1, 2].map((i) => Stats.mean(v.slice(i * 25, i * 25 + 25))); return [Math.max(...m) - Math.min(...m), m]; }, G0 = gap(all0)[0]; let v = all0, tot = 0, hit = 0; const host = h('div'), say = h('p', { class: 'hook-a' });
    const draw = () => { const [q, m] = gap(v), c = chart({ x: [0, 3], y: [Math.min(...all0) - 0.1 * Y.sd, Math.max(...all0) + 0.1 * Y.sd], h: 280, xTicks: [], yLabel: Y.short, yFmt: (z) => F(z, Y.dec), m: { t: 12, r: 16, b: 36, l: 66 } });
      v.forEach((z, i) => c.plot.appendChild(s('circle', { class: 'pt faint seg' + Math.floor(i / 25), cx: c.X(Math.floor(i / 25) + 0.5 + J[i] * 0.5), cy: c.Y(z), r: 4 }))); Lv.forEach((l, i) => c.plot.append(s('line', { class: 'group-mean', x1: c.X(i + 0.18), x2: c.X(i + 0.82), y1: c.Y(m[i]), y2: c.Y(m[i]) }), s('text', { class: 'bar-label', x: c.X(i + 0.5), y: c.H - 12, 'text-anchor': 'middle' }, l)));
      host.innerHTML = ''; host.appendChild(c.svg);
      say.innerHTML = !tot ? tx(`Entre la media más alta y la más baja hay <b>${fy(G0)} ${Y.unit}</b>. ¿Es mucho? Mezcla los casos entre los grupos, para que el grupo no signifique nada, y mira qué distancia aparece sólo por azar.`, `Between the highest and the lowest mean there are <b>${fy(G0)} ${Y.unit}</b>. Is that a lot? Mix the cases among the groups, so that the group means nothing, and see what distance appears by chance alone.`)
        : tx(`Al mezclar, la distancia fue de <b>${fy(q)}</b>. En <b>${F(tot, 0)}</b> ${tot === 1 ? 'mezcla' : 'mezclas'}, llegó a ${fy(G0)} o más en <b>${F(hit, 0)}</b>${tot > 99 ? ` (${F(hit / tot * 100, 1)}%). ${hit / tot < 0.05 ? 'Es difícil atribuirla sólo al azar.' : 'El azar bastaría para explicarla.'} El <b>ANOVA</b> responde esta misma pregunta con una fórmula.` : '. Prueba con 1.000.'}`, `After mixing, the distance was <b>${fy(q)}</b>. In <b>${F(tot, 0)}</b> ${tot === 1 ? 'mix' : 'mixes'}, it reached ${fy(G0)} or more in <b>${F(hit, 0)}</b>${tot > 99 ? ` (${F(hit / tot * 100, 1)}%). ${hit / tot < 0.05 ? 'It is hard to attribute it to chance alone.' : 'Chance would be enough to explain it.'} <b>ANOVA</b> answers this same question with a formula.` : '. Try 1,000.'}`); };
    const mix = (n) => { for (let t = 0; t < n && tot < 20000; t++) { v = all0.slice(); for (let j = v.length - 1; j > 0; j--) { const q = r.int(j + 1); [v[j], v[q]] = [v[q], v[j]]; } tot++; if (gap(v)[0] >= G0 - 1e-9) hit++; } draw(); };
    draw();
    return hook({ question: tx(`¿${Y.short.charAt(0).toUpperCase() + Y.short.slice(1)} cambia según ${T.cat1.name}?`, `Does ${Y.short} vary by ${T.cat1.name}?`),
      lead: tx('Son tres grupos simulados de 25 casos. Las líneas marcan la media de cada uno.', 'These are three simulated groups of 25 cases. The lines mark the mean of each one.'),
      visual: h('div', null, host, h('div', { class: 'btn-row' }, button(tx('Mezclar una vez', 'Mix once'), () => mix(1)), button(tx('Mezclar 1.000 veces', 'Mix 1,000 times'), () => mix(1000), 'primary'), button(tx('Volver a los datos', 'Back to the data'), () => { v = all0; tot = hit = 0; draw(); }, 'ghost')), say),
      others: [tx('¿El ingreso difiere entre cuatro regiones?', 'Does income differ across four regions?'), tx('¿Cuál de tres métodos de enseñanza funciona mejor?', 'Which of three teaching methods works best?'), tx('¿La confianza cambia según la posición política?', 'Does trust vary by political position?')] });
  }

  function manyCard() {
    let k = 3; const R = statRow(), draw = () => { const m = k * (k - 1) / 2; R.set([tx('Comparaciones de a pares', 'Pairwise comparisons'), String(m)], [tx('Probabilidad de alguna falsa alarma', 'Probability of some false alarm'), F((1 - 0.95 ** m) * 100, 0) + '%'], [tx('Con un solo ANOVA', 'With a single ANOVA'), '5%']); }; draw();
    return dcard(1, tx('¿Por qué no hacer varias pruebas t?', 'Why not run several t-tests?'), lead(tx('Porque cada prueba tiene su propio 5% de riesgo de dar una falsa alarma, y esos riesgos se acumulan. Aumenta los grupos y míralo.', 'Because each test has its own 5% risk of giving a false alarm, and those risks add up. Increase the number of groups and see.')),
      h('div', { class: 'controls' }, slider({ label: tx('Número de grupos', 'Number of groups'), min: 2, max: 8, step: 1, value: k, onInput: (v) => { k = v; draw(); } })), R.el, callout('note', tx('El ANOVA hace una sola pregunta: ¿difiere alguna de las medias? El porcentaje es aproximado, porque supone que las pruebas son independientes.', 'ANOVA asks a single question: do any of the means differ? The percentage is approximate, because it assumes that the tests are independent.')));
  }

  const assumeCard = () => dcard(1, tx('Qué supone el ANOVA y qué hacer si no se cumple', 'What ANOVA assumes and what to do if it is not met'), table([tx('Supuesto', 'Assumption'), tx('Cómo revisarlo', 'How to check it'), tx('Alternativa', 'Alternative')], [
    [tx('Casos independientes', 'Independent cases'), tx('Pensar en cómo se recogieron los datos', 'Think about how the data were collected'), tx('Medidas repetidas o <a href="#multinivel">modelos multinivel</a>', 'Repeated measures or <a href="#multinivel">multilevel models</a>')],
    [tx('Dispersión parecida en los grupos', 'Similar spread across groups'), tx('Comparar las desviaciones estándar: preocupa si una dobla a otra. También la prueba de Levene', "Compare the standard deviations: a concern if one is twice another. Also Levene's test"), tx('<b>ANOVA de Welch</b>', "<b>Welch's ANOVA</b>")],
    [tx('Forma parecida a la normal', 'Roughly normal shape'), tx('Histograma de cada grupo o de los residuos', 'Histogram of each group or of the residuals'), tx('<a href="#noparam"><b>Kruskal-Wallis</b></a>, que compara rangos en vez de medias', '<a href="#noparam"><b>Kruskal-Wallis</b></a>, which compares ranks instead of means')]]),
    callout('tip', tx('Con grupos de tamaño similar, el ANOVA tolera bastante bien las diferencias de dispersión. Con grupos muy desiguales, usa la versión de Welch.', "With groups of similar size, ANOVA tolerates differences in spread fairly well. With very unequal groups, use Welch's version.")));

  const stepsCard = () => steps({ lead: tx('Un ANOVA completo con nueve casos, y cómo corregir las comparaciones posteriores.', 'A full ANOVA with nine cases, and how to correct the follow-up comparisons.'), tabs: [
    { label: tx('Calcular F', 'Calculate F'), intro: tx('Tres métodos de estudio, tres personas en cada uno. <b>A:</b> 2, 3, 4. <b>B:</b> 4, 5, 6. <b>C:</b> 6, 7, 8.', 'Three study methods, three people in each. <b>A:</b> 2, 3, 4. <b>B:</b> 4, 5, 6. <b>C:</b> 6, 7, 8.'), steps: [
      { t: tx('Calcula la media de cada grupo y la general.', 'Calculate the mean of each group and the grand mean.'), r: 'A = <b>3</b>, B = <b>5</b>, C = <b>7</b>. ' + tx('General = <b>5</b>', 'Grand = <b>5</b>') },
      { t: tx('Variación <b>entre</b> grupos: casos × (media del grupo − media general)², sumado.', 'Variation <b>between</b> groups: cases × (group mean − grand mean)², added up.'), r: '3 × 4 + 3 × 0 + 3 × 4 = <b>24</b>' },
      { t: tx('Variación <b>dentro</b>: cada caso menos la media de su grupo, al cuadrado, sumado.', 'Variation <b>within</b>: each case minus its group mean, squared, added up.'), r: '(1 + 0 + 1) × 3 = <b>6</b>' },
      { t: tx('Divide cada una por sus grados de libertad.', 'Divide each one by its degrees of freedom.'), r: tx('Entre: 24 / (3 − 1) = <b>12</b><br>Dentro: 6 / (9 − 3) = <b>1</b>', 'Between: 24 / (3 − 1) = <b>12</b><br>Within: 6 / (9 − 3) = <b>1</b>') },
      { t: tx('Divide una por la otra.', 'Divide one by the other.'), r: 'F = 12 / 1 = <b>12</b>' },
      { t: tx('Busca p y calcula el tamaño del efecto.', 'Find p and calculate the effect size.'), r: tx('p = <b>0,008</b>. η² = 24 / (24 + 6) = <b>0,80</b>: el método se asocia con el 80% de la variación en estos datos.', 'p = <b>0.008</b>. η² = 24 / (24 + 6) = <b>0.80</b>: the method is associated with 80% of the variation in these data.') }] },
    { label: tx('Corregir comparaciones', 'Correct comparisons'), intro: tx('El ANOVA fue significativo. Los valores p de las tres comparaciones son: A–C = <b>0,012</b>, A–B = <b>0,030</b> y B–C = <b>0,200</b>.', 'The ANOVA was significant. The p-values of the three comparisons are: A–C = <b>0.012</b>, A–B = <b>0.030</b> and B–C = <b>0.200</b>.'), steps: [
      { t: tx('Con Bonferroni, multiplica cada p por el número de comparaciones.', 'With Bonferroni, multiply each p by the number of comparisons.'), r: tx('0,012 × 3 = <b>0,036</b><br>0,030 × 3 = <b>0,090</b><br>0,200 × 3 = <b>0,600</b>', '0.012 × 3 = <b>0.036</b><br>0.030 × 3 = <b>0.090</b><br>0.200 × 3 = <b>0.600</b>') },
      { t: tx('Compara cada uno con 0,05.', 'Compare each one with 0.05.'), r: tx('Sólo <b>A y C</b> difieren de manera significativa.', 'Only <b>A and C</b> differ significantly.') },
      { t: tx('¿Qué habría pasado sin corregir?', 'What would have happened without correcting?'), r: tx('Habríamos declarado también la diferencia entre A y B (p = 0,030), con más riesgo de falsa alarma.', 'We would also have declared the difference between A and B (p = 0.030), with a higher risk of a false alarm.') }] }] });

  const practiceCard = (T, EX1) => practice([
    { type: 'num', title: tx('Calcular F', 'Calculate F'), question: tx('La media cuadrática entre grupos es <b>30</b> y dentro de los grupos es <b>6</b>. ¿Cuánto vale F?', 'The mean square between groups is <b>30</b> and within groups is <b>6</b>. What is F?'), answer: 5, hint: tx('Entre ÷ dentro.', 'Between ÷ within.'), why: tx('30 / 6 = 5: hay cinco veces más variación entre los grupos que la esperable por azar.', '30 / 6 = 5: there is five times more variation between the groups than expected by chance.'), wrong: [[0.2, tx('Está invertido: entre va arriba.', 'It is inverted: between goes on top.')]] },
    { type: 'num', title: tx('Contar comparaciones', 'Count comparisons'), question: tx('Con <b>5 grupos</b>, ¿cuántas comparaciones de a pares se pueden hacer?', 'With <b>5 groups</b>, how many pairwise comparisons can be made?'), answer: 10, hint: tx('grupos × (grupos − 1) ÷ 2', 'groups × (groups − 1) ÷ 2'), why: '5 × 4 / 2 = 10.', wrong: [[20, tx('Contaste cada pareja dos veces.', 'You counted each pair twice.')]] },
    EX1,
    { type: 'opt', title: tx('Elegir la prueba', 'Choose the test'), question: tx('Comparas el ingreso de cuatro ocupaciones. Un grupo tiene una desviación estándar tres veces mayor y muchos menos casos. ¿Qué usas?', 'You compare the income of four occupations. One group has a standard deviation three times larger and far fewer cases. What do you use?'), options: shuffle([{ text: tx('ANOVA de Welch', "Welch's ANOVA"), correct: true, why: tx('No supone la misma dispersión, y funciona con grupos de distinto tamaño.', 'It does not assume equal spread, and it works with groups of different sizes.') }, { text: tx('ANOVA clásico', 'Classic ANOVA'), why: tx('Con dispersiones y tamaños tan distintos, su valor p puede ser engañoso.', 'With such different spreads and sizes, its p-value can be misleading.') }, { text: tx('Seis pruebas t sin corregir', 'Six uncorrected t-tests'), why: tx('Aumenta el riesgo de falsas alarmas: cerca de 26%.', 'It increases the risk of false alarms: about 26%.') }], 6) },
    { type: 'opt', title: tx('Entender F', 'Understand F'), question: tx('Si en la población todas las medias son iguales, ¿alrededor de qué valor estará F?', 'If all means are equal in the population, around what value will F be?'), options: shuffle([{ text: '1', correct: true, why: tx('La variación entre grupos sería sólo la que produce el azar, igual a la de dentro.', 'Variation between groups would be only that produced by chance, equal to that within.') }, { text: '0', why: tx('Aunque las medias de la población sean iguales, las de las muestras nunca coinciden exactamente.', 'Even if the population means are equal, the sample means never match exactly.') }, { text: F(0.05, 2), why: tx('Ese es el nivel de significancia habitual, no un valor de F.', 'That is the usual significance level, not a value of F.') }], 10) }]);

  register({
    hook: hookCard,
    id: 'anova',
    subtitle: (T) => tx(`La t de Student compara dos grupos. El <b>ANOVA</b> (análisis de varianza) compara las medias de <b>tres o más</b>. Aquí: ¿difiere ${T.y.name} según ${T.cat1.name} (${T.cat1.levels.join(', ')})?`, `Student's t compares two groups. <b>ANOVA</b> (analysis of variance) compares the means of <b>three or more</b>. Here: does ${T.y.name} differ by ${T.cat1.name} (${T.cat1.levels.join(', ')})?`),
    render(el, T) {
      const Y = T.y, Lv = T.cat1.levels, fy = (v) => F(v, Math.max(1, Y.dec));
      const base = Themes.generate(T, 210, Stats.hashStr(T.id + 'anova'));
      const r = Stats.rng(Stats.hashStr(T.id + 'anova-z'));
      const Z = base.map(() => r.normal()), J = base.map(() => r() - 0.5);
      const c1 = base.map((d) => d.c1);
      let sep = 1, within = 1, showDev = 'none';
      const strongest = Math.max(...T.cat1.yShift.map(Math.abs)) || 0.3;

      el.appendChild(dcard(1, tx('Las hipótesis', 'The hypotheses'),
        h('div', { class: 'hyp' },
          h('div', { class: 'hyp-item', tip: { tag: tx('Hipótesis nula', 'Null hypothesis'), title: tx('H₀: todas las medias son iguales', 'H₀: all means are equal'), body: tx(`En la población, ${T.pop.units}${tx(' con ', ' with ')}${T.cat1.name} ${Lv.join(', ')} tienen el mismo promedio de ${Y.short}.`, `In the population, ${T.pop.units} with ${T.cat1.name} ${Lv.join(', ')} have the same average ${Y.short}.`) } }, h('b', null, 'H₀'), ` μ(${Lv[0]}) = μ(${Lv[1]}) = μ(${Lv[2]})`),
          h('div', { class: 'hyp-item', tip: { tag: tx('Hipótesis alternativa', 'Alternative hypothesis'), title: tx('H₁: al menos una media es distinta', 'H₁: at least one mean is different'), body: tx('¡Ojo! H₁ no dice que todas sean distintas ni cuál difiere. Para eso se necesitan comparaciones post hoc.', 'Careful! H₁ does not say that all are different or which one differs. Post hoc comparisons are needed for that.') } }, h('b', null, 'H₁'), tx(' al menos una media es distinta', ' at least one mean is different')))));
      el.appendChild(manyCard());

      const plotBox = h('div'), ssBox = h('div'), tblBox = h('div'), fBox = h('div'), postBox = h('div'), regBox = h('div');
      let groups, A;
      function build() {
        const ys = base.map((d, i) => Y.mean + sep * T.cat1.yShift[c1[i]] / strongest * 0.45 * Y.sd + within * Y.sd * 0.75 * Z[i]);
        groups = Lv.map((_, j) => ys.filter((_, i) => c1[i] === j));
        A = oneWay(groups);
        return ys;
      }
      function drawPlot() {
        plotBox.innerHTML = '';
        const all = groups.flat(), lo = Math.min(...all), hi = Math.max(...all);
        const c = chart({ x: [-0.5, 2.5], y: [lo, hi], h: 380, xTicks: [0, 1, 2], xFmt: (i) => Lv[i], yLabel: `${Y.short} (${Y.unit})`, xLabel: T.cat1.name });
        c.plot.appendChild(s('line', { class: 'grand-line', x1: c.X(-0.5), x2: c.X(2.5), y1: c.Y(A.gm), y2: c.Y(A.gm), tip: { tag: tx('Media general', 'Grand mean'), title: `ȳ = ${fy(A.gm)}`, body: tx(`Promedio de ${Y.short} de las ${A.N} personas, sin distinguir grupos.`, `Average ${Y.short} of the ${A.N} people, without distinguishing groups.`) } }));
        groups.forEach((g, j) => {
          let idx = 0;
          base.forEach((_, i) => {
            if (c1[i] !== j) return;
            const v = g[idx++], px = c.X(j + J[i] * 0.5);
            if (showDev === 'within') c.plot.appendChild(s('line', { class: 'dev-w', x1: px, x2: px, y1: c.Y(v), y2: c.Y(A.means[j]) }));
            c.plot.appendChild(s('circle', { class: 'pt faint seg' + j, cx: px, cy: c.Y(v), r: 2.8 }));
          });
          if (showDev === 'between') c.plot.appendChild(s('line', { class: 'dev-b', x1: c.X(j), x2: c.X(j), y1: c.Y(A.means[j]), y2: c.Y(A.gm), tip: { tag: tx('Desviación entre grupos', 'Between-group deviation'), title: `${Lv[j]}: ${fy(A.means[j] - A.gm)}`, body: tx(`Distancia de la media del grupo a la media general. Al cuadrado y multiplicada por n (${A.ns[j]}) aporta ${F(A.ns[j] * (A.means[j] - A.gm) ** 2, 0)} a la SC entre grupos.`, `Distance from the group mean to the grand mean. Squared and multiplied by n (${A.ns[j]}) it contributes ${F(A.ns[j] * (A.means[j] - A.gm) ** 2, 0)} to the between-group SS.`) } }));
          c.plot.appendChild(s('line', { class: 'group-mean', x1: c.X(j - 0.3), x2: c.X(j + 0.3), y1: c.Y(A.means[j]), y2: c.Y(A.means[j]),
            tip: { tag: tx('Media del grupo', 'Group mean'), title: `${Lv[j]}: ȳ = ${fy(A.means[j])}`, body: tx(`n = ${A.ns[j]}, desviación estándar = ${fy(A.sds[j])}.`, `n = ${A.ns[j]}, standard deviation = ${fy(A.sds[j])}.`) } }));
        });
        plotBox.appendChild(c.svg);
      }
      function drawSS() {
        ssBox.innerHTML = '';
        const pb = A.ssb / A.sst;
        ssBox.appendChild(h('div', { class: 'vpart' },
          h('div', { class: 'vpart-b', style: { width: Math.max(0.5, pb * 100) + '%' }, tip: { tag: tx('SC entre grupos', 'Between-group SS'), title: `${F(A.ssb, 0)} (${F(pb * 100, 1)}%)`, body: tx(`Variación explicada por ${T.cat1.name}: cuánto se alejan las medias de los grupos de la media general.`, `Variation explained by ${T.cat1.name}: how far the group means are from the grand mean.`) } }, pb > 0.1 ? tx('entre', 'between') : ''),
          h('div', { class: 'vpart-w', style: { width: ((1 - pb) * 100) + '%' }, tip: { tag: tx('SC dentro de grupos', 'Within-group SS'), title: `${F(A.ssw, 0)} (${F((1 - pb) * 100, 1)}%)`, body: tx('Variación de las personas alrededor de la media de su propio grupo: lo que el grupo no explica.', "Variation of people around their own group's mean: what the group does not explain.") } }, tx('dentro de los grupos', 'within groups'))));
        ssBox.appendChild(h('div', { class: 'stats-row' },
          App.stat('F', F(A.F, 2), { tag: tx('Estadístico F', 'F statistic'), title: tx(`MC entre / MC dentro = ${F(A.msb, 1)} / ${F(A.msw, 1)}`, `MS between / MS within = ${F(A.msb, 1)} / ${F(A.msw, 1)}`), body: tx('Razón señal/ruido: cuánta variación hay entre grupos por cada unidad de variación dentro de ellos. Si H₀ es cierta, F ronda 1.', 'Signal/noise ratio: how much variation there is between groups per unit of variation within them. If H₀ is true, F hovers around 1.') }),
          App.stat(tx('valor p', 'p-value'), Stats.fmtP(A.p), { tag: tx('Decisión', 'Decision'), title: `p ${Stats.eqP(A.p)}`, body: A.p < 0.05 ? tx('Rechazamos H₀: al menos una media difiere.', 'We reject H₀: at least one mean differs.') : tx('No rechazamos H₀.', 'We do not reject H₀.') }),
          App.stat(tx('η² (eta cuadrado)', 'η² (eta squared)'), F(A.eta2, 3), { tag: tx('Tamaño del efecto', 'Effect size'), title: tx(`SC entre / SC total = ${F(A.eta2 * 100, 1)}%`, `SS between / SS total = ${F(A.eta2 * 100, 1)}%`), body: tx(`Proporción de la variación de ${Y.short} asociada a ${T.cat1.name}. Equivale al R². Orientación: 0,01 pequeño, 0,06 mediano, 0,14 grande.`, `Proportion of the variation in ${Y.short} associated with ${T.cat1.name}. It is equivalent to R². Guide: 0.01 small, 0.06 medium, 0.14 large.`) })));
      }
      function drawTable() {
        tblBox.innerHTML = '';
        const row = (src, ss, df, ms, fv, pv, tips) => h('tr', null, h('th', { tip: tips[0] }, src),
          h('td', { class: 'num', tip: tips[1] }, F(ss, 1)), h('td', { class: 'num', tip: tips[2] }, df),
          h('td', { class: 'num', tip: tips[3] }, ms === null ? '' : F(ms, 1)), h('td', { class: 'num strong', tip: tips[4] }, fv === null ? '' : F(fv, 2)), h('td', { class: 'num', tip: tips[5] }, pv === null ? '' : Stats.fmtP(pv)));
        tblBox.appendChild(h('table', { class: 'ctab coef-table' },
          h('thead', null, h('tr', null, h('th', null, tx('Fuente', 'Source')),
            h('th', { tip: { tag: tx('Columna', 'Column'), title: tx('Suma de cuadrados (SC)', 'Sum of squares (SS)'), body: tx('Cantidad total de variación atribuida a cada fuente.', 'Total amount of variation attributed to each source.') } }, tx('SC', 'SS')),
            h('th', { tip: { tag: tx('Columna', 'Column'), title: tx('Grados de libertad (gl)', 'Degrees of freedom (df)'), body: tx('Entre: k − 1. Dentro: N − k.', 'Between: k − 1. Within: N − k.') } }, tx('gl', 'df')),
            h('th', { tip: { tag: tx('Columna', 'Column'), title: tx('Media cuadrática (MC)', 'Mean square (MS)'), body: tx('SC ÷ gl: variación "promedio" por grado de libertad. Es una varianza.', 'SS ÷ df: "average" variation per degree of freedom. It is a variance.') } }, tx('MC', 'MS')),
            h('th', { tip: { tag: tx('Columna', 'Column'), title: 'F', body: tx('MC entre ÷ MC dentro.', 'MS between ÷ MS within.') } }, 'F'),
            h('th', { tip: { tag: tx('Columna', 'Column'), title: tx('Valor p', 'p-value'), body: tx('Área a la derecha de F en la distribución F.', 'Area to the right of F in the F distribution.') } }, 'p'))),
          h('tbody', null,
            row(tx(`Entre grupos (${T.cat1.v})`, `Between groups (${T.cat1.v})`), A.ssb, A.dfb, A.msb, A.F, A.p, [
              { tag: tx('Fuente', 'Source'), title: tx('Entre grupos', 'Between groups'), body: tx(`Variación explicada por ${T.cat1.name}.`, `Variation explained by ${T.cat1.name}.`) },
              { tag: tx('SC entre', 'SS between'), title: `Σ nⱼ(ȳⱼ − ȳ)² = ${F(A.ssb, 1)}`, body: tx('Para cada grupo: su tamaño × (su media − media general)².', 'For each group: its size × (its mean − grand mean)².') },
              { tag: tx('gl entre', 'df between'), title: `k − 1 = ${A.k} − 1 = ${A.dfb}`, body: tx('Número de grupos menos uno.', 'Number of groups minus one.') },
              { tag: tx('MC entre', 'MS between'), title: `${F(A.ssb, 1)} / ${A.dfb} = ${F(A.msb, 1)}`, body: tx('Varianza de las medias de grupo (ponderada).', 'Variance of the group means (weighted).') },
              { tag: 'F', title: `${F(A.msb, 1)} / ${F(A.msw, 1)} = ${F(A.F, 2)}`, body: tx('Si las medias fueran iguales en la población, ambas MC estimarían la misma varianza y F ≈ 1.', 'If the means were equal in the population, both MS would estimate the same variance and F ≈ 1.') },
              { tag: tx('Valor p', 'p-value'), title: Stats.fmtP(A.p), body: tx(`Probabilidad de un F ≥ ${F(A.F, 2)} si H₀ fuera cierta.`, `Probability of F ≥ ${F(A.F, 2)} if H₀ were true.`) }]),
            row(tx('Dentro de grupos (residual)', 'Within groups (residual)'), A.ssw, A.dfw, A.msw, null, null, [
              { tag: tx('Fuente', 'Source'), title: tx('Dentro de grupos', 'Within groups'), body: tx('Variación individual no explicada por el grupo.', 'Individual variation not explained by the group.') },
              { tag: tx('SC dentro', 'SS within'), title: `Σ (yᵢ − ȳⱼ)² = ${F(A.ssw, 1)}`, body: tx('Cada persona respecto de la media de su grupo.', 'Each person relative to their group mean.') },
              { tag: tx('gl dentro', 'df within'), title: `N − k = ${A.N} − ${A.k} = ${A.dfw}`, body: tx('Observaciones menos grupos.', 'Observations minus groups.') },
              { tag: tx('MC dentro', 'MS within'), title: `${F(A.msw, 1)}`, body: tx(`Estimación de la varianza común dentro de los grupos (DE ≈ ${fy(Math.sqrt(A.msw))}).`, `Estimate of the common variance within groups (SD ≈ ${fy(Math.sqrt(A.msw))}).`) }, null, null]),
            row(tx('Total', 'Total'), A.sst, A.N - 1, null, null, null, [{ tag: tx('Fuente', 'Source'), title: tx('Total', 'Total'), body: tx('SC entre + SC dentro.', 'SS between + SS within.') }, { tag: tx('SC total', 'Total SS'), title: `Σ (yᵢ − ȳ)² = ${F(A.sst, 1)}`, body: tx('Variación de todos alrededor de la media general.', 'Variation of everyone around the grand mean.') }, null, null, null, null]))));
      }
      function drawF() {
        fBox.innerHTML = '';
        const crit = Stats.fInv(0.95, A.dfb, A.dfw);
        fBox.appendChild(App.testPlot({ pdf: (x) => Stats.fPdf(x, A.dfb, A.dfw), xlo: 0.02, xhi: Math.max(crit * 2.5, A.F * 1.15), crit, obs: A.F, twoTailed: false, label: tx('valor de F', 'F value'), statName: 'F', p: A.p, df: A.dfb, ctx: { effect: tx('diferencias entre las medias', 'differences between the means') } }));
      }
      function drawPost() {
        postBox.innerHTML = '';
        const pairs = [[0, 1], [0, 2], [1, 2]], m = pairs.length, tc = Stats.tInv(1 - 0.05 / (2 * m), A.dfw);
        postBox.appendChild(h('table', { class: 'ctab coef-table' },
          h('thead', null, h('tr', null, h('th', null, tx('Comparación', 'Comparison')), h('th', null, tx('Diferencia', 'Difference')),
            h('th', { tip: { tag: tx('Columna', 'Column'), title: tx('IC ajustado por Bonferroni', 'Bonferroni-adjusted CI'), body: tx(`Intervalo al ${F(100 - 5 / m, 1)}% para que el conjunto de ${m} intervalos tenga 95% de confianza global.`, `${F(100 - 5 / m, 1)}% interval so that the set of ${m} intervals has 95% overall confidence.`) } }, tx('IC 95% (ajustado)', '95% CI (adjusted)')),
            h('th', { tip: { tag: tx('Columna', 'Column'), title: tx('p ajustado (Bonferroni)', 'Adjusted p (Bonferroni)'), body: tx(`p de cada prueba t × ${m} (número de comparaciones), con tope en 1. Controla la tasa de error del conjunto.`, `p of each t-test × ${m} (number of comparisons), capped at 1. It controls the error rate of the set.`) } }, tx('p ajustado', 'adjusted p')))),
          h('tbody', null, pairs.map(([a, b]) => {
            const d = A.means[b] - A.means[a], se = Math.sqrt(A.msw * (1 / A.ns[a] + 1 / A.ns[b])), t = d / se;
            const p = Math.min(1, 2 * (1 - Stats.tCdf(Math.abs(t), A.dfw)) * m);
            return h('tr', null, h('th', null, `${Lv[b]} − ${Lv[a]}`),
              h('td', { class: 'num strong', tip: { tag: tx('Diferencia de medias', 'Difference in means'), title: fy(d), body: tx(`${T.pop.units}${tx(' con ', ' with ')}${T.cat1.name} ${Lv[b]} tienen en promedio ${fy(Math.abs(d))} ${Y.unit} ${d >= 0 ? 'más' : 'menos'} de ${Y.short} que quienes tienen ${Lv[a]}.`, `${T.pop.units} with ${T.cat1.name} ${Lv[b]} have on average ${fy(Math.abs(d))} ${Y.unit} ${d >= 0 ? 'more' : 'less'} ${Y.short} than those with ${Lv[a]}.`) } }, fy(d)),
              h('td', { class: 'num' }, `${fy(d - tc * se)}${tx(' a ', ' to ')}${fy(d + tc * se)}`),
              h('td', { class: 'num', tip: { tag: tx('Decisión', 'Decision'), title: Stats.fmtP(p), body: p < 0.05 ? tx('Diferencia significativa tras el ajuste.', 'Significant difference after adjustment.') : tx('No significativa tras el ajuste.', 'Not significant after adjustment.') } }, Stats.fmtP(p)));
          }))));
      }
      function drawReg() {
        regBox.innerHTML = '';
        const ys = groups.flat(), d1 = groups.map((g, j) => g.map(() => (j === 1 ? 1 : 0))).flat(), d2 = groups.map((g, j) => g.map(() => (j === 2 ? 1 : 0))).flat();
        const M = Stats.ols(ys, [d1, d2]);
        regBox.appendChild(App.formula([
          { t: `<span class="var-y">${Y.v}</span>`, title: tx('Dependiente', 'Dependent'), body: Y.name }, ' = ',
          { t: `<span class="coef">${F(M.beta[0], 2)}</span>`, title: tx(`Intercepto = media de "${Lv[0]}"`, `Intercept = mean of "${Lv[0]}"`), body: tx(`Con dos dummies (${Lv[1]}, ${Lv[2]}), la categoría omitida "${Lv[0]}" es la referencia: el intercepto es su media (${fy(A.means[0])}).`, `With two dummies (${Lv[1]}, ${Lv[2]}), the omitted category "${Lv[0]}" is the reference: the intercept is its mean (${fy(A.means[0])}).`) }, ' + ',
          { t: `<span class="coef">${F(M.beta[1], 2)}</span>·<span class="var-x">${Lv[1]}</span>`, title: tx(`Diferencia ${Lv[1]} − ${Lv[0]}`, `Difference ${Lv[1]} − ${Lv[0]}`), body: `${fy(A.means[1])} − ${fy(A.means[0])} = ${fy(M.beta[1])}.` }, ' + ',
          { t: `<span class="coef">${F(M.beta[2], 2)}</span>·<span class="var-x">${Lv[2]}</span>`, title: tx(`Diferencia ${Lv[2]} − ${Lv[0]}`, `Difference ${Lv[2]} − ${Lv[0]}`), body: `${fy(A.means[2])} − ${fy(A.means[0])} = ${fy(M.beta[2])}.` }], 'eq-big'));
        regBox.appendChild(h('div', { class: 'stats-row' },
          App.stat(tx('F global de la regresión', 'Overall regression F'), F(M.F, 2), { tag: tx('Equivalencia', 'Equivalence'), title: tx(`Igual al F del ANOVA (${F(A.F, 2)})`, `Equal to the ANOVA F (${F(A.F, 2)})`), body: tx('La prueba F global de una regresión con dummies <b>es</b> el ANOVA de un factor.', 'The overall F test of a regression with dummies <b>is</b> the one-way ANOVA.') }),
          App.stat(tx('R² de la regresión', 'Regression R²'), F(M.r2, 3), { tag: tx('Equivalencia', 'Equivalence'), title: tx(`Igual a η² (${F(A.eta2, 3)})`, `Equal to η² (${F(A.eta2, 3)})`), body: tx('El R² de la regresión y el η² del ANOVA son la misma cantidad.', 'The R² of the regression and the η² of the ANOVA are the same quantity.') })));
      }
      function all() { build(); drawPlot(); drawSS(); drawTable(); drawF(); drawPost(); drawReg(); }
      build();

      const devSeg = h('div', { class: 'seg small' }, [['none', tx('Sólo datos', 'Data only')], ['within', tx('Desviaciones dentro', 'Within deviations')], ['between', tx('Desviaciones entre', 'Between deviations')]].map(([k, lbl]) => {
        const b = h('button', { type: 'button', class: k === showDev ? 'on' : '', onclick: () => { showDev = k; devSeg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); drawPlot(); } }, lbl);
        return b;
      }));
      el.appendChild(dcard(1, tx('La idea: variación entre grupos vs. dentro de los grupos', 'The idea: variation between groups vs. within groups'),
        lead(tx(`Cada punto es una persona; las líneas cortas son las medias de cada grupo y la línea punteada, la media general. El ANOVA pregunta: ¿las medias de los grupos se separan <b>más de lo que esperaríamos</b> dada la dispersión dentro de cada grupo?`, `Each dot is a person; the short lines are the group means and the dotted line, the grand mean. ANOVA asks: do the group means separate <b>more than we would expect</b> given the spread within each group?`)),
        h('div', { class: 'controls' },
          slider({ label: tx('Separación entre grupos', 'Separation between groups'), min: 0, max: 2.5, step: 0.05, value: sep, fmt: (v) => '×' + F(v, 2), onInput: (v) => { sep = v; all(); } }),
          slider({ label: tx('Dispersión dentro de los grupos', 'Spread within groups'), min: 0.3, max: 2, step: 0.05, value: within, fmt: (v) => '×' + F(v, 2), onInput: (v) => { within = v; all(); } }),
          devSeg),
        plotBox, h('div', { class: 'f-caption' }, tx('Partición de la variación total', 'Partition of the total variation')), ssBox,
        callout('tip', tx('Prueba: deja la separación fija y aumenta la dispersión. Las medias no cambian, pero F baja: la misma diferencia es menos convincente si hay mucho ruido.', 'Try it: keep the separation fixed and increase the spread. The means do not change, but F goes down: the same difference is less convincing if there is a lot of noise.'))));

      el.appendChild(dcard(1, tx('La tabla ANOVA', 'The ANOVA table'), lead(tx('Así la entregan los programas estadísticos. Pasa el mouse por cada celda.', 'This is how statistical software reports it. Hover over each cell.')), h('div', { class: 'table-wrap' }, tblBox)));
      el.appendChild(dcard(1, tx('La distribución F', 'The F distribution'), lead(tx('Si H₀ es cierta, el estadístico F sigue esta distribución. Es asimétrica y sólo toma valores positivos, por eso la prueba usa sólo la cola derecha.', 'If H₀ is true, the F statistic follows this distribution. It is skewed and only takes positive values, which is why the test uses only the right tail.')), fBox));
      const FORM = () => [
        h('div', { class: 'formula-pair' },
          h('div', null, h('div', { class: 'f-caption' }, tx('Estadístico F', 'F statistic')), formula([
            { t: 'F', title: tx('Razón F', 'F ratio'), body: tx('Nombrada por R. A. Fisher.', 'Named after R. A. Fisher.') }, ' = ',
            { t: tx('<span class="frac"><span>SC<sub>entre</sub> / (k − 1)</span><span>SC<sub>dentro</sub> / (N − k)</span></span>', '<span class="frac"><span>SS<sub>between</sub> / (k − 1)</span><span>SS<sub>within</sub> / (N − k)</span></span>'), title: tx('MC entre ÷ MC dentro', 'MS between ÷ MS within'), body: tx('Dos estimaciones de la varianza: una basada en las medias de grupo y otra en la dispersión interna.', 'Two estimates of the variance: one based on the group means and another on the internal spread.') }])),
          h('div', null, h('div', { class: 'f-caption' }, tx('Descomposición', 'Decomposition')), formula([
            { t: tx('SC<sub>total</sub>', 'SS<sub>total</sub>'), title: 'Σ(yᵢ − ȳ)²', body: tx('Variación total.', 'Total variation.') }, ' = ',
            { t: tx('SC<sub>entre</sub>', 'SS<sub>between</sub>'), title: 'Σ nⱼ(ȳⱼ − ȳ)²', body: tx('Explicada por el grupo.', 'Explained by the group.') }, ' + ',
            { t: tx('SC<sub>dentro</sub>', 'SS<sub>within</sub>'), title: 'Σ(yᵢ − ȳⱼ)²', body: tx('No explicada.', 'Unexplained.') }]))),
      ];
      const CODE = () => [
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R'), h('pre', { class: 'code' }, tx(`m <- aov(${Y.v} ~ ${T.cat1.v}, data = encuesta)\nsummary(m)\nTukeyHSD(m)                       # post hoc\npairwise.t.test(encuesta$${Y.v}, encuesta$${T.cat1.v},\n                p.adjust.method = "bonferroni")\noneway.test(${Y.v} ~ ${T.cat1.v}, data = encuesta)  # Welch\ncar::leveneTest(${Y.v} ~ ${T.cat1.v}, data = encuesta)`, `m <- aov(${Y.v} ~ ${T.cat1.v}, data = survey)\nsummary(m)\nTukeyHSD(m)                       # post hoc\npairwise.t.test(survey$${Y.v}, survey$${T.cat1.v},\n                p.adjust.method = "bonferroni")\noneway.test(${Y.v} ~ ${T.cat1.v}, data = survey)  # Welch\ncar::leveneTest(${Y.v} ~ ${T.cat1.v}, data = survey)`))),
          h('div', null, h('div', { class: 'f-caption' }, tx('Stata', 'Stata')), h('pre', { class: 'code' }, `oneway ${Y.v} ${T.cat1.v}, tabulate bonferroni\nanova ${Y.v} ${T.cat1.v}\npwcompare ${T.cat1.v}, mcompare(tukey) effects\nrobvar ${Y.v}, by(${T.cat1.v})       // Levene`)))];

      all();

      const EX1 = ({ type: 'opt', title: tx('Interpretar F', 'Interpret F'),
        question: tx(`Un ANOVA de ${Y.short} según ${T.cat1.name} entrega F(2, 207) = 6,1; p = 0,003. ¿Qué podemos concluir?`, `An ANOVA of ${Y.short} by ${T.cat1.name} gives F(2, 207) = 6.1; p = 0.003. What can we conclude?`),
        options: shuffle([
          { text: tx(`Al menos uno de los grupos (${Lv.join(', ')}) tiene una media distinta; para saber cuál, hacen falta comparaciones post hoc.`, `At least one of the groups (${Lv.join(', ')}) has a different mean; to know which, post hoc comparisons are needed.`), correct: true, why: tx('El F global sólo indica que no todas las medias son iguales.', 'The overall F only indicates that not all means are equal.') },
          { text: tx('Las tres medias son distintas entre sí.', 'The three means are all different from each other.'), why: tx('H₁ es "al menos una difiere": puede que sólo un grupo se aleje de los otros dos.', 'H₁ is "at least one differs": perhaps only one group stands apart from the other two.') },
          { text: tx(`El grupo "${Lv[2]}" tiene la media más alta.`, `The "${Lv[2]}" group has the highest mean.`), why: tx('El F no indica dirección ni qué grupo difiere.', 'F does not indicate direction or which group differs.') },
          { text: tx(`${T.cat1.name} explica el 61% de la variación.`, `${T.cat1.name} explains 61% of the variation.`), why: tx('Eso lo indicaría η², no el valor de F.', 'That would be indicated by η², not by the value of F.') },
        ], 101),
      });
      el.append(assumeCard(), stepsCard(), fichas(Fichas.anova(T, { FORM, CODE, postBox, regBox, A: () => A })), practiceCard(T, EX1));
    },
  });
})();
