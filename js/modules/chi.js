(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, callout, dcard, seg, table, hook, steps, fichas, practice } = App;
  const F = Stats.fmt, P = (x) => Stats.pctFmt(x);

  /** Dibuja una distribución (chi² o t) con región de rechazo y estadístico observado. */
  function testPlot({ pdf, xlo, xhi, crit, obs, twoTailed, label, statName, p, df, ctx }) {
    let ymax = 0; const N = 240, xs = [];
    for (let i = 0; i <= N; i++) { const x = xlo + (xhi - xlo) * i / N; const y = pdf(x); xs.push([x, y]); if (isFinite(y)) ymax = Math.max(ymax, y); }
    const c = chart({ x: [xlo, xhi], y: [0, ymax * 1.12], h: 240, xLabel: label, yLabel: tx('densidad', 'density'), yFmt: () => '' });
    const area = (a, b, cls, t) => {
      const pts = [[c.X(a), c.Y(0)]];
      xs.filter(([x]) => x >= a && x <= b).forEach(([x, y]) => pts.push([c.X(x), c.Y(Math.min(y, ymax * 1.1))]));
      pts.push([c.X(b), c.Y(0)]);
      c.plot.appendChild(s('path', { d: pathFrom(pts) + 'Z', class: 'region ' + cls, tip: t }));
    };
    area(twoTailed ? -crit : xlo, crit, 'r-accept', { tag: tx('Zona de no rechazo', 'Non-rejection zone'), title: tx('Resultados esperables si H₀ es cierta', 'Results expected if H₀ is true'), body: tx(`Si no hubiera ${ctx.effect} en la población, el 95% de las muestras daría un ${statName} dentro de esta zona.`, `If there were no ${ctx.effect} in the population, 95% of samples would give a ${statName} within this zone.`) });
    const rej = { tag: tx('Región de rechazo (α = 5%)', 'Rejection region (α = 5%)'), title: tx(`${statName} más extremo que ${F(crit, 2)}`, `${statName} more extreme than ${F(crit, 2)}`), body: tx(`Sólo el 5% de las muestras caería aquí si H₀ fuera cierta. Si nuestro estadístico cae en esta zona, <b>rechazamos H₀</b>.`, `Only 5% of samples would fall here if H₀ were true. If our statistic falls in this zone, <b>we reject H₀</b>.`) };
    area(crit, xhi, 'r-reject', rej);
    if (twoTailed) area(xlo, -crit, 'r-reject', rej);
    c.plot.appendChild(s('path', { d: pathFrom(xs.map(([x, y]) => [c.X(x), c.Y(Math.min(y, ymax * 1.1))])), class: 'curve strong',
      tip: { tag: tx('Distribución bajo H₀', 'Distribution under H₀'), title: tx(`Distribución ${statName}${tx(' con ', ' with ')}${F(df, df % 1 ? 1 : 0)} grados de libertad`, `${statName} distribution with ${F(df, df % 1 ? 1 : 0)} degrees of freedom`), body: tx(`Muestra qué valores del estadístico serían esperables <b>sólo por azar</b>, si la hipótesis nula fuera cierta.`, `It shows which values of the statistic would be expected <b>by chance alone</b>, if the null hypothesis were true.`) } }));
    const ox = Math.max(xlo, Math.min(xhi, obs));
    c.plot.appendChild(s('line', { class: 'obs-line', x1: c.X(ox), x2: c.X(ox), y1: c.m.t, y2: c.Y(0),
      tip: { tag: tx('Nuestro resultado', 'Our result'), title: tx(`${statName} observado = ${F(obs, 2)}`, `observed ${statName} = ${F(obs, 2)}`), body: tx(`Valor p <b>${Stats.eqP(p)}</b>: la probabilidad de obtener un ${statName} tan extremo o más, si H₀ fuera cierta. ${p < 0.05 ? 'Como es menor a 0,05, <b>rechazamos H₀</b>.' : 'Como no es menor a 0,05, <b>no rechazamos H₀</b> (lo que no prueba que H₀ sea cierta).'}`, `p-value = <b>${Stats.fmtP(p)}</b>: the probability of getting a ${statName} this extreme or more, if H₀ were true. ${p < 0.05 ? 'Since it is below 0.05, <b>we reject H₀</b>.' : 'Since it is not below 0.05, <b>we do not reject H₀</b> (which does not prove H₀ is true).'}`) } }));
    c.plot.appendChild(s('text', { x: c.X(ox) + 6, y: c.m.t + 12, class: 'obs-label' }, `${statName} = ${F(obs, 2)}`));
    return c.svg;
  }
  App.testPlot = testPlot;

  // ---------- Para qué sirve ----------
  function hookCard(T) {
    const L = T.cat1.levels, pY = T.cat2.pYes, pm = Stats.sum(pY.map((p, i) => p * T.cat1.probs[i])), host = h('div'), say = h('p', { class: 'hook-a' }), pc = (v) => F(v * 100, 0) + '%';
    const draw = (k) => { const c = chart({ x: [0, 1], y: [0, 3], h: 220, yTicks: [], xTicks: [0, 0.25, 0.5, 0.75, 1], xFmt: pc, m: { t: 10, r: 20, b: 34, l: 140 } });
      L.forEach((l, i) => { const p = k === 'obs' ? pY[i] : pm, y = c.Y(3 - i) + 9, hh = c.Y(0) - c.Y(1) - 18; c.plot.append(s('rect', { class: 'bar yes', x: c.X(0), width: c.X(p) - c.X(0), y, height: hh }), s('rect', { class: 'bar no', x: c.X(p), width: c.X(1) - c.X(p), y, height: hh }), s('text', { class: 'bar-val', x: c.X(p) - 8, y: y + hh / 2 + 4, 'text-anchor': 'end' }, pc(p)), s('text', { class: 'bar-label', x: 132, y: y + hh / 2 + 4, 'text-anchor': 'end' }, l)); });
      host.innerHTML = ''; host.appendChild(c.svg); const hi = pY.indexOf(Math.max(...pY)), lo = pY.indexOf(Math.min(...pY));
      say.innerHTML = k === 'obs' ? tx(`En "${L[hi]}" el porcentaje es <b>${pc(pY[hi])}</b>; en "${L[lo]}", <b>${pc(pY[lo])}</b>. Parece haber una relación. Compara con lo que veríamos si no la hubiera.`, `In "${L[hi]}" the percentage is <b>${pc(pY[hi])}</b>; in "${L[lo]}", <b>${pc(pY[lo])}</b>. There seems to be a relationship. Compare with what we would see if there were none.`)
        : tx(`Sin relación, el porcentaje sería el mismo en todos los grupos: <b>${pc(pm)}</b>. La prueba <b>chi cuadrado</b> mide qué tan lejos está lo observado de esta situación, y si esa distancia podría ser sólo azar.`, `With no relationship, the percentage would be the same in every group: <b>${pc(pm)}</b>. The <b>chi-square</b> test measures how far what we observed is from this situation, and whether that distance could be just chance.`); };
    draw('obs');
    return hook({ question: tx(`¿Hay relación entre ${T.cat1.name} y ${T.cat2.name}?`, `Is there a relationship between ${T.cat1.name} and ${T.cat2.name}?`),
      lead: tx(`Las dos son variables categóricas, así que no hay promedios que comparar: comparamos porcentajes. En color, quienes cumplen "${T.cat2.event}".`, `Both are categorical variables, so there are no averages to compare: we compare percentages. In color, those who meet "${T.cat2.event}".`),
      visual: h('div', null, seg([['obs', tx('Lo observado', 'What we observed')], ['ind', tx('Si no hubiera relación', 'If there were no relationship')]], 'obs', draw), host, say),
      others: [tx('¿El voto cambia según la edad?', 'Does voting differ by age?'), tx('¿Mi muestra se parece a la población del censo?', 'Does my sample resemble the census population?'), tx('¿Qué grupo se aparta más de lo esperado?', 'Which group departs most from what was expected?')] });
  }

  const strengthCard = () => dcard(1, tx('Después del valor p: cuánta asociación y dónde', 'After the p-value: how much association and where'),
    lead(tx('Un χ² significativo sólo dice que hay relación. Faltan dos preguntas.', 'A significant χ² only says that there is a relationship. Two questions remain.')),
    table([tx('Pregunta', 'Question'), tx('Qué mirar', 'What to look at'), tx('Cómo leerlo', 'How to read it')], [
      [tx('¿Qué tan fuerte es?', 'How strong is it?'), tx('<b>V de Cramér</b>', "<b>Cramér's V</b>"), tx('De 0 (nada) a 1 (total). En tablas pequeñas, cerca de 0,1 es débil, 0,3 moderada y 0,5 fuerte', 'From 0 (none) to 1 (total). In small tables, around 0.1 is weak, 0.3 moderate and 0.5 strong')],
      [tx('¿Dónde está?', 'Where is it?'), tx('<b>Residuos</b> de cada celda', '<b>Residuals</b> of each cell'), tx('Más de 2: muchos más casos de lo esperado. Menos de −2: muchos menos', 'Above 2: many more cases than expected. Below −2: many fewer')],
      [tx('¿Cómo se lo cuento a otra persona?', 'How do I tell someone else?'), tx('<b>Porcentajes</b> por grupo', '<b>Percentages</b> by group'), tx('Es lo que cualquiera entiende. Van siempre junto a la prueba', 'It is what everyone understands. They always go with the test')]]),
    callout('tip', tx('Vuelve al gráfico de arriba y deja fija la fuerza de la asociación. Al aumentar la muestra, χ² crece y p baja, pero la V de Cramér casi no cambia.', "Go back to the chart above and keep the strength of the association fixed. As the sample grows, χ² rises and p falls, but Cramér's V hardly changes.")));

  const stepsCard = () => { const tb = (a) => table(['', tx('Participa', 'Participates'), tx('No participa', 'Does not'), 'Total'], [[tx('Joven', 'Young'), ...a[0]], [tx('Mayor', 'Older'), ...a[1]], ['Total', '50', '50', '100']]);
    return steps({ lead: tx('Una tabla de 2 × 2 calculada por completo, y una comparación con el censo.', 'A 2 × 2 table calculated in full, and a comparison with the census.'), tabs: [
      { label: tx('Dos variables', 'Two variables'), intro: tx('Preguntamos a 100 personas si participan en alguna organización: 20 de 50 jóvenes y 30 de 50 mayores dicen que sí.', 'We ask 100 people whether they take part in any organization: 20 of 50 young people and 30 of 50 older people say yes.'), steps: [
        { t: tx('Escribe la tabla con los conteos.', 'Write the table with the counts.'), r: tb([['20', '30', '50'], ['30', '20', '50']]) },
        { t: tx('Calcula los casos esperados: total de la fila × total de la columna ÷ total.', 'Calculate the expected cases: row total × column total ÷ total.'), r: tx('50 × 50 / 100 = <b>25</b> en cada celda', '50 × 50 / 100 = <b>25</b> in each cell') },
        { t: tx('En cada celda: diferencia al cuadrado, dividida por lo esperado.', 'In each cell: squared difference, divided by the expected count.'), r: '(20 − 25)² / 25 = 25 / 25 = <b>1</b>' },
        { t: tx('Suma las cuatro celdas.', 'Add up the four cells.'), r: 'χ² = 1 + 1 + 1 + 1 = <b>4</b>' },
        { t: tx('Calcula los grados de libertad y busca el valor p.', 'Calculate the degrees of freedom and find the p-value.'), r: tx('(2 − 1) × (2 − 1) = <b>1</b>, y p = <b>0,046</b>. Hay evidencia de asociación.', '(2 − 1) × (2 − 1) = <b>1</b>, and p = <b>0.046</b>. There is evidence of association.') },
        { t: tx('Calcula la V de Cramér.', "Calculate Cramér's V."), r: tx('√(4 / 100) = <b>0,2</b>: una asociación entre débil y moderada.', '√(4 / 100) = <b>0.2</b>: a weak to moderate association.') }] },
      { label: tx('Comparar con el censo', 'Compare with the census'), intro: tx('Tu muestra tiene <b>72 mujeres y 48 hombres</b>. Según el censo, la población es mitad y mitad. ¿Es una desviación esperable?', 'Your sample has <b>72 women and 48 men</b>. According to the census, the population is half and half. Is this an expected deviation?'), steps: [
        { t: tx('Calcula los casos esperados según el censo.', 'Calculate the expected cases according to the census.'), r: tx('120 × 0,5 = <b>60</b> de cada sexo', '120 × 0.5 = <b>60</b> of each sex') },
        { t: tx('Calcula cada contribución y súmalas.', 'Calculate each contribution and add them up.'), r: tx('12² / 60 + 12² / 60 = 2,4 + 2,4 = <b>4,8</b>', '12² / 60 + 12² / 60 = 2.4 + 2.4 = <b>4.8</b>') },
        { t: tx('Busca el valor p. Los grados de libertad son categorías − 1.', 'Find the p-value. The degrees of freedom are categories − 1.'), r: tx('2 − 1 = 1, y p = <b>0,028</b>', '2 − 1 = 1, and p = <b>0.028</b>') },
        { t: tx('Interpreta.', 'Interpret.'), r: tx('La muestra tiene más mujeres de lo que explicaría el azar. Conviene revisar quiénes no respondieron o usar <a href="#muestreo">ponderadores</a>. Esta versión se llama prueba de <b>bondad de ajuste</b>.', 'The sample has more women than chance would explain. It is worth checking who did not respond or using <a href="#muestreo">weights</a>. This version is called a <b>goodness-of-fit</b> test.') }] }] }); };

  const practiceCard = (T, EX1) => practice([
    { type: 'num', title: tx('Calcular una frecuencia esperada', 'Calculate an expected frequency'), question: tx('En una tabla de <b>200</b> casos, una fila suma <b>40</b> y una columna suma <b>50</b>. ¿Cuántos casos se esperan en su cruce si no hay relación?', 'In a table of <b>200</b> cases, a row adds up to <b>40</b> and a column to <b>50</b>. How many cases are expected where they cross if there is no relationship?'), answer: 10, hint: tx('Total de la fila × total de la columna ÷ total.', 'Row total × column total ÷ total.'), why: '40 × 50 / 200 = 10.' },
    { type: 'num', title: tx('Contar los grados de libertad', 'Count the degrees of freedom'), question: tx('¿Cuántos grados de libertad tiene una tabla de <b>3 filas y 4 columnas</b>?', 'How many degrees of freedom does a table with <b>3 rows and 4 columns</b> have?'), answer: 6, hint: tx('(filas − 1) × (columnas − 1)', '(rows − 1) × (columns − 1)'), why: '(3 − 1) × (4 − 1) = 2 × 3 = 6.', wrong: [[12, tx('12 es el número de celdas. Resta 1 a las filas y a las columnas antes de multiplicar.', '12 is the number of cells. Subtract 1 from the rows and from the columns before multiplying.')]] },
    EX1,
    { type: 'opt', title: tx('Leer un residuo', 'Read a residual'), question: tx(`En la celda "${T.cat1.levels[0]}" y "${T.cat2.no}", el residuo es 3,4. ¿Qué significa?`, `In the cell "${T.cat1.levels[0]}" and "${T.cat2.no}", the residual is 3.4. What does it mean?`), options: shuffle([
      { text: tx('Hay bastantes más casos ahí de los que habría sin relación.', 'There are considerably more cases there than there would be with no relationship.'), correct: true, why: tx('Es positivo y mayor que 2: esa celda contribuye a la asociación.', 'It is positive and above 2: that cell contributes to the association.') },
      { text: tx('Hay 3,4 casos más de lo esperado.', 'There are 3.4 more cases than expected.'), why: tx('El residuo está estandarizado: no se mide en casos.', 'The residual is standardized: it is not measured in cases.') },
      { text: tx('Esa celda tiene un error de registro.', 'That cell has a recording error.'), why: tx('Un residuo grande no es un error: muestra dónde está la asociación.', 'A large residual is not an error: it shows where the association is.') }], 7) },
    { type: 'opt', title: tx('Detectar el error', 'Spot the error'), question: tx('Alguien calcula χ² con una tabla de porcentajes en lugar de conteos. ¿Qué problema hay?', 'Someone calculates χ² from a table of percentages instead of counts. What is the problem?'), options: shuffle([
      { text: tx('Se pierde el tamaño de la muestra, y el valor p queda mal.', 'The sample size is lost, and the p-value is wrong.'), correct: true, why: tx('Con porcentajes es como si siempre hubiera 100 casos. El cálculo necesita los conteos reales.', 'With percentages it is as if there were always 100 cases. The calculation needs the actual counts.') },
      { text: tx('Ninguno: el resultado es el mismo.', 'None: the result is the same.'), why: tx('Sólo coincidiría si la muestra tuviera exactamente 100 casos.', 'It would only match if the sample had exactly 100 cases.') },
      { text: tx('Los porcentajes no suman 100.', 'The percentages do not add up to 100.'), why: tx('Aunque sumen 100, falta saber cuántos casos hay detrás.', 'Even if they add up to 100, we still need to know how many cases are behind them.') }], 16) }]);

  register({
    hook: hookCard,
    id: 'chi', num: 4, group: 'learn', title: tx('Chi cuadrado (χ²)', 'Chi-square (χ²)'),
    subtitle: (T) => tx(`La prueba χ² de independencia evalúa si dos variables <b>categóricas</b> están asociadas. Aquí: ¿se relaciona <b>${T.cat1.name}</b> con <b>${T.cat2.name}</b>?`, `The χ² test of independence evaluates whether two <b>categorical</b> variables are associated. Here: is <b>${T.cat1.name}</b> related to <b>${T.cat2.name}</b>?`),
    render(el, T) {
      const L = T.cat1.levels, C = [T.cat2.no, T.cat2.yes];
      const r = Stats.rng(Stats.hashStr(T.id + 'chi'));
      const MAXN = 2000, U = Array.from({ length: MAXN }, () => [r(), r()]);
      const pbar = Stats.sum(T.cat2.pYes.map((p, i) => p * T.cat1.probs[i]));
      let k = 1, n = 300;

      el.appendChild(App.dcard(1, tx('Las hipótesis', 'The hypotheses'),
        h('div', { class: 'hyp' },
          h('div', { class: 'hyp-item', tip: { tag: tx('Hipótesis nula', 'Null hypothesis'), title: tx('H₀: independencia', 'H₀: independence'), body: tx(`Supone que en la población <b>no hay relación</b>: la proporción de "${T.cat2.yes}" es la misma en todos los niveles de ${T.cat1.name}. La prueba busca evidencia <i>en contra</i> de esto.`, `It assumes there is <b>no relationship</b> in the population: the proportion of "${T.cat2.yes}" is the same at every level of ${T.cat1.name}. The test looks for evidence <i>against</i> this.`) } },
            h('b', null, 'H₀'), tx(` ${T.cat1.name} y ${T.cat2.name} son independientes.`, ` ${T.cat1.name} and ${T.cat2.name} are independent.`)),
          h('div', { class: 'hyp-item', tip: { tag: tx('Hipótesis alternativa', 'Alternative hypothesis'), title: tx('H₁: asociación', 'H₁: association'), body: tx('Al menos un nivel tiene una proporción distinta. Ojo: χ² no dice <b>cuál</b> ni en qué dirección; para eso miramos los residuos.', 'At least one level has a different proportion. Note: χ² does not say <b>which</b> one or in what direction; for that we look at the residuals.') } },
            h('b', null, 'H₁'), tx(` ${T.cat1.name} y ${T.cat2.name} están asociadas.`, ` ${T.cat1.name} and ${T.cat2.name} are associated.`)))));

      const body = h('div');
      el.appendChild(App.dcard(1, tx('Observado vs. esperado', 'Observed vs. expected'),
        lead(tx('Mueve la <b>fuerza de la asociación</b> real (en la población simulada) y el tamaño de muestra. Pasa el mouse sobre cada celda: el color muestra el <b>residuo estandarizado</b> (azul: menos casos de los esperados, naranja: más).', 'Move the real <b>strength of the association</b> (in the simulated population) and the sample size. Hover over each cell: the color shows the <b>standardized residual</b> (blue: fewer cases than expected, orange: more).')),
        h('div', { class: 'controls' },
          slider({ label: tx('Fuerza de la asociación', 'Strength of the association'), min: 0, max: 2, step: 0.1, value: k, fmt: (v) => v === 0 ? tx('ninguna', 'none') : '×' + F(v, 1), onInput: (v) => { k = v; draw(); } }),
          slider({ label: tx('Tamaño de muestra n', 'Sample size n'), min: 40, max: MAXN, step: 20, value: n, onInput: (v) => { n = v; draw(); } })),
        body));

      function draw() {
        const tab = L.map(() => [0, 0]);
        for (let i = 0; i < n; i++) {
          const [u1, u2] = U[i];
          let acc = 0, lv = 0; for (; lv < 3; lv++) { acc += T.cat1.probs[lv]; if (u1 < acc) break; } lv = Math.min(lv, 2);
          const p = Math.min(0.98, Math.max(0.02, pbar + k * (T.cat2.pYes[lv] - pbar)));
          tab[lv][u2 < p ? 1 : 0]++;
        }
        if (tab.some((row) => row[0] + row[1] === 0)) return;
        const R = Stats.chiSquare(tab);
        body.innerHTML = '';
        const resid = (i, j) => (R.observed[i][j] - R.expected[i][j]) / Math.sqrt(R.expected[i][j]);
        const color = (z) => { const a = Math.min(1, Math.abs(z) / 3); return z > 0 ? `rgba(232,119,34,${a * 0.55})` : `rgba(43,108,176,${a * 0.5})`; };
        const tbl = (kind) => h('table', { class: 'ctab compact' },
          h('thead', null, h('tr', null, h('th', null, kind === 'o' ? tx('Observado (O)', 'Observed (O)') : tx('Esperado (E)', 'Expected (E)')), C.map((c) => h('th', null, c)), h('th', { class: 'margin' }, tx('Total', 'Total')))),
          h('tbody', null, L.map((l, i) => h('tr', null, h('th', null, l),
            [0, 1].map((j) => {
              const O = R.observed[i][j], E = R.expected[i][j], z = resid(i, j);
              return h('td', { class: 'num', style: kind === 'o' ? { background: color(z) } : null,
                tip: kind === 'o'
                  ? { tag: tx('Celda observada', 'Observed cell'), title: `O = ${O}, E = ${F(E, 1)}`, body: tx(`Contribución al χ²: (O − E)²/E = (${O} − ${F(E, 1)})² / ${F(E, 1)} = <b>${F(R.contrib[i][j], 2)}</b>.<br>Residuo estandarizado: <b>${F(z, 2)}</b>. ${Math.abs(z) > 2 ? `Hay <b>${z > 0 ? 'más' : 'menos'}</b> casos de los esperados bajo independencia: esta celda empuja la asociación.` : 'Diferencia pequeña respecto de lo esperado.'}`, `Contribution to χ²: (O − E)²/E = (${O} − ${F(E, 1)})² / ${F(E, 1)} = <b>${F(R.contrib[i][j], 2)}</b>.<br>Standardized residual: <b>${F(z, 2)}</b>. ${Math.abs(z) > 2 ? `There are <b>${z > 0 ? 'more' : 'fewer'}</b> cases than expected under independence: this cell drives the association.` : 'Small difference from what was expected.'}`) }
                  : { tag: tx('Frecuencia esperada', 'Expected frequency'), title: `E = (${R.rows[i]} × ${R.cols[j]}) / ${R.N} = ${F(E, 1)}`, body: tx(`Cuántos casos esperaríamos en esta celda <b>si las variables fueran independientes</b>: total de la fila × total de la columna ÷ n.`, `How many cases we would expect in this cell <b>if the variables were independent</b>: row total × column total ÷ n.`) } },
                kind === 'o' ? O : F(E, 1));
            }),
            h('td', { class: 'num margin' }, R.rows[i])))),
          h('tfoot', null, h('tr', null, h('th', null, tx('Total', 'Total')), R.cols.map((c) => h('td', { class: 'num margin' }, c)), h('td', { class: 'num margin' }, R.N))));
        body.appendChild(h('div', { class: 'two-col' }, tbl('o'), tbl('e')));
        body.appendChild(h('div', { class: 'stats-row' },
          App.stat('χ²', F(R.chi2, 2), { tag: tx('Estadístico', 'Statistic'), title: tx('Chi cuadrado', 'Chi-square'), body: tx('Suma de las contribuciones de todas las celdas. Mientras más se alejan los observados de los esperados, más grande.', 'Sum of the contributions of all cells. The farther the observed values are from the expected ones, the larger it is.') }),
          App.stat(tx('gl', 'df'), R.df, { tag: tx('Grados de libertad', 'Degrees of freedom'), title: `${tx('(filas − 1) × (columnas − 1)', '(rows − 1) × (columns − 1)')} = (${L.length} − 1) × (2 − 1) = ${R.df}`, body: tx('Cuántas celdas pueden variar libremente una vez fijados los totales. Determina la forma de la distribución χ².', 'How many cells can vary freely once the totals are fixed. It determines the shape of the χ² distribution.') }),
          App.stat(tx('valor p', 'p-value'), Stats.fmtP(R.p), { tag: tx('Decisión', 'Decision'), title: tx('Valor p', 'p-value'), body: tx(`Probabilidad de obtener un χ² de ${F(R.chi2, 2)} o mayor si H₀ fuera cierta. ${R.p < 0.05 ? '<b>p < 0,05 → rechazamos H₀</b>: hay evidencia de asociación.' : '<b>p ≥ 0,05 → no rechazamos H₀</b>: los datos son compatibles con independencia.'}`, `Probability of getting a χ² of ${F(R.chi2, 2)} or larger if H₀ were true. ${R.p < 0.05 ? '<b>p < 0.05 → we reject H₀</b>: there is evidence of association.' : '<b>p ≥ 0.05 → we do not reject H₀</b>: the data are compatible with independence.'}`) }),
          App.stat(tx('V de Cramér', "Cramér's V"), F(R.cramerV, 2), { tag: tx('Tamaño del efecto', 'Effect size'), title: tx('V de Cramér (0 a 1)', "Cramér's V (0 to 1)"), body: tx('Mide la <b>fuerza</b> de la asociación, independiente de n. Orientación: ~0,1 débil, ~0,3 moderada, ≥0,5 fuerte. Con n grande, incluso asociaciones débiles son "significativas": por eso hay que mirar ambas cosas.', 'Measures the <b>strength</b> of the association, independent of n. Guide: ~0.1 weak, ~0.3 moderate, ≥0.5 strong. With large n, even weak associations are "significant": that is why you need to look at both.') })));
        const crit = Stats.chi2Inv(0.95, R.df);
        body.appendChild(testPlot({ pdf: (x) => Stats.chi2Pdf(x, R.df), xlo: 0.01, xhi: Math.max(crit * 2.2, R.chi2 * 1.15), crit, obs: R.chi2, twoTailed: false, label: tx('valor de χ²', 'χ² value'), statName: 'χ²', p: R.p, df: R.df, ctx: { effect: tx('asociación', 'association') } }));
      }
      draw();

      const FORM = () => [
        formula([
          { t: 'χ²', title: tx('Estadístico chi cuadrado', 'Chi-square statistic'), body: tx('Un solo número que resume cuánto difiere la tabla observada de la que esperaríamos bajo independencia.', 'A single number that summarizes how much the observed table differs from the one we would expect under independence.') }, ' = ',
          { t: 'Σ', title: tx('Sumatoria', 'Summation'), body: tx('Sumamos sobre <b>todas las celdas</b> de la tabla.', 'We add over <b>all the cells</b> of the table.') },
          { t: '<span class="frac"><span>(O − E)²</span><span>E</span></span>', title: tx('Contribución de cada celda', 'Contribution of each cell'), body: tx('La diferencia entre observado (O) y esperado (E), al cuadrado (para que no se cancelen positivos y negativos), relativa a lo esperado.', 'The difference between observed (O) and expected (E), squared (so positives and negatives do not cancel out), relative to the expected value.') },
          tx('&nbsp;&nbsp;&nbsp;con&nbsp;&nbsp;&nbsp;', '&nbsp;&nbsp;&nbsp;with&nbsp;&nbsp;&nbsp;'),
          { t: 'E<sub>ij</sub>', title: tx('Frecuencia esperada', 'Expected frequency'), body: tx('Los casos que habría en la celda (fila i, columna j) si no hubiera asociación.', 'The cases the cell (row i, column j) would have if there were no association.') }, ' = ',
          { t: '<span class="frac"><span>total fila<sub>i</sub> × total columna<sub>j</sub></span><span>n</span></span>', title: tx('Cómo se calcula E', 'How E is calculated'), body: tx('Si las variables son independientes, P(fila y columna) = P(fila) × P(columna). Multiplicado por n da los casos esperados.', 'If the variables are independent, P(row and column) = P(row) × P(column). Multiplied by n, it gives the expected cases.') }]),
        callout('note', tx('<b>Supuesto:</b> las frecuencias esperadas deberían ser al menos 5 en cada celda. Si no, conviene usar la prueba exacta de Fisher.', "<b>Assumption:</b> the expected frequencies should be at least 5 in each cell. If not, Fisher's exact test is better."))];

      const EX1 = ({ type: 'opt', title: tx('Leer un resultado', 'Read a result'),
        question: tx(`Un estudio reporta: "χ²(2) = 14,3; p = 0,001; V de Cramér = 0,08; n = 2.200" para la relación entre ${T.cat1.name} y ${T.cat2.name}. ¿Cuál es la mejor interpretación?`, `A study reports: "χ²(2) = 14.3; p = 0.001; Cramér's V = 0.08; n = 2,200" for the relationship between ${T.cat1.name} and ${T.cat2.name}. What is the best interpretation?`),
        options: shuffle([
          { text: tx('Hay evidencia de asociación, pero la asociación es débil.', 'There is evidence of association, but the association is weak.'), correct: true, why: tx('p < 0,05 indica que es poco probable que la asociación sea sólo azar; pero V = 0,08 indica que es débil. Con n grande, efectos pequeños resultan significativos.', 'p < 0.05 indicates the association is unlikely to be just chance; but V = 0.08 indicates it is weak. With large n, small effects turn out significant.') },
          { text: tx('Hay una asociación fuerte, porque p es muy pequeño.', 'There is a strong association, because p is very small.'), why: tx('El valor p no mide la fuerza de la asociación; para eso está la V de Cramér.', "The p-value does not measure the strength of the association; that is what Cramér's V is for.") },
          { text: tx('Las variables son independientes, porque V es casi 0.', 'The variables are independent, because V is almost 0.'), why: tx('V pequeño indica asociación débil, no ausencia de asociación; el test sí la detecta.', 'A small V indicates a weak association, not the absence of association; the test does detect it.') },
          { text: `${T.cat1.name} causa ${T.cat2.name}.`, why: tx('La prueba χ² sólo detecta asociación, no causalidad.', 'The χ² test only detects association, not causation.') },
        ], 5),
      });
      el.append(strengthCard(), stepsCard(), fichas(Fichas.chi(T, FORM)), practiceCard(T, EX1));
    },
  });
})();
