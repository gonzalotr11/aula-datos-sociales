(function () {
  'use strict';
  const { h, s, chart, pathFrom, lead, slider, formula, shuffle, register, callout, dcard, hook, steps, fichas, practice, table } = App;
  const F = Stats.fmt, P = (x) => Stats.pctFmt(x);
  const SIZES = [8, 40, 15, 10, 25, 60, 6, 18, 30, 12, 20, 9, 50, 22, 35, 14];
  const L = (z) => Stats.logistic(z);

  // Cuadratura sobre la normal estándar (rejilla fina; el integrando es suave)
  const QZ = [], QW = [];
  (() => { const K = 81; for (let i = 0; i < K; i++) { const z = -6 + 12 * i / (K - 1); QZ.push(z); QW.push(Stats.normPdf(z) * 12 / (K - 1)); } })();

  /** Logit multinivel con intercepto aleatorio, por máxima verosimilitud marginal (cuadratura). x debe venir centrada. */
  function fitGLMM(groups) {
    const llGroup = (g, b0, b1, tau) => {
      let tot = 0;
      for (let q = 0; q < QZ.length; q++) {
        const u = tau * QZ[q]; let lp = 0;
        for (let i = 0; i < g.x.length; i++) { const p = L(b0 + b1 * g.x[i] + u); lp += g.y[i] ? Math.log(p) : Math.log(1 - p); }
        tot += QW[q] * Math.exp(lp);
      }
      return Math.log(tot);
    };
    const ll = (th) => { if (th[2] > Math.log(6)) return -Infinity; const tau = Math.exp(th[2]); return Stats.sum(groups.map((g) => llGroup(g, th[0], th[1], tau))); };
    const ally = groups.flatMap((g) => g.y), pbar = Stats.mean(ally);
    let R = Stats.mle(ll, [Math.log(pbar / (1 - pbar)), 0, Math.log(0.5)]), singular = false;
    if (!R.est.every(isFinite) || !R.se.slice(0, 2).every((v) => isFinite(v) && v > 0) || Math.exp(R.est[2]) < 0.03) {
      // τ en el borde (≈ 0): "singular fit". Se fija τ = 0 y se estima el resto (equivale a un logit simple).
      singular = true;
      const R2 = Stats.mle((th) => ll([th[0], th[1], -50]), [Math.log(pbar / (1 - pbar)), 0]);
      R = { ...R2, est: [...R2.est, -50], se: [...R2.se, NaN], p: [...R2.p, NaN] };
    }
    const [b0, b1, lt] = R.est, tau = singular ? 0 : Math.exp(lt);
    // predicciones empíricas de Bayes (media posterior de u_j)
    groups.forEach((g) => {
      let num = 0, den = 0;
      for (let q = 0; q < QZ.length; q++) {
        const u = tau * QZ[q]; let lp = 0;
        for (let i = 0; i < g.x.length; i++) { const p = L(b0 + b1 * g.x[i] + u); lp += g.y[i] ? Math.log(p) : Math.log(1 - p); }
        const w = QW[q] * Math.exp(lp); num += w * u; den += w;
      }
      g.uHat = den > 0 ? num / den : 0;
    });
    return { b0, b1, tau, se: R.se, p: R.p, ll: R.ll, singular };
  }
  App.fitGLMM = fitGLMM;
  App.margP = (eta, tau) => Stats.sum(QZ.map((z, q) => QW[q] * L(eta + tau * z)));

  // ---------- Para qué sirve ----------
  function hookCard() {
    const Q = [1.5, 0.9, 0.5, 0.15, -0.15, -0.5, -0.9, -1.5], host = h('div'), say = h('p', { class: 'hook-a' });
    const draw = (t) => { host.innerHTML = ''; const ps = Q.map((q) => L(0.4 + t * q)); ps.forEach((p, i) => host.appendChild(h('div', { class: 'fp-row slim' }, h('span', null, tx('Barrio ', 'Neighborhood ') + (i + 1)), h('div', { class: 'fp-track' }, h('i', { class: 'nb', style: { width: p * 100 + '%' } })), h('b', null, F(p * 100, 0) + '%'))));
      say.innerHTML = tx(`La misma persona tendría una probabilidad de votar de <b>${F(ps[0] * 100, 0)}%</b> en el primer barrio y de <b>${F(ps[7] * 100, 0)}%</b> en el último. `, `The same person would have a <b>${F(ps[0] * 100, 0)}%</b> probability of voting in the first neighborhood and <b>${F(ps[7] * 100, 0)}%</b> in the last. `) + (t < 0.3 ? tx('Vivir en uno u otro casi no cambia nada.', 'Living in one or the other changes almost nothing.') : t < 1 ? tx('El barrio pesa, aunque no decide por sí solo.', 'The neighborhood matters, although it does not decide on its own.') : tx('Aquí el barrio pesa tanto como las características de la persona, o más.', "Here the neighborhood matters as much as the person's characteristics, or more.")); }; draw(0.7);
    return hook({ question: tx('¿La decisión de votar depende también del barrio?', 'Does the decision to vote also depend on the neighborhood?'), lead: tx('Imagina a una mujer de 40 años con educación media. Las barras muestran su probabilidad de votar según el barrio donde vive.', 'Imagine a 40-year-old woman with secondary education. The bars show her probability of voting depending on the neighborhood where she lives.'),
      visual: h('div', null, App.seg([[0.15, tx('Barrios parecidos', 'Similar neighborhoods')], [0.7, tx('Distintos', 'Different')], [1.5, tx('Muy distintos', 'Very different')]], 0.7, (v) => draw(+v), 'wrap'), host, say),
      others: [tx('¿La probabilidad de dejar los estudios depende del colegio?', 'Does the probability of dropping out depend on the school?'), tx('¿Se vacunan más las personas de algunas comunas, a igual edad e ingreso?', 'Are people in some municipalities more likely to be vaccinated, for the same age and income?'), tx('¿Cómo estimo la opinión de cada región con una encuesta nacional?', 'How do I estimate opinion in each region with a national survey?')] });
  }

  const inheritCard = () => dcard(1, tx('Qué se hereda del logit y qué del multinivel', 'What comes from the logit and what from the multilevel model'), lead(tx('Este modelo no agrega ideas nuevas: junta las de dos módulos que ya conoces.', 'This model adds no new ideas: it combines those of two modules you already know.')),
    table([tx('Pregunta', 'Question'), tx('Respuesta', 'Answer'), tx('Viene de', 'Comes from')], [
      [tx('¿Qué se modela?', 'What is modeled?'), tx('La probabilidad de un "sí", en log-odds', 'The probability of a "yes", in log-odds'), tx('<a href="#logit">Logit</a>', '<a href="#logit">Logit</a>')],
      [tx('¿Cómo se leen los coeficientes?', 'How are the coefficients read?'), tx('Como OR, ahora entre personas <b>de un mismo grupo</b>', 'As ORs, now between people <b>in the same group</b>'), tx('Logit, con un matiz', 'Logit, with a nuance')],
      [tx('¿Cómo se comunica un efecto?', 'How is an effect communicated?'), tx('En probabilidades', 'In probabilities'), tx('<a href="#efectosmarg">Efectos marginales</a>', '<a href="#efectosmarg">Marginal effects</a>')],
      [tx('¿Cómo entran los grupos?', 'How do the groups enter?'), tx('Cada uno con su intercepto aleatorio', 'Each with its own random intercept'), tx('<a href="#multinivel">Multinivel</a>', '<a href="#multinivel">Multilevel</a>')],
      [tx('¿Qué pasa con los grupos pequeños?', 'What happens with small groups?'), tx('Se acercan al promedio', 'They move toward the mean'), tx('Multinivel', 'Multilevel')],
      [tx('¿Cuánto importa el grupo?', 'How much does the group matter?'), tx('ICC, con varianza individual fija de 3,29, y MOR', 'ICC, with a fixed individual variance of 3.29, and MOR'), tx('Ambos', 'Both')]]));

  const stepsCard = () => steps({ lead: tx('Con una encuesta sobre participación electoral en barrios.', 'With a survey on voter turnout in neighborhoods.'), tabs: [
    { label: tx('Probabilidades', 'Probabilities'), intro: tx('El intercepto promedio es <b>0,4</b>. El barrio Norte tiene un efecto de <b>+0,8</b> y el Sur, de <b>−0,8</b>.', 'The average intercept is <b>0.4</b>. The North neighborhood has an effect of <b>+0.8</b> and the South, of <b>−0.8</b>.'), steps: [
      { t: tx('Suma el efecto de cada barrio.', 'Add the effect of each neighborhood.'), r: tx('Norte: 0,4 + 0,8 = <b>1,2</b>. Sur: 0,4 − 0,8 = <b>−0,4</b>.', 'North: 0.4 + 0.8 = <b>1.2</b>. South: 0.4 − 0.8 = <b>−0.4</b>.') }, { t: tx('Pasa a odds con la exponencial.', 'Convert to odds with the exponential.'), r: tx('Norte: 3,32. Sur: 0,67.', 'North: 3.32. South: 0.67.') },
      { t: tx('Divide odds por (1 + odds).', 'Divide the odds by (1 + odds).'), r: tx('Norte: <b>77%</b>. Sur: <b>40%</b>. En un barrio típico: 60%.', 'North: <b>77%</b>. South: <b>40%</b>. In a typical neighborhood: 60%.') }, { t: tx('Compara las distancias con 60%.', 'Compare the distances from 60%.'), r: tx('+17 y −20 puntos porcentuales: el mismo 0,8 no pesa igual en toda la curva.', '+17 and −20 percentage points: the same 0.8 does not weigh the same along the curve.') }] },
    { label: tx('ICC latente', 'Latent ICC'), intro: tx('La varianza estimada entre barrios es <b>1,1</b>.', 'The estimated variance between neighborhoods is <b>1.1</b>.'), steps: [
      { t: tx('Anota la varianza individual: en el logit es fija.', 'Write down the individual variance: in the logit it is fixed.'), r: tx('π² / 3 = <b>3,29</b>', 'π² / 3 = <b>3.29</b>') }, { t: tx('Aplica la fórmula del ICC.', 'Apply the ICC formula.'), r: tx('1,1 / (1,1 + 3,29) = <b>0,25</b>', '1.1 / (1.1 + 3.29) = <b>0.25</b>') },
      { t: tx('Interpreta.', 'Interpret.'), r: tx('Un cuarto de las diferencias en la propensión a votar está entre barrios.', 'A quarter of the differences in the propensity to vote lies between neighborhoods.') }] },
    { label: 'MOR', intro: tx('La desviación estándar entre barrios es <b>1,0</b>. ¿Cuánto cambia típicamente la situación de una persona al pasar de un barrio a otro?', 'The standard deviation between neighborhoods is <b>1.0</b>. How much does a person\'s situation typically change from one neighborhood to another?'), steps: [
      { t: tx('Multiplica la desviación estándar por 0,954.', 'Multiply the standard deviation by 0.954.'), r: tx('1,0 × 0,954 = <b>0,954</b>. Ese número sale de √2 × 0,6745 y representa la diferencia mediana entre dos barrios al azar.', '1.0 × 0.954 = <b>0.954</b>. That number comes from √2 × 0.6745 and represents the median difference between two random neighborhoods.') }, { t: tx('Aplica la exponencial.', 'Apply the exponential.'), r: tx('e<sup>0,954</sup> = <b>2,6</b>', 'e<sup>0.954</sup> = <b>2.6</b>') },
      { t: tx('Interpreta.', 'Interpret.'), r: tx('Entre dos personas iguales de barrios distintos, la del barrio más participativo tiene odds de votar 2,6 veces mayores, en mediana.', 'Between two identical people from different neighborhoods, the one in the higher-turnout neighborhood has odds of voting 2.6 times higher, at the median.') }] }] });

  register({
    hook: hookCard,
    id: 'logitmulti',
    subtitle: (T) => tx(`Une los dos mundos: un resultado <b>sí/no</b> (${T.cat2.event}) con datos <b>agrupados</b> en ${T.cluster.p}. Cada ${T.cluster.n} puede tener una probabilidad de base distinta.`, `It joins the two worlds: a <b>yes/no</b> outcome (${T.cat2.event}) with data <b>clustered</b> in ${T.cluster.p}. Each ${T.cluster.n} can have a different baseline probability.`),
    render(el, T) {
      const C = T.cluster, fem = !!C.f, X = T.xs[T.logit.x], ev = T.cat2.event;
      const G = { un: fem ? 'una' : 'un', mismo: fem ? 'misma' : 'mismo', del: fem ? 'de la' : 'del', los: fem ? 'las' : 'los', Los: fem ? tx('Las', 'The') : tx('Los', 'The'), simulados: fem ? 'simuladas' : 'simulados', pequenos: fem ? tx('pequeñas', 'small') : tx('pequeños', 'small'), tipico: fem ? tx('típica', 'typical') : tx('típico', 'typical'), otro: fem ? 'otra' : 'otro' };
      const TIP = tx(`${C.n.charAt(0).toUpperCase() + C.n.slice(1)} ${G.tipico}`, `Typical ${C.n}`);
      const pbar = Stats.sum(T.cat2.pYes.map((p, i) => p * T.cat1.probs[i])), b0True = Math.log(pbar / (1 - pbar)), b1True = T.logit.b / X.sd;
      const r = Stats.rng(Stats.hashStr(T.id + 'glmm'));
      const UZ = SIZES.map(() => r.normal());
      const DZ = SIZES.map((n) => Array.from({ length: n }, () => [r.normal(), r()]));
      let tauTrue = 1, view = 'groups';
      let groups, M, pooled;
      const hue = (j) => `hsl(${(j * 137.5) % 360} 55% 45%)`;

      function simulate() {
        groups = SIZES.map((n, j) => {
          const u = tauTrue * UZ[j];
          const x = DZ[j].map(([z]) => X.sd * z); // centrada en la media
          const y = DZ[j].map(([, uu], i) => (uu < L(b0True + b1True * x[i] + u) ? 1 : 0));
          return { j, name: `${C.n} ${j + 1}`, x, y, uTrue: u };
        });
        M = fitGLMM(groups);
        pooled = Stats.logit(groups.flatMap((g) => g.y), [groups.flatMap((g) => g.x)]);
      }
      simulate();

      const plotBox = h('div'), iccBox = h('div'), catBox = h('div');
      function drawPlot() {
        plotBox.innerHTML = '';
        const xl = Math.max((X.min ?? -Infinity) - X.mean, -2.6 * X.sd), xh = 2.6 * X.sd;
        const c = chart({ x: [X.mean + xl, X.mean + xh], y: [0, 1], h: 360, xLabel: X.name.includes('(') ? X.name : `${X.name} (${X.unit})`, yLabel: tx('probabilidad', 'probability'), yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%' });
        const curve = (fn, cls, style, tipObj) => { const pts = []; for (let i = 0; i <= 80; i++) { const x = xl + (xh - xl) * i / 80; pts.push([c.X(X.mean + x), c.Y(fn(x))]); } c.plot.appendChild(s('path', { d: pathFrom(pts), class: cls, style, tip: tipObj })); };
        if (view === 'pool') {
          curve((x) => L(pooled.beta[0] + pooled.beta[1] * x), 'logit-curve', null, { tag: tx('Logit simple', 'Simple logit'), title: tx('Una sola curva para todos', 'A single curve for everyone'), body: tx(`Ignora a qué ${C.n} pertenece cada persona. OR = ${F(pooled.or[1], 3)} por unidad de ${X.short}.`, `It ignores which ${C.n} each person belongs to. OR = ${F(pooled.or[1], 3)} per unit of ${X.short}.`) });
        } else {
          groups.forEach((g) => curve((x) => L(M.b0 + M.b1 * x + g.uHat), 'ml-curve', { stroke: hue(g.j), strokeWidth: 1.2 + Math.sqrt(g.x.length) / 2.5 }, { tag: tx(`Curva de ${G.un} ${C.n}`, `Curve for one ${C.n}`), title: `${g.name} · n = ${g.x.length}`, body: tx(`Proporción observada: ${P(Stats.mean(g.y))}. Intercepto propio û = ${F(g.uHat, 2)} (real: ${F(g.uTrue, 2)}). Todas las curvas tienen la misma forma: sólo se desplazan a izquierda o derecha.`, `Observed proportion: ${P(Stats.mean(g.y))}. Own intercept û = ${F(g.uHat, 2)} (real: ${F(g.uTrue, 2)}). All curves have the same shape: they only shift left or right.`) }));
          curve((x) => L(M.b0 + M.b1 * x), 'logit-curve dark', null, { tag: tx('Efecto fijo', 'Fixed effect'), title: `${TIP} (u = 0)`, body: `γ₀₀ = ${F(M.b0, 2)}, γ₁₀ = ${F(M.b1, 3)}.` });
        }
        // proporción observada por grupo, en su x medio
        groups.forEach((g) => c.plot.appendChild(s('circle', { class: 'grp-prop', cx: c.X(X.mean + Stats.mean(g.x)), cy: c.Y(Stats.mean(g.y)), r: 2 + Math.sqrt(g.x.length) * 0.7, style: { stroke: hue(g.j) },
          tip: { tag: tx('Proporción observada', 'Observed proportion'), title: `${g.name}: ${P(Stats.mean(g.y))}`, body: tx(`${Stats.sum(g.y)} de ${g.x.length} ${T.pop.units} cumplen "${ev}".`, `${Stats.sum(g.y)} of ${g.x.length} ${T.pop.units} meet "${ev}".`) } })));
        plotBox.appendChild(c.svg);
      }
      function drawIcc() {
        iccBox.innerHTML = '';
        const t2 = M.tau ** 2, icc = t2 / (t2 + Math.PI ** 2 / 3), mor = Math.exp(Math.sqrt(2 * t2) * 0.6745);
        iccBox.appendChild(h('div', { class: 'vpart' },
          h('div', { class: 'vpart-b', style: { width: Math.max(0.5, icc * 100) + '%' }, tip: { tag: tx('Varianza entre grupos', 'Between-group variance'), title: `τ² = ${F(t2, 3)}`, body: tx(`Varianza de los interceptos de ${G.los} ${C.p}, en escala de log-odds.`, `Variance of the intercepts of the ${C.p}, on the log-odds scale.`) } }, icc > 0.08 ? tx('entre', 'between') : ''),
          h('div', { class: 'vpart-w', style: { width: ((1 - icc) * 100) + '%' }, tip: { tag: tx('Varianza individual (fija)', 'Individual variance (fixed)'), title: tx('π²/3 ≈ 3,29', 'π²/3 ≈ 3.29'), body: tx('En el logit no se estima una varianza residual: la distribución logística tiene varianza fija π²/3. Por eso el ICC se calcula en la escala de la variable <b>latente</b>.', 'In the logit no residual variance is estimated: the logistic distribution has a fixed variance π²/3. That is why the ICC is calculated on the scale of the <b>latent</b> variable.') } }, tx('dentro', 'within') + ' (π²/3)')));
        if (M.singular) iccBox.appendChild(callout('warn', tx(`<b>τ estimado = 0 ("singular fit").</b> Con estas diferencias tan pequeñas entre ${C.p}, el modelo no detecta variación entre grupos y se reduce a un logit simple. lme4 mostraría la advertencia <code>boundary (singular) fit</code>.`, `<b>Estimated τ = 0 ("singular fit").</b> With such small differences between ${C.p}, the model detects no variation between groups and reduces to a simple logit. lme4 would show the warning <code>boundary (singular) fit</code>.`)));
        iccBox.appendChild(h('div', { class: 'stats-row' },
          App.stat(tx('τ (DE de interceptos)', 'τ (SD of intercepts)'), F(M.tau, 3), { tag: tx('Efecto aleatorio', 'Random effect'), title: `τ = ${F(M.tau, 3)} (${tx('simulado', 'simulated')}: ${F(tauTrue, 2)})`, body: tx(`Desviación estándar de los interceptos de ${G.los} ${C.p}, en log-odds.`, `Standard deviation of the intercepts of the ${C.p}, in log-odds.`) }),
          App.stat(tx('ICC latente', 'Latent ICC'), F(icc, 3), { tag: tx('Correlación intraclase', 'Intraclass correlation'), title: `τ² / (τ² + π²/3) = ${F(icc, 3)}`, body: tx(`El ${F(icc * 100, 1)}% de la variación en la propensión latente a ${ev} se debe a diferencias entre ${C.p}.`, `${F(icc * 100, 1)}% of the variation in the latent propensity toward ${ev} is due to differences between ${C.p}.`) }),
          App.stat(tx('Mediana de la razón de odds (MOR)', 'Median odds ratio (MOR)'), F(mor, 2), { tag: tx('Medida intuitiva', 'Intuitive measure'), title: `MOR = exp(√(2τ²) · ${tx('0,6745', '0.6745')}) = ${F(mor, 2)}`, body: tx(`Si tomamos dos personas idénticas de dos ${C.p} al azar, la que está en ${fem ? 'la' : 'el'} ${C.n} de mayor riesgo tiene, en mediana, odds <b>${F(mor, 2)} veces</b> mayores. Se compara directamente con los OR de los predictores: ${fem ? 'la' : 'el'} ${C.n} pesa ${mor > Math.exp(Math.abs(M.b1) * X.sd) ? 'más' : 'menos'} que una DE de ${X.short} (OR ${F(Math.exp(Math.abs(M.b1) * X.sd), 2)}).`, `If we take two identical people from two random ${C.p}, the one in the higher-risk ${C.n} has, in the median, odds <b>${F(mor, 2)} times</b> higher. It can be compared directly with the ORs of the predictors: the ${C.n} weighs ${mor > Math.exp(Math.abs(M.b1) * X.sd) ? 'more' : 'less'} than one SD of ${X.short} (OR ${F(Math.exp(Math.abs(M.b1) * X.sd), 2)}).`) })));
      }
      function drawCat() {
        catBox.innerHTML = '';
        const sorted = [...groups].sort((a, b) => Stats.mean(a.y) - Stats.mean(b.y));
        const c = chart({ x: [-0.5, sorted.length - 0.5], y: [0, 1], h: 260, xTicks: [], yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%', yLabel: tx('probabilidad', 'probability'), xLabel: tx(`${C.p}, según su proporción observada`, `${C.p}, sorted by their observed proportion`) });
        c.plot.appendChild(s('line', { class: 'grand-line', x1: c.X(-0.5), x2: c.X(sorted.length - 0.5), y1: c.Y(L(M.b0)), y2: c.Y(L(M.b0)), tip: { tag: tx('Efecto fijo', 'Fixed effect'), title: `${TIP}: ${P(L(M.b0))}`, body: tx(`Probabilidad para alguien con ${X.short} promedio en ${G.un} ${C.n} con u = 0.`, `Probability for someone with average ${X.short} in a ${C.n} with u = 0.`) } }));
        sorted.forEach((g, k) => {
          const raw = Stats.mean(g.y), shr = L(M.b0 + g.uHat);
          const tipObj = { tag: tx('Encogimiento', 'Shrinkage'), title: `${g.name} · n = ${g.x.length}`, body: tx(`Observado: <b>${P(raw)}</b> → multinivel: <b>${P(shr)}</b>. ${g.x.length < 12 ? `Con sólo ${g.x.length} casos, una proporción de ${P(raw)} es muy poco confiable (¡podría ser 0% o 100% por azar!), así que se acerca mucho al promedio.` : 'Con muchos casos, casi no se mueve.'}`, `Observed: <b>${P(raw)}</b> → multilevel: <b>${P(shr)}</b>. ${g.x.length < 12 ? `With only ${g.x.length} cases, a proportion of ${P(raw)} is very unreliable (it could be 0% or 100% by chance!), so it moves a lot toward the average.` : 'With many cases, it barely moves.'}`) };
          c.plot.appendChild(s('line', { class: 'shrink-arrow', x1: c.X(k), x2: c.X(k), y1: c.Y(raw), y2: c.Y(shr) }));
          c.plot.appendChild(s('circle', { class: 'cat-raw', cx: c.X(k), cy: c.Y(raw), r: 2 + Math.sqrt(g.x.length) * 0.8, tip: tipObj }));
          c.plot.appendChild(s('circle', { class: 'cat-star', cx: c.X(k), cy: c.Y(shr), r: 4, tip: tipObj }));
        });
        catBox.appendChild(c.svg);
      }
      function all() { simulate(); drawPlot(); drawIcc(); drawCat(); }

      const seg = h('div', { class: 'seg' }, [['pool', tx('Logit simple', 'Simple logit')], ['groups', tx(`Curva por ${C.n}`, `Curve by ${C.n}`)]].map(([k, lbl]) => {
        const b = h('button', { type: 'button', class: k === view ? 'on' : '', onclick: () => { view = k; seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); drawPlot(); } }, lbl);
        return b;
      }));
      el.appendChild(dcard(1, tx(`Probabilidades distintas en ${G.cada || 'cada'} ${C.n}`, `Different probabilities in each ${C.n}`),
        lead(tx(`${SIZES.length} ${C.p} ${G.simulados}. Los círculos son la proporción observada en ${G.cada || 'cada'} ${C.n}. Ajusta cuánto difieren realmente ${G.los} ${C.p} (τ) y compara las vistas.`, `${SIZES.length} simulated ${C.p}. The circles are the observed proportion in each ${C.n}. Adjust how much the ${C.p} really differ (τ) and compare the views.`)),
        h('div', { class: 'controls' }, seg, slider({ label: tx(`Diferencias reales entre ${C.p} (τ, en log-odds)`, `Real differences between ${C.p} (τ, in log-odds)`), min: 0.05, max: 2, step: 0.05, value: tauTrue, fmt: (v) => F(v, 2), onInput: (v) => { tauTrue = v; all(); } })),
        plotBox,
        callout('tip', tx(`En la vista "Curva por ${C.n}", todas las curvas tienen la misma forma y sólo se corren de lado: eso es un <b>intercepto aleatorio</b> en la escala de log-odds. En probabilidades, ese mismo desplazamiento tiene efectos distintos según el punto de la curva.`, `In the "Curve by ${C.n}" view, all curves have the same shape and only shift sideways: that is a <b>random intercept</b> on the log-odds scale. In probabilities, the same shift has different effects depending on the point of the curve.`))));

      el.appendChild(dcard(1, tx(`¿Cuánto importa ${fem ? 'la' : 'el'} ${C.n}? ICC y MOR`, `How much does the ${C.n} matter? ICC and MOR`), lead(tx('En el logit, la varianza individual es fija (π²/3), así que la partición se hace en la escala latente.', 'In the logit, the individual variance is fixed (π²/3), so the partition is done on the latent scale.')), iccBox));
      el.appendChild(dcard(1, tx('Encogimiento de las proporciones', 'Shrinkage of the proportions'),
        lead(tx(`Círculos huecos: proporción observada (tamaño = n). Puntos sólidos: probabilidad estimada por el modelo multinivel. ${G.Los} ${C.p} ${G.pequenos} con proporciones extremas son ${G.los} que más se mueven.`, `Hollow circles: observed proportion (size = n). Solid dots: probability estimated by the multilevel model. Small ${C.p} with extreme proportions are the ones that move the most.`)),
        catBox));
      const EQ = () => [
        formula([
          { t: tx('logit P(y<sub>ij</sub> = 1)', 'logit P(y<sub>ij</sub> = 1)'), title: tx('Log-odds de la persona i en el grupo j', 'Log-odds of person i in group j'), body: tx(`Probabilidad de ${ev}, en escala logit.`, `Probability of ${ev}, on the logit scale.`) }, ' = ',
          { t: 'γ<sub>00</sub>', title: tx('Intercepto promedio', 'Average intercept'), body: tx(`Log-odds para ${G.un} ${C.n} ${G.tipico}${tx(' con ', ' with ')}${X.short} en su media.`, `Log-odds for a typical ${C.n} with ${X.short} at its mean.`) }, ' + ',
          { t: 'γ<sub>10</sub>x<sub>ij</sub>', title: tx('Efecto del predictor', 'Effect of the predictor'), body: tx('Condicional al grupo: e^γ₁₀ es el OR dentro de un grupo.', 'Conditional on the group: e^γ₁₀ is the OR within a group.') }, ' + ',
          { t: 'u<sub>0j</sub>', title: tx('Efecto aleatorio del grupo', 'Random effect of the group'), body: tx(`u₀ⱼ ~ N(0, τ²). Desplaza la curva de cada ${C.n}.`, `u₀ⱼ ~ N(0, τ²). It shifts the curve of each ${C.n}.`) }]),
        callout('note', tx('A diferencia del modelo lineal multinivel, <b>no hay término de error individual eᵢⱼ</b> en la ecuación: la aleatoriedad individual viene de la distribución binomial (sí/no) del resultado.', 'Unlike the multilevel linear model, <b>there is no individual error term eᵢⱼ</b> in the equation: individual randomness comes from the binomial (yes/no) distribution of the outcome.'))];

      drawPlot(); drawIcc(); drawCat();
      el.append(inheritCard(), stepsCard());
      const EX = { type: 'opt', title: tx('Dos OR distintos', 'Two different ORs'),
        question: tx(`Un logit multinivel de ${ev}${tx(' con ', ' with ')}${T.pop.units} en ${C.p} entrega un OR = 1,8 para ${X.short}. Un logit simple con los mismos datos entrega OR = 1,6. ¿Por qué difieren?`, `A multilevel logit of ${ev} with ${T.pop.units} in ${C.p} gives an OR = 1.8 for ${X.short}. A simple logit with the same data gives OR = 1.6. Why do they differ?`),
        options: shuffle([
          { text: tx(`El multinivel estima un efecto condicional (dentro de ${G.un} ${G.mismo} ${C.n}); el logit simple, uno aproximadamente marginal, que es más cercano a 1 cuando hay variación entre ${C.p}.`, `The multilevel model estimates a conditional effect (within the same ${C.n}); the simple logit, an approximately marginal one, which is closer to 1 when there is variation between ${C.p}.`), correct: true, why: tx('Es una propiedad de los modelos no lineales: los efectos condicionales son mayores (en valor absoluto) que los marginales cuando τ > 0.', 'It is a property of nonlinear models: conditional effects are larger (in absolute value) than marginal ones when τ > 0.') },
          { text: tx('Uno de los dos modelos está mal estimado.', 'One of the two models is misestimated.'), why: tx('Ambos pueden estar bien: responden preguntas distintas.', 'Both can be correct: they answer different questions.') },
          { text: tx('El modelo multinivel siempre exagera los efectos.', 'The multilevel model always exaggerates the effects.'), why: tx('No los exagera: los mide en otra escala (dentro de grupos).', 'It does not exaggerate them: it measures them on another scale (within groups).') },
          { text: tx(`Porque el multinivel tiene menos ${T.pop.units}.`, `Because the multilevel model has fewer ${T.pop.units}.`), why: tx('Ambos usan los mismos datos.', 'Both use the same data.') },
        ], 131) };
      el.append(fichas(Fichas.logitmulti(T, { EQ, L, get: () => ({ M, pooled, groups, X }) })), practice([
        EX,
        { type: 'num', title: tx('ICC en un logit', 'ICC in a logit'), question: tx('Un logit multinivel de participación electoral estima una varianza entre barrios de <b>0,82</b>. La varianza individual del logit es siempre <b>3,29</b>. ¿Cuánto vale el ICC? Usa dos decimales.', 'A multilevel logit of voter turnout estimates a between-neighborhood variance of <b>0.82</b>. The individual variance of the logit is always <b>3.29</b>. What is the ICC? Use two decimals.'), answer: 0.2, tol: 0.006, hint: tx('Divide la varianza entre barrios por la suma de ambas.', 'Divide the between-neighborhood variance by the sum of both.'), why: `${F(0.82, 2)} / (${F(0.82, 2)} + ${F(3.29, 2)}) = ${F(0.2, 2)}.`, wrong: [[0.25, tx('Dividiste por 3,29. Falta sumar 0,82.', 'You divided by 3.29. You need to add 0.82.')], [20, tx('Vas bien: exprésalo como proporción.', 'You are on track: express it as a proportion.')]] },
        { type: 'opt', title: tx('Leer una MOR', 'Read a MOR'), question: tx('La MOR entre barrios es 2,0 y el OR de tener estudios universitarios es 1,5. ¿Qué se concluye?', 'The MOR between neighborhoods is 2.0 and the OR of having a university degree is 1.5. What do you conclude?'), options: shuffle([{ text: tx('Cambiar de barrio se asocia típicamente con una diferencia mayor que tener estudios universitarios.', 'Changing neighborhood is typically associated with a larger difference than having a university degree.'), correct: true, why: tx('La MOR está en la misma escala que los OR, por eso se pueden comparar.', 'The MOR is on the same scale as the ORs, so they can be compared.') }, { text: tx('El doble de los barrios tiene alta participación.', 'Twice as many neighborhoods have high turnout.'), why: tx('La MOR compara odds de personas, no cuenta barrios.', 'The MOR compares odds of people; it does not count neighborhoods.') }, { text: tx('Los barrios no importan, porque 2,0 no es significativo.', 'Neighborhoods do not matter, because 2.0 is not significant.'), why: tx('La MOR no indica significancia. Un valor de 1 sería ausencia de diferencias.', 'The MOR does not indicate significance. A value of 1 would mean no differences.') }], 132) },
        { type: 'num', title: tx('Pasar a probabilidad', 'Convert to a probability'), question: tx('En un barrio típico, la probabilidad de votar es 50% (log-odds 0). Otro barrio tiene un intercepto <b>1,1</b> más alto. ¿Qué probabilidad tiene ahí la misma persona? Recuerda: e<sup>1,1</sup> ≈ 3.', 'In a typical neighborhood, the probability of voting is 50% (log-odds 0). Another neighborhood has an intercept <b>1.1</b> higher. What is the probability there for the same person? Remember: e<sup>1.1</sup> ≈ 3.'), answer: 75, tol: 0.6, unit: '%', hint: tx('Las odds son 3. Divide odds por (1 + odds).', 'The odds are 3. Divide the odds by (1 + odds).'), why: '3 / (1 + 3) = 75%.', wrong: [[3, tx('Esas son las odds. Falta pasarlas a probabilidad.', 'Those are the odds. You still need to convert them to a probability.')], [0.75, tx('Correcto como proporción: escríbelo en porcentaje.', 'Correct as a proportion: write it as a percentage.')]] },
        { type: 'opt', title: tx('Un grupo muy pequeño', 'A very small group'), question: tx('En un barrio se encuestó a 3 personas y las 3 votaron. En el total, vota el 60%. ¿Qué estimará el modelo multinivel para ese barrio?', 'In one neighborhood 3 people were surveyed and all 3 voted. Overall, 60% vote. What will the multilevel model estimate for that neighborhood?'), options: shuffle([{ text: tx('Algo más de 60%, lejos de 100%.', 'Somewhat more than 60%, far from 100%.'), correct: true, why: tx('Tres casos aportan poca información: la estimación se mueve poco desde el promedio.', 'Three cases provide little information: the estimate moves only slightly away from the mean.') }, { text: '100%', why: tx('Esa es la proporción observada. El modelo no confía tanto en 3 casos.', 'That is the observed proportion. The model does not trust 3 cases that much.') }, { text: tx('Exactamente 60%.', 'Exactly 60%.'), why: tx('Eso ocurriría si el modelo ignorara los datos del barrio. Los usa, con poco peso.', "That would happen if the model ignored the neighborhood's data. It uses them, with little weight.") }], 133) },
      ]));
    },
  });
})();
