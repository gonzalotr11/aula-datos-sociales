(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, callout } = App;
  const F = Stats.fmt;

  function histogram(vals, lo, hi, nb) {
    const w = (hi - lo) / nb, bins = Array.from({ length: nb }, (_, i) => ({ x0: lo + i * w, x1: lo + (i + 1) * w, n: 0 }));
    vals.forEach((v) => { const i = Math.min(nb - 1, Math.max(0, Math.floor((v - lo) / w))); bins[i].n++; });
    return bins;
  }
  App.histogram = histogram;

  register({
    id: 'distribuciones', num: 1, group: 'learn', title: 'Distribuciones',
    subtitle: (T) => `Una distribución describe <b>cómo se reparten los valores</b> de una variable. Aquí: <b>${T.y.name}</b> en ${T.pop.who}.`,
    render(el, T) {
      const Y = T.y, dec = Y.dec;
      const data = Themes.generate(T, 600).map((r) => r.y);
      const m = Stats.mean(data), sdv = Stats.sd(data);
      const fy = (v) => F(v, dec);

      // ----- 1. Histograma de los datos -----
      const lo = Math.max(Y.min ?? -Infinity, Y.mean - 3.5 * Y.sd), hi = Math.min(Y.max ?? Infinity, Y.mean + 3.5 * Y.sd);
      const bins = histogram(data, lo, hi, 24);
      const maxN = Math.max(...bins.map((b) => b.n));
      const c = chart({ x: [lo, hi], y: [0, maxN * 1.15], xLabel: `${Y.name} (${Y.unit})`, yLabel: `n° de ${T.pop.units}` });
      bins.forEach((b) => {
        c.plot.appendChild(s('rect', {
          class: 'bar', x: c.X(b.x0) + 1, width: c.X(b.x1) - c.X(b.x0) - 2, y: c.Y(b.n), height: c.Y(0) - c.Y(b.n),
          tip: { tag: 'Barra del histograma', title: `Entre ${fy(b.x0)} y ${fy(b.x1)} ${Y.unit}`,
            body: `<b>${b.n}</b> ${T.pop.units} de la muestra (${Stats.pctFmt(b.n / data.length)}) caen en este intervalo. La <b>altura</b> de cada barra es la frecuencia: cuántos casos hay en ese rango.` },
        }));
      });
      // curva normal teórica
      const scaleN = data.length * (bins[0].x1 - bins[0].x0);
      const pts = []; for (let i = 0; i <= 200; i++) { const x = lo + (hi - lo) * i / 200; pts.push([c.X(x), c.Y(Stats.normPdf(x, m, sdv) * scaleN)]); }
      c.plot.appendChild(s('path', { d: pathFrom(pts), class: 'curve', tip: { tag: 'Curva', title: 'Curva normal ajustada', body: `Es la distribución normal con la misma media (${fy(m)}) y desviación estándar (${fy(sdv)}) que los datos. Si las barras siguen la curva, la variable es <i>aproximadamente normal</i>.` } }));
      // media y ±1 DE
      c.plot.appendChild(s('rect', { class: 'band', x: c.X(m - sdv), width: c.X(m + sdv) - c.X(m - sdv), y: c.m.t, height: c.Y(0) - c.m.t,
        tip: { tag: 'Dispersión', title: `±1 desviación estándar: ${fy(m - sdv)} a ${fy(m + sdv)}`, body: `La <b>desviación estándar</b> (DE = ${fy(sdv)}) mide cuánto se alejan, en promedio, los valores de la media. En esta franja están ${Stats.pctFmt(data.filter((v) => Math.abs(v - m) <= sdv).length / data.length)} de los casos.` } }));
      c.plot.appendChild(s('line', { class: 'mean-line', x1: c.X(m), x2: c.X(m), y1: c.m.t, y2: c.Y(0),
        tip: { tag: 'Tendencia central', title: `Media = ${fy(m)} ${Y.unit}`, body: `La <b>media</b> es el promedio: la suma de todos los valores dividida por el número de casos. Es el "centro de gravedad" de la distribución.` } }));
      const med = Stats.quantile(data, 0.5);
      el.appendChild(App.depth(1, card(`¿Cómo se distribuye ${Y.short}?`,
        lead(`Simulamos una muestra de <b>${data.length} ${T.pop.units}</b>. Pasa el mouse por las barras, la curva, la línea de la media y la franja sombreada.`),
        h('div', { class: 'stats-row' },
          App.stat('Media', fy(m), { tag: 'Estadístico', title: 'Media (x̄)', body: 'Promedio aritmético. Sensible a valores extremos.' }),
          App.stat('Mediana', fy(med), { tag: 'Estadístico', title: 'Mediana', body: `El valor que deja al 50% de ${T.pop.units} por debajo y 50% por encima. Si se parece a la media, la distribución es bastante simétrica.` }),
          App.stat('Desv. estándar', fy(sdv), { tag: 'Estadístico', title: 'Desviación estándar (s)', body: `Distancia típica de cada valor respecto de la media, en las mismas unidades (${Y.unit}).` }),
          App.stat('Mín – Máx', fy(Math.min(...data)) + ' – ' + fy(Math.max(...data)), { tag: 'Estadístico', title: 'Rango', body: 'Los valores más bajo y más alto observados.' })),
        c.svg)));

      // ----- 2. Explorador de la normal -----
      let mu = Y.mean, sigma = Y.sd;
      const wrap = h('div');
      const readout = h('div', { class: 'readout' }, 'Mueve el mouse sobre la curva para ver el valor z y el percentil.');
      function draw() {
        wrap.innerHTML = '';
        const xlo = Y.mean - 4 * Y.sd, xhi = Y.mean + 4 * Y.sd;
        const peak = Stats.normPdf(0, 0, Y.sd * 0.5);
        const k = chart({ x: [xlo, xhi], y: [0, peak * 1.05], xLabel: `${Y.short} (${Y.unit})`, yLabel: 'densidad', yFmt: () => '', h: 300 });
        const curve = (a, b) => { const p = [[k.X(a), k.Y(0)]]; for (let i = 0; i <= 120; i++) { const x = a + (b - a) * i / 120; p.push([k.X(x), k.Y(Stats.normPdf(x, mu, sigma))]); } p.push([k.X(b), k.Y(0)]); return pathFrom(p) + 'Z'; };
        const regions = [
          [xlo, mu - 2 * sigma, 'r-tail', 'Cola inferior (más de 2 DE bajo la media)', `Sólo ~2,3% de ${T.pop.units} tendría ${Y.short} menor a ${fy(mu - 2 * sigma)}. Son casos <b>poco usuales</b>: lo que en una prueba estadística llamaríamos "extremo".`],
          [mu - 2 * sigma, mu - sigma, 'r-2', 'Entre −2 y −1 DE', `~13,6% de los casos: ${Y.short} entre ${fy(mu - 2 * sigma)} y ${fy(mu - sigma)}. Por debajo del promedio, pero no extraño.`],
          [mu - sigma, mu, 'r-1', 'Entre −1 DE y la media', `~34,1% de los casos. Junto con el tramo de la derecha, <b>~68%</b> de ${T.pop.units} está a menos de 1 DE de la media (${fy(mu - sigma)}–${fy(mu + sigma)}).`],
          [mu, mu + sigma, 'r-1', 'Entre la media y +1 DE', `~34,1% de los casos, entre ${fy(mu)} y ${fy(mu + sigma)}. La normal es <b>simétrica</b>: cada lado de la media es un espejo del otro.`],
          [mu + sigma, mu + 2 * sigma, 'r-2', 'Entre +1 y +2 DE', `~13,6%: ${Y.short} entre ${fy(mu + sigma)} y ${fy(mu + 2 * sigma)}. Junto con los tramos centrales suman <b>~95%</b> (regla 68–95–99,7).`],
          [mu + 2 * sigma, xhi, 'r-tail', 'Cola superior (más de 2 DE sobre la media)', `~2,3% tendría ${Y.short} mayor a ${fy(mu + 2 * sigma)}. Las colas son las zonas que usan las pruebas de hipótesis para decidir si algo es "raro".`],
        ];
        regions.forEach(([a, b, cls, title, body]) => {
          const A = Math.max(a, xlo), B = Math.min(b, xhi);
          if (B > A) k.plot.appendChild(s('path', { d: curve(A, B), class: 'region ' + cls, tip: { tag: 'Área bajo la curva', title, body } }));
        });
        const line = []; for (let i = 0; i <= 240; i++) { const x = xlo + (xhi - xlo) * i / 240; line.push([k.X(x), k.Y(Stats.normPdf(x, mu, sigma))]); }
        k.plot.appendChild(s('path', { d: pathFrom(line), class: 'curve strong' }));
        k.plot.appendChild(s('line', { class: 'mean-line', x1: k.X(mu), x2: k.X(mu), y1: k.Y(Stats.normPdf(mu, mu, sigma)), y2: k.Y(0), tip: { tag: 'Parámetro', title: `μ = ${fy(mu)}`, body: 'La media de la distribución: el centro y el punto más alto de la campana.' } }));
        // guía vertical con el mouse
        const guide = s('line', { class: 'guide', y1: k.m.t, y2: k.Y(0), x1: -10, x2: -10, style: { display: 'none' } });
        k.plot.appendChild(guide);
        k.svg.addEventListener('mousemove', (e) => {
          const pt = k.svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
          const p = pt.matrixTransform(k.svg.getScreenCTM().inverse());
          const x = k.X.inv(p.x); if (x < xlo || x > xhi) return;
          guide.setAttribute('x1', p.x); guide.setAttribute('x2', p.x); guide.style.display = '';
          const z = (x - mu) / sigma, pct = Stats.normCdf(z);
          readout.innerHTML = `${Y.short} = <b>${fy(x)}</b> &nbsp;→&nbsp; z = <b>${F(z, 2)}</b> &nbsp;→&nbsp; percentil <b>${F(pct * 100, 1)}</b>: el ${F(pct * 100, 1)}% de ${T.pop.units} tendría un valor menor.`;
        });
        wrap.appendChild(k.svg);
      }
      draw();
      const pdfFormula = formula([
        { t: 'f(x)', title: 'Densidad de probabilidad', body: 'La altura de la curva en el punto x. No es una probabilidad en sí: las probabilidades son <b>áreas</b> bajo la curva.' },
        ' = ',
        { t: '<span class="frac"><span>1</span><span>σ√(2π)</span></span>', title: 'Constante de normalización', body: 'Garantiza que el área total bajo la curva sea 1 (100%). Cuanto mayor σ, más baja y ancha la campana.' },
        { t: 'e', title: 'Número e ≈ 2,718', body: 'Base del logaritmo natural. Hace que la curva decaiga suavemente hacia las colas.' },
        { t: '<sup>−½ ((x − μ)/σ)²</sup>', title: 'Distancia estandarizada al cuadrado', body: `(x − μ)/σ es el <b>puntaje z</b>: cuántas DE se aleja x de la media. Elevado al cuadrado y con signo negativo, hace que los valores lejanos sean cada vez menos probables, en ambas direcciones.` },
      ]);
      const zFormula = formula([
        { t: 'z', title: 'Puntaje z (estandarizado)', body: `Cuántas desviaciones estándar está un caso sobre (+) o bajo (−) la media. Permite comparar variables con distintas unidades.` },
        ' = ',
        { t: '<span class="frac"><span>x − μ</span><span>σ</span></span>', title: 'Restar la media y dividir por la DE', body: `Ejemplo: con μ = ${fy(Y.mean)} y σ = ${fy(Y.sd)}, un caso con ${fy(Y.mean + Y.sd * 1.5)} ${Y.unit} tiene z = (${fy(Y.mean + Y.sd * 1.5)} − ${fy(Y.mean)}) / ${fy(Y.sd)} = <b>1,5</b>.` },
      ]);
      const fmtv = (v) => F(v, dec);
      el.appendChild(App.depth(1, card('La distribución normal',
        lead('Muchas pruebas estadísticas se basan en la <b>distribución normal</b>. Cambia la media (μ) y la desviación estándar (σ), y pasa el mouse sobre cada zona sombreada.'),
        h('div', { class: 'controls' },
          slider({ label: 'μ (media)', min: Y.mean - Y.sd, max: Y.mean + Y.sd, step: Y.sd / 20, value: mu, fmt: fmtv, onInput: (v) => { mu = v; draw(); } }),
          slider({ label: 'σ (desv. estándar)', min: Y.sd * 0.5, max: Y.sd * 1.6, step: Y.sd / 40, value: sigma, fmt: fmtv, onInput: (v) => { sigma = v; draw(); } })),
        wrap, readout)));
      el.appendChild(App.depth(2, card('El puntaje z: estandarizar',
        lead('Para comparar un caso con la distribución (o variables con distintas unidades), lo expresamos en desviaciones estándar.'),
        zFormula)));
      el.appendChild(App.depth(3, card('La fórmula de la curva normal',
        lead('No necesitas memorizarla: el software la calcula. Pero cada pieza tiene sentido.'),
        pdfFormula)));

      // ----- Ejercicio -----
      const thr = Y.mean + 2 * Y.sd;
      el.appendChild(exercise({
        question: `Supón que ${Y.name} en ${T.pop.who} sigue una distribución normal con media <b>${fy(Y.mean)}</b> y desviación estándar <b>${fy(Y.sd)}</b>. ¿Qué porcentaje aproximado de ${T.pop.units} tiene un valor <b>mayor a ${fy(thr)}</b>?`,
        hint: 'Pista: calcula el puntaje z y recuerda la regla 68–95–99,7.',
        options: shuffle([
          { text: '≈ 2,5%', correct: true, why: `z = (${fy(thr)} − ${fy(Y.mean)}) / ${fy(Y.sd)} = 2. Entre −2 y +2 está ~95%, así que en cada cola queda ~2,5%.` },
          { text: '≈ 16%', why: 'Eso correspondería a z = 1 (una sola desviación estándar sobre la media).' },
          { text: '≈ 5%', why: '5% es lo que queda en <i>ambas</i> colas juntas; aquí se pregunta sólo por la cola superior.' },
          { text: '≈ 34%', why: '34% es el área entre la media y +1 DE, no la cola.' },
        ], 11),
      }));
    },
  });
})();
