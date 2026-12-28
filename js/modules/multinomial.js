(function () {
  'use strict';
  const { h, s, chart, pathFrom, lead, slider, formula, shuffle, register, callout, dcard, hook, steps, fichas, practice } = App;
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

  const axis = (V) => (V.name.includes('(') ? V.name : `${V.name} (${V.unit})`);

  /** 100 personas repartidas en categorías (proporciones que suman 1). */
  function crowd(p) {
    const n = p.map((v) => Math.round(v * 100)); n[n.indexOf(Math.max(...n))] += 100 - Stats.sum(n);
    const g = s('svg', { class: 'people', viewBox: '0 0 420 112', role: 'img', 'aria-label': n.join(' / ') }); let k = 0, left = n[0];
    for (let i = 0; i < 100; i++) { while (left === 0) { k++; left = n[k]; } left--; const x = 11 + (i % 20) * 21, y = 5 + Math.floor(i / 20) * 22; g.append(s('circle', { class: 'pp s' + k, cx: x, cy: y + 2, r: 4 }), s('rect', { class: 'pp s' + k, x: x - 5.5, y: y + 7, width: 11, height: 9, rx: 4 })); }
    return { el: g, n };
  }
  App.crowd = crowd;

  // ---------- Para qué sirve ----------
  const NAMES = () => [tx('auto', 'car'), tx('bus', 'bus'), tx('bicicleta', 'bicycle')];
  function hookCard() {
    let d = 2; const host = h('div'), say = h('p', { class: 'hook-a' }), M = NAMES();
    const draw = () => { const e = [1, Math.exp(0.9 - 0.08 * d), Math.exp(2.2 - 0.6 * d)], t = Stats.sum(e), C = crowd(e.map((v) => v / t)), w = C.n.indexOf(Math.max(...C.n)); host.innerHTML = ''; host.appendChild(C.el); say.innerHTML = tx(`A ${d} km, de cada 100 personas <b>${C.n[0]}</b> van en auto, <b>${C.n[1]}</b> en bus y <b>${C.n[2]}</b> en bicicleta. Lo más probable es <b>${M[w]}</b>.`, `At ${d} km, out of every 100 people <b>${C.n[0]}</b> go by car, <b>${C.n[1]}</b> by bus and <b>${C.n[2]}</b> by bicycle. The most likely is <b>${M[w]}</b>.`); }; draw();
    return hook({ question: tx('¿Qué lleva a preferir auto, bus o bicicleta?', 'What leads people to prefer car, bus or bicycle?'), lead: tx('El resultado ya no es sí o no: hay tres opciones y ninguna es "más" que otra. Lo que una gana, lo pierden las demás. Modelo imaginario:', 'The outcome is no longer yes or no: there are three options and none is "more" than another. What one gains, the others lose. Imaginary model:'),
      visual: h('div', null, h('div', { class: 'controls' }, slider({ label: tx('Distancia al trabajo (km)', 'Distance to work (km)'), min: 1, max: 20, step: 1, value: d, onInput: (v) => { d = v; draw(); } })), host, h('div', { class: 'legend' }, M.map((l, k) => h('span', { class: 'lg k' + k }, l))), say),
      others: [tx('¿Quiénes votan por el gobierno, por la oposición o no votan?', 'Who votes for the government, for the opposition, or does not vote?'), tx('¿Qué se asocia con estar poco, algo o muy satisfecho?', 'What is associated with being a little, somewhat or very satisfied?'), tx('¿Qué hacen los jóvenes al terminar la escuela: estudiar, trabajar o ninguna de las dos?', 'What do young people do after school: study, work or neither?')] });
  }

  // ---------- Qué opción es la más probable ----------
  function winnerCard(T, MN, L, X, xl, xh) {
    const NS = 200, xs = Array.from({ length: NS + 1 }, (_, i) => xl + (xh - xl) * i / NS), PR = xs.map((x) => MN.probs([x])), W = PR.map((p) => p.indexOf(Math.max(...p))), runs = [];
    W.forEach((w, i) => { const r = runs[runs.length - 1]; if (r && r.k === w) r.b = xs[i]; else runs.push({ k: w, a: xs[i], b: xs[i] }); });
    const top = Math.min(1, Math.ceil(Math.max(...PR.map((p) => Math.max(...p))) * 10) / 10 + 0.1), c = chart({ x: [xl, xh], y: [0, top], h: 300, xLabel: axis(X), yLabel: tx('probabilidad predicha', 'predicted probability'), yFmt: (v) => F(v * 100, 0) + '%' });
    runs.forEach((r) => c.plot.appendChild(s('rect', { class: 'win w' + r.k, x: c.X(r.a), width: Math.max(1, c.X(r.b) - c.X(r.a) + (r.b < xh ? (c.X(xh) - c.X(xl)) / NS : 0)), y: c.Y(top), height: c.Y(0) - c.Y(top) })));
    L.forEach((_, k) => c.plot.appendChild(s('path', { class: 'ln s' + k, d: pathFrom(xs.map((x, i) => [c.X(x), c.Y(PR[i][k])])) })));
    const say = runs.length === 1 ? tx(`<b>${L[runs[0].k]}</b> es la opción más probable en todo el rango. Aun así, su ventaja sobre las demás cambia según ${X.short}.`, `<b>${L[runs[0].k]}</b> is the most likely option across the whole range. Even so, its lead over the others changes with ${X.short}.`) : runs.map((r, i) => (i === 0 ? tx(`Hasta ${F(r.b, 1)}, lo más probable es <b>${L[r.k]}</b>`, `Up to ${F(r.b, 1)}, the most likely is <b>${L[r.k]}</b>`) : i === runs.length - 1 ? tx(`desde ${F(r.a, 1)}, <b>${L[r.k]}</b>`, `from ${F(r.a, 1)}, <b>${L[r.k]}</b>`) : tx(`entre ${F(r.a, 1)} y ${F(r.b, 1)}, <b>${L[r.k]}</b>`, `between ${F(r.a, 1)} and ${F(r.b, 1)}, <b>${L[r.k]}</b>`))).join('; ') + '.';
    return dcard(1, tx('Qué opción es más probable en cada punto', 'Which option is most likely at each point'), lead(tx('Las mismas probabilidades, ahora como líneas. El fondo indica qué categoría va primero.', 'The same probabilities, now as lines. The background shows which category comes first.')), c.svg, h('div', { class: 'legend' }, L.map((l, k) => h('span', { class: 'lg k' + k }, l))), h('p', { class: 'readout big', html: say }),
      callout('tip', tx('"Más probable" no significa "seguro". Con tres opciones, la primera puede tener sólo 40%.', '"Most likely" does not mean "certain". With three options, the first may have only 40%.')));
  }

  const stepsCard = () => steps({ lead: tx('Con el ejemplo del transporte y otro de satisfacción.', 'With the transport example and another on satisfaction.'), tabs: [
    { label: tx('De coeficientes a tres probabilidades', 'From coefficients to three probabilities'), intro: tx('La referencia es auto. <b>Bus: 0,9 − 0,08 × km. Bicicleta: 2,2 − 0,6 × km.</b> Una persona vive a 5 km.', 'The reference is car. <b>Bus: 0.9 − 0.08 × km. Bicycle: 2.2 − 0.6 × km.</b> A person lives 5 km away.'), steps: [
      { t: tx('Reemplaza en cada ecuación.', 'Substitute in each equation.'), r: tx('Bus: 0,9 − 0,4 = <b>0,5</b>. Bicicleta: 2,2 − 3,0 = <b>−0,8</b>. Auto: 0, por ser la referencia.', 'Bus: 0.9 − 0.4 = <b>0.5</b>. Bicycle: 2.2 − 3.0 = <b>−0.8</b>. Car: 0, because it is the reference.') },
      { t: tx('Calcula e<sup>x</sup> de cada resultado.', 'Calculate e<sup>x</sup> of each result.'), r: tx('Auto <b>1</b>; bus <b>1,65</b>; bicicleta <b>0,45</b>', 'Car <b>1</b>; bus <b>1.65</b>; bicycle <b>0.45</b>') },
      { t: tx('Suma.', 'Add up.'), r: tx('1 + 1,65 + 0,45 = <b>3,10</b>', '1 + 1.65 + 0.45 = <b>3.10</b>') },
      { t: tx('Divide cada valor por la suma.', 'Divide each value by the sum.'), r: tx('Auto 1 / 3,10 = <b>32%</b>; bus <b>53%</b>; bicicleta <b>15%</b>. Suman 100%.', 'Car 1 / 3.10 = <b>32%</b>; bus <b>53%</b>; bicycle <b>15%</b>. They add up to 100%.') }] },
    { label: tx('Leer los RRR', 'Reading the RRRs'), intro: tx('En el mismo modelo, los coeficientes de la distancia son <b>−0,08</b> (bus) y <b>−0,60</b> (bicicleta), frente a auto.', 'In the same model, the coefficients of distance are <b>−0.08</b> (bus) and <b>−0.60</b> (bicycle), relative to car.'), steps: [
      { t: tx('RRR de la bicicleta.', 'RRR of the bicycle.'), r: tx('e<sup>−0,60</sup> = <b>0,55</b>. Por cada km más, la razón entre bicicleta y auto baja 45%.', 'e<sup>−0.60</sup> = <b>0.55</b>. For each additional km, the ratio of bicycle to car falls by 45%.') },
      { t: tx('RRR del bus.', 'RRR of the bus.'), r: tx('e<sup>−0,08</sup> = <b>0,92</b>. La razón entre bus y auto baja 8%.', 'e<sup>−0.08</sup> = <b>0.92</b>. The ratio of bus to car falls by 8%.') },
      { t: tx('¿Y el bus frente a la bicicleta? Resta los coeficientes.', 'And bus relative to bicycle? Subtract the coefficients.'), r: tx('−0,08 − (−0,60) = 0,52; e<sup>0,52</sup> = <b>1,68</b>. Con más distancia, el bus gana terreno frente a la bicicleta.', '−0.08 − (−0.60) = 0.52; e<sup>0.52</sup> = <b>1.68</b>. With more distance, the bus gains ground on the bicycle.') }] },
    { label: tx('Logit ordinal a mano', 'Ordinal logit by hand'), intro: tx('Satisfacción baja, media o alta. Umbrales <b>−1</b> y <b>1,5</b>; coeficiente <b>0,5</b>; la persona tiene X = 2.', 'Low, middle or high satisfaction. Thresholds <b>−1</b> and <b>1.5</b>; coefficient <b>0.5</b>; the person has X = 2.'), steps: [
      { t: tx('Calcula la posición de la persona.', "Calculate the person's position."), r: '0' + tx(',', '.') + '5 × 2 = <b>1</b>' },
      { t: tx('Probabilidad de baja: primer umbral menos la posición.', 'Probability of low: first threshold minus the position.'), r: tx('−1 − 1 = −2 → e<sup>−2</sup> / (1 + e<sup>−2</sup>) = <b>12%</b>', '−1 − 1 = −2 → e<sup>−2</sup> / (1 + e<sup>−2</sup>) = <b>12%</b>') },
      { t: tx('Probabilidad de baja o media: segundo umbral.', 'Probability of low or middle: second threshold.'), r: tx('1,5 − 1 = 0,5 → <b>62%</b>', '1.5 − 1 = 0.5 → <b>62%</b>') },
      { t: tx('Obtén las otras dos por resta.', 'Get the other two by subtraction.'), r: tx('Media: 62 − 12 = <b>50%</b>. Alta: 100 − 62 = <b>38%</b>.', 'Middle: 62 − 12 = <b>50%</b>. High: 100 − 62 = <b>38%</b>.') }] }] });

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
    hook: hookCard,
    id: 'multinomial',
    subtitle: (T) => tx(`¿Y si el resultado tiene <b>más de dos categorías</b>? Si no tienen orden (como ${T.nominal.name}) usamos el <b>logit multinomial</b>; si tienen un orden natural (bajo, medio, alto) usamos el <b>logit ordinal</b>.`, `What if the outcome has <b>more than two categories</b>? If they are unordered (like ${T.nominal.name}) we use the <b>multinomial logit</b>; if they have a natural order (low, middle, high) we use the <b>ordinal logit</b>.`),
    render(el, T) {
      const D = data(T), N = T.nominal, Xn = D.Xn, Xo = T.xs[0], Y = T.y;
      const MN = D.MN, MO = D.MO, L = N.levels;
      const OL = LANG === 'en' ? [`low ${Y.short}`, `middle ${Y.short}`, `high ${Y.short}`] : [`${Y.short} bajo`, `${Y.short} medio`, `${Y.short} alto`];

      // ---- 0. ¿Cuál usar? ----
      el.appendChild(dcard(1, tx('¿Nominal u ordinal?', 'Nominal or ordinal?'),
        lead(tx('La primera decisión depende de la naturaleza de la variable dependiente. Pasa el mouse sobre cada tarjeta, o tócala.', 'The first decision depends on the nature of the dependent variable. Hover over each card, or tap it.')),
        h('div', { class: 'two-col' },
          h('div', { class: 'concept', tip: { tag: tx('Variable nominal', 'Nominal variable'), title: tx('Categorías sin orden', 'Unordered categories'), body: tx(`Las categorías de ${N.name} (${L.join(', ')}) no se pueden ordenar de "menos" a "más". El logit multinomial estima un conjunto de coeficientes <b>por cada categoría</b> (comparada con una de referencia).`, `The categories of ${N.name} (${L.join(', ')}) cannot be ordered from "less" to "more". The multinomial logit estimates a set of coefficients <b>for each category</b> (compared with a reference one).`) } },
            h('strong', null, tx('Nominal → logit multinomial', 'Nominal → multinomial logit')), h('span', null, tx('Ej.: ', 'E.g.: ') + `${N.name}: ${L.join(' / ')}`)),
          h('div', { class: 'concept', tip: { tag: tx('Variable ordinal', 'Ordinal variable'), title: tx('Categorías con orden', 'Ordered categories'), body: tx(`Las categorías tienen un orden claro (bajo < medio < alto), pero las distancias entre ellas no son necesariamente iguales. El logit ordinal aprovecha ese orden y estima <b>un solo coeficiente</b> por predictor.`, `The categories have a clear order (low < middle < high), but the distances between them are not necessarily equal. The ordinal logit takes advantage of that order and estimates <b>a single coefficient</b> per predictor.`) } },
            h('strong', null, tx('Ordinal → logit ordinal', 'Ordinal → ordinal logit')), h('span', null, tx(`Ej.: ${Y.short} en tres niveles: ${OL.map((o) => o.split(' ').pop()).join(' / ')}`, `E.g.: ${Y.short} in three levels: ${OL.map((o) => o.split(' ').pop()).join(' / ')}`)))),
        callout('note', tx('Usar regresión lineal con categorías codificadas 1, 2, 3 supone que la distancia entre ellas es igual y que el orden importa; usar un logit multinomial con datos ordinales desperdicia información. Elegir bien el modelo importa.', 'Using linear regression with categories coded 1, 2, 3 assumes the distance between them is equal and that the order matters; using a multinomial logit with ordinal data wastes information. Choosing the model well matters.'))));

      // ---- 1. Multinomial: probabilidades ----
      const xl = Math.min(...D.xn), xh = Math.max(...D.xn);
      let xv = +Xn.mean.toFixed(1);
      const mnBox = h('div'), mnRead = h('div');
      function drawMN() {
        mnBox.innerHTML = '';
        const c = chart({ x: [xl, xh], y: [0, 1], h: 320, xLabel: axis(Xn), yLabel: tx('probabilidad predicha', 'predicted probability'), yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%' });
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
        mnBox, mnRead, h('div', { class: 'legend' }, L.map((l, k) => h('span', { class: 'lg k' + k }, l)))));

      el.appendChild(winnerCard(T, MN, L, Xn, xl, xh));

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
            h('th', { tip: { tag: tx('Columna', 'Column'), title: 'RRR (relative risk ratio)', body: tx('e^β. Es el análogo multinomial de la razón de odds. Stata lo muestra con la opción <code>rrr</code>.', 'e^β. It is the multinomial analog of the odds ratio. Stata shows it with the <code>rrr</code> option.') } }, 'RRR'), h('th', null, tx('e.s.', 's.e.')), h('th', null, 'p'))),
          h('tbody', null, rowsCoef))),
        formula([
          { t: tx('log<span class="frac"><span>P(Y = k)</span><span>P(Y = ref)</span></span>', 'log<span class="frac"><span>P(Y = k)</span><span>P(Y = ref)</span></span>'), title: tx('Log de la razón entre categorías', 'Log of the ratio between categories'), body: tx('Cada ecuación modela qué tan probable es una categoría en relación con la de referencia.', 'Each equation models how likely a category is relative to the reference one.') }, ' = ',
          { t: 'β<sub>0k</sub> + β<sub>1k</sub>X', title: tx('Coeficientes propios de cada categoría', 'Coefficients specific to each category'), body: tx('El subíndice k indica que cada categoría tiene su propio intercepto y su propia pendiente.', 'The subscript k indicates that each category has its own intercept and its own slope.') }])));

      // ---- 3. AME por categoría ----
      const ame = (() => {
        const hh = 1e-4;
        return [0, 1, 2].map((k) => Stats.mean(D.xn.map((x) => (MN.probs([x + hh])[k] - MN.probs([x - hh])[k]) / (2 * hh))));
      })();
      const SIGN = () => [
        lead(tx(`Como las probabilidades deben sumar 100%, cuando una categoría gana otra pierde. El cambio real en la probabilidad de cada categoría se ve mejor con los <b>efectos marginales promedio</b> (AME), como en el <a href="#efectosmarg">módulo 4.2</a>.`, `Since probabilities must add up to 100%, when one category gains another loses. The real change in the probability of each category is better seen with <b>average marginal effects</b> (AME), as in <a href="#efectosmarg">module 4.2</a>.`)),
        h('div', { class: 'prob-row' }, L.map((lab, k) => h('div', { class: 'prob-chip c' + k, tip: { tag: 'AME', title: tx(`${lab}: ${pp(ame[k])} por unidad`, `${lab}: ${pp(ame[k])} per unit`), body: tx(`En promedio, una unidad más de ${Xn.short} cambia la probabilidad de "${lab}" en ${pp(ame[k])}.`, `On average, one more unit of ${Xn.short} changes the probability of "${lab}" by ${pp(ame[k])}.`) + (k > 0 && Math.sign(MN.est[(k - 1) * 2 + 1]) !== Math.sign(ame[k]) && Math.abs(ame[k]) > 0.001 ? tx(' <b>¡Su coeficiente tiene el signo contrario!</b> Crece frente a la referencia, pero pierde frente a la otra categoría.', ' <b>Its coefficient has the opposite sign!</b> It grows relative to the reference, but loses relative to the other category.') : '') } }, h('small', null, lab), h('b', null, pp(ame[k]))))),
        callout('tip', tx(`Los tres AME suman cero (${pp(ame[0] + ame[1] + ame[2])}): lo que gana una categoría lo pierden las otras.`, `The three AMEs add up to zero (${pp(ame[0] + ame[1] + ame[2])}): what one category gains, the others lose.`))];

      // ---- 4. Ordinal ----
      const MOb = MO.est[2], th1 = MO.est[0], th2 = MO.est[1];
      const ol = Math.min(...D.xo), oh = Math.max(...D.xo);
      let xo = +Xo.mean.toFixed(1);
      const latBox = h('div'), ordBox = h('div');
      function drawOrd() {
        latBox.innerHTML = ''; ordBox.innerHTML = '';
        const mu = MOb * xo, lo = Math.min(th1, MOb * ol, MOb * oh) - 5, hi = Math.max(th2, MOb * ol, MOb * oh) + 5;
        const dens = (z) => { const e = Math.exp(-(z - mu)); return e / (1 + e) ** 2; };
        const c = chart({ x: [lo, hi], y: [0, 0.27], h: 230, xLabel: tx(`variable latente: "propensión" a tener más ${Y.short}`, `latent variable: "propensity" to have more ${Y.short}`), yLabel: tx('densidad', 'density'), yFmt: () => '' });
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
        const c2 = chart({ x: [ol, oh], y: [0, 1], h: 260, xLabel: axis(Xo), yLabel: tx('probabilidad predicha', 'predicted probability'), yTicks: [0, 0.5, 1], yFmt: (v) => F(v * 100, 0) + '%' });
        stacked(c2, ol, oh, (x) => MO.probs([x]), OL, (k) => ({ tag: tx('Probabilidad predicha', 'Predicted probability'), title: OL[k], body: tx(`Probabilidad de "${OL[k]}" según ${Xo.short}.`, `Probability of "${OL[k]}" by ${Xo.short}.`) }));
        c2.plot.appendChild(s('line', { class: 'guide', x1: c2.X(xo), x2: c2.X(xo), y1: c2.Y(0), y2: c2.Y(1) }));
        ordBox.appendChild(c2.svg);
      }
      drawOrd();
      el.appendChild(dcard(1, tx(`Logit ordinal: ${Y.short} en tres niveles`, `Ordinal logit: ${Y.short} in three levels`),
        lead(tx(`Dividimos ${Y.name} en tercios (bajo, medio, alto). El logit ordinal imagina una <b>variable latente</b> continua que se "corta" en umbrales. Al aumentar ${Xo.short}, toda la distribución se desplaza ${MOb >= 0 ? 'hacia la derecha (más probabilidad de niveles altos)' : 'hacia la izquierda (más probabilidad de niveles bajos)'}.`, `We split ${Y.name} into thirds (low, middle, high). The ordinal logit imagines a continuous <b>latent variable</b> that is "cut" at thresholds. As ${Xo.short} increases, the whole distribution shifts ${MOb >= 0 ? 'to the right (more probability of high levels)' : 'to the left (more probability of low levels)'}.`)),
        h('div', { class: 'controls' }, slider({ label: Xo.short, min: Math.floor(ol), max: Math.ceil(oh), step: 0.1, value: xo, fmt: (v) => F(v, 1), onInput: (v) => { xo = v; drawOrd(); } })),
        latBox, ordBox, h('div', { class: 'legend' }, OL.map((l, k) => h('span', { class: 'lg k' + k }, l))),
        h('div', { class: 'stats-row' },
          App.stat(`β (${Xo.v})`, F(MOb, 3), { tag: tx('Un solo coeficiente', 'A single coefficient'), title: `β = ${F(MOb, 3)} (p ${MO.p[2] < 0.001 ? tx('< 0,001', '< 0.001') : '= ' + F(MO.p[2], 3)})`, body: tx('A diferencia del multinomial, hay <b>un solo</b> coeficiente por predictor, válido para todos los cortes.', 'Unlike the multinomial model, there is <b>a single</b> coefficient per predictor, valid for all cuts.') }),
          App.stat(tx('Razón de odds', 'Odds ratio'), F(Math.exp(MOb), 3), { tag: tx('Odds proporcionales', 'Proportional odds'), title: `e^β = ${F(Math.exp(MOb), 3)}`, body: tx(`Por cada unidad adicional de ${Xo.short}, los odds de estar en una categoría <b>más alta</b> (vs. todas las más bajas) se multiplican por ${F(Math.exp(MOb), 3)}. Vale igual para "medio o alto vs. bajo" y para "alto vs. medio o bajo".`, `For each additional unit of ${Xo.short}, the odds of being in a <b>higher</b> category (vs. all the lower ones) are multiplied by ${F(Math.exp(MOb), 3)}. It holds equally for "middle or high vs. low" and for "high vs. middle or low".`) }),
          App.stat('θ₁', F(th1, 2), { tag: tx('Umbral 1', 'Threshold 1'), title: tx('Corte bajo | medio', 'Cut low | middle'), body: tx('Rara vez se interpreta; sirve para calcular probabilidades.', 'Rarely interpreted; used to calculate probabilities.') }),
          App.stat('θ₂', F(th2, 2), { tag: tx('Umbral 2', 'Threshold 2'), title: tx('Corte medio | alto', 'Cut middle | high'), body: tx('Rara vez se interpreta; sirve para calcular probabilidades.', 'Rarely interpreted; used to calculate probabilities.') }))));

      // ---- 5. Odds proporcionales ----
      const b1 = Stats.logit(D.yo.map((v) => (v >= 1 ? 1 : 0)), [D.xo]), b2 = Stats.logit(D.yo.map((v) => (v >= 2 ? 1 : 0)), [D.xo]);
      const PO = () => [
        lead(tx('El logit ordinal supone que el efecto de X es el <b>mismo</b> en cada corte. Una forma intuitiva de revisarlo: estimar un logit binario por cada corte y comparar las pendientes.', 'The ordinal logit assumes the effect of X is the <b>same</b> at each cut. An intuitive way to check it: estimate a binary logit for each cut and compare the slopes.')),
        h('div', { class: 'stats-row' },
          App.stat(tx(`Corte 1: medio o alto vs. bajo`, `Cut 1: middle or high vs. low`), F(b1.beta[1], 3), { tag: tx('Logit binario', 'Binary logit'), title: tx(`Pendiente = ${F(b1.beta[1], 3)}`, `Slope = ${F(b1.beta[1], 3)}`), body: tx('Logit de P(Y ≥ medio).', 'Logit of P(Y ≥ middle).') }),
          App.stat(tx(`Corte 2: alto vs. medio o bajo`, `Cut 2: high vs. middle or low`), F(b2.beta[1], 3), { tag: tx('Logit binario', 'Binary logit'), title: tx(`Pendiente = ${F(b2.beta[1], 3)}`, `Slope = ${F(b2.beta[1], 3)}`), body: tx('Logit de P(Y = alto).', 'Logit of P(Y = high).') }),
          App.stat(tx('β del logit ordinal', 'β of the ordinal logit'), F(MOb, 3), { tag: tx('Modelo ordinal', 'Ordinal model'), title: tx('Un solo β para ambos cortes', 'A single β for both cuts'), body: (() => { const zd = Math.abs(b1.beta[1] - b2.beta[1]) / Math.sqrt(b1.se[1] ** 2 + b2.se[1] ** 2); return tx(`Diferencia entre pendientes por corte = ${F(Math.abs(b1.beta[1] - b2.beta[1]), 3)}, unas ${F(zd, 1)} veces su error estándar. `, `Difference between slopes by cut = ${F(Math.abs(b1.beta[1] - b2.beta[1]), 3)}, about ${F(zd, 1)} times its standard error. `) + (zd < 2 ? tx('Es compatible con el azar: el supuesto parece razonable.', 'It is compatible with chance: the assumption seems reasonable.') : tx('Es grande respecto de su incertidumbre: el supuesto podría no cumplirse.', 'It is large relative to its uncertainty: the assumption might not hold.')); })() })),
        callout('note', tx('Formalmente se usa la <b>prueba de Brant</b>. Si el supuesto falla, alternativas: logit ordinal generalizado (gologit), modelos de odds proporcionales parciales, o volver al multinomial.', 'Formally, the <b>Brant test</b> is used. If the assumption fails, alternatives: generalized ordered logit (gologit), partial proportional odds models, or going back to the multinomial.'))];

      // ---- 6. Técnico ----
      const FORM = () => [
        h('div', { class: 'formula-pair' },
          h('div', null, h('div', { class: 'f-caption' }, tx('Multinomial', 'Multinomial')), formula([
            { t: 'P(Y = k)', title: tx('Probabilidad de la categoría k', 'Probability of category k'), body: tx('Se calcula con la función softmax.', 'Calculated with the softmax function.') }, ' = ',
            { t: '<span class="frac"><span>e<sup>β<sub>0k</sub> + β<sub>1k</sub>x</sup></span><span>Σ<sub>m</sub> e<sup>β<sub>0m</sub> + β<sub>1m</sub>x</sup></span></span>', title: tx('Softmax', 'Softmax'), body: tx('Para la referencia, los β valen 0 (e⁰ = 1). La división garantiza que las probabilidades sumen 1.', 'For the reference, the β equal 0 (e⁰ = 1). The division ensures that the probabilities add up to 1.') }])),
          h('div', null, h('div', { class: 'f-caption' }, tx('Ordinal (odds proporcionales)', 'Ordinal (proportional odds)')), formula([
            { t: tx('logit P(Y ≤ j)', 'logit P(Y ≤ j)'), title: tx('Logit acumulado', 'Cumulative logit'), body: tx('Probabilidad de estar en la categoría j o en una inferior.', 'Probability of being in category j or a lower one.') }, ' = ',
            { t: 'θ<sub>j</sub>', title: tx('Umbral j', 'Threshold j'), body: tx('Uno por cada corte (K − 1).', 'One per cut (K − 1).') }, ' − ',
            { t: 'βx', title: tx('Efecto común', 'Common effect'), body: tx('El signo menos es la convención de R (polr): β > 0 significa más probabilidad de categorías altas. Stata usa la misma convención en ologit.', 'The minus sign is the R convention (polr): β > 0 means more probability of high categories. Stata uses the same convention in ologit.') }])))];
      const CODE = () => [
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R'), h('pre', { class: 'code' }, tx(`library(nnet); library(MASS)\nm1 <- multinom(${N.v} ~ ${Xn.v}, data = encuesta)\nexp(coef(m1))                 # RRR\nm2 <- polr(factor(${Y.v}_nivel) ~ ${Xo.v},\n           data = encuesta, Hess = TRUE)\nexp(coef(m2))                 # OR\nbrant::brant(m2)              # odds proporcionales\nmarginaleffects::avg_slopes(m1)`, `library(nnet); library(MASS)\nm1 <- multinom(${N.v} ~ ${Xn.v}, data = survey)\nexp(coef(m1))                 # RRR\nm2 <- polr(factor(${Y.v}_level) ~ ${Xo.v},\n           data = survey, Hess = TRUE)\nexp(coef(m2))                 # OR\nbrant::brant(m2)              # proportional odds\nmarginaleffects::avg_slopes(m1)`))),
          h('div', null, h('div', { class: 'f-caption' }, tx('Stata', 'Stata')), h('pre', { class: 'code' }, tx(`mlogit ${N.v} ${Xn.v}, baseoutcome(1) rrr\nmargins, dydx(${Xn.v})\nologit ${Y.v}_nivel ${Xo.v}, or\nbrant                          // requiere spost13\nmargins, dydx(${Xo.v})`, `mlogit ${N.v} ${Xn.v}, baseoutcome(1) rrr\nmargins, dydx(${Xn.v})\nologit ${Y.v}_level ${Xo.v}, or\nbrant                          // requires spost13\nmargins, dydx(${Xo.v})`))))];

      const EX = { type: 'opt', title: tx('Interpretar un RRR', 'Interpret an RRR'),
        question: tx(`En el logit multinomial, el RRR de ${Xn.v} para "${L[2]}" (frente a "${L[0]}") es <b>${F(Math.exp(MN.est[3]), 2)}</b>. ¿Qué significa?`, `In the multinomial logit, the RRR of ${Xn.v} for "${L[2]}" (relative to "${L[0]}") is <b>${F(Math.exp(MN.est[3]), 2)}</b>. What does it mean?`),
        options: shuffle([
          { text: tx(`Por cada unidad de ${Xn.short}, la razón P(${L[2]}) / P(${L[0]}) se multiplica por ${F(Math.exp(MN.est[3]), 2)}.`, `For each unit of ${Xn.short}, the ratio P(${L[2]}) / P(${L[0]}) is multiplied by ${F(Math.exp(MN.est[3]), 2)}.`), correct: true, why: tx('El RRR siempre compara una categoría con la de referencia.', 'The RRR always compares a category with the reference one.') },
          { text: tx(`Por cada unidad de ${Xn.short}, la probabilidad de "${L[2]}" se multiplica por ${F(Math.exp(MN.est[3]), 2)}.`, `For each unit of ${Xn.short}, the probability of "${L[2]}" is multiplied by ${F(Math.exp(MN.est[3]), 2)}.`), why: tx('El RRR no multiplica la probabilidad de una categoría por sí sola, sino su razón con la referencia.', 'The RRR does not multiply the probability of a category on its own, but its ratio with the reference.') },
          { text: tx(`La probabilidad de "${L[2]}" es ${F(Math.exp(MN.est[3]) * 100, 0)}%.`, `The probability of "${L[2]}" is ${F(Math.exp(MN.est[3]) * 100, 0)}%.`), why: tx('El RRR no es una probabilidad.', 'The RRR is not a probability.') },
          { text: tx(`${Xn.short} afecta igual a las tres categorías.`, `${Xn.short} affects all three categories equally.`), why: tx('Eso sería un supuesto del logit ordinal, no del multinomial: aquí cada categoría tiene su propio coeficiente.', 'That would be an assumption of the ordinal logit, not of the multinomial: here each category has its own coefficient.') },
        ], 121) };
      el.append(stepsCard(), fichas(Fichas.multinomial(T, { MN, MO, L, OL, Xn, Xo, D, SIGN, PO, FORM, CODE })), practice([
        { type: 'opt', title: tx('Elegir el modelo', 'Choose the model'), question: tx('Una encuesta pregunta: "¿Cuánto confía en la policía?", con respuestas <b>nada, poco, algo o mucho</b>. ¿Qué modelo aprovecha mejor esa información?', 'A survey asks: "How much do you trust the police?", with answers <b>not at all, a little, somewhat or a lot</b>. Which model makes the best use of that information?'), options: shuffle([{ text: tx('Logit ordinal', 'Ordinal logit'), correct: true, why: tx('Hay un orden claro, pero no se sabe si las distancias entre respuestas son iguales.', 'There is a clear order, but it is not known whether the distances between answers are equal.') }, { text: tx('Logit multinomial', 'Multinomial logit'), why: tx('Se puede usar, pero ignora el orden y estima más coeficientes de los necesarios.', 'It can be used, but it ignores the order and estimates more coefficients than necessary.') }, { text: tx('Regresión logística binaria', 'Binary logistic regression'), why: tx('Obligaría a unir respuestas y se perdería información.', 'It would force you to merge answers and information would be lost.') }], 122) },
        EX,
        { type: 'num', title: tx('Calcular una probabilidad', 'Calculate a probability'), question: tx('Tres opciones tienen valores e<sup>x</sup> de <b>1</b> (referencia), <b>2</b> y <b>1</b>. ¿Cuál es la probabilidad de la segunda?', 'Three options have e<sup>x</sup> values of <b>1</b> (reference), <b>2</b> and <b>1</b>. What is the probability of the second one?'), answer: 50, unit: '%', hint: tx('Divide por la suma de los tres.', 'Divide by the sum of the three.'), why: '2 / (1 + 2 + 1) = 50%.', wrong: [[67, tx('Olvidaste incluir la tercera opción en la suma.', 'You forgot to include the third option in the sum.')], [2, tx('Ese es el valor antes de dividir.', 'That is the value before dividing.')], [0.5, tx('Vas bien: exprésalo en porcentaje.', 'You are on track: express it as a percentage.')]] },
        { type: 'opt', title: tx('Leer un logit ordinal', 'Read an ordinal logit'), question: tx('En un logit ordinal sobre confianza (baja, media, alta), el OR de "tener estudios superiores" es <b>1,5</b>. ¿Qué significa?', 'In an ordinal logit of trust (low, middle, high), the OR of "having higher education" is <b>1.5</b>. What does it mean?'), options: shuffle([{ text: tx('Los odds de estar en una categoría más alta son 50% mayores, en cualquiera de los cortes.', 'The odds of being in a higher category are 50% greater, at any of the cuts.'), correct: true, why: tx('Es la lectura de odds proporcionales: vale para "alta o media frente a baja" y para "alta frente al resto".', 'This is the proportional odds reading: it holds for "high or middle vs. low" and for "high vs. the rest".') }, { text: tx('La probabilidad de confianza alta es 1,5 veces mayor.', 'The probability of high trust is 1.5 times greater.'), why: tx('Multiplica odds, no probabilidades.', 'It multiplies odds, not probabilities.') }, { text: tx('La confianza sube 1,5 categorías.', 'Trust goes up by 1.5 categories.'), why: tx('El OR no se mide en categorías.', 'The OR is not measured in categories.') }], 123) },
        { type: 'num', title: tx('Completar los efectos', 'Complete the effects'), question: tx('Un año más de edad cambia la probabilidad de ir en auto en <b>+3</b> puntos porcentuales y la de ir en bus en <b>+2</b>. ¿En cuántos puntos <b>baja</b> la de ir en bicicleta, la única opción restante?', 'One more year of age changes the probability of going by car by <b>+3</b> percentage points and by bus by <b>+2</b>. By how many points does the probability of going by bicycle, the only remaining option, <b>fall</b>?'), answer: 5, unit: 'pp', hint: tx('Los tres cambios deben sumar cero.', 'The three changes must add up to zero.'), why: '3 + 2 − 5 = 0.', wrong: [[1, tx('Restaste los dos cambios: hay que sumarlos.', 'You subtracted the two changes: they must be added.')], [-5, tx('Correcto en tamaño; como se pregunta cuánto baja, va sin signo.', 'Correct in size; since the question asks how much it falls, it has no sign.')]] },
      ]));
    },
  });
})();
