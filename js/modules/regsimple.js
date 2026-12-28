(function () {
  'use strict';
  const { h, s, chart, lead, slider, formula, shuffle, register, callout, button, dcard, seg, table, hook, steps, fichas, practice, judge } = App;
  const F = Stats.fmt;

  /** Muestra de ejemplo del tema: la misma en todo el módulo. */
  function sample(T) {
    const data = Themes.generate(T, 80, Stats.hashStr(T.id + 'rs215')), xs = data.map((r) => r.x[0]), ys = data.map((r) => r.y), M = Stats.ols(ys, [xs]), mx = Stats.mean(xs);
    return { data, xs, ys, M, mx, my: Stats.mean(ys), Sxx: Stats.sum(xs.map((x) => (x - mx) ** 2)), xl: Math.min(...xs), xh: Math.max(...xs), fit: (x) => M.beta[0] + M.beta[1] * x };
  }
  /** Nube con la recta de MCO; admite un rango más amplio que los datos. */
  function cloud(T, S, { lo = S.xl, hi = S.xh, hh = 320 } = {}) {
    const px = (hi - lo) * 0.05, yy = [...S.ys, S.fit(lo), S.fit(hi)], yl = Math.min(...yy), yh = Math.max(...yy), py = (yh - yl) * 0.08;
    const c = chart({ x: [lo - px, hi + px], y: [yl - py, yh + py], h: hh, xLabel: `${T.xs[0].name}`, yLabel: `${T.y.short} (${T.y.unit})` });
    S.xs.forEach((x, i) => c.plot.appendChild(s('circle', { class: 'pt ga faint', cx: c.X(x), cy: c.Y(S.ys[i]), r: 4 })));
    c.plot.appendChild(s('line', { class: 'reg-line', x1: c.X(lo), x2: c.X(hi), y1: c.Y(S.fit(lo)), y2: c.Y(S.fit(hi)) }));
    return c;
  }
  const up = (b) => (b >= 0 ? tx('más', 'more') : tx('menos', 'less'));

  // ---------- Para qué sirve ----------
  function hookCard(T) {
    const S = sample(T), X = T.xs[0], Y = T.y, b = S.M.beta[1], fy = (v) => F(v, Math.max(1, Y.dec)), host = h('div'), say = h('p', { class: 'hook-a' }), a = Math.round(S.mx - X.sd * 0.8), mxK = Math.max(2, Math.round(X.sd * 1.8)); let k = 1;
    const draw = () => {
      const c = cloud(T, S), x1 = a + k; c.plot.append(s('path', { class: 'mean-line', d: `M${c.X(a)} ${c.Y(S.fit(a))}H${c.X(x1)}V${c.Y(S.fit(x1))}`, fill: 'none' }), s('circle', { class: 'ci-point', cx: c.X(a), cy: c.Y(S.fit(a)), r: 6 }), s('circle', { class: 'ci-point', cx: c.X(x1), cy: c.Y(S.fit(x1)), r: 6 })); host.innerHTML = ''; host.appendChild(c.svg);
      say.innerHTML = tx(`Con ${X.short} = ${F(a, 0)} se esperan ${fy(S.fit(a))} ${Y.unit}; con ${F(x1, 0)}, ${fy(S.fit(x1))}. La diferencia es <b>${fy(Math.abs(b * k))} ${Y.unit} ${up(b)}</b>${k > 1 ? `, es decir, ${fy(Math.abs(b))} por cada unidad` : ''}. Ese número, el cambio por unidad, es la <b>pendiente</b>.`, `With ${X.short} = ${F(a, 0)}, ${fy(S.fit(a))} ${Y.unit} are expected; with ${F(x1, 0)}, ${fy(S.fit(x1))}. The difference is <b>${fy(Math.abs(b * k))} ${Y.unit} ${up(b)}</b>${k > 1 ? `, that is, ${fy(Math.abs(b))} per unit` : ''}. That number, the change per unit, is the <b>slope</b>.`);
    }; draw();
    return hook({ question: tx(`De "${X.short}" a "${Y.short}": ¿cuánto cambia el resultado por cada unidad más?`, `From "${X.short}" to "${Y.short}": how much does the outcome change for each additional unit?`),
      lead: tx(`Una muestra simulada de 80 ${T.pop.units}. La recta resume lo que se espera, en promedio, para cada valor de ${X.short}. Compara dos valores y mira cuánto cambia.`, `A simulated sample of 80 ${T.pop.units}. The line summarizes what is expected, on average, for each value of ${X.short}. Compare two values and see how much it changes.`),
      visual: h('div', null, h('div', { class: 'controls' }, slider({ label: tx(`Diferencia de ${X.short} (${X.unit})`, `Difference in ${X.short} (${X.unit})`), min: 1, max: mxK, step: 1, value: 1, onInput: (v) => { k = v; draw(); } })), host, say),
      others: [tx('¿Cuánto más gana una persona por cada año de estudios?', 'How much more does a person earn for each year of education?'), tx('¿Cuánto baja la participación electoral cuando sube la pobreza de una comuna?', 'How much does turnout fall when the poverty of a district rises?'), tx('Si conozco un dato de alguien, ¿qué puedo predecir del otro?', 'If I know one fact about someone, what can I predict about another?')] });
  }

  // ---------- Leer los números ----------
  function readCard(T, S) {
    const X = T.xs[0], Y = T.y, M = S.M, [b0, b1] = M.beta, fy = (v) => F(v, Math.max(1, Y.dec)), far = S.xl > 0, host = h('div');
    const E = { b1: [`b₁ = ${F(b1, 2)}`, tx('La pendiente', 'The slope'), tx(`"Por cada unidad adicional de <b>${X.short}</b> (${X.unit}), <b>${Y.short}</b> es, en promedio, <b>${fy(Math.abs(b1))} ${Y.unit}</b> ${b1 >= 0 ? 'mayor' : 'menor'}."`, `"For each additional unit of <b>${X.short}</b> (${X.unit}), <b>${Y.short}</b> is, on average, <b>${fy(Math.abs(b1))} ${Y.unit}</b> ${b1 >= 0 ? 'higher' : 'lower'}."`), tx('Tres piezas que no pueden faltar: <b>por cada unidad</b>, <b>en promedio</b> y <b>las unidades de Y</b>. Evita "hace que" o "provoca": la recta describe, no demuestra causas.', 'Three pieces that must not be missing: <b>for each unit</b>, <b>on average</b> and <b>the units of Y</b>. Avoid "makes" or "causes": the line describes, it does not prove causes.')],
      b0: [`b₀ = ${F(b0, 2)}`, tx('El intercepto', 'The intercept'), tx(`"Cuando <b>${X.short}</b> es 0, se esperan <b>${fy(b0)} ${Y.unit}</b> de ${Y.short}."`, `"When <b>${X.short}</b> is 0, <b>${fy(b0)} ${Y.unit}</b> of ${Y.short} are expected."`), far ? tx(`En esta muestra el valor mínimo es ${F(S.xl, 1)}: nadie tiene 0. El intercepto ubica la recta, pero aquí no conviene interpretarlo.`, `In this sample the minimum value is ${F(S.xl, 1)}: nobody has 0. The intercept positions the line, but here it should not be interpreted.`) : tx('En esta muestra hay casos con 0, así que la frase tiene sentido. Si nadie tuviera 0, el intercepto sólo serviría para ubicar la recta.', 'In this sample there are cases with 0, so the sentence makes sense. If nobody had 0, the intercept would only serve to position the line.')],
      r2: [`R² = ${F(M.r2, 2)}`, 'R²', tx(`"Las diferencias en <b>${X.short}</b> explican el <b>${F(M.r2 * 100, 0)}%</b> de la variación de ${Y.short} en la muestra."`, `"Differences in <b>${X.short}</b> explain <b>${F(M.r2 * 100, 0)}%</b> of the variation in ${Y.short} in the sample."`), tx('"Explicar" tiene aquí un sentido estadístico: reducir el error de predicción. El resto se debe a otras variables y al azar.', '"Explain" has a statistical meaning here: reducing prediction error. The rest is due to other variables and chance.')],
      s: [`s = ${fy(M.sigma)}`, tx('El error típico', 'The typical error'), tx(`"Las predicciones se equivocan, típicamente, en unos <b>${fy(M.sigma)} ${Y.unit}</b>."`, `"Predictions are typically off by about <b>${fy(M.sigma)} ${Y.unit}</b>."`), tx('Está en las unidades de Y, por eso suele comunicar mejor que R² qué tan buena es una predicción.', 'It is in the units of Y, so it often conveys better than R² how good a prediction is.')] };
    const pick = (k) => { host.innerHTML = ''; host.append(h('p', { html: `<b>${E[k][1]}</b>` }), h('p', { class: 'readout big', html: E[k][2] }), h('p', { html: E[k][3] })); }; pick('b1');
    return dcard(1, tx('Leer la recta, frase por frase', 'Read the line, sentence by sentence'), lead(tx('Pasa el mouse por la ecuación o toca un número para ver cómo se escribe su interpretación.', 'Hover over the equation, or tap a number to see how its interpretation is written.')),
      formula([{ t: `<span class="var-y">${Y.v}</span>`, title: tx('Ŷ: valor esperado', 'Ŷ: expected value'), body: tx(`El promedio de ${Y.short} que la recta espera para cierto valor de ${X.short}.`, `The average of ${Y.short} that the line expects for a given value of ${X.short}.`) }, ' = ', { t: `<span class="coef">${F(b0, 2)}</span>`, title: tx('Intercepto b₀', 'Intercept b₀'), body: E.b0[2] }, b1 >= 0 ? ' + ' : ' − ', { t: `<span class="coef">${F(Math.abs(b1), 2)}</span>`, title: tx('Pendiente b₁', 'Slope b₁'), body: E.b1[2] }, ' · ', { t: `<span class="var-x">${X.v}</span>`, title: `X: ${X.name}`, body: tx('El predictor o variable independiente.', 'The predictor or independent variable.') }], 'eq-big'),
      seg(Object.entries(E).map(([k, e]) => [k, e[0]]), 'b1', pick, 'wrap'), host);
  }

  // ---------- Predecir ----------
  function predictCard(T, S) {
    const X = T.xs[0], Y = T.y, fy = (v) => F(v, Math.max(1, Y.dec)), R = S.xh - S.xl, lo = Math.max(0, S.xl - R * 0.3), hi = S.xh + R * 0.9, host = h('div'), say = h('p', { class: 'readout big' }); let x = +(S.mx + X.sd / 2).toFixed(1);
    const draw = () => {
      const c = cloud(T, S, { lo, hi }), out = x > S.xh || x < S.xl, y = S.fit(x), me = Stats.tInv(0.975, S.M.df) * S.M.sigma * Math.sqrt(1 + 1 / S.xs.length + (x - S.mx) ** 2 / S.Sxx);
      c.plot.prepend(s('rect', { class: 'eq-zone', x: c.X(S.xl), width: c.X(S.xh) - c.X(S.xl), y: 12, height: c.H - 60 }));
      c.plot.append(s('line', { class: 'thr-line', x1: c.X(x), x2: c.X(x), y1: 12, y2: c.H - 48 }), s('circle', { class: 'ci-point', cx: c.X(x), cy: c.Y(y), r: 8 })); host.innerHTML = ''; host.appendChild(c.svg);
      say.innerHTML = `${F(S.M.beta[0], 2)} ${S.M.beta[1] >= 0 ? '+' : '−'} ${F(Math.abs(S.M.beta[1]), 2)} × ${F(x, 1)} = <b>${fy(y)} ${Y.unit}</b>. ` + (out ? tx('<b>Cuidado:</b> no hay datos en esta zona. La recta sigue, pero nada asegura que la relación también lo haga: puede aplanarse, doblarse o invertirse.', '<b>Careful:</b> there are no data in this zone. The line continues, but nothing guarantees that the relationship does too: it may flatten, bend or reverse.') : tx(`Un caso individual con ese valor estaría, con 95% de confianza, entre ${fy(Math.max(Y.min ?? -Infinity, y - me))} y ${fy(Math.min(Y.max ?? Infinity, y + me))}.`, `An individual case with that value would be, with 95% confidence, between ${fy(Math.max(Y.min ?? -Infinity, y - me))} and ${fy(Math.min(Y.max ?? Infinity, y + me))}.`));
    }; draw();
    return dcard(1, tx('Predecir, y hasta dónde', 'Predict, and how far'), lead(tx('Para predecir, reemplaza X en la ecuación. La zona verde marca el rango donde hay datos. Prueba qué pasa al salir de ella.', 'To predict, replace X in the equation. The green zone marks the range where there are data. Try what happens when you leave it.')),
      h('div', { class: 'controls' }, slider({ label: `${X.name}`, min: lo, max: hi, step: 0.1, value: x, fmt: (v) => F(v, 1), onInput: (v) => { x = v; draw(); } })), host, say,
      callout('warn', tx('Predecir fuera del rango observado se llama <b>extrapolar</b>. Si alguien crece 6 cm al año entre los 5 y los 10 años, la recta diría que a los 40 mide más de 3 metros.', 'Predicting outside the observed range is called <b>extrapolating</b>. If someone grows 6 cm a year between ages 5 and 10, the line would say that at 40 they are more than 3 meters tall.')));
  }

  // ---------- R² ----------
  function r2Card(T) {
    let q = 0.3; const host = h('div'), say = h('p', { class: 'readout big' }), z = App.zExact(90, 5), e0 = App.zExact(90, 91), rr = Stats.corr(z, e0), e = e0.map((v, i) => (v - rr * z[i]) / Math.sqrt(1 - rr * rr));
    const draw = () => { const sd = Math.sqrt(1 / q - 1), L = 8.5, c = chart({ x: [-3, 3], y: [-L, L], h: 250, xTicks: [], yTicks: [], m: { t: 12, r: 14, b: 14, l: 14 } }); z.forEach((x, i) => { const y = x + sd * e[i]; c.plot.appendChild(s('circle', { class: 'pt ga', cx: c.X(x), cy: c.Y(y), r: 4 })); }); c.plot.appendChild(s('line', { class: 'reg-line', x1: c.X(-2.8), x2: c.X(2.8), y1: c.Y(-2.8), y2: c.Y(2.8) })); host.innerHTML = ''; host.appendChild(c.svg);
      say.innerHTML = tx(`R² = <b>${F(q, 2)}</b>: conocer X reduce en ${F(q * 100, 0)}% la variación que queda por explicar. La recta es <b>la misma</b> en todos los casos; lo que cambia es cuánto se dispersan los puntos alrededor.`, `R² = <b>${F(q, 2)}</b>: knowing X reduces the variation left to explain by ${F(q * 100, 0)}%. The line is <b>the same</b> in every case; what changes is how much the dots scatter around it.`); }; draw();
    return dcard(1, tx('R²: qué dice y qué no', 'R²: what it says and what it does not'), lead(tx('R² va de 0 a 1. Compara el error de la recta con el error de predecir siempre el promedio.', 'R² goes from 0 to 1. It compares the error of the line with the error of always predicting the mean.')),
      h('div', { class: 'controls' }, slider({ label: 'R²', min: 0.15, max: 0.95, step: 0.05, value: q, fmt: (v) => F(v, 2), onInput: (v) => { q = v; draw(); } })), host, say, h('div', { class: 'f-caption' }, tx('¿Correcto o incorrecto?', 'Correct or incorrect?')),
      judge([[tx('Con R² = 0,10 el modelo no sirve.', 'With R² = 0.10 the model is useless.'), false, tx('La conducta humana depende de muchas cosas. Un R² bajo puede acompañar a una pendiente bien estimada e importante.', 'Human behavior depends on many things. A low R² may accompany a well-estimated and important slope.')],
        [tx('En regresión simple, R² es la correlación al cuadrado.', 'In simple regression, R² is the squared correlation.'), true, tx('Por eso r = 0,5 equivale a R² = 0,25.', 'That is why r = 0.5 is equivalent to R² = 0.25.')],
        [tx('Un R² alto demuestra que X causa Y.', 'A high R² proves that X causes Y.'), false, tx('Dos variables pueden moverse juntas porque una tercera influye en ambas.', 'Two variables can move together because a third influences both.')],
        [tx('Un R² alto asegura que la relación es una recta.', 'A high R² guarantees that the relationship is a straight line.'), false, tx('Una curva suave puede tener R² de 0,9. Hay que mirar el gráfico.', 'A gentle curve can have an R² of 0.9. You need to look at the chart.')]]));
  }

  const stepsCard = () => steps({ lead: tx('La recta calculada a mano y la prueba de su pendiente.', 'The line calculated by hand and the test of its slope.'), tabs: [
    { label: tx('Calcular la recta', 'Calculate the line'), intro: tx('Los cinco estudiantes del módulo de correlación: horas de estudio (x) = 1, 2, 3, 4, 5 y nota (y) = 2, 4, 5, 4, 5.', 'The five students from the correlation module: hours of study (x) = 1, 2, 3, 4, 5 and grade (y) = 2, 4, 5, 4, 5.'), steps: [
      { t: tx('Calcula las dos medias.', 'Calculate the two means.'), r: 'x̄ = <b>3</b>, ȳ = <b>4</b>' },
      { t: tx('Suma los productos de las diferencias con la media, y los cuadrados de las de x.', 'Add up the products of the differences from the mean, and the squares of those of x.'), r: tx('Productos: 4 + 0 + 0 + 0 + 2 = <b>6</b><br>Cuadrados de x: 4 + 1 + 0 + 1 + 4 = <b>10</b>', 'Products: 4 + 0 + 0 + 0 + 2 = <b>6</b><br>Squares of x: 4 + 1 + 0 + 1 + 4 = <b>10</b>') },
      { t: tx('Divide: esa es la pendiente.', 'Divide: that is the slope.'), r: tx('b₁ = 6 / 10 = <b>0,6</b> puntos por hora', 'b₁ = 6 / 10 = <b>0.6</b> points per hour') },
      { t: tx('Obtén el intercepto: ȳ − b₁ × x̄.', 'Get the intercept: ȳ − b₁ × x̄.'), r: tx('b₀ = 4 − 0,6 × 3 = <b>2,2</b>', 'b₀ = 4 − 0.6 × 3 = <b>2.2</b>') },
      { t: tx('Escribe la recta y calcula lo esperado para cada uno.', 'Write the line and calculate the expected value for each one.'), r: tx('Nota = 2,2 + 0,6 × horas', 'Grade = 2.2 + 0.6 × hours') + table(tx(['Horas', 'Nota', 'Esperada', 'Residuo'], ['Hours', 'Grade', 'Expected', 'Residual']), [[1, 2, F(2.8, 1), F(-0.8, 1)], [2, 4, F(3.4, 1), F(0.6, 1)], [3, 5, F(4, 1), F(1, 1)], [4, 4, F(4.6, 1), F(-0.6, 1)], [5, 5, F(5.2, 1), F(-0.2, 1)]]).outerHTML },
      { t: tx('Calcula R²: 1 menos los residuos al cuadrado divididos por la variación total.', 'Calculate R²: 1 minus the squared residuals divided by the total variation.'), r: tx('Residuos²: 0,64 + 0,36 + 1 + 0,36 + 0,04 = 2,4. Variación total: 6.<br>R² = 1 − 2,4 / 6 = <b>0,60</b>', 'Residuals²: 0.64 + 0.36 + 1 + 0.36 + 0.04 = 2.4. Total variation: 6.<br>R² = 1 − 2.4 / 6 = <b>0.60</b>') }] },
    { label: tx('Probar la pendiente', 'Test the slope'), intro: tx('Con <b>82</b> estudiantes, un programa entrega b₁ = <b>4,0</b> puntos por hora, con error estándar <b>1,6</b>.', 'With <b>82</b> students, a program returns b₁ = <b>4.0</b> points per hour, with standard error <b>1.6</b>.'), steps: [
      { t: tx('Escribe la hipótesis nula.', 'Write the null hypothesis.'), r: tx('H₀: la pendiente en la población es 0, es decir, no hay relación lineal.', 'H₀: the slope in the population is 0, that is, there is no linear relationship.') },
      { t: tx('Divide la pendiente por su error estándar.', 'Divide the slope by its standard error.'), r: tx('t = 4,0 / 1,6 = <b>2,5</b>', 't = 4.0 / 1.6 = <b>2.5</b>') },
      { t: tx('Busca p con n − 2 grados de libertad.', 'Find p with n − 2 degrees of freedom.'), r: tx('82 − 2 = 80 grados de libertad: p = <b>0,014</b>. Rechazamos H₀.', '82 − 2 = 80 degrees of freedom: p = <b>0.014</b>. We reject H₀.') },
      { t: tx('Construye el intervalo de 95%: pendiente ± 1,99 errores estándar.', 'Build the 95% interval: slope ± 1.99 standard errors.'), r: tx('4,0 ± 3,2 = de <b>0,8 a 7,2</b> puntos por hora', '4.0 ± 3.2 = from <b>0.8 to 7.2</b> points per hour') },
      { t: tx('Interpreta.', 'Interpret.'), r: tx('Hay una relación positiva, pero su magnitud es incierta: cada hora podría asociarse con menos de 1 punto o con más de 7.', 'There is a positive relationship, but its size is uncertain: each hour could be associated with less than 1 point or with more than 7.') }] }] });

  const practiceCard = (T, S) => {
    const X = T.xs[0], Y = T.y, [b0, b1] = S.M.beta, fy = (v) => F(v, Math.max(1, Y.dec)), xq = Math.round(X.mean + X.sd), sm = b1 >= 0;
    return practice([
      { type: 'num', title: tx('Predecir', 'Predict'), question: tx('Con la recta <b>Nota = 2,2 + 0,6 × horas</b>, ¿qué nota se espera para quien estudia <b>4</b> horas?', 'With the line <b>Grade = 2.2 + 0.6 × hours</b>, what grade is expected for someone who studies <b>4</b> hours?'), answer: 4.6, hint: tx('Primero multiplica, después suma.', 'First multiply, then add.'), why: tx('2,2 + 0,6 × 4 = 4,6.', '2.2 + 0.6 × 4 = 4.6.'), wrong: [[2.4, tx('Falta sumar el intercepto.', 'You still need to add the intercept.')], [11.2, tx('Sumaste antes de multiplicar.', 'You added before multiplying.')]] },
      { type: 'num', title: tx('Calcular un residuo', 'Calculate a residual'), question: tx('Esa persona obtuvo en realidad un <b>4,0</b>. ¿Cuál es su residuo?', 'That person actually got a <b>4.0</b>. What is their residual?'), answer: -0.6, hint: tx('Observado − esperado.', 'Observed − expected.'), why: tx('4,0 − 4,6 = −0,6: obtuvo menos de lo esperado para sus horas de estudio.', '4.0 − 4.6 = −0.6: they got less than expected for their hours of study.'), wrong: [[0.6, tx('El tamaño es correcto, pero falta el signo: quedó bajo la recta.', 'The size is right, but the sign is missing: they were below the line.')]] },
      { type: 'opt', title: tx('Usar la recta de los datos', 'Use the line from the data'), question: tx(`En la muestra del módulo, Ŷ = ${F(b0, 2)} ${sm ? '+' : '−'} ${F(Math.abs(b1), 2)}·X. ¿Qué ${Y.short} se espera con <b>${X.short} = ${xq}</b>?`, `In the sample of this module, Ŷ = ${F(b0, 2)} ${sm ? '+' : '−'} ${F(Math.abs(b1), 2)}·X. What ${Y.short} is expected with <b>${X.short} = ${xq}</b>?`), options: shuffle([{ text: `${fy(b0 + b1 * xq)} ${Y.unit}`, correct: true, why: tx('Se multiplica la pendiente por X y se suma el intercepto.', 'Multiply the slope by X and add the intercept.') }, { text: `${fy(b0 + b1)} ${Y.unit}`, why: tx('Esa es la predicción para X = 1.', 'That is the prediction for X = 1.') }, { text: `${fy(b0)} ${Y.unit}`, why: tx('Esa es la predicción para X = 0.', 'That is the prediction for X = 0.') }], 41) },
      { type: 'opt', title: tx('Redactar la pendiente', 'Write up the slope'), question: tx('Un estudio estima: Ingreso (miles de $) = 200 + 45 × años de estudio. ¿Qué frase es correcta?', 'A study estimates: Income (thousands of $) = 200 + 45 × years of education. Which sentence is correct?'), options: shuffle([{ text: tx('Con un año más de estudio, el ingreso es en promedio 45 mil pesos mayor.', 'With one more year of education, income is on average $45 thousand higher.'), correct: true, why: tx('Incluye la unidad de X, la de Y y "en promedio".', 'It includes the unit of X, that of Y and "on average".') }, { text: tx('Cada persona que estudie un año más ganará 45 mil pesos más.', 'Each person who studies one more year will earn $45 thousand more.'), why: tx('Convierte un promedio en una promesa individual, y una asociación en una causa.', 'It turns an average into an individual promise, and an association into a cause.') }, { text: tx('La educación explica el 45% del ingreso.', 'Education explains 45% of income.'), why: tx('Ese porcentaje lo daría R², no la pendiente.', 'That percentage would come from R², not from the slope.') }], 16) },
      { type: 'opt', title: tx('Detectar un problema', 'Spot a problem'), question: tx('Con datos de personas de <b>25 a 45</b> años, la recta del ingreso según edad sube. Alguien la usa para predecir el ingreso a los <b>80</b>. ¿Qué ocurre?', 'With data on people aged <b>25 to 45</b>, the line of income by age goes up. Someone uses it to predict income at <b>80</b>. What happens?'), options: shuffle([{ text: tx('Extrapola: a esa edad el ingreso probablemente ya no sube.', 'They are extrapolating: at that age income probably no longer rises.'), correct: true, why: tx('La mayoría está jubilada. La recta no tiene información sobre ese tramo.', 'Most people are retired. The line has no information about that range.') }, { text: tx('Nada: si R² es alto, la predicción es confiable.', 'Nothing: if R² is high, the prediction is reliable.'), why: tx('R² describe el ajuste en los datos observados, no fuera de ellos.', 'R² describes the fit in the observed data, not outside them.') }, { text: tx('Sólo hay que ampliar el intervalo de confianza.', 'The confidence interval just needs to be widened.'), why: tx('El intervalo supone que la recta continúa. Ese supuesto es el que falla.', 'The interval assumes that the line continues. That assumption is the one that fails.') }], 27) }]);
  };

  register({
    hook: hookCard,
    id: 'regsimple',
    subtitle: (T) => tx(`La regresión simple encuentra la <b>recta que mejor resume</b> cómo cambia ${T.y.name} según ${T.xs[0].name}. "Mejor" tiene un significado preciso: la que comete los errores (residuos) más pequeños.`, `Simple regression finds the <b>line that best summarizes</b> how ${T.y.name} changes with ${T.xs[0].name}. "Best" has a precise meaning: the one that makes the smallest errors (residuals).`),
    render(el, T) {
      const Y = T.y, X = T.xs[0], fy = (v) => F(v, Math.max(1, Y.dec));
      const S = sample(T), { data, xs, ys, M, mx, my } = S;
      const sse = (a, b) => Stats.sum(xs.map((x, i) => (ys[i] - a - b * x) ** 2));
      const sseOLS = M.rss, sst = M.tss;
      const slopeRange = Math.abs(M.beta[1]) * 3 + Y.sd / X.sd;
      let b1 = 0, b0 = my, showOLS = false;

      const box = h('div'), sseBox = h('div');
      const sB1 = slider({ label: tx('Tu pendiente (b₁)', 'Your slope (b₁)'), min: -slopeRange, max: slopeRange, step: 'any', value: b1, fmt: (v) => F(v, 2), onInput: (v) => { b1 = v; b0 = my - b1 * mx + shift; draw(); } });
      let shift = 0;
      const sShift = slider({ label: tx('Subir / bajar la recta', 'Move the line up / down'), min: -Y.sd, max: Y.sd, step: Y.sd / 100, value: 0, fmt: (v) => fy(v), onInput: (v) => { shift = v; b0 = my - b1 * mx + shift; draw(); } });
      const setInput = (lab, v) => { const inp = lab.querySelector('input'); inp.value = v; inp.dispatchEvent(new Event('input')); };

      function draw() {
        box.innerHTML = '';
        const xl = Math.min(...xs), xh = Math.max(...xs), yl = Math.min(...ys), yh = Math.max(...ys);
        const px = (xh - xl) * 0.05, py = (yh - yl) * 0.08;
        const c = chart({ x: [xl - px, xh + px], y: [yl - py, yh + py], h: 360, xLabel: `${X.name} (${X.unit})`, yLabel: `${Y.short} (${Y.unit})` });
        xs.forEach((x, i) => {
          const pred = b0 + b1 * x, e = ys[i] - pred;
          c.plot.appendChild(s('line', { class: 'resid-seg ' + (e >= 0 ? 'up' : 'down'), x1: c.X(x), x2: c.X(x), y1: c.Y(ys[i]), y2: c.Y(pred) }));
        });
        if (showOLS) c.plot.appendChild(s('line', { class: 'reg-simple', x1: c.X(xl - px), x2: c.X(xh + px), y1: c.Y(M.beta[0] + M.beta[1] * (xl - px)), y2: c.Y(M.beta[0] + M.beta[1] * (xh + px)),
          tip: { tag: tx('Recta de MCO', 'OLS line'), title: `Ŷ = ${F(M.beta[0], 2)} + ${F(M.beta[1], 3)}·X`, body: tx('La recta de mínimos cuadrados ordinarios: ninguna otra recta tiene una suma de residuos al cuadrado menor.', 'The ordinary least squares line: no other line has a smaller sum of squared residuals.') } }));
        c.plot.appendChild(s('line', { class: 'reg-line user', x1: c.X(xl - px), x2: c.X(xh + px), y1: c.Y(b0 + b1 * (xl - px)), y2: c.Y(b0 + b1 * (xh + px)),
          tip: { tag: tx('Tu recta', 'Your line'), title: `Ŷ = ${F(b0, 2)} + ${F(b1, 3)}·X`, body: tx('Ajusta la pendiente y la altura para que los residuos (líneas verticales) sean lo más cortos posible.', 'Adjust the slope and the height so that the residuals (vertical lines) are as short as possible.') } }));
        xs.forEach((x, i) => {
          const pred = b0 + b1 * x, e = ys[i] - pred;
          c.plot.appendChild(s('circle', { class: 'pt ga', cx: c.X(x), cy: c.Y(ys[i]), r: 4,
            tip: { tag: tx('Observación y residuo', 'Observation and residual'), title: `${X.short} = ${F(x, 1)} · ${Y.short} = ${fy(ys[i])}`, body: tx(`Tu recta predice <b>${fy(pred)}</b>. Residuo = observado − predicho = <b>${fy(e)}</b> (${e >= 0 ? 'el punto está sobre la recta' : 'el punto está bajo la recta'}). Al cuadrado: ${F(e * e, 1)}.`, `Your line predicts <b>${fy(pred)}</b>. Residual = observed − predicted = <b>${fy(e)}</b> (${e >= 0 ? 'the point is above the line' : 'the point is below the line'}). Squared: ${F(e * e, 1)}.`) } }));
        });
        box.appendChild(c.svg);
        // comparación de SSE
        sseBox.innerHTML = '';
        const mine = sse(b0, b1), maxV = Math.max(mine, sst) * 1.05;
        const bar = (label, v, cls, tipObj) => h('div', { class: 'sse-row', tip: tipObj }, h('span', { class: 'sse-label' }, label), h('span', { class: 'sse-track' }, h('span', { class: 'sse-fill ' + cls, style: { width: (100 * v / maxV) + '%' } })), h('span', { class: 'sse-val' }, F(v, 0)));
        sseBox.append(
          bar(tx('Tu recta', 'Your line'), mine, 'mine', { tag: tx('Suma de residuos al cuadrado (SRC)', 'Sum of squared residuals (SSR)'), title: tx(`SRC = ${F(mine, 0)}`, `SSR = ${F(mine, 0)}`), body: tx(`Sumamos cada residuo al cuadrado. ${mine <= sseOLS * 1.01 ? '¡Llegaste al mínimo! Esa es la recta de MCO.' : `Todavía es ${F(mine / sseOLS, 2)} veces la de MCO. Sigue ajustando.`}`, `We add up each squared residual. ${mine <= sseOLS * 1.01 ? 'You reached the minimum! That is the OLS line.' : `It is still ${F(mine / sseOLS, 2)} times that of OLS. Keep adjusting.`}`) }),
          bar(tx('Mínimo posible (MCO)', 'Minimum possible (OLS)'), sseOLS, 'ols', { tag: tx('Mínimos cuadrados', 'Least squares'), title: tx(`SRC mínima = ${F(sseOLS, 0)}`, `Minimum SSR = ${F(sseOLS, 0)}`), body: tx('Ninguna recta puede bajar de este valor. Por eso el método se llama Mínimos Cuadrados Ordinarios.', 'No line can go below this value. That is why the method is called Ordinary Least Squares.') }),
          bar(tx('Sin predictor (sólo la media)', 'No predictor (just the mean)'), sst, 'tot', { tag: tx('Línea de base', 'Baseline'), title: tx(`SCT = ${F(sst, 0)}`, `SST = ${F(sst, 0)}`), body: tx(`Error si predijéramos siempre la media (${fy(my)}) para todos. Lo que la recta de MCO mejora respecto de esto es el R² = 1 − ${F(sseOLS, 0)}/${F(sst, 0)} = <b>${F(M.r2, 3)}</b>.`, `Error if we always predicted the mean (${fy(my)}) for everyone. What the OLS line improves on this is R² = 1 − ${F(sseOLS, 0)}/${F(sst, 0)} = <b>${F(M.r2, 3)}</b>.`) }));
      }
      draw();
      el.appendChild(dcard(1, tx('Encuentra la mejor recta', 'Find the best line'),
        lead(tx(`Una muestra de ${data.length} ${T.pop.units}. Mueve <b>tu recta</b> y observa los <span class="key-resid">residuos</span>: la distancia vertical entre cada punto y la recta. El objetivo es que la suma de sus cuadrados sea mínima.`, `A sample of ${data.length} ${T.pop.units}. Move <b>your line</b> and watch the <span class="key-resid">residuals</span>: the vertical distance between each point and the line. The goal is to make the sum of their squares as small as possible.`)),
        h('div', { class: 'controls' }, sB1, sShift,
          h('div', { class: 'btn-row' },
            button(tx('Mostrar la recta de MCO', 'Show the OLS line'), (e) => { showOLS = !showOLS; e.target.textContent = showOLS ? tx('Ocultar la recta de MCO', 'Hide the OLS line') : tx('Mostrar la recta de MCO', 'Show the OLS line'); draw(); }, 'ghost'),
            button(tx('Ajustar mi recta por MCO', 'Fit my line by OLS'), () => { setInput(sB1, M.beta[1]); setInput(sShift, M.beta[0] - (my - M.beta[1] * mx)); }, 'primary'))),
        box, h('div', { class: 'f-caption' }, tx('Suma de residuos al cuadrado', 'Sum of squared residuals')), sseBox));

      el.append(readCard(T, S), predictCard(T, S), r2Card(T), stepsCard(), fichas(Fichas.regsimple(T, S)), practiceCard(T, S));
    },
  });
})();
