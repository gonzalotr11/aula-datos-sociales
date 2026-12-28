/* =========================================================
   Fichas "Para saber más" de 1.5 Probabilidades y proporciones.
   ========================================================= */
(function () {
  'use strict';
  const { h, s, chart, para, mistake, table, code, slider, formula, stat, seg } = App;
  const F = Stats.fmt, P = (x) => Stats.pctFmt(x), p0 = (x) => F(x * 100, 0) + '%';
  window.Fichas = window.Fichas || {};

  Fichas.proporciones = (T, D) => {
    const { tab, N, rowT, colT, L, C } = D, pAll = colT[1] / N;
    return [
      { d: 2, min: 4, topic: tx('Teorema de Bayes', "Bayes' theorem"), q: tx('Si un test da positivo, ¿qué tan probable es que sea cierto?', 'If a test is positive, how likely is it to be right?'), body: () => {
        let pr = 1, se = 90, sp = 91; const out = h('div');
        const draw = () => { const sick = pr * 100, ok = 10000 - sick, tp = Math.round(sick * se / 100), fp = Math.round(ok * (100 - sp) / 100), all = tp + fp; out.innerHTML = '';
          out.append(table(['', tx('Test positivo', 'Positive test'), tx('Test negativo', 'Negative test'), 'Total'], [
            [tx('Tiene la condición', 'Has the condition'), `<b>${F(tp, 0)}</b>`, F(sick - tp, 0), F(sick, 0)], [tx('No la tiene', 'Does not have it'), `<b>${F(fp, 0)}</b>`, F(ok - fp, 0), F(ok, 0)], ['Total', F(all, 0), F(10000 - all, 0), F(10000, 0)]]),
          h('p', { class: 'readout big', html: all ? tx(`De ${F(all, 0)} personas con test positivo, sólo ${F(tp, 0)} tienen la condición: <b>${P(tp / all)}</b>.`, `Of ${F(all, 0)} people with a positive test, ${F(tp, 0)} have the condition: <b>${P(tp / all)}</b>.`).replace(tp / all > 0.5 ? 'sólo ' : /$^/, '') : '' })); };
        draw(); const sl = (label, v, min, max, step, f) => slider({ label, min, max, step, value: v, fmt: (x) => F(x, step < 1 ? 1 : 0) + '%', onInput: (x) => { f(x); draw(); } });
        return [
          para(tx('Depende de lo común que sea la condición. La forma más clara de verlo es imaginar a <b>10.000 personas</b> y contarlas:', 'It depends on how common the condition is. The clearest way to see it is to imagine <b>10,000 people</b> and count them:')),
          h('div', { class: 'controls' }, sl(tx('Tienen la condición', 'Have the condition'), pr, 0.5, 50, 0.5, (v) => { pr = v; }), sl(tx('Sensibilidad: la detecta si está', 'Sensitivity: detects it when present'), se, 50, 100, 1, (v) => { se = v; }), sl(tx('Especificidad: la descarta si no está', 'Specificity: rules it out when absent'), sp, 50, 100, 1, (v) => { sp = v; })), out,
          para(tx('Cuando la condición es rara, hay tantas personas sin ella que incluso un porcentaje pequeño de errores produce muchos falsos positivos. El <b>teorema de Bayes</b> es esta misma cuenta escrita como fórmula:', 'When the condition is rare, there are so many people without it that even a small percentage of errors produces many false positives. <b>Bayes\' theorem</b> is this same calculation written as a formula:')),
          formula([{ t: 'P(A | B)', title: tx('Lo que queremos saber', 'What we want to know'), body: tx('Probabilidad de tener la condición, dado que el test fue positivo.', 'Probability of having the condition, given a positive test.') }, ' = ', { t: '<span class="frac"><span>P(B | A) · P(A)</span><span>P(B)</span></span>', title: tx('Lo que conocemos', 'What we know'), body: tx('Arriba: los positivos verdaderos. Abajo: todos los positivos.', 'Top: the true positives. Bottom: all the positives.') }]),
          mistake(tx('ignorar la tasa base. "El test acierta 90% de las veces" no significa que un positivo tenga 90% de probabilidad de ser cierto. Lo mismo vale para predecir delitos o deserción escolar.', 'ignoring the base rate. "The test is right 90% of the time" does not mean that a positive has a 90% probability of being true. The same applies to predicting crime or school dropout.'))]; } },
      { d: 2, min: 3, topic: tx('Diferencia, riesgo relativo y odds ratio', 'Difference, relative risk and odds ratio'), q: tx('¿Cómo comparo la probabilidad de dos grupos?', 'How do I compare the probability of two groups?'), body: () => {
        const q = [0, 2].map((i) => tab[i][1] / rowT[i]), [a, b] = q[1] >= q[0] ? [2, 0] : [0, 2], pa = tab[a][1] / rowT[a], pb = tab[b][1] / rowT[b], od = (p) => p / (1 - p);
        return [
          para(tx(`Con los datos del módulo: cumple "${T.cat2.event}" el <b>${P(pa)}</b> en "${L[a]}" y el <b>${P(pb)}</b> en "${L[b]}".`, `With the data in this module: <b>${P(pa)}</b> in "${L[a]}" and <b>${P(pb)}</b> in "${L[b]}" meet "${T.cat2.event}".`)),
          table([tx('Medida', 'Measure'), tx('Cálculo', 'Calculation'), tx('Resultado', 'Result'), tx('Se lee', 'Read as')], [
            [tx('Diferencia', 'Difference'), `${P(pa)} − ${P(pb)}`, `<b>${F((pa - pb) * 100, 1)}</b>`, tx('Puntos porcentuales más', 'More percentage points')],
            [tx('Riesgo relativo', 'Relative risk'), `${P(pa)} / ${P(pb)}`, `<b>${F(pa / pb, 2)}</b>`, tx('Veces la probabilidad del otro grupo', "Times the other group's probability")],
            ['Odds ratio', `${F(od(pa), 2)} / ${F(od(pb), 2)}`, `<b>${F(od(pa) / od(pb), 2)}</b>`, tx('Veces los odds del otro grupo', "Times the other group's odds")]]),
          para(tx('Para comunicar resultados, la <b>diferencia</b> suele ser lo más claro. El <b>odds ratio</b> es menos intuitivo, pero es lo que entrega la <a href="#logit">regresión logística</a>.', 'To communicate results, the <b>difference</b> is usually clearest. The <b>odds ratio</b> is less intuitive, but it is what <a href="#logit">logistic regression</a> produces.')),
          mistake(tx('informar sólo el riesgo relativo. "Se duplica el riesgo" suena igual si pasa de 1 a 2 por millón que si pasa de 20% a 40%. Conviene mostrar siempre las dos probabilidades.', 'reporting only the relative risk. "The risk doubles" sounds the same whether it goes from 1 to 2 per million or from 20% to 40%. Always show both probabilities.'))]; } },
      { d: 2, min: 2, topic: tx('Puntos porcentuales', 'Percentage points'), q: tx('¿"Subió 2%" es lo mismo que "subió 2 puntos"?', 'Is "it rose 2%" the same as "it rose 2 points"?'), body: () => {
        let a = 8, b = 10; const row = h('div', { class: 'stats-row' });
        const draw = () => { const d = b - a, sg = d > 0 ? '+' : d < 0 ? '−' : ''; row.innerHTML = ''; row.append(stat(tx('Puntos porcentuales (resta)', 'Percentage points (subtract)'), sg + F(Math.abs(d), 0)), stat(tx('Cambio relativo (divide)', 'Relative change (divide)'), sg + F(Math.abs(d) / a * 100, 1) + '%')); };
        draw();
        return [para(tx('No. Los <b>puntos porcentuales</b> restan dos porcentajes. El <b>cambio relativo</b> compara esa resta con el valor inicial.', 'No. <b>Percentage points</b> subtract two percentages. The <b>relative change</b> compares that subtraction with the starting value.')),
          h('div', { class: 'controls' }, slider({ label: tx('Antes', 'Before'), min: 1, max: 60, step: 1, value: a, fmt: (v) => v + '%', onInput: (v) => { a = v; draw(); } }), slider({ label: tx('Después', 'After'), min: 1, max: 60, step: 1, value: b, fmt: (v) => v + '%', onInput: (v) => { b = v; draw(); } })), row,
          para(tx('Ambas cifras son correctas, pero producen impresiones muy distintas. Cuando leas "aumentó 50%", pregunta: ¿desde cuánto?', 'Both figures are correct, but they create very different impressions. When you read "it rose 50%", ask: from how much?'))]; } },
      { d: 2, min: 3, topic: tx('Distribución binomial', 'Binomial distribution'), q: tx('Si elijo a 10 personas, ¿cuántas cumplirán la condición?', 'If I pick 10 people, how many will meet the condition?'), body: () => {
        let n = 10, p = Math.round(pAll * 20) / 20; const host = h('div'), say = h('p', { class: 'readout' });
        const draw = () => { const pm = [Math.pow(1 - p, n)]; for (let k = 1; k <= n; k++) pm.push(pm[k - 1] * (n - k + 1) / k * p / (1 - p));
          const mx = Math.max(...pm), top = pm.indexOf(mx), c = chart({ x: [-0.5, n + 0.5], y: [0, mx * 1.1], h: 240, xTicks: Array.from({ length: n + 1 }, (_, i) => i).filter((i) => i % Math.ceil(n / 10) === 0), yFmt: p0, xLabel: tx('personas que cumplen', 'people who meet it'), yLabel: tx('probabilidad', 'probability') });
          pm.forEach((v, k) => c.plot.appendChild(s('rect', { class: 'bar ' + (k === top ? 'seg1' : 'seg0'), x: c.X(k - 0.42), width: c.X(k + 0.42) - c.X(k - 0.42), y: c.Y(v), height: c.Y(0) - c.Y(v), tip: { tag: tx('Probabilidad exacta', 'Exact probability'), title: tx(`${k} de ${n}: ${P(v)}`, `${k} of ${n}: ${P(v)}`), body: '' } })));
          host.innerHTML = ''; host.appendChild(c.svg);
          say.innerHTML = tx(`En promedio se esperan n × p = <b>${F(n * p, 1)}</b> personas, con una desviación estándar de √(n·p·(1−p)) = <b>${F(Math.sqrt(n * p * (1 - p)), 2)}</b>. El resultado más probable (<b>${top}</b>) ocurre sólo el ${P(mx)} de las veces.`, `On average n × p = <b>${F(n * p, 1)}</b> people are expected, with a standard deviation of √(n·p·(1−p)) = <b>${F(Math.sqrt(n * p * (1 - p)), 2)}</b>. The most likely result (<b>${top}</b>) happens only ${P(mx)} of the time.`); };
        draw();
        return [para(tx('No siempre el mismo número: varía por azar. La <b>distribución binomial</b> da la probabilidad de cada resultado posible cuando se repite n veces algo que sólo puede salir "sí" o "no".', 'Not always the same number: it varies by chance. The <b>binomial distribution</b> gives the probability of each possible result when something that can only be "yes" or "no" is repeated n times.')),
          h('div', { class: 'controls' }, slider({ label: tx('Personas elegidas (n)', 'People picked (n)'), min: 2, max: 60, step: 1, value: n, onInput: (v) => { n = v; draw(); } }), slider({ label: tx('Probabilidad de "sí" (p)', 'Probability of "yes" (p)'), min: 0.05, max: 0.95, step: 0.05, value: p, fmt: p0, onInput: (v) => { p = v; draw(); } })), host, say,
          para(tx('Exige que cada elección sea independiente y que p sea siempre la misma. Con n grande toma forma de campana: por eso se puede usar la normal para el margen de error de un porcentaje.', 'It requires each pick to be independent and p to stay the same. With large n it takes the shape of a bell: that is why the normal can be used for the margin of error of a percentage.'))]; } },
      { d: 2, min: 3, topic: tx('Paradoja de Simpson', "Simpson's paradox"), q: tx('¿Puede una tendencia invertirse al separar por grupos?', 'Can a trend reverse when you split by group?'), body: () => {
        const host = h('div'), say = h('p', { class: 'readout big' }), M = tx('Mujeres', 'Women'), H = tx('Hombres', 'Men'), hd = ['', tx('Postulan', 'Apply'), tx('Entran', 'Admitted'), '%'];
        const V = { tot: [[[M, 1000, 380], [H, 1000, 520]], tx('En total, los hombres entran más: 52% contra 38%. ¿Hay discriminación contra las mujeres?', 'Overall, men are admitted more: 52% versus 38%. Is there discrimination against women?')],
          A: [[[M, 200, 140], [H, 800, 480]], tx('En la carrera A, que admite a la mayoría, entran más las mujeres: 70% contra 60%.', 'In program A, which admits most applicants, women are admitted more: 70% versus 60%.')],
          B: [[[M, 800, 240], [H, 200, 40]], tx('En la carrera B, muy selectiva, también entran más las mujeres: 30% contra 20%. Pero la mayoría de ellas postuló aquí, donde casi nadie entra.', 'In program B, which is very selective, women are also admitted more: 30% versus 20%. But most of them applied here, where hardly anyone gets in.')] };
        const draw = (k) => { host.innerHTML = ''; host.appendChild(table(hd, V[k][0].map(([n, a, b]) => [n, F(a, 0), F(b, 0), `<b>${p0(b / a)}</b>`]))); say.innerHTML = V[k][1]; };
        draw('tot');
        return [para(tx('Sí. Mira estos datos ficticios de admisión a dos carreras, primero en total y luego por separado:', 'Yes. Look at these fictional admission data for two programs, first overall and then separately:')),
          seg([['tot', 'Total'], ['A', tx('Carrera A', 'Program A')], ['B', tx('Carrera B', 'Program B')]], 'tot', draw), host, say,
          para(tx('Es la <b>paradoja de Simpson</b>. Un caso real y famoso es el de la Universidad de California en Berkeley, en 1973. Ocurre cuando una tercera variable (la carrera) se relaciona con las otras dos: es una <b>variable de confusión</b>.', "This is <b>Simpson's paradox</b>. A famous real case is the University of California, Berkeley, in 1973. It happens when a third variable (the program) is related to the other two: a <b>confounding variable</b>.")),
          mistake(tx('creer que siempre hay que mirar los datos separados. Depende de la pregunta y de cómo se relacionan las variables. Controlar por una tercera variable es el tema de la <a href="#regresion">regresión múltiple</a>.', 'thinking you should always look at the separated data. It depends on the question and on how the variables are related. Controlling for a third variable is the topic of <a href="#regresion">multiple regression</a>.'))]; } },
      { d: 2, min: 3, topic: tx('Intervalo de confianza', 'Confidence interval'), q: tx('¿Qué tan precisa es una proporción?', 'How precise is a proportion?'), body: () => {
      let n = 200;
      const ciBox = h('div');
      function drawCI() {
        ciBox.innerHTML = '';
        const p = pAll, se = Math.sqrt(p * (1 - p) / n), lo = p - 1.96 * se, hi = p + 1.96 * se;
        const k = chart({ x: [0, 1], y: [0, 1], h: 110, m: { t: 10, r: 16, b: 34, l: 16 }, yTicks: [], xTicks: [0, 0.2, 0.4, 0.6, 0.8, 1], xFmt: (v) => F(v * 100, 0) + '%' });
        k.plot.appendChild(s('rect', { class: 'ci-band', x: k.X(lo), width: k.X(hi) - k.X(lo), y: 26, height: 30,
          tip: { tag: tx('Intervalo de confianza 95%', '95% confidence interval'), title: `${P(lo)}${tx(' a ', ' to ')}${P(hi)}`, body: tx(`Con n = ${n}, estimamos que entre el ${P(lo)} y el ${P(hi)} de ${T.pop.who} cumple "${T.cat2.event}". Mientras más grande n, más angosto el intervalo.`, `With n = ${n}, we estimate that between ${P(lo)} and ${P(hi)} of ${T.pop.who} meet "${T.cat2.event}". The larger n, the narrower the interval.`) } }));
        k.plot.appendChild(s('circle', { class: 'ci-point', cx: k.X(p), cy: 41, r: 6, tip: { tag: tx('Estimación puntual', 'Point estimate'), title: `p̂ = ${P(p)}`, body: tx('La proporción observada en la muestra: nuestra mejor estimación de la proporción poblacional π.', 'The proportion observed in the sample: our best estimate of the population proportion π.') } }));
        ciBox.appendChild(k.svg);
      }
      drawCI();

        return [para(tx(`En la muestra, <b>${P(pAll)}</b> de ${T.pop.units} cumple "${T.cat2.event}". ¿Qué tan cerca está del valor en la población? Mueve el tamaño de muestra.`, `In the sample, <b>${P(pAll)}</b> of ${T.pop.units} meet "${T.cat2.event}". How close is it to the value in the population? Move the sample size.`)),
          h('div', { class: 'controls' }, slider({ label: tx('Tamaño de muestra n', 'Sample size n'), min: 20, max: 3000, step: 10, value: n, onInput: (v) => { n = v; drawCI(); } })), ciBox,
        formula([
          { t: 'p̂', title: tx('Proporción muestral', 'Sample proportion'), body: tx(`Casos que cumplen la condición ÷ n. Aquí ${colT[1]}/${N} = ${P(pAll)}.`, `Cases meeting the condition ÷ n. Here ${colT[1]}/${N} = ${P(pAll)}.`) }, ' ± ',
          { t: tx('1,96', '1.96'), title: tx('Valor crítico (95%)', 'Critical value (95%)'), body: tx('Cuántos errores estándar nos alejamos hacia cada lado para cubrir el 95% de la distribución normal.', 'How many standard errors we move to each side to cover 95% of the normal distribution.') }, ' · ',
          { t: '√<span class="over">p̂(1 − p̂) / n</span>', title: tx('Error estándar de una proporción', 'Standard error of a proportion'), body: tx('La variabilidad es máxima cuando p̂ = 50% y mínima cerca de 0% o 100%. Y, como siempre, baja con n.', 'Variability is greatest when p̂ = 50% and smallest near 0% or 100%. And, as always, it goes down with n.') }]),
          para(tx('El cálculo a mano está en el paso a paso de <a href="#muestreo">Población y muestra</a>.', 'The hand calculation is in the step by step of <a href="#muestreo">Population and sample</a>.'))]; } },
      { d: 2, min: 1, topic: tx('Código', 'Code'), q: tx('¿Cómo lo hago en R y en Stata?', 'How do I do it in R and Stata?'), body: () => { const d = tx('encuesta', 'survey'), a = T.cat1.v, b = T.cat2.v;
        return [code(
          `tab <- table(${d}$${a}, ${d}$${b})\nprop.table(tab)       # ${tx('% del total', '% of total')}\nprop.table(tab, 1)    # ${tx('% por fila', '% by row')}\nprop.table(tab, 2)    # ${tx('% por columna', '% by column')}\n\n# ${tx('IC 95% de una proporción (Wilson)', '95% CI of a proportion (Wilson)')}\nprop.test(${colT[1]}, ${N}, correct = FALSE)$conf.int`,
          `tabulate ${a} ${b}, cell    // ${tx('% del total', '% of total')}\ntabulate ${a} ${b}, row     // ${tx('% por fila', '% by row')}\ntabulate ${a} ${b}, column  // ${tx('% por columna', '% by column')}\n\n* ${tx('IC 95% de una proporción (Wilson)', '95% CI of a proportion (Wilson)')}\ncii proportions ${N} ${colT[1]}, wilson`)]; } },
      { d: 3, min: 3, topic: tx('Valor esperado y varianza', 'Expected value and variance'), q: tx('¿Cómo se calcula el promedio de algo que aún no ocurre?', 'How do you calculate the average of something that has not happened yet?'), body: () => [
        para(tx('Multiplicando cada resultado posible por su probabilidad y sumando. Es el <b>valor esperado</b>: la media a la que se llegaría a la larga. Ejemplo: número de hijos de una persona elegida al azar.', 'By multiplying each possible result by its probability and adding up. This is the <b>expected value</b>: the mean you would reach in the long run. Example: number of children of a person picked at random.')),
        table([tx('Hijos (x)', 'Children (x)'), '0', '1', '2', '3'], [['P(x)', ...[0.3, 0.3, 0.25, 0.15].map((v) => F(v, 2))], ['x · P(x)', ...[0, 0.3, 0.5, 0.45].map((v) => F(v, 2))]]),
        para(tx('E(X) = 0 + 0,30 + 0,50 + 0,45 = <b>1,25 hijos</b>. Nadie tiene 1,25 hijos: es un promedio, no una predicción para una persona.', 'E(X) = 0 + 0.30 + 0.50 + 0.45 = <b>1.25 children</b>. Nobody has 1.25 children: it is an average, not a prediction for one person.')),
        para(tx('La <b>varianza</b> promedia las distancias al cuadrado respecto de ese valor: Σ (x − 1,25)² · P(x) = <b>1,09</b>, y su raíz, la desviación estándar, es <b>1,04</b>.', 'The <b>variance</b> averages the squared distances from that value: Σ (x − 1.25)² · P(x) = <b>1.09</b>, and its root, the standard deviation, is <b>1.04</b>.')),
        para(tx('Para una variable sí/no (1/0), el valor esperado es p y la varianza es <b>p(1 − p)</b>. De ahí sale la fórmula del error estándar de una proporción.', 'For a yes/no variable (1/0), the expected value is p and the variance is <b>p(1 − p)</b>. That is where the formula for the standard error of a proportion comes from.'))] },
      { d: 3, min: 2, topic: tx('Wald y Wilson', 'Wald and Wilson'), q: tx('¿Qué pasa con el intervalo si la proporción es casi 0% o 100%?', 'What happens to the interval if the proportion is almost 0% or 100%?'), body: () => {
        const n = 20, z = 1.96, rng = (a, b) => `${F(a * 100, 1)}%${tx(' a ', ' to ')}${F(b * 100, 1)}%`;
        return [para(tx(`El intervalo habitual (llamado de Wald) falla cuando hay pocos casos o la proporción es extrema. Compáralo con el de <b>Wilson</b>, para n = ${n}:`, `The usual interval (called Wald) fails when there are few cases or the proportion is extreme. Compare it with the <b>Wilson</b> interval, for n = ${n}:`)),
          table([tx('Casos "sí"', '"Yes" cases'), 'p̂', 'Wald', 'Wilson'], [0, 1, 3, 10].map((k) => { const p = k / n, e = z * Math.sqrt(p * (1 - p) / n), d = 1 + z * z / n, m = (p + z * z / (2 * n)) / d, w = z / d * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [`${k} / ${n}`, p0(p), rng(p - e, p + e), rng(Math.max(0, m - w), m + w)]; })),
          para(tx('Con 0 casos, Wald afirma que la proporción es exactamente 0%, sin ninguna duda. Con 1 caso, incluye valores negativos. Wilson evita ambos problemas y es una mejor opción por defecto.', 'With 0 cases, Wald claims that the proportion is exactly 0%, with no doubt at all. With 1 case, it includes negative values. Wilson avoids both problems and is a better default.'))]; } },
    ];
  };
})();
