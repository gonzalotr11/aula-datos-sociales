(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout, depth, button } = App;
  const F = Stats.fmt;

  function corrTest(r, n) { const t = r * Math.sqrt((n - 2) / (1 - r * r)); return { t, p: 2 * (1 - Stats.tCdf(Math.abs(t), n - 2)) }; }

  register({
    id: 'correlacion',
    subtitle: (T) => `La correlación de Pearson (r) mide qué tan fuerte y en qué dirección se relacionan <b>linealmente</b> dos variables numéricas. Aquí: <b>${T.xs[0].name}</b> y <b>${T.y.name}</b>.`,
    render(el, T) {
      const Y = T.y, X = T.xs[0];
      const MAXN = 400, r = Stats.rng(Stats.hashStr(T.id + 'cor'));
      const Z1 = Array.from({ length: MAXN }, () => r.normal()), Z2 = Array.from({ length: MAXN }, () => r.normal());
      let rho = 0.45 * Math.sign(X.beta), n = 120, outlier = false;

      const box = h('div'), stats = h('div', { class: 'stats-row' });
      function make(rh, nn) {
        const xs = [], ys = [];
        for (let i = 0; i < nn; i++) { xs.push(X.mean + X.sd * Z1[i]); ys.push(Y.mean + Y.sd * (rh * Z1[i] + Math.sqrt(1 - rh * rh) * Z2[i])); }
        return [xs, ys];
      }
      function draw() {
        box.innerHTML = '';
        const [xs, ys] = make(rho, n);
        if (outlier) { xs.push(X.mean + 3.2 * X.sd); ys.push(Y.mean - 3.2 * Y.sd * Math.sign(rho || 1)); }
        const mx = Stats.mean(xs), my = Stats.mean(ys), rr = Stats.corr(xs, ys), test = corrTest(rr, xs.length);
        const xl = X.mean - 3.6 * X.sd, xh = X.mean + 3.6 * X.sd, yl = Y.mean - 3.6 * Y.sd, yh = Y.mean + 3.6 * Y.sd;
        const c = chart({ x: [xl, xh], y: [yl, yh], h: 380, xLabel: `${X.name} (${X.unit})`, yLabel: `${Y.short} (${Y.unit})` });
        const quad = (x0, x1, y0, y1, cls, title, body) => c.plot.appendChild(s('rect', { class: 'quad ' + cls, x: c.X(x0), width: c.X(x1) - c.X(x0), y: c.Y(y1), height: c.Y(y0) - c.Y(y1), tip: { tag: 'Cuadrante', title, body } }));
        const pos = 'Aquí ambas variables se desvían de su media <b>en la misma dirección</b>: el producto (x − x̄)(y − ȳ) es <b>positivo</b> y empuja r hacia +1.';
        const neg = 'Aquí las variables se desvían <b>en direcciones opuestas</b>: el producto (x − x̄)(y − ȳ) es <b>negativo</b> y empuja r hacia −1.';
        quad(mx, xh, my, yh, 'q-pos', `Sobre el promedio en ${X.short} y en ${Y.short}`, pos);
        quad(xl, mx, yl, my, 'q-pos', `Bajo el promedio en ${X.short} y en ${Y.short}`, pos);
        quad(xl, mx, my, yh, 'q-neg', `Bajo el promedio en ${X.short}, sobre el promedio en ${Y.short}`, neg);
        quad(mx, xh, yl, my, 'q-neg', `Sobre el promedio en ${X.short}, bajo el promedio en ${Y.short}`, neg);
        c.plot.appendChild(s('line', { class: 'mean-line thin', x1: c.X(mx), x2: c.X(mx), y1: c.Y(yl), y2: c.Y(yh), tip: { tag: 'Media', title: `x̄ = ${F(mx, 1)}`, body: `Promedio de ${X.short}. Divide el gráfico en izquierda/derecha.` } }));
        c.plot.appendChild(s('line', { class: 'mean-line thin', x1: c.X(xl), x2: c.X(xh), y1: c.Y(my), y2: c.Y(my), tip: { tag: 'Media', title: `ȳ = ${F(my, 1)}`, body: `Promedio de ${Y.short}. Divide el gráfico en arriba/abajo.` } }));
        xs.forEach((x, i) => {
          const prod = (x - mx) * (ys[i] - my), isOut = outlier && i === xs.length - 1;
          c.plot.appendChild(s('circle', { class: 'pt ' + (isOut ? 'outlier' : prod >= 0 ? 'gb' : 'ga'), cx: c.X(x), cy: c.Y(ys[i]), r: isOut ? 7 : 3.4,
            tip: { tag: isOut ? 'Valor atípico' : 'Observación', title: `${X.short} = ${F(x, 1)}, ${Y.short} = ${F(ys[i], 1)}`, body: isOut ? 'Un solo caso extremo puede cambiar mucho r. Revisa siempre el gráfico antes de confiar en el número.' : `Producto de desviaciones (x − x̄)(y − ȳ) = <b>${F(prod, 1)}</b> → ${prod >= 0 ? 'aporta a una correlación positiva' : 'aporta a una correlación negativa'}.` } }));
        });
        box.appendChild(c.svg);
        stats.innerHTML = '';
        const strength = Math.abs(rr) < 0.1 ? 'prácticamente nula' : Math.abs(rr) < 0.3 ? 'débil' : Math.abs(rr) < 0.5 ? 'moderada' : 'fuerte';
        stats.append(
          App.stat('r de Pearson', F(rr, 2), { tag: 'Correlación', title: `r = ${F(rr, 3)}`, body: `Relación ${strength} y ${rr >= 0 ? 'positiva' : 'negativa'}: ${rr >= 0 ? `quienes tienen más ${X.short} tienden a tener más ${Y.short}` : `quienes tienen más ${X.short} tienden a tener menos ${Y.short}`}. Varía entre −1 y +1.` }),
          App.stat('r²', F(rr * rr, 3), { tag: 'Varianza compartida', title: `r² = ${F(rr * rr * 100, 1)}%`, body: `Las variables comparten el ${F(rr * rr * 100, 1)}% de su variación. Es lo mismo que el R² de una regresión simple entre ellas.` }),
          App.stat('t', F(test.t, 2), { tag: 'Prueba', title: 't = r √(n − 2) / √(1 − r²)', body: 'Prueba si la correlación poblacional (ρ) es distinta de 0.' }),
          App.stat('valor p', Stats.fmtP(test.p), { tag: 'Prueba', title: 'H₀: ρ = 0', body: test.p < 0.05 ? 'Rechazamos H₀: hay correlación en la población.' : 'No hay evidencia suficiente de correlación.' }),
          App.stat('n', xs.length, { tag: 'Muestra', title: 'Número de casos', body: 'Con n grande, incluso correlaciones débiles resultan significativas.' }));
      }
      draw();
      el.appendChild(depth(1, card('Explora la correlación',
        lead('Cada punto es una persona. Las líneas de las medias dividen el gráfico en cuatro cuadrantes: pasa el mouse sobre ellos y sobre los puntos para entender de dónde sale r.'),
        h('div', { class: 'controls' },
          slider({ label: 'Correlación real (ρ)', min: -0.95, max: 0.95, step: 0.05, value: rho, fmt: (v) => F(v, 2), onInput: (v) => { rho = v; draw(); } }),
          slider({ label: 'Tamaño de muestra', min: 10, max: MAXN, step: 10, value: n, onInput: (v) => { n = v; draw(); } }),
          button('Agregar / quitar valor atípico', () => { outlier = !outlier; draw(); }, 'ghost')),
        box, stats)));

      // ---- Galería ----
      const gallery = h('div', { class: 'gallery' });
      [-0.9, -0.5, 0, 0.3, 0.7, 0.95].forEach((rv) => {
        const [xs, ys] = make(rv, 80);
        const c = chart({ w: 220, h: 170, m: { t: 8, r: 8, b: 8, l: 8 }, x: [X.mean - 3 * X.sd, X.mean + 3 * X.sd], y: [Y.mean - 3 * Y.sd, Y.mean + 3 * Y.sd], xTicks: [], yTicks: [], grid: false });
        xs.forEach((x, i) => c.plot.appendChild(s('circle', { class: 'pt ga faint', cx: c.X(x), cy: c.Y(ys[i]), r: 2.6 })));
        gallery.appendChild(h('figure', { tip: { tag: 'Galería', title: `r ≈ ${F(rv, 2)}`, body: rv === 0 ? 'Sin relación lineal: la nube no tiene inclinación.' : `${Math.abs(rv) >= 0.7 ? 'Relación fuerte' : Math.abs(rv) >= 0.4 ? 'Relación moderada' : 'Relación débil'}: ${Math.abs(rv) >= 0.7 ? 'la nube se parece a una línea.' : 'la tendencia existe, pero hay mucha dispersión.'}` } }, c.svg, h('figcaption', null, 'r = ' + F(rv, 2))));
      });
      el.appendChild(depth(1, card('¿Cómo se ve cada valor de r?', lead('Entrena el ojo: la correlación describe qué tan bien se ajusta la nube de puntos a una <b>recta</b>.'), gallery)));

      // ---- Fórmula ----
      el.appendChild(depth(2, card('La fórmula',
        formula([
          { t: 'r', title: 'Coeficiente de correlación de Pearson', body: 'Número entre −1 y +1, sin unidades: no cambia si medimos en otras unidades.' }, ' = ',
          { t: '<span class="frac"><span>Σ (x<sub>i</sub> − x̄)(y<sub>i</sub> − ȳ)</span><span>√<span class="over">Σ(x<sub>i</sub> − x̄)² · Σ(y<sub>i</sub> − ȳ)²</span></span></span>', title: 'Covariación ÷ variaciones', body: '<b>Numerador:</b> suma de los productos de desviaciones (los colores de los cuadrantes). <b>Denominador:</b> estandariza por la variación de cada variable, para que el resultado quede entre −1 y +1.' }]),
        h('div', { class: 'term-legend' },
          h('span', { tip: { tag: 'Término', title: 'x̄, ȳ', body: 'Las medias: el centro de los cuadrantes.' } }, 'x̄, ȳ = medias'),
          h('span', { tip: { tag: 'Término', title: 'Covarianza', body: 'El numerador dividido por (n − 1). Tiene unidades (las de X por las de Y), por eso es difícil de interpretar; r la estandariza.' } }, 'covarianza')))));

      el.appendChild(depth(2, card('Tres advertencias',
        h('div', { class: 'warn-grid' },
          h('div', { class: 'concept', tip: { tag: 'Advertencia', title: 'Correlación ≠ causalidad', body: `Que ${X.short} y ${Y.short} estén correlacionadas no significa que una cause la otra. Puede haber una tercera variable (por ejemplo, el nivel socioeconómico) que influya en ambas. La regresión múltiple ayuda a controlar por estas variables.` } }, h('strong', null, 'Correlación ≠ causalidad'), h('span', null, 'Una tercera variable puede explicar ambas.')),
          h('div', { class: 'concept', tip: { tag: 'Advertencia', title: 'Valores atípicos', body: 'Prueba el botón "valor atípico" arriba: un solo caso puede inflar o borrar una correlación.' } }, h('strong', null, 'Valores atípicos'), h('span', null, 'Un caso extremo puede cambiar r.')),
          h('div', { class: 'concept', tip: { tag: 'Advertencia', title: 'Sólo relaciones lineales', body: 'Una relación en forma de U (por ejemplo, entre edad y alguna conducta) puede ser muy fuerte y tener r ≈ 0. Siempre grafica.' } }, h('strong', null, 'Sólo mide lo lineal'), h('span', null, 'Una U perfecta puede tener r ≈ 0.'))))));

      el.appendChild(exercise({
        question: `En una muestra de ${T.pop.units}, la correlación entre ${X.short} y ${Y.short} es r = 0,40 (p < 0,001). ¿Qué afirmación es correcta?`,
        options: shuffle([
          { text: 'Las variables comparten alrededor del 16% de su variación.', correct: true, why: 'r² = 0,40² = 0,16. Una correlación "moderada" deja la mayor parte de la variación sin explicar.' },
          { text: `${X.short} explica el 40% de ${Y.short}.`, why: 'El porcentaje de variación compartida es r², no r.' },
          { text: `Aumentar ${X.short} causará un aumento en ${Y.short}.`, why: 'La correlación no establece causalidad.' },
          { text: 'Como p < 0,001, la relación es fuerte.', why: 'El valor p indica que la correlación probablemente no es 0, no que sea fuerte.' },
        ], 31),
      }));
    },
  });
})();
