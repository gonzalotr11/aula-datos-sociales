/* =========================================================
   1.6 Intervalos de confianza (estructura común; fichas en js/fichas/intervalos.js)
   ========================================================= */
(function () {
  'use strict';
  const { h, s, chart, dcard, lead, slider, formula, shuffle, register, callout, button, stat, seg, table, hook, steps, fichas, practice, vline } = App;
  const F = Stats.fmt, pc = (v, d = 1) => F(v * 100, d) + '%';
  const ZC = { 80: 1.2816, 90: 1.6449, 95: 1.96, 99: 2.5758 };

  /** Intervalo horizontal: banda, punto y rótulos. */
  function drawCI(c, est, me, y, { cls = '', label, fmt = (v) => F(v, 1), tip, ends = true } = {}) {
    const a = c.X(est - me), b = c.X(est + me);
    c.plot.append(s('rect', { class: 'ci-band ' + cls, x: a, width: Math.max(2, b - a), y: y - 11, height: 22, rx: 6, tip }), s('circle', { class: 'ci-point', cx: c.X(est), cy: y, r: 6, tip }));
    if (ends) c.plot.append(s('text', { class: 'vl-label', x: a - 6, y: y + 4, 'text-anchor': 'end' }, fmt(est - me)), s('text', { class: 'vl-label', x: b + 6, y: y + 4 }, fmt(est + me)));
    if (label) c.plot.appendChild(s('text', { class: 'vl-label', x: c.X(est), y: y - 18, 'text-anchor': 'middle' }, label));
  }
  App.drawCI = drawCI;

  // ---------- Para qué sirve ----------
  function hookCard() {
    const pa = 0.48, pb = 0.45; let n = 1000; const host = h('div'), say = h('p', { class: 'hook-a' });
    const draw = () => {
      const me = (p) => 1.96 * Math.sqrt(p * (1 - p) / n), md = 1.96 * Math.sqrt((pa + pb - (pa - pb) ** 2) / n), d = pa - pb;
      const c = chart({ h: 170, m: { t: 14, r: 16, b: 34, l: 100 }, x: [0.38, 0.55], y: [0, 2], yTicks: [], xFmt: (v) => pc(v, 0) });
      [[tx('Candidata A', 'Candidate A'), pa, ''], [tx('Candidato B', 'Candidate B'), pb, 'alt']].forEach(([l, p, cls], i) => { const y = c.Y(1.45 - i * 0.95); drawCI(c, p, me(p), y, { cls, ends: false, label: pc(p, 0), tip: { tag: tx('Intervalo al 95%', '95% interval'), title: `${pc(p - me(p))}${tx(' a ', ' to ')}${pc(p + me(p))}`, body: '' } }); c.plot.appendChild(s('text', { class: 'bar-label', x: 92, y: y + 4, 'text-anchor': 'end' }, l)); });
      const k = chart({ h: 120, m: { t: 14, r: 16, b: 44, l: 100 }, x: [-0.09, 0.15], y: [0, 1], yTicks: [], xFmt: (v) => F(v * 100, 0), xLabel: tx('ventaja de A sobre B (puntos)', "A's lead over B (points)") });
      vline(k, 0, 'mean-line thin', tx('empate', 'tie')); drawCI(k, d, md, k.Y(0.42), { cls: d - md > 0 ? 'good' : '', ends: false }); k.plot.appendChild(s('text', { class: 'bar-label', x: 92, y: k.Y(0.42) + 4, 'text-anchor': 'end' }, tx('Diferencia', 'Difference')));
      host.innerHTML = ''; host.append(c.svg, k.svg);
      say.innerHTML = d - md > 0
        ? tx(`Con <b>${F(n, 0)}</b> casos, la ventaja real de A estaría entre <b>${F((d - md) * 100, 1)}</b> y <b>${F((d + md) * 100, 1)}</b> puntos. El empate queda fuera: <b>los datos indican que A va adelante</b>.`, `With <b>${F(n, 0)}</b> cases, A's true lead would be between <b>${F((d - md) * 100, 1)}</b> and <b>${F((d + md) * 100, 1)}</b> points. A tie is ruled out: <b>the data indicate that A is ahead</b>.`)
        : tx(`Con <b>${F(n, 0)}</b> casos, el margen de cada porcentaje es ±${F(me(pa) * 100, 1)} puntos, pero el de la <b>diferencia</b> es ±${F(md * 100, 1)}. El empate queda dentro: <b>no está claro quién gana</b>.`, `With <b>${F(n, 0)}</b> cases, the margin of each percentage is ±${F(me(pa) * 100, 1)} points, but that of the <b>difference</b> is ±${F(md * 100, 1)}. A tie is still possible: <b>it is not clear who is winning</b>.`);
    };
    draw();
    return hook({
      question: tx('Una candidata tiene 48% y el otro candidato, 45%. ¿Quién va ganando?', 'One candidate has 48% and the other 45%. Who is winning?'),
      lead: tx('Una encuesta sólo ve a una parte de los votantes. El intervalo de confianza muestra qué valores son compatibles con lo observado. Aumenta la muestra y mira cuándo se despeja la duda.', 'A survey only sees some of the voters. The confidence interval shows which values are compatible with what was observed. Increase the sample and see when the doubt clears.'),
      visual: h('div', null, h('div', { class: 'controls' }, slider({ label: tx('Personas encuestadas', 'People surveyed'), min: 400, max: 10000, step: 100, value: n, fmt: (v) => F(v, 0), onInput: (v) => { n = v; draw(); } })), host, say),
      others: [tx('¿Entre qué valores está el promedio real?', 'Between which values does the true average lie?'), tx('¿Cuántos casos necesito para la precisión que busco?', 'How many cases do I need for the precision I want?'), tx('¿Esta diferencia podría ser cero?', 'Could this difference be zero?')],
    });
  }

  // ---------- Anatomía ----------
  function anatomyCard() {
    const host = h('div'), say = h('p', { class: 'readout big' });
    const T3 = { est: tx('<b>La estimación puntual</b> es el valor observado en la muestra: aquí, 62%. Es nuestra mejor apuesta, pero casi nunca coincide exactamente con el valor real.', '<b>The point estimate</b> is the value observed in the sample: here, 62%. It is our best guess, but it almost never matches the true value exactly.'), me: tx('<b>El margen de error</b> es la distancia hacia cada lado: aquí, 4 puntos. Se calcula multiplicando el error estándar por un número que depende de la confianza elegida.', '<b>The margin of error</b> is the distance to each side: here, 4 points. It is calculated by multiplying the standard error by a number that depends on the chosen confidence.'), lim: tx('<b>Los límites</b> son la estimación menos y más el margen: 58% y 66%. Todos los valores entre ellos son compatibles con los datos.', '<b>The limits</b> are the estimate minus and plus the margin: 58% and 66%. All the values between them are compatible with the data.') };
    const draw = (k) => { const c = chart({ h: 130, m: { t: 14, r: 16, b: 34, l: 16 }, x: [0.52, 0.72], y: [0, 1], yTicks: [], xFmt: (v) => pc(v, 0) }), y = 62; drawCI(c, 0.62, 0.04, y, { ends: k === 'lim', fmt: (v) => pc(v, 0), label: k === 'est' ? '62%' : '' });
      if (k === 'me') c.plot.append(s('line', { class: 'me-l', x1: c.X(0.62), x2: c.X(0.66), y1: 40, y2: 40 }), s('text', { class: 'vl-label', x: c.X(0.64), y: 33, 'text-anchor': 'middle' }, tx('4 puntos', '4 points'))); host.innerHTML = ''; host.appendChild(c.svg); say.innerHTML = T3[k]; };
    draw('est');
    return dcard(1, tx('Las piezas de un intervalo', 'The parts of an interval'), lead(tx('Una encuesta encuentra que el 62% apoya una medida, "con un margen de error de 4 puntos". Mira qué es cada cosa.', 'A survey finds that 62% support a measure, "with a margin of error of 4 points". See what each thing is.')),
      seg([['est', tx('Estimación', 'Estimate')], ['me', tx('Margen de error', 'Margin of error')], ['lim', tx('Límites', 'Limits')]], 'est', draw), host, say,
      formula([{ t: tx('intervalo', 'interval'), title: tx('Intervalo de confianza', 'Confidence interval'), body: tx('El rango de valores compatibles con los datos.', 'The range of values compatible with the data.') }, ' = ', { t: tx('estimación', 'estimate'), title: tx('Lo que observamos', 'What we observed'), body: tx('Una media, un porcentaje, una diferencia, un coeficiente…', 'A mean, a percentage, a difference, a coefficient…') }, ' ± ', { t: tx('valor crítico', 'critical value'), title: tx('Según la confianza', 'Depending on the confidence'), body: tx('1,96 para 95% de confianza; 1,64 para 90%; 2,58 para 99%.', '1.96 for 95% confidence; 1.64 for 90%; 2.58 for 99%.') }, ' × ', { t: tx('error estándar', 'standard error'), title: tx('Según los datos', 'Depending on the data'), body: tx('Cuánto varía la estimación de una muestra a otra. Baja cuando aumenta n.', 'How much the estimate varies from sample to sample. It falls as n increases.') }]),
      callout('tip', tx('<b>Esta misma receta sirve para casi todo:</b> medias, porcentajes, diferencias y coeficientes de regresión. Sólo cambia cómo se calcula el error estándar.', '<b>This same recipe works for almost everything:</b> means, percentages, differences and regression coefficients. Only the way the standard error is calculated changes.')));
  }

  // ---------- Calculadora ----------
  function calcCard(T) {
    const Y = T.y, p = Stats.sum(T.cat1.probs.map((q, i) => q * T.cat2.pYes[i])); let kind = 'm', n = 200, cf = 95; const host = h('div'), row = h('div', { class: 'stats-row' }), say = h('p', { class: 'readout big' });
    const draw = () => {
      const z = ZC[cf], m = kind === 'm', se = m ? Y.sd / Math.sqrt(n) : Math.sqrt(p * (1 - p) / n), est = m ? Y.mean : p, me = z * se, f = m ? (v) => F(v, Y.dec + 1) : (v) => pc(v), w = 2.9 * (m ? Y.sd : Math.sqrt(p * (1 - p))) / Math.sqrt(30);
      const c = chart({ h: 130, m: { t: 14, r: 16, b: 44, l: 16 }, x: [est - w * 1.25, est + w * 1.25], y: [0, 1], yTicks: [], xFmt: m ? undefined : (v) => pc(v, 0), xLabel: m ? tx(`media de ${Y.short} (${Y.unit})`, `mean of ${Y.short} (${Y.unit})`) : tx('porcentaje que cumple la condición', 'percentage meeting the condition') });
      drawCI(c, est, me, 50, { fmt: f }); host.innerHTML = ''; host.appendChild(c.svg);
      row.innerHTML = ''; row.append(stat(tx('Estimación', 'Estimate'), f(est)), stat(tx('Error estándar', 'Standard error'), m ? F(se, Y.dec + 2) : F(se * 100, 2) + tx(' puntos', ' points')), stat(tx('Margen de error', 'Margin of error'), '±' + (m ? F(me, Y.dec + 1) : F(me * 100, 1) + tx(' puntos', ' points'))));
      say.innerHTML = m ? tx(`Con ${cf}% de confianza, la media de ${Y.name} estaría entre <b>${f(est - me)}</b> y <b>${f(est + me)}</b> ${Y.unit}.`, `With ${cf}% confidence, the mean of ${Y.name} would be between <b>${f(est - me)}</b> and <b>${f(est + me)}</b> ${Y.unit}.`)
        : tx(`Con ${cf}% de confianza, entre <b>${f(est - me)}</b> y <b>${f(est + me)}</b> cumple "${T.cat2.event}".`, `With ${cf}% confidence, between <b>${f(est - me)}</b> and <b>${f(est + me)}</b> meet "${T.cat2.event}".`);
    };
    draw();
    return dcard(1, tx('Más precisión o más confianza', 'More precision or more confidence'),
      lead(tx('El ancho del intervalo depende de dos decisiones: cuántos casos tienes y cuánta confianza exiges. Cámbialas y mira qué ocurre.', 'The width of the interval depends on two decisions: how many cases you have and how much confidence you demand. Change them and see what happens.')),
      h('div', { class: 'hook-segs' }, seg([['m', tx('Una media', 'A mean')], ['p', tx('Un porcentaje', 'A percentage')]], 'm', (k) => { kind = k; draw(); }), seg([80, 90, 95, 99].map((k) => [k, k + '%']), 95, (k) => { cf = k; draw(); })),
      h('div', { class: 'controls' }, slider({ label: tx('Tamaño de muestra n', 'Sample size n'), min: 30, max: 2000, step: 10, value: n, fmt: (v) => F(v, 0), onInput: (v) => { n = v; draw(); } })), host, row, say,
      table([tx('Si…', 'If…'), tx('El intervalo', 'The interval')], [[tx('Aumenta la muestra', 'The sample grows'), tx('se angosta: más precisión', 'narrows: more precision')], [tx('Exiges más confianza', 'You demand more confidence'), tx('se ensancha: menos precisión', 'widens: less precision')], [tx('Los casos son más variados', 'Cases are more varied'), tx('se ensancha', 'widens')]]),
      callout('note', tx('<b>¿Por qué no usar siempre 99%?</b> Porque la seguridad extra se paga con un rango más vago. "Entre 0% y 100%" es 100% seguro, y no dice nada. El 95% es una convención, no una ley.', '<b>Why not always use 99%?</b> Because the extra certainty is paid for with a vaguer range. "Between 0% and 100%" is 100% certain, and says nothing. 95% is a convention, not a law.')));
  }

  // ---------- Simulador ----------
  function simCard(T) {
    const Y = T.y; let n = 40, cf = 95, seed = 3, tot = 0, hit = 0; const host = h('div'), row = h('div', { class: 'stats-row' }), say = h('p', { class: 'readout big' });
    const draw = (fresh) => {
      if (fresh) { tot = 0; hit = 0; }
      const r = Stats.rng(seed * 101 + n), tc = Stats.tInv(1 - (1 - cf / 100) / 2, n - 1), K = Array.from({ length: 100 }, () => { const v = Array.from({ length: n }, () => r.normal(Y.mean, Y.sd)), m = Stats.mean(v), e = tc * Stats.sd(v) / Math.sqrt(n); return [m, e]; });
      const w = 5.2 * Y.sd / Math.sqrt(n), c = chart({ x: [0, 100], y: [Y.mean - w, Y.mean + w], h: 300, xTicks: [], yFmt: (v) => F(v, Y.dec), xLabel: tx('100 muestras distintas', '100 different samples'), yLabel: Y.short }); let ok = 0;
      K.forEach(([m, e], i) => { const good = Math.abs(m - Y.mean) <= e; ok += good; const cl = (v) => Math.min(Y.mean + w, Math.max(Y.mean - w, v)); c.plot.append(s('line', { class: 'ci-l' + (good ? '' : ' miss'), x1: c.X(i + 0.5), x2: c.X(i + 0.5), y1: c.Y(cl(m - e)), y2: c.Y(cl(m + e)), tip: { tag: good ? tx('Contiene la media real', 'Contains the true mean') : tx('No la contiene', 'Does not contain it'), title: `${F(m - e, Y.dec + 1)}${tx(' a ', ' to ')}${F(m + e, Y.dec + 1)}`, body: '' } }), s('circle', { class: 'ci-m' + (good ? '' : ' miss'), cx: c.X(i + 0.5), cy: c.Y(m), r: 2 })); });
      c.plot.appendChild(s('line', { class: 'mean-line', x1: c.X(0), x2: c.X(100), y1: c.Y(Y.mean), y2: c.Y(Y.mean) }));
      tot += 100; hit += ok; host.innerHTML = ''; host.appendChild(c.svg); row.innerHTML = '';
      row.append(stat(tx('Aciertan en esta tanda', 'Hits in this round'), tx(`${ok} de 100`, `${ok} of 100`)), stat(tx('Total acumulado', 'Running total'), tx(`${F(hit, 0)} de ${F(tot, 0)}`, `${F(hit, 0)} of ${F(tot, 0)}`)), stat(tx('Porcentaje de aciertos', 'Hit rate'), pc(hit / tot)));
      say.innerHTML = tx(`Cada línea vertical es el intervalo de una muestra de ${n} casos. Las <b>de color naranja</b> no contienen la media real (línea horizontal): fallaron ${100 - ok}. A la larga, falla cerca del ${100 - cf}%.`, `Each vertical line is the interval from a sample of ${n} cases. The <b>orange ones</b> do not contain the true mean (horizontal line): ${100 - ok} missed. In the long run, about ${100 - cf}% miss.`);
    };
    draw(true);
    return dcard(1, tx('Qué significa realmente el 95%', 'What the 95% really means'),
      lead(tx('Imagina que conocemos la media real y repetimos el estudio 100 veces. Cada vez calculamos un intervalo. ¿Cuántos la contienen?', 'Imagine we know the true mean and repeat the study 100 times. Each time we calculate an interval. How many contain it?')),
      h('div', { class: 'hook-segs' }, seg([80, 90, 95, 99].map((k) => [k, k + '%']), 95, (k) => { cf = k; draw(true); }), button(tx('Repetir con otras 100 muestras', 'Repeat with another 100 samples'), () => { seed++; draw(); }, 'primary')),
      h('div', { class: 'controls' }, slider({ label: tx('Casos en cada muestra', 'Cases in each sample'), min: 10, max: 300, step: 10, value: n, onInput: (v) => { n = v; draw(true); } })), host, row, say,
      callout('note', tx('<b>En la vida real sólo tienes una de esas líneas, y no sabes de qué color es.</b> Confías en ella porque el método acierta 95 de cada 100 veces.', '<b>In real life you only have one of those lines, and you do not know its color.</b> You trust it because the method is right 95 times out of 100.')));
  }

  // ---------- Cómo leerlo ----------
  function readCard(T) {
    const Y = T.y, a = F(Y.mean - 0.1 * Y.sd, Y.dec), b = F(Y.mean + 0.1 * Y.sd, Y.dec);
    return dcard(1, tx('Cómo leerlo, y cómo no', 'How to read it, and how not to'), lead(tx(`Un estudio informa: "la media de ${Y.name} es ${F(Y.mean, Y.dec)} (IC 95%: ${a}–${b})".`, `A study reports: "the mean of ${Y.name} is ${F(Y.mean, Y.dec)} (95% CI: ${a}–${b})".`)),
      table([tx('Lectura', 'Reading'), tx('¿Correcta?', 'Correct?'), tx('Por qué', 'Why')], [
        [tx(`Valores entre ${a} y ${b} son compatibles con los datos`, `Values between ${a} and ${b} are compatible with the data`), tx('✓ Sí', '✓ Yes'), tx('Es la lectura más útil y segura', 'It is the most useful and safest reading')],
        [tx('El método usado acierta en el 95% de las muestras', 'The method used is right in 95% of samples'), tx('✓ Sí', '✓ Yes'), tx('Es la definición exacta', 'It is the exact definition')],
        [tx(`El 95% de los casos está entre ${a} y ${b}`, `95% of cases are between ${a} and ${b}`), '✗ No', tx('El intervalo es sobre la <b>media</b>, no sobre las personas', 'The interval is about the <b>mean</b>, not about people')],
        [tx('Hay 95% de probabilidad de que la media real esté en este intervalo', 'There is a 95% probability that the true mean is in this interval'), '✗ No', tx('Es muy común, pero la media real es fija: este intervalo ya la contiene o no', 'Very common, but the true mean is fixed: this interval either contains it or does not')],
        [tx('Si repito el estudio, la nueva media caerá aquí el 95% de las veces', 'If I repeat the study, the new mean will fall here 95% of the time'), '✗ No', tx('La nueva muestra también varía: ocurre menos veces', 'The new sample also varies: it happens less often')]]));
  }

  // ---------- Paso a paso ----------
  function stepsCard(T) {
    return steps({ lead: tx('De los datos al intervalo, y del margen deseado al número de casos.', 'From the data to the interval, and from the desired margin to the number of cases.'), tabs: [
      { label: tx('Intervalo de una media', 'Interval for a mean'), intro: tx(`Una muestra aleatoria de <b>64</b> ${T.pop.units} tarda en promedio <b>42 minutos</b> en llegar a su destino, con una desviación estándar de <b>16</b>.`, `A random sample of <b>64</b> ${T.pop.units} takes <b>42 minutes</b> on average to reach their destination, with a standard deviation of <b>16</b>.`), steps: [
        { t: tx('Calcula el error estándar.', 'Calculate the standard error.'), r: tx('16 / √64 = 16 / 8 = <b>2 minutos</b>', '16 / √64 = 16 / 8 = <b>2 minutes</b>') },
        { t: tx('Calcula el margen de error al 95%.', 'Calculate the 95% margin of error.'), r: tx('1,96 × 2 = <b>3,9 minutos</b>', '1.96 × 2 = <b>3.9 minutes</b>') },
        { t: tx('Resta y suma el margen a la media.', 'Subtract the margin from the mean and add it.'), r: tx('42 − 3,9 = <b>38,1</b> y 42 + 3,9 = <b>45,9</b>', '42 − 3.9 = <b>38.1</b> and 42 + 3.9 = <b>45.9</b>') },
        { t: tx('El municipio afirma que el promedio es 35 minutos. ¿Es compatible con estos datos?', 'The municipality claims that the average is 35 minutes. Is that compatible with these data?'), r: tx('No: 35 queda <b>fuera</b> del intervalo. Los datos apuntan a un tiempo mayor. Esta comparación es la base de las <a href="#logica">pruebas de hipótesis</a>.', 'No: 35 falls <b>outside</b> the interval. The data point to a longer time. This comparison is the basis of <a href="#logica">hypothesis tests</a>.') }] },
      { label: tx('Cuántos casos necesito', 'How many cases I need'), intro: tx('Quieres estimar un porcentaje con un margen de error de <b>±4 puntos</b> y 95% de confianza. ¿A cuántas personas debes encuestar?', 'You want to estimate a percentage with a margin of error of <b>±4 points</b> and 95% confidence. How many people should you survey?'), steps: [
        { t: tx('Si no tienes idea del resultado, supón 50%: es el caso que exige más personas.', 'If you have no idea of the result, assume 50%: it is the case that requires the most people.'), r: '0.5 × 0.5 = <b>0.25</b>'.replace(/\./g, tx(',', '.')) },
        { t: tx('Divide el valor crítico por el margen, en proporción.', 'Divide the critical value by the margin, as a proportion.'), r: tx('1,96 / 0,04 = <b>49</b>', '1.96 / 0.04 = <b>49</b>') },
        { t: tx('Eleva al cuadrado y multiplica por 0,25.', 'Square it and multiply by 0.25.'), r: tx('49² × 0,25 = 2.401 × 0,25 = <b>600,25</b>', '49² × 0.25 = 2,401 × 0.25 = <b>600.25</b>') },
        { t: tx('Redondea siempre hacia arriba.', 'Always round up.'), r: tx('<b>601 respuestas</b>. Como no todas las personas contestan, hay que contactar a más.', '<b>601 responses</b>. Since not everyone answers, you need to contact more people.') }] }] });
  }

  // ---------- Practica ----------
  function practiceCard(T) {
    return practice([
      { type: 'num', title: tx('Calcular un margen de error', 'Calculate a margin of error'), question: tx('El error estándar de una media es <b>5</b>. ¿Cuál es el margen de error al 95%?', 'The standard error of a mean is <b>5</b>. What is the 95% margin of error?'), answer: 9.8, tol: 0.21, hint: tx('Multiplica por 1,96.', 'Multiply by 1.96.'), why: tx('1,96 × 5 = 9,8. Usar 2 en vez de 1,96 (10) también es una buena aproximación.', '1.96 × 5 = 9.8. Using 2 instead of 1.96 (10) is also a good approximation.'), wrong: [[5, tx('Ese es el error estándar. Falta multiplicarlo por el valor crítico.', 'That is the standard error. You still need to multiply it by the critical value.')], [19.6, tx('Ese es el ancho total del intervalo. El margen es la mitad.', 'That is the full width of the interval. The margin is half of it.')]] },
      { type: 'opt', title: tx('Interpretar un intervalo', 'Interpret an interval'), question: tx(`Un estudio con ${T.pop.units} informa una diferencia entre dos grupos de 3 puntos (IC 95%: −1 a 7). ¿Qué conclusión es correcta?`, `A study of ${T.pop.units} reports a difference between two groups of 3 points (95% CI: −1 to 7). Which conclusion is correct?`), options: shuffle([
        { text: tx('Los datos son compatibles con que no haya diferencia, pero también con una de hasta 7 puntos.', 'The data are compatible with no difference, but also with one of up to 7 points.'), correct: true, why: tx('El 0 está dentro del intervalo, y también valores importantes. Faltan datos para decidir.', '0 is inside the interval, and so are substantial values. More data are needed to decide.') },
        { text: tx('Está demostrado que no hay diferencia.', 'It is proven that there is no difference.'), why: tx('Que el 0 sea posible no significa que sea cierto. También lo son 3, 5 o 7 puntos.', 'That 0 is possible does not mean it is true. So are 3, 5 or 7 points.') },
        { text: tx('La diferencia real es de 3 puntos.', 'The true difference is 3 points.'), why: tx('3 es la estimación. El valor real podría ser otro dentro del intervalo.', '3 is the estimate. The true value could be another within the interval.') }], 4) },
      { type: 'opt', title: tx('Precisión y confianza', 'Precision and confidence'), question: tx('Con los mismos datos, pasas de un intervalo del 95% a uno del 99%. ¿Qué ocurre?', 'With the same data, you go from a 95% interval to a 99% one. What happens?'), options: shuffle([
        { text: tx('Se ensancha.', 'It widens.'), correct: true, why: tx('Para acertar más seguido hay que abarcar más valores: el valor crítico sube de 1,96 a 2,58.', 'To be right more often you need to cover more values: the critical value rises from 1.96 to 2.58.') },
        { text: tx('Se angosta, porque es más preciso.', 'It narrows, because it is more precise.'), why: tx('Más confianza no es más precisión: es lo contrario, si la muestra no cambia.', 'More confidence is not more precision: it is the opposite, if the sample does not change.') },
        { text: tx('No cambia, porque los datos son los mismos.', 'It does not change, because the data are the same.'), why: tx('La estimación y el error estándar no cambian, pero el valor crítico sí.', 'The estimate and the standard error do not change, but the critical value does.') }], 9) },
      { type: 'opt', title: tx('Comparar dos estudios', 'Compare two studies'), question: tx('El estudio A informa 40% (IC 95%: 30–50) y el estudio B, 44% (IC 95%: 42–46). ¿Qué se puede decir?', 'Study A reports 40% (95% CI: 30–50) and study B, 44% (95% CI: 42–46). What can be said?'), options: shuffle([
        { text: tx('Son compatibles, y B es bastante más preciso.', 'They are compatible, and B is considerably more precise.'), correct: true, why: tx('El intervalo de B cae dentro del de A. B seguramente tuvo muchos más casos.', "B's interval falls inside A's. B surely had many more cases.") },
        { text: tx('Se contradicen, porque dan porcentajes distintos.', 'They contradict each other, because they give different percentages.'), why: tx('Dos muestras casi nunca dan el mismo número. Lo que importa es si sus intervalos son compatibles.', 'Two samples almost never give the same number. What matters is whether their intervals are compatible.') },
        { text: tx('A es mejor, porque abarca más valores.', 'A is better, because it covers more values.'), why: tx('Un intervalo ancho indica más incertidumbre, no más calidad.', 'A wide interval indicates more uncertainty, not more quality.') }], 14) },
      { type: 'opt', title: tx('Detectar el error', 'Spot the error'), question: tx('Una encuesta voluntaria en la web de un diario (n = 20.000) informa: "62% a favor, con un margen de error de ±0,7 puntos". ¿Qué falla?', 'A voluntary poll on a newspaper website (n = 20,000) reports: "62% in favor, with a margin of error of ±0.7 points". What is wrong?'), options: shuffle([
        { text: tx('La muestra no es aleatoria: el margen de error no incluye el sesgo de quién decide responder.', 'The sample is not random: the margin of error does not include the bias of who chooses to answer.'), correct: true, why: tx('La fórmula está bien calculada, pero supone un sorteo. Aquí da una falsa sensación de precisión.', 'The formula is calculated correctly, but assumes a random draw. Here it gives a false sense of precision.') },
        { text: tx('El margen está mal calculado: debería ser de ±3 puntos.', 'The margin is miscalculated: it should be ±3 points.'), why: tx('±3 corresponde a unos 1.000 casos. Con 20.000 el cálculo da ±0,7.', '±3 corresponds to about 1,000 cases. With 20,000 the calculation gives ±0.7.') },
        { text: tx('Con 20.000 respuestas ya no hace falta margen de error.', 'With 20,000 responses a margin of error is no longer needed.'), why: tx('Siempre hay error de muestreo, aunque sea pequeño. El problema principal aquí es el sesgo.', 'There is always sampling error, even if small. The main problem here is bias.') }], 18) },
    ]);
  }

  register({
    id: 'intervalos', num: 6, group: 'learn', title: tx('Intervalos de confianza', 'Confidence intervals'),
    subtitle: () => tx('Cómo pasar de un número único a un <b>rango de valores compatibles con los datos</b>, y cómo leerlo sin equivocarse.', 'How to go from a single number to a <b>range of values compatible with the data</b>, and how to read it correctly.'),
    hook: hookCard,
    render(el, T) { el.append(anatomyCard(), simCard(T), calcCard(T), readCard(T), stepsCard(T), fichas(Fichas.intervalos(T)), practiceCard(T)); },
  });
})();
