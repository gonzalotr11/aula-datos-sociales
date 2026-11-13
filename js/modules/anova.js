(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout, dcard, button } = App;
  const F = Stats.fmt;

  function oneWay(groups) {
    const all = groups.flat(), N = all.length, k = groups.length, gm = Stats.mean(all);
    const means = groups.map((g) => Stats.mean(g));
    const ssb = Stats.sum(groups.map((g, j) => g.length * (means[j] - gm) ** 2));
    const ssw = Stats.sum(groups.map((g, j) => Stats.sum(g.map((v) => (v - means[j]) ** 2))));
    const dfb = k - 1, dfw = N - k, msb = ssb / dfb, msw = ssw / dfw, Fv = msb / msw;
    return { N, k, gm, means, sds: groups.map((g) => Stats.sd(g)), ns: groups.map((g) => g.length), ssb, ssw, sst: ssb + ssw, dfb, dfw, msb, msw, F: Fv, p: 1 - Stats.fCdf(Fv, dfb, dfw), eta2: ssb / (ssb + ssw) };
  }

  register({
    id: 'anova',
    subtitle: (T) => `La t de Student compara dos grupos. El <b>ANOVA</b> (análisis de varianza) compara las medias de <b>tres o más</b>. Aquí: ¿difiere ${T.y.name} según ${T.cat1.name} (${T.cat1.levels.join(', ')})?`,
    render(el, T) {
      const Y = T.y, Lv = T.cat1.levels, fy = (v) => F(v, Math.max(1, Y.dec));
      const base = Themes.generate(T, 210, Stats.hashStr(T.id + 'anova'));
      const r = Stats.rng(Stats.hashStr(T.id + 'anova-z'));
      const Z = base.map(() => r.normal()), J = base.map(() => r() - 0.5);
      const c1 = base.map((d) => d.c1);
      let sep = 1, within = 1, showDev = 'none';
      const strongest = Math.max(...T.cat1.yShift.map(Math.abs)) || 0.3;

      el.appendChild(dcard(1, 'Las hipótesis',
        h('div', { class: 'hyp' },
          h('div', { class: 'hyp-item', tip: { tag: 'Hipótesis nula', title: 'H₀: todas las medias son iguales', body: `En la población, ${T.pop.units} con ${T.cat1.name} ${Lv.join(', ')} tienen el mismo promedio de ${Y.short}.` } }, h('b', null, 'H₀'), ` μ(${Lv[0]}) = μ(${Lv[1]}) = μ(${Lv[2]})`),
          h('div', { class: 'hyp-item', tip: { tag: 'Hipótesis alternativa', title: 'H₁: al menos una media es distinta', body: '¡Ojo! H₁ no dice que todas sean distintas ni cuál difiere. Para eso se necesitan comparaciones post hoc.' } }, h('b', null, 'H₁'), ' al menos una media es distinta')),
        callout('note', `¿Por qué no hacer tres pruebas t (${Lv[0]} vs ${Lv[1]}, ${Lv[0]} vs ${Lv[2]}, ${Lv[1]} vs ${Lv[2]})? Porque cada una tiene 5% de probabilidad de error tipo I, y en conjunto la probabilidad de al menos un falso positivo sube a <b>${F((1 - 0.95 ** 3) * 100, 1)}%</b>. El ANOVA hace una sola prueba global.`)));

      const plotBox = h('div'), ssBox = h('div'), tblBox = h('div'), fBox = h('div'), postBox = h('div'), regBox = h('div');
      let groups, A;
      function build() {
        const ys = base.map((d, i) => Y.mean + sep * T.cat1.yShift[c1[i]] / strongest * 0.45 * Y.sd + within * Y.sd * 0.75 * Z[i]);
        groups = Lv.map((_, j) => ys.filter((_, i) => c1[i] === j));
        A = oneWay(groups);
        return ys;
      }
      function drawPlot() {
        plotBox.innerHTML = '';
        const all = groups.flat(), lo = Math.min(...all), hi = Math.max(...all);
        const c = chart({ x: [-0.5, 2.5], y: [lo, hi], h: 380, xTicks: [0, 1, 2], xFmt: (i) => Lv[i], yLabel: `${Y.short} (${Y.unit})`, xLabel: T.cat1.name });
        c.plot.appendChild(s('line', { class: 'grand-line', x1: c.X(-0.5), x2: c.X(2.5), y1: c.Y(A.gm), y2: c.Y(A.gm), tip: { tag: 'Media general', title: `ȳ = ${fy(A.gm)}`, body: `Promedio de ${Y.short} de las ${A.N} personas, sin distinguir grupos.` } }));
        groups.forEach((g, j) => {
          let idx = 0;
          base.forEach((_, i) => {
            if (c1[i] !== j) return;
            const v = g[idx++], px = c.X(j + J[i] * 0.5);
            if (showDev === 'within') c.plot.appendChild(s('line', { class: 'dev-w', x1: px, x2: px, y1: c.Y(v), y2: c.Y(A.means[j]) }));
            c.plot.appendChild(s('circle', { class: 'pt faint seg' + j, cx: px, cy: c.Y(v), r: 2.8 }));
          });
          if (showDev === 'between') c.plot.appendChild(s('line', { class: 'dev-b', x1: c.X(j), x2: c.X(j), y1: c.Y(A.means[j]), y2: c.Y(A.gm), tip: { tag: 'Desviación entre grupos', title: `${Lv[j]}: ${fy(A.means[j] - A.gm)}`, body: `Distancia de la media del grupo a la media general. Al cuadrado y multiplicada por n (${A.ns[j]}) aporta ${F(A.ns[j] * (A.means[j] - A.gm) ** 2, 0)} a la SC entre grupos.` } }));
          c.plot.appendChild(s('line', { class: 'group-mean', x1: c.X(j - 0.3), x2: c.X(j + 0.3), y1: c.Y(A.means[j]), y2: c.Y(A.means[j]),
            tip: { tag: 'Media del grupo', title: `${Lv[j]}: ȳ = ${fy(A.means[j])}`, body: `n = ${A.ns[j]}, desviación estándar = ${fy(A.sds[j])}.` } }));
        });
        plotBox.appendChild(c.svg);
      }
      function drawSS() {
        ssBox.innerHTML = '';
        const pb = A.ssb / A.sst;
        ssBox.appendChild(h('div', { class: 'vpart' },
          h('div', { class: 'vpart-b', style: { width: Math.max(0.5, pb * 100) + '%' }, tip: { tag: 'SC entre grupos', title: `${F(A.ssb, 0)} (${F(pb * 100, 1)}%)`, body: `Variación explicada por ${T.cat1.name}: cuánto se alejan las medias de los grupos de la media general.` } }, pb > 0.1 ? 'entre' : ''),
          h('div', { class: 'vpart-w', style: { width: ((1 - pb) * 100) + '%' }, tip: { tag: 'SC dentro de grupos', title: `${F(A.ssw, 0)} (${F((1 - pb) * 100, 1)}%)`, body: 'Variación de las personas alrededor de la media de su propio grupo: lo que el grupo no explica.' } }, 'dentro de los grupos')));
        ssBox.appendChild(h('div', { class: 'stats-row' },
          App.stat('F', F(A.F, 2), { tag: 'Estadístico F', title: `MC entre / MC dentro = ${F(A.msb, 1)} / ${F(A.msw, 1)}`, body: 'Razón señal/ruido: cuánta variación hay entre grupos por cada unidad de variación dentro de ellos. Si H₀ es cierta, F ronda 1.' }),
          App.stat('valor p', Stats.fmtP(A.p), { tag: 'Decisión', title: `p = ${Stats.fmtP(A.p)}`, body: A.p < 0.05 ? 'Rechazamos H₀: al menos una media difiere.' : 'No rechazamos H₀.' }),
          App.stat('η² (eta cuadrado)', F(A.eta2, 3), { tag: 'Tamaño del efecto', title: `SC entre / SC total = ${F(A.eta2 * 100, 1)}%`, body: `Proporción de la variación de ${Y.short} asociada a ${T.cat1.name}. Equivale al R². Orientación: 0,01 pequeño, 0,06 mediano, 0,14 grande.` })));
      }
      function drawTable() {
        tblBox.innerHTML = '';
        const row = (src, ss, df, ms, fv, pv, tips) => h('tr', null, h('th', { tip: tips[0] }, src),
          h('td', { class: 'num', tip: tips[1] }, F(ss, 1)), h('td', { class: 'num', tip: tips[2] }, df),
          h('td', { class: 'num', tip: tips[3] }, ms === null ? '' : F(ms, 1)), h('td', { class: 'num strong', tip: tips[4] }, fv === null ? '' : F(fv, 2)), h('td', { class: 'num', tip: tips[5] }, pv === null ? '' : Stats.fmtP(pv)));
        tblBox.appendChild(h('table', { class: 'ctab coef-table' },
          h('thead', null, h('tr', null, h('th', null, 'Fuente'),
            h('th', { tip: { tag: 'Columna', title: 'Suma de cuadrados (SC)', body: 'Cantidad total de variación atribuida a cada fuente.' } }, 'SC'),
            h('th', { tip: { tag: 'Columna', title: 'Grados de libertad (gl)', body: 'Entre: k − 1. Dentro: N − k.' } }, 'gl'),
            h('th', { tip: { tag: 'Columna', title: 'Media cuadrática (MC)', body: 'SC ÷ gl: variación "promedio" por grado de libertad. Es una varianza.' } }, 'MC'),
            h('th', { tip: { tag: 'Columna', title: 'F', body: 'MC entre ÷ MC dentro.' } }, 'F'),
            h('th', { tip: { tag: 'Columna', title: 'Valor p', body: 'Área a la derecha de F en la distribución F.' } }, 'p'))),
          h('tbody', null,
            row(`Entre grupos (${T.cat1.v})`, A.ssb, A.dfb, A.msb, A.F, A.p, [
              { tag: 'Fuente', title: 'Entre grupos', body: `Variación explicada por ${T.cat1.name}.` },
              { tag: 'SC entre', title: `Σ nⱼ(ȳⱼ − ȳ)² = ${F(A.ssb, 1)}`, body: 'Para cada grupo: su tamaño × (su media − media general)².' },
              { tag: 'gl entre', title: `k − 1 = ${A.k} − 1 = ${A.dfb}`, body: 'Número de grupos menos uno.' },
              { tag: 'MC entre', title: `${F(A.ssb, 1)} / ${A.dfb} = ${F(A.msb, 1)}`, body: 'Varianza de las medias de grupo (ponderada).' },
              { tag: 'F', title: `${F(A.msb, 1)} / ${F(A.msw, 1)} = ${F(A.F, 2)}`, body: 'Si las medias fueran iguales en la población, ambas MC estimarían la misma varianza y F ≈ 1.' },
              { tag: 'Valor p', title: Stats.fmtP(A.p), body: `Probabilidad de un F ≥ ${F(A.F, 2)} si H₀ fuera cierta.` }]),
            row('Dentro de grupos (residual)', A.ssw, A.dfw, A.msw, null, null, [
              { tag: 'Fuente', title: 'Dentro de grupos', body: 'Variación individual no explicada por el grupo.' },
              { tag: 'SC dentro', title: `Σ (yᵢ − ȳⱼ)² = ${F(A.ssw, 1)}`, body: 'Cada persona respecto de la media de su grupo.' },
              { tag: 'gl dentro', title: `N − k = ${A.N} − ${A.k} = ${A.dfw}`, body: 'Observaciones menos grupos.' },
              { tag: 'MC dentro', title: `${F(A.msw, 1)}`, body: `Estimación de la varianza común dentro de los grupos (DE ≈ ${fy(Math.sqrt(A.msw))}).` }, null, null]),
            row('Total', A.sst, A.N - 1, null, null, null, [{ tag: 'Fuente', title: 'Total', body: 'SC entre + SC dentro.' }, { tag: 'SC total', title: `Σ (yᵢ − ȳ)² = ${F(A.sst, 1)}`, body: 'Variación de todos alrededor de la media general.' }, null, null, null, null]))));
      }
      function drawF() {
        fBox.innerHTML = '';
        const crit = Stats.fInv(0.95, A.dfb, A.dfw);
        fBox.appendChild(App.testPlot({ pdf: (x) => Stats.fPdf(x, A.dfb, A.dfw), xlo: 0.02, xhi: Math.max(crit * 2.5, A.F * 1.15), crit, obs: A.F, twoTailed: false, label: 'valor de F', statName: 'F', p: A.p, df: A.dfb, ctx: { effect: 'diferencias entre las medias' } }));
      }
      function drawPost() {
        postBox.innerHTML = '';
        const pairs = [[0, 1], [0, 2], [1, 2]], m = pairs.length, tc = Stats.tInv(1 - 0.05 / (2 * m), A.dfw);
        postBox.appendChild(h('table', { class: 'ctab coef-table' },
          h('thead', null, h('tr', null, h('th', null, 'Comparación'), h('th', null, 'Diferencia'),
            h('th', { tip: { tag: 'Columna', title: 'IC ajustado por Bonferroni', body: `Intervalo al ${F(100 - 5 / m, 1)}% para que el conjunto de ${m} intervalos tenga 95% de confianza global.` } }, 'IC 95% (ajustado)'),
            h('th', { tip: { tag: 'Columna', title: 'p ajustado (Bonferroni)', body: `p de cada prueba t × ${m} (número de comparaciones), con tope en 1. Controla la tasa de error del conjunto.` } }, 'p ajustado'))),
          h('tbody', null, pairs.map(([a, b]) => {
            const d = A.means[b] - A.means[a], se = Math.sqrt(A.msw * (1 / A.ns[a] + 1 / A.ns[b])), t = d / se;
            const p = Math.min(1, 2 * (1 - Stats.tCdf(Math.abs(t), A.dfw)) * m);
            return h('tr', null, h('th', null, `${Lv[b]} − ${Lv[a]}`),
              h('td', { class: 'num strong', tip: { tag: 'Diferencia de medias', title: fy(d), body: `${T.pop.units} con ${T.cat1.name} ${Lv[b]} tienen en promedio ${fy(Math.abs(d))} ${Y.unit} ${d >= 0 ? 'más' : 'menos'} de ${Y.short} que quienes tienen ${Lv[a]}.` } }, fy(d)),
              h('td', { class: 'num' }, `${fy(d - tc * se)} a ${fy(d + tc * se)}`),
              h('td', { class: 'num', tip: { tag: 'Decisión', title: Stats.fmtP(p), body: p < 0.05 ? 'Diferencia significativa tras el ajuste.' : 'No significativa tras el ajuste.' } }, Stats.fmtP(p)));
          }))));
      }
      function drawReg() {
        regBox.innerHTML = '';
        const ys = groups.flat(), d1 = groups.map((g, j) => g.map(() => (j === 1 ? 1 : 0))).flat(), d2 = groups.map((g, j) => g.map(() => (j === 2 ? 1 : 0))).flat();
        const M = Stats.ols(ys, [d1, d2]);
        regBox.appendChild(App.formula([
          { t: `<span class="var-y">${Y.v}</span>`, title: 'Dependiente', body: Y.name }, ' = ',
          { t: `<span class="coef">${F(M.beta[0], 2)}</span>`, title: `Intercepto = media de "${Lv[0]}"`, body: `Con dos dummies (${Lv[1]}, ${Lv[2]}), la categoría omitida "${Lv[0]}" es la referencia: el intercepto es su media (${fy(A.means[0])}).` }, ' + ',
          { t: `<span class="coef">${F(M.beta[1], 2)}</span>·<span class="var-x">${Lv[1]}</span>`, title: `Diferencia ${Lv[1]} − ${Lv[0]}`, body: `${fy(A.means[1])} − ${fy(A.means[0])} = ${fy(M.beta[1])}.` }, ' + ',
          { t: `<span class="coef">${F(M.beta[2], 2)}</span>·<span class="var-x">${Lv[2]}</span>`, title: `Diferencia ${Lv[2]} − ${Lv[0]}`, body: `${fy(A.means[2])} − ${fy(A.means[0])} = ${fy(M.beta[2])}.` }], 'eq-big'));
        regBox.appendChild(h('div', { class: 'stats-row' },
          App.stat('F global de la regresión', F(M.F, 2), { tag: 'Equivalencia', title: `Igual al F del ANOVA (${F(A.F, 2)})`, body: 'La prueba F global de una regresión con dummies <b>es</b> el ANOVA de un factor.' }),
          App.stat('R² de la regresión', F(M.r2, 3), { tag: 'Equivalencia', title: `Igual a η² (${F(A.eta2, 3)})`, body: 'El R² de la regresión y el η² del ANOVA son la misma cantidad.' })));
      }
      function all() { build(); drawPlot(); drawSS(); drawTable(); drawF(); drawPost(); drawReg(); }
      build();

      const devSeg = h('div', { class: 'seg small' }, [['none', 'Sólo datos'], ['within', 'Desviaciones dentro'], ['between', 'Desviaciones entre']].map(([k, lbl]) => {
        const b = h('button', { type: 'button', class: k === showDev ? 'on' : '', onclick: () => { showDev = k; devSeg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); drawPlot(); } }, lbl);
        return b;
      }));
      el.appendChild(dcard(1, 'La idea: variación entre grupos vs. dentro de los grupos',
        lead(`Cada punto es una persona; las líneas cortas son las medias de cada grupo y la línea punteada, la media general. El ANOVA pregunta: ¿las medias de los grupos se separan <b>más de lo que esperaríamos</b> dada la dispersión dentro de cada grupo?`),
        h('div', { class: 'controls' },
          slider({ label: 'Separación entre grupos', min: 0, max: 2.5, step: 0.05, value: sep, fmt: (v) => '×' + F(v, 2), onInput: (v) => { sep = v; all(); } }),
          slider({ label: 'Dispersión dentro de los grupos', min: 0.3, max: 2, step: 0.05, value: within, fmt: (v) => '×' + F(v, 2), onInput: (v) => { within = v; all(); } }),
          devSeg),
        plotBox, h('div', { class: 'f-caption' }, 'Partición de la variación total'), ssBox,
        callout('tip', 'Prueba: deja la separación fija y aumenta la dispersión. Las medias no cambian, pero F baja: la misma diferencia es menos convincente si hay mucho ruido.')));

      el.appendChild(dcard(1, 'La tabla ANOVA', lead('Así la entregan los programas estadísticos. Pasa el mouse por cada celda.'), h('div', { class: 'table-wrap' }, tblBox)));
      el.appendChild(dcard(1, 'La distribución F', lead('Si H₀ es cierta, el estadístico F sigue esta distribución. Es asimétrica y sólo toma valores positivos, por eso la prueba usa sólo la cola derecha.'), fBox));
      el.appendChild(dcard(2, 'Comparaciones post hoc: ¿cuáles grupos difieren?',
        lead('Un F significativo dice que <b>alguna</b> media difiere, no cuál. Las comparaciones post hoc comparan cada par de grupos ajustando por el número de comparaciones.'),
        h('div', { class: 'table-wrap' }, postBox),
        callout('note', 'Aquí usamos la corrección de <b>Bonferroni</b> (simple y conservadora). En la práctica también es muy común la prueba <b>HSD de Tukey</b>, diseñada específicamente para comparar todos los pares.')));
      el.appendChild(dcard(2, 'ANOVA es una regresión con variables dicotómicas',
        lead(`Si creamos una dummy por cada categoría de ${T.cat1.name} (salvo una de referencia), la regresión reproduce exactamente el ANOVA. Esto conecta este módulo con la regresión múltiple.`),
        regBox));

      el.appendChild(dcard(3, 'Fórmulas, supuestos y software',
        h('div', { class: 'formula-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'Estadístico F'), formula([
            { t: 'F', title: 'Razón F', body: 'Nombrada por R. A. Fisher.' }, ' = ',
            { t: '<span class="frac"><span>SC<sub>entre</sub> / (k − 1)</span><span>SC<sub>dentro</sub> / (N − k)</span></span>', title: 'MC entre ÷ MC dentro', body: 'Dos estimaciones de la varianza: una basada en las medias de grupo y otra en la dispersión interna.' }])),
          h('div', null, h('div', { class: 'f-caption' }, 'Descomposición'), formula([
            { t: 'SC<sub>total</sub>', title: 'Σ(yᵢ − ȳ)²', body: 'Variación total.' }, ' = ',
            { t: 'SC<sub>entre</sub>', title: 'Σ nⱼ(ȳⱼ − ȳ)²', body: 'Explicada por el grupo.' }, ' + ',
            { t: 'SC<sub>dentro</sub>', title: 'Σ(yᵢ − ȳⱼ)²', body: 'No explicada.' }]))),
        callout('note', '<b>Supuestos:</b> independencia, normalidad dentro de cada grupo (menos importante con n grande) y <b>varianzas similares</b> entre grupos (prueba de Levene). Si las varianzas difieren mucho, usar el ANOVA de Welch.'),
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R'), h('pre', { class: 'code' }, `m <- aov(${Y.v} ~ ${T.cat1.v}, data = encuesta)\nsummary(m)\nTukeyHSD(m)                       # post hoc\npairwise.t.test(encuesta$${Y.v}, encuesta$${T.cat1.v},\n                p.adjust.method = "bonferroni")\noneway.test(${Y.v} ~ ${T.cat1.v}, data = encuesta)  # Welch\ncar::leveneTest(${Y.v} ~ ${T.cat1.v}, data = encuesta)`)),
          h('div', null, h('div', { class: 'f-caption' }, 'Stata'), h('pre', { class: 'code' }, `oneway ${Y.v} ${T.cat1.v}, tabulate bonferroni\nanova ${Y.v} ${T.cat1.v}\npwcompare ${T.cat1.v}, mcompare(tukey) effects\nrobvar ${Y.v}, by(${T.cat1.v})       // Levene`)))));

      all();

      el.appendChild(exercise({
        question: `Un ANOVA de ${Y.short} según ${T.cat1.name} entrega F(2, 207) = 6,1; p = 0,003. ¿Qué podemos concluir?`,
        options: shuffle([
          { text: `Al menos uno de los grupos (${Lv.join(', ')}) tiene una media distinta; para saber cuál, hacen falta comparaciones post hoc.`, correct: true, why: 'El F global sólo indica que no todas las medias son iguales.' },
          { text: 'Las tres medias son distintas entre sí.', why: 'H₁ es "al menos una difiere": puede que sólo un grupo se aleje de los otros dos.' },
          { text: `El grupo "${Lv[2]}" tiene la media más alta.`, why: 'El F no indica dirección ni qué grupo difiere.' },
          { text: `${T.cat1.name} explica el 61% de la variación.`, why: 'Eso lo indicaría η², no el valor de F.' },
        ], 101),
      }));
    },
  });
})();
