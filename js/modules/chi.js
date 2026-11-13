(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, callout } = App;
  const F = Stats.fmt, P = (x) => Stats.pctFmt(x);

  /** Dibuja una distribución (chi² o t) con región de rechazo y estadístico observado. */
  function testPlot({ pdf, xlo, xhi, crit, obs, twoTailed, label, statName, p, df, ctx }) {
    let ymax = 0; const N = 240, xs = [];
    for (let i = 0; i <= N; i++) { const x = xlo + (xhi - xlo) * i / N; const y = pdf(x); xs.push([x, y]); if (isFinite(y)) ymax = Math.max(ymax, y); }
    const c = chart({ x: [xlo, xhi], y: [0, ymax * 1.12], h: 240, xLabel: label, yLabel: 'densidad', yFmt: () => '' });
    const area = (a, b, cls, t) => {
      const pts = [[c.X(a), c.Y(0)]];
      xs.filter(([x]) => x >= a && x <= b).forEach(([x, y]) => pts.push([c.X(x), c.Y(Math.min(y, ymax * 1.1))]));
      pts.push([c.X(b), c.Y(0)]);
      c.plot.appendChild(s('path', { d: pathFrom(pts) + 'Z', class: 'region ' + cls, tip: t }));
    };
    area(twoTailed ? -crit : xlo, crit, 'r-accept', { tag: 'Zona de no rechazo', title: 'Resultados esperables si H₀ es cierta', body: `Si no hubiera ${ctx.effect} en la población, el 95% de las muestras daría un ${statName} dentro de esta zona.` });
    const rej = { tag: 'Región de rechazo (α = 5%)', title: `${statName} más extremo que ${F(crit, 2)}`, body: `Sólo el 5% de las muestras caería aquí si H₀ fuera cierta. Si nuestro estadístico cae en esta zona, <b>rechazamos H₀</b>.` };
    area(crit, xhi, 'r-reject', rej);
    if (twoTailed) area(xlo, -crit, 'r-reject', rej);
    c.plot.appendChild(s('path', { d: pathFrom(xs.map(([x, y]) => [c.X(x), c.Y(Math.min(y, ymax * 1.1))])), class: 'curve strong',
      tip: { tag: 'Distribución bajo H₀', title: `Distribución ${statName} con ${F(df, df % 1 ? 1 : 0)} grados de libertad`, body: `Muestra qué valores del estadístico serían esperables <b>sólo por azar</b>, si la hipótesis nula fuera cierta.` } }));
    const ox = Math.max(xlo, Math.min(xhi, obs));
    c.plot.appendChild(s('line', { class: 'obs-line', x1: c.X(ox), x2: c.X(ox), y1: c.m.t, y2: c.Y(0),
      tip: { tag: 'Nuestro resultado', title: `${statName} observado = ${F(obs, 2)}`, body: `Valor p = <b>${Stats.fmtP(p)}</b>: la probabilidad de obtener un ${statName} tan extremo o más, si H₀ fuera cierta. ${p < 0.05 ? 'Como es menor a 0,05, <b>rechazamos H₀</b>.' : 'Como no es menor a 0,05, <b>no rechazamos H₀</b> (lo que no prueba que H₀ sea cierta).'}` } }));
    c.plot.appendChild(s('text', { x: c.X(ox) + 6, y: c.m.t + 12, class: 'obs-label' }, `${statName} = ${F(obs, 2)}`));
    return c.svg;
  }
  App.testPlot = testPlot;

  register({
    id: 'chi', num: 4, group: 'learn', title: 'Chi cuadrado (χ²)',
    subtitle: (T) => `La prueba χ² de independencia evalúa si dos variables <b>categóricas</b> están asociadas. Aquí: ¿se relaciona <b>${T.cat1.name}</b> con <b>${T.cat2.name}</b>?`,
    render(el, T) {
      const L = T.cat1.levels, C = [T.cat2.no, T.cat2.yes];
      const r = Stats.rng(Stats.hashStr(T.id + 'chi'));
      const MAXN = 2000, U = Array.from({ length: MAXN }, () => [r(), r()]);
      const pbar = Stats.sum(T.cat2.pYes.map((p, i) => p * T.cat1.probs[i]));
      let k = 1, n = 300;

      el.appendChild(App.dcard(1, 'Las hipótesis',
        h('div', { class: 'hyp' },
          h('div', { class: 'hyp-item', tip: { tag: 'Hipótesis nula', title: 'H₀: independencia', body: `Supone que en la población <b>no hay relación</b>: la proporción de "${T.cat2.yes}" es la misma en todos los niveles de ${T.cat1.name}. La prueba busca evidencia <i>en contra</i> de esto.` } },
            h('b', null, 'H₀'), ` ${T.cat1.name} y ${T.cat2.name} son independientes.`),
          h('div', { class: 'hyp-item', tip: { tag: 'Hipótesis alternativa', title: 'H₁: asociación', body: 'Al menos un nivel tiene una proporción distinta. Ojo: χ² no dice <b>cuál</b> ni en qué dirección; para eso miramos los residuos.' } },
            h('b', null, 'H₁'), ` ${T.cat1.name} y ${T.cat2.name} están asociadas.`))));

      const body = h('div');
      el.appendChild(App.dcard(1, 'Observado vs. esperado',
        lead('Mueve la <b>fuerza de la asociación</b> real (en la población simulada) y el tamaño de muestra. Pasa el mouse sobre cada celda: el color muestra el <b>residuo estandarizado</b> (azul: menos casos de los esperados, naranja: más).'),
        h('div', { class: 'controls' },
          slider({ label: 'Fuerza de la asociación', min: 0, max: 2, step: 0.1, value: k, fmt: (v) => v === 0 ? 'ninguna' : '×' + F(v, 1), onInput: (v) => { k = v; draw(); } }),
          slider({ label: 'Tamaño de muestra n', min: 40, max: MAXN, step: 20, value: n, onInput: (v) => { n = v; draw(); } })),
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
          h('thead', null, h('tr', null, h('th', null, kind === 'o' ? 'Observado (O)' : 'Esperado (E)'), C.map((c) => h('th', null, c)), h('th', { class: 'margin' }, 'Total'))),
          h('tbody', null, L.map((l, i) => h('tr', null, h('th', null, l),
            [0, 1].map((j) => {
              const O = R.observed[i][j], E = R.expected[i][j], z = resid(i, j);
              return h('td', { class: 'num', style: kind === 'o' ? { background: color(z) } : null,
                tip: kind === 'o'
                  ? { tag: 'Celda observada', title: `O = ${O}, E = ${F(E, 1)}`, body: `Contribución al χ²: (O − E)²/E = (${O} − ${F(E, 1)})² / ${F(E, 1)} = <b>${F(R.contrib[i][j], 2)}</b>.<br>Residuo estandarizado: <b>${F(z, 2)}</b>. ${Math.abs(z) > 2 ? `Hay <b>${z > 0 ? 'más' : 'menos'}</b> casos de los esperados bajo independencia: esta celda empuja la asociación.` : 'Diferencia pequeña respecto de lo esperado.'}` }
                  : { tag: 'Frecuencia esperada', title: `E = (${R.rows[i]} × ${R.cols[j]}) / ${R.N} = ${F(E, 1)}`, body: `Cuántos casos esperaríamos en esta celda <b>si las variables fueran independientes</b>: total de la fila × total de la columna ÷ n.` } },
                kind === 'o' ? O : F(E, 1));
            }),
            h('td', { class: 'num margin' }, R.rows[i])))),
          h('tfoot', null, h('tr', null, h('th', null, 'Total'), R.cols.map((c) => h('td', { class: 'num margin' }, c)), h('td', { class: 'num margin' }, R.N))));
        body.appendChild(h('div', { class: 'two-col' }, tbl('o'), tbl('e')));
        body.appendChild(h('div', { class: 'stats-row' },
          App.stat('χ²', F(R.chi2, 2), { tag: 'Estadístico', title: 'Chi cuadrado', body: 'Suma de las contribuciones de todas las celdas. Mientras más se alejan los observados de los esperados, más grande.' }),
          App.stat('gl', R.df, { tag: 'Grados de libertad', title: `(filas − 1) × (columnas − 1) = (${L.length} − 1) × (2 − 1) = ${R.df}`, body: 'Cuántas celdas pueden variar libremente una vez fijados los totales. Determina la forma de la distribución χ².' }),
          App.stat('valor p', Stats.fmtP(R.p), { tag: 'Decisión', title: 'Valor p', body: `Probabilidad de obtener un χ² de ${F(R.chi2, 2)} o mayor si H₀ fuera cierta. ${R.p < 0.05 ? '<b>p < 0,05 → rechazamos H₀</b>: hay evidencia de asociación.' : '<b>p ≥ 0,05 → no rechazamos H₀</b>: los datos son compatibles con independencia.'}` }),
          App.stat('V de Cramér', F(R.cramerV, 2), { tag: 'Tamaño del efecto', title: 'V de Cramér (0 a 1)', body: 'Mide la <b>fuerza</b> de la asociación, independiente de n. Orientación: ~0,1 débil, ~0,3 moderada, ≥0,5 fuerte. Con n grande, incluso asociaciones débiles son "significativas": por eso hay que mirar ambas cosas.' })));
        const crit = Stats.chi2Inv(0.95, R.df);
        body.appendChild(testPlot({ pdf: (x) => Stats.chi2Pdf(x, R.df), xlo: 0.01, xhi: Math.max(crit * 2.2, R.chi2 * 1.15), crit, obs: R.chi2, twoTailed: false, label: 'valor de χ²', statName: 'χ²', p: R.p, df: R.df, ctx: { effect: 'asociación' } }));
      }
      draw();

      el.appendChild(App.dcard(2, 'La fórmula',
        formula([
          { t: 'χ²', title: 'Estadístico chi cuadrado', body: 'Un solo número que resume cuánto difiere la tabla observada de la que esperaríamos bajo independencia.' }, ' = ',
          { t: 'Σ', title: 'Sumatoria', body: 'Sumamos sobre <b>todas las celdas</b> de la tabla.' },
          { t: '<span class="frac"><span>(O − E)²</span><span>E</span></span>', title: 'Contribución de cada celda', body: 'La diferencia entre observado (O) y esperado (E), al cuadrado (para que no se cancelen positivos y negativos), relativa a lo esperado.' },
          '&nbsp;&nbsp;&nbsp;con&nbsp;&nbsp;&nbsp;',
          { t: 'E<sub>ij</sub>', title: 'Frecuencia esperada', body: 'Los casos que habría en la celda (fila i, columna j) si no hubiera asociación.' }, ' = ',
          { t: '<span class="frac"><span>total fila<sub>i</sub> × total columna<sub>j</sub></span><span>n</span></span>', title: 'Cómo se calcula E', body: 'Si las variables son independientes, P(fila y columna) = P(fila) × P(columna). Multiplicado por n da los casos esperados.' }]),
        callout('note', '<b>Supuesto:</b> las frecuencias esperadas deberían ser al menos 5 en cada celda. Si no, conviene usar la prueba exacta de Fisher.')));

      el.appendChild(exercise({
        question: `Un estudio reporta: "χ²(2) = 14,3; p = 0,001; V de Cramér = 0,08; n = 2.200" para la relación entre ${T.cat1.name} y ${T.cat2.name}. ¿Cuál es la mejor interpretación?`,
        options: shuffle([
          { text: 'Hay evidencia de asociación, pero la asociación es débil.', correct: true, why: 'p < 0,05 indica que es poco probable que la asociación sea sólo azar; pero V = 0,08 indica que es débil. Con n grande, efectos pequeños resultan significativos.' },
          { text: 'Hay una asociación fuerte, porque p es muy pequeño.', why: 'El valor p no mide la fuerza de la asociación; para eso está la V de Cramér.' },
          { text: 'Las variables son independientes, porque V es casi 0.', why: 'V pequeño indica asociación débil, no ausencia de asociación; el test sí la detecta.' },
          { text: `${T.cat1.name} causa ${T.cat2.name}.`, why: 'La prueba χ² sólo detecta asociación, no causalidad.' },
        ], 5),
      }));
    },
  });
})();
