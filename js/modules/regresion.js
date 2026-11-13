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
    id: 'regresion', num: 6, group: 'learn', title: 'Regresión lineal múltiple',
    subtitle: (T) => `La regresión estima cómo cambia <b>${T.y.name}</b> cuando cambia un predictor, <b>manteniendo constantes</b> los demás. Es la herramienta central para "controlar" por otras variables.`,
    render(el, T) {
      const Y = T.y, fy = (v) => F(v, Math.max(1, Y.dec));
      const { data, y, X, M } = fitTheme(T);
      const b = M.beta, names = T.xs.map((x) => x.short).concat([T.group.b]);
      const xMeans = X.map((col) => Stats.mean(col));
      const sig = (p) => p < 0.05 ? 'es estadísticamente significativo (p ' + (p < 0.001 ? '< 0,001' : '= ' + F(p, 3)) + ')' : 'no es estadísticamente significativo (p = ' + F(p, 3) + ')';
      const coefTip = (j) => {
        if (j === 4) return { tag: 'Coeficiente de variable dicotómica', title: `β₄ = ${F(b[4], 2)}`, body: `${T.group.v} vale 1 para ${T.group.b} y 0 para ${T.group.a}. El coeficiente indica que, <b>con iguales valores en los demás predictores</b>, ${T.pop.units} ${T.group.b} tienen en promedio <b>${fy(Math.abs(b[4]))} ${Y.unit} ${b[4] >= 0 ? 'más' : 'menos'}</b> de ${Y.short} que ${T.group.a}. Este efecto ${sig(M.pvals[4])}.` };
        const x = T.xs[j - 1];
        return { tag: 'Coeficiente de regresión (pendiente)', title: `β${'₁₂₃'[j - 1]} = ${F(b[j], 2)}`, body: `Por cada <b>unidad adicional</b> de ${x.short} (medida en ${x.unit}), ${Y.short} ${b[j] >= 0 ? 'aumenta' : 'disminuye'} en promedio <b>${fy(Math.abs(b[j]))} ${Y.unit}</b>, <i>manteniendo constantes</i> las demás variables del modelo. Este efecto ${sig(M.pvals[j])}.` };
      };

      // ---- 1. Ecuación ----
      const sub = '₀₁₂₃₄';
      const eqParts = [
        { t: `<span class="var-y">${Y.v}</span>`, title: `Variable dependiente: ${Y.name}`, body: `Lo que queremos explicar. Se mide en ${Y.unit}. También se le llama variable respuesta o resultado.`, tag: 'Ecuación' },
        ' = ',
        { t: `<span class="coef">${F(b[0], 2)}</span>`, title: `Intercepto β₀ = ${F(b[0], 2)}`, body: `El valor predicho de ${Y.short} cuando <b>todos</b> los predictores valen 0 (y el grupo es ${T.group.a}). A menudo no tiene interpretación sustantiva (p. ej., si nadie tiene 0 en algún predictor), pero es necesario para ubicar la recta.`, tag: 'Ecuación' },
      ];
      [1, 2, 3, 4].forEach((j) => {
        eqParts.push(b[j] >= 0 ? ' + ' : ' − ');
        const t = coefTip(j);
        eqParts.push({ t: `<span class="coef">${F(Math.abs(b[j]), 2)}</span>`, title: t.title, body: t.body, tag: 'Ecuación' });
        eqParts.push('·');
        const v = j === 4 ? T.group.v : T.xs[j - 1].v;
        eqParts.push({ t: `<span class="var-x">${v}</span>`, title: j === 4 ? `Variable dicotómica (dummy): ${T.group.name}` : `Predictor X${sub[j]}: ${T.xs[j - 1].name}`, body: j === 4 ? `Vale 1 si la persona pertenece a ${T.group.b} y 0 si pertenece a ${T.group.a} (categoría de referencia).` : `Variable independiente medida en ${T.xs[j - 1].unit}. Media en la muestra: ${F(xMeans[j - 1], 1)}.`, tag: 'Ecuación' });
      });
      eqParts.push(' + ');
      eqParts.push({ t: '<span class="err">ε</span>', title: 'Término de error (residuo)', body: `Todo lo que influye en ${Y.short} y no está en el modelo, más el azar. La desviación estándar de los residuos es ${fy(M.sigma)} ${Y.unit}.`, tag: 'Ecuación' });

      el.appendChild(App.dcard(1, 'El modelo estimado',
        lead(`Ajustamos el modelo con una muestra simulada de <b>${M.n} ${T.pop.units}</b>. Pasa el mouse sobre cada número y cada variable de la ecuación.`),
        formula(eqParts, 'eq-big'),
        h('div', { class: 'f-caption' }, 'Forma general'),
        formula([
          { t: 'Ŷ', title: 'Valor predicho', body: 'El sombrero (^) indica que es una estimación: el valor que el modelo predice para una persona con ciertos valores de los X.' }, ' = ',
          { t: 'β<sub>0</sub>', title: 'Intercepto', body: 'Valor de Ŷ cuando todos los X son 0.' }, ' + ',
          { t: 'β<sub>1</sub>X<sub>1</sub> + β<sub>2</sub>X<sub>2</sub> + … + β<sub>k</sub>X<sub>k</sub>', title: 'Efectos parciales', body: 'Cada β es el cambio esperado en Y por un aumento de una unidad en su X, <b>manteniendo constantes los demás X</b> (ceteris paribus).' }]),
        h('div', { class: 'stats-row' },
          App.stat('R²', F(M.r2, 3), { tag: 'Ajuste', title: `R² = ${F(M.r2, 3)}`, body: `El modelo explica el <b>${F(M.r2 * 100, 1)}%</b> de la variación de ${Y.short} entre ${T.pop.units}. El resto se debe a factores no incluidos. En ciencias sociales, R² entre 0,1 y 0,4 son comunes.` }),
          App.stat('Error estándar residual', fy(M.sigma), { tag: 'Ajuste', title: 'Desviación típica de los residuos', body: `En promedio, las predicciones se equivocan en unos ${fy(M.sigma)} ${Y.unit}.` }),
          App.stat('n', M.n, { tag: 'Muestra', title: 'Número de observaciones', body: `Cantidad de ${T.pop.units} usados para estimar el modelo.` })),
        h('p', { class: 'muted' }, 'Para ver la tabla completa con errores estándar, valores t y p, abre el ', h('a', { href: '#outputs' }, 'Lector de outputs'), '.')));

      // ---- 2. Gráfico parcial ----
      let j = 0, fixed = xMeans.slice(0, 3), gVal = 0;
      const plotBox = h('div'), ctrlBox = h('div', { class: 'controls' });
      function drawCtrls() {
        ctrlBox.innerHTML = '';
        ctrlBox.appendChild(h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, 'Eje X'),
          select(T.xs.map((x, i) => ({ value: String(i), label: x.name })), String(j), (v) => { j = +v; drawCtrls(); drawPlot(); })));
        T.xs.forEach((x, i) => {
          if (i === j) return;
          const col = X[i];
          ctrlBox.appendChild(slider({ label: `Fijar ${x.short} en`, min: Stats.quantile(col, 0.02), max: Stats.quantile(col, 0.98), step: x.sd / 20, value: fixed[i], fmt: (v) => F(v, 1), onInput: (v) => { fixed[i] = v; drawPlot(); } }));
        });
        ctrlBox.appendChild(h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, 'Grupo'),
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
            tip: { tag: 'Observación', title: `${T.pop.unit} #${i + 1}`, body: () => `${xv.short}: <b>${F(xc[i], 1)}</b> · grupo: ${r.g ? T.group.b : T.group.a}<br>${Y.short} observado: <b>${fy(y[i])}</b><br>${Y.short} predicho por el modelo (con sus propios valores): <b>${fy(M.fitted[i])}</b><br>Residuo = observado − predicho = <b>${fy(M.resid[i])}</b>. ${M.resid[i] > 0 ? 'El modelo lo subestima.' : 'El modelo lo sobreestima.'}` } });
          pt.addEventListener('mouseenter', () => { resLine.setAttribute('x1', c.X(xc[i])); resLine.setAttribute('x2', c.X(xc[i])); resLine.setAttribute('y1', c.Y(y[i])); resLine.setAttribute('y2', c.Y(M.fitted[i])); resLine.style.display = ''; });
          pt.addEventListener('mouseleave', () => { resLine.style.display = 'none'; });
          c.plot.appendChild(pt);
        });
        // recta simple (bivariada)
        const S = Stats.ols(y, [xc]);
        const x0 = xlo, x1 = xhi;
        c.plot.appendChild(s('line', { class: 'reg-simple', x1: c.X(x0), x2: c.X(x1), y1: c.Y(S.beta[0] + S.beta[1] * x0), y2: c.Y(S.beta[0] + S.beta[1] * x1),
          tip: { tag: 'Regresión simple', title: `Pendiente bivariada = ${F(S.beta[1], 2)}`, body: `Recta que ignora las demás variables. Compárala con la pendiente <b>parcial</b> del modelo múltiple (${F(b[j + 1], 2)}). Si difieren, parte de la relación bruta se debía a variables que ahora estamos controlando (<i>confusión</i>).` } }));
        // recta parcial del modelo múltiple
        let base = b[0] + b[4] * gVal; T.xs.forEach((_, i) => { if (i !== j) base += b[i + 1] * fixed[i]; });
        c.plot.appendChild(s('line', { class: 'reg-line', x1: c.X(x0), x2: c.X(x1), y1: c.Y(base + b[j + 1] * x0), y2: c.Y(base + b[j + 1] * x1),
          tip: { tag: 'Regresión múltiple', title: `Pendiente parcial β = ${F(b[j + 1], 2)}`, body: `Predicción del modelo para ${T.pop.units} del grupo <b>${gVal ? T.group.b : T.group.a}</b>, con ${T.xs.filter((_, i) => i !== j).map((x, k) => `${x.short} = ${F(fixed[T.xs.indexOf(x)], 1)}`).join(' y ')}. Al mover esos controles, la recta se <b>desplaza en paralelo</b>: la pendiente no cambia. Eso es lo que significa "manteniendo constante".` } }));
        c.plot.appendChild(resLine);
        plotBox.appendChild(c.svg);
      }
      drawCtrls(); drawPlot();
      el.appendChild(App.dcard(1, 'Ver el efecto de un predictor "controlando" por los demás',
        lead(`La <span class="key-solid">línea sólida</span> es la predicción del modelo múltiple; la <span class="key-dash">línea punteada</span>, la regresión simple sin controles. Mueve los valores fijos de los otros predictores: la recta sube o baja, pero su pendiente se mantiene. Pasa el mouse sobre los puntos para ver su residuo.`),
        ctrlBox, plotBox,
        h('div', { class: 'legend' }, h('span', { class: 'lg ga' }, T.group.a), h('span', { class: 'lg gb' }, T.group.b))));

      // ---- 3. Calculadora de predicción ----
      const vals = xMeans.slice(0, 3).map((v) => Math.round(v * 10) / 10); let gv = 0;
      const predBox = h('div');
      function drawPred() {
        predBox.innerHTML = '';
        const parts = [{ label: 'Intercepto (β₀)', v: b[0], tip: { tag: 'Componente', title: `β₀ = ${F(b[0], 2)}`, body: 'Punto de partida de la predicción, antes de sumar el aporte de cada variable.' } }]
          .concat(T.xs.map((x, i) => ({ label: `${x.short} = ${F(vals[i], 1)}`, v: b[i + 1] * vals[i], tip: { tag: 'Aporte', title: `β × X = ${F(b[i + 1], 2)} × ${F(vals[i], 1)} = ${F(b[i + 1] * vals[i], 2)}`, body: `Lo que ${x.short} suma (o resta) a la predicción de ${Y.short}.` } })))
          .concat([{ label: `${T.group.name}: ${gv ? T.group.b : T.group.a}`, v: b[4] * gv, tip: { tag: 'Aporte', title: `β₄ × ${gv} = ${F(b[4] * gv, 2)}`, body: gv ? `Como pertenece a ${T.group.b}, se suma el coeficiente de la dummy.` : `${T.group.a} es la categoría de referencia: su aporte es 0.` } }]);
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
        predBox.appendChild(h('div', { class: 'pred-result', tip: { tag: 'Predicción', title: `Ŷ = ${fy(yhat)} ${Y.unit}`, body: `La suma de todos los aportes. Es el valor <b>promedio esperado</b> de ${Y.short} para ${T.pop.units} con estas características; cada persona real se desviará de él (residuo).` } },
          'Predicción: ', h('b', null, `${fy(yhat)} ${Y.unit}`)));
      }
      el.appendChild(App.dcard(2, 'Calculadora de predicción',
        lead('Elige valores para cada predictor y mira cómo se construye la predicción, sumando el aporte de cada término de la ecuación.'),
        h('div', { class: 'controls' },
          T.xs.map((x, i) => slider({ label: x.short, min: Math.max(x.min ?? 0, x.mean - 2.5 * x.sd), max: x.mean + 2.5 * x.sd, step: x.sd / 20, value: vals[i], fmt: (v) => F(v, 1), onInput: (v) => { vals[i] = v; drawPred(); } })),
          h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, T.group.name), select([{ value: '0', label: T.group.a }, { value: '1', label: T.group.b }], '0', (v) => { gv = +v; drawPred(); }))),
        predBox));
      drawPred();

      // ---- Ejercicio ----
      const x0 = T.xs[0];
      el.appendChild(exercise({
        question: `En el modelo, el coeficiente de <b>${x0.v}</b> (${x0.name}) es <b>${F(b[1], 2)}</b>. ¿Cuál es la interpretación correcta?`,
        options: shuffle([
          { text: `Por cada unidad adicional de ${x0.short}, ${Y.short} ${b[1] >= 0 ? 'aumenta' : 'disminuye'} en promedio ${F(Math.abs(b[1]), 2)} ${Y.unit}, manteniendo constantes las demás variables.`, correct: true, why: 'Exacto: es un efecto <b>parcial</b>, promedio y condicionado a los demás predictores.' },
          { text: `Cada persona con una unidad más de ${x0.short} tiene exactamente ${F(Math.abs(b[1]), 2)} ${Y.unit} ${b[1] >= 0 ? 'más' : 'menos'} de ${Y.short}.`, why: 'Es un efecto <b>promedio</b>, no exacto para cada persona: existen los residuos.' },
          { text: `${x0.short} explica el ${F(Math.abs(b[1]), 0)}% de la variación de ${Y.short}.`, why: 'El porcentaje de variación explicada lo da el R² del modelo completo, no un coeficiente.' },
          { text: `Si ${x0.short} aumenta en una unidad, ${Y.short} cambia en ${F(Math.abs(b[1]), 2)}, sin importar las demás variables.`, why: 'Falta la cláusula clave: "manteniendo constantes las demás variables". Sin controles, el efecto podría ser distinto (compara con la regresión simple).' },
        ], 13),
      }));
    },
  });
})();
