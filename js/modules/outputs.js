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
  const sigWord = (p) => (p < 0.05 ? tx(`Como p < 0,05, el coeficiente es <b>estadísticamente significativo</b> al 5%: es poco probable observar un efecto así si en la población fuera 0.`, `Since p < 0.05, the coefficient is <b>statistically significant</b> at 5%: an effect like this would be unlikely if it were 0 in the population.`) : tx(`Como p ≥ 0,05, <b>no</b> es estadísticamente significativo al 5%: no podemos descartar que en la población el efecto sea 0.`, `Since p ≥ 0.05, it is <b>not</b> statistically significant at 5%: we cannot rule out that the effect is 0 in the population.`));

  function regTips(T, M) {
    const Y = T.y, names = T.xs.map((x) => x.v).concat([T.group.v]);
    const rowName = (j) => (j === 0 ? '(Intercept)' : names[j - 1]);
    const label = (j) => (j === 0 ? tx('el intercepto', 'the intercept') : j === 4 ? tx(`la dummy ${T.group.v}`, `the dummy ${T.group.v}`) : T.xs[j - 1].short);
    const est = (j) => {
      if (j === 0) return { tag: 'Estimate', title: tx(`Intercepto = ${F(M.beta[0], 3)}`, `Intercept = ${F(M.beta[0], 3)}`), body: tx(`${Y.short} predicho cuando todos los predictores valen 0 y el grupo es "${T.group.a}". Rara vez tiene una interpretación sustantiva por sí mismo.`, `Predicted ${Y.short} when all predictors equal 0 and the group is "${T.group.a}". It rarely has a substantive interpretation on its own.`) };
      if (j === 4) return { tag: 'Estimate', title: `${T.group.v} = ${F(M.beta[4], 3)}`, body: tx(`Diferencia promedio en ${Y.short} entre ${T.group.b} (1) y ${T.group.a} (0, categoría de referencia), <b>manteniendo constantes</b> los demás predictores: ${F(M.beta[4], 2)} ${Y.unit}.`, `Average difference in ${Y.short} between ${T.group.b} (1) and ${T.group.a} (0, reference category), <b>holding constant</b> the other predictors: ${F(M.beta[4], 2)} ${Y.unit}.`) };
      const x = T.xs[j - 1];
      return { tag: tx('Estimate (coeficiente β)', 'Estimate (coefficient β)'), title: `${x.v} = ${F(M.beta[j], 3)}`, body: tx(`Por cada unidad adicional de <b>${x.name}</b>, ${Y.short} ${M.beta[j] >= 0 ? 'aumenta' : 'disminuye'} en promedio <b>${F(Math.abs(M.beta[j]), 2)} ${Y.unit}</b>, manteniendo constantes las demás variables.`, `For each additional unit of <b>${x.name}</b>, ${Y.short} ${M.beta[j] >= 0 ? 'increases' : 'decreases'} on average by <b>${F(Math.abs(M.beta[j]), 2)} ${Y.unit}</b>, holding the other variables constant.`) };
    };
    const se = (j) => ({ tag: 'Std. Error', title: tx(`Error estándar = ${F(M.se[j], 3)}`, `Standard error = ${F(M.se[j], 3)}`), body: tx(`Cuánto variaría la estimación de ${label(j)} de una muestra a otra. Mientras más pequeño respecto del coeficiente, más precisa la estimación. Se usa para construir el valor t y el intervalo de confianza.`, `How much the estimate of ${label(j)} would vary from one sample to another. The smaller it is relative to the coefficient, the more precise the estimate. It is used to build the t value and the confidence interval.`) });
    const tv = (j) => ({ tag: 't value', title: `t = ${F(M.beta[j], 3)} / ${F(M.se[j], 3)} = ${F(M.tvals[j], 2)}`, body: tx(`Coeficiente dividido por su error estándar: a cuántos errores estándar está la estimación del 0. Como regla práctica, |t| > 2 suele indicar significancia al 5%.`, `Coefficient divided by its standard error: how many standard errors the estimate lies from 0. As a rule of thumb, |t| > 2 usually indicates significance at 5%.`) });
    const pv = (j) => ({ tag: tx('Pr(>|t|) · valor p', 'Pr(>|t|) · p-value'), title: `p = ${Stats.fmtP(M.pvals[j])}`, body: tx(`Probabilidad de obtener un t tan extremo como ${F(M.tvals[j], 2)} si el verdadero coeficiente de ${label(j)} fuera 0. ${sigWord(M.pvals[j])}`, `Probability of getting a t as extreme as ${F(M.tvals[j], 2)} if the true coefficient of ${label(j)} were 0. ${sigWord(M.pvals[j])}`) });
    const st = (j) => ({ tag: tx('Códigos de significancia', 'Significance codes'), title: Stats.stars(M.pvals[j]) || tx('(sin estrellas)', '(no stars)'), body: tx('*** p < 0,001 · ** p < 0,01 · * p < 0,05 · . p < 0,1. Son un atajo visual; mejor leer el valor p y el tamaño del efecto.', '*** p < 0.001 · ** p < 0.01 · * p < 0.05 · . p < 0.1. They are a visual shortcut; it is better to read the p-value and the effect size.') });
    const ci = (j) => ({ tag: tx('Intervalo de confianza 95%', '95% confidence interval'), title: `${F(M.ci[j][0], 3)}${tx(' a ', ' to ')}${F(M.ci[j][1], 3)}`, body: tx(`Rango de valores plausibles para el coeficiente poblacional de ${label(j)}. ${M.ci[j][0] > 0 || M.ci[j][1] < 0 ? 'No incluye el 0: consistente con un efecto significativo.' : 'Incluye el 0: no podemos descartar ausencia de efecto.'}`, `Range of plausible values for the population coefficient of ${label(j)}. ${M.ci[j][0] > 0 || M.ci[j][1] < 0 ? 'It does not include 0: consistent with a significant effect.' : 'It includes 0: we cannot rule out the absence of an effect.'}`) });
    return { rowName, est, se, tv, pv, st, ci, names };
  }

  // ---------- R: summary(lm()) ----------
  function rLm(T, M) {
    const Y = T.y, t = regTips(T, M);
    const W = Math.max(11, ...t.names.map((n) => n.length)) + 1;
    const L = [];
    L.push(line(['Call:', { tag: tx('Encabezado', 'Header'), title: tx('La llamada al modelo', 'The model call'), body: tx('Repite el comando que se ejecutó, para que sepas qué modelo estás leyendo.', 'It repeats the command that was run, so you know which model you are reading.') }]));
    L.push(line(['lm', { tag: tx('Función', 'Function'), title: 'lm = linear model', body: tx('Función de R para estimar regresiones lineales por Mínimos Cuadrados Ordinarios (MCO).', 'R function to estimate linear regressions by Ordinary Least Squares (OLS).') }], '(formula = ',
      [Y.v, { tag: tx('Fórmula', 'Formula'), title: tx(`Variable dependiente: ${Y.v}`, `Dependent variable: ${Y.v}`), body: tx(`${Y.name}. Va a la izquierda del ~.`, `${Y.name}. It goes to the left of the ~.`) }, 'tok-y'],
      [' ~ ', { tag: tx('Fórmula', 'Formula'), title: tx('El símbolo ~', 'The ~ symbol'), body: tx('Se lee "en función de". A la izquierda la dependiente, a la derecha los predictores separados por +.', 'Read as "as a function of". On the left the dependent variable, on the right the predictors separated by +.') }],
      [t.names.join(' + '), { tag: tx('Fórmula', 'Formula'), title: tx('Predictores', 'Predictors'), body: tx(`Las variables independientes: ${T.xs.map((x) => x.name).join(', ')} y ${T.group.name} (dummy).`, `The independent variables: ${T.xs.map((x) => x.name).join(', ')} and ${T.group.name} (dummy).`) }, 'tok-x'],
      tx(', data = encuesta)', ', data = survey)')));
    L.push(line(''));
    L.push(line(['Residuals:', { tag: tx('Residuos', 'Residuals'), title: tx('Resumen de los residuos', 'Summary of the residuals'), body: tx('Residuo = valor observado − valor predicho. Este resumen permite revisar rápidamente si los errores son aproximadamente simétricos alrededor de 0.', 'Residual = observed value − predicted value. This summary lets you quickly check whether the errors are roughly symmetric around 0.') }]));
    const q = M.residQ, qn = ['Min', '1Q', 'Median', '3Q', 'Max'];
    const qTips = [
      tx('El caso que el modelo más <b>sobreestima</b> (predice mucho más de lo observado).', 'The case the model <b>overestimates</b> the most (predicts much more than observed).'),
      tx('25% de los residuos son menores que este valor.', '25% of the residuals are smaller than this value.'),
      tx('La mediana de los residuos. Si está cerca de 0, los errores están centrados.', 'The median of the residuals. If it is close to 0, the errors are centered.'),
      tx('75% de los residuos son menores que este valor. Compara |1Q| con |3Q|: si son parecidos, hay simetría.', '75% of the residuals are smaller than this value. Compare |1Q| with |3Q|: if they are similar, there is symmetry.'),
      tx('El caso que el modelo más <b>subestima</b>.', 'The case the model <b>underestimates</b> the most.'),
    ];
    L.push(line(qn.map((n) => pad(n, 9)).join(' ')));
    L.push(line(...q.flatMap((v, i) => [[pad(en(v, 2), 9), { tag: tx('Residuos', 'Residuals'), title: `${qn[i]} = ${F(v, 2)}`, body: qTips[i] }], ' '])));
    L.push(line(''));
    L.push(line('Coefficients:'));
    L.push(line(padR('', W),
      [pad('Estimate', 10), { tag: tx('Columna', 'Column'), title: 'Estimate', body: tx('El coeficiente estimado (β) de cada variable: el cambio esperado en Y por unidad de X.', 'The estimated coefficient (β) of each variable: the expected change in Y per unit of X.') }],
      [pad('Std. Error', 11), { tag: tx('Columna', 'Column'), title: 'Std. Error', body: tx('Error estándar de cada coeficiente: su incertidumbre.', 'Standard error of each coefficient: its uncertainty.') }],
      [pad('t value', 8), { tag: tx('Columna', 'Column'), title: 't value', body: tx('Estimate ÷ Std. Error.', 'Estimate ÷ Std. Error.') }],
      [pad('Pr(>|t|)', 10), { tag: tx('Columna', 'Column'), title: 'Pr(>|t|)', body: tx('Valor p bilateral de la prueba H₀: β = 0.', 'Two-sided p-value of the test H₀: β = 0.') }]));
    for (let j = 0; j < M.beta.length; j++) {
      L.push(line(
        [padR(t.rowName(j), W), j === 0 ? { tag: tx('Fila', 'Row'), title: tx('Intercepto', 'Intercept'), body: tx('La constante β₀ del modelo.', 'The constant β₀ of the model.') } : { tag: tx('Fila', 'Row'), title: t.rowName(j), body: j === 4 ? tx(`Variable dicotómica: 1 = ${T.group.b}, 0 = ${T.group.a}.`, `Dummy variable: 1 = ${T.group.b}, 0 = ${T.group.a}.`) : T.xs[j - 1].name + ' (' + T.xs[j - 1].unit + ').' }, 'tok-x'],
        [pad(en(M.beta[j], 3), 10), t.est(j), 'tok-coef'],
        [pad(en(M.se[j], 3), 11), t.se(j)],
        [pad(en(M.tvals[j], 2), 8), t.tv(j)],
        [pad(rP(M.pvals[j]), 10), t.pv(j), M.pvals[j] < 0.05 ? 'tok-sig' : ''],
        [' ' + padR(Stats.stars(M.pvals[j]), 3), t.st(j)]));
    }
    L.push(line('---'));
    L.push(line(['Signif. codes:  0 ‘***’ 0.001 ‘**’ 0.01 ‘*’ 0.05 ‘.’ 0.1 ‘ ’ 1', { tag: tx('Leyenda', 'Legend'), title: tx('Códigos de significancia', 'Significance codes'), body: tx('Umbrales de valor p asociados a cada símbolo de la última columna.', 'p-value thresholds associated with each symbol in the last column.') }]));
    L.push(line(''));
    L.push(line(['Residual standard error: ', { tag: tx('Ajuste', 'Fit'), title: tx('Error estándar residual (σ̂)', 'Residual standard error (σ̂)'), body: tx(`Desviación estándar de los residuos: en promedio, las predicciones se alejan unos ${F(M.sigma, 1)} ${Y.unit} del valor real.`, `Standard deviation of the residuals: on average, predictions are about ${F(M.sigma, 1)} ${Y.unit} away from the real value.`) }],
      [en(M.sigma, 2), { tag: tx('Ajuste', 'Fit'), title: `σ̂ = ${F(M.sigma, 2)} ${Y.unit}`, body: tx('En las mismas unidades que la variable dependiente. Más pequeño = mejores predicciones.', 'In the same units as the dependent variable. Smaller = better predictions.') }],
      ' on ', [String(M.df), { tag: tx('Grados de libertad', 'Degrees of freedom'), title: `n − k = ${M.n} − ${M.k} = ${M.df}`, body: tx(`Observaciones (${M.n}) menos parámetros estimados (${M.k}, incluido el intercepto).`, `Observations (${M.n}) minus estimated parameters (${M.k}, including the intercept).`) }], ' degrees of freedom'));
    L.push(line('Multiple R-squared:  ', [en(M.r2, 4), { tag: tx('Ajuste', 'Fit'), title: `R² = ${F(M.r2, 4)}`, body: tx(`El modelo explica el <b>${F(M.r2 * 100, 1)}%</b> de la variación de ${Y.short}. Nunca baja al agregar variables, aunque sean irrelevantes.`, `The model explains <b>${F(M.r2 * 100, 1)}%</b> of the variation in ${Y.short}. It never goes down when variables are added, even irrelevant ones.`) }],
      ',\tAdjusted R-squared:  ', [en(M.adjR2, 4), { tag: tx('Ajuste', 'Fit'), title: `R² ajustado = ${F(M.adjR2, 4)}`, body: tx('Versión del R² que penaliza por el número de predictores. Útil para comparar modelos con distinta cantidad de variables.', 'Version of R² that penalizes the number of predictors. Useful for comparing models with different numbers of variables.') }]));
    L.push(line('F-statistic: ', [en(M.F, 2), { tag: tx('Prueba global', 'Overall test'), title: `F = ${F(M.F, 2)}`, body: tx('Prueba si el modelo en su conjunto explica algo: H₀ dice que <b>todos</b> los coeficientes (salvo el intercepto) son 0.', 'Tests whether the model as a whole explains anything: H₀ says that <b>all</b> coefficients (except the intercept) are 0.') }],
      ' on ', [`${M.dfModel} and ${M.df} DF`, { tag: tx('Grados de libertad', 'Degrees of freedom'), title: `${M.dfModel} y ${M.df}`, body: tx(`${M.dfModel} predictores (numerador) y ${M.df} gl residuales (denominador).`, `${M.dfModel} predictors (numerator) and ${M.df} residual df (denominator).`) }],
      ',  p-value: ', [rP(M.pF), { tag: tx('Prueba global', 'Overall test'), title: `p = ${Stats.fmtP(M.pF)}`, body: M.pF < 0.05 ? tx('Rechazamos que todos los coeficientes sean 0: el modelo tiene capacidad explicativa.', 'We reject that all coefficients are 0: the model has explanatory power.') : tx('No hay evidencia de que el modelo explique algo.', 'There is no evidence that the model explains anything.') }, M.pF < 0.05 ? 'tok-sig' : '']));
    return L;
  }

  // ---------- Stata: regress ----------
  function stataReg(T, M) {
    const Y = T.y, t = regTips(T, M);
    const mss = M.tss - M.rss, dfm = M.dfModel, dft = M.n - 1;
    const L = [];
    const anovaTip = (k) => ({ tag: tx('Tabla ANOVA', 'ANOVA table'), ...k });
    L.push(line(['      Source |', anovaTip({ title: tx('Fuente de variación', 'Source of variation'), body: tx('Stata descompone la variación total de Y en una parte explicada por el modelo y otra residual.', 'Stata splits the total variation of Y into a part explained by the model and a residual part.') })], '       SS           df       MS      ', ['Number of obs   =', { tag: tx('Muestra', 'Sample'), title: tx('Número de observaciones', 'Number of observations'), body: tx('Casos usados en la estimación (sin datos faltantes).', 'Cases used in the estimation (without missing data).') }], pad(M.n, 10)));
    L.push(line('-------------+----------------------------------   ', ['F(' + dfm + ', ' + M.df + ')', { tag: tx('Prueba global', 'Overall test'), title: tx('Estadístico F y sus gl', 'F statistic and its df'), body: tx('Prueba conjunta de que todos los coeficientes (salvo la constante) son 0.', 'Joint test that all coefficients (except the constant) are 0.') }], padR('', 10 - String(dfm).length - String(M.df).length) + '=', [pad(en(M.F, 2), 10), { tag: tx('Prueba global', 'Overall test'), title: `F = ${F(M.F, 2)}`, body: tx('MS del modelo ÷ MS residual.', 'Model MS ÷ residual MS.') }]));
    L.push(line(['       Model |', anovaTip({ title: 'Model', body: tx('Variación explicada por los predictores.', 'Variation explained by the predictors.') })], [pad(en(mss, 1), 12), anovaTip({ title: `SS modelo = ${F(mss, 1)}`, body: tx('Suma de cuadrados explicada: Σ(ŷ − ȳ)².', 'Explained sum of squares: Σ(ŷ − ȳ)².') })], pad(dfm, 10), [pad(en(mss / dfm, 1), 12), anovaTip({ title: tx('MS modelo', 'MS model'), body: tx('SS ÷ gl: variación explicada promedio por predictor.', 'SS ÷ df: average explained variation per predictor.') })], '   ', ['Prob > F        =', { tag: tx('Prueba global', 'Overall test'), title: tx('Valor p de la prueba F', 'p-value of the F test'), body: M.pF < 0.05 ? tx('p < 0,05: el modelo, en conjunto, es significativo.', 'p < 0.05: the model as a whole is significant.') : 'No significativo.' }], pad(en(M.pF, 4), 10)));
    L.push(line(['    Residual |', anovaTip({ title: 'Residual', body: tx('Variación que el modelo no logra explicar.', 'Variation the model fails to explain.') })], [pad(en(M.rss, 1), 12), anovaTip({ title: `SS residual = ${F(M.rss, 1)}`, body: tx('Suma de los residuos al cuadrado: Σ(y − ŷ)². MCO elige los coeficientes que hacen este número lo más pequeño posible.', 'Sum of squared residuals: Σ(y − ŷ)². OLS chooses the coefficients that make this number as small as possible.') })], pad(M.df, 10), [pad(en(M.rss / M.df, 1), 12), anovaTip({ title: 'MS residual', body: tx('Varianza de los residuos; su raíz es el Root MSE.', 'Variance of the residuals; its square root is the Root MSE.') })], '   ', ['R-squared       =', { tag: tx('Ajuste', 'Fit'), title: `R² = ${F(M.r2, 4)}`, body: tx(`SS modelo ÷ SS total: el ${F(M.r2 * 100, 1)}% de la variación de ${Y.short} es explicada.`, `Model SS ÷ total SS: ${F(M.r2 * 100, 1)}% of the variation in ${Y.short} is explained.`) }], pad(en(M.r2, 4), 10)));
    L.push(line('-------------+----------------------------------   ', ['Adj R-squared   =', { tag: tx('Ajuste', 'Fit'), title: tx('R² ajustado', 'Adjusted R²'), body: tx('Penaliza por el número de predictores.', 'Penalizes the number of predictors.') }], pad(en(M.adjR2, 4), 10)));
    L.push(line(['       Total |', anovaTip({ title: 'Total', body: tx('Variación total de Y alrededor de su media.', 'Total variation of Y around its mean.') })], [pad(en(M.tss, 1), 12), anovaTip({ title: 'SS total', body: tx('Σ(y − ȳ)² = SS modelo + SS residual.', 'Σ(y − ȳ)² = model SS + residual SS.') })], pad(dft, 10), pad(en(M.tss / dft, 1), 12), '   ', ['Root MSE        =', { tag: tx('Ajuste', 'Fit'), title: `Root MSE = ${F(M.sigma, 2)}`, body: tx(`Error típico de predicción, en ${Y.unit}. Equivale al "Residual standard error" de R.`, `Typical prediction error, in ${Y.unit}. Equivalent to R's "Residual standard error".`) }], pad(en(M.sigma, 2), 10)));
    L.push(line(''));
    L.push(line('------------------------------------------------------------------------------'));
    L.push(line([pad(abbrev(Y.v), 12), { tag: tx('Dependiente', 'Dependent'), title: Y.v, body: Y.name }, 'tok-y'], ' | ', ['Coefficient', { tag: tx('Columna', 'Column'), title: 'Coefficient', body: tx('Coeficiente estimado (β).', 'Estimated coefficient (β).') }], '  ', ['Std. err.', { tag: tx('Columna', 'Column'), title: 'Std. err.', body: tx('Error estándar del coeficiente.', 'Standard error of the coefficient.') }], '      ', ['t', { tag: tx('Columna', 'Column'), title: 't', body: tx('Coeficiente ÷ error estándar.', 'Coefficient ÷ standard error.') }], '    ', ['P>|t|', { tag: tx('Columna', 'Column'), title: 'P>|t|', body: tx('Valor p bilateral. Stata muestra 0.000 cuando p < 0,0005.', 'Two-sided p-value. Stata shows 0.000 when p < 0.0005.') }], '     ', ['[95% conf. interval]', { tag: tx('Columna', 'Column'), title: tx('Intervalo de confianza 95%', '95% confidence interval'), body: tx('Límites inferior y superior para cada coeficiente.', 'Lower and upper limits for each coefficient.') }]));
    L.push(line('-------------+----------------------------------------------------------------'));
    const order = [1, 2, 3, 4, 0];
    order.forEach((j) => {
      const nm = j === 0 ? '_cons' : t.names[j - 1];
      L.push(line([pad(abbrev(nm), 12), j === 0 ? { tag: tx('Fila', 'Row'), title: '_cons', body: tx('La constante (intercepto). Stata la pone al final.', 'The constant (intercept). Stata puts it at the end.') } : { tag: tx('Fila', 'Row'), title: nm, body: (j === 4 ? tx(`Dummy: 1 = ${T.group.b}, 0 = ${T.group.a}.`, `Dummy: 1 = ${T.group.b}, 0 = ${T.group.a}.`) : T.xs[j - 1].name) + (nm.length > 12 ? tx(' Stata abrevia los nombres largos con ~.', ' Stata abbreviates long names with ~.') : '') }, 'tok-x'], ' | ',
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
    L.push(line(['\tWelch Two Sample t-test', { tag: tx('Encabezado', 'Header'), title: tx('Prueba t de Welch', "Welch's t-test"), body: tx('Versión de la t de Student que no asume varianzas iguales en ambos grupos. Es la opción por defecto de R.', "Version of Student's t that does not assume equal variances in both groups. It is R's default.") }]));
    L.push(line(''));
    L.push(line('data:  ', [`${Y.v} by ${T.group.v}`, { tag: tx('Datos', 'Data'), title: tx(`${Y.v} según ${T.group.v}`, `${Y.v} by ${T.group.v}`), body: tx(`Comparamos ${Y.name} entre los grupos de ${T.group.name} (0 = ${T.group.a}, 1 = ${T.group.b}).`, `We compare ${Y.name} between the groups of ${T.group.name} (0 = ${T.group.a}, 1 = ${T.group.b}).`) }, 'tok-y']));
    L.push(line('t = ', [en(R.t, 4), { tag: tx('Estadístico', 'Statistic'), title: `t = ${F(R.t, 3)}`, body: tx(`Diferencia de medias (grupo 0 − grupo 1) dividida por su error estándar. El signo ${R.t < 0 ? 'negativo indica que el grupo 0 (' + T.group.a + ') tiene una media menor' : 'positivo indica que el grupo 0 (' + T.group.a + ') tiene una media mayor'}.`, `Difference in means (group 0 − group 1) divided by its standard error. The ${R.t < 0 ? 'negative sign indicates that group 0 (' + T.group.a + ') has a lower mean' : 'positive sign indicates that group 0 (' + T.group.a + ') has a higher mean'}.`) }, 'tok-coef'],
      ', df = ', [en(R.df, 2), { tag: tx('Grados de libertad', 'Degrees of freedom'), title: `gl = ${F(R.df, 2)}`, body: tx('Grados de libertad de Welch: pueden tener decimales.', 'Welch degrees of freedom: they can have decimals.') }],
      ', p-value = ', [rP(R.p), { tag: tx('Valor p', 'p-value'), title: `p = ${Stats.fmtP(R.p)}`, body: R.p < 0.05 ? tx('Rechazamos H₀: las medias difieren significativamente.', 'We reject H₀: the means differ significantly.') : 'No rechazamos H₀.' }, R.p < 0.05 ? 'tok-sig' : '']));
    L.push(line(['alternative hypothesis: true difference in means between group 0 and group 1 is not equal to 0', { tag: tx('Hipótesis', 'Hypothesis'), title: tx('H₁ bilateral', 'Two-tailed H₁'), body: tx('La alternativa: la diferencia poblacional de medias no es 0. Para una prueba unilateral se usa alternative = "less" o "greater".', 'The alternative: the population difference in means is not 0. For a one-sided test, alternative = "less" or "greater" is used.') }]));
    L.push(line(['95 percent confidence interval:', { tag: 'IC', title: tx('Intervalo de confianza para la diferencia', 'Confidence interval for the difference'), body: tx('Rango plausible para μ₀ − μ₁.', 'Plausible range for μ₀ − μ₁.') }]));
    L.push(line(' ', [en(R.ci[0], 4) + ' ' + en(R.ci[1], 4), { tag: tx('IC 95%', '95% CI'), title: `${F(R.ci[0], 2)}${tx(' a ', ' to ')}${F(R.ci[1], 2)}`, body: R.ci[0] > 0 || R.ci[1] < 0 ? tx('No incluye el 0: diferencia significativa.', 'It does not include 0: significant difference.') : tx('Incluye el 0.', 'It includes 0.') }]));
    L.push(line(['sample estimates:', { tag: tx('Estimaciones', 'Estimates'), title: tx('Medias de cada grupo', 'Means of each group'), body: '' }]));
    L.push(line('mean in group 0 mean in group 1 '));
    L.push(line([pad(en(R.mb, 3), 15), { tag: tx('Media', 'Mean'), title: `${T.group.a}: ${F(R.mb, 2)}`, body: tx(`Promedio de ${Y.short} en ${T.group.a} (n = ${a.length}).`, `Average ${Y.short} for ${T.group.a} (n = ${a.length}).`) }], ' ', [pad(en(R.ma, 3), 15), { tag: tx('Media', 'Mean'), title: `${T.group.b}: ${F(R.ma, 2)}`, body: tx(`Promedio de ${Y.short} en ${T.group.b} (n = ${b.length}).`, `Average ${Y.short} for ${T.group.b} (n = ${b.length}).`) }]));
    return L;
  }

  // ---------- R: chisq.test ----------
  function rChi(T) {
    const data = Themes.generate(T, 300, Stats.hashStr(T.id + 'reg'));
    const tab = App.crossTab(data, T), R = Stats.chiSquare(tab);
    const L = [];
    const w = Math.max(...T.cat1.levels.map((l) => l.length), T.cat1.v.length) + 1;
    L.push(line('> ', ['table(' + T.cat1.v + ', ' + T.cat2.v + ')', { tag: tx('Comando', 'Command'), title: tx('Tabla de contingencia', 'Contingency table'), body: tx('Cruza las dos variables: filas = ', 'Crosses the two variables: rows = ') + T.cat1.name + ', columnas = ' + T.cat2.name + '.' }]));
    L.push(line(padR('', w) + T.cat2.v));
    L.push(line(padR(T.cat1.v, w), ...[T.cat2.no, T.cat2.yes].map((c) => pad(c, Math.max(c.length, 6) + 1))));
    T.cat1.levels.forEach((l, i) => L.push(line(padR(l, w), ...[0, 1].map((j) => {
      const c = [T.cat2.no, T.cat2.yes][j];
      return [pad(tab[i][j], Math.max(c.length, 6) + 1), { tag: tx('Frecuencia observada', 'Observed frequency'), title: `${l} · ${c}: ${tab[i][j]}`, body: tx(`Esperado bajo independencia: ${F(R.expected[i][j], 1)}. Residuo estandarizado: ${F((tab[i][j] - R.expected[i][j]) / Math.sqrt(R.expected[i][j]), 2)}.`, `Expected under independence: ${F(R.expected[i][j], 1)}. Standardized residual: ${F((tab[i][j] - R.expected[i][j]) / Math.sqrt(R.expected[i][j]), 2)}.`) }];
    }))));
    L.push(line(''));
    L.push(line(['\tPearson\'s Chi-squared test', { tag: tx('Encabezado', 'Header'), title: tx('Prueba χ² de Pearson', "Pearson's χ² test"), body: tx('Prueba de independencia entre dos variables categóricas.', 'Test of independence between two categorical variables.') }]));
    L.push(line(''));
    L.push(line('data:  ', ['table(' + T.cat1.v + ', ' + T.cat2.v + ')', { tag: tx('Datos', 'Data'), title: tx('La tabla analizada', 'The table analyzed'), body: '' }]));
    L.push(line('X-squared = ', [en(R.chi2, 3), { tag: tx('Estadístico', 'Statistic'), title: `χ² = ${F(R.chi2, 3)}`, body: tx('Suma de (O − E)²/E sobre todas las celdas.', 'Sum of (O − E)²/E over all cells.') }, 'tok-coef'],
      ', df = ', [String(R.df), { tag: tx('Grados de libertad', 'Degrees of freedom'), title: `(${tab.length} − 1) × (2 − 1) = ${R.df}`, body: '' }],
      ', p-value = ', [rP(R.p), { tag: tx('Valor p', 'p-value'), title: `p = ${Stats.fmtP(R.p)}`, body: R.p < 0.05 ? tx(`Rechazamos la independencia: ${T.cat1.name} y ${T.cat2.name} están asociadas. Revisa los residuos (pasa el mouse sobre la tabla) para ver dónde está la asociación.`, `We reject independence: ${T.cat1.name} and ${T.cat2.name} are associated. Check the residuals (hover over the table) to see where the association lies.`) : tx('No hay evidencia de asociación.', 'There is no evidence of association.') }, R.p < 0.05 ? 'tok-sig' : '']));
    return L;
  }

  // ---------- R: summary(glm(..., family = binomial)) ----------
  function rLogit(T) {
    const { M, X } = App.fitLogit(T);
    const names = [X.v, T.group.v], ev = T.cat2.event;
    const W = Math.max(11, ...names.map((n) => n.length)) + 1;
    const L = [];
    L.push(line('Call:'));
    L.push(line(['glm', { tag: tx('Función', 'Function'), title: 'glm = generalized linear model', body: tx('Modelos lineales generalizados: extienden la regresión a resultados no continuos.', 'Generalized linear models: they extend regression to non-continuous outcomes.') }], '(formula = ',
      [T.cat2.v, { tag: tx('Fórmula', 'Formula'), title: tx(`Dependiente: ${T.cat2.v} (0/1)`, `Dependent: ${T.cat2.v} (0/1)`), body: tx(`1 = ${T.cat2.yes}, 0 = ${T.cat2.no}. El modelo estima la probabilidad de ${ev}.`, `1 = ${T.cat2.yes}, 0 = ${T.cat2.no}. The model estimates the probability of ${ev}.`) }, 'tok-y'], ' ~ ',
      [names.join(' + '), { tag: tx('Fórmula', 'Formula'), title: tx('Predictores', 'Predictors'), body: `${X.name} y ${T.group.name} (dummy).` }, 'tok-x'], ', ',
      ['family = binomial', { tag: tx('Familia', 'Family'), title: 'family = binomial', body: tx('Indica que la dependiente es 0/1 y que se usa el enlace <b>logit</b> por defecto: esto es lo que convierte un glm en una regresión logística.', 'Indicates that the dependent variable is 0/1 and that the <b>logit</b> link is used by default: this is what turns a glm into a logistic regression.') }], tx(', data = encuesta)', ', data = survey)')));
    L.push(line(''));
    L.push(line(['Deviance Residuals: ', { tag: tx('Residuos', 'Residuals'), title: tx('Residuos de devianza', 'Deviance residuals'), body: tx('El análogo logit de los residuos. Versiones recientes de R ya no los imprimen.', 'The logit analog of residuals. Recent versions of R no longer print them.') }]));
    L.push(line(['Min', '1Q', 'Median', '3Q', 'Max'].map((n) => pad(n, 9)).join(' ')));
    L.push(line(...M.devQ.flatMap((v) => [[pad(en(v, 3), 9), { tag: tx('Residuos', 'Residuals'), title: F(v, 3), body: tx('Cuantiles de los residuos de devianza.', 'Quantiles of the deviance residuals.') }], ' '])));
    L.push(line(''));
    L.push(line('Coefficients:'));
    L.push(line(padR('', W), [pad('Estimate', 10), { tag: tx('Columna', 'Column'), title: tx('Estimate (log-odds)', 'Estimate (log-odds)'), body: tx('Coeficientes en escala <b>log-odds</b>. Para obtener razones de odds hay que aplicar exp(): <code>exp(coef(modelo))</code>.', 'Coefficients on the <b>log-odds</b> scale. To get odds ratios you need to apply exp(): <code>exp(coef(model))</code>.') }],
      [pad('Std. Error', 11), { tag: tx('Columna', 'Column'), title: 'Std. Error', body: tx('Error estándar del coeficiente.', 'Standard error of the coefficient.') }],
      [pad('z value', 8), { tag: tx('Columna', 'Column'), title: 'z value', body: tx('Estimate ÷ Std. Error. En logit se usa la normal (z), no la t: por eso dice "z" y no "t".', 'Estimate ÷ Std. Error. In logit the normal (z) is used, not the t: that is why it says "z" and not "t".') }],
      [pad('Pr(>|z|)', 10), { tag: tx('Columna', 'Column'), title: 'Pr(>|z|)', body: tx('Valor p de la prueba de Wald: H₀: β = 0.', 'p-value of the Wald test: H₀: β = 0.') }]));
    for (let j = 0; j < 3; j++) {
      const nm = j === 0 ? '(Intercept)' : names[j - 1];
      const estTip = j === 0 ? { tag: 'Estimate', title: tx(`Intercepto = ${F(M.beta[0], 3)}`, `Intercept = ${F(M.beta[0], 3)}`), body: tx(`Log-odds de ${ev} cuando ${X.short} = 0 y grupo = ${T.group.a}. Equivale a una probabilidad de ${Stats.pctFmt(Stats.logistic(M.beta[0]))}.`, `Log-odds of ${ev} when ${X.short} = 0 and group = ${T.group.a}. It corresponds to a probability of ${Stats.pctFmt(Stats.logistic(M.beta[0]))}.`) }
        : j === 1 ? { tag: tx('Estimate (log-odds)', 'Estimate (log-odds)'), title: `${X.v} = ${F(M.beta[1], 3)} → OR = ${F(M.or[1], 3)}`, body: tx(`${M.beta[1] >= 0 ? 'Positivo' : 'Negativo'}: más ${X.short} ${M.beta[1] >= 0 ? 'aumenta' : 'reduce'} la probabilidad de ${ev}. Cada unidad adicional multiplica los odds por e^${F(M.beta[1], 3)} = <b>${F(M.or[1], 3)}</b>.`, `${M.beta[1] >= 0 ? 'Positive' : 'Negative'}: more ${X.short} ${M.beta[1] >= 0 ? 'increases' : 'reduces'} the probability of ${ev}. Each additional unit multiplies the odds by e^${F(M.beta[1], 3)} = <b>${F(M.or[1], 3)}</b>.`) }
          : { tag: tx('Estimate (log-odds)', 'Estimate (log-odds)'), title: `${T.group.v} = ${F(M.beta[2], 3)} → OR = ${F(M.or[2], 3)}`, body: tx(`Los odds de ${ev} en ${T.group.b} son <b>${F(M.or[2], 2)} veces</b> los de ${T.group.a}, con igual ${X.short}.`, `The odds of ${ev} for ${T.group.b} are <b>${F(M.or[2], 2)} times</b> those of ${T.group.a}, with equal ${X.short}.`) };
      L.push(line([padR(nm, W), null, 'tok-x'], [pad(en(M.beta[j], 4), 10), estTip, 'tok-coef'], [pad(en(M.se[j], 4), 11), { tag: 'Std. Error', title: F(M.se[j], 4), body: tx('Incertidumbre del coeficiente.', 'Uncertainty of the coefficient.') }],
        [pad(en(M.z[j], 2), 8), { tag: 'z value', title: `z = ${F(M.z[j], 2)}`, body: tx('Coeficiente dividido por su error estándar.', 'Coefficient divided by its standard error.') }],
        [pad(rP(M.pvals[j]), 10), { tag: tx('Valor p', 'p-value'), title: Stats.fmtP(M.pvals[j]), body: sigWord(M.pvals[j]) }, M.pvals[j] < 0.05 ? 'tok-sig' : ''], ' ' + Stats.stars(M.pvals[j])));
    }
    L.push(line('---'));
    L.push(line('Signif. codes:  0 ‘***’ 0.001 ‘**’ 0.01 ‘*’ 0.05 ‘.’ 0.1 ‘ ’ 1'));
    L.push(line(''));
    L.push(line(['(Dispersion parameter for binomial family taken to be 1)', { tag: tx('Nota técnica', 'Technical note'), title: tx('Parámetro de dispersión', 'Dispersion parameter'), body: tx('En la familia binomial la varianza queda determinada por p, así que se fija en 1. Puedes ignorar esta línea en logit.', 'In the binomial family the variance is determined by p, so it is fixed at 1. You can ignore this line in logit.') }]));
    L.push(line(''));
    L.push(line(['    Null deviance: ', { tag: tx('Ajuste', 'Fit'), title: tx('Devianza nula', 'Null deviance'), body: tx('Devianza de un modelo sólo con intercepto (la misma probabilidad para todos).', 'Deviance of an intercept-only model (the same probability for everyone).') }], [en(M.nullDeviance, 2), null], ' on ', String(M.n - 1), ' degrees of freedom'));
    L.push(line(['Residual deviance: ', { tag: tx('Ajuste', 'Fit'), title: tx('Devianza residual', 'Residual deviance'), body: tx(`Devianza del modelo. La reducción (${F(M.nullDeviance - M.deviance, 1)}) se compara con una χ² con ${M.k - 1} gl para probar si el modelo mejora al nulo.`, `Deviance of the model. The reduction (${F(M.nullDeviance - M.deviance, 1)}) is compared with a χ² with ${M.k - 1} df to test whether the model improves on the null.`) }], [en(M.deviance, 2), null], ' on ', String(M.n - M.k), ' degrees of freedom'));
    L.push(line(['AIC: ', { tag: tx('Ajuste', 'Fit'), title: 'AIC', body: tx('Para comparar modelos: menor es mejor.', 'For comparing models: lower is better.') }], en(M.aic, 2)));
    L.push(line(''));
    L.push(line(['Number of Fisher Scoring iterations: 4', { tag: tx('Nota técnica', 'Technical note'), title: tx('Iteraciones', 'Iterations'), body: tx('El algoritmo de máxima verosimilitud converge en unas pocas iteraciones. Si el número es muy grande (>25), puede haber problemas como separación perfecta.', 'The maximum likelihood algorithm converges in a few iterations. If the number is very large (>25), there may be problems such as perfect separation.') }]));
    return L;
  }

  // ---------- Stata: margins, dydx(*) ----------
  function stataMargins(T) {
    const R = App.margins(T), X = R.X, ev = T.cat2.event, L = [];
    const sd = (v, d) => { const s = v.toFixed(d); return s.replace(/^(-?)0\./, '$1.'); }; // Stata omite el 0 inicial
    L.push(line('. ', ['margins, dydx(*)', { tag: tx('Comando', 'Command'), title: 'margins, dydx(*)', body: tx('Pide el efecto marginal (dy/dx) de <b>todas</b> las variables del último modelo. Por defecto Stata calcula el <b>promedio</b> sobre la muestra (AME). Con la opción <code>atmeans</code> calcularía el MEM.', 'Requests the marginal effect (dy/dx) of <b>all</b> variables in the last model. By default Stata calculates the <b>average</b> over the sample (AME). With the <code>atmeans</code> option it would calculate the MEM.') }]));
    L.push(line(''));
    L.push(line(['Average marginal effects', { tag: tx('Encabezado', 'Header'), title: tx('Efectos marginales promedio (AME)', 'Average marginal effects (AME)'), body: tx('Promedio de los efectos de cada observación, cada una con sus valores reales.', 'Average of the effects of each observation, each with its real values.') }], '                                Number of obs = ', [pad(R.n, 5), { tag: tx('Muestra', 'Sample'), title: tx('Casos', 'Cases'), body: tx('Observaciones sobre las que se promedian los efectos.', 'Observations over which the effects are averaged.') }]));
    L.push(line(['Model VCE: OIM', { tag: tx('Nota técnica', 'Technical note'), title: tx('Matriz de varianzas', 'Variance matrix'), body: tx('Errores estándar a partir de la matriz de información observada (OIM) del modelo logit.', 'Standard errors from the observed information matrix (OIM) of the logit model.') }]));
    L.push(line(''));
    L.push(line(['Expression: Pr(' + T.cat2.v + '), predict()', { tag: tx('Expresión', 'Expression'), title: tx(`Escala: probabilidad de ${ev}`, `Scale: probability of ${ev}`), body: tx('Los efectos se expresan en la escala de <b>probabilidad</b> (no log-odds). Por eso se leen como puntos porcentuales al multiplicar por 100.', 'Effects are expressed on the <b>probability</b> scale (not log-odds). That is why they are read as percentage points when multiplied by 100.') }, 'tok-y']));
    L.push(line(['dy/dx wrt:  ' + X.v + ' 1.' + T.group.v, { tag: tx('Variables', 'Variables'), title: tx('Respecto de qué variables', 'With respect to which variables'), body: tx(`"1.${T.group.v}" indica que ${T.group.v} es una variable de factor (dicotómica): su efecto es un <b>cambio discreto</b> desde la categoría base (0 = ${T.group.a}).`, `"1.${T.group.v}" indicates that ${T.group.v} is a factor (dichotomous) variable: its effect is a <b>discrete change</b> from the base category (0 = ${T.group.a}).`) }, 'tok-x']));
    L.push(line(''));
    L.push(line('------------------------------------------------------------------------------'));
    L.push(line('             |', ['            Delta-method', { tag: tx('Columna', 'Column'), title: tx('Método delta', 'Delta method'), body: tx('Los errores estándar se obtienen con el método delta, porque el efecto marginal es una función no lineal de los coeficientes.', 'Standard errors are obtained with the delta method, because the marginal effect is a nonlinear function of the coefficients.') }]));
    L.push(line('             |      ', ['dy/dx', { tag: tx('Columna', 'Column'), title: 'dy/dx', body: tx('Cambio en la probabilidad por unidad de X (o cambio discreto para factores).', 'Change in probability per unit of X (or discrete change for factors).') }], '   std. err.      z    P>|z|     [95% conf. interval]'));
    L.push(line('-------------+----------------------------------------------------------------'));
    [[abbrev(X.v), 0, tx(`En promedio, una unidad más de ${X.short} cambia la probabilidad de ${ev} en <b>${F(R.ame[0].est * 100, 2)} puntos porcentuales</b>.`, `On average, one more unit of ${X.short} changes the probability of ${ev} by <b>${F(R.ame[0].est * 100, 2)} percentage points</b>.`)],
      [abbrev('1.' + T.group.v), 1, tx(`En promedio, pertenecer a ${T.group.b} en vez de ${T.group.a} cambia la probabilidad de ${ev} en <b>${F(R.ame[1].est * 100, 2)} puntos porcentuales</b>.`, `On average, belonging to ${T.group.b} instead of ${T.group.a} changes the probability of ${ev} by <b>${F(R.ame[1].est * 100, 2)} percentage points</b>.`)]].forEach(([nm, j, body]) => {
      const r = R.ame[j];
      L.push(line([pad(nm, 12), { tag: tx('Fila', 'Row'), title: nm, body: j ? tx(`Dicotómica: ${T.group.b} vs. ${T.group.a} (base).`, `Dichotomous: ${T.group.b} vs. ${T.group.a} (base).`) : X.name }, 'tok-x'], ' | ',
        [pad(sd(r.est, 7), 10), { tag: 'dy/dx (AME)', title: `${F(r.est, 4)} = ${F(r.est * 100, 2)} pp`, body }, 'tok-coef'],
        [pad(sd(r.se, 7), 11), { tag: tx('Error estándar', 'Standard error'), title: F(r.se, 4), body: tx('Incertidumbre del efecto marginal (método delta).', 'Uncertainty of the marginal effect (delta method).') }],
        [pad(r.z.toFixed(2), 9), { tag: 'z', title: F(r.z, 2), body: tx('Efecto ÷ error estándar.', 'Effect ÷ standard error.') }],
        [pad(r.p.toFixed(3), 8), { tag: tx('Valor p', 'p-value'), title: Stats.fmtP(r.p), body: sigWord(r.p) }, r.p < 0.05 ? 'tok-sig' : ''], '    ',
        [pad(sd(r.ci[0], 7), 10) + ' ' + pad(sd(r.ci[1], 7), 10), { tag: tx('IC 95%', '95% CI'), title: `${F(r.ci[0] * 100, 2)}${tx(' a ', ' to ')}${F(r.ci[1] * 100, 2)} pp`, body: r.ci[0] > 0 || r.ci[1] < 0 ? tx('No incluye el 0.', 'It does not include 0.') : tx('Incluye el 0.', 'It includes 0.') }]));
    });
    L.push(line('------------------------------------------------------------------------------'));
    L.push(line(['Note: dy/dx for factor levels is the discrete change from the base level.', { tag: tx('Nota', 'Note'), title: tx('Cambio discreto', 'Discrete change'), body: tx('Para variables de factor, Stata no calcula una derivada sino la diferencia entre la probabilidad con la categoría 1 y con la base.', 'For factor variables, Stata does not calculate a derivative but the difference between the probability with category 1 and with the base.') }]));
    return L;
  }

  register({
    id: 'outputs', group: 'tools', icon: 'search', blurb: tx('Interpreta salidas de R y Stata', 'Interpret R and Stata output'), title: tx('Lector de outputs', 'Output reader'), kicker: tx('Herramienta', 'Tool'),
    subtitle: tx('Los programas estadísticos entregan tablas densas. Pasa el mouse sobre <b>cualquier número o palabra</b> para saber qué significa, con la interpretación aplicada a tu tema.', 'Statistical software produces dense tables. Hover over <b>any number or word</b> to find out what it means, with the interpretation applied to your area.'),
    render(el, T) {
      const { M } = App.fitTheme(T);
      const views = [
        ['rlm', tx('Regresión · R', 'Regression · R'), () => rLm(T, M), tx(`Salida de <code>summary(lm(...))</code> en R para el modelo de ${T.y.short}.`, `Output of <code>summary(lm(...))</code> in R for the ${T.y.short} model.`)],
        ['stata', tx('Regresión · Stata', 'Regression · Stata'), () => stataReg(T, M), tx(`El mismo modelo, como lo muestra el comando <code>regress</code> de Stata. Compara: ¡los números son los mismos!`, `The same model, as shown by Stata's <code>regress</code> command. Compare: the numbers are the same!`)],
        ['rt', tx('t de Student · R', "Student's t · R"), () => rT(T), tx(`Salida de <code>t.test(${T.y.v} ~ ${T.group.v})</code>.`, `Output of <code>t.test(${T.y.v} ~ ${T.group.v})</code>.`)],
        ['rchi', tx('Chi cuadrado · R', 'Chi-square · R'), () => rChi(T), tx(`Salida de <code>chisq.test(table(${T.cat1.v}, ${T.cat2.v}))</code>.`, `Output of <code>chisq.test(table(${T.cat1.v}, ${T.cat2.v}))</code>.`)],
        ['rlogit', tx('Logit · R', 'Logit · R'), () => rLogit(T), tx(`Salida de <code>summary(glm(${T.cat2.v} ~ ..., family = binomial))</code>: regresión logística.`, `Output of <code>summary(glm(${T.cat2.v} ~ ..., family = binomial))</code>: logistic regression.`)],
        ['margins', tx('Efectos marginales · Stata', 'Marginal effects · Stata'), () => stataMargins(T), tx(`Salida de <code>margins, dydx(*)</code> en Stata después de un modelo logit: efectos en puntos de probabilidad.`, `Output of <code>margins, dydx(*)</code> in Stata after a logit model: effects in probability points.`)],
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
        h('div', { class: 'legend' }, h('span', { class: 'lg tok-coef' }, tx('estimaciones', 'estimates')), h('span', { class: 'lg tok-sig' }, tx('significativo (p < 0,05)', 'significant (p < 0.05)')), h('span', { class: 'lg tok-x' }, 'variables'))));
      el.appendChild(callout('tip', tx(`<b>Cómo leer una regresión en 4 pasos:</b> (1) mira el <b>signo</b> del coeficiente (¿sube o baja Y?); (2) su <b>magnitud</b> en las unidades de ${T.y.short}; (3) su <b>valor p</b> o intervalo de confianza; (4) el <b>R²</b> para ver cuánto explica el modelo en conjunto.`, `<b>How to read a regression in 4 steps:</b> (1) look at the <b>sign</b> of the coefficient (does Y go up or down?); (2) its <b>magnitude</b> in units of ${T.y.short}; (3) its <b>p-value</b> or confidence interval; (4) the <b>R²</b> to see how much the model explains as a whole.`)));
      show(cur);
    },
  });
})();
