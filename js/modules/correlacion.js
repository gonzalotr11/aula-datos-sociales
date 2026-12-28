(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout, depth, button, dcard, seg, table, hook, steps, fichas, practice, curveOf } = App;
  const F = Stats.fmt;

  function corrTest(r, n) { const t = r * Math.sqrt((n - 2) / (1 - r * r)); return { t, p: 2 * (1 - Stats.tCdf(Math.abs(t), n - 2)) }; }

  // ---------- Para qué sirve ----------
  function hookCard(T) {
    const X = T.xs[0], Y = T.y, sg = Math.sign(X.beta), R = [0.75, -0.35, 0.1, -0.85, 0.5].map((v, i) => (i ? v : v * sg)); let k = 0, g = 0, shown = false; const host = h('div'), say = h('p', { class: 'hook-a' }), sl = h('div', { class: 'controls' });
    const draw = () => {
      const r = Stats.rng(40 + k), rho = R[k], n = 90, xs = Array.from({ length: n }, () => r.normal()), ys = xs.map((x) => rho * x + Math.sqrt(1 - rho * rho) * r.normal()), rr = Stats.corr(xs, ys);
      const c = chart({ x: [X.mean - 3.2 * X.sd, X.mean + 3.2 * X.sd], y: [Y.mean - 3.2 * Y.sd, Y.mean + 3.2 * Y.sd], h: 300, xTicks: [], yTicks: [], m: { t: 12, r: 16, b: 36, l: 40 }, xLabel: `${X.name} →`, yLabel: `${Y.short} →` });
      xs.forEach((x, i) => c.plot.appendChild(s('circle', { class: 'pt ga', cx: c.X(X.mean + X.sd * x), cy: c.Y(Y.mean + Y.sd * ys[i]), r: 4 })));
      if (shown) c.plot.appendChild(s('line', { class: 'mean-line', x1: c.X(X.mean - 3 * X.sd), x2: c.X(X.mean + 3 * X.sd), y1: c.Y(Y.mean - 3 * rr * Y.sd), y2: c.Y(Y.mean + 3 * rr * Y.sd) }));
      host.innerHTML = ''; host.appendChild(c.svg); const d = Math.abs(g - rr);
      say.innerHTML = !shown ? tx('Mueve el control según lo que ves: <b>1</b> si los puntos forman una línea que sube, <b>−1</b> si forman una que baja, <b>0</b> si no hay patrón.', 'Move the control according to what you see: <b>1</b> if the dots form a rising line, <b>−1</b> if they form a falling one, <b>0</b> if there is no pattern.')
        : tx(`La correlación es <b>r = ${F(rr, 2)}</b> y tu estimación fue ${F(g, 2)}. ${d < 0.12 ? 'Muy buena lectura.' : d < 0.3 ? 'Bastante cerca.' : 'Es normal al principio: el ojo se entrena.'} ${Math.abs(rr) < 0.2 ? 'Casi no hay relación.' : rr > 0 ? `Quienes tienen más ${X.short} tienden a tener más ${Y.short}.` : `Quienes tienen más ${X.short} tienden a tener menos ${Y.short}.`}`, `The correlation is <b>r = ${F(rr, 2)}</b> and your estimate was ${F(g, 2)}. ${d < 0.12 ? 'Very good reading.' : d < 0.3 ? 'Quite close.' : 'That is normal at first: the eye needs training.'} ${Math.abs(rr) < 0.2 ? 'There is almost no relationship.' : rr > 0 ? `Those with more ${X.short} tend to have more ${Y.short}.` : `Those with more ${X.short} tend to have less ${Y.short}.`}`); };
    const ctl = () => { sl.innerHTML = ''; sl.appendChild(slider({ label: tx('Tu estimación de r', 'Your estimate of r'), min: -1, max: 1, step: 0.05, value: g, fmt: (v) => F(v, 2), onInput: (v) => { g = v; if (shown) draw(); } })); };
    ctl(); draw();
    return hook({ question: tx(`¿Quienes tienen más ${X.short} tienen también más ${Y.short}?`, `Do those with more ${X.short} also have more ${Y.short}?`),
      lead: tx('Cada punto es un caso simulado. La <b>correlación</b> resume en un número, de −1 a 1, qué tan juntas se mueven las dos variables. ¿Qué número le pondrías a esta nube?', 'Each dot is a simulated case. <b>Correlation</b> summarizes in one number, from −1 to 1, how closely the two variables move together. What number would you give this cloud?'),
      visual: h('div', null, host, sl, h('div', { class: 'btn-row' }, button(tx('Ver el valor de r', 'Show the value of r'), () => { shown = true; draw(); }, 'primary'), button(tx('Otra nube', 'Another cloud'), () => { k = (k + 1) % R.length; shown = false; g = 0; ctl(); draw(); })), say),
      others: [tx('¿Los países más desiguales tienen menos confianza social?', 'Do more unequal countries have less social trust?'), tx('¿Dos preguntas de mi encuesta miden algo parecido?', 'Do two questions in my survey measure something similar?'), tx('¿Qué variables conviene incluir en un modelo?', 'Which variables should be included in a model?')] });
  }

  // ---------- Anscombe ----------
  const AX = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5], AN = [
    [AX, [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68], tx('Una relación lineal con dispersión. Aquí r describe bien los datos.', 'A linear relationship with scatter. Here r describes the data well.')],
    [AX, [9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74], tx('Una curva perfecta. La relación existe, pero no es una recta.', 'A perfect curve. The relationship exists, but it is not a straight line.')],
    [AX, [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73], tx('Una recta casi perfecta, alterada por un solo caso.', 'An almost perfect line, altered by a single case.')],
    [[8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8], [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.50, 5.56, 7.91, 6.89], tx('Sin ese caso aislado no habría ninguna relación que medir.', 'Without that isolated case there would be no relationship to measure.')]];
  const anscombeCard = () => dcard(1, tx('Primero el gráfico, después el número', 'First the chart, then the number'), lead(tx('Estos cuatro conjuntos tienen las mismas medias, las mismas desviaciones estándar y el mismo <b>r = 0,82</b>. Los creó el estadístico Francis Anscombe en 1973 para mostrar por qué siempre hay que graficar.', 'These four datasets have the same means, the same standard deviations and the same <b>r = 0.82</b>. Statistician Francis Anscombe created them in 1973 to show why you should always plot.')),
    h('div', { class: 'gallery two' }, AN.map(([x, y, t]) => { const c = chart({ w: 300, h: 190, m: { t: 8, r: 8, b: 8, l: 8 }, x: [2, 20], y: [2, 14], xTicks: [], yTicks: [], grid: false }); curveOf(c, (v) => 3 + 0.5 * v, 2, 20, 'mean-line thin', 1); x.forEach((v, i) => c.plot.appendChild(s('circle', { class: 'pt ga', cx: c.X(v), cy: c.Y(y[i]), r: 5 }))); return h('figure', null, c.svg, h('figcaption', null, t)); })));

  // ---------- Causalidad ----------
  function causeCard(T) {
    const E = [[tx('X influye en Y', 'X influences Y'), tx('Es la explicación que solemos suponer. Puede ser cierta, pero la correlación sola no lo demuestra.', 'It is the explanation we tend to assume. It may be true, but correlation alone does not prove it.'), tx('Más horas de sueño mejoran el ánimo.', 'More hours of sleep improve mood.')],
      [tx('Y influye en X', 'Y influences X'), tx('La dirección es la contraria.', 'The direction is the opposite.'), tx('Tener mal ánimo hace dormir menos.', 'Being in a low mood makes people sleep less.')],
      [tx('Otra variable influye en ambas', 'Another variable influences both'), tx('Se llama <b>variable de confusión</b>. Es la explicación alternativa más frecuente.', 'This is called a <b>confounder</b>. It is the most common alternative explanation.'), tx('En los días de calor se venden más helados y hay más ahogados. El helado no ahoga a nadie.', 'On hot days more ice cream is sold and more people drown. Ice cream does not drown anyone.')],
      [tx('La forma de elegir los casos', 'How cases were selected'), tx('Si la muestra depende de ambas variables, puede aparecer una relación que no existe en la población.', 'If the sample depends on both variables, a relationship may appear that does not exist in the population.'), tx('Una beca exige buenas notas o mérito deportivo. Entre quienes la reciben, notas y deporte se relacionan negativamente, aunque en general no sea así.', 'A scholarship requires good grades or sporting merit. Among recipients, grades and sport are negatively related, even if that is not so in general.')],
      [tx('Azar', 'Chance'), tx('Con pocos casos o muchas comparaciones aparecen coincidencias.', 'With few cases or many comparisons, coincidences appear.'), tx('Entre cientos de series de datos siempre habrá dos que suban y bajen juntas.', 'Among hundreds of data series there will always be two that rise and fall together.')]];
    const host = h('div'), pick = (i) => { host.innerHTML = ''; host.append(h('p', { class: 'readout big', html: E[i][1] }), h('p', { html: tx('<b>Ejemplo:</b> ', '<b>Example:</b> ') + E[i][2] })); }; pick(0);
    return dcard(1, tx('Correlación no es causalidad: cinco explicaciones', 'Correlation is not causation: five explanations'), lead(tx('Cuando X e Y se mueven juntas, hay al menos cinco razones posibles. Antes de concluir, recórrelas todas.', 'When X and Y move together, there are at least five possible reasons. Before concluding, go through them all.')), seg(E.map((e, i) => [i, e[0]]), 0, pick, 'wrap'), host,
      callout('tip', tx(`<b>Pruébalo:</b> ¿qué otra variable podría explicar a la vez ${T.xs[0].name} y ${T.y.name}?`, `<b>Try it:</b> which other variable could explain both ${T.xs[0].name} and ${T.y.name}?`)));
  }

  const stepsCard = () => steps({ lead: tx('Un r calculado a mano y la prueba de si es distinto de cero.', 'An r calculated by hand and the test of whether it differs from zero.'), tabs: [
    { label: tx('Calcular r', 'Calculate r'), intro: tx('Cinco estudiantes: horas de estudio (x) = 1, 2, 3, 4, 5 y nota (y) = 2, 4, 5, 4, 5.', 'Five students: hours of study (x) = 1, 2, 3, 4, 5 and grade (y) = 2, 4, 5, 4, 5.'), steps: [
      { t: tx('Calcula las dos medias.', 'Calculate the two means.'), r: 'x̄ = <b>3</b>, ȳ = <b>4</b>' },
      { t: tx('Resta la media a cada valor y multiplica las dos diferencias.', 'Subtract the mean from each value and multiply the two differences.'), r: table(['x − x̄', 'y − ȳ', tx('Producto', 'Product')], [['−2', '−2', '4'], ['−1', '0', '0'], ['0', '1', '0'], ['1', '0', '0'], ['2', '1', '2']]) },
      { t: tx('Suma los productos.', 'Add up the products.'), r: '4 + 0 + 0 + 0 + 2 = <b>6</b>' },
      { t: tx('Suma los cuadrados de cada columna.', 'Add up the squares of each column.'), r: 'x: 4 + 1 + 0 + 1 + 4 = <b>10</b><br>y: 4 + 0 + 1 + 0 + 1 = <b>6</b>' },
      { t: tx('Divide la suma de productos por la raíz de las otras dos multiplicadas.', 'Divide the sum of products by the square root of the other two multiplied.'), r: tx('r = 6 / √(10 × 6) = 6 / 7,75 = <b>0,77</b>', 'r = 6 / √(10 × 6) = 6 / 7.75 = <b>0.77</b>') },
      { t: tx('Interpreta.', 'Interpret.'), r: tx('Relación positiva y fuerte en estos datos: r² = 0,60. Pero con cinco casos p = 0,12: no alcanza para generalizar.', 'A positive and strong relationship in these data: r² = 0.60. But with five cases p = 0.12: not enough to generalize.') }] },
    { label: tx('Probar r', 'Test r'), intro: tx('En una muestra de <b>100</b> personas, r = <b>0,30</b>. ¿Podría ser cero en la población?', 'In a sample of <b>100</b> people, r = <b>0.30</b>. Could it be zero in the population?'), steps: [
      { t: tx('Escribe la hipótesis nula.', 'Write the null hypothesis.'), r: tx('H₀: la correlación en la población es 0.', 'H₀: the correlation in the population is 0.') },
      { t: tx('Calcula t = r × √(n − 2) ÷ √(1 − r²).', 'Calculate t = r × √(n − 2) ÷ √(1 − r²).'), r: tx('0,30 × 9,90 / 0,954 = <b>3,11</b>', '0.30 × 9.90 / 0.954 = <b>3.11</b>') },
      { t: tx('Busca p con 98 grados de libertad.', 'Find p with 98 degrees of freedom.'), r: tx('p = <b>0,002</b>. Rechazamos H₀.', 'p = <b>0.002</b>. We reject H₀.') },
      { t: tx('Mira la magnitud.', 'Look at the magnitude.'), r: tx('r² = 0,09: las variables comparten el 9% de su variación. La relación existe, pero es moderada.', 'r² = 0.09: the variables share 9% of their variation. The relationship exists, but it is moderate.') }] }] });

  const practiceCard = (T, EX1) => practice([
    { type: 'num', title: tx('Calcular la variación compartida', 'Calculate shared variation'), question: tx('Si r = <b>−0,5</b>, ¿qué porcentaje de su variación comparten las dos variables?', 'If r = <b>−0.5</b>, what percentage of their variation do the two variables share?'), answer: 25, unit: '%', hint: tx('Eleva r al cuadrado.', 'Square r.'), why: tx('(−0,5)² = 0,25. El signo indica la dirección, no la fuerza.', '(−0.5)² = 0.25. The sign shows direction, not strength.'), wrong: [[50, tx('Ese es r. La variación compartida es r².', 'That is r. Shared variation is r².')], [-25, tx('Un número al cuadrado no puede ser negativo.', 'A squared number cannot be negative.')], [0.25, tx('Bien calculado. Exprésalo en porcentaje.', 'Well calculated. Express it as a percentage.')]] },
    { type: 'opt', title: tx('Comparar fuerzas', 'Compare strengths'), question: tx('¿Cuál de estas correlaciones es la más fuerte?', 'Which of these correlations is the strongest?'), options: shuffle([{ text: F(-0.7, 2), correct: true, why: tx('La fuerza depende de la distancia al cero, sin importar el signo.', 'Strength depends on the distance from zero, regardless of sign.') }, { text: F(0.5, 2), why: tx('Es positiva, pero está más cerca del cero que −0,70.', 'It is positive, but closer to zero than −0.70.') }, { text: F(0.05, 2), why: tx('Es casi nula.', 'It is almost zero.') }], 3) },
    EX1,
    { type: 'opt', title: tx('Elegir el coeficiente', 'Choose the coefficient'), question: tx('Quieres relacionar la frecuencia con que alguien lee noticias (nunca, a veces, siempre) con su satisfacción de 1 a 5. ¿Qué usas?', 'You want to relate how often someone reads the news (never, sometimes, always) to their satisfaction from 1 to 5. What do you use?'), options: shuffle([{ text: tx('Spearman o tau-b', 'Spearman or tau-b'), correct: true, why: tx('Las dos variables son ordinales: conviene un coeficiente basado en el orden.', 'Both variables are ordinal: a coefficient based on order is better.') }, { text: 'Pearson', why: tx('Supone distancias iguales entre valores, y aquí sólo hay orden.', 'It assumes equal distances between values, and here there is only order.') }, { text: tx('Ninguno: son categóricas', 'None: they are categorical'), why: tx('Son categóricas con orden, y ese orden se puede aprovechar.', 'They are categorical with an order, and that order can be used.') }], 8) },
    { type: 'opt', title: tx('Evaluar una afirmación', 'Evaluate a claim'), question: tx('Titular: "Las comunas con más bibliotecas tienen mejores notas (r = 0,6): construir bibliotecas sube las notas". ¿Cuál es la principal objeción?', 'Headline: "Districts with more libraries have better grades (r = 0.6): building libraries raises grades". What is the main objection?'), options: shuffle([{ text: tx('Las comunas con más recursos pueden tener a la vez más bibliotecas y mejores notas.', 'Districts with more resources may have both more libraries and better grades.'), correct: true, why: tx('Es una posible variable de confusión. Harían falta datos o un diseño que la descarten.', 'It is a possible confounder. Data or a design that rules it out would be needed.') }, { text: tx('La correlación es demasiado débil.', 'The correlation is too weak.'), why: tx('0,6 es fuerte. El problema es la interpretación causal.', '0.6 is strong. The problem is the causal interpretation.') }, { text: tx('No se puede correlacionar comunas.', 'Districts cannot be correlated.'), why: tx('Sí se puede. Sólo hay que recordar que la conclusión es sobre comunas, no sobre estudiantes.', 'They can. Just remember that the conclusion is about districts, not students.') }], 17) }]);

  register({
    hook: hookCard,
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
      const FORM = () => [
        formula([
          { t: 'r', title: tx('Coeficiente de correlación de Pearson', "Pearson's correlation coefficient"), body: tx('Número entre −1 y +1, sin unidades: no cambia si medimos en otras unidades.', 'A number between −1 and +1, with no units: it does not change if we measure in other units.') }, ' = ',
          { t: '<span class="frac"><span>Σ (x<sub>i</sub> − x̄)(y<sub>i</sub> − ȳ)</span><span>√<span class="over">Σ(x<sub>i</sub> − x̄)² · Σ(y<sub>i</sub> − ȳ)²</span></span></span>', title: tx('Covariación ÷ variaciones', 'Covariation ÷ variations'), body: tx('<b>Numerador:</b> suma de los productos de desviaciones (los colores de los cuadrantes). <b>Denominador:</b> estandariza por la variación de cada variable, para que el resultado quede entre −1 y +1.', '<b>Numerator:</b> sum of the products of deviations (the quadrant colors). <b>Denominator:</b> standardizes by the variation of each variable, so the result stays between −1 and +1.') }]),
        h('div', { class: 'term-legend' },
          h('span', { tip: { tag: tx('Término', 'Term'), title: 'x̄, ȳ', body: tx('Las medias: el centro de los cuadrantes.', 'The means: the center of the quadrants.') } }, tx('x̄, ȳ = medias', 'x̄, ȳ = means')),
          h('span', { tip: { tag: tx('Término', 'Term'), title: tx('Covarianza', 'Covariance'), body: tx('El numerador dividido por (n − 1). Tiene unidades (las de X por las de Y), por eso es difícil de interpretar; r la estandariza.', 'The numerator divided by (n − 1). It has units (those of X times those of Y), which makes it hard to interpret; r standardizes it.') } }, tx('covarianza', 'covariance')))];

      const EX1 = ({ type: 'opt', title: tx('Interpretar r', 'Interpret r'),
        question: tx(`En una muestra de ${T.pop.units}, la correlación entre ${X.short} y ${Y.short} es r = 0,40 (p < 0,001). ¿Qué afirmación es correcta?`, `In a sample of ${T.pop.units}, the correlation between ${X.short} and ${Y.short} is r = 0.40 (p < 0.001). Which statement is correct?`),
        options: shuffle([
          { text: tx('Las variables comparten alrededor del 16% de su variación.', 'The variables share about 16% of their variation.'), correct: true, why: tx('r² = 0,40² = 0,16. Una correlación "moderada" deja la mayor parte de la variación sin explicar.', 'r² = 0.40² = 0.16. A "moderate" correlation leaves most of the variation unexplained.') },
          { text: tx(`${X.short} explica el 40% de ${Y.short}.`, `${X.short} explains 40% of ${Y.short}.`), why: tx('El porcentaje de variación compartida es r², no r.', 'The percentage of shared variation is r², not r.') },
          { text: tx(`Aumentar ${X.short} causará un aumento en ${Y.short}.`, `Increasing ${X.short} will cause an increase in ${Y.short}.`), why: tx('La correlación no establece causalidad.', 'Correlation does not establish causation.') },
          { text: tx('Como p < 0,001, la relación es fuerte.', 'Since p < 0.001, the relationship is strong.'), why: tx('El valor p indica que la correlación probablemente no es 0, no que sea fuerte.', 'The p-value indicates that the correlation is probably not 0, not that it is strong.') },
        ], 31),
      });
      el.append(anscombeCard(), causeCard(T), stepsCard(), fichas(Fichas.correlacion(T, FORM)), practiceCard(T, EX1));
    },
  });
})();
