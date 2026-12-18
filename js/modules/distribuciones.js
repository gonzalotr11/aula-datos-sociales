(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, callout } = App;
  const F = Stats.fmt;

  function histogram(vals, lo, hi, nb) {
    const w = (hi - lo) / nb, bins = Array.from({ length: nb }, (_, i) => ({ x0: lo + i * w, x1: lo + (i + 1) * w, n: 0 }));
    vals.forEach((v) => { const i = Math.min(nb - 1, Math.max(0, Math.floor((v - lo) / w))); bins[i].n++; });
    return bins;
  }
  App.histogram = histogram;

  register({
    id: 'distribuciones', num: 1, group: 'learn', title: tx('Distribuciones', 'Distributions'),
    subtitle: (T) => tx(`Una distribución describe <b>cómo se reparten los valores</b> de una variable. Aquí: <b>${T.y.name}</b> en ${T.pop.who}.`, `A distribution describes <b>how the values of a variable are spread out</b>. Here: <b>${T.y.name}</b> among ${T.pop.who}.`),
    render(el, T) {
      const Y = T.y, dec = Y.dec;
      const data = Themes.generate(T, 600).map((r) => r.y);
      const m = Stats.mean(data), sdv = Stats.sd(data);
      const fy = (v) => F(v, dec);

      // ----- 1. Histograma de los datos -----
      const lo = Math.max(Y.min ?? -Infinity, Y.mean - 3.5 * Y.sd), hi = Math.min(Y.max ?? Infinity, Y.mean + 3.5 * Y.sd);
      const bins = histogram(data, lo, hi, 24);
      const maxN = Math.max(...bins.map((b) => b.n));
      const c = chart({ x: [lo, hi], y: [0, maxN * 1.15], xLabel: `${Y.name} (${Y.unit})`, yLabel: tx(`n° de ${T.pop.units}`, `no. of ${T.pop.units}`) });
      bins.forEach((b) => {
        c.plot.appendChild(s('rect', {
          class: 'bar', x: c.X(b.x0) + 1, width: c.X(b.x1) - c.X(b.x0) - 2, y: c.Y(b.n), height: c.Y(0) - c.Y(b.n),
          tip: { tag: tx('Barra del histograma', 'Histogram bar'), title: tx(`Entre ${fy(b.x0)} y ${fy(b.x1)} ${Y.unit}`, `Between ${fy(b.x0)} and ${fy(b.x1)} ${Y.unit}`),
            body: tx(`<b>${b.n}</b> ${T.pop.units} de la muestra (${Stats.pctFmt(b.n / data.length)}) caen en este intervalo. La <b>altura</b> de cada barra es la frecuencia: cuántos casos hay en ese rango.`, `<b>${b.n}</b> ${T.pop.units} in the sample (${Stats.pctFmt(b.n / data.length)}) fall in this interval. The <b>height</b> of each bar is the frequency: how many cases are in that range.`) },
        }));
      });
      // curva normal teórica
      const scaleN = data.length * (bins[0].x1 - bins[0].x0);
      const pts = []; for (let i = 0; i <= 200; i++) { const x = lo + (hi - lo) * i / 200; pts.push([c.X(x), c.Y(Stats.normPdf(x, m, sdv) * scaleN)]); }
      c.plot.appendChild(s('path', { d: pathFrom(pts), class: 'curve', tip: { tag: tx('Curva', 'Curve'), title: tx('Curva normal ajustada', 'Fitted normal curve'), body: tx(`Es la distribución normal con la misma media (${fy(m)}) y desviación estándar (${fy(sdv)}) que los datos. Si las barras siguen la curva, la variable es <i>aproximadamente normal</i>.`, `It is the normal distribution with the same mean (${fy(m)}) and standard deviation (${fy(sdv)}) as the data. If the bars follow the curve, the variable is <i>approximately normal</i>.`) } }));
      // media y ±1 DE
      c.plot.appendChild(s('rect', { class: 'band', x: c.X(m - sdv), width: c.X(m + sdv) - c.X(m - sdv), y: c.m.t, height: c.Y(0) - c.m.t,
        tip: { tag: tx('Dispersión', 'Spread'), title: tx(`±1 desviación estándar: ${fy(m - sdv)}${tx(' a ', ' to ')}${fy(m + sdv)}`, `±1 standard deviation: ${fy(m - sdv)} to ${fy(m + sdv)}`), body: tx(`La <b>desviación estándar</b> (DE = ${fy(sdv)}) mide cuánto se alejan, en promedio, los valores de la media. En esta franja están ${Stats.pctFmt(data.filter((v) => Math.abs(v - m) <= sdv).length / data.length)} de los casos.`, `The <b>standard deviation</b> (SD = ${fy(sdv)}) measures how far, on average, the values lie from the mean. This band contains ${Stats.pctFmt(data.filter((v) => Math.abs(v - m) <= sdv).length / data.length)} of the cases.`) } }));
      c.plot.appendChild(s('line', { class: 'mean-line', x1: c.X(m), x2: c.X(m), y1: c.m.t, y2: c.Y(0),
        tip: { tag: tx('Tendencia central', 'Central tendency'), title: tx(`Media = ${fy(m)} ${Y.unit}`, `Mean = ${fy(m)} ${Y.unit}`), body: tx(`La <b>media</b> es el promedio: la suma de todos los valores dividida por el número de casos. Es el "centro de gravedad" de la distribución.`, `The <b>mean</b> is the average: the sum of all values divided by the number of cases. It is the "center of gravity" of the distribution.`) } }));
      const med = Stats.quantile(data, 0.5);
      el.appendChild(App.depth(1, card(tx(`¿Cómo se distribuye ${Y.short}?`, `How is ${Y.short} distributed?`),
        lead(tx(`Simulamos una muestra de <b>${data.length} ${T.pop.units}</b>. Pasa el mouse por las barras, la curva, la línea de la media y la franja sombreada.`, `We simulate a sample of <b>${data.length} ${T.pop.units}</b>. Hover over the bars, the curve, the mean line and the shaded band.`)),
        h('div', { class: 'stats-row' },
          App.stat(tx('Media', 'Mean'), fy(m), { tag: tx('Estadístico', 'Statistic'), title: tx('Media (x̄)', 'Mean (x̄)'), body: tx('Promedio aritmético. Sensible a valores extremos.', 'Arithmetic average. Sensitive to extreme values.') }),
          App.stat(tx('Mediana', 'Median'), fy(med), { tag: tx('Estadístico', 'Statistic'), title: tx('Mediana', 'Median'), body: tx(`El valor que deja al 50% de ${T.pop.units} por debajo y 50% por encima. Si se parece a la media, la distribución es bastante simétrica.`, `The value that leaves 50% of ${T.pop.units} below and 50% above. If it is close to the mean, the distribution is fairly symmetric.`) }),
          App.stat(tx('Desv. estándar', 'Std. deviation'), fy(sdv), { tag: tx('Estadístico', 'Statistic'), title: tx('Desviación estándar (s)', 'Standard deviation (s)'), body: tx(`Distancia típica de cada valor respecto de la media, en las mismas unidades (${Y.unit}).`, `Typical distance of each value from the mean, in the same units (${Y.unit}).`) }),
          App.stat(tx('Mín – Máx', 'Min – Max'), fy(Math.min(...data)) + ' – ' + fy(Math.max(...data)), { tag: tx('Estadístico', 'Statistic'), title: tx('Rango', 'Range'), body: tx('Los valores más bajo y más alto observados.', 'The lowest and highest observed values.') })),
        c.svg)));

      // ----- 2. Explorador de la normal -----
      let mu = Y.mean, sigma = Y.sd;
      const wrap = h('div');
      const readout = h('div', { class: 'readout' }, tx('Mueve el mouse sobre la curva para ver el valor z y el percentil.', 'Move the mouse over the curve to see the z value and the percentile.'));
      function draw() {
        wrap.innerHTML = '';
        const xlo = Y.mean - 4 * Y.sd, xhi = Y.mean + 4 * Y.sd;
        const peak = Stats.normPdf(0, 0, Y.sd * 0.5);
        const k = chart({ x: [xlo, xhi], y: [0, peak * 1.05], xLabel: `${Y.short} (${Y.unit})`, yLabel: 'densidad', yFmt: () => '', h: 300 });
        const curve = (a, b) => { const p = [[k.X(a), k.Y(0)]]; for (let i = 0; i <= 120; i++) { const x = a + (b - a) * i / 120; p.push([k.X(x), k.Y(Stats.normPdf(x, mu, sigma))]); } p.push([k.X(b), k.Y(0)]); return pathFrom(p) + 'Z'; };
        const regions = [
          [xlo, mu - 2 * sigma, 'r-tail', tx('Cola inferior (más de 2 DE bajo la media)', 'Lower tail (more than 2 SD below the mean)'), tx(`Sólo ~2,3% de ${T.pop.units} tendría ${Y.short} menor a ${fy(mu - 2 * sigma)}. Son casos <b>poco usuales</b>: lo que en una prueba estadística llamaríamos "extremo".`, `Only ~2.3% of ${T.pop.units} would have ${Y.short} below ${fy(mu - 2 * sigma)}. These are <b>unusual</b> cases: what a statistical test would call "extreme".`)],
          [mu - 2 * sigma, mu - sigma, 'r-2', tx('Entre −2 y −1 DE', 'Between −2 and −1 SD'), tx(`~13,6% de los casos: ${Y.short} entre ${fy(mu - 2 * sigma)} y ${fy(mu - sigma)}. Por debajo del promedio, pero no extraño.`, `~13.6% of cases: ${Y.short} between ${fy(mu - 2 * sigma)} and ${fy(mu - sigma)}. Below average, but not strange.`)],
          [mu - sigma, mu, 'r-1', tx('Entre −1 DE y la media', 'Between −1 SD and the mean'), tx(`~34,1% de los casos. Junto con el tramo de la derecha, <b>~68%</b> de ${T.pop.units} está a menos de 1 DE de la media (${fy(mu - sigma)}–${fy(mu + sigma)}).`, `~34.1% of cases. Together with the segment on the right, <b>~68%</b> of ${T.pop.units} are within 1 SD of the mean (${fy(mu - sigma)}–${fy(mu + sigma)}).`)],
          [mu, mu + sigma, 'r-1', tx('Entre la media y +1 DE', 'Between the mean and +1 SD'), tx(`~34,1% de los casos, entre ${fy(mu)} y ${fy(mu + sigma)}. La normal es <b>simétrica</b>: cada lado de la media es un espejo del otro.`, `~34.1% of cases, between ${fy(mu)} and ${fy(mu + sigma)}. The normal is <b>symmetric</b>: each side of the mean mirrors the other.`)],
          [mu + sigma, mu + 2 * sigma, 'r-2', tx('Entre +1 y +2 DE', 'Between +1 and +2 SD'), tx(`~13,6%: ${Y.short} entre ${fy(mu + sigma)} y ${fy(mu + 2 * sigma)}. Junto con los tramos centrales suman <b>~95%</b> (regla 68–95–99,7).`, `~13.6%: ${Y.short} between ${fy(mu + sigma)} and ${fy(mu + 2 * sigma)}. Together with the central segments they add up to <b>~95%</b> (68–95–99.7 rule).`)],
          [mu + 2 * sigma, xhi, 'r-tail', tx('Cola superior (más de 2 DE sobre la media)', 'Upper tail (more than 2 SD above the mean)'), tx(`~2,3% tendría ${Y.short} mayor a ${fy(mu + 2 * sigma)}. Las colas son las zonas que usan las pruebas de hipótesis para decidir si algo es "raro".`, `~2.3% would have ${Y.short} above ${fy(mu + 2 * sigma)}. The tails are the zones hypothesis tests use to decide whether something is "unusual".`)],
        ];
        regions.forEach(([a, b, cls, title, body]) => {
          const A = Math.max(a, xlo), B = Math.min(b, xhi);
          if (B > A) k.plot.appendChild(s('path', { d: curve(A, B), class: 'region ' + cls, tip: { tag: tx('Área bajo la curva', 'Area under the curve'), title, body } }));
        });
        const line = []; for (let i = 0; i <= 240; i++) { const x = xlo + (xhi - xlo) * i / 240; line.push([k.X(x), k.Y(Stats.normPdf(x, mu, sigma))]); }
        k.plot.appendChild(s('path', { d: pathFrom(line), class: 'curve strong' }));
        k.plot.appendChild(s('line', { class: 'mean-line', x1: k.X(mu), x2: k.X(mu), y1: k.Y(Stats.normPdf(mu, mu, sigma)), y2: k.Y(0), tip: { tag: tx('Parámetro', 'Parameter'), title: `μ = ${fy(mu)}`, body: tx('La media de la distribución: el centro y el punto más alto de la campana.', 'The mean of the distribution: the center and highest point of the bell.') } }));
        // guía vertical con el mouse
        const guide = s('line', { class: 'guide', y1: k.m.t, y2: k.Y(0), x1: -10, x2: -10, style: { display: 'none' } });
        k.plot.appendChild(guide);
        k.svg.addEventListener('mousemove', (e) => {
          const pt = k.svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
          const p = pt.matrixTransform(k.svg.getScreenCTM().inverse());
          const x = k.X.inv(p.x); if (x < xlo || x > xhi) return;
          guide.setAttribute('x1', p.x); guide.setAttribute('x2', p.x); guide.style.display = '';
          const z = (x - mu) / sigma, pct = Stats.normCdf(z);
          readout.innerHTML = tx(`${Y.short} = <b>${fy(x)}</b> &nbsp;→&nbsp; z = <b>${F(z, 2)}</b> &nbsp;→&nbsp; percentil <b>${F(pct * 100, 1)}</b>: el ${F(pct * 100, 1)}% de ${T.pop.units} tendría un valor menor.`, `${Y.short} = <b>${fy(x)}</b> &nbsp;→&nbsp; z = <b>${F(z, 2)}</b> &nbsp;→&nbsp; percentile <b>${F(pct * 100, 1)}</b>: ${F(pct * 100, 1)}% of ${T.pop.units} would have a lower value.`);
        });
        wrap.appendChild(k.svg);
      }
      draw();
      const pdfFormula = formula([
        { t: 'f(x)', title: tx('Densidad de probabilidad', 'Probability density'), body: tx('La altura de la curva en el punto x. No es una probabilidad en sí: las probabilidades son <b>áreas</b> bajo la curva.', 'The height of the curve at point x. It is not a probability itself: probabilities are <b>areas</b> under the curve.') },
        ' = ',
        { t: '<span class="frac"><span>1</span><span>σ√(2π)</span></span>', title: tx('Constante de normalización', 'Normalizing constant'), body: tx('Garantiza que el área total bajo la curva sea 1 (100%). Cuanto mayor σ, más baja y ancha la campana.', 'Ensures the total area under the curve is 1 (100%). The larger σ, the lower and wider the bell.') },
        { t: 'e', title: tx('Número e ≈ 2,718', 'Number e ≈ 2.718'), body: tx('Base del logaritmo natural. Hace que la curva decaiga suavemente hacia las colas.', 'Base of the natural logarithm. It makes the curve decay smoothly toward the tails.') },
        { t: '<sup>−½ ((x − μ)/σ)²</sup>', title: tx('Distancia estandarizada al cuadrado', 'Squared standardized distance'), body: tx(`(x − μ)/σ es el <b>puntaje z</b>: cuántas DE se aleja x de la media. Elevado al cuadrado y con signo negativo, hace que los valores lejanos sean cada vez menos probables, en ambas direcciones.`, `(x − μ)/σ is the <b>z-score</b>: how many SDs x lies from the mean. Squared and with a negative sign, it makes distant values less and less likely, in both directions.`) },
      ]);
      const zFormula = formula([
        { t: 'z', title: tx('Puntaje z (estandarizado)', 'z-score (standardized)'), body: tx(`Cuántas desviaciones estándar está un caso sobre (+) o bajo (−) la media. Permite comparar variables con distintas unidades.`, `How many standard deviations a case lies above (+) or below (−) the mean. It allows comparing variables with different units.`) },
        ' = ',
        { t: '<span class="frac"><span>x − μ</span><span>σ</span></span>', title: tx('Restar la media y dividir por la DE', 'Subtract the mean and divide by the SD'), body: tx(`Ejemplo: con μ = ${fy(Y.mean)} y σ = ${fy(Y.sd)}, un caso con ${fy(Y.mean + Y.sd * 1.5)} ${Y.unit} tiene z = (${fy(Y.mean + Y.sd * 1.5)} − ${fy(Y.mean)}) / ${fy(Y.sd)} = <b>1,5</b>.`, `Example: with μ = ${fy(Y.mean)} and σ = ${fy(Y.sd)}, a case with ${fy(Y.mean + Y.sd * 1.5)} ${Y.unit} has z = (${fy(Y.mean + Y.sd * 1.5)} − ${fy(Y.mean)}) / ${fy(Y.sd)} = <b>1.5</b>.`) },
      ]);
      const fmtv = (v) => F(v, dec);
      el.appendChild(App.depth(1, card(tx('La distribución normal', 'The normal distribution'),
        lead(tx('Muchas pruebas estadísticas se basan en la <b>distribución normal</b>. Cambia la media (μ) y la desviación estándar (σ), y pasa el mouse sobre cada zona sombreada.', 'Many statistical tests are based on the <b>normal distribution</b>. Change the mean (μ) and the standard deviation (σ), and hover over each shaded zone.')),
        h('div', { class: 'controls' },
          slider({ label: 'μ (media)', min: Y.mean - Y.sd, max: Y.mean + Y.sd, step: Y.sd / 20, value: mu, fmt: fmtv, onInput: (v) => { mu = v; draw(); } }),
          slider({ label: tx('σ (desv. estándar)', 'σ (std. deviation)'), min: Y.sd * 0.5, max: Y.sd * 1.6, step: Y.sd / 40, value: sigma, fmt: fmtv, onInput: (v) => { sigma = v; draw(); } })),
        wrap, readout)));
      el.appendChild(App.depth(2, card(tx('El puntaje z: estandarizar', 'The z-score: standardizing'),
        lead(tx('Para comparar un caso con la distribución (o variables con distintas unidades), lo expresamos en desviaciones estándar.', 'To compare a case with the distribution (or variables with different units), we express it in standard deviations.')),
        zFormula)));
      el.appendChild(App.depth(3, card(tx('La fórmula de la curva normal', 'The formula of the normal curve'),
        lead(tx('No necesitas memorizarla: el software la calcula. Pero cada pieza tiene sentido.', 'You do not need to memorize it: the software computes it. But each piece makes sense.')),
        pdfFormula)));

      // ----- Ejercicio -----
      const thr = Y.mean + 2 * Y.sd;
      el.appendChild(exercise({
        question: tx(`Supón que ${Y.name} en ${T.pop.who} sigue una distribución normal con media <b>${fy(Y.mean)}</b> y desviación estándar <b>${fy(Y.sd)}</b>. ¿Qué porcentaje aproximado de ${T.pop.units} tiene un valor <b>mayor a ${fy(thr)}</b>?`, `Suppose ${Y.name} among ${T.pop.who} follows a normal distribution with mean <b>${fy(Y.mean)}</b> and standard deviation <b>${fy(Y.sd)}</b>. Approximately what percentage of ${T.pop.units} have a value <b>above ${fy(thr)}</b>?`),
        hint: tx('Pista: calcula el puntaje z y recuerda la regla 68–95–99,7.', 'Hint: calculate the z-score and remember the 68–95–99.7 rule.'),
        options: shuffle([
          { text: tx('≈ 2,5%', '≈ 2.5%'), correct: true, why: tx(`z = (${fy(thr)} − ${fy(Y.mean)}) / ${fy(Y.sd)} = 2. Entre −2 y +2 está ~95%, así que en cada cola queda ~2,5%.`, `z = (${fy(thr)} − ${fy(Y.mean)}) / ${fy(Y.sd)} = 2. About 95% lies between −2 and +2, so each tail holds ~2.5%.`) },
          { text: '≈ 16%', why: tx('Eso correspondería a z = 1 (una sola desviación estándar sobre la media).', 'That would correspond to z = 1 (a single standard deviation above the mean).') },
          { text: '≈ 5%', why: tx('5% es lo que queda en <i>ambas</i> colas juntas; aquí se pregunta sólo por la cola superior.', '5% is what remains in <i>both</i> tails together; here the question is only about the upper tail.') },
          { text: '≈ 34%', why: tx('34% es el área entre la media y +1 DE, no la cola.', '34% is the area between the mean and +1 SD, not the tail.') },
        ], 11),
      }));
    },
  });
})();
