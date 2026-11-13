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
    subtitle: (T) => `En ciencias sociales los datos suelen estar <b>agrupados</b>: ${T.pop.units} dentro de ${T.cluster.p}. Las personas de ${T.cluster.f ? 'una misma' : 'un mismo'} ${T.cluster.n} se parecen entre sí, y eso hay que modelarlo.`,
    render(el, T) {
      const Y = T.y, X = T.xs[0], C = T.cluster, fem = !!C.f;
      const G = { un: fem ? "una" : "un", mismo: fem ? "misma" : "mismo", el: fem ? "la" : "el", del: fem ? "de la" : "del", Los: fem ? "Las" : "Los", los: fem ? "las" : "los", simulados: fem ? "simuladas" : "simulados", distintos: fem ? "distintas" : "distintos", pequenos: fem ? "pequeñas" : "pequeños" };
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
            tip: { tag: 'Pooling completo', title: 'Una sola regresión para todos', body: `Ignora que los datos vienen de ${SIZES.length} ${C.p} ${G.distintos}: trata a todas las personas como independientes. Consecuencia: los errores estándar quedan <b>subestimados</b> (exceso de confianza) cuando hay mucha similitud dentro de cada ${C.n}.` } }));
        } else {
          groups.forEach((g) => {
            const a = view === 'nopool' ? g.a : g.aStar, gx0 = Math.min(...g.x), gx1 = Math.max(...g.x);
            const ln = s('line', { class: 'ml-line', x1: c.X(gx0), x2: c.X(gx1), y1: c.Y(a + est.b1 * (gx0 - X.mean)), y2: c.Y(a + est.b1 * (gx1 - X.mean)), style: { stroke: hue(g.j), strokeWidth: 1.5 + Math.sqrt(g.x.length) / 2 },
              tip: { tag: view === 'nopool' ? 'Sin pooling' : 'Pooling parcial (multinivel)', title: `${g.name} · n = ${g.x.length}`, body: view === 'nopool'
                ? `Intercepto estimado sólo con sus ${g.x.length} casos: <b>${fy(g.a)}</b>. Con pocos casos, esta estimación es muy ruidosa.`
                : `Intercepto propio (${fy(g.a)}) "encogido" hacia la media general (${fy(est.gamma)}) → <b>${fy(g.aStar)}</b>. Peso de sus propios datos λ = ${F(g.lambda, 2)}: ${g.lambda > 0.8 ? `con ${g.x.length} casos, confiamos mucho en su información` : `con sólo ${g.x.length} casos, el modelo se apoya más en el promedio de todos ${G.los} ${C.p}`}.` } });
            c.plot.appendChild(ln);
          });
          if (view === 'partial') c.plot.appendChild(s('line', { class: 'reg-simple', x1: c.X(xl), x2: c.X(xh), y1: c.Y(est.gamma + est.b1 * (xl - X.mean)), y2: c.Y(est.gamma + est.b1 * (xh - X.mean)),
            tip: { tag: 'Efecto fijo', title: `Recta promedio: γ₀₀ = ${fy(est.gamma)}, γ₁₀ = ${F(est.b1, 2)}`, body: `La relación "típica" entre ${X.short} y ${Y.short} para ${G.un} ${C.n} promedio. Cada ${C.n} se desvía de ella en u₀ⱼ.` } }));
        }
        plotBox.appendChild(c.svg);
      }

      function drawIcc() {
        iccBox.innerHTML = '';
        const tot = est.tau2 + est.sigma2, pt = est.tau2 / tot;
        iccBox.appendChild(h('div', { class: 'vpart' },
          h('div', { class: 'vpart-b', style: { width: (pt * 100) + '%' }, tip: { tag: 'Varianza entre grupos', title: `τ² = ${F(est.tau2, 1)} (${F(pt * 100, 1)}%)`, body: `Parte de la variación de ${Y.short} que se debe a <b>en qué ${C.n} está</b> cada persona: diferencias sistemáticas entre ${C.p}.` } }, pt > 0.08 ? 'entre ' + C.p : ''),
          h('div', { class: 'vpart-w', style: { width: ((1 - pt) * 100) + '%' }, tip: { tag: 'Varianza dentro de los grupos', title: `σ² = ${F(est.sigma2, 1)} (${F((1 - pt) * 100, 1)}%)`, body: `Variación entre personas ${G.del} <b>${G.mismo}</b> ${C.n}: diferencias individuales.` } }, 'dentro de cada ' + C.n)));
        statBox.innerHTML = '';
        statBox.append(
          App.stat('ICC estimado', F(est.icc, 3), { tag: 'Correlación intraclase', title: `ICC = τ² / (τ² + σ²) = ${F(est.icc, 3)}`, body: `El ${F(est.icc * 100, 1)}% de la variación de ${Y.short} está <b>entre ${C.p}</b>. También es la correlación esperada entre dos personas ${G.del} ${G.mismo} ${C.n}. Con ICC > 0,05 suele justificarse un modelo multinivel.` }),
          App.stat('Pendiente (efecto fijo)', F(est.b1, 2), { tag: 'Efecto fijo γ₁₀', title: `Por cada unidad de ${X.short}: ${F(est.b1, 2)}`, body: 'Igual que en regresión, pero estimada comparando personas <b>dentro</b> de un mismo grupo.' }),
          App.stat('e.s. ingenuo (MCO)', F(ols.se[1], 3), { tag: 'Error estándar', title: 'Error estándar si ignoramos la agrupación', body: 'MCO trata cada caso como información independiente. Con datos agrupados, eso infla la "cantidad de información" y achica los errores estándar más de lo debido, sobre todo para variables de nivel grupal.' }),
          App.stat(`n° de ${C.p}`, SIZES.length, { tag: 'Estructura', title: `${SIZES.length} ${C.p}, ${SIZES.reduce((a, b) => a + b, 0)} ${T.pop.units}`, body: `Tamaños muy distintos: entre ${Math.min(...SIZES)} y ${Math.max(...SIZES)} casos por ${C.n}.` }));
      }

      function drawCat() {
        catBox.innerHTML = '';
        const sorted = [...groups].sort((a, b) => a.a - b.a);
        const all = groups.flatMap((g) => [g.a, g.aStar]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.08;
        const c = chart({ x: [-0.5, sorted.length - 0.5], y: [lo - pad, hi + pad], h: 280, xTicks: [], yLabel: `intercepto (${Y.short})`, xLabel: `${C.p}, ordenados por su intercepto propio` });
        c.plot.appendChild(s('line', { class: 'mean-line thin', x1: c.X(-0.5), x2: c.X(sorted.length - 0.5), y1: c.Y(est.gamma), y2: c.Y(est.gamma), tip: { tag: 'Media general', title: `γ₀₀ = ${fy(est.gamma)}`, body: `Hacia aquí "tira" el modelo multinivel a cada ${C.n}.` } }));
        sorted.forEach((g, k) => {
          c.plot.appendChild(s('line', { class: 'shrink-arrow', x1: c.X(k), x2: c.X(k), y1: c.Y(g.a), y2: c.Y(g.aStar) }));
          const tipObj = { tag: 'Encogimiento (shrinkage)', title: `${g.name} · n = ${g.x.length}`, body: `Sin pooling: <b>${fy(g.a)}</b> → multinivel: <b>${fy(g.aStar)}</b>. λ = ${F(g.lambda, 2)}: ${g.x.length < 10 ? 'pocos casos → se mueve mucho hacia la media.' : 'muchos casos → casi no se mueve.'}` };
          c.plot.appendChild(s('circle', { class: 'cat-raw', cx: c.X(k), cy: c.Y(g.a), r: 2 + Math.sqrt(g.x.length) * 0.8, tip: tipObj }));
          c.plot.appendChild(s('circle', { class: 'cat-star', cx: c.X(k), cy: c.Y(g.aStar), r: 4, tip: tipObj }));
        });
        catBox.appendChild(c.svg);
      }

      function all() { simulate(); drawPlot(); drawIcc(); drawCat(); }
      simulate();

      const viewSeg = h('div', { class: 'seg' }, [['pool', 'Pooling completo'], ['nopool', 'Sin pooling'], ['partial', 'Multinivel (pooling parcial)']].map(([k, lbl]) => {
        const b = h('button', { type: 'button', class: k === view ? 'on' : '', onclick: () => { view = k; viewSeg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); drawPlot(); } }, lbl);
        return b;
      }));

      el.appendChild(depth(1, card(`Personas dentro de ${C.p}`,
        lead(`${SIZES.length} ${C.p} ${G.simulados}, cada color es ${G.un} ${C.n}. Cambia la forma de modelar los datos y pasa el mouse sobre las rectas. Mueve el ICC para cambiar cuánto se parecen las personas de ${G.un} ${G.mismo} ${C.n}.`),
        h('div', { class: 'controls' }, viewSeg, slider({ label: 'ICC real (similitud dentro del grupo)', min: 0, max: 0.6, step: 0.02, value: icc, fmt: (v) => F(v, 2), onInput: (v) => { icc = v; all(); } })),
        plotBox,
        h('div', { class: 'three-ways' },
          h('div', { tip: { tag: 'Estrategia 1', title: 'Pooling completo', body: 'Una sola regresión, ignorando los grupos. Simple, pero viola el supuesto de independencia.' } }, h('b', null, 'Pooling completo'), ' — todos iguales'),
          h('div', { tip: { tag: 'Estrategia 2', title: 'Sin pooling', body: `Un intercepto separado por ${C.n}, estimado sólo con sus datos (equivale a "efectos fijos" de grupo). ${G.Los} ${C.p} ${G.pequenos} tienen estimaciones muy inestables.` } }, h('b', null, 'Sin pooling'), ' — cada uno por su cuenta'),
          h('div', { tip: { tag: 'Estrategia 3', title: 'Pooling parcial', body: `El modelo multinivel: cada ${C.n} tiene su intercepto, pero "toma prestada" información de los demás. ${G.Los} ${C.p} con pocos datos se acercan más a la media general.` } }, h('b', null, 'Multinivel'), ' — un punto medio inteligente')))));
      el.appendChild(depth(1, card('¿Cuánto importa el grupo? La correlación intraclase (ICC)',
        lead(`La variación total de ${Y.short} se divide en dos partes. Pasa el mouse sobre cada una.`),
        iccBox, statBox,
        formula([
          { t: 'ICC', title: 'Coeficiente de correlación intraclase', body: 'Proporción de la varianza total que está entre grupos. Va de 0 (el grupo no importa) a 1 (todo se explica por el grupo).' }, ' = ',
          { t: '<span class="frac"><span>τ²</span><span>τ² + σ²</span></span>', title: 'Varianza entre ÷ varianza total', body: 'τ² (tau cuadrado): varianza de los interceptos de los grupos. σ²: varianza de las personas dentro de cada grupo.' }]))));

      el.appendChild(depth(2, card('El encogimiento (shrinkage), grupo por grupo',
        lead(`Círculos huecos: intercepto de cada ${C.n} estimado sólo con sus datos (su tamaño indica n). Puntos sólidos: estimación multinivel. Las líneas muestran cuánto "encoge" cada ${C.n} hacia la media general.`),
        catBox,
        callout('tip', `Observa que ${G.los} ${C.p} <b>${G.pequenos}</b> (círculos chicos) se mueven mucho más que los grandes. El modelo desconfía de estimaciones basadas en pocos casos.`))));

      el.appendChild(depth(2, card('La ecuación en dos niveles',
        h('div', { class: 'f-caption' }, `Nivel 1: personas (i) dentro de ${C.p} (j)`),
        formula([
          { t: 'y<sub>ij</sub>', title: `${Y.short} de la persona i en ${G.el} ${C.n} j`, body: 'Dos subíndices: uno para la persona y otro para su grupo.' }, ' = ',
          { t: 'β<sub>0j</sub>', title: `Intercepto ${G.del} ${C.n} j`, body: `Cada ${C.n} tiene su propio intercepto: por eso lleva el subíndice j.` }, ' + ',
          { t: 'β<sub>1</sub>x<sub>ij</sub>', title: 'Efecto del predictor', body: `Igual para todos ${G.los} ${C.p} (en este modelo). Si también variara, sería un modelo de pendientes aleatorias.` }, ' + ',
          { t: 'e<sub>ij</sub>', title: 'Error individual', body: `Desviación de cada persona respecto de la recta de su ${C.n}. Varianza σ².` }]),
        h('div', { class: 'f-caption' }, `Nivel 2: ${C.p}`),
        formula([
          { t: 'β<sub>0j</sub>', title: `Intercepto ${G.del} ${C.n} j`, body: 'Ahora se modela como variable.' }, ' = ',
          { t: 'γ<sub>00</sub>', title: 'Intercepto promedio (efecto fijo)', body: `El intercepto de ${G.un} ${C.n} "típico".` }, ' + ',
          { t: 'u<sub>0j</sub>', title: 'Efecto aleatorio del grupo', body: `Cuánto se desvía ${G.el} ${C.n} j del promedio. Se asume normal con media 0 y varianza τ². Es lo que hace "multinivel" al modelo.` }]),
        callout('note', `En R: <code>lmer(${Y.v} ~ ${X.v} + (1 | ${C.v}), data)</code> del paquete lme4. En Stata: <code>mixed ${Y.v} ${X.v} || ${C.v}:</code>. El término <code>(1 | ${C.v})</code> pide un intercepto aleatorio por ${C.n}.`))));

      el.appendChild(depth(3, card('La fórmula del encogimiento',
        formula([
          { t: 'β̂<sub>0j</sub><sup>ML</sup>', title: 'Estimación multinivel del grupo j', body: 'Lo que el modelo predice para el intercepto del grupo.' }, ' = ',
          { t: 'λ<sub>j</sub>', title: 'Peso de los datos propios', body: 'Entre 0 y 1.' }, ' · ',
          { t: 'ȳ<sub>j</sub>', title: 'Estimación sin pooling', body: 'Basada sólo en los datos del grupo j.' }, ' + ',
          { t: '(1 − λ<sub>j</sub>)', title: 'Peso de la media general', body: 'Lo que se "toma prestado" de los demás grupos.' }, ' · ',
          { t: 'γ̂<sub>00</sub>', title: 'Media general', body: 'El intercepto promedio.' }]),
        formula([
          { t: 'λ<sub>j</sub>', title: 'Confiabilidad del grupo j', body: 'Qué tan confiable es la media del grupo como estimación de su intercepto real.' }, ' = ',
          { t: '<span class="frac"><span>τ²</span><span>τ² + σ²/n<sub>j</sub></span></span>', title: 'Varianza real ÷ (varianza real + ruido)', body: 'σ²/n<sub>j</sub> es el ruido de la media del grupo: baja cuando el grupo es grande (λ → 1) y sube cuando es pequeño (λ → 0). Si τ² es grande (grupos muy distintos), también se confía más en cada grupo.' }]),
        callout('note', 'El software real estima τ² y σ² por máxima verosimilitud restringida (REML). Aquí usamos una aproximación por momentos que produce resultados muy parecidos y permite ver la lógica.'))));

      drawPlot(); drawIcc(); drawCat();

      el.appendChild(exercise({
        question: `Un modelo multinivel de ${Y.short} con ${T.pop.units} en ${C.p} estima un ICC = 0,20. ¿Qué significa?`,
        options: shuffle([
          { text: `El 20% de la variación de ${Y.short} se debe a diferencias entre ${C.p}.`, correct: true, why: `Y el 80% restante a diferencias entre personas dentro de ${G.un} ${G.mismo} ${C.n}.` },
          { text: `El 20% de ${G.los} ${C.p} tiene un efecto significativo.`, why: 'El ICC no se refiere a cuántos grupos son significativos.' },
          { text: `${X.short} explica el 20% de ${Y.short}.`, why: 'El ICC describe la estructura de la varianza (entre vs. dentro), no el poder explicativo de un predictor.' },
          { text: 'No es necesario un modelo multinivel porque el ICC es bajo.', why: 'Un ICC de 0,20 es considerable: ignorarlo subestimaría los errores estándar.' },
        ], 61),
      }));
    },
  });
})();
