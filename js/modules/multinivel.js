(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout, depth } = App;
  const F = Stats.fmt;

  const SIZES = [5, 40, 12, 8, 25, 60, 4, 15, 30, 10, 18, 6, 50, 20, 35, 7];

  /** Estimación de intercepto aleatorio por momentos + bayes empírico (aproximación didáctica a REML). */
  function fitRI(groups, xbar) {
    // pendiente "within": centrando dentro de cada grupo
    let sxy = 0, sxx = 0;
    groups.forEach((g) => { const mx = Stats.mean(g.x), my = Stats.mean(g.y); g.x.forEach((x, i) => { sxy += (x - mx) * (g.y[i] - my); sxx += (x - mx) ** 2; }); });
    const b1 = sxy / sxx;
    let rss = 0, N = 0;
    groups.forEach((g) => {
      const mx = Stats.mean(g.x), my = Stats.mean(g.y);
      g.a = my - b1 * (mx - xbar); // intercepto propio (en x = media global)
      g.x.forEach((x, i) => { rss += (g.y[i] - my - b1 * (x - mx)) ** 2; N++; });
    });
    const sigma2 = rss / (N - groups.length - 1);
    let gamma = Stats.mean(groups.map((g) => g.a)), tau2 = 0;
    for (let it = 0; it < 30; it++) {
      const w = groups.map((g) => 1 / (tau2 + sigma2 / g.x.length));
      gamma = Stats.sum(groups.map((g, j) => w[j] * g.a)) / Stats.sum(w);
      const raw = Stats.mean(groups.map((g) => (g.a - gamma) ** 2 - sigma2 / g.x.length));
      tau2 = Math.max(0, raw * groups.length / (groups.length - 1));
    }
    groups.forEach((g) => { g.lambda = tau2 / (tau2 + sigma2 / g.x.length); g.aStar = gamma + g.lambda * (g.a - gamma); });
    return { b1, sigma2, tau2, gamma, icc: tau2 / (tau2 + sigma2) };
  }

  register({
    id: 'multinivel',
    subtitle: (T) => tx(`En ciencias sociales los datos suelen estar <b>agrupados</b>: ${T.pop.units} dentro de ${T.cluster.p}. Las personas de ${T.cluster.f ? 'una misma' : 'un mismo'} ${T.cluster.n} se parecen entre sí, y eso hay que modelarlo.`, `In the social sciences data are often <b>clustered</b>: ${T.pop.units} within ${T.cluster.p}. People in the same ${T.cluster.n} resemble each other, and that needs to be modeled.`),
    render(el, T) {
      const Y = T.y, X = T.xs[0], C = T.cluster, fem = !!C.f;
      const G = { un: fem ? "una" : "un", mismo: fem ? "misma" : "mismo", el: fem ? "la" : "el", del: fem ? "de la" : "del", Los: fem ? tx("Las", "The") : tx("Los", "The"), los: fem ? "las" : "los", simulados: fem ? "simuladas" : "simulados", distintos: fem ? "distintas" : "distintos", pequenos: fem ? tx("pequeñas", "small") : tx("pequeños", "small") };
      const fy = (v) => F(v, Math.max(1, Y.dec));
      const r = Stats.rng(Stats.hashStr(T.id + 'ml'));
      const U = SIZES.map(() => r.normal());
      const Z = SIZES.map((n) => Array.from({ length: n }, () => [r.normal(), r.normal()]));
      const sigE = Y.sd * 0.75;
      let icc = 0.25, view = 'partial';
      const hue = (j) => `hsl(${(j * 137.5) % 360} 55% 45%)`;

      const plotBox = h('div'), statBox = h('div'), catBox = h('div'), iccBox = h('div');
      let groups, est, ols;

      function simulate() {
        const tau = Math.sqrt(icc / (1 - icc)) * sigE;
        groups = SIZES.map((n, j) => {
          const x = Z[j].map(([z1]) => +(X.mean + X.sd * z1).toFixed(1));
          const y = Z[j].map(([, z2], i) => Y.mean + X.beta * (x[i] - X.mean) + tau * U[j] + sigE * z2);
          return { j, name: `${C.n} ${j + 1}`, x, y };
        });
        const allx = groups.flatMap((g) => g.x), ally = groups.flatMap((g) => g.y);
        ols = Stats.ols(ally, [allx]);
        est = fitRI(groups, X.mean);
      }

      function drawPlot() {
        plotBox.innerHTML = '';
        const allx = groups.flatMap((g) => g.x), ally = groups.flatMap((g) => g.y);
        const xl = Math.min(...allx), xh = Math.max(...allx), yl = Math.min(...ally), yh = Math.max(...ally);
        const c = chart({ x: [xl, xh], y: [yl, yh], h: 380, xLabel: `${X.name} (${X.unit})`, yLabel: `${Y.short} (${Y.unit})` });
        groups.forEach((g) => g.x.forEach((x, i) => c.plot.appendChild(s('circle', { class: 'pt ml', cx: c.X(x), cy: c.Y(g.y[i]), r: 3, style: { fill: hue(g.j) },
          tip: { tag: C.n, title: g.name + ` (n = ${g.x.length})`, body: `${X.short} = ${F(x, 1)}, ${Y.short} = ${fy(g.y[i])}.` } }))));
        if (view === 'pool') {
          c.plot.appendChild(s('line', { class: 'reg-line', x1: c.X(xl), x2: c.X(xh), y1: c.Y(ols.beta[0] + ols.beta[1] * xl), y2: c.Y(ols.beta[0] + ols.beta[1] * xh),
            tip: { tag: tx('Pooling completo', 'Complete pooling'), title: tx('Una sola regresión para todos', 'A single regression for everyone'), body: tx(`Ignora que los datos vienen de ${SIZES.length} ${C.p} ${G.distintos}: trata a todas las personas como independientes. Consecuencia: los errores estándar quedan <b>subestimados</b> (exceso de confianza) cuando hay mucha similitud dentro de cada ${C.n}.`, `It ignores that the data come from ${SIZES.length} different ${C.p}: it treats everyone as independent. Consequence: the standard errors are <b>underestimated</b> (overconfidence) when there is a lot of similarity within each ${C.n}.`) } }));
        } else {
          groups.forEach((g) => {
            const a = view === 'nopool' ? g.a : g.aStar, gx0 = Math.min(...g.x), gx1 = Math.max(...g.x);
            const ln = s('line', { class: 'ml-line', x1: c.X(gx0), x2: c.X(gx1), y1: c.Y(a + est.b1 * (gx0 - X.mean)), y2: c.Y(a + est.b1 * (gx1 - X.mean)), style: { stroke: hue(g.j), strokeWidth: 1.5 + Math.sqrt(g.x.length) / 2 },
              tip: { tag: view === 'nopool' ? tx('Sin pooling', 'No pooling') : tx('Pooling parcial (multinivel)', 'Partial pooling (multilevel)'), title: `${g.name} · n = ${g.x.length}`, body: view === 'nopool'
                ? tx(`Intercepto estimado sólo con sus ${g.x.length} casos: <b>${fy(g.a)}</b>. Con pocos casos, esta estimación es muy ruidosa.`, `Intercept estimated only with its ${g.x.length} cases: <b>${fy(g.a)}</b>. With few cases, this estimate is very noisy.`)
                : tx(`Intercepto propio (${fy(g.a)}) "encogido" hacia la media general (${fy(est.gamma)}) → <b>${fy(g.aStar)}</b>. Peso de sus propios datos λ = ${F(g.lambda, 2)}: ${g.lambda > 0.8 ? `con ${g.x.length} casos, confiamos mucho en su información` : `con sólo ${g.x.length} casos, el modelo se apoya más en el promedio de todos ${G.los} ${C.p}`}.`, `Own intercept (${fy(g.a)}) "shrunk" toward the overall mean (${fy(est.gamma)}) → <b>${fy(g.aStar)}</b>. Weight of its own data λ = ${F(g.lambda, 2)}: ${g.lambda > 0.8 ? `with ${g.x.length} cases, we trust its information a lot` : `with only ${g.x.length} cases, the model relies more on the average of all ${C.p}`}.`) } });
            c.plot.appendChild(ln);
          });
          if (view === 'partial') c.plot.appendChild(s('line', { class: 'reg-simple', x1: c.X(xl), x2: c.X(xh), y1: c.Y(est.gamma + est.b1 * (xl - X.mean)), y2: c.Y(est.gamma + est.b1 * (xh - X.mean)),
            tip: { tag: tx('Efecto fijo', 'Fixed effect'), title: tx(`Recta promedio: γ₀₀ = ${fy(est.gamma)}, γ₁₀ = ${F(est.b1, 2)}`, `Average line: γ₀₀ = ${fy(est.gamma)}, γ₁₀ = ${F(est.b1, 2)}`), body: tx(`La relación "típica" entre ${X.short} y ${Y.short} para ${G.un} ${C.n} promedio. Cada ${C.n} se desvía de ella en u₀ⱼ.`, `The "typical" relationship between ${X.short} and ${Y.short} for an average ${C.n}. Each ${C.n} deviates from it by u₀ⱼ.`) } }));
        }
        plotBox.appendChild(c.svg);
      }

      function drawIcc() {
        iccBox.innerHTML = '';
        const tot = est.tau2 + est.sigma2, pt = est.tau2 / tot;
        iccBox.appendChild(h('div', { class: 'vpart' },
          h('div', { class: 'vpart-b', style: { width: (pt * 100) + '%' }, tip: { tag: tx('Varianza entre grupos', 'Between-group variance'), title: `τ² = ${F(est.tau2, 1)} (${F(pt * 100, 1)}%)`, body: tx(`Parte de la variación de ${Y.short} que se debe a <b>en qué ${C.n} está</b> cada persona: diferencias sistemáticas entre ${C.p}.`, `The part of the variation in ${Y.short} due to <b>which ${C.n}</b> each person is in: systematic differences between ${C.p}.`) } }, pt > 0.08 ? tx('entre ', 'between ') + C.p : ''),
          h('div', { class: 'vpart-w', style: { width: ((1 - pt) * 100) + '%' }, tip: { tag: tx('Varianza dentro de los grupos', 'Within-group variance'), title: `σ² = ${F(est.sigma2, 1)} (${F((1 - pt) * 100, 1)}%)`, body: tx(`Variación entre personas ${G.del} <b>${G.mismo}</b> ${C.n}: diferencias individuales.`, `Variation between people in the <b>same</b> ${C.n}: individual differences.`) } }, tx('dentro de cada ', 'within each ') + C.n)));
        statBox.innerHTML = '';
        statBox.append(
          App.stat(tx('ICC estimado', 'Estimated ICC'), F(est.icc, 3), { tag: tx('Correlación intraclase', 'Intraclass correlation'), title: `ICC = τ² / (τ² + σ²) = ${F(est.icc, 3)}`, body: tx(`El ${F(est.icc * 100, 1)}% de la variación de ${Y.short} está <b>entre ${C.p}</b>. También es la correlación esperada entre dos personas ${G.del} ${G.mismo} ${C.n}. Con ICC > 0,05 suele justificarse un modelo multinivel.`, `${F(est.icc * 100, 1)}% of the variation in ${Y.short} lies <b>between ${C.p}</b>. It is also the expected correlation between two people in the same ${C.n}. An ICC > 0.05 usually justifies a multilevel model.`) }),
          App.stat(tx('Pendiente (efecto fijo)', 'Slope (fixed effect)'), F(est.b1, 2), { tag: tx('Efecto fijo γ₁₀', 'Fixed effect γ₁₀'), title: tx(`Por cada unidad de ${X.short}: ${F(est.b1, 2)}`, `For each unit of ${X.short}: ${F(est.b1, 2)}`), body: tx('Igual que en regresión, pero estimada comparando personas <b>dentro</b> de un mismo grupo.', 'Same as in regression, but estimated by comparing people <b>within</b> the same group.') }),
          App.stat('e.s. ingenuo (MCO)', F(ols.se[1], 3), { tag: tx('Error estándar', 'Standard error'), title: tx('Error estándar si ignoramos la agrupación', 'Standard error if we ignore the clustering'), body: tx('MCO trata cada caso como información independiente. Con datos agrupados, eso infla la "cantidad de información" y achica los errores estándar más de lo debido, sobre todo para variables de nivel grupal.', 'OLS treats each case as independent information. With clustered data, that inflates the "amount of information" and shrinks the standard errors more than it should, especially for group-level variables.') }),
          App.stat(tx(`n° de ${C.p}`, `no. of ${C.p}`), SIZES.length, { tag: tx('Estructura', 'Structure'), title: `${SIZES.length} ${C.p}, ${SIZES.reduce((a, b) => a + b, 0)} ${T.pop.units}`, body: tx(`Tamaños muy distintos: entre ${Math.min(...SIZES)} y ${Math.max(...SIZES)} casos por ${C.n}.`, `Very different sizes: between ${Math.min(...SIZES)} and ${Math.max(...SIZES)} cases per ${C.n}.`) }));
      }

      function drawCat() {
        catBox.innerHTML = '';
        const sorted = [...groups].sort((a, b) => a.a - b.a);
        const all = groups.flatMap((g) => [g.a, g.aStar]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.08;
        const c = chart({ x: [-0.5, sorted.length - 0.5], y: [lo - pad, hi + pad], h: 280, xTicks: [], yLabel: `intercepto (${Y.short})`, xLabel: tx(`${C.p}, ordenados por su intercepto propio`, `${C.p}, sorted by their own intercept`) });
        c.plot.appendChild(s('line', { class: 'mean-line thin', x1: c.X(-0.5), x2: c.X(sorted.length - 0.5), y1: c.Y(est.gamma), y2: c.Y(est.gamma), tip: { tag: tx('Media general', 'Overall mean'), title: `γ₀₀ = ${fy(est.gamma)}`, body: tx(`Hacia aquí "tira" el modelo multinivel a cada ${C.n}.`, `This is where the multilevel model "pulls" each ${C.n}.`) } }));
        sorted.forEach((g, k) => {
          c.plot.appendChild(s('line', { class: 'shrink-arrow', x1: c.X(k), x2: c.X(k), y1: c.Y(g.a), y2: c.Y(g.aStar) }));
          const tipObj = { tag: tx('Encogimiento (shrinkage)', 'Shrinkage'), title: `${g.name} · n = ${g.x.length}`, body: tx(`Sin pooling: <b>${fy(g.a)}</b> → multinivel: <b>${fy(g.aStar)}</b>. λ = ${F(g.lambda, 2)}: ${g.x.length < 10 ? 'pocos casos → se mueve mucho hacia la media.' : 'muchos casos → casi no se mueve.'}`, `No pooling: <b>${fy(g.a)}</b> → multilevel: <b>${fy(g.aStar)}</b>. λ = ${F(g.lambda, 2)}: ${g.x.length < 10 ? 'few cases → it moves a lot toward the mean.' : 'many cases → it barely moves.'}`) };
          c.plot.appendChild(s('circle', { class: 'cat-raw', cx: c.X(k), cy: c.Y(g.a), r: 2 + Math.sqrt(g.x.length) * 0.8, tip: tipObj }));
          c.plot.appendChild(s('circle', { class: 'cat-star', cx: c.X(k), cy: c.Y(g.aStar), r: 4, tip: tipObj }));
        });
        catBox.appendChild(c.svg);
      }

      function all() { simulate(); drawPlot(); drawIcc(); drawCat(); }
      simulate();

      const viewSeg = h('div', { class: 'seg' }, [['pool', tx('Pooling completo', 'Complete pooling')], ['nopool', tx('Sin pooling', 'No pooling')], ['partial', tx('Multinivel (pooling parcial)', 'Multilevel (partial pooling)')]].map(([k, lbl]) => {
        const b = h('button', { type: 'button', class: k === view ? 'on' : '', onclick: () => { view = k; viewSeg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); drawPlot(); } }, lbl);
        return b;
      }));

      el.appendChild(depth(1, card(tx(`Personas dentro de ${C.p}`, `People within ${C.p}`),
        lead(tx(`${SIZES.length} ${C.p} ${G.simulados}, cada color es ${G.un} ${C.n}. Cambia la forma de modelar los datos y pasa el mouse sobre las rectas. Mueve el ICC para cambiar cuánto se parecen las personas de ${G.un} ${G.mismo} ${C.n}.`, `${SIZES.length} simulated ${C.p}; each color is one ${C.n}. Change how the data are modeled and hover over the lines. Move the ICC to change how much people in the same ${C.n} resemble each other.`)),
        h('div', { class: 'controls' }, viewSeg, slider({ label: tx('ICC real (similitud dentro del grupo)', 'Real ICC (similarity within the group)'), min: 0, max: 0.6, step: 0.02, value: icc, fmt: (v) => F(v, 2), onInput: (v) => { icc = v; all(); } })),
        plotBox,
        h('div', { class: 'three-ways' },
          h('div', { tip: { tag: tx('Estrategia 1', 'Strategy 1'), title: tx('Pooling completo', 'Complete pooling'), body: tx('Una sola regresión, ignorando los grupos. Simple, pero viola el supuesto de independencia.', 'A single regression, ignoring the groups. Simple, but it violates the independence assumption.') } }, h('b', null, tx('Pooling completo', 'Complete pooling')), ' — todos iguales'),
          h('div', { tip: { tag: tx('Estrategia 2', 'Strategy 2'), title: tx('Sin pooling', 'No pooling'), body: tx(`Un intercepto separado por ${C.n}, estimado sólo con sus datos (equivale a "efectos fijos" de grupo). ${G.Los} ${C.p} ${G.pequenos} tienen estimaciones muy inestables.`, `A separate intercept for each ${C.n}, estimated only with its own data (equivalent to group "fixed effects"). Small ${C.p} have very unstable estimates.`) } }, h('b', null, tx('Sin pooling', 'No pooling')), tx(' — cada uno por su cuenta', ' — each on its own')),
          h('div', { tip: { tag: tx('Estrategia 3', 'Strategy 3'), title: tx('Pooling parcial', 'Partial pooling'), body: tx(`El modelo multinivel: cada ${C.n} tiene su intercepto, pero "toma prestada" información de los demás. ${G.Los} ${C.p} con pocos datos se acercan más a la media general.`, `The multilevel model: each ${C.n} has its own intercept, but "borrows" information from the others. ${C.p.charAt(0).toUpperCase() + C.p.slice(1)} with little data move closer to the overall mean.`) } }, h('b', null, tx('Multinivel', 'Multilevel')), tx(' — un punto medio inteligente', ' — a smart middle ground'))))));
      el.appendChild(depth(1, card(tx('¿Cuánto importa el grupo? La correlación intraclase (ICC)', 'How much does the group matter? The intraclass correlation (ICC)'),
        lead(tx(`La variación total de ${Y.short} se divide en dos partes. Pasa el mouse sobre cada una.`, `The total variation in ${Y.short} is split into two parts. Hover over each one.`)),
        iccBox, statBox,
        formula([
          { t: 'ICC', title: tx('Coeficiente de correlación intraclase', 'Intraclass correlation coefficient'), body: tx('Proporción de la varianza total que está entre grupos. Va de 0 (el grupo no importa) a 1 (todo se explica por el grupo).', 'Proportion of the total variance that lies between groups. It ranges from 0 (the group does not matter) to 1 (everything is explained by the group).') }, ' = ',
          { t: '<span class="frac"><span>τ²</span><span>τ² + σ²</span></span>', title: tx('Varianza entre ÷ varianza total', 'Between variance ÷ total variance'), body: tx('τ² (tau cuadrado): varianza de los interceptos de los grupos. σ²: varianza de las personas dentro de cada grupo.', 'τ² (tau squared): variance of the group intercepts. σ²: variance of the people within each group.') }]))));

      el.appendChild(depth(2, card(tx('El encogimiento (shrinkage), grupo por grupo', 'Shrinkage, group by group'),
        lead(tx(`Círculos huecos: intercepto de cada ${C.n} estimado sólo con sus datos (su tamaño indica n). Puntos sólidos: estimación multinivel. Las líneas muestran cuánto "encoge" cada ${C.n} hacia la media general.`, `Hollow circles: intercept of each ${C.n} estimated only with its own data (its size indicates n). Solid dots: multilevel estimate. The lines show how much each ${C.n} "shrinks" toward the overall mean.`)),
        catBox,
        callout('tip', tx(`Observa que ${G.los} ${C.p} <b>${G.pequenos}</b> (círculos chicos) se mueven mucho más que los grandes. El modelo desconfía de estimaciones basadas en pocos casos.`, `Notice that the <b>small</b> ${C.p} (small circles) move much more than the large ones. The model distrusts estimates based on few cases.`)))));

      el.appendChild(depth(2, card(tx('La ecuación en dos niveles', 'The equation in two levels'),
        h('div', { class: 'f-caption' }, tx(`Nivel 1: personas (i) dentro de ${C.p} (j)`, `Level 1: people (i) within ${C.p} (j)`)),
        formula([
          { t: 'y<sub>ij</sub>', title: tx(`${Y.short} de la persona i en ${G.el} ${C.n} j`, `${Y.short} of person i in ${C.n} j`), body: tx('Dos subíndices: uno para la persona y otro para su grupo.', 'Two subscripts: one for the person and another for their group.') }, ' = ',
          { t: 'β<sub>0j</sub>', title: tx(`Intercepto ${G.del} ${C.n} j`, `Intercept of ${C.n} j`), body: tx(`Cada ${C.n} tiene su propio intercepto: por eso lleva el subíndice j.`, `Each ${C.n} has its own intercept: that is why it carries the subscript j.`) }, ' + ',
          { t: 'β<sub>1</sub>x<sub>ij</sub>', title: tx('Efecto del predictor', 'Effect of the predictor'), body: tx(`Igual para todos ${G.los} ${C.p} (en este modelo). Si también variara, sería un modelo de pendientes aleatorias.`, `The same for all ${C.p} (in this model). If it also varied, it would be a random slopes model.`) }, ' + ',
          { t: 'e<sub>ij</sub>', title: tx('Error individual', 'Individual error'), body: tx(`Desviación de cada persona respecto de la recta de su ${C.n}. Varianza σ².`, `Deviation of each person from the line of their ${C.n}. Variance σ².`) }]),
        h('div', { class: 'f-caption' }, tx(`Nivel 2: ${C.p}`, `Level 2: ${C.p}`)),
        formula([
          { t: 'β<sub>0j</sub>', title: tx(`Intercepto ${G.del} ${C.n} j`, `Intercept of ${C.n} j`), body: tx('Ahora se modela como variable.', 'Now it is modeled as a variable.') }, ' = ',
          { t: 'γ<sub>00</sub>', title: tx('Intercepto promedio (efecto fijo)', 'Average intercept (fixed effect)'), body: tx(`El intercepto de ${G.un} ${C.n} "típico".`, `The intercept of a "typical" ${C.n}.`) }, ' + ',
          { t: 'u<sub>0j</sub>', title: tx('Efecto aleatorio del grupo', 'Random effect of the group'), body: tx(`Cuánto se desvía ${G.el} ${C.n} j del promedio. Se asume normal con media 0 y varianza τ². Es lo que hace "multinivel" al modelo.`, `How much ${C.n} j deviates from the average. It is assumed normal with mean 0 and variance τ². It is what makes the model "multilevel".`) }]),
        callout('note', tx(`En R: <code>lmer(${Y.v} ~ ${X.v} + (1 | ${C.v}), data)</code> del paquete lme4. En Stata: <code>mixed ${Y.v} ${X.v} || ${C.v}:</code>. El término <code>(1 | ${C.v})</code> pide un intercepto aleatorio por ${C.n}.`, `In R: <code>lmer(${Y.v} ~ ${X.v} + (1 | ${C.v}), data)</code> from the lme4 package. In Stata: <code>mixed ${Y.v} ${X.v} || ${C.v}:</code>. The term <code>(1 | ${C.v})</code> requests a random intercept for each ${C.n}.`)))));

      el.appendChild(depth(3, card(tx('La fórmula del encogimiento', 'The shrinkage formula'),
        formula([
          { t: 'β̂<sub>0j</sub><sup>ML</sup>', title: tx('Estimación multinivel del grupo j', 'Multilevel estimate for group j'), body: tx('Lo que el modelo predice para el intercepto del grupo.', "What the model predicts for the group's intercept.") }, ' = ',
          { t: 'λ<sub>j</sub>', title: tx('Peso de los datos propios', 'Weight of its own data'), body: tx('Entre 0 y 1.', 'Between 0 and 1.') }, ' · ',
          { t: 'ȳ<sub>j</sub>', title: tx('Estimación sin pooling', 'No-pooling estimate'), body: tx('Basada sólo en los datos del grupo j.', 'Based only on the data of group j.') }, ' + ',
          { t: '(1 − λ<sub>j</sub>)', title: tx('Peso de la media general', 'Weight of the overall mean'), body: tx('Lo que se "toma prestado" de los demás grupos.', 'What is "borrowed" from the other groups.') }, ' · ',
          { t: 'γ̂<sub>00</sub>', title: tx('Media general', 'Overall mean'), body: tx('El intercepto promedio.', 'The average intercept.') }]),
        formula([
          { t: 'λ<sub>j</sub>', title: tx('Confiabilidad del grupo j', 'Reliability of group j'), body: tx('Qué tan confiable es la media del grupo como estimación de su intercepto real.', "How reliable the group mean is as an estimate of its real intercept.") }, ' = ',
          { t: '<span class="frac"><span>τ²</span><span>τ² + σ²/n<sub>j</sub></span></span>', title: tx('Varianza real ÷ (varianza real + ruido)', 'Real variance ÷ (real variance + noise)'), body: tx('σ²/n<sub>j</sub> es el ruido de la media del grupo: baja cuando el grupo es grande (λ → 1) y sube cuando es pequeño (λ → 0). Si τ² es grande (grupos muy distintos), también se confía más en cada grupo.', 'σ²/n<sub>j</sub> is the noise of the group mean: it goes down when the group is large (λ → 1) and up when it is small (λ → 0). If τ² is large (very different groups), each group is also trusted more.') }]),
        callout('note', tx('El software real estima τ² y σ² por máxima verosimilitud restringida (REML). Aquí usamos una aproximación por momentos que produce resultados muy parecidos y permite ver la lógica.', 'Real software estimates τ² and σ² by restricted maximum likelihood (REML). Here we use a method-of-moments approximation that gives very similar results and lets you see the logic.')))));

      drawPlot(); drawIcc(); drawCat();

      el.appendChild(exercise({
        question: tx(`Un modelo multinivel de ${Y.short}${tx(' con ', ' with ')}${T.pop.units} en ${C.p} estima un ICC = 0,20. ¿Qué significa?`, `A multilevel model of ${Y.short} with ${T.pop.units} in ${C.p} estimates an ICC = 0.20. What does it mean?`),
        options: shuffle([
          { text: tx(`El 20% de la variación de ${Y.short} se debe a diferencias entre ${C.p}.`, `20% of the variation in ${Y.short} is due to differences between ${C.p}.`), correct: true, why: tx(`Y el 80% restante a diferencias entre personas dentro de ${G.un} ${G.mismo} ${C.n}.`, `And the remaining 80% to differences between people within the same ${C.n}.`) },
          { text: tx(`El 20% de ${G.los} ${C.p} tiene un efecto significativo.`, `20% of the ${C.p} have a significant effect.`), why: tx('El ICC no se refiere a cuántos grupos son significativos.', 'The ICC does not refer to how many groups are significant.') },
          { text: tx(`${X.short} explica el 20% de ${Y.short}.`, `${X.short} explains 20% of ${Y.short}.`), why: tx('El ICC describe la estructura de la varianza (entre vs. dentro), no el poder explicativo de un predictor.', 'The ICC describes the structure of the variance (between vs. within), not the explanatory power of a predictor.') },
          { text: tx('No es necesario un modelo multinivel porque el ICC es bajo.', 'A multilevel model is not needed because the ICC is low.'), why: tx('Un ICC de 0,20 es considerable: ignorarlo subestimaría los errores estándar.', 'An ICC of 0.20 is considerable: ignoring it would underestimate the standard errors.') },
        ], 61),
      }));
    },
  });
})();
