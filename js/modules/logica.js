(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, callout, depth, dcard, button, table, hook, steps, fichas, practice, judge, drawHist, vline } = App;
  const F = Stats.fmt;

  // P(al menos k caras) con una moneda justa y 20 lanzamientos
  const C20 = [1]; for (let i = 1; i <= 20; i++) C20[i] = C20[i - 1] * (21 - i) / i;
  const pCoin = (k) => { const d = Math.abs(k - 10); let t = 0; for (let i = 0; i <= 20; i++) if (Math.abs(i - 10) >= d) t += C20[i]; return t / 2 ** 20; };

  function hookCard() {
    let k = 16, all = [], r = Stats.rng(12); const host = h('div'), say = h('p', { class: 'hook-a' });
    const draw = () => {
      const cnt = Array(21).fill(0); all.forEach((v) => { cnt[v]++; }); const ext = all.filter((v) => Math.abs(v - 10) >= Math.abs(k - 10)).length;
      const c = chart({ x: [-0.5, 20.5], y: [0, Math.max(4, ...cnt) * 1.15], h: 230, xTicks: [0, 5, 10, 15, 20], yTicks: [], m: { t: 14, r: 16, b: 44, l: 16 }, xLabel: tx('caras en 20 lanzamientos de una moneda justa', 'heads in 20 tosses of a fair coin') });
      drawHist(c, cnt.map((n, i) => ({ n, x0: i - 0.45, x1: i + 0.45, i })), { cls: (b) => (Math.abs(b.i - 10) >= Math.abs(k - 10) ? 'seg2' : 'seg0') }); vline(c, k, 'mean-line thin', tx(`nuestra moneda: ${k}`, `our coin: ${k}`), null, 0, k > 12 ? 'izq' : 'der');
      host.innerHTML = ''; host.appendChild(c.svg);
      say.innerHTML = !all.length ? tx('Lanza una moneda justa muchas veces y mira cuántas caras salen <b>sólo por azar</b>.', 'Toss a fair coin many times and see how many heads come up <b>by chance alone</b>.')
        : all.length < 500 ? tx(`Llevas <b>${all.length}</b> ${all.length === 1 ? 'tanda' : 'tandas'} de 20 lanzamientos. Prueba con 1.000 para ver el patrón.`, `You have <b>${all.length}</b> ${all.length === 1 ? 'round' : 'rounds'} of 20 tosses. Try 1,000 to see the pattern.`)
        : tx(`Una moneda justa dio un resultado tan extremo como ${k} (en naranja) en <b>${F(ext, 0)} de ${F(all.length, 0)}</b> tandas: el ${F(ext / all.length * 100, 1)}%. La probabilidad exacta es ${F(pCoin(k) * 100, 1)}%. ${pCoin(k) < 0.05 ? '<b>Es tan raro que sospechamos de la moneda.</b>' : '<b>No es tan raro: no hay motivo para sospechar.</b>'} Ese porcentaje es el <b>valor p</b>.`, `A fair coin gave a result as extreme as ${k} (in orange) in <b>${F(ext, 0)} of ${F(all.length, 0)}</b> rounds: ${F(ext / all.length * 100, 1)}%. The exact probability is ${F(pCoin(k) * 100, 1)}%. ${pCoin(k) < 0.05 ? '<b>That is so unusual that we suspect the coin.</b>' : '<b>That is not so unusual: there is no reason for suspicion.</b>'} That percentage is the <b>p-value</b>.`);
    };
    const toss = (n) => { if (all.length < 20000) for (let j = 0; j < n; j++) { let t = 0; for (let i = 0; i < 20; i++) t += r() < 0.5 ? 1 : 0; all.push(t); } draw(); };
    draw();
    return hook({ question: tx('Una moneda sale cara 16 veces de 20. ¿Está cargada?', 'A coin comes up heads 16 times out of 20. Is it loaded?'),
      lead: tx('Una moneda justa también puede dar resultados desbalanceados. La pregunta es <b>cada cuánto</b> ocurre algo así.', 'A fair coin can also give unbalanced results. The question is <b>how often</b> something like this happens.'),
      visual: h('div', null, h('div', { class: 'controls' }, slider({ label: tx('Caras que salieron en nuestra moneda', 'Heads our coin gave'), min: 10, max: 20, step: 1, value: k, onInput: (v) => { k = v; draw(); } })),
        h('div', { class: 'btn-row' }, button(tx('Una tanda de 20 lanzamientos', 'One round of 20 tosses'), () => toss(1)), button(tx('1.000 tandas', '1,000 rounds'), () => toss(1000), 'primary')), host, say),
      others: [tx('¿Este programa social tuvo efecto?', 'Did this social program have an effect?'), tx('¿La diferencia entre dos grupos es real o es azar?', 'Is the difference between two groups real or is it chance?'), tx('¿Qué significa que un resultado sea "significativo"?', 'What does it mean for a result to be "significant"?')] });
  }

  const trialCard = () => dcard(1, tx('La idea: un juicio', 'The idea: a trial'),
    lead(tx('Una prueba de hipótesis funciona como un juicio penal: se parte suponiendo inocencia, y sólo una evidencia fuerte cambia esa posición.', 'A hypothesis test works like a criminal trial: it starts by assuming innocence, and only strong evidence changes that position.')),
    table([tx('En un juicio', 'In a trial'), tx('En una prueba', 'In a test')], [
      [tx('Se presume la inocencia', 'Innocence is presumed'), tx('Se supone que <b>no hay efecto</b> (H₀)', 'We assume there is <b>no effect</b> (H₀)')],
      [tx('La fiscalía reúne evidencia', 'The prosecution gathers evidence'), tx('Recogemos datos de una muestra', 'We collect data from a sample')],
      [tx('¿Es creíble esta evidencia si fuera inocente?', 'Would this evidence be credible if they were innocent?'), tx('¿Qué tan raros serían estos datos sin efecto? (<b>valor p</b>)', 'How unusual would these data be with no effect? (<b>p-value</b>)')],
      [tx('Culpable "más allá de toda duda razonable"', 'Guilty "beyond reasonable doubt"'), tx('Se rechaza H₀ si p es menor que un límite (α)', 'H₀ is rejected if p is below a limit (α)')],
      [tx('"No culpable" no significa inocente', '"Not guilty" does not mean innocent'), tx('"No rechazar H₀" no prueba que no haya efecto', '"Not rejecting H₀" does not prove that there is no effect')]]));

  const notCard = () => dcard(1, tx('Qué dice y qué no dice el valor p', 'What the p-value says and does not say'),
    lead(tx('Un estudio obtiene <b>p = 0,03</b>. Decide si cada lectura es correcta. Son confusiones frecuentes, también en artículos publicados.', 'A study obtains <b>p = 0.03</b>. Decide whether each reading is correct. These are common confusions, also in published articles.')),
    judge([
      [tx('Si no hubiera efecto, un resultado así o más extremo ocurriría el 3% de las veces.', 'If there were no effect, a result this extreme or more would occur 3% of the time.'), true, tx('Es la definición: parte de suponer que no hay efecto.', 'It is the definition: it starts by assuming there is no effect.')],
      [tx('Hay 3% de probabilidad de que H₀ sea cierta.', 'There is a 3% probability that H₀ is true.'), false, tx('El valor p se calcula <i>suponiendo</i> que H₀ es cierta. No puede medir su probabilidad.', 'The p-value is calculated <i>assuming</i> that H₀ is true. It cannot measure its probability.')],
      [tx('El efecto es grande.', 'The effect is large.'), false, tx('Con muchos casos, un efecto mínimo también da un p pequeño. Para la magnitud se usa un tamaño del efecto.', 'With many cases, a tiny effect also gives a small p. An effect size is used for magnitude.')],
      [tx('Si repito el estudio, tengo 97% de probabilidad de obtener lo mismo.', 'If I repeat the study, I have a 97% probability of getting the same.'), false, tx('Eso depende de la potencia del nuevo estudio, y suele ser bastante menor.', 'That depends on the power of the new study, and is usually much lower.')],
      [tx('Un estudio con p = 0,06 demostraría que no hay efecto.', 'A study with p = 0.06 would show that there is no effect.'), false, tx('No alcanzar el límite no demuestra ausencia de efecto. Además, 0,06 y 0,04 son evidencias casi iguales.', 'Not reaching the limit does not demonstrate the absence of an effect. Also, 0.06 and 0.04 are almost the same evidence.')],
      [tx('El resultado es confiable aunque la muestra esté sesgada.', 'The result is reliable even if the sample is biased.'), false, tx('El valor p sólo considera el azar. No detecta sesgos ni preguntas mal hechas.', 'The p-value only considers chance. It does not detect bias or badly worded questions.')]]));

  const stepsCard = () => steps({ lead: tx('Los cinco pasos son iguales en todas las pruebas del sitio. Sólo cambia el estadístico.', 'The five steps are the same in every test on the site. Only the statistic changes.'), tabs: [
    { label: tx('Una media', 'One mean'), intro: tx('Un municipio afirma que el traslado al trabajo dura en promedio <b>40 minutos</b>. Una muestra aleatoria de <b>100</b> personas da una media de <b>43</b>, con desviación estándar <b>15</b>.', 'A municipality claims that commuting takes <b>40 minutes</b> on average. A random sample of <b>100</b> people gives a mean of <b>43</b>, with a standard deviation of <b>15</b>.'), steps: [
      { t: tx('Escribe las hipótesis.', 'Write the hypotheses.'), r: tx('H₀: la media es 40. H₁: la media no es 40.', 'H₀: the mean is 40. H₁: the mean is not 40.') },
      { t: tx('Elige α antes de mirar los datos.', 'Choose α before looking at the data.'), r: 'α = ' + F(0.05, 2) },
      { t: tx('Calcula el estadístico: la distancia a H₀, medida en errores estándar.', 'Calculate the statistic: the distance from H₀, measured in standard errors.'), r: tx('Error estándar = 15 / √100 = 1,5. Entonces z = (43 − 40) / 1,5 = <b>2,0</b>', 'Standard error = 15 / √100 = 1.5. So z = (43 − 40) / 1.5 = <b>2.0</b>') },
      { t: tx('Obtén el valor p: el área de las dos colas más allá de ±2,0.', 'Get the p-value: the area of the two tails beyond ±2.0.'), r: tx('p ≈ <b>0,046</b> (0,048 si se usa la distribución t)', 'p ≈ <b>0.046</b> (0.048 using the t distribution)') },
      { t: tx('Decide, e informa también la magnitud.', 'Decide, and report the magnitude too.'), r: tx('p < 0,05: rechazamos H₀. El traslado dura unos 3 minutos más de lo que dice el municipio (IC 95%: 0,1 a 5,9). Es una diferencia pequeña y estimada con poca precisión.', 'p < 0.05: we reject H₀. Commuting takes about 3 minutes longer than the municipality says (95% CI: 0.1 to 5.9). It is a small difference, estimated with little precision.') }] },
    { label: tx('La moneda', 'The coin'), intro: tx('Volvamos al ejemplo inicial: <b>16 caras en 20 lanzamientos</b>.', 'Back to the opening example: <b>16 heads in 20 tosses</b>.'), steps: [
      { t: tx('Escribe las hipótesis.', 'Write the hypotheses.'), r: tx('H₀: la probabilidad de cara es 0,5. H₁: no es 0,5.', 'H₀: the probability of heads is 0.5. H₁: it is not 0.5.') },
      { t: tx('¿Qué esperaríamos si H₀ fuera cierta?', 'What would we expect if H₀ were true?'), r: tx('20 × 0,5 = <b>10 caras</b>. Obtuvimos 6 más.', '20 × 0.5 = <b>10 heads</b>. We got 6 more.') },
      { t: tx('¿Qué resultados son igual de extremos o más?', 'Which results are as extreme or more?'), r: tx('16 caras o más, y también 4 o menos: una moneda puede estar cargada hacia cualquier lado.', '16 heads or more, and also 4 or fewer: a coin can be loaded either way.') },
      { t: tx('Suma sus probabilidades.', 'Add up their probabilities.'), r: tx('0,0059 + 0,0059 = <b>0,012</b>', '0.0059 + 0.0059 = <b>0.012</b>') },
      { t: tx('Decide.', 'Decide.'), r: tx('p < 0,05: rechazamos H₀. Hay evidencia de que la moneda no es justa, aunque una moneda justa haría algo así cerca de 1 de cada 85 veces.', 'p < 0.05: we reject H₀. There is evidence that the coin is not fair, although a fair coin would do something like this about 1 in 85 times.') }] }] });

  const practiceCard = (T, EX1) => practice([
    { type: 'num', title: tx('Calcular un estadístico', 'Calculate a statistic'), question: tx('Según H₀ la media es <b>50</b>. La muestra da <b>52</b>, con un error estándar de <b>0,8</b>. ¿Cuánto vale z?', 'According to H₀ the mean is <b>50</b>. The sample gives <b>52</b>, with a standard error of <b>0.8</b>. What is z?'), answer: 2.5, hint: tx('Resta el valor de H₀ y divide por el error estándar.', 'Subtract the H₀ value and divide by the standard error.'), why: tx('(52 − 50) / 0,8 = 2,5. Supera 1,96, así que se rechaza H₀ al 5%.', '(52 − 50) / 0.8 = 2.5. It exceeds 1.96, so H₀ is rejected at 5%.'), wrong: [[2, tx('Esa es la diferencia. Falta dividirla por el error estándar.', 'That is the difference. You still need to divide it by the standard error.')]] },
    { type: 'opt', title: tx('Interpretar un resultado', 'Interpret a result'), question: tx('Un programa de tutorías se evalúa con 25 estudiantes: p = 0,21. ¿Qué conclusión es correcta?', 'A tutoring program is evaluated with 25 students: p = 0.21. Which conclusion is correct?'), options: shuffle([
      { text: tx('No hay evidencia suficiente de un efecto, y con tan pocos casos era difícil detectarlo.', 'There is not enough evidence of an effect, and with so few cases it was hard to detect.'), correct: true, why: tx('Conviene mirar el intervalo de confianza: seguramente incluye el cero y también efectos importantes.', 'It is worth looking at the confidence interval: it surely includes zero and also substantial effects.') },
      { text: tx('El programa no sirve.', 'The program does not work.'), why: tx('No rechazar H₀ no demuestra que no haya efecto.', 'Not rejecting H₀ does not show that there is no effect.') },
      { text: tx('Hay 21% de probabilidad de que el programa funcione.', 'There is a 21% probability that the program works.'), why: tx('El valor p no es la probabilidad de ninguna hipótesis.', 'The p-value is not the probability of any hypothesis.') }], 6) },
    { type: 'opt', title: tx('Reconocer el error', 'Identify the error'), question: tx('Un estudio concluye que una política reduce el delito. Años después se comprueba que nunca tuvo efecto. ¿Qué error se cometió?', 'A study concludes that a policy reduces crime. Years later it is shown that it never had an effect. Which error was made?'), options: shuffle([
      { text: tx('Error tipo I (falso positivo)', 'Type I error (false positive)'), correct: true, why: tx('Se rechazó H₀ cuando era cierta: una falsa alarma.', 'H₀ was rejected when it was true: a false alarm.') },
      { text: tx('Error tipo II (falso negativo)', 'Type II error (false negative)'), why: tx('Sería lo contrario: no detectar un efecto que sí existe.', 'That would be the opposite: failing to detect an effect that does exist.') },
      { text: tx('Error estándar', 'Standard error'), why: tx('El error estándar no es una equivocación: mide cuánto varía una estimación.', 'The standard error is not a mistake: it measures how much an estimate varies.') }], 11) },
    EX1,
    { type: 'opt', title: tx('Detectar el problema', 'Spot the problem'), question: tx('Un equipo prueba 20 hipótesis y publica sólo la única con p < 0,05. ¿Qué falla?', 'A team tests 20 hypotheses and publishes only the single one with p < 0.05. What is wrong?'), options: shuffle([
      { text: tx('Aunque no hubiera ningún efecto, se esperaría cerca de un resultado significativo en 20 pruebas.', 'Even if there were no effect at all, about one significant result would be expected in 20 tests.'), correct: true, why: tx('20 × 0,05 = 1. Hay que informar todas las pruebas y corregir por su número.', '20 × 0.05 = 1. All tests should be reported and their number corrected for.') },
      { text: tx('Nada: el resultado cumple el criterio.', 'Nothing: the result meets the criterion.'), why: tx('El límite de 5% vale para una sola prueba, no para la mejor de 20.', 'The 5% limit applies to a single test, not to the best of 20.') },
      { text: tx('Debió usar α = 0,10.', 'It should have used α = 0.10.'), why: tx('Eso aumentaría todavía más las falsas alarmas.', 'That would increase false alarms even more.') }], 14) }]);

  register({
    hook: hookCard,
    id: 'logica',
    subtitle: (T) => tx(`Toda prueba estadística responde la misma pregunta: <b>¿lo que vemos en la muestra podría ser sólo azar?</b> Aquí lo aprendemos con la diferencia de ${T.y.short} entre ${T.group.a} y ${T.group.b}.`, `Every statistical test answers the same question: <b>could what we see in the sample be just chance?</b> Here we learn it with the difference in ${T.y.short} between ${T.group.a} and ${T.group.b}.`),
    render(el, T) {
      const Y = T.y, fy = (v) => F(v, Math.max(1, Y.dec));

      el.appendChild(trialCard());

      // ---- 1. Las piezas ----
      el.appendChild(depth(1, card(tx('Las piezas de una prueba', 'The pieces of a test'),
        lead(tx('Cinco ideas que se repiten en <b>todas</b> las pruebas del sitio (t, χ², correlación, regresión...). Pasa el mouse sobre cada una.', 'Five ideas that recur in <b>all</b> the tests on the site (t, χ², correlation, regression...). Hover over each one.')),
        h('div', { class: 'steps' }, [
          ['1', tx('Hipótesis nula (H₀)', 'Null hypothesis (H₀)'), tx(`La postura "aburrida": no hay diferencia ni relación. Ej.: ${T.group.a} y ${T.group.b} tienen el mismo promedio de ${Y.short} en la población.`, `The "boring" position: there is no difference or relationship. E.g.: ${T.group.a} and ${T.group.b} have the same average ${Y.short} in the population.`), tx('Es la que se pone a prueba. Nunca la "demostramos": sólo podemos rechazarla o no.', 'It is the one put to the test. We never "prove" it: we can only reject it or not.')],
          ['2', tx('Hipótesis alternativa (H₁)', 'Alternative hypothesis (H₁)'), tx(`Lo que sospechamos: sí hay diferencia. Ej.: el promedio de ${Y.short} difiere entre ${T.group.a} y ${T.group.b}.`, `What we suspect: there is a difference. E.g.: the average ${Y.short} differs between ${T.group.a} and ${T.group.b}.`), tx('Suele ser la hipótesis de investigación traducida a parámetros.', 'It is usually the research hypothesis translated into parameters.')],
          ['3', tx('Estadístico de prueba', 'Test statistic'), tx('Un número que resume qué tan lejos están los datos de lo que esperaría H₀ (t, χ², z, F...).', 'A number that summarizes how far the data are from what H₀ would expect (t, χ², z, F...).'), tx('Casi siempre tiene la forma: (lo observado − lo esperado bajo H₀) ÷ error estándar.', 'It almost always has the form: (observed − expected under H₀) ÷ standard error.')],
          ['4', tx('Valor p', 'p-value'), tx('Si H₀ fuera cierta, ¿qué tan probable sería obtener un resultado tan extremo como el nuestro, o más?', 'If H₀ were true, how likely would it be to get a result as extreme as ours, or more?'), tx('Un p pequeño significa: "esto sería muy raro si no hubiera efecto".', 'A small p means: "this would be very unusual if there were no effect".')],
          ['5', tx('Decisión con α', 'Decision with α'), tx('Fijamos de antemano un umbral α (usualmente 0,05). Si p < α, rechazamos H₀.', 'We set a threshold α in advance (usually 0.05). If p < α, we reject H₀.'), tx('α es la probabilidad de error tipo I que estamos dispuestos a aceptar.', 'α is the probability of a type I error we are willing to accept.')],
        ].map(([n, t, b, extra]) => h('div', { class: 'step', tip: { tag: tx('Paso ', 'Step ') + n, title: t, body: b + '<br><br>' + extra } }, h('span', { class: 'step-n' }, n), h('strong', null, t)))))));

      // ---- 2. El valor p visual ----
      const n = 50, se = Y.sd * Math.sqrt(2 / n);
      let diff = Y.sd * 0.3;
      const pBox = h('div'), pRead = h('div', { class: 'readout' });
      function drawP() {
        pBox.innerHTML = '';
        const z = diff / se, p = 2 * (1 - Stats.normCdf(Math.abs(z)));
        const c = chart({ x: [-4.2, 4.2], y: [0, 0.45], h: 250, xLabel: tx('estadístico z (diferencia ÷ error estándar)', 'z statistic (difference ÷ standard error)'), yLabel: tx('densidad', 'density'), yFmt: () => '' });
        const area = (a, b, cls, t) => { const pts = [[c.X(a), c.Y(0)]]; for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80; pts.push([c.X(x), c.Y(Stats.normPdf(x))]); } pts.push([c.X(b), c.Y(0)]); c.plot.appendChild(s('path', { d: pathFrom(pts) + 'Z', class: 'region ' + cls, tip: t })); };
        const az = Math.min(Math.abs(z), 4.2);
        area(-az, az, 'r-accept', { tag: tx('Bajo H₀', 'Under H₀'), title: tx('Resultados menos extremos que el nuestro', 'Results less extreme than ours'), body: tx(`Si no hubiera diferencia real, el ${F((1 - p) * 100, 1)}% de las muestras daría una diferencia más pequeña que la nuestra.`, `If there were no real difference, ${F((1 - p) * 100, 1)}% of samples would give a smaller difference than ours.`) });
        const tail = { tag: tx('Valor p', 'p-value'), title: `p ${Stats.eqP(p)}`, body: tx(`Área de <b>ambas colas</b>: la probabilidad de observar una diferencia de ${fy(Math.abs(diff))} ${Y.unit} o más (en cualquier dirección) <b>si H₀ fuera cierta</b>. ${p < 0.05 ? 'Es menor a 0,05: un resultado así sería raro bajo H₀ → rechazamos H₀.' : 'No es menor a 0,05: un resultado así es bastante esperable por azar → no rechazamos H₀.'}`, `Area of <b>both tails</b>: the probability of observing a difference of ${fy(Math.abs(diff))} ${Y.unit} or more (in either direction) <b>if H₀ were true</b>. ${p < 0.05 ? 'It is below 0.05: such a result would be unusual under H₀ → we reject H₀.' : 'It is not below 0.05: such a result is quite expected by chance → we do not reject H₀.'}`) };
        if (az < 4.2) { area(az, 4.2, 'r-reject', tail); area(-4.2, -az, 'r-reject', tail); }
        const pts = []; for (let i = 0; i <= 200; i++) { const x = -4.2 + 8.4 * i / 200; pts.push([c.X(x), c.Y(Stats.normPdf(x))]); }
        c.plot.appendChild(s('path', { d: pathFrom(pts), class: 'curve strong' }));
        c.plot.appendChild(s('line', { class: 'obs-line', x1: c.X(Math.max(-4.2, Math.min(4.2, z))), x2: c.X(Math.max(-4.2, Math.min(4.2, z))), y1: c.m.t, y2: c.Y(0), tip: { tag: tx('Nuestro resultado', 'Our result'), title: `z = ${F(z, 2)}`, body: tx(`Diferencia observada (${fy(diff)}) ÷ error estándar (${fy(se)}).`, `Observed difference (${fy(diff)}) ÷ standard error (${fy(se)}).`) } }));
        pBox.appendChild(c.svg);
        pRead.innerHTML = tx(`Diferencia observada: <b>${fy(diff)} ${Y.unit}</b> → z = <b>${F(z, 2)}</b> → valor p <b>${Stats.eqP(p)}</b> → ${p < 0.05 ? '<b style="color:var(--green)">rechazamos H₀</b>' : '<b>no rechazamos H₀</b>'}`, `Observed difference: <b>${fy(diff)} ${Y.unit}</b> → z = <b>${F(z, 2)}</b> → p-value = <b>${Stats.fmtP(p)}</b> → ${p < 0.05 ? '<b style="color:var(--green)">we reject H₀</b>' : '<b>we do not reject H₀</b>'}`);
      }
      drawP();
      el.appendChild(depth(1, card(tx('El valor p, visualmente', 'The p-value, visually'),
        lead(tx(`Imagina dos muestras de ${n} ${T.pop.units} cada una. La curva muestra qué diferencias esperaríamos <b>si H₀ fuera cierta</b> (sólo azar). Mueve la diferencia observada y mira cómo cambia el área de las colas: ese es el valor p.`, `Imagine two samples of ${n} ${T.pop.units} each. The curve shows which differences we would expect <b>if H₀ were true</b> (just chance). Move the observed difference and watch how the area of the tails changes: that is the p-value.`)),
        h('div', { class: 'controls' }, slider({ label: tx(`Diferencia observada en ${Y.short}`, `Observed difference in ${Y.short}`), min: -Y.sd * 0.8, max: Y.sd * 0.8, step: Y.sd / 100, value: diff, fmt: (v) => fy(v) + ' ' + Y.unit, onInput: (v) => { diff = v; drawP(); } })),
        pBox, pRead,
        callout('warn', tx('<b>Lo que el valor p NO es:</b> no es la probabilidad de que H₀ sea cierta, ni la probabilidad de que el resultado "sea azar", ni mide la importancia del efecto.', '<b>What the p-value is NOT:</b> it is not the probability that H₀ is true, nor the probability that the result "is chance", nor does it measure the importance of the effect.')))));

      el.appendChild(notCard());

      // ---- 3. Errores y potencia ----
      const decisionTable = h('table', { class: 'ctab decision' },
        h('thead', null, h('tr', null, h('th', null, tx('Decisión ↓ / Realidad →', 'Decision ↓ / Reality →')), h('th', null, tx('H₀ es cierta (no hay efecto)', 'H₀ is true (no effect)')), h('th', null, tx('H₀ es falsa (sí hay efecto)', 'H₀ is false (there is an effect)')))),
        h('tbody', null,
          h('tr', null, h('th', null, tx('Rechazo H₀', 'Reject H₀')),
            h('td', { class: 'bad', tip: { tag: tx('Error tipo I (falso positivo)', 'Type I error (false positive)'), title: tx('Probabilidad = α', 'Probability = α'), body: tx(`Concluir que ${Y.short} difiere entre ${T.group.a} y ${T.group.b} cuando en realidad <b>no</b> difiere. Lo controlamos fijando α (p. ej. 5%).`, `Concluding that ${Y.short} differs between ${T.group.a} and ${T.group.b} when in fact it does <b>not</b>. We control it by setting α (e.g. 5%).`) } }, tx('✗ Error tipo I (α)', '✗ Type I error (α)')),
            h('td', { class: 'good', tip: { tag: tx('Acierto', 'Correct'), title: tx('Potencia = 1 − β', 'Power = 1 − β'), body: tx('Detectar un efecto que sí existe. La potencia aumenta con el tamaño del efecto, el tamaño de muestra y con α.', 'Detecting an effect that does exist. Power increases with effect size, sample size and α.') } }, tx('✓ Acierto (potencia)', '✓ Correct (power)'))),
          h('tr', null, h('th', null, tx('No rechazo H₀', 'Do not reject H₀')),
            h('td', { class: 'good', tip: { tag: tx('Acierto', 'Correct'), title: tx('Probabilidad = 1 − α', 'Probability = 1 − α'), body: tx('No encontrar diferencia cuando efectivamente no la hay.', 'Finding no difference when there really is none.') } }, tx('✓ Acierto (1 − α)', '✓ Correct (1 − α)')),
            h('td', { class: 'bad', tip: { tag: tx('Error tipo II (falso negativo)', 'Type II error (false negative)'), title: tx('Probabilidad = β', 'Probability = β'), body: tx(`Existe una diferencia real en ${Y.short}, pero nuestra muestra no logra detectarla. Típico de estudios con muestras pequeñas.`, `There is a real difference in ${Y.short}, but our sample fails to detect it. Typical of studies with small samples.`) } }, tx('✗ Error tipo II (β)', '✗ Type II error (β)')))));

      let d = 0.4, nn = 40, alpha = 0.05;
      const eBox = h('div'), eStats = h('div', { class: 'stats-row' });
      function drawE() {
        eBox.innerHTML = '';
        const delta = d * Math.sqrt(nn / 2), crit = Stats.normInv(1 - alpha / 2);
        const power = 1 - Stats.normCdf(crit - delta) + Stats.normCdf(-crit - delta), beta = 1 - power;
        const xlo = -4, xhi = Math.max(5, delta + 4);
        const c = chart({ x: [xlo, xhi], y: [0, 0.45], h: 260, xLabel: tx('estadístico z', 'z statistic'), yLabel: tx('densidad', 'density'), yFmt: () => '' });
        const area = (mu, a, b, cls, t) => { const pts = [[c.X(a), c.Y(0)]]; for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80; pts.push([c.X(x), c.Y(Stats.normPdf(x, mu))]); } pts.push([c.X(b), c.Y(0)]); c.plot.appendChild(s('path', { d: pathFrom(pts) + 'Z', class: 'region ' + cls, tip: t })); };
        area(delta, crit, xhi, 'r-power', { tag: tx('Potencia', 'Power'), title: `1 − β = ${F(power * 100, 1)}%`, body: tx(`Si la diferencia real es de ${F(d, 2)} DE, detectaríamos el efecto en el ${F(power * 100, 0)}% de los estudios con n = ${nn} por grupo.`, `If the real difference is ${F(d, 2)} SD, we would detect the effect in ${F(power * 100, 0)}% of studies with n = ${nn} per group.`) });
        area(delta, xlo, crit, 'r-beta', { tag: tx('Error tipo II', 'Type II error'), title: `β = ${F(beta * 100, 1)}%`, body: tx('Parte de la curva H₁ que cae en la zona de "no rechazo": hay efecto, pero no lo vemos.', 'The part of the H₁ curve that falls in the "do not reject" zone: there is an effect, but we do not see it.') });
        area(0, crit, xhi, 'r-reject', { tag: tx('Error tipo I', 'Type I error'), title: tx(`α/2 = ${F(alpha * 50, 1)}% (en cada cola)`, `α/2 = ${F(alpha * 50, 1)}% (in each tail)`), body: tx('Parte de la curva H₀ que cae en la zona de rechazo: falsas alarmas.', 'The part of the H₀ curve that falls in the rejection zone: false alarms.') });
        area(0, xlo, -crit, 'r-reject', { tag: tx('Error tipo I', 'Type I error'), title: `α/2 = ${F(alpha * 50, 1)}%`, body: tx('La otra cola: prueba bilateral.', 'The other tail: two-sided test.') });
        [[0, 'H₀', 'curve strong', tx('Distribución bajo H₀', 'Distribution under H₀'), tx('Qué valores de z veríamos si no hubiera diferencia.', 'Which z values we would see if there were no difference.')], [delta, 'H₁', 'curve h1', tx('Distribución bajo H₁', 'Distribution under H₁'), tx(`Qué valores de z veríamos si la diferencia real fuera ${F(d, 2)} DE (= ${fy(d * Y.sd)} ${Y.unit}).`, `Which z values we would see if the real difference were ${F(d, 2)} SD (= ${fy(d * Y.sd)} ${Y.unit}).`)]].forEach(([mu, lab, cls, tt, bb]) => {
          const pts = []; for (let i = 0; i <= 200; i++) { const x = xlo + (xhi - xlo) * i / 200; pts.push([c.X(x), c.Y(Stats.normPdf(x, mu))]); }
          c.plot.appendChild(s('path', { d: pathFrom(pts), class: cls }));
          c.plot.appendChild(s('text', { x: c.X(mu), y: c.Y(0.41), 'text-anchor': 'middle', class: 'obs-label', tip: { tag: tx('Curva', 'Curve'), title: tt, body: bb } }, lab));
        });
        c.plot.appendChild(s('line', { class: 'guide', x1: c.X(crit), x2: c.X(crit), y1: c.m.t, y2: c.Y(0), style: { pointerEvents: 'auto' }, tip: { tag: tx('Valor crítico', 'Critical value'), title: `z = ${F(crit, 2)}`, body: tx('Frontera de decisión: a la derecha rechazamos H₀.', 'Decision boundary: to the right we reject H₀.') } }));
        eBox.appendChild(c.svg);
        eStats.innerHTML = '';
        eStats.append(App.stat(tx('α (error tipo I)', 'α (type I error)'), F(alpha * 100, 1) + '%', { tag: tx('Lo fijamos nosotros', 'We set it ourselves'), title: tx('Nivel de significancia', 'Significance level'), body: tx('Bajar α reduce las falsas alarmas, pero también reduce la potencia.', 'Lowering α reduces false alarms, but also reduces power.') }),
          App.stat(tx('β (error tipo II)', 'β (type II error)'), F(beta * 100, 1) + '%', { tag: tx('Depende del diseño', 'Depends on the design'), title: tx('Probabilidad de no detectar el efecto', 'Probability of not detecting the effect'), body: tx('Baja si aumentan el efecto, la muestra o α.', 'It goes down if the effect, the sample or α increase.') }),
          App.stat(tx('Potencia', 'Power'), F(power * 100, 1) + '%', { tag: tx('Diseño de estudios', 'Study design'), title: '1 − β', body: tx('Convención: buscar al menos 80% de potencia al planificar un estudio.', 'Convention: aim for at least 80% power when planning a study.') }));
      }
      drawE();
      el.appendChild(depth(1, card(tx('Dos maneras de equivocarse: errores tipo I y II', 'Two ways to be wrong: type I and II errors'),
        lead(tx('Como trabajamos con muestras, siempre podemos equivocarnos. La tabla muestra las cuatro combinaciones posibles; el gráfico, cómo se relacionan.', 'Because we work with samples, we can always be wrong. The table shows the four possible combinations; the chart, how they relate.')),
        decisionTable,
        h('div', { class: 'controls' },
          slider({ label: tx('Efecto real (d, en DE)', 'Real effect (d, in SD)'), min: 0.05, max: 1.2, step: 0.05, value: d, fmt: (v) => F(v, 2), onInput: (v) => { d = v; drawE(); } }),
          slider({ label: tx('n por grupo', 'n per group'), min: 5, max: 300, step: 5, value: nn, onInput: (v) => { nn = v; drawE(); } }),
          slider({ label: 'α', min: 0.01, max: 0.1, step: 0.01, value: alpha, fmt: (v) => F(v, 2), onInput: (v) => { alpha = v; drawE(); } })),
        eBox, eStats)));

      const FORM = () => [
        formula([
          { t: 'z', title: tx('Estadístico de prueba', 'Test statistic'), body: tx('Cuántos errores estándar separan lo observado de lo que diría H₀.', 'How many standard errors separate what we observed from what H₀ would say.') }, ' = ',
          { t: tx('<span class="frac"><span>estimación − valor bajo H₀</span><span>error estándar</span></span>', '<span class="frac"><span>estimate − value under H₀</span><span>standard error</span></span>'), title: tx('Señal ÷ ruido', 'Signal ÷ noise'), body: tx('Esta estructura se repite en la t de Student, en los coeficientes de regresión (t value) y en la regresión logística (z value). Reconocerla es la mitad del trabajo para leer cualquier output.', "This structure recurs in Student's t, in regression coefficients (t value) and in logistic regression (z value). Recognizing it is half the work of reading any output.") }]),
        callout('note', tx('Con muestras pequeñas se usa la distribución <b>t</b> en vez de la normal (z): tiene colas más gruesas para reflejar la incertidumbre adicional de estimar la desviación estándar.', 'With small samples the <b>t</b> distribution is used instead of the normal (z): it has heavier tails to reflect the extra uncertainty of estimating the standard deviation.'))];

      const EX1 = ({ type: 'opt', title: tx('Aumentar la potencia', 'Increase power'),
        question: tx(`Un equipo quiere detectar si ${Y.short} difiere entre ${T.group.a} y ${T.group.b}, pero su estudio tiene baja potencia. ¿Qué cambio <b>aumenta</b> la potencia?`, `A team wants to detect whether ${Y.short} differs between ${T.group.a} and ${T.group.b}, but their study has low power. Which change <b>increases</b> power?`),
        options: shuffle([
          { text: tx('Aumentar el tamaño de muestra.', 'Increasing the sample size.'), correct: true, why: tx('Más casos → menor error estándar → la curva H₁ se aleja de H₀ y una mayor parte cae en la zona de rechazo.', 'More cases → smaller standard error → the H₁ curve moves away from H₀ and more of it falls in the rejection zone.') },
          { text: tx('Usar α = 0,01 en vez de 0,05.', 'Using α = 0.01 instead of 0.05.'), why: tx('Un α más exigente <i>reduce</i> la potencia: corre el valor crítico hacia la derecha.', 'A stricter α <i>reduces</i> power: it moves the critical value to the right.') },
          { text: tx('Reportar el valor p con más decimales.', 'Reporting the p-value with more decimals.'), why: tx('La precisión del reporte no cambia la probabilidad de detectar un efecto.', 'The precision of the report does not change the probability of detecting an effect.') },
          { text: tx('Plantear H₀ como "sí hay diferencia".', 'Stating H₀ as "there is a difference".'), why: tx('H₀ siempre es la hipótesis de "no efecto" que se pone a prueba.', 'H₀ is always the "no effect" hypothesis being tested.') },
        ], 21),
      });
      el.append(stepsCard(), fichas(Fichas.logica(T, FORM)), practiceCard(T, EX1));
    },
  });
})();
