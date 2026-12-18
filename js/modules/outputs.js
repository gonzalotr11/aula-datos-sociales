(function () {
  'use strict';
  const { h, card, lead, register, callout } = App;
  const F = Stats.fmt;

  // ---------- formato "de software" (punto decimal, como R y Stata) ----------
  const en = (x, d) => (isFinite(x) ? x.toFixed(d) : 'NA');
  function rP(p) { // como format.pval de R
    if (p < 2.2e-16) return '< 2e-16';
    if (p < 1e-4) return p.toExponential(2).replace('e-', 'e-').replace(/e-(\d)$/, 'e-0$1');
    return p.toPrecision(3).replace(/^0\.0*$/, '0');
  }
  const pad = (s, n) => String(s).padStart(n);
  const padR = (s, n) => String(s).padEnd(n);
  function abbrev(v, n = 12) { return v.length <= n ? v : v.slice(0, n - 3) + '~' + v.slice(-2); }

  /** Una línea del output: arreglo de [texto, tip?] */
  function line(...segs) {
    return h('div', { class: 'out-line' }, segs.map((sg) => {
      if (typeof sg === 'string') return h('span', null, sg);
      const [txt, t, cls] = sg;
      return h('span', { class: 'tok ' + (cls || ''), tip: t ? { tag: t.tag || 'Output', title: t.title, body: t.body } : null }, txt);
    }));
  }
  const sigWord = (p) => (p < 0.05 ? `Como p < 0,05, el coeficiente es <b>estadísticamente significativo</b> al 5%: es poco probable observar un efecto así si en la población fuera 0.` : `Como p ≥ 0,05, <b>no</b> es estadísticamente significativo al 5%: no podemos descartar que en la población el efecto sea 0.`);

  function regTips(T, M) {
    const Y = T.y, names = T.xs.map((x) => x.v).concat([T.group.v]);
    const rowName = (j) => (j === 0 ? '(Intercept)' : names[j - 1]);
    const label = (j) => (j === 0 ? 'el intercepto' : j === 4 ? `la dummy ${T.group.v}` : T.xs[j - 1].short);
    const est = (j) => {
      if (j === 0) return { tag: 'Estimate', title: `Intercepto = ${F(M.beta[0], 3)}`, body: `${Y.short} predicho cuando todos los predictores valen 0 y el grupo es "${T.group.a}". Rara vez tiene una interpretación sustantiva por sí mismo.` };
      if (j === 4) return { tag: 'Estimate', title: `${T.group.v} = ${F(M.beta[4], 3)}`, body: `Diferencia promedio en ${Y.short} entre ${T.group.b} (1) y ${T.group.a} (0, categoría de referencia), <b>manteniendo constantes</b> los demás predictores: ${F(M.beta[4], 2)} ${Y.unit}.` };
      const x = T.xs[j - 1];
      return { tag: 'Estimate (coeficiente β)', title: `${x.v} = ${F(M.beta[j], 3)}`, body: `Por cada unidad adicional de <b>${x.name}</b>, ${Y.short} ${M.beta[j] >= 0 ? 'aumenta' : 'disminuye'} en promedio <b>${F(Math.abs(M.beta[j]), 2)} ${Y.unit}</b>, manteniendo constantes las demás variables.` };
    };
    const se = (j) => ({ tag: 'Std. Error', title: `Error estándar = ${F(M.se[j], 3)}`, body: `Cuánto variaría la estimación de ${label(j)} de una muestra a otra. Mientras más pequeño respecto del coeficiente, más precisa la estimación. Se usa para construir el valor t y el intervalo de confianza.` });
    const tv = (j) => ({ tag: 't value', title: `t = ${F(M.beta[j], 3)} / ${F(M.se[j], 3)} = ${F(M.tvals[j], 2)}`, body: `Coeficiente dividido por su error estándar: a cuántos errores estándar está la estimación del 0. Como regla práctica, |t| > 2 suele indicar significancia al 5%.` });
    const pv = (j) => ({ tag: 'Pr(>|t|) · valor p', title: `p = ${Stats.fmtP(M.pvals[j])}`, body: `Probabilidad de obtener un t tan extremo como ${F(M.tvals[j], 2)} si el verdadero coeficiente de ${label(j)} fuera 0. ${sigWord(M.pvals[j])}` });
    const st = (j) => ({ tag: 'Códigos de significancia', title: Stats.stars(M.pvals[j]) || '(sin estrellas)', body: '*** p < 0,001 · ** p < 0,01 · * p < 0,05 · . p < 0,1. Son un atajo visual; mejor leer el valor p y el tamaño del efecto.' });
    const ci = (j) => ({ tag: 'Intervalo de confianza 95%', title: `${F(M.ci[j][0], 3)} a ${F(M.ci[j][1], 3)}`, body: `Rango de valores plausibles para el coeficiente poblacional de ${label(j)}. ${M.ci[j][0] > 0 || M.ci[j][1] < 0 ? 'No incluye el 0: consistente con un efecto significativo.' : 'Incluye el 0: no podemos descartar ausencia de efecto.'}` });
    return { rowName, est, se, tv, pv, st, ci, names };
  }

  // ---------- R: summary(lm()) ----------
  function rLm(T, M) {
    const Y = T.y, t = regTips(T, M);
    const W = Math.max(11, ...t.names.map((n) => n.length)) + 1;
    const L = [];
    L.push(line(['Call:', { tag: 'Encabezado', title: 'La llamada al modelo', body: 'Repite el comando que se ejecutó, para que sepas qué modelo estás leyendo.' }]));
    L.push(line(['lm', { tag: 'Función', title: 'lm = linear model', body: 'Función de R para estimar regresiones lineales por Mínimos Cuadrados Ordinarios (MCO).' }], '(formula = ',
      [Y.v, { tag: 'Fórmula', title: `Variable dependiente: ${Y.v}`, body: `${Y.name}. Va a la izquierda del ~.` }, 'tok-y'],
      [' ~ ', { tag: 'Fórmula', title: 'El símbolo ~', body: 'Se lee "en función de". A la izquierda la dependiente, a la derecha los predictores separados por +.' }],
      [t.names.join(' + '), { tag: 'Fórmula', title: 'Predictores', body: `Las variables independientes: ${T.xs.map((x) => x.name).join(', ')} y ${T.group.name} (dummy).` }, 'tok-x'],
      ', data = encuesta)'));
    L.push(line(''));
    L.push(line(['Residuals:', { tag: 'Residuos', title: 'Resumen de los residuos', body: 'Residuo = valor observado − valor predicho. Este resumen permite revisar rápidamente si los errores son aproximadamente simétricos alrededor de 0.' }]));
    const q = M.residQ, qn = ['Min', '1Q', 'Median', '3Q', 'Max'];
    const qTips = [
      'El caso que el modelo más <b>sobreestima</b> (predice mucho más de lo observado).',
      '25% de los residuos son menores que este valor.',
      'La mediana de los residuos. Si está cerca de 0, los errores están centrados.',
      '75% de los residuos son menores que este valor. Compara |1Q| con |3Q|: si son parecidos, hay simetría.',
      'El caso que el modelo más <b>subestima</b>.',
    ];
    L.push(line(qn.map((n) => pad(n, 9)).join(' ')));
    L.push(line(...q.flatMap((v, i) => [[pad(en(v, 2), 9), { tag: 'Residuos', title: `${qn[i]} = ${F(v, 2)}`, body: qTips[i] }], ' '])));
    L.push(line(''));
    L.push(line('Coefficients:'));
    L.push(line(padR('', W),
      [pad('Estimate', 10), { tag: 'Columna', title: 'Estimate', body: 'El coeficiente estimado (β) de cada variable: el cambio esperado en Y por unidad de X.' }],
      [pad('Std. Error', 11), { tag: 'Columna', title: 'Std. Error', body: 'Error estándar de cada coeficiente: su incertidumbre.' }],
      [pad('t value', 8), { tag: 'Columna', title: 't value', body: 'Estimate ÷ Std. Error.' }],
      [pad('Pr(>|t|)', 10), { tag: 'Columna', title: 'Pr(>|t|)', body: 'Valor p bilateral de la prueba H₀: β = 0.' }]));
    for (let j = 0; j < M.beta.length; j++) {
      L.push(line(
        [padR(t.rowName(j), W), j === 0 ? { tag: 'Fila', title: 'Intercepto', body: 'La constante β₀ del modelo.' } : { tag: 'Fila', title: t.rowName(j), body: j === 4 ? `Variable dicotómica: 1 = ${T.group.b}, 0 = ${T.group.a}.` : T.xs[j - 1].name + ' (' + T.xs[j - 1].unit + ').' }, 'tok-x'],
        [pad(en(M.beta[j], 3), 10), t.est(j), 'tok-coef'],
        [pad(en(M.se[j], 3), 11), t.se(j)],
        [pad(en(M.tvals[j], 2), 8), t.tv(j)],
        [pad(rP(M.pvals[j]), 10), t.pv(j), M.pvals[j] < 0.05 ? 'tok-sig' : ''],
        [' ' + padR(Stats.stars(M.pvals[j]), 3), t.st(j)]));
    }
    L.push(line('---'));
    L.push(line(['Signif. codes:  0 ‘***’ 0.001 ‘**’ 0.01 ‘*’ 0.05 ‘.’ 0.1 ‘ ’ 1', { tag: 'Leyenda', title: 'Códigos de significancia', body: 'Umbrales de valor p asociados a cada símbolo de la última columna.' }]));
    L.push(line(''));
    L.push(line(['Residual standard error: ', { tag: 'Ajuste', title: 'Error estándar residual (σ̂)', body: `Desviación estándar de los residuos: en promedio, las predicciones se alejan unos ${F(M.sigma, 1)} ${Y.unit} del valor real.` }],
      [en(M.sigma, 2), { tag: 'Ajuste', title: `σ̂ = ${F(M.sigma, 2)} ${Y.unit}`, body: 'En las mismas unidades que la variable dependiente. Más pequeño = mejores predicciones.' }],
      ' on ', [String(M.df), { tag: 'Grados de libertad', title: `n − k = ${M.n} − ${M.k} = ${M.df}`, body: `Observaciones (${M.n}) menos parámetros estimados (${M.k}, incluido el intercepto).` }], ' degrees of freedom'));
    L.push(line('Multiple R-squared:  ', [en(M.r2, 4), { tag: 'Ajuste', title: `R² = ${F(M.r2, 4)}`, body: `El modelo explica el <b>${F(M.r2 * 100, 1)}%</b> de la variación de ${Y.short}. Nunca baja al agregar variables, aunque sean irrelevantes.` }],
      ',\tAdjusted R-squared:  ', [en(M.adjR2, 4), { tag: 'Ajuste', title: `R² ajustado = ${F(M.adjR2, 4)}`, body: 'Versión del R² que penaliza por el número de predictores. Útil para comparar modelos con distinta cantidad de variables.' }]));
    L.push(line('F-statistic: ', [en(M.F, 2), { tag: 'Prueba global', title: `F = ${F(M.F, 2)}`, body: 'Prueba si el modelo en su conjunto explica algo: H₀ dice que <b>todos</b> los coeficientes (salvo el intercepto) son 0.' }],
      ' on ', [`${M.dfModel} and ${M.df} DF`, { tag: 'Grados de libertad', title: `${M.dfModel} y ${M.df}`, body: `${M.dfModel} predictores (numerador) y ${M.df} gl residuales (denominador).` }],
      ',  p-value: ', [rP(M.pF), { tag: 'Prueba global', title: `p = ${Stats.fmtP(M.pF)}`, body: M.pF < 0.05 ? 'Rechazamos que todos los coeficientes sean 0: el modelo tiene capacidad explicativa.' : 'No hay evidencia de que el modelo explique algo.' }, M.pF < 0.05 ? 'tok-sig' : '']));
    return L;
  }

  // ---------- Stata: regress ----------
  function stataReg(T, M) {
    const Y = T.y, t = regTips(T, M);
    const mss = M.tss - M.rss, dfm = M.dfModel, dft = M.n - 1;
    const L = [];
    const anovaTip = (k) => ({ tag: 'Tabla ANOVA', ...k });
    L.push(line(['      Source |', anovaTip({ title: 'Fuente de variación', body: 'Stata descompone la variación total de Y en una parte explicada por el modelo y otra residual.' })], '       SS           df       MS      ', ['Number of obs   =', { tag: 'Muestra', title: 'Número de observaciones', body: 'Casos usados en la estimación (sin datos faltantes).' }], pad(M.n, 10)));
    L.push(line('-------------+----------------------------------   ', ['F(' + dfm + ', ' + M.df + ')', { tag: 'Prueba global', title: 'Estadístico F y sus gl', body: 'Prueba conjunta de que todos los coeficientes (salvo la constante) son 0.' }], padR('', 10 - String(dfm).length - String(M.df).length) + '=', [pad(en(M.F, 2), 10), { tag: 'Prueba global', title: `F = ${F(M.F, 2)}`, body: 'MS del modelo ÷ MS residual.' }]));
    L.push(line(['       Model |', anovaTip({ title: 'Model', body: 'Variación explicada por los predictores.' })], [pad(en(mss, 1), 12), anovaTip({ title: `SS modelo = ${F(mss, 1)}`, body: 'Suma de cuadrados explicada: Σ(ŷ − ȳ)².' })], pad(dfm, 10), [pad(en(mss / dfm, 1), 12), anovaTip({ title: 'MS modelo', body: 'SS ÷ gl: variación explicada promedio por predictor.' })], '   ', ['Prob > F        =', { tag: 'Prueba global', title: 'Valor p de la prueba F', body: M.pF < 0.05 ? 'p < 0,05: el modelo, en conjunto, es significativo.' : 'No significativo.' }], pad(en(M.pF, 4), 10)));
    L.push(line(['    Residual |', anovaTip({ title: 'Residual', body: 'Variación que el modelo no logra explicar.' })], [pad(en(M.rss, 1), 12), anovaTip({ title: `SS residual = ${F(M.rss, 1)}`, body: 'Suma de los residuos al cuadrado: Σ(y − ŷ)². MCO elige los coeficientes que hacen este número lo más pequeño posible.' })], pad(M.df, 10), [pad(en(M.rss / M.df, 1), 12), anovaTip({ title: 'MS residual', body: 'Varianza de los residuos; su raíz es el Root MSE.' })], '   ', ['R-squared       =', { tag: 'Ajuste', title: `R² = ${F(M.r2, 4)}`, body: `SS modelo ÷ SS total: el ${F(M.r2 * 100, 1)}% de la variación de ${Y.short} es explicada.` }], pad(en(M.r2, 4), 10)));
    L.push(line('-------------+----------------------------------   ', ['Adj R-squared   =', { tag: 'Ajuste', title: 'R² ajustado', body: 'Penaliza por el número de predictores.' }], pad(en(M.adjR2, 4), 10)));
    L.push(line(['       Total |', anovaTip({ title: 'Total', body: 'Variación total de Y alrededor de su media.' })], [pad(en(M.tss, 1), 12), anovaTip({ title: 'SS total', body: 'Σ(y − ȳ)² = SS modelo + SS residual.' })], pad(dft, 10), pad(en(M.tss / dft, 1), 12), '   ', ['Root MSE        =', { tag: 'Ajuste', title: `Root MSE = ${F(M.sigma, 2)}`, body: `Error típico de predicción, en ${Y.unit}. Equivale al "Residual standard error" de R.` }], pad(en(M.sigma, 2), 10)));
    L.push(line(''));
    L.push(line('------------------------------------------------------------------------------'));
    L.push(line([pad(abbrev(Y.v), 12), { tag: 'Dependiente', title: Y.v, body: Y.name }, 'tok-y'], ' | ', ['Coefficient', { tag: 'Columna', title: 'Coefficient', body: 'Coeficiente estimado (β).' }], '  ', ['Std. err.', { tag: 'Columna', title: 'Std. err.', body: 'Error estándar del coeficiente.' }], '      ', ['t', { tag: 'Columna', title: 't', body: 'Coeficiente ÷ error estándar.' }], '    ', ['P>|t|', { tag: 'Columna', title: 'P>|t|', body: 'Valor p bilateral. Stata muestra 0.000 cuando p < 0,0005.' }], '     ', ['[95% conf. interval]', { tag: 'Columna', title: 'Intervalo de confianza 95%', body: 'Límites inferior y superior para cada coeficiente.' }]));
    L.push(line('-------------+----------------------------------------------------------------'));
    const order = [1, 2, 3, 4, 0];
    order.forEach((j) => {
      const nm = j === 0 ? '_cons' : t.names[j - 1];
      L.push(line([pad(abbrev(nm), 12), j === 0 ? { tag: 'Fila', title: '_cons', body: 'La constante (intercepto). Stata la pone al final.' } : { tag: 'Fila', title: nm, body: (j === 4 ? `Dummy: 1 = ${T.group.b}, 0 = ${T.group.a}.` : T.xs[j - 1].name) + (nm.length > 12 ? ' Stata abrevia los nombres largos con ~.' : '') }, 'tok-x'], ' | ',
        [pad(en(M.beta[j], 4), 11), t.est(j), 'tok-coef'], [pad(en(M.se[j], 4), 11), t.se(j)], [pad(en(M.tvals[j], 2), 9), t.tv(j)],
        [pad(en(M.pvals[j], 3), 8), t.pv(j), M.pvals[j] < 0.05 ? 'tok-sig' : ''], '    ', [pad(en(M.ci[j][0], 4), 10) + ' ' + pad(en(M.ci[j][1], 4), 10), t.ci(j)]));
    });
    L.push(line('------------------------------------------------------------------------------'));
    return L;
  }

  // ---------- R: t.test ----------
  function rT(T) {
    const data = Themes.generate(T, 300, Stats.hashStr(T.id + 'reg'));
    const a = data.filter((r) => r.g === 0).map((r) => r.y), b = data.filter((r) => r.g === 1).map((r) => r.y);
    const R = Stats.tTestWelch(b, a); // R: grupo 0 − grupo 1
    const Y = T.y, L = [];
    L.push(line(''));
    L.push(line(['\tWelch Two Sample t-test', { tag: 'Encabezado', title: 'Prueba t de Welch', body: 'Versión de la t de Student que no asume varianzas iguales en ambos grupos. Es la opción por defecto de R.' }]));
    L.push(line(''));
    L.push(line('data:  ', [`${Y.v} by ${T.group.v}`, { tag: 'Datos', title: `${Y.v} según ${T.group.v}`, body: `Comparamos ${Y.name} entre los grupos de ${T.group.name} (0 = ${T.group.a}, 1 = ${T.group.b}).` }, 'tok-y']));
    L.push(line('t = ', [en(R.t, 4), { tag: 'Estadístico', title: `t = ${F(R.t, 3)}`, body: `Diferencia de medias (grupo 0 − grupo 1) dividida por su error estándar. El signo ${R.t < 0 ? 'negativo indica que el grupo 0 (' + T.group.a + ') tiene una media menor' : 'positivo indica que el grupo 0 (' + T.group.a + ') tiene una media mayor'}.` }, 'tok-coef'],
      ', df = ', [en(R.df, 2), { tag: 'Grados de libertad', title: `gl = ${F(R.df, 2)}`, body: 'Grados de libertad de Welch: pueden tener decimales.' }],
      ', p-value = ', [rP(R.p), { tag: 'Valor p', title: `p = ${Stats.fmtP(R.p)}`, body: R.p < 0.05 ? 'Rechazamos H₀: las medias difieren significativamente.' : 'No rechazamos H₀.' }, R.p < 0.05 ? 'tok-sig' : '']));
    L.push(line(['alternative hypothesis: true difference in means between group 0 and group 1 is not equal to 0', { tag: 'Hipótesis', title: 'H₁ bilateral', body: 'La alternativa: la diferencia poblacional de medias no es 0. Para una prueba unilateral se usa alternative = "less" o "greater".' }]));
    L.push(line(['95 percent confidence interval:', { tag: 'IC', title: 'Intervalo de confianza para la diferencia', body: 'Rango plausible para μ₀ − μ₁.' }]));
    L.push(line(' ', [en(R.ci[0], 4) + ' ' + en(R.ci[1], 4), { tag: 'IC 95%', title: `${F(R.ci[0], 2)} a ${F(R.ci[1], 2)}`, body: R.ci[0] > 0 || R.ci[1] < 0 ? 'No incluye el 0: diferencia significativa.' : 'Incluye el 0.' }]));
    L.push(line(['sample estimates:', { tag: 'Estimaciones', title: 'Medias de cada grupo', body: '' }]));
    L.push(line('mean in group 0 mean in group 1 '));
    L.push(line([pad(en(R.mb, 3), 15), { tag: 'Media', title: `${T.group.a}: ${F(R.mb, 2)}`, body: `Promedio de ${Y.short} en ${T.group.a} (n = ${a.length}).` }], ' ', [pad(en(R.ma, 3), 15), { tag: 'Media', title: `${T.group.b}: ${F(R.ma, 2)}`, body: `Promedio de ${Y.short} en ${T.group.b} (n = ${b.length}).` }]));
    return L;
  }

  // ---------- R: chisq.test ----------
  function rChi(T) {
    const data = Themes.generate(T, 300, Stats.hashStr(T.id + 'reg'));
    const tab = App.crossTab(data, T), R = Stats.chiSquare(tab);
    const L = [];
    const w = Math.max(...T.cat1.levels.map((l) => l.length), T.cat1.v.length) + 1;
    L.push(line('> ', ['table(' + T.cat1.v + ', ' + T.cat2.v + ')', { tag: 'Comando', title: 'Tabla de contingencia', body: 'Cruza las dos variables: filas = ' + T.cat1.name + ', columnas = ' + T.cat2.name + '.' }]));
    L.push(line(padR('', w) + T.cat2.v));
    L.push(line(padR(T.cat1.v, w), ...[T.cat2.no, T.cat2.yes].map((c) => pad(c, Math.max(c.length, 6) + 1))));
    T.cat1.levels.forEach((l, i) => L.push(line(padR(l, w), ...[0, 1].map((j) => {
      const c = [T.cat2.no, T.cat2.yes][j];
      return [pad(tab[i][j], Math.max(c.length, 6) + 1), { tag: 'Frecuencia observada', title: `${l} · ${c}: ${tab[i][j]}`, body: `Esperado bajo independencia: ${F(R.expected[i][j], 1)}. Residuo estandarizado: ${F((tab[i][j] - R.expected[i][j]) / Math.sqrt(R.expected[i][j]), 2)}.` }];
    }))));
    L.push(line(''));
    L.push(line(['\tPearson\'s Chi-squared test', { tag: 'Encabezado', title: 'Prueba χ² de Pearson', body: 'Prueba de independencia entre dos variables categóricas.' }]));
    L.push(line(''));
    L.push(line('data:  ', ['table(' + T.cat1.v + ', ' + T.cat2.v + ')', { tag: 'Datos', title: 'La tabla analizada', body: '' }]));
    L.push(line('X-squared = ', [en(R.chi2, 3), { tag: 'Estadístico', title: `χ² = ${F(R.chi2, 3)}`, body: 'Suma de (O − E)²/E sobre todas las celdas.' }, 'tok-coef'],
      ', df = ', [String(R.df), { tag: 'Grados de libertad', title: `(${tab.length} − 1) × (2 − 1) = ${R.df}`, body: '' }],
      ', p-value = ', [rP(R.p), { tag: 'Valor p', title: `p = ${Stats.fmtP(R.p)}`, body: R.p < 0.05 ? `Rechazamos la independencia: ${T.cat1.name} y ${T.cat2.name} están asociadas. Revisa los residuos (pasa el mouse sobre la tabla) para ver dónde está la asociación.` : 'No hay evidencia de asociación.' }, R.p < 0.05 ? 'tok-sig' : '']));
    return L;
  }

  // ---------- R: summary(glm(..., family = binomial)) ----------
  function rLogit(T) {
    const { M, X } = App.fitLogit(T);
    const names = [X.v, T.group.v], ev = T.cat2.event;
    const W = Math.max(11, ...names.map((n) => n.length)) + 1;
    const L = [];
    L.push(line('Call:'));
    L.push(line(['glm', { tag: 'Función', title: 'glm = generalized linear model', body: 'Modelos lineales generalizados: extienden la regresión a resultados no continuos.' }], '(formula = ',
      [T.cat2.v, { tag: 'Fórmula', title: `Dependiente: ${T.cat2.v} (0/1)`, body: `1 = ${T.cat2.yes}, 0 = ${T.cat2.no}. El modelo estima la probabilidad de ${ev}.` }, 'tok-y'], ' ~ ',
      [names.join(' + '), { tag: 'Fórmula', title: 'Predictores', body: `${X.name} y ${T.group.name} (dummy).` }, 'tok-x'], ', ',
      ['family = binomial', { tag: 'Familia', title: 'family = binomial', body: 'Indica que la dependiente es 0/1 y que se usa el enlace <b>logit</b> por defecto: esto es lo que convierte un glm en una regresión logística.' }], ', data = encuesta)'));
    L.push(line(''));
    L.push(line(['Deviance Residuals: ', { tag: 'Residuos', title: 'Residuos de devianza', body: 'El análogo logit de los residuos. Versiones recientes de R ya no los imprimen.' }]));
    L.push(line(['Min', '1Q', 'Median', '3Q', 'Max'].map((n) => pad(n, 9)).join(' ')));
    L.push(line(...M.devQ.flatMap((v) => [[pad(en(v, 3), 9), { tag: 'Residuos', title: F(v, 3), body: 'Cuantiles de los residuos de devianza.' }], ' '])));
    L.push(line(''));
    L.push(line('Coefficients:'));
    L.push(line(padR('', W), [pad('Estimate', 10), { tag: 'Columna', title: 'Estimate (log-odds)', body: 'Coeficientes en escala <b>log-odds</b>. Para obtener razones de odds hay que aplicar exp(): <code>exp(coef(modelo))</code>.' }],
      [pad('Std. Error', 11), { tag: 'Columna', title: 'Std. Error', body: 'Error estándar del coeficiente.' }],
      [pad('z value', 8), { tag: 'Columna', title: 'z value', body: 'Estimate ÷ Std. Error. En logit se usa la normal (z), no la t: por eso dice "z" y no "t".' }],
      [pad('Pr(>|z|)', 10), { tag: 'Columna', title: 'Pr(>|z|)', body: 'Valor p de la prueba de Wald: H₀: β = 0.' }]));
    for (let j = 0; j < 3; j++) {
      const nm = j === 0 ? '(Intercept)' : names[j - 1];
      const estTip = j === 0 ? { tag: 'Estimate', title: `Intercepto = ${F(M.beta[0], 3)}`, body: `Log-odds de ${ev} cuando ${X.short} = 0 y grupo = ${T.group.a}. Equivale a una probabilidad de ${Stats.pctFmt(Stats.logistic(M.beta[0]))}.` }
        : j === 1 ? { tag: 'Estimate (log-odds)', title: `${X.v} = ${F(M.beta[1], 3)} → OR = ${F(M.or[1], 3)}`, body: `${M.beta[1] >= 0 ? 'Positivo' : 'Negativo'}: más ${X.short} ${M.beta[1] >= 0 ? 'aumenta' : 'reduce'} la probabilidad de ${ev}. Cada unidad adicional multiplica los odds por e^${F(M.beta[1], 3)} = <b>${F(M.or[1], 3)}</b>.` }
          : { tag: 'Estimate (log-odds)', title: `${T.group.v} = ${F(M.beta[2], 3)} → OR = ${F(M.or[2], 3)}`, body: `Los odds de ${ev} en ${T.group.b} son <b>${F(M.or[2], 2)} veces</b> los de ${T.group.a}, con igual ${X.short}.` };
      L.push(line([padR(nm, W), null, 'tok-x'], [pad(en(M.beta[j], 4), 10), estTip, 'tok-coef'], [pad(en(M.se[j], 4), 11), { tag: 'Std. Error', title: F(M.se[j], 4), body: 'Incertidumbre del coeficiente.' }],
        [pad(en(M.z[j], 2), 8), { tag: 'z value', title: `z = ${F(M.z[j], 2)}`, body: 'Coeficiente dividido por su error estándar.' }],
        [pad(rP(M.pvals[j]), 10), { tag: 'Valor p', title: Stats.fmtP(M.pvals[j]), body: sigWord(M.pvals[j]) }, M.pvals[j] < 0.05 ? 'tok-sig' : ''], ' ' + Stats.stars(M.pvals[j])));
    }
    L.push(line('---'));
    L.push(line('Signif. codes:  0 ‘***’ 0.001 ‘**’ 0.01 ‘*’ 0.05 ‘.’ 0.1 ‘ ’ 1'));
    L.push(line(''));
    L.push(line(['(Dispersion parameter for binomial family taken to be 1)', { tag: 'Nota técnica', title: 'Parámetro de dispersión', body: 'En la familia binomial la varianza queda determinada por p, así que se fija en 1. Puedes ignorar esta línea en logit.' }]));
    L.push(line(''));
    L.push(line(['    Null deviance: ', { tag: 'Ajuste', title: 'Devianza nula', body: 'Devianza de un modelo sólo con intercepto (la misma probabilidad para todos).' }], [en(M.nullDeviance, 2), null], ' on ', String(M.n - 1), ' degrees of freedom'));
    L.push(line(['Residual deviance: ', { tag: 'Ajuste', title: 'Devianza residual', body: `Devianza del modelo. La reducción (${F(M.nullDeviance - M.deviance, 1)}) se compara con una χ² con ${M.k - 1} gl para probar si el modelo mejora al nulo.` }], [en(M.deviance, 2), null], ' on ', String(M.n - M.k), ' degrees of freedom'));
    L.push(line(['AIC: ', { tag: 'Ajuste', title: 'AIC', body: 'Para comparar modelos: menor es mejor.' }], en(M.aic, 2)));
    L.push(line(''));
    L.push(line(['Number of Fisher Scoring iterations: 4', { tag: 'Nota técnica', title: 'Iteraciones', body: 'El algoritmo de máxima verosimilitud converge en unas pocas iteraciones. Si el número es muy grande (>25), puede haber problemas como separación perfecta.' }]));
    return L;
  }

  // ---------- Stata: margins, dydx(*) ----------
  function stataMargins(T) {
    const R = App.margins(T), X = R.X, ev = T.cat2.event, L = [];
    const sd = (v, d) => { const s = v.toFixed(d); return s.replace(/^(-?)0\./, '$1.'); }; // Stata omite el 0 inicial
    L.push(line('. ', ['margins, dydx(*)', { tag: 'Comando', title: 'margins, dydx(*)', body: 'Pide el efecto marginal (dy/dx) de <b>todas</b> las variables del último modelo. Por defecto Stata calcula el <b>promedio</b> sobre la muestra (AME). Con la opción <code>atmeans</code> calcularía el MEM.' }]));
    L.push(line(''));
    L.push(line(['Average marginal effects', { tag: 'Encabezado', title: 'Efectos marginales promedio (AME)', body: 'Promedio de los efectos de cada observación, cada una con sus valores reales.' }], '                                Number of obs = ', [pad(R.n, 5), { tag: 'Muestra', title: 'Casos', body: 'Observaciones sobre las que se promedian los efectos.' }]));
    L.push(line(['Model VCE: OIM', { tag: 'Nota técnica', title: 'Matriz de varianzas', body: 'Errores estándar a partir de la matriz de información observada (OIM) del modelo logit.' }]));
    L.push(line(''));
    L.push(line(['Expression: Pr(' + T.cat2.v + '), predict()', { tag: 'Expresión', title: `Escala: probabilidad de ${ev}`, body: 'Los efectos se expresan en la escala de <b>probabilidad</b> (no log-odds). Por eso se leen como puntos porcentuales al multiplicar por 100.' }, 'tok-y']));
    L.push(line(['dy/dx wrt:  ' + X.v + ' 1.' + T.group.v, { tag: 'Variables', title: 'Respecto de qué variables', body: `"1.${T.group.v}" indica que ${T.group.v} es una variable de factor (dicotómica): su efecto es un <b>cambio discreto</b> desde la categoría base (0 = ${T.group.a}).` }, 'tok-x']));
    L.push(line(''));
    L.push(line('------------------------------------------------------------------------------'));
    L.push(line('             |', ['            Delta-method', { tag: 'Columna', title: 'Método delta', body: 'Los errores estándar se obtienen con el método delta, porque el efecto marginal es una función no lineal de los coeficientes.' }]));
    L.push(line('             |      ', ['dy/dx', { tag: 'Columna', title: 'dy/dx', body: 'Cambio en la probabilidad por unidad de X (o cambio discreto para factores).' }], '   std. err.      z    P>|z|     [95% conf. interval]'));
    L.push(line('-------------+----------------------------------------------------------------'));
    [[abbrev(X.v), 0, `En promedio, una unidad más de ${X.short} cambia la probabilidad de ${ev} en <b>${F(R.ame[0].est * 100, 2)} puntos porcentuales</b>.`],
      [abbrev('1.' + T.group.v), 1, `En promedio, pertenecer a ${T.group.b} en vez de ${T.group.a} cambia la probabilidad de ${ev} en <b>${F(R.ame[1].est * 100, 2)} puntos porcentuales</b>.`]].forEach(([nm, j, body]) => {
      const r = R.ame[j];
      L.push(line([pad(nm, 12), { tag: 'Fila', title: nm, body: j ? `Dicotómica: ${T.group.b} vs. ${T.group.a} (base).` : X.name }, 'tok-x'], ' | ',
        [pad(sd(r.est, 7), 10), { tag: 'dy/dx (AME)', title: `${F(r.est, 4)} = ${F(r.est * 100, 2)} pp`, body }, 'tok-coef'],
        [pad(sd(r.se, 7), 11), { tag: 'Error estándar', title: F(r.se, 4), body: 'Incertidumbre del efecto marginal (método delta).' }],
        [pad(r.z.toFixed(2), 9), { tag: 'z', title: F(r.z, 2), body: 'Efecto ÷ error estándar.' }],
        [pad(r.p.toFixed(3), 8), { tag: 'Valor p', title: Stats.fmtP(r.p), body: sigWord(r.p) }, r.p < 0.05 ? 'tok-sig' : ''], '    ',
        [pad(sd(r.ci[0], 7), 10) + ' ' + pad(sd(r.ci[1], 7), 10), { tag: 'IC 95%', title: `${F(r.ci[0] * 100, 2)} a ${F(r.ci[1] * 100, 2)} pp`, body: r.ci[0] > 0 || r.ci[1] < 0 ? 'No incluye el 0.' : 'Incluye el 0.' }]));
    });
    L.push(line('------------------------------------------------------------------------------'));
    L.push(line(['Note: dy/dx for factor levels is the discrete change from the base level.', { tag: 'Nota', title: 'Cambio discreto', body: 'Para variables de factor, Stata no calcula una derivada sino la diferencia entre la probabilidad con la categoría 1 y con la base.' }]));
    return L;
  }

  register({
    id: 'outputs', group: 'tools', icon: 'search', blurb: 'Interpreta salidas de R y Stata', title: 'Lector de outputs', kicker: 'Herramienta',
    subtitle: 'Los programas estadísticos entregan tablas densas. Pasa el mouse sobre <b>cualquier número o palabra</b> para saber qué significa, con la interpretación aplicada a tu tema.',
    render(el, T) {
      const { M } = App.fitTheme(T);
      const views = [
        ['rlm', 'Regresión · R', () => rLm(T, M), `Salida de <code>summary(lm(...))</code> en R para el modelo de ${T.y.short}.`],
        ['stata', 'Regresión · Stata', () => stataReg(T, M), `El mismo modelo, como lo muestra el comando <code>regress</code> de Stata. Compara: ¡los números son los mismos!`],
        ['rt', 't de Student · R', () => rT(T), `Salida de <code>t.test(${T.y.v} ~ ${T.group.v})</code>.`],
        ['rchi', 'Chi cuadrado · R', () => rChi(T), `Salida de <code>chisq.test(table(${T.cat1.v}, ${T.cat2.v}))</code>.`],
        ['rlogit', 'Logit · R', () => rLogit(T), `Salida de <code>summary(glm(${T.cat2.v} ~ ..., family = binomial))</code>: regresión logística.`],
        ['margins', 'Efectos marginales · Stata', () => stataMargins(T), `Salida de <code>margins, dydx(*)</code> en Stata después de un modelo logit: efectos en puntos de probabilidad.`],
      ];
      let cur = 'rlm';
      const desc = h('p', { class: 'muted' }), pre = h('div', { class: 'output' });
      const tabs = h('div', { class: 'seg' });
      function show(id) {
        cur = id;
        const v = views.find((x) => x[0] === id);
        tabs.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.id === id));
        desc.innerHTML = v[3];
        pre.innerHTML = '';
        v[2]().forEach((ln) => pre.appendChild(ln));
      }
      views.forEach(([id, label]) => tabs.appendChild(h('button', { type: 'button', 'data-id': id, onclick: () => show(id) }, label)));
      el.appendChild(card(null, tabs, desc, pre,
        h('div', { class: 'legend' }, h('span', { class: 'lg tok-coef' }, 'estimaciones'), h('span', { class: 'lg tok-sig' }, 'significativo (p < 0,05)'), h('span', { class: 'lg tok-x' }, 'variables'))));
      el.appendChild(callout('tip', `<b>Cómo leer una regresión en 4 pasos:</b> (1) mira el <b>signo</b> del coeficiente (¿sube o baja Y?); (2) su <b>magnitud</b> en las unidades de ${T.y.short}; (3) su <b>valor p</b> o intervalo de confianza; (4) el <b>R²</b> para ver cuánto explica el modelo en conjunto.`));
      show(cur);
    },
  });
})();
