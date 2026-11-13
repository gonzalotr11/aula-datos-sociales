(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, callout, depth, select } = App;
  const F = Stats.fmt, P = (x) => Stats.pctFmt(x);

  /** Datos y modelo logit estándar del tema: cat2 ~ x_logit + grupo */
  function fitLogit(T, n = 500) {
    const data = Themes.generate(T, n, Stats.hashStr(T.id + 'logit'));
    const j = T.logit.x;
    const y = data.map((r) => r.c2), x = data.map((r) => r.x[j]), g = data.map((r) => r.g);
    return { data, y, x, g, j, X: T.xs[j], M: Stats.logit(y, [x, g]) };
  }
  App.fitLogit = fitLogit;

  register({
    id: 'logit',
    subtitle: (T) => `Cuando la variable que queremos explicar es <b>sí/no</b> —por ejemplo, <b>${T.cat2.event}</b>— la regresión lineal no sirve bien. La regresión logística modela la <b>probabilidad</b> de que ocurra.`,
    render(el, T) {
      const { y, x, g, X, M } = fitLogit(T);
      const yes = T.cat2.yes, ev = T.cat2.event;
      const [b0, b1, b2] = M.beta;
      const L = Stats.ols(y, [x]);
      const xl = Math.min(...x), xh = Math.max(...x);

      // ---- 1. ¿Por qué no una recta? ----
      const c = chart({ x: [xl, xh], y: [-0.25, 1.25], h: 340, xLabel: `${X.name} (${X.unit})`, yLabel: `P(${ev})`, yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%' });
      c.plot.appendChild(s('rect', { class: 'impossible', x: c.X(xl), width: c.X(xh) - c.X(xl), y: c.Y(1.25), height: c.Y(1) - c.Y(1.25), tip: { tag: 'Zona imposible', title: 'Probabilidades mayores a 100%', body: 'Ninguna probabilidad puede superar 1. Si un modelo predice valores aquí, está mal especificado.' } }));
      c.plot.appendChild(s('rect', { class: 'impossible', x: c.X(xl), width: c.X(xh) - c.X(xl), y: c.Y(0), height: c.Y(-0.25) - c.Y(0), tip: { tag: 'Zona imposible', title: 'Probabilidades negativas', body: 'Tampoco existen probabilidades bajo 0.' } }));
      const jr = Stats.rng(5);
      x.forEach((v, i) => c.plot.appendChild(s('circle', { class: 'pt faint ' + (y[i] ? 'gb' : 'ga'), cx: c.X(v), cy: c.Y(y[i]) + (jr() - 0.5) * 18, r: 2.4 })));
      // proporciones por tramos
      const order = x.map((v, i) => i).sort((a, b) => x[a] - x[b]), nb = 10;
      for (let k = 0; k < nb; k++) {
        const idx = order.slice(Math.floor(k * order.length / nb), Math.floor((k + 1) * order.length / nb));
        const mxv = Stats.mean(idx.map((i) => x[i])), pv = Stats.mean(idx.map((i) => y[i]));
        c.plot.appendChild(s('circle', { class: 'bin-pt', cx: c.X(mxv), cy: c.Y(pv), r: 6, tip: { tag: 'Proporción observada', title: `${P(pv)} con ${ev}`, body: `Entre los ${idx.length} casos con ${X.short} cercano a ${F(mxv, 1)}, el ${P(pv)} cumple "${ev}". Estos puntos muestran la <b>forma real</b> de la relación.` } }));
      }
      c.plot.appendChild(s('line', { class: 'reg-simple', x1: c.X(xl), x2: c.X(xh), y1: c.Y(L.beta[0] + L.beta[1] * xl), y2: c.Y(L.beta[0] + L.beta[1] * xh),
        tip: { tag: 'Modelo de probabilidad lineal', title: 'Una recta (MCO) sobre una variable 0/1', body: `Sencilla de interpretar, pero puede predecir probabilidades bajo 0% o sobre 100% en los extremos (aquí entre ${P(L.beta[0] + L.beta[1] * Math.min(xl, xh))} y ${P(L.beta[0] + L.beta[1] * Math.max(xl, xh))}), y supone que el efecto es igual en todo el rango.` } }));
      const curve = []; for (let i = 0; i <= 160; i++) { const xv = xl + (xh - xl) * i / 160; curve.push([c.X(xv), c.Y(Stats.logistic(b0 + b1 * xv + b2 * 0.5))]); }
      c.plot.appendChild(s('path', { d: pathFrom(curve), class: 'logit-curve', tip: { tag: 'Regresión logística', title: 'Curva en forma de S', body: 'Siempre queda entre 0 y 1. Es más empinada en el centro (donde p ≈ 50%) y se aplana en los extremos: un mismo cambio en X mueve más la probabilidad cuando esta está cerca de 50%.' } }));
      el.appendChild(depth(1, card('¿Por qué no usar una recta?',
        lead(`Cada punto es una persona: arriba quienes cumplen "${ev}" (1), abajo quienes no (0). Los círculos grandes muestran la proporción real por tramos de ${X.short}. Compara la <span class="key-dash">recta</span> con la <span class="key-logit">curva logística</span>.`),
        c.svg, h('div', { class: 'legend' }, h('span', { class: 'lg gb' }, `${T.cat2.yes} (1)`), h('span', { class: 'lg ga' }, `${T.cat2.no} (0)`)))));

      // ---- 2. Probabilidad, odds, log-odds ----
      let p = 0.75;
      const convBox = h('div');
      function drawConv() {
        convBox.innerHTML = '';
        const odds = p / (1 - p), lo = Math.log(odds);
        convBox.appendChild(h('div', { class: 'conv-chain' },
          h('div', { class: 'conv', tip: { tag: 'Escala 1', title: `Probabilidad = ${P(p)}`, body: `De cada 100 ${T.pop.units}, ${F(p * 100, 0)} cumplen "${ev}". Va de 0 a 1.` } }, h('small', null, 'Probabilidad p'), h('b', null, F(p, 2))),
          h('span', { class: 'conv-arrow' }, '→ p/(1−p) →'),
          h('div', { class: 'conv', tip: { tag: 'Escala 2', title: `Odds = ${F(odds, 2)}`, body: `Por cada persona que <b>no</b> cumple, hay ${F(odds, 2)} que sí. ${odds > 1 ? `Es ${F(odds, 2)} veces más probable que ocurra a que no ocurra.` : odds < 1 ? 'Es menos probable que ocurra a que no.' : 'Igual de probable.'} Va de 0 a infinito. (En apuestas: "${F(odds, 1)} a 1").` } }, h('small', null, 'Odds (chance)'), h('b', null, F(odds, 2))),
          h('span', { class: 'conv-arrow' }, '→ log →'),
          h('div', { class: 'conv', tip: { tag: 'Escala 3', title: `Log-odds = ${F(lo, 2)}`, body: 'El logaritmo de los odds. Va de −∞ a +∞, igual que el lado derecho de una ecuación de regresión. Por eso la regresión logística modela esta escala: <b>logit(p) = β₀ + β₁X</b>. Log-odds = 0 equivale a p = 50%.' } }, h('small', null, 'Log-odds (logit)'), h('b', null, F(lo, 2)))));
        const k = chart({ x: [-5, 5], y: [0, 1], h: 200, xLabel: 'log-odds', yLabel: 'probabilidad', yTicks: [0, 0.5, 1], yFmt: (v) => F(v * 100, 0) + '%' });
        const pts = []; for (let i = 0; i <= 100; i++) { const z = -5 + i / 10; pts.push([k.X(z), k.Y(Stats.logistic(z))]); }
        k.plot.appendChild(s('path', { d: pathFrom(pts), class: 'logit-curve' }));
        k.plot.appendChild(s('line', { class: 'guide', x1: k.X(lo), x2: k.X(lo), y1: k.Y(0), y2: k.Y(p) }));
        k.plot.appendChild(s('circle', { class: 'ci-point', cx: k.X(Math.max(-5, Math.min(5, lo))), cy: k.Y(p), r: 7, tip: { tag: 'Función logística', title: `p = 1 / (1 + e<sup>−(${F(lo, 2)})</sup>) = ${F(p, 2)}`, body: 'La función logística convierte cualquier log-odds en una probabilidad entre 0 y 1.' } }));
        convBox.appendChild(k.svg);
      }
      drawConv();
      el.appendChild(depth(1, card('Tres formas de expresar lo mismo',
        lead('La regresión logística trabaja con <b>log-odds</b>. Mueve la probabilidad y mira cómo se traduce a odds y log-odds. Pasa el mouse por cada recuadro.'),
        h('div', { class: 'controls' }, slider({ label: 'Probabilidad p', min: 0.02, max: 0.98, step: 0.01, value: p, fmt: (v) => P(v), onInput: (v) => { p = v; drawConv(); } })),
        convBox)));

      // ---- 3. El modelo ----
      const sigTxt = (pv) => pv < 0.05 ? `significativo (p ${pv < 0.001 ? '< 0,001' : '= ' + F(pv, 3)})` : `no significativo (p = ${F(pv, 3)})`;
      const rows = [
        ['(Intercepto)', 0, `Log-odds de "${ev}" cuando ${X.short} = 0 y el grupo es ${T.group.a}. Rara vez se interpreta directamente.`],
        [X.v, 1, `Por cada unidad adicional de ${X.short}, los <b>odds</b> de ${ev} se multiplican por <b>${F(M.or[1], 3)}</b> (${M.or[1] >= 1 ? 'aumentan' : 'disminuyen'} un ${F(Math.abs(M.or[1] - 1) * 100, 1)}%), manteniendo constante ${T.group.name}.`],
        [T.group.v, 2, `Los odds de ${ev} entre ${T.group.b} son <b>${F(M.or[2], 2)} veces</b> los de ${T.group.a}, con igual ${X.short}. ${M.or[2] > 1 ? 'Más chances' : 'Menos chances'} en ${T.group.b}.`],
      ];
      const tbl = h('table', { class: 'ctab coef-table' },
        h('thead', null, h('tr', null,
          h('th', null, 'Variable'),
          h('th', { tip: { tag: 'Columna', title: 'Coeficiente β (log-odds)', body: 'Cambio en el <b>log-odds</b> por unidad de X. El signo indica la dirección: + aumenta la probabilidad, − la reduce. Su magnitud es difícil de interpretar directamente.' } }, 'β (log-odds)'),
          h('th', { tip: { tag: 'Columna', title: 'Razón de odds (odds ratio, OR) = e^β', body: 'Cuántas veces se multiplican los odds por cada unidad de X. OR = 1: sin efecto; OR > 1: aumenta; OR < 1: disminuye.' } }, 'OR = e^β'),
          h('th', { tip: { tag: 'Columna', title: 'Intervalo 95% del OR', body: 'Si no incluye el 1, el efecto es significativo al 5%.' } }, 'IC 95% (OR)'),
          h('th', { tip: { tag: 'Columna', title: 'Valor p (prueba z de Wald)', body: 'z = β / error estándar; se compara con la normal.' } }, 'p'))),
        h('tbody', null, rows.map(([name, j, body]) => h('tr', null,
          h('th', null, name),
          h('td', { class: 'num', tip: { tag: 'Coeficiente', title: `β = ${F(M.beta[j], 3)}`, body: `En la escala de log-odds. e.s. = ${F(M.se[j], 3)}, z = ${F(M.z[j], 2)}.` } }, F(M.beta[j], 3)),
          h('td', { class: 'num strong', tip: { tag: 'Razón de odds', title: `OR = e^${F(M.beta[j], 3)} = ${F(M.or[j], 3)}`, body } }, F(M.or[j], 3)),
          h('td', { class: 'num', tip: { tag: 'IC 95%', title: `${F(Math.exp(M.ci[j][0]), 3)} a ${F(Math.exp(M.ci[j][1]), 3)}`, body: j === 0 ? 'Para el intercepto se interpreta como odds base.' : (Math.exp(M.ci[j][0]) > 1 || Math.exp(M.ci[j][1]) < 1 ? 'No incluye el 1: efecto significativo.' : 'Incluye el 1: no podemos descartar ausencia de efecto.') } }, `${F(Math.exp(M.ci[j][0]), 2)} – ${F(Math.exp(M.ci[j][1]), 2)}`),
          h('td', { class: 'num', tip: { tag: 'Valor p', title: Stats.fmtP(M.pvals[j]), body: `El efecto es ${sigTxt(M.pvals[j])}.` } }, Stats.fmtP(M.pvals[j]))))));
      el.appendChild(depth(1, card('El modelo logístico',
        formula([
          { t: `log<span class="frac"><span>p</span><span>1 − p</span></span>`, title: 'Logit: log-odds de la probabilidad', body: `p = probabilidad de ${ev}. El lado izquierdo es la escala de log-odds (−∞ a +∞).` }, ' = ',
          { t: `<span class="coef">${F(b0, 2)}</span>`, title: 'Intercepto β₀', body: 'Log-odds cuando todos los predictores valen 0.' },
          b1 >= 0 ? ' + ' : ' − ', { t: `<span class="coef">${F(Math.abs(b1), 3)}</span>·<span class="var-x">${X.v}</span>`, title: `β₁ = ${F(b1, 3)} → OR = ${F(M.or[1], 3)}`, body: rows[1][2] },
          b2 >= 0 ? ' + ' : ' − ', { t: `<span class="coef">${F(Math.abs(b2), 3)}</span>·<span class="var-x">${T.group.v}</span>`, title: `β₂ = ${F(b2, 3)} → OR = ${F(M.or[2], 2)}`, body: rows[2][2] }], 'eq-big'),
        h('div', { class: 'table-wrap' }, tbl),
        callout('tip', '<b>Regla práctica:</b> mira primero el <b>signo</b> de β (¿aumenta o reduce la probabilidad?), luego el <b>OR</b> para la magnitud, y por último el valor p o el intervalo.'))));

      // ---- 4. Predicción ----
      let xv = Math.round(X.mean), gv = 0;
      const predBox = h('div');
      function drawPred() {
        predBox.innerHTML = '';
        const lo = b0 + b1 * xv + b2 * gv, odds = Math.exp(lo), pr = Stats.logistic(lo);
        const lo1 = lo + b1, pr1 = Stats.logistic(lo1);
        predBox.appendChild(h('div', { class: 'conv-chain' },
          h('div', { class: 'conv', tip: { tag: 'Paso 1', title: 'Log-odds predicho', body: `${F(b0, 2)} + ${F(b1, 3)}×${F(xv, 1)} + ${F(b2, 3)}×${gv} = <b>${F(lo, 3)}</b>` } }, h('small', null, 'log-odds'), h('b', null, F(lo, 2))),
          h('span', { class: 'conv-arrow' }, '→ e^ →'),
          h('div', { class: 'conv', tip: { tag: 'Paso 2', title: 'Odds predichos', body: `e^${F(lo, 3)} = <b>${F(odds, 3)}</b>` } }, h('small', null, 'odds'), h('b', null, F(odds, 2))),
          h('span', { class: 'conv-arrow' }, '→ odds/(1+odds) →'),
          h('div', { class: 'conv big', tip: { tag: 'Paso 3', title: `Probabilidad predicha = ${P(pr)}`, body: `Para ${T.pop.units} de ${T.group.name} "${gv ? T.group.b : T.group.a}" con ${X.short} = ${F(xv, 1)}, la probabilidad estimada de ${ev} es <b>${P(pr)}</b>.` } }, h('small', null, 'probabilidad'), h('b', null, P(pr)))));
        predBox.appendChild(callout('note', `Si ${X.short} sube 1 unidad (a ${F(xv + 1, 1)}), la probabilidad pasa de ${P(pr)} a <b>${P(pr1)}</b>: un cambio de <b>${F((pr1 - pr) * 100, 2)} puntos porcentuales</b>. Mueve el control: el OR es siempre ${F(M.or[1], 3)}, pero el cambio en probabilidad <b>depende del punto de partida</b>. Esto se profundiza en el <a href="#efectosmarg">módulo 4.2 de efectos marginales</a>.`));
      }
      drawPred();
      el.appendChild(depth(2, card('De coeficientes a probabilidades',
        lead('Los coeficientes están en log-odds, pero lo que solemos querer comunicar son probabilidades. Elige un perfil y sigue la cadena de transformaciones.'),
        h('div', { class: 'controls' },
          slider({ label: X.short, min: Math.floor(xl), max: Math.ceil(xh), step: X.dec ? 0.5 : 1, value: xv, fmt: (v) => F(v, 1), onInput: (v) => { xv = v; drawPred(); } }),
          h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, T.group.name), select([{ value: '0', label: T.group.a }, { value: '1', label: T.group.b }], '0', (v) => { gv = +v; drawPred(); }))),
        predBox)));

      // ---- 5. Detalle técnico ----
      el.appendChild(depth(3, card('¿Cómo se estima? Máxima verosimilitud',
        lead('A diferencia de MCO, no hay residuos que minimizar. Se buscan los β que hacen <b>más probables los datos observados</b> (máxima verosimilitud), mediante un algoritmo iterativo.'),
        h('div', { class: 'stats-row' },
          App.stat('Log-verosimilitud', F(M.ll, 1), { tag: 'Estimación', title: 'log L', body: 'Suma de log(p̂) para quienes tienen 1 y log(1 − p̂) para quienes tienen 0. Mientras más cerca de 0, mejor el ajuste.' }),
          App.stat('Devianza residual', F(M.deviance, 1), { tag: 'Ajuste', title: '−2 log L', body: 'Equivalente "logit" de la suma de residuos al cuadrado. Comparar con la devianza nula indica cuánto mejora el modelo.' }),
          App.stat('Devianza nula', F(M.nullDeviance, 1), { tag: 'Ajuste', title: 'Modelo sólo con intercepto', body: 'La devianza de un modelo que predice la misma probabilidad para todos.' }),
          App.stat('Pseudo-R² (McFadden)', F(M.pseudoR2, 3), { tag: 'Ajuste', title: '1 − log L / log L₀', body: 'No es un "porcentaje de varianza explicada" como el R² lineal. Valores entre 0,2 y 0,4 ya indican un ajuste muy bueno.' }),
          App.stat('AIC', F(M.aic, 1), { tag: 'Comparación de modelos', title: 'Criterio de información de Akaike', body: 'Devianza + 2 × número de parámetros. Sirve para comparar modelos: menor AIC = mejor equilibrio entre ajuste y simplicidad.' })))));

      const or = M.or[2];
      el.appendChild(exercise({
        question: `En el modelo, la razón de odds de <b>${T.group.v}</b> (${T.group.b} vs. ${T.group.a}) es <b>${F(or, 2)}</b>. ¿Qué significa?`,
        options: shuffle([
          { text: `Los odds de ${ev} en ${T.group.b} son ${F(or, 2)} veces los de ${T.group.a}, con igual ${X.short}.`, correct: true, why: 'El OR compara <b>odds</b>, no probabilidades, y es un efecto ajustado por los demás predictores.' },
          { text: `La probabilidad de ${ev} es ${F(or, 2)} veces mayor en ${T.group.b}.`, why: 'Error muy común: el OR multiplica <b>odds</b>, no probabilidades. Sólo se parecen cuando el evento es poco frecuente.' },
          { text: `La probabilidad de ${ev} en ${T.group.b} es ${F(or, 2)}%.`, why: 'El OR no es una probabilidad.' },
          { text: `${T.group.b} tiene ${F(Math.abs(b2), 2)} puntos porcentuales ${b2 > 0 ? 'más' : 'menos'} de probabilidad.`, why: 'Ese número es β en log-odds, no un cambio en puntos porcentuales.' },
        ], 51),
      }));
    },
  });
})();
