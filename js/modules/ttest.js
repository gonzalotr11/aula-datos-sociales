(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout } = App;
  const F = Stats.fmt;

  register({
    id: 'ttest', num: 5, group: 'learn', title: 't de Student',
    subtitle: (T) => `La prueba t compara las <b>medias</b> de una variable numérica entre dos grupos. Aquí: ¿difiere <b>${T.y.name}</b> entre <b>${T.group.a}</b> y <b>${T.group.b}</b>?`,
    render(el, T) {
      const Y = T.y, fy = (v) => F(v, Math.max(1, Y.dec));
      const MAXN = 400, r = Stats.rng(Stats.hashStr(T.id + 'tt'));
      const ZA = Array.from({ length: MAXN }, () => r.normal()), ZB = Array.from({ length: MAXN }, () => r.normal()), J = Array.from({ length: MAXN * 2 }, () => r());
      let d = T.group.d, n = 40;
      const muA = Y.mean - T.group.d * Y.sd / 2;

      el.appendChild(App.dcard(1, 'Las hipótesis',
        h('div', { class: 'hyp' },
          h('div', { class: 'hyp-item', tip: { tag: 'Hipótesis nula', title: 'H₀: μ₁ = μ₂', body: `En la población, ${T.pop.units} ${T.group.a} y ${T.group.b} tienen el mismo promedio de ${Y.short}. Cualquier diferencia en la muestra sería azar.` } },
            h('b', null, 'H₀'), ` μ(${T.group.a}) = μ(${T.group.b})`),
          h('div', { class: 'hyp-item', tip: { tag: 'Hipótesis alternativa', title: 'H₁: μ₁ ≠ μ₂ (bilateral)', body: 'Las medias poblacionales difieren, en cualquier dirección. Si tuviéramos una expectativa teórica de dirección, podríamos plantear una prueba unilateral (μ₁ < μ₂).' } },
            h('b', null, 'H₁'), ` μ(${T.group.a}) ≠ μ(${T.group.b})`))));

      const body = h('div');
      el.appendChild(App.dcard(1, 'Dos grupos, una diferencia',
        lead('Cada punto es una persona simulada. Mueve la diferencia real entre grupos y el tamaño de muestra, y observa cómo cambian el estadístico t y el valor p. Pasa el mouse sobre medias, intervalos y regiones.'),
        h('div', { class: 'controls' },
          slider({ label: 'Diferencia real (en DE)', min: -1, max: 1, step: 0.05, value: d, fmt: (v) => F(v, 2) + ' DE = ' + fy(v * Y.sd), onInput: (v) => { d = v; draw(); } }),
          slider({ label: 'n por grupo', min: 5, max: MAXN, step: 5, value: n, onInput: (v) => { n = v; draw(); } })),
        body));

      function draw() {
        const a = ZA.slice(0, n).map((z) => muA + Y.sd * z), b = ZB.slice(0, n).map((z) => muA + d * Y.sd + Y.sd * z);
        const R = Stats.tTestWelch(a, b);
        body.innerHTML = '';
        const lo = Y.mean - 3.2 * Y.sd, hi = Y.mean + 3.2 * Y.sd;
        const c = chart({ x: [lo, hi], y: [0, 2], h: 220, m: { t: 10, r: 16, b: 40, l: 120 }, yTicks: [], xLabel: `${Y.short} (${Y.unit})` });
        [[a, T.group.a, 'ga', 0.6, R.ma, R.sa, R.na], [b, T.group.b, 'gb', 1.45, R.mb, R.sb, R.nb]].forEach(([vals, name, cls, yc, m, sdv, nn], gi) => {
          const cy = c.Y(yc);
          c.plot.appendChild(s('text', { x: 112, y: cy + 4, 'text-anchor': 'end', class: 'bar-label' }, name));
          vals.forEach((v, i) => c.plot.appendChild(s('circle', { class: 'pt ' + cls, cx: c.X(v), cy: cy + (J[i + gi * MAXN] - 0.5) * 50, r: n > 150 ? 2.2 : 3.2 })));
          const se = sdv / Math.sqrt(nn), tc = Stats.tInv(0.975, nn - 1);
          c.plot.appendChild(s('line', { class: 'ci-line', x1: c.X(m - tc * se), x2: c.X(m + tc * se), y1: cy - 34, y2: cy - 34,
            tip: { tag: 'Intervalo de confianza 95%', title: `${fy(m - tc * se)} a ${fy(m + tc * se)}`, body: `Rango plausible para la media poblacional de ${name}. Su ancho depende de la dispersión (s = ${fy(sdv)}) y del tamaño de muestra (n = ${nn}).` } }));
          c.plot.appendChild(s('rect', { class: 'mean-mark ' + cls, x: c.X(m) - 3, y: cy - 30, width: 6, height: 60,
            tip: { tag: 'Media del grupo', title: `x̄(${name}) = ${fy(m)}`, body: `Promedio de ${Y.short} en las ${nn} personas de este grupo. Desv. estándar s = ${fy(sdv)}.` } }));
        });
        body.appendChild(c.svg);
        body.appendChild(h('div', { class: 'stats-row' },
          App.stat('Diferencia de medias', fy(R.diff), { tag: 'Efecto observado', title: `x̄(${T.group.b}) − x̄(${T.group.a}) = ${fy(R.diff)}`, body: `Intervalo 95% para la diferencia: <b>${fy(R.ci[0])} a ${fy(R.ci[1])}</b>. ${R.ci[0] > 0 || R.ci[1] < 0 ? 'No incluye el 0, consistente con rechazar H₀.' : 'Incluye el 0: no podemos descartar que no haya diferencia.'}` }),
          App.stat('t', F(R.t, 2), { tag: 'Estadístico', title: 't = diferencia / error estándar', body: `${fy(R.diff)} / ${fy(R.se)} = <b>${F(R.t, 2)}</b>. Indica a cuántos errores estándar de distancia del 0 está la diferencia observada.` }),
          App.stat('gl', F(R.df, 1), { tag: 'Grados de libertad', title: 'gl de Welch', body: 'Con la corrección de Welch (que no asume varianzas iguales), los grados de libertad se calculan con una fórmula especial y pueden tener decimales. Con muestras grandes, la t se parece a la normal.' }),
          App.stat('valor p', Stats.fmtP(R.p), { tag: 'Decisión', title: 'Valor p (bilateral)', body: `${R.p < 0.05 ? '<b>p < 0,05</b>: rechazamos H₀. La diferencia es estadísticamente significativa.' : '<b>p ≥ 0,05</b>: no rechazamos H₀. Ojo: con muestras pequeñas, incluso diferencias reales pueden no detectarse (baja <i>potencia</i>).'}` }),
          App.stat('d de Cohen', F(R.diff / Math.sqrt((R.sa ** 2 + R.sb ** 2) / 2), 2), { tag: 'Tamaño del efecto', title: 'd de Cohen', body: 'Diferencia de medias en unidades de desviación estándar. Orientación: 0,2 pequeño, 0,5 mediano, 0,8 grande. A diferencia de p, no depende de n.' })));
        const crit = Stats.tInv(0.975, R.df), xr = Math.max(4.5, Math.abs(R.t) * 1.15);
        body.appendChild(App.testPlot({ pdf: (x) => Stats.tPdf(x, R.df), xlo: -xr, xhi: xr, crit, obs: R.t, twoTailed: true, label: 'valor de t', statName: 't', p: R.p, df: R.df, ctx: { effect: 'diferencia de medias' } }));
      }
      draw();

      el.appendChild(App.dcard(2, 'La fórmula (t de Welch)',
        formula([
          { t: 't', title: 'Estadístico t', body: 'Una razón señal/ruido: cuánta diferencia hay, relativa a cuánta variación esperaríamos por azar.' }, ' = ',
          { t: '<span class="frac"><span>x̄<sub>2</sub> − x̄<sub>1</sub></span><span>√<span class="over">s<sub>1</sub>²/n<sub>1</sub> + s<sub>2</sub>²/n<sub>2</sub></span></span></span>', title: 'Diferencia ÷ error estándar', body: `<b>Numerador (señal):</b> diferencia entre la media de ${T.group.b} y la de ${T.group.a}.<br><b>Denominador (ruido):</b> el error estándar de esa diferencia. Crece con la dispersión (s²) y disminuye con el tamaño de cada grupo (n).` }]),
        h('div', { class: 'term-legend' },
          h('span', { tip: { tag: 'Término', title: 'x̄₁, x̄₂', body: `Medias muestrales de ${Y.short} en ${T.group.a} (1) y ${T.group.b} (2).` } }, 'x̄ = medias'),
          h('span', { tip: { tag: 'Término', title: 's₁², s₂²', body: 'Varianzas muestrales (desviación estándar al cuadrado) de cada grupo. Más dispersión → más ruido → t más pequeño.' } }, 's² = varianzas'),
          h('span', { tip: { tag: 'Término', title: 'n₁, n₂', body: 'Tamaño de cada grupo. Más casos → error estándar menor → t más grande para la misma diferencia.' } }, 'n = tamaños')),
        callout('note', '<b>Supuestos:</b> observaciones independientes y variable aproximadamente normal en cada grupo (con n grande, esto importa poco gracias al teorema central del límite).')));

      el.appendChild(exercise({
        question: `Se comparan ${Y.short} entre ${T.group.a} y ${T.group.b}: t(58) = 1,40, p = 0,17. ¿Qué podemos concluir?`,
        options: shuffle([
          { text: `No hay evidencia suficiente para afirmar que las medias difieren en la población.`, correct: true, why: 'Con p = 0,17 > 0,05 no rechazamos H₀. Eso no prueba que sean iguales: puede que la muestra sea pequeña para detectar la diferencia.' },
          { text: `Está demostrado que ${T.group.a} y ${T.group.b} tienen la misma media.`, why: '"No rechazar H₀" no es lo mismo que demostrar H₀. La ausencia de evidencia no es evidencia de ausencia.' },
          { text: 'Hay un 17% de probabilidad de que H₀ sea verdadera.', why: 'El valor p es P(datos así de extremos | H₀ cierta), no P(H₀ cierta | datos).' },
          { text: 'La diferencia es significativa al 5%.', why: 'Para eso necesitaríamos p < 0,05.' },
        ], 9),
      }));
    },
  });
})();
