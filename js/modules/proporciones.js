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
    id: 'proporciones', num: 3, group: 'learn', title: 'Probabilidades y proporciones',
    subtitle: (T) => `Una <b>proporción</b> es la fracción de casos con una característica. Leída como probabilidad, responde: si elijo a una persona al azar, ¿qué tan probable es que tenga esa característica? Aquí: <b>${T.cat2.event}</b>.`,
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
        if (mode === 'n') return n.toLocaleString('es-CL');
        if (mode === 'tot') return P(n / N);
        return P(n / rowT[i]);
      }
      function drawTable() {
        tblBox.innerHTML = '';
        const cell = (i, j) => h('td', { class: 'num cell-' + j, tip: { tag: 'Celda', title: `${T.cat1.name} = ${L[i]} y ${T.cat2.name} = ${C[j]}`,
          body: `<b>${tab[i][j]}</b> de ${N} casos.<br>• Probabilidad <b>conjunta</b> P(${L[i]} y ${C[j]}) = ${tab[i][j]}/${N} = <b>${P(tab[i][j] / N)}</b><br>• Probabilidad <b>condicional</b> P(${C[j]} | ${L[i]}) = ${tab[i][j]}/${rowT[i]} = <b>${P(tab[i][j] / rowT[i])}</b>: entre quienes tienen ${T.cat1.name} ${L[i]}, qué fracción ${C[j] === T.cat2.yes ? 'cumple' : 'no cumple'} la condición.` } }, val(i, j));
        tblBox.appendChild(h('table', { class: 'ctab' },
          h('thead', null, h('tr', null, h('th', null, `${T.cat1.name} ↓ / ${T.cat2.name} →`), C.map((c) => h('th', null, c)), h('th', { class: 'margin' }, 'Total'))),
          h('tbody', null, L.map((l, i) => h('tr', null, h('th', null, l), cell(i, 0), cell(i, 1),
            h('td', { class: 'num margin', tip: { tag: 'Marginal de fila', title: `Total ${L[i]}: ${rowT[i]}`, body: `Probabilidad <b>marginal</b> P(${L[i]}) = ${rowT[i]}/${N} = <b>${P(rowT[i] / N)}</b>. "Marginal" porque se lee en el margen de la tabla, ignorando la otra variable.` } }, mode === 'row' ? '100%' : mode === 'tot' ? P(rowT[i] / N) : rowT[i])))),
          h('tfoot', null, h('tr', null, h('th', null, 'Total'), colT.map((c, j) => h('td', { class: 'num margin', tip: { tag: 'Marginal de columna', title: `Total ${C[j]}: ${c}`, body: `P(${C[j]}) = ${c}/${N} = <b>${P(c / N)}</b>. Es la proporción global, sin distinguir por ${T.cat1.name}.` } }, mode === 'tot' ? P(c / N) : mode === 'row' ? P(c / N) : c)),
            h('td', { class: 'num margin' }, mode === 'n' ? N : '100%')))));
      }
      const tabs = h('div', { class: 'seg' }, [['n', 'Conteos'], ['tot', '% del total'], ['row', '% por fila']].map(([k, lbl]) => {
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
          tip: { tag: 'Probabilidad condicional', title: `P(${T.cat2.yes} | ${l}) = ${P(p)}`, body: `Entre ${T.pop.units} con ${T.cat1.name} <b>${l}</b>, el ${P(p)} cumple la condición "${T.cat2.event}". Si las barras tienen largos distintos, la probabilidad <b>depende</b> de ${T.cat1.name}: las variables no son independientes.` } }));
        c.plot.appendChild(s('text', { x: c.X(p) - 6, y: y0 + bh / 2 + 4, 'text-anchor': 'end', class: 'bar-val' }, P(p)));
      });
      const pAll = colT[1] / N;
      c.plot.appendChild(s('line', { class: 'mean-line', x1: c.X(pAll), x2: c.X(pAll), y1: 20, y2: 30 + 3 * 58 - 20,
        tip: { tag: 'Probabilidad marginal', title: `P(${T.cat2.yes}) global = ${P(pAll)}`, body: 'La proporción en toda la muestra. Si las variables fueran <b>independientes</b>, todas las barras llegarían aproximadamente hasta esta línea.' } }));

      el.appendChild(App.dcard(1, `Tabla de contingencia: ${T.cat1.name} × ${T.cat2.name}`,
        lead(`Una muestra de ${N} ${T.pop.units}. Cambia la vista y pasa el mouse sobre las celdas para ver probabilidades conjuntas, marginales y condicionales.`),
        tabs, tblBox,
        h('div', { class: 'f-caption' }, `Proporción que cumple "${T.cat2.event}" según ${T.cat1.name}`), c.svg,
        h('div', { class: 'formula-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'Probabilidad condicional'), formula([
            { t: 'P(A | B)', title: 'Probabilidad de A dado B', body: `"La probabilidad de A, sabiendo que ocurrió B". Ej.: P(${T.cat2.yes} | ${L[2]}).` }, ' = ',
            { t: '<span class="frac"><span>P(A ∩ B)</span><span>P(B)</span></span>', title: 'Conjunta dividida por marginal', body: 'Restringimos el universo a los casos con B, y vemos qué fracción de ellos tiene también A. En la tabla: celda ÷ total de su fila.' }])),
          h('div', null, h('div', { class: 'f-caption' }, 'Independencia'), formula([
            { t: 'P(A | B)', title: 'Condicional', body: 'Probabilidad de A dentro del grupo B.' }, ' = ',
            { t: 'P(A)', title: 'Marginal', body: 'Probabilidad de A en general. Si son iguales, saber B no cambia nada sobre A: las variables son <b>independientes</b>. El test de chi cuadrado (módulo 4) evalúa justamente esto.' }])))));

      // ---- Intervalo para una proporción ----
      let n = 200;
      const ciBox = h('div');
      function drawCI() {
        ciBox.innerHTML = '';
        const p = pAll, se = Math.sqrt(p * (1 - p) / n), lo = p - 1.96 * se, hi = p + 1.96 * se;
        const k = chart({ x: [0, 1], y: [0, 1], h: 110, m: { t: 10, r: 16, b: 34, l: 16 }, yTicks: [], xTicks: [0, 0.2, 0.4, 0.6, 0.8, 1], xFmt: (v) => F(v * 100, 0) + '%' });
        k.plot.appendChild(s('rect', { class: 'ci-band', x: k.X(lo), width: k.X(hi) - k.X(lo), y: 26, height: 30,
          tip: { tag: 'Intervalo de confianza 95%', title: `${P(lo)} a ${P(hi)}`, body: `Con n = ${n}, estimamos que entre el ${P(lo)} y el ${P(hi)} de ${T.pop.who} cumple "${T.cat2.event}". Mientras más grande n, más angosto el intervalo.` } }));
        k.plot.appendChild(s('circle', { class: 'ci-point', cx: k.X(p), cy: 41, r: 6, tip: { tag: 'Estimación puntual', title: `p̂ = ${P(p)}`, body: 'La proporción observada en la muestra: nuestra mejor estimación de la proporción poblacional π.' } }));
        ciBox.appendChild(k.svg);
      }
      drawCI();
      el.appendChild(App.dcard(2, 'Estimar una proporción con incertidumbre',
        lead(`En la muestra, <b>${P(pAll)}</b> de ${T.pop.units} cumple "${T.cat2.event}". ¿Qué tan seguro podemos estar del valor en la población? Mueve el tamaño de muestra.`),
        h('div', { class: 'controls' }, slider({ label: 'Tamaño de muestra n', min: 20, max: 3000, step: 10, value: n, onInput: (v) => { n = v; drawCI(); } })),
        ciBox,
        formula([
          { t: 'p̂', title: 'Proporción muestral', body: `Casos que cumplen la condición ÷ n. Aquí ${colT[1]}/${N} = ${P(pAll)}.` }, ' ± ',
          { t: '1,96', title: 'Valor crítico (95%)', body: 'Cuántos errores estándar nos alejamos hacia cada lado para cubrir el 95% de la distribución normal.' }, ' · ',
          { t: '√<span class="over">p̂(1 − p̂) / n</span>', title: 'Error estándar de una proporción', body: 'La variabilidad es máxima cuando p̂ = 50% y mínima cerca de 0% o 100%. Y, como siempre, baja con n.' }]),
        callout('note', 'Este intervalo (de Wald) funciona bien con muestras grandes. Con n pequeño o proporciones extremas conviene usar alternativas como el intervalo de Wilson.')));

      // ---- Ejercicio ----
      const i = 2, a = tab[i][1];
      el.appendChild(exercise({
        question: `Usando la tabla de conteos: si eliges al azar a una persona con ${T.cat1.name} <b>${L[i]}</b>, ¿cuál es la probabilidad de que su ${T.cat2.name} sea "<b>${T.cat2.yes}</b>"?`,
        options: shuffle([
          { text: `${a}/${rowT[i]} = ${P(a / rowT[i])}`, correct: true, why: 'Es una probabilidad <b>condicional</b>: el denominador es el total de la fila (sólo quienes tienen ese nivel).' },
          { text: `${a}/${N} = ${P(a / N)}`, why: 'Esa es la probabilidad <b>conjunta</b> (tener ambas características), calculada sobre toda la muestra.' },
          { text: `${a}/${colT[1]} = ${P(a / colT[1])}`, why: `Ese cálculo es la condicional inversa: P(${L[i]} | ${T.cat2.yes}).` },
          { text: `${colT[1]}/${N} = ${P(colT[1] / N)}`, why: 'Esa es la probabilidad marginal, sin condicionar por el nivel.' },
        ], 3),
      }));
    },
  });
})();
