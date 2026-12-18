(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, callout, dcard, select } = App;
  const F = Stats.fmt;

  /** MCO + diagnósticos: leverage, Cook, SE robustos (HC1), Breusch-Pagan. */
  function diagnose(y, Xcols) {
    const M = Stats.ols(y, Xcols), n = y.length, k = M.k, s2 = M.sigma ** 2;
    const XtXi = M.vcov.map((r) => r.map((v) => v / s2));
    const X = y.map((_, i) => [1, ...Xcols.map((c) => c[i])]);
    const lev = X.map((r) => Stats.sum(r.map((a, p) => Stats.sum(r.map((b, q) => a * XtXi[p][q] * b)))));
    const cook = M.resid.map((e, i) => (e * e / (k * s2)) * lev[i] / (1 - lev[i]) ** 2);
    const stdRes = M.resid.map((e, i) => e / (M.sigma * Math.sqrt(1 - lev[i])));
    // HC1
    const meat = Array.from({ length: k }, (_, p) => Array.from({ length: k }, (_, q) => Stats.sum(X.map((r, i) => r[p] * r[q] * M.resid[i] ** 2))));
    const mult = (A, B) => A.map((r) => B[0].map((_, j) => Stats.sum(r.map((v, t) => v * B[t][j]))));
    const V = mult(mult(XtXi, meat), XtXi).map((r) => r.map((v) => v * n / (n - k)));
    const seRob = V.map((r, j) => Math.sqrt(r[j]));
    // Breusch-Pagan (versión de Koenker): n·R² de e² sobre X
    const aux = Stats.ols(M.resid.map((e) => e * e), Xcols);
    const bp = n * aux.r2, bpP = 1 - Stats.chi2Cdf(bp, Xcols.length);
    const m3 = Stats.mean(M.resid.map((e) => e ** 3)), m2 = Stats.mean(M.resid.map((e) => e ** 2));
    return { M, lev, cook, stdRes, seRob, bp, bpP, skew: m3 / m2 ** 1.5 };
  }

  const PROBLEMS = {
    none: { label: tx('Ninguno (datos "sanos")', 'None ("healthy" data)'), fix: null },
    nonlin: { label: tx('Relación no lineal', 'Nonlinear relationship'), fix: tx('Agregar un término cuadrático (X²)', 'Add a quadratic term (X²)') },
    hetero: { label: tx('Heterocedasticidad', 'Heteroscedasticity'), fix: tx('Usar errores estándar robustos', 'Use robust standard errors') },
    skew: { label: tx('Residuos asimétricos (no normales)', 'Skewed (non-normal) residuals'), fix: null },
    infl: { label: tx('Un caso muy influyente', 'A very influential case'), fix: tx('Comparar el modelo sin ese caso', 'Compare the model without that case') },
  };

  register({
    id: 'supuestos',
    subtitle: (T) => tx(`Un modelo de regresión entrega números aunque sus supuestos no se cumplan. Este módulo enseña a <b>revisar</b> si podemos confiar en ellos, mirando sobre todo los <b>residuos</b> del modelo de ${T.y.short}.`, `A regression model returns numbers even when its assumptions are not met. This module teaches you to <b>check</b> whether we can trust them, looking mainly at the <b>residuals</b> of the ${T.y.short} model.`),
    render(el, T) {
      const Y = T.y, X = T.xs[0], fy = (v) => F(v, Math.max(1, Y.dec));

      // ---- 1. Los supuestos ----
      const A = [
        ['L', tx('Linealidad', 'Linearity'), tx(`La relación entre ${X.short} y ${Y.short} es (aproximadamente) una recta.`, `The relationship between ${X.short} and ${Y.short} is (approximately) a straight line.`), tx('Los coeficientes resumen mal la relación: pueden subestimarla o incluso invertir su sentido en algunos tramos.', 'The coefficients summarize the relationship poorly: they may underestimate it or even reverse its direction in some ranges.'), tx('Gráfico de residuos vs. valores ajustados: debería verse una nube sin forma.', 'Residuals vs. fitted values plot: it should look like a shapeless cloud.'), tx('Agregar términos cuadráticos, transformar variables o usar categorías.', 'Add quadratic terms, transform variables or use categories.')],
        ['I', tx('Independencia', 'Independence'), tx(`Cada ${T.pop.unit} aporta información independiente de los demás.`, `Each ${T.pop.unit} provides information independent of the others.`), tx('Los errores estándar quedan subestimados: exceso de confianza y demasiados resultados "significativos".', 'The standard errors are underestimated: overconfidence and too many "significant" results.'), tx('Pensar en el diseño: ¿hay agrupación (escuelas, barrios, hogares) o mediciones repetidas en el tiempo?', 'Think about the design: is there clustering (schools, neighborhoods, households) or repeated measurement over time?'), tx('Modelos multinivel (módulo 5.1), errores estándar agrupados (cluster) o modelos de series de tiempo.', 'Multilevel models (module 5.1), clustered standard errors or time series models.')],
        ['N', tx('Normalidad de los residuos', 'Normality of residuals'), tx('Los errores siguen una distribución aproximadamente normal.', 'The errors follow an approximately normal distribution.'), tx('Con muestras pequeñas, los valores p e intervalos pueden ser imprecisos. Con muestras grandes importa poco (teorema central del límite).', 'With small samples, p-values and intervals may be inaccurate. With large samples it matters little (central limit theorem).'), tx('Gráfico Q-Q: los puntos deberían seguir la diagonal.', 'Q-Q plot: the points should follow the diagonal.'), tx('Transformar Y (por ejemplo, logaritmo de ingresos), bootstrap, o confiar en n grande.', 'Transform Y (for example, log of income), bootstrap, or rely on a large n.')],
        ['E', tx('Igualdad de varianzas (homocedasticidad)', 'Equal variance (homoscedasticity)'), tx('La dispersión de los residuos es similar para todos los valores de X.', 'The spread of the residuals is similar for all values of X.'), tx('Los coeficientes siguen siendo insesgados, pero los errores estándar clásicos son incorrectos.', 'The coefficients remain unbiased, but the classical standard errors are incorrect.'), tx('Residuos vs. ajustados con forma de embudo; prueba de Breusch-Pagan.', 'Funnel-shaped residuals vs. fitted plot; Breusch-Pagan test.'), tx('Errores estándar robustos (HC1, HC3): la solución más usada en ciencias sociales.', 'Robust standard errors (HC1, HC3): the most widely used solution in the social sciences.')],
      ];
      el.appendChild(dcard(1, tx('Los cuatro supuestos: L·I·N·E', 'The four assumptions: L·I·N·E'),
        lead(tx('Una regla mnemotécnica útil. Pasa el mouse sobre cada uno para ver qué pasa si falla, cómo detectarlo y qué hacer.', 'A useful mnemonic. Hover over each one to see what happens if it fails, how to detect it and what to do.')),
        h('div', { class: 'line-grid' }, A.map(([l, name, what, broken, detect, fix]) => h('div', { class: 'line-item', tip: { tag: tx('Supuesto', 'Assumption'), title: name, body: tx(`${what}<br><br><b>Si no se cumple:</b> ${broken}<br><b>Cómo detectarlo:</b> ${detect}<br><b>Qué hacer:</b> ${fix}`, `${what}<br><br><b>If it is not met:</b> ${broken}<br><b>How to detect it:</b> ${detect}<br><b>What to do:</b> ${fix}`) } },
          h('span', { class: 'line-letter' }, l), h('strong', null, name), h('small', null, what)))),
        callout('note', tx('Además de estos supuestos, conviene revisar dos problemas de los datos: <b>casos influyentes</b> (un caso que mueve todo el modelo) y <b>multicolinealidad</b> (predictores demasiado correlacionados entre sí).', 'Besides these assumptions, it is worth checking two data problems: <b>influential cases</b> (one case that moves the whole model) and <b>multicollinearity</b> (predictors too correlated with each other).'))));

      // ---- 2. Laboratorio ----
      const n = 150, r = Stats.rng(Stats.hashStr(T.id + 'diag'));
      const Z = Array.from({ length: n }, () => [r.normal(), r.normal(), r.normal()]);
      const xs0 = Z.map(([z]) => X.mean + X.sd * z), xl = Math.min(...xs0), xh = Math.max(...xs0);
      let prob = 'none', sev = 0.7, fixOn = false;
      const labBox = h('div', { class: 'diag-grid' }), labStats = h('div', { class: 'stats-row' }), fixBox = h('div');

      function makeData() {
        const sd = Y.sd * 0.7;
        let xs = [...xs0];
        let ys = xs.map((x, i) => {
          const [, z2, z3] = Z[i], u = (x - xl) / (xh - xl);
          let e = sd * z2;
          if (prob === 'hetero') e = sd * z2 * ((1 - sev) * 1 + sev * (0.15 + 3.2 * u * u));
          if (prob === 'skew') e = sd * ((1 - sev) * z2 + sev * (z3 * z3 - 1) / Math.SQRT2);
          let yv = Y.mean + X.beta * (x - X.mean) + e;
          if (prob === 'nonlin') yv -= sev * 1.4 * Y.sd * (((x - X.mean) / X.sd) ** 2 - 1) * 0.5 * Math.sign(X.beta || 1);
          return yv;
        });
        if (prob === 'infl') { const xo = xh + X.sd * (1 + 2 * sev); xs.push(xo); ys.push(Y.mean + X.beta * (xo - X.mean) - Math.sign(X.beta || 1) * Y.sd * (1 + 4 * sev)); }
        return { xs, ys };
      }

      function mini(title, tipObj, w = 420, H = 260) { return { title, tipObj, w, H }; }

      function drawLab() {
        const { xs, ys } = makeData();
        const D = diagnose(ys, [xs]);
        let D2 = null, xs2 = xs, ys2 = ys;
        if (fixOn && prob === 'nonlin') D2 = diagnose(ys, [xs, xs.map((x) => (x - X.mean) ** 2)]);
        if (fixOn && prob === 'infl') { xs2 = xs.slice(0, -1); ys2 = ys.slice(0, -1); D2 = diagnose(ys2, [xs2]); }
        const use = D2 && prob === 'nonlin' ? D2 : D; // residuos a mostrar
        labBox.innerHTML = '';
        const isOut = (i) => prob === 'infl' && i === xs.length - 1;

        // (a) datos + recta
        const yl = Math.min(...ys), yh = Math.max(...ys), xmax = Math.max(...xs);
        const a = chart({ w: 420, h: 260, m: { t: 10, r: 10, b: 38, l: 50 }, x: [xl, xmax], y: [yl, yh], xLabel: X.short, yLabel: Y.short });
        xs.forEach((x, i) => a.plot.appendChild(s('circle', { class: 'pt ' + (isOut(i) ? 'outlier' : 'ga faint'), cx: a.X(x), cy: a.Y(ys[i]), r: isOut(i) ? 6 : 2.6, tip: isOut(i) ? { tag: tx('Caso influyente', 'Influential case'), title: tx(`Distancia de Cook = ${F(D.cook[i], 2)}`, `Cook's distance = ${F(D.cook[i], 2)}`), body: tx('Lejos del resto en X (alto <i>leverage</i>) y lejos de la recta (residuo grande): esa combinación le da mucho poder para "tirar" la recta.', 'Far from the rest in X (high <i>leverage</i>) and far from the line (large residual): that combination gives it a lot of power to "pull" the line.') } : null })));
        const line = (M, cls, quad, tipObj) => {
          const pts = []; for (let i = 0; i <= 60; i++) { const x = xl + (xmax - xl) * i / 60; pts.push([a.X(x), a.Y(M.beta[0] + M.beta[1] * x + (quad ? M.beta[2] * (x - X.mean) ** 2 : 0))]); }
          a.plot.appendChild(s('path', { d: pathFrom(pts), class: cls, tip: tipObj }));
        };
        line(D.M, 'diag-fit', false, { tag: tx('Recta de MCO', 'OLS line'), title: tx(`Pendiente = ${F(D.M.beta[1], 3)}`, `Slope = ${F(D.M.beta[1], 3)}`), body: tx('El modelo lineal ajustado a todos los datos.', 'The linear model fitted to all the data.') });
        if (D2) line(D2.M, 'diag-fix', prob === 'nonlin', prob === 'nonlin'
          ? { tag: tx('Solución', 'Fix'), title: tx('Modelo con X²', 'Model with X²'), body: tx('Un término cuadrático permite que la relación se curve. Mira cómo el gráfico de residuos pierde su forma.', 'A quadratic term lets the relationship curve. Watch how the residual plot loses its shape.') }
          : { tag: tx('Solución', 'Fix'), title: tx(`Sin el caso influyente: pendiente = ${F(D2.M.beta[1], 3)}`, `Without the influential case: slope = ${F(D2.M.beta[1], 3)}`), body: tx(`Con el caso: ${F(D.M.beta[1], 3)}. Si un solo caso cambia tanto la conclusión, hay que revisarlo (¿error de digitación? ¿caso de otra población?) y reportar ambos resultados.`, `With the case: ${F(D.M.beta[1], 3)}. If a single case changes the conclusion this much, it must be checked (data-entry error? case from another population?) and both results reported.`) });
        labBox.appendChild(h('figure', { class: 'diag-fig' }, h('figcaption', { tip: { tag: tx('Gráfico 1', 'Plot 1'), title: tx('Datos y modelo', 'Data and model'), body: tx('El punto de partida: siempre mira los datos crudos antes que los números.', 'The starting point: always look at the raw data before the numbers.') } }, tx('1 · Datos y recta', '1 · Data and line')), a.svg));

        // (b) residuos vs ajustados
        const fit = use.M.fitted, res = use.M.resid;
        const b = chart({ w: 420, h: 260, m: { t: 10, r: 10, b: 38, l: 50 }, x: [Math.min(...fit), Math.max(...fit)], y: [Math.min(...res), Math.max(...res)], xLabel: 'valores ajustados (ŷ)', yLabel: 'residuos' });
        b.plot.appendChild(s('line', { class: 'mean-line thin', x1: b.X(Math.min(...fit)), x2: b.X(Math.max(...fit)), y1: b.Y(0), y2: b.Y(0) }));
        fit.forEach((f, i) => b.plot.appendChild(s('circle', { class: 'pt ' + (isOut(i) && use === D ? 'outlier' : 'ga faint'), cx: b.X(f), cy: b.Y(res[i]), r: 2.6 })));
        // suavizado por tramos
        const ord = fit.map((_, i) => i).sort((p, q) => fit[p] - fit[q]), nb = 8, sm = [];
        for (let kk = 0; kk < nb; kk++) { const idx = ord.slice(Math.floor(kk * ord.length / nb), Math.floor((kk + 1) * ord.length / nb)); sm.push([b.X(Stats.mean(idx.map((i) => fit[i]))), b.Y(Stats.mean(idx.map((i) => res[i])))]); }
        b.plot.appendChild(s('path', { d: pathFrom(sm), class: 'smooth', tip: { tag: tx('Tendencia de los residuos', 'Residual trend'), title: tx('Promedio de los residuos por tramos', 'Average of residuals by range'), body: tx('Si el modelo es lineal, esta línea debería quedar plana sobre el 0. Una curva (U o ∩) indica <b>no linealidad</b>.', 'If the model is linear, this line should stay flat over 0. A curve (U or ∩) indicates <b>nonlinearity</b>.') } }));
        labBox.appendChild(h('figure', { class: 'diag-fig' }, h('figcaption', { tip: { tag: tx('Gráfico 2', 'Plot 2'), title: tx('Residuos vs. ajustados', 'Residuals vs. fitted'), body: tx('<b>El gráfico más útil.</b> Lo ideal: una banda horizontal sin forma alrededor de 0.<br>• Curva → no linealidad.<br>• Embudo (se abre) → heterocedasticidad.<br>• Puntos aislados → casos atípicos.', '<b>The most useful plot.</b> Ideally: a shapeless horizontal band around 0.<br>• Curve → nonlinearity.<br>• Funnel (widening) → heteroscedasticity.<br>• Isolated points → outliers.') } }, '2 · Residuos vs. ajustados'), b.svg));

        // (c) Q-Q
        const sr = [...use.stdRes].sort((p, q) => p - q), N = sr.length, th = sr.map((_, i) => Stats.normInv((i + 0.5) / N));
        const lim = Math.max(3, ...sr.map(Math.abs)) * 1.02;
        const c = chart({ w: 420, h: 260, m: { t: 10, r: 10, b: 38, l: 50 }, x: [-3.2, 3.2], y: [-lim, lim], xLabel: tx('cuantiles teóricos (normal)', 'theoretical quantiles (normal)'), yLabel: 'residuos estandarizados' });
        c.plot.appendChild(s('line', { class: 'qq-line', x1: c.X(-3.2), x2: c.X(3.2), y1: c.Y(-3.2), y2: c.Y(3.2), tip: { tag: tx('Referencia', 'Reference'), title: tx('Diagonal', 'Diagonal'), body: tx('Si los residuos fueran exactamente normales, todos los puntos caerían sobre esta línea.', 'If the residuals were exactly normal, all points would fall on this line.') } }));
        sr.forEach((v, i) => c.plot.appendChild(s('circle', { class: 'pt ga faint', cx: c.X(th[i]), cy: c.Y(v), r: 2.6 })));
        labBox.appendChild(h('figure', { class: 'diag-fig' }, h('figcaption', { tip: { tag: tx('Gráfico 3', 'Plot 3'), title: tx('Gráfico Q-Q normal', 'Normal Q-Q plot'), body: tx('Compara los residuos ordenados con lo que esperaríamos de una normal.<br>• Puntos sobre la diagonal → normalidad.<br>• Extremo superior que se curva hacia arriba → asimetría positiva (cola larga a la derecha, típica de ingresos).<br>• Ambos extremos se alejan → colas pesadas.', 'Compares the sorted residuals with what we would expect from a normal.<br>• Points on the diagonal → normality.<br>• Upper end curving upward → positive skew (long right tail, typical of income).<br>• Both ends moving away → heavy tails.') } }, tx('3 · Q-Q de residuos', '3 · Q-Q of residuals')), c.svg));

        // (d) Cook
        const ck = D.cook, thr = 4 / ck.length, cmax = Math.max(thr * 1.5, ...ck);
        const d = chart({ w: 420, h: 260, m: { t: 10, r: 10, b: 38, l: 50 }, x: [0, ck.length], y: [0, cmax * 1.08], xLabel: tx('n° de observación', 'observation no.'), yLabel: tx('distancia de Cook', "Cook's distance") });
        d.plot.appendChild(s('line', { class: 'thr-line', x1: d.X(0), x2: d.X(ck.length), y1: d.Y(thr), y2: d.Y(thr), tip: { tag: tx('Umbral', 'Threshold'), title: `4/n = ${F(thr, 3)}`, body: tx('Regla práctica: casos sobre esta línea merecen revisión. No es una regla para eliminarlos automáticamente.', 'Rule of thumb: cases above this line deserve a check. It is not a rule for removing them automatically.') } }));
        ck.forEach((v, i) => d.plot.appendChild(s('line', { class: 'cook-bar' + (v > thr ? ' high' : ''), x1: d.X(i + 0.5), x2: d.X(i + 0.5), y1: d.Y(0), y2: d.Y(v),
          tip: v > thr ? { tag: tx('Caso a revisar', 'Case to check'), title: tx(`Observación ${i + 1}: Cook = ${F(v, 3)}`, `Observation ${i + 1}: Cook = ${F(v, 3)}`), body: tx(`Leverage = ${F(D.lev[i], 3)}, residuo = ${fy(D.M.resid[i])}. La distancia de Cook combina ambos: mide cuánto cambiarían <b>todas</b> las predicciones si se eliminara este caso.`, `Leverage = ${F(D.lev[i], 3)}, residual = ${fy(D.M.resid[i])}. Cook's distance combines both: it measures how much <b>all</b> predictions would change if this case were removed.`) } : null })));
        labBox.appendChild(h('figure', { class: 'diag-fig' }, h('figcaption', { tip: { tag: tx('Gráfico 4', 'Plot 4'), title: tx('Distancia de Cook', "Cook's distance"), body: tx('Una barra por caso: cuánto influye en el modelo. Valores mayores a 1 son siempre preocupantes; mayores a 4/n, dignos de revisión.', 'One bar per case: how much it influences the model. Values above 1 are always worrying; above 4/n, worth checking.') } }, '4 · Influencia (Cook)'), d.svg));

        // indicadores
        labStats.innerHTML = '';
        const Dm = D2 || D;
        labStats.append(
          App.stat(tx('Pendiente', 'Slope'), F(Dm.M.beta[1], 3) + (D2 && prob === 'infl' ? tx(` (con el caso: ${F(D.M.beta[1], 3)})`, ` (with the case: ${F(D.M.beta[1], 3)})`) : ''), { tag: tx('Coeficiente', 'Coefficient'), title: tx(`Efecto de ${X.short}`, `Effect of ${X.short}`), body: prob === 'nonlin' && D2 ? tx('Con X² centrado, β₁ es la pendiente en la media de X.', 'With centered X², β₁ is the slope at the mean of X.') : tx('Pendiente del modelo.', 'Slope of the model.') }),
          App.stat(tx('e.s. clásico', 'classical s.e.'), F(D.M.se[1], 3), { tag: tx('Error estándar', 'Standard error'), title: tx('Supone homocedasticidad', 'Assumes homoscedasticity'), body: tx('El que entrega por defecto lm() o regress.', 'The one lm() or regress gives by default.') }),
          h('div', { class: 'stat' + (prob === 'hetero' && fixOn ? ' hl' : ''), tip: { tag: tx('Error estándar robusto (HC1)', 'Robust standard error (HC1)'), title: F(D.seRob[1], 3), body: `No supone varianzas iguales. ${Math.abs(D.seRob[1] / D.M.se[1] - 1) > 0.15 ? tx(`Difiere ${F(Math.abs(D.seRob[1] / D.M.se[1] - 1) * 100, 0)}% del clásico: señal de heterocedasticidad.`, `It differs ${F(Math.abs(D.seRob[1] / D.M.se[1] - 1) * 100, 0)}% from the classical one: a sign of heteroscedasticity.`) : tx('Muy parecido al clásico: no hay señal de problema.', 'Very close to the classical one: no sign of a problem.')}` } }, h('div', { class: 'stat-v' }, F(D.seRob[1], 3)), h('div', { class: 'stat-l' }, 'e.s. robusto (HC1)')),
          App.stat(tx('Breusch-Pagan p', 'Breusch-Pagan p'), Stats.fmtP(D.bpP), { tag: tx('Prueba de heterocedasticidad', 'Heteroscedasticity test'), title: `χ² = ${F(D.bp, 2)}, p = ${Stats.fmtP(D.bpP)}`, body: tx('H₀: varianza constante. Un p pequeño indica heterocedasticidad.', 'H₀: constant variance. A small p indicates heteroscedasticity.') }),
          App.stat(tx('Asimetría de residuos', 'Residual skewness'), F(use.skew ?? D.skew, 2), { tag: tx('Forma', 'Shape'), title: tx('Coeficiente de asimetría', 'Skewness coefficient'), body: tx('Cerca de 0 = simétrico. Mayor a ~1 en valor absoluto = asimetría marcada.', 'Close to 0 = symmetric. Above ~1 in absolute value = marked skewness.') }),
          App.stat(tx('Cook máx.', 'Max Cook'), F(Math.max(...D.cook), 3), { tag: tx('Influencia', 'Influence'), title: tx('Caso más influyente', 'Most influential case'), body: tx(`Umbral 4/n = ${F(4 / D.cook.length, 3)}.`, `Threshold 4/n = ${F(4 / D.cook.length, 3)}.`) }));

        fixBox.innerHTML = '';
        const P = PROBLEMS[prob];
        const advice = {
          none: tx('Así se ven unos residuos sanos: nube sin forma en el gráfico 2, puntos sobre la diagonal en el 3 y ninguna barra destacada en el 4. Elige un problema para ver cómo cambia cada gráfico.', 'This is what healthy residuals look like: a shapeless cloud in plot 2, points on the diagonal in plot 3 and no standout bar in plot 4. Choose a problem to see how each plot changes.'),
          nonlin: tx('Mira el <b>gráfico 2</b>: los residuos forman una curva. El modelo lineal subestima en los extremos y sobreestima en el centro (o al revés).', 'Look at <b>plot 2</b>: the residuals form a curve. The linear model underestimates at the extremes and overestimates in the middle (or vice versa).'),
          hetero: tx('Mira el <b>gráfico 2</b>: los residuos se abren como un embudo. Compara el error estándar clásico con el robusto y revisa la prueba de Breusch-Pagan.', 'Look at <b>plot 2</b>: the residuals open up like a funnel. Compare the classical standard error with the robust one and check the Breusch-Pagan test.'),
          skew: tx('Mira el <b>gráfico 3</b>: el extremo superior se despega de la diagonal (cola larga a la derecha). Con n = 150 la inferencia es bastante robusta a esto; con muestras pequeñas convendría transformar Y (p. ej., logaritmo) o usar bootstrap.', 'Look at <b>plot 3</b>: the upper end peels away from the diagonal (long right tail). With n = 150 inference is fairly robust to this; with small samples it would be better to transform Y (e.g., log) or use the bootstrap.'),
          infl: tx('Mira el <b>gráfico 4</b>: un caso sobresale. En el gráfico 1 está lejos del resto en X y lejos de la recta.', 'Look at <b>plot 4</b>: one case stands out. In plot 1 it is far from the rest in X and far from the line.'),
        }[prob];
        fixBox.appendChild(callout(prob === 'none' ? 'ok' : 'warn', advice));
        if (P.fix) fixBox.appendChild(h('label', { class: 'fix-toggle' }, h('input', { type: 'checkbox', checked: fixOn, onchange: (e) => { fixOn = e.target.checked; drawLab(); } }), tx(' Aplicar solución: ', ' Apply fix: '), h('b', null, P.fix)));
      }

      el.appendChild(dcard(1, tx('Laboratorio de diagnóstico', 'Diagnostics lab'),
        lead(tx(`Datos simulados de ${n} ${T.pop.units} (${Y.short} según ${X.short}). Elige un problema, ajusta su intensidad y observa <b>en qué gráfico</b> aparece. Pasa el mouse por el título de cada gráfico para saber qué buscar.`, `Simulated data for ${n} ${T.pop.units} (${Y.short} by ${X.short}). Choose a problem, adjust its intensity and see <b>in which plot</b> it shows up. Hover over each plot's title to learn what to look for.`)),
        h('div', { class: 'controls' },
          h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, tx('Problema en los datos', 'Problem in the data')), select(Object.entries(PROBLEMS).map(([k, v]) => ({ value: k, label: v.label })), prob, (v) => { prob = v; fixOn = false; drawLab(); }, 'wide')),
          slider({ label: tx('Intensidad', 'Intensity'), min: 0, max: 1, step: 0.05, value: sev, fmt: (v) => F(v * 100, 0) + '%', onInput: (v) => { sev = v; drawLab(); } })),
        fixBox, labBox, labStats));
      drawLab();

      // ---- 3. Multicolinealidad ----
      const W = T.xs[1], mr = Stats.rng(Stats.hashStr(T.id + 'vif'));
      const MZ = Array.from({ length: 200 }, () => [mr.normal(), mr.normal(), mr.normal()]);
      let rho = 0.3;
      const vifBox = h('div');
      function drawVif() {
        vifBox.innerHTML = '';
        const x1 = MZ.map(([a]) => X.mean + X.sd * a), x2 = MZ.map(([a, b]) => W.mean + W.sd * (rho * a + Math.sqrt(1 - rho * rho) * b));
        const yy = MZ.map(([, , e], i) => Y.mean + X.beta * (x1[i] - X.mean) + W.beta * (x2[i] - W.mean) + Y.sd * 0.7 * e);
        const M = Stats.ols(yy, [x1, x2]), M0 = Stats.ols(yy, [x1, MZ.map(([, b]) => W.mean + W.sd * b)]);
        const rr = Stats.corr(x1, x2), vif = 1 / (1 - rr * rr);
        vifBox.appendChild(h('div', { class: 'stats-row' },
          App.stat(tx(`r entre ${X.short} y ${W.short}`, `r between ${X.short} and ${W.short}`), F(rr, 2), { tag: tx('Correlación entre predictores', 'Correlation between predictors'), title: F(rr, 3), body: tx('Mientras más correlacionados, más difícil separar el efecto de cada uno.', 'The more correlated they are, the harder it is to separate the effect of each.') }),
          h('div', { class: 'stat' + (vif > 5 ? ' bad' : ''), tip: { tag: tx('Factor de inflación de la varianza', 'Variance inflation factor'), title: `VIF = 1 / (1 − R²ⱼ) = ${F(vif, 2)}`, body: tx(`La varianza del coeficiente de ${X.short} es ${F(vif, 1)} veces la que tendría sin correlación entre predictores. Reglas habituales: VIF > 5 preocupante, > 10 grave.`, `The variance of the coefficient of ${X.short} is ${F(vif, 1)} times what it would be without correlation between predictors. Usual rules: VIF > 5 worrying, > 10 serious.`) } }, h('div', { class: 'stat-v' }, F(vif, 2)), h('div', { class: 'stat-l' }, 'VIF')),
          App.stat(tx(`e.s. de β(${X.short})`, `s.e. of β(${X.short})`), F(M.se[1], 3), { tag: tx('Error estándar', 'Standard error'), title: tx(`${F(M.se[1], 3)} (sin colinealidad: ~${F(M0.se[1], 3)})`, `${F(M.se[1], 3)} (without collinearity: ~${F(M0.se[1], 3)})`), body: tx(`√VIF = ${F(Math.sqrt(vif), 2)}: el error estándar se multiplica aproximadamente por este factor.`, `√VIF = ${F(Math.sqrt(vif), 2)}: the standard error is multiplied by roughly this factor.`) }),
          App.stat(`β(${X.short})`, F(M.beta[1], 3) + ` (real: ${F(X.beta, 3)})`, { tag: tx('Estimación', 'Estimate'), title: tx('Coeficiente estimado', 'Estimated coefficient'), body: tx('Con multicolinealidad alta, el coeficiente sigue siendo insesgado pero se vuelve inestable: puede variar mucho de una muestra a otra, e incluso cambiar de signo.', 'With high multicollinearity, the coefficient remains unbiased but becomes unstable: it can vary a lot from one sample to another, and even change sign.') })));
        const pct = Math.min(100, (Math.sqrt(vif) - 1) / (Math.sqrt(20) - 1) * 100);
        vifBox.appendChild(h('div', { class: 'vif-meter', tip: { tag: tx('Medidor', 'Gauge'), title: `VIF = ${F(vif, 1)}`, body: tx('Verde < 5 · amarillo 5–10 · rojo > 10.', 'Green < 5 · yellow 5–10 · red > 10.') } }, h('span', { class: 'vif-fill ' + (vif > 10 ? 'red' : vif > 5 ? 'yellow' : 'green'), style: { width: Math.max(2, pct) + '%' } })));
      }
      drawVif();
      el.appendChild(dcard(2, tx('Multicolinealidad: cuando los predictores se pisan', 'Multicollinearity: when predictors step on each other'),
        lead(tx(`Si ${X.short} y ${W.short} están muy correlacionadas, el modelo no puede distinguir bien cuál de las dos explica ${Y.short}. Aumenta la correlación y mira cómo crecen el VIF y el error estándar.`, `If ${X.short} and ${W.short} are highly correlated, the model cannot tell well which of the two explains ${Y.short}. Increase the correlation and watch the VIF and the standard error grow.`)),
        h('div', { class: 'controls' }, slider({ label: tx(`Correlación entre ${X.short} y ${W.short}`, `Correlation between ${X.short} and ${W.short}`), min: 0, max: 0.98, step: 0.01, value: rho, fmt: (v) => F(v, 2), onInput: (v) => { rho = v; drawVif(); } })),
        vifBox,
        callout('note', tx('¿Qué hacer? Si ambas variables son controles, a menudo nada: la multicolinealidad sólo afecta a las variables correlacionadas, no al resto del modelo. Si son de interés, se pueden combinar en un índice, elegir una, o aceptar que los datos no permiten separarlas.', 'What to do? If both variables are controls, often nothing: multicollinearity only affects the correlated variables, not the rest of the model. If they are of interest, they can be combined into an index, one can be chosen, or you can accept that the data do not allow separating them.'))));

      // ---- 4. Fórmulas y software ----
      el.appendChild(dcard(3, tx('Fórmulas y comandos', 'Formulas and commands'),
        h('div', { class: 'formula-pair' },
          h('div', null, h('div', { class: 'f-caption' }, tx('Distancia de Cook', "Cook's distance")), formula([
            { t: 'D<sub>i</sub>', title: tx('Influencia del caso i', 'Influence of case i'), body: tx('Cuánto cambian todas las predicciones al eliminar el caso i.', 'How much all predictions change when case i is removed.') }, ' = ',
            { t: '<span class="frac"><span>e<sub>i</sub>²</span><span>k·σ̂²</span></span>', title: tx('Residuo grande', 'Large residual'), body: tx('Componente de "atipicidad" en Y.', '"Outlyingness" component in Y.') }, ' · ',
            { t: '<span class="frac"><span>h<sub>ii</sub></span><span>(1 − h<sub>ii</sub>)²</span></span>', title: tx('Leverage (palanca)', 'Leverage'), body: tx('h<sub>ii</sub> mide qué tan lejos está el caso del centro de los X. Un caso con X extremo tiene mucha palanca.', 'h<sub>ii</sub> measures how far the case is from the center of the X. A case with extreme X has a lot of leverage.') }])),
          h('div', null, h('div', { class: 'f-caption' }, 'VIF'), formula([
            { t: 'VIF<sub>j</sub>', title: tx('Factor de inflación', 'Inflation factor'), body: tx('Para el predictor j.', 'For predictor j.') }, ' = ',
            { t: '<span class="frac"><span>1</span><span>1 − R<sub>j</sub>²</span></span>', title: 'R²ⱼ', body: tx('R² de una regresión del predictor j sobre todos los demás predictores.', 'R² of a regression of predictor j on all the other predictors.') }]))),
        h('div', { class: 'f-caption' }, tx('Errores estándar robustos (sándwich, HC1)', 'Robust standard errors (sandwich, HC1)')),
        formula([
          { t: 'V̂', title: tx('Varianza robusta de los coeficientes', 'Robust variance of the coefficients'), body: tx('Válida aunque la varianza de los errores cambie entre casos.', 'Valid even if the error variance changes across cases.') }, ' = ',
          { t: '<span class="frac"><span>n</span><span>n − k</span></span>', title: tx('Corrección HC1', 'HC1 correction'), body: tx('Ajuste por grados de libertad (la opción ", robust" de Stata).', 'Degrees-of-freedom adjustment (Stata\'s ", robust" option).') },
          { t: '(X′X)<sup>−1</sup>', title: tx('Pan', 'Bread'), body: tx('Lo mismo que en MCO clásico.', 'The same as in classical OLS.') },
          { t: 'X′ diag(e<sub>i</sub>²) X', title: tx('Relleno', 'Filling'), body: tx('Usa el residuo al cuadrado de cada caso en vez de una varianza común σ².', 'Uses the squared residual of each case instead of a common variance σ².') },
          { t: '(X′X)<sup>−1</sup>', title: tx('Pan', 'Bread'), body: tx('Por eso se llama estimador "sándwich".', 'That is why it is called the "sandwich" estimator.') }]),
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R'), h('pre', { class: 'code' }, tx(`m <- lm(${Y.v} ~ ${X.v} + ${W.v}, data = encuesta)\nplot(m)                      # 4 gráficos de diagnóstico\nlmtest::bptest(m)            # Breusch-Pagan\ncar::vif(m)                  # VIF\nlmtest::coeftest(m, vcov = sandwich::vcovHC(m, type = "HC1"))\ncooks.distance(m)`, `m <- lm(${Y.v} ~ ${X.v} + ${W.v}, data = survey)\nplot(m)                      # 4 diagnostic plots\nlmtest::bptest(m)            # Breusch-Pagan\ncar::vif(m)                  # VIF\nlmtest::coeftest(m, vcov = sandwich::vcovHC(m, type = "HC1"))\ncooks.distance(m)`))),
          h('div', null, h('div', { class: 'f-caption' }, tx('Stata', 'Stata')), h('pre', { class: 'code' }, tx(`reg ${Y.v} ${X.v} ${W.v}\nrvfplot, yline(0)            // residuos vs ajustados\nestat hettest                // Breusch-Pagan\nestat vif\nreg ${Y.v} ${X.v} ${W.v}, robust  // e.s. robustos\npredict cook, cooksd\nqnorm r                      // Q-Q (tras predict r, rstandard)`, `reg ${Y.v} ${X.v} ${W.v}\nrvfplot, yline(0)            // residuals vs fitted\nestat hettest                // Breusch-Pagan\nestat vif\nreg ${Y.v} ${X.v} ${W.v}, robust  // robust s.e.\npredict cook, cooksd\nqnorm r                      // Q-Q (after predict r, rstandard)`))))));

      el.appendChild(exercise({
        question: tx(`Al revisar un modelo de ${Y.short}, el gráfico de residuos vs. ajustados muestra que la dispersión de los residuos <b>aumenta</b> a medida que crecen los valores ajustados (forma de embudo). ¿Qué es lo más adecuado?`, `When checking a model of ${Y.short}, the residuals vs. fitted plot shows that the spread of the residuals <b>increases</b> as the fitted values grow (funnel shape). What is most appropriate?`),
        options: shuffle([
          { text: tx('Usar errores estándar robustos: los coeficientes siguen siendo válidos, pero los e.s. clásicos no.', 'Use robust standard errors: the coefficients are still valid, but the classical s.e. are not.'), correct: true, why: tx('La heterocedasticidad no sesga los coeficientes, pero invalida los errores estándar clásicos. Los e.s. robustos lo corrigen.', 'Heteroscedasticity does not bias the coefficients, but it invalidates the classical standard errors. Robust s.e. fix that.') },
          { text: tx('Eliminar los casos con residuos más grandes.', 'Remove the cases with the largest residuals.'), why: tx('Eliminar casos para "arreglar" el gráfico distorsiona los datos. Los casos sólo se revisan si hay razones sustantivas.', 'Removing cases to "fix" the plot distorts the data. Cases are only reviewed if there are substantive reasons.') },
          { text: tx('Nada: es un problema de normalidad y n es grande.', 'Nothing: it is a normality problem and n is large.'), why: tx('El embudo indica heterocedasticidad, no falta de normalidad, y n grande no la corrige.', 'The funnel indicates heteroscedasticity, not non-normality, and a large n does not fix it.') },
          { text: tx('Agregar más predictores hasta que desaparezca.', 'Add more predictors until it disappears.'), why: tx('Agregar variables sin justificación teórica no es una solución, y puede no resolverlo.', 'Adding variables without theoretical justification is not a solution, and may not solve it.') },
        ], 91),
      }));
    },
  });
})();
