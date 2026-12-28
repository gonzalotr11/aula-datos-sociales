(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, dcard, lead, slider, formula, shuffle, register, callout, depth, select, seg, table, hook, steps, fichas, practice, statRow } = App;
  const F = Stats.fmt, P = (x) => Stats.pctFmt(x);

  /** Datos y modelo logit estándar del tema: cat2 ~ x_logit + grupo */
  function fitLogit(T, n = 500) {
    const data = Themes.generate(T, n, Stats.hashStr(T.id + 'logit'));
    const j = T.logit.x;
    const y = data.map((r) => r.c2), x = data.map((r) => r.x[j]), g = data.map((r) => r.g);
    return { data, y, x, g, j, X: T.xs[j], M: Stats.logit(y, [x, g]) };
  }
  App.fitLogit = fitLogit;

  /** 100 personas: las primeras `on` cumplen; las siguientes `extra` se destacan (positivas: se suman; negativas: se pierden). */
  function people(on, extra = 0) {
    const g = s('svg', { class: 'people', viewBox: '0 0 420 112', role: 'img', 'aria-label': tx(`${on + Math.max(0, extra)} de cada 100`, `${on + Math.max(0, extra)} out of 100`) }), a = Math.min(on, on + extra), b = Math.max(on, on + extra);
    for (let i = 0; i < 100; i++) { const c = i < a ? 'on' : i < b ? (extra > 0 ? 'new' : 'lost') : 'off', x = 11 + (i % 20) * 21, y = 5 + Math.floor(i / 20) * 22; g.append(s('circle', { class: 'pp ' + c, cx: x, cy: y + 2, r: 4 }), s('rect', { class: 'pp ' + c, x: x - 5.5, y: y + 7, width: 11, height: 9, rx: 4 })); }
    return g;
  }
  App.people = people;

  // ---------- Para qué sirve ----------
  function hookCard() {
    let x = 3, m = 0; const host = h('div'), say = h('p', { class: 'hook-a' }), pr = (v) => Stats.logistic(-1.6 + 0.35 * v + 0.9 * m);
    const draw = () => { const p = pr(x), q = pr(x + 1); host.innerHTML = ''; host.appendChild(people(Math.round(p * 100))); say.innerHTML = tx(`De cada 100 estudiantes así, <b>${F(p * 100, 0)}</b> quieren ir a la universidad. Con una hora más de estudio serían ${F(q * 100, 0)}: `, `Out of every 100 students like this, <b>${F(p * 100, 0)}</b> want to go to university. With one more hour of study they would be ${F(q * 100, 0)}: `) + (q - p > 0.05 ? tx('un cambio importante, porque todavía hay muchos indecisos.', 'an important change, because many are still undecided.') : tx('un cambio pequeño, porque ya casi todos quieren ir.', 'a small change, because almost all already want to go.')); }; draw();
    return hook({ question: tx('¿Qué aumenta la probabilidad de querer ir a la universidad?', 'What increases the probability of wanting to go to university?'), lead: tx('El resultado es sí o no. Lo que cambia entre las personas es la <b>probabilidad</b> del sí. Modelo imaginario:', 'The outcome is yes or no. What changes between people is the <b>probability</b> of yes. Imaginary model:'),
      visual: h('div', null, h('div', { class: 'controls' }, slider({ label: tx('Horas de estudio por semana', 'Study hours per week'), min: 0, max: 14, step: 1, value: x, onInput: (v) => { x = v; draw(); } })), seg([[0, tx('Madre sin estudios universitarios', 'Mother without a degree')], [1, tx('Madre con estudios universitarios', 'Mother with a degree')]], 0, (v) => { m = +v; draw(); }, 'wrap'), host, say),
      others: [tx('¿Quiénes tienen más riesgo de abandonar los estudios?', 'Who is at greater risk of dropping out?'), tx('¿Cuánto influye la edad en votar o no votar?', 'How much does age influence voting or not voting?'), tx('¿Qué significa que el "odds ratio" sea 2?', 'What does it mean that the "odds ratio" is 2?')] });
  }

  // ---------- Odds sin fórmulas ----------
  function oddsCard() {
    let k = 9; const N = 12, host = h('div'), R = statRow(), say = h('p', { class: 'readout big' }), gcd = (a, b) => (b ? gcd(b, a % b) : a);
    const draw = () => { const q = N - k, d = gcd(k, q), o = k / q, sv = s('svg', { class: 'people', viewBox: '0 0 420 62', role: 'img', 'aria-label': tx(`${k} sí, ${q} no`, `${k} yes, ${q} no`) }); for (let i = 0; i < N; i++) { const c = i < k ? 'on' : 'off', x = 22 + i * 34; sv.append(s('circle', { class: 'pp ' + c, cx: x, cy: 14, r: 8 }), s('rect', { class: 'pp ' + c, x: x - 11, y: 25, width: 22, height: 26, rx: 8 })); } host.innerHTML = ''; host.appendChild(sv);
      R.set([tx('Probabilidad: sí ÷ total', 'Probability: yes ÷ total'), `${k}/12 = ${F(k / N * 100, 0)}%`], [tx('Odds: sí ÷ no', 'Odds: yes ÷ no'), `${k}/${q} = ${F(o, 2)}`]);
      say.innerHTML = o === 1 ? tx('Los odds son <b>1 a 1</b>: tantos sí como no. Es lo mismo que una probabilidad de 50%.', 'The odds are <b>1 to 1</b>: as many yes as no. It is the same as a probability of 50%.') : o > 1 ? tx(`Los odds son <b>${k / d} a ${q / d}</b>: por cada ${q / d === 1 ? 'persona' : q / d + ' personas'} que no, hay ${k / d} que sí.`, `The odds are <b>${k / d} to ${q / d}</b>: for every ${q / d === 1 ? 'person' : q / d + ' people'} who says no, there are ${k / d} who say yes.`) : tx(`Los odds son <b>${k / d} a ${q / d}</b>, menores que 1: hay más no que sí.`, `The odds are <b>${k / d} to ${q / d}</b>, below 1: there are more no than yes.`); }; draw();
    return dcard(1, tx('Odds sin fórmulas', 'Odds without formulas'), lead(tx('La regresión logística habla en <b>odds</b>, otra forma de expresar qué tan esperable es algo. La probabilidad compara los sí con <b>el total</b>; los odds comparan los sí con <b>los no</b>.', 'Logistic regression speaks in <b>odds</b>, another way of expressing how likely something is. Probability compares the yes with <b>the total</b>; odds compare the yes with <b>the no</b>.')),
      h('div', { class: 'controls' }, slider({ label: tx('De 12 personas, ¿cuántas dicen que sí?', 'Out of 12 people, how many say yes?'), min: 1, max: 11, step: 1, value: k, onInput: (v) => { k = v; draw(); } })), host, R.el, say);
  }

  // ---------- Leer un OR ----------
  function orCard() {
    let or = 2, p0 = 0.5; const host = h('div'), R = statRow(), say = h('p', { class: 'readout big' }), OR = [0.25, 0.33, 0.5, 0.6, 0.75, 0.9, 1, 1.1, 1.25, 1.5, 2, 3, 4, 6]; let ix = 10;
    const draw = () => { or = OR[ix]; const o = p0 / (1 - p0) * or, p1 = o / (1 + o), a = Math.round(p0 * 100), b = Math.round(p1 * 100), r = p1 / p0; host.innerHTML = ''; host.appendChild(people(a, b - a)); R.set([tx('Probabilidad inicial', 'Starting probability'), F(p0 * 100, 0) + '%'], [tx('Probabilidad final', 'Final probability'), F(p1 * 100, 0) + '%'], [tx('Odds: se multiplican por', 'Odds: multiplied by'), F(or, 2)], [tx('Probabilidad: se multiplica por', 'Probability: multiplied by'), F(r, 2)]);
      say.innerHTML = (or === 1 ? tx('<b>OR = 1: no hay diferencia.</b>', '<b>OR = 1: there is no difference.</b>') : or > 1 ? tx(`<b>OR mayor que 1: aumenta.</b> Los odds suben ${F((or - 1) * 100, 0)}%. `, `<b>OR above 1: it increases.</b> The odds go up by ${F((or - 1) * 100, 0)}%. `) + (r > or * 0.93 ? tx('Como el resultado es poco frecuente, aquí la probabilidad se multiplica casi por lo mismo.', 'Because the outcome is uncommon, here the probability is multiplied by almost the same amount.') : tx(`Pero la probabilidad <b>no</b> se multiplica por ${F(or, 2)}, sino por ${F(r, 2)}.`, `But the probability is <b>not</b> multiplied by ${F(or, 2)}, but by ${F(r, 2)}.`)) : tx(`<b>OR menor que 1: disminuye.</b> Los odds bajan ${F((1 - or) * 100, 0)}% (1 − ${F(or, 2)}). También puedes darlo vuelta: 1 ÷ ${F(or, 2)} = ${F(1 / or, 2)}, así que los odds del otro grupo son ${F(1 / or, 2)} veces mayores.`, `<b>OR below 1: it decreases.</b> The odds go down by ${F((1 - or) * 100, 0)}% (1 − ${F(or, 2)}). You can also flip it: 1 ÷ ${F(or, 2)} = ${F(1 / or, 2)}, so the odds of the other group are ${F(1 / or, 2)} times higher.`)); }; draw();
    return dcard(1, tx('Un OR de 2 no significa "el doble de probable"', 'An OR of 2 does not mean "twice as likely"'), lead(tx('El <b>odds ratio</b> (OR) dice por cuánto se multiplican los odds. Cuánto cambia la probabilidad depende de dónde se parte. Prueba el mismo OR con distintos puntos de partida.', 'The <b>odds ratio</b> (OR) says by how much the odds are multiplied. How much the probability changes depends on where you start. Try the same OR with different starting points.')),
      h('div', { class: 'controls' }, slider({ label: 'Odds ratio', min: 0, max: OR.length - 1, step: 1, value: ix, fmt: (v) => F(OR[v], 2), onInput: (v) => { ix = v; draw(); } }), slider({ label: tx('Probabilidad inicial', 'Starting probability'), min: 0.02, max: 0.9, step: 0.02, value: p0, fmt: (v) => F(v * 100, 0) + '%', onInput: (v) => { p0 = v; draw(); } })), host, R.el, say,
      callout('warn', tx('Es el error más común al leer regresiones logísticas. Escribe "los <b>odds</b> se duplican", o informa las probabilidades.', 'This is the most common mistake when reading logistic regressions. Write "the <b>odds</b> double", or report the probabilities.')));
  }

  const stepsCard = () => steps({ lead: tx('Con calculadora basta. La tecla e<sup>x</sup> deshace el logaritmo.', 'A calculator is enough. The e<sup>x</sup> key undoes the logarithm.'), tabs: [
    { label: tx('De la ecuación a una probabilidad', 'From the equation to a probability'), intro: tx('<b>log-odds = −2 + 0,3 × horas + 0,8 × madre universitaria</b>. Una estudiante cuya madre tiene título estudia 5 horas.', '<b>log-odds = −2 + 0.3 × hours + 0.8 × mother with a degree</b>. A student whose mother has a degree studies 5 hours.'), steps: [
      { t: tx('Reemplaza.', 'Substitute.'), r: tx('−2 + 0,3 × 5 + 0,8 × 1 = <b>0,3</b>', '−2 + 0.3 × 5 + 0.8 × 1 = <b>0.3</b>') },
      { t: tx('Convierte a odds con e<sup>x</sup>.', 'Convert to odds with e<sup>x</sup>.'), r: tx('e<sup>0,3</sup> = <b>1,35</b>', 'e<sup>0.3</sup> = <b>1.35</b>') },
      { t: tx('Convierte a probabilidad: odds ÷ (1 + odds).', 'Convert to probability: odds ÷ (1 + odds).'), r: tx('1,35 / 2,35 = <b>57%</b>', '1.35 / 2.35 = <b>57%</b>') },
      { t: tx('Repite para alguien igual, pero sin madre universitaria.', 'Repeat for someone identical, but whose mother has no degree.'), r: tx('−0,5 → e<sup>−0,5</sup> = 0,61 → 0,61 / 1,61 = <b>38%</b>', '−0.5 → e<sup>−0.5</sup> = 0.61 → 0.61 / 1.61 = <b>38%</b>') },
      { t: tx('Compara.', 'Compare.'), r: tx('OR = e<sup>0,8</sup> = 2,23. La probabilidad sube 19 puntos porcentuales: se multiplica por 1,5, no por 2,23.', 'OR = e<sup>0.8</sup> = 2.23. The probability rises by 19 percentage points: it is multiplied by 1.5, not by 2.23.') }] },
    { label: tx('Un OR desde una tabla', 'An OR from a table'), intro: tx('Con tutoría aprueban <b>60 de 100</b>. Sin tutoría, <b>40 de 100</b>.', 'With tutoring, <b>60 out of 100</b> pass. Without it, <b>40 out of 100</b>.'), steps: [
      { t: tx('Odds con tutoría.', 'Odds with tutoring.'), r: tx('60 / 40 = <b>1,5</b>', '60 / 40 = <b>1.5</b>') }, { t: tx('Odds sin tutoría.', 'Odds without tutoring.'), r: tx('40 / 60 = <b>0,67</b>', '40 / 60 = <b>0.67</b>') },
      { t: tx('Divide.', 'Divide.'), r: tx('OR = 1,5 / 0,67 = <b>2,25</b>', 'OR = 1.5 / 0.67 = <b>2.25</b>') },
      { t: tx('Compáralo con las probabilidades.', 'Compare it with the probabilities.'), r: tx('60% / 40% = 1,5 veces, o <b>20 puntos porcentuales</b> más. Las tres cifras describen los mismos datos.', '60% / 40% = 1.5 times, or <b>20 percentage points</b> more. All three figures describe the same data.') }] },
    { label: tx('Un OR menor que 1', 'An OR below 1'), intro: tx('En un modelo sobre abandonar los estudios, "tener beca" tiene coeficiente <b>−0,51</b>.', 'In a model of dropping out, "having a scholarship" has a coefficient of <b>−0.51</b>.'), steps: [
      { t: tx('Mira el signo.', 'Look at the sign.'), r: tx('Negativo: la beca se asocia con <b>menos</b> abandono.', 'Negative: the scholarship is associated with <b>less</b> dropping out.') }, { t: tx('Calcula el OR.', 'Calculate the OR.'), r: tx('e<sup>−0,51</sup> = <b>0,60</b>', 'e<sup>−0.51</sup> = <b>0.60</b>') },
      { t: tx('Exprésalo como porcentaje.', 'Express it as a percentage.'), r: tx('1 − 0,60 = 0,40: los odds de abandonar son <b>40% menores</b>. No es "un 60% menos".', '1 − 0.60 = 0.40: the odds of dropping out are <b>40% lower</b>. It is not "60% lower".') },
      { t: tx('Si sin beca abandona el 20%, ¿cuánto sería con beca?', 'If 20% drop out without a scholarship, how many would with one?'), r: tx('Odds: 0,20 / 0,80 = 0,25. Por 0,60 = 0,15. Probabilidad: 0,15 / 1,15 = <b>13%</b>.', 'Odds: 0.20 / 0.80 = 0.25. Times 0.60 = 0.15. Probability: 0.15 / 1.15 = <b>13%</b>.') }] }] });

  register({
    hook: hookCard,
    id: 'logit',
    subtitle: (T) => tx(`Cuando la variable que queremos explicar es <b>sí/no</b> —por ejemplo, <b>${T.cat2.event}</b>— la regresión lineal no sirve bien. La regresión logística modela la <b>probabilidad</b> de que ocurra.`, `When the variable we want to explain is <b>yes/no</b> —for example, <b>${T.cat2.event}</b>— linear regression does not work well. Logistic regression models the <b>probability</b> that it occurs.`),
    render(el, T) {
      const { y, x, g, X, M } = fitLogit(T);
      const yes = T.cat2.yes, ev = T.cat2.event;
      const [b0, b1, b2] = M.beta;
      const L = Stats.ols(y, [x]);
      const xl = Math.min(...x), xh = Math.max(...x);

      // ---- 1. ¿Por qué no una recta? ----
      const c = chart({ x: [xl, xh], y: [-0.25, 1.25], h: 340, xLabel: X.name.includes('(') ? X.name : `${X.name} (${X.unit})`, yLabel: `P(${ev})`, yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%' });
      c.plot.appendChild(s('rect', { class: 'impossible', x: c.X(xl), width: c.X(xh) - c.X(xl), y: c.Y(1.25), height: c.Y(1) - c.Y(1.25), tip: { tag: tx('Zona imposible', 'Impossible zone'), title: tx('Probabilidades mayores a 100%', 'Probabilities above 100%'), body: tx('Ninguna probabilidad puede superar 1. Si un modelo predice valores aquí, está mal especificado.', 'No probability can exceed 1. If a model predicts values here, it is misspecified.') } }));
      c.plot.appendChild(s('rect', { class: 'impossible', x: c.X(xl), width: c.X(xh) - c.X(xl), y: c.Y(0), height: c.Y(-0.25) - c.Y(0), tip: { tag: tx('Zona imposible', 'Impossible zone'), title: tx('Probabilidades negativas', 'Negative probabilities'), body: tx('Tampoco existen probabilidades bajo 0.', 'Probabilities below 0 do not exist either.') } }));
      const jr = Stats.rng(5);
      x.forEach((v, i) => c.plot.appendChild(s('circle', { class: 'pt faint ' + (y[i] ? 'gb' : 'ga'), cx: c.X(v), cy: c.Y(y[i]) + (jr() - 0.5) * 18, r: 2.4 })));
      // proporciones por tramos
      const order = x.map((v, i) => i).sort((a, b) => x[a] - x[b]), nb = 10;
      for (let k = 0; k < nb; k++) {
        const idx = order.slice(Math.floor(k * order.length / nb), Math.floor((k + 1) * order.length / nb));
        const mxv = Stats.mean(idx.map((i) => x[i])), pv = Stats.mean(idx.map((i) => y[i]));
        c.plot.appendChild(s('circle', { class: 'bin-pt', cx: c.X(mxv), cy: c.Y(pv), r: 6, tip: { tag: tx('Proporción observada', 'Observed proportion'), title: `${P(pv)}${tx(' con ', ' with ')}${ev}`, body: tx(`Entre los ${idx.length} casos con ${X.short} cercano a ${F(mxv, 1)}, el ${P(pv)} cumple "${ev}". Estos puntos muestran la <b>forma real</b> de la relación.`, `Among the ${idx.length} cases with ${X.short} close to ${F(mxv, 1)}, ${P(pv)} meet "${ev}". These points show the <b>real shape</b> of the relationship.`) } }));
      }
      c.plot.appendChild(s('line', { class: 'reg-simple', x1: c.X(xl), x2: c.X(xh), y1: c.Y(L.beta[0] + L.beta[1] * xl), y2: c.Y(L.beta[0] + L.beta[1] * xh),
        tip: { tag: tx('Modelo de probabilidad lineal', 'Linear probability model'), title: tx('Una recta (MCO) sobre una variable 0/1', 'A straight line (OLS) on a 0/1 variable'), body: tx(`Sencilla de interpretar, pero puede predecir probabilidades bajo 0% o sobre 100% en los extremos (aquí entre ${P(L.beta[0] + L.beta[1] * Math.min(xl, xh))} y ${P(L.beta[0] + L.beta[1] * Math.max(xl, xh))}), y supone que el efecto es igual en todo el rango.`, `Easy to interpret, but it can predict probabilities below 0% or above 100% at the extremes (here between ${P(L.beta[0] + L.beta[1] * Math.min(xl, xh))} and ${P(L.beta[0] + L.beta[1] * Math.max(xl, xh))}), and it assumes the effect is the same across the whole range.`) } }));
      const curve = []; for (let i = 0; i <= 160; i++) { const xv = xl + (xh - xl) * i / 160; curve.push([c.X(xv), c.Y(Stats.logistic(b0 + b1 * xv + b2 * 0.5))]); }
      c.plot.appendChild(s('path', { d: pathFrom(curve), class: 'logit-curve', tip: { tag: tx('Regresión logística', 'Logistic regression'), title: tx('Curva en forma de S', 'S-shaped curve'), body: tx('Siempre queda entre 0 y 1. Es más empinada en el centro (donde p ≈ 50%) y se aplana en los extremos: un mismo cambio en X mueve más la probabilidad cuando esta está cerca de 50%.', 'It always stays between 0 and 1. It is steeper in the middle (where p ≈ 50%) and flattens at the extremes: the same change in X moves the probability more when it is close to 50%.') } }));
      el.appendChild(depth(1, card(tx('¿Por qué no usar una recta?', 'Why not use a straight line?'),
        lead(tx(`Cada punto es una persona: arriba quienes cumplen "${ev}" (1), abajo quienes no (0). Los círculos grandes muestran la proporción real por tramos de ${X.short}. Compara la <span class="key-dash">recta</span> con la <span class="key-logit">curva logística</span>.`, `Each dot is a person: at the top those who meet "${ev}" (1), at the bottom those who do not (0). The large circles show the real proportion by ranges of ${X.short}. Compare the <span class="key-dash">straight line</span> with the <span class="key-logit">logistic curve</span>.`)),
        c.svg, h('div', { class: 'legend' }, h('span', { class: 'lg gb' }, `${T.cat2.yes} (1)`), h('span', { class: 'lg ga' }, `${T.cat2.no} (0)`)))));

      el.appendChild(oddsCard());

      // ---- 2. Probabilidad, odds, log-odds ----
      let p = 0.75;
      const convBox = h('div');
      function drawConv() {
        convBox.innerHTML = '';
        const odds = p / (1 - p), lo = Math.log(odds);
        convBox.appendChild(h('div', { class: 'conv-chain' },
          h('div', { class: 'conv', tip: { tag: tx('Escala 1', 'Scale 1'), title: tx(`Probabilidad = ${P(p)}`, `Probability = ${P(p)}`), body: tx(`De cada 100 ${T.pop.units}, ${F(p * 100, 0)} cumplen "${ev}". Va de 0 a 1.`, `Out of every 100 ${T.pop.units}, ${F(p * 100, 0)} meet "${ev}". It ranges from 0 to 1.`) } }, h('small', null, tx('Probabilidad p', 'Probability p')), h('b', null, F(p, 2))),
          h('span', { class: 'conv-arrow' }, '→ p/(1−p) →'),
          h('div', { class: 'conv', tip: { tag: tx('Escala 2', 'Scale 2'), title: tx(`Odds = ${F(odds, 2)}`, `Odds = ${F(odds, 2)}`), body: tx(`Por cada persona que <b>no</b> cumple, hay ${F(odds, 2)} que sí. ${odds > 1 ? `Es ${F(odds, 2)} veces más probable que ocurra a que no ocurra.` : odds < 1 ? 'Es menos probable que ocurra a que no.' : 'Igual de probable.'} Va de 0 a infinito. (En apuestas: "${F(odds, 1)} a 1").`, `For each person who does <b>not</b> meet it, there are ${F(odds, 2)} who do. ${odds > 1 ? `It is ${F(odds, 2)} times more likely to happen than not to happen.` : odds < 1 ? 'It is less likely to happen than not.' : 'Equally likely.'} It ranges from 0 to infinity. (In betting: "${F(odds, 1)} to 1").`) } }, h('small', null, tx('Odds (chance)', 'Odds')), h('b', null, F(odds, 2))),
          h('span', { class: 'conv-arrow' }, '→ log →'),
          h('div', { class: 'conv', tip: { tag: tx('Escala 3', 'Scale 3'), title: tx(`Log-odds = ${F(lo, 2)}`, `Log-odds = ${F(lo, 2)}`), body: tx('El logaritmo de los odds. Va de −∞ a +∞, igual que el lado derecho de una ecuación de regresión. Por eso la regresión logística modela esta escala: <b>logit(p) = β₀ + β₁X</b>. Log-odds = 0 equivale a p = 50%.', 'The logarithm of the odds. It ranges from −∞ to +∞, just like the right-hand side of a regression equation. That is why logistic regression models this scale: <b>logit(p) = β₀ + β₁X</b>. Log-odds = 0 equals p = 50%.') } }, h('small', null, tx('Log-odds (logit)', 'Log-odds (logit)')), h('b', null, F(lo, 2)))));
        const k = chart({ x: [-5, 5], y: [0, 1], h: 200, xLabel: 'log-odds', yLabel: tx('probabilidad', 'probability'), yTicks: [0, 0.5, 1], yFmt: (v) => F(v * 100, 0) + '%' });
        const pts = []; for (let i = 0; i <= 100; i++) { const z = -5 + i / 10; pts.push([k.X(z), k.Y(Stats.logistic(z))]); }
        k.plot.appendChild(s('path', { d: pathFrom(pts), class: 'logit-curve' }));
        k.plot.appendChild(s('line', { class: 'guide', x1: k.X(lo), x2: k.X(lo), y1: k.Y(0), y2: k.Y(p) }));
        k.plot.appendChild(s('circle', { class: 'ci-point', cx: k.X(Math.max(-5, Math.min(5, lo))), cy: k.Y(p), r: 7, tip: { tag: tx('Función logística', 'Logistic function'), title: `p = 1 / (1 + e<sup>−(${F(lo, 2)})</sup>) = ${F(p, 2)}`, body: tx('La función logística convierte cualquier log-odds en una probabilidad entre 0 y 1.', 'The logistic function converts any log-odds into a probability between 0 and 1.') } }));
        convBox.appendChild(k.svg);
      }
      drawConv();
      el.appendChild(depth(1, card(tx('Tres formas de expresar lo mismo', 'Three ways of expressing the same thing'),
        lead(tx('La regresión logística trabaja con <b>log-odds</b>. Mueve la probabilidad y mira cómo se traduce a odds y log-odds. Pasa el mouse por cada recuadro, o tócalo.', 'Logistic regression works with <b>log-odds</b>. Move the probability and watch how it translates into odds and log-odds. Hover over each box, or tap it.')),
        h('div', { class: 'controls' }, slider({ label: tx('Probabilidad p', 'Probability p'), min: 0.02, max: 0.98, step: 0.01, value: p, fmt: (v) => P(v), onInput: (v) => { p = v; drawConv(); } })),
        convBox)));

      // ---- 3. El modelo ----
      const sigTxt = (pv) => pv < 0.05 ? `${tx('significativo', 'significant')} (p ${pv < 0.001 ? tx('< 0,001', '< 0.001') : '= ' + F(pv, 3)})` : `${tx('no significativo', 'not significant')} (p = ${F(pv, 3)})`;
      const rows = [
        [tx('(Intercepto)', '(Intercept)'), 0, tx(`Log-odds de "${ev}" cuando ${X.short} = 0 y el grupo es ${T.group.a}. Rara vez se interpreta directamente.`, `Log-odds of "${ev}" when ${X.short} = 0 and the group is ${T.group.a}. It is rarely interpreted directly.`)],
        [X.v, 1, tx(`Por cada unidad adicional de ${X.short}, los <b>odds</b> de ${ev} se multiplican por <b>${F(M.or[1], 3)}</b> (${M.or[1] >= 1 ? 'aumentan' : 'disminuyen'} un ${F(Math.abs(M.or[1] - 1) * 100, 1)}%), manteniendo constante ${T.group.name}.`, `For each additional unit of ${X.short}, the <b>odds</b> of ${ev} are multiplied by <b>${F(M.or[1], 3)}</b> (they ${M.or[1] >= 1 ? 'increase' : 'decrease'} by ${F(Math.abs(M.or[1] - 1) * 100, 1)}%), holding ${T.group.name} constant.`)],
        [T.group.v, 2, tx(`Los odds de ${ev} entre ${T.group.b} son <b>${F(M.or[2], 2)} veces</b> los de ${T.group.a}, con igual ${X.short}. ${M.or[2] > 1 ? 'Más chances' : 'Menos chances'} en ${T.group.b}.`, `The odds of ${ev} for ${T.group.b} are <b>${F(M.or[2], 2)} times</b> those of ${T.group.a}, with equal ${X.short}. ${M.or[2] > 1 ? 'Higher chances' : 'Lower chances'} for ${T.group.b}.`)],
      ];
      const tbl = h('table', { class: 'ctab coef-table' },
        h('thead', null, h('tr', null,
          h('th', null, tx('Variable', 'Variable')),
          h('th', { tip: { tag: tx('Columna', 'Column'), title: tx('Coeficiente β (log-odds)', 'Coefficient β (log-odds)'), body: tx('Cambio en el <b>log-odds</b> por unidad de X. El signo indica la dirección: + aumenta la probabilidad, − la reduce. Su magnitud es difícil de interpretar directamente.', 'Change in the <b>log-odds</b> per unit of X. The sign indicates the direction: + increases the probability, − reduces it. Its magnitude is hard to interpret directly.') } }, 'β (log-odds)'),
          h('th', { tip: { tag: tx('Columna', 'Column'), title: tx('Razón de odds (odds ratio, OR) = e^β', 'Odds ratio (OR) = e^β'), body: tx('Cuántas veces se multiplican los odds por cada unidad de X. OR = 1: sin efecto; OR > 1: aumenta; OR < 1: disminuye.', 'How many times the odds are multiplied for each unit of X. OR = 1: no effect; OR > 1: increases; OR < 1: decreases.') } }, 'OR = e^β'),
          h('th', { tip: { tag: tx('Columna', 'Column'), title: tx('Intervalo 95% del OR', '95% interval of the OR'), body: tx('Si no incluye el 1, el efecto es significativo al 5%.', 'If it does not include 1, the effect is significant at 5%.') } }, tx('IC 95% (OR)', '95% CI (OR)')),
          h('th', { tip: { tag: tx('Columna', 'Column'), title: tx('Valor p (prueba z de Wald)', 'p-value (Wald z test)'), body: tx('z = β / error estándar; se compara con la normal.', 'z = β / standard error; compared with the normal.') } }, 'p'))),
        h('tbody', null, rows.map(([name, j, body]) => h('tr', null,
          h('th', null, name),
          h('td', { class: 'num', tip: { tag: tx('Coeficiente', 'Coefficient'), title: `β = ${F(M.beta[j], 3)}`, body: tx(`En la escala de log-odds. e.s. = ${F(M.se[j], 3)}, z = ${F(M.z[j], 2)}.`, `On the log-odds scale. s.e. = ${F(M.se[j], 3)}, z = ${F(M.z[j], 2)}.`) } }, F(M.beta[j], 3)),
          h('td', { class: 'num strong', tip: { tag: tx('Razón de odds', 'Odds ratio'), title: `OR = e^${F(M.beta[j], 3)} = ${F(M.or[j], 3)}`, body } }, F(M.or[j], 3)),
          h('td', { class: 'num', tip: { tag: tx('IC 95%', '95% CI'), title: `${F(Math.exp(M.ci[j][0]), 3)}${tx(' a ', ' to ')}${F(Math.exp(M.ci[j][1]), 3)}`, body: j === 0 ? tx('Para el intercepto se interpreta como odds base.', 'For the intercept it is interpreted as baseline odds.') : (Math.exp(M.ci[j][0]) > 1 || Math.exp(M.ci[j][1]) < 1 ? tx('No incluye el 1: efecto significativo.', 'Does not include 1: significant effect.') : tx('Incluye el 1: no podemos descartar ausencia de efecto.', 'Includes 1: we cannot rule out the absence of an effect.')) } }, `${F(Math.exp(M.ci[j][0]), 2)} – ${F(Math.exp(M.ci[j][1]), 2)}`),
          h('td', { class: 'num', tip: { tag: tx('Valor p', 'p-value'), title: Stats.fmtP(M.pvals[j]), body: tx(`El efecto es ${sigTxt(M.pvals[j])}.`, `The effect is ${sigTxt(M.pvals[j])}.`) } }, Stats.fmtP(M.pvals[j]))))));
      el.appendChild(depth(1, card(tx('El modelo logístico', 'The logistic model'),
        formula([
          { t: `log<span class="frac"><span>p</span><span>1 − p</span></span>`, title: tx('Logit: log-odds de la probabilidad', 'Logit: log-odds of the probability'), body: tx(`p = probabilidad de ${ev}. El lado izquierdo es la escala de log-odds (−∞ a +∞).`, `p = probability of ${ev}. The left-hand side is the log-odds scale (−∞ to +∞).`) }, ' = ',
          { t: `<span class="coef">${F(b0, 2)}</span>`, title: tx('Intercepto β₀', 'Intercept β₀'), body: tx('Log-odds cuando todos los predictores valen 0.', 'Log-odds when all predictors equal 0.') },
          b1 >= 0 ? ' + ' : ' − ', { t: `<span class="coef">${F(Math.abs(b1), 3)}</span>·<span class="var-x">${X.v}</span>`, title: `β₁ = ${F(b1, 3)} → OR = ${F(M.or[1], 3)}`, body: rows[1][2] },
          b2 >= 0 ? ' + ' : ' − ', { t: `<span class="coef">${F(Math.abs(b2), 3)}</span>·<span class="var-x">${T.group.v}</span>`, title: `β₂ = ${F(b2, 3)} → OR = ${F(M.or[2], 2)}`, body: rows[2][2] }], 'eq-big'),
        h('div', { class: 'table-wrap' }, tbl),
        callout('tip', tx('<b>Regla práctica:</b> mira primero el <b>signo</b> de β (¿aumenta o reduce la probabilidad?), luego el <b>OR</b> para la magnitud, y por último el valor p o el intervalo.', '<b>Rule of thumb:</b> first look at the <b>sign</b> of β (does it increase or reduce the probability?), then the <b>OR</b> for the magnitude, and finally the p-value or the interval.')))));

      el.appendChild(orCard());

      // ---- 4. Predicción ----
      let xv = Math.round(X.mean), gv = 0;
      const predBox = h('div');
      function drawPred() {
        predBox.innerHTML = '';
        const lo = b0 + b1 * xv + b2 * gv, odds = Math.exp(lo), pr = Stats.logistic(lo);
        const lo1 = lo + b1, pr1 = Stats.logistic(lo1);
        predBox.appendChild(h('div', { class: 'conv-chain' },
          h('div', { class: 'conv', tip: { tag: tx('Paso 1', 'Step 1'), title: tx('Log-odds predicho', 'Predicted log-odds'), body: `${F(b0, 2)} + ${F(b1, 3)}×${F(xv, 1)} + ${F(b2, 3)}×${gv} = <b>${F(lo, 3)}</b>` } }, h('small', null, 'log-odds'), h('b', null, F(lo, 2))),
          h('span', { class: 'conv-arrow' }, '→ e^ →'),
          h('div', { class: 'conv', tip: { tag: tx('Paso 2', 'Step 2'), title: tx('Odds predichos', 'Predicted odds'), body: `e^${F(lo, 3)} = <b>${F(odds, 3)}</b>` } }, h('small', null, 'odds'), h('b', null, F(odds, 2))),
          h('span', { class: 'conv-arrow' }, '→ odds/(1+odds) →'),
          h('div', { class: 'conv big', tip: { tag: tx('Paso 3', 'Step 3'), title: tx(`Probabilidad predicha = ${P(pr)}`, `Predicted probability = ${P(pr)}`), body: tx(`Para ${T.pop.units} de ${T.group.name} "${gv ? T.group.b : T.group.a}" con ${X.short} = ${F(xv, 1)}, la probabilidad estimada de ${ev} es <b>${P(pr)}</b>.`, `For ${T.pop.units} with ${T.group.name} "${gv ? T.group.b : T.group.a}" and ${X.short} = ${F(xv, 1)}, the estimated probability of ${ev} is <b>${P(pr)}</b>.`) } }, h('small', null, tx('probabilidad', 'probability')), h('b', null, P(pr)))));
        predBox.appendChild(callout('note', tx(`Si ${X.short} sube 1 unidad (a ${F(xv + 1, 1)}), la probabilidad pasa de ${P(pr)} a <b>${P(pr1)}</b>: un cambio de <b>${F((pr1 - pr) * 100, 2)} puntos porcentuales</b>. Mueve el control: el OR es siempre ${F(M.or[1], 3)}, pero el cambio en probabilidad <b>depende del punto de partida</b>. Esto se profundiza en el <a href="#efectosmarg">módulo 4.2 de efectos marginales</a>.`, `If ${X.short} goes up 1 unit (to ${F(xv + 1, 1)}), the probability goes from ${P(pr)} to <b>${P(pr1)}</b>: a change of <b>${F((pr1 - pr) * 100, 2)} percentage points</b>. Move the control: the OR is always ${F(M.or[1], 3)}, but the change in probability <b>depends on the starting point</b>. This is explored further in <a href="#efectosmarg">module 4.2 on marginal effects</a>.`)));
      }
      drawPred();
      el.appendChild(depth(1, card(tx('De coeficientes a probabilidades', 'From coefficients to probabilities'),
        lead(tx('Los coeficientes están en log-odds, pero lo que solemos querer comunicar son probabilidades. Elige un perfil y sigue la cadena de transformaciones.', 'The coefficients are in log-odds, but what we usually want to communicate are probabilities. Choose a profile and follow the chain of transformations.')),
        h('div', { class: 'controls' },
          slider({ label: X.short, min: Math.floor(xl), max: Math.ceil(xh), step: X.dec ? 0.5 : 1, value: xv, fmt: (v) => F(v, 1), onInput: (v) => { xv = v; drawPred(); } }),
          h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, T.group.name), select([{ value: '0', label: T.group.a }, { value: '1', label: T.group.b }], '0', (v) => { gv = +v; drawPred(); }))),
        predBox)));

      // ---- 5. Detalle técnico ----
      const ML = () => [
        lead(tx('A diferencia de MCO, no hay residuos que minimizar. Se buscan los β que hacen <b>más probables los datos observados</b> (máxima verosimilitud), mediante un algoritmo iterativo.', 'Unlike OLS, there are no residuals to minimize. We look for the β that make <b>the observed data most probable</b> (maximum likelihood), using an iterative algorithm.')),
        h('div', { class: 'stats-row' },
          App.stat(tx('Log-verosimilitud', 'Log-likelihood'), F(M.ll, 1), { tag: tx('Estimación', 'Estimation'), title: 'log L', body: tx('Suma de log(p̂) para quienes tienen 1 y log(1 − p̂) para quienes tienen 0. Mientras más cerca de 0, mejor el ajuste.', 'Sum of log(p̂) for those with 1 and log(1 − p̂) for those with 0. The closer to 0, the better the fit.') }),
          App.stat(tx('Devianza residual', 'Residual deviance'), F(M.deviance, 1), { tag: tx('Ajuste', 'Fit'), title: '−2 log L', body: tx('Equivalente "logit" de la suma de residuos al cuadrado. Comparar con la devianza nula indica cuánto mejora el modelo.', 'The "logit" equivalent of the sum of squared residuals. Comparing it with the null deviance shows how much the model improves.') }),
          App.stat(tx('Devianza nula', 'Null deviance'), F(M.nullDeviance, 1), { tag: tx('Ajuste', 'Fit'), title: tx('Modelo sólo con intercepto', 'Intercept-only model'), body: tx('La devianza de un modelo que predice la misma probabilidad para todos.', 'The deviance of a model that predicts the same probability for everyone.') }),
          App.stat(tx('Pseudo-R² (McFadden)', 'Pseudo-R² (McFadden)'), F(M.pseudoR2, 3), { tag: tx('Ajuste', 'Fit'), title: '1 − log L / log L₀', body: tx('No es un "porcentaje de varianza explicada" como el R² lineal. Valores entre 0,2 y 0,4 ya indican un ajuste muy bueno.', 'It is not a "percentage of variance explained" like the linear R². Values between 0.2 and 0.4 already indicate a very good fit.') }),
          App.stat('AIC', F(M.aic, 1), { tag: tx('Comparación de modelos', 'Model comparison'), title: tx('Criterio de información de Akaike', 'Akaike information criterion'), body: tx('Devianza + 2 × número de parámetros. Sirve para comparar modelos: menor AIC = mejor equilibrio entre ajuste y simplicidad.', 'Deviance + 2 × number of parameters. Used to compare models: lower AIC = better balance between fit and simplicity.') }))];

      const or = M.or[2];
      const EX = { type: 'opt', title: tx('Interpretar un OR', 'Interpret an OR'),
        question: tx(`En el modelo, la razón de odds de <b>${T.group.v}</b> (${T.group.b} vs. ${T.group.a}) es <b>${F(or, 2)}</b>. ¿Qué significa?`, `In the model, the odds ratio of <b>${T.group.v}</b> (${T.group.b} vs. ${T.group.a}) is <b>${F(or, 2)}</b>. What does it mean?`),
        options: shuffle([
          { text: tx(`Los odds de ${ev} en ${T.group.b} son ${F(or, 2)} veces los de ${T.group.a}, con igual ${X.short}.`, `The odds of ${ev} for ${T.group.b} are ${F(or, 2)} times those of ${T.group.a}, with equal ${X.short}.`), correct: true, why: tx('El OR compara <b>odds</b>, no probabilidades, y es un efecto ajustado por los demás predictores.', 'The OR compares <b>odds</b>, not probabilities, and it is an effect adjusted for the other predictors.') },
          { text: tx(`La probabilidad de ${ev} es ${F(or, 2)} veces mayor en ${T.group.b}.`, `The probability of ${ev} is ${F(or, 2)} times higher for ${T.group.b}.`), why: tx('Error muy común: el OR multiplica <b>odds</b>, no probabilidades. Sólo se parecen cuando el evento es poco frecuente.', 'A very common mistake: the OR multiplies <b>odds</b>, not probabilities. They are only similar when the event is rare.') },
          { text: tx(`La probabilidad de ${ev} en ${T.group.b} es ${F(or, 2)}%.`, `The probability of ${ev} for ${T.group.b} is ${F(or, 2)}%.`), why: tx('El OR no es una probabilidad.', 'The OR is not a probability.') },
          { text: tx(`${T.group.b} tiene ${F(Math.abs(b2), 2)} puntos porcentuales ${b2 > 0 ? 'más' : 'menos'} de probabilidad.`, `${T.group.b} have ${F(Math.abs(b2), 2)} percentage points ${b2 > 0 ? 'more' : 'less'} probability.`), why: tx('Ese número es β en log-odds, no un cambio en puntos porcentuales.', 'That number is β in log-odds, not a change in percentage points.') },
        ], 51) };
      el.append(stepsCard(), fichas(Fichas.logit(T, { ML })), practice([
        { type: 'num', title: tx('De probabilidad a odds', 'From probability to odds'), question: tx('La probabilidad de que una persona vote es <b>80%</b>. ¿Cuáles son sus odds?', 'The probability that a person votes is <b>80%</b>. What are the odds?'), answer: 4, hint: 'p ÷ (1 − p)', why: tx('0,80 / 0,20 = 4: cuatro a uno.', '0.80 / 0.20 = 4: four to one.'), wrong: [[0.8, tx('Esa es la probabilidad.', 'That is the probability.')], [0.25, tx('Dividiste al revés: esos son los odds de no votar.', 'You divided the other way around: those are the odds of not voting.')]] },
        EX,
        { type: 'num', title: tx('Leer un OR menor que 1', 'Read an OR below 1'), question: tx('En un modelo sobre la probabilidad de fumar, el OR de "hacer deporte" es <b>0,70</b>. ¿En qué porcentaje son <b>menores</b> los odds de fumar entre quienes hacen deporte?', 'In a model of the probability of smoking, the OR for "playing sports" is <b>0.70</b>. By what percentage are the odds of smoking <b>lower</b> among those who play sports?'), answer: 30, unit: '%', hint: '(1 − OR) × 100', why: '(1 − ' + F(0.7, 2) + ') × 100 = 30%.', wrong: [[70, tx('0,70 es lo que queda, no lo que baja.', '0.70 is what remains, not what is lost.')], [0.3, tx('Vas bien: exprésalo en porcentaje.', 'You are on track: express it as a percentage.')]] },
        { type: 'opt', title: tx('Ubicar el cero', 'Locate zero'), question: tx('El modelo predice log-odds = <b>0</b> para una persona. ¿Cuál es su probabilidad?', 'The model predicts log-odds = <b>0</b> for a person. What is their probability?'), options: shuffle([{ text: '50%', correct: true, why: tx('e⁰ = 1: odds de uno a uno, es decir, 50%.', 'e⁰ = 1: odds of one to one, that is, 50%.') }, { text: '0%', why: tx('Una probabilidad de 0% tendría log-odds de −∞.', 'A probability of 0% would have log-odds of −∞.') }, { text: '1%', why: tx('El 1 corresponde a los odds, no a la probabilidad.', 'The 1 corresponds to the odds, not to the probability.') }], 52) },
        { type: 'opt', title: tx('Corregir una noticia', 'Correct a news story'), question: tx('En un estudio, 60% de los hombres y 75% de las mujeres apoya una medida. El OR es 2. Un titular dice: "Las mujeres tienen el doble de probabilidad de apoyarla". ¿Cómo lo corriges?', 'In a study, 60% of men and 75% of women support a measure. The OR is 2. A headline says: "Women are twice as likely to support it". How do you correct it?'), options: shuffle([{ text: tx('"El apoyo es 15 puntos porcentuales mayor entre las mujeres".', '"Support is 15 percentage points higher among women".'), correct: true, why: tx('75% es 1,25 veces 60%. Lo que se duplica son los odds: de 1,5 a 3.', '75% is 1.25 times 60%. What doubles is the odds: from 1.5 to 3.') }, { text: tx('Está bien: el OR es 2.', 'It is fine: the OR is 2.'), why: tx('El doble de 60% sería 120%, que es imposible.', 'Twice 60% would be 120%, which is impossible.') }, { text: tx('"Las mujeres la apoyan 2% más".', '"Women support it 2% more".'), why: tx('El OR no es un porcentaje.', 'The OR is not a percentage.') }], 53) },
      ]));
    },
  });
})();
