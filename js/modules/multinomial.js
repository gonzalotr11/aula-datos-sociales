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
    subtitle: (T) => `¿Y si el resultado tiene <b>más de dos categorías</b>? Si no tienen orden (como ${T.nominal.name}) usamos el <b>logit multinomial</b>; si tienen un orden natural (bajo, medio, alto) usamos el <b>logit ordinal</b>.`,
    render(el, T) {
      const D = data(T), N = T.nominal, Xn = D.Xn, Xo = T.xs[0], Y = T.y;
      const MN = D.MN, MO = D.MO, L = N.levels;
      const OL = [`${Y.short} bajo`, `${Y.short} medio`, `${Y.short} alto`];

      // ---- 0. ¿Cuál usar? ----
      el.appendChild(dcard(1, '¿Nominal u ordinal?',
        lead('La primera decisión depende de la naturaleza de la variable dependiente. Pasa el mouse sobre cada tarjeta.'),
        h('div', { class: 'two-col' },
          h('div', { class: 'concept', tip: { tag: 'Variable nominal', title: 'Categorías sin orden', body: `Las categorías de ${N.name} (${L.join(', ')}) no se pueden ordenar de "menos" a "más". El logit multinomial estima un conjunto de coeficientes <b>por cada categoría</b> (comparada con una de referencia).` } },
            h('strong', null, 'Nominal → logit multinomial'), h('span', null, `Ej.: ${N.name}: ${L.join(' / ')}`)),
          h('div', { class: 'concept', tip: { tag: 'Variable ordinal', title: 'Categorías con orden', body: `Las categorías tienen un orden claro (bajo < medio < alto), pero las distancias entre ellas no son necesariamente iguales. El logit ordinal aprovecha ese orden y estima <b>un solo coeficiente</b> por predictor.` } },
            h('strong', null, 'Ordinal → logit ordinal'), h('span', null, `Ej.: ${Y.short} en tres niveles: ${OL.map((o) => o.split(' ').pop()).join(' / ')}`))),
        callout('note', 'Usar regresión lineal con categorías codificadas 1, 2, 3 supone que la distancia entre ellas es igual y que el orden importa; usar un logit multinomial con datos ordinales desperdicia información. Elegir bien el modelo importa.')));

      // ---- 1. Multinomial: probabilidades ----
      const xl = Math.min(...D.xn), xh = Math.max(...D.xn);
      let xv = +Xn.mean.toFixed(1);
      const mnBox = h('div'), mnRead = h('div');
      function drawMN() {
        mnBox.innerHTML = '';
        const c = chart({ x: [xl, xh], y: [0, 1], h: 320, xLabel: `${Xn.name} (${Xn.unit})`, yLabel: 'probabilidad predicha', yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%' });
        stacked(c, xl, xh, (x) => MN.probs([x]), L, (k) => ({ tag: 'Probabilidad predicha', title: L[k], body: `Alto de la franja = probabilidad de "${L[k]}" para cada valor de ${Xn.short}. Las tres franjas suman siempre 100%.` }));
        c.plot.appendChild(s('line', { class: 'guide', x1: c.X(xv), x2: c.X(xv), y1: c.Y(0), y2: c.Y(1) }));
        mnBox.appendChild(c.svg);
        const pr = MN.probs([xv]);
        mnRead.innerHTML = '';
        mnRead.appendChild(h('div', { class: 'prob-row' }, L.map((lab, k) => h('div', { class: 'prob-chip c' + k, tip: { tag: 'Predicción', title: `${lab}: ${P(pr[k])}`, body: `Para ${T.pop.units} con ${Xn.short} = ${F(xv, 1)}.` } }, h('small', null, lab), h('b', null, P(pr[k]))))));
      }
      drawMN();
      el.appendChild(dcard(1, `Logit multinomial: ${N.name} según ${Xn.short}`,
        lead(`Datos simulados de ${D.xn.length} ${T.pop.units}. El modelo predice la probabilidad de <b>cada</b> categoría. Mueve ${Xn.short} y mira cómo se redistribuyen.`),
        h('div', { class: 'controls' }, slider({ label: Xn.short, min: Math.floor(xl), max: Math.ceil(xh), step: 0.1, value: xv, fmt: (v) => F(v, 1), onInput: (v) => { xv = v; drawMN(); } })),
        mnBox, mnRead, h('div', { class: 'legend' }, L.map((l, k) => h('span', { class: 'lg seg' + k }, l)))));

      // ---- 2. Coeficientes ----
      const rowsCoef = [];
      [1, 2].forEach((k) => {
        [0, 1].forEach((j) => {
          const idx = (k - 1) * 2 + j, b = MN.est[idx], rrr = Math.exp(b);
          rowsCoef.push(h('tr', { class: j === 0 ? 'eq-start' : '' },
            j === 0 ? h('th', { rowspan: 2, tip: { tag: 'Ecuación', title: `${L[k]} vs. ${L[0]}`, body: `Cada ecuación compara una categoría con la de <b>referencia</b> ("${L[0]}"). Con 3 categorías hay 2 ecuaciones.` } }, `${L[k]} vs. ${L[0]}`) : null,
            h('td', null, j === 0 ? '(Intercepto)' : h('code', null, Xn.v)),
            h('td', { class: 'num', tip: { tag: 'Coeficiente (log-odds relativos)', title: F(b, 3), body: j === 0 ? `Log-odds de "${L[k]}" frente a "${L[0]}" cuando ${Xn.short} = 0.` : `Cambio en el log de la razón P(${L[k]})/P(${L[0]}) por cada unidad de ${Xn.short}.` } }, F(b, 3)),
            h('td', { class: 'num strong', tip: { tag: 'Razón de riesgos relativos (RRR) = e^β', title: F(rrr, 3), body: j === 0 ? 'Para el intercepto no suele interpretarse.' : `Por cada unidad adicional de ${Xn.short}, la razón entre la probabilidad de "${L[k]}" y la de "${L[0]}" se multiplica por <b>${F(rrr, 3)}</b> (${rrr >= 1 ? '+' : '−'}${F(Math.abs(rrr - 1) * 100, 1)}%). Ojo: dice algo de "${L[k]}" <b>en relación con</b> "${L[0]}", no de "${L[k]}" por sí sola.` } }, j === 0 ? '—' : F(rrr, 3)),
            h('td', { class: 'num' }, F(MN.se[idx], 3)),
            h('td', { class: 'num', tip: { tag: 'Valor p', title: Stats.fmtP(MN.p[idx]), body: 'Prueba z de Wald: H₀: β = 0.' } }, Stats.fmtP(MN.p[idx]))));
        });
      });
      el.appendChild(dcard(1, 'Leer los coeficientes: todo es "frente a la referencia"',
        lead(`El modelo estima una ecuación por cada categoría distinta de la referencia ("${L[0]}").`),
        h('div', { class: 'table-wrap' }, h('table', { class: 'ctab coef-table mnl' },
          h('thead', null, h('tr', null, h('th', null, 'Ecuación'), h('th', { class: 'txt' }, 'Término'), h('th', null, 'β'),
            h('th', { tip: { tag: 'Columna', title: 'RRR (relative risk ratio)', body: 'e^β. Es el análogo multinomial de la razón de odds. Stata lo muestra con la opción <code>rrr</code>.' } }, 'RRR'), h('th', null, 'e.s.'), h('th', null, 'p'))),
          h('tbody', null, rowsCoef))),
        formula([
          { t: 'log<span class="frac"><span>P(Y = k)</span><span>P(Y = ref)</span></span>', title: 'Log de la razón entre categorías', body: 'Cada ecuación modela qué tan probable es una categoría en relación con la de referencia.' }, ' = ',
          { t: 'β<sub>0k</sub> + β<sub>1k</sub>X', title: 'Coeficientes propios de cada categoría', body: 'El subíndice k indica que cada categoría tiene su propio intercepto y su propia pendiente.' }])));

      // ---- 3. AME por categoría ----
      const ame = (() => {
        const hh = 1e-4;
        return [0, 1, 2].map((k) => Stats.mean(D.xn.map((x) => (MN.probs([x + hh])[k] - MN.probs([x - hh])[k]) / (2 * hh))));
      })();
      el.appendChild(dcard(2, 'Cuidado: el signo de β no siempre es el signo del efecto',
        lead(`Como las probabilidades deben sumar 100%, cuando una categoría gana otra pierde. El cambio real en la probabilidad de cada categoría se ve mejor con los <b>efectos marginales promedio</b> (AME), como en el <a href="#efectosmarg">módulo 4.2</a>.`),
        h('div', { class: 'prob-row' }, L.map((lab, k) => h('div', { class: 'prob-chip c' + k, tip: { tag: 'AME', title: `${lab}: ${pp(ame[k])} por unidad`, body: `En promedio, una unidad más de ${Xn.short} cambia la probabilidad de "${lab}" en ${pp(ame[k])}.` + (k > 0 && Math.sign(MN.est[(k - 1) * 2 + 1]) !== Math.sign(ame[k]) && Math.abs(ame[k]) > 0.001 ? ' <b>¡Su coeficiente tiene el signo contrario!</b> Crece frente a la referencia, pero pierde frente a la otra categoría.' : '') } }, h('small', null, lab), h('b', null, pp(ame[k]))))),
        callout('tip', `Los tres AME suman cero (${pp(ame[0] + ame[1] + ame[2])}): lo que gana una categoría lo pierden las otras.`)));

      // ---- 4. Ordinal ----
      const MOb = MO.est[2], th1 = MO.est[0], th2 = MO.est[1];
      const ol = Math.min(...D.xo), oh = Math.max(...D.xo);
      let xo = +Xo.mean.toFixed(1);
      const latBox = h('div'), ordBox = h('div');
      function drawOrd() {
        latBox.innerHTML = ''; ordBox.innerHTML = '';
        const mu = MOb * xo, lo = Math.min(th1, MOb * ol, MOb * oh) - 5, hi = Math.max(th2, MOb * ol, MOb * oh) + 5;
        const dens = (z) => { const e = Math.exp(-(z - mu)); return e / (1 + e) ** 2; };
        const c = chart({ x: [lo, hi], y: [0, 0.27], h: 230, xLabel: `variable latente: "propensión" a tener más ${Y.short}`, yLabel: 'densidad', yFmt: () => '' });
        const pr = MO.probs([xo]);
        [[lo, th1, 0], [th1, th2, 1], [th2, hi, 2]].forEach(([a, b, k]) => {
          const pts = [[c.X(a), c.Y(0)]]; for (let i = 0; i <= 60; i++) { const z = a + (b - a) * i / 60; pts.push([c.X(z), c.Y(dens(z))]); } pts.push([c.X(b), c.Y(0)]);
          c.plot.appendChild(s('path', { d: pathFrom(pts) + 'Z', class: 'area' + k, tip: { tag: 'Área = probabilidad', title: `${OL[k]}: ${P(pr[k])}`, body: `La parte de la distribución latente que cae ${k === 0 ? 'bajo el primer umbral' : k === 1 ? 'entre los dos umbrales' : 'sobre el segundo umbral'}.` } }));
        });
        [[th1, 'θ₁', `Umbral entre "${OL[0]}" y "${OL[1]}"`], [th2, 'θ₂', `Umbral entre "${OL[1]}" y "${OL[2]}"`]].forEach(([t, lab, tt]) => {
          c.plot.appendChild(s('line', { class: 'thr-cut', x1: c.X(t), x2: c.X(t), y1: c.m.t, y2: c.Y(0), tip: { tag: 'Umbral (cut point)', title: `${lab} = ${F(t, 2)}`, body: `${tt}. Los umbrales son fijos: lo que se mueve con ${Xo.short} es la distribución.` } }));
          c.plot.appendChild(s('text', { x: c.X(t) + 4, y: c.m.t + 12, class: 'obs-label' }, lab));
        });
        latBox.appendChild(c.svg);
        const c2 = chart({ x: [ol, oh], y: [0, 1], h: 260, xLabel: `${Xo.name} (${Xo.unit})`, yLabel: 'probabilidad predicha', yTicks: [0, 0.5, 1], yFmt: (v) => F(v * 100, 0) + '%' });
        stacked(c2, ol, oh, (x) => MO.probs([x]), OL, (k) => ({ tag: 'Probabilidad predicha', title: OL[k], body: `Probabilidad de "${OL[k]}" según ${Xo.short}.` }));
        c2.plot.appendChild(s('line', { class: 'guide', x1: c2.X(xo), x2: c2.X(xo), y1: c2.Y(0), y2: c2.Y(1) }));
        ordBox.appendChild(c2.svg);
      }
      drawOrd();
      el.appendChild(dcard(1, `Logit ordinal: ${Y.short} en tres niveles`,
        lead(`Dividimos ${Y.name} en tercios (bajo, medio, alto). El logit ordinal imagina una <b>variable latente</b> continua que se "corta" en umbrales. Al aumentar ${Xo.short}, toda la distribución se desplaza ${MOb >= 0 ? 'hacia la derecha (más probabilidad de niveles altos)' : 'hacia la izquierda (más probabilidad de niveles bajos)'}.`),
        h('div', { class: 'controls' }, slider({ label: Xo.short, min: Math.floor(ol), max: Math.ceil(oh), step: 0.1, value: xo, fmt: (v) => F(v, 1), onInput: (v) => { xo = v; drawOrd(); } })),
        latBox, ordBox, h('div', { class: 'legend' }, OL.map((l, k) => h('span', { class: 'lg seg' + k }, l))),
        h('div', { class: 'stats-row' },
          App.stat(`β (${Xo.v})`, F(MOb, 3), { tag: 'Un solo coeficiente', title: `β = ${F(MOb, 3)} (p ${MO.p[2] < 0.001 ? '< 0,001' : '= ' + F(MO.p[2], 3)})`, body: 'A diferencia del multinomial, hay <b>un solo</b> coeficiente por predictor, válido para todos los cortes.' }),
          App.stat('Razón de odds', F(Math.exp(MOb), 3), { tag: 'Odds proporcionales', title: `e^β = ${F(Math.exp(MOb), 3)}`, body: `Por cada unidad adicional de ${Xo.short}, los odds de estar en una categoría <b>más alta</b> (vs. todas las más bajas) se multiplican por ${F(Math.exp(MOb), 3)}. Vale igual para "medio o alto vs. bajo" y para "alto vs. medio o bajo".` }),
          App.stat('θ₁', F(th1, 2), { tag: 'Umbral 1', title: 'Corte bajo | medio', body: 'Rara vez se interpreta; sirve para calcular probabilidades.' }),
          App.stat('θ₂', F(th2, 2), { tag: 'Umbral 2', title: 'Corte medio | alto', body: 'Rara vez se interpreta; sirve para calcular probabilidades.' }))));

      // ---- 5. Odds proporcionales ----
      const b1 = Stats.logit(D.yo.map((v) => (v >= 1 ? 1 : 0)), [D.xo]), b2 = Stats.logit(D.yo.map((v) => (v >= 2 ? 1 : 0)), [D.xo]);
      el.appendChild(dcard(2, 'El supuesto de odds proporcionales',
        lead('El logit ordinal supone que el efecto de X es el <b>mismo</b> en cada corte. Una forma intuitiva de revisarlo: estimar un logit binario por cada corte y comparar las pendientes.'),
        h('div', { class: 'stats-row' },
          App.stat(`Corte 1: medio o alto vs. bajo`, F(b1.beta[1], 3), { tag: 'Logit binario', title: `Pendiente = ${F(b1.beta[1], 3)}`, body: 'Logit de P(Y ≥ medio).' }),
          App.stat(`Corte 2: alto vs. medio o bajo`, F(b2.beta[1], 3), { tag: 'Logit binario', title: `Pendiente = ${F(b2.beta[1], 3)}`, body: 'Logit de P(Y = alto).' }),
          App.stat('β del logit ordinal', F(MOb, 3), { tag: 'Modelo ordinal', title: 'Un solo β para ambos cortes', body: (() => { const zd = Math.abs(b1.beta[1] - b2.beta[1]) / Math.sqrt(b1.se[1] ** 2 + b2.se[1] ** 2); return `Diferencia entre pendientes por corte = ${F(Math.abs(b1.beta[1] - b2.beta[1]), 3)}, unas ${F(zd, 1)} veces su error estándar. ` + (zd < 2 ? 'Es compatible con el azar: el supuesto parece razonable.' : 'Es grande respecto de su incertidumbre: el supuesto podría no cumplirse.'); })() })),
        callout('note', 'Formalmente se usa la <b>prueba de Brant</b>. Si el supuesto falla, alternativas: logit ordinal generalizado (gologit), modelos de odds proporcionales parciales, o volver al multinomial.')));

      // ---- 6. Técnico ----
      el.appendChild(dcard(3, 'Fórmulas y software',
        h('div', { class: 'formula-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'Multinomial'), formula([
            { t: 'P(Y = k)', title: 'Probabilidad de la categoría k', body: 'Se calcula con la función softmax.' }, ' = ',
            { t: '<span class="frac"><span>e<sup>β<sub>0k</sub> + β<sub>1k</sub>x</sup></span><span>Σ<sub>m</sub> e<sup>β<sub>0m</sub> + β<sub>1m</sub>x</sup></span></span>', title: 'Softmax', body: 'Para la referencia, los β valen 0 (e⁰ = 1). La división garantiza que las probabilidades sumen 1.' }])),
          h('div', null, h('div', { class: 'f-caption' }, 'Ordinal (odds proporcionales)'), formula([
            { t: 'logit P(Y ≤ j)', title: 'Logit acumulado', body: 'Probabilidad de estar en la categoría j o en una inferior.' }, ' = ',
            { t: 'θ<sub>j</sub>', title: 'Umbral j', body: 'Uno por cada corte (K − 1).' }, ' − ',
            { t: 'βx', title: 'Efecto común', body: 'El signo menos es la convención de R (polr): β > 0 significa más probabilidad de categorías altas. Stata usa la misma convención en ologit.' }]))),
        callout('warn', 'El supuesto de <b>independencia de alternativas irrelevantes</b> (IIA) del multinomial: la razón entre dos categorías no debería cambiar si se agrega o quita una tercera. Puede revisarse con la prueba de Hausman-McFadden.'),
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R'), h('pre', { class: 'code' }, `library(nnet); library(MASS)\nm1 <- multinom(${N.v} ~ ${Xn.v}, data = encuesta)\nexp(coef(m1))                 # RRR\nm2 <- polr(factor(${Y.v}_nivel) ~ ${Xo.v},\n           data = encuesta, Hess = TRUE)\nexp(coef(m2))                 # OR\nbrant::brant(m2)              # odds proporcionales\nmarginaleffects::avg_slopes(m1)`)),
          h('div', null, h('div', { class: 'f-caption' }, 'Stata'), h('pre', { class: 'code' }, `mlogit ${N.v} ${Xn.v}, baseoutcome(1) rrr\nmargins, dydx(${Xn.v})\nologit ${Y.v}_nivel ${Xo.v}, or\nbrant                          // requiere spost13\nmargins, dydx(${Xo.v})`)))));

      el.appendChild(exercise({
        question: `En el logit multinomial, el RRR de ${Xn.v} para "${L[2]}" (frente a "${L[0]}") es <b>${F(Math.exp(MN.est[3]), 2)}</b>. ¿Qué significa?`,
        options: shuffle([
          { text: `Por cada unidad de ${Xn.short}, la razón P(${L[2]}) / P(${L[0]}) se multiplica por ${F(Math.exp(MN.est[3]), 2)}.`, correct: true, why: 'El RRR siempre compara una categoría con la de referencia.' },
          { text: `Por cada unidad de ${Xn.short}, la probabilidad de "${L[2]}" se multiplica por ${F(Math.exp(MN.est[3]), 2)}.`, why: 'El RRR no multiplica la probabilidad de una categoría por sí sola, sino su razón con la referencia.' },
          { text: `La probabilidad de "${L[2]}" es ${F(Math.exp(MN.est[3]) * 100, 0)}%.`, why: 'El RRR no es una probabilidad.' },
          { text: `${Xn.short} afecta igual a las tres categorías.`, why: 'Eso sería un supuesto del logit ordinal, no del multinomial: aquí cada categoría tiene su propio coeficiente.' },
        ], 121),
      }));
    },
  });
})();
