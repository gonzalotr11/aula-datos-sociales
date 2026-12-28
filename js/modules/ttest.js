(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout } = App;
  const F = Stats.fmt;

  register({
    id: 'ttest', num: 5, group: 'learn', title: tx('t de Student', "Student's t"),
    subtitle: (T) => tx(`La prueba t compara las <b>medias</b> de una variable numérica entre dos grupos. Aquí: ¿difiere <b>${T.y.name}</b> entre <b>${T.group.a}</b> y <b>${T.group.b}</b>?`, `The t-test compares the <b>means</b> of a numeric variable between two groups. Here: does <b>${T.y.name}</b> differ between <b>${T.group.a}</b> and <b>${T.group.b}</b>?`),
    render(el, T) {
      const Y = T.y, fy = (v) => F(v, Math.max(1, Y.dec));
      const MAXN = 400, r = Stats.rng(Stats.hashStr(T.id + 'tt'));
      const ZA = Array.from({ length: MAXN }, () => r.normal()), ZB = Array.from({ length: MAXN }, () => r.normal()), J = Array.from({ length: MAXN * 2 }, () => r());
      let d = T.group.d, n = 40;
      const muA = Y.mean - T.group.d * Y.sd / 2;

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
          App.stat('gl', F(R.df, 1), { tag: tx('Grados de libertad', 'Degrees of freedom'), title: tx('gl de Welch', 'Welch df'), body: tx('Con la corrección de Welch (que no asume varianzas iguales), los grados de libertad se calculan con una fórmula especial y pueden tener decimales. Con muestras grandes, la t se parece a la normal.', 'With the Welch correction (which does not assume equal variances), the degrees of freedom are calculated with a special formula and can have decimals. With large samples, t resembles the normal.') }),
          App.stat(tx('valor p', 'p-value'), Stats.fmtP(R.p), { tag: tx('Decisión', 'Decision'), title: tx('Valor p (bilateral)', 'p-value (two-sided)'), body: `${R.p < 0.05 ? tx('<b>p < 0,05</b>: rechazamos H₀. La diferencia es estadísticamente significativa.', '<b>p < 0.05</b>: we reject H₀. The difference is statistically significant.') : tx('<b>p ≥ 0,05</b>: no rechazamos H₀. Ojo: con muestras pequeñas, incluso diferencias reales pueden no detectarse (baja <i>potencia</i>).', '<b>p ≥ 0.05</b>: we do not reject H₀. Note: with small samples, even real differences may go undetected (low <i>power</i>).')}` }),
          App.stat(tx('d de Cohen', "Cohen's d"), F(R.diff / Math.sqrt((R.sa ** 2 + R.sb ** 2) / 2), 2), { tag: tx('Tamaño del efecto', 'Effect size'), title: tx('d de Cohen', "Cohen's d"), body: tx('Diferencia de medias en unidades de desviación estándar. Orientación: 0,2 pequeño, 0,5 mediano, 0,8 grande. A diferencia de p, no depende de n.', 'Difference in means in standard deviation units. Guide: 0.2 small, 0.5 medium, 0.8 large. Unlike p, it does not depend on n.') })));
        const crit = Stats.tInv(0.975, R.df), xr = Math.max(4.5, Math.abs(R.t) * 1.15);
        body.appendChild(App.testPlot({ pdf: (x) => Stats.tPdf(x, R.df), xlo: -xr, xhi: xr, crit, obs: R.t, twoTailed: true, label: tx('valor de t', 't value'), statName: 't', p: R.p, df: R.df, ctx: { effect: tx('diferencia de medias', 'difference in means') } }));
      }
      draw();

      el.appendChild(App.dcard(2, tx('La fórmula (t de Welch)', "The formula (Welch's t)"),
        formula([
          { t: 't', title: tx('Estadístico t', 't statistic'), body: tx('Una razón señal/ruido: cuánta diferencia hay, relativa a cuánta variación esperaríamos por azar.', 'A signal/noise ratio: how much difference there is, relative to how much variation we would expect by chance.') }, ' = ',
          { t: '<span class="frac"><span>x̄<sub>2</sub> − x̄<sub>1</sub></span><span>√<span class="over">s<sub>1</sub>²/n<sub>1</sub> + s<sub>2</sub>²/n<sub>2</sub></span></span></span>', title: tx('Diferencia ÷ error estándar', 'Difference ÷ standard error'), body: tx(`<b>Numerador (señal):</b> diferencia entre la media de ${T.group.b} y la de ${T.group.a}.<br><b>Denominador (ruido):</b> el error estándar de esa diferencia. Crece con la dispersión (s²) y disminuye con el tamaño de cada grupo (n).`, `<b>Numerator (signal):</b> difference between the mean of ${T.group.b} and that of ${T.group.a}.<br><b>Denominator (noise):</b> the standard error of that difference. It grows with the spread (s²) and shrinks with the size of each group (n).`) }]),
        h('div', { class: 'term-legend' },
          h('span', { tip: { tag: tx('Término', 'Term'), title: 'x̄₁, x̄₂', body: tx(`Medias muestrales de ${Y.short} en ${T.group.a} (1) y ${T.group.b} (2).`, `Sample means of ${Y.short} in ${T.group.a} (1) and ${T.group.b} (2).`) } }, 'x̄ = medias'),
          h('span', { tip: { tag: tx('Término', 'Term'), title: 's₁², s₂²', body: tx('Varianzas muestrales (desviación estándar al cuadrado) de cada grupo. Más dispersión → más ruido → t más pequeño.', 'Sample variances (standard deviation squared) of each group. More spread → more noise → smaller t.') } }, 's² = varianzas'),
          h('span', { tip: { tag: tx('Término', 'Term'), title: 'n₁, n₂', body: tx('Tamaño de cada grupo. Más casos → error estándar menor → t más grande para la misma diferencia.', 'Size of each group. More cases → smaller standard error → larger t for the same difference.') } }, tx('n = tamaños', 'n = sizes'))),
        callout('note', tx('<b>Supuestos:</b> observaciones independientes y variable aproximadamente normal en cada grupo (con n grande, esto importa poco gracias al teorema central del límite).', '<b>Assumptions:</b> independent observations and an approximately normal variable in each group (with large n, this matters little thanks to the central limit theorem).'))));

      el.appendChild(exercise({
        question: tx(`Se comparan ${Y.short} entre ${T.group.a} y ${T.group.b}: t(58) = 1,40, p = 0,17. ¿Qué podemos concluir?`, `${Y.short} is compared between ${T.group.a} and ${T.group.b}: t(58) = 1.40, p = 0.17. What can we conclude?`),
        options: shuffle([
          { text: tx(`No hay evidencia suficiente para afirmar que las medias difieren en la población.`, `There is not enough evidence to claim that the means differ in the population.`), correct: true, why: tx('Con p = 0,17 > 0,05 no rechazamos H₀. Eso no prueba que sean iguales: puede que la muestra sea pequeña para detectar la diferencia.', 'With p = 0.17 > 0.05 we do not reject H₀. That does not prove they are equal: the sample may be too small to detect the difference.') },
          { text: tx(`Está demostrado que ${T.group.a} y ${T.group.b} tienen la misma media.`, `It has been shown that ${T.group.a} and ${T.group.b} have the same mean.`), why: tx('"No rechazar H₀" no es lo mismo que demostrar H₀. La ausencia de evidencia no es evidencia de ausencia.', '"Not rejecting H₀" is not the same as proving H₀. Absence of evidence is not evidence of absence.') },
          { text: tx('Hay un 17% de probabilidad de que H₀ sea verdadera.', 'There is a 17% probability that H₀ is true.'), why: tx('El valor p es P(datos así de extremos | H₀ cierta), no P(H₀ cierta | datos).', 'The p-value is P(data this extreme | H₀ true), not P(H₀ true | data).') },
          { text: tx('La diferencia es significativa al 5%.', 'The difference is significant at 5%.'), why: tx('Para eso necesitaríamos p < 0,05.', 'For that we would need p < 0.05.') },
        ], 9),
      }));
    },
  });
})();
