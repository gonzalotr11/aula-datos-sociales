(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, callout, dcard, select } = App;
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
    return { ...fit, n, xbar, gbar, ame: [delta(ameX), delta(ameG)], mem: [delta(memX), delta(memG)] };
  }
  App.margins = margins;

  register({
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
        const c = chart({ x: [xl, xh], y: [0, 1], h: 330, xLabel: `${X.name} (${X.unit})`, yLabel: `P(${ev})`, yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%' });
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
        const c = chart({ x: [xl, xh], y: [Math.min(0, b1 * 0.25 * 1.15), Math.max(0, b1 * 0.25 * 1.15)], h: 240, xLabel: `${X.name} (${X.unit})`, yLabel: tx('efecto marginal (pp)', 'marginal effect (pp)'), yFmt: (v) => F(v * 100, 1) });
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
          h('thead', null, h('tr', null, h('th', null, tx('Variable', 'Variable')), h('th', { class: 'txt' }, tx('Tipo', 'Type')), h('th', { tip: { tag: tx('Columna', 'Column'), title: tx('Puntos porcentuales (pp)', 'Percentage points (pp)'), body: tx('Diferencia entre dos porcentajes. Pasar de 40% a 45% es +5 pp (no "+5%", que sería 42%).', 'Difference between two percentages. Going from 40% to 45% is +5 pp (not "+5%", which would be 42%).') } }, tx('Efecto', 'Effect')), h('th', null, 'IC 95%'), h('th', null, 'p'))),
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
        const c = chart({ x: [xl, xh], y: [0, 1], h: 300, xLabel: `${X.name} (${X.unit})`, yLabel: `P(${ev})`, yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%' });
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
      el.appendChild(dcard(2, tx('De dónde sale el efecto marginal', 'Where the marginal effect comes from'),
        formula([
          { t: '<span class="frac"><span>∂p</span><span>∂x</span></span>', title: tx('Derivada de la probabilidad respecto de X', 'Derivative of the probability with respect to X'), body: tx('La pendiente de la curva logística en un punto: el cambio instantáneo en la probabilidad.', 'The slope of the logistic curve at a point: the instantaneous change in probability.') }, ' = ',
          { t: 'β<sub>1</sub>', title: tx('Coeficiente logit', 'Logit coefficient'), body: tx(`Aquí ${F(b1, 3)}. Determina el signo del efecto.`, `Here ${F(b1, 3)}. It determines the sign of the effect.`) }, ' · ',
          { t: 'p(1 − p)', title: tx('Factor que depende del punto', 'Factor that depends on the point'), body: tx('Vale 0,25 cuando p = 0,5 y se acerca a 0 cuando p está cerca de 0 o 1. Por eso el efecto es mayor en la zona media de la curva.', 'It equals 0.25 when p = 0.5 and approaches 0 when p is close to 0 or 1. That is why the effect is larger in the middle of the curve.') }]),
        h('div', { class: 'f-caption' }, tx('Atajo: la regla de dividir por 4', 'Shortcut: the divide-by-4 rule')),
        formula([
          { t: tx('efecto máximo', 'maximum effect'), title: tx('Cota superior del efecto marginal', 'Upper bound of the marginal effect'), body: tx('Como p(1 − p) nunca supera 0,25, el efecto marginal nunca supera β/4.', 'Since p(1 − p) never exceeds 0.25, the marginal effect never exceeds β/4.') }, ' ≈ ',
          { t: '<span class="frac"><span>β<sub>1</sub></span><span>4</span></span>', title: `${F(b1, 3)} / 4 = ${F(b1 / 4, 4)}`, body: tx(`Con β₁ = ${F(b1, 3)}, el efecto marginal de ${X.short} es como máximo ${pp(Math.abs(b1) / 4, 2)} por unidad. Útil para leer un output logit "a ojo".`, `With β₁ = ${F(b1, 3)}, the marginal effect of ${X.short} is at most ${pp(Math.abs(b1) / 4, 2)} per unit. Useful for reading a logit output "by eye".`) }]),
        callout('note', tx('Para predictores dicotómicos no se usa la derivada sino el <b>cambio discreto</b>: P(Y=1 | grupo=1) − P(Y=1 | grupo=0), calculado para cada caso y promediado.', 'For dichotomous predictors the derivative is not used but the <b>discrete change</b>: P(Y=1 | group=1) − P(Y=1 | group=0), calculated for each case and averaged.'))));

      el.appendChild(dcard(3, tx('Errores estándar: el método delta, y cómo pedirlos al software', 'Standard errors: the delta method, and how to get them from software'),
        lead(tx('El AME es una función no lineal de los coeficientes. Su error estándar se obtiene con el <b>método delta</b>: se aproxima la función por su gradiente y se combina con la matriz de covarianzas de los β.', 'The AME is a nonlinear function of the coefficients. Its standard error is obtained with the <b>delta method</b>: the function is approximated by its gradient and combined with the covariance matrix of the β.')),
        formula([
          { t: tx('Var(AME)', 'Var(AME)'), title: tx('Varianza del efecto marginal promedio', 'Variance of the average marginal effect'), body: tx('Su raíz es el error estándar que aparece en los outputs.', 'Its square root is the standard error shown in the outputs.') }, ' ≈ ',
          { t: '∇g(β)<sup>⊤</sup>', title: tx('Gradiente', 'Gradient'), body: tx('Cuánto cambia el AME si se mueve levemente cada coeficiente.', 'How much the AME changes if each coefficient moves slightly.') },
          { t: 'V(β)', title: tx('Matriz de covarianzas de los coeficientes', 'Covariance matrix of the coefficients'), body: tx('La entrega el modelo logit (inversa de la información de Fisher).', 'Provided by the logit model (inverse of the Fisher information).') },
          { t: '∇g(β)', title: tx('Gradiente', 'Gradient'), body: tx('El mismo vector, a ambos lados.', 'The same vector, on both sides.') }]),
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R (paquete marginaleffects)'), h('pre', { class: 'code' }, tx(`m <- glm(${T.cat2.v} ~ ${X.v} + ${T.group.v},\n         family = binomial, data = encuesta)\navg_slopes(m)        # AME\nslopes(m, newdata = "mean")   # MEM\navg_predictions(m, by = "${T.group.v}")`, `m <- glm(${T.cat2.v} ~ ${X.v} + ${T.group.v},\n         family = binomial, data = survey)\navg_slopes(m)        # AME\nslopes(m, newdata = "mean")   # MEM\navg_predictions(m, by = "${T.group.v}")`))),
          h('div', null, h('div', { class: 'f-caption' }, tx('Stata', 'Stata')), h('pre', { class: 'code' }, `logit ${T.cat2.v} ${X.v} i.${T.group.v}\nmargins, dydx(*)            // AME\nmargins, dydx(*) atmeans    // MEM\nmargins ${T.group.v}, at(${X.v}=(${Math.round(xl)}(${Math.max(1, Math.round((xh - xl) / 5))})${Math.round(xh)}))`))),
        h('p', { class: 'muted' }, tx('Puedes ver cómo luce la salida de ', 'You can see what the output of '), h('code', null, 'margins'), tx(' de Stata en el ', ' in Stata looks like in the '), h('a', { href: '#outputs' }, tx('Lector de outputs', 'Output reader')), '.')));

      const a = R.ame[0].est;
      el.appendChild(exercise({
        question: tx(`Un estudio reporta para ${X.short} un AME = <b>${F(a, 3)}</b> sobre la probabilidad de ${ev}. ¿Cómo se interpreta?`, `A study reports an AME = <b>${F(a, 3)}</b> for ${X.short} on the probability of ${ev}. How is it interpreted?`),
        options: shuffle([
          { text: tx(`En promedio, una unidad más de ${X.short} se asocia con ${a >= 0 ? 'un aumento' : 'una disminución'} de ${F(Math.abs(a) * 100, 1)} puntos porcentuales en la probabilidad.`, `On average, one more unit of ${X.short} is associated with ${a >= 0 ? 'an increase' : 'a decrease'} of ${F(Math.abs(a) * 100, 1)} percentage points in the probability.`), correct: true, why: tx(`El AME está en la escala de probabilidad: ${F(a, 3)} = ${F(a * 100, 1)} puntos porcentuales.`, `The AME is on the probability scale: ${F(a, 3)} = ${F(a * 100, 1)} percentage points.`) },
          { text: tx(`Una unidad más de ${X.short} multiplica la probabilidad por ${F(a, 3)}.`, `One more unit of ${X.short} multiplies the probability by ${F(a, 3)}.`), why: tx('Eso confunde el AME con una razón (como el OR). El AME es una diferencia, no un multiplicador.', 'That confuses the AME with a ratio (like the OR). The AME is a difference, not a multiplier.') },
          { text: tx(`Una unidad más de ${X.short} ${a >= 0 ? 'aumenta' : 'disminuye'} la probabilidad un ${F(Math.abs(a) * 100, 1)}% para todas las personas por igual.`, `One more unit of ${X.short} ${a >= 0 ? 'increases' : 'decreases'} the probability by ${F(Math.abs(a) * 100, 1)}% for everyone equally.`), why: tx('Es un <b>promedio</b>: el efecto es mayor para quienes están cerca de p = 50% y menor en los extremos.', 'It is an <b>average</b>: the effect is larger for those close to p = 50% and smaller at the extremes.') },
          { text: tx(`Los log-odds cambian en ${F(a, 3)} por unidad.`, `The log-odds change by ${F(a, 3)} per unit.`), why: tx('El cambio en log-odds es el coeficiente β, no el AME.', 'The change in log-odds is the coefficient β, not the AME.') },
        ], 71),
      }));
    },
  });
})();
