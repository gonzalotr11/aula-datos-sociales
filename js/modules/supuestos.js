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
    none: { label: 'Ninguno (datos "sanos")', fix: null },
    nonlin: { label: 'Relación no lineal', fix: 'Agregar un término cuadrático (X²)' },
    hetero: { label: 'Heterocedasticidad', fix: 'Usar errores estándar robustos' },
    skew: { label: 'Residuos asimétricos (no normales)', fix: null },
    infl: { label: 'Un caso muy influyente', fix: 'Comparar el modelo sin ese caso' },
  };

  register({
    id: 'supuestos',
    subtitle: (T) => `Un modelo de regresión entrega números aunque sus supuestos no se cumplan. Este módulo enseña a <b>revisar</b> si podemos confiar en ellos, mirando sobre todo los <b>residuos</b> del modelo de ${T.y.short}.`,
    render(el, T) {
      const Y = T.y, X = T.xs[0], fy = (v) => F(v, Math.max(1, Y.dec));

      // ---- 1. Los supuestos ----
      const A = [
        ['L', 'Linealidad', `La relación entre ${X.short} y ${Y.short} es (aproximadamente) una recta.`, 'Los coeficientes resumen mal la relación: pueden subestimarla o incluso invertir su sentido en algunos tramos.', 'Gráfico de residuos vs. valores ajustados: debería verse una nube sin forma.', 'Agregar términos cuadráticos, transformar variables o usar categorías.'],
        ['I', 'Independencia', `Cada ${T.pop.unit} aporta información independiente de los demás.`, 'Los errores estándar quedan subestimados: exceso de confianza y demasiados resultados "significativos".', 'Pensar en el diseño: ¿hay agrupación (escuelas, barrios, hogares) o mediciones repetidas en el tiempo?', 'Modelos multinivel (módulo 5.1), errores estándar agrupados (cluster) o modelos de series de tiempo.'],
        ['N', 'Normalidad de los residuos', 'Los errores siguen una distribución aproximadamente normal.', 'Con muestras pequeñas, los valores p e intervalos pueden ser imprecisos. Con muestras grandes importa poco (teorema central del límite).', 'Gráfico Q-Q: los puntos deberían seguir la diagonal.', 'Transformar Y (por ejemplo, logaritmo de ingresos), bootstrap, o confiar en n grande.'],
        ['E', 'Igualdad de varianzas (homocedasticidad)', 'La dispersión de los residuos es similar para todos los valores de X.', 'Los coeficientes siguen siendo insesgados, pero los errores estándar clásicos son incorrectos.', 'Residuos vs. ajustados con forma de embudo; prueba de Breusch-Pagan.', 'Errores estándar robustos (HC1, HC3): la solución más usada en ciencias sociales.'],
      ];
      el.appendChild(dcard(1, 'Los cuatro supuestos: L·I·N·E',
        lead('Una regla mnemotécnica útil. Pasa el mouse sobre cada uno para ver qué pasa si falla, cómo detectarlo y qué hacer.'),
        h('div', { class: 'line-grid' }, A.map(([l, name, what, broken, detect, fix]) => h('div', { class: 'line-item', tip: { tag: 'Supuesto', title: name, body: `${what}<br><br><b>Si no se cumple:</b> ${broken}<br><b>Cómo detectarlo:</b> ${detect}<br><b>Qué hacer:</b> ${fix}` } },
          h('span', { class: 'line-letter' }, l), h('strong', null, name), h('small', null, what)))),
        callout('note', 'Además de estos supuestos, conviene revisar dos problemas de los datos: <b>casos influyentes</b> (un caso que mueve todo el modelo) y <b>multicolinealidad</b> (predictores demasiado correlacionados entre sí).')));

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
        xs.forEach((x, i) => a.plot.appendChild(s('circle', { class: 'pt ' + (isOut(i) ? 'outlier' : 'ga faint'), cx: a.X(x), cy: a.Y(ys[i]), r: isOut(i) ? 6 : 2.6, tip: isOut(i) ? { tag: 'Caso influyente', title: `Distancia de Cook = ${F(D.cook[i], 2)}`, body: 'Lejos del resto en X (alto <i>leverage</i>) y lejos de la recta (residuo grande): esa combinación le da mucho poder para "tirar" la recta.' } : null })));
        const line = (M, cls, quad, tipObj) => {
          const pts = []; for (let i = 0; i <= 60; i++) { const x = xl + (xmax - xl) * i / 60; pts.push([a.X(x), a.Y(M.beta[0] + M.beta[1] * x + (quad ? M.beta[2] * (x - X.mean) ** 2 : 0))]); }
          a.plot.appendChild(s('path', { d: pathFrom(pts), class: cls, tip: tipObj }));
        };
        line(D.M, 'diag-fit', false, { tag: 'Recta de MCO', title: `Pendiente = ${F(D.M.beta[1], 3)}`, body: 'El modelo lineal ajustado a todos los datos.' });
        if (D2) line(D2.M, 'diag-fix', prob === 'nonlin', prob === 'nonlin'
          ? { tag: 'Solución', title: 'Modelo con X²', body: 'Un término cuadrático permite que la relación se curve. Mira cómo el gráfico de residuos pierde su forma.' }
          : { tag: 'Solución', title: `Sin el caso influyente: pendiente = ${F(D2.M.beta[1], 3)}`, body: `Con el caso: ${F(D.M.beta[1], 3)}. Si un solo caso cambia tanto la conclusión, hay que revisarlo (¿error de digitación? ¿caso de otra población?) y reportar ambos resultados.` });
        labBox.appendChild(h('figure', { class: 'diag-fig' }, h('figcaption', { tip: { tag: 'Gráfico 1', title: 'Datos y modelo', body: 'El punto de partida: siempre mira los datos crudos antes que los números.' } }, '1 · Datos y recta'), a.svg));

        // (b) residuos vs ajustados
        const fit = use.M.fitted, res = use.M.resid;
        const b = chart({ w: 420, h: 260, m: { t: 10, r: 10, b: 38, l: 50 }, x: [Math.min(...fit), Math.max(...fit)], y: [Math.min(...res), Math.max(...res)], xLabel: 'valores ajustados (ŷ)', yLabel: 'residuos' });
        b.plot.appendChild(s('line', { class: 'mean-line thin', x1: b.X(Math.min(...fit)), x2: b.X(Math.max(...fit)), y1: b.Y(0), y2: b.Y(0) }));
        fit.forEach((f, i) => b.plot.appendChild(s('circle', { class: 'pt ' + (isOut(i) && use === D ? 'outlier' : 'ga faint'), cx: b.X(f), cy: b.Y(res[i]), r: 2.6 })));
        // suavizado por tramos
        const ord = fit.map((_, i) => i).sort((p, q) => fit[p] - fit[q]), nb = 8, sm = [];
        for (let kk = 0; kk < nb; kk++) { const idx = ord.slice(Math.floor(kk * ord.length / nb), Math.floor((kk + 1) * ord.length / nb)); sm.push([b.X(Stats.mean(idx.map((i) => fit[i]))), b.Y(Stats.mean(idx.map((i) => res[i])))]); }
        b.plot.appendChild(s('path', { d: pathFrom(sm), class: 'smooth', tip: { tag: 'Tendencia de los residuos', title: 'Promedio de los residuos por tramos', body: 'Si el modelo es lineal, esta línea debería quedar plana sobre el 0. Una curva (U o ∩) indica <b>no linealidad</b>.' } }));
        labBox.appendChild(h('figure', { class: 'diag-fig' }, h('figcaption', { tip: { tag: 'Gráfico 2', title: 'Residuos vs. ajustados', body: '<b>El gráfico más útil.</b> Lo ideal: una banda horizontal sin forma alrededor de 0.<br>• Curva → no linealidad.<br>• Embudo (se abre) → heterocedasticidad.<br>• Puntos aislados → casos atípicos.' } }, '2 · Residuos vs. ajustados'), b.svg));

        // (c) Q-Q
        const sr = [...use.stdRes].sort((p, q) => p - q), N = sr.length, th = sr.map((_, i) => Stats.normInv((i + 0.5) / N));
        const lim = Math.max(3, ...sr.map(Math.abs)) * 1.02;
        const c = chart({ w: 420, h: 260, m: { t: 10, r: 10, b: 38, l: 50 }, x: [-3.2, 3.2], y: [-lim, lim], xLabel: 'cuantiles teóricos (normal)', yLabel: 'residuos estandarizados' });
        c.plot.appendChild(s('line', { class: 'qq-line', x1: c.X(-3.2), x2: c.X(3.2), y1: c.Y(-3.2), y2: c.Y(3.2), tip: { tag: 'Referencia', title: 'Diagonal', body: 'Si los residuos fueran exactamente normales, todos los puntos caerían sobre esta línea.' } }));
        sr.forEach((v, i) => c.plot.appendChild(s('circle', { class: 'pt ga faint', cx: c.X(th[i]), cy: c.Y(v), r: 2.6 })));
        labBox.appendChild(h('figure', { class: 'diag-fig' }, h('figcaption', { tip: { tag: 'Gráfico 3', title: 'Gráfico Q-Q normal', body: 'Compara los residuos ordenados con lo que esperaríamos de una normal.<br>• Puntos sobre la diagonal → normalidad.<br>• Extremo superior que se curva hacia arriba → asimetría positiva (cola larga a la derecha, típica de ingresos).<br>• Ambos extremos se alejan → colas pesadas.' } }, '3 · Q-Q de residuos'), c.svg));

        // (d) Cook
        const ck = D.cook, thr = 4 / ck.length, cmax = Math.max(thr * 1.5, ...ck);
        const d = chart({ w: 420, h: 260, m: { t: 10, r: 10, b: 38, l: 50 }, x: [0, ck.length], y: [0, cmax * 1.08], xLabel: 'n° de observación', yLabel: 'distancia de Cook' });
        d.plot.appendChild(s('line', { class: 'thr-line', x1: d.X(0), x2: d.X(ck.length), y1: d.Y(thr), y2: d.Y(thr), tip: { tag: 'Umbral', title: `4/n = ${F(thr, 3)}`, body: 'Regla práctica: casos sobre esta línea merecen revisión. No es una regla para eliminarlos automáticamente.' } }));
        ck.forEach((v, i) => d.plot.appendChild(s('line', { class: 'cook-bar' + (v > thr ? ' high' : ''), x1: d.X(i + 0.5), x2: d.X(i + 0.5), y1: d.Y(0), y2: d.Y(v),
          tip: v > thr ? { tag: 'Caso a revisar', title: `Observación ${i + 1}: Cook = ${F(v, 3)}`, body: `Leverage = ${F(D.lev[i], 3)}, residuo = ${fy(D.M.resid[i])}. La distancia de Cook combina ambos: mide cuánto cambiarían <b>todas</b> las predicciones si se eliminara este caso.` } : null })));
        labBox.appendChild(h('figure', { class: 'diag-fig' }, h('figcaption', { tip: { tag: 'Gráfico 4', title: 'Distancia de Cook', body: 'Una barra por caso: cuánto influye en el modelo. Valores mayores a 1 son siempre preocupantes; mayores a 4/n, dignos de revisión.' } }, '4 · Influencia (Cook)'), d.svg));

        // indicadores
        labStats.innerHTML = '';
        const Dm = D2 || D;
        labStats.append(
          App.stat('Pendiente', F(Dm.M.beta[1], 3) + (D2 && prob === 'infl' ? ` (con el caso: ${F(D.M.beta[1], 3)})` : ''), { tag: 'Coeficiente', title: `Efecto de ${X.short}`, body: prob === 'nonlin' && D2 ? 'Con X² centrado, β₁ es la pendiente en la media de X.' : 'Pendiente del modelo.' }),
          App.stat('e.s. clásico', F(D.M.se[1], 3), { tag: 'Error estándar', title: 'Supone homocedasticidad', body: 'El que entrega por defecto lm() o regress.' }),
          h('div', { class: 'stat' + (prob === 'hetero' && fixOn ? ' hl' : ''), tip: { tag: 'Error estándar robusto (HC1)', title: F(D.seRob[1], 3), body: `No supone varianzas iguales. ${Math.abs(D.seRob[1] / D.M.se[1] - 1) > 0.15 ? `Difiere ${F(Math.abs(D.seRob[1] / D.M.se[1] - 1) * 100, 0)}% del clásico: señal de heterocedasticidad.` : 'Muy parecido al clásico: no hay señal de problema.'}` } }, h('div', { class: 'stat-v' }, F(D.seRob[1], 3)), h('div', { class: 'stat-l' }, 'e.s. robusto (HC1)')),
          App.stat('Breusch-Pagan p', Stats.fmtP(D.bpP), { tag: 'Prueba de heterocedasticidad', title: `χ² = ${F(D.bp, 2)}, p = ${Stats.fmtP(D.bpP)}`, body: 'H₀: varianza constante. Un p pequeño indica heterocedasticidad.' }),
          App.stat('Asimetría de residuos', F(use.skew ?? D.skew, 2), { tag: 'Forma', title: 'Coeficiente de asimetría', body: 'Cerca de 0 = simétrico. Mayor a ~1 en valor absoluto = asimetría marcada.' }),
          App.stat('Cook máx.', F(Math.max(...D.cook), 3), { tag: 'Influencia', title: 'Caso más influyente', body: `Umbral 4/n = ${F(4 / D.cook.length, 3)}.` }));

        fixBox.innerHTML = '';
        const P = PROBLEMS[prob];
        const advice = {
          none: 'Así se ven unos residuos sanos: nube sin forma en el gráfico 2, puntos sobre la diagonal en el 3 y ninguna barra destacada en el 4. Elige un problema para ver cómo cambia cada gráfico.',
          nonlin: 'Mira el <b>gráfico 2</b>: los residuos forman una curva. El modelo lineal subestima en los extremos y sobreestima en el centro (o al revés).',
          hetero: 'Mira el <b>gráfico 2</b>: los residuos se abren como un embudo. Compara el error estándar clásico con el robusto y revisa la prueba de Breusch-Pagan.',
          skew: 'Mira el <b>gráfico 3</b>: el extremo superior se despega de la diagonal (cola larga a la derecha). Con n = 150 la inferencia es bastante robusta a esto; con muestras pequeñas convendría transformar Y (p. ej., logaritmo) o usar bootstrap.',
          infl: 'Mira el <b>gráfico 4</b>: un caso sobresale. En el gráfico 1 está lejos del resto en X y lejos de la recta.',
        }[prob];
        fixBox.appendChild(callout(prob === 'none' ? 'ok' : 'warn', advice));
        if (P.fix) fixBox.appendChild(h('label', { class: 'fix-toggle' }, h('input', { type: 'checkbox', checked: fixOn, onchange: (e) => { fixOn = e.target.checked; drawLab(); } }), ' Aplicar solución: ', h('b', null, P.fix)));
      }

      el.appendChild(dcard(1, 'Laboratorio de diagnóstico',
        lead(`Datos simulados de ${n} ${T.pop.units} (${Y.short} según ${X.short}). Elige un problema, ajusta su intensidad y observa <b>en qué gráfico</b> aparece. Pasa el mouse por el título de cada gráfico para saber qué buscar.`),
        h('div', { class: 'controls' },
          h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, 'Problema en los datos'), select(Object.entries(PROBLEMS).map(([k, v]) => ({ value: k, label: v.label })), prob, (v) => { prob = v; fixOn = false; drawLab(); }, 'wide')),
          slider({ label: 'Intensidad', min: 0, max: 1, step: 0.05, value: sev, fmt: (v) => F(v * 100, 0) + '%', onInput: (v) => { sev = v; drawLab(); } })),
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
          App.stat(`r entre ${X.short} y ${W.short}`, F(rr, 2), { tag: 'Correlación entre predictores', title: F(rr, 3), body: 'Mientras más correlacionados, más difícil separar el efecto de cada uno.' }),
          h('div', { class: 'stat' + (vif > 5 ? ' bad' : ''), tip: { tag: 'Factor de inflación de la varianza', title: `VIF = 1 / (1 − R²ⱼ) = ${F(vif, 2)}`, body: `La varianza del coeficiente de ${X.short} es ${F(vif, 1)} veces la que tendría sin correlación entre predictores. Reglas habituales: VIF > 5 preocupante, > 10 grave.` } }, h('div', { class: 'stat-v' }, F(vif, 2)), h('div', { class: 'stat-l' }, 'VIF')),
          App.stat(`e.s. de β(${X.short})`, F(M.se[1], 3), { tag: 'Error estándar', title: `${F(M.se[1], 3)} (sin colinealidad: ~${F(M0.se[1], 3)})`, body: `√VIF = ${F(Math.sqrt(vif), 2)}: el error estándar se multiplica aproximadamente por este factor.` }),
          App.stat(`β(${X.short})`, F(M.beta[1], 3) + ` (real: ${F(X.beta, 3)})`, { tag: 'Estimación', title: 'Coeficiente estimado', body: 'Con multicolinealidad alta, el coeficiente sigue siendo insesgado pero se vuelve inestable: puede variar mucho de una muestra a otra, e incluso cambiar de signo.' })));
        const pct = Math.min(100, (Math.sqrt(vif) - 1) / (Math.sqrt(20) - 1) * 100);
        vifBox.appendChild(h('div', { class: 'vif-meter', tip: { tag: 'Medidor', title: `VIF = ${F(vif, 1)}`, body: 'Verde < 5 · amarillo 5–10 · rojo > 10.' } }, h('span', { class: 'vif-fill ' + (vif > 10 ? 'red' : vif > 5 ? 'yellow' : 'green'), style: { width: Math.max(2, pct) + '%' } })));
      }
      drawVif();
      el.appendChild(dcard(2, 'Multicolinealidad: cuando los predictores se pisan',
        lead(`Si ${X.short} y ${W.short} están muy correlacionadas, el modelo no puede distinguir bien cuál de las dos explica ${Y.short}. Aumenta la correlación y mira cómo crecen el VIF y el error estándar.`),
        h('div', { class: 'controls' }, slider({ label: `Correlación entre ${X.short} y ${W.short}`, min: 0, max: 0.98, step: 0.01, value: rho, fmt: (v) => F(v, 2), onInput: (v) => { rho = v; drawVif(); } })),
        vifBox,
        callout('note', '¿Qué hacer? Si ambas variables son controles, a menudo nada: la multicolinealidad sólo afecta a las variables correlacionadas, no al resto del modelo. Si son de interés, se pueden combinar en un índice, elegir una, o aceptar que los datos no permiten separarlas.')));

      // ---- 4. Fórmulas y software ----
      el.appendChild(dcard(3, 'Fórmulas y comandos',
        h('div', { class: 'formula-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'Distancia de Cook'), formula([
            { t: 'D<sub>i</sub>', title: 'Influencia del caso i', body: 'Cuánto cambian todas las predicciones al eliminar el caso i.' }, ' = ',
            { t: '<span class="frac"><span>e<sub>i</sub>²</span><span>k·σ̂²</span></span>', title: 'Residuo grande', body: 'Componente de "atipicidad" en Y.' }, ' · ',
            { t: '<span class="frac"><span>h<sub>ii</sub></span><span>(1 − h<sub>ii</sub>)²</span></span>', title: 'Leverage (palanca)', body: 'h<sub>ii</sub> mide qué tan lejos está el caso del centro de los X. Un caso con X extremo tiene mucha palanca.' }])),
          h('div', null, h('div', { class: 'f-caption' }, 'VIF'), formula([
            { t: 'VIF<sub>j</sub>', title: 'Factor de inflación', body: 'Para el predictor j.' }, ' = ',
            { t: '<span class="frac"><span>1</span><span>1 − R<sub>j</sub>²</span></span>', title: 'R²ⱼ', body: 'R² de una regresión del predictor j sobre todos los demás predictores.' }]))),
        h('div', { class: 'f-caption' }, 'Errores estándar robustos (sándwich, HC1)'),
        formula([
          { t: 'V̂', title: 'Varianza robusta de los coeficientes', body: 'Válida aunque la varianza de los errores cambie entre casos.' }, ' = ',
          { t: '<span class="frac"><span>n</span><span>n − k</span></span>', title: 'Corrección HC1', body: 'Ajuste por grados de libertad (la opción ", robust" de Stata).' },
          { t: '(X′X)<sup>−1</sup>', title: 'Pan', body: 'Lo mismo que en MCO clásico.' },
          { t: 'X′ diag(e<sub>i</sub>²) X', title: 'Relleno', body: 'Usa el residuo al cuadrado de cada caso en vez de una varianza común σ².' },
          { t: '(X′X)<sup>−1</sup>', title: 'Pan', body: 'Por eso se llama estimador "sándwich".' }]),
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R'), h('pre', { class: 'code' }, `m <- lm(${Y.v} ~ ${X.v} + ${W.v}, data = encuesta)\nplot(m)                      # 4 gráficos de diagnóstico\nlmtest::bptest(m)            # Breusch-Pagan\ncar::vif(m)                  # VIF\nlmtest::coeftest(m, vcov = sandwich::vcovHC(m, type = "HC1"))\ncooks.distance(m)`)),
          h('div', null, h('div', { class: 'f-caption' }, 'Stata'), h('pre', { class: 'code' }, `reg ${Y.v} ${X.v} ${W.v}\nrvfplot, yline(0)            // residuos vs ajustados\nestat hettest                // Breusch-Pagan\nestat vif\nreg ${Y.v} ${X.v} ${W.v}, robust  // e.s. robustos\npredict cook, cooksd\nqnorm r                      // Q-Q (tras predict r, rstandard)`)))));

      el.appendChild(exercise({
        question: `Al revisar un modelo de ${Y.short}, el gráfico de residuos vs. ajustados muestra que la dispersión de los residuos <b>aumenta</b> a medida que crecen los valores ajustados (forma de embudo). ¿Qué es lo más adecuado?`,
        options: shuffle([
          { text: 'Usar errores estándar robustos: los coeficientes siguen siendo válidos, pero los e.s. clásicos no.', correct: true, why: 'La heterocedasticidad no sesga los coeficientes, pero invalida los errores estándar clásicos. Los e.s. robustos lo corrigen.' },
          { text: 'Eliminar los casos con residuos más grandes.', why: 'Eliminar casos para "arreglar" el gráfico distorsiona los datos. Los casos sólo se revisan si hay razones sustantivas.' },
          { text: 'Nada: es un problema de normalidad y n es grande.', why: 'El embudo indica heterocedasticidad, no falta de normalidad, y n grande no la corrige.' },
          { text: 'Agregar más predictores hasta que desaparezca.', why: 'Agregar variables sin justificación teórica no es una solución, y puede no resolverlo.' },
        ], 91),
      }));
    },
  });
})();
