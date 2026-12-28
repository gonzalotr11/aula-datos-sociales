/* =========================================================
   1.1 Describir una variable (módulo piloto de la estructura común)
   Para qué sirve → Antes de empezar → Esencial → Paso a paso →
   Para saber más (js/fichas/distribuciones.js) → Practica
   ========================================================= */
(function () {
  'use strict';
  const { h, s, chart, dcard, lead, slider, callout, stat, seg, table, hook, steps, fichas, practice, drawHist, drawBox, vline, shuffle, register } = App;
  const F = Stats.fmt;

  function histogram(vals, lo, hi, nb) {
    const w = (hi - lo) / nb, bins = Array.from({ length: nb }, (_, i) => ({ x0: lo + i * w, x1: lo + (i + 1) * w, n: 0 }));
    vals.forEach((v) => { const i = Math.min(nb - 1, Math.max(0, Math.floor((v - lo) / w))); bins[i].n++; });
    return bins;
  }
  App.histogram = histogram;

  /** Redondea hacia arriba a un número cómodo para el eje. */
  const niceMax = (v) => { const m = 10 ** Math.floor(Math.log10(v)); return Math.ceil(v / m * 2) / 2 * m; };

  // Cuatro formas de referencia, en una escala de 0 a 100
  const SHAPES = {
    der: { gen: (r) => 14 * Math.exp(0.62 * r.normal()) },
    sim: { gen: (r) => 50 + 14 * r.normal() },
    izq: { gen: (r) => 100 - 14 * Math.exp(0.62 * r.normal()) },
    bim: { gen: (r) => (r.bern(0.5) ? 28 : 72) + 8 * r.normal() },
  };
  function shapeData(k, n = 500) {
    const r = Stats.rng(Stats.hashStr('forma-' + k)), out = [];
    while (out.length < n) { const v = SHAPES[k].gen(r); if (v >= 0 && v <= 100) out.push(v); }
    return out;
  }
  App.shapeData = shapeData;

  /** Histograma pequeño, sin ejes numéricos (ejercicios y comparaciones). */
  function miniHist(vals, hh = 170) {
    const bins = histogram(vals, 0, 100, 25), mx = Math.max(...bins.map((b) => b.n));
    const c = chart({ w: 480, h: hh, m: { t: 8, r: 12, b: 30, l: 12 }, x: [0, 100], y: [0, mx * 1.08], xTicks: [], yTicks: [], xLabel: tx('valores bajos → valores altos', 'low values → high values') });
    drawHist(c, bins);
    return c;
  }
  App.miniHist = miniHist;

  // ---------- 1. Para qué sirve ----------
  function hookCard(T) {
    const S = T.skew, fs = (v) => F(v, S.dec), n = 10;
    const base = Array.from({ length: n - 1 }, (_, i) => +(S.median * Math.exp(0.55 * Stats.normInv((i + 1) / (n + 0.5)))).toFixed(S.dec));
    const top0 = +(base[n - 2] * 1.15).toFixed(S.dec), topMax = S.median * 10;
    let top = top0;
    const box = h('div'), row = h('div', { class: 'stats-row' }), say = h('p', { class: 'hook-a' });
    const draw = () => {
      const v = [...base, top], m = Stats.mean(v), med = Stats.quantile(v, 0.5), below = v.filter((x) => x < m).length;
      box.innerHTML = '';
      const c = chart({ h: 250, m: { t: 16, r: 16, b: 34, l: 56 }, x: [0, n], y: [0, topMax * 1.04], xTicks: [], xLabel: tx(`${n} ${T.pop.units}, de menor a mayor`, `${n} ${T.pop.units}, from lowest to highest`), yFmt: (x) => F(x, 0) });
      v.forEach((x, i) => c.plot.appendChild(s('rect', { class: 'bar ' + (i === n - 1 ? 'seg2' : ''), x: c.X(i) + 6, width: c.X(1) - c.X(0) - 12, y: c.Y(x), height: c.Y(0) - c.Y(x), tip: { tag: tx('Un caso', 'One case'), title: `${fs(x)} ${S.unit}`, body: S.name } })));
      const hl = (val, cls, lbl, above) => { c.plot.append(s('line', { class: cls, x1: c.X(0), x2: c.X(n), y1: c.Y(val), y2: c.Y(val) }), s('text', { class: 'vl-label', x: c.X(0) + 4, y: c.Y(val) + (above ? -6 : 14) }, lbl)); };
      hl(m, 'mean-line', tx('media', 'mean'), true); hl(med, 'med-line', tx('mediana', 'median'), false);
      box.appendChild(c.svg);
      row.innerHTML = '';
      row.append(stat(tx('Media (promedio)', 'Mean (average)'), fs(m)), stat(tx('Mediana (el del medio)', 'Median (the middle one)'), fs(med)), stat(tx('Tienen menos que la media', 'Have less than the mean'), tx(`${below} de ${n}`, `${below} of ${n}`)));
      say.innerHTML = m > med * 1.35
        ? tx(`Un solo caso arrastró la media hasta <b>${fs(m)}</b>, y ahora ${below} de ${n} están por debajo del "promedio". La mediana sigue en <b>${fs(med)}</b>: es la que describe al caso típico.`, `A single case dragged the mean up to <b>${fs(m)}</b>, and now ${below} of ${n} are below the "average". The median is still <b>${fs(med)}</b>: it is the one that describes the typical case.`)
        : tx('Por ahora la media y la mediana se parecen. <b>Sube el valor más alto</b> y mira cuál de las dos se mueve.', 'For now the mean and the median are similar. <b>Raise the highest value</b> and see which of the two moves.');
    };
    draw();
    return hook({
      question: S.q,
      lead: tx(`Tenemos ${n} casos de <b>${S.name}</b> (${S.unit}). Buscamos un solo número que los represente. Mueve el control y observa qué pasa cuando un caso es muy distinto del resto.`, `We have ${n} cases of <b>${S.name}</b> (${S.unit}). We want a single number to represent them. Move the slider and see what happens when one case is very different from the rest.`),
      visual: h('div', null, h('div', { class: 'controls' }, slider({ label: tx('Valor del caso más alto', 'Value of the highest case'), min: top0, max: topMax, step: (topMax - top0) / 100, value: top0, fmt: (v) => `${fs(v)} ${S.unit}`, onInput: (v) => { top = +v.toFixed(S.dec); draw(); } })), box, row, say),
      others: [
        tx(`¿Son parecidos los casos entre sí, o hay mucha distancia? <i>(dispersión)</i>`, `Are the cases similar to each other, or far apart? <i>(spread)</i>`),
        tx(`¿Este valor es alto comparado con el resto? <i>(percentiles)</i>`, `Is this value high compared with the rest? <i>(percentiles)</i>`),
        tx(`¿Hay casos tan extremos que conviene revisarlos? <i>(boxplot y valores atípicos)</i>`, `Are there cases so extreme that they should be checked? <i>(boxplot and outliers)</i>`),
      ],
    });
  }

  // ---------- 2. Histograma ----------
  function histCard(T, yv, sv) {
    const Y = T.y, S = T.skew;
    let which = 's', nb = 20;
    const box = h('div'), say = h('p', { class: 'readout' });
    const draw = () => {
      const V = which === 's' ? S : Y, vals = which === 's' ? sv : yv, f = (v) => F(v, V.dec);
      const lo = which === 's' ? 0 : Math.min(...yv), hi = which === 's' ? niceMax(Math.max(...sv)) : Math.max(...yv);
      const bins = histogram(vals, lo, hi, nb), mx = Math.max(...bins.map((b) => b.n)), top = bins.find((b) => b.n === mx);
      const c = chart({ x: [lo, hi], y: [0, mx * 1.1], h: 290, xLabel: `${V.name} (${V.unit})`, yLabel: tx(`n° de ${T.pop.units}`, `no. of ${T.pop.units}`) });
      drawHist(c, bins, { cls: (b) => (b === top ? 'seg1' : ''), tip: (b) => ({ tag: tx('Barra del histograma', 'Histogram bar'), title: tx(`Entre ${f(b.x0)} y ${f(b.x1)} ${V.unit}`, `Between ${f(b.x0)} and ${f(b.x1)} ${V.unit}`), body: tx(`<b>${b.n}</b> de ${vals.length} casos (${Stats.pctFmt(b.n / vals.length)}) caen en este tramo.`, `<b>${b.n}</b> of ${vals.length} cases (${Stats.pctFmt(b.n / vals.length)}) fall in this interval.`) }) });
      box.innerHTML = ''; box.appendChild(c.svg);
      say.innerHTML = nb < 8 ? tx('Con <b>muy pocos</b> intervalos se pierde la forma: casos muy distintos quedan en la misma barra.', 'With <b>too few</b> intervals the shape is lost: very different cases end up in the same bar.')
        : nb > 45 ? tx('Con <b>demasiados</b> intervalos aparecen dientes y huecos que son sólo ruido.', 'With <b>too many</b> intervals, spikes and gaps appear that are only noise.')
          : tx(`El tramo con más casos (en color) va de <b>${f(top.x0)}</b> a <b>${f(top.x1)}</b> ${V.unit}. ${which === 's' ? 'La mayoría está a la izquierda y una cola larga se extiende hacia la derecha.' : 'La mayoría está al centro y ambos lados se parecen.'}`, `The interval with the most cases (highlighted) goes from <b>${f(top.x0)}</b> to <b>${f(top.x1)}</b> ${V.unit}. ${which === 's' ? 'Most cases are on the left and a long tail stretches to the right.' : 'Most cases are in the center and both sides look alike.'}`);
    };
    draw();
    return dcard(1, tx('Primero, mirar: el histograma', 'First, look: the histogram'),
      lead(tx('Un histograma divide los valores en <b>tramos del mismo ancho</b> y dibuja una barra por tramo. Mientras más alta la barra, más casos hay ahí. Antes de calcular nada, conviene mirarlo.', 'A histogram divides the values into <b>intervals of equal width</b> and draws one bar per interval. The taller the bar, the more cases it holds. It is worth looking at it before calculating anything.')),
      seg([['s', S.short], ['y', Y.short]], 's', (k) => { which = k; draw(); }),
      h('div', { class: 'controls' }, slider({ label: tx('Número de intervalos', 'Number of intervals'), min: 4, max: 70, step: 1, value: nb, onInput: (v) => { nb = v; draw(); } })),
      box, say,
      callout('note', tx('<b>Al mirar un histograma, hazte tres preguntas:</b> ¿dónde está la mayoría?, ¿qué tan repartidos están los valores?, ¿hay algo raro (cola larga, dos cerros, casos aislados)?', '<b>When you look at a histogram, ask three questions:</b> where are most of the cases? how spread out are the values? is there anything odd (a long tail, two humps, isolated cases)?')));
  }

  // ---------- 3. Centro ----------
  function centerCard(T, sv) {
    const S = T.skew, f = (v) => F(v, S.dec), hi = niceMax(Math.max(...sv));
    const bins = histogram(sv, 0, hi, 28), mx = Math.max(...bins.map((b) => b.n)), top = bins.find((b) => b.n === mx);
    const m = Stats.mean(sv), med = Stats.quantile(sv, 0.5), mo = (top.x0 + top.x1) / 2;
    const c = chart({ x: [0, hi], y: [0, mx * 1.3], h: 290, xLabel: `${S.name} (${S.unit})`, yLabel: tx(`n° de ${T.pop.units}`, `no. of ${T.pop.units}`) });
    drawHist(c, bins, { cls: (b) => (b === top ? 'seg1' : '') });
    vline(c, med, 'med-line', tx(`mediana ${f(med)}`, `median ${f(med)}`), { tag: tx('Centro', 'Center'), title: tx('Mediana', 'Median'), body: tx('Deja la mitad de los casos a cada lado.', 'Leaves half of the cases on each side.') }, 0, med <= m ? 'izq' : 'der');
    vline(c, m, 'mean-line', tx(`media ${f(m)}`, `mean ${f(m)}`), { tag: tx('Centro', 'Center'), title: tx('Media', 'Mean'), body: tx('El punto de equilibrio: los valores muy altos tiran de ella.', 'The balance point: very high values pull on it.') }, 0, med <= m ? 'der' : 'izq');
    const freq = Themes.generate(T, 600).reduce((a, r) => { a[r.c1]++; return a; }, T.cat1.levels.map(() => 0)), k = freq.indexOf(Math.max(...freq));
    return dcard(1, tx('El centro: media, mediana y moda', 'The center: mean, median and mode'),
      lead(tx('Las tres responden "¿cuál es un valor representativo?", pero cada una lo hace a su manera.', 'All three answer "what is a representative value?", but each does it in its own way.')),
      c.svg,
      table([tx('Medida', 'Measure'), tx('Qué es', 'What it is'), tx('Cuándo usarla', 'When to use it')], [
        [tx('Media', 'Mean'), tx('Sumar todo y dividir por el número de casos', 'Add everything up and divide by the number of cases'), tx('Variables numéricas sin casos muy extremos', 'Numeric variables without very extreme cases')],
        [tx('Mediana', 'Median'), tx('Ordenar los casos y tomar el del medio', 'Sort the cases and take the middle one'), tx('Variables con cola larga, como el ingreso, u ordinales', 'Variables with a long tail, such as income, or ordinal ones')],
        [tx('Moda', 'Mode'), tx('El valor o la categoría más frecuente', 'The most frequent value or category'), tx('Variables categóricas. Es la única que sirve si no hay orden', 'Categorical variables. It is the only one that works without an order')],
      ]),
      h('p', { html: tx(`En ${S.short}, el tramo más frecuente está cerca de <b>${f(mo)}</b>, la mediana es <b>${f(med)}</b> y la media, <b>${f(m)}</b>. En cambio, para <b>${T.cat1.name}</b> no existe un promedio: sólo podemos decir que la categoría más frecuente es <b>"${T.cat1.levels[k]}"</b>.`, `For ${S.short}, the most frequent interval is near <b>${f(mo)}</b>, the median is <b>${f(med)}</b> and the mean is <b>${f(m)}</b>. By contrast, <b>${T.cat1.name}</b> has no average: all we can say is that the most frequent category is <b>"${T.cat1.levels[k]}"</b>.`) }),
      callout('tip', tx('<b>Regla práctica:</b> si la media y la mediana se parecen, usa la media. Si se separan mucho, muestra las dos y explica por qué.', '<b>Rule of thumb:</b> if the mean and median are similar, use the mean. If they are far apart, show both and explain why.')));
  }

  // ---------- 4. Dispersión ----------
  function spreadCard(T) {
    const Y = T.y, f = (v) => F(v, Y.dec), n = 15;
    const zs = Array.from({ length: n }, (_, i) => Stats.normInv((i + 1) / (n + 1)));
    const make = (k) => zs.map((z) => Y.mean + Y.sd * k * z);
    let kb = 0.9; const box = h('div'), row = h('div');
    const draw = () => {
      const G = [make(0.4), make(kb)], lim = Y.sd * 1.75;
      const c = chart({ h: 200, m: { t: 14, r: 16, b: 44, l: 70 }, x: [Y.mean - lim, Y.mean + lim], y: [0, 2], yTicks: [0.5, 1.5], yFmt: (v) => (v > 1 ? tx('Grupo A', 'Group A') : tx('Grupo B', 'Group B')), xLabel: `${Y.short} (${Y.unit})` });
      vline(c, Y.mean, 'mean-line', tx(`misma media: ${f(Y.mean)}`, `same mean: ${f(Y.mean)}`));
      G.forEach((vals, g) => { const yy = c.Y(1.5 - g), d = Stats.sd(vals);
        c.plot.appendChild(s('rect', { class: 'sd-band g' + g, x: c.X(Y.mean - d), width: c.X(Y.mean + d) - c.X(Y.mean - d), y: yy - 18, height: 36, rx: 6, tip: { tag: tx('Dispersión', 'Spread'), title: tx(`±1 desviación estándar: ${f(d)}`, `±1 standard deviation: ${f(d)}`), body: tx('La distancia típica entre un caso y la media.', 'The typical distance between a case and the mean.') } }));
        vals.forEach((v) => c.plot.appendChild(s('circle', { class: 'dot g' + g, cx: c.X(v), cy: yy, r: 5 }))); });
      box.innerHTML = ''; box.appendChild(c.svg);
      const st = G.map((v) => { const b = Stats.boxStats(v); return [f(Math.max(...v) - Math.min(...v)), f(b.iqr), f(Stats.sd(v))]; });
      row.innerHTML = '';
      row.appendChild(table([tx('Medida', 'Measure'), tx('Qué mide', 'What it measures'), 'A', 'B'], [
        [tx('Rango', 'Range'), tx('Del valor más bajo al más alto', 'From the lowest to the highest value'), st[0][0], st[1][0]],
        [tx('Rango intercuartílico', 'Interquartile range'), tx('El ancho de la mitad central', 'The width of the middle half'), st[0][1], st[1][1]],
        [tx('Desviación estándar', 'Standard deviation'), tx('La distancia típica a la media', 'The typical distance to the mean'), st[0][2], st[1][2]],
      ]));
    };
    draw();
    return dcard(1, tx('La dispersión: ¿se parecen los casos entre sí?', 'Spread: are the cases alike?'),
      lead(tx('Dos grupos pueden tener <b>la misma media</b> y ser muy distintos. Cambia la dispersión del grupo B y compara.', 'Two groups can have <b>the same mean</b> and be very different. Change the spread of group B and compare.')),
      h('div', { class: 'controls' }, slider({ label: tx('Dispersión del grupo B', 'Spread of group B'), min: 0.1, max: 1, step: 0.05, value: kb, fmt: (v) => (v < 0.35 ? tx('baja', 'low') : v < 0.7 ? tx('media', 'medium') : tx('alta', 'high')), onInput: (v) => { kb = v; draw(); } })),
      box, row,
      callout('tip', tx('<b>Cómo decirlo:</b> "una desviación estándar de 100 puntos" significa que, típicamente, los casos se alejan unos 100 puntos de la media, hacia arriba o hacia abajo. La <b>varianza</b> es lo mismo al cuadrado: se usa en los cálculos, no para interpretar.', '<b>How to say it:</b> "a standard deviation of 100 points" means that cases typically lie about 100 points from the mean, above or below. The <b>variance</b> is the same thing squared: it is used in calculations, not for interpretation.')));
  }

  // ---------- 5. Percentiles ----------
  function percCard(T, yv) {
    const Y = T.y, f = (v) => F(v, Y.dec), lo = Math.min(...yv), hi = Math.max(...yv);
    const bins = histogram(yv, lo, hi, 40), mx = Math.max(...bins.map((b) => b.n));
    let p = 80; const box = h('div'), say = h('p', { class: 'readout big' });
    const draw = () => {
      const v = Stats.quantile(yv, p / 100);
      const c = chart({ x: [lo, hi], y: [0, mx * 1.18], h: 260, xLabel: `${Y.name} (${Y.unit})`, yTicks: [] });
      drawHist(c, bins, { cls: (b) => ((b.x0 + b.x1) / 2 <= v ? 'seg1' : 'seg0') });
      vline(c, v, 'med-line', `P${p} = ${f(v)}`);
      box.innerHTML = ''; box.appendChild(c.svg);
      const q = { 25: tx(' También se llama <b>primer cuartil (Q1)</b>.', ' It is also called the <b>first quartile (Q1)</b>.'), 50: tx(' Es la <b>mediana</b>.', ' It is the <b>median</b>.'), 75: tx(' También se llama <b>tercer cuartil (Q3)</b>.', ' It is also called the <b>third quartile (Q3)</b>.') }[p] || '';
      say.innerHTML = tx(`<b>Percentil ${p} = ${f(v)}.</b> El ${p}% de los casos tiene ${f(v)} ${Y.unit} o menos, y el ${100 - p}% tiene más.${q}`, `<b>Percentile ${p} = ${f(v)}.</b> ${p}% of the cases have ${f(v)} ${Y.unit} or less, and ${100 - p}% have more.${q}`);
    };
    const ctl = h('div', { class: 'controls' });
    const mk = () => { ctl.innerHTML = ''; ctl.appendChild(slider({ label: tx('Percentil', 'Percentile'), min: 1, max: 99, step: 1, value: p, fmt: (v) => 'P' + v, onInput: (v) => { p = v; draw(); } })); };
    const quick = h('div', { class: 'quick' }, [[10, 'P10'], [25, 'Q1'], [50, tx('Mediana', 'Median')], [75, 'Q3'], [90, 'P90']].map(([k, l]) => App.button(l, () => { p = k; mk(); draw(); }, 'ghost')));
    mk(); draw();
    return dcard(1, tx('La posición: percentiles y cuartiles', 'Position: percentiles and quartiles'),
      lead(tx('Imagina a todos los casos en una fila, del valor más bajo al más alto. El <b>percentil 80</b> es el valor que deja al 80% de la fila detrás. Mueve el control para recorrerla.', 'Picture all the cases in a line, from the lowest value to the highest. The <b>80th percentile</b> is the value that leaves 80% of the line behind it. Move the slider to walk along it.')),
      ctl, quick, box, say,
      table([tx('Nombre', 'Name'), tx('Divide la fila en', 'Divides the line into'), tx('Cortes', 'Cut points')], [
        [tx('Cuartiles', 'Quartiles'), tx('4 partes iguales', '4 equal parts'), 'Q1 = P25 · Q2 = P50 · Q3 = P75'],
        [tx('Quintiles', 'Quintiles'), tx('5 partes iguales', '5 equal parts'), 'P20 · P40 · P60 · P80'],
        [tx('Deciles', 'Deciles'), tx('10 partes iguales', '10 equal parts'), 'P10 · P20 · … · P90'],
      ]),
      callout('warn', tx('<b>Percentil no es porcentaje de logro.</b> Estar en el percentil 80 de una prueba no significa tener un 80% de respuestas correctas, sino haber igualado o superado al 80% de las personas.', '<b>A percentile is not a percent score.</b> Being at the 80th percentile of a test does not mean getting 80% of the answers right, but doing as well as or better than 80% of the people.')));
  }

  // ---------- 6. Boxplot ----------
  function boxCard(T, sv) {
    const S = T.skew, f = (v) => F(v, S.dec), b = Stats.boxStats(sv), hi = niceMax(Math.max(...sv));
    const bins = histogram(sv, 0, hi, 36), mx = Math.max(...bins.map((x) => x.n)), m = { l: 20, r: 20 };
    const inBox = sv.filter((v) => v >= b.q1 && v <= b.q3).length;
    const TXT = [
      tx(`<b>La línea dentro de la caja es la mediana: ${f(b.med)}.</b> La mitad de los casos queda a su izquierda y la otra mitad a su derecha.`, `<b>The line inside the box is the median: ${f(b.med)}.</b> Half of the cases lie to its left and the other half to its right.`),
      tx(`<b>La caja va de Q1 (${f(b.q1)}) a Q3 (${f(b.q3)}).</b> Contiene la mitad central de los casos. Su ancho es el rango intercuartílico (RIC): ${f(b.iqr)} ${S.unit}.`, `<b>The box goes from Q1 (${f(b.q1)}) to Q3 (${f(b.q3)}).</b> It contains the middle half of the cases. Its width is the interquartile range (IQR): ${f(b.iqr)} ${S.unit}.`),
      tx(`<b>Los bigotes llegan hasta el último caso que no es extremo: ${f(b.lo)} y ${f(b.hi)}.</b> El límite es 1,5 veces el ancho de la caja, medido desde cada borde.`, `<b>The whiskers reach the last case that is not extreme: ${f(b.lo)} and ${f(b.hi)}.</b> The limit is 1.5 times the width of the box, measured from each edge.`),
      tx(`<b>Los puntos son valores atípicos: ${b.out.length} casos más allá del límite.</b> Son casos para mirar con atención, no errores que haya que borrar.`, `<b>The dots are outliers: ${b.out.length} cases beyond the limit.</b> They are cases to look at carefully, not errors to delete.`),
    ];
    const tips = {
      med: { tag: 'Boxplot', title: tx(`Mediana = ${f(b.med)}`, `Median = ${f(b.med)}`), body: tx('Percentil 50.', '50th percentile.') },
      box: { tag: 'Boxplot', title: tx(`Caja: ${f(b.q1)} a ${f(b.q3)}`, `Box: ${f(b.q1)} to ${f(b.q3)}`), body: tx(`${Stats.pctFmt(inBox / sv.length, 0)} de los casos están aquí.`, `${Stats.pctFmt(inBox / sv.length, 0)} of the cases are here.`) },
      lo: { tag: 'Boxplot', title: tx(`Bigote inferior: hasta ${f(b.lo)}`, `Lower whisker: down to ${f(b.lo)}`), body: tx('Cerca del 25% más bajo de los casos.', 'About the lowest 25% of the cases.') },
      hi: { tag: 'Boxplot', title: tx(`Bigote superior: hasta ${f(b.hi)}`, `Upper whisker: up to ${f(b.hi)}`), body: tx(`Límite: Q3 + 1,5 × RIC = ${f(b.fHi)}. El bigote se detiene en el último caso antes de ese valor.`, `Limit: Q3 + 1.5 × IQR = ${f(b.fHi)}. The whisker stops at the last case before that value.`) },
      out: (v) => ({ tag: tx('Valor atípico', 'Outlier'), title: `${f(v)} ${S.unit}`, body: tx(`Supera el límite de ${f(b.fHi)}.`, `It is beyond the limit of ${f(b.fHi)}.`) }),
    };
    const host = h('div'), say = h('p', { class: 'readout big' });
    const draw = (k) => {
      host.innerHTML = '';
      const a = chart({ h: 170, m: { ...m, t: 10, b: 8 }, x: [0, hi], y: [0, mx * 1.05], xFmt: () => '', yTicks: [] });
      const col = [(x) => ((x.x0 + x.x1) / 2 <= b.med ? 'seg1' : 'seg0'), (x) => ((x.x0 + x.x1) / 2 >= b.q1 && (x.x0 + x.x1) / 2 <= b.q3 ? 'seg1' : 'seg0'), (x) => (x.x0 <= b.hi ? 'seg1' : 'seg0'), (x) => ((x.x0 + x.x1) / 2 > b.fHi ? 'seg2' : 'seg0')][k];
      drawHist(a, bins, { cls: col });
      const c = chart({ h: 130, m: { ...m, t: 6, b: 44 }, x: [0, hi], y: [0, 1], yTicks: [], xLabel: `${S.name} (${S.unit})` });
      drawBox(c, b, 42, 44, { parts: { med: k >= 0, box: k >= 1, whisk: k >= 2, out: k >= 3 }, tips });
      host.append(a.svg, c.svg);
      say.innerHTML = TXT[k];
    };
    draw(0);
    return dcard(1, tx('El boxplot, pieza por pieza', 'The boxplot, piece by piece'),
      lead(tx('Un boxplot (diagrama de caja) resume toda la distribución en un dibujo pequeño. Avanza por las cuatro piezas y mira qué parte del histograma representa cada una.', 'A boxplot summarizes the whole distribution in a small drawing. Go through the four pieces and see which part of the histogram each one represents.')),
      seg([[0, tx('1. Mediana', '1. Median')], [1, tx('2. Caja', '2. Box')], [2, tx('3. Bigotes', '3. Whiskers')], [3, tx('4. Atípicos', '4. Outliers')]], 0, draw),
      host, say,
      callout('note', tx('<b>Para leer cualquier boxplot:</b> busca la mediana (el centro), mira el ancho de la caja (la dispersión), compara el largo de los bigotes (la simetría) y revisa los puntos (los casos extremos).', '<b>To read any boxplot:</b> find the median (center), look at the width of the box (spread), compare the length of the whiskers (symmetry) and check the dots (extreme cases).')));
  }

  // ---------- 7. Forma ----------
  function shapeCard(T) {
    const INFO = {
      der: [tx('Asimétrica a la derecha', 'Right-skewed'), tx(`<b>Asimetría a la derecha (positiva).</b> La mayoría tiene valores bajos y unos pocos, muy altos. Esos pocos tiran de la <b>media hacia la derecha</b> de la mediana. Es lo común en dinero y tiempo: ${T.skew.short}, patrimonio, tiempos de espera.`, `<b>Right (positive) skew.</b> Most cases have low values and a few have very high ones. Those few pull the <b>mean to the right</b> of the median. It is common with money and time: ${T.skew.short}, wealth, waiting times.`)],
      sim: [tx('Simétrica', 'Symmetric'), tx(`<b>Simétrica.</b> Los dos lados se parecen, así que la media y la mediana casi coinciden. Se ve en muchas escalas y puntajes, como ${T.y.short}.`, `<b>Symmetric.</b> Both sides look alike, so the mean and the median nearly coincide. It is seen in many scales and scores, such as ${T.y.short}.`)],
      izq: [tx('Asimétrica a la izquierda', 'Left-skewed'), tx('<b>Asimetría a la izquierda (negativa).</b> La mayoría tiene valores altos y unos pocos, muy bajos. La <b>media queda a la izquierda</b> de la mediana. Pasa cuando hay un techo: las notas de una prueba muy fácil o la edad de muerte en países con alta esperanza de vida.', '<b>Left (negative) skew.</b> Most cases have high values and a few have very low ones. The <b>mean falls to the left</b> of the median. It happens when there is a ceiling: grades on a very easy test, or age at death in countries with high life expectancy.')],
      bim: [tx('Dos cerros', 'Two humps'), tx('<b>Bimodal.</b> Hay dos concentraciones, y la media cae justo donde casi no hay nadie. Suele indicar que se mezclaron <b>dos grupos distintos</b>: conviene separarlos. Ejemplo: la hora de llegada a un restaurante que sirve almuerzo y cena.', '<b>Bimodal.</b> There are two concentrations, and the mean falls right where there is almost no one. It usually means <b>two different groups</b> were mixed: they should be separated. Example: arrival times at a restaurant that serves lunch and dinner.')],
    };
    const host = h('div'), say = h('p', { class: 'readout big' });
    const draw = (k) => {
      const v = shapeData(k), c = miniHist(v, 230), b = Stats.boxStats(v);
      const mv = Stats.mean(v), up = mv >= b.med; vline(c, b.med, 'med-line', tx('mediana', 'median'), null, 0, up ? 'izq' : 'der'); vline(c, mv, 'mean-line', tx('media', 'mean'), null, 0, up ? 'der' : 'izq');
      const d = chart({ w: 480, h: 60, m: { t: 4, r: 12, b: 4, l: 12 }, x: [0, 100], y: [0, 1], xTicks: [], yTicks: [] });
      drawBox(d, b, 30, 32);
      host.innerHTML = ''; host.append(c.svg, d.svg); say.innerHTML = INFO[k][1];
    };
    draw('der');
    return dcard(1, tx('La forma: simétrica o asimétrica', 'Shape: symmetric or skewed'),
      lead(tx('La forma dice qué resumen conviene usar. Compara las cuatro y fíjate dónde queda la media respecto de la mediana.', 'The shape tells you which summary to use. Compare the four and note where the mean falls relative to the median.')),
      seg(Object.entries(INFO).map(([k, v]) => [k, v[0]]), 'der', draw), host, say,
      callout('tip', tx('<b>Para no confundirse:</b> el nombre lo da la <b>cola</b>, no el cerro. "Asimétrica a la derecha" significa que la cola larga apunta a la derecha.', '<b>To avoid confusion:</b> the name comes from the <b>tail</b>, not the hump. "Right-skewed" means that the long tail points to the right.')));
  }

  // ---------- 8. Paso a paso ----------
  const SLEEP = [7, 4, 9, 6, 10, 7, 5, 8], SORTED = [...SLEEP].sort((a, b) => a - b);
  App.SLEEP = SLEEP;
  function stepsCard(T) {
    const chips = (arr, mark = () => '') => `<span class="num-row">${arr.map((v, i) => `<span class="num ${mark(v, i)}">${v}</span>`).join('')}</span>`;
    const intro = tx(`Preguntamos a 8 ${T.pop.units} cuántas horas durmieron anoche. Respondieron: ${chips(SLEEP)}`, `We asked 8 ${T.pop.units} how many hours they slept last night. They answered: ${chips(SLEEP)}`);
    const bx = () => {
      const c = chart({ w: 480, h: 120, m: { t: 6, r: 16, b: 44, l: 16 }, x: [0, 14], y: [0, 1], yTicks: [], xTicks: [0, 2, 4, 6, 8, 10, 12, 14], xLabel: tx('horas de sueño', 'hours of sleep') });
      drawBox(c, { q1: 5.5, med: 7, q3: 8.5, lo: 4, hi: 10, out: [] }, 36, 40);
      return h('div', null, h('p', { html: tx('Caja de <b>5,5</b> a <b>8,5</b>, línea en <b>7</b> y bigotes hasta <b>4</b> y <b>10</b>. Nadie es atípico.', 'Box from <b>5.5</b> to <b>8.5</b>, line at <b>7</b> and whiskers to <b>4</b> and <b>10</b>. No one is an outlier.') }), c.svg);
    };
    return steps({
      lead: tx('Los mismos cálculos que hace el software, con números que se pueden seguir a mano. Intenta cada paso antes de ver el resultado.', 'The same calculations the software does, with numbers you can follow by hand. Try each step before looking at the result.'),
      tabs: [
        { label: tx('Centro', 'Center'), intro, steps: [
          { t: tx('Suma todas las respuestas.', 'Add up all the answers.'), r: '7 + 4 + 9 + 6 + 10 + 7 + 5 + 8 = <b>56</b>' },
          { t: tx('Divide por el número de casos: esa es la <b>media</b>.', 'Divide by the number of cases: that is the <b>mean</b>.'), r: tx('56 / 8 = <b>7 horas</b>', '56 / 8 = <b>7 hours</b>') },
          { t: tx('Ordena los valores de menor a mayor.', 'Sort the values from lowest to highest.'), r: chips(SORTED) },
          { t: tx('Busca el del medio: esa es la <b>mediana</b>. Como hay 8 casos, hay dos al centro.', 'Find the middle one: that is the <b>median</b>. With 8 cases, there are two in the center.'), r: chips(SORTED, (v, i) => (i === 3 || i === 4 ? 'on' : '')) + tx(' Se promedian: (7 + 7) / 2 = <b>7 horas</b>', ' Average them: (7 + 7) / 2 = <b>7 hours</b>') },
          { t: tx('¿Qué valor se repite más? Esa es la <b>moda</b>.', 'Which value appears most often? That is the <b>mode</b>.'), r: tx('El <b>7</b> aparece dos veces. Aquí las tres medidas coinciden, porque los datos son simétricos.', '<b>7</b> appears twice. Here all three measures coincide, because the data are symmetric.') },
        ] },
        { label: tx('Desviación estándar', 'Standard deviation'), intro, steps: [
          { t: tx('Calcula cuánto se aleja cada caso de la media (7).', 'Calculate how far each case is from the mean (7).'), r: chips(SORTED.map((v) => (v - 7 > 0 ? '+' : v - 7 < 0 ? '−' : '') + Math.abs(v - 7))) },
          { t: tx('Suma esas distancias. ¿Qué pasa?', 'Add up those distances. What happens?'), r: tx('Dan <b>0</b>: las positivas y las negativas se anulan. Siempre pasa, y por eso no sirven así.', 'They add up to <b>0</b>: the positive and negative ones cancel out. It always happens, so they are not useful as they are.') },
          { t: tx('Eleva cada distancia al cuadrado, para que ninguna sea negativa, y suma.', 'Square each distance, so that none is negative, and add them up.'), r: '9 + 4 + 1 + 0 + 0 + 1 + 4 + 9 = <b>28</b>' },
          { t: tx('Divide por el número de casos menos 1: esa es la <b>varianza</b>.', 'Divide by the number of cases minus 1: that is the <b>variance</b>.'), r: '28 / (8 − 1) = <b>4</b>' },
          { t: tx('Saca la raíz cuadrada, para volver a la unidad original: horas.', 'Take the square root, to return to the original unit: hours.'), r: tx('√4 = <b>2 horas</b>. Típicamente, estas personas durmieron unas 2 horas más o menos que la media.', '√4 = <b>2 hours</b>. These people typically slept about 2 hours more or less than the mean.') },
        ] },
        { label: tx('Cuartiles y boxplot', 'Quartiles and boxplot'), intro, steps: [
          { t: tx('Ordena los valores y sepáralos en dos mitades.', 'Sort the values and split them into two halves.'), r: chips(SORTED.slice(0, 4), () => 'on') + ' | ' + chips(SORTED.slice(4)) },
          { t: tx('Q1 es la mediana de la mitad baja; Q3, la de la mitad alta.', 'Q1 is the median of the lower half; Q3, of the upper half.'), r: tx('Q1 = (5 + 6) / 2 = <b>5,5</b> · Q3 = (8 + 9) / 2 = <b>8,5</b>', 'Q1 = (5 + 6) / 2 = <b>5.5</b> · Q3 = (8 + 9) / 2 = <b>8.5</b>') },
          { t: tx('Resta para obtener el rango intercuartílico (RIC).', 'Subtract to get the interquartile range (IQR).'), r: tx('8,5 − 5,5 = <b>3 horas</b>', '8.5 − 5.5 = <b>3 hours</b>') },
          { t: tx('Calcula los límites: 1,5 × RIC hacia cada lado de la caja.', 'Calculate the limits: 1.5 × IQR on each side of the box.'), r: tx('1,5 × 3 = 4,5. Límites: 5,5 − 4,5 = <b>1</b> y 8,5 + 4,5 = <b>13</b>', '1.5 × 3 = 4.5. Limits: 5.5 − 4.5 = <b>1</b> and 8.5 + 4.5 = <b>13</b>') },
          { t: tx('Dibuja la caja, la mediana y los bigotes. ¿Hay valores fuera de los límites?', 'Draw the box, the median and the whiskers. Are there values outside the limits?'), r: bx() },
        ] },
      ],
    });
  }

  // ---------- 9. Practica ----------
  function practiceCard(T) {
    const Y = T.y, f = (v) => F(v, Y.dec), v75 = Y.mean + 0.7 * Y.sd, S = T.skew;
    const boxVis = () => { const c = chart({ w: 480, h: 120, m: { t: 6, r: 16, b: 44, l: 16 }, x: [0, 100], y: [0, 1], yTicks: [], xLabel: tx('puntos', 'points') }); drawBox(c, { q1: 40, med: 45, q3: 70, lo: 20, hi: 95, out: [] }, 36, 40); return c.svg; };
    return practice([
      { type: 'opt', title: tx('Reconocer la forma', 'Recognize the shape'), visual: miniHist(shapeData('izq'), 160).svg,
        question: tx('Mira este histograma. ¿Qué afirmación es correcta?', 'Look at this histogram. Which statement is correct?'),
        options: shuffle([
          { text: tx('Es asimétrico a la izquierda y la media es menor que la mediana.', 'It is left-skewed and the mean is lower than the median.'), correct: true, why: tx('La cola larga apunta a la izquierda, y esos valores bajos arrastran la media hacia ese lado.', 'The long tail points left, and those low values drag the mean to that side.') },
          { text: tx('Es asimétrico a la derecha, porque el cerro está a la derecha.', 'It is right-skewed, because the hump is on the right.'), why: tx('Es la confusión más común. El nombre lo da la cola, no el cerro.', 'This is the most common confusion. The name comes from the tail, not the hump.') },
          { text: tx('Es simétrico y la media es igual a la mediana.', 'It is symmetric and the mean equals the median.'), why: tx('Un lado cae de golpe y el otro se estira: no son un espejo.', 'One side drops sharply and the other stretches out: they do not mirror each other.') },
        ], 21) },
      { type: 'num', title: tx('Calcular la mediana', 'Calculate the median'), question: tx('Cinco personas tardan <b>12, 30, 15, 90 y 18</b> minutos en llegar. ¿Cuál es la mediana?', 'Five people take <b>12, 30, 15, 90 and 18</b> minutes to arrive. What is the median?'),
        answer: 18, unit: tx('minutos', 'minutes'), hint: tx('Ordena los cinco valores y toma el tercero.', 'Sort the five values and take the third one.'),
        why: tx('Ordenados: 12, 15, <b>18</b>, 30, 90. El del medio es 18. La media sería 33, más alta que cuatro de los cinco casos.', 'Sorted: 12, 15, <b>18</b>, 30, 90. The middle one is 18. The mean would be 33, higher than four of the five cases.'),
        wrong: [[15, tx('15 está al medio de la lista <i>desordenada</i>. Primero hay que ordenar.', '15 is in the middle of the <i>unsorted</i> list. You need to sort first.')], [33, tx('33 es la media. La mediana es el valor central, una vez ordenados.', '33 is the mean. The median is the middle value, once sorted.')]] },
      { type: 'opt', title: tx('Interpretar un percentil', 'Interpret a percentile'), question: tx(`En ${Y.short}, un caso con ${f(v75)} ${Y.unit} está en el percentil 76. ¿Qué significa?`, `For ${Y.short}, a case with ${f(v75)} ${Y.unit} is at the 76th percentile. What does it mean?`),
        options: shuffle([
          { text: tx(`El 76% de los casos tiene ${f(v75)} ${Y.unit} o menos.`, `76% of the cases have ${f(v75)} ${Y.unit} or less.`), correct: true, why: tx('El percentil indica qué parte de la fila queda detrás.', 'A percentile tells you how much of the line is behind.') },
          { text: tx('Ese caso alcanzó el 76% del máximo posible.', 'That case reached 76% of the possible maximum.'), why: tx('Eso sería un porcentaje de logro. El percentil compara con los demás casos, no con un máximo.', 'That would be a percent score. A percentile compares with the other cases, not with a maximum.') },
          { text: tx('El 76% de los casos tiene un valor mayor.', '76% of the cases have a higher value.'), why: tx('Es al revés: sólo el 24% tiene un valor mayor.', 'It is the other way round: only 24% have a higher value.') },
        ], 5) },
      { type: 'opt', title: tx('Leer un boxplot', 'Read a boxplot'), visual: boxVis(), question: tx('¿Qué se puede concluir de este boxplot?', 'What can be concluded from this boxplot?'),
        options: shuffle([
          { text: tx('La mitad central de los casos está entre 40 y 70 puntos.', 'The middle half of the cases is between 40 and 70 points.'), correct: true, why: tx('La caja va de Q1 = 40 a Q3 = 70. Además, la mediana (45) está cerca del borde izquierdo, lo que sugiere una cola hacia la derecha.', 'The box goes from Q1 = 40 to Q3 = 70. Also, the median (45) is close to the left edge, which suggests a tail to the right.') },
          { text: tx('La media es 45 puntos.', 'The mean is 45 points.'), why: tx('La línea de la caja es la mediana. Un boxplot común no muestra la media.', 'The line in the box is the median. A standard boxplot does not show the mean.') },
          { text: tx('Hay más casos entre 45 y 70 que entre 40 y 45, porque ese tramo es más ancho.', 'There are more cases between 45 and 70 than between 40 and 45, because that section is wider.'), why: tx('Cada sección de la caja tiene la misma cantidad de casos: 25%. Que sea más ancha significa que están más separados.', 'Each section of the box has the same share of cases: 25%. Being wider means they are more spread out.') },
        ], 9) },
      { type: 'opt', title: tx('Detectar el error', 'Spot the error'), question: tx(`Un informe sobre ${S.name} dice: "Los datos tienen una cola larga hacia la derecha. El caso típico se resume con la media." ¿Cuál es el problema?`, `A report on ${S.name} says: "The data have a long tail to the right. The typical case is summarized by the mean." What is the problem?`),
        options: shuffle([
          { text: tx('Con una cola larga a la derecha, la media queda por encima del caso típico. Debería reportar la mediana, o ambas.', 'With a long right tail, the mean lies above the typical case. It should report the median, or both.'), correct: true, why: tx('Los pocos valores muy altos suben la media, pero no representan a la mayoría.', 'The few very high values raise the mean, but they do not represent the majority.') },
          { text: tx('La media no se puede calcular si hay asimetría.', 'The mean cannot be calculated if there is skewness.'), why: tx('Sí se puede, y es útil (por ejemplo, para calcular totales). El problema es usarla como caso típico.', 'It can, and it is useful (for example, to calculate totals). The problem is using it as the typical case.') },
          { text: tx('Debería eliminar los casos de la cola antes de calcular.', 'It should remove the cases in the tail before calculating.'), why: tx('Son casos reales. Borrarlos cambiaría la conclusión y habría que justificarlo.', 'They are real cases. Deleting them would change the conclusion and would need to be justified.') },
        ], 3) },
    ]);
  }

  register({
    id: 'distribuciones', num: 1, group: 'learn', title: tx('Describir una variable', 'Describing a variable'),
    subtitle: () => tx('Cómo resumir muchos datos en pocos números sin engañarse: <b>centro, dispersión, posición y forma</b>.', 'How to summarize a lot of data in a few numbers without fooling yourself: <b>center, spread, position and shape</b>.'),
    hook: hookCard,
    render(el, T) {
      const yv = Themes.generate(T, 600).map((r) => r.y), sv = Themes.skewed(T, 300);
      el.append(histCard(T, yv, sv), centerCard(T, sv), spreadCard(T), percCard(T, yv), boxCard(T, sv), shapeCard(T), stepsCard(T),
        fichas(Fichas.distribuciones(T, { sv })), practiceCard(T));
    },
  });
})();
