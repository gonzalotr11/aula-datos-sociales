(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, button, callout } = App;
  const F = Stats.fmt;

  register({
    id: 'muestreo', num: 2, group: 'learn', title: 'Población y muestra',
    subtitle: (T) => `Casi nunca podemos medir a <b>todos</b> los ${T.pop.units}. Tomamos una <b>muestra</b> y la usamos para estimar lo que pasa en la <b>población</b>.`,
    render(el, T) {
      const Y = T.y, fy = (v) => F(v, Math.max(1, Y.dec));
      const pop = Themes.generate(T, 4000, Stats.hashStr(T.id + 'pop')).map((r) => r.y);
      const mu = Stats.mean(pop), sigma = Stats.sd(pop);
      const lo = Y.mean - 3.5 * Y.sd, hi = Y.mean + 3.5 * Y.sd;
      const r = Stats.rng(Date.now() % 100000);
      let n = 30, sample = [], means = [];

      // conceptos
      el.appendChild(h('div', { class: 'concept-grid' },
        h('div', { class: 'concept', tip: { tag: 'Concepto', title: 'Población', body: `Todo el conjunto que queremos estudiar: aquí, ${T.pop.who} (~${T.pop.N.toLocaleString('es-CL')} ${T.pop.units}). Sus características se llaman <b>parámetros</b> y usan letras griegas: μ (media), σ (desv. estándar), π (proporción).` } },
          h('strong', null, 'Población'), h('span', null, `Todos los casos: ${T.pop.who}`), h('em', null, 'parámetros: μ, σ')),
        h('div', { class: 'concept', tip: { tag: 'Concepto', title: 'Muestra', body: 'Un subconjunto de la población que sí observamos. Si es <b>aleatoria</b>, cada caso tiene la misma probabilidad de ser elegido, y la muestra se parece a la población. Sus características se llaman <b>estadísticos</b>: x̄, s, p̂.' } },
          h('strong', null, 'Muestra'), h('span', null, `n ${T.pop.units} elegidos al azar`), h('em', null, 'estadísticos: x̄, s')),
        h('div', { class: 'concept', tip: { tag: 'Concepto', title: 'Distribución muestral', body: 'Si repitiéramos el muestreo muchas veces, cada muestra daría una media distinta. La distribución de esas medias es la <b>distribución muestral</b>. Su desviación estándar es el <b>error estándar</b>.' } },
          h('strong', null, 'Distribución muestral'), h('span', null, 'Las medias de muchas muestras'), h('em', null, 'error estándar: σ/√n'))));

      const popBox = h('div'), sampBox = h('div'), distBox = h('div');
      const info = h('div', { class: 'stats-row' });

      function drawPop() {
        popBox.innerHTML = '';
        const bins = App.histogram(pop, lo, hi, 40), maxN = Math.max(...bins.map((b) => b.n));
        const c = chart({ x: [lo, hi], y: [0, maxN * 1.1], h: 200, xLabel: `${Y.short} (${Y.unit})`, yLabel: 'frecuencia', yFmt: () => '' });
        bins.forEach((b) => c.plot.appendChild(s('rect', { class: 'bar pop', x: c.X(b.x0), width: c.X(b.x1) - c.X(b.x0) - 0.5, y: c.Y(b.n), height: c.Y(0) - c.Y(b.n) })));
        c.plot.appendChild(s('line', { class: 'mean-line', x1: c.X(mu), x2: c.X(mu), y1: c.m.t, y2: c.Y(0), tip: { tag: 'Parámetro', title: `μ = ${fy(mu)}`, body: `La media <b>verdadera</b> de la población. En la vida real casi nunca la conocemos: es justamente lo que queremos estimar.` } }));
        // puntos de la muestra
        sample.forEach((v, i) => c.plot.appendChild(s('circle', { class: 'sample-dot', cx: c.X(v), cy: c.Y(0) - 6 - (i % 5) * 6, r: 3.2 })));
        if (sample.length) {
          const xb = Stats.mean(sample);
          c.plot.appendChild(s('line', { class: 'xbar-line', x1: c.X(xb), x2: c.X(xb), y1: c.m.t, y2: c.Y(0), tip: { tag: 'Estadístico', title: `x̄ = ${fy(xb)}`, body: `La media de <b>esta</b> muestra de ${n} ${T.pop.units}. Difiere de μ por azar: es el <b>error muestral</b> (${fy(xb - mu)}).` } }));
        }
        popBox.appendChild(c.svg);
      }
      function drawDist() {
        distBox.innerHTML = '';
        const se = sigma / Math.sqrt(n);
        const dlo = mu - 4 * sigma / Math.sqrt(10), dhi = mu + 4 * sigma / Math.sqrt(10);
        const nb = 40, bins = App.histogram(means, dlo, dhi, nb);
        const bw = (dhi - dlo) / nb;
        const peakCurve = means.length ? means.length * bw * Stats.normPdf(0, 0, se) : 1;
        const maxN = Math.max(peakCurve, ...bins.map((b) => b.n), 1);
        const c = chart({ x: [dlo, dhi], y: [0, maxN * 1.1], h: 220, xLabel: `media muestral x̄ de ${Y.short}`, yLabel: 'n° de muestras' });
        bins.forEach((b) => b.n && c.plot.appendChild(s('rect', { class: 'bar means', x: c.X(b.x0), width: c.X(b.x1) - c.X(b.x0) - 0.5, y: c.Y(b.n), height: c.Y(0) - c.Y(b.n),
          tip: { tag: 'Distribución muestral', title: `${b.n} muestras`, body: `${b.n} de las ${means.length} muestras tuvieron una media entre ${fy(b.x0)} y ${fy(b.x1)}.` } })));
        if (means.length) {
          const pts = []; for (let i = 0; i <= 160; i++) { const x = dlo + (dhi - dlo) * i / 160; pts.push([c.X(x), c.Y(means.length * bw * Stats.normPdf(x, mu, se))]); }
          c.plot.appendChild(s('path', { d: pathFrom(pts), class: 'curve', tip: { tag: 'Teorema central del límite', title: `Normal con media μ y DE = σ/√n = ${fy(se)}`, body: 'El <b>teorema central del límite</b> dice que las medias muestrales se distribuyen aproximadamente normal alrededor de μ, incluso si la variable original no es normal, siempre que n sea suficientemente grande.' } }));
        }
        c.plot.appendChild(s('line', { class: 'mean-line', x1: c.X(mu), x2: c.X(mu), y1: c.m.t, y2: c.Y(0) }));
        distBox.appendChild(c.svg);
        const sdMeans = means.length > 2 ? Stats.sd(means) : NaN;
        info.innerHTML = '';
        info.append(
          App.stat('Muestras tomadas', means.length, { tag: 'Simulación', title: 'Repeticiones', body: 'Cuántas veces hemos sacado una muestra nueva de la población.' }),
          App.stat('Media de las x̄', means.length ? fy(Stats.mean(means)) : '—', { tag: 'Insesgamiento', title: 'Promedio de las medias muestrales', body: `Se acerca a μ = ${fy(mu)}. Por eso decimos que x̄ es un estimador <b>insesgado</b>: no se equivoca sistemáticamente hacia arriba ni hacia abajo.` }),
          App.stat('DE de las x̄ (observada)', isFinite(sdMeans) ? fy(sdMeans) : '—', { tag: 'Precisión', title: 'Variabilidad entre muestras', body: 'Cuánto cambian las medias de una muestra a otra. Compárala con el error estándar teórico.' }),
          App.stat('Error estándar σ/√n', fy(se), { tag: 'Fórmula', title: 'Error estándar teórico', body: `σ / √n = ${fy(sigma)} / √${n} = <b>${fy(se)}</b>. Al aumentar n, el error estándar baja: las muestras grandes son más precisas.` }));
      }
      function takeSample(k = 1) {
        for (let j = 0; j < k; j++) {
          sample = Array.from({ length: n }, () => pop[r.int(pop.length)]);
          means.push(Stats.mean(sample));
        }
        drawPop(); drawDist();
      }

      el.appendChild(App.dcard(1, 'Saca muestras de la población',
        lead(`La población (gris) son ${pop.length.toLocaleString('es-CL')} ${T.pop.units} simulados. Cada vez que tomas una muestra, los puntos muestran los casos elegidos y la línea naranja su media x̄.`),
        h('div', { class: 'controls' },
          slider({ label: 'Tamaño de muestra n', min: 5, max: 400, step: 5, value: n, onInput: (v) => { n = v; means = []; sample = []; drawPop(); drawDist(); } }),
          h('div', { class: 'btn-row' }, button('Tomar 1 muestra', () => takeSample(1), 'primary'), button('Tomar 100 muestras', () => takeSample(100)), button('Reiniciar', () => { means = []; sample = []; drawPop(); drawDist(); }, 'ghost'))),
        h('div', { class: 'f-caption' }, 'Población'), popBox,
        h('div', { class: 'f-caption' }, 'Distribución de las medias muestrales'), distBox, info,
        callout('tip', 'Prueba: toma 100 muestras con n = 10, luego reinicia y hazlo con n = 200. ¿Qué le pasa al ancho de la distribución de medias?')));
      drawPop(); drawDist();

      el.appendChild(App.dcard(2, 'Del error estándar al intervalo de confianza',
        lead('Con una sola muestra podemos construir un rango de valores plausibles para μ:'),
        formula([
          { t: 'IC<sub>95%</sub>', title: 'Intervalo de confianza al 95%', body: 'Un rango que, si repitiéramos el muestreo muchas veces, contendría a la media poblacional μ en el 95% de las ocasiones.' },
          ' = ',
          { t: 'x̄', title: 'Media muestral', body: 'Nuestra mejor estimación puntual de μ.' },
          ' ± ',
          { t: '1,96', title: 'Valor crítico z', body: 'En una normal, el 95% del área está entre −1,96 y +1,96 desviaciones estándar. Para 99% usaríamos 2,58.' },
          ' · ',
          { t: '<span class="frac"><span>s</span><span>√n</span></span>', title: 'Error estándar estimado', body: 'Como no conocemos σ, usamos la desviación estándar de la muestra (s). Dividir por √n refleja que más datos = más precisión.' },
        ])));

      el.appendChild(exercise({
        question: `Un equipo estima la media de ${Y.name} con una muestra de 100 ${T.pop.units}. Si quisieran <b>reducir el error estándar a la mitad</b>, ¿cuántos ${T.pop.units} necesitarían?`,
        options: shuffle([
          { text: '400', correct: true, why: 'El error estándar es σ/√n. Para dividirlo por 2 hay que multiplicar √n por 2, es decir, n por 4: 100 × 4 = 400.' },
          { text: '200', why: 'Duplicar n sólo reduce el error estándar a σ/√200 ≈ 0,71 veces el original, no a la mitad.' },
          { text: '50', why: 'Con menos casos el error estándar <i>aumenta</i>.' },
          { text: '10.000', why: 'Eso lo reduciría a la décima parte (√100 = 10).' },
        ], 7),
      }));
    },
  });
})();
