/* =========================================================
   1.1 Datos y variables (estructura común; fichas en js/fichas/datos.js)
   ========================================================= */
(function () {
  'use strict';
  const { h, s, chart, dcard, lead, shuffle, register, callout, button, seg, table, hook, steps, fichas, practice, drawHist, drawBox } = App;
  const F = Stats.fmt, pc = (v, d = 0) => F(v * 100, d) + '%';

  // Respuestas simuladas a una pregunta ordinal (200 personas, 20 sin respuesta)
  const SAT = () => [[tx('Muy insatisfecha', 'Very dissatisfied'), 9], [tx('Insatisfecha', 'Dissatisfied'), 27], [tx('Ni una ni otra', 'Neither'), 36], [tx('Satisfecha', 'Satisfied'), 81], [tx('Muy satisfecha', 'Very satisfied'), 27]];

  // ---------- Para qué sirve ----------
  function hookCard(T) {
    const X = Themes.ratioX(T);
    const list = [
      [X.name, `${F(X.mean, X.dec)}, ${F(X.mean + X.sd, X.dec)}, ${F(Math.max(0, X.mean - X.sd * 0.7), X.dec)}…`, 'si', tx('Es una cantidad: sumar y dividir tiene sentido.', 'It is a quantity: adding and dividing makes sense.')],
      [T.nominal.name, T.nominal.levels.join(', ') + '…', 'no', tx('Son categorías sin orden. Podemos contarlas, pero no promediarlas.', 'These are categories with no order. We can count them, but not average them.')],
      [tx('región donde vive, anotada con su número', 'region of residence, recorded by its number'), '5, 13, 8…', 'no', tx('Hay números, pero sólo son nombres. El promedio entre la región 5 y la 13 no es la región 9.', 'There are numbers, but they are only names. The average of region 5 and region 13 is not region 9.')],
      [tx('acuerdo con una medida, de 1 a 5', 'agreement with a measure, from 1 to 5'), '4, 2, 5…', 'dep', tx('Depende. Hay orden, pero no sabemos si de 1 a 2 hay la misma distancia que de 4 a 5. Muchos estudios lo promedian: es una decisión que hay que justificar.', 'It depends. There is an order, but we do not know whether the distance from 1 to 2 is the same as from 4 to 5. Many studies average it: it is a decision that must be justified.')],
    ];
    let n = 0; const end = h('p', { class: 'hook-a', style: 'display:none', html: tx('La clave no es si la respuesta es un número, sino <b>qué significa ese número</b>. De eso depende qué cálculos y qué gráficos puedes usar.', 'What matters is not whether the answer is a number, but <b>what that number means</b>. That determines which calculations and charts you can use.') });
    const rows = list.map(([name, ex, ok, why]) => {
      const fb = h('p', { class: 'q-fb' }), bs = [['si', tx('Sí', 'Yes')], ['no', 'No'], ['dep', tx('Depende', 'It depends')]].map(([k, l]) => h('button', { type: 'button', onclick: () => {
        if (!fb.textContent) { n++; if (n === list.length) end.style.display = ''; }
        bs.forEach((b) => { b.className = b === btn(k) ? 'on ' + (k === ok ? 'ok' : 'no') : ''; });
        fb.innerHTML = (k === ok ? tx('<b>Así es.</b> ', '<b>That is right.</b> ') : tx('<b>Míralo de nuevo.</b> ', '<b>Look again.</b> ')) + why;
      } }, l));
      const btn = (k) => bs[['si', 'no', 'dep'].indexOf(k)];
      return h('div', { class: 'q-row' }, h('div', { class: 'q-name' }, h('strong', null, name), h('small', null, ex)), h('div', { class: 'q-btns' }, bs), fb);
    });
    return hook({
      question: tx('¿Con cuáles de estas respuestas tiene sentido sacar un promedio?', 'For which of these answers does it make sense to calculate an average?'),
      lead: tx(`Una encuesta a ${T.pop.who} hizo estas cuatro preguntas. Decide una por una.`, `A survey of ${T.pop.who} asked these four questions. Decide one by one.`),
      visual: h('div', null, h('div', { class: 'q-list' }, rows), end),
      others: [tx('¿Qué gráfico corresponde a mis datos?', 'Which chart suits my data?'), tx('¿Qué técnica puedo usar con esta variable?', 'Which technique can I use with this variable?'), tx('¿Cómo leo una tabla de frecuencias?', 'How do I read a frequency table?')],
    });
  }

  // ---------- Matriz de datos ----------
  function matrixCard(T) {
    const X = Themes.ratioX(T), rows = Themes.generate(T, 6, 77), cols = ['id', T.y.v, T.cat1.v, T.cat2.v, X.v];
    const body = rows.map((r, i) => [String(i + 1), F(r.y, T.y.dec), T.cat1.levels[r.c1], r.c2 ? T.cat2.yes : T.cat2.no, F(r.x[X.i], X.dec)]);
    const cells = [], tb = h('div', { class: 'table-wrap' }, h('table', { class: 'mini-table dm' }, h('thead', null, h('tr', null, cols.map((c, j) => { const el = h('th', { scope: 'col' }, h('code', null, c)); cells.push([el, -1, j]); return el; }))),
      h('tbody', null, body.map((r, i) => h('tr', null, r.map((v, j) => { const el = h('td', null, v); cells.push([el, i, j]); return el; }))))));
    const say = h('p', { class: 'readout big' });
    const pick = (k) => {
      cells.forEach(([el, i, j]) => el.classList.toggle('hot', k === 'fila' ? i === 2 : k === 'col' ? j === 1 : i === 2 && j === 1));
      say.innerHTML = { fila: tx(`<b>Una fila es un caso</b>: aquí, ${T.pop.unit === 'persona' ? 'una persona' : 'un caso (' + T.pop.unit + ')'}. Todo lo que está en la fila 3 corresponde al mismo caso. Lo que representa cada fila se llama <b>unidad de análisis</b>.`, `<b>A row is a case</b>: here, one ${T.pop.unit}. Everything in row 3 belongs to the same case. What each row represents is called the <b>unit of analysis</b>.`),
        col: tx(`<b>Una columna es una variable</b>: algo que cambia de un caso a otro. <code>${T.y.v}</code> es ${T.y.name}. La primera columna, <code>id</code>, sólo identifica cada caso: no se analiza.`, `<b>A column is a variable</b>: something that changes from case to case. <code>${T.y.v}</code> is ${T.y.name}. The first column, <code>id</code>, only identifies each case: it is not analyzed.`),
        cel: tx(`<b>Una celda es un valor</b>: el caso 3 tiene ${body[2][1]} en <code>${T.y.v}</code>. Si la celda estuviera vacía, sería un <b>dato perdido</b>.`, `<b>A cell is a value</b>: case 3 has ${body[2][1]} on <code>${T.y.v}</code>. If the cell were empty, it would be <b>missing data</b>.`) }[k];
    };
    pick('fila');
    return dcard(1, tx('Cómo se ve una base de datos', 'What a dataset looks like'),
      lead(tx('Casi todas las bases de datos tienen la misma forma: una tabla. Elige qué parte mirar.', 'Almost every dataset has the same shape: a table. Choose which part to look at.')),
      seg([['fila', tx('Una fila', 'A row')], ['col', tx('Una columna', 'A column')], ['cel', tx('Una celda', 'A cell')]], 'fila', pick), tb, say,
      callout('tip', tx(`<b>Primera pregunta ante una base de datos:</b> ¿qué es cada fila? Podría ser una persona, pero también un hogar, un año o ${T.cluster.f ? 'una' : 'un'} ${T.cluster.n}. Las conclusiones se refieren a esa unidad.`, `<b>First question about any dataset:</b> what is each row? It could be a person, but also a household, a year or a ${T.cluster.n}. Conclusions refer to that unit.`)));
  }

  // ---------- Niveles de medición ----------
  function levelsCard(T) {
    const X = Themes.ratioX(T), y = '✓', n = '—';
    const L = [
      ['nom', tx('Nominal', 'Nominal'), [y, n, n, n], tx('Moda', 'Mode'), tx(`<b>Nominal: sólo nombres.</b> Las categorías son distintas, pero ninguna es "más" que otra. Ejemplo: ${T.nominal.name} (${T.nominal.levels.join(', ')}). Con ella puedes contar casos y calcular porcentajes.`, `<b>Nominal: names only.</b> The categories are different, but none is "more" than another. Example: ${T.nominal.name} (${T.nominal.levels.join(', ')}). You can count cases and calculate percentages.`)],
      ['ord', tx('Ordinal', 'Ordinal'), [y, y, n, n], tx('Mediana', 'Median'), tx('<b>Ordinal: nombres con orden.</b> Sabemos quién tiene más, pero no cuánto más. Ejemplo: nunca, a veces, siempre. La distancia entre "nunca" y "a veces" no tiene por qué ser igual a la que hay entre "a veces" y "siempre".', '<b>Ordinal: names with an order.</b> We know who has more, but not how much more. Example: never, sometimes, always. The distance between "never" and "sometimes" need not equal the one between "sometimes" and "always".')],
      ['int', tx('Intervalo', 'Interval'), [y, y, y, n], tx('Media', 'Mean'), tx('<b>Intervalo: distancias iguales, pero un cero convenido.</b> Entre 10 y 20 °C hay lo mismo que entre 20 y 30 °C, pero 0 °C no es "sin temperatura", y 20 °C no es el doble de calor que 10 °C. Los años de calendario y muchos puntajes de pruebas se tratan así.', '<b>Interval: equal distances, but a conventional zero.</b> The gap from 10 to 20 °C equals that from 20 to 30 °C, but 0 °C is not "no temperature", and 20 °C is not twice as hot as 10 °C. Calendar years and many test scores are treated this way.')],
      ['raz', tx('Razón', 'Ratio'), [y, y, y, y], tx('Media', 'Mean'), tx(`<b>Razón: el cero significa "nada".</b> Por eso se puede decir "el doble" o "la mitad". Ejemplo: ${X.name}. También el ingreso, el número de hijos o los minutos de espera.`, `<b>Ratio: zero means "nothing".</b> That is why you can say "twice" or "half". Example: ${X.name}. Also income, number of children or minutes of waiting.`)],
    ];
    const say = h('p', { class: 'readout big' }), host = h('div');
    const pick = (k) => { host.innerHTML = ''; const t = table([tx('Nivel', 'Level'), tx('¿Son distintos?', 'Different?'), tx('¿Cuál es mayor?', 'Which is greater?'), tx('¿Cuánto más?', 'How much more?'), tx('¿Cuántas veces más?', 'How many times more?'), tx('Centro habitual', 'Usual center')], L.map((l) => [l[1], ...l[2], l[3]]));
      t.querySelectorAll('tbody tr')[L.findIndex((l) => l[0] === k)].classList.add('hot'); host.appendChild(t); say.innerHTML = L.find((l) => l[0] === k)[4]; };
    pick('nom');
    return dcard(1, tx('Los cuatro niveles de medición', 'The four levels of measurement'),
      lead(tx('El nivel de medición dice qué se puede afirmar al comparar dos valores. Cada nivel permite todo lo del anterior, y algo más.', 'The level of measurement tells you what can be claimed when comparing two values. Each level allows everything the previous one does, and something more.')),
      seg(L.map((l) => [l[0], l[1]]), 'nom', pick), host, say,
      h('p', { html: tx('Las variables de intervalo y razón suelen agruparse como <b>numéricas</b>; las nominales y ordinales, como <b>categóricas</b>. Para elegir una técnica, esa distinción casi siempre basta.', 'Interval and ratio variables are usually grouped as <b>numeric</b>; nominal and ordinal ones, as <b>categorical</b>. For choosing a technique, that distinction is almost always enough.') }),
      table([tx('Las numéricas pueden ser', 'Numeric variables can be'), tx('Qué son', 'What they are'), tx('Ejemplos', 'Examples')], [
        [tx('Discretas', 'Discrete'), tx('Se cuentan: no hay valores intermedios', 'Counted: there are no values in between'), tx('Número de hijos, visitas al médico', 'Number of children, doctor visits')],
        [tx('Continuas', 'Continuous'), tx('Se miden: siempre cabe un valor entre dos', 'Measured: there is always a value between two others'), tx('Estatura, tiempo, distancia', 'Height, time, distance')]]));
  }

  // ---------- Tabla de frecuencias ----------
  function freqCard(T) {
    const D = SAT(), miss = 20, N = 200, val = N - miss; let acc = 0; const R = D.map(([l, n]) => { acc += n; return { l, n, p: n / N, v: n / val, c: acc / val }; });
    const host = h('div'), out = h('div'), say = h('p', { class: 'readout big' });
    const SAY = { n: tx(`<b>Frecuencia absoluta: cuántos.</b> ${R[3].n} de las ${N} personas dijeron "${R[3].l}". Sirve para saber cuántos casos hay detrás, pero no para comparar con otra encuesta de distinto tamaño.`, `<b>Absolute frequency: how many.</b> ${R[3].n} of the ${N} people said "${R[3].l}". It tells you how many cases are behind a figure, but does not let you compare with a survey of a different size.`),
      p: tx(`<b>Porcentaje del total.</b> ${R[3].n} / ${N} = ${pc(R[3].p, 1)}. Incluye en la división a las ${miss} personas que no respondieron.`, `<b>Percentage of the total.</b> ${R[3].n} / ${N} = ${pc(R[3].p, 1)}. The division includes the ${miss} people who did not answer.`),
      v: tx(`<b>Porcentaje válido.</b> ${R[3].n} / ${val} = ${pc(R[3].v, 1)}. Sólo cuenta a quienes respondieron. Es el que suele informarse, indicando cuántos no contestaron.`, `<b>Valid percentage.</b> ${R[3].n} / ${val} = ${pc(R[3].v, 1)}. It only counts those who answered. It is the one usually reported, stating how many did not answer.`),
      c: tx(`<b>Porcentaje acumulado.</b> Suma el de cada fila y las anteriores: el ${pc(R[2].c)} respondió "${R[2].l}" o algo menos favorable. Sólo tiene sentido si las categorías tienen orden.`, `<b>Cumulative percentage.</b> It adds each row to the previous ones: ${pc(R[2].c)} answered "${R[2].l}" or something less favorable. It only makes sense if the categories are ordered.`) };
    const pick = (k) => {
      const pcK = k !== 'n', mx = k === 'c' ? 1 : Math.max(...R.map((r) => r[k])) * 1.18, c = chart({ x: [0, 5], y: [0, mx], h: 230, m: { t: 12, r: 12, b: 36, l: 50 }, xTicks: [], yFmt: (v) => (pcK ? pc(v) : F(v, 0)) });
      R.forEach((r, i) => c.plot.append(s('rect', { class: 'bar seg1', x: c.X(i) + 12, width: c.X(1) - c.X(0) - 24, y: c.Y(r[k]), height: c.Y(0) - c.Y(r[k]) }), s('text', { class: 'mo-t', x: c.X(i + 0.5), y: Math.max(12, c.Y(r[k]) - 6), 'text-anchor': 'middle' }, pcK ? pc(r[k]) : r[k]), s('text', { class: 'bar-label', x: c.X(i + 0.5), y: c.H - 14, 'text-anchor': 'middle' }, r.l)));
      host.innerHTML = ''; host.appendChild(c.svg); say.innerHTML = SAY[k]; out.innerHTML = '';
      const t = table([tx('Respuesta', 'Answer'), 'n', '%', tx('% válido', 'Valid %'), tx('% acumulado', 'Cumulative %')], [...R.map((r) => [r.l, r.n, pc(r.p, 1), pc(r.v, 1), pc(r.c, 1)].map(String)), [tx('No responde', 'No answer'), String(miss), pc(miss / N, 1), '', ''], ['Total', String(N), pc(1, 1), pc(1, 1), '']]);
      const j = ['n', 'p', 'v', 'c'].indexOf(k) + 1; t.querySelectorAll('tr').forEach((tr) => tr.children[j].classList.add('hot')); out.appendChild(t);
    };
    pick('n');
    return dcard(1, tx('La tabla de frecuencias', 'The frequency table'),
      lead(tx(`Es el resumen básico de una variable categórica: cuántos casos hay en cada respuesta. Preguntamos a ${N} personas qué tan satisfechas están con su vida.`, `It is the basic summary of a categorical variable: how many cases there are for each answer. We asked ${N} people how satisfied they are with their life.`)),
      seg([['n', 'n'], ['p', '%'], ['v', tx('% válido', 'Valid %')], ['c', tx('% acumulado', 'Cumulative %')]], 'n', pick), out, host, say);
  }

  // ---------- Qué gráfico ----------
  function chartCard(T) {
    const rows = Themes.generate(T, 400, 5), Y = T.y, X = Themes.ratioX(T), Lv = T.cat1.levels, ys = rows.map((r) => r.y), lo = Math.min(...ys), hi = Math.max(...ys), cn = Lv.map((_, i) => rows.filter((r) => r.c1 === i));
    const V = {
      cat: [tx('Una categórica', 'One categorical'), () => { const c = chart({ x: [0, 3], y: [0, Math.max(...cn.map((r) => r.length)) / 400 * 1.15], h: 250, xTicks: [], yFmt: (v) => pc(v), m: { t: 12, r: 12, b: 36, l: 50 } }); cn.forEach((r, i) => c.plot.append(s('rect', { class: 'bar seg1', x: c.X(i) + 30, width: c.X(1) - c.X(0) - 60, y: c.Y(r.length / 400), height: c.Y(0) - c.Y(r.length / 400) }), s('text', { class: 'bar-label', x: c.X(i + 0.5), y: c.H - 14, 'text-anchor': 'middle' }, Lv[i]))); return c.svg; },
        tx(`<b>Gráfico de barras.</b> Variable: ${T.cat1.name}. Una barra por categoría, separadas entre sí. Si no hay un orden natural, ordénalas de mayor a menor.`, `<b>Bar chart.</b> Variable: ${T.cat1.name}. One bar per category, with gaps between them. If there is no natural order, sort them from largest to smallest.`)],
      num: [tx('Una numérica', 'One numeric'), () => { const b = App.histogram(ys, lo, hi, 26), c = chart({ x: [lo, hi], y: [0, Math.max(...b.map((q) => q.n)) * 1.08], h: 250, xLabel: `${Y.name} (${Y.unit})` }); drawHist(c, b); return c.svg; },
        tx('<b>Histograma.</b> Las barras van juntas porque la escala es continua. Si interesa resumir o comparar, un <b>boxplot</b>. Se explican en <a href="#distribuciones">Describir una variable</a>.', '<b>Histogram.</b> The bars touch because the scale is continuous. To summarize or compare, a <b>boxplot</b>. They are explained in <a href="#distribuciones">Describing a variable</a>.')],
      cc: [tx('Dos categóricas', 'Two categorical'), () => { const c = chart({ x: [0, 1], y: [0, 3], h: 230, yTicks: [], xFmt: (v) => pc(v), xTicks: [0, 0.25, 0.5, 0.75, 1], m: { t: 12, r: 16, b: 34, l: 130 } }); cn.forEach((r, i) => { const p = Stats.mean(r.map((q) => q.c2)), yy = c.Y(3 - i) + 10, hh = c.Y(0) - c.Y(1) - 20; c.plot.append(s('rect', { class: 'bar yes', x: c.X(0), width: c.X(p) - c.X(0), y: yy, height: hh }), s('rect', { class: 'bar no', x: c.X(p), width: c.X(1) - c.X(p), y: yy, height: hh }), s('text', { class: 'bar-val', x: c.X(p) - 8, y: yy + hh / 2 + 4, 'text-anchor': 'end' }, pc(p)), s('text', { class: 'bar-label', x: 122, y: yy + hh / 2 + 4, 'text-anchor': 'end' }, Lv[i])); }); return c.svg; },
        tx(`<b>Barras apiladas al 100%.</b> En color, quienes cumplen "${T.cat2.event}" según ${T.cat1.name}. Cada barra suma 100%, así se comparan grupos de distinto tamaño. Continúa en <a href="#proporciones">Probabilidades y proporciones</a>.`, `<b>100% stacked bars.</b> In color, those who meet "${T.cat2.event}" by ${T.cat1.name}. Each bar adds up to 100%, so groups of different sizes can be compared. It continues in <a href="#proporciones">Probabilities and proportions</a>.`)],
      cx: [tx('Categórica y numérica', 'Categorical and numeric'), () => { const c = chart({ h: 250, m: { t: 10, r: 16, b: 44, l: 130 }, x: [lo, hi], y: [0, 3], yTicks: [], xLabel: `${Y.name} (${Y.unit})` }); cn.forEach((r, i) => { drawBox(c, Stats.boxStats(r.map((q) => q.y)), c.Y(2.5 - i), 34); c.plot.appendChild(s('text', { class: 'bar-label', x: 122, y: c.Y(2.5 - i) + 4, 'text-anchor': 'end' }, Lv[i])); }); return c.svg; },
        tx('<b>Boxplots lado a lado.</b> Uno por grupo, sobre el mismo eje. Muestran el centro y la dispersión, no sólo el promedio.', '<b>Side-by-side boxplots.</b> One per group, on the same axis. They show center and spread, not only the average.')],
      nn: [tx('Dos numéricas', 'Two numeric'), () => { const xs = rows.map((r) => r.x[X.i]), c = chart({ x: [Math.min(...xs), Math.max(...xs)], y: [lo, hi], h: 290, xLabel: `${X.name} (${X.unit})`, yLabel: Y.short, yFmt: (v) => F(v, Y.dec) }); rows.slice(0, 220).forEach((r) => c.plot.appendChild(s('circle', { class: 'dot g0', opacity: 0.6, cx: c.X(r.x[X.i]), cy: c.Y(r.y), r: 3.6 }))); return c.svg; },
        tx('<b>Gráfico de dispersión.</b> Cada punto es un caso. Permite ver si ambas variables cambian juntas. Es la base de la <a href="#correlacion">correlación</a> y la <a href="#regsimple">regresión</a>.', '<b>Scatter plot.</b> Each dot is a case. It shows whether both variables change together. It is the basis of <a href="#correlacion">correlation</a> and <a href="#regsimple">regression</a>.')],
    };
    const host = h('div'), say = h('p', { class: 'readout big' }), pick = (k) => { host.innerHTML = ''; host.appendChild(V[k][1]()); say.innerHTML = V[k][2]; };
    pick('cat');
    return dcard(1, tx('Qué gráfico corresponde', 'Which chart to use'), lead(tx('Cuenta cuántas variables quieres mostrar y de qué tipo son. Con eso, el gráfico casi se elige solo.', 'Count how many variables you want to show and what type they are. With that, the chart almost chooses itself.')),
      seg(Object.entries(V).map(([k, v]) => [k, v[0]]), 'cat', pick, 'wrap'), host, say);
  }

  // ---------- Paso a paso ----------
  function stepsCard() {
    const A = tx(['A veces', 'Siempre', 'Nunca', 'A veces', 'A veces', 'Siempre', 'Nunca', 'A veces', 'Siempre', 'A veces'].join('|'), ['Sometimes', 'Always', 'Never', 'Sometimes', 'Sometimes', 'Always', 'Never', 'Sometimes', 'Always', 'Sometimes'].join('|')).split('|');
    const L = [A[2], A[0], A[1]], raw = `<span class="num-row">${A.map((a) => `<span class="num">${a}</span>`).join('')}</span>`, t = (k) => table([tx('Respuesta', 'Answer'), 'n', '%', tx('% acumulado', 'Cumulative %')].slice(0, k + 1), [[L[0], '2', '20%', '20%'], [L[1], '5', '50%', '70%'], [L[2], '3', '30%', '100%']].map((r) => r.slice(0, k + 1)));
    return steps({ lead: tx('Dos ejercicios que harás con cualquier base de datos.', 'Two exercises you will do with any dataset.'), tabs: [
      { label: tx('Armar una tabla', 'Build a table'), intro: tx(`Diez personas dijeron con qué frecuencia leen noticias: ${raw}`, `Ten people said how often they read the news: ${raw}`), steps: [
        { t: tx('Escribe las categorías en orden y cuenta los casos.', 'Write the categories in order and count the cases.'), r: t(1) },
        { t: tx('Divide cada conteo por el total (10) y multiplica por 100.', 'Divide each count by the total (10) and multiply by 100.'), r: t(2) },
        { t: tx('Suma los porcentajes fila por fila: es el acumulado.', 'Add the percentages row by row: this is the cumulative one.'), r: t(3) },
        { t: tx('Escribe una frase con el resultado.', 'Write a sentence with the result.'), r: tx('"La mitad lee noticias a veces (50%), y el 70% lo hace a veces o nunca (n = 10)."', '"Half read the news sometimes (50%), and 70% do so sometimes or never (n = 10)."') }] },
      { label: tx('Reconocer el nivel', 'Identify the level'), intro: tx('Una base de datos incluye el <b>código postal</b> de cada hogar. ¿Qué nivel de medición tiene?', "A dataset includes each household's <b>postal code</b>. What is its level of measurement?"), steps: [
        { t: tx('¿Los valores distinguen un caso de otro?', 'Do the values tell cases apart?'), r: tx('Sí: dos códigos distintos son dos zonas distintas. Es, al menos, <b>nominal</b>.', 'Yes: two different codes are two different areas. It is at least <b>nominal</b>.') },
        { t: tx('¿Un valor mayor significa "más" de algo?', 'Does a higher value mean "more" of something?'), r: tx('No. Un código 8000 no tiene más de nada que uno 2000. Aquí nos detenemos: <b>es nominal</b>.', 'No. Code 8000 does not have more of anything than 2000. We stop here: <b>it is nominal</b>.') },
        { t: tx('Compara con la edad en años. ¿Mayor significa más?', 'Compare with age in years. Does higher mean more?'), r: tx('Sí, y además la distancia entre 20 y 30 es igual a la que hay entre 50 y 60.', 'Yes, and the distance between 20 and 30 also equals that between 50 and 60.') },
        { t: tx('¿El cero de la edad significa "nada"?', 'Does zero age mean "nothing"?'), r: tx('Sí: cero años de vida. Alguien de 40 tiene el doble de edad que alguien de 20. <b>Es de razón</b>.', 'Yes: zero years of life. Someone aged 40 is twice as old as someone aged 20. <b>It is ratio</b>.') }] }] });
  }

  // ---------- Practica ----------
  function practiceCard(T) {
    return practice([
      { type: 'opt', title: tx('Reconocer el nivel de medición', 'Identify the level of measurement'), question: tx('Una encuesta registra el nivel educativo como básica, media o superior. ¿Qué tipo de variable es?', 'A survey records education level as primary, secondary or tertiary. What type of variable is it?'), options: shuffle([
        { text: tx('Ordinal', 'Ordinal'), correct: true, why: tx('Hay un orden claro, pero no una distancia fija entre categorías.', 'There is a clear order, but no fixed distance between categories.') },
        { text: tx('Nominal', 'Nominal'), why: tx('Las categorías sí tienen orden: superior implica más educación que media.', 'The categories do have an order: tertiary means more education than secondary.') },
        { text: tx('De razón', 'Ratio'), why: tx('Lo sería si se midiera en <i>años</i> de escolaridad.', 'It would be if it were measured in <i>years</i> of schooling.') }], 3) },
      { type: 'num', title: tx('Calcular un porcentaje válido', 'Calculate a valid percentage'), question: tx('De <b>250</b> encuestados, <b>50</b> no respondieron y <b>120</b> dijeron que sí. ¿Cuál es el porcentaje válido de "sí"?', 'Of <b>250</b> respondents, <b>50</b> did not answer and <b>120</b> said yes. What is the valid percentage of "yes"?'), answer: 60, unit: '%',
        hint: tx('Divide sólo por quienes respondieron.', 'Divide only by those who answered.'), why: tx('Respondieron 250 − 50 = 200. Entonces 120 / 200 = 60%.', '250 − 50 = 200 answered. So 120 / 200 = 60%.'), wrong: [[48, tx('48% es sobre el total. El porcentaje válido excluye a quienes no respondieron.', '48% is out of the total. The valid percentage excludes those who did not answer.')]] },
      { type: 'opt', title: tx('Elegir el gráfico', 'Choose the chart'), question: tx(`Quieres mostrar cómo varía ${T.y.name} según ${T.cat1.name}. ¿Qué gráfico eliges?`, `You want to show how ${T.y.name} varies by ${T.cat1.name}. Which chart do you choose?`), options: shuffle([
        { text: tx('Un boxplot por cada grupo.', 'One boxplot per group.'), correct: true, why: tx('Es una numérica según una categórica. Los boxplots muestran centro y dispersión en cada grupo.', 'It is a numeric variable by a categorical one. Boxplots show center and spread in each group.') },
        { text: tx('Un gráfico de torta.', 'A pie chart.'), why: tx('La torta muestra partes de un total, no valores de una variable numérica.', 'A pie shows parts of a whole, not values of a numeric variable.') },
        { text: tx('Un gráfico de dispersión.', 'A scatter plot.'), why: tx('Sirve para dos variables numéricas. Aquí una es categórica.', 'It is for two numeric variables. Here one is categorical.') }], 8) },
      { type: 'opt', title: tx('Identificar la unidad de análisis', 'Identify the unit of analysis'), question: tx('Una base tiene 3.000 filas. Cada fila es un hogar e incluye cuántas personas viven en él. ¿Qué se puede afirmar directamente?', 'A dataset has 3,000 rows. Each row is a household and includes how many people live in it. What can be stated directly?'), options: shuffle([
        { text: tx('El 25% de los hogares tiene una sola persona.', '25% of households have one person.'), correct: true, why: tx('La afirmación es sobre hogares, que es lo que representa cada fila.', 'The statement is about households, which is what each row represents.') },
        { text: tx('El 25% de las personas vive sola.', '25% of people live alone.'), why: tx('Cambia la unidad. Los hogares grandes reúnen a más personas, así que la proporción de <i>personas</i> que vive sola es menor.', 'This changes the unit. Large households contain more people, so the share of <i>people</i> living alone is smaller.') },
        { text: tx('Se encuestó a 3.000 personas.', '3,000 people were surveyed.'), why: tx('Hay 3.000 hogares, y en ellos viven más personas.', 'There are 3,000 households, with more people living in them.') }], 12) },
      { type: 'opt', title: tx('Detectar el error', 'Spot the error'), question: tx('Un informe codificó el estado civil así: 1 = soltero, 2 = casado, 3 = viudo, y concluyó: "el estado civil promedio es 1,8". ¿Qué falla?', 'A report coded marital status as 1 = single, 2 = married, 3 = widowed, and concluded: "average marital status is 1.8". What is wrong?'), options: shuffle([
        { text: tx('Los números son sólo etiquetas: la variable es nominal y no se promedia.', 'The numbers are only labels: the variable is nominal and is not averaged.'), correct: true, why: tx('Con otra numeración, el "promedio" sería distinto. Corresponde informar porcentajes por categoría.', 'With different numbering, the "average" would change. Percentages per category should be reported instead.') },
        { text: tx('Debió usar la mediana.', 'It should have used the median.'), why: tx('La mediana necesita orden, y el estado civil no lo tiene.', 'The median needs an order, and marital status has none.') },
        { text: tx('Faltan decimales.', 'It needs more decimals.'), why: tx('El problema no es la precisión, sino que el cálculo no tiene significado.', 'The problem is not precision: the calculation has no meaning.') }], 15) },
    ]);
  }

  register({
    id: 'datos', num: 1, group: 'learn', title: tx('Datos y variables', 'Data and variables'),
    subtitle: () => tx('Qué hay dentro de una base de datos y por qué el <b>tipo de variable</b> decide qué cálculos y gráficos puedes usar.', 'What is inside a dataset and why the <b>type of variable</b> decides which calculations and charts you can use.'),
    hook: hookCard,
    render(el, T) { el.append(matrixCard(T), levelsCard(T), freqCard(T), chartCard(T), stepsCard(), fichas(Fichas.datos(T)), practiceCard(T)); },
  });
})();
