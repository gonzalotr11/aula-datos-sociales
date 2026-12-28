/* =========================================================
   Fichas "Para saber más" de 1.1 Describir una variable.
   d: 2 = profundiza, 3 = detalle técnico. body se ejecuta al abrir.
   ========================================================= */
(function () {
  'use strict';
  const { h, s, chart, pathFrom, para, mistake, table, code, seg, slider, button, drawHist, drawBox, vline } = App;
  const F = Stats.fmt;
  window.Fichas = window.Fichas || {};

  Fichas.distribuciones = (T, { sv }) => {
    const Y = T.y, S = T.skew, fs = (v) => F(v, S.dec), fy = (v) => F(v, Y.dec);
    return [
      { d: 2, min: 2, topic: tx('Boxplot e histograma', 'Boxplot and histogram'), q: tx('¿Qué puede esconder un boxplot?', 'What can a boxplot hide?'), body: () => {
        const host = h('div');
        const draw = (k) => {
          const v = App.shapeData(k), c = App.miniHist(v, 170), b = Stats.boxStats(v);
          const d = chart({ w: 480, h: 56, m: { t: 4, r: 12, b: 4, l: 12 }, x: [0, 100], y: [0, 1], xTicks: [], yTicks: [] });
          drawBox(d, b, 28, 30); host.innerHTML = ''; host.append(d.svg, c.svg);
        };
        draw('sim');
        return [
          para(tx('El boxplot resume, y al resumir oculta. Su principal punto ciego son <b>los cerros</b>: una distribución con dos grupos bien separados produce una caja que parece normal, sólo que más ancha.', 'A boxplot summarizes, and summarizing hides things. Its main blind spot is <b>humps</b>: a distribution with two well-separated groups produces a box that looks normal, only wider.')),
          seg([['sim', tx('Un cerro', 'One hump')], ['bim', tx('Dos cerros', 'Two humps')]], 'sim', draw), host,
          para(tx('En "Dos cerros", la mediana cae donde casi no hay casos. El boxplot no lo avisa; el histograma, sí. Por eso conviene mirar ambos: <b>histograma para conocer una variable, boxplots para comparar grupos</b>.', 'In "Two humps", the median falls where there are almost no cases. The boxplot gives no warning; the histogram does. That is why it is worth looking at both: <b>a histogram to get to know a variable, boxplots to compare groups</b>.')),
          mistake(tx('publicar sólo el boxplot sin haber mirado antes el histograma.', 'publishing only the boxplot without having looked at the histogram first.')),
        ];
      } },
      { d: 2, min: 3, topic: tx('Comparar grupos', 'Comparing groups'), q: tx(`¿Cómo comparo ${Y.short} entre grupos?`, `How do I compare ${Y.short} across groups?`), body: () => {
        const rows = Themes.generate(T, 600), Lv = T.cat1.levels, G = Lv.map((_, i) => Stats.boxStats(rows.filter((r) => r.c1 === i).map((r) => r.y)));
        const lo = Math.min(...rows.map((r) => r.y)), hi = Math.max(...rows.map((r) => r.y)), k = Lv.length;
        const c = chart({ h: 70 + 62 * k, m: { t: 10, r: 16, b: 44, l: 120 }, x: [lo, hi], y: [0, k], yTicks: Lv.map((_, i) => k - i - 0.5), yFmt: (v) => Lv[Math.round(k - v - 0.5)], xLabel: `${Y.name} (${Y.unit})` });
        G.forEach((b, i) => drawBox(c, b, c.Y(k - i - 0.5), 34, { tips: { box: { tag: Lv[i], title: tx(`Mediana ${fy(b.med)}`, `Median ${fy(b.med)}`), body: tx(`La mitad central está entre ${fy(b.q1)} y ${fy(b.q3)}.`, `The middle half is between ${fy(b.q1)} and ${fy(b.q3)}.`) } } }));
        const ord = G.map((b, i) => [b.med, Lv[i]]).sort((a, b) => b[0] - a[0]);
        return [
          para(tx(`Se dibuja un boxplot por grupo sobre el mismo eje. Aquí, ${Y.short} según ${T.cat1.name}:`, `Draw one boxplot per group on the same axis. Here, ${Y.short} by ${T.cat1.name}:`)), c.svg,
          h('ol', { class: 'intro-list' }, [
            tx(`<b>Compara las medianas.</b> La más alta es la de "${ord[0][1]}" (${fy(ord[0][0])}) y la más baja, la de "${ord[k - 1][1]}" (${fy(ord[k - 1][0])}).`, `<b>Compare the medians.</b> The highest is "${ord[0][1]}" (${fy(ord[0][0])}) and the lowest is "${ord[k - 1][1]}" (${fy(ord[k - 1][0])}).`),
            tx('<b>Mira cuánto se superponen las cajas.</b> Aquí se superponen bastante: saber el grupo de una persona no permite adivinar bien su valor.', '<b>See how much the boxes overlap.</b> Here they overlap a lot: knowing a person\'s group does not let you guess their value well.'),
            tx('<b>Compara los anchos.</b> Una caja más ancha indica un grupo más heterogéneo.', '<b>Compare the widths.</b> A wider box indicates a more heterogeneous group.'),
          ].map((x) => h('li', { html: x }))),
          mistake(tx('concluir que la diferencia es "significativa" sólo por mirar los boxplots. Para eso están las pruebas: la <a href="#ttest">t de Student</a> con dos grupos y el <a href="#anova">ANOVA</a> con tres o más.', 'concluding that the difference is "significant" just by looking at the boxplots. That is what tests are for: <a href="#ttest">Student\'s t-test</a> with two groups and <a href="#anova">ANOVA</a> with three or more.')),
        ];
      } },
      { d: 2, min: 3, topic: tx('Valores atípicos', 'Outliers'), q: tx('¿Qué hago con un valor atípico?', 'What do I do with an outlier?'), body: () => [
        para(tx('Un valor atípico es un caso muy alejado del resto. La regla de 1,5 × RIC sólo lo <b>señala</b>; la decisión depende de por qué está ahí.', 'An outlier is a case far away from the rest. The 1.5 × IQR rule only <b>flags</b> it; what to do depends on why it is there.')),
        table([tx('¿Qué es?', 'What is it?'), tx('Ejemplo', 'Example'), tx('Qué hacer', 'What to do')], [
          [tx('Un error', 'An error'), tx('Edad: 230 años', 'Age: 230 years'), tx('Corregirlo con la fuente original. Si no se puede, tratarlo como dato perdido', 'Correct it using the original source. If that is not possible, treat it as missing')],
          [tx('Alguien fuera de la población', 'Someone outside the population'), tx('Una empresa en una encuesta de hogares', 'A company in a household survey'), tx('Excluirlo y explicarlo', 'Exclude it and explain why')],
          [tx('Un caso real y extremo', 'A real, extreme case'), tx('El hogar más rico de la muestra', 'The richest household in the sample'), tx('<b>Mantenerlo</b>. Usar mediana y RIC, o mostrar resultados con y sin él', '<b>Keep it</b>. Use the median and IQR, or show results with and without it')],
        ]),
        para(tx(`En variables asimétricas como ${S.short}, tener varios puntos fuera de los bigotes es <b>normal</b>: es la cola, no un problema de los datos.`, `In skewed variables such as ${S.short}, having several dots beyond the whiskers is <b>normal</b>: it is the tail, not a problem with the data.`)),
        mistake(tx('eliminar los atípicos por costumbre, o porque así "sale" el resultado. Toda exclusión se decide con una razón y se informa.', 'deleting outliers out of habit, or because the result "works" that way. Every exclusion needs a reason and must be reported.')),
      ] },
      { d: 2, min: 2, topic: tx('Medidas resistentes', 'Resistant measures'), q: tx('¿Qué medidas aguantan un caso extremo?', 'Which measures can withstand an extreme case?'), body: () => {
        const A = App.SLEEP, B = A.map((v) => (v === 10 ? 24 : v)), row = (n, fn, d = 1) => [n, F(fn(A), d), F(fn(B), d)];
        const res = tx('Sí', 'Yes'), no = 'No';
        const rows = [
          [...row(tx('Media', 'Mean'), Stats.mean), no], [...row(tx('Mediana', 'Median'), (v) => Stats.quantile(v, 0.5)), res],
          [...row(tx('Rango', 'Range'), (v) => Math.max(...v) - Math.min(...v)), no], [...row(tx('Desviación estándar', 'Standard deviation'), Stats.sd), no],
          [...row(tx('Rango intercuartílico', 'Interquartile range'), (v) => Stats.boxStats(v).iqr), res],
        ];
        return [
          para(tx('Volvamos a las 8 personas y sus horas de sueño. Supongamos que quien durmió 10 horas quedó mal anotado con <b>24</b>. ¿Cuánto cambia cada medida?', 'Back to the 8 people and their hours of sleep. Suppose the person who slept 10 hours was wrongly recorded as <b>24</b>. How much does each measure change?')),
          table([tx('Medida', 'Measure'), tx('Dato correcto (10)', 'Correct value (10)'), tx('Con el error (24)', 'With the error (24)'), tx('¿Resiste?', 'Resistant?')], rows),
          para(tx('La mediana y el RIC dependen del <b>orden</b> de los casos, no de cuán lejos está el último. La media y la desviación estándar usan la distancia de todos, así que un caso basta para moverlas.', 'The median and the IQR depend on the <b>order</b> of the cases, not on how far away the last one is. The mean and the standard deviation use everyone\'s distance, so a single case is enough to move them.')),
          para(tx('Por eso se informan en pareja: <b>media con desviación estándar</b>, o <b>mediana con rango intercuartílico</b>.', 'That is why they are reported in pairs: <b>mean with standard deviation</b>, or <b>median with interquartile range</b>.')),
        ];
      } },
      { d: 2, min: 2, topic: tx('Coeficiente de variación', 'Coefficient of variation'), q: tx('¿Cómo comparo la dispersión de variables con unidades distintas?', 'How do I compare the spread of variables with different units?'), body: () => {
        const rows = Themes.generate(T, 600), X = Themes.ratioX(T), vars = [[X.short, X.unit, rows.map((r) => r.x[X.i]), X.dec], [S.short, S.unit, sv, S.dec]];
        const out = vars.map(([n, u, v, d]) => [n, `${F(Stats.mean(v), d)} ${u}`, `${F(Stats.sd(v), d)} ${u}`, `<b>${F(Stats.sd(v) / Stats.mean(v) * 100, 0)}%</b>`]);
        const cv = vars.map((x) => Stats.sd(x[2]) / Stats.mean(x[2])), top = cv[0] > cv[1] ? 0 : 1;
        return [
          para(tx('Las desviaciones estándar tienen unidades, así que no se pueden comparar directamente. El <b>coeficiente de variación</b> divide la desviación estándar por la media y la expresa como porcentaje.', 'Standard deviations have units, so they cannot be compared directly. The <b>coefficient of variation</b> divides the standard deviation by the mean and expresses it as a percentage.')),
          table([tx('Variable', 'Variable'), tx('Media', 'Mean'), tx('Desv. estándar', 'Std. deviation'), tx('Coef. de variación', 'Coef. of variation')], out),
          para(tx(`En términos relativos, los casos difieren más entre sí en <b>${vars[top][0]}</b>.`, `In relative terms, cases differ more from each other in <b>${vars[top][0]}</b>.`)),
          mistake(tx('usarlo cuando el cero es arbitrario (temperatura en °C, un puntaje de prueba o un índice de actitudes) o cuando la media está cerca de cero. Sólo tiene sentido pleno si cero significa "nada", como en ingreso, tiempo o distancia.', 'using it when zero is arbitrary (temperature in °C, a test score or an attitude index) or when the mean is close to zero. It only makes full sense if zero means "nothing", as with income, time or distance.')),
        ];
      } },
      { d: 2, min: 4, topic: tx('Curva de Lorenz y Gini', 'Lorenz curve and Gini'), q: tx('¿Cómo se mide la desigualdad?', 'How is inequality measured?'), body: () => {
        let sg = S.sigma; const host = h('div'), out = h('div');
        const zs = Array.from({ length: 200 }, (_, i) => Stats.normInv((i + 0.5) / 200));
        const draw = () => {
          const v = zs.map((z) => S.median * Math.exp(sg * z)), L = Stats.lorenz(v), top10 = 1 - L.pts[180][1], ratio = Stats.quantile(v, 0.9) / Stats.quantile(v, 0.1);
          const c = chart({ w: 480, h: 330, x: [0, 1], y: [0, 1], xLabel: tx('% de casos, del más bajo al más alto', '% of cases, from lowest to highest'), yLabel: tx('% del total que reúnen', '% of the total they hold'), xFmt: (x) => F(x * 100, 0) + '%', yFmt: (x) => F(x * 100, 0) + '%' });
          const P = L.pts.map((q) => [c.X(q[0]), c.Y(q[1])]);
          c.plot.append(s('path', { class: 'lorenz-area', d: pathFrom(P) + 'Z' }), s('line', { class: 'curve', x1: c.X(0), y1: c.Y(0), x2: c.X(1), y2: c.Y(1) }), s('path', { class: 'curve strong', d: pathFrom(P) }), s('text', { class: 'vl-label', x: c.X(0.42), y: c.Y(0.5) }, tx('igualdad total', 'perfect equality'))) ;
          host.innerHTML = ''; host.appendChild(c.svg);
          out.innerHTML = '';
          out.appendChild(h('div', { class: 'stats-row' }, App.stat('Gini', F(L.gini, 2)), App.stat(tx('Razón P90/P10', 'P90/P10 ratio'), F(ratio, 1)), App.stat(tx('Reúne el 10% más alto', 'Held by the top 10%'), F(top10 * 100, 0) + '%')));
        };
        draw();
        return [
          para(tx(`Ordenamos los casos de menor a mayor ${S.short} y vamos sumando. La <b>curva de Lorenz</b> muestra qué parte del total reúne cada porcentaje de casos. Si todos tuvieran lo mismo, sería la línea diagonal.`, `Sort the cases from lowest to highest ${S.short} and keep adding up. The <b>Lorenz curve</b> shows what share of the total each percentage of cases holds. If everyone had the same, it would be the diagonal line.`)),
          h('div', { class: 'controls' }, slider({ label: tx('Desigualdad', 'Inequality'), min: 0.05, max: 1.6, step: 0.05, value: sg, fmt: (v) => (v < 0.4 ? tx('baja', 'low') : v < 0.9 ? tx('media', 'medium') : tx('alta', 'high')), onInput: (v) => { sg = v; draw(); } })),
          host, out,
          h('ul', { class: 'intro-list' }, [
            tx('<b>Gini:</b> el área entre la diagonal y la curva, dividida por toda el área bajo la diagonal. Va de 0 (igualdad total) a 1 (un solo caso lo tiene todo).', '<b>Gini:</b> the area between the diagonal and the curve, divided by the whole area under the diagonal. It goes from 0 (perfect equality) to 1 (a single case has everything).'),
            tx('<b>Razón P90/P10:</b> cuántas veces el valor del percentil 90 contiene al del percentil 10. Es fácil de comunicar, pero ignora los extremos.', '<b>P90/P10 ratio:</b> how many times larger the 90th percentile is than the 10th. It is easy to communicate, but ignores the extremes.'),
          ].map((x) => h('li', { html: x }))),
          mistake(tx('creer que un mismo Gini implica la misma situación. Dos países pueden tener igual Gini con formas de desigualdad muy distintas: una concentrada arriba y otra abajo.', 'thinking that the same Gini implies the same situation. Two countries can have an equal Gini with very different kinds of inequality: one concentrated at the top and the other at the bottom.')),
        ];
      } },
      { d: 2, min: 1, topic: tx('Código', 'Code'), q: tx('¿Cómo lo hago en R y en Stata?', 'How do I do it in R and Stata?'), body: () => {
        const v = S.v, d = tx('encuesta', 'survey');
        return [code(
          tx(`summary(${d}$${v})            # mín, Q1, mediana, media, Q3, máx\nsd(${d}$${v}, na.rm = TRUE)\nIQR(${d}$${v}, na.rm = TRUE)\nquantile(${d}$${v}, c(.1, .9), na.rm = TRUE)\nhist(${d}$${v}, breaks = 30)\nboxplot(${v} ~ ${T.cat1.v}, data = ${d})`, `summary(${d}$${v})            # min, Q1, median, mean, Q3, max\nsd(${d}$${v}, na.rm = TRUE)\nIQR(${d}$${v}, na.rm = TRUE)\nquantile(${d}$${v}, c(.1, .9), na.rm = TRUE)\nhist(${d}$${v}, breaks = 30)\nboxplot(${v} ~ ${T.cat1.v}, data = ${d})`),
          tx(`summarize ${v}, detail\ncentile ${v}, centile(10 90)\nhistogram ${v}, bin(30)\ngraph box ${v}, over(${T.cat1.v})\ntabstat ${v}, by(${T.cat1.v}) ///\n    stat(n mean sd median iqr)`, `summarize ${v}, detail\ncentile ${v}, centile(10 90)\nhistogram ${v}, bin(30)\ngraph box ${v}, over(${T.cat1.v})\ntabstat ${v}, by(${T.cat1.v}) ///\n    stat(n mean sd median iqr)`)),
        para(tx('En R, <code>na.rm = TRUE</code> indica que se ignoren los datos perdidos. Sin eso, un solo dato perdido hace que el resultado sea <code>NA</code> o que la función falle.', 'In R, <code>na.rm = TRUE</code> tells the function to ignore missing data. Without it, a single missing value makes the result <code>NA</code> or makes the function fail.'))];
      } },
      { d: 3, min: 3, topic: tx('Asimetría y curtosis', 'Skewness and kurtosis'), q: tx('¿Se puede medir la forma con un número?', 'Can shape be measured with a number?'), body: () => {
        const names = { der: tx('Asimétrica a la derecha', 'Right-skewed'), sim: tx('Simétrica', 'Symmetric'), izq: tx('Asimétrica a la izquierda', 'Left-skewed'), bim: tx('Dos cerros', 'Two humps') };
        return [
          para(tx('Sí, con dos coeficientes que promedian los puntajes z elevados a una potencia:', 'Yes, with two coefficients that average the z-scores raised to a power:')),
          App.formula([{ t: tx('asimetría', 'skewness'), title: tx('Coeficiente de asimetría', 'Skewness coefficient'), body: tx('0 si es simétrica; positivo si la cola está a la derecha; negativo si está a la izquierda.', '0 if symmetric; positive if the tail is on the right; negative if it is on the left.') }, ' = ', { t: '<span class="frac"><span>1</span><span>n</span></span> Σ z<sup>3</sup>', title: tx('Promedio de z al cubo', 'Average of z cubed'), body: tx('El cubo conserva el signo y agranda las distancias grandes: por eso manda la cola más larga. Aquí z se calcula con la desviación estándar que divide por n.', 'The cube keeps the sign and magnifies large distances: that is why the longer tail dominates. Here z uses the standard deviation that divides by n.') }]),
          App.formula([{ t: tx('exceso de curtosis', 'excess kurtosis'), title: tx('Exceso de curtosis', 'Excess kurtosis'), body: tx('0 en la normal; positivo si las colas son más pesadas.', '0 for the normal; positive if the tails are heavier.') }, ' = ', { t: '<span class="frac"><span>1</span><span>n</span></span> Σ z<sup>4</sup>', title: tx('Promedio de z a la cuarta', 'Average of z to the fourth'), body: tx('La cuarta potencia hace que casi todo el resultado dependa de los casos extremos.', 'The fourth power makes almost all of the result depend on the extreme cases.') }, ' − 3']),
          table([tx('Forma', 'Shape'), tx('Asimetría', 'Skewness'), tx('Exceso de curtosis', 'Excess kurtosis')], Object.keys(names).map((k) => { const m = Stats.moments(App.shapeData(k)); return [names[k], F(m.skew, 2), F(m.kurt, 2)]; })),
          para(tx('La curtosis habla de las <b>colas</b>, no de qué tan "puntiaguda" es la curva, como dicen muchos manuales. Fíjate también en la última fila: los dos cerros tienen asimetría cercana a cero, igual que la simétrica. Ningún coeficiente reemplaza al gráfico.', 'Kurtosis is about the <b>tails</b>, not about how "peaked" the curve is, as many textbooks say. Also look at the last row: the two humps have skewness close to zero, just like the symmetric one. No coefficient replaces the plot.')),
          mistake(tx('comparar valores entre programas sin mirar la definición. Stata informa la curtosis sin restar 3 (la normal vale 3), y otros aplican correcciones por tamaño muestral.', 'comparing values across software without checking the definition. Stata reports kurtosis without subtracting 3 (the normal equals 3), and others apply sample-size corrections.')),
        ];
      } },
      { d: 3, min: 3, topic: tx('Varianza muestral', 'Sample variance'), q: tx('¿Por qué se divide por n − 1 y no por n?', 'Why divide by n − 1 and not by n?'), body: () => {
        let n = 5; const host = h('div'), sig2 = 100;
        const draw = () => {
          const r = Stats.rng(77 + n), R = 4000; let a = 0, b = 0;
          for (let i = 0; i < R; i++) { const v = Array.from({ length: n }, () => r.normal(50, 10)), m = Stats.mean(v), ss = Stats.sum(v.map((x) => (x - m) ** 2)); a += ss / n; b += ss / (n - 1); }
          host.innerHTML = '';
          host.appendChild(table([tx('Se divide por', 'Dividing by'), tx('Varianza promedio obtenida', 'Average variance obtained'), tx('Valor real', 'True value')], [['n', F(a / R, 1), F(sig2, 0)], ['n − 1', F(b / R, 1), F(sig2, 0)]]));
        };
        draw();
        return [
          para(tx('Queremos la varianza de la <b>población</b>, pero medimos las distancias respecto de la media de la <b>muestra</b>. Esa media está siempre lo más cerca posible de los propios datos, así que las distancias salen un poco más cortas de lo que deberían. Dividir por n − 1 lo corrige.', 'We want the variance of the <b>population</b>, but we measure distances from the mean of the <b>sample</b>. That mean is always as close as possible to its own data, so the distances come out a little shorter than they should. Dividing by n − 1 corrects this.')),
          para(tx('Compruébalo: sacamos 4.000 muestras de una población con varianza 100 y promediamos lo que da cada fórmula.', 'Check it: we draw 4,000 samples from a population with variance 100 and average what each formula gives.')),
          h('div', { class: 'controls' }, slider({ label: tx('Tamaño de cada muestra (n)', 'Size of each sample (n)'), min: 2, max: 60, step: 1, value: n, onInput: (v) => { n = v; draw(); } })), host,
          para(tx('Con muestras grandes la diferencia casi desaparece. Otra forma de decirlo: al calcular la media se "gasta" un dato, y quedan n − 1 <b>grados de libertad</b>. Esa idea vuelve en casi todas las pruebas.', 'With large samples the difference almost disappears. Another way to say it: calculating the mean "uses up" one piece of data, leaving n − 1 <b>degrees of freedom</b>. That idea returns in almost every test.')),
        ];
      } },
      { d: 3, min: 2, topic: tx('Métodos para calcular percentiles', 'Methods for calculating percentiles'), q: tx('¿Por qué R, Stata y Excel dan cuartiles distintos?', 'Why do R, Stata and Excel give different quartiles?'), body: () => {
        const v = [...App.SLEEP].sort((a, b) => a - b), at = (pos) => { const i = Math.floor(pos); return v[i - 1] + (pos - i) * (v[Math.min(i, v.length - 1)] - v[i - 1]); };
        const st = (p) => { const k = v.length * p; return Number.isInteger(k) ? (v[k - 1] + v[k]) / 2 : v[Math.ceil(k) - 1]; };
        const row = (n, a, b) => [n, F(a, 2), F(b, 2), F(b - a, 2)];
        return [
          para(tx('Porque un percentil suele caer <b>entre dos casos</b>, y hay varias maneras razonables de elegir el valor intermedio. R ofrece nueve. Con las 8 horas de sueño del ejemplo (4, 5, 6, 7, 7, 8, 9, 10):', 'Because a percentile often falls <b>between two cases</b>, and there are several reasonable ways to choose the value in between. R offers nine. With the 8 hours of sleep from the example (4, 5, 6, 7, 7, 8, 9, 10):')),
          table([tx('Método', 'Method'), 'Q1', 'Q3', tx('RIC', 'IQR')], [
            row(tx('R (por defecto) · Excel CUARTIL.INC', 'R (default) · Excel QUARTILE.INC'), Stats.quantile(v, 0.25), Stats.quantile(v, 0.75)),
            row('Stata (summarize, detail)', st(0.25), st(0.75)),
            row(tx('Excel CUARTIL.EXC', 'Excel QUARTILE.EXC'), at((v.length + 1) * 0.25), at((v.length + 1) * 0.75)),
          ]),
          para(tx('El cálculo a mano de este módulo (la mediana de cada mitad) coincide aquí con Stata. Los gráficos del sitio usan el método de R. Con cientos de casos, las diferencias son insignificantes.', 'The hand calculation in this module (the median of each half) matches Stata here. The charts on this site use R\'s method. With hundreds of cases, the differences are negligible.')),
          mistake(tx('pensar que uno de los programas está equivocado. Basta con informar qué software se usó.', 'thinking that one of the programs is wrong. It is enough to report which software was used.')),
        ];
      } },
    ];
  };
})();
