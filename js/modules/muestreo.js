(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, button, callout } = App;
  const F = Stats.fmt;

  register({
    id: 'muestreo', num: 2, group: 'learn', title: tx('Población y muestra', 'Population and sample'),
    subtitle: (T) => tx(`Casi nunca podemos medir a <b>todos</b> los ${T.pop.units}. Tomamos una <b>muestra</b> y la usamos para estimar lo que pasa en la <b>población</b>.`, `We can almost never measure <b>all</b> ${T.pop.units}. We take a <b>sample</b> and use it to estimate what happens in the <b>population</b>.`),
    render(el, T) {
      const Y = T.y, fy = (v) => F(v, Math.max(1, Y.dec));
      const pop = Themes.generate(T, 4000, Stats.hashStr(T.id + 'pop')).map((r) => r.y);
      const mu = Stats.mean(pop), sigma = Stats.sd(pop);
      const lo = Y.mean - 3.5 * Y.sd, hi = Y.mean + 3.5 * Y.sd;
      const r = Stats.rng(Date.now() % 100000);
      let n = 30, sample = [], means = [];

      // conceptos
      el.appendChild(h('div', { class: 'concept-grid' },
        h('div', { class: 'concept', tip: { tag: tx('Concepto', 'Concept'), title: tx('Población', 'Population'), body: tx(`Todo el conjunto que queremos estudiar: aquí, ${T.pop.who} (~${T.pop.N.toLocaleString(LOCALE)} ${T.pop.units}). Sus características se llaman <b>parámetros</b> y usan letras griegas: μ (media), σ (desv. estándar), π (proporción).`, `The whole set we want to study: here, ${T.pop.who} (~${T.pop.N.toLocaleString(LOCALE)} ${T.pop.units}). Its characteristics are called <b>parameters</b> and use Greek letters: μ (mean), σ (std. deviation), π (proportion).`) } },
          h('strong', null, tx('Población', 'Population')), h('span', null, tx(`Todos los casos: ${T.pop.who}`, `All cases: ${T.pop.who}`)), h('em', null, tx('parámetros: μ, σ', 'parameters: μ, σ'))),
        h('div', { class: 'concept', tip: { tag: tx('Concepto', 'Concept'), title: tx('Muestra', 'Sample'), body: tx('Un subconjunto de la población que sí observamos. Si es <b>aleatoria</b>, cada caso tiene la misma probabilidad de ser elegido, y la muestra se parece a la población. Sus características se llaman <b>estadísticos</b>: x̄, s, p̂.', 'A subset of the population that we do observe. If it is <b>random</b>, each case has the same probability of being chosen, and the sample resembles the population. Its characteristics are called <b>statistics</b>: x̄, s, p̂.') } },
          h('strong', null, tx('Muestra', 'Sample')), h('span', null, tx(`n ${T.pop.units} elegidos al azar`, `n ${T.pop.units} chosen at random`)), h('em', null, tx('estadísticos: x̄, s', 'statistics: x̄, s'))),
        h('div', { class: 'concept', tip: { tag: tx('Concepto', 'Concept'), title: tx('Distribución muestral', 'Sampling distribution'), body: tx('Si repitiéramos el muestreo muchas veces, cada muestra daría una media distinta. La distribución de esas medias es la <b>distribución muestral</b>. Su desviación estándar es el <b>error estándar</b>.', 'If we repeated the sampling many times, each sample would give a different mean. The distribution of those means is the <b>sampling distribution</b>. Its standard deviation is the <b>standard error</b>.') } },
          h('strong', null, tx('Distribución muestral', 'Sampling distribution')), h('span', null, tx('Las medias de muchas muestras', 'The means of many samples')), h('em', null, tx('error estándar: σ/√n', 'standard error: σ/√n')))));

      const popBox = h('div'), sampBox = h('div'), distBox = h('div');
      const info = h('div', { class: 'stats-row' });

      function drawPop() {
        popBox.innerHTML = '';
        const bins = App.histogram(pop, lo, hi, 40), maxN = Math.max(...bins.map((b) => b.n));
        const c = chart({ x: [lo, hi], y: [0, maxN * 1.1], h: 200, xLabel: `${Y.short} (${Y.unit})`, yLabel: tx('frecuencia', 'frequency'), yFmt: () => '' });
        bins.forEach((b) => c.plot.appendChild(s('rect', { class: 'bar pop', x: c.X(b.x0), width: c.X(b.x1) - c.X(b.x0) - 0.5, y: c.Y(b.n), height: c.Y(0) - c.Y(b.n) })));
        c.plot.appendChild(s('line', { class: 'mean-line', x1: c.X(mu), x2: c.X(mu), y1: c.m.t, y2: c.Y(0), tip: { tag: tx('Parámetro', 'Parameter'), title: `μ = ${fy(mu)}`, body: tx(`La media <b>verdadera</b> de la población. En la vida real casi nunca la conocemos: es justamente lo que queremos estimar.`, `The <b>true</b> mean of the population. In real life we almost never know it: it is precisely what we want to estimate.`) } }));
        // puntos de la muestra
        sample.forEach((v, i) => c.plot.appendChild(s('circle', { class: 'sample-dot', cx: c.X(v), cy: c.Y(0) - 6 - (i % 5) * 6, r: 3.2 })));
        if (sample.length) {
          const xb = Stats.mean(sample);
          c.plot.appendChild(s('line', { class: 'xbar-line', x1: c.X(xb), x2: c.X(xb), y1: c.m.t, y2: c.Y(0), tip: { tag: tx('Estadístico', 'Statistic'), title: `x̄ = ${fy(xb)}`, body: tx(`La media de <b>esta</b> muestra de ${n} ${T.pop.units}. Difiere de μ por azar: es el <b>error muestral</b> (${fy(xb - mu)}).`, `The mean of <b>this</b> sample of ${n} ${T.pop.units}. It differs from μ by chance: that is the <b>sampling error</b> (${fy(xb - mu)}).`) } }));
        }
        popBox.appendChild(c.svg);
      }
      function drawDist() {
        distBox.innerHTML = '';
        const se = sigma / Math.sqrt(n);
        const dlo = mu - 4 * sigma / Math.sqrt(10), dhi = mu + 4 * sigma / Math.sqrt(10);
        const nb = 40, bins = App.histogram(means, dlo, dhi, nb);
        const bw = (dhi - dlo) / nb;
        const peakCurve = means.length ? means.length * bw * Stats.normPdf(0, 0, se) : 1;
        const maxN = Math.max(peakCurve, ...bins.map((b) => b.n), 1);
        const c = chart({ x: [dlo, dhi], y: [0, maxN * 1.1], h: 220, xLabel: tx(`media muestral x̄ de ${Y.short}`, `sample mean x̄ of ${Y.short}`), yLabel: tx('n° de muestras', 'no. of samples') });
        bins.forEach((b) => b.n && c.plot.appendChild(s('rect', { class: 'bar means', x: c.X(b.x0), width: c.X(b.x1) - c.X(b.x0) - 0.5, y: c.Y(b.n), height: c.Y(0) - c.Y(b.n),
          tip: { tag: tx('Distribución muestral', 'Sampling distribution'), title: `${b.n} muestras`, body: tx(`${b.n} de las ${means.length} muestras tuvieron una media entre ${fy(b.x0)} y ${fy(b.x1)}.`, `${b.n} of the ${means.length} samples had a mean between ${fy(b.x0)} and ${fy(b.x1)}.`) } })));
        if (means.length) {
          const pts = []; for (let i = 0; i <= 160; i++) { const x = dlo + (dhi - dlo) * i / 160; pts.push([c.X(x), c.Y(means.length * bw * Stats.normPdf(x, mu, se))]); }
          c.plot.appendChild(s('path', { d: pathFrom(pts), class: 'curve', tip: { tag: tx('Teorema central del límite', 'Central limit theorem'), title: tx(`Normal con media μ y DE = σ/√n = ${fy(se)}`, `Normal with mean μ and SD = σ/√n = ${fy(se)}`), body: tx('El <b>teorema central del límite</b> dice que las medias muestrales se distribuyen aproximadamente normal alrededor de μ, incluso si la variable original no es normal, siempre que n sea suficientemente grande.', 'The <b>central limit theorem</b> says that sample means are approximately normally distributed around μ, even if the original variable is not normal, as long as n is large enough.') } }));
        }
        c.plot.appendChild(s('line', { class: 'mean-line', x1: c.X(mu), x2: c.X(mu), y1: c.m.t, y2: c.Y(0) }));
        distBox.appendChild(c.svg);
        const sdMeans = means.length > 2 ? Stats.sd(means) : NaN;
        info.innerHTML = '';
        info.append(
          App.stat(tx('Muestras tomadas', 'Samples drawn'), means.length, { tag: tx('Simulación', 'Simulation'), title: tx('Repeticiones', 'Repetitions'), body: tx('Cuántas veces hemos sacado una muestra nueva de la población.', 'How many times we have drawn a new sample from the population.') }),
          App.stat(tx('Media de las x̄', 'Mean of the x̄'), means.length ? fy(Stats.mean(means)) : '—', { tag: tx('Insesgamiento', 'Unbiasedness'), title: tx('Promedio de las medias muestrales', 'Average of the sample means'), body: tx(`Se acerca a μ = ${fy(mu)}. Por eso decimos que x̄ es un estimador <b>insesgado</b>: no se equivoca sistemáticamente hacia arriba ni hacia abajo.`, `It gets close to μ = ${fy(mu)}. That is why we say x̄ is an <b>unbiased</b> estimator: it does not systematically err upward or downward.`) }),
          App.stat(tx('DE de las x̄ (observada)', 'SD of the x̄ (observed)'), isFinite(sdMeans) ? fy(sdMeans) : '—', { tag: tx('Precisión', 'Precision'), title: tx('Variabilidad entre muestras', 'Variability between samples'), body: tx('Cuánto cambian las medias de una muestra a otra. Compárala con el error estándar teórico.', 'How much the means change from one sample to another. Compare it with the theoretical standard error.') }),
          App.stat(tx('Error estándar σ/√n', 'Standard error σ/√n'), fy(se), { tag: tx('Fórmula', 'Formula'), title: tx('Error estándar teórico', 'Theoretical standard error'), body: tx(`σ / √n = ${fy(sigma)} / √${n} = <b>${fy(se)}</b>. Al aumentar n, el error estándar baja: las muestras grandes son más precisas.`, `σ / √n = ${fy(sigma)} / √${n} = <b>${fy(se)}</b>. As n increases, the standard error goes down: large samples are more precise.`) }));
      }
      function takeSample(k = 1) {
        for (let j = 0; j < k; j++) {
          sample = Array.from({ length: n }, () => pop[r.int(pop.length)]);
          means.push(Stats.mean(sample));
        }
        drawPop(); drawDist();
      }

      el.appendChild(App.dcard(1, tx('Saca muestras de la población', 'Draw samples from the population'),
        lead(tx(`La población (gris) son ${pop.length.toLocaleString(LOCALE)} ${T.pop.units} simulados. Cada vez que tomas una muestra, los puntos muestran los casos elegidos y la línea naranja su media x̄.`, `The population (gray) is ${pop.length.toLocaleString(LOCALE)} simulated ${T.pop.units}. Each time you draw a sample, the dots show the chosen cases and the orange line their mean x̄.`)),
        h('div', { class: 'controls' },
          slider({ label: tx('Tamaño de muestra n', 'Sample size n'), min: 5, max: 400, step: 5, value: n, onInput: (v) => { n = v; means = []; sample = []; drawPop(); drawDist(); } }),
          h('div', { class: 'btn-row' }, button(tx('Tomar 1 muestra', 'Draw 1 sample'), () => takeSample(1), 'primary'), button(tx('Tomar 100 muestras', 'Draw 100 samples'), () => takeSample(100)), button(tx('Reiniciar', 'Reset'), () => { means = []; sample = []; drawPop(); drawDist(); }, 'ghost'))),
        h('div', { class: 'f-caption' }, tx('Población', 'Population')), popBox,
        h('div', { class: 'f-caption' }, tx('Distribución de las medias muestrales', 'Distribution of the sample means')), distBox, info,
        callout('tip', tx('Prueba: toma 100 muestras con n = 10, luego reinicia y hazlo con n = 200. ¿Qué le pasa al ancho de la distribución de medias?', 'Try it: draw 100 samples with n = 10, then reset and do it with n = 200. What happens to the width of the distribution of means?'))));
      drawPop(); drawDist();

      el.appendChild(App.dcard(2, tx('Del error estándar al intervalo de confianza', 'From the standard error to the confidence interval'),
        lead(tx('Con una sola muestra podemos construir un rango de valores plausibles para μ:', 'With a single sample we can build a range of plausible values for μ:')),
        formula([
          { t: 'IC<sub>95%</sub>', title: tx('Intervalo de confianza al 95%', '95% confidence interval'), body: tx('Un rango que, si repitiéramos el muestreo muchas veces, contendría a la media poblacional μ en el 95% de las ocasiones.', 'A range that, if we repeated the sampling many times, would contain the population mean μ 95% of the time.') },
          ' = ',
          { t: 'x̄', title: tx('Media muestral', 'Sample mean'), body: tx('Nuestra mejor estimación puntual de μ.', 'Our best point estimate of μ.') },
          ' ± ',
          { t: tx('1,96', '1.96'), title: tx('Valor crítico z', 'Critical value z'), body: tx('En una normal, el 95% del área está entre −1,96 y +1,96 desviaciones estándar. Para 99% usaríamos 2,58.', 'In a normal distribution, 95% of the area lies between −1.96 and +1.96 standard deviations. For 99% we would use 2.58.') },
          ' · ',
          { t: '<span class="frac"><span>s</span><span>√n</span></span>', title: tx('Error estándar estimado', 'Estimated standard error'), body: tx('Como no conocemos σ, usamos la desviación estándar de la muestra (s). Dividir por √n refleja que más datos = más precisión.', 'Since we do not know σ, we use the sample standard deviation (s). Dividing by √n reflects that more data = more precision.') },
        ])));

      el.appendChild(exercise({
        question: tx(`Un equipo estima la media de ${Y.name} con una muestra de 100 ${T.pop.units}. Si quisieran <b>reducir el error estándar a la mitad</b>, ¿cuántos ${T.pop.units} necesitarían?`, `A team estimates the mean of ${Y.name} with a sample of 100 ${T.pop.units}. If they wanted to <b>cut the standard error in half</b>, how many ${T.pop.units} would they need?`),
        options: shuffle([
          { text: '400', correct: true, why: tx('El error estándar es σ/√n. Para dividirlo por 2 hay que multiplicar √n por 2, es decir, n por 4: 100 × 4 = 400.', 'The standard error is σ/√n. To divide it by 2 you must multiply √n by 2, that is, n by 4: 100 × 4 = 400.') },
          { text: '200', why: tx('Duplicar n sólo reduce el error estándar a σ/√200 ≈ 0,71 veces el original, no a la mitad.', 'Doubling n only reduces the standard error to σ/√200 ≈ 0.71 times the original, not to half.') },
          { text: '50', why: tx('Con menos casos el error estándar <i>aumenta</i>.', 'With fewer cases the standard error <i>increases</i>.') },
          { text: '10.000', why: tx('Eso lo reduciría a la décima parte (√100 = 10).', 'That would reduce it to one tenth (√100 = 10).') },
        ], 7),
      }));
    },
  });
})();
