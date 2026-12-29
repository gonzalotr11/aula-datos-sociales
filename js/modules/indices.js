/* =========================================================
   6.1 Índices y confiabilidad: de varias preguntas a un número.
   Usa los cuestionarios de js/escalas.js.
   ========================================================= */
(function () {
  'use strict';
  const { h, s, chart, lead, slider, formula, shuffle, register, callout, dcard, hook, steps, fichas, practice, judge, table, statRow, seg } = App;
  const F = Stats.fmt, E = window.Escalas;
  const code = (j) => tx('P', 'Q') + (j + 1);

  /** Lista de preguntas con su código. */
  const itemList = (D, idx) => h('ul', { class: 'it-list' }, idx.map((j) => h('li', null, h('b', null, code(j)), h('span', null, D.items[j].t, D.items[j].rev ? h('em', { class: 'it-rev' }, tx('al revés', 'reversed')) : null))));
  App.itemList = itemList; App.itemCode = code;

  // ---------- Para qué sirve ----------
  function hookCard(T) {
    const D = E.data(T), ans = [4, 5, 4, 2], say = h('p', { class: 'readout big', role: 'status' });
    const draw = () => { const v = ans.map((a, j) => (D.items[j].rev ? 6 - a : a)), m = Stats.mean(v);
      say.innerHTML = tx(`La última afirmación va en sentido contrario, así que el ${ans[3]} cuenta como 6 − ${ans[3]} = <b>${v[3]}</b>. Promedio: (${v.join(' + ')}) / 4 = <b>${F(m, 2)}</b> en una escala de 1 a 5.`, `The last statement points the opposite way, so the ${ans[3]} counts as 6 − ${ans[3]} = <b>${v[3]}</b>. Mean: (${v.join(' + ')}) / 4 = <b>${F(m, 2)}</b> on a scale from 1 to 5.`); };
    const rows = ans.map((a, j) => h('div', { class: 'it-ask' }, h('span', null, D.items[j].t), seg([1, 2, 3, 4, 5].map((k) => [k, String(k)]), a, (k) => { ans[j] = +k; draw(); })));
    draw();
    return hook({ question: tx('¿Cómo convierto cuatro preguntas en un solo número?', 'How do I turn four questions into a single number?'),
      lead: tx(`Una encuesta quiere medir <b>${D.dims[0].toLowerCase()}</b>. Ninguna pregunta basta por sí sola, así que hace cuatro. Responde tú, de 1 (muy en desacuerdo) a 5 (muy de acuerdo).`, `A survey wants to measure <b>${D.dims[0].toLowerCase()}</b>. No single question is enough, so it asks four. Answer them yourself, from 1 (strongly disagree) to 5 (strongly agree).`),
      visual: h('div', null, h('div', { class: 'it-asks' }, rows), say),
      others: [tx('¿Puedo sumar estas preguntas o miden cosas distintas?', 'Can I add these questions up, or do they measure different things?'), tx('¿Qué tan confiable es el puntaje que obtengo?', 'How reliable is the score I obtain?'), tx('¿Qué hago con quien dejó una pregunta sin responder?', 'What do I do with someone who left a question unanswered?')] });
  }

  // ---------- De las respuestas al índice ----------
  function indexCard(D) {
    const host = h('div'), who = [3, 11, 24, 37, 52, 68];
    const draw = (st) => {
      host.innerHTML = '';
      const inv = st > 0, src = inv ? D.X : D.raw, idx = D.X[0].map((_, i) => Stats.mean([0, 1, 2, 3].map((j) => D.X[j][i])));
      const head = ['', ...[0, 1, 2, 3].map((j) => code(j) + (j === 3 && inv ? tx(' inv.', ' rev.') : ''))]; if (st === 2) head.push(tx('Índice', 'Index'));
      host.appendChild(table(head, who.map((i, n) => { const r = [tx('Persona ', 'Person ') + (n + 1), ...[0, 1, 2, 3].map((j) => (j === 3 && inv ? `<b class="it-hot">${src[j][i]}</b>` : String(src[j][i])))]; if (st === 2) r.push(`<b>${F(idx[i], 2)}</b>`); return r; })));
      host.appendChild(h('p', { class: 'readout big', html: [
        tx(`Así llegan los datos. Mira ${code(3)}: está redactada en sentido contrario, por lo que un número alto significa <b>menos</b> de lo que queremos medir.`, `This is how the data arrive. Look at ${code(3)}: it is worded in the opposite direction, so a high number means <b>less</b> of what we want to measure.`),
        tx('Se invierte con <b>6 − respuesta</b> (el máximo más el mínimo, menos la respuesta). El 5 pasa a 1, el 4 a 2 y el 3 queda igual. Ahora en las cuatro un número alto significa lo mismo.', 'It is reversed with <b>6 − answer</b> (the maximum plus the minimum, minus the answer). A 5 becomes 1, a 4 becomes 2 and a 3 stays the same. Now a high number means the same in all four.'),
        tx('Se promedian las cuatro columnas. El promedio conserva la escala original, de 1 a 5, y por eso es más fácil de leer que una suma de 4 a 20.', 'The four columns are averaged. The mean keeps the original scale, from 1 to 5, which makes it easier to read than a sum from 4 to 20.')][st] }));
      if (st === 2) {
        const vals = Array.from({ length: 17 }, (_, k) => 1 + k / 4), bins = vals.map((v) => ({ x0: v - 0.125, x1: v + 0.125, v, n: idx.filter((x) => Math.abs(x - v) < 0.01).length }));
        const c = chart({ x: [0.8, 5.2], y: [0, Math.max(...bins.map((b) => b.n)) * 1.1], h: 250, xTicks: [1, 2, 3, 4, 5], xLabel: tx(`índice de ${D.dims[0].toLowerCase()}`, `${D.dims[0].toLowerCase()} index`), yLabel: tx('personas', 'people') });
        App.drawHist(c, bins, { tip: (b) => ({ tag: tx('Índice', 'Index'), title: F(b.v, 2), body: tx(`${b.n} de ${D.n} personas`, `${b.n} of ${D.n} people`) }) });
        host.append(c.svg, h('p', { html: tx(`Con cuatro preguntas de 5 opciones el índice puede tomar 17 valores distintos. Media ${F(Stats.mean(idx), 2)}, desviación estándar ${F(Stats.sd(idx), 2)} (${D.n} casos).`, `With four 5-option questions the index can take 17 different values. Mean ${F(Stats.mean(idx), 2)}, standard deviation ${F(Stats.sd(idx), 2)} (${D.n} cases).`) }));
      }
    };
    draw(0);
    return dcard(1, tx('De las respuestas al índice, en tres pasos', 'From answers to index, in three steps'), lead(tx('Sigue los tres pasos con seis personas de una encuesta simulada.', 'Follow the three steps with six people from a simulated survey.')), itemList(D, [0, 1, 2, 3]),
      seg([[0, tx('1. Respuestas', '1. Answers')], [1, tx('2. Invertir', '2. Reverse')], [2, tx('3. Promediar', '3. Average')]], 0, (v) => draw(+v), 'wrap'), host);
  }

  // ---------- Alfa de Cronbach ----------
  const verdict = (a) => (a < 0.5 ? tx('muy baja', 'very low') : a < 0.7 ? tx('baja', 'low') : a < 0.8 ? tx('aceptable', 'acceptable') : a < 0.95 ? tx('buena', 'good') : tx('tan alta que hace pensar en preguntas repetidas', 'so high that it suggests redundant questions'));
  function alphaCard(D) {
    const on = new Set([0, 1, 2, 3]); let inv = true;
    const R = statRow(), body = h('div'), say = h('p', { class: 'readout big', role: 'status' });
    const draw = () => {
      const src = inv ? D.X : D.raw, ids = [...on].sort((a, b) => a - b), cols = ids.map((j) => src[j]), a = E.alpha(cols);
      body.innerHTML = '';
      const cell = (j) => { if (!on.has(j) || ids.length < 2) return ['–', '–']; const rest = ids.filter((k) => k !== j).map((k) => src[k]); return [F(Stats.corr(src[j], E.rowSum(rest)), 2), rest.length > 1 ? F(E.alpha(rest), 2) : '–']; };
      const t = table([tx('Pregunta', 'Question'), tx('Correlación con el resto', 'Correlation with the rest'), tx('Alfa si se quita', 'Alpha if dropped')], D.items.map((it, j) => ['', ...cell(j)]));
      [...t.querySelectorAll('tbody tr')].forEach((r, j) => {
        r.classList.toggle('it-off', !on.has(j));
        const inp = h('input', { type: 'checkbox', checked: on.has(j) ? 'checked' : null, onchange: () => { if (on.has(j)) on.delete(j); else on.add(j); draw(); body.querySelectorAll('input')[j].focus({ preventScroll: true }); } });
        r.firstChild.appendChild(h('label', { class: 'it-check' }, inp, h('span', null, h('b', null, code(j) + ' '), D.items[j].t, D.items[j].rev ? h('em', { class: 'it-rev' }, inv ? tx('invertida', 'reversed') : tx('sin invertir', 'not reversed')) : null)));
      });
      body.appendChild(t);
      if (ids.length < 2) { R.set([tx('Preguntas', 'Questions'), ids.length], [tx('Correlación media', 'Mean correlation'), '–'], [tx('Alfa', 'Alpha'), '–']); say.innerHTML = tx('Marca al menos dos preguntas: alfa mide cómo se relacionan entre sí.', 'Tick at least two questions: alpha measures how they relate to each other.'); return; }
      R.set([tx('Preguntas', 'Questions'), ids.length], [tx('Correlación media', 'Mean correlation'), F(E.meanR(E.corrM(cols)), 2)], [tx('Alfa', 'Alpha'), F(a, 2)]);
      const nA = ids.filter((j) => j < 4).length, nB = ids.length - nA;
      say.innerHTML = tx(`Confiabilidad <b>${verdict(a)}</b>. `, `Reliability is <b>${verdict(a)}</b>. `) + (!inv && on.has(3) ? tx(`${code(3)} va contra las demás y tiene correlación negativa con el resto. Antes de eliminar una pregunta así, revisa si faltó invertirla.`, `${code(3)} runs against the others and has a negative correlation with the rest. Before dropping a question like this, check whether you forgot to reverse it.`)
        : nA && nB ? (a >= 0.7 ? tx(`Fíjate: mezclaste preguntas sobre dos temas (${D.dims[0].toLowerCase()} y ${D.dims[1].toLowerCase()}) y alfa sigue pareciendo aceptable. <b>Alfa no comprueba que todas midan lo mismo.</b>`, `Notice: you mixed questions on two topics (${D.dims[0].toLowerCase()} and ${D.dims[1].toLowerCase()}) and alpha still looks acceptable. <b>Alpha does not check that they all measure the same thing.</b>`)
          : tx(`Mezclaste dos temas (${D.dims[0].toLowerCase()} y ${D.dims[1].toLowerCase()}) y las preguntas ya no se mueven juntas.`, `You mixed two topics (${D.dims[0].toLowerCase()} and ${D.dims[1].toLowerCase()}) and the questions no longer move together.`))
          : ids.length < 4 ? tx('Con menos preguntas, alfa tiende a bajar aunque las que quedan sean buenas.', 'With fewer questions, alpha tends to fall even if the remaining ones are good.') : tx('Quien responde alto en una tiende a responder alto en las otras: por eso tiene sentido resumirlas.', 'People who answer high on one tend to answer high on the others: that is why summarizing them makes sense.'));
    };
    draw();
    return dcard(1, tx('Alfa de Cronbach: ¿van juntas las preguntas?', "Cronbach's alpha: do the questions go together?"),
      lead(tx('Alfa resume qué tan <b>consistentes</b> son las respuestas entre sí. Suele estar entre 0 y 1: crece cuando las preguntas se correlacionan más y también cuando son más.', 'Alpha summarizes how <b>consistent</b> the answers are with each other. It usually lies between 0 and 1: it grows when the questions correlate more strongly and also when there are more of them.')),
      h('ul', null, [tx(`Deja ${code(3)} sin invertir y mira qué le pasa a alfa.`, `Leave ${code(3)} unreversed and see what happens to alpha.`), tx('Quita una pregunta y compara con la última columna.', 'Remove a question and compare with the last column.'), tx(`Agrega las cuatro de abajo, que tratan de otro tema: ${D.dims[1].toLowerCase()}.`, `Add the four at the bottom, which are about another topic: ${D.dims[1].toLowerCase()}.`)].map((x) => h('li', null, x))),
      seg([['1', tx('Con la inversión hecha', 'With reversal done')], ['0', tx('Sin invertir', 'Without reversing')]], '1', (v) => { inv = v === '1'; draw(); }, 'wrap'), R.el, say, body,
      callout('note', tx('<b>Valores de referencia:</b> suele pedirse 0,70 o más para investigar grupos y 0,90 o más para decidir sobre una persona, como en una prueba de selección. Son costumbres, no límites exactos.', '<b>Reference values:</b> 0.70 or more is usually required for research on groups and 0.90 or more for decisions about an individual, as in a selection test. These are conventions, not exact cutoffs.')));
  }

  // ---------- De qué depende ----------
  function growCard() {
    let k = 4, r = 0.3; const host = h('div'), say = h('p', { class: 'readout big' }), al = (n, q) => n * q / (1 + (n - 1) * q);
    const draw = () => {
      const c = chart({ x: [1, 20], y: [0, 1], h: 290, xTicks: [2, 5, 10, 15, 20], yTicks: [0, 0.25, 0.5, 0.75, 1], xLabel: tx('número de preguntas', 'number of questions'), yLabel: tx('alfa', 'alpha') });
      App.curveOf(c, (n) => al(n, r), 1, 20);
      c.plot.appendChild(s('line', { x1: c.X(1), x2: c.X(20), y1: c.Y(0.7), y2: c.Y(0.7), stroke: '#8a86a3', 'stroke-dasharray': '5 5' }));
      c.plot.appendChild(s('text', { class: 'vl-label', x: c.X(20) - 4, y: c.Y(0.7) + 16, 'text-anchor': 'end' }, F(0.7, 1)));
      c.plot.appendChild(s('circle', { cx: c.X(k), cy: c.Y(al(k, r)), r: 8, fill: '#FF5A3C', tip: { tag: tx('Alfa', 'Alpha'), title: F(al(k, r), 2), body: tx(`${k} preguntas con correlación media ${F(r, 2)}`, `${k} questions with mean correlation ${F(r, 2)}`) } }));
      host.innerHTML = ''; host.appendChild(c.svg);
      say.innerHTML = tx(`${k} preguntas con correlación media de ${F(r, 2)} dan un alfa de <b>${F(al(k, r), 2)}</b>. `, `${k} questions with a mean correlation of ${F(r, 2)} give an alpha of <b>${F(al(k, r), 2)}</b>. `) + (r <= 0.2 && al(k, r) >= 0.7 ? tx('Alfa se ve bien sólo porque hay muchas preguntas: entre ellas casi no se relacionan.', 'Alpha looks good only because there are many questions: they are barely related to each other.') : r >= 0.6 && al(k, r) >= 0.9 ? tx('Con correlaciones tan altas, algunas preguntas podrían estar repitiendo lo mismo.', 'With correlations this high, some questions may be repeating the same thing.') : '');
    };
    draw();
    return dcard(2, tx('De qué depende alfa', 'What alpha depends on'), lead(tx('Dos cuestionarios pueden tener el mismo alfa por razones muy distintas. Mueve ambos controles.', 'Two questionnaires can have the same alpha for very different reasons. Move both controls.')),
      h('div', { class: 'controls' }, slider({ label: tx('Número de preguntas', 'Number of questions'), min: 2, max: 20, step: 1, value: k, onInput: (v) => { k = v; draw(); } }), slider({ label: tx('Correlación media entre ellas', 'Mean correlation between them'), min: 0.05, max: 0.7, step: 0.05, value: r, fmt: (v) => F(v, 2), onInput: (v) => { r = v; draw(); } })), host, say,
      formula([{ t: 'α', title: tx('Alfa estandarizado', 'Standardized alpha'), body: tx('Versión que usa correlaciones en vez de varianzas.', 'Version that uses correlations instead of variances.') }, '=', { t: 'k · r̄', title: tx('Preguntas por correlación media', 'Questions times mean correlation'), body: tx('Lo que las preguntas tienen en común.', 'What the questions have in common.') }, '/', { t: '(1 + (k − 1) · r̄)', title: tx('Total', 'Total'), body: tx('Lo común más lo propio de cada pregunta.', 'What is common plus what is specific to each question.') }]));
  }

  const judgeCard = () => dcard(1, tx('Qué dice alfa y qué no', 'What alpha says and what it does not'), lead(tx('Un informe señala: "el índice tiene un alfa de 0,85". ¿Qué se puede concluir?', 'A report states: "the index has an alpha of 0.85". What can be concluded?')), judge([
    [tx('Las respuestas a las distintas preguntas son consistentes entre sí.', 'The answers to the different questions are consistent with each other.'), true, tx('Es exactamente lo que resume: consistencia interna.', 'That is exactly what it summarizes: internal consistency.')],
    [tx('El índice mide lo que el informe dice que mide.', 'The index measures what the report says it measures.'), false, tx('Eso es <b>validez</b>. Una balanza que siempre marca 3 kilos de más es consistente y está equivocada.', 'That is <b>validity</b>. A scale that always reads 3 kilos too much is consistent and wrong.')],
    [tx('Todas las preguntas miden una sola cosa.', 'All the questions measure a single thing.'), false, tx('Ya lo viste: dos temas mezclados pueden dar un alfa alto. Para saber cuántas cosas miden se usa el <a href="#factorial">análisis factorial</a>.', 'You have already seen it: two mixed topics can give a high alpha. To find out how many things they measure, use <a href="#factorial">factor analysis</a>.')],
    [tx('El 85% de las personas respondió con sinceridad.', '85% of the people answered honestly.'), false, tx('Alfa no es un porcentaje de personas ni detecta respuestas falsas.', 'Alpha is not a percentage of people, nor does it detect false answers.')],
    [tx('En otro país o en otro grupo de edad el alfa podría ser distinto.', 'In another country or age group alpha could be different.'), true, tx('La confiabilidad es de los puntajes de una muestra, no una propiedad fija del cuestionario. Hay que calcularla de nuevo en cada estudio.', 'Reliability belongs to the scores of a sample; it is not a fixed property of the questionnaire. It must be calculated again in every study.')]]));

  const stepsCard = () => steps({ lead: tx('Tres cálculos que se hacen con cualquier cuestionario.', 'Three calculations done with any questionnaire.'), tabs: [
    { label: tx('Índice', 'Index'), intro: tx('Una persona responde <b>4, 5, 3 y 2</b> en una escala de 1 a 5. La última pregunta está redactada al revés.', 'A person answers <b>4, 5, 3 and 2</b> on a scale from 1 to 5. The last question is reverse-worded.'), steps: [
      { t: tx('Invierte la última respuesta.', 'Reverse the last answer.'), r: '6 − 2 = <b>4</b>' }, { t: tx('Suma las cuatro.', 'Add the four.'), r: '4 + 5 + 3 + 4 = <b>16</b>' }, { t: tx('Divide por el número de preguntas.', 'Divide by the number of questions.'), r: tx('16 / 4 = <b>4</b>. En promedio, está "de acuerdo".', '16 / 4 = <b>4</b>. On average, this person "agrees".') }] },
    { label: tx('Alfa', 'Alpha'), intro: tx('Cuatro preguntas tienen varianzas de <b>1,0; 1,2; 0,8 y 1,0</b>. La suma de las cuatro tiene una varianza de <b>10</b>.', 'Four questions have variances of <b>1.0, 1.2, 0.8 and 1.0</b>. Their sum has a variance of <b>10</b>.'), steps: [
      { t: tx('Suma las varianzas de cada pregunta.', 'Add the variances of each question.'), r: tx('1,0 + 1,2 + 0,8 + 1,0 = <b>4,0</b>. Si no tuvieran relación entre sí, la suma tendría justo esta varianza.', '1.0 + 1.2 + 0.8 + 1.0 = <b>4.0</b>. If they were unrelated, the sum would have exactly this variance.') },
      { t: tx('Divide por la varianza de la suma.', 'Divide by the variance of the sum.'), r: tx('4 / 10 = <b>0,4</b>. El resto, 0,6, aparece porque las preguntas se mueven juntas.', '4 / 10 = <b>0.4</b>. The rest, 0.6, appears because the questions move together.') },
      { t: tx('Resta de 1 y multiplica por k / (k − 1).', 'Subtract from 1 and multiply by k / (k − 1).'), r: tx('(1 − 0,4) × 4 / 3 = <b>0,80</b>', '(1 − 0.4) × 4 / 3 = <b>0.80</b>') }, { t: tx('Interpreta.', 'Interpret.'), r: tx('Consistencia interna buena para comparar grupos.', 'Good internal consistency for comparing groups.') }] },
    { label: tx('Respuesta perdida', 'Missing answer'), intro: tx('Una persona responde <b>4, 5 y 3</b> y deja la cuarta en blanco. La regla del estudio es exigir al menos tres de cuatro respuestas.', 'A person answers <b>4, 5 and 3</b> and leaves the fourth blank. The study rule requires at least three of four answers.'), steps: [
      { t: tx('Revisa si cumple la regla.', 'Check whether the rule is met.'), r: tx('Respondió 3 de 4: sí.', 'Answered 3 of 4: yes.') }, { t: tx('Promedia lo que respondió.', 'Average what was answered.'), r: '(4 + 5 + 3) / 3 = <b>4</b>' },
      { t: tx('Compara con lo que daría una suma.', 'Compare with what a sum would give.'), r: tx('4 + 5 + 3 = 12 de 20: parecería una persona con puntaje medio sólo porque le falta una respuesta. Por eso conviene promediar.', '4 + 5 + 3 = 12 out of 20: it would look like a mid-scoring person only because one answer is missing. That is why averaging is preferable.') }] }] });

  register({
    id: 'indices', hook: hookCard,
    subtitle: (T) => tx(`Cómo resumir varias preguntas en una sola medida y saber si es <b>confiable</b>, con un cuestionario sobre ${E.data(T).dims[0].toLowerCase()}.`, `How to summarize several questions in a single measure and know whether it is <b>reliable</b>, with a questionnaire on ${E.data(T).dims[0].toLowerCase()}.`),
    render(el, T) {
      const D = E.data(T);
      const o = (text, why, correct) => ({ text, why, correct });
      el.append(indexCard(D), alphaCard(D), judgeCard(), stepsCard(), growCard(), fichas(Fichas.indices(T, D)), practice([
        { type: 'num', title: tx('Invertir una respuesta', 'Reverse an answer'), question: tx('En una escala de <b>0 a 10</b>, una persona marca <b>7</b> en una pregunta redactada al revés. ¿Qué valor le corresponde al invertirla?', 'On a scale from <b>0 to 10</b>, a person marks <b>7</b> on a reverse-worded question. What value does it get when reversed?'), answer: 3, tol: 0, hint: tx('Máximo + mínimo − respuesta.', 'Maximum + minimum − answer.'), why: '10 + 0 − 7 = 3.', wrong: [[4, tx('Usaste 11 − 7. Eso sirve para una escala de 1 a 10; esta parte en 0.', 'You used 11 − 7. That works for a scale from 1 to 10; this one starts at 0.')], [-1, tx('Usaste 6 − 7, la regla de una escala de 1 a 5.', 'You used 6 − 7, the rule for a scale from 1 to 5.')]] },
        { type: 'num', title: tx('Calcular alfa', 'Calculate alpha'), question: tx('Tres preguntas tienen varianzas que suman <b>3</b>. La varianza de su suma es <b>6</b>. ¿Cuánto vale alfa? Usa dos decimales.', 'Three questions have variances adding up to <b>3</b>. The variance of their sum is <b>6</b>. What is alpha? Use two decimals.'), answer: 0.75, tol: 0.006, hint: 'α = k / (k − 1) × (1 − Σs² / s²)', why: `3 / 2 × (1 − 3 / 6) = ${F(0.75, 2)}.`, wrong: [[0.5, tx('Falta multiplicar por k / (k − 1) = 1,5.', 'You still need to multiply by k / (k − 1) = 1.5.')]] },
        { type: 'opt', title: tx('Un alfa muy bajo', 'A very low alpha'), question: tx('Calculas alfa en cinco preguntas de autoestima y obtienes 0,15. Una de ellas, "siento que no valgo nada", correlaciona −0,55 con el resto. ¿Qué haces primero?', 'You calculate alpha for five self-esteem questions and get 0.15. One of them, "I feel I am worthless", correlates −0.55 with the rest. What do you do first?'), options: shuffle([
          o(tx('Invertir esa pregunta y calcular alfa otra vez.', 'Reverse that question and calculate alpha again.'), tx('La correlación negativa y fuerte indica que mide lo mismo en sentido contrario.', 'The strong negative correlation shows that it measures the same thing in the opposite direction.'), true),
          o(tx('Eliminarla, porque baja el alfa.', 'Drop it, because it lowers alpha.'), tx('Perderías una buena pregunta. El problema es la dirección, no la pregunta.', 'You would lose a good question. The problem is the direction, not the question.')),
          o(tx('Descartar el índice completo.', 'Discard the whole index.'), tx('Todavía no: primero hay que corregir la dirección.', 'Not yet: the direction must be fixed first.'))], 'ind3') },
        { type: 'opt', title: tx('¿Corresponde usar alfa?', 'Is alpha appropriate?'), question: tx('Un índice de pobreza suma carencias en vivienda, salud, educación y empleo. Su alfa es 0,45. ¿Qué se concluye?', 'A poverty index adds deprivations in housing, health, education and employment. Its alpha is 0.45. What do you conclude?'), options: shuffle([
          o(tx('Poco: las carencias componen la pobreza y no tienen por qué ir juntas.', 'Not much: the deprivations make up poverty and need not go together.'), tx('Es un índice formativo. Quitar una carencia porque "no correlaciona" dejaría fuera parte del concepto.', 'It is a formative index. Dropping a deprivation because it "does not correlate" would leave out part of the concept.'), true),
          o(tx('Que el índice es inválido.', 'That the index is invalid.'), tx('Alfa no mide validez y aquí además no corresponde usarlo.', 'Alpha does not measure validity and is also not appropriate here.')),
          o(tx('Que hay que eliminar la carencia menos correlacionada.', 'That the least correlated deprivation must be dropped.'), tx('Así el índice dejaría de cubrir lo que promete medir.', 'The index would then stop covering what it promises to measure.'))], 'ind4') },
        { type: 'opt', title: tx('Alfa casi perfecto', 'Near-perfect alpha'), question: tx('Seis preguntas dan un alfa de 0,97. Son del tipo "me gusta mi barrio", "mi barrio me gusta", "estoy a gusto en mi barrio". ¿Qué indica?', 'Six questions give an alpha of 0.97. They read "I like my neighborhood", "my neighborhood pleases me", "I am happy in my neighborhood". What does it indicate?'), options: shuffle([
          o(tx('Que repiten casi la misma pregunta y cubren poco del concepto.', 'That they repeat almost the same question and cover little of the concept.'), tx('Un alfa tan alto puede ser señal de redundancia. Convienen menos preguntas y más variadas.', 'An alpha this high can be a sign of redundancy. Fewer and more varied questions are better.'), true),
          o(tx('Que es el mejor índice posible.', 'That it is the best possible index.'), tx('Es muy consistente, pero mide sólo un aspecto.', 'It is very consistent, but it measures only one aspect.')),
          o(tx('Que las personas mintieron.', 'That people lied.'), tx('Alfa no permite saberlo.', 'Alpha cannot tell you that.'))], 'ind5') }]));
    },
  });
})();
