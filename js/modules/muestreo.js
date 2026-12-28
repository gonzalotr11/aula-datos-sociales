/* =========================================================
   1.3 Población y muestra (estructura común; fichas en js/fichas/muestreo.js)
   ========================================================= */
(function () {
  'use strict';
  const { h, s, chart, pathFrom, dcard, lead, slider, shuffle, register, button, callout, stat, seg, table, hook, steps, fichas, practice, drawHist, vline } = App;
  const F = Stats.fmt;

  // ---------- Para qué sirve ----------
  function hookCard(T) {
    const p = Stats.sum(T.cat1.probs.map((q, i) => q * T.cat2.pYes[i])), pb = 1.7 * p / (1.7 * p + 1 - p);
    let n = 100, mode = 'azar'; const host = h('div'), say = h('p', { class: 'hook-a' }), pc = (v, d = 0) => F(v * 100, d) + '%';
    const draw = () => {
      const r = Stats.rng(n * 7 + (mode === 'azar' ? 1 : 2)), q = mode === 'azar' ? p : pb, est = Array.from({ length: 60 }, () => Math.min(1, Math.max(0, r.normal(q, Math.sqrt(q * (1 - q) / n)))));
      const lo = Math.max(0, p - 0.2), hi = Math.min(1, p + 0.25), c = chart({ h: 190, m: { t: 26, r: 16, b: 44, l: 16 }, x: [lo, hi], y: [0, 14], yTicks: [], xFmt: (v) => pc(v), xLabel: tx('porcentaje estimado por cada encuesta', 'percentage estimated by each survey') });
      const nb = 72, stack = {};
      est.sort((a, b) => a - b).forEach((v) => { const k = Math.round((v - lo) / (hi - lo) * nb), i = stack[k] = (stack[k] || 0) + 1; if (k < 0 || k > nb) return;
        c.plot.appendChild(s('circle', { class: 'dot ' + (mode === 'azar' ? 'g0' : 'g1'), cx: c.X(lo + k / nb * (hi - lo)), cy: Math.max(c.m.t + 5, c.Y(0) - 6 - (i - 1) * (n > 5000 ? 4 : 8.5)), r: 4.2, tip: { tag: tx('Una encuesta', 'One survey'), title: pc(v, 1), body: tx(`Resultado de una encuesta a ${F(n, 0)} personas.`, `Result of a survey of ${F(n, 0)} people.`) } })); });
      vline(c, p, 'mean-line', tx(`valor real: ${pc(p)}`, `true value: ${pc(p)}`));
      host.innerHTML = ''; host.appendChild(c.svg);
      const me = 1.96 * Math.sqrt(p * (1 - p) / n);
      say.innerHTML = mode === 'azar'
        ? tx(`Con <b>${F(n, 0)}</b> casos al azar, 95 de cada 100 encuestas quedan a menos de <b>${F(me * 100, 1)} puntos</b> del valor real. Ninguna es perfecta, pero sabemos cuánto pueden equivocarse.`, `With <b>${F(n, 0)}</b> random cases, 95 out of 100 surveys land within <b>${F(me * 100, 1)} points</b> of the true value. None is perfect, but we know how wrong they can be.`)
        : tx(`Aquí responde quien quiere, y quienes cumplen la condición responden más. Las encuestas apuntan a <b>${pc(pb)}</b>, no a ${pc(p)}. ${n >= 1500 ? '<b>Aumentar la muestra no ayuda:</b> sólo hace que todas coincidan en la respuesta equivocada.' : 'Aumenta la muestra y mira si se corrige.'}`, `Here whoever wants to responds, and those who meet the condition respond more. The surveys point to <b>${pc(pb)}</b>, not ${pc(p)}. ${n >= 1500 ? '<b>Increasing the sample does not help:</b> it only makes them all agree on the wrong answer.' : 'Increase the sample and see whether it corrects itself.'}`);
    };
    draw();
    return hook({
      question: tx('¿Cómo pueden 1.500 personas representar a millones?', 'How can 1,500 people represent millions?'),
      lead: tx(`Queremos saber qué porcentaje de ${T.pop.who} cumple con "<b>${T.cat2.event}</b>". Cada punto es una encuesta distinta. Cambia cuántas personas responden y cómo se las elige.`, `We want to know what percentage of ${T.pop.who} meet "<b>${T.cat2.event}</b>". Each dot is a different survey. Change how many people respond and how they are chosen.`),
      visual: h('div', null, h('div', { class: 'hook-segs' }, seg([['azar', tx('Elegidas al azar', 'Chosen at random')], ['vol', tx('Responde quien quiere', 'Whoever wants to responds')]], 'azar', (k) => { mode = k; draw(); }), seg([100, 400, 1500, 10000].map((k) => [k, 'n = ' + F(k, 0)]), n, (k) => { n = k; draw(); })), host, say),
      others: [tx('¿Cuánto confiar en el resultado de una encuesta?', 'How much should I trust a survey result?'), tx('¿Cuántas personas necesito encuestar?', 'How many people do I need to survey?'), tx('¿Por qué dos encuestas serias dan resultados algo distintos?', 'Why do two serious surveys give slightly different results?')],
    });
  }

  // ---------- Simulador ----------
  function simCard(T) {
      const Y = T.y, fy = (v) => F(v, Math.max(1, Y.dec));
      const pop = Themes.generate(T, 4000, Stats.hashStr(T.id + 'pop')).map((r) => r.y);
      const mu = Stats.mean(pop), sigma = Stats.sd(pop);
      const lo = Y.mean - 3.5 * Y.sd, hi = Y.mean + 3.5 * Y.sd;
      const r = Stats.rng(Date.now() % 100000);
      let n = 30, sample = [], means = [];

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
          tip: { tag: tx('Distribución muestral', 'Sampling distribution'), title: tx(`${b.n} muestras`, `${b.n} samples`), body: tx(`${b.n} de las ${means.length} muestras tuvieron una media entre ${fy(b.x0)} y ${fy(b.x1)}.`, `${b.n} of the ${means.length} samples had a mean between ${fy(b.x0)} and ${fy(b.x1)}.`) } })));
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

      const card = (App.dcard(1, tx('Saca muestras de la población', 'Draw samples from the population'),
        lead(tx(`La población (gris) son ${pop.length.toLocaleString(LOCALE)} ${T.pop.units} simulados. Cada vez que tomas una muestra, los puntos muestran los casos elegidos y la línea naranja su media x̄.`, `The population (gray) is ${pop.length.toLocaleString(LOCALE)} simulated ${T.pop.units}. Each time you draw a sample, the dots show the chosen cases and the orange line their mean x̄.`)),
        h('div', { class: 'controls' },
          slider({ label: tx('Tamaño de muestra n', 'Sample size n'), min: 5, max: 400, step: 5, value: n, onInput: (v) => { n = v; means = []; sample = []; drawPop(); drawDist(); } }),
          h('div', { class: 'btn-row' }, button(tx('Tomar 1 muestra', 'Draw 1 sample'), () => takeSample(1), 'primary'), button(tx('Tomar 100 muestras', 'Draw 100 samples'), () => takeSample(100)), button(tx('Reiniciar', 'Reset'), () => { means = []; sample = []; drawPop(); drawDist(); }, 'ghost'))),
        h('div', { class: 'f-caption' }, tx('Población', 'Population')), popBox,
        h('div', { class: 'f-caption' }, tx('Distribución de las medias muestrales', 'Distribution of the sample means')), distBox, info,
        callout('tip', tx('Prueba: toma 100 muestras con n = 10, luego reinicia y hazlo con n = 200. ¿Qué le pasa al ancho de la distribución de medias?', 'Try it: draw 100 samples with n = 10, then reset and do it with n = 200. What happens to the width of the distribution of means?'))));
      drawPop(); drawDist();

      return card;
  }

  function conceptCard(T) {
      const grid = (h('div', { class: 'concept-grid' },
        h('div', { class: 'concept', tip: { tag: tx('Concepto', 'Concept'), title: tx('Población', 'Population'), body: tx(`Todo el conjunto que queremos estudiar: aquí, ${T.pop.who} (~${T.pop.N.toLocaleString(LOCALE)} ${T.pop.units}). Sus características se llaman <b>parámetros</b> y usan letras griegas: μ (media), σ (desv. estándar), π (proporción).`, `The whole set we want to study: here, ${T.pop.who} (~${T.pop.N.toLocaleString(LOCALE)} ${T.pop.units}). Its characteristics are called <b>parameters</b> and use Greek letters: μ (mean), σ (std. deviation), π (proportion).`) } },
          h('strong', null, tx('Población', 'Population')), h('span', null, tx(`Todos los casos: ${T.pop.who}`, `All cases: ${T.pop.who}`)), h('em', null, tx('parámetros: μ, σ', 'parameters: μ, σ'))),
        h('div', { class: 'concept', tip: { tag: tx('Concepto', 'Concept'), title: tx('Muestra', 'Sample'), body: tx('Un subconjunto de la población que sí observamos. Si es <b>aleatoria</b>, cada caso tiene la misma probabilidad de ser elegido, y la muestra se parece a la población. Sus características se llaman <b>estadísticos</b>: x̄, s, p̂.', 'A subset of the population that we do observe. If it is <b>random</b>, each case has the same probability of being chosen, and the sample resembles the population. Its characteristics are called <b>statistics</b>: x̄, s, p̂.') } },
          h('strong', null, tx('Muestra', 'Sample')), h('span', null, tx(`n ${T.pop.units} elegidos al azar`, `n ${T.pop.units} chosen at random`)), h('em', null, tx('estadísticos: x̄, s', 'statistics: x̄, s'))),
        h('div', { class: 'concept', tip: { tag: tx('Concepto', 'Concept'), title: tx('Distribución muestral', 'Sampling distribution'), body: tx('Si repitiéramos el muestreo muchas veces, cada muestra daría una media distinta. La distribución de esas medias es la <b>distribución muestral</b>. Su desviación estándar es el <b>error estándar</b>.', 'If we repeated the sampling many times, each sample would give a different mean. The distribution of those means is the <b>sampling distribution</b>. Its standard deviation is the <b>standard error</b>.') } },
          h('strong', null, tx('Distribución muestral', 'Sampling distribution')), h('span', null, tx('Las medias de muchas muestras', 'The means of many samples')), h('em', null, tx('error estándar: σ/√n', 'standard error: σ/√n')))));

      return dcard(1, tx('Lo que queremos saber y lo que podemos medir', 'What we want to know and what we can measure'),
        lead(tx('Toda la inferencia se apoya en distinguir tres cosas. Pasa el mouse por cada una.', 'All inference rests on telling three things apart. Hover over each one.')), grid,
        table([tx('Medida', 'Measure'), tx('En la población (parámetro)', 'In the population (parameter)'), tx('En la muestra (estadístico)', 'In the sample (statistic)')], [
          [tx('Media', 'Mean'), 'μ', 'x̄'], [tx('Desviación estándar', 'Standard deviation'), 'σ', 's'], [tx('Proporción', 'Proportion'), 'π', 'p̂']]),
        callout('tip', tx('<b>Para recordarlo:</b> el <b>p</b>arámetro es de la <b>p</b>oblación: es fijo, pero no lo conocemos. El estadístico viene de la muestra: lo conocemos, pero cambia de una muestra a otra.', '<b>To remember it:</b> the <b>p</b>arameter belongs to the <b>p</b>opulation: it is fixed, but unknown. The <b>s</b>tatistic comes from the <b>s</b>ample: it is known, but changes from one sample to another.')));
  }

  // ---------- Error estándar según n ----------
  function seCard(T) {
    const Y = T.y, f = (v) => F(v, Y.dec + 1), sd = Y.sd; let n = 100; const host = h('div'), say = h('p', { class: 'readout big' });
    const draw = () => {
      const hiN = 2000, se = (k) => sd / Math.sqrt(k), c = chart({ x: [0, hiN], y: [0, se(20)], h: 260, xLabel: tx('tamaño de la muestra (n)', 'sample size (n)'), yLabel: tx(`error estándar (${Y.unit})`, `standard error (${Y.unit})`), yFmt: f });
      c.plot.appendChild(s('path', { class: 'curve strong', d: pathFrom(Array.from({ length: 200 }, (_, i) => { const k = 20 + (hiN - 20) * (i / 199) ** 2; return [c.X(k), c.Y(se(k))]; })) }));
      [[n, 'g0'], [4 * n, 'g1']].forEach(([k, g]) => c.plot.append(s('line', { class: 'curve', x1: c.X(k), x2: c.X(k), y1: c.Y(0), y2: c.Y(se(k)) }), s('circle', { class: 'dot ' + g, cx: c.X(k), cy: c.Y(se(k)), r: 7 }), s('text', { class: 'vl-label', x: c.X(k) + 9, y: c.Y(se(k)) - 9, 'text-anchor': k > 1700 ? 'end' : 'start' }, `n = ${F(k, 0)}: ${f(se(k))}`)));
      host.innerHTML = ''; host.appendChild(c.svg);
      say.innerHTML = tx(`Pasar de <b>${F(n, 0)}</b> a <b>${F(4 * n, 0)}</b> casos (4 veces más) baja el error estándar de ${f(se(n))} a ${f(se(4 * n))}: exactamente <b>la mitad</b>.`, `Going from <b>${F(n, 0)}</b> to <b>${F(4 * n, 0)}</b> cases (4 times more) lowers the standard error from ${f(se(n))} to ${f(se(4 * n))}: exactly <b>half</b>.`);
    };
    draw();
    return dcard(1, tx('El error estándar: cuánto puede fallar la estimación', 'The standard error: how far off the estimate can be'),
      lead(tx('El error estándar es la distancia típica entre la media de una muestra y la media real. Baja al sumar casos, pero cada vez más lento.', 'The standard error is the typical distance between a sample mean and the true mean. It falls as cases are added, but more and more slowly.')),
      h('div', { class: 'controls' }, slider({ label: tx('Tamaño de muestra n', 'Sample size n'), min: 25, max: 500, step: 5, value: n, onInput: (v) => { n = v; draw(); } })), host, say,
      callout('note', tx('<b>Por eso muchas encuestas se quedan entre 1.000 y 2.000 casos:</b> desde ahí, ganar precisión sale muy caro.', '<b>That is why many surveys stay between 1,000 and 2,000 cases:</b> from there on, gaining precision becomes very expensive.')));
  }

  // ---------- DE o EE ----------
  function sdseCard(T) {
    const Y = T.y, f = (v) => F(v, Math.max(1, Y.dec)); let n = 50; const host = h('div'), out = h('div');
    const all = Themes.generate(T, 1000, Stats.hashStr(T.id + 'dese')).map((r) => r.y);
    const draw = () => {
      const v = all.slice(0, n), m = Stats.mean(v), d = Stats.sd(v), se = d / Math.sqrt(n), lo = Y.mean - 3.3 * Y.sd, hi = Y.mean + 3.3 * Y.sd, bins = App.histogram(v, lo, hi, 34), mx = Math.max(...bins.map((b) => b.n));
      const c = chart({ x: [lo, hi], y: [0, mx * 1.45], h: 250, yTicks: [], m: { t: 12, r: 16, b: 44, l: 16 }, xLabel: `${Y.name} (${Y.unit})` });
      drawHist(c, bins);
      const band = (w, yy, cls, lbl) => c.plot.append(s('rect', { class: 'rng ' + cls, x: c.X(m - w), width: Math.max(3, c.X(m + w) - c.X(m - w)), y: yy, height: 13, rx: 4 }), s('text', { class: 'vl-label', x: c.X(m + w) + 8, y: yy + 11 }, lbl));
      band(d, 16, 'g0', tx('± 1 desviación estándar', '± 1 standard deviation')); band(se, 38, 'g1', tx('± 1 error estándar', '± 1 standard error'));
      host.innerHTML = ''; host.appendChild(c.svg); out.innerHTML = '';
      out.appendChild(table(['', tx('Desviación estándar', 'Standard deviation'), tx('Error estándar', 'Standard error')], [
        [tx('Con n = ', 'With n = ') + F(n, 0), `<b>${f(d)}</b>`, `<b>${F(se, Math.max(1, Y.dec) + 1)}</b>`],
        [tx('Responde', 'Answers'), tx('¿Cuánto difieren los casos entre sí?', 'How much do cases differ from each other?'), tx('¿Cuán precisa es mi media?', 'How precise is my mean?')],
        [tx('Si aumenta n', 'If n increases'), tx('Se mantiene parecida', 'Stays about the same'), tx('Se achica', 'Shrinks')],
        [tx('Se usa para', 'Used to'), tx('Describir a las personas', 'Describe people'), tx('Construir intervalos y pruebas', 'Build intervals and tests')]]));
    };
    draw();
    return dcard(1, tx('¿Desviación estándar o error estándar?', 'Standard deviation or standard error?'),
      lead(tx('Es una de las confusiones más comunes. Aumenta la muestra y mira cuál de las dos barras se achica.', 'It is one of the most common confusions. Increase the sample and see which of the two bars shrinks.')),
      h('div', { class: 'controls' }, slider({ label: tx('Tamaño de muestra n', 'Sample size n'), min: 10, max: 1000, step: 10, value: n, onInput: (v) => { n = v; draw(); } })), host, out);
  }

  // ---------- Probabilística o no ----------
  function typeCard(T) {
    return dcard(1, tx('Cómo se eligen los casos: al azar o no', 'How cases are chosen: at random or not'),
      lead(tx('El margen de error sólo tiene sentido si los casos se eligieron por sorteo. Es la diferencia más importante entre dos muestras, más que su tamaño.', 'The margin of error only makes sense if the cases were chosen by a random draw. It is the most important difference between two samples, more than their size.')),
      table(['', tx('Probabilística', 'Probability sample'), tx('No probabilística', 'Non-probability sample')], [
        [tx('Cómo se elige', 'How it is chosen'), tx('Por sorteo: cada persona tiene una probabilidad conocida, mayor que cero', 'By random draw: each person has a known probability greater than zero'), tx('Por facilidad, por cuotas, por contactos o por voluntad propia', 'By convenience, quotas, contacts or self-selection')],
        [tx('Ejemplo', 'Example'), tx('Sortear hogares de un listado completo', 'Drawing households from a complete list'), tx('Compartir un formulario en redes sociales', 'Sharing a form on social media')],
        [tx('¿Permite generalizar?', 'Can you generalize?'), tx('Sí, con un margen de error calculable', 'Yes, with a margin of error you can calculate'), tx('No directamente: exige supuestos adicionales', 'Not directly: it requires additional assumptions')],
        [tx('Cuándo conviene', 'When it is suitable'), tx('Para estimar cuántos, cuánto o qué porcentaje', 'To estimate how many, how much or what percentage'), tx('Para explorar, probar un cuestionario o llegar a grupos difíciles de ubicar', 'To explore, pilot a questionnaire or reach hard-to-find groups')]]),
      callout('warn', tx('<b>"Al azar" no es "a cualquiera".</b> Encuestar a quien pasa por la calle parece azaroso, pero deja fuera a quienes no pasan por ahí a esa hora.', '<b>"At random" does not mean "anyone at all".</b> Surveying whoever walks by looks random, but it leaves out those who are not there at that time.')));
  }

  // ---------- Paso a paso ----------
  function stepsCard(T) {
    return steps({ lead: tx('Dos cálculos que aparecen en casi todos los informes de encuestas.', 'Two calculations that appear in almost every survey report.'), tabs: [
      { label: tx('Error de una media', 'Error of a mean'), intro: tx(`Una muestra aleatoria de <b>100</b> ${T.pop.units} durmió en promedio <b>7 horas</b>, con una desviación estándar de <b>2 horas</b>. ¿Qué tan precisa es esa media?`, `A random sample of <b>100</b> ${T.pop.units} slept <b>7 hours</b> on average, with a standard deviation of <b>2 hours</b>. How precise is that mean?`), steps: [
        { t: tx('Saca la raíz cuadrada del tamaño de la muestra.', 'Take the square root of the sample size.'), r: '√100 = <b>10</b>' },
        { t: tx('Divide la desviación estándar por ese número: es el <b>error estándar</b>.', 'Divide the standard deviation by that number: it is the <b>standard error</b>.'), r: tx('2 / 10 = <b>0,2 horas</b>', '2 / 10 = <b>0.2 hours</b>') },
        { t: tx('Multiplica por 1,96: es el <b>margen de error</b> al 95%.', 'Multiply by 1.96: it is the 95% <b>margin of error</b>.'), r: tx('1,96 × 0,2 = <b>0,39 horas</b> (unos 23 minutos)', '1.96 × 0.2 = <b>0.39 hours</b> (about 23 minutes)') },
        { t: tx('Suma y resta el margen a la media.', 'Add the margin to the mean and subtract it.'), r: tx('Entre 6,61 y 7,39 horas. Se escribe: <b>7 horas (IC 95%: 6,6–7,4)</b>', 'Between 6.61 and 7.39 hours. Written as: <b>7 hours (95% CI: 6.6–7.4)</b>') }] },
      { label: tx('Error de un porcentaje', 'Error of a percentage'), intro: tx('Una encuesta aleatoria a <b>1.000</b> personas encuentra que el <b>50%</b> apoya una medida. ¿De dónde sale el famoso "±3 puntos"?', 'A random survey of <b>1,000</b> people finds that <b>50%</b> support a measure. Where does the famous "±3 points" come from?'), steps: [
        { t: tx('Multiplica la proporción por lo que le falta para llegar a 1.', 'Multiply the proportion by what is left to reach 1.'), r: tx('0,5 × 0,5 = <b>0,25</b>', '0.5 × 0.5 = <b>0.25</b>') },
        { t: tx('Divide por el tamaño de la muestra.', 'Divide by the sample size.'), r: tx('0,25 / 1.000 = <b>0,00025</b>', '0.25 / 1,000 = <b>0.00025</b>') },
        { t: tx('Saca la raíz cuadrada: es el error estándar.', 'Take the square root: it is the standard error.'), r: tx('√0,00025 = <b>0,0158</b>, es decir, 1,58 puntos porcentuales', '√0.00025 = <b>0.0158</b>, that is, 1.58 percentage points') },
        { t: tx('Multiplica por 1,96.', 'Multiply by 1.96.'), r: tx('1,96 × 1,58 = <b>±3,1 puntos</b>. El apoyo real estaría entre 46,9% y 53,1%.', '1.96 × 1.58 = <b>±3.1 points</b>. True support would be between 46.9% and 53.1%.') }] }] });
  }

  // ---------- Practica ----------
  function practiceCard(T) {
    const Y = T.y;
    return practice([
      { type: 'opt', title: tx('Reducir el error', 'Reduce the error'),
        question: tx(`Un equipo estima la media de ${Y.name} con una muestra de 100 ${T.pop.units}. Si quisieran <b>reducir el error estándar a la mitad</b>, ¿cuántos ${T.pop.units} necesitarían?`, `A team estimates the mean of ${Y.name} with a sample of 100 ${T.pop.units}. If they wanted to <b>cut the standard error in half</b>, how many ${T.pop.units} would they need?`),
        options: shuffle([
          { text: '400', correct: true, why: tx('El error estándar es σ/√n. Para dividirlo por 2 hay que multiplicar √n por 2, es decir, n por 4: 100 × 4 = 400.', 'The standard error is σ/√n. To divide it by 2 you must multiply √n by 2, that is, n by 4: 100 × 4 = 400.') },
          { text: '200', why: tx('Duplicar n sólo reduce el error estándar a σ/√200 ≈ 0,71 veces el original, no a la mitad.', 'Doubling n only reduces the standard error to σ/√200 ≈ 0.71 times the original, not to half.') },
          { text: '50', why: tx('Con menos casos el error estándar <i>aumenta</i>.', 'With fewer cases the standard error <i>increases</i>.') },
          { text: tx('10.000', '10,000'), why: tx('Eso lo reduciría a la décima parte (√100 = 10).', 'That would reduce it to one tenth (√100 = 10).') },
        ], 7),
      },
      { type: 'num', title: tx('Calcular un error estándar', 'Calculate a standard error'), question: tx('Una muestra de <b>144</b> personas tiene una desviación estándar de <b>36</b> minutos. ¿Cuál es el error estándar de la media?', 'A sample of <b>144</b> people has a standard deviation of <b>36</b> minutes. What is the standard error of the mean?'), answer: 3, unit: tx('minutos', 'minutes'),
        hint: tx('Divide la desviación estándar por la raíz cuadrada de 144.', 'Divide the standard deviation by the square root of 144.'), why: tx('36 / √144 = 36 / 12 = 3 minutos.', '36 / √144 = 36 / 12 = 3 minutes.'), wrong: [[0.25, tx('Dividiste por 144. Hay que dividir por su raíz cuadrada: 12.', 'You divided by 144. You need to divide by its square root: 12.')], [12, tx('12 es la raíz de 144. Falta dividir 36 por ese número.', '12 is the root of 144. You still need to divide 36 by that number.')]] },
      { type: 'opt', title: tx('Elegir la mejor muestra', 'Choose the best sample'), question: tx(`¿Cuál describe mejor a ${T.pop.who}?`, `Which one best describes ${T.pop.who}?`), options: shuffle([
        { text: tx('800 personas sorteadas de un listado completo, con buena tasa de respuesta.', '800 people drawn at random from a complete list, with a good response rate.'), correct: true, why: tx('El sorteo da a todas una probabilidad conocida de ser elegidas. Con 800 casos, el margen de error es cercano a ±3,5 puntos.', 'The draw gives everyone a known probability of being chosen. With 800 cases, the margin of error is about ±3.5 points.') },
        { text: tx('50.000 respuestas a una encuesta abierta en redes sociales.', '50,000 responses to an open survey on social media.'), why: tx('Hay autoselección: responden quienes la ven y se interesan. El tamaño no lo corrige.', 'There is self-selection: those who see it and care respond. Size does not correct this.') },
        { text: tx('3.000 personas encuestadas a la salida de un centro comercial.', '3,000 people surveyed outside a shopping mall.'), why: tx('Es una muestra por conveniencia: deja fuera a quienes no van a ese lugar.', 'It is a convenience sample: it leaves out those who do not go there.') }], 4) },
      { type: 'opt', title: tx('Detectar el error', 'Spot the error'), question: tx(`Un informe basado en 2.500 casos dice: "El error estándar de ${Y.short} es muy pequeño, así que casi todas las personas tienen valores parecidos". ¿Qué falla?`, `A report based on 2,500 cases says: "The standard error of ${Y.short} is very small, so almost everyone has similar values". What is wrong?`), options: shuffle([
        { text: tx('Confunde error estándar con desviación estándar: la media es precisa, pero las personas pueden diferir mucho.', 'It confuses the standard error with the standard deviation: the mean is precise, but people may differ a lot.'), correct: true, why: tx('El error estándar es pequeño porque n es grande. Para saber cuánto se parecen las personas hay que mirar la desviación estándar.', 'The standard error is small because n is large. To know how alike people are, look at the standard deviation.') },
        { text: tx('Nada: un error estándar pequeño significa poca variación entre personas.', 'Nothing: a small standard error means little variation between people.'), why: tx('Esa sería la desviación estándar. El error estándar mide la variación entre <i>medias de muestras</i>.', 'That would be the standard deviation. The standard error measures variation between <i>sample means</i>.') },
        { text: tx('Con 2.500 casos el error estándar debería ser grande.', 'With 2,500 cases the standard error should be large.'), why: tx('Es al revés: con más casos, el error estándar baja.', 'It is the other way round: with more cases, the standard error goes down.') }], 6) },
      { type: 'opt', title: tx('Interpretar un margen de error', 'Interpret a margin of error'), question: tx('Una encuesta aleatoria informa 52% de apoyo, con un margen de error de ±3 puntos al 95%. ¿Qué se puede afirmar?', 'A random survey reports 52% support, with a margin of error of ±3 points at 95%. What can be claimed?'), options: shuffle([
        { text: tx('El apoyo real es compatible con valores entre 49% y 55%, así que no está claro que sea mayoría.', 'True support is compatible with values between 49% and 55%, so it is not clear that it is a majority.'), correct: true, why: tx('El intervalo incluye valores bajo 50%. Con estos datos no se puede descartar que el apoyo sea minoritario.', 'The interval includes values below 50%. With these data, minority support cannot be ruled out.') },
        { text: tx('La mayoría apoya la medida, porque 52% es más que 50%.', 'A majority supports the measure, because 52% is more than 50%.'), why: tx('Eso es cierto en la muestra. En la población, el valor podría ser menor que 50%.', 'That is true in the sample. In the population, the value could be below 50%.') },
        { text: tx('El 95% de las personas opina entre 49% y 55%.', '95% of people have an opinion between 49% and 55%.'), why: tx('El 95% se refiere a la confianza en el método, no a las personas.', 'The 95% refers to confidence in the method, not to people.') }], 11) },
    ]);
  }

  register({
    id: 'muestreo', num: 3, group: 'learn', title: tx('Población y muestra', 'Population and sample'),
    subtitle: (T) => tx(`Casi nunca podemos medir a <b>todos</b> los ${T.pop.units}. Tomamos una <b>muestra</b> y la usamos para estimar lo que pasa en la <b>población</b>.`, `We can almost never measure <b>all</b> ${T.pop.units}. We take a <b>sample</b> and use it to estimate what happens in the <b>population</b>.`),
    hook: hookCard,
    render(el, T) {
      el.append(conceptCard(T), simCard(T), seCard(T), sdseCard(T), typeCard(T), stepsCard(T), fichas(Fichas.muestreo(T)), practiceCard(T));
    },
  });
})();
