(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout, depth, button } = App;
  const F = Stats.fmt;

  register({
    id: 'regsimple',
    subtitle: (T) => tx(`La regresión simple encuentra la <b>recta que mejor resume</b> cómo cambia ${T.y.name} según ${T.xs[0].name}. "Mejor" tiene un significado preciso: la que comete los errores (residuos) más pequeños.`, `Simple regression finds the <b>line that best summarizes</b> how ${T.y.name} changes with ${T.xs[0].name}. "Best" has a precise meaning: the one that makes the smallest errors (residuals).`),
    render(el, T) {
      const Y = T.y, X = T.xs[0], fy = (v) => F(v, Math.max(1, Y.dec));
      const data = Themes.generate(T, 60, Stats.hashStr(T.id + 'rs'));
      const xs = data.map((r) => r.x[0]), ys = data.map((r) => r.y);
      const M = Stats.ols(ys, [xs]);
      const mx = Stats.mean(xs), my = Stats.mean(ys);
      const sse = (a, b) => Stats.sum(xs.map((x, i) => (ys[i] - a - b * x) ** 2));
      const sseOLS = M.rss, sst = M.tss;
      const slopeRange = Math.abs(M.beta[1]) * 3 + Y.sd / X.sd;
      let b1 = 0, b0 = my, showOLS = false;

      const box = h('div'), sseBox = h('div');
      const sB1 = slider({ label: tx('Tu pendiente (b₁)', 'Your slope (b₁)'), min: -slopeRange, max: slopeRange, step: 'any', value: b1, fmt: (v) => F(v, 2), onInput: (v) => { b1 = v; b0 = my - b1 * mx + shift; draw(); } });
      let shift = 0;
      const sShift = slider({ label: tx('Subir / bajar la recta', 'Move the line up / down'), min: -Y.sd, max: Y.sd, step: Y.sd / 100, value: 0, fmt: (v) => fy(v), onInput: (v) => { shift = v; b0 = my - b1 * mx + shift; draw(); } });
      const setInput = (lab, v) => { const inp = lab.querySelector('input'); inp.value = v; inp.dispatchEvent(new Event('input')); };

      function draw() {
        box.innerHTML = '';
        const xl = Math.min(...xs), xh = Math.max(...xs), yl = Math.min(...ys), yh = Math.max(...ys);
        const px = (xh - xl) * 0.05, py = (yh - yl) * 0.08;
        const c = chart({ x: [xl - px, xh + px], y: [yl - py, yh + py], h: 360, xLabel: `${X.name} (${X.unit})`, yLabel: `${Y.short} (${Y.unit})` });
        xs.forEach((x, i) => {
          const pred = b0 + b1 * x, e = ys[i] - pred;
          c.plot.appendChild(s('line', { class: 'resid-seg ' + (e >= 0 ? 'up' : 'down'), x1: c.X(x), x2: c.X(x), y1: c.Y(ys[i]), y2: c.Y(pred) }));
        });
        if (showOLS) c.plot.appendChild(s('line', { class: 'reg-simple', x1: c.X(xl - px), x2: c.X(xh + px), y1: c.Y(M.beta[0] + M.beta[1] * (xl - px)), y2: c.Y(M.beta[0] + M.beta[1] * (xh + px)),
          tip: { tag: tx('Recta de MCO', 'OLS line'), title: `Ŷ = ${F(M.beta[0], 2)} + ${F(M.beta[1], 3)}·X`, body: tx('La recta de mínimos cuadrados ordinarios: ninguna otra recta tiene una suma de residuos al cuadrado menor.', 'The ordinary least squares line: no other line has a smaller sum of squared residuals.') } }));
        c.plot.appendChild(s('line', { class: 'reg-line user', x1: c.X(xl - px), x2: c.X(xh + px), y1: c.Y(b0 + b1 * (xl - px)), y2: c.Y(b0 + b1 * (xh + px)),
          tip: { tag: tx('Tu recta', 'Your line'), title: `Ŷ = ${F(b0, 2)} + ${F(b1, 3)}·X`, body: tx('Ajusta la pendiente y la altura para que los residuos (líneas verticales) sean lo más cortos posible.', 'Adjust the slope and the height so that the residuals (vertical lines) are as short as possible.') } }));
        xs.forEach((x, i) => {
          const pred = b0 + b1 * x, e = ys[i] - pred;
          c.plot.appendChild(s('circle', { class: 'pt ga', cx: c.X(x), cy: c.Y(ys[i]), r: 4,
            tip: { tag: tx('Observación y residuo', 'Observation and residual'), title: `${X.short} = ${F(x, 1)} · ${Y.short} = ${fy(ys[i])}`, body: tx(`Tu recta predice <b>${fy(pred)}</b>. Residuo = observado − predicho = <b>${fy(e)}</b> (${e >= 0 ? 'el punto está sobre la recta' : 'el punto está bajo la recta'}). Al cuadrado: ${F(e * e, 1)}.`, `Your line predicts <b>${fy(pred)}</b>. Residual = observed − predicted = <b>${fy(e)}</b> (${e >= 0 ? 'the point is above the line' : 'the point is below the line'}). Squared: ${F(e * e, 1)}.`) } }));
        });
        box.appendChild(c.svg);
        // comparación de SSE
        sseBox.innerHTML = '';
        const mine = sse(b0, b1), maxV = Math.max(mine, sst) * 1.05;
        const bar = (label, v, cls, tipObj) => h('div', { class: 'sse-row', tip: tipObj }, h('span', { class: 'sse-label' }, label), h('span', { class: 'sse-track' }, h('span', { class: 'sse-fill ' + cls, style: { width: (100 * v / maxV) + '%' } })), h('span', { class: 'sse-val' }, F(v, 0)));
        sseBox.append(
          bar('Tu recta', mine, 'mine', { tag: tx('Suma de residuos al cuadrado (SRC)', 'Sum of squared residuals (SSR)'), title: `SRC = ${F(mine, 0)}`, body: tx(`Sumamos cada residuo al cuadrado. ${mine <= sseOLS * 1.01 ? '¡Llegaste al mínimo! Esa es la recta de MCO.' : `Todavía es ${F(mine / sseOLS, 2)} veces la de MCO. Sigue ajustando.`}`, `We add up each squared residual. ${mine <= sseOLS * 1.01 ? 'You reached the minimum! That is the OLS line.' : `It is still ${F(mine / sseOLS, 2)} times that of OLS. Keep adjusting.`}`) }),
          bar(tx('Mínimo posible (MCO)', 'Minimum possible (OLS)'), sseOLS, 'ols', { tag: tx('Mínimos cuadrados', 'Least squares'), title: tx(`SRC mínima = ${F(sseOLS, 0)}`, `Minimum SSR = ${F(sseOLS, 0)}`), body: tx('Ninguna recta puede bajar de este valor. Por eso el método se llama Mínimos Cuadrados Ordinarios.', 'No line can go below this value. That is why the method is called Ordinary Least Squares.') }),
          bar(tx('Sin predictor (sólo la media)', 'No predictor (just the mean)'), sst, 'tot', { tag: tx('Línea de base', 'Baseline'), title: `SCT = ${F(sst, 0)}`, body: tx(`Error si predijéramos siempre la media (${fy(my)}) para todos. Lo que la recta de MCO mejora respecto de esto es el R² = 1 − ${F(sseOLS, 0)}/${F(sst, 0)} = <b>${F(M.r2, 3)}</b>.`, `Error if we always predicted the mean (${fy(my)}) for everyone. What the OLS line improves on this is R² = 1 − ${F(sseOLS, 0)}/${F(sst, 0)} = <b>${F(M.r2, 3)}</b>.`) }));
      }
      draw();
      el.appendChild(depth(1, card(tx('Encuentra la mejor recta', 'Find the best line'),
        lead(tx(`Una muestra de ${data.length} ${T.pop.units}. Mueve <b>tu recta</b> y observa los <span class="key-resid">residuos</span>: la distancia vertical entre cada punto y la recta. El objetivo es que la suma de sus cuadrados sea mínima.`, `A sample of ${data.length} ${T.pop.units}. Move <b>your line</b> and watch the <span class="key-resid">residuals</span>: the vertical distance between each point and the line. The goal is to make the sum of their squares as small as possible.`)),
        h('div', { class: 'controls' }, sB1, sShift,
          h('div', { class: 'btn-row' },
            button(tx('Mostrar la recta de MCO', 'Show the OLS line'), (e) => { showOLS = !showOLS; e.target.textContent = showOLS ? tx('Ocultar la recta de MCO', 'Hide the OLS line') : tx('Mostrar la recta de MCO', 'Show the OLS line'); draw(); }, 'ghost'),
            button(tx('Ajustar mi recta por MCO', 'Fit my line by OLS'), () => { setInput(sB1, M.beta[1]); setInput(sShift, M.beta[0] - (my - M.beta[1] * mx)); }, 'primary'))),
        box, h('div', { class: 'f-caption' }, tx('Suma de residuos al cuadrado', 'Sum of squared residuals')), sseBox)));

      // ---- Interpretación ----
      const b0v = M.beta[0], b1v = M.beta[1];
      el.appendChild(depth(1, card(tx('Leer la recta', 'Reading the line'),
        formula([
          { t: `<span class="var-y">${Y.v}</span>`, title: tx('Ŷ: valor predicho', 'Ŷ: predicted value'), body: tx(`El valor promedio de ${Y.short} que el modelo espera para cierto valor de ${X.short}.`, `The average value of ${Y.short} the model expects for a given value of ${X.short}.`) }, ' = ',
          { t: `<span class="coef">${F(b0v, 2)}</span>`, title: tx(`Intercepto b₀ = ${F(b0v, 2)}`, `Intercept b₀ = ${F(b0v, 2)}`), body: tx(`${Y.short} predicho cuando ${X.short} = 0. ${X.min > 0 || Math.min(...xs) > X.sd ? `Cuidado: en los datos nadie tiene ${X.short} = 0, así que es una extrapolación.` : 'Sirve para ubicar la recta.'}`, `Predicted ${Y.short} when ${X.short} = 0. ${X.min > 0 || Math.min(...xs) > X.sd ? `Careful: nobody in the data has ${X.short} = 0, so it is an extrapolation.` : 'It helps position the line.'}`) },
          b1v >= 0 ? ' + ' : ' − ',
          { t: `<span class="coef">${F(Math.abs(b1v), 3)}</span>`, title: tx(`Pendiente b₁ = ${F(b1v, 3)}`, `Slope b₁ = ${F(b1v, 3)}`), body: tx(`Por cada unidad adicional de ${X.short} (${X.unit}), ${Y.short} ${b1v >= 0 ? 'aumenta' : 'disminuye'} en promedio <b>${fy(Math.abs(b1v))} ${Y.unit}</b>. Es el número más importante del modelo.`, `For each additional unit of ${X.short} (${X.unit}), ${Y.short} ${b1v >= 0 ? 'increases' : 'decreases'} on average by <b>${fy(Math.abs(b1v))} ${Y.unit}</b>. It is the most important number in the model.`) },
          ' · ',
          { t: `<span class="var-x">${X.v}</span>`, title: `X: ${X.name}`, body: tx('El predictor o variable independiente.', 'The predictor or independent variable.') }], 'eq-big'),
        h('div', { class: 'stats-row' },
          App.stat(tx('Pendiente b₁', 'Slope b₁'), F(b1v, 3), { tag: tx('Coeficiente', 'Coefficient'), title: tx('Cambio en Y por unidad de X', 'Change in Y per unit of X'), body: `t = ${F(M.tvals[1], 2)}, p = ${Stats.fmtP(M.pvals[1])}. ${M.pvals[1] < 0.05 ? tx('Significativa al 5%.', 'Significant at 5%.') : tx('No significativa al 5%.', 'Not significant at 5%.')}` }),
          App.stat('R²', F(M.r2, 3), { tag: tx('Ajuste', 'Fit'), title: tx('Proporción de variación explicada', 'Proportion of variation explained'), body: tx(`En regresión simple, R² = r². Aquí r = ${F(Math.sign(b1v) * Math.sqrt(M.r2), 3)}.`, `In simple regression, R² = r². Here r = ${F(Math.sign(b1v) * Math.sqrt(M.r2), 3)}.`) }),
          App.stat(tx('Error típico', 'Typical error'), fy(M.sigma), { tag: tx('Ajuste', 'Fit'), title: tx('Error estándar de la regresión', 'Standard error of the regression'), body: tx(`Las predicciones se equivocan típicamente en ±${fy(M.sigma)} ${Y.unit}.`, `Predictions are typically off by ±${fy(M.sigma)} ${Y.unit}.`) })),
        callout('tip', tx(`<b>Ejemplo:</b> para alguien con ${X.short} = ${F(X.mean + X.sd, 1)}, el modelo predice ${Y.short} = ${F(b0v, 2)} + ${F(b1v, 3)} × ${F(X.mean + X.sd, 1)} = <b>${fy(b0v + b1v * (X.mean + X.sd))} ${Y.unit}</b>.`, `<b>Example:</b> for someone with ${X.short} = ${F(X.mean + X.sd, 1)}, the model predicts ${Y.short} = ${F(b0v, 2)} + ${F(b1v, 3)} × ${F(X.mean + X.sd, 1)} = <b>${fy(b0v + b1v * (X.mean + X.sd))} ${Y.unit}</b>.`)))));

      el.appendChild(depth(2, card(tx('De dónde salen b₀ y b₁', 'Where b₀ and b₁ come from'),
        h('div', { class: 'formula-pair' },
          h('div', null, h('div', { class: 'f-caption' }, tx('Pendiente', 'Slope')), formula([
            { t: 'b<sub>1</sub>', title: tx('Pendiente de MCO', 'OLS slope'), body: tx('La fórmula que minimiza la suma de residuos al cuadrado.', 'The formula that minimizes the sum of squared residuals.') }, ' = ',
            { t: '<span class="frac"><span>Σ(x − x̄)(y − ȳ)</span><span>Σ(x − x̄)²</span></span>', title: tx('Covariación ÷ variación de X', 'Covariation ÷ variation of X'), body: tx('¡El mismo numerador que la correlación! Por eso b₁ y r siempre tienen el mismo signo.', 'The same numerator as the correlation! That is why b₁ and r always have the same sign.') }])),
          h('div', null, h('div', { class: 'f-caption' }, tx('Intercepto', 'Intercept')), formula([
            { t: 'b<sub>0</sub>', title: tx('Intercepto de MCO', 'OLS intercept'), body: tx('Se elige para que la recta pase por el punto (x̄, ȳ).', 'It is chosen so that the line passes through the point (x̄, ȳ).') }, ' = ',
            { t: 'ȳ − b<sub>1</sub> x̄', title: tx('La recta pasa por las medias', 'The line passes through the means'), body: tx(`La recta de MCO siempre pasa por (${F(mx, 1)}, ${fy(my)}).`, `The OLS line always passes through (${F(mx, 1)}, ${fy(my)}).`) }]))),
        h('div', { class: 'f-caption' }, tx('Conexión con la correlación', 'Connection with correlation')),
        formula([{ t: 'b<sub>1</sub>', title: tx('Pendiente', 'Slope'), body: tx('En unidades de Y por unidad de X.', 'In units of Y per unit of X.') }, ' = ', { t: 'r', title: tx('Correlación', 'Correlation'), body: tx('Sin unidades, entre −1 y 1.', 'No units, between −1 and 1.') }, ' · ', { t: '<span class="frac"><span>s<sub>y</sub></span><span>s<sub>x</sub></span></span>', title: tx('Cambio de escala', 'Change of scale'), body: tx('Convierte la correlación (sin unidades) a las unidades de las variables.', 'Converts the correlation (unitless) into the units of the variables.') }]))));

      const xq = Math.round(X.mean + X.sd);
      const correct = b0v + b1v * xq;
      el.appendChild(exercise({
        question: tx(`Con el modelo estimado, Ŷ = ${F(b0v, 2)} + ${F(b1v, 3)}·X, ¿qué ${Y.short} se predice para alguien con <b>${X.short} = ${xq}</b>?`, `With the estimated model, Ŷ = ${F(b0v, 2)} + ${F(b1v, 3)}·X, what ${Y.short} is predicted for someone with <b>${X.short} = ${xq}</b>?`),
        options: shuffle([
          { text: `${fy(correct)} ${Y.unit}`, correct: true, why: `${F(b0v, 2)} + ${F(b1v, 3)} × ${xq} = ${fy(correct)}.` },
          { text: `${fy(b0v + b1v)} ${Y.unit}`, why: tx('Eso es la predicción para X = 1: hay que multiplicar la pendiente por el valor de X.', 'That is the prediction for X = 1: you need to multiply the slope by the value of X.') },
          { text: `${fy(b1v * xq)} ${Y.unit}`, why: tx('Falta sumar el intercepto.', 'You still need to add the intercept.') },
          { text: `${fy(b0v)} ${Y.unit}`, why: tx('Esa es la predicción para X = 0 (el intercepto).', 'That is the prediction for X = 0 (the intercept).') },
        ], 41),
      }));
    },
  });
})();
