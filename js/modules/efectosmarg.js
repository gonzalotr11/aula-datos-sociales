(function () {
  'use strict';
  const { h, s, chart, pathFrom, lead, slider, formula, shuffle, register, callout, dcard, select, hook, steps, fichas, practice, statRow } = App;
  const F = Stats.fmt, P = (x) => Stats.pctFmt(x);
  const pp = (x, d = 1) => F(x * 100, d) + ' pp';

  /** Efectos marginales del modelo logit estándar del tema, con errores estándar por método delta. */
  function margins(T) {
    const fit = App.fitLogit(T), { x, g, M } = fit;
    const n = x.length, L = Stats.logistic;
    const ameX = (b) => Stats.mean(x.map((xi, i) => { const p = L(b[0] + b[1] * xi + b[2] * g[i]); return b[1] * p * (1 - p); }));
    const ameG = (b) => Stats.mean(x.map((xi) => L(b[0] + b[1] * xi + b[2]) - L(b[0] + b[1] * xi)));
    const xbar = Stats.mean(x), gbar = Stats.mean(g);
    const memX = (b) => { const p = L(b[0] + b[1] * xbar + b[2] * gbar); return b[1] * p * (1 - p); };
    const memG = (b) => L(b[0] + b[1] * xbar + b[2]) - L(b[0] + b[1] * xbar);
    function delta(fn) {
      const est = fn(M.beta), eps = 1e-6;
      const grad = M.beta.map((_, j) => { const b = [...M.beta]; b[j] += eps; return (fn(b) - est) / eps; });
      const v = Stats.sum(grad.map((gi, a) => Stats.sum(grad.map((gj, c) => gi * M.vcov[a][c] * gj))));
      const se = Math.sqrt(v), z = est / se;
      return { est, se, z, p: 2 * (1 - Stats.normCdf(Math.abs(z))), ci: [est - 1.96 * se, est + 1.96 * se] };
    }
    return { ...fit, n, xbar, gbar, delta, ame: [delta(ameX), delta(ameG)], mem: [delta(memX), delta(memG)] };
  }
  App.margins = margins;

  // ---------- Para qué sirve ----------
  function hookCard() {
    let p0 = 0.3; const OR = 1.4, host = h('div'), say = h('p', { class: 'hook-a' });
    const draw = () => { const o = p0 / (1 - p0) * OR, p1 = o / (1 + o), a = Math.round(p0 * 100), b = Math.round(p1 * 100); host.innerHTML = ''; host.appendChild(App.people(a, b - a)); say.innerHTML = tx(`Sin el programa, <b>${a} de cada 100</b> consiguen trabajo. Con el programa, <b>${b}</b>: ${b - a} ${b - a === 1 ? 'persona' : 'personas'} más de cada 100. El odds ratio es 1,4 en todos los casos.`, `Without the program, <b>${a} out of 100</b> find a job. With the program, <b>${b}</b>: ${b - a} more ${b - a === 1 ? 'person' : 'people'} out of every 100. The odds ratio is 1.4 in every case.`); }; draw();
    return hook({ question: tx('El odds ratio es 1,4. ¿Cómo se lo explico a alguien que no sabe estadística?', 'The odds ratio is 1.4. How do I explain it to someone who knows no statistics?'), lead: tx('Un programa de capacitación aumenta los odds de conseguir trabajo en 40%. Nadie piensa en odds, pero todos entienden "tantas personas más de cada 100". Mueve el punto de partida.', 'A training program raises the odds of finding a job by 40%. Nobody thinks in odds, but everyone understands "so many more people out of every 100". Move the starting point.'),
      visual: h('div', null, h('div', { class: 'controls' }, slider({ label: tx('Consiguen trabajo sin el programa', 'Find a job without the program'), min: 0.05, max: 0.95, step: 0.05, value: p0, fmt: (v) => F(v * 100, 0) + '%', onInput: (v) => { p0 = v; draw(); } })), host, say),
      others: [tx('¿En cuántos puntos cambia la probabilidad, en promedio?', 'By how many points does the probability change, on average?'), tx('¿Qué probabilidad tiene una persona con ciertas características?', 'What is the probability for a person with certain characteristics?'), tx('¿El efecto es igual para todas las personas?', 'Is the effect the same for everyone?')] });
  }

  // ---------- Perfiles ----------
  function profileCard(T, R, prob) {
    const { x, X, M } = R, q = (k) => +Stats.quantile(x, k).toFixed(1), xl = Math.floor(Math.min(...x)), xh = Math.ceil(Math.max(...x)), P2 = [{ x: q(0.25), g: 0 }, { x: q(0.75), g: 0 }], host = h('div'), say = h('p', { class: 'readout big' }), L = Stats.logistic, eta = (b, r) => b[0] + b[1] * r.x + b[2] * r.g;
    const draw = () => { const E = P2.map((r) => R.delta((b) => L(eta(b, r)))), D = R.delta((b) => L(eta(b, P2[1])) - L(eta(b, P2[0]))), c = chart({ x: [0, 1], y: [0, 2], h: 170, yTicks: [], xTicks: [0, 0.25, 0.5, 0.75, 1], xFmt: (v) => F(v * 100, 0) + '%', xLabel: tx("probabilidad predicha", "predicted probability"), m: { t: 12, r: 20, b: 42, l: 36 } });
      E.forEach((e, i) => { const y = c.Y(1.5 - i), a = Math.max(0, e.ci[0]), b = Math.min(1, e.ci[1]); c.plot.append(s('rect', { class: 'ci-band ' + (i ? 'good' : ''), x: c.X(a), width: Math.max(2, c.X(b) - c.X(a)), y: y - 11, height: 22, rx: 6 }), s('circle', { class: 'ci-point', cx: c.X(e.est), cy: y, r: 6 }), s('text', { class: 'bar-label', x: 24, y: y + 4, 'text-anchor': 'end' }, 'AB'[i])); }); host.innerHTML = ''; host.appendChild(c.svg);
      const w = (e) => `<b>${F(e.est * 100, 0)}%</b> (${F(Math.max(0, e.ci[0]) * 100, 0)}–${F(Math.min(1, e.ci[1]) * 100, 0)})`; say.innerHTML = `A: ${w(E[0])}. B: ${w(E[1])}. ` + (P2[0].x === P2[1].x && P2[0].g === P2[1].g ? tx('Son el mismo perfil.', 'They are the same profile.') : tx(`Diferencia: <b>${F(D.est * 100, 1)} puntos porcentuales</b> (IC 95%: ${F(D.ci[0] * 100, 1)} a ${F(D.ci[1] * 100, 1)}).`, `Difference: <b>${F(D.est * 100, 1)} percentage points</b> (95% CI: ${F(D.ci[0] * 100, 1)} to ${F(D.ci[1] * 100, 1)}).`)); };
    const ed = (r, l) => h('div', { class: 'profile' }, h('strong', null, l), slider({ label: X.short, min: xl, max: xh, step: X.dec ? 0.5 : 1, value: r.x, fmt: (v) => F(v, 1), onInput: (v) => { r.x = v; draw(); } }), h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, T.group.name), select([{ value: '0', label: T.group.a }, { value: '1', label: T.group.b }], String(r.g), (v) => { r.g = +v; draw(); }))); draw();
    return dcard(1, tx('Elegir perfiles: comparar personas reconocibles', 'Choosing profiles: comparing recognizable people'), lead(tx(`Un perfil es una combinación concreta de características. Al inicio se comparan dos personas del grupo ${T.group.a}: una en el cuarto más bajo de ${X.short} (percentil 25) y otra en el más alto (percentil 75). Cámbialas.`, `A profile is a concrete combination of characteristics. At first, two people from group ${T.group.a} are compared: one at the 25th percentile of ${X.short} and another at the 75th. Change them.`)), h('div', { class: 'two-col' }, ed(P2[0], tx('Perfil A', 'Profile A')), ed(P2[1], tx('Perfil B', 'Profile B'))), host, say,
      callout('tip', tx('Elige perfiles que <b>existan</b> en tus datos y cambia pocas cosas a la vez. Si A y B difieren en todo, no se sabrá qué explica la diferencia.', 'Choose profiles that <b>exist</b> in your data and change few things at a time. If A and B differ in everything, it will not be clear what explains the difference.')));
  }

  const stepsCard = () => steps({ lead: tx('Tres cálculos cortos.', 'Three short calculations.'), tabs: [
    { label: tx('OR a personas de cada 100', 'OR to people out of 100'), intro: tx('El OR del programa es <b>1,4</b> y sin él consigue trabajo el <b>30%</b>.', 'The OR of the program is <b>1.4</b> and without it <b>30%</b> find a job.'), steps: [
      { t: tx('Odds sin el programa.', 'Odds without the program.'), r: tx('0,30 / 0,70 = <b>0,43</b>', '0.30 / 0.70 = <b>0.43</b>') }, { t: tx('Multiplica por el OR.', 'Multiply by the OR.'), r: tx('0,43 × 1,4 = <b>0,60</b>', '0.43 × 1.4 = <b>0.60</b>') }, { t: tx('Vuelve a probabilidad.', 'Convert back to probability.'), r: tx('0,60 / 1,60 = <b>37,5%</b>', '0.60 / 1.60 = <b>37.5%</b>') },
      { t: tx('Dilo en una frase.', 'Say it in one sentence.'), r: tx('"De cada 100 personas, unas <b>7 u 8 más</b> consiguen trabajo con el programa."', '"Out of every 100 people, about <b>7 or 8 more</b> find a job with the program."') }] },
    { label: tx('Un AME a mano', 'An AME by hand'), intro: tx('Coeficiente logit: <b>0,4</b>. Cuatro personas tienen probabilidades de <b>10%, 30%, 50% y 90%</b>.', 'Logit coefficient: <b>0.4</b>. Four people have probabilities of <b>10%, 30%, 50% and 90%</b>.'), steps: [
      { t: tx('Calcula p × (1 − p) para cada una.', 'Calculate p × (1 − p) for each.'), r: tx('0,09; 0,21; 0,25; 0,09', '0.09, 0.21, 0.25, 0.09') }, { t: tx('Multiplica cada valor por 0,4.', 'Multiply each value by 0.4.'), r: tx('3,6; 8,4; 10,0 y 3,6 puntos porcentuales. El efecto es mayor en quien está en 50%.', '3.6, 8.4, 10.0 and 3.6 percentage points. The effect is largest for the person at 50%.') },
      { t: tx('Promedia.', 'Average.'), r: tx('(3,6 + 8,4 + 10,0 + 3,6) / 4 = <b>6,4 puntos porcentuales</b>. Ese es el AME.', '(3.6 + 8.4 + 10.0 + 3.6) / 4 = <b>6.4 percentage points</b>. That is the AME.') },
      { t: tx('Comprueba con el atajo de dividir por 4.', 'Check with the divide-by-4 shortcut.'), r: tx('0,4 / 4 = 0,10: ningún efecto puede superar 10 puntos. 6,4 es razonable.', '0.4 / 4 = 0.10: no effect can exceed 10 points. 6.4 is reasonable.') }] },
    { label: tx('Puntos o porcentaje', 'Points or percent'), intro: tx('La participación electoral de los jóvenes pasa de <b>20%</b> a <b>25%</b>.', 'Youth voter turnout goes from <b>20%</b> to <b>25%</b>.'), steps: [
      { t: tx('Resta: cambio en puntos porcentuales.', 'Subtract: change in percentage points.'), r: tx('25 − 20 = <b>5 puntos porcentuales</b>', '25 − 20 = <b>5 percentage points</b>') }, { t: tx('Divide por el valor inicial: cambio relativo.', 'Divide by the starting value: relative change.'), r: tx('5 / 20 = <b>25%</b> más', '5 / 20 = <b>25%</b> more') }, { t: tx('¿Cuál informar?', 'Which one to report?'), r: tx('Los puntos porcentuales, y siempre junto al punto de partida. "Aumentó 25%" por sí solo hace parecer grande un cambio de 5 puntos.', 'The percentage points, and always with the starting point. "It rose by 25%" on its own makes a 5-point change look large.') }] }] });

  register({
    hook: hookCard,
    id: 'efectosmarg',
    subtitle: (T) => tx(`Los coeficientes logit están en log-odds y las razones de odds multiplican odds: ninguno dice directamente <b>cuántos puntos porcentuales</b> cambia la probabilidad de ${T.cat2.event}. Los efectos marginales sí.`, `Logit coefficients are in log-odds and odds ratios multiply odds: neither tells you directly <b>how many percentage points</b> the probability of ${T.cat2.event} changes. Marginal effects do.`),
    render(el, T) {
      const R = margins(T);
      const { x, g, X, M } = R, [b0, b1, b2] = M.beta, ev = T.cat2.event;
      const xl = Math.min(...x), xh = Math.max(...x);
      const prob = (xv, gv) => Stats.logistic(b0 + b1 * xv + b2 * gv);
      const me = (xv, gv) => { const p = prob(xv, gv); return b1 * p * (1 - p); };

      // ---- 1. Pendiente de la curva ----
      let xv = +(X.mean).toFixed(1), gv = 0;
      const tanBox = h('div'), tanStats = h('div', { class: 'stats-row' });
      function drawTan() {
        tanBox.innerHTML = '';
        const c = chart({ x: [xl, xh], y: [0, 1], h: 330, xLabel: X.name.includes('(') ? X.name : `${X.name} (${X.unit})`, yLabel: `P(${ev})`, yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%' });
        const pts = []; for (let i = 0; i <= 160; i++) { const xx = xl + (xh - xl) * i / 160; pts.push([c.X(xx), c.Y(prob(xx, gv))]); }
        c.plot.appendChild(s('path', { d: pathFrom(pts), class: 'logit-curve', tip: { tag: tx('Probabilidad predicha', 'Predicted probability'), title: tx(`P(${ev}) según ${X.short}`, `P(${ev}) by ${X.short}`), body: tx(`Para ${T.pop.units} del grupo "${gv ? T.group.b : T.group.a}". La curva tiene distinta inclinación en cada punto: por eso el efecto en probabilidad no es constante.`, `For ${T.pop.units} in group "${gv ? T.group.b : T.group.a}". The curve has a different slope at each point: that is why the effect on probability is not constant.`) } }));
        const p0 = prob(xv, gv), m = me(xv, gv), span = (xh - xl) * 0.18;
        const t0 = Math.max(0, Math.min(1, p0 - m * span)), t1 = Math.max(0, Math.min(1, p0 + m * span));
        c.plot.appendChild(s('line', { class: 'tangent', x1: c.X(xv - span), x2: c.X(xv + span), y1: c.Y(p0 - m * span), y2: c.Y(p0 + m * span),
          tip: { tag: tx('Efecto marginal', 'Marginal effect'), title: tx(`Pendiente en ${X.short} = ${F(xv, 1)}: ${pp(m, 2)} por unidad`, `Slope at ${X.short} = ${F(xv, 1)}: ${pp(m, 2)} per unit`), body: tx(`La recta tangente muestra la inclinación de la curva <b>en este punto</b>. Si ${X.short} sube una unidad (desde ${F(xv, 1)}), la probabilidad de ${ev} cambia aproximadamente <b>${pp(m, 2)}</b>.`, `The tangent line shows the slope of the curve <b>at this point</b>. If ${X.short} goes up one unit (from ${F(xv, 1)}), the probability of ${ev} changes by approximately <b>${pp(m, 2)}</b>.`) } }));
        c.plot.appendChild(s('line', { class: 'guide', x1: c.X(xv), x2: c.X(xv), y1: c.Y(0), y2: c.Y(p0) }));
        c.plot.appendChild(s('circle', { class: 'ci-point', cx: c.X(xv), cy: c.Y(p0), r: 7, tip: { tag: tx('Punto de evaluación', 'Evaluation point'), title: `${X.short} = ${F(xv, 1)} → P = ${P(p0)}`, body: tx(`Aquí p(1 − p) = ${F(p0 * (1 - p0), 3)}. Es máximo (0,25) cuando p = 50%, y pequeño cerca de 0% o 100%.`, `Here p(1 − p) = ${F(p0 * (1 - p0), 3)}. It is largest (0.25) when p = 50%, and small near 0% or 100%.`) } }));
        tanBox.appendChild(c.svg);
        tanStats.innerHTML = '';
        tanStats.append(
          App.stat(tx('Probabilidad', 'Probability'), P(p0), { tag: tx('Predicción', 'Prediction'), title: `P(${ev})`, body: tx(`Para ${X.short} = ${F(xv, 1)} y grupo ${gv ? T.group.b : T.group.a}.`, `For ${X.short} = ${F(xv, 1)} and group ${gv ? T.group.b : T.group.a}.`) }),
          App.stat(tx('Efecto marginal', 'Marginal effect'), pp(m, 2), { tag: 'dP/dX', title: `β₁ · p(1 − p) = ${F(b1, 3)} × ${F(p0 * (1 - p0), 3)}`, body: tx('Cambio en la probabilidad por unidad de X, evaluado en este punto.', 'Change in probability per unit of X, evaluated at this point.') }),
          App.stat(tx('Razón de odds', 'Odds ratio'), F(M.or[1], 3), { tag: tx('Constante', 'Constant'), title: tx('El OR no cambia', 'The OR does not change'), body: tx('Mueve el control: el OR es el mismo en todo el rango, pero el efecto en puntos porcentuales sí cambia.', 'Move the control: the OR is the same across the whole range, but the effect in percentage points does change.') }));
      }
      drawTan();
      el.appendChild(dcard(1, tx('Un mismo coeficiente, efectos distintos', 'Same coefficient, different effects'),
        lead(tx(`La probabilidad predicha sigue una curva en S. El <b>efecto marginal</b> es su pendiente: cuántos puntos porcentuales cambia la probabilidad por cada unidad de ${X.short}. Mueve el punto y mira la recta tangente.`, `The predicted probability follows an S-curve. The <b>marginal effect</b> is its slope: how many percentage points the probability changes for each unit of ${X.short}. Move the point and watch the tangent line.`)),
        h('div', { class: 'controls' },
          slider({ label: tx(`Evaluar en ${X.short} =`, `Evaluate at ${X.short} =`), min: Math.floor(xl), max: Math.ceil(xh), step: 0.1, value: xv, fmt: (v) => F(v, 1), onInput: (v) => { xv = v; drawTan(); } }),
          h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, T.group.name), select([{ value: '0', label: T.group.a }, { value: '1', label: T.group.b }], '0', (v) => { gv = +v; drawTan(); }))),
        tanBox, tanStats));

      // ---- 2. Tres resúmenes ----
      const meCurve = (() => {
        const lo = 0, hi = Math.abs(b1) * 0.25 * 1.15;
        const c = chart({ x: [xl, xh], y: [Math.min(0, b1 * 0.25 * 1.15), Math.max(0, b1 * 0.25 * 1.15)], h: 240, xLabel: X.name.includes('(') ? X.name : `${X.name} (${X.unit})`, yLabel: tx('efecto marginal (pp)', 'marginal effect (pp)'), yFmt: (v) => F(v * 100, 1) });
        const pts = []; for (let i = 0; i <= 160; i++) { const xx = xl + (xh - xl) * i / 160; pts.push([c.X(xx), c.Y(me(xx, Math.round(R.gbar)))]); }
        c.plot.appendChild(s('path', { d: pathFrom(pts), class: 'curve strong' }));
        // histograma de X (dónde están los datos)
        const bins = App.histogram(x, xl, xh, 24), mx = Math.max(...bins.map((b) => b.n)), ymin = c.Y.domain[0], yr = c.Y.domain[1] - c.Y.domain[0];
        bins.forEach((b) => c.plot.appendChild(s('rect', { class: 'bar pop', x: c.X(b.x0), width: c.X(b.x1) - c.X(b.x0) - 1, y: c.Y(ymin + yr * 0.25 * b.n / mx), height: c.Y(ymin) - c.Y(ymin + yr * 0.25 * b.n / mx),
          tip: { tag: tx('Dónde están los datos', 'Where the data are'), title: tx(`${b.n} casos con ${X.short} entre ${F(b.x0, 1)} y ${F(b.x1, 1)}`, `${b.n} cases with ${X.short} between ${F(b.x0, 1)} and ${F(b.x1, 1)}`), body: tx('El AME promedia el efecto marginal de cada caso: los tramos con más casos pesan más.', 'The AME averages the marginal effect of each case: ranges with more cases weigh more.') } })));
        const ameV = R.ame[0].est, memV = R.mem[0].est;
        c.plot.appendChild(s('line', { class: 'ame-line', x1: c.X(xl), x2: c.X(xh), y1: c.Y(ameV), y2: c.Y(ameV), tip: { tag: 'AME', title: tx(`Efecto marginal promedio = ${pp(ameV, 2)}`, `Average marginal effect = ${pp(ameV, 2)}`), body: tx('Promedio de los efectos marginales de todas las personas de la muestra, cada una con sus propios valores.', 'Average of the marginal effects of everyone in the sample, each with their own values.') } }));
        c.plot.appendChild(s('circle', { class: 'ci-point', cx: c.X(R.xbar), cy: c.Y(memV), r: 6, tip: { tag: 'MEM', title: tx(`Efecto en la media = ${pp(memV, 2)}`, `Effect at the mean = ${pp(memV, 2)}`), body: tx(`El efecto marginal de una persona "promedio" (${X.short} = ${F(R.xbar, 1)}, ${T.group.v} = ${F(R.gbar, 2)}). Ojo: nadie tiene ${T.group.v} = ${F(R.gbar, 2)}.`, `The marginal effect for an "average" person (${X.short} = ${F(R.xbar, 1)}, ${T.group.v} = ${F(R.gbar, 2)}). Note: nobody has ${T.group.v} = ${F(R.gbar, 2)}.`) } }));
        return c.svg;
      })();
      const row = (name, kind, r, body) => h('tr', null, h('th', null, name), h('td', null, kind),
        h('td', { class: 'num strong', tip: { tag: kind, title: `${pp(r.est, 2)}`, body } }, pp(r.est, 2)),
        h('td', { class: 'num', tip: { tag: tx('IC 95% (método delta)', '95% CI (delta method)'), title: `${pp(r.ci[0], 2)}${tx(' a ', ' to ')}${pp(r.ci[1], 2)}`, body: r.ci[0] > 0 || r.ci[1] < 0 ? tx('No incluye 0: efecto significativo.', 'Does not include 0: significant effect.') : tx('Incluye 0: no podemos descartar ausencia de efecto.', 'Includes 0: we cannot rule out the absence of an effect.') } }, `${F(r.ci[0] * 100, 1)}${tx(' a ', ' to ')}${F(r.ci[1] * 100, 1)}`),
        h('td', { class: 'num' }, Stats.fmtP(r.p)));
      el.appendChild(dcard(1, tx('Resumir en un solo número: AME y MEM', 'Summarizing in a single number: AME and MEM'),
        lead(tx('Como el efecto cambia de persona a persona, hay que decidir <b>dónde</b> evaluarlo. Las dos opciones más usadas:', 'Since the effect changes from person to person, you have to decide <b>where</b> to evaluate it. The two most common options:')),
        h('div', { class: 'two-col' },
          h('div', { class: 'concept', tip: { tag: tx('Recomendado', 'Recommended'), title: 'AME: Average Marginal Effect', body: tx('Se calcula el efecto marginal para <b>cada persona</b> con sus valores reales y luego se promedia. Es el más usado hoy: describe el efecto típico en la población estudiada.', 'The marginal effect is calculated for <b>each person</b> with their real values and then averaged. It is the most widely used today: it describes the typical effect in the population studied.') } }, h('strong', null, tx('AME · efecto marginal promedio', 'AME · average marginal effect')), h('span', null, tx('Promedio de los efectos de cada caso', 'Average of the effects of each case'))),
          h('div', { class: 'concept', tip: { tag: tx('Alternativa', 'Alternative'), title: 'MEM: Marginal Effect at the Means', body: tx('Se evalúa una sola vez, con todas las variables en su media. Problema: con variables dicotómicas, "la media" (ej. 0,5) no corresponde a ninguna persona real.', 'It is evaluated once, with all variables at their mean. Problem: with dichotomous variables, "the mean" (e.g. 0.5) does not correspond to any real person.') } }, h('strong', null, tx('MEM · efecto en la media', 'MEM · effect at the mean')), h('span', null, tx('Efecto de una persona "promedio"', 'Effect for an "average" person')))),
        meCurve,
        h('div', { class: 'table-wrap' }, h('table', { class: 'ctab coef-table' },
          h('thead', null, h('tr', null, h('th', null, tx('Variable', 'Variable')), h('th', { class: 'txt' }, tx('Tipo', 'Type')), h('th', { tip: { tag: tx('Columna', 'Column'), title: tx('Puntos porcentuales (pp)', 'Percentage points (pp)'), body: tx('Diferencia entre dos porcentajes. Pasar de 40% a 45% es +5 pp (no "+5%", que sería 42%).', 'Difference between two percentages. Going from 40% to 45% is +5 pp (not "+5%", which would be 42%).') } }, tx('Efecto', 'Effect')), h('th', null, tx('IC 95%', '95% CI')), h('th', null, 'p'))),
          h('tbody', null,
            row(X.v, 'AME', R.ame[0], tx(`En promedio, una unidad más de ${X.short} se asocia con un cambio de <b>${pp(R.ame[0].est, 2)}</b> en la probabilidad de ${ev}, manteniendo constante ${T.group.name}.`, `On average, one more unit of ${X.short} is associated with a change of <b>${pp(R.ame[0].est, 2)}</b> in the probability of ${ev}, holding ${T.group.name} constant.`)),
            row(X.v, 'MEM', R.mem[0], tx(`Para una persona con valores promedio, una unidad más de ${X.short} cambia la probabilidad en <b>${pp(R.mem[0].est, 2)}</b>.`, `For a person with average values, one more unit of ${X.short} changes the probability by <b>${pp(R.mem[0].est, 2)}</b>.`)),
            row(T.group.v, tx('AME (cambio discreto)', 'AME (discrete change)'), R.ame[1], tx(`Si cada persona pasara de ${T.group.a}${tx(' a ', ' to ')}${T.group.b} (con su propio ${X.short}), su probabilidad de ${ev} cambiaría en promedio <b>${pp(R.ame[1].est, 2)}</b>. Para variables dicotómicas se calcula la <b>diferencia</b> entre las dos probabilidades, no una derivada.`, `If each person moved from ${T.group.a} to ${T.group.b} (with their own ${X.short}), their probability of ${ev} would change on average by <b>${pp(R.ame[1].est, 2)}</b>. For dichotomous variables the <b>difference</b> between the two probabilities is calculated, not a derivative.`))))),
        callout('tip', tx(`<b>Para reportar:</b> "En promedio, cada unidad adicional de ${X.short} se asocia con ${R.ame[0].est >= 0 ? 'un aumento' : 'una disminución'} de ${F(Math.abs(R.ame[0].est) * 100, 1)} puntos porcentuales en la probabilidad de ${ev} (AME; IC 95%: ${F(R.ame[0].ci[0] * 100, 1)}${tx(' a ', ' to ')}${F(R.ame[0].ci[1] * 100, 1)})."`, `<b>For reporting:</b> "On average, each additional unit of ${X.short} is associated with ${R.ame[0].est >= 0 ? 'an increase' : 'a decrease'} of ${F(Math.abs(R.ame[0].est) * 100, 1)} percentage points in the probability of ${ev} (AME; 95% CI: ${F(R.ame[0].ci[0] * 100, 1)} to ${F(R.ame[0].ci[1] * 100, 1)})."`))));

      // ---- 3. Probabilidades predichas por grupo ----
      let xg = +(X.mean).toFixed(1);
      const grpBox = h('div');
      function drawGrp() {
        grpBox.innerHTML = '';
        const c = chart({ x: [xl, xh], y: [0, 1], h: 300, xLabel: X.name.includes('(') ? X.name : `${X.name} (${X.unit})`, yLabel: `P(${ev})`, yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%' });
        [0, 1].forEach((gg) => {
          const pts = []; for (let i = 0; i <= 160; i++) { const xx = xl + (xh - xl) * i / 160; pts.push([c.X(xx), c.Y(prob(xx, gg))]); }
          c.plot.appendChild(s('path', { d: pathFrom(pts), class: 'pred-curve ' + (gg ? 'gb' : 'ga'), tip: { tag: tx('Probabilidad predicha', 'Predicted probability'), title: gg ? T.group.b : T.group.a, body: tx(`Probabilidad de ${ev} para ${T.pop.units} ${gg ? T.group.b : T.group.a}, según ${X.short}.`, `Probability of ${ev} for ${gg ? T.group.b : T.group.a}, by ${X.short}.`) } }));
        });
        const pa = prob(xg, 0), pb = prob(xg, 1);
        c.plot.appendChild(s('line', { class: 'gap-line', x1: c.X(xg), x2: c.X(xg), y1: c.Y(pa), y2: c.Y(pb), tip: { tag: tx('Diferencia entre grupos', 'Difference between groups'), title: `${pp(pb - pa, 2)}${tx(' con ', ' with ')}${X.short} = ${F(xg, 1)}`, body: tx(`${T.group.b}: ${P(pb)} · ${T.group.a}: ${P(pa)}. La razón de odds entre grupos es siempre ${F(M.or[2], 2)}, pero la brecha en puntos porcentuales <b>cambia</b> según ${X.short}.`, `${T.group.b}: ${P(pb)} · ${T.group.a}: ${P(pa)}. The odds ratio between groups is always ${F(M.or[2], 2)}, but the gap in percentage points <b>changes</b> with ${X.short}.`) } }));
        [[pa, 'ga'], [pb, 'gb']].forEach(([p, cls]) => c.plot.appendChild(s('circle', { class: 'pt ' + cls, cx: c.X(xg), cy: c.Y(p), r: 6 })));
        grpBox.appendChild(c.svg);
      }
      drawGrp();
      el.appendChild(dcard(1, tx('Probabilidades predichas: la forma más clara de comunicar', 'Predicted probabilities: the clearest way to communicate'),
        lead(tx(`Muchas veces lo mejor es mostrar directamente las probabilidades predichas para perfiles concretos. Aquí, ${T.group.a} vs. ${T.group.b} a lo largo de ${X.short}. Mueve el punto de comparación.`, `Often the best option is to show the predicted probabilities for concrete profiles directly. Here, ${T.group.a} vs. ${T.group.b} across ${X.short}. Move the comparison point.`)),
        h('div', { class: 'controls' }, slider({ label: tx(`Comparar con ${X.short} =`, `Compare at ${X.short} =`), min: Math.floor(xl), max: Math.ceil(xh), step: 0.1, value: xg, fmt: (v) => F(v, 1), onInput: (v) => { xg = v; drawGrp(); } })),
        grpBox, h('div', { class: 'legend' }, h('span', { class: 'lg ga' }, T.group.a), h('span', { class: 'lg gb' }, T.group.b))));

      // ---- 4. Fórmulas ----
      const FORM = () => [
        formula([
          { t: '<span class="frac"><span>∂p</span><span>∂x</span></span>', title: tx('Derivada de la probabilidad respecto de X', 'Derivative of the probability with respect to X'), body: tx('La pendiente de la curva logística en un punto: el cambio instantáneo en la probabilidad.', 'The slope of the logistic curve at a point: the instantaneous change in probability.') }, ' = ',
          { t: 'β<sub>1</sub>', title: tx('Coeficiente logit', 'Logit coefficient'), body: tx(`Aquí ${F(b1, 3)}. Determina el signo del efecto.`, `Here ${F(b1, 3)}. It determines the sign of the effect.`) }, ' · ',
          { t: 'p(1 − p)', title: tx('Factor que depende del punto', 'Factor that depends on the point'), body: tx('Vale 0,25 cuando p = 0,5 y se acerca a 0 cuando p está cerca de 0 o 1. Por eso el efecto es mayor en la zona media de la curva.', 'It equals 0.25 when p = 0.5 and approaches 0 when p is close to 0 or 1. That is why the effect is larger in the middle of the curve.') }]),
        h('div', { class: 'f-caption' }, tx('Atajo: la regla de dividir por 4', 'Shortcut: the divide-by-4 rule')),
        formula([
          { t: tx('efecto máximo', 'maximum effect'), title: tx('Cota superior del efecto marginal', 'Upper bound of the marginal effect'), body: tx('Como p(1 − p) nunca supera 0,25, el efecto marginal nunca supera β/4.', 'Since p(1 − p) never exceeds 0.25, the marginal effect never exceeds β/4.') }, ' ≈ ',
          { t: '<span class="frac"><span>β<sub>1</sub></span><span>4</span></span>', title: `${F(b1, 3)} / 4 = ${F(b1 / 4, 4)}`, body: tx(`Con β₁ = ${F(b1, 3)}, el efecto marginal de ${X.short} es como máximo ${pp(Math.abs(b1) / 4, 2)} por unidad. Útil para leer un output logit "a ojo".`, `With β₁ = ${F(b1, 3)}, the marginal effect of ${X.short} is at most ${pp(Math.abs(b1) / 4, 2)} per unit. Useful for reading a logit output "by eye".`) }]),
        callout('note', tx('Para predictores dicotómicos no se usa la derivada sino el <b>cambio discreto</b>: P(Y=1 | grupo=1) − P(Y=1 | grupo=0), calculado para cada caso y promediado.', 'For dichotomous predictors the derivative is not used but the <b>discrete change</b>: P(Y=1 | group=1) − P(Y=1 | group=0), calculated for each case and averaged.'))];

      const DELTA = () => [
        lead(tx('El AME es una función no lineal de los coeficientes. Su error estándar se obtiene con el <b>método delta</b>: se aproxima la función por su gradiente y se combina con la matriz de covarianzas de los β.', 'The AME is a nonlinear function of the coefficients. Its standard error is obtained with the <b>delta method</b>: the function is approximated by its gradient and combined with the covariance matrix of the β.')),
        formula([
          { t: tx('Var(AME)', 'Var(AME)'), title: tx('Varianza del efecto marginal promedio', 'Variance of the average marginal effect'), body: tx('Su raíz es el error estándar que aparece en los outputs.', 'Its square root is the standard error shown in the outputs.') }, ' ≈ ',
          { t: '∇g(β)<sup>⊤</sup>', title: tx('Gradiente', 'Gradient'), body: tx('Cuánto cambia el AME si se mueve levemente cada coeficiente.', 'How much the AME changes if each coefficient moves slightly.') },
          { t: 'V(β)', title: tx('Matriz de covarianzas de los coeficientes', 'Covariance matrix of the coefficients'), body: tx('La entrega el modelo logit (inversa de la información de Fisher).', 'Provided by the logit model (inverse of the Fisher information).') },
          { t: '∇g(β)', title: tx('Gradiente', 'Gradient'), body: tx('El mismo vector, a ambos lados.', 'The same vector, on both sides.') }])];
      const CODE = () => [
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, tx('R (paquete marginaleffects)', 'R (marginaleffects package)')), h('pre', { class: 'code' }, tx(`library(marginaleffects)\nm <- glm(${T.cat2.v} ~ ${X.v} + ${T.group.v},\n         family = binomial, data = encuesta)\navg_slopes(m)        # AME\nslopes(m, newdata = "mean")   # MEM\navg_predictions(m, by = "${T.group.v}")`, `library(marginaleffects)\nm <- glm(${T.cat2.v} ~ ${X.v} + ${T.group.v},\n         family = binomial, data = survey)\navg_slopes(m)        # AME\nslopes(m, newdata = "mean")   # MEM\navg_predictions(m, by = "${T.group.v}")`))),
          h('div', null, h('div', { class: 'f-caption' }, tx('Stata', 'Stata')), h('pre', { class: 'code' }, `logit ${T.cat2.v} ${X.v} i.${T.group.v}\nmargins, dydx(*)            // AME\nmargins, dydx(*) atmeans    // MEM\nmargins ${T.group.v}, at(${X.v}=(${Math.round(xl)}(${Math.max(1, Math.round((xh - xl) / 5))})${Math.round(xh)}))`))),
        h('p', { class: 'muted' }, tx('Puedes ver cómo luce la salida de ', 'You can see what the output of '), h('code', null, 'margins'), tx(' de Stata en el ', ' in Stata looks like in the '), h('a', { href: '#outputs' }, tx('Lector de outputs', 'Output reader')), '.')];
      el.append(profileCard(T, R, prob), stepsCard());

      const a = R.ame[0].est;
      const EX = { type: 'opt', title: tx('Interpretar un AME', 'Interpret an AME'),
        question: tx(`Un estudio reporta para ${X.short} un AME = <b>${F(a, 3)}</b> sobre la probabilidad de ${ev}. ¿Cómo se interpreta?`, `A study reports an AME = <b>${F(a, 3)}</b> for ${X.short} on the probability of ${ev}. How is it interpreted?`),
        options: shuffle([
          { text: tx(`En promedio, una unidad más de ${X.short} se asocia con ${a >= 0 ? 'un aumento' : 'una disminución'} de ${F(Math.abs(a) * 100, 1)} puntos porcentuales en la probabilidad.`, `On average, one more unit of ${X.short} is associated with ${a >= 0 ? 'an increase' : 'a decrease'} of ${F(Math.abs(a) * 100, 1)} percentage points in the probability.`), correct: true, why: tx(`El AME está en la escala de probabilidad: ${F(a, 3)} = ${F(a * 100, 1)} puntos porcentuales.`, `The AME is on the probability scale: ${F(a, 3)} = ${F(a * 100, 1)} percentage points.`) },
          { text: tx(`Una unidad más de ${X.short} multiplica la probabilidad por ${F(a, 3)}.`, `One more unit of ${X.short} multiplies the probability by ${F(a, 3)}.`), why: tx('Eso confunde el AME con una razón (como el OR). El AME es una diferencia, no un multiplicador.', 'That confuses the AME with a ratio (like the OR). The AME is a difference, not a multiplier.') },
          { text: tx(`Una unidad más de ${X.short} ${a >= 0 ? 'aumenta' : 'disminuye'} la probabilidad un ${F(Math.abs(a) * 100, 1)}% para todas las personas por igual.`, `One more unit of ${X.short} ${a >= 0 ? 'increases' : 'decreases'} the probability by ${F(Math.abs(a) * 100, 1)}% for everyone equally.`), why: tx('Es un <b>promedio</b>: el efecto es mayor para quienes están cerca de p = 50% y menor en los extremos.', 'It is an <b>average</b>: the effect is larger for those close to p = 50% and smaller at the extremes.') },
          { text: tx(`Los log-odds cambian en ${F(a, 3)} por unidad.`, `The log-odds change by ${F(a, 3)} per unit.`), why: tx('El cambio en log-odds es el coeficiente β, no el AME.', 'The change in log-odds is the coefficient β, not the AME.') },
        ], 71) };
      el.append(fichas(Fichas.efectosmarg(T, { R, FORM, DELTA, CODE })), practice([
        EX,
        { type: 'num', title: tx('Contar puntos', 'Count points'), question: tx('La probabilidad de abandonar los estudios baja de 24% a 18%. ¿En cuántos <b>puntos porcentuales</b> baja?', 'The probability of dropping out falls from 24% to 18%. By how many <b>percentage points</b> does it fall?'), answer: 6, unit: 'pp', hint: '24 − 18', why: '24 − 18 = 6. ' + tx('En términos relativos, baja 25%.', 'In relative terms, it falls by 25%.'), wrong: [[25, tx('Ese es el cambio relativo.', 'That is the relative change.')], [-6, tx('Correcto en tamaño; como se pregunta cuánto baja, va sin signo.', 'Correct in size; since the question asks how much it falls, it has no sign.')]] },
        { type: 'num', title: tx('Usar el atajo', 'Use the shortcut'), question: tx('Un coeficiente logit vale <b>0,2</b>. ¿Cuál es el <b>máximo</b> efecto posible en puntos porcentuales por unidad de X?', 'A logit coefficient is <b>0.2</b>. What is the <b>maximum</b> possible effect in percentage points per unit of X?'), answer: 5, unit: 'pp', hint: tx('Divide por 4 y pasa a porcentaje.', 'Divide by 4 and convert to a percentage.'), why: tx('0,2 / 4 = 0,05 = 5 puntos porcentuales.', '0.2 / 4 = 0.05 = 5 percentage points.'), wrong: [[20, tx('Falta dividir por 4.', 'You still need to divide by 4.')], [0.05, tx('Vas bien: exprésalo en puntos porcentuales.', 'You are on track: express it in percentage points.')]] },
        { type: 'opt', title: tx('Comparar dos personas', 'Compare two people'), question: tx('El efecto de una hora de estudio sobre la probabilidad de aprobar, ¿para quién es mayor?', 'For whom is the effect of one study hour on the probability of passing larger?'), options: shuffle([{ text: tx('Para quien tiene 50% de probabilidad de aprobar.', 'For someone with a 50% probability of passing.'), correct: true, why: tx('La curva es más inclinada en el centro.', 'The curve is steepest in the middle.') }, { text: tx('Para quien tiene 95%.', 'For someone with 95%.'), why: tx('Ya casi no puede subir más.', 'There is hardly any room left to rise.') }, { text: tx('Es igual para ambas personas, porque el OR es el mismo.', 'It is the same for both people, because the OR is the same.'), why: tx('Es igual en odds, no en probabilidad.', 'It is the same in odds, not in probability.') }], 72) },
        { type: 'opt', title: tx('Elegir cómo comunicar', 'Choose how to communicate'), question: tx('Presentas a un municipio un modelo sobre quiénes reciclan. ¿Qué muestras?', 'You present a model of who recycles to a municipality. What do you show?'), options: shuffle([{ text: tx('Probabilidades predichas para perfiles conocidos, con sus intervalos.', 'Predicted probabilities for familiar profiles, with their intervals.'), correct: true, why: tx('Se entienden sin saber qué es un logit. Los coeficientes pueden ir en un anexo.', 'They can be understood without knowing what a logit is. The coefficients can go in an appendix.') }, { text: tx('La tabla de coeficientes en log-odds.', 'The table of coefficients in log-odds.'), why: tx('Casi nadie puede interpretar esa escala directamente.', 'Almost nobody can interpret that scale directly.') }, { text: tx('Sólo los valores p.', 'Only the p-values.'), why: tx('No dicen cuánto cambia la probabilidad.', 'They do not say how much the probability changes.') }], 73) },
      ]));
    },
  });
})();
