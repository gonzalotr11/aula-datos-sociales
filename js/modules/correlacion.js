(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout, depth, button } = App;
  const F = Stats.fmt;

  function corrTest(r, n) { const t = r * Math.sqrt((n - 2) / (1 - r * r)); return { t, p: 2 * (1 - Stats.tCdf(Math.abs(t), n - 2)) }; }

  register({
    id: 'correlacion',
    subtitle: (T) => tx(`La correlación de Pearson (r) mide qué tan fuerte y en qué dirección se relacionan <b>linealmente</b> dos variables numéricas. Aquí: <b>${T.xs[0].name}</b> y <b>${T.y.name}</b>.`, `Pearson's correlation (r) measures how strongly and in which direction two numeric variables are <b>linearly</b> related. Here: <b>${T.xs[0].name}</b> and <b>${T.y.name}</b>.`),
    render(el, T) {
      const Y = T.y, X = T.xs[0];
      const MAXN = 400, r = Stats.rng(Stats.hashStr(T.id + 'cor'));
      const Z1 = Array.from({ length: MAXN }, () => r.normal()), Z2 = Array.from({ length: MAXN }, () => r.normal());
      let rho = 0.45 * Math.sign(X.beta), n = 120, outlier = false;

      const box = h('div'), stats = h('div', { class: 'stats-row' });
      function make(rh, nn) {
        const xs = [], ys = [];
        for (let i = 0; i < nn; i++) { xs.push(X.mean + X.sd * Z1[i]); ys.push(Y.mean + Y.sd * (rh * Z1[i] + Math.sqrt(1 - rh * rh) * Z2[i])); }
        return [xs, ys];
      }
      function draw() {
        box.innerHTML = '';
        const [xs, ys] = make(rho, n);
        if (outlier) { xs.push(X.mean + 3.2 * X.sd); ys.push(Y.mean - 3.2 * Y.sd * Math.sign(rho || 1)); }
        const mx = Stats.mean(xs), my = Stats.mean(ys), rr = Stats.corr(xs, ys), test = corrTest(rr, xs.length);
        const xl = X.mean - 3.6 * X.sd, xh = X.mean + 3.6 * X.sd, yl = Y.mean - 3.6 * Y.sd, yh = Y.mean + 3.6 * Y.sd;
        const c = chart({ x: [xl, xh], y: [yl, yh], h: 380, xLabel: `${X.name} (${X.unit})`, yLabel: `${Y.short} (${Y.unit})` });
        const quad = (x0, x1, y0, y1, cls, title, body) => c.plot.appendChild(s('rect', { class: 'quad ' + cls, x: c.X(x0), width: c.X(x1) - c.X(x0), y: c.Y(y1), height: c.Y(y0) - c.Y(y1), tip: { tag: tx('Cuadrante', 'Quadrant'), title, body } }));
        const pos = tx('Aquí ambas variables se desvían de su media <b>en la misma dirección</b>: el producto (x − x̄)(y − ȳ) es <b>positivo</b> y empuja r hacia +1.', 'Here both variables deviate from their mean <b>in the same direction</b>: the product (x − x̄)(y − ȳ) is <b>positive</b> and pushes r toward +1.');
        const neg = tx('Aquí las variables se desvían <b>en direcciones opuestas</b>: el producto (x − x̄)(y − ȳ) es <b>negativo</b> y empuja r hacia −1.', 'Here the variables deviate <b>in opposite directions</b>: the product (x − x̄)(y − ȳ) is <b>negative</b> and pushes r toward −1.');
        quad(mx, xh, my, yh, 'q-pos', tx(`Sobre el promedio en ${X.short} y en ${Y.short}`, `Above average in ${X.short} and in ${Y.short}`), pos);
        quad(xl, mx, yl, my, 'q-pos', tx(`Bajo el promedio en ${X.short} y en ${Y.short}`, `Below average in ${X.short} and in ${Y.short}`), pos);
        quad(xl, mx, my, yh, 'q-neg', tx(`Bajo el promedio en ${X.short}, sobre el promedio en ${Y.short}`, `Below average in ${X.short}, above average in ${Y.short}`), neg);
        quad(mx, xh, yl, my, 'q-neg', tx(`Sobre el promedio en ${X.short}, bajo el promedio en ${Y.short}`, `Above average in ${X.short}, below average in ${Y.short}`), neg);
        c.plot.appendChild(s('line', { class: 'mean-line thin', x1: c.X(mx), x2: c.X(mx), y1: c.Y(yl), y2: c.Y(yh), tip: { tag: tx('Media', 'Mean'), title: `x̄ = ${F(mx, 1)}`, body: tx(`Promedio de ${X.short}. Divide el gráfico en izquierda/derecha.`, `Average of ${X.short}. Splits the chart into left/right.`) } }));
        c.plot.appendChild(s('line', { class: 'mean-line thin', x1: c.X(xl), x2: c.X(xh), y1: c.Y(my), y2: c.Y(my), tip: { tag: tx('Media', 'Mean'), title: `ȳ = ${F(my, 1)}`, body: tx(`Promedio de ${Y.short}. Divide el gráfico en arriba/abajo.`, `Average of ${Y.short}. Splits the chart into top/bottom.`) } }));
        xs.forEach((x, i) => {
          const prod = (x - mx) * (ys[i] - my), isOut = outlier && i === xs.length - 1;
          c.plot.appendChild(s('circle', { class: 'pt ' + (isOut ? 'outlier' : prod >= 0 ? 'gb' : 'ga'), cx: c.X(x), cy: c.Y(ys[i]), r: isOut ? 7 : 3.4,
            tip: { tag: isOut ? tx('Valor atípico', 'Outlier') : tx('Observación', 'Observation'), title: `${X.short} = ${F(x, 1)}, ${Y.short} = ${F(ys[i], 1)}`, body: isOut ? tx('Un solo caso extremo puede cambiar mucho r. Revisa siempre el gráfico antes de confiar en el número.', 'A single extreme case can change r a lot. Always check the plot before trusting the number.') : tx(`Producto de desviaciones (x − x̄)(y − ȳ) = <b>${F(prod, 1)}</b> → ${prod >= 0 ? 'aporta a una correlación positiva' : 'aporta a una correlación negativa'}.`, `Product of deviations (x − x̄)(y − ȳ) = <b>${F(prod, 1)}</b> → ${prod >= 0 ? 'contributes to a positive correlation' : 'contributes to a negative correlation'}.`) } }));
        });
        box.appendChild(c.svg);
        stats.innerHTML = '';
        const strength = Math.abs(rr) < 0.1 ? tx('prácticamente nula', 'practically zero') : Math.abs(rr) < 0.3 ? tx('débil', 'weak') : Math.abs(rr) < 0.5 ? tx('moderada', 'moderate') : tx('fuerte', 'strong');
        stats.append(
          App.stat(tx('r de Pearson', "Pearson's r"), F(rr, 2), { tag: tx('Correlación', 'Correlation'), title: `r = ${F(rr, 3)}`, body: tx(`Relación ${strength} y ${rr >= 0 ? 'positiva' : 'negativa'}: ${rr >= 0 ? `quienes tienen más ${X.short} tienden a tener más ${Y.short}` : `quienes tienen más ${X.short} tienden a tener menos ${Y.short}`}. Varía entre −1 y +1.`, `A ${strength}, ${rr >= 0 ? 'positive' : 'negative'} relationship: ${rr >= 0 ? `those with more ${X.short} tend to have more ${Y.short}` : `those with more ${X.short} tend to have less ${Y.short}`}. It ranges from −1 to +1.`) }),
          App.stat('r²', F(rr * rr, 3), { tag: tx('Varianza compartida', 'Shared variance'), title: `r² = ${F(rr * rr * 100, 1)}%`, body: tx(`Las variables comparten el ${F(rr * rr * 100, 1)}% de su variación. Es lo mismo que el R² de una regresión simple entre ellas.`, `The variables share ${F(rr * rr * 100, 1)}% of their variation. It is the same as the R² of a simple regression between them.`) }),
          App.stat('t', F(test.t, 2), { tag: tx('Prueba', 'Test'), title: 't = r √(n − 2) / √(1 − r²)', body: tx('Prueba si la correlación poblacional (ρ) es distinta de 0.', 'Tests whether the population correlation (ρ) is different from 0.') }),
          App.stat(tx('valor p', 'p-value'), Stats.fmtP(test.p), { tag: tx('Prueba', 'Test'), title: 'H₀: ρ = 0', body: test.p < 0.05 ? tx('Rechazamos H₀: hay correlación en la población.', 'We reject H₀: there is correlation in the population.') : tx('No hay evidencia suficiente de correlación.', 'There is not enough evidence of correlation.') }),
          App.stat('n', xs.length, { tag: tx('Muestra', 'Sample'), title: tx('Número de casos', 'Number of cases'), body: tx('Con n grande, incluso correlaciones débiles resultan significativas.', 'With large n, even weak correlations turn out significant.') }));
      }
      draw();
      el.appendChild(depth(1, card(tx('Explora la correlación', 'Explore correlation'),
        lead(tx('Cada punto es una persona. Las líneas de las medias dividen el gráfico en cuatro cuadrantes: pasa el mouse sobre ellos y sobre los puntos para entender de dónde sale r.', 'Each dot is a person. The mean lines split the chart into four quadrants: hover over them and over the dots to understand where r comes from.')),
        h('div', { class: 'controls' },
          slider({ label: tx('Correlación real (ρ)', 'Real correlation (ρ)'), min: -0.95, max: 0.95, step: 0.05, value: rho, fmt: (v) => F(v, 2), onInput: (v) => { rho = v; draw(); } }),
          slider({ label: tx('Tamaño de muestra', 'Sample size'), min: 10, max: MAXN, step: 10, value: n, onInput: (v) => { n = v; draw(); } }),
          button(tx('Agregar / quitar valor atípico', 'Add / remove outlier'), () => { outlier = !outlier; draw(); }, 'ghost')),
        box, stats)));

      // ---- Galería ----
      const gallery = h('div', { class: 'gallery' });
      [-0.9, -0.5, 0, 0.3, 0.7, 0.95].forEach((rv) => {
        const [xs, ys] = make(rv, 80);
        const c = chart({ w: 220, h: 170, m: { t: 8, r: 8, b: 8, l: 8 }, x: [X.mean - 3 * X.sd, X.mean + 3 * X.sd], y: [Y.mean - 3 * Y.sd, Y.mean + 3 * Y.sd], xTicks: [], yTicks: [], grid: false });
        xs.forEach((x, i) => c.plot.appendChild(s('circle', { class: 'pt ga faint', cx: c.X(x), cy: c.Y(ys[i]), r: 2.6 })));
        gallery.appendChild(h('figure', { tip: { tag: tx('Galería', 'Gallery'), title: `r ≈ ${F(rv, 2)}`, body: rv === 0 ? tx('Sin relación lineal: la nube no tiene inclinación.', 'No linear relationship: the cloud has no tilt.') : `${Math.abs(rv) >= 0.7 ? tx('Relación fuerte', 'Strong relationship') : Math.abs(rv) >= 0.4 ? tx('Relación moderada', 'Moderate relationship') : tx('Relación débil', 'Weak relationship')}: ${Math.abs(rv) >= 0.7 ? tx('la nube se parece a una línea.', 'the cloud looks like a line.') : tx('la tendencia existe, pero hay mucha dispersión.', 'the trend exists, but there is a lot of scatter.')}` } }, c.svg, h('figcaption', null, 'r = ' + F(rv, 2))));
      });
      el.appendChild(depth(1, card(tx('¿Cómo se ve cada valor de r?', 'What does each value of r look like?'), lead(tx('Entrena el ojo: la correlación describe qué tan bien se ajusta la nube de puntos a una <b>recta</b>.', 'Train your eye: correlation describes how well the cloud of points fits a <b>straight line</b>.')), gallery)));

      // ---- Fórmula ----
      el.appendChild(depth(2, card(tx('La fórmula', 'The formula'),
        formula([
          { t: 'r', title: tx('Coeficiente de correlación de Pearson', "Pearson's correlation coefficient"), body: tx('Número entre −1 y +1, sin unidades: no cambia si medimos en otras unidades.', 'A number between −1 and +1, with no units: it does not change if we measure in other units.') }, ' = ',
          { t: '<span class="frac"><span>Σ (x<sub>i</sub> − x̄)(y<sub>i</sub> − ȳ)</span><span>√<span class="over">Σ(x<sub>i</sub> − x̄)² · Σ(y<sub>i</sub> − ȳ)²</span></span></span>', title: tx('Covariación ÷ variaciones', 'Covariation ÷ variations'), body: tx('<b>Numerador:</b> suma de los productos de desviaciones (los colores de los cuadrantes). <b>Denominador:</b> estandariza por la variación de cada variable, para que el resultado quede entre −1 y +1.', '<b>Numerator:</b> sum of the products of deviations (the quadrant colors). <b>Denominator:</b> standardizes by the variation of each variable, so the result stays between −1 and +1.') }]),
        h('div', { class: 'term-legend' },
          h('span', { tip: { tag: tx('Término', 'Term'), title: 'x̄, ȳ', body: tx('Las medias: el centro de los cuadrantes.', 'The means: the center of the quadrants.') } }, 'x̄, ȳ = medias'),
          h('span', { tip: { tag: tx('Término', 'Term'), title: tx('Covarianza', 'Covariance'), body: tx('El numerador dividido por (n − 1). Tiene unidades (las de X por las de Y), por eso es difícil de interpretar; r la estandariza.', 'The numerator divided by (n − 1). It has units (those of X times those of Y), which makes it hard to interpret; r standardizes it.') } }, 'covarianza')))));

      el.appendChild(depth(2, card(tx('Tres advertencias', 'Three warnings'),
        h('div', { class: 'warn-grid' },
          h('div', { class: 'concept', tip: { tag: tx('Advertencia', 'Warning'), title: tx('Correlación ≠ causalidad', 'Correlation ≠ causation'), body: tx(`Que ${X.short} y ${Y.short} estén correlacionadas no significa que una cause la otra. Puede haber una tercera variable (por ejemplo, el nivel socioeconómico) que influya en ambas. La regresión múltiple ayuda a controlar por estas variables.`, `That ${X.short} and ${Y.short} are correlated does not mean one causes the other. There may be a third variable (for example, socioeconomic status) influencing both. Multiple regression helps control for these variables.`) } }, h('strong', null, tx('Correlación ≠ causalidad', 'Correlation ≠ causation')), h('span', null, tx('Una tercera variable puede explicar ambas.', 'A third variable can explain both.'))),
          h('div', { class: 'concept', tip: { tag: tx('Advertencia', 'Warning'), title: tx('Valores atípicos', 'Outliers'), body: tx('Prueba el botón "valor atípico" arriba: un solo caso puede inflar o borrar una correlación.', 'Try the "outlier" button above: a single case can inflate or erase a correlation.') } }, h('strong', null, tx('Valores atípicos', 'Outliers')), h('span', null, tx('Un caso extremo puede cambiar r.', 'An extreme case can change r.'))),
          h('div', { class: 'concept', tip: { tag: tx('Advertencia', 'Warning'), title: tx('Sólo relaciones lineales', 'Only linear relationships'), body: tx('Una relación en forma de U (por ejemplo, entre edad y alguna conducta) puede ser muy fuerte y tener r ≈ 0. Siempre grafica.', 'A U-shaped relationship (for example, between age and some behavior) can be very strong and have r ≈ 0. Always plot.') } }, h('strong', null, tx('Sólo mide lo lineal', 'Only measures what is linear')), h('span', null, tx('Una U perfecta puede tener r ≈ 0.', 'A perfect U can have r ≈ 0.')))))));

      el.appendChild(exercise({
        question: tx(`En una muestra de ${T.pop.units}, la correlación entre ${X.short} y ${Y.short} es r = 0,40 (p < 0,001). ¿Qué afirmación es correcta?`, `In a sample of ${T.pop.units}, the correlation between ${X.short} and ${Y.short} is r = 0.40 (p < 0.001). Which statement is correct?`),
        options: shuffle([
          { text: tx('Las variables comparten alrededor del 16% de su variación.', 'The variables share about 16% of their variation.'), correct: true, why: tx('r² = 0,40² = 0,16. Una correlación "moderada" deja la mayor parte de la variación sin explicar.', 'r² = 0.40² = 0.16. A "moderate" correlation leaves most of the variation unexplained.') },
          { text: tx(`${X.short} explica el 40% de ${Y.short}.`, `${X.short} explains 40% of ${Y.short}.`), why: tx('El porcentaje de variación compartida es r², no r.', 'The percentage of shared variation is r², not r.') },
          { text: tx(`Aumentar ${X.short} causará un aumento en ${Y.short}.`, `Increasing ${X.short} will cause an increase in ${Y.short}.`), why: tx('La correlación no establece causalidad.', 'Correlation does not establish causation.') },
          { text: tx('Como p < 0,001, la relación es fuerte.', 'Since p < 0.001, the relationship is strong.'), why: tx('El valor p indica que la correlación probablemente no es 0, no que sea fuerte.', 'The p-value indicates that the correlation is probably not 0, not that it is strong.') },
        ], 31),
      }));
    },
  });
})();
