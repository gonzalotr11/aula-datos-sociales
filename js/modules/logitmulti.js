(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, callout, dcard } = App;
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
  const margP = (eta, tau) => Stats.sum(QZ.map((z, q) => QW[q] * L(eta + tau * z)));

  register({
    id: 'logitmulti',
    subtitle: (T) => tx(`Une los dos mundos: un resultado <b>sí/no</b> (${T.cat2.event}) con datos <b>agrupados</b> en ${T.cluster.p}. Cada ${T.cluster.n} puede tener una probabilidad de base distinta.`, `It joins the two worlds: a <b>yes/no</b> outcome (${T.cat2.event}) with data <b>clustered</b> in ${T.cluster.p}. Each ${T.cluster.n} can have a different baseline probability.`),
    render(el, T) {
      const C = T.cluster, fem = !!C.f, X = T.xs[T.logit.x], ev = T.cat2.event;
      const G = { un: fem ? 'una' : 'un', mismo: fem ? 'misma' : 'mismo', del: fem ? 'de la' : 'del', los: fem ? 'las' : 'los', Los: fem ? tx('Las', 'The') : tx('Los', 'The'), simulados: fem ? 'simuladas' : 'simulados', pequenos: fem ? tx('pequeñas', 'small') : tx('pequeños', 'small'), tipico: fem ? tx('típica', 'typical') : tx('típico', 'typical'), otro: fem ? 'otra' : 'otro' };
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

      const plotBox = h('div'), iccBox = h('div'), catBox = h('div'), cmpBox = h('div');
      function drawPlot() {
        plotBox.innerHTML = '';
        const xl = Math.max((X.min ?? -Infinity) - X.mean, -2.6 * X.sd), xh = 2.6 * X.sd;
        const c = chart({ x: [X.mean + xl, X.mean + xh], y: [0, 1], h: 360, xLabel: `${X.name} (${X.unit})`, yLabel: `P(${ev})`, yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%' });
        const curve = (fn, cls, style, tipObj) => { const pts = []; for (let i = 0; i <= 80; i++) { const x = xl + (xh - xl) * i / 80; pts.push([c.X(X.mean + x), c.Y(fn(x))]); } c.plot.appendChild(s('path', { d: pathFrom(pts), class: cls, style, tip: tipObj })); };
        if (view === 'pool') {
          curve((x) => L(pooled.beta[0] + pooled.beta[1] * x), 'logit-curve', null, { tag: tx('Logit simple', 'Simple logit'), title: tx('Una sola curva para todos', 'A single curve for everyone'), body: tx(`Ignora a qué ${C.n} pertenece cada persona. OR = ${F(pooled.or[1], 3)} por unidad de ${X.short}.`, `It ignores which ${C.n} each person belongs to. OR = ${F(pooled.or[1], 3)} per unit of ${X.short}.`) });
        } else if (view === 'groups') {
          groups.forEach((g) => curve((x) => L(M.b0 + M.b1 * x + g.uHat), 'ml-curve', { stroke: hue(g.j), strokeWidth: 1.2 + Math.sqrt(g.x.length) / 2.5 }, { tag: tx(`Curva de ${G.un} ${C.n}`, `Curve for one ${C.n}`), title: `${g.name} · n = ${g.x.length}`, body: tx(`Proporción observada: ${P(Stats.mean(g.y))}. Intercepto propio û = ${F(g.uHat, 2)} (real: ${F(g.uTrue, 2)}). Todas las curvas tienen la misma forma: sólo se desplazan a izquierda o derecha.`, `Observed proportion: ${P(Stats.mean(g.y))}. Own intercept û = ${F(g.uHat, 2)} (real: ${F(g.uTrue, 2)}). All curves have the same shape: they only shift left or right.`) }));
          curve((x) => L(M.b0 + M.b1 * x), 'logit-curve dark', null, { tag: tx('Efecto fijo', 'Fixed effect'), title: `${C.n.charAt(0).toUpperCase() + C.n.slice(1)} ${G.tipico} (u = 0)`, body: `γ₀₀ = ${F(M.b0, 2)}, γ₁₀ = ${F(M.b1, 3)}.` });
        } else {
          curve((x) => L(M.b0 + M.b1 * x), 'logit-curve dark', null, { tag: tx('Efecto condicional', 'Conditional effect'), title: `${C.n.charAt(0).toUpperCase() + C.n.slice(1)} ${G.tipico}`, body: tx(`Probabilidad para alguien de ${G.un} ${C.n} con u = 0. OR condicional = ${F(Math.exp(M.b1), 3)}: compara dos personas <b>${G.del} ${G.mismo} ${C.n}</b>.`, `Probability for someone in a ${C.n} with u = 0. Conditional OR = ${F(Math.exp(M.b1), 3)}: it compares two people <b>in the same ${C.n}</b>.`) });
          curve((x) => margP(M.b0 + M.b1 * x, M.tau), 'marg-curve', null, { tag: tx('Efecto marginal (promedio poblacional)', 'Marginal effect (population average)'), title: tx('Promedio de todas las curvas de grupo', 'Average of all group curves'), body: tx(`Probabilidad promedio en la población, mezclando todos los ${C.p}. Es <b>más plana</b>: promediar curvas en S produce una S más suave. El OR equivalente (~${F(Math.exp(M.b1 / Math.sqrt(1 + 0.346 * M.tau ** 2)), 3)}) es menor.`, `Average probability in the population, mixing all ${C.p}. It is <b>flatter</b>: averaging S-curves produces a gentler S. The equivalent OR (~${F(Math.exp(M.b1 / Math.sqrt(1 + 0.346 * M.tau ** 2)), 3)}) is smaller.`) });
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
          App.stat(tx('τ (DE de interceptos)', 'τ (SD of intercepts)'), F(M.tau, 3), { tag: tx('Efecto aleatorio', 'Random effect'), title: `τ = ${F(M.tau, 3)} (simulado: ${F(tauTrue, 2)})`, body: tx(`Desviación estándar de los interceptos de ${G.los} ${C.p}, en log-odds.`, `Standard deviation of the intercepts of the ${C.p}, in log-odds.`) }),
          App.stat(tx('ICC latente', 'Latent ICC'), F(icc, 3), { tag: tx('Correlación intraclase', 'Intraclass correlation'), title: `τ² / (τ² + π²/3) = ${F(icc, 3)}`, body: tx(`El ${F(icc * 100, 1)}% de la variación en la propensión latente a ${ev} se debe a diferencias entre ${C.p}.`, `${F(icc * 100, 1)}% of the variation in the latent propensity toward ${ev} is due to differences between ${C.p}.`) }),
          App.stat(tx('Mediana de la razón de odds (MOR)', 'Median odds ratio (MOR)'), F(mor, 2), { tag: tx('Medida intuitiva', 'Intuitive measure'), title: `MOR = exp(√(2τ²) · ${tx('0,6745', '0.6745')}) = ${F(mor, 2)}`, body: tx(`Si tomamos dos personas idénticas de dos ${C.p} al azar, la que está en el ${C.n} de mayor riesgo tiene, en mediana, odds <b>${F(mor, 2)} veces</b> mayores. Se compara directamente con los OR de los predictores: el ${C.n} pesa ${mor > Math.exp(Math.abs(M.b1) * X.sd) ? 'más' : 'menos'} que una DE de ${X.short} (OR ${F(Math.exp(Math.abs(M.b1) * X.sd), 2)}).`, `If we take two identical people from two random ${C.p}, the one in the higher-risk ${C.n} has, in the median, odds <b>${F(mor, 2)} times</b> higher. It can be compared directly with the ORs of the predictors: the ${C.n} weighs ${mor > Math.exp(Math.abs(M.b1) * X.sd) ? 'more' : 'less'} than one SD of ${X.short} (OR ${F(Math.exp(Math.abs(M.b1) * X.sd), 2)}).`) })));
      }
      function drawCat() {
        catBox.innerHTML = '';
        const sorted = [...groups].sort((a, b) => Stats.mean(a.y) - Stats.mean(b.y));
        const c = chart({ x: [-0.5, sorted.length - 0.5], y: [0, 1], h: 260, xTicks: [], yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%', yLabel: `P(${ev})`, xLabel: tx(`${C.p}, ordenados por su proporción observada`, `${C.p}, sorted by their observed proportion`) });
        c.plot.appendChild(s('line', { class: 'grand-line', x1: c.X(-0.5), x2: c.X(sorted.length - 0.5), y1: c.Y(L(M.b0)), y2: c.Y(L(M.b0)), tip: { tag: tx('Efecto fijo', 'Fixed effect'), title: `${C.n.charAt(0).toUpperCase() + C.n.slice(1)} ${G.tipico}: ${P(L(M.b0))}`, body: tx(`Probabilidad para alguien con ${X.short} promedio en ${G.un} ${C.n} con u = 0.`, `Probability for someone with average ${X.short} in a ${C.n} with u = 0.`) } }));
        sorted.forEach((g, k) => {
          const raw = Stats.mean(g.y), shr = L(M.b0 + g.uHat);
          const tipObj = { tag: tx('Encogimiento', 'Shrinkage'), title: `${g.name} · n = ${g.x.length}`, body: tx(`Observado: <b>${P(raw)}</b> → multinivel: <b>${P(shr)}</b>. ${g.x.length < 12 ? `Con sólo ${g.x.length} casos, una proporción de ${P(raw)} es muy poco confiable (¡podría ser 0% o 100% por azar!), así que se acerca mucho al promedio.` : 'Con muchos casos, casi no se mueve.'}`, `Observed: <b>${P(raw)}</b> → multilevel: <b>${P(shr)}</b>. ${g.x.length < 12 ? `With only ${g.x.length} cases, a proportion of ${P(raw)} is very unreliable (it could be 0% or 100% by chance!), so it moves a lot toward the average.` : 'With many cases, it barely moves.'}`) };
          c.plot.appendChild(s('line', { class: 'shrink-arrow', x1: c.X(k), x2: c.X(k), y1: c.Y(raw), y2: c.Y(shr) }));
          c.plot.appendChild(s('circle', { class: 'cat-raw', cx: c.X(k), cy: c.Y(raw), r: 2 + Math.sqrt(g.x.length) * 0.8, tip: tipObj }));
          c.plot.appendChild(s('circle', { class: 'cat-star', cx: c.X(k), cy: c.Y(shr), r: 4, tip: tipObj }));
        });
        catBox.appendChild(c.svg);
      }
      function drawCmp() {
        cmpBox.innerHTML = '';
        const orC = Math.exp(M.b1), orM = Math.exp(M.b1 / Math.sqrt(1 + 0.346 * M.tau ** 2)), orP = pooled.or[1];
        cmpBox.appendChild(h('div', { class: 'stats-row' },
          App.stat('OR condicional (multinivel)', F(orC, 3), { tag: tx('Dentro de un grupo', 'Within a group'), title: `e^γ₁₀ = ${F(orC, 3)} (simulado: ${F(Math.exp(b1True), 3)})`, body: tx(`Compara a dos personas ${G.del} ${G.mismo} ${C.n} que difieren en una unidad de ${X.short}. Es lo que entrega <code>glmer</code> o <code>melogit</code>.`, `It compares two people in the same ${C.n} who differ by one unit of ${X.short}. It is what <code>glmer</code> or <code>melogit</code> report.`) }),
          App.stat('OR marginal (aprox.)', F(orM, 3), { tag: tx('Promedio poblacional', 'Population average'), title: `≈ e^(γ₁₀ / √(1 + 0,346·τ²)) = ${F(orM, 3)}`, body: tx('Efecto promedio en la población, mezclando grupos. Siempre más cercano a 1 que el condicional cuando τ > 0.', 'Average effect in the population, mixing groups. Always closer to 1 than the conditional one when τ > 0.') }),
          App.stat(tx('OR del logit simple', 'OR of the simple logit'), F(orP, 3), { tag: tx('Ignorando los grupos', 'Ignoring the groups'), title: F(orP, 3), body: tx('Un logit común estima, aproximadamente, el efecto <b>marginal</b>, no el condicional. Por eso sus coeficientes suelen ser más pequeños que los del modelo multinivel.', 'An ordinary logit estimates, approximately, the <b>marginal</b> effect, not the conditional one. That is why its coefficients are usually smaller than those of the multilevel model.') })));
      }
      function all() { simulate(); drawPlot(); drawIcc(); drawCat(); drawCmp(); }

      const seg = h('div', { class: 'seg' }, [['pool', tx('Logit simple', 'Simple logit')], ['groups', tx(`Curva por ${C.n}`, `Curve by ${C.n}`)], ['marg', tx('Condicional vs. marginal', 'Conditional vs. marginal')]].map(([k, lbl]) => {
        const b = h('button', { type: 'button', class: k === view ? 'on' : '', onclick: () => { view = k; seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); drawPlot(); } }, lbl);
        return b;
      }));
      el.appendChild(dcard(1, tx(`Probabilidades distintas en ${G.cada || 'cada'} ${C.n}`, `Different probabilities in each ${C.n}`),
        lead(tx(`${SIZES.length} ${C.p} ${G.simulados}. Los círculos son la proporción observada en ${G.cada || 'cada'} ${C.n}. Ajusta cuánto difieren realmente ${G.los} ${C.p} (τ) y compara las vistas.`, `${SIZES.length} simulated ${C.p}. The circles are the observed proportion in each ${C.n}. Adjust how much the ${C.p} really differ (τ) and compare the views.`)),
        h('div', { class: 'controls' }, seg, slider({ label: tx(`Diferencias reales entre ${C.p} (τ, en log-odds)`, `Real differences between ${C.p} (τ, in log-odds)`), min: 0.05, max: 2, step: 0.05, value: tauTrue, fmt: (v) => F(v, 2), onInput: (v) => { tauTrue = v; all(); } })),
        plotBox,
        callout('tip', tx(`En la vista "Curva por ${C.n}", todas las curvas tienen la misma forma y sólo se corren de lado: eso es un <b>intercepto aleatorio</b> en la escala de log-odds. En probabilidades, ese mismo desplazamiento tiene efectos distintos según el punto de la curva.`, `In the "Curve by ${C.n}" view, all curves have the same shape and only shift sideways: that is a <b>random intercept</b> on the log-odds scale. In probabilities, the same shift has different effects depending on the point of the curve.`))));

      el.appendChild(dcard(1, tx(`¿Cuánto importa el ${C.n}? ICC y MOR`, `How much does the ${C.n} matter? ICC and MOR`), lead(tx('En el logit, la varianza individual es fija (π²/3), así que la partición se hace en la escala latente.', 'In the logit, the individual variance is fixed (π²/3), so the partition is done on the latent scale.')), iccBox));
      el.appendChild(dcard(1, tx('Encogimiento de las proporciones', 'Shrinkage of the proportions'),
        lead(tx(`Círculos huecos: proporción observada (tamaño = n). Puntos sólidos: probabilidad estimada por el modelo multinivel. ${G.Los} ${C.p} ${G.pequenos} con proporciones extremas son los que más se mueven.`, `Hollow circles: observed proportion (size = n). Solid dots: probability estimated by the multilevel model. Small ${C.p} with extreme proportions are the ones that move the most.`)),
        catBox));
      el.appendChild(dcard(2, tx('Efectos condicionales vs. marginales: una sutileza clave', 'Conditional vs. marginal effects: a key subtlety'),
        lead(tx(`En modelos lineales, el efecto "dentro de un grupo" y el efecto "promedio en la población" coinciden. En modelos logit <b>no</b>: promediar curvas en S produce una curva más plana. Mira la vista "Condicional vs. marginal" del gráfico de arriba.`, `In linear models, the "within-group" effect and the "population average" effect coincide. In logit models they do <b>not</b>: averaging S-curves produces a flatter curve. Look at the "Conditional vs. marginal" view of the chart above.`)),
        cmpBox,
        callout('note', tx('Ninguno es "el correcto": responden preguntas distintas. El condicional sirve para comparar personas de un mismo grupo; el marginal, para describir la población (por ejemplo, en políticas públicas). Los modelos GEE estiman directamente efectos marginales.', 'Neither is "the correct one": they answer different questions. The conditional one is useful for comparing people in the same group; the marginal one, for describing the population (for example, in public policy). GEE models estimate marginal effects directly.'))));

      el.appendChild(dcard(2, tx('La ecuación', 'The equation'),
        formula([
          { t: tx('logit P(y<sub>ij</sub> = 1)', 'logit P(y<sub>ij</sub> = 1)'), title: tx('Log-odds de la persona i en el grupo j', 'Log-odds of person i in group j'), body: tx(`Probabilidad de ${ev}, en escala logit.`, `Probability of ${ev}, on the logit scale.`) }, ' = ',
          { t: 'γ<sub>00</sub>', title: tx('Intercepto promedio', 'Average intercept'), body: tx(`Log-odds para ${G.un} ${C.n} ${G.tipico}${tx(' con ', ' with ')}${X.short} en su media.`, `Log-odds for a typical ${C.n} with ${X.short} at its mean.`) }, ' + ',
          { t: 'γ<sub>10</sub>x<sub>ij</sub>', title: tx('Efecto del predictor', 'Effect of the predictor'), body: tx('Condicional al grupo: e^γ₁₀ es el OR dentro de un grupo.', 'Conditional on the group: e^γ₁₀ is the OR within a group.') }, ' + ',
          { t: 'u<sub>0j</sub>', title: tx('Efecto aleatorio del grupo', 'Random effect of the group'), body: tx(`u₀ⱼ ~ N(0, τ²). Desplaza la curva de cada ${C.n}.`, `u₀ⱼ ~ N(0, τ²). It shifts the curve of each ${C.n}.`) }]),
        callout('note', tx('A diferencia del modelo lineal multinivel, <b>no hay término de error individual eᵢⱼ</b> en la ecuación: la aleatoriedad individual viene de la distribución binomial (sí/no) del resultado.', 'Unlike the multilevel linear model, <b>there is no individual error term eᵢⱼ</b> in the equation: individual randomness comes from the binomial (yes/no) distribution of the outcome.'))));

      el.appendChild(dcard(3, tx('Estimación y software', 'Estimation and software'),
        lead(tx('La verosimilitud requiere integrar sobre los efectos aleatorios, y esa integral no tiene solución cerrada. El software la aproxima numéricamente (Laplace o cuadratura de Gauss-Hermite adaptativa).', 'The likelihood requires integrating over the random effects, and that integral has no closed-form solution. Software approximates it numerically (Laplace or adaptive Gauss-Hermite quadrature).')),
        h('div', { class: 'stats-row' },
          App.stat('γ₀₀', F(M.b0, 3), { tag: tx('Estimación', 'Estimation'), title: `e.s. = ${F(M.se[0], 3)}`, body: tx(`Simulado: ${F(b0True, 3)}.`, `Simulated: ${F(b0True, 3)}.`) }),
          App.stat('γ₁₀', F(M.b1, 4), { tag: tx('Estimación', 'Estimation'), title: `e.s. = ${F(M.se[1], 4)}, p = ${Stats.fmtP(M.p[1])}`, body: tx(`Simulado: ${F(b1True, 4)}.`, `Simulated: ${F(b1True, 4)}.`) }),
          App.stat('log-verosimilitud', F(M.ll, 2), { tag: tx('Ajuste', 'Fit'), title: tx('log L marginal', 'Marginal log L'), body: tx('Integrando sobre los efectos aleatorios.', 'Integrating over the random effects.') })),
        callout('note', tx('Este sitio estima el modelo de verdad (máxima verosimilitud con cuadratura numérica), así que los resultados deberían coincidir de cerca con los de glmer o melogit.', 'This site actually estimates the model (maximum likelihood with numerical quadrature), so the results should closely match those of glmer or melogit.')),
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R (lme4)'), h('pre', { class: 'code' }, tx(`m <- glmer(${T.cat2.v} ~ ${X.v} + (1 | ${C.v}),\n           family = binomial, data = encuesta, nAGQ = 10)\nsummary(m); exp(fixef(m))      # OR condicionales\nperformance::icc(m)            # ICC latente\nranef(m)                       # u0j encogidos`, `m <- glmer(${T.cat2.v} ~ ${X.v} + (1 | ${C.v}),\n           family = binomial, data = survey, nAGQ = 10)\nsummary(m); exp(fixef(m))      # conditional ORs\nperformance::icc(m)            # latent ICC\nranef(m)                       # shrunken u0j`))),
          h('div', null, h('div', { class: 'f-caption' }, tx('Stata', 'Stata')), h('pre', { class: 'code' }, tx(`melogit ${T.cat2.v} ${X.v} || ${C.v}:, or intpoints(10)\nestat icc\npredict u0, reffects\nmargins, dydx(${X.v})          // efecto marginal promedio`, `melogit ${T.cat2.v} ${X.v} || ${C.v}:, or intpoints(10)\nestat icc\npredict u0, reffects\nmargins, dydx(${X.v})          // average marginal effect`))))));

      drawPlot(); drawIcc(); drawCat(); drawCmp();

      el.appendChild(exercise({
        question: tx(`Un logit multinivel de ${ev}${tx(' con ', ' with ')}${T.pop.units} en ${C.p} entrega un OR = 1,8 para ${X.short}. Un logit simple con los mismos datos entrega OR = 1,6. ¿Por qué difieren?`, `A multilevel logit of ${ev} with ${T.pop.units} in ${C.p} gives an OR = 1.8 for ${X.short}. A simple logit with the same data gives OR = 1.6. Why do they differ?`),
        options: shuffle([
          { text: tx(`El multinivel estima un efecto condicional (dentro de ${G.un} ${G.mismo} ${C.n}); el logit simple, uno aproximadamente marginal, que es más cercano a 1 cuando hay variación entre ${C.p}.`, `The multilevel model estimates a conditional effect (within the same ${C.n}); the simple logit, an approximately marginal one, which is closer to 1 when there is variation between ${C.p}.`), correct: true, why: tx('Es una propiedad de los modelos no lineales: los efectos condicionales son mayores (en valor absoluto) que los marginales cuando τ > 0.', 'It is a property of nonlinear models: conditional effects are larger (in absolute value) than marginal ones when τ > 0.') },
          { text: tx('Uno de los dos modelos está mal estimado.', 'One of the two models is misestimated.'), why: tx('Ambos pueden estar bien: responden preguntas distintas.', 'Both can be correct: they answer different questions.') },
          { text: tx('El modelo multinivel siempre exagera los efectos.', 'The multilevel model always exaggerates the effects.'), why: tx('No los exagera: los mide en otra escala (dentro de grupos).', 'It does not exaggerate them: it measures them on another scale (within groups).') },
          { text: tx(`Porque el multinivel tiene menos ${T.pop.units}.`, `Because the multilevel model has fewer ${T.pop.units}.`), why: tx('Ambos usan los mismos datos.', 'Both use the same data.') },
        ], 131),
      }));
    },
  });
})();
