(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout } = App;
  const F = Stats.fmt, P = (x) => Stats.pctFmt(x);

  /** Tabla de contingencia cat1 (filas) × cat2 (columnas: no, sí) */
  function crossTab(rows, T) {
    const t = T.cat1.levels.map(() => [0, 0]);
    rows.forEach((r) => { t[r.c1][r.c2]++; });
    return t;
  }
  App.crossTab = crossTab;

  register({
    id: 'proporciones', num: 3, group: 'learn', title: tx('Probabilidades y proporciones', 'Probabilities and proportions'),
    subtitle: (T) => tx(`Una <b>proporción</b> es la fracción de casos con una característica. Leída como probabilidad, responde: si elijo a una persona al azar, ¿qué tan probable es que tenga esa característica? Aquí: <b>${T.cat2.event}</b>.`, `A <b>proportion</b> is the fraction of cases with a characteristic. Read as a probability, it answers: if I pick a person at random, how likely is it that they have that characteristic? Here: <b>${T.cat2.event}</b>.`),
    render(el, T) {
      const data = Themes.generate(T, 600, Stats.hashStr(T.id + 'prop'));
      const tab = crossTab(data, T);
      const N = data.length;
      const rowT = tab.map((r) => r[0] + r[1]);
      const colT = [0, 1].map((j) => Stats.sum(tab.map((r) => r[j])));
      const L = T.cat1.levels, C = [T.cat2.no, T.cat2.yes];
      let mode = 'n';

      const tblBox = h('div', { class: 'table-wrap' });
      function val(i, j) {
        const n = tab[i][j];
        if (mode === 'n') return n.toLocaleString(LOCALE);
        if (mode === 'tot') return P(n / N);
        return P(n / rowT[i]);
      }
      function drawTable() {
        tblBox.innerHTML = '';
        const cell = (i, j) => h('td', { class: 'num cell-' + j, tip: { tag: tx('Celda', 'Cell'), title: `${T.cat1.name} = ${L[i]} y ${T.cat2.name} = ${C[j]}`,
          body: tx(`<b>${tab[i][j]}</b> de ${N} casos.<br>• Probabilidad <b>conjunta</b> P(${L[i]} y ${C[j]}) = ${tab[i][j]}/${N} = <b>${P(tab[i][j] / N)}</b><br>• Probabilidad <b>condicional</b> P(${C[j]} | ${L[i]}) = ${tab[i][j]}/${rowT[i]} = <b>${P(tab[i][j] / rowT[i])}</b>: entre quienes tienen ${T.cat1.name} ${L[i]}, qué fracción ${C[j] === T.cat2.yes ? 'cumple' : 'no cumple'} la condición.`, `<b>${tab[i][j]}</b> of ${N} cases.<br>• <b>Joint</b> probability P(${L[i]} and ${C[j]}) = ${tab[i][j]}/${N} = <b>${P(tab[i][j] / N)}</b><br>• <b>Conditional</b> probability P(${C[j]} | ${L[i]}) = ${tab[i][j]}/${rowT[i]} = <b>${P(tab[i][j] / rowT[i])}</b>: among those with ${T.cat1.name} ${L[i]}, what fraction ${C[j] === T.cat2.yes ? 'meet' : 'do not meet'} the condition.`) } }, val(i, j));
        tblBox.appendChild(h('table', { class: 'ctab' },
          h('thead', null, h('tr', null, h('th', null, `${T.cat1.name} ↓ / ${T.cat2.name} →`), C.map((c) => h('th', null, c)), h('th', { class: 'margin' }, tx('Total', 'Total')))),
          h('tbody', null, L.map((l, i) => h('tr', null, h('th', null, l), cell(i, 0), cell(i, 1),
            h('td', { class: 'num margin', tip: { tag: tx('Marginal de fila', 'Row marginal'), title: tx(`Total ${L[i]}: ${rowT[i]}`, `Total ${L[i]}: ${rowT[i]}`), body: tx(`Probabilidad <b>marginal</b> P(${L[i]}) = ${rowT[i]}/${N} = <b>${P(rowT[i] / N)}</b>. "Marginal" porque se lee en el margen de la tabla, ignorando la otra variable.`, `<b>Marginal</b> probability P(${L[i]}) = ${rowT[i]}/${N} = <b>${P(rowT[i] / N)}</b>. "Marginal" because it is read in the margin of the table, ignoring the other variable.`) } }, mode === 'row' ? '100%' : mode === 'tot' ? P(rowT[i] / N) : rowT[i])))),
          h('tfoot', null, h('tr', null, h('th', null, tx('Total', 'Total')), colT.map((c, j) => h('td', { class: 'num margin', tip: { tag: tx('Marginal de columna', 'Column marginal'), title: tx(`Total ${C[j]}: ${c}`, `Total ${C[j]}: ${c}`), body: tx(`P(${C[j]}) = ${c}/${N} = <b>${P(c / N)}</b>. Es la proporción global, sin distinguir por ${T.cat1.name}.`, `P(${C[j]}) = ${c}/${N} = <b>${P(c / N)}</b>. It is the overall proportion, without distinguishing by ${T.cat1.name}.`) } }, mode === 'tot' ? P(c / N) : mode === 'row' ? P(c / N) : c)),
            h('td', { class: 'num margin' }, mode === 'n' ? N : '100%')))));
      }
      const tabs = h('div', { class: 'seg' }, [['n', tx('Conteos', 'Counts')], ['tot', tx('% del total', '% of total')], ['row', tx('% por fila', '% by row')]].map(([k, lbl]) => {
        const b = h('button', { type: 'button', class: k === mode ? 'on' : '', onclick: () => { mode = k; tabs.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on'); drawTable(); } }, lbl);
        return b;
      }));
      drawTable();

      // barras: P(sí | nivel)
      const c = chart({ x: [0, 1], y: [0, 1], h: 220, m: { t: 16, r: 16, b: 36, l: 120 }, xFmt: (v) => P(v).replace(',0', ''), xTicks: [0, 0.25, 0.5, 0.75, 1], yTicks: [] });
      const bh = 34;
      L.forEach((l, i) => {
        const y0 = 30 + i * 58, p = tab[i][1] / rowT[i];
        c.plot.appendChild(s('text', { x: 112, y: y0 + bh / 2 + 4, 'text-anchor': 'end', class: 'bar-label' }, l));
        c.plot.appendChild(s('rect', { class: 'bar no', x: c.X(0), width: c.X(1) - c.X(0), y: y0, height: bh }));
        c.plot.appendChild(s('rect', { class: 'bar yes', x: c.X(0), width: c.X(p) - c.X(0), y: y0, height: bh,
          tip: { tag: tx('Probabilidad condicional', 'Conditional probability'), title: `P(${T.cat2.yes} | ${l}) = ${P(p)}`, body: tx(`Entre ${T.pop.units}${tx(' con ', ' with ')}${T.cat1.name} <b>${l}</b>, el ${P(p)} cumple la condición "${T.cat2.event}". Si las barras tienen largos distintos, la probabilidad <b>depende</b> de ${T.cat1.name}: las variables no son independientes.`, `Among ${T.pop.units} with ${T.cat1.name} <b>${l}</b>, ${P(p)} meet the condition "${T.cat2.event}". If the bars have different lengths, the probability <b>depends</b> on ${T.cat1.name}: the variables are not independent.`) } }));
        c.plot.appendChild(s('text', { x: c.X(p) - 6, y: y0 + bh / 2 + 4, 'text-anchor': 'end', class: 'bar-val' }, P(p)));
      });
      const pAll = colT[1] / N;
      c.plot.appendChild(s('line', { class: 'mean-line', x1: c.X(pAll), x2: c.X(pAll), y1: 20, y2: 30 + 3 * 58 - 20,
        tip: { tag: tx('Probabilidad marginal', 'Marginal probability'), title: `P(${T.cat2.yes}) global = ${P(pAll)}`, body: tx('La proporción en toda la muestra. Si las variables fueran <b>independientes</b>, todas las barras llegarían aproximadamente hasta esta línea.', 'The proportion in the whole sample. If the variables were <b>independent</b>, all the bars would reach roughly this line.') } }));

      el.appendChild(App.dcard(1, tx(`Tabla de contingencia: ${T.cat1.name} × ${T.cat2.name}`, `Contingency table: ${T.cat1.name} × ${T.cat2.name}`),
        lead(tx(`Una muestra de ${N} ${T.pop.units}. Cambia la vista y pasa el mouse sobre las celdas para ver probabilidades conjuntas, marginales y condicionales.`, `A sample of ${N} ${T.pop.units}. Change the view and hover over the cells to see joint, marginal and conditional probabilities.`)),
        tabs, tblBox,
        h('div', { class: 'f-caption' }, tx(`Proporción que cumple "${T.cat2.event}" según ${T.cat1.name}`, `Proportion meeting "${T.cat2.event}" by ${T.cat1.name}`)), c.svg,
        h('div', { class: 'formula-pair' },
          h('div', null, h('div', { class: 'f-caption' }, tx('Probabilidad condicional', 'Conditional probability')), formula([
            { t: 'P(A | B)', title: tx('Probabilidad de A dado B', 'Probability of A given B'), body: tx(`"La probabilidad de A, sabiendo que ocurrió B". Ej.: P(${T.cat2.yes} | ${L[2]}).`, `"The probability of A, knowing that B occurred". E.g.: P(${T.cat2.yes} | ${L[2]}).`) }, ' = ',
            { t: '<span class="frac"><span>P(A ∩ B)</span><span>P(B)</span></span>', title: tx('Conjunta dividida por marginal', 'Joint divided by marginal'), body: tx('Restringimos el universo a los casos con B, y vemos qué fracción de ellos tiene también A. En la tabla: celda ÷ total de su fila.', 'We restrict the universe to the cases with B, and see what fraction of them also have A. In the table: cell ÷ its row total.') }])),
          h('div', null, h('div', { class: 'f-caption' }, tx('Independencia', 'Independence')), formula([
            { t: 'P(A | B)', title: tx('Condicional', 'Conditional'), body: tx('Probabilidad de A dentro del grupo B.', 'Probability of A within group B.') }, ' = ',
            { t: 'P(A)', title: tx('Marginal', 'Marginal'), body: tx('Probabilidad de A en general. Si son iguales, saber B no cambia nada sobre A: las variables son <b>independientes</b>. El test de chi cuadrado (módulo 4) evalúa justamente esto.', 'Probability of A in general. If they are equal, knowing B changes nothing about A: the variables are <b>independent</b>. The chi-square test (module 4) evaluates exactly this.') }])))));

      // ---- Intervalo para una proporción ----
      let n = 200;
      const ciBox = h('div');
      function drawCI() {
        ciBox.innerHTML = '';
        const p = pAll, se = Math.sqrt(p * (1 - p) / n), lo = p - 1.96 * se, hi = p + 1.96 * se;
        const k = chart({ x: [0, 1], y: [0, 1], h: 110, m: { t: 10, r: 16, b: 34, l: 16 }, yTicks: [], xTicks: [0, 0.2, 0.4, 0.6, 0.8, 1], xFmt: (v) => F(v * 100, 0) + '%' });
        k.plot.appendChild(s('rect', { class: 'ci-band', x: k.X(lo), width: k.X(hi) - k.X(lo), y: 26, height: 30,
          tip: { tag: tx('Intervalo de confianza 95%', '95% confidence interval'), title: `${P(lo)}${tx(' a ', ' to ')}${P(hi)}`, body: tx(`Con n = ${n}, estimamos que entre el ${P(lo)} y el ${P(hi)} de ${T.pop.who} cumple "${T.cat2.event}". Mientras más grande n, más angosto el intervalo.`, `With n = ${n}, we estimate that between ${P(lo)} and ${P(hi)} of ${T.pop.who} meet "${T.cat2.event}". The larger n, the narrower the interval.`) } }));
        k.plot.appendChild(s('circle', { class: 'ci-point', cx: k.X(p), cy: 41, r: 6, tip: { tag: tx('Estimación puntual', 'Point estimate'), title: `p̂ = ${P(p)}`, body: tx('La proporción observada en la muestra: nuestra mejor estimación de la proporción poblacional π.', 'The proportion observed in the sample: our best estimate of the population proportion π.') } }));
        ciBox.appendChild(k.svg);
      }
      drawCI();
      el.appendChild(App.dcard(2, tx('Estimar una proporción con incertidumbre', 'Estimating a proportion with uncertainty'),
        lead(tx(`En la muestra, <b>${P(pAll)}</b> de ${T.pop.units} cumple "${T.cat2.event}". ¿Qué tan seguro podemos estar del valor en la población? Mueve el tamaño de muestra.`, `In the sample, <b>${P(pAll)}</b> of ${T.pop.units} meet "${T.cat2.event}". How sure can we be about the value in the population? Move the sample size.`)),
        h('div', { class: 'controls' }, slider({ label: tx('Tamaño de muestra n', 'Sample size n'), min: 20, max: 3000, step: 10, value: n, onInput: (v) => { n = v; drawCI(); } })),
        ciBox,
        formula([
          { t: 'p̂', title: tx('Proporción muestral', 'Sample proportion'), body: tx(`Casos que cumplen la condición ÷ n. Aquí ${colT[1]}/${N} = ${P(pAll)}.`, `Cases meeting the condition ÷ n. Here ${colT[1]}/${N} = ${P(pAll)}.`) }, ' ± ',
          { t: tx('1,96', '1.96'), title: tx('Valor crítico (95%)', 'Critical value (95%)'), body: tx('Cuántos errores estándar nos alejamos hacia cada lado para cubrir el 95% de la distribución normal.', 'How many standard errors we move to each side to cover 95% of the normal distribution.') }, ' · ',
          { t: '√<span class="over">p̂(1 − p̂) / n</span>', title: tx('Error estándar de una proporción', 'Standard error of a proportion'), body: tx('La variabilidad es máxima cuando p̂ = 50% y mínima cerca de 0% o 100%. Y, como siempre, baja con n.', 'Variability is greatest when p̂ = 50% and smallest near 0% or 100%. And, as always, it goes down with n.') }]),
        callout('note', tx('Este intervalo (de Wald) funciona bien con muestras grandes. Con n pequeño o proporciones extremas conviene usar alternativas como el intervalo de Wilson.', 'This (Wald) interval works well with large samples. With small n or extreme proportions, alternatives such as the Wilson interval are better.'))));

      // ---- Ejercicio ----
      const i = 2, a = tab[i][1];
      el.appendChild(exercise({
        question: tx(`Usando la tabla de conteos: si eliges al azar a una persona con ${T.cat1.name} <b>${L[i]}</b>, ¿cuál es la probabilidad de que su ${T.cat2.name} sea "<b>${T.cat2.yes}</b>"?`, `Using the table of counts: if you randomly pick a person with ${T.cat1.name} <b>${L[i]}</b>, what is the probability that their ${T.cat2.name} is "<b>${T.cat2.yes}</b>"?`),
        options: shuffle([
          { text: `${a}/${rowT[i]} = ${P(a / rowT[i])}`, correct: true, why: tx('Es una probabilidad <b>condicional</b>: el denominador es el total de la fila (sólo quienes tienen ese nivel).', 'It is a <b>conditional</b> probability: the denominator is the row total (only those with that level).') },
          { text: `${a}/${N} = ${P(a / N)}`, why: tx('Esa es la probabilidad <b>conjunta</b> (tener ambas características), calculada sobre toda la muestra.', 'That is the <b>joint</b> probability (having both characteristics), calculated over the whole sample.') },
          { text: `${a}/${colT[1]} = ${P(a / colT[1])}`, why: tx(`Ese cálculo es la condicional inversa: P(${L[i]} | ${T.cat2.yes}).`, `That calculation is the inverse conditional: P(${L[i]} | ${T.cat2.yes}).`) },
          { text: `${colT[1]}/${N} = ${P(colT[1] / N)}`, why: tx('Esa es la probabilidad marginal, sin condicionar por el nivel.', 'That is the marginal probability, without conditioning on the level.') },
        ], 3),
      }));
    },
  });
})();
