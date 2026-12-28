(function () {
  'use strict';
  const { h, s, chart, lead, slider, formula, shuffle, register, callout, dcard, hook, steps, fichas, practice, judge, statRow } = App;
  const F = Stats.fmt;

  // ---------- Para qué sirve ----------
  /** Puntaje = 450 + 9·horas en colegios públicos; 510 + 3·horas en privados. */
  function hookCard() {
    let x = 2; const host = h('div'), say = h('p', { class: 'hook-a' }), L = [[450, 9, 'ga', tx('Público', 'Public')], [510, 3, 'gb', tx('Privado', 'Private')]], R = statRow();
    const draw = () => {
      const c = chart({ x: [0, 14], y: [430, 590], h: 300, xLabel: tx('horas de estudio por semana', 'study hours per week'), yLabel: tx('puntaje esperado', 'expected score') }), v = L.map(([a, b]) => a + b * x), d = v[1] - v[0];
      c.plot.appendChild(s('line', { class: 'thr-line', x1: c.X(x), x2: c.X(x), y1: c.Y(v[0]), y2: c.Y(v[1]) }));
      L.forEach(([a, b, k], i) => c.plot.append(s('line', { class: 'pred-curve ' + k, x1: c.X(0), x2: c.X(14), y1: c.Y(a), y2: c.Y(a + 14 * b) }), s('circle', { class: 'pt ' + k, cx: c.X(x), cy: c.Y(v[i]), r: 8 })));
      host.innerHTML = ''; host.appendChild(c.svg);
      R.set([tx('Público', 'Public'), F(v[0], 0)], [tx('Privado', 'Private'), F(v[1], 0)], [tx('Diferencia', 'Difference'), F(Math.abs(d), 0)]);
      say.innerHTML = tx('Una hora más se asocia con <b>9 puntos</b> en los colegios públicos y con <b>3</b> en los privados. ', 'One more hour is associated with <b>9 points</b> in public schools and with <b>3</b> in private ones. ') + (d > 0 ? tx(`Con ${x} h, la ventaja de los privados es de ${F(d, 0)} puntos.`, `With ${x} h, the advantage of private schools is ${F(d, 0)} points.`) : d < 0 ? tx(`Con ${x} h, los públicos ya van adelante por ${F(-d, 0)} puntos.`, `With ${x} h, public schools are already ahead by ${F(-d, 0)} points.`) : tx(`Con ${x} h, ambos grupos llegan al mismo puntaje.`, `With ${x} h, both groups reach the same score.`));
    }; draw();
    return hook({ question: tx('¿Estudiar rinde lo mismo en todos los tipos de colegio?', 'Does studying pay off equally in all types of school?'),
      lead: tx('Datos imaginarios. Mueve las horas de estudio y mira qué pasa con la diferencia entre los colegios.', 'Imaginary data. Move the study hours and watch what happens to the difference between the schools.'),
      visual: h('div', null, h('div', { class: 'controls' }, slider({ label: tx('Horas de estudio', 'Study hours'), min: 0, max: 14, step: 1, value: x, onInput: (v) => { x = v; draw(); } })), host, h('div', { class: 'legend' }, h('span', { class: 'lg ga' }, L[0][3]), h('span', { class: 'lg gb' }, L[1][3])), R.el, say),
      others: [tx('¿Tener hijos afecta igual el salario de hombres y mujeres?', 'Does having children affect the wages of men and women equally?'), tx('¿Un programa funciona mejor para algunas personas que para otras?', 'Does a program work better for some people than for others?'), tx('¿El efecto es distinto en dos grupos, o sólo lo parece?', 'Is the effect different in two groups, or does it only seem so?')] });
  }

  const askCard = () => dcard(1, tx('Reconocer una pregunta de interacción', 'Recognizing an interaction question'), lead(tx('La señal es que la respuesta empieza con <b>"depende de…"</b>. No basta con que dos variables influyan: el efecto de una tiene que <b>cambiar</b> según la otra. ¿Cuáles de estas hipótesis son de interacción?', 'The signal is that the answer begins with <b>"it depends on…"</b>. It is not enough for two variables to matter: the effect of one has to <b>change</b> according to the other. Which of these hypotheses are about an interaction?')),
    judge([
      [tx('Tener hijos reduce el salario de las mujeres, pero no el de los hombres.', 'Having children lowers the wages of women, but not those of men.'), true, tx('El efecto de tener hijos depende del género.', 'The effect of having children depends on gender.')],
      [tx('La edad y la educación se relacionan con la participación electoral.', 'Age and education are related to voter turnout.'), false, tx('Son dos efectos separados. Bastan dos predictores, sin producto.', 'These are two separate effects. Two predictors are enough, without a product.')],
      [tx('El apoyo de amigos protege la salud mental, sobre todo de quienes viven solos.', 'Support from friends protects mental health, especially for those who live alone.'), true, tx('"Sobre todo" indica que el efecto es más fuerte en un grupo.', '"Especially" indicates that the effect is stronger in one group.')],
      [tx('Los hombres ganan más que las mujeres, aun con la misma educación.', 'Men earn more than women, even with the same education.'), false, tx('Compara grupos controlando por educación. Sería interacción si la brecha <b>cambiara</b> con la educación.', 'It compares groups controlling for education. It would be an interaction if the gap <b>changed</b> with education.')],
    ], [tx('Interacción', 'Interaction'), tx('No es interacción', 'Not an interaction')]),
    callout('tip', tx('No confundas <b>moderar</b> con <b>mediar</b>. Una moderadora cambia la fuerza del efecto (¿para quién?). Una mediadora es el camino por el que ocurre (¿cómo?).', 'Do not confuse <b>moderating</b> with <b>mediating</b>. A moderator changes the strength of the effect (for whom?). A mediator is the path through which it happens (how?).')));

  const stepsCard = () => steps({ lead: tx('Dos cálculos que resuelven la mayoría de las dudas.', 'Two calculations that settle most doubts.'), tabs: [
    { label: tx('Leer el modelo', 'Read the model'), intro: tx('<b>Puntaje = 450 + 9 × horas + 60 × privado − 6 × (horas × privado)</b>. "Privado" vale 1 en los colegios privados y 0 en los públicos.', '<b>Score = 450 + 9 × hours + 60 × private − 6 × (hours × private)</b>. "Private" equals 1 in private schools and 0 in public ones.'), steps: [
      { t: tx('Reemplaza privado = 0.', 'Substitute private = 0.'), r: tx('Público: 450 + <b>9</b> × horas', 'Public: 450 + <b>9</b> × hours') },
      { t: tx('Reemplaza privado = 1 y junta los términos.', 'Substitute private = 1 and combine the terms.'), r: tx('Privado: (450 + 60) + (9 − 6) × horas = 510 + <b>3</b> × horas', 'Private: (450 + 60) + (9 − 6) × hours = 510 + <b>3</b> × hours') },
      { t: tx('¿Qué diferencia hay entre colegios con 4 horas?', 'What is the difference between schools at 4 hours?'), r: tx('60 − 6 × 4 = <b>36 puntos</b> a favor de los privados. El 60 sólo es la diferencia con 0 horas.', '60 − 6 × 4 = <b>36 points</b> in favor of private schools. The 60 is only the difference at 0 hours.') },
      { t: tx('¿Dónde se igualan?', 'Where do they become equal?'), r: tx('60 − 6 × horas = 0 → 60 / 6 = <b>10 horas</b>', '60 − 6 × hours = 0 → 60 / 6 = <b>10 hours</b>') },
      { t: tx('Redacta el resultado.', 'Write up the result.'), r: tx('"Una hora adicional se asocia con 9 puntos más en colegios públicos y con 3 en privados."', '"One additional hour is associated with 9 more points in public schools and with 3 in private ones."') }] },
    { label: tx('Comparar dos efectos', 'Compare two effects'), intro: tx('En hombres, b = <b>6</b> (error estándar 2). En mujeres, b = <b>3</b> (error estándar 2). Alguien concluye: "sólo hay efecto en los hombres". ¿Es correcto?', 'For men, b = <b>6</b> (standard error 2). For women, b = <b>3</b> (standard error 2). Someone concludes: "there is an effect only for men". Is that correct?'), steps: [
      { t: tx('Prueba cada efecto por separado.', 'Test each effect separately.'), r: tx('Hombres: 6 / 2 = 3,0; p = 0,003. Mujeres: 3 / 2 = 1,5; p = 0,13. Uno es significativo y el otro no.', 'Men: 6 / 2 = 3.0; p = 0.003. Women: 3 / 2 = 1.5; p = 0.13. One is significant and the other is not.') },
      { t: tx('Ahora calcula la diferencia, que es lo que se afirma.', 'Now calculate the difference, which is what is being claimed.'), r: tx('6 − 3 = <b>3</b>', '6 − 3 = <b>3</b>') },
      { t: tx('Calcula su error estándar (grupos independientes).', 'Calculate its standard error (independent groups).'), r: '√(2² + 2²) = √8 = <b>' + F(2.83, 2) + '</b>' },
      { t: tx('Prueba la diferencia.', 'Test the difference.'), r: tx('3 / 2,83 = <b>1,06</b>; p = 0,29', '3 / 2.83 = <b>1.06</b>; p = 0.29') },
      { t: tx('Concluye.', 'Conclude.'), r: tx('No hay evidencia suficiente de que los efectos sean distintos. <b>La diferencia entre "significativo" y "no significativo" puede no ser significativa.</b>', 'There is not enough evidence that the effects differ. <b>The difference between "significant" and "not significant" may itself not be significant.</b>') }] }] });

  register({
    hook: hookCard,
    id: 'interacciones',
    subtitle: (T) => tx(`Hasta ahora supusimos que el efecto de ${T.xs[0].short} sobre ${T.y.short} es <b>el mismo para todos</b>. Una interacción permite que ese efecto <b>dependa</b> de otra variable: por ejemplo, que sea distinto entre ${T.group.a} y ${T.group.b}.`, `So far we assumed that the effect of ${T.xs[0].short} on ${T.y.short} is <b>the same for everyone</b>. An interaction allows that effect to <b>depend</b> on another variable: for example, to be different for ${T.group.a} and ${T.group.b}.`),
    render(el, T) {
      const Y = T.y, X = T.xs[0], Z = T.xs[1], fy = (v) => F(v, Math.max(1, Y.dec));
      const base = Themes.generate(T, 300, Stats.hashStr(T.id + 'int'));
      const r = Stats.rng(Stats.hashStr(T.id + 'int-e'));
      const E = base.map(() => r.normal(0, Y.sd * 0.7));
      const x = base.map((d) => d.x[0]), z = base.map((d) => d.x[1]), g = base.map((d) => d.g);
      const b1 = X.beta, gd = T.group.d * Y.sd;
      let k = -0.6, withInt = true;   // k = b3 / b1 (cuánto cambia la pendiente en el grupo b)
      const xl = Math.min(...x), xh = Math.max(...x);
      const sig = (p) => (p < 0.05 ? tx('significativo', 'significant') : tx('no significativo', 'not significant')) + ` (p ${p < 0.001 ? tx('< 0,001', '< 0.001') : '= ' + F(p, 3)})`;

      const makeY = () => x.map((xi, i) => Y.mean + b1 * (xi - X.mean) + gd * (g[i] - 0.5) + k * b1 * (xi - X.mean) * g[i] + E[i]);
      const fit = (y, c = 0) => Stats.ols(y, [x.map((v) => v - c), g, x.map((v, i) => (v - c) * g[i])]);
      const fitAdd = (y) => Stats.ols(y, [x, g]);

      // ---- 1. Gráfico ----
      const plotBox = h('div'), eqBox = h('div'), tblBox = h('div'), slopeBox = h('div');
      let y, M, A;
      function refit() { y = makeY(); M = fit(y); A = fitAdd(y); }
      function drawPlot() {
        plotBox.innerHTML = '';
        const yl = Math.min(...y), yh = Math.max(...y);
        const c = chart({ x: [xl, xh], y: [yl, yh], h: 360, xLabel: `${X.name} (${X.unit})`, yLabel: `${Y.short} (${Y.unit})` });
        x.forEach((xi, i) => c.plot.appendChild(s('circle', { class: 'pt faint ' + (g[i] ? 'gb' : 'ga'), cx: c.X(xi), cy: c.Y(y[i]), r: 3 })));
        [0, 1].forEach((gg) => {
          let a, b;
          if (withInt) { a = M.beta[0] + M.beta[2] * gg; b = M.beta[1] + M.beta[3] * gg; } else { a = A.beta[0] + A.beta[2] * gg; b = A.beta[1]; }
          const name = gg ? T.group.b : T.group.a;
          c.plot.appendChild(s('line', { class: 'pred-curve ' + (gg ? 'gb' : 'ga'), x1: c.X(xl), x2: c.X(xh), y1: c.Y(a + b * xl), y2: c.Y(a + b * xh),
            tip: { tag: withInt ? tx('Modelo con interacción', 'Model with interaction') : tx('Modelo sin interacción', 'Model without interaction'), title: `${name}: ${tx('pendiente', 'slope')} = ${F(b, 3)}`, body: withInt
              ? tx(`En ${name}, cada unidad adicional de ${X.short} se asocia con ${b >= 0 ? '+' : '−'}${fy(Math.abs(b))} ${Y.unit} de ${Y.short}. ${gg ? `Es la pendiente de ${T.group.a} (β₁) más la interacción (β₃).` : 'Es β₁: la pendiente del grupo de referencia.'}`, `For ${name}, each additional unit of ${X.short} is associated with ${b >= 0 ? '+' : '−'}${fy(Math.abs(b))} ${Y.unit} of ${Y.short}. ${gg ? `It is the slope for ${T.group.a} (β₁) plus the interaction (β₃).` : 'It is β₁: the slope of the reference group.'}`)
              : tx(`Sin interacción, el modelo <b>obliga</b> a que ambas rectas sean paralelas: la misma pendiente (${F(b, 3)}) para ${T.group.a} y ${T.group.b}. Sólo cambia la altura.`, `Without an interaction, the model <b>forces</b> both lines to be parallel: the same slope (${F(b, 3)}) for ${T.group.a} and ${T.group.b}. Only the height changes.`) } }));
        });
        plotBox.appendChild(c.svg);
      }
      function drawEq() {
        eqBox.innerHTML = '';
        const [c0, c1, c2, c3] = M.beta, sgn = (v) => (v >= 0 ? ' + ' : ' − ');
        eqBox.appendChild(formula([
          { t: `<span class="var-y">${Y.v}</span>`, title: tx('Variable dependiente', 'Dependent variable'), body: Y.name }, ' = ',
          { t: `<span class="coef">${F(c0, 2)}</span>`, title: `β₀ = ${F(c0, 2)}`, body: tx(`${Y.short} predicho para ${T.group.a}${tx(' con ', ' with ')}${X.short} = 0.`, `Predicted ${Y.short} for ${T.group.a} with ${X.short} = 0.`) },
          sgn(c1), { t: `<span class="coef">${F(Math.abs(c1), 3)}</span>·<span class="var-x">${X.v}</span>`, title: tx(`β₁ = ${F(c1, 3)}: efecto de ${X.short} <u>en ${T.group.a}</u>`, `β₁ = ${F(c1, 3)}: effect of ${X.short} <u>for ${T.group.a}</u>`), body: tx(`Con interacción, β₁ ya <b>no</b> es "el efecto de ${X.short}" en general: es el efecto cuando ${T.group.v} = 0, es decir, sólo para ${T.group.a}.`, `With an interaction, β₁ is <b>no longer</b> "the effect of ${X.short}" in general: it is the effect when ${T.group.v} = 0, that is, only for ${T.group.a}.`) },
          sgn(c2), { t: `<span class="coef">${F(Math.abs(c2), 2)}</span>·<span class="var-x">${T.group.v}</span>`, title: tx(`β₂ = ${F(c2, 2)}: diferencia entre grupos <u>cuando ${X.short} = 0</u>`, `β₂ = ${F(c2, 2)}: difference between groups <u>when ${X.short} = 0</u>`), body: tx(`¡Trampa frecuente! No es "la diferencia entre grupos" en general, sino la diferencia en el punto ${X.short} = 0${xl > 0 ? `, que en estos datos ni siquiera existe (mínimo observado: ${F(xl, 1)})` : ''}. Más abajo hay una ficha sobre centrar variables.`, `A common trap! It is not "the difference between groups" in general, but the difference at the point ${X.short} = 0${xl > 0 ? `, which does not even exist in these data (observed minimum: ${F(xl, 1)})` : ''}. There is a card on centering variables further down.`) },
          sgn(c3), { t: `<span class="coef">${F(Math.abs(c3), 3)}</span>·<span class="var-x">${X.v}</span>×<span class="var-x">${T.group.v}</span>`, title: tx(`β₃ = ${F(c3, 3)}: la interacción`, `β₃ = ${F(c3, 3)}: the interaction`), body: tx(`Cuánto <b>cambia la pendiente</b> de ${X.short} al pasar de ${T.group.a}${tx(' a ', ' to ')}${T.group.b}. Si β₃ = 0, las rectas son paralelas. Aquí es ${sig(M.pvals[3])}.`, `How much <b>the slope</b> of ${X.short} <b>changes</b> when moving from ${T.group.a} to ${T.group.b}. If β₃ = 0, the lines are parallel. Here it is ${sig(M.pvals[3])}.`) },
          ' + ', { t: '<span class="err">ε</span>', title: tx('Error', 'Error'), body: tx('Lo no explicado por el modelo.', 'What the model does not explain.') }], 'eq-big'));
      }
      function drawTbl() {
        tblBox.innerHTML = '';
        const rows = [
          [tx('(Intercepto)', '(Intercept)'), 0, tx(`${Y.short} esperado para ${T.group.a}${tx(' con ', ' with ')}${X.short} = 0.`, `Expected ${Y.short} for ${T.group.a} with ${X.short} = 0.`)],
          [X.v, 1, tx(`Pendiente de ${X.short} para <b>${T.group.a}</b> (${T.group.v} = 0).`, `Slope of ${X.short} for <b>${T.group.a}</b> (${T.group.v} = 0).`)],
          [T.group.v, 2, tx(`Diferencia ${T.group.b} − ${T.group.a} <b>cuando ${X.short} = 0</b>.`, `Difference ${T.group.b} − ${T.group.a} <b>when ${X.short} = 0</b>.`)],
          [`${X.v}:${T.group.v}`, 3, tx(`Diferencia de pendientes: la pendiente en ${T.group.b} es β₁ + β₃ = ${F(M.beta[1] + M.beta[3], 3)}.`, `Difference in slopes: the slope for ${T.group.b} is β₁ + β₃ = ${F(M.beta[1] + M.beta[3], 3)}.`)],
        ];
        tblBox.appendChild(h('table', { class: 'ctab coef-table' },
          h('thead', null, h('tr', null, h('th', null, tx('Término', 'Term')), h('th', null, tx('Coef.', 'Coef.')), h('th', null, tx('e.s.', 's.e.')), h('th', null, 'p'), h('th', { class: 'txt' }, tx('Se interpreta como…', 'Interpreted as…')))),
          h('tbody', null, rows.map(([nm, j, txt]) => h('tr', null, h('th', null, h('code', null, nm)),
            h('td', { class: 'num strong', tip: { tag: tx('Coeficiente', 'Coefficient'), title: F(M.beta[j], 3), body: txt } }, F(M.beta[j], 3)),
            h('td', { class: 'num' }, F(M.se[j], 3)),
            h('td', { class: 'num', tip: { tag: tx('Valor p', 'p-value'), title: Stats.fmtP(M.pvals[j]), body: j === 3 ? (M.pvals[j] < 0.05 ? tx('Hay evidencia de que la pendiente difiere entre grupos.', 'There is evidence that the slope differs between groups.') : tx('No hay evidencia suficiente de que las pendientes difieran.', 'There is not enough evidence that the slopes differ.')) : tx('Prueba H₀: coeficiente = 0.', 'Tests H₀: coefficient = 0.') } }, Stats.fmtP(M.pvals[j])),
            h('td', { html: txt }))))));
      }
      function drawSlopes() {
        slopeBox.innerHTML = '';
        const V = M.vcov;
        const sA = { est: M.beta[1], se: Math.sqrt(V[1][1]) };
        const sB = { est: M.beta[1] + M.beta[3], se: Math.sqrt(V[1][1] + V[3][3] + 2 * V[1][3]) };
        const tc = Stats.tInv(0.975, M.df);
        const all = [sA, sB].flatMap((q) => [q.est - tc * q.se, q.est + tc * q.se]).concat([0]);
        const lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.15;
        const c = chart({ x: [lo - pad, hi + pad], y: [0, 2], h: 150, m: { t: 10, r: 20, b: 40, l: 130 }, yTicks: [], xLabel: tx(`efecto de ${X.short}`, `effect of ${X.short}`) });
        c.plot.appendChild(s('line', { class: 'mean-line thin', x1: c.X(0), x2: c.X(0), y1: c.m.t, y2: c.Y(0), tip: { tag: tx('Referencia', 'Reference'), title: tx('Efecto = 0', 'Effect = 0'), body: tx('Si el intervalo de un grupo cruza esta línea, en ese grupo el efecto no es significativo.', 'If the interval for a group crosses this line, the effect is not significant in that group.') } }));
        [[sA, T.group.a, 'ga', 1.4], [sB, T.group.b, 'gb', 0.6]].forEach(([q, name, cls, yy]) => {
          const p = 2 * (1 - Stats.tCdf(Math.abs(q.est / q.se), M.df));
          c.plot.appendChild(s('text', { x: 122, y: c.Y(yy) + 4, 'text-anchor': 'end', class: 'bar-label' }, name));
          c.plot.appendChild(s('line', { class: 'ci-line', x1: c.X(q.est - tc * q.se), x2: c.X(q.est + tc * q.se), y1: c.Y(yy), y2: c.Y(yy) }));
          c.plot.appendChild(s('circle', { class: 'pt ' + cls, cx: c.X(q.est), cy: c.Y(yy), r: 8, tip: { tag: tx('Pendiente simple', 'Simple slope'), title: `${name}: ${F(q.est, 3)} (IC 95%: ${F(q.est - tc * q.se, 3)}${tx(' a ', ' to ')}${F(q.est + tc * q.se, 3)})`, body: tx(`Efecto de ${X.short} dentro de ${name}: ${sig(p)}. ${name === T.group.b ? 'Su error estándar combina las varianzas de β₁ y β₃ y su covarianza.' : ''}`, `Effect of ${X.short} within ${name}: ${sig(p)}. ${name === T.group.b ? 'Its standard error combines the variances of β₁ and β₃ and their covariance.' : ''}`) } }));
        });
        slopeBox.appendChild(c.svg);
      }
      function all() { refit(); drawPlot(); drawEq(); drawTbl(); drawSlopes(); }
      refit();

      const modelSeg = h('div', { class: 'seg' }, [[false, tx('Sin interacción (paralelas)', 'No interaction (parallel)')], [true, tx('Con interacción', 'With interaction')]].map(([v, lbl]) => {
        const b = h('button', { type: 'button', class: v === withInt ? 'on' : '', onclick: () => { withInt = v; modelSeg.querySelectorAll('button').forEach((x2) => x2.classList.toggle('on', x2 === b)); drawPlot(); } }, lbl);
        return b;
      }));
      el.appendChild(askCard());
      el.appendChild(dcard(1, tx(`¿El efecto de ${X.short} es igual en ${T.group.a} y ${T.group.b}?`, `Is the effect of ${X.short} the same for ${T.group.a} and ${T.group.b}?`),
        lead(tx(`Datos simulados de ${base.length} ${T.pop.units}. Mueve cuánto difiere <b>realmente</b> el efecto entre grupos y compara un modelo que obliga a rectas paralelas con uno que permite pendientes distintas.`, `Simulated data for ${base.length} ${T.pop.units}. Move how much the effect <b>really</b> differs between groups and compare a model that forces parallel lines with one that allows different slopes.`)),
        h('div', { class: 'controls' }, modelSeg,
          slider({ label: tx(`Efecto de ${X.short} en ${T.group.b}, relativo a ${T.group.a}`, `Effect of ${X.short} for ${T.group.b}, relative to ${T.group.a}`), min: -1.5, max: 1.5, step: 0.1, value: k, fmt: (v) => Math.abs(v) < 1e-9 ? tx('igual', 'the same') : (v > 0 ? '+' : '−') + F(Math.abs(v) * 100, 0) + '%', onInput: (v) => { k = v; all(); } })),
        plotBox, h('div', { class: 'legend' }, h('span', { class: 'lg ga' }, T.group.a), h('span', { class: 'lg gb' }, T.group.b)),
        callout('tip', tx('Cuando las rectas <b>no son paralelas</b>, decimos que el grupo <b>modera</b> el efecto de la variable. "Interacción" y "moderación" son lo mismo dicho desde la estadística y desde la teoría.', 'When the lines are <b>not parallel</b>, we say the group <b>moderates</b> the effect of the variable. "Interaction" and "moderation" are the same thing, said from the statistical and the theoretical side.'))));

      el.appendChild(dcard(1, tx('Leer los coeficientes de un modelo con interacción', 'Reading the coefficients of a model with an interaction'),
        lead(tx('El término de interacción es el producto de las dos variables. Al incluirlo, <b>cambia el significado</b> de los demás coeficientes. Pasa el mouse sobre cada uno, o tócalo.', 'The interaction term is the product of the two variables. Including it <b>changes the meaning</b> of the other coefficients. Hover over each one, or tap it.')),
        eqBox, h('div', { class: 'table-wrap' }, tblBox),
        callout('warn', tx(`<b>Regla de oro:</b> con una interacción X×D, β₁ es el efecto de X <b>sólo cuando D = 0</b>, y β₂ es la diferencia entre grupos <b>sólo cuando X = 0</b>. Ya no son efectos "generales".`, `<b>Golden rule:</b> with an X×D interaction, β₁ is the effect of X <b>only when D = 0</b>, and β₂ is the difference between groups <b>only when X = 0</b>. They are no longer "general" effects.`))));

      el.appendChild(dcard(1, tx('Pendientes simples: el efecto dentro de cada grupo', 'Simple slopes: the effect within each group'),
        lead(tx(`La forma más clara de reportar una interacción: el efecto de ${X.short} calculado <b>por separado</b> en cada grupo, con su intervalo de confianza.`, `The clearest way to report an interaction: the effect of ${X.short} calculated <b>separately</b> in each group, with its confidence interval.`)),
        slopeBox));

      // ---- Centrar ----
      let cval = Math.round(X.mean);
      const cenBox = h('div');
      function drawCen() {
        cenBox.innerHTML = '';
        const C = fit(y, cval), A0 = fit(y, 0);
        cenBox.appendChild(h('div', { class: 'stats-row' },
          App.stat(tx(`β₂ con ${X.short} sin centrar`, `β₂ with uncentered ${X.short}`), F(A0.beta[2], 2), { tag: tx('Sin centrar', 'Uncentered'), title: tx(`Diferencia entre grupos en ${X.short} = 0`, `Difference between groups at ${X.short} = 0`), body: `${xl > 0 ? tx('Un punto fuera del rango de los datos: una extrapolación.', 'A point outside the range of the data: an extrapolation.') : tx('El valor 0 está dentro del rango observado.', 'The value 0 is within the observed range.')}` }),
          App.stat(tx(`β₂ centrando en ${F(cval, 1)}`, `β₂ centering at ${F(cval, 1)}`), F(C.beta[2], 2), { tag: tx('Centrado', 'Centered'), title: tx(`Diferencia entre grupos en ${X.short} = ${F(cval, 1)}`, `Difference between groups at ${X.short} = ${F(cval, 1)}`), body: tx(`Ahora β₂ responde: "¿cuánto difieren ${T.group.a} y ${T.group.b} para alguien con ${X.short} = ${F(cval, 1)}?" (${sig(C.pvals[2])}).`, `Now β₂ answers: "how much do ${T.group.a} and ${T.group.b} differ for someone with ${X.short} = ${F(cval, 1)}?" (${sig(C.pvals[2])}).`) }),
          App.stat(tx('β₃ (interacción)', 'β₃ (interaction)'), F(C.beta[3], 3), { tag: tx('No cambia', 'Does not change'), title: tx('La interacción es la misma', 'The interaction is the same'), body: tx('Centrar sólo cambia dónde se evalúan los efectos "principales". La interacción, el ajuste (R²) y las predicciones no cambian.', 'Centering only changes where the "main" effects are evaluated. The interaction, the fit (R²) and the predictions do not change.') }),
          App.stat('R²', F(C.r2, 3), { tag: tx('No cambia', 'Does not change'), title: tx('Mismo modelo', 'Same model'), body: tx('Centrar es reparametrizar: es el mismo modelo, expresado de otra forma.', 'Centering is reparameterizing: it is the same model, expressed differently.') })));
      }
      const CEN = () => { drawCen(); return [
        lead(tx(`Si restamos un valor de referencia a ${X.short} (por ejemplo, su media), β₂ pasa a ser la diferencia entre grupos <b>en ese valor</b>. Mueve el punto de centrado.`, `If we subtract a reference value from ${X.short} (for example, its mean), β₂ becomes the difference between groups <b>at that value</b>. Move the centering point.`)),
        h('div', { class: 'controls' }, slider({ label: tx(`Centrar ${X.short} en`, `Center ${X.short} at`), min: Math.floor(xl), max: Math.ceil(xh), step: 0.5, value: cval, fmt: (v) => F(v, 1), onInput: (v) => { cval = v; drawCen(); } })),
        cenBox]; };

      // ---- Continua × continua ----
      let kc = 0.5;
      const ccBox = h('div');
      function drawCC() {
        ccBox.innerHTML = '';
        const b3c = kc * b1 / Z.sd;
        const yc = x.map((xi, i) => Y.mean + b1 * (xi - X.mean) + Z.beta * (z[i] - Z.mean) + b3c * (xi - X.mean) * (z[i] - Z.mean) + E[i]);
        const zc = z.map((v) => v - Z.mean), xc = x.map((v) => v - X.mean);
        const MC = Stats.ols(yc, [xc, zc, xc.map((v, i) => v * zc[i])]);
        const ylo = Math.min(...yc), yhi = Math.max(...yc);
        const c = chart({ x: [xl, xh], y: [ylo, yhi], h: 320, xLabel: `${X.name} (${X.unit})`, yLabel: `${Y.short} (${Y.unit})` });
        x.forEach((xi, i) => c.plot.appendChild(s('circle', { class: 'pt faint ga', cx: c.X(xi), cy: c.Y(yc[i]), r: 2.6, style: { fill: '#b9b2a6' } })));
        [[-1, 'zlo', tx('bajo', 'low')], [0, 'zmid', tx('promedio', 'average')], [1, 'zhi', tx('alto', 'high')]].forEach(([m, cls, word]) => {
          const zv = m * Z.sd, slope = MC.beta[1] + MC.beta[3] * zv, a = MC.beta[0] + MC.beta[2] * zv;
          c.plot.appendChild(s('line', { class: 'zline ' + cls, x1: c.X(xl), x2: c.X(xh), y1: c.Y(a + slope * (xl - X.mean)), y2: c.Y(a + slope * (xh - X.mean)),
            tip: { tag: tx('Pendiente simple', 'Simple slope'), title: `${Z.short} ${word} (${F(Z.mean + zv, 1)}): ${tx('pendiente', 'slope')} = ${F(slope, 3)}`, body: tx(`Efecto de ${X.short} para personas con ${Z.short} ${m === 0 ? 'en su media' : m < 0 ? '1 DE bajo la media' : '1 DE sobre la media'}. Es la convención habitual para graficar interacciones entre variables continuas.`, `Effect of ${X.short} for people with ${Z.short} ${m === 0 ? 'at its mean' : m < 0 ? '1 SD below the mean' : '1 SD above the mean'}. It is the usual convention for plotting interactions between continuous variables.`) } }));
        });
        ccBox.appendChild(c.svg);
        ccBox.appendChild(h('div', { class: 'legend' }, h('span', { class: 'lg zlo' }, tx(`${Z.short} baja (−1 DE)`, `low ${Z.short} (−1 SD)`)), h('span', { class: 'lg zmid' }, tx(`${Z.short} media`, `average ${Z.short}`)), h('span', { class: 'lg zhi' }, tx(`${Z.short} alta (+1 DE)`, `high ${Z.short} (+1 SD)`))));
        ccBox.appendChild(h('div', { class: 'stats-row' },
          App.stat(tx('Interacción β₃', 'Interaction β₃'), F(MC.beta[3], 4), { tag: tx('Continua × continua', 'Continuous × continuous'), title: `β₃ = ${F(MC.beta[3], 4)}`, body: tx(`Por cada unidad adicional de ${Z.short}, la pendiente de ${X.short} cambia en ${F(MC.beta[3], 4)}. ${sig(MC.pvals[3])}.`, `For each additional unit of ${Z.short}, the slope of ${X.short} changes by ${F(MC.beta[3], 4)}. ${sig(MC.pvals[3])}.`) }),
          App.stat(tx(`Pendiente de ${X.short} en la media`, `Slope of ${X.short} at the mean`), F(MC.beta[1], 3), { tag: tx('Con variables centradas', 'With centered variables'), title: 'β₁', body: tx(`Como centramos ambas variables, β₁ es el efecto de ${X.short} para alguien con ${Z.short} promedio.`, `Since we centered both variables, β₁ is the effect of ${X.short} for someone with average ${Z.short}.`) })));
      }
      const CC = () => { drawCC(); return [
        lead(tx(`La lógica es la misma con dos variables numéricas: el efecto de ${X.short} puede depender del nivel de <b>${Z.name}</b>. Como no hay "grupos", se grafica el efecto en tres valores de referencia.`, `The logic is the same with two numeric variables: the effect of ${X.short} can depend on the level of <b>${Z.name}</b>. Since there are no "groups", the effect is plotted at three reference values.`)),
        h('div', { class: 'controls' }, slider({ label: tx(`Cuánto modera ${Z.short}`, `How much ${Z.short} moderates`), min: -1, max: 1, step: 0.1, value: kc, fmt: (v) => F(v, 1), onInput: (v) => { kc = v; drawCC(); } })),
        ccBox]; };

      const FORM = () => [
        h('div', { class: 'f-caption' }, tx(`Error estándar de la pendiente en ${T.group.b}`, `Standard error of the slope for ${T.group.b}`)),
        formula([
          { t: tx('Var(β<sub>1</sub> + β<sub>3</sub>)', 'Var(β<sub>1</sub> + β<sub>3</sub>)'), title: tx('Varianza de una suma de coeficientes', 'Variance of a sum of coefficients'), body: tx('La pendiente de un grupo que no es el de referencia es una suma de coeficientes.', 'The slope of a group other than the reference is a sum of coefficients.') }, ' = ',
          { t: tx('Var(β<sub>1</sub>)', 'Var(β<sub>1</sub>)'), title: tx('Varianza de β₁', 'Variance of β₁'), body: tx('Su error estándar al cuadrado.', 'Its standard error squared.') }, ' + ',
          { t: tx('Var(β<sub>3</sub>)', 'Var(β<sub>3</sub>)'), title: tx('Varianza de β₃', 'Variance of β₃'), body: tx('Ídem.', 'Same.') }, ' + ',
          { t: '2·Cov(β<sub>1</sub>, β<sub>3</sub>)', title: tx('Covarianza', 'Covariance'), body: tx('Suele ser negativa y grande: por eso no basta con mirar los errores estándar de la tabla para saber si el efecto en un grupo es significativo.', 'It is usually negative and large: that is why looking at the standard errors in the table is not enough to know whether the effect in a group is significant.') }])];
      const CODE = () => [
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R'), h('pre', { class: 'code' }, tx(`m <- lm(${Y.v} ~ ${X.v} * ${T.group.v}, data = encuesta)\n# ${X.v} * ${T.group.v} = ${X.v} + ${T.group.v} + ${X.v}:${T.group.v}\nlibrary(marginaleffects)\nslopes(m, variables = "${X.v}", by = "${T.group.v}")`, `m <- lm(${Y.v} ~ ${X.v} * ${T.group.v}, data = survey)\n# ${X.v} * ${T.group.v} = ${X.v} + ${T.group.v} + ${X.v}:${T.group.v}\nlibrary(marginaleffects)\nslopes(m, variables = "${X.v}", by = "${T.group.v}")`))),
          h('div', null, h('div', { class: 'f-caption' }, tx('Stata', 'Stata')), h('pre', { class: 'code' }, tx(`reg ${Y.v} c.${X.v}##i.${T.group.v}\nmargins ${T.group.v}, dydx(${X.v})   // pendientes simples\nmarginsplot`, `reg ${Y.v} c.${X.v}##i.${T.group.v}\nmargins ${T.group.v}, dydx(${X.v})   // simple slopes\nmarginsplot`))))];

      all();
      el.appendChild(stepsCard());

      const EX = { type: 'opt', title: tx('Leer un coeficiente', 'Read a coefficient'),
        question: tx(`En el modelo <code>${Y.v} ~ ${X.v} * ${T.group.v}</code>, el coeficiente de <b>${T.group.v}</b> es significativo. ¿Qué significa?`, `In the model <code>${Y.v} ~ ${X.v} * ${T.group.v}</code>, the coefficient of <b>${T.group.v}</b> is significant. What does it mean?`),
        options: shuffle([
          { text: tx(`Que ${T.group.a} y ${T.group.b} difieren en ${Y.short} cuando ${X.short} = 0.`, `That ${T.group.a} and ${T.group.b} differ in ${Y.short} when ${X.short} = 0.`), correct: true, why: tx('Con interacción, el coeficiente de la dummy es la diferencia entre grupos en el punto donde X vale 0. Por eso conviene centrar X.', 'With an interaction, the dummy coefficient is the difference between groups at the point where X equals 0. That is why it helps to center X.') },
          { text: tx(`Que ${T.group.a} y ${T.group.b} difieren en ${Y.short} en promedio.`, `That ${T.group.a} and ${T.group.b} differ in ${Y.short} on average.`), why: tx('Eso sería cierto en un modelo <b>sin</b> interacción. Aquí depende del valor de X.', 'That would be true in a model <b>without</b> an interaction. Here it depends on the value of X.') },
          { text: tx(`Que el efecto de ${X.short} es distinto entre los grupos.`, `That the effect of ${X.short} is different between the groups.`), why: tx(`Eso lo indica el coeficiente de la interacción (${X.v}:${T.group.v}), no el de la dummy.`, `That is indicated by the interaction coefficient (${X.v}:${T.group.v}), not by the dummy's.`) },
          { text: tx(`Que ${X.short} no tiene efecto en ${T.group.b}.`, `That ${X.short} has no effect for ${T.group.b}.`), why: tx('El coeficiente de la dummy no dice nada sobre pendientes.', 'The dummy coefficient says nothing about slopes.') },
        ], 81) };
      el.append(fichas(Fichas.interacciones(T, { CEN, CC, FORM, CODE })), practice([
        { type: 'num', title: tx('Calcular una pendiente', 'Calculate a slope'), question: tx('<b>Ingreso = 300 + 50 × educación − 40 × mujer − 12 × (educación × mujer)</b>, en miles de $. ¿Cuánto se asocia un año más de educación con el ingreso de las <b>mujeres</b>?', '<b>Income = 300 + 50 × education − 40 × woman − 12 × (education × woman)</b>, in thousands of $. How much is one more year of education associated with the income of <b>women</b>?'), answer: 38, unit: tx('miles de $', 'thousands of $'), hint: tx('Suma el coeficiente de educación y el de la interacción.', 'Add the education coefficient and the interaction coefficient.'), why: tx('50 − 12 = 38. En los hombres, 50.', '50 − 12 = 38. For men, 50.'), wrong: [[50, tx('Esa es la pendiente de los hombres (mujer = 0).', 'That is the slope for men (woman = 0).')], [-12, tx('Esa es la diferencia entre las dos pendientes.', 'That is the difference between the two slopes.')], [-2, tx('El −40 es una diferencia de altura, no de pendiente.', 'The −40 is a difference in height, not in slope.')]] },
        { type: 'num', title: tx('Calcular una brecha', 'Calculate a gap'), question: tx('Con el mismo modelo, ¿cuánto <b>menos</b> ganan las mujeres que los hombres cuando ambos tienen 10 años de educación?', 'With the same model, how much <b>less</b> do women earn than men when both have 10 years of education?'), answer: 160, unit: tx('miles de $', 'thousands of $'), hint: '40 + 12 × 10', why: tx('40 + 12 × 10 = 160. La brecha crece con la educación.', '40 + 12 × 10 = 160. The gap grows with education.'), wrong: [[40, tx('Esa es la brecha con 0 años de educación.', 'That is the gap at 0 years of education.')], [52, tx('Falta multiplicar 12 por los 10 años.', 'You still need to multiply 12 by the 10 years.')], [-160, tx('El número es correcto; como se pregunta cuánto menos, va sin signo.', 'The number is correct; since the question asks how much less, it has no sign.')]] },
        EX,
        { type: 'opt', title: tx('Detectar un error', 'Spot a mistake'), question: tx('"El programa funcionó en escuelas rurales (p = 0,03) y no en las urbanas (p = 0,09); por lo tanto, funciona mejor en las rurales". ¿Qué falta?', '"The program worked in rural schools (p = 0.03) and not in urban ones (p = 0.09); therefore, it works better in rural schools". What is missing?'), options: shuffle([{ text: tx('Probar directamente la diferencia entre ambos efectos.', 'Testing the difference between the two effects directly.'), correct: true, why: tx('Se incluye el producto programa × rural y se mira su intervalo.', 'The product program × rural is included and its interval is examined.') }, { text: tx('Nada: un valor p es menor que 0,05 y el otro no.', 'Nothing: one p-value is below 0.05 and the other is not.'), why: tx('Los dos valores p pueden venir de efectos muy parecidos, o de muestras de distinto tamaño.', 'The two p-values may come from very similar effects, or from samples of different sizes.') }, { text: tx('Usar un nivel de 0,10 en ambos grupos.', 'Using a level of 0.10 in both groups.'), why: tx('Cambiar el umbral después de ver los datos no responde la pregunta.', 'Changing the threshold after seeing the data does not answer the question.') }], 82) },
        { type: 'opt', title: tx('Especificar el modelo', 'Specify the model'), question: tx('Quieres saber si el efecto de la edad sobre la confianza depende de la educación. ¿Qué predictores incluyes?', 'You want to know whether the effect of age on trust depends on education. Which predictors do you include?'), options: shuffle([{ text: tx('Edad, educación y edad × educación.', 'Age, education and age × education.'), correct: true, why: tx('El producto mide el cambio del efecto; las otras dos permiten interpretarlo.', 'The product measures the change in the effect; the other two make it interpretable.') }, { text: tx('Sólo edad × educación.', 'Only age × education.'), why: tx('Mezclaría los efectos propios de cada variable con la interacción.', "It would mix each variable's own effect with the interaction.") }, { text: tx('Sólo edad y educación.', 'Only age and education.'), why: tx('Ese modelo supone que el efecto de la edad es igual en todos los niveles educativos.', 'That model assumes that the effect of age is the same at all levels of education.') }], 83) },
      ]));
    },
  });
})();
