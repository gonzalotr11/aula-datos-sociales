(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, callout, dcard } = App;
  const F = Stats.fmt, P = (x) => Stats.pctFmt(x);
  const pp = (x) => (x >= 0 ? '+' : '−') + F(Math.abs(x) * 100, 1) + ' pp';

  function data(T) {
    const rows = Themes.generate(T, 600, Stats.hashStr(T.id + 'mnl'));
    const N = T.nominal, Xn = T.xs[N.x], r = Stats.rng(Stats.hashStr(T.id + 'mnl-draw'));
    const xn = rows.map((d) => d.x[N.x]);
    const yn = xn.map((x) => {
      const z = (x - Xn.mean) / Xn.sd, e = N.base.map((b, k) => Math.exp(Math.log(b / N.base[0]) + N.b[k] * z)), sm = Stats.sum(e);
      return r.pick(e.map((v) => v / sm));
    });
    const yv = rows.map((d) => d.y), t1 = Stats.quantile(yv, 1 / 3), t2 = Stats.quantile(yv, 2 / 3);
    const xo = rows.map((d) => d.x[0]), yo = yv.map((v) => (v <= t1 ? 0 : v <= t2 ? 1 : 2));
    return { xn, yn, Xn, xo, yo, t1, t2, MN: Stats.mlogit(yn, [xn], 3), MO: Stats.ologit(yo, [xo], 3) };
  }

  /** Áreas apiladas de probabilidades predichas a lo largo de x */
  function stacked(c, xl, xh, probsAt, labels, tipFor) {
    const NS = 80, xs = Array.from({ length: NS + 1 }, (_, i) => xl + (xh - xl) * i / NS);
    const P3 = xs.map((x) => probsAt(x));
    labels.forEach((lab, k) => {
      const lo = P3.map((p) => Stats.sum(p.slice(0, k))), hi = P3.map((p) => Stats.sum(p.slice(0, k + 1)));
      const top = xs.map((x, i) => [c.X(x), c.Y(hi[i])]), bot = xs.map((x, i) => [c.X(x), c.Y(lo[i])]).reverse();
      c.plot.appendChild(s('path', { d: pathFrom(top.concat(bot)) + 'Z', class: 'area' + k, tip: tipFor(k) }));
    });
  }

  register({
    id: 'multinomial',
    subtitle: (T) => tx(`¿Y si el resultado tiene <b>más de dos categorías</b>? Si no tienen orden (como ${T.nominal.name}) usamos el <b>logit multinomial</b>; si tienen un orden natural (bajo, medio, alto) usamos el <b>logit ordinal</b>.`, `What if the outcome has <b>more than two categories</b>? If they are unordered (like ${T.nominal.name}) we use the <b>multinomial logit</b>; if they have a natural order (low, middle, high) we use the <b>ordinal logit</b>.`),
    render(el, T) {
      const D = data(T), N = T.nominal, Xn = D.Xn, Xo = T.xs[0], Y = T.y;
      const MN = D.MN, MO = D.MO, L = N.levels;
      const OL = LANG === 'en' ? [`low ${Y.short}`, `middle ${Y.short}`, `high ${Y.short}`] : [`${Y.short} bajo`, `${Y.short} medio`, `${Y.short} alto`];

      // ---- 0. ¿Cuál usar? ----
      el.appendChild(dcard(1, tx('¿Nominal u ordinal?', 'Nominal or ordinal?'),
        lead(tx('La primera decisión depende de la naturaleza de la variable dependiente. Pasa el mouse sobre cada tarjeta.', 'The first decision depends on the nature of the dependent variable. Hover over each card.')),
        h('div', { class: 'two-col' },
          h('div', { class: 'concept', tip: { tag: tx('Variable nominal', 'Nominal variable'), title: tx('Categorías sin orden', 'Unordered categories'), body: tx(`Las categorías de ${N.name} (${L.join(', ')}) no se pueden ordenar de "menos" a "más". El logit multinomial estima un conjunto de coeficientes <b>por cada categoría</b> (comparada con una de referencia).`, `The categories of ${N.name} (${L.join(', ')}) cannot be ordered from "less" to "more". The multinomial logit estimates a set of coefficients <b>for each category</b> (compared with a reference one).`) } },
            h('strong', null, tx('Nominal → logit multinomial', 'Nominal → multinomial logit')), h('span', null, `Ej.: ${N.name}: ${L.join(' / ')}`)),
          h('div', { class: 'concept', tip: { tag: tx('Variable ordinal', 'Ordinal variable'), title: tx('Categorías con orden', 'Ordered categories'), body: tx(`Las categorías tienen un orden claro (bajo < medio < alto), pero las distancias entre ellas no son necesariamente iguales. El logit ordinal aprovecha ese orden y estima <b>un solo coeficiente</b> por predictor.`, `The categories have a clear order (low < middle < high), but the distances between them are not necessarily equal. The ordinal logit takes advantage of that order and estimates <b>a single coefficient</b> per predictor.`) } },
            h('strong', null, tx('Ordinal → logit ordinal', 'Ordinal → ordinal logit')), h('span', null, tx(`Ej.: ${Y.short} en tres niveles: ${OL.map((o) => o.split(' ').pop()).join(' / ')}`, `E.g.: ${Y.short} in three levels: ${OL.map((o) => o.split(' ').pop()).join(' / ')}`)))),
        callout('note', tx('Usar regresión lineal con categorías codificadas 1, 2, 3 supone que la distancia entre ellas es igual y que el orden importa; usar un logit multinomial con datos ordinales desperdicia información. Elegir bien el modelo importa.', 'Using linear regression with categories coded 1, 2, 3 assumes the distance between them is equal and that the order matters; using a multinomial logit with ordinal data wastes information. Choosing the model well matters.'))));

      // ---- 1. Multinomial: probabilidades ----
      const xl = Math.min(...D.xn), xh = Math.max(...D.xn);
      let xv = +Xn.mean.toFixed(1);
      const mnBox = h('div'), mnRead = h('div');
      function drawMN() {
        mnBox.innerHTML = '';
        const c = chart({ x: [xl, xh], y: [0, 1], h: 320, xLabel: `${Xn.name} (${Xn.unit})`, yLabel: 'probabilidad predicha', yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%' });
        stacked(c, xl, xh, (x) => MN.probs([x]), L, (k) => ({ tag: tx('Probabilidad predicha', 'Predicted probability'), title: L[k], body: tx(`Alto de la franja = probabilidad de "${L[k]}" para cada valor de ${Xn.short}. Las tres franjas suman siempre 100%.`, `Height of the band = probability of "${L[k]}" for each value of ${Xn.short}. The three bands always add up to 100%.`) }));
        c.plot.appendChild(s('line', { class: 'guide', x1: c.X(xv), x2: c.X(xv), y1: c.Y(0), y2: c.Y(1) }));
        mnBox.appendChild(c.svg);
        const pr = MN.probs([xv]);
        mnRead.innerHTML = '';
        mnRead.appendChild(h('div', { class: 'prob-row' }, L.map((lab, k) => h('div', { class: 'prob-chip c' + k, tip: { tag: tx('Predicción', 'Prediction'), title: `${lab}: ${P(pr[k])}`, body: tx(`Para ${T.pop.units}${tx(' con ', ' with ')}${Xn.short} = ${F(xv, 1)}.`, `For ${T.pop.units} with ${Xn.short} = ${F(xv, 1)}.`) } }, h('small', null, lab), h('b', null, P(pr[k]))))));
      }
      drawMN();
      el.appendChild(dcard(1, tx(`Logit multinomial: ${N.name} según ${Xn.short}`, `Multinomial logit: ${N.name} by ${Xn.short}`),
        lead(tx(`Datos simulados de ${D.xn.length} ${T.pop.units}. El modelo predice la probabilidad de <b>cada</b> categoría. Mueve ${Xn.short} y mira cómo se redistribuyen.`, `Simulated data for ${D.xn.length} ${T.pop.units}. The model predicts the probability of <b>each</b> category. Move ${Xn.short} and watch how they are redistributed.`)),
        h('div', { class: 'controls' }, slider({ label: Xn.short, min: Math.floor(xl), max: Math.ceil(xh), step: 0.1, value: xv, fmt: (v) => F(v, 1), onInput: (v) => { xv = v; drawMN(); } })),
        mnBox, mnRead, h('div', { class: 'legend' }, L.map((l, k) => h('span', { class: 'lg seg' + k }, l)))));

      // ---- 2. Coeficientes ----
      const rowsCoef = [];
      [1, 2].forEach((k) => {
        [0, 1].forEach((j) => {
          const idx = (k - 1) * 2 + j, b = MN.est[idx], rrr = Math.exp(b);
          rowsCoef.push(h('tr', { class: j === 0 ? 'eq-start' : '' },
            j === 0 ? h('th', { rowspan: 2, tip: { tag: tx('Ecuación', 'Equation'), title: `${L[k]} vs. ${L[0]}`, body: tx(`Cada ecuación compara una categoría con la de <b>referencia</b> ("${L[0]}"). Con 3 categorías hay 2 ecuaciones.`, `Each equation compares a category with the <b>reference</b> ("${L[0]}"). With 3 categories there are 2 equations.`) } }, `${L[k]} vs. ${L[0]}`) : null,
            h('td', null, j === 0 ? tx('(Intercepto)', '(Intercept)') : h('code', null, Xn.v)),
            h('td', { class: 'num', tip: { tag: tx('Coeficiente (log-odds relativos)', 'Coefficient (relative log-odds)'), title: F(b, 3), body: j === 0 ? tx(`Log-odds de "${L[k]}" frente a "${L[0]}" cuando ${Xn.short} = 0.`, `Log-odds of "${L[k]}" relative to "${L[0]}" when ${Xn.short} = 0.`) : tx(`Cambio en el log de la razón P(${L[k]})/P(${L[0]}) por cada unidad de ${Xn.short}.`, `Change in the log of the ratio P(${L[k]})/P(${L[0]}) for each unit of ${Xn.short}.`) } }, F(b, 3)),
            h('td', { class: 'num strong', tip: { tag: tx('Razón de riesgos relativos (RRR) = e^β', 'Relative risk ratio (RRR) = e^β'), title: F(rrr, 3), body: j === 0 ? tx('Para el intercepto no suele interpretarse.', 'For the intercept it is not usually interpreted.') : tx(`Por cada unidad adicional de ${Xn.short}, la razón entre la probabilidad de "${L[k]}" y la de "${L[0]}" se multiplica por <b>${F(rrr, 3)}</b> (${rrr >= 1 ? '+' : '−'}${F(Math.abs(rrr - 1) * 100, 1)}%). Ojo: dice algo de "${L[k]}" <b>en relación con</b> "${L[0]}", no de "${L[k]}" por sí sola.`, `For each additional unit of ${Xn.short}, the ratio between the probability of "${L[k]}" and that of "${L[0]}" is multiplied by <b>${F(rrr, 3)}</b> (${rrr >= 1 ? '+' : '−'}${F(Math.abs(rrr - 1) * 100, 1)}%). Note: it says something about "${L[k]}" <b>relative to</b> "${L[0]}", not about "${L[k]}" on its own.`) } }, j === 0 ? '—' : F(rrr, 3)),
            h('td', { class: 'num' }, F(MN.se[idx], 3)),
            h('td', { class: 'num', tip: { tag: tx('Valor p', 'p-value'), title: Stats.fmtP(MN.p[idx]), body: tx('Prueba z de Wald: H₀: β = 0.', 'Wald z test: H₀: β = 0.') } }, Stats.fmtP(MN.p[idx]))));
        });
      });
      el.appendChild(dcard(1, tx('Leer los coeficientes: todo es "frente a la referencia"', 'Reading the coefficients: everything is "relative to the reference"'),
        lead(tx(`El modelo estima una ecuación por cada categoría distinta de la referencia ("${L[0]}").`, `The model estimates one equation for each category other than the reference ("${L[0]}").`)),
        h('div', { class: 'table-wrap' }, h('table', { class: 'ctab coef-table mnl' },
          h('thead', null, h('tr', null, h('th', null, tx('Ecuación', 'Equation')), h('th', { class: 'txt' }, tx('Término', 'Term')), h('th', null, 'β'),
            h('th', { tip: { tag: tx('Columna', 'Column'), title: 'RRR (relative risk ratio)', body: tx('e^β. Es el análogo multinomial de la razón de odds. Stata lo muestra con la opción <code>rrr</code>.', 'e^β. It is the multinomial analog of the odds ratio. Stata shows it with the <code>rrr</code> option.') } }, 'RRR'), h('th', null, 'e.s.'), h('th', null, 'p'))),
          h('tbody', null, rowsCoef))),
        formula([
          { t: tx('log<span class="frac"><span>P(Y = k)</span><span>P(Y = ref)</span></span>', 'log<span class="frac"><span>P(Y = k)</span><span>P(Y = ref)</span></span>'), title: tx('Log de la razón entre categorías', 'Log of the ratio between categories'), body: tx('Cada ecuación modela qué tan probable es una categoría en relación con la de referencia.', 'Each equation models how likely a category is relative to the reference one.') }, ' = ',
          { t: 'β<sub>0k</sub> + β<sub>1k</sub>X', title: tx('Coeficientes propios de cada categoría', 'Coefficients specific to each category'), body: tx('El subíndice k indica que cada categoría tiene su propio intercepto y su propia pendiente.', 'The subscript k indicates that each category has its own intercept and its own slope.') }])));

      // ---- 3. AME por categoría ----
      const ame = (() => {
        const hh = 1e-4;
        return [0, 1, 2].map((k) => Stats.mean(D.xn.map((x) => (MN.probs([x + hh])[k] - MN.probs([x - hh])[k]) / (2 * hh))));
      })();
      el.appendChild(dcard(2, tx('Cuidado: el signo de β no siempre es el signo del efecto', 'Careful: the sign of β is not always the sign of the effect'),
        lead(tx(`Como las probabilidades deben sumar 100%, cuando una categoría gana otra pierde. El cambio real en la probabilidad de cada categoría se ve mejor con los <b>efectos marginales promedio</b> (AME), como en el <a href="#efectosmarg">módulo 4.2</a>.`, `Since probabilities must add up to 100%, when one category gains another loses. The real change in the probability of each category is better seen with <b>average marginal effects</b> (AME), as in <a href="#efectosmarg">module 4.2</a>.`)),
        h('div', { class: 'prob-row' }, L.map((lab, k) => h('div', { class: 'prob-chip c' + k, tip: { tag: 'AME', title: tx(`${lab}: ${pp(ame[k])} por unidad`, `${lab}: ${pp(ame[k])} per unit`), body: tx(`En promedio, una unidad más de ${Xn.short} cambia la probabilidad de "${lab}" en ${pp(ame[k])}.`, `On average, one more unit of ${Xn.short} changes the probability of "${lab}" by ${pp(ame[k])}.`) + (k > 0 && Math.sign(MN.est[(k - 1) * 2 + 1]) !== Math.sign(ame[k]) && Math.abs(ame[k]) > 0.001 ? tx(' <b>¡Su coeficiente tiene el signo contrario!</b> Crece frente a la referencia, pero pierde frente a la otra categoría.', ' <b>Its coefficient has the opposite sign!</b> It grows relative to the reference, but loses relative to the other category.') : '') } }, h('small', null, lab), h('b', null, pp(ame[k]))))),
        callout('tip', tx(`Los tres AME suman cero (${pp(ame[0] + ame[1] + ame[2])}): lo que gana una categoría lo pierden las otras.`, `The three AMEs add up to zero (${pp(ame[0] + ame[1] + ame[2])}): what one category gains, the others lose.`))));

      // ---- 4. Ordinal ----
      const MOb = MO.est[2], th1 = MO.est[0], th2 = MO.est[1];
      const ol = Math.min(...D.xo), oh = Math.max(...D.xo);
      let xo = +Xo.mean.toFixed(1);
      const latBox = h('div'), ordBox = h('div');
      function drawOrd() {
        latBox.innerHTML = ''; ordBox.innerHTML = '';
        const mu = MOb * xo, lo = Math.min(th1, MOb * ol, MOb * oh) - 5, hi = Math.max(th2, MOb * ol, MOb * oh) + 5;
        const dens = (z) => { const e = Math.exp(-(z - mu)); return e / (1 + e) ** 2; };
        const c = chart({ x: [lo, hi], y: [0, 0.27], h: 230, xLabel: tx(`variable latente: "propensión" a tener más ${Y.short}`, `latent variable: "propensity" to have more ${Y.short}`), yLabel: 'densidad', yFmt: () => '' });
        const pr = MO.probs([xo]);
        [[lo, th1, 0], [th1, th2, 1], [th2, hi, 2]].forEach(([a, b, k]) => {
          const pts = [[c.X(a), c.Y(0)]]; for (let i = 0; i <= 60; i++) { const z = a + (b - a) * i / 60; pts.push([c.X(z), c.Y(dens(z))]); } pts.push([c.X(b), c.Y(0)]);
          c.plot.appendChild(s('path', { d: pathFrom(pts) + 'Z', class: 'area' + k, tip: { tag: tx('Área = probabilidad', 'Area = probability'), title: `${OL[k]}: ${P(pr[k])}`, body: tx(`La parte de la distribución latente que cae ${k === 0 ? 'bajo el primer umbral' : k === 1 ? 'entre los dos umbrales' : 'sobre el segundo umbral'}.`, `The part of the latent distribution that falls ${k === 0 ? 'below the first threshold' : k === 1 ? 'between the two thresholds' : 'above the second threshold'}.`) } }));
        });
        [[th1, 'θ₁', tx(`Umbral entre "${OL[0]}" y "${OL[1]}"`, `Threshold between "${OL[0]}" and "${OL[1]}"`)], [th2, 'θ₂', tx(`Umbral entre "${OL[1]}" y "${OL[2]}"`, `Threshold between "${OL[1]}" and "${OL[2]}"`)]].forEach(([t, lab, tt]) => {
          c.plot.appendChild(s('line', { class: 'thr-cut', x1: c.X(t), x2: c.X(t), y1: c.m.t, y2: c.Y(0), tip: { tag: tx('Umbral (cut point)', 'Threshold (cut point)'), title: `${lab} = ${F(t, 2)}`, body: tx(`${tt}. Los umbrales son fijos: lo que se mueve con ${Xo.short} es la distribución.`, `${tt}. The thresholds are fixed: what moves with ${Xo.short} is the distribution.`) } }));
          c.plot.appendChild(s('text', { x: c.X(t) + 4, y: c.m.t + 12, class: 'obs-label' }, lab));
        });
        latBox.appendChild(c.svg);
        const c2 = chart({ x: [ol, oh], y: [0, 1], h: 260, xLabel: `${Xo.name} (${Xo.unit})`, yLabel: 'probabilidad predicha', yTicks: [0, 0.5, 1], yFmt: (v) => F(v * 100, 0) + '%' });
        stacked(c2, ol, oh, (x) => MO.probs([x]), OL, (k) => ({ tag: tx('Probabilidad predicha', 'Predicted probability'), title: OL[k], body: tx(`Probabilidad de "${OL[k]}" según ${Xo.short}.`, `Probability of "${OL[k]}" by ${Xo.short}.`) }));
        c2.plot.appendChild(s('line', { class: 'guide', x1: c2.X(xo), x2: c2.X(xo), y1: c2.Y(0), y2: c2.Y(1) }));
        ordBox.appendChild(c2.svg);
      }
      drawOrd();
      el.appendChild(dcard(1, tx(`Logit ordinal: ${Y.short} en tres niveles`, `Ordinal logit: ${Y.short} in three levels`),
        lead(tx(`Dividimos ${Y.name} en tercios (bajo, medio, alto). El logit ordinal imagina una <b>variable latente</b> continua que se "corta" en umbrales. Al aumentar ${Xo.short}, toda la distribución se desplaza ${MOb >= 0 ? 'hacia la derecha (más probabilidad de niveles altos)' : 'hacia la izquierda (más probabilidad de niveles bajos)'}.`, `We split ${Y.name} into thirds (low, middle, high). The ordinal logit imagines a continuous <b>latent variable</b> that is "cut" at thresholds. As ${Xo.short} increases, the whole distribution shifts ${MOb >= 0 ? 'to the right (more probability of high levels)' : 'to the left (more probability of low levels)'}.`)),
        h('div', { class: 'controls' }, slider({ label: Xo.short, min: Math.floor(ol), max: Math.ceil(oh), step: 0.1, value: xo, fmt: (v) => F(v, 1), onInput: (v) => { xo = v; drawOrd(); } })),
        latBox, ordBox, h('div', { class: 'legend' }, OL.map((l, k) => h('span', { class: 'lg seg' + k }, l))),
        h('div', { class: 'stats-row' },
          App.stat(`β (${Xo.v})`, F(MOb, 3), { tag: tx('Un solo coeficiente', 'A single coefficient'), title: `β = ${F(MOb, 3)} (p ${MO.p[2] < 0.001 ? tx('< 0,001', '< 0.001') : '= ' + F(MO.p[2], 3)})`, body: tx('A diferencia del multinomial, hay <b>un solo</b> coeficiente por predictor, válido para todos los cortes.', 'Unlike the multinomial model, there is <b>a single</b> coefficient per predictor, valid for all cuts.') }),
          App.stat(tx('Razón de odds', 'Odds ratio'), F(Math.exp(MOb), 3), { tag: tx('Odds proporcionales', 'Proportional odds'), title: `e^β = ${F(Math.exp(MOb), 3)}`, body: tx(`Por cada unidad adicional de ${Xo.short}, los odds de estar en una categoría <b>más alta</b> (vs. todas las más bajas) se multiplican por ${F(Math.exp(MOb), 3)}. Vale igual para "medio o alto vs. bajo" y para "alto vs. medio o bajo".`, `For each additional unit of ${Xo.short}, the odds of being in a <b>higher</b> category (vs. all the lower ones) are multiplied by ${F(Math.exp(MOb), 3)}. It holds equally for "middle or high vs. low" and for "high vs. middle or low".`) }),
          App.stat('θ₁', F(th1, 2), { tag: tx('Umbral 1', 'Threshold 1'), title: tx('Corte bajo | medio', 'Cut low | middle'), body: tx('Rara vez se interpreta; sirve para calcular probabilidades.', 'Rarely interpreted; used to calculate probabilities.') }),
          App.stat('θ₂', F(th2, 2), { tag: tx('Umbral 2', 'Threshold 2'), title: tx('Corte medio | alto', 'Cut middle | high'), body: tx('Rara vez se interpreta; sirve para calcular probabilidades.', 'Rarely interpreted; used to calculate probabilities.') }))));

      // ---- 5. Odds proporcionales ----
      const b1 = Stats.logit(D.yo.map((v) => (v >= 1 ? 1 : 0)), [D.xo]), b2 = Stats.logit(D.yo.map((v) => (v >= 2 ? 1 : 0)), [D.xo]);
      el.appendChild(dcard(2, tx('El supuesto de odds proporcionales', 'The proportional odds assumption'),
        lead(tx('El logit ordinal supone que el efecto de X es el <b>mismo</b> en cada corte. Una forma intuitiva de revisarlo: estimar un logit binario por cada corte y comparar las pendientes.', 'The ordinal logit assumes the effect of X is the <b>same</b> at each cut. An intuitive way to check it: estimate a binary logit for each cut and compare the slopes.')),
        h('div', { class: 'stats-row' },
          App.stat(tx(`Corte 1: medio o alto vs. bajo`, `Cut 1: middle or high vs. low`), F(b1.beta[1], 3), { tag: tx('Logit binario', 'Binary logit'), title: tx(`Pendiente = ${F(b1.beta[1], 3)}`, `Slope = ${F(b1.beta[1], 3)}`), body: tx('Logit de P(Y ≥ medio).', 'Logit of P(Y ≥ middle).') }),
          App.stat(tx(`Corte 2: alto vs. medio o bajo`, `Cut 2: high vs. middle or low`), F(b2.beta[1], 3), { tag: tx('Logit binario', 'Binary logit'), title: tx(`Pendiente = ${F(b2.beta[1], 3)}`, `Slope = ${F(b2.beta[1], 3)}`), body: tx('Logit de P(Y = alto).', 'Logit of P(Y = high).') }),
          App.stat(tx('β del logit ordinal', 'β of the ordinal logit'), F(MOb, 3), { tag: tx('Modelo ordinal', 'Ordinal model'), title: tx('Un solo β para ambos cortes', 'A single β for both cuts'), body: (() => { const zd = Math.abs(b1.beta[1] - b2.beta[1]) / Math.sqrt(b1.se[1] ** 2 + b2.se[1] ** 2); return tx(`Diferencia entre pendientes por corte = ${F(Math.abs(b1.beta[1] - b2.beta[1]), 3)}, unas ${F(zd, 1)} veces su error estándar. `, `Difference between slopes by cut = ${F(Math.abs(b1.beta[1] - b2.beta[1]), 3)}, about ${F(zd, 1)} times its standard error. `) + (zd < 2 ? tx('Es compatible con el azar: el supuesto parece razonable.', 'It is compatible with chance: the assumption seems reasonable.') : tx('Es grande respecto de su incertidumbre: el supuesto podría no cumplirse.', 'It is large relative to its uncertainty: the assumption might not hold.')); })() })),
        callout('note', tx('Formalmente se usa la <b>prueba de Brant</b>. Si el supuesto falla, alternativas: logit ordinal generalizado (gologit), modelos de odds proporcionales parciales, o volver al multinomial.', 'Formally, the <b>Brant test</b> is used. If the assumption fails, alternatives: generalized ordered logit (gologit), partial proportional odds models, or going back to the multinomial.'))));

      // ---- 6. Técnico ----
      el.appendChild(dcard(3, tx('Fórmulas y software', 'Formulas and software'),
        h('div', { class: 'formula-pair' },
          h('div', null, h('div', { class: 'f-caption' }, tx('Multinomial', 'Multinomial')), formula([
            { t: 'P(Y = k)', title: tx('Probabilidad de la categoría k', 'Probability of category k'), body: tx('Se calcula con la función softmax.', 'Calculated with the softmax function.') }, ' = ',
            { t: '<span class="frac"><span>e<sup>β<sub>0k</sub> + β<sub>1k</sub>x</sup></span><span>Σ<sub>m</sub> e<sup>β<sub>0m</sub> + β<sub>1m</sub>x</sup></span></span>', title: tx('Softmax', 'Softmax'), body: tx('Para la referencia, los β valen 0 (e⁰ = 1). La división garantiza que las probabilidades sumen 1.', 'For the reference, the β equal 0 (e⁰ = 1). The division ensures that the probabilities add up to 1.') }])),
          h('div', null, h('div', { class: 'f-caption' }, tx('Ordinal (odds proporcionales)', 'Ordinal (proportional odds)')), formula([
            { t: tx('logit P(Y ≤ j)', 'logit P(Y ≤ j)'), title: tx('Logit acumulado', 'Cumulative logit'), body: tx('Probabilidad de estar en la categoría j o en una inferior.', 'Probability of being in category j or a lower one.') }, ' = ',
            { t: 'θ<sub>j</sub>', title: tx('Umbral j', 'Threshold j'), body: tx('Uno por cada corte (K − 1).', 'One per cut (K − 1).') }, ' − ',
            { t: 'βx', title: tx('Efecto común', 'Common effect'), body: tx('El signo menos es la convención de R (polr): β > 0 significa más probabilidad de categorías altas. Stata usa la misma convención en ologit.', 'The minus sign is the R convention (polr): β > 0 means more probability of high categories. Stata uses the same convention in ologit.') }]))),
        callout('warn', tx('El supuesto de <b>independencia de alternativas irrelevantes</b> (IIA) del multinomial: la razón entre dos categorías no debería cambiar si se agrega o quita una tercera. Puede revisarse con la prueba de Hausman-McFadden.', 'The multinomial assumption of <b>independence of irrelevant alternatives</b> (IIA): the ratio between two categories should not change if a third one is added or removed. It can be checked with the Hausman-McFadden test.')),
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R'), h('pre', { class: 'code' }, tx(`library(nnet); library(MASS)\nm1 <- multinom(${N.v} ~ ${Xn.v}, data = encuesta)\nexp(coef(m1))                 # RRR\nm2 <- polr(factor(${Y.v}_nivel) ~ ${Xo.v},\n           data = encuesta, Hess = TRUE)\nexp(coef(m2))                 # OR\nbrant::brant(m2)              # odds proporcionales\nmarginaleffects::avg_slopes(m1)`, `library(nnet); library(MASS)\nm1 <- multinom(${N.v} ~ ${Xn.v}, data = survey)\nexp(coef(m1))                 # RRR\nm2 <- polr(factor(${Y.v}_nivel) ~ ${Xo.v},\n           data = survey, Hess = TRUE)\nexp(coef(m2))                 # OR\nbrant::brant(m2)              # proportional odds\nmarginaleffects::avg_slopes(m1)`))),
          h('div', null, h('div', { class: 'f-caption' }, tx('Stata', 'Stata')), h('pre', { class: 'code' }, tx(`mlogit ${N.v} ${Xn.v}, baseoutcome(1) rrr\nmargins, dydx(${Xn.v})\nologit ${Y.v}_nivel ${Xo.v}, or\nbrant                          // requiere spost13\nmargins, dydx(${Xo.v})`, `mlogit ${N.v} ${Xn.v}, baseoutcome(1) rrr\nmargins, dydx(${Xn.v})\nologit ${Y.v}_nivel ${Xo.v}, or\nbrant                          // requires spost13\nmargins, dydx(${Xo.v})`))))));

      el.appendChild(exercise({
        question: tx(`En el logit multinomial, el RRR de ${Xn.v} para "${L[2]}" (frente a "${L[0]}") es <b>${F(Math.exp(MN.est[3]), 2)}</b>. ¿Qué significa?`, `In the multinomial logit, the RRR of ${Xn.v} for "${L[2]}" (relative to "${L[0]}") is <b>${F(Math.exp(MN.est[3]), 2)}</b>. What does it mean?`),
        options: shuffle([
          { text: tx(`Por cada unidad de ${Xn.short}, la razón P(${L[2]}) / P(${L[0]}) se multiplica por ${F(Math.exp(MN.est[3]), 2)}.`, `For each unit of ${Xn.short}, the ratio P(${L[2]}) / P(${L[0]}) is multiplied by ${F(Math.exp(MN.est[3]), 2)}.`), correct: true, why: tx('El RRR siempre compara una categoría con la de referencia.', 'The RRR always compares a category with the reference one.') },
          { text: tx(`Por cada unidad de ${Xn.short}, la probabilidad de "${L[2]}" se multiplica por ${F(Math.exp(MN.est[3]), 2)}.`, `For each unit of ${Xn.short}, the probability of "${L[2]}" is multiplied by ${F(Math.exp(MN.est[3]), 2)}.`), why: tx('El RRR no multiplica la probabilidad de una categoría por sí sola, sino su razón con la referencia.', 'The RRR does not multiply the probability of a category on its own, but its ratio with the reference.') },
          { text: tx(`La probabilidad de "${L[2]}" es ${F(Math.exp(MN.est[3]) * 100, 0)}%.`, `The probability of "${L[2]}" is ${F(Math.exp(MN.est[3]) * 100, 0)}%.`), why: tx('El RRR no es una probabilidad.', 'The RRR is not a probability.') },
          { text: tx(`${Xn.short} afecta igual a las tres categorías.`, `${Xn.short} affects all three categories equally.`), why: tx('Eso sería un supuesto del logit ordinal, no del multinomial: aquí cada categoría tiene su propio coeficiente.', 'That would be an assumption of the ordinal logit, not of the multinomial: here each category has its own coefficient.') },
        ], 121),
      }));
    },
  });
})();
