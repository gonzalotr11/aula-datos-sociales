(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout, depth, button } = App;
  const F = Stats.fmt;

  register({
    id: 'regsimple',
    subtitle: (T) => `La regresión simple encuentra la <b>recta que mejor resume</b> cómo cambia ${T.y.name} según ${T.xs[0].name}. "Mejor" tiene un significado preciso: la que comete los errores (residuos) más pequeños.`,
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
      const sB1 = slider({ label: 'Tu pendiente (b₁)', min: -slopeRange, max: slopeRange, step: 'any', value: b1, fmt: (v) => F(v, 2), onInput: (v) => { b1 = v; b0 = my - b1 * mx + shift; draw(); } });
      let shift = 0;
      const sShift = slider({ label: 'Subir / bajar la recta', min: -Y.sd, max: Y.sd, step: Y.sd / 100, value: 0, fmt: (v) => fy(v), onInput: (v) => { shift = v; b0 = my - b1 * mx + shift; draw(); } });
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
          tip: { tag: 'Recta de MCO', title: `Ŷ = ${F(M.beta[0], 2)} + ${F(M.beta[1], 3)}·X`, body: 'La recta de mínimos cuadrados ordinarios: ninguna otra recta tiene una suma de residuos al cuadrado menor.' } }));
        c.plot.appendChild(s('line', { class: 'reg-line user', x1: c.X(xl - px), x2: c.X(xh + px), y1: c.Y(b0 + b1 * (xl - px)), y2: c.Y(b0 + b1 * (xh + px)),
          tip: { tag: 'Tu recta', title: `Ŷ = ${F(b0, 2)} + ${F(b1, 3)}·X`, body: 'Ajusta la pendiente y la altura para que los residuos (líneas verticales) sean lo más cortos posible.' } }));
        xs.forEach((x, i) => {
          const pred = b0 + b1 * x, e = ys[i] - pred;
          c.plot.appendChild(s('circle', { class: 'pt ga', cx: c.X(x), cy: c.Y(ys[i]), r: 4,
            tip: { tag: 'Observación y residuo', title: `${X.short} = ${F(x, 1)} · ${Y.short} = ${fy(ys[i])}`, body: `Tu recta predice <b>${fy(pred)}</b>. Residuo = observado − predicho = <b>${fy(e)}</b> (${e >= 0 ? 'el punto está sobre la recta' : 'el punto está bajo la recta'}). Al cuadrado: ${F(e * e, 1)}.` } }));
        });
        box.appendChild(c.svg);
        // comparación de SSE
        sseBox.innerHTML = '';
        const mine = sse(b0, b1), maxV = Math.max(mine, sst) * 1.05;
        const bar = (label, v, cls, tipObj) => h('div', { class: 'sse-row', tip: tipObj }, h('span', { class: 'sse-label' }, label), h('span', { class: 'sse-track' }, h('span', { class: 'sse-fill ' + cls, style: { width: (100 * v / maxV) + '%' } })), h('span', { class: 'sse-val' }, F(v, 0)));
        sseBox.append(
          bar('Tu recta', mine, 'mine', { tag: 'Suma de residuos al cuadrado (SRC)', title: `SRC = ${F(mine, 0)}`, body: `Sumamos cada residuo al cuadrado. ${mine <= sseOLS * 1.01 ? '¡Llegaste al mínimo! Esa es la recta de MCO.' : `Todavía es ${F(mine / sseOLS, 2)} veces la de MCO. Sigue ajustando.`}` }),
          bar('Mínimo posible (MCO)', sseOLS, 'ols', { tag: 'Mínimos cuadrados', title: `SRC mínima = ${F(sseOLS, 0)}`, body: 'Ninguna recta puede bajar de este valor. Por eso el método se llama Mínimos Cuadrados Ordinarios.' }),
          bar('Sin predictor (sólo la media)', sst, 'tot', { tag: 'Línea de base', title: `SCT = ${F(sst, 0)}`, body: `Error si predijéramos siempre la media (${fy(my)}) para todos. Lo que la recta de MCO mejora respecto de esto es el R² = 1 − ${F(sseOLS, 0)}/${F(sst, 0)} = <b>${F(M.r2, 3)}</b>.` }));
      }
      draw();
      el.appendChild(depth(1, card('Encuentra la mejor recta',
        lead(`Una muestra de ${data.length} ${T.pop.units}. Mueve <b>tu recta</b> y observa los <span class="key-resid">residuos</span>: la distancia vertical entre cada punto y la recta. El objetivo es que la suma de sus cuadrados sea mínima.`),
        h('div', { class: 'controls' }, sB1, sShift,
          h('div', { class: 'btn-row' },
            button('Mostrar la recta de MCO', (e) => { showOLS = !showOLS; e.target.textContent = showOLS ? 'Ocultar la recta de MCO' : 'Mostrar la recta de MCO'; draw(); }, 'ghost'),
            button('Ajustar mi recta por MCO', () => { setInput(sB1, M.beta[1]); setInput(sShift, M.beta[0] - (my - M.beta[1] * mx)); }, 'primary'))),
        box, h('div', { class: 'f-caption' }, 'Suma de residuos al cuadrado'), sseBox)));

      // ---- Interpretación ----
      const b0v = M.beta[0], b1v = M.beta[1];
      el.appendChild(depth(1, card('Leer la recta',
        formula([
          { t: `<span class="var-y">${Y.v}</span>`, title: 'Ŷ: valor predicho', body: `El valor promedio de ${Y.short} que el modelo espera para cierto valor de ${X.short}.` }, ' = ',
          { t: `<span class="coef">${F(b0v, 2)}</span>`, title: `Intercepto b₀ = ${F(b0v, 2)}`, body: `${Y.short} predicho cuando ${X.short} = 0. ${X.min > 0 || Math.min(...xs) > X.sd ? `Cuidado: en los datos nadie tiene ${X.short} = 0, así que es una extrapolación.` : 'Sirve para ubicar la recta.'}` },
          b1v >= 0 ? ' + ' : ' − ',
          { t: `<span class="coef">${F(Math.abs(b1v), 3)}</span>`, title: `Pendiente b₁ = ${F(b1v, 3)}`, body: `Por cada unidad adicional de ${X.short} (${X.unit}), ${Y.short} ${b1v >= 0 ? 'aumenta' : 'disminuye'} en promedio <b>${fy(Math.abs(b1v))} ${Y.unit}</b>. Es el número más importante del modelo.` },
          ' · ',
          { t: `<span class="var-x">${X.v}</span>`, title: `X: ${X.name}`, body: 'El predictor o variable independiente.' }], 'eq-big'),
        h('div', { class: 'stats-row' },
          App.stat('Pendiente b₁', F(b1v, 3), { tag: 'Coeficiente', title: 'Cambio en Y por unidad de X', body: `t = ${F(M.tvals[1], 2)}, p = ${Stats.fmtP(M.pvals[1])}. ${M.pvals[1] < 0.05 ? 'Significativa al 5%.' : 'No significativa al 5%.'}` }),
          App.stat('R²', F(M.r2, 3), { tag: 'Ajuste', title: 'Proporción de variación explicada', body: `En regresión simple, R² = r². Aquí r = ${F(Math.sign(b1v) * Math.sqrt(M.r2), 3)}.` }),
          App.stat('Error típico', fy(M.sigma), { tag: 'Ajuste', title: 'Error estándar de la regresión', body: `Las predicciones se equivocan típicamente en ±${fy(M.sigma)} ${Y.unit}.` })),
        callout('tip', `<b>Ejemplo:</b> para alguien con ${X.short} = ${F(X.mean + X.sd, 1)}, el modelo predice ${Y.short} = ${F(b0v, 2)} + ${F(b1v, 3)} × ${F(X.mean + X.sd, 1)} = <b>${fy(b0v + b1v * (X.mean + X.sd))} ${Y.unit}</b>.`))));

      el.appendChild(depth(2, card('De dónde salen b₀ y b₁',
        h('div', { class: 'formula-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'Pendiente'), formula([
            { t: 'b<sub>1</sub>', title: 'Pendiente de MCO', body: 'La fórmula que minimiza la suma de residuos al cuadrado.' }, ' = ',
            { t: '<span class="frac"><span>Σ(x − x̄)(y − ȳ)</span><span>Σ(x − x̄)²</span></span>', title: 'Covariación ÷ variación de X', body: '¡El mismo numerador que la correlación! Por eso b₁ y r siempre tienen el mismo signo.' }])),
          h('div', null, h('div', { class: 'f-caption' }, 'Intercepto'), formula([
            { t: 'b<sub>0</sub>', title: 'Intercepto de MCO', body: 'Se elige para que la recta pase por el punto (x̄, ȳ).' }, ' = ',
            { t: 'ȳ − b<sub>1</sub> x̄', title: 'La recta pasa por las medias', body: `La recta de MCO siempre pasa por (${F(mx, 1)}, ${fy(my)}).` }]))),
        h('div', { class: 'f-caption' }, 'Conexión con la correlación'),
        formula([{ t: 'b<sub>1</sub>', title: 'Pendiente', body: 'En unidades de Y por unidad de X.' }, ' = ', { t: 'r', title: 'Correlación', body: 'Sin unidades, entre −1 y 1.' }, ' · ', { t: '<span class="frac"><span>s<sub>y</sub></span><span>s<sub>x</sub></span></span>', title: 'Cambio de escala', body: 'Convierte la correlación (sin unidades) a las unidades de las variables.' }]))));

      const xq = Math.round(X.mean + X.sd);
      const correct = b0v + b1v * xq;
      el.appendChild(exercise({
        question: `Con el modelo estimado, Ŷ = ${F(b0v, 2)} + ${F(b1v, 3)}·X, ¿qué ${Y.short} se predice para alguien con <b>${X.short} = ${xq}</b>?`,
        options: shuffle([
          { text: `${fy(correct)} ${Y.unit}`, correct: true, why: `${F(b0v, 2)} + ${F(b1v, 3)} × ${xq} = ${fy(correct)}.` },
          { text: `${fy(b0v + b1v)} ${Y.unit}`, why: 'Eso es la predicción para X = 1: hay que multiplicar la pendiente por el valor de X.' },
          { text: `${fy(b1v * xq)} ${Y.unit}`, why: 'Falta sumar el intercepto.' },
          { text: `${fy(b0v)} ${Y.unit}`, why: 'Esa es la predicción para X = 0 (el intercepto).' },
        ], 41),
      }));
    },
  });
})();
