(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout, select } = App;
  const F = Stats.fmt;

  /** Ajusta el modelo estándar del tema: y ~ x1 + x2 + x3 + grupo */
  function fitTheme(T, n = 300, seed) {
    const data = Themes.generate(T, n, seed ?? Stats.hashStr(T.id + 'reg'));
    const y = data.map((r) => r.y);
    const X = [0, 1, 2].map((j) => data.map((r) => r.x[j])).concat([data.map((r) => r.g)]);
    return { data, y, X, M: Stats.ols(y, X) };
  }
  App.fitTheme = fitTheme;

  register({
    id: 'regresion', num: 6, group: 'learn', title: tx('Regresión lineal múltiple', 'Multiple linear regression'),
    subtitle: (T) => tx(`La regresión estima cómo cambia <b>${T.y.name}</b> cuando cambia un predictor, <b>manteniendo constantes</b> los demás. Es la herramienta central para "controlar" por otras variables.`, `Regression estimates how <b>${T.y.name}</b> changes when a predictor changes, <b>holding the others constant</b>. It is the central tool for "controlling" for other variables.`),
    render(el, T) {
      const Y = T.y, fy = (v) => F(v, Math.max(1, Y.dec));
      const { data, y, X, M } = fitTheme(T);
      const b = M.beta, names = T.xs.map((x) => x.short).concat([T.group.b]);
      const xMeans = X.map((col) => Stats.mean(col));
      const sig = (p) => p < 0.05 ? tx('es estadísticamente significativo (p ', 'is statistically significant (p ') + (p < 0.001 ? tx('< 0,001', '< 0.001') : '= ' + F(p, 3)) + ')' : tx('no es estadísticamente significativo (p = ', 'is not statistically significant (p = ') + F(p, 3) + ')';
      const coefTip = (j) => {
        if (j === 4) return { tag: tx('Coeficiente de variable dicotómica', 'Dummy variable coefficient'), title: `β₄ = ${F(b[4], 2)}`, body: tx(`${T.group.v} vale 1 para ${T.group.b} y 0 para ${T.group.a}. El coeficiente indica que, <b>con iguales valores en los demás predictores</b>, ${T.pop.units} ${T.group.b} tienen en promedio <b>${fy(Math.abs(b[4]))} ${Y.unit} ${b[4] >= 0 ? 'más' : 'menos'}</b> de ${Y.short} que ${T.group.a}. Este efecto ${sig(M.pvals[4])}.`, `${T.group.v} equals 1 for ${T.group.b} and 0 for ${T.group.a}. The coefficient indicates that, <b>with equal values on the other predictors</b>, ${T.group.b} have on average <b>${fy(Math.abs(b[4]))} ${Y.unit} ${b[4] >= 0 ? 'more' : 'less'}</b> ${Y.short} than ${T.group.a}. This effect ${sig(M.pvals[4])}.`) };
        const x = T.xs[j - 1];
        return { tag: tx('Coeficiente de regresión (pendiente)', 'Regression coefficient (slope)'), title: `β${'₁₂₃'[j - 1]} = ${F(b[j], 2)}`, body: tx(`Por cada <b>unidad adicional</b> de ${x.short} (medida en ${x.unit}), ${Y.short} ${b[j] >= 0 ? 'aumenta' : 'disminuye'} en promedio <b>${fy(Math.abs(b[j]))} ${Y.unit}</b>, <i>manteniendo constantes</i> las demás variables del modelo. Este efecto ${sig(M.pvals[j])}.`, `For each <b>additional unit</b> of ${x.short} (measured in ${x.unit}), ${Y.short} ${b[j] >= 0 ? 'increases' : 'decreases'} on average by <b>${fy(Math.abs(b[j]))} ${Y.unit}</b>, <i>holding constant</i> the other variables in the model. This effect ${sig(M.pvals[j])}.`) };
      };

      // ---- 1. Ecuación ----
      const sub = '₀₁₂₃₄';
      const eqParts = [
        { t: `<span class="var-y">${Y.v}</span>`, title: tx(`Variable dependiente: ${Y.name}`, `Dependent variable: ${Y.name}`), body: tx(`Lo que queremos explicar. Se mide en ${Y.unit}. También se le llama variable respuesta o resultado.`, `What we want to explain. It is measured in ${Y.unit}. Also called the response or outcome variable.`), tag: tx('Ecuación', 'Equation') },
        ' = ',
        { t: `<span class="coef">${F(b[0], 2)}</span>`, title: tx(`Intercepto β₀ = ${F(b[0], 2)}`, `Intercept β₀ = ${F(b[0], 2)}`), body: tx(`El valor predicho de ${Y.short} cuando <b>todos</b> los predictores valen 0 (y el grupo es ${T.group.a}). A menudo no tiene interpretación sustantiva (p. ej., si nadie tiene 0 en algún predictor), pero es necesario para ubicar la recta.`, `The predicted value of ${Y.short} when <b>all</b> predictors equal 0 (and the group is ${T.group.a}). It often has no substantive interpretation (e.g., if nobody has 0 on some predictor), but it is needed to position the line.`), tag: tx('Ecuación', 'Equation') },
      ];
      [1, 2, 3, 4].forEach((j) => {
        eqParts.push(b[j] >= 0 ? ' + ' : ' − ');
        const t = coefTip(j);
        eqParts.push({ t: `<span class="coef">${F(Math.abs(b[j]), 2)}</span>`, title: t.title, body: t.body, tag: tx('Ecuación', 'Equation') });
        eqParts.push('·');
        const v = j === 4 ? T.group.v : T.xs[j - 1].v;
        eqParts.push({ t: `<span class="var-x">${v}</span>`, title: j === 4 ? tx(`Variable dicotómica (dummy): ${T.group.name}`, `Dummy variable: ${T.group.name}`) : tx(`Predictor X${sub[j]}: ${T.xs[j - 1].name}`, `Predictor X${sub[j]}: ${T.xs[j - 1].name}`), body: j === 4 ? tx(`Vale 1 si la persona pertenece a ${T.group.b} y 0 si pertenece a ${T.group.a} (categoría de referencia).`, `Equals 1 if the person belongs to ${T.group.b} and 0 if they belong to ${T.group.a} (reference category).`) : tx(`Variable independiente medida en ${T.xs[j - 1].unit}. Media en la muestra: ${F(xMeans[j - 1], 1)}.`, `Independent variable measured in ${T.xs[j - 1].unit}. Sample mean: ${F(xMeans[j - 1], 1)}.`), tag: tx('Ecuación', 'Equation') });
      });
      eqParts.push(' + ');
      eqParts.push({ t: '<span class="err">ε</span>', title: tx('Término de error (residuo)', 'Error term (residual)'), body: tx(`Todo lo que influye en ${Y.short} y no está en el modelo, más el azar. La desviación estándar de los residuos es ${fy(M.sigma)} ${Y.unit}.`, `Everything that influences ${Y.short} and is not in the model, plus chance. The standard deviation of the residuals is ${fy(M.sigma)} ${Y.unit}.`), tag: tx('Ecuación', 'Equation') });

      el.appendChild(App.dcard(1, tx('El modelo estimado', 'The estimated model'),
        lead(tx(`Ajustamos el modelo con una muestra simulada de <b>${M.n} ${T.pop.units}</b>. Pasa el mouse sobre cada número y cada variable de la ecuación.`, `We fit the model with a simulated sample of <b>${M.n} ${T.pop.units}</b>. Hover over each number and each variable in the equation.`)),
        formula(eqParts, 'eq-big'),
        h('div', { class: 'f-caption' }, tx('Forma general', 'General form')),
        formula([
          { t: 'Ŷ', title: tx('Valor predicho', 'Predicted value'), body: tx('El sombrero (^) indica que es una estimación: el valor que el modelo predice para una persona con ciertos valores de los X.', 'The hat (^) indicates it is an estimate: the value the model predicts for a person with certain values of the X.') }, ' = ',
          { t: 'β<sub>0</sub>', title: tx('Intercepto', 'Intercept'), body: tx('Valor de Ŷ cuando todos los X son 0.', 'Value of Ŷ when all X are 0.') }, ' + ',
          { t: 'β<sub>1</sub>X<sub>1</sub> + β<sub>2</sub>X<sub>2</sub> + … + β<sub>k</sub>X<sub>k</sub>', title: tx('Efectos parciales', 'Partial effects'), body: tx('Cada β es el cambio esperado en Y por un aumento de una unidad en su X, <b>manteniendo constantes los demás X</b> (ceteris paribus).', 'Each β is the expected change in Y for a one-unit increase in its X, <b>holding the other X constant</b> (ceteris paribus).') }]),
        h('div', { class: 'stats-row' },
          App.stat('R²', F(M.r2, 3), { tag: tx('Ajuste', 'Fit'), title: `R² = ${F(M.r2, 3)}`, body: tx(`El modelo explica el <b>${F(M.r2 * 100, 1)}%</b> de la variación de ${Y.short} entre ${T.pop.units}. El resto se debe a factores no incluidos. En ciencias sociales, R² entre 0,1 y 0,4 son comunes.`, `The model explains <b>${F(M.r2 * 100, 1)}%</b> of the variation in ${Y.short} among ${T.pop.units}. The rest is due to factors not included. In the social sciences, R² between 0.1 and 0.4 is common.`) }),
          App.stat(tx('Error estándar residual', 'Residual standard error'), fy(M.sigma), { tag: tx('Ajuste', 'Fit'), title: tx('Desviación típica de los residuos', 'Standard deviation of the residuals'), body: tx(`En promedio, las predicciones se equivocan en unos ${fy(M.sigma)} ${Y.unit}.`, `On average, predictions are off by about ${fy(M.sigma)} ${Y.unit}.`) }),
          App.stat('n', M.n, { tag: tx('Muestra', 'Sample'), title: tx('Número de observaciones', 'Number of observations'), body: tx(`Cantidad de ${T.pop.units} usados para estimar el modelo.`, `Number of ${T.pop.units} used to estimate the model.`) })),
        h('p', { class: 'muted' }, tx('Para ver la tabla completa con errores estándar, valores t y p, abre el ', 'To see the full table with standard errors, t values and p-values, open the '), h('a', { href: '#outputs' }, tx('Lector de outputs', 'Output reader')), '.')));

      // ---- 2. Gráfico parcial ----
      let j = 0, fixed = xMeans.slice(0, 3), gVal = 0;
      const plotBox = h('div'), ctrlBox = h('div', { class: 'controls' });
      function drawCtrls() {
        ctrlBox.innerHTML = '';
        ctrlBox.appendChild(h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, tx('Eje X', 'X axis')),
          select(T.xs.map((x, i) => ({ value: String(i), label: x.name })), String(j), (v) => { j = +v; drawCtrls(); drawPlot(); })));
        T.xs.forEach((x, i) => {
          if (i === j) return;
          const col = X[i];
          ctrlBox.appendChild(slider({ label: tx(`Fijar ${x.short} en`, `Fix ${x.short} at`), min: Stats.quantile(col, 0.02), max: Stats.quantile(col, 0.98), step: x.sd / 20, value: fixed[i], fmt: (v) => F(v, 1), onInput: (v) => { fixed[i] = v; drawPlot(); } }));
        });
        ctrlBox.appendChild(h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, tx('Grupo', 'Group')),
          select([{ value: '0', label: T.group.a }, { value: '1', label: T.group.b }], String(gVal), (v) => { gVal = +v; drawPlot(); })));
      }
      function drawPlot() {
        plotBox.innerHTML = '';
        const xc = X[j], xv = T.xs[j];
        const xlo = Math.min(...xc), xhi = Math.max(...xc), ylo = Math.min(...y), yhi = Math.max(...y);
        const padX = (xhi - xlo) * 0.04, padY = (yhi - ylo) * 0.05;
        const c = chart({ x: [xlo - padX, xhi + padX], y: [ylo - padY, yhi + padY], h: 360, xLabel: `${xv.name}`, yLabel: `${Y.short} (${Y.unit})` });
        const resLine = s('line', { class: 'resid-line', x1: 0, x2: 0, y1: 0, y2: 0, style: { display: 'none' } });
        data.forEach((r, i) => {
          const pt = s('circle', { class: 'pt ' + (r.g ? 'gb' : 'ga') + ' faint', cx: c.X(xc[i]), cy: c.Y(y[i]), r: 3,
            tip: { tag: tx('Observación', 'Observation'), title: `${T.pop.unit} #${i + 1}`, body: () => tx(`${xv.short}: <b>${F(xc[i], 1)}</b> · grupo: ${r.g ? T.group.b : T.group.a}<br>${Y.short} observado: <b>${fy(y[i])}</b><br>${Y.short} predicho por el modelo (con sus propios valores): <b>${fy(M.fitted[i])}</b><br>Residuo = observado − predicho = <b>${fy(M.resid[i])}</b>. ${M.resid[i] > 0 ? 'El modelo lo subestima.' : 'El modelo lo sobreestima.'}`, `${xv.short}: <b>${F(xc[i], 1)}</b> · group: ${r.g ? T.group.b : T.group.a}<br>Observed ${Y.short}: <b>${fy(y[i])}</b><br>${Y.short} predicted by the model (with its own values): <b>${fy(M.fitted[i])}</b><br>Residual = observed − predicted = <b>${fy(M.resid[i])}</b>. ${M.resid[i] > 0 ? 'The model underestimates it.' : 'The model overestimates it.'}`) } });
          pt.addEventListener('mouseenter', () => { resLine.setAttribute('x1', c.X(xc[i])); resLine.setAttribute('x2', c.X(xc[i])); resLine.setAttribute('y1', c.Y(y[i])); resLine.setAttribute('y2', c.Y(M.fitted[i])); resLine.style.display = ''; });
          pt.addEventListener('mouseleave', () => { resLine.style.display = 'none'; });
          c.plot.appendChild(pt);
        });
        // recta simple (bivariada)
        const S = Stats.ols(y, [xc]);
        const x0 = xlo, x1 = xhi;
        c.plot.appendChild(s('line', { class: 'reg-simple', x1: c.X(x0), x2: c.X(x1), y1: c.Y(S.beta[0] + S.beta[1] * x0), y2: c.Y(S.beta[0] + S.beta[1] * x1),
          tip: { tag: tx('Regresión simple', 'Simple regression'), title: tx(`Pendiente bivariada = ${F(S.beta[1], 2)}`, `Bivariate slope = ${F(S.beta[1], 2)}`), body: tx(`Recta que ignora las demás variables. Compárala con la pendiente <b>parcial</b> del modelo múltiple (${F(b[j + 1], 2)}). Si difieren, parte de la relación bruta se debía a variables que ahora estamos controlando (<i>confusión</i>).`, `Line that ignores the other variables. Compare it with the <b>partial</b> slope of the multiple model (${F(b[j + 1], 2)}). If they differ, part of the raw relationship was due to variables we are now controlling for (<i>confounding</i>).`) } }));
        // recta parcial del modelo múltiple
        let base = b[0] + b[4] * gVal; T.xs.forEach((_, i) => { if (i !== j) base += b[i + 1] * fixed[i]; });
        c.plot.appendChild(s('line', { class: 'reg-line', x1: c.X(x0), x2: c.X(x1), y1: c.Y(base + b[j + 1] * x0), y2: c.Y(base + b[j + 1] * x1),
          tip: { tag: tx('Regresión múltiple', 'Multiple regression'), title: tx(`Pendiente parcial β = ${F(b[j + 1], 2)}`, `Partial slope β = ${F(b[j + 1], 2)}`), body: tx(`Predicción del modelo para ${T.pop.units} del grupo <b>${gVal ? T.group.b : T.group.a}</b>, con ${T.xs.filter((_, i) => i !== j).map((x, k) => `${x.short} = ${F(fixed[T.xs.indexOf(x)], 1)}`).join(' y ')}. Al mover esos controles, la recta se <b>desplaza en paralelo</b>: la pendiente no cambia. Eso es lo que significa "manteniendo constante".`, `Model prediction for ${T.pop.units} in group <b>${gVal ? T.group.b : T.group.a}</b>, with ${T.xs.filter((_, i) => i !== j).map((x, k) => `${x.short} = ${F(fixed[T.xs.indexOf(x)], 1)}`).join(' and ')}. When you move those controls, the line <b>shifts in parallel</b>: the slope does not change. That is what "holding constant" means.`) } }));
        c.plot.appendChild(resLine);
        plotBox.appendChild(c.svg);
      }
      drawCtrls(); drawPlot();
      el.appendChild(App.dcard(1, tx('Ver el efecto de un predictor "controlando" por los demás', 'See the effect of a predictor "controlling" for the others'),
        lead(tx(`La <span class="key-solid">línea sólida</span> es la predicción del modelo múltiple; la <span class="key-dash">línea punteada</span>, la regresión simple sin controles. Mueve los valores fijos de los otros predictores: la recta sube o baja, pero su pendiente se mantiene. Pasa el mouse sobre los puntos para ver su residuo.`, `The <span class="key-solid">solid line</span> is the prediction of the multiple model; the <span class="key-dash">dotted line</span>, the simple regression without controls. Move the fixed values of the other predictors: the line goes up or down, but its slope stays the same. Hover over the dots to see their residual.`)),
        ctrlBox, plotBox,
        h('div', { class: 'legend' }, h('span', { class: 'lg ga' }, T.group.a), h('span', { class: 'lg gb' }, T.group.b))));

      // ---- 3. Calculadora de predicción ----
      const vals = xMeans.slice(0, 3).map((v) => Math.round(v * 10) / 10); let gv = 0;
      const predBox = h('div');
      function drawPred() {
        predBox.innerHTML = '';
        const parts = [{ label: tx('Intercepto (β₀)', 'Intercept (β₀)'), v: b[0], tip: { tag: tx('Componente', 'Component'), title: `β₀ = ${F(b[0], 2)}`, body: tx('Punto de partida de la predicción, antes de sumar el aporte de cada variable.', 'Starting point of the prediction, before adding the contribution of each variable.') } }]
          .concat(T.xs.map((x, i) => ({ label: `${x.short} = ${F(vals[i], 1)}`, v: b[i + 1] * vals[i], tip: { tag: tx('Aporte', 'Contribution'), title: `β × X = ${F(b[i + 1], 2)} × ${F(vals[i], 1)} = ${F(b[i + 1] * vals[i], 2)}`, body: tx(`Lo que ${x.short} suma (o resta) a la predicción de ${Y.short}.`, `What ${x.short} adds to (or subtracts from) the prediction of ${Y.short}.`) } })))
          .concat([{ label: `${T.group.name}: ${gv ? T.group.b : T.group.a}`, v: b[4] * gv, tip: { tag: tx('Aporte', 'Contribution'), title: `β₄ × ${gv} = ${F(b[4] * gv, 2)}`, body: gv ? tx(`Como pertenece a ${T.group.b}, se suma el coeficiente de la dummy.`, `Since they belong to ${T.group.b}, the dummy coefficient is added.`) : tx(`${T.group.a} es la categoría de referencia: su aporte es 0.`, `${T.group.a} is the reference category: its contribution is 0.`) } }]);
        const yhat = Stats.sum(parts.map((p) => p.v));
        let acc = 0; const steps = parts.map((p) => { const st = { ...p, from: acc, to: acc + p.v }; acc += p.v; return st; });
        const lo = Math.min(0, ...steps.map((p) => Math.min(p.from, p.to))), hi = Math.max(...steps.map((p) => Math.max(p.from, p.to)));
        const c = chart({ x: [lo, hi + (hi - lo) * 0.05], y: [0, 1], h: 60 + steps.length * 36, m: { t: 10, r: 20, b: 36, l: 200 }, yTicks: [], xLabel: `${Y.short} (${Y.unit})` });
        steps.forEach((p, i) => {
          const yy = 14 + i * 36;
          c.plot.appendChild(s('text', { x: 192, y: yy + 16, 'text-anchor': 'end', class: 'bar-label' }, p.label));
          c.plot.appendChild(s('rect', { class: 'bar ' + (p.v >= 0 ? 'pos' : 'neg'), x: c.X(Math.min(p.from, p.to)), width: Math.max(1.5, Math.abs(c.X(p.to) - c.X(p.from))), y: yy, height: 24, tip: p.tip }));
        });
        predBox.appendChild(c.svg);
        predBox.appendChild(h('div', { class: 'pred-result', tip: { tag: tx('Predicción', 'Prediction'), title: `Ŷ = ${fy(yhat)} ${Y.unit}`, body: tx(`La suma de todos los aportes. Es el valor <b>promedio esperado</b> de ${Y.short} para ${T.pop.units} con estas características; cada persona real se desviará de él (residuo).`, `The sum of all contributions. It is the <b>expected average</b> value of ${Y.short} for ${T.pop.units} with these characteristics; each real person will deviate from it (residual).`) } },
          tx('Predicción: ', 'Prediction: '), h('b', null, `${fy(yhat)} ${Y.unit}`)));
      }
      el.appendChild(App.dcard(2, tx('Calculadora de predicción', 'Prediction calculator'),
        lead(tx('Elige valores para cada predictor y mira cómo se construye la predicción, sumando el aporte de cada término de la ecuación.', 'Choose values for each predictor and see how the prediction is built, adding the contribution of each term in the equation.')),
        h('div', { class: 'controls' },
          T.xs.map((x, i) => slider({ label: x.short, min: Math.max(x.min ?? 0, x.mean - 2.5 * x.sd), max: x.mean + 2.5 * x.sd, step: x.sd / 20, value: vals[i], fmt: (v) => F(v, 1), onInput: (v) => { vals[i] = v; drawPred(); } })),
          h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, T.group.name), select([{ value: '0', label: T.group.a }, { value: '1', label: T.group.b }], '0', (v) => { gv = +v; drawPred(); }))),
        predBox));
      drawPred();

      // ---- Ejercicio ----
      const x0 = T.xs[0];
      el.appendChild(exercise({
        question: tx(`En el modelo, el coeficiente de <b>${x0.v}</b> (${x0.name}) es <b>${F(b[1], 2)}</b>. ¿Cuál es la interpretación correcta?`, `In the model, the coefficient of <b>${x0.v}</b> (${x0.name}) is <b>${F(b[1], 2)}</b>. What is the correct interpretation?`),
        options: shuffle([
          { text: tx(`Por cada unidad adicional de ${x0.short}, ${Y.short} ${b[1] >= 0 ? 'aumenta' : 'disminuye'} en promedio ${F(Math.abs(b[1]), 2)} ${Y.unit}, manteniendo constantes las demás variables.`, `For each additional unit of ${x0.short}, ${Y.short} ${b[1] >= 0 ? 'increases' : 'decreases'} on average by ${F(Math.abs(b[1]), 2)} ${Y.unit}, holding the other variables constant.`), correct: true, why: tx('Exacto: es un efecto <b>parcial</b>, promedio y condicionado a los demás predictores.', 'Exactly: it is a <b>partial</b> effect, averaged and conditional on the other predictors.') },
          { text: tx(`Cada persona con una unidad más de ${x0.short} tiene exactamente ${F(Math.abs(b[1]), 2)} ${Y.unit} ${b[1] >= 0 ? 'más' : 'menos'} de ${Y.short}.`, `Each person with one more unit of ${x0.short} has exactly ${F(Math.abs(b[1]), 2)} ${Y.unit} ${b[1] >= 0 ? 'more' : 'less'} ${Y.short}.`), why: tx('Es un efecto <b>promedio</b>, no exacto para cada persona: existen los residuos.', 'It is an <b>average</b> effect, not exact for each person: there are residuals.') },
          { text: tx(`${x0.short} explica el ${F(Math.abs(b[1]), 0)}% de la variación de ${Y.short}.`, `${x0.short} explains ${F(Math.abs(b[1]), 0)}% of the variation in ${Y.short}.`), why: tx('El porcentaje de variación explicada lo da el R² del modelo completo, no un coeficiente.', 'The percentage of variation explained is given by the R² of the full model, not by a coefficient.') },
          { text: tx(`Si ${x0.short} aumenta en una unidad, ${Y.short} cambia en ${F(Math.abs(b[1]), 2)}, sin importar las demás variables.`, `If ${x0.short} increases by one unit, ${Y.short} changes by ${F(Math.abs(b[1]), 2)}, regardless of the other variables.`), why: tx('Falta la cláusula clave: "manteniendo constantes las demás variables". Sin controles, el efecto podría ser distinto (compara con la regresión simple).', 'The key clause is missing: "holding the other variables constant". Without controls, the effect could be different (compare with the simple regression).') },
        ], 13),
      }));
    },
  });
})();
