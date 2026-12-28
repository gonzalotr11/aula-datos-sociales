/* =========================================================
   1.2 La curva normal y el puntaje z
   ========================================================= */
(function () {
  'use strict';
  const { h, s, chart, pathFrom, dcard, lead, slider, formula, callout, stat, table, hook, steps, fichas, practice, para, mistake, drawHist, vline, shuffle, register } = App;
  const F = Stats.fmt, z2 = (v) => F(v, 2), sg = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + F(Math.abs(v), 2);

  // ---------- Para qué sirve ----------
  function hookCard(T) {
    const X = Themes.ratioX(T), V = [T.y, X], z0 = [1.3, 0.6], val = V.map((v, i) => +(v.mean + z0[i] * v.sd).toFixed(v.dec));
    const box = h('div', { class: 'two-col' }), say = h('p', { class: 'hook-a' });
    const slots = V.map((v, i) => { const g = h('div'), t = h('p', { class: 'zs' });
      box.appendChild(h('div', null, g, slider({ label: tx('Valor', 'Value'), min: Math.max(v.min ?? -Infinity, +(v.mean - 2.5 * v.sd).toFixed(v.dec)), max: +(v.mean + 2.5 * v.sd).toFixed(v.dec), step: 10 ** -v.dec, value: val[i], fmt: (x) => `${F(x, v.dec)} ${v.unit}`, onInput: (x) => { val[i] = x; draw(); } }), t));
      return { g, t }; });
    const draw = () => {
      const z = V.map((v, i) => (val[i] - v.mean) / v.sd);
      V.forEach((v, i) => {
        const lo = v.mean - 3 * v.sd, hi = v.mean + 3 * v.sd, c = chart({ w: 400, h: 200, m: { t: 22, r: 14, b: 44, l: 14 }, x: [lo, hi], y: [0, Stats.normPdf(0) * 1.1], yTicks: [], xLabel: `${v.short} (${v.unit})` });
        const pt = (x) => [c.X(x), c.Y(Stats.normPdf((x - v.mean) / v.sd))], seq = (a, b) => Array.from({ length: 101 }, (_, k) => pt(a + (b - a) * k / 100));
        const cut = Math.min(hi, Math.max(lo, val[i]));
        c.plot.append(s('path', { class: 'region r-1', d: pathFrom([[c.X(lo), c.Y(0)], ...seq(lo, cut), [c.X(cut), c.Y(0)]]) + 'Z' }), s('path', { class: 'curve strong', d: pathFrom(seq(lo, hi)) }));
        vline(c, cut, 'med-line', `${F(val[i], v.dec)}`);
        slots[i].g.innerHTML = ''; slots[i].g.appendChild(c.svg);
        slots[i].t.innerHTML = tx(`Supera a cerca del <b>${F(Stats.normCdf(z[i]) * 100, 0)}%</b> de los casos (z = ${sg(z[i])})`, `Above about <b>${F(Stats.normCdf(z[i]) * 100, 0)}%</b> of the cases (z = ${sg(z[i])})`);
      });
      const w = z[0] > z[1] ? 0 : 1;
      say.innerHTML = Math.abs(z[0] - z[1]) < 0.05 ? tx('Destaca <b>casi igual</b> en las dos: ambos valores están a la misma distancia de su media.', 'It stands out <b>almost equally</b> in both: the two values are at the same distance from their mean.')
        : tx(`Está más arriba en <b>${V[w].short}</b>. No importa que las unidades sean distintas: comparamos <b>cuántas desviaciones estándar</b> se aleja cada valor de su propia media.`, `It ranks higher in <b>${V[w].short}</b>. It does not matter that the units differ: we compare <b>how many standard deviations</b> each value lies from its own mean.`);
    };
    draw();
    return hook({
      question: tx(`¿En qué destaca más: en ${V[0].short} o en ${V[1].short}?`, `Where does this case stand out more: ${V[0].short} or ${V[1].short}?`),
      lead: tx(`Un caso tiene un valor en cada variable, pero una se mide en ${V[0].unit} y la otra en ${V[1].unit}. No se pueden comparar directamente. La solución es ubicar cada valor <b>dentro de su propia distribución</b>.`, `One case has a value on each variable, but one is measured in ${V[0].unit} and the other in ${V[1].unit}. They cannot be compared directly. The solution is to place each value <b>within its own distribution</b>.`),
      visual: h('div', null, box, say),
      others: [tx('¿Este resultado es común o poco usual?', 'Is this result common or unusual?'), tx('¿Qué porcentaje de personas supera cierto valor?', 'What percentage of people exceed a certain value?'), tx('¿Cómo combino en un índice variables con escalas distintas?', 'How do I combine variables with different scales into one index?')],
    });
  }

  // ---------- Conversor z ↔ percentil ----------
  function converter(T) {
    const Y = T.y; let z = 1; const host = h('div'), ctl = h('div', { class: 'controls' }), row = h('div', { class: 'stats-row' });
    const draw = () => {
      const c = chart({ x: [-3.5, 3.5], y: [0, 0.43], h: 240, m: { t: 16, r: 16, b: 44, l: 16 }, yTicks: [], xTicks: [-3, -2, -1, 0, 1, 2, 3], xLabel: tx('puntaje z', 'z-score') });
      const seq = (a, b) => Array.from({ length: 141 }, (_, k) => { const x = a + (b - a) * k / 140; return [c.X(x), c.Y(Stats.normPdf(x))]; });
      c.plot.append(s('path', { class: 'region r-1', d: pathFrom([[c.X(-3.5), c.Y(0)], ...seq(-3.5, z), [c.X(z), c.Y(0)]]) + 'Z' }), s('path', { class: 'curve strong', d: pathFrom(seq(-3.5, 3.5)) }));
      vline(c, z, 'med-line', 'z = ' + sg(z)); host.innerHTML = ''; host.appendChild(c.svg);
      const q = Stats.normCdf(z); row.innerHTML = '';
      row.append(stat(tx('Por debajo', 'Below'), F(q * 100, 1) + '%'), stat(tx('Por encima', 'Above'), F((1 - q) * 100, 1) + '%'), stat(tx(`En ${Y.short}`, `In ${Y.short}`), `${F(Y.mean + z * Y.sd, Y.dec)} ${Y.unit}`));
    };
    const mk = () => {
      ctl.innerHTML = '';
      ctl.append(slider({ label: tx('Desde z', 'From z'), min: -3, max: 3, step: 0.01, value: z.toFixed(2), fmt: (v) => sg(+v), onInput: (v) => { z = v; other.querySelector('input').value = Stats.normCdf(z) * 100; other.querySelector('output').textContent = 'P' + F(Stats.normCdf(z) * 100, 1); draw(); } }));
      const first = ctl.firstChild;
      const other = slider({ label: tx('Desde el percentil', 'From the percentile'), min: 0.5, max: 99.5, step: 0.1, value: Stats.normCdf(z) * 100, fmt: (v) => 'P' + F(+v, 1), onInput: (v) => { z = Stats.normInv(v / 100); first.querySelector('input').value = z; first.querySelector('output').textContent = sg(z); draw(); } });
      ctl.appendChild(other);
    };
    mk(); draw();
    return dcard(1, tx('De z a percentil, y al revés', 'From z to percentile, and back'),
      lead(tx('Si la variable es aproximadamente normal, cada puntaje z corresponde a un percentil. Mueve cualquiera de los dos controles: el otro se ajusta solo.', 'If the variable is approximately normal, each z-score corresponds to a percentile. Move either slider: the other adjusts by itself.')),
      ctl, host, row,
      table(['z', tx('Percentil', 'Percentile'), tx('Se lee así', 'Read it as')], [
        ['0', '50', tx('Justo en la media', 'Exactly at the mean')], ['+1', '84', tx('Supera a 84 de cada 100', 'Above 84 out of 100')],
        [tx('+1,64', '+1.64'), '95', tx('Entre el 5% más alto', 'Among the top 5%')], [tx('±1,96', '±1.96'), tx('2,5 y 97,5', '2.5 and 97.5'), tx('Entre ambos está el 95% central. Volverá en los intervalos de confianza', 'The middle 95% lies between them. It will return with confidence intervals')]]));
  }

  // ---------- No todo es normal ----------
  function notNormal(T) {
    const S = T.skew, f = (v) => F(v, S.dec), v = Themes.skewed(T, 300), m = Stats.mean(v), d = Stats.sd(v), hi = Math.max(...v), lo = Math.min(0, m - 2.6 * d);
    const bins = App.histogram(v, lo, hi, 36), mx = Math.max(...bins.map((b) => b.n)), k = v.length * (hi - lo) / 36, low = m - 2 * d;
    const c = chart({ x: [lo, hi], y: [0, mx * 1.1], h: 280, xLabel: `${S.name} (${S.unit})`, yLabel: tx(`n° de ${T.pop.units}`, `no. of ${T.pop.units}`) });
    drawHist(c, bins);
    c.plot.appendChild(s('path', { class: 'curve strong', d: pathFrom(Array.from({ length: 161 }, (_, i) => { const x = lo + (hi - lo) * i / 160; return [c.X(x), c.Y(Stats.normPdf(x, m, d) * k)]; })) }));
    vline(c, 0, 'mean-line thin', '0');
    const up = v.filter((x) => x > m + 2 * d).length / v.length;
    return dcard(1, tx('No todo es normal', 'Not everything is normal'),
      lead(tx(`¿Qué pasa si usamos la curva normal con <b>${S.name}</b>? La curva tiene la misma media y desviación estándar que los datos, pero no calza.`, `What happens if we use the normal curve with <b>${S.name}</b>? The curve has the same mean and standard deviation as the data, but it does not fit.`)),
      c.svg,
      h('p', { html: tx(`Según la regla del 95%, los valores irían desde <b>${f(low)}</b> ${low < 0 ? '(¡un número negativo, imposible aquí!)' : ''} hasta ${f(m + 2 * d)}. Y sobre ese límite debería haber cerca de 2,3% de los casos, pero hay <b>${F(up * 100, 1)}%</b>.`, `By the 95% rule, values would run from <b>${f(low)}</b> ${low < 0 ? '(a negative number, impossible here!)' : ''} to ${f(m + 2 * d)}. And above that limit there should be about 2.3% of the cases, but there are <b>${F(up * 100, 1)}%</b>.`) }),
      table([tx('Suele parecerse a la normal', 'Often close to normal'), tx('Casi nunca es normal', 'Almost never normal')], [
        [tx('Estatura, por sexo', 'Height, by sex'), tx('Ingreso, patrimonio, gasto', 'Income, wealth, spending')],
        [tx('Puntajes de pruebas estandarizadas', 'Standardized test scores'), tx('Conteos: hijos, visitas al médico', 'Counts: children, doctor visits')],
        [tx('Índices que promedian muchas preguntas', 'Indices that average many questions'), tx('Tiempos y duraciones', 'Times and durations')]]),
      callout('tip', tx('<b>El puntaje z siempre se puede calcular.</b> Lo que exige una forma normal es traducirlo a percentil con la tabla. Si la variable es asimétrica, usa los percentiles de los propios datos.', '<b>The z-score can always be calculated.</b> What requires a normal shape is translating it into a percentile with the table. If the variable is skewed, use the percentiles of the data themselves.')));
  }

  // ---------- Paso a paso ----------
  function stepsCard(T) {
    const Y = T.y, f = (v) => F(v, Y.dec), x = Y.mean + 1.5 * Y.sd;
    return steps({ lead: tx('Tres pasos para ubicar un caso en su distribución.', 'Three steps to place a case in its distribution.'), tabs: [{ label: 'z',
      intro: tx(`En ${T.pop.who}, ${Y.name} tiene media <b>${f(Y.mean)}</b> y desviación estándar <b>${f(Y.sd)}</b>. Un caso tiene <b>${f(x)}</b> ${Y.unit}. ¿A qué porcentaje supera?`, `Among ${T.pop.who}, ${Y.name} has mean <b>${f(Y.mean)}</b> and standard deviation <b>${f(Y.sd)}</b>. One case has <b>${f(x)}</b> ${Y.unit}. What percentage is it above?`),
      steps: [
        { t: tx('Resta la media: ¿cuánto se aleja del centro?', 'Subtract the mean: how far is it from the center?'), r: `${f(x)} − ${f(Y.mean)} = <b>${f(x - Y.mean)}</b>` },
        { t: tx('Divide por la desviación estándar: ese es el puntaje z.', 'Divide by the standard deviation: that is the z-score.'), r: `${f(x - Y.mean)} / ${f(Y.sd)} = <b>${F(1.5, 1)}</b>` },
        { t: tx('Busca el percentil de ese z, con el conversor o una tabla.', 'Find the percentile for that z, with the converter or a table.'), r: tx('z = 1,5 corresponde al percentil <b>93,3</b>: supera a cerca del 93% de los casos.', 'z = 1.5 corresponds to percentile <b>93.3</b>: it is above about 93% of the cases.') },
        { t: tx('Revisa si tiene sentido con la regla 68–95–99,7.', 'Check whether it makes sense with the 68–95–99.7 rule.'), r: tx('Está entre 1 DE (percentil 84) y 2 DE (percentil 97,7). Calza.', 'It is between 1 SD (percentile 84) and 2 SD (percentile 97.7). It fits.') },
      ] }] });
  }

  // ---------- Fichas ----------
  function cards(T, pdfFormula) {
    const S = T.skew;
    return [
      { d: 2, min: 3, topic: tx('Gráfico Q-Q', 'Q-Q plot'), q: tx('¿Cómo sé si mi variable es normal?', 'How do I know if my variable is normal?'), body: () => {
        const qq = (v, name) => { const a = [...v].sort((p, q) => p - q), m = Stats.mean(a), d = Stats.sd(a), P = a.map((x, i) => [Stats.normInv((i + 0.5) / a.length), (x - m) / d]);
          const c = chart({ w: 400, h: 280, m: { t: 14, r: 12, b: 44, l: 50 }, x: [-3.2, 3.2], y: [Math.min(-3.2, P[0][1]), Math.max(3.2, P[P.length - 1][1])], xLabel: tx('z esperado si fuera normal', 'expected z if it were normal'), yLabel: tx('z observado', 'observed z') });
          c.plot.appendChild(s('line', { class: 'curve', x1: c.X(-3.2), y1: c.Y(-3.2), x2: c.X(3.2), y2: c.Y(3.2) }));
          P.forEach((p) => c.plot.appendChild(s('circle', { class: 'dot g0', cx: c.X(p[0]), cy: c.Y(p[1]), r: 2.6 })));
          return h('div', null, h('p', { class: 'f-caption' }, name), c.svg); };
        return [
          para(tx('Lo mejor es <b>mirar</b>. El gráfico Q-Q compara cada caso con el valor que tendría si la variable fuera normal. Si los puntos siguen la línea, la forma es aproximadamente normal; si se curvan o se despegan en las puntas, no lo es.', 'The best way is to <b>look</b>. The Q-Q plot compares each case with the value it would have if the variable were normal. If the dots follow the line, the shape is approximately normal; if they curve or pull away at the ends, it is not.')),
          h('div', { class: 'two-col' }, qq(Themes.generate(T, 300).map((r) => r.y), T.y.short), qq(Themes.skewed(T, 300), S.short)),
          para(tx('También existen pruebas, como <b>Shapiro-Wilk</b>. Hay que usarlas con cuidado: con pocos casos casi nunca detectan un problema, y con miles rechazan por desviaciones que no importan.', 'There are also tests, such as <b>Shapiro-Wilk</b>. Use them with care: with few cases they almost never detect a problem, and with thousands they reject because of deviations that do not matter.')),
          mistake(tx('creer que todas las variables deben ser normales para usar estadística. Muchas técnicas piden normalidad de otra cosa (los residuos o las medias de las muestras), no de los datos.', 'thinking that every variable must be normal to use statistics. Many techniques require normality of something else (the residuals or the sample means), not of the data.')),
        ];
      } },
      { d: 2, min: 2, topic: tx('Origen de la campana', 'Where the bell comes from'), q: tx('¿Por qué aparece tanto la curva normal?', 'Why does the normal curve appear so often?'), body: () => {
        let k = 1; const host = h('div');
        const draw = () => { const r = Stats.rng(5), v = Array.from({ length: 3000 }, () => { let t = 0; for (let i = 0; i < k; i++) t += 1 + r.int(6); return t / k; });
          const st = 1 / k, nb = Math.min(41, 5 * k + 1), lo = 1 - (k <= 8 ? st / 2 : 0.0625), w = (7 - 2 * lo) / nb, bins = App.histogram(v, lo, lo + w * nb, nb), c = chart({ w: 480, h: 210, m: { t: 8, r: 12, b: 44, l: 12 }, x: [0.5, 6.5], y: [0, Math.max(...bins.map((b) => b.n)) * 1.08], yTicks: [], xLabel: tx('promedio de los dados', 'average of the dice') });
          drawHist(c, bins); host.innerHTML = ''; host.appendChild(c.svg); };
        draw();
        return [
          para(tx('Porque surge cuando un resultado es la <b>suma de muchas influencias pequeñas e independientes</b>. Compruébalo con dados: el resultado de uno es parejo, pero el promedio de varios forma una campana.', 'Because it arises when a result is the <b>sum of many small, independent influences</b>. Check it with dice: a single one gives a flat result, but the average of several forms a bell.')),
          h('div', { class: 'controls' }, slider({ label: tx('Dados que se promedian', 'Dice averaged'), min: 1, max: 8, step: 1, value: k, onInput: (v) => { k = v; draw(); } })), host,
          para(tx('Es el <b>teorema central del límite</b>, y explica por qué la normal es la base de la inferencia, aunque los datos no sean normales. Continúa en <a href="#muestreo">Población y muestra</a>.', 'This is the <b>central limit theorem</b>, and it explains why the normal is the basis of inference even when the data are not normal. It continues in <a href="#muestreo">Population and sample</a>.')),
        ];
      } },
      { d: 3, min: 2, topic: tx('Densidad', 'Density'), q: tx('¿Qué dice la fórmula de la curva normal?', 'What does the formula of the normal curve say?'), body: () => [
        para(tx('No necesitas memorizarla: el software la calcula. Pasa el mouse por cada pieza para ver qué hace.', 'You do not need to memorize it: the software computes it. Hover over each piece to see what it does.')), pdfFormula ] },
    ];
  }

  register({
    id: 'normal', num: 2, group: 'learn', title: tx('La curva normal y el puntaje z', 'The normal curve and the z-score'),
    subtitle: () => tx('Una forma muy común, y una regla para saber si un valor es <b>alto, bajo o extremo</b> en cualquier escala.', 'A very common shape, and a rule for knowing whether a value is <b>high, low or extreme</b> on any scale.'),
    hook: hookCard,
    render(el, T) {
      const Y = T.y, dec = Y.dec, fy = (v) => F(v, dec);
      let mu = Y.mean, sigma = Y.sd;
      const wrap = h('div');
      const readout = h('div', { class: 'readout' }, tx('Mueve el mouse sobre la curva para ver el valor z y el percentil.', 'Move the mouse over the curve to see the z value and the percentile.'));
      function draw() {
        wrap.innerHTML = '';
        const xlo = Y.mean - 4 * Y.sd, xhi = Y.mean + 4 * Y.sd;
        const peak = Stats.normPdf(0, 0, Y.sd * 0.5);
        const k = chart({ x: [xlo, xhi], y: [0, peak * 1.05], xLabel: `${Y.short} (${Y.unit})`, yLabel: tx('densidad', 'density'), yFmt: () => '', h: 300 });
        const curve = (a, b) => { const p = [[k.X(a), k.Y(0)]]; for (let i = 0; i <= 120; i++) { const x = a + (b - a) * i / 120; p.push([k.X(x), k.Y(Stats.normPdf(x, mu, sigma))]); } p.push([k.X(b), k.Y(0)]); return pathFrom(p) + 'Z'; };
        const regions = [
          [xlo, mu - 2 * sigma, 'r-tail', tx('Cola inferior (más de 2 DE bajo la media)', 'Lower tail (more than 2 SD below the mean)'), tx(`Sólo ~2,3% de ${T.pop.units} tendría ${Y.short} menor a ${fy(mu - 2 * sigma)}. Son casos <b>poco usuales</b>: lo que en una prueba estadística llamaríamos "extremo".`, `Only ~2.3% of ${T.pop.units} would have ${Y.short} below ${fy(mu - 2 * sigma)}. These are <b>unusual</b> cases: what a statistical test would call "extreme".`)],
          [mu - 2 * sigma, mu - sigma, 'r-2', tx('Entre −2 y −1 DE', 'Between −2 and −1 SD'), tx(`~13,6% de los casos: ${Y.short} entre ${fy(mu - 2 * sigma)} y ${fy(mu - sigma)}. Por debajo del promedio, pero no extraño.`, `~13.6% of cases: ${Y.short} between ${fy(mu - 2 * sigma)} and ${fy(mu - sigma)}. Below average, but not strange.`)],
          [mu - sigma, mu, 'r-1', tx('Entre −1 DE y la media', 'Between −1 SD and the mean'), tx(`~34,1% de los casos. Junto con el tramo de la derecha, <b>~68%</b> de ${T.pop.units} está a menos de 1 DE de la media (${fy(mu - sigma)}–${fy(mu + sigma)}).`, `~34.1% of cases. Together with the segment on the right, <b>~68%</b> of ${T.pop.units} are within 1 SD of the mean (${fy(mu - sigma)}–${fy(mu + sigma)}).`)],
          [mu, mu + sigma, 'r-1', tx('Entre la media y +1 DE', 'Between the mean and +1 SD'), tx(`~34,1% de los casos, entre ${fy(mu)} y ${fy(mu + sigma)}. La normal es <b>simétrica</b>: cada lado de la media es un espejo del otro.`, `~34.1% of cases, between ${fy(mu)} and ${fy(mu + sigma)}. The normal is <b>symmetric</b>: each side of the mean mirrors the other.`)],
          [mu + sigma, mu + 2 * sigma, 'r-2', tx('Entre +1 y +2 DE', 'Between +1 and +2 SD'), tx(`~13,6%: ${Y.short} entre ${fy(mu + sigma)} y ${fy(mu + 2 * sigma)}. Junto con los tramos centrales suman <b>~95%</b> (regla 68–95–99,7).`, `~13.6%: ${Y.short} between ${fy(mu + sigma)} and ${fy(mu + 2 * sigma)}. Together with the central segments they add up to <b>~95%</b> (68–95–99.7 rule).`)],
          [mu + 2 * sigma, xhi, 'r-tail', tx('Cola superior (más de 2 DE sobre la media)', 'Upper tail (more than 2 SD above the mean)'), tx(`~2,3% tendría ${Y.short} mayor a ${fy(mu + 2 * sigma)}. Las colas son las zonas que usan las pruebas de hipótesis para decidir si algo es "raro".`, `~2.3% would have ${Y.short} above ${fy(mu + 2 * sigma)}. The tails are the zones hypothesis tests use to decide whether something is "unusual".`)],
        ];
        regions.forEach(([a, b, cls, title, body]) => {
          const A = Math.max(a, xlo), B = Math.min(b, xhi);
          if (B > A) k.plot.appendChild(s('path', { d: curve(A, B), class: 'region ' + cls, tip: { tag: tx('Área bajo la curva', 'Area under the curve'), title, body } }));
        });
        const line = []; for (let i = 0; i <= 240; i++) { const x = xlo + (xhi - xlo) * i / 240; line.push([k.X(x), k.Y(Stats.normPdf(x, mu, sigma))]); }
        k.plot.appendChild(s('path', { d: pathFrom(line), class: 'curve strong' }));
        k.plot.appendChild(s('line', { class: 'mean-line', x1: k.X(mu), x2: k.X(mu), y1: k.Y(Stats.normPdf(mu, mu, sigma)), y2: k.Y(0), tip: { tag: tx('Parámetro', 'Parameter'), title: `μ = ${fy(mu)}`, body: tx('La media de la distribución: el centro y el punto más alto de la campana.', 'The mean of the distribution: the center and highest point of the bell.') } }));
        // guía vertical con el mouse
        const guide = s('line', { class: 'guide', y1: k.m.t, y2: k.Y(0), x1: -10, x2: -10, style: { display: 'none' } });
        k.plot.appendChild(guide);
        k.svg.addEventListener('mousemove', (e) => {
          const pt = k.svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
          const p = pt.matrixTransform(k.svg.getScreenCTM().inverse());
          const x = k.X.inv(p.x); if (x < xlo || x > xhi) return;
          guide.setAttribute('x1', p.x); guide.setAttribute('x2', p.x); guide.style.display = '';
          const z = (x - mu) / sigma, pct = Stats.normCdf(z);
          readout.innerHTML = tx(`${Y.short} = <b>${fy(x)}</b> &nbsp;→&nbsp; z = <b>${F(z, 2)}</b> &nbsp;→&nbsp; percentil <b>${F(pct * 100, 1)}</b>: el ${F(pct * 100, 1)}% de ${T.pop.units} tendría un valor menor.`, `${Y.short} = <b>${fy(x)}</b> &nbsp;→&nbsp; z = <b>${F(z, 2)}</b> &nbsp;→&nbsp; percentile <b>${F(pct * 100, 1)}</b>: ${F(pct * 100, 1)}% of ${T.pop.units} would have a lower value.`);
        });
        wrap.appendChild(k.svg);
      }
      draw();
      const pdfFormula = formula([
        { t: 'f(x)', title: tx('Densidad de probabilidad', 'Probability density'), body: tx('La altura de la curva en el punto x. No es una probabilidad en sí: las probabilidades son <b>áreas</b> bajo la curva.', 'The height of the curve at point x. It is not a probability itself: probabilities are <b>areas</b> under the curve.') },
        ' = ',
        { t: '<span class="frac"><span>1</span><span>σ√(2π)</span></span>', title: tx('Constante de normalización', 'Normalizing constant'), body: tx('Garantiza que el área total bajo la curva sea 1 (100%). Cuanto mayor σ, más baja y ancha la campana.', 'Ensures the total area under the curve is 1 (100%). The larger σ, the lower and wider the bell.') },
        { t: 'e', title: tx('Número e ≈ 2,718', 'Number e ≈ 2.718'), body: tx('Base del logaritmo natural. Hace que la curva decaiga suavemente hacia las colas.', 'Base of the natural logarithm. It makes the curve decay smoothly toward the tails.') },
        { t: '<sup>−½ ((x − μ)/σ)²</sup>', title: tx('Distancia estandarizada al cuadrado', 'Squared standardized distance'), body: tx(`(x − μ)/σ es el <b>puntaje z</b>: cuántas DE se aleja x de la media. Elevado al cuadrado y con signo negativo, hace que los valores lejanos sean cada vez menos probables, en ambas direcciones.`, `(x − μ)/σ is the <b>z-score</b>: how many SDs x lies from the mean. Squared and with a negative sign, it makes distant values less and less likely, in both directions.`) },
      ]);
      const zFormula = formula([
        { t: 'z', title: tx('Puntaje z (estandarizado)', 'z-score (standardized)'), body: tx(`Cuántas desviaciones estándar está un caso sobre (+) o bajo (−) la media. Permite comparar variables con distintas unidades.`, `How many standard deviations a case lies above (+) or below (−) the mean. It allows comparing variables with different units.`) },
        ' = ',
        { t: '<span class="frac"><span>x − μ</span><span>σ</span></span>', title: tx('Restar la media y dividir por la DE', 'Subtract the mean and divide by the SD'), body: tx(`Ejemplo: con μ = ${fy(Y.mean)} y σ = ${fy(Y.sd)}, un caso con ${fy(Y.mean + Y.sd * 1.5)} ${Y.unit} tiene z = (${fy(Y.mean + Y.sd * 1.5)} − ${fy(Y.mean)}) / ${fy(Y.sd)} = <b>1,5</b>.`, `Example: with μ = ${fy(Y.mean)} and σ = ${fy(Y.sd)}, a case with ${fy(Y.mean + Y.sd * 1.5)} ${Y.unit} has z = (${fy(Y.mean + Y.sd * 1.5)} − ${fy(Y.mean)}) / ${fy(Y.sd)} = <b>1.5</b>.`) },
      ]);

      el.append(
        dcard(1, tx('La distribución normal', 'The normal distribution'),
          lead(tx('Tiene forma de campana y queda definida por sólo dos números: la media (μ), que fija el centro, y la desviación estándar (σ), que fija el ancho. Cámbialos y pasa el mouse sobre cada zona.', 'It is bell-shaped and defined by just two numbers: the mean (μ), which sets the center, and the standard deviation (σ), which sets the width. Change them and hover over each zone.')),
          h('div', { class: 'controls' },
            slider({ label: tx('μ (media)', 'μ (mean)'), min: Y.mean - Y.sd, max: Y.mean + Y.sd, step: Y.sd / 20, value: mu, fmt: fy, onInput: (v) => { mu = v; draw(); } }),
            slider({ label: tx('σ (desv. estándar)', 'σ (std. deviation)'), min: Y.sd * 0.5, max: Y.sd * 1.6, step: Y.sd / 40, value: sigma, fmt: fy, onInput: (v) => { sigma = v; draw(); } })),
          wrap, readout,
          callout('note', tx('<b>La regla 68–95–99,7:</b> en cualquier variable normal, cerca del 68% de los casos está a menos de 1 desviación estándar de la media, el 95% a menos de 2 y el 99,7% a menos de 3.', '<b>The 68–95–99.7 rule:</b> in any normal variable, about 68% of the cases lie within 1 standard deviation of the mean, 95% within 2 and 99.7% within 3.'))),
        dcard(1, tx('El puntaje z: una regla común', 'The z-score: a common ruler'),
          lead(tx('El puntaje z dice a cuántas desviaciones estándar de la media está un caso. Sirve para comparar variables medidas en unidades distintas.', 'The z-score says how many standard deviations a case lies from the mean. It is used to compare variables measured in different units.')),
          zFormula,
          table(['z', tx('Significa', 'Meaning')], [[tx('Positivo', 'Positive'), tx('El caso está sobre la media', 'The case is above the mean')], ['0', tx('Está justo en la media', 'It is exactly at the mean')], [tx('Negativo', 'Negative'), tx('Está bajo la media', 'It is below the mean')], [tx('Más allá de ±2', 'Beyond ±2'), tx('Es un valor poco usual', 'It is an unusual value')]])),
        converter(T), notNormal(T), stepsCard(T), fichas(cards(T, pdfFormula)));

      const thr = Y.mean + 2 * Y.sd;
      el.appendChild(practice([
        { type: 'num', title: tx('Calcular un puntaje z', 'Calculate a z-score'), question: tx('Una prueba tiene media <b>60</b> y desviación estándar <b>8</b>. ¿Cuál es el puntaje z de alguien con <b>52</b> puntos?', 'A test has mean <b>60</b> and standard deviation <b>8</b>. What is the z-score of someone with <b>52</b> points?'), answer: -1,
          hint: tx('Resta la media al valor y divide por la desviación estándar.', 'Subtract the mean from the value and divide by the standard deviation.'), why: tx('(52 − 60) / 8 = −1. Está una desviación estándar bajo la media.', '(52 − 60) / 8 = −1. It is one standard deviation below the mean.'),
          wrong: [[1, tx('El tamaño es correcto, pero revisa el signo: 52 está bajo la media.', 'The size is right, but check the sign: 52 is below the mean.')], [-8, tx('Falta dividir por la desviación estándar.', 'You still need to divide by the standard deviation.')]] },
        { type: 'opt', title: tx('Usar la regla 68–95–99,7', 'Use the 68–95–99.7 rule'),
        question: tx(`Supón que ${Y.name} en ${T.pop.who} sigue una distribución normal con media <b>${fy(Y.mean)}</b> y desviación estándar <b>${fy(Y.sd)}</b>. ¿Qué porcentaje aproximado de ${T.pop.units} tiene un valor <b>mayor a ${fy(thr)}</b>?`, `Suppose ${Y.name} among ${T.pop.who} follows a normal distribution with mean <b>${fy(Y.mean)}</b> and standard deviation <b>${fy(Y.sd)}</b>. Approximately what percentage of ${T.pop.units} have a value <b>above ${fy(thr)}</b>?`),
        hint: tx('Pista: calcula el puntaje z y recuerda la regla 68–95–99,7.', 'Hint: calculate the z-score and remember the 68–95–99.7 rule.'),
        options: shuffle([
          { text: tx('≈ 2,5%', '≈ 2.5%'), correct: true, why: tx(`z = (${fy(thr)} − ${fy(Y.mean)}) / ${fy(Y.sd)} = 2. Entre −2 y +2 está ~95%, así que en cada cola queda ~2,5%.`, `z = (${fy(thr)} − ${fy(Y.mean)}) / ${fy(Y.sd)} = 2. About 95% lies between −2 and +2, so each tail holds ~2.5%.`) },
          { text: '≈ 16%', why: tx('Eso correspondería a z = 1 (una sola desviación estándar sobre la media).', 'That would correspond to z = 1 (a single standard deviation above the mean).') },
          { text: '≈ 5%', why: tx('5% es lo que queda en <i>ambas</i> colas juntas; aquí se pregunta sólo por la cola superior.', '5% is what remains in <i>both</i> tails together; here the question is only about the upper tail.') },
          { text: '≈ 34%', why: tx('34% es el área entre la media y +1 DE, no la cola.', '34% is the area between the mean and +1 SD, not the tail.') },
        ], 11),
        },
        { type: 'opt', title: tx('Detectar el error', 'Spot the error'), question: tx(`Alguien calcula un z = +2 en ${T.skew.name}, una variable muy asimétrica, y afirma: "supera al 97,7% de los casos". ¿Qué falla?`, `Someone calculates z = +2 for ${T.skew.name}, a very skewed variable, and claims: "it is above 97.7% of the cases". What is wrong?`),
          options: shuffle([
            { text: tx('El paso de z a percentil supone una forma normal, y esta variable no la tiene.', 'Going from z to percentile assumes a normal shape, and this variable does not have one.'), correct: true, why: tx('El z está bien calculado, pero el 97,7% viene de la curva normal. Hay que usar el percentil observado en los datos.', 'The z is correctly calculated, but the 97.7% comes from the normal curve. The percentile observed in the data should be used.') },
            { text: tx('No se puede calcular z en variables asimétricas.', 'z cannot be calculated for skewed variables.'), why: tx('Sí se puede: sólo necesita la media y la desviación estándar.', 'It can: it only needs the mean and the standard deviation.') },
            { text: tx('Con z = +2 supera al 95%, no al 97,7%.', 'With z = +2 it is above 95%, not 97.7%.'), why: tx('En una normal, el 95% está <i>entre</i> −2 y +2. Bajo +2 está el 97,7%.', 'In a normal, 95% lies <i>between</i> −2 and +2. Below +2 there is 97.7%.') },
          ], 8) },
      ]));
    },
  });
})();
