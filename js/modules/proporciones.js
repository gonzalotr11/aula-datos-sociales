/* =========================================================
   1.4 Probabilidades y proporciones (estructura común; fichas en js/fichas/proporciones.js)
   ========================================================= */
(function () {
  'use strict';
  const { h, s, chart, pathFrom, dcard, lead, formula, shuffle, register, callout, button, stat, seg, table, hook, steps, fichas, practice } = App;
  const F = Stats.fmt, P = (x) => Stats.pctFmt(x);

  /** Tabla de contingencia cat1 (filas) × cat2 (columnas: no, sí) */
  function crossTab(rows, T) {
    const t = T.cat1.levels.map(() => [0, 0]);
    rows.forEach((r) => { t[r.c1][r.c2]++; });
    return t;
  }
  App.crossTab = crossTab;

  /** Tabla y totales de la muestra del módulo (la comparten tarjetas y fichas). */
  function sampleTab(T) {
    const data = Themes.generate(T, 600, Stats.hashStr(T.id + 'prop')), tab = crossTab(data, T);
    return { data, tab, N: data.length, rowT: tab.map((r) => r[0] + r[1]), colT: [0, 1].map((j) => Stats.sum(tab.map((r) => r[j]))), L: T.cat1.levels, C: [T.cat2.no, T.cat2.yes] };
  }

  // ---------- Para qué sirve ----------
  function hookCard(T) {
    const L = T.cat1.levels, nL = T.cat1.probs.map((p) => Math.round(p * 100)); nL[1] += 100 - Stats.sum(nL);
    const yes = nL.map((n, i) => Math.round(n * T.cat2.pYes[i])), tot = Stats.sum(yes);
    const gap = (i) => Math.abs(yes[i] / nL[i] - yes[i] / tot), k = [0, 2].sort((a, b) => gap(b) - gap(a))[0];
    const svg = s('svg', { class: 'chart', viewBox: '0 0 640 212', role: 'img', 'aria-label': tx('100 personas', '100 people') }), say = h('p', { class: 'hook-a' });
    const cells = []; nL.forEach((n, i) => { for (let j = 0; j < n; j++) cells.push([i, j < yes[i]]); });
    const draw = (m) => {
      svg.innerHTML = '';
      cells.forEach(([lv, y], i) => { const on = m === 'lv' ? lv === k : m === 'yes' ? y : true;
        svg.appendChild(s('circle', { class: 'wf' + (y ? ' y' : '') + (lv === k ? ' k' : '') + (on ? '' : ' off'), cx: 24 + Math.floor(i / 5) * 31.2, cy: 22 + (i % 5) * 34, r: 11, tip: { tag: tx('Un caso', 'One case'), title: `${T.cat1.name}: ${L[lv]}`, body: `${T.cat2.name}: ${y ? T.cat2.yes : T.cat2.no}` } })); });
      let x0 = 0; nL.forEach((n, i) => { const a = 24 + Math.floor(x0 / 5) * 31.2 - 11; x0 += n; svg.appendChild(s('text', { class: 'vl-label', x: a, y: 196 }, L[i])); });
      say.innerHTML = m === 'lv' ? tx(`Hay <b>${nL[k]}</b> con ${T.cat1.name} "${L[k]}", y <b>${yes[k]}</b> de ellos cumplen la condición: ${yes[k]} de ${nL[k]} = <b>${F(yes[k] / nL[k] * 100, 0)}%</b>.`, `There are <b>${nL[k]}</b> with ${T.cat1.name} "${L[k]}", and <b>${yes[k]}</b> of them meet the condition: ${yes[k]} out of ${nL[k]} = <b>${F(yes[k] / nL[k] * 100, 0)}%</b>.`)
        : m === 'yes' ? tx(`Hay <b>${tot}</b> que cumplen la condición, y <b>${yes[k]}</b> de ellos tienen ${T.cat1.name} "${L[k]}": ${yes[k]} de ${tot} = <b>${F(yes[k] / tot * 100, 0)}%</b>. Son las mismas ${yes[k]} personas, pero comparadas con <b>otro grupo</b>.`, `There are <b>${tot}</b> who meet the condition, and <b>${yes[k]}</b> of them have ${T.cat1.name} "${L[k]}": ${yes[k]} out of ${tot} = <b>${F(yes[k] / tot * 100, 0)}%</b>. They are the same ${yes[k]} people, but compared with <b>another group</b>.`)
          : tx('Elige una de las dos preguntas y mira a quiénes hay que contar en cada caso.', 'Choose one of the two questions and see who has to be counted in each case.');
    };
    draw('');
    return hook({
      question: tx('¿Da lo mismo preguntar al derecho que al revés?', 'Is it the same to ask a question forwards and backwards?'),
      lead: tx(`Estos son 100 casos de ${T.pop.who}. En color están quienes cumplen con "<b>${T.cat2.event}</b>". Compara estas dos preguntas, que suelen confundirse:`, `These are 100 cases of ${T.pop.who}. Those who meet "<b>${T.cat2.event}</b>" are colored. Compare these two questions, which are often confused:`),
      visual: h('div', null, seg([['lv', tx(`De "${L[k]}", ¿cuántos cumplen?`, `Of "${L[k]}", how many meet it?`)], ['yes', tx(`De quienes cumplen, ¿cuántos son "${L[k]}"?`, `Of those who meet it, how many are "${L[k]}"?`)]], '', draw, 'wrap'), svg, say),
      others: [tx(`¿Cambia la probabilidad según ${T.cat1.name}?`, `Does the probability change with ${T.cat1.name}?`), tx('Si un test da positivo, ¿qué tan probable es que sea cierto?', 'If a test is positive, how likely is it to be right?'), tx('¿"Subió 2%" y "subió 2 puntos" son lo mismo?', 'Are "it rose 2%" and "it rose 2 points" the same thing?')],
    });
  }

  // ---------- Qué es una probabilidad ----------
  function probCard(T, D) {
    const p = D.colT[1] / D.N; let r, seq; const host = h('div'), say = h('p', { class: 'readout big' });
    const reset = () => { r = Stats.rng(12); seq = []; };
    const draw = () => {
      const n = seq.length, mx = Math.max(20, n), c = chart({ x: [0, mx], y: [0, 1], h: 250, yFmt: (v) => F(v * 100, 0) + '%', yTicks: [0, 0.25, 0.5, 0.75, 1], xLabel: tx('personas elegidas al azar', 'people picked at random'), yLabel: tx('% que cumple', '% meeting it') });
      c.plot.appendChild(s('line', { class: 'med-line', x1: c.X(0), x2: c.X(mx), y1: c.Y(p), y2: c.Y(p) }));
      let a = 0; const pts = seq.map((v, i) => { a += v; return [c.X(i + 1), c.Y(a / (i + 1))]; });
      if (n > 1) c.plot.appendChild(s('path', { class: 'curve strong', d: pathFrom(pts) }));
      if (n) c.plot.appendChild(s('circle', { class: 'dot g0', cx: pts[n - 1][0], cy: pts[n - 1][1], r: 5 }));
      host.innerHTML = ''; host.appendChild(c.svg);
      say.innerHTML = n ? tx(`<b>${a}</b> de ${F(n, 0)} cumplen: <b>${P(a / n)}</b>. ${n < 30 ? 'Con pocas personas, el porcentaje salta mucho.' : n < 300 ? 'Los saltos se van haciendo más pequeños.' : 'El porcentaje ya casi no se mueve: se estabilizó cerca de la probabilidad.'}`, `<b>${a}</b> of ${F(n, 0)} meet it: <b>${P(a / n)}</b>. ${n < 30 ? 'With few people, the percentage jumps a lot.' : n < 300 ? 'The jumps are getting smaller.' : 'The percentage hardly moves now: it has settled close to the probability.'}`)
        : tx(`La línea de color marca la probabilidad: <b>${P(p)}</b>. Empieza a elegir personas.`, `The colored line marks the probability: <b>${P(p)}</b>. Start picking people.`);
    };
    const add = (k) => { for (let i = 0; i < k && seq.length < 3000; i++) seq.push(r.bern(p)); draw(); };
    reset(); draw();
    return dcard(1, tx('Qué es una probabilidad', 'What a probability is'),
      lead(tx(`Una probabilidad de ${P(p)} no dice qué pasará con la próxima persona. Dice qué ocurre <b>a la larga</b>: si eligiéramos a muchas personas, cerca del ${P(p)} cumpliría "${T.cat2.event}".`, `A probability of ${P(p)} does not say what will happen with the next person. It says what happens <b>in the long run</b>: if we picked many people, about ${P(p)} would meet "${T.cat2.event}".`)),
      h('div', { class: 'btn-row' }, button(tx('Elegir 1', 'Pick 1'), () => add(1)), button(tx('Elegir 10', 'Pick 10'), () => add(10), 'primary'), button(tx('Elegir 200', 'Pick 200'), () => add(200)), button(tx('Reiniciar', 'Reset'), () => { reset(); draw(); }, 'ghost')),
      host, say,
      callout('note', tx('<b>La escala:</b> 0 es imposible, 1 (o 100%) es seguro y 0,5 es "tan probable como no". Una probabilidad nunca es negativa ni mayor que 1.', '<b>The scale:</b> 0 is impossible, 1 (or 100%) is certain and 0.5 is "as likely as not". A probability is never negative or greater than 1.')));
  }

  // ---------- Tabla de contingencia ----------
  function tableCard(T, D) {
    const { tab, N, rowT, colT, L, C } = D; let mode = 'n';
      const tblBox = h('div', { class: 'table-wrap' });
      function val(i, j) {
        const n = tab[i][j];
        if (mode === 'n') return n.toLocaleString(LOCALE);
        if (mode === 'tot') return P(n / N);
        if (mode === 'col') return P(n / colT[j]);
        return P(n / rowT[i]);
      }
      function drawTable() {
        tblBox.innerHTML = '';
        const cell = (i, j) => h('td', { class: 'num cell-' + j, tip: { tag: tx('Celda', 'Cell'), title: `${T.cat1.name} = ${L[i]}${tx(' y ', ' and ')}${T.cat2.name} = ${C[j]}`,
          body: tx(`<b>${tab[i][j]}</b> de ${N} casos.<br>• Probabilidad <b>conjunta</b> P(${L[i]} y ${C[j]}) = ${tab[i][j]}/${N} = <b>${P(tab[i][j] / N)}</b><br>• Probabilidad <b>condicional</b> P(${C[j]} | ${L[i]}) = ${tab[i][j]}/${rowT[i]} = <b>${P(tab[i][j] / rowT[i])}</b>: entre quienes tienen ${T.cat1.name} ${L[i]}, qué fracción ${C[j] === T.cat2.yes ? 'cumple' : 'no cumple'} la condición.`, `<b>${tab[i][j]}</b> of ${N} cases.<br>• <b>Joint</b> probability P(${L[i]} and ${C[j]}) = ${tab[i][j]}/${N} = <b>${P(tab[i][j] / N)}</b><br>• <b>Conditional</b> probability P(${C[j]} | ${L[i]}) = ${tab[i][j]}/${rowT[i]} = <b>${P(tab[i][j] / rowT[i])}</b>: among those with ${T.cat1.name} ${L[i]}, what fraction ${C[j] === T.cat2.yes ? 'meet' : 'do not meet'} the condition.`) } }, val(i, j));
        tblBox.appendChild(h('table', { class: 'ctab' },
          h('thead', null, h('tr', null, h('th', null, `${T.cat1.name} ↓ / ${T.cat2.name} →`), C.map((c) => h('th', null, c)), h('th', { class: 'margin' }, tx('Total', 'Total')))),
          h('tbody', null, L.map((l, i) => h('tr', null, h('th', null, l), cell(i, 0), cell(i, 1),
            h('td', { class: 'num margin', tip: { tag: tx('Marginal de fila', 'Row marginal'), title: tx(`Total ${L[i]}: ${rowT[i]}`, `Total ${L[i]}: ${rowT[i]}`), body: tx(`Probabilidad <b>marginal</b> P(${L[i]}) = ${rowT[i]}/${N} = <b>${P(rowT[i] / N)}</b>. "Marginal" porque se lee en el margen de la tabla, ignorando la otra variable.`, `<b>Marginal</b> probability P(${L[i]}) = ${rowT[i]}/${N} = <b>${P(rowT[i] / N)}</b>. "Marginal" because it is read in the margin of the table, ignoring the other variable.`) } }, mode === 'row' ? '100%' : mode !== 'n' ? P(rowT[i] / N) : rowT[i])))),
          h('tfoot', null, h('tr', null, h('th', null, tx('Total', 'Total')), colT.map((c, j) => h('td', { class: 'num margin', tip: { tag: tx('Marginal de columna', 'Column marginal'), title: tx(`Total ${C[j]}: ${c}`, `Total ${C[j]}: ${c}`), body: tx(`P(${C[j]}) = ${c}/${N} = <b>${P(c / N)}</b>. Es la proporción global, sin distinguir por ${T.cat1.name}.`, `P(${C[j]}) = ${c}/${N} = <b>${P(c / N)}</b>. It is the overall proportion, without distinguishing by ${T.cat1.name}.`) } }, mode === 'col' ? '100%' : mode !== 'n' ? P(c / N) : c)),
            h('td', { class: 'num margin' }, mode === 'n' ? N : '100%')))));
      }
      const tabs = h('div', { class: 'seg' }, [['n', tx('Conteos', 'Counts')], ['tot', tx('% del total', '% of total')], ['row', tx('% por fila', '% by row')], ['col', tx('% por columna', '% by column')]].map(([k, lbl]) => {
        const b = h('button', { type: 'button', class: k === mode ? 'on' : '', onclick: () => { mode = k; tabs.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on'); drawTable(); } }, lbl);
        return b;
      }));
      drawTable();


    const a = tab[2][1];
    return dcard(1, tx(`Tabla de contingencia: ${T.cat1.name} × ${T.cat2.name}`, `Contingency table: ${T.cat1.name} × ${T.cat2.name}`),
      lead(tx(`Cruza dos variables categóricas en una muestra de ${N} ${T.pop.units}. Cambia la vista y pasa el mouse sobre las celdas.`, `It crosses two categorical variables in a sample of ${N} ${T.pop.units}. Change the view and hover over the cells.`)),
      tabs, tblBox,
      h('p', { html: tx(`Una misma celda, "${L[2]}" y "${C[1]}" (<b>${a}</b> casos), responde tres preguntas según <b>por cuánto la dividas</b>:`, `A single cell, "${L[2]}" and "${C[1]}" (<b>${a}</b> cases), answers three questions depending on <b>what you divide it by</b>:`) }),
      table([tx('Pregunta', 'Question'), tx('Se divide por', 'Divide by'), tx('Resultado', 'Result'), tx('Nombre', 'Name')], [
        [tx('De todos, ¿qué parte tiene ambas características?', 'Out of everyone, what share has both characteristics?'), tx(`el total (${N})`, `the total (${N})`), `<b>${P(a / N)}</b>`, tx('Conjunta', 'Joint')],
        [tx(`De "${L[2]}", ¿qué parte es "${C[1]}"?`, `Of "${L[2]}", what share is "${C[1]}"?`), tx(`su fila (${rowT[2]})`, `its row (${rowT[2]})`), `<b>${P(a / rowT[2])}</b>`, tx('Condicional, por fila', 'Conditional, by row')],
        [tx(`De "${C[1]}", ¿qué parte es "${L[2]}"?`, `Of "${C[1]}", what share is "${L[2]}"?`), tx(`su columna (${colT[1]})`, `its column (${colT[1]})`), `<b>${P(a / colT[1])}</b>`, tx('Condicional, por columna', 'Conditional, by column')]]),
      callout('tip', tx(`<b>¿Fila o columna?</b> Calcula el porcentaje dentro de la variable que <b>explica</b>. Si crees que ${T.cat1.name} influye en ${T.cat2.name}, cada nivel de ${T.cat1.name} debe sumar 100%.`, `<b>Row or column?</b> Calculate the percentage within the <b>explanatory</b> variable. If you think ${T.cat1.name} influences ${T.cat2.name}, each level of ${T.cat1.name} should add up to 100%.`)));
  }

  // ---------- Reglas ----------
  function rulesCard(T, D) {
    const { tab, N, rowT, colT, L, C } = D, host = h('div'), say = h('div', { class: 'readout big' }), pA = rowT[2] / N, pB = colT[1] / N, pAB = tab[2][1] / N, cd = tab[2][1] / rowT[2], q = (v) => F(v, 3);
    const A = `"${L[2]}"`, B = `"${C[1]}"`;
    const draw = (m) => {
      const W = 640, H = 270, x0 = 10, w = 620, top = 34, hh = 200, svg = s('svg', { class: 'chart', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': tx('Áreas proporcionales al número de casos', 'Areas proportional to the number of cases') });
      let x = x0;
      L.forEach((l, i) => { const ww = rowT[i] / N * w;
        svg.appendChild(s('text', { class: 'vl-label', x: x + ww / 2, y: 22, 'text-anchor': 'middle' }, l));
        [1, 0].forEach((j) => { const ph = tab[i][j] / rowT[i] * hh, y = j ? top : top + tab[i][1] / rowT[i] * hh, on = m === 'no' ? !j : m === 'o' ? (i === 2 || j) : (i === 2 && j);
          svg.append(s('rect', { class: 'mo' + (on ? ' on' : ''), x: x + 1.5, y: y + 1.5, width: ww - 3, height: Math.max(0, ph - 3), rx: 5, tip: { tag: tx('Área = casos', 'Area = cases'), title: `${l} · ${C[j]}`, body: tx(`${tab[i][j]} de ${N} casos: ${P(tab[i][j] / N)}`, `${tab[i][j]} of ${N} cases: ${P(tab[i][j] / N)}`) } }), s('text', { class: 'mo-t' + (on ? ' on' : ''), x: x + ww / 2, y: y + ph / 2 + 4, 'text-anchor': 'middle' }, P(tab[i][j] / N))); });
        x += ww; });
      svg.appendChild(s('text', { class: 'mo-c', x: x0, y: 256 }, tx(`arriba: ${C[1]} · abajo: ${C[0]}`, `top: ${C[1]} · bottom: ${C[0]}`)));
      host.innerHTML = ''; host.appendChild(svg);
      say.innerHTML = {
        no: tx(`<b>"No": resta desde 1.</b> La probabilidad de que <i>no</i> sea ${B} es 1 − ${q(pB)} = <b>${q(1 - pB)}</b>. Como algo ocurre o no ocurre, ambas suman 1.`, `<b>"Not": subtract from 1.</b> The probability of <i>not</i> being ${B} is 1 − ${q(pB)} = <b>${q(1 - pB)}</b>. Since something either happens or does not, the two add up to 1.`),
        o: tx(`<b>"O": suma, y resta lo que contaste dos veces.</b> Probabilidad de ser ${A} o ${B}: ${q(pA)} + ${q(pB)} − ${q(pAB)} = <b>${q(pA + pB - pAB)}</b>. Quienes tienen ambas características estaban en los dos grupos, por eso se restan una vez.`, `<b>"Or": add, and subtract what you counted twice.</b> Probability of being ${A} or ${B}: ${q(pA)} + ${q(pB)} − ${q(pAB)} = <b>${q(pA + pB - pAB)}</b>. Those with both characteristics were in both groups, so they are subtracted once.`),
        y: tx(`<b>"Y": multiplica.</b> Probabilidad de ser ${A} y ${B}: ${q(pA)} × ${q(cd)} = <b>${q(pA * cd)}</b>. Es la probabilidad de ser ${A}, multiplicada por la de ser ${B} <i>entre quienes son</i> ${A}. En el dibujo: ancho por alto.`, `<b>"And": multiply.</b> Probability of being ${A} and ${B}: ${q(pA)} × ${q(cd)} = <b>${q(pA * cd)}</b>. It is the probability of being ${A}, multiplied by that of being ${B} <i>among those who are</i> ${A}. In the drawing: width times height.`) }[m];
    };
    draw('no');
    return dcard(1, tx('Las tres reglas básicas: "no", "o" e "y"', 'The three basic rules: "not", "or" and "and"'),
      lead(tx('El rectángulo completo son todos los casos, y el área de cada bloque es su probabilidad. Elige una regla para ver qué área se busca.', 'The whole rectangle is every case, and the area of each block is its probability. Choose a rule to see which area we are looking for.')),
      seg([['no', tx('No ocurre A', 'A does not happen')], ['o', tx('Ocurre A o B', 'A or B happens')], ['y', tx('Ocurren A y B', 'A and B happen')]], 'no', draw), host, say,
      callout('warn', tx('<b>Multiplicar directamente las dos probabilidades sólo vale si son independientes.</b> Si están relacionadas, la segunda debe ser la condicional.', '<b>Multiplying the two probabilities directly only works if they are independent.</b> If they are related, the second must be the conditional one.')));
  }

  // ---------- Independencia ----------
  function indepCard(T, D) {
    const { tab, N, rowT, colT, L } = D;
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


    return dcard(1, tx(`¿Depende de ${T.cat1.name}? La independencia`, `Does it depend on ${T.cat1.name}? Independence`),
      lead(tx(`Dos variables son <b>independientes</b> si conocer una no cambia la probabilidad de la otra. Cada barra muestra qué parte cumple "${T.cat2.event}"; la línea es el total.`, `Two variables are <b>independent</b> if knowing one does not change the probability of the other. Each bar shows what share meets "${T.cat2.event}"; the line is the overall figure.`)),
      c.svg,
      h('p', { html: tx(`Aquí las barras no llegan a la misma altura: van de <b>${P(Math.min(...tab.map((r, i) => r[1] / rowT[i])))}</b> a <b>${P(Math.max(...tab.map((r, i) => r[1] / rowT[i])))}</b>. En esta muestra, las variables están <b>asociadas</b>. Falta saber si la diferencia podría deberse al azar: eso lo responde la prueba de <a href="#chi">chi cuadrado</a>.`, `Here the bars do not reach the same point: they go from <b>${P(Math.min(...tab.map((r, i) => r[1] / rowT[i])))}</b> to <b>${P(Math.max(...tab.map((r, i) => r[1] / rowT[i])))}</b>. In this sample, the variables are <b>associated</b>. What remains is whether the difference could be due to chance: that is answered by the <a href="#chi">chi-square</a> test.`) }),
        h('div', { class: 'formula-pair' },
          h('div', null, h('div', { class: 'f-caption' }, tx('Probabilidad condicional', 'Conditional probability')), formula([
            { t: 'P(A | B)', title: tx('Probabilidad de A dado B', 'Probability of A given B'), body: tx(`"La probabilidad de A, sabiendo que ocurrió B". Ej.: P(${T.cat2.yes} | ${L[2]}).`, `"The probability of A, knowing that B occurred". E.g.: P(${T.cat2.yes} | ${L[2]}).`) }, ' = ',
            { t: '<span class="frac"><span>P(A ∩ B)</span><span>P(B)</span></span>', title: tx('Conjunta dividida por marginal', 'Joint divided by marginal'), body: tx('Restringimos el universo a los casos con B, y vemos qué fracción de ellos tiene también A. En la tabla: celda ÷ total de su fila.', 'We restrict the universe to the cases with B, and see what fraction of them also have A. In the table: cell ÷ its row total.') }])),
          h('div', null, h('div', { class: 'f-caption' }, tx('Independencia', 'Independence')), formula([
            { t: 'P(A | B)', title: tx('Condicional', 'Conditional'), body: tx('Probabilidad de A dentro del grupo B.', 'Probability of A within group B.') }, ' = ',
            { t: 'P(A)', title: tx('Marginal', 'Marginal'), body: tx('Probabilidad de A en general. Si son iguales, saber B no cambia nada sobre A: las variables son <b>independientes</b>. El test de chi cuadrado evalúa justamente esto.', 'Probability of A in general. If they are equal, knowing B changes nothing about A: the variables are <b>independent</b>. The chi-square test evaluates exactly this.') }]))));
  }

  // ---------- Paso a paso ----------
  function stepsCard() {
    const grid = table(['', tx('Usa bicicleta', 'Cycles'), tx('No usa', 'Does not'), 'Total'], [[tx('Jóvenes', 'Younger'), '48', '32', '80'], [tx('Mayores', 'Older'), '36', '84', '120'], ['Total', '84', '116', '200']]);
    const intro = (q) => h('div', null, h('p', { html: q }), grid.cloneNode(true));
    return steps({ lead: tx('Una tabla pequeña alcanza para todos los cálculos del módulo.', 'One small table is enough for every calculation in the module.'), tabs: [
      { label: tx('Leer la tabla', 'Read the table'), intro: intro(tx('Preguntamos a 200 personas si usan bicicleta. Calcula cuatro probabilidades.', 'We asked 200 people whether they cycle. Calculate four probabilities.')), steps: [
        { t: tx('<b>Marginal:</b> elegimos a alguien al azar. ¿Probabilidad de que use bicicleta?', '<b>Marginal:</b> we pick someone at random. Probability that they cycle?'), r: '84 / 200 = <b>42%</b>' },
        { t: tx('<b>Conjunta:</b> ¿probabilidad de que sea joven <i>y</i> use bicicleta?', '<b>Joint:</b> probability that they are younger <i>and</i> cycle?'), r: '48 / 200 = <b>24%</b>' },
        { t: tx('<b>Condicional:</b> <i>entre los jóvenes</i>, ¿qué probabilidad hay de que use bicicleta?', '<b>Conditional:</b> <i>among the younger</i>, what is the probability of cycling?'), r: tx('Sólo miramos la fila de jóvenes: 48 / 80 = <b>60%</b>', 'We only look at the younger row: 48 / 80 = <b>60%</b>') },
        { t: tx('<b>Al revés:</b> <i>entre quienes usan bicicleta</i>, ¿qué probabilidad hay de que sea joven?', '<b>Backwards:</b> <i>among those who cycle</i>, what is the probability of being younger?'), r: tx('Ahora miramos la columna: 48 / 84 = <b>57%</b>. Es otra pregunta y otro resultado.', 'Now we look at the column: 48 / 84 = <b>57%</b>. A different question and a different result.') },
        { t: tx('¿Son independientes la edad y el uso de bicicleta?', 'Are age and cycling independent?'), r: tx('No. Entre los jóvenes es 60% y en el total, 42%. Si fueran independientes, serían iguales.', 'No. Among the younger it is 60% and overall it is 42%. If they were independent, they would be equal.') }] },
      { label: tx('Comparar dos grupos', 'Compare two groups'), intro: intro(tx('¿Cuánto más usan bicicleta los jóvenes? Hay tres formas de decirlo.', 'How much more do younger people cycle? There are three ways to say it.')), steps: [
        { t: tx('Calcula el porcentaje de cada grupo.', 'Calculate the percentage in each group.'), r: tx('Jóvenes: 48 / 80 = <b>60%</b>. Mayores: 36 / 120 = <b>30%</b>', 'Younger: 48 / 80 = <b>60%</b>. Older: 36 / 120 = <b>30%</b>') },
        { t: tx('Resta: la <b>diferencia</b>.', 'Subtract: the <b>difference</b>.'), r: tx('60 − 30 = <b>30 puntos porcentuales</b>', '60 − 30 = <b>30 percentage points</b>') },
        { t: tx('Divide: el <b>riesgo relativo</b>.', 'Divide: the <b>relative risk</b>.'), r: tx('60 / 30 = <b>2</b>. Es el doble de probable entre los jóvenes.', '60 / 30 = <b>2</b>. It is twice as likely among the younger.') },
        { t: tx('Calcula los odds de cada grupo: los que sí, divididos por los que no.', 'Calculate the odds in each group: those who do, divided by those who do not.'), r: tx('Jóvenes: 48 / 32 = <b>1,5</b>. Mayores: 36 / 84 = <b>0,43</b>', 'Younger: 48 / 32 = <b>1.5</b>. Older: 36 / 84 = <b>0.43</b>') },
        { t: tx('Divide los odds: el <b>odds ratio</b>.', 'Divide the odds: the <b>odds ratio</b>.'), r: tx('(48 × 84) / (32 × 36) = <b>3,5</b>. Ojo: no significa "3,5 veces más probable". Eso lo dice el riesgo relativo, que es 2.', '(48 × 84) / (32 × 36) = <b>3.5</b>. Careful: it does not mean "3.5 times as likely". The relative risk says that, and it is 2.') }] }] });
  }

  // ---------- Practica ----------
  function practiceCard(T, D) {
    const { tab, N, rowT, colT, L } = D, i = 2, a = tab[i][1];
    return practice([
      { type: 'opt', title: tx('Leer una tabla', 'Read a table'),
        visual: table(['', D.C[0], D.C[1], 'Total'], L.map((l, r) => [l, tab[r][0], tab[r][1], rowT[r]].map(String)).concat([['Total', colT[0], colT[1], N].map(String)])),
        question: tx(`Si eliges al azar a una persona con ${T.cat1.name} <b>${L[i]}</b>, ¿cuál es la probabilidad de que su ${T.cat2.name} sea "<b>${T.cat2.yes}</b>"?`, `If you randomly pick a person with ${T.cat1.name} <b>${L[i]}</b>, what is the probability that their ${T.cat2.name} is "<b>${T.cat2.yes}</b>"?`),
        options: shuffle([
          { text: `${a}/${rowT[i]} = ${P(a / rowT[i])}`, correct: true, why: tx('Es una probabilidad <b>condicional</b>: el denominador es el total de la fila (sólo quienes tienen ese nivel).', 'It is a <b>conditional</b> probability: the denominator is the row total (only those with that level).') },
          { text: `${a}/${N} = ${P(a / N)}`, why: tx('Esa es la probabilidad <b>conjunta</b> (tener ambas características), calculada sobre toda la muestra.', 'That is the <b>joint</b> probability (having both characteristics), calculated over the whole sample.') },
          { text: `${a}/${colT[1]} = ${P(a / colT[1])}`, why: tx(`Ese cálculo es la condicional inversa: P(${L[i]} | ${T.cat2.yes}).`, `That calculation is the inverse conditional: P(${L[i]} | ${T.cat2.yes}).`) },
          { text: `${colT[1]}/${N} = ${P(colT[1] / N)}`, why: tx('Esa es la probabilidad marginal, sin condicionar por el nivel.', 'That is the marginal probability, without conditioning on the level.') },
        ], 3),
      },
      { type: 'num', title: tx('Aplicar la regla del "o"', 'Apply the "or" rule'), question: tx('En un curso, el <b>40%</b> trabaja, el <b>30%</b> vive solo y el <b>10%</b> hace ambas cosas. ¿Qué porcentaje trabaja <b>o</b> vive solo?', 'In a class, <b>40%</b> work, <b>30%</b> live alone and <b>10%</b> do both. What percentage work <b>or</b> live alone?'), answer: 60, unit: '%',
        hint: tx('Suma los dos porcentajes y resta a quienes contaste dos veces.', 'Add the two percentages and subtract those you counted twice.'), why: tx('40 + 30 − 10 = 60%. Quienes hacen ambas cosas estaban en los dos grupos.', '40 + 30 − 10 = 60%. Those who do both were in both groups.'), wrong: [[70, tx('Contaste dos veces al 10% que hace ambas cosas.', 'You counted the 10% who do both twice.')], [80, tx('Ese 10% hay que restarlo, no sumarlo.', 'That 10% must be subtracted, not added.')]] },
      { type: 'opt', title: tx('Puntos o porcentaje', 'Points or percent'), question: tx('El desempleo pasó de <b>8%</b> a <b>10%</b>. ¿Qué titular es correcto?', 'Unemployment went from <b>8%</b> to <b>10%</b>. Which headline is correct?'), options: shuffle([
        { text: tx('"El desempleo subió 2 puntos porcentuales, un aumento de 25%".', '"Unemployment rose by 2 percentage points, a 25% increase".'), correct: true, why: tx('La resta es 10 − 8 = 2 puntos. El cambio relativo es 2 / 8 = 25%.', 'The subtraction is 10 − 8 = 2 points. The relative change is 2 / 8 = 25%.') },
        { text: tx('"El desempleo subió 2%".', '"Unemployment rose by 2%".'), why: tx('Un aumento de 2% sobre 8% daría 8,16%. Son 2 <i>puntos porcentuales</i>.', 'A 2% increase on 8% would give 8.16%. It is 2 <i>percentage points</i>.') },
        { text: tx('"El desempleo subió 25 puntos".', '"Unemployment rose by 25 points".'), why: tx('Eso sería pasar de 8% a 33%.', 'That would mean going from 8% to 33%.') }], 2) },
      { type: 'opt', title: tx('Reconocer la independencia', 'Recognize independence'), question: tx('En una encuesta, el 35% de las mujeres y el 35% de los hombres practica un deporte. ¿Qué se concluye en esta muestra?', 'In a survey, 35% of women and 35% of men play a sport. What can be concluded in this sample?'), options: shuffle([
        { text: tx('El sexo y la práctica de deporte son independientes.', 'Sex and playing a sport are independent.'), correct: true, why: tx('Saber el sexo de la persona no cambia la probabilidad: es 35% en ambos casos.', "Knowing the person's sex does not change the probability: it is 35% in both cases.") },
        { text: tx('Hay la misma cantidad de mujeres y hombres deportistas.', 'There is the same number of women and men who play a sport.'), why: tx('Sólo si hubiera tantas mujeres como hombres en la muestra. Iguales porcentajes no son iguales cantidades.', 'Only if the sample had as many women as men. Equal percentages are not equal numbers.') },
        { text: tx('El 35% de quienes practican deporte son mujeres.', '35% of those who play a sport are women.'), why: tx('Esa es la condicional al revés, y no se puede saber sin conocer cuántas mujeres y hombres hay.', 'That is the conditional backwards, and it cannot be known without knowing how many women and men there are.') }], 7) },
      { type: 'opt', title: tx('Detectar el error', 'Spot the error'), question: tx('Un informe dice: "El 70% de las personas presas consumió marihuana alguna vez; por lo tanto, el 70% de quienes la consumen termina en la cárcel". ¿Qué falla?', 'A report says: "70% of prisoners have used marijuana at some point; therefore, 70% of those who use it end up in prison". What is wrong?'), options: shuffle([
        { text: tx('Invierte la condicional: P(consumió | presa) no es P(presa | consumió).', 'It inverts the conditional: P(used | prisoner) is not P(prisoner | used).'), correct: true, why: tx('Quienes consumieron alguna vez son muchísimas más personas que quienes están presas. Al cambiar el grupo de referencia, el porcentaje cambia por completo.', 'Those who have ever used it vastly outnumber prisoners. When the reference group changes, the percentage changes completely.') },
        { text: tx('El 70% es demasiado alto para ser verdad.', '70% is too high to be true.'), why: tx('El dato (ficticio) podría ser correcto. El problema es la conclusión.', 'The (fictional) figure could be right. The problem is the conclusion.') },
        { text: tx('Debería decir "puntos porcentuales".', 'It should say "percentage points".'), why: tx('Los puntos porcentuales sirven para comparar dos porcentajes. Aquí el problema es otro.', 'Percentage points are for comparing two percentages. The problem here is a different one.') }], 13) },
    ]);
  }

  register({
    id: 'proporciones', num: 4, group: 'learn', title: tx('Probabilidades y proporciones', 'Probabilities and proportions'),
    subtitle: (T) => tx(`Una <b>proporción</b> es la fracción de casos con una característica. Leída como probabilidad, responde: si elijo a una persona al azar, ¿qué tan probable es que tenga esa característica? Aquí: <b>${T.cat2.event}</b>.`, `A <b>proportion</b> is the fraction of cases with a characteristic. Read as a probability, it answers: if I pick a person at random, how likely is it that they have that characteristic? Here: <b>${T.cat2.event}</b>.`),
    hook: hookCard,
    render(el, T) {
      const D = sampleTab(T);
      el.append(probCard(T, D), tableCard(T, D), rulesCard(T, D), indepCard(T, D), stepsCard(), fichas(Fichas.proporciones(T, D)), practiceCard(T, D));
    },
  });
})();
