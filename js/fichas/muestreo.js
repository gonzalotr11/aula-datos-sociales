/* =========================================================
   Fichas "Para saber más" de 1.4 Población y muestra.
   ========================================================= */
(function () {
  'use strict';
  const { h, s, chart, pathFrom, para, mistake, table, code, seg, slider, formula, drawHist, vline } = App;
  const F = Stats.fmt;
  window.Fichas = window.Fichas || {};

  // ---------- Tipos de muestreo sobre 96 personas en 8 barrios ----------
  function samplingMap(T) {
    const r = Stats.rng(41), W = 640, H = 250, svg = s('svg', { class: 'chart', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': tx('96 personas en 8 grupos', '96 people in 8 groups') });
    const pts = [], boxes = [];
    for (let g = 0; g < 8; g++) { const gx = 10 + (g % 4) * 157, gy = 10 + Math.floor(g / 4) * 120; boxes.push([gx, gy]);
      for (let k = 0; k < 12; k++) pts.push({ g, x: gx + 24 + (k % 4) * 34, y: gy + 24 + Math.floor(k / 4) * 32, st: g < 4 ? 0 : 1 }); }
    const shuffled = (idx) => { const a = [...idx]; for (let i = a.length - 1; i > 0; i--) { const j = r.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const all = pts.map((_, i) => i);
    const TYPES = {
      simple: [tx('Aleatorio simple', 'Simple random'), () => shuffled(all).slice(0, 24), tx('<b>Aleatorio simple.</b> Se sortean 24 personas de una lista completa. Es el más fácil de analizar, pero exige tener esa lista, y puede dejar grupos con muy pocos casos por azar.', '<b>Simple random.</b> 24 people are drawn from a complete list. It is the easiest to analyze, but it requires having that list, and by chance some groups may get very few cases.')],
      sist: [tx('Sistemático', 'Systematic'), () => { const a = r.int(4); return all.filter((i) => i % 4 === a); }, tx('<b>Sistemático.</b> Se sortea un punto de partida y luego se elige a una de cada 4 personas de la lista. Es muy práctico. Sólo hay que cuidar que la lista no tenga un patrón que se repita con el mismo ritmo.', '<b>Systematic.</b> A starting point is drawn and then one in every 4 people on the list is chosen. It is very practical. You only need to make sure the list has no pattern repeating at the same rhythm.')],
      estr: [tx('Estratificado', 'Stratified'), () => [...shuffled(all.filter((i) => !pts[i].st)).slice(0, 12), ...shuffled(all.filter((i) => pts[i].st)).slice(0, 12)], tx('<b>Estratificado.</b> Se divide a la población en grupos importantes, llamados estratos (aquí, fila de arriba y fila de abajo), y se sortea <b>dentro de cada uno</b>. Garantiza que todos estén representados y suele ganar precisión.', '<b>Stratified.</b> The population is divided into important groups, called strata (here, top row and bottom row), and the draw is made <b>within each one</b>. It guarantees that all are represented and usually gains precision.')],
      cong: [tx('Por conglomerados', 'Cluster'), () => { const g = shuffled([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 2); return all.filter((i) => g.includes(pts[i].g)); }, tx(`<b>Por conglomerados.</b> Se sortean <b>grupos completos</b> (${T.cluster.p}, por ejemplo) y se encuesta a quienes están en ellos. Es más barato, pero menos preciso: las personas de un mismo grupo suelen parecerse.`, `<b>Cluster.</b> <b>Whole groups</b> (${T.cluster.p}, for example) are drawn and the people in them are surveyed. It is cheaper but less precise: people in the same group tend to be alike.`)],
    };
    const say = h('p', { class: 'readout big' }); let cur = 'simple';
    const draw = (k) => { cur = k; const on = new Set(TYPES[k][1]()); svg.innerHTML = '';
      boxes.forEach(([x, y], g) => svg.appendChild(s('rect', { class: 'sm-box' + (k === 'estr' ? ' st' + (g < 4 ? 0 : 1) : ''), x, y, width: 149, height: 110, rx: 10 })));
      pts.forEach((p, i) => svg.appendChild(s('circle', { class: 'sm-dot' + (on.has(i) ? ' on' : ''), cx: p.x, cy: p.y, r: on.has(i) ? 9 : 6 }))); say.innerHTML = TYPES[k][2]; };
    draw('simple');
    return [seg(Object.entries(TYPES).map(([k, v]) => [k, v[0]]), 'simple', draw), svg, App.button(tx('Volver a sortear', 'Draw again'), () => draw(cur), 'ghost'), say];
  }

  Fichas.muestreo = (T) => {
    const Y = T.y, S = T.skew, fs = (v) => F(v, S.dec);
    return [
      { d: 2, min: 3, topic: tx('Intervalo de confianza', 'Confidence interval'), q: tx('¿Cómo paso del error estándar a un margen de error?', 'How do I go from the standard error to a margin of error?'), body: () => [
        para(tx('Como las medias de muchas muestras forman una curva normal, el 95% de ellas cae a menos de 1,96 errores estándar de la media real. Esa distancia es el <b>margen de error</b>. Sumándolo y restándolo a nuestra media obtenemos un <b>intervalo de confianza</b>:', 'Since the means of many samples form a normal curve, 95% of them fall within 1.96 standard errors of the true mean. That distance is the <b>margin of error</b>. Adding and subtracting it from our mean gives a <b>confidence interval</b>:')),
        formula([
          { t: 'IC<sub>95%</sub>', title: tx('Intervalo de confianza al 95%', '95% confidence interval'), body: tx('Un rango que, si repitiéramos el muestreo muchas veces, contendría a la media poblacional μ en el 95% de las ocasiones.', 'A range that, if we repeated the sampling many times, would contain the population mean μ 95% of the time.') },
          ' = ',
          { t: 'x̄', title: tx('Media muestral', 'Sample mean'), body: tx('Nuestra mejor estimación puntual de μ.', 'Our best point estimate of μ.') },
          ' ± ',
          { t: tx('1,96', '1.96'), title: tx('Valor crítico z', 'Critical value z'), body: tx('En una normal, el 95% del área está entre −1,96 y +1,96 desviaciones estándar. Para 99% usaríamos 2,58.', 'In a normal distribution, 95% of the area lies between −1.96 and +1.96 standard deviations. For 99% we would use 2.58.') },
          ' · ',
          { t: '<span class="frac"><span>s</span><span>√n</span></span>', title: tx('Error estándar estimado', 'Estimated standard error'), body: tx('Como no conocemos σ, usamos la desviación estándar de la muestra (s). Dividir por √n refleja que más datos = más precisión.', 'Since we do not know σ, we use the sample standard deviation (s). Dividing by √n reflects that more data = more precision.') },
        ]),
        para(tx('El 95% describe al <b>método</b>: si repitiéramos la encuesta muchas veces, cerca de 95 de cada 100 intervalos contendrían la media real. No sabemos si el nuestro es uno de ellos. Continúa en <a href="#intervalos">Intervalos de confianza</a>.', 'The 95% describes the <b>method</b>: if we repeated the survey many times, about 95 out of 100 intervals would contain the true mean. We do not know whether ours is one of them. It continues in <a href="#intervalos">Confidence intervals</a>.')),
        mistake(tx('leer el margen de error como si incluyera todos los errores. Sólo mide el azar del sorteo; no incluye sesgos, preguntas mal hechas ni personas que no respondieron.', 'reading the margin of error as if it included every error. It only measures the randomness of the draw; it does not include bias, badly worded questions or people who did not respond.')),
      ] },
      { d: 2, min: 3, topic: tx('Diseños muestrales', 'Sampling designs'), q: tx('¿Qué formas hay de elegir una muestra al azar?', 'What ways are there to choose a random sample?'), body: () => [
        para(tx('Aquí hay 96 personas repartidas en 8 barrios. En todos los casos elegimos a 24, pero cambia la forma de hacerlo.', 'Here are 96 people spread over 8 neighborhoods. In every case we choose 24, but the way of doing it changes.')),
        samplingMap(T),
        para(tx('Las grandes encuestas nacionales suelen <b>combinarlos</b>: estratifican por región, sortean manzanas dentro de cada región y luego hogares dentro de cada manzana.', 'Large national surveys usually <b>combine them</b>: they stratify by region, draw blocks within each region, and then households within each block.')),
      ] },
      { d: 2, min: 3, topic: tx('Sesgos', 'Bias'), q: tx('¿Qué puede salir mal, aunque la muestra sea grande?', 'What can go wrong, even with a large sample?'), body: () => [
        para(tx('Un <b>sesgo</b> es un error que empuja siempre hacia el mismo lado. No se corrige agregando casos: sólo se obtiene una respuesta equivocada con mayor precisión.', '<b>Bias</b> is an error that always pushes in the same direction. It is not corrected by adding cases: you only get a wrong answer with greater precision.')),
        table([tx('Sesgo', 'Bias'), tx('Qué ocurre', 'What happens'), tx('Ejemplo', 'Example')], [
          [tx('Cobertura', 'Coverage'), tx('Parte de la población no podía ser elegida', 'Part of the population could not be chosen'), tx('Encuestar por internet a personas mayores', 'Surveying older people online')],
          [tx('No respuesta', 'Nonresponse'), tx('Quienes no contestan son distintos de quienes sí', 'Those who do not answer differ from those who do'), tx('Quienes trabajan muchas horas no abren la puerta', 'People who work long hours do not answer the door')],
          [tx('Autoselección', 'Self-selection'), tx('Las personas deciden por sí mismas participar', 'People decide for themselves whether to take part'), tx('Votaciones en redes sociales o en la web de un diario', 'Polls on social media or on a newspaper site')],
          [tx('Deseabilidad social', 'Social desirability'), tx('Se responde lo que se ve bien', 'People answer what looks good'), tx('Declarar que se votó o que se recicla sin haberlo hecho', 'Claiming to have voted or recycled without having done so')],
        ]),
        mistake(tx('creer que una tasa de respuesta baja siempre invalida una encuesta. El problema aparece cuando quienes no responden son distintos <b>en lo que se quiere medir</b>.', 'thinking that a low response rate always invalidates a survey. The problem arises when those who do not respond differ <b>in what you want to measure</b>.')),
      ] },
      { d: 2, min: 2, topic: tx('Un caso histórico', 'A historical case'), q: tx('¿Cómo se equivocó una encuesta con más de 2 millones de respuestas?', 'How did a poll with more than 2 million responses get it wrong?'), body: () => [
        para(tx('En 1936, la revista estadounidense <i>Literary Digest</i> envió unas 10 millones de papeletas para predecir la elección presidencial. Recibió más de 2 millones y anunció que ganaría Alf Landon, con cerca del 57% de los votos.', 'In 1936, the U.S. magazine <i>Literary Digest</i> mailed about 10 million ballots to predict the presidential election. It received more than 2 million and announced that Alf Landon would win, with about 57% of the vote.')),
        para(tx('Franklin D. Roosevelt ganó con cerca del 61%. George Gallup, con una muestra mucho más pequeña, acertó al ganador.', 'Franklin D. Roosevelt won with about 61%. George Gallup, with a much smaller sample, correctly called the winner.')),
        h('ul', { class: 'intro-list' }, [
          tx('<b>Cobertura:</b> las direcciones salieron en buena parte de guías telefónicas y registros de automóviles, que en plena depresión económica dejaban fuera a muchas personas pobres.', '<b>Coverage:</b> the addresses came largely from telephone directories and car registrations, which in the middle of the Depression left out many poor people.'),
          tx('<b>No respuesta:</b> contestó cerca de una de cada cuatro personas, y quienes se oponían a Roosevelt tuvieron más interés en hacerlo.', '<b>Nonresponse:</b> about one in four people replied, and those who opposed Roosevelt were more eager to do so.'),
        ].map((x) => h('li', { html: x }))),
        para(tx('La lección sigue vigente para las grandes bases de datos digitales: <b>importa más cómo llegaron los casos que cuántos son</b>.', 'The lesson still applies to large digital datasets: <b>how the cases got there matters more than how many there are</b>.')),
      ] },
      { d: 2, min: 3, topic: tx('Ponderadores', 'Weights'), q: tx('¿Qué son los ponderadores de una encuesta?', 'What are survey weights?'), body: () => {
        let w = 70; const out = h('div');
        const draw = () => { const m = 100 - w, raw = (w * 60 + m * 40) / 100, wt = 0.51 * 60 + 0.49 * 40; out.innerHTML = '';
          out.append(table([tx('Grupo', 'Group'), tx('En la muestra', 'In the sample'), tx('En la población', 'In the population'), tx('Peso', 'Weight'), tx('Apoya la medida', 'Supports the measure')], [
            [tx('Mujeres', 'Women'), w + '%', '51%', `51 / ${w} = <b>${F(51 / w, 2)}</b>`, '60%'], [tx('Hombres', 'Men'), m + '%', '49%', `49 / ${m} = <b>${F(49 / m, 2)}</b>`, '40%']]),
          h('div', { class: 'stats-row' }, App.stat(tx('Apoyo sin ponderar', 'Unweighted support'), F(raw, 1) + '%'), App.stat(tx('Apoyo ponderado', 'Weighted support'), F(wt, 1) + '%'))); };
        draw();
        return [
          para(tx('Un ponderador indica a cuántas personas "representa" cada caso. Si un grupo quedó sobrerrepresentado, sus respuestas pesan menos; si quedó subrepresentado, pesan más.', 'A weight indicates how many people each case "represents". If a group was overrepresented, its answers count for less; if underrepresented, they count for more.')),
          h('div', { class: 'controls' }, slider({ label: tx('Mujeres en la muestra', 'Women in the sample'), min: 20, max: 85, step: 1, value: w, fmt: (v) => v + '%', onInput: (v) => { w = v; draw(); } })), out,
          para(tx('El resultado ponderado no cambia aunque la muestra se desbalancee. Eso sí, sólo corrige por las variables que se usaron para ponderar, y los pesos muy desiguales aumentan el error estándar.', 'The weighted result does not change even if the sample becomes unbalanced. However, it only corrects for the variables used in the weighting, and very unequal weights increase the standard error.')),
          mistake(tx('analizar una encuesta compleja sin sus ponderadores, o usarlos sin declarar el diseño muestral: la estimación queda bien, pero el error estándar no.', 'analyzing a complex survey without its weights, or using them without declaring the sampling design: the estimate is fine, but the standard error is not.')),
        ];
      } },
      { d: 2, min: 3, topic: tx('Teorema central del límite', 'Central limit theorem'), q: tx(`¿Funciona también con variables asimétricas, como ${S.short}?`, `Does it also work with skewed variables, such as ${S.short}?`), body: () => {
        let n = 1; const host = h('div'), say = h('p', { class: 'readout' }), pop = Themes.skewed(T, 3000, 9), mu = Stats.mean(pop), sd = Stats.sd(pop);
        const draw = () => { const r = Stats.rng(100 + n), ms = Array.from({ length: 3000 }, () => { let t = 0; for (let i = 0; i < n; i++) t += pop[r.int(pop.length)]; return t / n; });
          const se = sd / Math.sqrt(n), lo = Math.max(0, mu - 3.5 * se), hi = mu + 4 * se, nb = 40, bins = App.histogram(ms.filter((v) => v >= lo && v <= hi), lo, hi, nb), k = 3000 * (hi - lo) / nb;
          const c = chart({ x: [lo, hi], y: [0, Math.max(...bins.map((b) => b.n), k * Stats.normPdf(0, 0, se)) * 1.08], h: 240, yTicks: [], m: { t: 12, r: 16, b: 44, l: 16 }, xLabel: n === 1 ? `${S.name} (${S.unit})` : tx(`media de ${n} casos (${S.unit})`, `mean of ${n} cases (${S.unit})`) });
          drawHist(c, bins); c.plot.appendChild(s('path', { class: 'curve strong', d: pathFrom(Array.from({ length: 121 }, (_, i) => { const x = lo + (hi - lo) * i / 120; return [c.X(x), c.Y(k * Stats.normPdf(x, mu, se))]; })) }));
          host.innerHTML = ''; host.appendChild(c.svg);
          const sk = Stats.moments(ms).skew;
          say.innerHTML = tx(`Asimetría de las medias: <b>${F(sk, 2)}</b> (0 = simétrica). `, `Skewness of the means: <b>${F(sk, 2)}</b> (0 = symmetric). `) + (sk > 0.6 ? tx('Todavía se nota la cola derecha.', 'The right tail is still visible.') : sk > 0.25 ? tx('Ya se parece bastante a la curva.', 'It already looks quite like the curve.') : tx('Prácticamente calza con la normal.', 'It practically matches the normal.')); };
        draw();
        return [
          para(tx('Sí. Los datos originales están lejos de ser normales, pero sus <b>medias</b> se acercan a la campana a medida que la muestra crece. Sube n y compruébalo.', 'Yes. The original data are far from normal, but their <b>means</b> approach the bell as the sample grows. Raise n and check.')),
          h('div', { class: 'controls' }, slider({ label: tx('Casos por muestra (n)', 'Cases per sample (n)'), min: 1, max: 100, step: 1, value: n, onInput: (v) => { n = v; draw(); } })), host, say,
          mistake(tx('repetir que "con n = 30 basta". Es una guía razonable para variables no muy asimétricas; con colas muy largas se necesitan más casos.', 'repeating that "n = 30 is enough". It is a reasonable guide for variables that are not very skewed; with very long tails you need more cases.')),
        ];
      } },
      { d: 2, min: 1, topic: tx('Código', 'Code'), q: tx('¿Cómo lo hago en R y en Stata?', 'How do I do it in R and Stata?'), body: () => { const d = tx('encuesta', 'survey_df'), v = Y.v, st = tx('estrato', 'stratum'), pw = tx('peso', 'weight'), cl = T.cluster.v;
        return [code(
          `x <- na.omit(${d}$${v})\nsd(x) / sqrt(length(x))     # ${tx('error estándar', 'standard error')}\nt.test(x)$conf.int          # ${tx('IC 95%', '95% CI')}\n\n# ${tx('Encuesta compleja', 'Complex survey')}\nlibrary(survey)\nd <- svydesign(ids = ~${cl}, strata = ~${st},\n               weights = ~${pw}, data = ${d}, nest = TRUE)\nsvymean(~${v}, d, na.rm = TRUE)`,
          `mean ${v}                  // ${tx('media, EE e IC 95%', 'mean, SE and 95% CI')}\n\n* ${tx('Encuesta compleja', 'Complex survey')}\nsvyset ${cl} [pweight = ${pw}], strata(${st})\nsvy: mean ${v}\nestat effects               // ${tx('efecto de diseño', 'design effect')}`),
        para(tx(`Los nombres <code>${st}</code> y <code>${pw}</code> son ejemplos: el manual de cada encuesta indica cuáles son las variables de diseño.`, `The names <code>${st}</code> and <code>${pw}</code> are examples: each survey's documentation says which are the design variables.`))]; } },
      { d: 3, min: 3, topic: tx('Efecto de diseño', 'Design effect'), q: tx('¿Cuánta precisión se pierde al sortear grupos completos?', 'How much precision is lost by drawing whole groups?'), body: () => {
        let m = 20, rho = 0.1; const N = 2000, row = h('div', { class: 'stats-row' });
        const draw = () => { const d = 1 + (m - 1) * rho; row.innerHTML = ''; row.append(App.stat(tx('Efecto de diseño', 'Design effect'), F(d, 2)), App.stat(tx('Encuestados', 'Respondents'), F(N, 0)), App.stat(tx('Equivalen a', 'Equivalent to'), F(N / d, 0)), App.stat(tx('El EE se multiplica por', 'SE is multiplied by'), F(Math.sqrt(d), 2))); };
        draw();
        return [
          para(tx(`Las personas de un mismo grupo (${T.cluster.n}, por ejemplo) suelen parecerse, así que cada caso adicional del grupo aporta menos información nueva. El <b>efecto de diseño</b> lo resume:`, `People in the same group (${T.cluster.n}, for example) tend to be alike, so each additional case from the group adds less new information. The <b>design effect</b> summarizes this:`)),
          formula([{ t: 'DEFF', title: tx('Efecto de diseño', 'Design effect'), body: tx('Cuántas veces mayor es la varianza respecto de una muestra aleatoria simple del mismo tamaño.', 'How many times larger the variance is compared with a simple random sample of the same size.') }, ' = 1 + (', { t: 'm', title: tx('Casos por grupo', 'Cases per group'), body: tx('Cuántas personas se encuestan en cada conglomerado.', 'How many people are surveyed in each cluster.') }, ' − 1) · ', { t: 'ρ', title: tx('Correlación intraclase', 'Intraclass correlation'), body: tx('Cuánto se parecen entre sí las personas del mismo grupo: 0 = nada; 1 = son idénticas.', 'How alike people in the same group are: 0 = not at all; 1 = identical.') }]),
          h('div', { class: 'controls' }, slider({ label: tx('Casos por grupo (m)', 'Cases per group (m)'), min: 1, max: 50, step: 1, value: m, onInput: (v) => { m = v; draw(); } }), slider({ label: tx('Parecido dentro del grupo (ρ)', 'Similarity within the group (ρ)'), min: 0, max: 0.5, step: 0.01, value: rho, fmt: (v) => F(v, 2), onInput: (v) => { rho = v; draw(); } })), row,
          para(tx('Por eso, con el mismo presupuesto, suele convenir visitar <b>más grupos con menos personas</b> en cada uno. La misma ρ reaparece en los <a href="#multinivel">modelos multinivel</a>.', 'That is why, with the same budget, it is usually better to visit <b>more groups with fewer people</b> in each. The same ρ reappears in <a href="#multinivel">multilevel models</a>.')),
        ]; } },
      { d: 3, min: 2, topic: tx('Población finita', 'Finite population'), q: tx('¿Importa el tamaño de la población?', 'Does the size of the population matter?'), body: () => {
        const n0 = 1.96 ** 2 * 0.25 / 0.03 ** 2, need = (N) => Math.ceil(n0 / (1 + (n0 - 1) / N));
        return [
          para(tx('Casi nunca. Esta es la muestra aleatoria simple necesaria para un margen de error de ±3 puntos (95% de confianza, proporción de 50%):', 'Almost never. This is the simple random sample needed for a margin of error of ±3 points (95% confidence, 50% proportion):')),
          table([tx('Población', 'Population'), tx('Muestra necesaria', 'Sample needed'), tx('% de la población', '% of the population')], [500, 5000, 50000, 1e6, 2e7].map((N) => [F(N, 0), F(need(N), 0), F(need(N) / N * 100, need(N) / N < 0.01 ? 3 : 1) + '%'])),
          para(tx('A partir de unas decenas de miles de personas, la cifra casi no cambia. Es como probar una sopa: si está bien revuelta, basta una cucharada, sea cual sea el tamaño de la olla.', 'Beyond a few tens of thousands of people, the figure barely changes. It is like tasting soup: if it is well stirred, one spoonful is enough, whatever the size of the pot.')),
          para(tx('Cuando la muestra supera cerca del 5% de la población, se puede ajustar el error estándar multiplicándolo por √((N − n) / (N − 1)): la <b>corrección por población finita</b>.', 'When the sample exceeds about 5% of the population, the standard error can be adjusted by multiplying it by √((N − n) / (N − 1)): the <b>finite population correction</b>.')),
        ]; } },
    ];
  };
})();
