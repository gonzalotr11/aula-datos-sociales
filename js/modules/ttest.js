(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout, dcard, seg, table, button, hook, steps, fichas, practice, zExact, statRow } = App;
  const F = Stats.fmt;

  // ---------- Para qué sirve ----------
  function hookCard(T) {
    const Y = T.y, G = T.group, sg = Math.sign(G.d), fy = (v) => F(v, Math.max(1, Y.dec)), dif = 0.5 * Y.sd;
    const S = { a: [12, 1, tx('Pocos casos', 'Few cases')], b: [12, 0.4, tx('Pocos casos, muy parecidos entre sí', 'Few cases, very alike')], c: [100, 1, tx('Muchos casos', 'Many cases')] };
    const host = h('div'), say = h('p', { class: 'hook-a' });
    const draw = (k) => {
      const [n, w] = S[k], A = zExact(n, 21).map((z) => Y.mean - sg * dif / 2 + z * w * Y.sd), B = zExact(n, 34).map((z) => Y.mean + sg * dif / 2 + z * w * Y.sd), R = Stats.tTestWelch(A, B), r = Stats.rng(5);
      const c = chart({ x: [Y.mean - 3 * Y.sd, Y.mean + 3 * Y.sd], y: [0, 2], h: 220, m: { t: 10, r: 16, b: 44, l: 150 }, yTicks: [], xLabel: `${Y.short} (${Y.unit})` });
      [[A, G.a, 'ga', 1.5], [B, G.b, 'gb', 0.5]].forEach(([v, l, cls, yy]) => { const cy = c.Y(yy), m = Stats.mean(v); v.forEach((x) => c.plot.appendChild(s('circle', { class: 'pt ' + cls, cx: c.X(x), cy: cy + (r() - 0.5) * 44, r: n > 50 ? 3 : 4.5 }))); c.plot.append(s('rect', { class: 'mean-mark ' + cls, x: c.X(m) - 3, y: cy - 32, width: 6, height: 64 }), s('text', { class: 'bar-label', x: 142, y: cy + 4, 'text-anchor': 'end' }, l)); });
      host.innerHTML = ''; host.appendChild(c.svg);
      const base = tx(`Las medias difieren en <b>${fy(dif)} ${Y.unit}</b>. `, `The means differ by <b>${fy(dif)} ${Y.unit}</b>. `), pv = `p${R.p < 0.001 ? ' < ' + F(0.001, 3) : ' = ' + F(R.p, 3)}`;
      say.innerHTML = base + { a: tx(`Con 12 casos por grupo tan distintos entre sí, una diferencia así aparece a menudo por azar (${pv}). <b>No podemos concluir.</b>`, `With 12 cases per group that vary so much, a difference like this often appears by chance (${pv}). <b>We cannot conclude.</b>`), b: tx(`La diferencia es la misma, pero ahora los casos de cada grupo se parecen mucho. Sería raro verla por azar (${pv}). <b>Convence.</b>`, `The difference is the same, but now the cases in each group are very alike. It would be unusual by chance (${pv}). <b>It is convincing.</b>`), c: tx(`La diferencia es la misma y los casos varían tanto como al principio, pero son 100 por grupo. Sería muy raro verla por azar (${pv}). <b>Convence.</b>`, `The difference is the same and cases vary as much as at first, but there are 100 per group. It would be very unusual by chance (${pv}). <b>It is convincing.</b>`) }[k];
    };
    draw('a');
    return hook({ question: tx(`¿${Y.short.charAt(0).toUpperCase() + Y.short.slice(1)} difiere entre "${G.a}" y "${G.b}", o la diferencia es azar?`, `Does ${Y.short} differ between "${G.a}" and "${G.b}", or is the difference chance?`),
      lead: tx('En los tres estudios simulados la diferencia entre las medias es <b>exactamente la misma</b>. ¿Convencen por igual?', 'In these three simulated studies the difference between the means is <b>exactly the same</b>. Are they equally convincing?'),
      visual: h('div', null, seg(Object.entries(S).map(([k, v]) => [k, v[2]]), 'a', draw, 'wrap'), host, say),
      others: [tx('¿El programa mejoró los resultados entre el inicio y el final?', 'Did the program improve results between the beginning and the end?'), tx('¿El promedio de mi muestra difiere del valor nacional?', 'Does my sample average differ from the national value?'), tx('¿Hay una brecha entre dos grupos, y de cuánto es?', 'Is there a gap between two groups, and how large is it?')] });
  }

  // ---------- Elegir la t ----------
  function whichCard(T) {
    const Y = T.y, G = T.group, D = {
      ind: [tx('Dos grupos distintos', 'Two different groups'), tx('<b>t para muestras independientes.</b> Cada caso está en un solo grupo.', '<b>Independent samples t.</b> Each case is in only one group.'), tx(`¿Difiere la media de ${Y.name} entre "${G.a}" y "${G.b}"?`, `Does the mean of ${Y.name} differ between "${G.a}" and "${G.b}"?`), tx('las dos medias son iguales', 'the two means are equal'), tx('diferencia de medias ÷ su error estándar', 'difference in means ÷ its standard error')],
      par: [tx('Los mismos casos, dos veces', 'The same cases, twice'), tx('<b>t pareada.</b> Cada caso tiene dos mediciones, o los casos vienen en parejas.', '<b>Paired t.</b> Each case has two measurements, or cases come in pairs.'), tx(`¿Cambió ${Y.name} entre la primera y la segunda medición de las mismas personas?`, `Did ${Y.name} change between the first and second measurement of the same people?`), tx('el cambio promedio es cero', 'the average change is zero'), tx('cambio promedio ÷ su error estándar', 'average change ÷ its standard error')],
      una: [tx('Un grupo y un valor conocido', 'One group and a known value'), tx('<b>t para una muestra.</b> Se compara una media con un número de referencia.', '<b>One-sample t.</b> A mean is compared with a reference number.'), tx(`¿La media de ${Y.name} en mi muestra difiere de ${F(Y.mean, Y.dec)}, el valor nacional?`, `Does the mean of ${Y.name} in my sample differ from ${F(Y.mean, Y.dec)}, the national value?`), tx('la media es igual al valor de referencia', 'the mean equals the reference value'), tx('(media − valor) ÷ error estándar', '(mean − value) ÷ standard error')] };
    const host = h('div'), pick = (k) => { const d = D[k]; host.innerHTML = ''; host.append(h('p', { class: 'readout big', html: d[1] }), table(['', ''], [[tx('Ejemplo', 'Example'), d[2]], ['H₀', d[3]], ['t =', d[4]]])); host.querySelector('thead').remove(); };
    pick('ind');
    return dcard(1, tx('Tres pruebas t: elige según tus datos', 'Three t-tests: choose according to your data'), lead(tx('La pregunta clave es qué se está comparando.', 'The key question is what is being compared.')), seg(Object.entries(D).map(([k, d]) => [k, d[0]]), 'ind', pick, 'wrap'), host);
  }

  // ---------- Pareada ----------
  function pairedCard(T) {
    const Y = T.y, n = 14, fy = (v) => F(v, Math.max(1, Y.dec)), z = zExact(n, 8), e = zExact(n, 15); let noise = 0.35, mode = 'par'; const host = h('div'), R = statRow(), say = h('p', { class: 'readout big' });
    const draw = () => {
      const a = z.map((v) => Y.mean - 0.15 * Y.sd + v * 0.8 * Y.sd), b = a.map((v, i) => v + 0.3 * Y.sd + e[i] * noise * Y.sd), d = b.map((v, i) => v - a[i]), se = Stats.sd(d) / Math.sqrt(n), tp = Stats.mean(d) / se, pp = 2 * (1 - Stats.tCdf(Math.abs(tp), n - 1)), I = Stats.tTestWelch(a, b), P = mode === 'par', all = [...a, ...b];
      const c = chart({ w: 520, x: [0, 1], y: [Math.min(...all) - 0.1 * Y.sd, Math.max(...all) + 0.1 * Y.sd], h: 290, xTicks: [], yLabel: Y.short, yFmt: (v) => F(v, Y.dec), m: { t: 12, r: 16, b: 36, l: 66 } }), xa = c.X(0.25), xb = c.X(0.75);
      if (P) a.forEach((v, i) => c.plot.appendChild(s('line', { class: 'pair-l' + (b[i] < v ? ' down' : ''), x1: xa, x2: xb, y1: c.Y(v), y2: c.Y(b[i]) })));
      [[a, xa, 'ga', tx('Antes', 'Before')], [b, xb, 'gb', tx('Después', 'After')]].forEach(([v, x, cls, l]) => { v.forEach((q) => c.plot.appendChild(s('circle', { class: 'pt ' + cls, cx: x, cy: c.Y(q), r: 5 }))); c.plot.appendChild(s('text', { class: 'bar-label', x, y: c.H - 12, 'text-anchor': 'middle' }, l)); });
      host.innerHTML = ''; host.appendChild(c.svg);
      R.set([tx('Cambio promedio', 'Average change'), fy(Stats.mean(d))], [tx('Error estándar', 'Standard error'), fy(P ? se : I.se)], ['t', F(P ? tp : I.t, 2)], [tx('valor p', 'p-value'), Stats.fmtP(P ? pp : I.p)]);
      say.innerHTML = P ? tx('Cada línea une las dos mediciones de una persona. La t pareada mira sólo <b>el cambio de cada una</b>: las diferencias que ya había entre personas dejan de estorbar.', 'Each line joins the two measurements of one person. The paired t looks only at <b>each person\'s change</b>: the differences that already existed between people no longer get in the way.') : tx('Los mismos números, pero <b>ignorando quién es quién</b>. La diferencia es igual, pero se pierde entre la variación de las personas. Aquí sería la prueba equivocada.', 'The same numbers, but <b>ignoring who is who</b>. The difference is the same, but it gets lost in the variation between people. Here it would be the wrong test.');
    };
    draw();
    return dcard(1, tx('Antes y después: la t pareada', 'Before and after: the paired t'), lead(tx(`Medimos ${Y.name} dos veces en las mismas ${n} personas. Compara qué pasa si aprovechamos esa información y si la ignoramos.`, `We measure ${Y.name} twice in the same ${n} people. Compare what happens if we use that information and if we ignore it.`)),
      seg([['par', tx('Como pares', 'As pairs')], ['ind', tx('Como si fueran grupos distintos', 'As if they were different groups')]], 'par', (k) => { mode = k; draw(); }, 'wrap'), h('div', { class: 'controls' }, slider({ label: tx('Cuánto varía el cambio entre personas', 'How much the change varies between people'), min: 0.1, max: 1.2, step: 0.05, value: noise, fmt: (v) => F(v, 2) + tx(' DE', ' SD'), onInput: (v) => { noise = v; draw(); } })), host, R.el, say,
      callout('warn', tx('<b>Un cambio no prueba que el programa funcionó.</b> Las personas también cambian por otras razones. Para atribuirlo al programa hace falta un grupo de comparación.', '<b>A change does not prove that the program worked.</b> People also change for other reasons. To attribute it to the program, a comparison group is needed.')));
  }

  const assumeCard = () => dcard(1, tx('Qué supone la prueba y qué hacer si no se cumple', 'What the test assumes and what to do if it is not met'),
    table([tx('Supuesto', 'Assumption'), tx('Cómo revisarlo', 'How to check it'), tx('Si no se cumple', 'If it is not met')], [
      [tx('Casos independientes', 'Independent cases'), tx('Pensar en cómo se recogieron: ¿hay parejas, familias, mediciones repetidas?', 'Think about how they were collected: are there couples, families, repeated measurements?'), tx('t pareada o <a href="#multinivel">modelos multinivel</a>', 'Paired t or <a href="#multinivel">multilevel models</a>')],
      [tx('Forma parecida a la normal en cada grupo', 'Roughly normal shape in each group'), tx('Histograma de cada grupo. Con más de 30 casos por grupo suele importar poco', 'Histogram of each group. With more than 30 cases per group it usually matters little'), tx('Con pocos casos o valores muy extremos: <a href="#noparam">Mann-Whitney</a>, permutación o logaritmo', 'With few cases or very extreme values: <a href="#noparam">Mann-Whitney</a>, permutation or logarithm')],
      [tx('Dispersión parecida', 'Similar spread'), tx('Comparar las desviaciones estándar', 'Compare the standard deviations'), tx('Usar la <b>t de Welch</b>. Conviene usarla siempre: es la que aplicamos aquí', "Use <b>Welch's t</b>. It is best to use it always: it is the one applied here")]]),
    callout('note', tx('El primer supuesto es el más importante y el único que no se arregla con más casos.', 'The first assumption is the most important, and the only one that is not fixed by having more cases.')));

  const stepsCard = () => steps({ lead: tx('Dos cálculos completos con números simples.', 'Two full calculations with simple numbers.'), tabs: [
    { label: tx('Dos grupos', 'Two groups'), intro: tx('Un taller se evalúa con dos grupos de <b>50</b> personas. Con taller: media <b>62</b>. Sin taller: media <b>56</b>. La desviación estándar es <b>10</b> en ambos.', 'A workshop is evaluated with two groups of <b>50</b> people. With workshop: mean <b>62</b>. Without: mean <b>56</b>. The standard deviation is <b>10</b> in both.'), steps: [
      { t: tx('Calcula la diferencia de medias.', 'Calculate the difference in means.'), r: '62 − 56 = <b>6</b>' },
      { t: tx('Calcula su error estándar.', 'Calculate its standard error.'), r: '√(10²/50 + 10²/50) = √(2 + 2) = <b>2</b>' },
      { t: tx('Divide para obtener t.', 'Divide to get t.'), r: '6 / 2 = <b>3</b>' },
      { t: tx('Busca el valor p con 98 grados de libertad (50 + 50 − 2).', 'Find the p-value with 98 degrees of freedom (50 + 50 − 2).'), r: tx('p = <b>0,003</b>. Rechazamos H₀.', 'p = <b>0.003</b>. We reject H₀.') },
      { t: tx('Calcula el intervalo de 95% de la diferencia.', 'Calculate the 95% interval of the difference.'), r: tx('6 ± 1,98 × 2 = de <b>2,0</b> a <b>10,0</b> puntos', '6 ± 1.98 × 2 = from <b>2.0</b> to <b>10.0</b> points') },
      { t: tx('Calcula el tamaño del efecto (d de Cohen).', "Calculate the effect size (Cohen's d)."), r: tx('6 / 10 = <b>0,6</b> desviaciones estándar', '6 / 10 = <b>0.6</b> standard deviations') }] },
    { label: tx('Antes y después', 'Before and after'), intro: tx('Cinco personas responden una prueba antes y después de un curso. Sus cambios son: ', 'Five people take a test before and after a course. Their changes are: ') + `<span class="num-row">${[2, 4, 3, 5, 1].map((v) => `<span class="num">+${v}</span>`).join('')}</span>`, steps: [
      { t: tx('Calcula el cambio promedio.', 'Calculate the average change.'), r: '(2 + 4 + 3 + 5 + 1) / 5 = <b>3</b>' },
      { t: tx('Calcula la desviación estándar de los cambios.', 'Calculate the standard deviation of the changes.'), r: tx('√((1 + 1 + 0 + 4 + 4) / 4) = √2,5 = <b>1,58</b>', '√((1 + 1 + 0 + 4 + 4) / 4) = √2.5 = <b>1.58</b>') },
      { t: tx('Calcula el error estándar.', 'Calculate the standard error.'), r: tx('1,58 / √5 = <b>0,71</b>', '1.58 / √5 = <b>0.71</b>') },
      { t: tx('Divide para obtener t.', 'Divide to get t.'), r: tx('3 / 0,707 = <b>4,24</b>', '3 / 0.707 = <b>4.24</b>') },
      { t: tx('Busca el valor p con 4 grados de libertad (5 − 1).', 'Find the p-value with 4 degrees of freedom (5 − 1).'), r: tx('p = <b>0,013</b>. El puntaje subió, aunque con cinco casos el tamaño del cambio es incierto.', 'p = <b>0.013</b>. The score went up, although with five cases the size of the change is uncertain.') }] }] });

  const practiceCard = (T, EX1) => practice([
    { type: 'num', title: tx('Calcular t', 'Calculate t'), question: tx('Dos grupos difieren en <b>4</b> puntos y el error estándar de la diferencia es <b>1,6</b>. ¿Cuánto vale t?', 'Two groups differ by <b>4</b> points and the standard error of the difference is <b>1.6</b>. What is t?'), answer: 2.5, hint: tx('Diferencia ÷ error estándar.', 'Difference ÷ standard error.'), why: tx('4 / 1,6 = 2,5. La diferencia está a 2,5 errores estándar del cero.', '4 / 1.6 = 2.5. The difference is 2.5 standard errors away from zero.'), wrong: [[6.4, tx('Multiplicaste. Hay que dividir.', 'You multiplied. You need to divide.')]] },
    { type: 'opt', title: tx('Elegir la prueba', 'Choose the test'), question: tx('Se mide el estrés de 40 docentes en marzo y otra vez, a los mismos docentes, en noviembre. ¿Qué prueba corresponde?', 'The stress of 40 teachers is measured in March and again, for the same teachers, in November. Which test applies?'), options: shuffle([
      { text: tx('t pareada', 'Paired t'), correct: true, why: tx('Hay dos mediciones de cada persona: se analiza el cambio de cada una.', "There are two measurements per person: each person's change is analyzed.") },
      { text: tx('t para muestras independientes', 'Independent samples t'), why: tx('Los grupos no son independientes: son las mismas personas.', 'The groups are not independent: they are the same people.') },
      { text: tx('t para una muestra, comparando con marzo', 'One-sample t, comparing with March'), why: tx('Marzo no es un valor fijo conocido: también fue medido y varía entre personas.', 'March is not a known fixed value: it was also measured and varies between people.') }], 5) },
    { type: 'num', title: tx('Calcular la d de Cohen', "Calculate Cohen's d"), question: tx('La diferencia entre dos grupos es de <b>6</b> puntos y la desviación estándar es <b>12</b>. ¿Cuánto vale d?', 'The difference between two groups is <b>6</b> points and the standard deviation is <b>12</b>. What is d?'), answer: 0.5, hint: tx('Diferencia ÷ desviación estándar.', 'Difference ÷ standard deviation.'), why: tx('6 / 12 = 0,5: media desviación estándar.', '6 / 12 = 0.5: half a standard deviation.'), wrong: [[2, tx('Está invertido: la diferencia va arriba.', 'It is inverted: the difference goes on top.')]] },
    EX1,
    { type: 'opt', title: tx('Leer un intervalo', 'Read an interval'), question: tx('Un programa sube el ingreso mensual en $20.000 (IC 95%: 1.000 a 39.000; p = 0,04). ¿Cuál es la mejor lectura?', 'A program raises monthly income by $20,000 (95% CI: 1,000 to 39,000; p = 0.04). What is the best reading?'), options: shuffle([
      { text: tx('Hay evidencia de un aumento, pero podría ser desde casi nada hasta uno considerable.', 'There is evidence of an increase, but it could range from almost nothing to a considerable one.'), correct: true, why: tx('El intervalo no incluye el cero, pero es muy ancho: la magnitud es incierta.', 'The interval does not include zero, but it is very wide: the magnitude is uncertain.') },
      { text: tx('El programa sube el ingreso exactamente en $20.000.', 'The program raises income by exactly $20,000.'), why: tx('Esa es la mejor estimación, no un valor seguro.', 'That is the best estimate, not a certain value.') },
      { text: tx('El 95% de las personas gana entre $1.000 y $39.000 más.', '95% of people earn between $1,000 and $39,000 more.'), why: tx('El intervalo es sobre el aumento <i>promedio</i>, no sobre cada persona.', 'The interval is about the <i>average</i> increase, not about each person.') }], 13) }]);

  register({
    hook: hookCard,
    id: 'ttest', num: 5, group: 'learn', title: tx('t de Student', "Student's t"),
    subtitle: (T) => tx(`La prueba t compara las <b>medias</b> de una variable numérica entre dos grupos. Aquí: ¿difiere <b>${T.y.name}</b> entre <b>${T.group.a}</b> y <b>${T.group.b}</b>?`, `The t-test compares the <b>means</b> of a numeric variable between two groups. Here: does <b>${T.y.name}</b> differ between <b>${T.group.a}</b> and <b>${T.group.b}</b>?`),
    render(el, T) {
      const Y = T.y, fy = (v) => F(v, Math.max(1, Y.dec));
      const MAXN = 400, r = Stats.rng(Stats.hashStr(T.id + 'tt'));
      const ZA = Array.from({ length: MAXN }, () => r.normal()), ZB = Array.from({ length: MAXN }, () => r.normal()), J = Array.from({ length: MAXN * 2 }, () => r());
      let d = T.group.d, n = 40;
      const muA = Y.mean - T.group.d * Y.sd / 2;

      el.appendChild(whichCard(T));
      el.appendChild(App.dcard(1, tx('Las hipótesis', 'The hypotheses'),
        h('div', { class: 'hyp' },
          h('div', { class: 'hyp-item', tip: { tag: tx('Hipótesis nula', 'Null hypothesis'), title: 'H₀: μ₁ = μ₂', body: tx(`En la población, ${T.pop.units} ${T.group.a} y ${T.group.b} tienen el mismo promedio de ${Y.short}. Cualquier diferencia en la muestra sería azar.`, `In the population, ${T.pop.units} in ${T.group.a} and ${T.group.b} have the same average ${Y.short}. Any difference in the sample would be chance.`) } },
            h('b', null, 'H₀'), ` μ(${T.group.a}) = μ(${T.group.b})`),
          h('div', { class: 'hyp-item', tip: { tag: tx('Hipótesis alternativa', 'Alternative hypothesis'), title: tx('H₁: μ₁ ≠ μ₂ (bilateral)', 'H₁: μ₁ ≠ μ₂ (two-tailed)'), body: tx('Las medias poblacionales difieren, en cualquier dirección. Si tuviéramos una expectativa teórica de dirección, podríamos plantear una prueba unilateral (μ₁ < μ₂).', 'The population means differ, in either direction. If we had a theoretical expectation about direction, we could state a one-sided test (μ₁ < μ₂).') } },
            h('b', null, 'H₁'), ` μ(${T.group.a}) ≠ μ(${T.group.b})`))));

      const body = h('div');
      el.appendChild(App.dcard(1, tx('Dos grupos, una diferencia', 'Two groups, one difference'),
        lead(tx('Cada punto es una persona simulada. Mueve la diferencia real entre grupos y el tamaño de muestra, y observa cómo cambian el estadístico t y el valor p. Pasa el mouse sobre medias, intervalos y regiones.', 'Each dot is a simulated person. Move the real difference between groups and the sample size, and watch how the t statistic and the p-value change. Hover over means, intervals and regions.')),
        h('div', { class: 'controls' },
          slider({ label: tx('Diferencia real (en DE)', 'Real difference (in SD)'), min: -1, max: 1, step: 0.05, value: d, fmt: (v) => F(v, 2) + tx(' DE = ', ' SD = ') + fy(v * Y.sd), onInput: (v) => { d = v; draw(); } }),
          slider({ label: tx('n por grupo', 'n per group'), min: 5, max: MAXN, step: 5, value: n, onInput: (v) => { n = v; draw(); } })),
        body));

      function draw() {
        const a = ZA.slice(0, n).map((z) => muA + Y.sd * z), b = ZB.slice(0, n).map((z) => muA + d * Y.sd + Y.sd * z);
        const R = Stats.tTestWelch(a, b);
        body.innerHTML = '';
        const lo = Y.mean - 3.2 * Y.sd, hi = Y.mean + 3.2 * Y.sd;
        const c = chart({ x: [lo, hi], y: [0, 2], h: 220, m: { t: 10, r: 16, b: 40, l: 120 }, yTicks: [], xLabel: `${Y.short} (${Y.unit})` });
        [[a, T.group.a, 'ga', 0.6, R.ma, R.sa, R.na], [b, T.group.b, 'gb', 1.45, R.mb, R.sb, R.nb]].forEach(([vals, name, cls, yc, m, sdv, nn], gi) => {
          const cy = c.Y(yc);
          c.plot.appendChild(s('text', { x: 112, y: cy + 4, 'text-anchor': 'end', class: 'bar-label' }, name));
          vals.forEach((v, i) => c.plot.appendChild(s('circle', { class: 'pt ' + cls, cx: c.X(v), cy: cy + (J[i + gi * MAXN] - 0.5) * 50, r: n > 150 ? 2.2 : 3.2 })));
          const se = sdv / Math.sqrt(nn), tc = Stats.tInv(0.975, nn - 1);
          c.plot.appendChild(s('line', { class: 'ci-line', x1: c.X(m - tc * se), x2: c.X(m + tc * se), y1: cy - 34, y2: cy - 34,
            tip: { tag: tx('Intervalo de confianza 95%', '95% confidence interval'), title: `${fy(m - tc * se)}${tx(' a ', ' to ')}${fy(m + tc * se)}`, body: tx(`Rango plausible para la media poblacional de ${name}. Su ancho depende de la dispersión (s = ${fy(sdv)}) y del tamaño de muestra (n = ${nn}).`, `Plausible range for the population mean of ${name}. Its width depends on the spread (s = ${fy(sdv)}) and the sample size (n = ${nn}).`) } }));
          c.plot.appendChild(s('rect', { class: 'mean-mark ' + cls, x: c.X(m) - 3, y: cy - 30, width: 6, height: 60,
            tip: { tag: tx('Media del grupo', 'Group mean'), title: `x̄(${name}) = ${fy(m)}`, body: tx(`Promedio de ${Y.short} en las ${nn} personas de este grupo. Desv. estándar s = ${fy(sdv)}.`, `Average ${Y.short} for the ${nn} people in this group. Standard deviation s = ${fy(sdv)}.`) } }));
        });
        body.appendChild(c.svg);
        body.appendChild(h('div', { class: 'stats-row' },
          App.stat(tx('Diferencia de medias', 'Difference in means'), fy(R.diff), { tag: tx('Efecto observado', 'Observed effect'), title: `x̄(${T.group.b}) − x̄(${T.group.a}) = ${fy(R.diff)}`, body: tx(`Intervalo 95% para la diferencia: <b>${fy(R.ci[0])}${tx(' a ', ' to ')}${fy(R.ci[1])}</b>. ${R.ci[0] > 0 || R.ci[1] < 0 ? 'No incluye el 0, consistente con rechazar H₀.' : 'Incluye el 0: no podemos descartar que no haya diferencia.'}`, `95% interval for the difference: <b>${fy(R.ci[0])} to ${fy(R.ci[1])}</b>. ${R.ci[0] > 0 || R.ci[1] < 0 ? 'It does not include 0, consistent with rejecting H₀.' : 'It includes 0: we cannot rule out that there is no difference.'}`) }),
          App.stat('t', F(R.t, 2), { tag: tx('Estadístico', 'Statistic'), title: tx('t = diferencia / error estándar', 't = difference / standard error'), body: tx(`${fy(R.diff)} / ${fy(R.se)} = <b>${F(R.t, 2)}</b>. Indica a cuántos errores estándar de distancia del 0 está la diferencia observada.`, `${fy(R.diff)} / ${fy(R.se)} = <b>${F(R.t, 2)}</b>. It indicates how many standard errors away from 0 the observed difference is.`) }),
          App.stat(tx('gl', 'df'), F(R.df, 1), { tag: tx('Grados de libertad', 'Degrees of freedom'), title: tx('gl de Welch', 'Welch df'), body: tx('Con la corrección de Welch (que no asume varianzas iguales), los grados de libertad se calculan con una fórmula especial y pueden tener decimales. Con muestras grandes, la t se parece a la normal.', 'With the Welch correction (which does not assume equal variances), the degrees of freedom are calculated with a special formula and can have decimals. With large samples, t resembles the normal.') }),
          App.stat(tx('valor p', 'p-value'), Stats.fmtP(R.p), { tag: tx('Decisión', 'Decision'), title: tx('Valor p (bilateral)', 'p-value (two-sided)'), body: `${R.p < 0.05 ? tx('<b>p < 0,05</b>: rechazamos H₀. La diferencia es estadísticamente significativa.', '<b>p < 0.05</b>: we reject H₀. The difference is statistically significant.') : tx('<b>p ≥ 0,05</b>: no rechazamos H₀. Ojo: con muestras pequeñas, incluso diferencias reales pueden no detectarse (baja <i>potencia</i>).', '<b>p ≥ 0.05</b>: we do not reject H₀. Note: with small samples, even real differences may go undetected (low <i>power</i>).')}` }),
          App.stat(tx('d de Cohen', "Cohen's d"), F(R.diff / Math.sqrt((R.sa ** 2 + R.sb ** 2) / 2), 2), { tag: tx('Tamaño del efecto', 'Effect size'), title: tx('d de Cohen', "Cohen's d"), body: tx('Diferencia de medias en unidades de desviación estándar. Orientación: 0,2 pequeño, 0,5 mediano, 0,8 grande. A diferencia de p, no depende de n.', 'Difference in means in standard deviation units. Guide: 0.2 small, 0.5 medium, 0.8 large. Unlike p, it does not depend on n.') })));
        const crit = Stats.tInv(0.975, R.df), xr = Math.max(4.5, Math.abs(R.t) * 1.15);
        body.appendChild(App.testPlot({ pdf: (x) => Stats.tPdf(x, R.df), xlo: -xr, xhi: xr, crit, obs: R.t, twoTailed: true, label: tx('valor de t', 't value'), statName: 't', p: R.p, df: R.df, ctx: { effect: tx('diferencia de medias', 'difference in means') } }));
      }
      draw();

      const FORM = () => [
        formula([
          { t: 't', title: tx('Estadístico t', 't statistic'), body: tx('Una razón señal/ruido: cuánta diferencia hay, relativa a cuánta variación esperaríamos por azar.', 'A signal/noise ratio: how much difference there is, relative to how much variation we would expect by chance.') }, ' = ',
          { t: '<span class="frac"><span>x̄<sub>2</sub> − x̄<sub>1</sub></span><span>√<span class="over">s<sub>1</sub>²/n<sub>1</sub> + s<sub>2</sub>²/n<sub>2</sub></span></span></span>', title: tx('Diferencia ÷ error estándar', 'Difference ÷ standard error'), body: tx(`<b>Numerador (señal):</b> diferencia entre la media de ${T.group.b} y la de ${T.group.a}.<br><b>Denominador (ruido):</b> el error estándar de esa diferencia. Crece con la dispersión (s²) y disminuye con el tamaño de cada grupo (n).`, `<b>Numerator (signal):</b> difference between the mean of ${T.group.b} and that of ${T.group.a}.<br><b>Denominator (noise):</b> the standard error of that difference. It grows with the spread (s²) and shrinks with the size of each group (n).`) }]),
        h('div', { class: 'term-legend' },
          h('span', { tip: { tag: tx('Término', 'Term'), title: 'x̄₁, x̄₂', body: tx(`Medias muestrales de ${Y.short} en ${T.group.a} (1) y ${T.group.b} (2).`, `Sample means of ${Y.short} in ${T.group.a} (1) and ${T.group.b} (2).`) } }, tx('x̄ = medias', 'x̄ = means')),
          h('span', { tip: { tag: tx('Término', 'Term'), title: 's₁², s₂²', body: tx('Varianzas muestrales (desviación estándar al cuadrado) de cada grupo. Más dispersión → más ruido → t más pequeño.', 'Sample variances (standard deviation squared) of each group. More spread → more noise → smaller t.') } }, tx('s² = varianzas', 's² = variances')),
          h('span', { tip: { tag: tx('Término', 'Term'), title: 'n₁, n₂', body: tx('Tamaño de cada grupo. Más casos → error estándar menor → t más grande para la misma diferencia.', 'Size of each group. More cases → smaller standard error → larger t for the same difference.') } }, tx('n = tamaños', 'n = sizes'))),
        callout('note', tx('<b>Supuestos:</b> observaciones independientes y variable aproximadamente normal en cada grupo (con n grande, esto importa poco gracias al teorema central del límite).', '<b>Assumptions:</b> independent observations and an approximately normal variable in each group (with large n, this matters little thanks to the central limit theorem).'))];

      const EX1 = ({ type: 'opt', title: tx('Interpretar un resultado no significativo', 'Interpret a non-significant result'),
        question: tx(`Se comparan ${Y.short} entre ${T.group.a} y ${T.group.b}: t(58) = 1,40, p = 0,17. ¿Qué podemos concluir?`, `${Y.short} is compared between ${T.group.a} and ${T.group.b}: t(58) = 1.40, p = 0.17. What can we conclude?`),
        options: shuffle([
          { text: tx(`No hay evidencia suficiente para afirmar que las medias difieren en la población.`, `There is not enough evidence to claim that the means differ in the population.`), correct: true, why: tx('Con p = 0,17 > 0,05 no rechazamos H₀. Eso no prueba que sean iguales: puede que la muestra sea pequeña para detectar la diferencia.', 'With p = 0.17 > 0.05 we do not reject H₀. That does not prove they are equal: the sample may be too small to detect the difference.') },
          { text: tx(`Está demostrado que ${T.group.a} y ${T.group.b} tienen la misma media.`, `It has been shown that ${T.group.a} and ${T.group.b} have the same mean.`), why: tx('"No rechazar H₀" no es lo mismo que demostrar H₀. La ausencia de evidencia no es evidencia de ausencia.', '"Not rejecting H₀" is not the same as proving H₀. Absence of evidence is not evidence of absence.') },
          { text: tx('Hay un 17% de probabilidad de que H₀ sea verdadera.', 'There is a 17% probability that H₀ is true.'), why: tx('El valor p es P(datos así de extremos | H₀ cierta), no P(H₀ cierta | datos).', 'The p-value is P(data this extreme | H₀ true), not P(H₀ true | data).') },
          { text: tx('La diferencia es significativa al 5%.', 'The difference is significant at 5%.'), why: tx('Para eso necesitaríamos p < 0,05.', 'For that we would need p < 0.05.') },
        ], 9),
      });
      el.append(pairedCard(T), assumeCard(), stepsCard(), fichas(Fichas.ttest(T, FORM)), practiceCard(T, EX1));
    },
  });
})();
