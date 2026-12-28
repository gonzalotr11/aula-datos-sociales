(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, callout, depth } = App;
  const F = Stats.fmt;

  register({
    id: 'logica',
    subtitle: (T) => tx(`Toda prueba estadística responde la misma pregunta: <b>¿lo que vemos en la muestra podría ser sólo azar?</b> Aquí lo aprendemos con la diferencia de ${T.y.short} entre ${T.group.a} y ${T.group.b}.`, `Every statistical test answers the same question: <b>could what we see in the sample be just chance?</b> Here we learn it with the difference in ${T.y.short} between ${T.group.a} and ${T.group.b}.`),
    render(el, T) {
      const Y = T.y, fy = (v) => F(v, Math.max(1, Y.dec));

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
        const tail = { tag: tx('Valor p', 'p-value'), title: `p = ${Stats.fmtP(p)}`, body: tx(`Área de <b>ambas colas</b>: la probabilidad de observar una diferencia de ${fy(Math.abs(diff))} ${Y.unit} o más (en cualquier dirección) <b>si H₀ fuera cierta</b>. ${p < 0.05 ? 'Es menor a 0,05: un resultado así sería raro bajo H₀ → rechazamos H₀.' : 'No es menor a 0,05: un resultado así es bastante esperable por azar → no rechazamos H₀.'}`, `Area of <b>both tails</b>: the probability of observing a difference of ${fy(Math.abs(diff))} ${Y.unit} or more (in either direction) <b>if H₀ were true</b>. ${p < 0.05 ? 'It is below 0.05: such a result would be unusual under H₀ → we reject H₀.' : 'It is not below 0.05: such a result is quite expected by chance → we do not reject H₀.'}`) };
        if (az < 4.2) { area(az, 4.2, 'r-reject', tail); area(-4.2, -az, 'r-reject', tail); }
        const pts = []; for (let i = 0; i <= 200; i++) { const x = -4.2 + 8.4 * i / 200; pts.push([c.X(x), c.Y(Stats.normPdf(x))]); }
        c.plot.appendChild(s('path', { d: pathFrom(pts), class: 'curve strong' }));
        c.plot.appendChild(s('line', { class: 'obs-line', x1: c.X(Math.max(-4.2, Math.min(4.2, z))), x2: c.X(Math.max(-4.2, Math.min(4.2, z))), y1: c.m.t, y2: c.Y(0), tip: { tag: tx('Nuestro resultado', 'Our result'), title: `z = ${F(z, 2)}`, body: tx(`Diferencia observada (${fy(diff)}) ÷ error estándar (${fy(se)}).`, `Observed difference (${fy(diff)}) ÷ standard error (${fy(se)}).`) } }));
        pBox.appendChild(c.svg);
        pRead.innerHTML = tx(`Diferencia observada: <b>${fy(diff)} ${Y.unit}</b> → z = <b>${F(z, 2)}</b> → valor p = <b>${Stats.fmtP(p)}</b> → ${p < 0.05 ? '<b style="color:var(--green)">rechazamos H₀</b>' : '<b>no rechazamos H₀</b>'}`, `Observed difference: <b>${fy(diff)} ${Y.unit}</b> → z = <b>${F(z, 2)}</b> → p-value = <b>${Stats.fmtP(p)}</b> → ${p < 0.05 ? '<b style="color:var(--green)">we reject H₀</b>' : '<b>we do not reject H₀</b>'}`);
      }
      drawP();
      el.appendChild(depth(1, card(tx('El valor p, visualmente', 'The p-value, visually'),
        lead(tx(`Imagina dos muestras de ${n} ${T.pop.units} cada una. La curva muestra qué diferencias esperaríamos <b>si H₀ fuera cierta</b> (sólo azar). Mueve la diferencia observada y mira cómo cambia el área de las colas: ese es el valor p.`, `Imagine two samples of ${n} ${T.pop.units} each. The curve shows which differences we would expect <b>if H₀ were true</b> (just chance). Move the observed difference and watch how the area of the tails changes: that is the p-value.`)),
        h('div', { class: 'controls' }, slider({ label: tx(`Diferencia observada en ${Y.short}`, `Observed difference in ${Y.short}`), min: -Y.sd * 0.8, max: Y.sd * 0.8, step: Y.sd / 100, value: diff, fmt: (v) => fy(v) + ' ' + Y.unit, onInput: (v) => { diff = v; drawP(); } })),
        pBox, pRead,
        callout('warn', tx('<b>Lo que el valor p NO es:</b> no es la probabilidad de que H₀ sea cierta, ni la probabilidad de que el resultado "sea azar", ni mide la importancia del efecto.', '<b>What the p-value is NOT:</b> it is not the probability that H₀ is true, nor the probability that the result "is chance", nor does it measure the importance of the effect.')))));

      // ---- 3. Errores y potencia ----
      const decisionTable = h('table', { class: 'ctab decision' },
        h('thead', null, h('tr', null, h('th', null, tx('Decisión ↓ / Realidad →', 'Decision ↓ / Reality →')), h('th', null, tx('H₀ es cierta (no hay efecto)', 'H₀ is true (no effect)')), h('th', null, tx('H₀ es falsa (sí hay efecto)', 'H₀ is false (there is an effect)')))),
        h('tbody', null,
          h('tr', null, h('th', null, tx('Rechazo H₀', 'Reject H₀')),
            h('td', { class: 'bad', tip: { tag: tx('Error tipo I (falso positivo)', 'Type I error (false positive)'), title: tx('Probabilidad = α', 'Probability = α'), body: tx(`Concluir que ${Y.short} difiere entre ${T.group.a} y ${T.group.b} cuando en realidad <b>no</b> difiere. Lo controlamos fijando α (p. ej. 5%).`, `Concluding that ${Y.short} differs between ${T.group.a} and ${T.group.b} when in fact it does <b>not</b>. We control it by setting α (e.g. 5%).`) } }, tx('✗ Error tipo I (α)', '✗ Type I error (α)')),
            h('td', { class: 'good', tip: { tag: tx('Acierto', 'Correct'), title: tx('Potencia = 1 − β', 'Power = 1 − β'), body: tx('Detectar un efecto que sí existe. La potencia aumenta con el tamaño del efecto, el tamaño de muestra y con α.', 'Detecting an effect that does exist. Power increases with effect size, sample size and α.') } }, tx('✓ Acierto (potencia)', '✓ Correct (power)'))),
          h('tr', null, h('th', null, 'No rechazo H₀'),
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
        eStats.append(App.stat('α (error tipo I)', F(alpha * 100, 1) + '%', { tag: tx('Lo fijamos nosotros', 'We set it ourselves'), title: tx('Nivel de significancia', 'Significance level'), body: tx('Bajar α reduce las falsas alarmas, pero también reduce la potencia.', 'Lowering α reduces false alarms, but also reduces power.') }),
          App.stat('β (error tipo II)', F(beta * 100, 1) + '%', { tag: tx('Depende del diseño', 'Depends on the design'), title: tx('Probabilidad de no detectar el efecto', 'Probability of not detecting the effect'), body: tx('Baja si aumentan el efecto, la muestra o α.', 'It goes down if the effect, the sample or α increase.') }),
          App.stat(tx('Potencia', 'Power'), F(power * 100, 1) + '%', { tag: tx('Diseño de estudios', 'Study design'), title: '1 − β', body: tx('Convención: buscar al menos 80% de potencia al planificar un estudio.', 'Convention: aim for at least 80% power when planning a study.') }));
      }
      drawE();
      el.appendChild(depth(2, card(tx('Dos maneras de equivocarse: errores tipo I y II', 'Two ways to be wrong: type I and II errors'),
        lead(tx('Como trabajamos con muestras, siempre podemos equivocarnos. La tabla muestra las cuatro combinaciones posibles; el gráfico, cómo se relacionan.', 'Because we work with samples, we can always be wrong. The table shows the four possible combinations; the chart, how they relate.')),
        decisionTable,
        h('div', { class: 'controls' },
          slider({ label: tx('Efecto real (d, en DE)', 'Real effect (d, in SD)'), min: 0.05, max: 1.2, step: 0.05, value: d, fmt: (v) => F(v, 2), onInput: (v) => { d = v; drawE(); } }),
          slider({ label: tx('n por grupo', 'n per group'), min: 5, max: 300, step: 5, value: nn, onInput: (v) => { nn = v; drawE(); } }),
          slider({ label: 'α', min: 0.01, max: 0.1, step: 0.01, value: alpha, fmt: (v) => F(v, 2), onInput: (v) => { alpha = v; drawE(); } })),
        eBox, eStats)));

      el.appendChild(depth(3, card(tx('El estadístico z, en general', 'The z statistic, in general'),
        formula([
          { t: 'z', title: tx('Estadístico de prueba', 'Test statistic'), body: tx('Cuántos errores estándar separan lo observado de lo que diría H₀.', 'How many standard errors separate what we observed from what H₀ would say.') }, ' = ',
          { t: tx('<span class="frac"><span>estimación − valor bajo H₀</span><span>error estándar</span></span>', '<span class="frac"><span>estimate − value under H₀</span><span>standard error</span></span>'), title: tx('Señal ÷ ruido', 'Signal ÷ noise'), body: tx('Esta estructura se repite en la t de Student, en los coeficientes de regresión (t value) y en la regresión logística (z value). Reconocerla es la mitad del trabajo para leer cualquier output.', "This structure recurs in Student's t, in regression coefficients (t value) and in logistic regression (z value). Recognizing it is half the work of reading any output.") }]),
        callout('note', tx('Con muestras pequeñas se usa la distribución <b>t</b> en vez de la normal (z): tiene colas más gruesas para reflejar la incertidumbre adicional de estimar la desviación estándar.', 'With small samples the <b>t</b> distribution is used instead of the normal (z): it has heavier tails to reflect the extra uncertainty of estimating the standard deviation.')))));

      el.appendChild(exercise({
        question: tx(`Un equipo quiere detectar si ${Y.short} difiere entre ${T.group.a} y ${T.group.b}, pero su estudio tiene baja potencia. ¿Qué cambio <b>aumenta</b> la potencia?`, `A team wants to detect whether ${Y.short} differs between ${T.group.a} and ${T.group.b}, but their study has low power. Which change <b>increases</b> power?`),
        options: shuffle([
          { text: tx('Aumentar el tamaño de muestra.', 'Increasing the sample size.'), correct: true, why: tx('Más casos → menor error estándar → la curva H₁ se aleja de H₀ y una mayor parte cae en la zona de rechazo.', 'More cases → smaller standard error → the H₁ curve moves away from H₀ and more of it falls in the rejection zone.') },
          { text: tx('Usar α = 0,01 en vez de 0,05.', 'Using α = 0.01 instead of 0.05.'), why: tx('Un α más exigente <i>reduce</i> la potencia: corre el valor crítico hacia la derecha.', 'A stricter α <i>reduces</i> power: it moves the critical value to the right.') },
          { text: tx('Reportar el valor p con más decimales.', 'Reporting the p-value with more decimals.'), why: tx('La precisión del reporte no cambia la probabilidad de detectar un efecto.', 'The precision of the report does not change the probability of detecting an effect.') },
          { text: tx('Plantear H₀ como "sí hay diferencia".', 'Stating H₀ as "there is a difference".'), why: tx('H₀ siempre es la hipótesis de "no efecto" que se pone a prueba.', 'H₀ is always the "no effect" hypothesis being tested.') },
        ], 21),
      }));
    },
  });
})();
