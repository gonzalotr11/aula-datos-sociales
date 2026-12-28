(function () {
  'use strict';
  const { h, s, chart, lead, slider, formula, shuffle, register, callout, select, dcard, seg, table, hook, steps, fichas, practice, button, zExact } = App;
  const F = Stats.fmt;

  /** Ajusta el modelo estándar del tema: y ~ x1 + x2 + x3 + grupo */
  function fitTheme(T, n = 300, seed) {
    const data = Themes.generate(T, n, seed ?? Stats.hashStr(T.id + 'reg'));
    const y = data.map((r) => r.y);
    const X = [0, 1, 2].map((j) => data.map((r) => r.x[j])).concat([data.map((r) => r.g)]);
    return { data, y, X, M: Stats.ols(y, X) };
  }
  App.fitTheme = fitTheme;

  /** Escenario simulado: Y depende de X, y los grupos difieren en X. */
  const HZ = [zExact(45, 61), zExact(45, 62)], HE = HZ.map((z, g) => { const e = zExact(45, 71 + g), r = Stats.corr(z, e); return e.map((v, i) => (v - r * z[i]) / Math.sqrt(1 - r * r)); });
  function hookCard(T) {
    const Y = T.y, X = T.xs[0], G = T.group, sg = Math.sign(X.beta) || 1, fy = (v) => F(v, Math.max(1, Y.dec)); let gap = 1.2, own = 0, adj = false; const host = h('div'), say = h('p', { class: 'hook-a' });
    const draw = () => {
      const pts = [0, 1].map((g) => HZ[g].map((z, i) => { const x = z * 0.8 + (g - 0.5) * gap * sg; return [x, 0.6 * sg * x + (g - 0.5) * own + 0.55 * HE[g][i]]; })), c = chart({ x: [-3.2, 3.2], y: [-2.6, 2.6], h: 310, xTicks: [], yTicks: [], m: { t: 12, r: 16, b: 36, l: 40 }, xLabel: `${X.name} →`, yLabel: `${Y.short} →` });
      pts.forEach((P, g) => { P.forEach(([x, y]) => c.plot.appendChild(s('circle', { class: 'pt faint ' + (g ? 'gb' : 'ga'), cx: c.X(x), cy: c.Y(y), r: 4 }))); const mx = (g - 0.5) * gap * sg, my = 0.6 * sg * mx + (g - 0.5) * own;
        if (adj) c.plot.appendChild(s('line', { class: g ? 'reg-line user' : 'reg-line', x1: c.X(mx - 1.6), x2: c.X(mx + 1.6), y1: c.Y(my - 0.96 * sg), y2: c.Y(my + 0.96 * sg) })); else c.plot.appendChild(s('line', { class: 'group-mean', x1: c.X(mx - 1), x2: c.X(mx + 1), y1: c.Y(my), y2: c.Y(my) })); });
      host.innerHTML = ''; host.append(c.svg, h('div', { class: 'legend' }, h('span', { class: 'lg ga' }, G.a), h('span', { class: 'lg gb' }, G.b)));
      const raw = (own + 0.6 * gap) * Y.sd, o = own * Y.sd, dir = (v) => (v >= 0 ? tx('más', 'more') : tx('menos', 'less')); bt.textContent = adj ? tx('Comparar los promedios', 'Compare the means') : tx(`Comparar casos con igual ${X.short}`, `Compare cases with equal ${X.short}`);
      say.innerHTML = !adj ? (Math.abs(raw) < 0.005 * Y.sd ? tx('Los promedios de los dos grupos son iguales.', 'The means of the two groups are equal.') : tx(`Diferencia entre los promedios de "${G.b}" y "${G.a}": <b>${fy(Math.abs(raw))} ${Y.unit} ${dir(raw)}</b>. Pero los grupos también difieren en ${X.short}. ¿Cuánto se debe a eso?`, `Difference between the means of "${G.b}" and "${G.a}": <b>${fy(Math.abs(raw))} ${Y.unit} ${dir(raw)}</b>. But the groups also differ in ${X.short}. How much is due to that?`)) : tx(`Entre casos con el mismo valor de ${X.short}, la diferencia es de <b>${fy(Math.abs(o))} ${Y.unit}</b> (antes: ${fy(Math.abs(raw))}). ${o < 0.005 * Y.sd ? (gap > 0 ? 'Toda la diferencia inicial venía de comparar grupos distintos.' : '') : 'Esa es la parte que no se explica por ' + X.short + '.'} Eso hace la regresión múltiple: comparar <b>a igualdad de las demás variables</b>.`, `Among cases with the same value of ${X.short}, the difference is <b>${fy(Math.abs(o))} ${Y.unit}</b> (before: ${fy(Math.abs(raw))}). ${o < 0.005 * Y.sd ? (gap > 0 ? 'All of the initial difference came from comparing unlike groups.' : '') : 'That is the part not explained by ' + X.short + '.'} That is what multiple regression does: compare <b>with the other variables equal</b>.`);
    };
    const bt = button('', () => { adj = !adj; draw(); }, 'primary'); draw();
    return hook({ question: tx(`¿La diferencia entre "${G.a}" y "${G.b}" es propia del grupo, o se debe a otra cosa?`, `Is the difference between "${G.a}" and "${G.b}" due to the group itself, or to something else?`),
      lead: tx(`Un caso imaginario con dos grupos: "${G.a}" y "${G.b}". Compara primero los promedios y después sólo casos con igual ${X.short}.`, `An imaginary case with two groups: "${G.a}" and "${G.b}". First compare the means, and then only cases with equal ${X.short}.`),
      visual: h('div', null, h('div', { class: 'controls' }, slider({ label: tx(`Cuánto difieren los grupos en ${X.short}`, `How much the groups differ in ${X.short}`), min: 0, max: 2, step: 0.1, value: gap, fmt: (v) => `${F(v, 1)} ${tx('DE', 'SD')}`, onInput: (v) => { gap = v; draw(); } }), slider({ label: tx('Diferencia propia del grupo', "The group's own difference"), min: 0, max: 1, step: 0.1, value: own, fmt: (v) => `${F(v, 1)} ${tx('DE', 'SD')}`, onInput: (v) => { own = v; draw(); } })), host, h('div', { class: 'btn-row' }, bt), say),
      others: [tx('¿Los colegios privados enseñan mejor o reciben estudiantes con más recursos?', 'Do private schools teach better or do they receive students with more resources?'), tx('¿Hay brecha salarial entre hombres y mujeres con la misma experiencia y jornada?', 'Is there a wage gap between men and women with the same experience and working hours?'), tx('De todos estos factores, ¿cuáles siguen asociados al resultado al considerarlos juntos?', 'Of all these factors, which remain associated with the outcome when considered together?')] });
  }

  // ---------- Leer una tabla publicada ----------
  /** Datos en que x0 y x1 están relacionadas: sirve para ver cómo cambia un coeficiente. */
  function article(T) {
    const n = 400, r = Stats.rng(Stats.hashStr(T.id + 'art')), [A, B, C] = T.xs, k = Math.sign(A.beta * B.beta) || 1, rows = Array.from({ length: n }, () => {
      const a = r.normal(), b = 0.6 * k * a + 0.8 * r.normal(), c = r.normal(), g = r.bern(0.5) ? 1 : 0;
      return { x: [A.mean + A.sd * a, B.mean + B.sd * b, C.mean + C.sd * c], g, y: T.y.mean + T.y.sd * (0.22 * Math.sign(A.beta) * a + 0.4 * Math.sign(B.beta) * b + 0.12 * Math.sign(C.beta) * c + T.group.d * (g - 0.5) + 0.8 * r.normal()) }; });
    const y = rows.map((q) => q.y), col = [0, 1, 2].map((j) => rows.map((q) => q.x[j])).concat([rows.map((q) => q.g)]);
    return [[0], [0, 1], [0, 1, 2, 3]].map((I) => ({ I, M: Stats.ols(y, I.map((j) => col[j])) }));
  }
  function articleCard(T) {
    const Y = T.y, G = T.group, MM = article(T), nm = [...T.xs.map((x) => x.short), G.b], host = h('div', { class: 'reg-table' }), say = h('p', { class: 'readout big' }), dd = Y.sd > 20 ? 1 : 2, st = (p) => (p < 0.001 ? '***' : p < 0.01 ? '**' : p < 0.05 ? '*' : '');
    const cell = (m, j) => { const i = m.I.indexOf(j); return i < 0 ? '—' : `<span data-k="b">${F(m.M.beta[i + 1], dd)}</span><span data-k="p">${st(m.M.pvals[i + 1])}</span><br><span data-k="se">(${F(m.M.se[i + 1], dd)})</span>`; };
    host.append(table([tx(`Variable dependiente: ${Y.short}`, `Dependent variable: ${Y.short}`), `<span data-k="m">${tx('Modelo', 'Model')} 1</span>`, `<span data-k="m">${tx('Modelo', 'Model')} 2</span>`, `<span data-k="m">${tx('Modelo', 'Model')} 3</span>`], [...nm.map((l, j) => [l + (j === 3 ? ` <span class="muted">(ref.: ${G.a})</span>` : ''), ...MM.map((m) => cell(m, j))]), [tx('Constante', 'Constant'), ...MM.map((m) => F(m.M.beta[0], dd))], ['n', ...MM.map((m) => `<span data-k="r">${m.M.n}</span>`)], ['R²', ...MM.map((m) => `<span data-k="r">${F(m.M.r2, 2)}</span>`)]]), h('p', { class: 'muted' }, tx('Errores estándar entre paréntesis. * p < 0,05; ** p < 0,01; *** p < 0,001.', 'Standard errors in parentheses. * p < 0.05; ** p < 0.01; *** p < 0.001.')));
    const b1 = MM[0].M.beta[1], b2 = MM[1].M.beta[1], g = MM[2].M, bg = g.beta[4], X = T.xs[0];
    const E = { b: [tx('Coeficientes', 'Coefficients'), tx(`Cada número es un cambio en ${Y.short} (${Y.unit}) por una unidad más de esa variable. En el modelo 3, "${G.b}" compara con "${G.a}": <b>${F(Math.abs(bg), dd)} ${Y.unit} ${bg >= 0 ? 'más' : 'menos'}</b>, a igualdad de lo demás.`, `Each number is a change in ${Y.short} (${Y.unit}) for one more unit of that variable. In model 3, "${G.b}" is compared with "${G.a}": <b>${F(Math.abs(bg), dd)} ${Y.unit} ${bg >= 0 ? 'more' : 'less'}</b>, other things equal.`)],
      se: [tx('Paréntesis', 'Parentheses'), tx('Son los <b>errores estándar</b>: la incertidumbre de cada coeficiente. Regla rápida: si el coeficiente es más del doble de su error estándar, es significativo al 5%. Algunas revistas ponen ahí valores t o intervalos: lee siempre la nota al pie.', 'These are the <b>standard errors</b>: the uncertainty of each coefficient. Quick rule: if the coefficient is more than twice its standard error, it is significant at 5%. Some journals put t values or intervals there: always read the note below the table.')],
      p: [tx('Estrellas', 'Stars'), tx('Resumen el valor p. Más estrellas significan más evidencia contra "no hay relación", <b>no un efecto más grande</b>.', 'They summarize the p-value. More stars mean more evidence against "there is no relationship", <b>not a larger effect</b>.')],
      m: [tx('Entre columnas', 'Across columns'), tx(`Cada columna es un modelo con más variables. El coeficiente de ${X.short} pasa de <b>${F(b1, dd)}</b> a <b>${F(b2, dd)}</b> al agregar ${T.xs[1].short}. Ambas variables están relacionadas: en el modelo 1, ${X.short} recibía también parte del crédito de la otra.`, `Each column is a model with more variables. The coefficient of ${X.short} goes from <b>${F(b1, dd)}</b> to <b>${F(b2, dd)}</b> when ${T.xs[1].short} is added. Both variables are related: in model 1, ${X.short} was also getting part of the credit of the other.`)],
      r: ['n, R²', tx(`El R² sube de ${F(MM[0].M.r2, 2)} a ${F(g.r2, 2)}: el modelo 3 explica más. Revisa que <b>n sea igual</b> en todas las columnas. Si baja, los modelos usan personas distintas y no son comparables.`, `R² rises from ${F(MM[0].M.r2, 2)} to ${F(g.r2, 2)}: model 3 explains more. Check that <b>n is the same</b> in every column. If it falls, the models use different people and are not comparable.`)] };
    const pick = (k) => { host.querySelectorAll('[data-k]').forEach((x) => x.classList.toggle('hl', x.dataset.k === k)); say.innerHTML = E[k][1]; }; pick('m');
    return dcard(1, tx('Leer una tabla de regresión de un artículo', 'Read a regression table from an article'), lead(tx('Así se publican los resultados. Elige qué parte mirar y se destacará en la tabla. Los datos son simulados.', 'This is how results are published. Choose which part to look at and it will be highlighted in the table. The data are simulated.')), seg(Object.entries(E).map(([k, e]) => [k, e[0]]), 'm', pick, 'wrap'), host, say,
      callout('note', tx('¿Los resultados salen de un programa? El <a href="#outputs">Lector de outputs</a> explica cada número de R, Stata y SPSS.', 'Are the results from a program? The <a href="#outputs">Output reader</a> explains each number from R, Stata and SPSS.')));
  }

  const stepsCard = () => steps({ lead: tx('Todos los ejemplos usan un mismo modelo imaginario:<br><b>Puntaje = 300 + 8 × horas de estudio + 30 × privado</b> (privado = 1 si el colegio es privado, 0 si es público).', 'All the examples use the same imaginary model:<br><b>Score = 300 + 8 × hours of study + 30 × private</b> (private = 1 if the school is private, 0 if it is public).'), tabs: [
    { label: tx('Predecir', 'Predict'), intro: tx('¿Qué puntaje se espera para alguien que estudia <b>5</b> horas y va a un colegio <b>privado</b>?', 'What score is expected for someone who studies <b>5</b> hours and attends a <b>private</b> school?'), steps: [
      { t: tx('Reemplaza cada variable por su valor.', 'Replace each variable with its value.'), r: '300 + 8 × 5 + 30 × 1' },
      { t: tx('Multiplica y suma.', 'Multiply and add.'), r: '300 + 40 + 30 = <b>370</b>' },
      { t: tx('¿Y con las mismas horas en un colegio público?', 'And with the same hours in a public school?'), r: '300 + 40 + 0 = <b>340</b>' },
      { t: tx('Resta las dos predicciones.', 'Subtract the two predictions.'), r: tx('370 − 340 = <b>30</b>, justo el coeficiente de "privado". Sería 30 con cualquier número de horas, siempre que sea el mismo para ambos: eso es <b>mantener constante</b>.', '370 − 340 = <b>30</b>, exactly the coefficient of "private". It would be 30 with any number of hours, as long as it is the same for both: that is <b>holding constant</b>.') }] },
    { label: tx('Por qué cambia un coeficiente', 'Why a coefficient changes'), intro: tx('Sin controlar por nada, los colegios privados tienen en promedio <b>50</b> puntos más. En el modelo la diferencia es <b>30</b>. ¿Adónde se fueron los otros 20?', 'Without controlling for anything, private schools score on average <b>50</b> points more. In the model the difference is <b>30</b>. Where did the other 20 go?'), steps: [
      { t: tx('Compara los grupos en la otra variable.', 'Compare the groups on the other variable.'), r: tx('Quienes van a privados estudian en promedio <b>2,5 horas más</b>.', 'Those in private schools study on average <b>2.5 more hours</b>.') },
      { t: tx('¿Cuántos puntos se asocian a esas horas?', 'How many points are associated with those hours?'), r: tx('2,5 × 8 = <b>20 puntos</b>', '2.5 × 8 = <b>20 points</b>') },
      { t: tx('Réstalos de la diferencia inicial.', 'Subtract them from the initial difference.'), r: tx('50 − 20 = <b>30 puntos</b>: lo que queda entre estudiantes que estudian las mismas horas.', '50 − 20 = <b>30 points</b>: what remains between students who study the same hours.') },
      { t: tx('¿Son esos 30 el efecto de ir a un colegio privado?', 'Are those 30 the effect of attending a private school?'), r: tx('No necesariamente. Los grupos pueden diferir en otras cosas que el modelo no incluye, como el ingreso del hogar.', 'Not necessarily. The groups may differ in other things the model does not include, such as household income.') }] },
    { label: tx('De la tabla a la frase', 'From table to sentence'), intro: tx('En la tabla aparece: Horas de estudio <b>8,0*** (2,0)</b>; n = 400.', 'The table shows: Hours of study <b>8.0*** (2.0)</b>; n = 400.'), steps: [
      { t: tx('Divide el coeficiente por su error estándar.', 'Divide the coefficient by its standard error.'), r: tx('8,0 / 2,0 = <b>4</b>. Supera 2, así que es significativo; las tres estrellas indican p < 0,001.', '8.0 / 2.0 = <b>4</b>. It is above 2, so it is significant; the three stars indicate p < 0.001.') },
      { t: tx('Construye el intervalo aproximado: ± 2 errores estándar.', 'Build the approximate interval: ± 2 standard errors.'), r: tx('8 ± 4 = de <b>4 a 12</b> puntos por hora', '8 ± 4 = from <b>4 to 12</b> points per hour') },
      { t: tx('Escribe la frase completa.', 'Write the full sentence.'), r: tx('"Cada hora adicional de estudio se asocia con 8 puntos más en la prueba (IC 95% aproximado: 4 a 12), <b>manteniendo constante el tipo de colegio</b>."', '"Each additional hour of study is associated with 8 more points on the test (approximate 95% CI: 4 to 12), <b>holding type of school constant</b>."') }] }] });

  register({
    hook: hookCard,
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
        lead(tx(`Ajustamos el modelo con una muestra simulada de <b>${M.n} ${T.pop.units}</b>. Pasa el mouse sobre cada número y cada variable de la ecuación, o tócalos en el teléfono.`, `We fit the model with a simulated sample of <b>${M.n} ${T.pop.units}</b>. Hover over each number and each variable in the equation, or tap them on a phone.`)),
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

      el.appendChild(articleCard(T));

      // ---- 3. Calculadora de predicción ----
      const vals = xMeans.slice(0, 3).map((v) => Math.round(v * 10) / 10); let gv = 0;
      const predBox = h('div');
      function drawPred() {
        predBox.innerHTML = '';
        const parts = [{ label: tx('Intercepto (β₀)', 'Intercept (β₀)'), v: b[0], tip: { tag: tx('Componente', 'Component'), title: `β₀ = ${F(b[0], 2)}`, body: tx('Punto de partida de la predicción, antes de sumar el aporte de cada variable.', 'Starting point of the prediction, before adding the contribution of each variable.') } }]
          .concat(T.xs.map((x, i) => ({ label: `${x.short} = ${F(vals[i], 1)}`, v: b[i + 1] * vals[i], tip: { tag: tx('Aporte', 'Contribution'), title: `β × X = ${F(b[i + 1], 2)} × ${F(vals[i], 1)} = ${F(b[i + 1] * vals[i], 2)}`, body: tx(`Lo que ${x.short} suma (o resta) a la predicción de ${Y.short}.`, `What ${x.short} adds to (or subtracts from) the prediction of ${Y.short}.`) } })))
          .concat([{ label: gv ? T.group.b : T.group.a, v: b[4] * gv, tip: { tag: tx('Aporte', 'Contribution'), title: `β₄ × ${gv} = ${F(b[4] * gv, 2)}`, body: gv ? tx(`Como pertenece a ${T.group.b}, se suma el coeficiente de la dummy.`, `Since they belong to ${T.group.b}, the dummy coefficient is added.`) : tx(`${T.group.a} es la categoría de referencia: su aporte es 0.`, `${T.group.a} is the reference category: its contribution is 0.`) } }]);
        const yhat = Stats.sum(parts.map((p) => p.v));
        let acc = 0; const steps = parts.map((p) => { const st = { ...p, from: acc, to: acc + p.v }; acc += p.v; return st; });
        const lo = Math.min(0, ...steps.map((p) => Math.min(p.from, p.to))), hi = Math.max(...steps.map((p) => Math.max(p.from, p.to)));
        const c = chart({ x: [lo, hi + (hi - lo) * 0.05], y: [0, 1], h: 72 + steps.length * 36, m: { t: 10, r: 20, b: 48, l: 200 }, yTicks: [], xLabel: `${Y.short} (${Y.unit})` });
        steps.forEach((p, i) => {
          const yy = 14 + i * 36;
          c.plot.appendChild(s('text', { x: 192, y: yy + 16, 'text-anchor': 'end', class: 'bar-label' }, p.label));
          c.plot.appendChild(s('rect', { class: 'bar ' + (p.v >= 0 ? 'pos' : 'neg'), x: c.X(Math.min(p.from, p.to)), width: Math.max(1.5, Math.abs(c.X(p.to) - c.X(p.from))), y: yy, height: 24, tip: p.tip }));
        });
        predBox.appendChild(c.svg);
        predBox.appendChild(h('div', { class: 'pred-result', tip: { tag: tx('Predicción', 'Prediction'), title: `Ŷ = ${fy(yhat)} ${Y.unit}`, body: tx(`La suma de todos los aportes. Es el valor <b>promedio esperado</b> de ${Y.short} para ${T.pop.units} con estas características; cada persona real se desviará de él (residuo).`, `The sum of all contributions. It is the <b>expected average</b> value of ${Y.short} for ${T.pop.units} with these characteristics; each real person will deviate from it (residual).`) } },
          tx('Predicción: ', 'Prediction: '), h('b', null, `${fy(yhat)} ${Y.unit}`)));
      }
      el.appendChild(App.dcard(1, tx('Calculadora de predicción', 'Prediction calculator'),
        lead(tx('Elige valores para cada predictor y mira cómo se construye la predicción, sumando el aporte de cada término de la ecuación.', 'Choose values for each predictor and see how the prediction is built, adding the contribution of each term in the equation.')),
        h('div', { class: 'controls' },
          T.xs.map((x, i) => slider({ label: x.short, min: Math.max(x.min ?? 0, x.mean - 2.5 * x.sd), max: x.mean + 2.5 * x.sd, step: x.sd / 20, value: vals[i], fmt: (v) => F(v, 1), onInput: (v) => { vals[i] = v; drawPred(); } })),
          h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, T.group.name), select([{ value: '0', label: T.group.a }, { value: '1', label: T.group.b }], '0', (v) => { gv = +v; drawPred(); }))),
        predBox));
      drawPred();

      // ---- Practica ----
      const x0 = T.xs[0];
      const EX = { type: 'opt', title: tx('Interpretar un coeficiente', 'Interpret a coefficient'),
        question: tx(`En el modelo, el coeficiente de <b>${x0.v}</b> (${x0.name}) es <b>${F(b[1], 2)}</b>. ¿Cuál es la interpretación correcta?`, `In the model, the coefficient of <b>${x0.v}</b> (${x0.name}) is <b>${F(b[1], 2)}</b>. What is the correct interpretation?`),
        options: shuffle([
          { text: tx(`Por cada unidad adicional de ${x0.short}, ${Y.short} ${b[1] >= 0 ? 'aumenta' : 'disminuye'} en promedio ${F(Math.abs(b[1]), 2)} ${Y.unit}, manteniendo constantes las demás variables.`, `For each additional unit of ${x0.short}, ${Y.short} ${b[1] >= 0 ? 'increases' : 'decreases'} on average by ${F(Math.abs(b[1]), 2)} ${Y.unit}, holding the other variables constant.`), correct: true, why: tx('Exacto: es un efecto <b>parcial</b>, promedio y condicionado a los demás predictores.', 'Exactly: it is a <b>partial</b> effect, averaged and conditional on the other predictors.') },
          { text: tx(`Cada persona con una unidad más de ${x0.short} tiene exactamente ${F(Math.abs(b[1]), 2)} ${Y.unit} ${b[1] >= 0 ? 'más' : 'menos'} de ${Y.short}.`, `Each person with one more unit of ${x0.short} has exactly ${F(Math.abs(b[1]), 2)} ${Y.unit} ${b[1] >= 0 ? 'more' : 'less'} ${Y.short}.`), why: tx('Es un efecto <b>promedio</b>, no exacto para cada persona: existen los residuos.', 'It is an <b>average</b> effect, not exact for each person: there are residuals.') },
          { text: tx(`${x0.short} explica el ${F(Math.abs(b[1]), 0)}% de la variación de ${Y.short}.`, `${x0.short} explains ${F(Math.abs(b[1]), 0)}% of the variation in ${Y.short}.`), why: tx('El porcentaje de variación explicada lo da el R² del modelo completo, no un coeficiente.', 'The percentage of variation explained is given by the R² of the full model, not by a coefficient.') },
          { text: tx(`Si ${x0.short} aumenta en una unidad, ${Y.short} cambia en ${F(Math.abs(b[1]), 2)}, sin importar las demás variables.`, `If ${x0.short} increases by one unit, ${Y.short} changes by ${F(Math.abs(b[1]), 2)}, regardless of the other variables.`), why: tx('Falta la cláusula clave: "manteniendo constantes las demás variables". Sin controles, el efecto podría ser distinto (compara con la regresión simple).', 'The key clause is missing: "holding the other variables constant". Without controls, the effect could be different (compare with the simple regression).') },
        ], 13) };
      el.append(stepsCard(), fichas(Fichas.regresion(T, { data, y, X, M })), practice([
        { type: 'num', title: tx('Predecir', 'Predict'), question: tx('Con <b>Puntaje = 300 + 8 × horas + 30 × privado</b>, ¿qué puntaje se espera para quien estudia <b>10</b> horas en un colegio <b>público</b>?', 'With <b>Score = 300 + 8 × hours + 30 × private</b>, what score is expected for someone who studies <b>10</b> hours in a <b>public</b> school?'), answer: 380, hint: tx('Público significa privado = 0.', 'Public means private = 0.'), why: '300 + 8 × 10 + 30 × 0 = 380.', wrong: [[410, tx('Sumaste los 30 de los colegios privados.', 'You added the 30 for private schools.')], [80, tx('Falta el intercepto.', 'The intercept is missing.')]] },
        EX,
        { type: 'num', title: tx('Descontar una diferencia', 'Remove a difference'), question: tx('Los hombres ganan <b>120</b> mil pesos más que las mujeres. También trabajan en promedio <b>5</b> horas más por semana de manera remunerada, y cada hora se asocia con <b>10</b> mil pesos. ¿Qué diferencia queda (en miles) a igualdad de horas?', 'Men earn <b>120</b> thousand more than women. They also work on average <b>5</b> more paid hours per week, and each hour is associated with <b>10</b> thousand. What difference remains (in thousands) with equal hours?'), answer: 70, hint: tx('Calcula cuánto se debe a las horas y réstalo.', 'Work out how much is due to the hours and subtract it.'), why: tx('5 × 10 = 50 se deben a las horas; 120 − 50 = 70. Ojo: que ellas trabajen menos horas remuneradas también es parte de la desigualdad. Controlar por algo no lo vuelve irrelevante.', '5 × 10 = 50 are due to hours; 120 − 50 = 70. Note: that women work fewer paid hours is also part of the inequality. Controlling for something does not make it irrelevant.'), wrong: [[50, tx('Eso es lo que se debe a las horas. Falta restarlo.', 'That is what is due to the hours. It still has to be subtracted.')]] },
        { type: 'opt', title: tx('Comparar columnas', 'Compare columns'), question: tx('El coeficiente de "ver noticias" es 0,40*** en el modelo 1 y 0,03 (sin estrellas) en el modelo 2, que agrega edad. ¿Qué interpretas?', 'The coefficient of "watching news" is 0.40*** in model 1 and 0.03 (no stars) in model 2, which adds age. How do you interpret it?'), options: shuffle([{ text: tx('Gran parte de la relación inicial se debía a la edad.', 'Much of the initial relationship was due to age.'), correct: true, why: tx('Entre personas de la misma edad, ver noticias casi no se relaciona con el resultado.', 'Among people of the same age, watching news is almost unrelated to the outcome.') }, { text: tx('El modelo 2 está mal, porque perdió la significancia.', 'Model 2 is wrong, because it lost significance.'), why: tx('Perder significancia al controlar es un resultado informativo, no un error.', 'Losing significance when controlling is an informative result, not an error.') }, { text: tx('Conviene informar sólo el modelo 1.', 'Only model 1 should be reported.'), why: tx('Sería ocultar que la relación no se mantiene. Se informan ambos.', 'That would hide the fact that the relationship does not hold. Both are reported.') }], 19) },
        { type: 'opt', title: tx('Elegir los controles', 'Choose the controls'), question: tx('Quieres estimar el efecto total de la educación sobre el ingreso. ¿Cuál de estas variables <b>no</b> conviene agregar como control?', 'You want to estimate the total effect of education on income. Which of these variables should you <b>not</b> add as a control?'), options: shuffle([{ text: tx('El tipo de ocupación que la persona consiguió', 'The type of occupation the person obtained'), correct: true, why: tx('Es una consecuencia de la educación, y parte de cómo ésta influye en el ingreso. Al controlarla, borras parte del efecto que buscas.', 'It is a consequence of education, and part of how it influences income. By controlling for it, you erase part of the effect you are looking for.') }, { text: tx('La educación de los padres', "The parents' education"), why: tx('Conviene incluirla: influye en la educación y también en el ingreso.', 'It should be included: it influences education and also income.') }, { text: tx('La edad', 'Age'), why: tx('Conviene incluirla: se relaciona con el ingreso y con la educación alcanzada por cada generación.', 'It should be included: it is related to income and to the education reached by each generation.') }], 28) },
      ]));
    },
  });
})();
