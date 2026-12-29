/* =========================================================
   6.2 Análisis factorial: ¿una sola actitud o varias?
   Usa los cuestionarios y cálculos de js/escalas.js.
   ========================================================= */
(function () {
  'use strict';
  const { h, s, chart, pathFrom, lead, shuffle, register, callout, dcard, hook, steps, fichas, practice, table, statRow, seg, select } = App;
  const F = Stats.fmt, E = window.Escalas;
  const code = (j) => tx('P', 'Q') + (j + 1), ALL = [0, 1, 2, 3, 4, 5, 6, 7];
  const txt = (D, j) => D.items[j].t + (D.items[j].rev ? tx(' (invertida)', ' (reversed)') : '');
  App.itemText = txt;
  const narrow = () => window.innerWidth < 640;

  /** Todo lo que se calcula una vez por área. */
  const memo = {};
  function fit(T) {
    if (memo[T.id]) return memo[T.id];
    const D = E.data(T), R = E.corrM(D.X), U = [1, 2, 3].map((m) => E.paf(R, m));
    return (memo[T.id] = { D, R, eig: E.eigen(R).values, par: E.parallel(), load: (m, rot) => (m === 1 || rot === 'none' ? { L: U[m - 1], phi: null } : rot === 'varimax' ? { L: E.varimax(U[m - 1]), phi: null } : E.promax(U[m - 1])), h2: (m) => U[m - 1].map((r) => Stats.sum(r.map((v) => v * v))) });
  }

  /** Mapa de correlaciones. order: preguntas en el orden mostrado. */
  function heat(M, order) {
    const cell = (i, j) => { const r = M.R[i][j], a = Math.min(1, Math.abs(r) * 1.35);
      return i === j ? h('span', { class: 'hm-c diag' }, '–') : h('span', { class: 'hm-c', style: { background: r >= 0 ? `rgba(91,71,214,${a.toFixed(2)})` : `rgba(214,84,40,${a.toFixed(2)})`, color: a > 0.48 ? '#fff' : 'var(--ink)' }, tip: { tag: tx('Correlación', 'Correlation'), title: `r = ${F(r, 2)}`, body: `${code(i)}: ${txt(M.D, i)}<br>${code(j)}: ${txt(M.D, j)}` } }, F(r, 1)); };
    return h('div', { class: 'hm' }, h('span'), order.map((j) => h('b', { class: 'hm-h' }, code(j))), order.map((i) => [h('span', { class: 'hm-l' }, h('b', null, code(i)), h('span', null, txt(M.D, i))), order.map((j) => cell(i, j))]));
  }
  const phoneList = (D) => { const l = App.itemList(D, ALL); l.classList.add('only-phone'); return l; };

  // ---------- Para qué sirve ----------
  function hookCard(T) {
    const M = fit(T), D = M.D, MIX = [2, 6, 0, 5, 3, 7, 1, 4], host = h('div'), say = h('p', { class: 'hook-a' });
    const draw = (v) => { host.innerHTML = ''; host.appendChild(heat(M, v === '1' ? ALL : MIX));
      say.innerHTML = v === '1' ? tx(`Aparecen dos bloques. Las primeras cuatro van juntas (<b>${D.dims[0].toLowerCase()}</b>) y las últimas cuatro también (<b>${D.dims[1].toLowerCase()}</b>). Entre bloques, las relaciones son más débiles.`, `Two blocks appear. The first four go together (<b>${D.dims[0].toLowerCase()}</b>) and so do the last four (<b>${D.dims[1].toLowerCase()}</b>). Between blocks, relationships are weaker.`)
        : tx('En este orden cuesta ver algo. Busca qué preguntas tienen colores intensos entre sí y luego ordénalas.', 'In this order it is hard to see anything. Look for questions with intense colors between them and then sort them.'); }; draw('0');
    return hook({ question: tx('¿Ocho preguntas miden una sola cosa o varias?', 'Do eight questions measure one thing or several?'),
      lead: tx('Cada casilla muestra la correlación entre dos preguntas de una encuesta: mientras más intenso el color, más se mueven juntas las respuestas.', 'Each cell shows the correlation between two survey questions: the more intense the color, the more the answers move together.'),
      visual: h('div', null, seg([['0', tx('Mezcladas', 'Mixed')], ['1', tx('Ordenadas por parecido', 'Sorted by similarity')]], '0', draw, 'wrap'), host, phoneList(D), say),
      others: [tx('¿Debo hacer un índice o dos?', 'Should I build one index or two?'), tx('¿Qué pregunta no calza con las demás?', 'Which question does not fit with the others?'), tx('¿Un cuestionario creado en otro país funciona igual en el mío?', 'Does a questionnaire created in another country work the same way in mine?')] });
  }

  // ---------- La idea ----------
  function ideaCard(M) {
    const D = M.D, { L, phi } = M.load(2, 'promax'); let a = 0, b = 1;
    const fig = h('div'), say = h('p', { class: 'readout big', role: 'status' });
    const draw = () => {
      const nw = narrow(), W = nw ? 340 : 720, svg = s('svg', { class: 'chart', viewBox: `0 0 ${W} 372` }), bx = nw ? 250 : 330, bw = nw ? 60 : 385, fx = nw ? 80 : 130;
      const fy = [94, 278], iy = (j) => 26 + j * 42 + (j > 3 ? 16 : 0);
      ALL.forEach((j) => { const f = j < 4 ? 0 : 1, l = L[j][f], hot = j === a || j === b;
        svg.appendChild(s('line', { x1: fx + 58, y1: fy[f], x2: bx, y2: iy(j), stroke: hot ? 'var(--gb)' : f ? 'var(--k1)' : 'var(--k0)', 'stroke-width': 1 + 6 * l * l, opacity: hot ? 1 : 0.55, tip: { tag: tx('Carga factorial', 'Factor loading'), title: F(l, 2), body: tx(`Fuerza con que "${txt(D, j)}" refleja ${D.dims[f].toLowerCase()}.`, `How strongly "${txt(D, j)}" reflects ${D.dims[f].toLowerCase()}.`) } }));
        const mx = fx + 58 + (bx - fx - 58) * 0.72, my = fy[f] + (iy(j) - fy[f]) * 0.72;
        svg.append(s('rect', { x: mx - 19, y: my - 10, width: 38, height: 20, rx: 6, fill: '#fff' }), s('text', { x: mx, y: my + 5, 'text-anchor': 'middle', style: 'font-size:13px;font-weight:700' }, F(l, 2)),
          s('rect', { x: bx, y: iy(j) - 16, width: bw, height: 32, rx: 8, fill: 'var(--surface-2)', stroke: hot ? 'var(--gb)' : 'var(--line)', 'stroke-width': hot ? 2.5 : 1 }), s('text', { x: bx + 12, y: iy(j) + 5, style: 'font-size:14px' }, code(j) + (nw ? '' : '  ' + txt(D, j)))); });
      [0, 1].forEach((f) => { svg.appendChild(s('ellipse', { cx: fx, cy: fy[f], rx: nw ? 66 : 104, ry: 42, fill: f ? 'var(--k1)' : 'var(--k0)' }));
        const ws = D.dims[f].split(' '), lines = []; ws.forEach((w) => { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length <= (nw ? 13 : 20)) lines[lines.length - 1] = l + ' ' + w; else lines.push(w); });
        lines.forEach((t, i) => svg.appendChild(s('text', { x: fx, y: fy[f] + 5 + (i - (lines.length - 1) / 2) * 17, 'text-anchor': 'middle', style: `font-size:${nw ? 13 : 15}px;font-weight:700;fill:#fff` }, t))); });
      fig.innerHTML = ''; fig.appendChild(svg);
      const same = (a < 4) === (b < 4), fa = a < 4 ? 0 : 1, fb = b < 4 ? 0 : 1, la = L[a][fa], lb = L[b][fb], pr = la * lb * (same ? 1 : phi[0][1]);
      say.innerHTML = a === b ? tx('Elige dos preguntas distintas.', 'Choose two different questions.') : (same ? tx(`Ambas dependen del mismo factor. El modelo espera una correlación de ${F(la, 2)} × ${F(lb, 2)} = <b>${F(pr, 2)}</b>.`, `Both depend on the same factor. The model expects a correlation of ${F(la, 2)} × ${F(lb, 2)} = <b>${F(pr, 2)}</b>.`)
        : tx(`Dependen de factores distintos, que correlacionan ${F(phi[0][1], 2)}. El modelo espera ${F(la, 2)} × ${F(phi[0][1], 2)} × ${F(lb, 2)} = <b>${F(pr, 2)}</b>.`, `They depend on different factors, which correlate ${F(phi[0][1], 2)}. The model expects ${F(la, 2)} × ${F(phi[0][1], 2)} × ${F(lb, 2)} = <b>${F(pr, 2)}</b>.`)) + ' ' + tx(`En los datos es <b>${F(M.R[a][b], 2)}</b>.`, `In the data it is <b>${F(M.R[a][b], 2)}</b>.`);
    };
    draw();
    const op = ALL.map((j) => ({ value: j, label: `${code(j)} ${txt(D, j)}` }));
    return dcard(1, tx('La idea: respuestas que se mueven juntas', 'The idea: answers that move together'),
      lead(tx('Una actitud no se ve, pero deja huella en las respuestas. Si dos preguntas se correlacionan, una explicación simple es que <b>ambas dependen de lo mismo</b>. A eso que no se ve se le llama <b>factor</b>, y <b>carga</b> a la fuerza con que cada pregunta lo refleja.', 'An attitude cannot be seen, but it leaves a trace in the answers. If two questions are correlated, a simple explanation is that <b>both depend on the same thing</b>. What cannot be seen is called a <b>factor</b>, and the strength with which each question reflects it, a <b>loading</b>.')),
      fig, phoneList(D), h('p', null, tx('Compara dos preguntas y mira si los factores bastan para explicar su correlación:', 'Compare two questions and see whether the factors are enough to explain their correlation:')),
      h('div', { class: 'fa-pick' }, select(op, a, (v) => { a = +v; draw(); }), select(op, b, (v) => { b = +v; draw(); })), say,
      h('p', { class: 'muted' }, tx('Para simplificar, el dibujo muestra sólo la carga principal de cada pregunta.', 'For simplicity, the drawing shows only the main loading of each question.')));
  }

  // ---------- Tabla de cargas ----------
  function loadCard(M) {
    const D = M.D; let m = 2, rot = 'promax', hide = false;
    const R = statRow(), host = h('div'), plot = h('div'), say = h('p', { class: 'readout big', role: 'status' }), rotBox = h('div');
    const draw = () => {
      const { L, phi } = M.load(m, rot), h2 = M.h2(m), nm = (f) => 'F' + (f + 1);
      host.innerHTML = '';
      host.appendChild(table([tx('Pregunta', 'Question'), ...Array.from({ length: m }, (_, f) => nm(f)), tx('Comunalidad', 'Communality')], L.map((r, j) => [`<b>${code(j)}</b> ${txt(D, j)}`, ...r.map((v) => (hide && Math.abs(v) < 0.3 ? '' : `<span class="ld${Math.abs(v) >= 0.4 ? ' hi' : Math.abs(v) >= 0.3 ? ' mid' : ''}">${F(v, 2)}</span>`)), F(h2[j], 2)])));
      host.firstChild.classList.add('fa-tab');
      R.set([tx('Factores', 'Factors'), m], [tx('Varianza explicada', 'Variance explained'), F(Stats.sum(h2) / 8 * 100, 0) + '%'], [tx('Correlación entre factores', 'Correlation between factors'), m === 1 ? '–' : m === 3 && phi ? tx('hasta ', 'up to ') + F(Math.max(...[phi[0][1], phi[0][2], phi[1][2]].map(Math.abs)), 2) : phi ? F(phi[0][1], 2) : tx('fijada en 0', 'fixed at 0')]);
      rotBox.style.display = m > 1 ? '' : 'none';
      const pct = (k) => F(Stats.sum(M.h2(k)) / 8 * 100, 0) + '%';
      say.innerHTML = m === 1 ? tx(`Un solo factor explica ${pct(1)} de la varianza y dos explican ${pct(2)}. Mira las comunalidades: con uno solo, varias preguntas quedan mal explicadas, porque el modelo obliga a dos temas distintos a compartir factor.`, `A single factor explains ${pct(1)} of the variance and two explain ${pct(2)}. Look at the communalities: with only one, several questions are poorly explained, because the model forces two different topics to share a factor.`)
        : m === 3 ? tx('El tercer factor no reúne un grupo claro de preguntas. Cuando un factor tiene menos de tres cargas altas o no se le puede poner nombre, probablemente sobra.', 'The third factor does not gather a clear group of questions. When a factor has fewer than three high loadings or cannot be named, it is probably unnecessary.')
        : rot === 'none' ? tx('Sin rotar, muchas preguntas cargan en los dos factores a la vez y cuesta ponerles nombre. Prueba con una rotación.', 'Unrotated, many questions load on both factors at once and it is hard to name them. Try a rotation.')
          : tx(`Ahora cada pregunta carga en un solo factor. El nombre lo pones tú, leyendo las preguntas: el primero parece <b>${D.dims[0].toLowerCase()}</b> y el segundo, <b>${D.dims[1].toLowerCase()}</b>.`, `Now each question loads on a single factor. You give the name by reading the questions: the first looks like <b>${D.dims[0].toLowerCase()}</b> and the second, <b>${D.dims[1].toLowerCase()}</b>.`) + (rot === 'varimax' ? tx(' Varimax obliga a que los factores no se relacionen, algo poco realista entre actitudes.', ' Varimax forces the factors to be unrelated, which is unrealistic for attitudes.') : '');
      plot.innerHTML = '';
      if (m === 2) {
        const c = chart({ w: 440, h: 330, x: [-1, 1], y: [-1, 1], xTicks: [-1, -0.5, 0, 0.5, 1], yTicks: [-1, -0.5, 0, 0.5, 1], xLabel: tx('carga en F1', 'loading on F1'), yLabel: tx('carga en F2', 'loading on F2') });
        c.plot.append(s('line', { x1: c.X(-1), x2: c.X(1), y1: c.Y(0), y2: c.Y(0), stroke: '#8a86a3' }), s('line', { x1: c.X(0), x2: c.X(0), y1: c.Y(-1), y2: c.Y(1), stroke: '#8a86a3' }));
        L.forEach((r, j) => c.plot.appendChild(s('circle', { cx: c.X(r[0]), cy: c.Y(r[1]), r: 7, class: 'pp s' + (j < 4 ? 0 : 1), opacity: 0.85, tip: { tag: code(j), title: txt(D, j), body: `F1: ${F(r[0], 2)} · F2: ${F(r[1], 2)}` } })));
        plot.append(c.svg, h('p', { class: 'muted' }, tx('Cada punto es una pregunta. Rotar es girar los ejes hasta que pasen cerca de los grupos de puntos: las preguntas y lo que explica el modelo no cambian.', 'Each point is a question. Rotating means turning the axes until they pass near the groups of points: the questions and what the model explains do not change.')));
      }
    };
    const rs = seg([['none', tx('Sin rotar', 'Unrotated')], ['varimax', 'Varimax'], ['promax', tx('Oblicua (promax)', 'Oblique (promax)')]], rot, (v) => { rot = v; draw(); }, 'wrap');
    rotBox.append(h('div', { class: 'f-caption' }, tx('Rotación', 'Rotation')), rs);
    draw();
    const chk = h('label', { class: 'it-check' }, h('input', { type: 'checkbox', onchange: (e) => { hide = e.target.checked; draw(); } }), h('span', null, tx('Ocultar las cargas menores que 0,30', 'Hide loadings below 0.30')));
    return dcard(1, tx('Leer una tabla de cargas', 'Reading a table of loadings'), lead(tx('Es el resultado principal de un análisis factorial <b>exploratorio</b>. Se lee por fila: ¿en qué factor carga con fuerza esta pregunta?', 'It is the main result of an <b>exploratory</b> factor analysis. Read it by row: on which factor does this question load strongly?')),
      h('div', { class: 'fa-ctl' }, h('div', null, h('div', { class: 'f-caption' }, tx('Número de factores', 'Number of factors')), seg([[1, '1'], [2, '2'], [3, '3']], 2, (v) => { m = +v; draw(); })), rotBox), R.el, say, chk, host, plot,
      table([tx('Lo que ves', 'What you see'), tx('Qué significa', 'What it means')], [
        [tx('Carga de 0,40 o más', 'Loading of 0.40 or more'), tx('Suele considerarse que la pregunta pertenece al factor', 'The question is usually considered to belong to the factor')],
        [tx('Dos cargas parecidas en la misma fila', 'Two similar loadings in the same row'), tx('La pregunta mezcla dos temas', 'The question mixes two topics')],
        [tx('Carga negativa', 'Negative loading'), tx('Va en sentido contrario: quizás faltó <a href="#indices">invertirla</a>', 'It points the opposite way: perhaps it was not <a href="#indices">reversed</a>')],
        [tx('Comunalidad baja (menos de 0,20 a 0,30)', 'Low communality (below 0.20 to 0.30)'), tx('Los factores explican poco de esa pregunta', 'The factors explain little of that question')]]));
  }

  // ---------- Cuántos factores ----------
  function screeCard(M) {
    const v = M.eig, p = M.par, keep = v.findIndex((x, i) => x <= p[i]);
    const c = chart({ x: [0.7, 8.3], y: [0, Math.ceil(v[0] * 2) / 2 + 0.2], h: 300, xTicks: ALL.map((i) => i + 1), xLabel: tx('factor', 'factor'), yLabel: tx('autovalor', 'eigenvalue') });
    const ln = (a, cl, st) => c.plot.appendChild(s('path', { class: 'ln ' + cl, style: st || null, d: pathFrom(a.map((y, i) => [c.X(i + 1), c.Y(y)])) }));
    ln(p, 's2', { strokeDasharray: '6 5' }); ln(v, 's0');
    v.forEach((y, i) => c.plot.appendChild(s('circle', { cx: c.X(i + 1), cy: c.Y(y), r: 7, class: 'pp s0', tip: { tag: tx('Autovalor', 'Eigenvalue'), title: F(y, 2), body: tx(`Con datos al azar se esperaría ${F(p[i], 2)}. ${y > p[i] ? 'Lo supera: vale la pena conservarlo.' : 'No lo supera: no aporta más que el azar.'}`, `With random data you would expect ${F(p[i], 2)}. ${y > p[i] ? 'It exceeds that: worth keeping.' : 'It does not exceed that: it adds no more than chance.'}`) } })));
    return dcard(2, tx('¿Cuántos factores conservar?', 'How many factors should be kept?'), lead(tx('El <b>autovalor</b> dice cuánta información reúne cada factor, medida en "preguntas": uno de 3 resume lo equivalente a tres de ellas. El <b>análisis paralelo</b> los compara con los que saldrían de respuestas al azar.', 'The <b>eigenvalue</b> says how much information each factor gathers, measured in "questions": one of 3 summarizes the equivalent of three of them. <b>Parallel analysis</b> compares them with those random answers would produce.')),
      c.svg, h('div', { class: 'legend' }, h('span', { class: 'lg k0' }, tx('Datos', 'Data')), h('span', { class: 'lg k2' }, tx('Azar (promedio de 40 simulaciones)', 'Chance (mean of 40 simulations)'))),
      h('p', { class: 'readout big', html: tx(`Los primeros <b>${keep}</b> autovalores (${v.slice(0, keep).map((x) => F(x, 2)).join(' y ')}) superan a los del azar. Desde ahí la línea se aplana: ese quiebre se llama "codo".`, `The first <b>${keep}</b> eigenvalues (${v.slice(0, keep).map((x) => F(x, 2)).join(' and ')}) exceed those from chance. From there the line flattens: that break is called the "elbow".`) }),
      callout('note', tx('La decisión final no es sólo numérica. Si los datos sugieren dos factores, pero tres se entienden mejor y tienen respaldo en la teoría, se comparan ambas soluciones y se explica la elección.', 'The final decision is not only numerical. If the data suggest two factors but three make more sense and are supported by theory, compare both solutions and explain the choice.')));
  }

  const stepsCard = () => steps({ lead: tx('Tres cálculos para entender lo que muestra el programa.', 'Three calculations to understand what the software shows.'), tabs: [
    { label: tx('Comunalidad', 'Communality'), intro: tx('Una pregunta carga <b>0,8</b> en el factor 1 y <b>0,1</b> en el factor 2. Los factores no están correlacionados.', 'A question loads <b>0.8</b> on factor 1 and <b>0.1</b> on factor 2. The factors are uncorrelated.'), steps: [
      { t: tx('Eleva cada carga al cuadrado.', 'Square each loading.'), r: tx('0,8² = <b>0,64</b> y 0,1² = <b>0,01</b>', '0.8² = <b>0.64</b> and 0.1² = <b>0.01</b>') }, { t: tx('Súmalas.', 'Add them.'), r: tx('0,64 + 0,01 = <b>0,65</b>. Es la comunalidad.', '0.64 + 0.01 = <b>0.65</b>. This is the communality.') },
      { t: tx('Calcula lo que queda sin explicar.', 'Calculate what is left unexplained.'), r: tx('1 − 0,65 = <b>0,35</b>: lo propio de la pregunta más el error.', '1 − 0.65 = <b>0.35</b>: what is specific to the question plus error.') }] },
    { label: tx('Correlación esperada', 'Expected correlation'), intro: tx('Dos preguntas cargan <b>0,8</b> y <b>0,7</b> en un mismo factor. Su correlación en los datos es <b>0,60</b>.', 'Two questions load <b>0.8</b> and <b>0.7</b> on the same factor. Their correlation in the data is <b>0.60</b>.'), steps: [
      { t: tx('Multiplica las cargas.', 'Multiply the loadings.'), r: tx('0,8 × 0,7 = <b>0,56</b>', '0.8 × 0.7 = <b>0.56</b>') }, { t: tx('Compara con la correlación observada.', 'Compare with the observed correlation.'), r: tx('0,60 − 0,56 = <b>0,04</b>. Es el residuo.', '0.60 − 0.56 = <b>0.04</b>. This is the residual.') },
      { t: tx('Interpreta.', 'Interpret.'), r: tx('El factor explica casi toda la relación. Un residuo de 0,20 indicaría que esas dos preguntas comparten algo más.', 'The factor explains almost all of the relationship. A residual of 0.20 would indicate that those two questions share something else.') }] },
    { label: tx('Varianza explicada', 'Variance explained'), intro: tx('En un cuestionario de <b>8</b> preguntas, los dos primeros autovalores son <b>3,0</b> y <b>1,8</b>.', 'In a questionnaire with <b>8</b> questions, the first two eigenvalues are <b>3.0</b> and <b>1.8</b>.'), steps: [
      { t: tx('Divide cada uno por el número de preguntas.', 'Divide each by the number of questions.'), r: tx('3,0 / 8 = <b>37,5%</b> y 1,8 / 8 = <b>22,5%</b>', '3.0 / 8 = <b>37.5%</b> and 1.8 / 8 = <b>22.5%</b>') }, { t: tx('Súmalos.', 'Add them.'), r: tx('<b>60%</b> de la varianza total, con dos componentes en vez de ocho preguntas.', '<b>60%</b> of the total variance, with two components instead of eight questions.') },
      { t: tx('Lee con cuidado.', 'Read with care.'), r: tx('Estos autovalores son los iniciales y corresponden a componentes principales. Tras extraer factores comunes el porcentaje es menor.', 'These are the initial eigenvalues and correspond to principal components. After extracting common factors the percentage is lower.') }] }] });

  register({
    id: 'factorial', hook: hookCard,
    subtitle: (T) => tx(`Cómo descubrir <b>cuántas cosas distintas</b> mide un cuestionario y qué preguntas van con cada una, con ocho afirmaciones sobre ${fit(T).D.dims.map((d) => d.toLowerCase()).join(' y ')}.`, `How to discover <b>how many different things</b> a questionnaire measures and which questions go with each, with eight statements on ${fit(T).D.dims.map((d) => d.toLowerCase()).join(' and ')}.`),
    render(el, T) {
      const M = fit(T), o = (text, why, correct) => ({ text, why, correct });
      const lt = () => table(['', 'F1', 'F2'], [[tx('Me siento seguro en mi calle', 'I feel safe on my street'), F(0.78, 2), F(0.05, 2)], [tx('Salgo tranquilo de noche', 'I go out calmly at night'), F(0.71, 2), F(-0.02, 2)], [tx('La policía es eficaz', 'The police are effective'), F(0.08, 2), F(0.8, 2)], [tx('La policía me hace sentir seguro', 'The police make me feel safe'), F(0.46, 2), F(0.49, 2)]]);
      el.append(ideaCard(M), loadCard(M), stepsCard(), screeCard(M), fichas(Fichas.factorial(T, M)), practice([
        { type: 'opt', title: tx('Una pregunta problemática', 'A problematic question'), visual: lt(), question: tx('Según esta tabla de cargas, ¿qué pregunta conviene revisar?', 'According to this table of loadings, which question should be reviewed?'), options: shuffle([
          o(tx('"La policía me hace sentir seguro"', '"The police make me feel safe"'), tx('Carga casi igual en los dos factores porque mezcla dos temas: policía y sensación de seguridad.', 'It loads almost equally on both factors because it mixes two topics: police and feeling of safety.'), true),
          o(tx('"La policía es eficaz"', '"The police are effective"'), tx('Carga 0,80 en un factor y casi nada en el otro: es una pregunta clara.', 'It loads 0.80 on one factor and almost nothing on the other: it is a clear question.')),
          o(tx('"Salgo tranquilo de noche"', '"I go out calmly at night"'), tx('Una carga de −0,02 es prácticamente cero, no un problema.', 'A loading of −0.02 is practically zero, not a problem.'))], 'fa1') },
        { type: 'num', title: tx('Comunalidad', 'Communality'), question: tx('Una pregunta carga <b>0,6</b> en F1 y <b>0,3</b> en F2, con factores no correlacionados. ¿Cuál es su comunalidad? Usa dos decimales.', 'A question loads <b>0.6</b> on F1 and <b>0.3</b> on F2, with uncorrelated factors. What is its communality? Use two decimals.'), answer: 0.45, tol: 0.006, hint: tx('Suma los cuadrados de las cargas.', 'Add the squares of the loadings.'), why: `${F(0.36, 2)} + ${F(0.09, 2)} = ${F(0.45, 2)}.`, wrong: [[0.9, tx('Sumaste las cargas. Primero hay que elevarlas al cuadrado.', 'You added the loadings. They must be squared first.')], [0.81, tx('Elevaste la suma al cuadrado. Eleva cada carga por separado.', 'You squared the sum. Square each loading separately.')]] },
        { type: 'num', title: tx('Correlación esperada', 'Expected correlation'), question: tx('Dos preguntas cargan <b>0,9</b> y <b>0,5</b> en el único factor. ¿Qué correlación espera el modelo entre ellas?', 'Two questions load <b>0.9</b> and <b>0.5</b> on the only factor. What correlation does the model expect between them?'), answer: 0.45, tol: 0.006, hint: tx('Es el producto de las cargas.', 'It is the product of the loadings.'), why: `${F(0.9, 1)} × ${F(0.5, 1)} = ${F(0.45, 2)}.`, wrong: [[0.7, tx('Ese es el promedio de las cargas. Hay que multiplicarlas.', 'That is the mean of the loadings. They must be multiplied.')]] },
        { type: 'opt', title: tx('¿Uno o dos índices?', 'One index or two?'), question: tx('Un cuestionario de 8 preguntas tiene alfa 0,78. El análisis factorial muestra dos factores claros que correlacionan 0,30. ¿Qué conviene hacer?', 'A questionnaire with 8 questions has an alpha of 0.78. Factor analysis shows two clear factors correlated at 0.30. What is advisable?'), options: shuffle([
          o(tx('Dos índices, uno por factor.', 'Two indices, one per factor.'), tx('Los factores se relacionan poco: un solo promedio mezclaría dos conceptos distintos.', 'The factors are weakly related: a single mean would mix two different concepts.'), true),
          o(tx('Un índice con las ocho, porque alfa supera 0,70.', 'One index with all eight, because alpha exceeds 0.70.'), tx('Alfa no comprueba que haya una sola dimensión.', 'Alpha does not check that there is a single dimension.')),
          o(tx('Quedarse con la pregunta de mayor carga.', 'Keep the question with the highest loading.'), tx('Perderías la ventaja de combinar varias respuestas.', 'You would lose the advantage of combining several answers.'))], 'fa4') },
        { type: 'opt', title: tx('¿Exploratorio o confirmatorio?', 'Exploratory or confirmatory?'), question: tx('Vas a aplicar una escala muy usada, con tres dimensiones conocidas, y quieres saber si esa estructura se cumple en tu país. ¿Qué análisis corresponde?', 'You are going to use a well-known scale with three established dimensions and want to know whether that structure holds in your country. Which analysis is appropriate?'), options: shuffle([
          o(tx('Análisis factorial confirmatorio.', 'Confirmatory factor analysis.'), tx('Ya tienes una hipótesis sobre qué pregunta va con qué factor y quieres ponerla a prueba.', 'You already have a hypothesis about which question goes with which factor and want to test it.'), true),
          o(tx('Análisis factorial exploratorio.', 'Exploratory factor analysis.'), tx('Sirve cuando no hay una estructura previa. Podría complementar si la confirmatoria falla.', 'It is useful when there is no prior structure. It could complement if the confirmatory one fails.')),
          o(tx('Componentes principales.', 'Principal components.'), tx('Reduce variables, pero no pone a prueba una estructura.', 'It reduces variables but does not test a structure.'))], 'fa5') }]));
    },
  });
})();
