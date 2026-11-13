(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout, dcard, button } = App;
  const F = Stats.fmt;

  register({
    id: 'interacciones',
    subtitle: (T) => `Hasta ahora supusimos que el efecto de ${T.xs[0].short} sobre ${T.y.short} es <b>el mismo para todos</b>. Una interacción permite que ese efecto <b>dependa</b> de otra variable: por ejemplo, que sea distinto entre ${T.group.a} y ${T.group.b}.`,
    render(el, T) {
      const Y = T.y, X = T.xs[0], Z = T.xs[1], fy = (v) => F(v, Math.max(1, Y.dec));
      const base = Themes.generate(T, 300, Stats.hashStr(T.id + 'int'));
      const r = Stats.rng(Stats.hashStr(T.id + 'int-e'));
      const E = base.map(() => r.normal(0, Y.sd * 0.7));
      const x = base.map((d) => d.x[0]), z = base.map((d) => d.x[1]), g = base.map((d) => d.g);
      const b1 = X.beta, gd = T.group.d * Y.sd;
      let k = -0.6, withInt = true;   // k = b3 / b1 (cuánto cambia la pendiente en el grupo b)
      const xl = Math.min(...x), xh = Math.max(...x);
      const sig = (p) => (p < 0.05 ? 'significativo' : 'no significativo') + ` (p ${p < 0.001 ? '< 0,001' : '= ' + F(p, 3)})`;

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
            tip: { tag: withInt ? 'Modelo con interacción' : 'Modelo sin interacción', title: `${name}: pendiente = ${F(b, 3)}`, body: withInt
              ? `En ${name}, cada unidad adicional de ${X.short} se asocia con ${b >= 0 ? '+' : '−'}${fy(Math.abs(b))} ${Y.unit} de ${Y.short}. ${gg ? `Es la pendiente de ${T.group.a} (β₁) más la interacción (β₃).` : 'Es β₁: la pendiente del grupo de referencia.'}`
              : `Sin interacción, el modelo <b>obliga</b> a que ambas rectas sean paralelas: la misma pendiente (${F(b, 3)}) para ${T.group.a} y ${T.group.b}. Sólo cambia la altura.` } }));
        });
        plotBox.appendChild(c.svg);
      }
      function drawEq() {
        eqBox.innerHTML = '';
        const [c0, c1, c2, c3] = M.beta, sgn = (v) => (v >= 0 ? ' + ' : ' − ');
        eqBox.appendChild(formula([
          { t: `<span class="var-y">${Y.v}</span>`, title: 'Variable dependiente', body: Y.name }, ' = ',
          { t: `<span class="coef">${F(c0, 2)}</span>`, title: `β₀ = ${F(c0, 2)}`, body: `${Y.short} predicho para ${T.group.a} con ${X.short} = 0.` },
          sgn(c1), { t: `<span class="coef">${F(Math.abs(c1), 3)}</span>·<span class="var-x">${X.v}</span>`, title: `β₁ = ${F(c1, 3)}: efecto de ${X.short} <u>en ${T.group.a}</u>`, body: `Con interacción, β₁ ya <b>no</b> es "el efecto de ${X.short}" en general: es el efecto cuando ${T.group.v} = 0, es decir, sólo para ${T.group.a}.` },
          sgn(c2), { t: `<span class="coef">${F(Math.abs(c2), 2)}</span>·<span class="var-x">${T.group.v}</span>`, title: `β₂ = ${F(c2, 2)}: diferencia entre grupos <u>cuando ${X.short} = 0</u>`, body: `¡Trampa frecuente! No es "la diferencia entre grupos" en general, sino la diferencia en el punto ${X.short} = 0${xl > 0 ? `, que en estos datos ni siquiera existe (mínimo observado: ${F(xl, 1)})` : ''}. Ver el bloque sobre centrar variables.` },
          sgn(c3), { t: `<span class="coef">${F(Math.abs(c3), 3)}</span>·<span class="var-x">${X.v}</span>×<span class="var-x">${T.group.v}</span>`, title: `β₃ = ${F(c3, 3)}: la interacción`, body: `Cuánto <b>cambia la pendiente</b> de ${X.short} al pasar de ${T.group.a} a ${T.group.b}. Si β₃ = 0, las rectas son paralelas. Aquí es ${sig(M.pvals[3])}.` },
          ' + ', { t: '<span class="err">ε</span>', title: 'Error', body: 'Lo no explicado por el modelo.' }], 'eq-big'));
      }
      function drawTbl() {
        tblBox.innerHTML = '';
        const rows = [
          ['(Intercepto)', 0, `${Y.short} esperado para ${T.group.a} con ${X.short} = 0.`],
          [X.v, 1, `Pendiente de ${X.short} para <b>${T.group.a}</b> (${T.group.v} = 0).`],
          [T.group.v, 2, `Diferencia ${T.group.b} − ${T.group.a} <b>cuando ${X.short} = 0</b>.`],
          [`${X.v}:${T.group.v}`, 3, `Diferencia de pendientes: la pendiente en ${T.group.b} es β₁ + β₃ = ${F(M.beta[1] + M.beta[3], 3)}.`],
        ];
        tblBox.appendChild(h('table', { class: 'ctab coef-table' },
          h('thead', null, h('tr', null, h('th', null, 'Término'), h('th', null, 'Coef.'), h('th', null, 'e.s.'), h('th', null, 'p'), h('th', { class: 'txt' }, 'Se interpreta como…'))),
          h('tbody', null, rows.map(([nm, j, txt]) => h('tr', null, h('th', null, h('code', null, nm)),
            h('td', { class: 'num strong', tip: { tag: 'Coeficiente', title: F(M.beta[j], 3), body: txt } }, F(M.beta[j], 3)),
            h('td', { class: 'num' }, F(M.se[j], 3)),
            h('td', { class: 'num', tip: { tag: 'Valor p', title: Stats.fmtP(M.pvals[j]), body: j === 3 ? (M.pvals[j] < 0.05 ? 'Hay evidencia de que la pendiente difiere entre grupos.' : 'No hay evidencia suficiente de que las pendientes difieran.') : 'Prueba H₀: coeficiente = 0.' } }, Stats.fmtP(M.pvals[j])),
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
        const c = chart({ x: [lo - pad, hi + pad], y: [0, 2], h: 150, m: { t: 10, r: 20, b: 40, l: 130 }, yTicks: [], xLabel: `efecto de 1 unidad de ${X.short} sobre ${Y.short}` });
        c.plot.appendChild(s('line', { class: 'mean-line thin', x1: c.X(0), x2: c.X(0), y1: c.m.t, y2: c.Y(0), tip: { tag: 'Referencia', title: 'Efecto = 0', body: 'Si el intervalo de un grupo cruza esta línea, en ese grupo el efecto no es significativo.' } }));
        [[sA, T.group.a, 'ga', 1.4], [sB, T.group.b, 'gb', 0.6]].forEach(([q, name, cls, yy]) => {
          const p = 2 * (1 - Stats.tCdf(Math.abs(q.est / q.se), M.df));
          c.plot.appendChild(s('text', { x: 122, y: c.Y(yy) + 4, 'text-anchor': 'end', class: 'bar-label' }, name));
          c.plot.appendChild(s('line', { class: 'ci-line', x1: c.X(q.est - tc * q.se), x2: c.X(q.est + tc * q.se), y1: c.Y(yy), y2: c.Y(yy) }));
          c.plot.appendChild(s('circle', { class: 'pt ' + cls, cx: c.X(q.est), cy: c.Y(yy), r: 8, tip: { tag: 'Pendiente simple', title: `${name}: ${F(q.est, 3)} (IC 95%: ${F(q.est - tc * q.se, 3)} a ${F(q.est + tc * q.se, 3)})`, body: `Efecto de ${X.short} dentro de ${name}: ${sig(p)}. ${name === T.group.b ? 'Su error estándar combina las varianzas de β₁ y β₃ y su covarianza.' : ''}` } }));
        });
        slopeBox.appendChild(c.svg);
      }
      function all() { refit(); drawPlot(); drawEq(); drawTbl(); drawSlopes(); }
      refit();

      const modelSeg = h('div', { class: 'seg' }, [[false, 'Sin interacción (paralelas)'], [true, 'Con interacción']].map(([v, lbl]) => {
        const b = h('button', { type: 'button', class: v === withInt ? 'on' : '', onclick: () => { withInt = v; modelSeg.querySelectorAll('button').forEach((x2) => x2.classList.toggle('on', x2 === b)); drawPlot(); } }, lbl);
        return b;
      }));
      el.appendChild(dcard(1, `¿El efecto de ${X.short} es igual en ${T.group.a} y ${T.group.b}?`,
        lead(`Datos simulados de ${base.length} ${T.pop.units}. Mueve cuánto difiere <b>realmente</b> el efecto entre grupos y compara un modelo que obliga a rectas paralelas con uno que permite pendientes distintas.`),
        h('div', { class: 'controls' }, modelSeg,
          slider({ label: `Efecto de ${X.short} en ${T.group.b}, relativo a ${T.group.a}`, min: -1.5, max: 1.5, step: 0.1, value: k, fmt: (v) => Math.abs(v) < 1e-9 ? 'igual' : (v > 0 ? '+' : '−') + F(Math.abs(v) * 100, 0) + '%', onInput: (v) => { k = v; all(); } })),
        plotBox, h('div', { class: 'legend' }, h('span', { class: 'lg ga' }, T.group.a), h('span', { class: 'lg gb' }, T.group.b)),
        callout('tip', 'Cuando las rectas <b>no son paralelas</b>, decimos que el grupo <b>modera</b> el efecto de la variable. "Interacción" y "moderación" son lo mismo dicho desde la estadística y desde la teoría.')));

      el.appendChild(dcard(1, 'Leer los coeficientes de un modelo con interacción',
        lead('El término de interacción es el producto de las dos variables. Al incluirlo, <b>cambia el significado</b> de los demás coeficientes. Pasa el mouse sobre cada uno.'),
        eqBox, h('div', { class: 'table-wrap' }, tblBox),
        callout('warn', `<b>Regla de oro:</b> con una interacción X×D, β₁ es el efecto de X <b>sólo cuando D = 0</b>, y β₂ es la diferencia entre grupos <b>sólo cuando X = 0</b>. Ya no son efectos "generales".`)));

      el.appendChild(dcard(1, 'Pendientes simples: el efecto dentro de cada grupo',
        lead(`La forma más clara de reportar una interacción: el efecto de ${X.short} calculado <b>por separado</b> en cada grupo, con su intervalo de confianza.`),
        slopeBox));

      // ---- Centrar ----
      let cval = Math.round(X.mean);
      const cenBox = h('div');
      function drawCen() {
        cenBox.innerHTML = '';
        const C = fit(y, cval), A0 = fit(y, 0);
        cenBox.appendChild(h('div', { class: 'stats-row' },
          App.stat(`β₂ con ${X.short} sin centrar`, F(A0.beta[2], 2), { tag: 'Sin centrar', title: `Diferencia entre grupos en ${X.short} = 0`, body: `${xl > 0 ? 'Un punto fuera del rango de los datos: una extrapolación.' : 'El valor 0 está dentro del rango observado.'}` }),
          App.stat(`β₂ centrando en ${F(cval, 1)}`, F(C.beta[2], 2), { tag: 'Centrado', title: `Diferencia entre grupos en ${X.short} = ${F(cval, 1)}`, body: `Ahora β₂ responde: "¿cuánto difieren ${T.group.a} y ${T.group.b} para alguien con ${X.short} = ${F(cval, 1)}?" (${sig(C.pvals[2])}).` }),
          App.stat('β₃ (interacción)', F(C.beta[3], 3), { tag: 'No cambia', title: 'La interacción es la misma', body: 'Centrar sólo cambia dónde se evalúan los efectos "principales". La interacción, el ajuste (R²) y las predicciones no cambian.' }),
          App.stat('R²', F(C.r2, 3), { tag: 'No cambia', title: 'Mismo modelo', body: 'Centrar es reparametrizar: es el mismo modelo, expresado de otra forma.' })));
      }
      el.appendChild(dcard(2, 'Centrar variables: que β₂ tenga sentido',
        lead(`Si restamos un valor de referencia a ${X.short} (por ejemplo, su media), β₂ pasa a ser la diferencia entre grupos <b>en ese valor</b>. Mueve el punto de centrado.`),
        h('div', { class: 'controls' }, slider({ label: `Centrar ${X.short} en`, min: Math.floor(xl), max: Math.ceil(xh), step: 0.5, value: cval, fmt: (v) => F(v, 1), onInput: (v) => { cval = v; drawCen(); } })),
        cenBox));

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
        [[-1, 'zlo', 'bajo'], [0, 'zmid', 'promedio'], [1, 'zhi', 'alto']].forEach(([m, cls, word]) => {
          const zv = m * Z.sd, slope = MC.beta[1] + MC.beta[3] * zv, a = MC.beta[0] + MC.beta[2] * zv;
          c.plot.appendChild(s('line', { class: 'zline ' + cls, x1: c.X(xl), x2: c.X(xh), y1: c.Y(a + slope * (xl - X.mean)), y2: c.Y(a + slope * (xh - X.mean)),
            tip: { tag: 'Pendiente simple', title: `${Z.short} ${word} (${F(Z.mean + zv, 1)}): pendiente = ${F(slope, 3)}`, body: `Efecto de ${X.short} para personas con ${Z.short} ${m === 0 ? 'en su media' : m < 0 ? '1 DE bajo la media' : '1 DE sobre la media'}. Es la convención habitual para graficar interacciones entre variables continuas.` } }));
        });
        ccBox.appendChild(c.svg);
        ccBox.appendChild(h('div', { class: 'legend' }, h('span', { class: 'lg zlo' }, `${Z.short} baja (−1 DE)`), h('span', { class: 'lg zmid' }, `${Z.short} media`), h('span', { class: 'lg zhi' }, `${Z.short} alta (+1 DE)`)));
        ccBox.appendChild(h('div', { class: 'stats-row' },
          App.stat('Interacción β₃', F(MC.beta[3], 4), { tag: 'Continua × continua', title: `β₃ = ${F(MC.beta[3], 4)}`, body: `Por cada unidad adicional de ${Z.short}, la pendiente de ${X.short} cambia en ${F(MC.beta[3], 4)}. ${sig(MC.pvals[3])}.` }),
          App.stat(`Pendiente de ${X.short} en la media`, F(MC.beta[1], 3), { tag: 'Con variables centradas', title: 'β₁', body: `Como centramos ambas variables, β₁ es el efecto de ${X.short} para alguien con ${Z.short} promedio.` })));
      }
      el.appendChild(dcard(2, 'Interacción entre dos variables continuas',
        lead(`La lógica es la misma con dos variables numéricas: el efecto de ${X.short} puede depender del nivel de <b>${Z.name}</b>. Como no hay "grupos", se grafica el efecto en tres valores de referencia.`),
        h('div', { class: 'controls' }, slider({ label: `Cuánto modera ${Z.short}`, min: -1, max: 1, step: 0.1, value: kc, fmt: (v) => F(v, 1), onInput: (v) => { kc = v; drawCC(); } })),
        ccBox));

      el.appendChild(dcard(3, 'Detalle técnico y software',
        h('div', { class: 'f-caption' }, `Error estándar de la pendiente en ${T.group.b}`),
        formula([
          { t: 'Var(β<sub>1</sub> + β<sub>3</sub>)', title: 'Varianza de una suma de coeficientes', body: 'La pendiente de un grupo que no es el de referencia es una suma de coeficientes.' }, ' = ',
          { t: 'Var(β<sub>1</sub>)', title: 'Varianza de β₁', body: 'Su error estándar al cuadrado.' }, ' + ',
          { t: 'Var(β<sub>3</sub>)', title: 'Varianza de β₃', body: 'Ídem.' }, ' + ',
          { t: '2·Cov(β<sub>1</sub>, β<sub>3</sub>)', title: 'Covarianza', body: 'Suele ser negativa y grande: por eso no basta con mirar los errores estándar de la tabla para saber si el efecto en un grupo es significativo.' }]),
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R'), h('pre', { class: 'code' }, `m <- lm(${Y.v} ~ ${X.v} * ${T.group.v}, data = encuesta)\n# ${X.v} * ${T.group.v} = ${X.v} + ${T.group.v} + ${X.v}:${T.group.v}\nlibrary(marginaleffects)\nslopes(m, variables = "${X.v}", by = "${T.group.v}")`)),
          h('div', null, h('div', { class: 'f-caption' }, 'Stata'), h('pre', { class: 'code' }, `reg ${Y.v} c.${X.v}##i.${T.group.v}\nmargins ${T.group.v}, dydx(${X.v})   // pendientes simples\nmarginsplot`))),
        callout('note', 'Incluye siempre los términos principales (X y D) junto a la interacción. Un modelo con X×D pero sin X o sin D impone restricciones que casi nunca tienen sentido teórico.')));

      all(); drawCen(); drawCC();

      el.appendChild(exercise({
        question: `En el modelo <code>${Y.v} ~ ${X.v} * ${T.group.v}</code>, el coeficiente de <b>${T.group.v}</b> es significativo. ¿Qué significa?`,
        options: shuffle([
          { text: `Que ${T.group.a} y ${T.group.b} difieren en ${Y.short} cuando ${X.short} = 0.`, correct: true, why: 'Con interacción, el coeficiente de la dummy es la diferencia entre grupos en el punto donde X vale 0. Por eso conviene centrar X.' },
          { text: `Que ${T.group.a} y ${T.group.b} difieren en ${Y.short} en promedio.`, why: 'Eso sería cierto en un modelo <b>sin</b> interacción. Aquí depende del valor de X.' },
          { text: `Que el efecto de ${X.short} es distinto entre los grupos.`, why: `Eso lo indica el coeficiente de la interacción (${X.v}:${T.group.v}), no el de la dummy.` },
          { text: `Que ${X.short} no tiene efecto en ${T.group.b}.`, why: 'El coeficiente de la dummy no dice nada sobre pendientes.' },
        ], 81),
      }));
    },
  });
})();
