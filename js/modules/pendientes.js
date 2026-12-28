(function () {
  'use strict';
  const { h, s, chart, lead, slider, formula, shuffle, register, callout, dcard, hook, steps, fichas, practice } = App;
  const F = Stats.fmt;

  const SIZES = [6, 40, 12, 9, 25, 60, 7, 15, 30, 10, 18, 8, 50, 20, 35, 11];

  /** Estimación didáctica: MCO por grupo + componentes de varianza por momentos + encogimiento separado. */
  function fitRS(groups, xc) {
    let rss = 0, N = 0;
    groups.forEach((g) => {
      const x = g.x.map((v) => v - xc), mx = Stats.mean(x), my = Stats.mean(g.y);
      const sxx = Stats.sum(x.map((v) => (v - mx) ** 2));
      g.b = Stats.sum(x.map((v, i) => (v - mx) * (g.y[i] - my))) / sxx;
      g.a = my - g.b * mx; // intercepto en x = media general
      g.sxx = sxx;
      x.forEach((v, i) => { rss += (g.y[i] - g.a - g.b * v) ** 2; N++; });
    });
    const s2 = rss / (N - 2 * groups.length);
    const comp = (key, varOf) => {
      let gam = Stats.mean(groups.map((g) => g[key])), tau2 = 0;
      for (let it = 0; it < 30; it++) {
        const w = groups.map((g) => 1 / (tau2 + varOf(g)));
        gam = Stats.sum(groups.map((g, j) => w[j] * g[key])) / Stats.sum(w);
        tau2 = Math.max(0, Stats.mean(groups.map((g) => (g[key] - gam) ** 2 - varOf(g))) * groups.length / (groups.length - 1));
      }
      groups.forEach((g) => { const lam = tau2 / (tau2 + varOf(g)); g[key + 'Lam'] = lam; g[key + 'Star'] = gam + lam * (g[key] - gam); });
      return { gam, tau2 };
    };
    const A = comp('a', (g) => s2 / g.x.length), B = comp('b', (g) => s2 / g.sxx);
    const rho = Stats.corr(groups.map((g) => g.aStar), groups.map((g) => g.bStar));
    // modelo de sólo intercepto aleatorio (pendiente común "within") para comparar
    let sxy = 0, sxx = 0;
    groups.forEach((g) => { const mx = Stats.mean(g.x), my = Stats.mean(g.y); g.x.forEach((v, i) => { sxy += (v - mx) * (g.y[i] - my); sxx += (v - mx) ** 2; }); });
    return { s2, g00: A.gam, tau0: Math.sqrt(A.tau2), g10: B.gam, tau1: Math.sqrt(B.tau2), rho: isFinite(rho) ? rho : 0, bCommon: sxy / sxx };
  }

  // ---------- Para qué sirve ----------
  function hookCard() {
    const Q = [-1.3, 0.9, -0.4, 1.4, 0.2, -0.8], N = [250, 236, 262, 256, 241, 247], host = h('div'), say = h('p', { class: 'hook-a' });
    const draw = (t) => { const b = Q.map((q) => 8 + t * q), hi = Math.max(...b), lo = Math.min(...b), c = chart({ x: [0, 10], y: [170, 330], h: 280, xLabel: tx('horas de estudio por semana', 'hours of study per week'), yLabel: tx('puntaje', 'score') });
      b.forEach((k, j) => c.plot.appendChild(s('line', { class: 'ml-line', x1: c.X(0.5), x2: c.X(9.5), y1: c.Y(N[j] - 4.5 * k), y2: c.Y(N[j] + 4.5 * k), style: { stroke: t && k === hi ? 'var(--gb)' : t && k === lo ? 'var(--ga)' : '#9a97ad', strokeWidth: t && (k === hi || k === lo) ? 5 : 3 } })));
      host.innerHTML = ''; host.appendChild(c.svg); say.innerHTML = t ? tx(`En el colegio donde más rinde, cada hora agrega <b style="color:var(--gb)">${F(hi, 0)} puntos</b>; donde menos, <b style="color:var(--ga)">${F(lo, 0)}</b>. El promedio entre colegios es ${F(Stats.mean(b), 0)}.`, `In the school where it pays off most, each hour adds <b style="color:var(--gb)">${F(hi, 0)} points</b>; where it pays off least, <b style="color:var(--ga)">${F(lo, 0)}</b>. The average across schools is ${F(Stats.mean(b), 0)}.`) : tx('Cada hora agrega <b>8 puntos en todos los colegios</b>. Difieren en su nivel, no en cuánto rinde estudiar: las rectas son paralelas.', 'Each hour adds <b>8 points in every school</b>. They differ in level, not in how much studying pays off: the lines are parallel.'); }; draw(4);
    return hook({ question: tx('¿Estudiar rinde más en unos colegios que en otros?', 'Does studying pay off more in some schools than in others?'), lead: tx('Cada línea es un colegio. Su inclinación indica cuántos puntos se asocian con cada hora de estudio.', 'Each line is a school. Its slope shows how many points are associated with each hour of study.'),
      visual: h('div', null, App.seg([[0, tx('Igual en todos', 'Same in all')], [2, tx('Algo distinto', 'Somewhat different')], [4, tx('Muy distinto', 'Very different')]], 4, (v) => draw(+v), 'wrap'), host, say),
      others: [tx('¿La brecha salarial de género es igual en todas las empresas?', 'Is the gender pay gap the same in every company?'), tx('¿La educación influye en la confianza por igual en todos los países?', 'Does education influence trust equally in every country?'), tx('¿Todos los niños aprenden a leer al mismo ritmo?', 'Do all children learn to read at the same pace?')] });
  }

  const stepsCard = () => steps({ lead: tx('Con puntajes de estudiantes en colegios.', 'With scores of students in schools.'), tabs: [
    { label: tx('Rango de efectos', 'Range of effects'), intro: tx('El modelo estima una pendiente promedio de <b>8</b> puntos por hora y una desviación estándar entre colegios de <b>3</b>.', 'The model estimates an average slope of <b>8</b> points per hour and a standard deviation across schools of <b>3</b>.'), steps: [
      { t: tx('Calcula 2 desviaciones estándar.', 'Calculate 2 standard deviations.'), r: '2 × 3 = <b>6</b>' }, { t: tx('Réstalas y súmalas al promedio.', 'Subtract them from and add them to the mean.'), r: tx('8 − 6 = <b>2</b> y 8 + 6 = <b>14</b>', '8 − 6 = <b>2</b> and 8 + 6 = <b>14</b>') },
      { t: tx('Interpreta.', 'Interpret.'), r: tx('En cerca del 95% de los colegios, cada hora se asocia con entre 2 y 14 puntos más. El efecto es positivo casi siempre, pero su tamaño cambia mucho.', 'In about 95% of schools, each hour is associated with between 2 and 14 more points. The effect is almost always positive, but its size changes a lot.') }] },
    { label: tx('¿Cambia de signo?', 'Does it change sign?'), intro: tx('Ahora la pendiente promedio es <b>4</b> y la desviación estándar entre colegios también es <b>4</b>.', 'Now the average slope is <b>4</b> and the standard deviation across schools is also <b>4</b>.'), steps: [
      { t: tx('¿A cuántas desviaciones estándar del promedio está el 0?', 'How many standard deviations from the mean is 0?'), r: '(0 − 4) / 4 = <b>−1</b>' }, { t: tx('Busca qué parte de una normal queda bajo −1.', 'Find what share of a normal distribution lies below −1.'), r: tx('Cerca del <b>16%</b>', 'About <b>16%</b>') },
      { t: tx('Interpreta.', 'Interpret.'), r: tx('En 16 de cada 100 colegios estudiar más no se asocia con mejor puntaje, o se asocia con uno peor. El promedio por sí solo no lo mostraba.', 'In 16 out of 100 schools, studying more is not associated with a better score, or is associated with a worse one. The average alone did not show this.') }] },
    { label: tx('Explicar la variación', 'Explain the variation'), intro: tx('Se agrega una característica del colegio: el número de tutores (W). La pendiente queda en <b>12 − 2 × W</b>.', 'A school characteristic is added: the number of tutors (W). The slope becomes <b>12 − 2 × W</b>.'), steps: [
      { t: tx('Colegio sin tutores: W = 0.', 'School with no tutors: W = 0.'), r: tx('12 − 0 = <b>12</b> puntos por hora', '12 − 0 = <b>12</b> points per hour') }, { t: tx('Colegio con 4 tutores: W = 4.', 'School with 4 tutors: W = 4.'), r: tx('12 − 8 = <b>4</b> puntos por hora', '12 − 8 = <b>4</b> points per hour') },
      { t: tx('Interpreta el −2.', 'Interpret the −2.'), r: tx('Por cada tutor adicional, una hora de estudio propio se asocia con 2 puntos menos de ventaja. Donde hay más apoyo, el puntaje depende menos de cuánto estudia cada uno.', 'For each additional tutor, an hour of individual study is associated with 2 fewer points of advantage. Where there is more support, the score depends less on how much each student studies.') }] }] });

  register({
    hook: hookCard,
    id: 'pendientes',
    subtitle: (T) => tx(`En el modelo de intercepto aleatorio, cada ${T.cluster.n} tiene su propio nivel, pero el efecto de ${T.xs[0].short} es igual en todos. Con <b>pendientes aleatorias</b>, el efecto también puede <b>variar entre ${T.cluster.p}</b>.`, `In the random intercept model, each ${T.cluster.n} has its own level, but the effect of ${T.xs[0].short} is the same in all of them. With <b>random slopes</b>, the effect can also <b>vary across ${T.cluster.p}</b>.`),
    render(el, T) {
      const Y = T.y, X = T.xs[0], C = T.cluster, fem = !!C.f, fy = (v) => F(v, Math.max(1, Y.dec));
      const G = { un: fem ? 'una' : 'un', cada: 'cada', los: fem ? 'las' : 'los', Los: fem ? tx('Las', 'The') : tx('Los', 'The'), distintos: fem ? 'distintas' : 'distintos', pequenos: fem ? tx('pequeñas', 'small') : tx('pequeños', 'small'), el: fem ? 'la' : 'el', del: fem ? 'de la' : 'del', este: fem ? 'esta' : 'este', simulados: fem ? 'simuladas' : 'simulados' };
      const r = Stats.rng(Stats.hashStr(T.id + 'rs'));
      // desviaciones de los grupos: media 0, DE 1 y sin correlación, para que la muestra refleje lo que indican los controles
      const U = (() => { const std = (v) => { const m = Stats.mean(v), d = Math.sqrt(Stats.mean(v.map((q) => (q - m) ** 2))); return v.map((q) => (q - m) / d); }, raw = SIZES.map(() => [r.normal(), r.normal()]), a = std(raw.map((q) => q[0])), b = std(raw.map((q) => q[1])), k = Stats.mean(a.map((v, i) => v * b[i])), c = std(b.map((v, i) => v - k * a[i])); return a.map((v, i) => [v, c[i]]); })();
      const Z = SIZES.map((n) => Array.from({ length: n }, () => [r.normal(), r.normal()]));
      const sigE = Y.sd * 0.7, beta = X.beta;
      const rho = 0;
      let tau0f = 0.5, tau1f = 0.7, view = 'rs';
      const hue = (j) => `hsl(${(j * 137.5) % 360} 55% 45%)`;
      let groups, est;

      function simulate() {
        const t0 = tau0f * sigE, t1 = tau1f * Math.abs(beta);
        groups = SIZES.map((n, j) => {
          const [z0, z1] = U[j], u0 = t0 * z0, u1 = t1 * (rho * z0 + Math.sqrt(1 - rho * rho) * z1);
          const x = Z[j].map(([a]) => X.mean + X.sd * a);
          const y = Z[j].map(([, e], i) => Y.mean + u0 + (beta + u1) * (x[i] - X.mean) + sigE * e);
          return { j, name: `${C.n} ${j + 1}`, x, y, trueB: beta + u1 };
        });
        est = fitRS(groups, X.mean);
      }

      const plotBox = h('div'), catBox = h('div'), vcBox = h('div');
      function drawPlot() {
        plotBox.innerHTML = '';
        const allx = groups.flatMap((g) => g.x), ally = groups.flatMap((g) => g.y);
        const xl = Math.min(...allx), xh = Math.max(...allx);
        const c = chart({ x: [xl, xh], y: [Math.min(...ally), Math.max(...ally)], h: 380, xLabel: X.name.includes('(') ? X.name : `${X.name} (${X.unit})`, yLabel: `${Y.short} (${Y.unit})` });
        groups.forEach((g) => g.x.forEach((x, i) => c.plot.appendChild(s('circle', { class: 'pt ml', cx: c.X(x), cy: c.Y(g.y[i]), r: 2.6, style: { fill: hue(g.j) } }))));
        groups.forEach((g) => {
          let a, b, tag, body;
          if (view === 'ri') { a = g.aStar; b = est.bCommon; tag = tx('Sólo intercepto aleatorio', 'Random intercept only'); body = tx(`Todas las rectas tienen la misma pendiente (${F(b, 3)}): el modelo <b>no permite</b> que el efecto de ${X.short} varíe entre ${C.p}.`, `All lines have the same slope (${F(b, 3)}): the model <b>does not allow</b> the effect of ${X.short} to vary across ${C.p}.`); }
          else if (view === 'np') { a = g.a; b = g.b; tag = tx('Sin pooling', 'No pooling'); body = tx(`Pendiente estimada sólo con los ${g.x.length} casos de ${G.este} ${C.n}: <b>${F(g.b, 3)}</b>. Con pocos casos es muy inestable.`, `Slope estimated only with the ${g.x.length} cases of this ${C.n}: <b>${F(g.b, 3)}</b>. With few cases it is very unstable.`); }
          else { a = g.aStar; b = g.bStar; tag = tx('Pendiente aleatoria (pooling parcial)', 'Random slope (partial pooling)'); body = tx(`Pendiente propia ${F(g.b, 3)} → encogida hacia la pendiente promedio (${F(est.g10, 3)}) → <b>${F(g.bStar, 3)}</b>. Peso de sus datos λ = ${F(g.bLam, 2)}.`, `Own slope ${F(g.b, 3)} → shrunk toward the average slope (${F(est.g10, 3)}) → <b>${F(g.bStar, 3)}</b>. Weight of its data λ = ${F(g.bLam, 2)}.`) }
          const gx0 = Math.min(...g.x), gx1 = Math.max(...g.x);
          c.plot.appendChild(s('line', { class: 'ml-line', x1: c.X(gx0), x2: c.X(gx1), y1: c.Y(a + b * (gx0 - X.mean)), y2: c.Y(a + b * (gx1 - X.mean)), style: { stroke: hue(g.j), strokeWidth: 1.5 + Math.sqrt(g.x.length) / 2 },
            tip: { tag, title: `${g.name} · n = ${g.x.length}`, body: body + tx(`<br><i>Pendiente real (simulada): ${F(g.trueB, 3)}</i>`, `<br><i>Real (simulated) slope: ${F(g.trueB, 3)}</i>`) } }));
        });
        const g10 = view === 'ri' ? est.bCommon : est.g10;
        c.plot.appendChild(s('line', { class: 'reg-simple', x1: c.X(xl), x2: c.X(xh), y1: c.Y(est.g00 + g10 * (xl - X.mean)), y2: c.Y(est.g00 + g10 * (xh - X.mean)),
          tip: { tag: tx('Efecto fijo', 'Fixed effect'), title: tx(`Pendiente promedio γ₁₀ = ${F(g10, 3)}`, `Average slope γ₁₀ = ${F(g10, 3)}`), body: tx(`El efecto de ${X.short} en ${G.un} ${C.n} típico.`, `The effect of ${X.short} in a typical ${C.n}.`) } }));
        plotBox.appendChild(c.svg);
      }
      function drawCat() {
        catBox.innerHTML = '';
        const sorted = [...groups].sort((p, q) => p.b - q.b);
        const vals = groups.flatMap((g) => [g.b, g.bStar]), lo = Math.min(...vals, 0), hi = Math.max(...vals, 0), pad = (hi - lo) * 0.08;
        const c = chart({ x: [-0.5, sorted.length - 0.5], y: [lo - pad, hi + pad], h: 280, xTicks: [], yLabel: tx(`pendiente de ${X.short}`, `slope of ${X.short}`), xLabel: tx(`${C.p}, según su pendiente propia`, `${C.p}, sorted by their own slope`) });
        c.plot.appendChild(s('line', { class: 'mean-line thin', x1: c.X(-0.5), x2: c.X(sorted.length - 0.5), y1: c.Y(0), y2: c.Y(0), tip: { tag: tx('Referencia', 'Reference'), title: tx('Pendiente = 0', 'Slope = 0'), body: tx(`${C.p.charAt(0).toUpperCase() + C.p.slice(1)} bajo esta línea tendrían un efecto de signo contrario al promedio.`, `${C.p.charAt(0).toUpperCase() + C.p.slice(1)} below this line would have an effect of the opposite sign to the average.`) } }));
        c.plot.appendChild(s('line', { class: 'grand-line', x1: c.X(-0.5), x2: c.X(sorted.length - 0.5), y1: c.Y(est.g10), y2: c.Y(est.g10), tip: { tag: tx('Efecto fijo', 'Fixed effect'), title: `γ₁₀ = ${F(est.g10, 3)}`, body: tx('La pendiente promedio, hacia la que se encogen las demás.', 'The average slope, toward which the others shrink.') } }));
        if (est.tau1 > 0) c.plot.appendChild(s('rect', { class: 'tau-band', x: c.X(-0.5), width: c.X(sorted.length - 0.5) - c.X(-0.5), y: c.Y(est.g10 + 1.96 * est.tau1), height: c.Y(est.g10 - 1.96 * est.tau1) - c.Y(est.g10 + 1.96 * est.tau1),
          tip: { tag: tx('Rango de pendientes', 'Range of slopes'), title: `γ₁₀ ± ${tx('1,96', '1.96')}·τ₁ = ${F(est.g10 - 1.96 * est.tau1, 3)}${tx(' a ', ' to ')}${F(est.g10 + 1.96 * est.tau1, 3)}`, body: tx(`Si las pendientes son normales, ~95% de ${G.los} ${C.p} tendría un efecto de ${X.short} en este rango. Es la forma más intuitiva de comunicar τ₁.`, `If the slopes are normal, ~95% of ${C.p} would have an effect of ${X.short} in this range. It is the most intuitive way to communicate τ₁.`) } }));
        sorted.forEach((g, k) => {
          c.plot.appendChild(s('line', { class: 'shrink-arrow', x1: c.X(k), x2: c.X(k), y1: c.Y(g.b), y2: c.Y(g.bStar) }));
          const tipObj = { tag: tx('Encogimiento de la pendiente', 'Slope shrinkage'), title: `${g.name} · n = ${g.x.length}`, body: tx(`Sin pooling: <b>${F(g.b, 3)}</b> → multinivel: <b>${F(g.bStar, 3)}</b> (λ = ${F(g.bLam, 2)}). Real: ${F(g.trueB, 3)}.`, `No pooling: <b>${F(g.b, 3)}</b> → multilevel: <b>${F(g.bStar, 3)}</b> (λ = ${F(g.bLam, 2)}). Real: ${F(g.trueB, 3)}.`) };
          c.plot.appendChild(s('circle', { class: 'cat-raw', cx: c.X(k), cy: c.Y(g.b), r: 2 + Math.sqrt(g.x.length) * 0.8, tip: tipObj }));
          c.plot.appendChild(s('circle', { class: 'cat-star', cx: c.X(k), cy: c.Y(g.bStar), r: 4, tip: tipObj }));
        });
        catBox.appendChild(c.svg);
      }
      function drawVC() {
        vcBox.innerHTML = '';
        vcBox.appendChild(h('table', { class: 'ctab coef-table' },
          h('thead', null, h('tr', null, h('th', null, tx('Componente', 'Component')), h('th', null, tx('Estimado', 'Estimate')), h('th', { tip: { tag: tx('Columna', 'Column'), title: tx('Valor usado al simular', 'Value used in the simulation'), body: tx(`El parámetro de la población simulada. Con sólo ${SIZES.length} ${C.p}, las estimaciones pueden alejarse bastante de él por puro azar: los ${SIZES.length} grupos observados son una muestra de todos los posibles. Es una limitación real de los modelos multinivel con pocos grupos.`, `The parameter of the simulated population. With only ${SIZES.length} ${C.p}, the estimates can stray quite far from it by pure chance: the ${SIZES.length} observed groups are a sample of all possible ones. It is a real limitation of multilevel models with few groups.`) } }, tx('Valor usado al simular', 'Value used in the simulation')), h('th', { class: 'txt' }, tx('Qué significa', 'What it means')))),
          h('tbody', null, [
            [tx('γ₁₀ (pendiente promedio)', 'γ₁₀ (average slope)'), F(est.g10, 3), F(beta, 3), tx(`Efecto fijo de ${X.short}: el promedio entre ${C.p}.`, `Fixed effect of ${X.short}: the average across ${C.p}.`)],
            [tx('τ₀ (DE de los interceptos)', 'τ₀ (SD of the intercepts)'), F(est.tau0, 2), F(tau0f * sigE, 2), tx(`Cuánto varía el nivel de ${Y.short} entre ${C.p} (en la media de ${X.short}).`, `How much the level of ${Y.short} varies across ${C.p} (at the mean of ${X.short}).`)],
            [tx('τ₁ (DE de las pendientes)', 'τ₁ (SD of the slopes)'), F(est.tau1, 3), F(tau1f * Math.abs(beta), 3), tx(`Cuánto varía el efecto de ${X.short} entre ${C.p}. Si es ~0, basta con intercepto aleatorio.`, `How much the effect of ${X.short} varies across ${C.p}. If it is ~0, a random intercept is enough.`)],
            [tx('ρ₀₁ (correlación intercepto–pendiente)', 'ρ₀₁ (intercept–slope correlation)'), F(est.rho, 2) + tx(' (aprox.)', ' (approx.)'), F(rho, 2), tx(`Si es positiva, el efecto es mayor donde el nivel es más alto. Con sólo ${SIZES.length} ${C.p} se estima con muy poca precisión: puede salir lejos del valor real.`, `If positive, the effect is larger where the level is higher. With only ${SIZES.length} ${C.p} it is estimated very imprecisely: it may land far from the true value.`)],
            [tx('σ (DE residual)', 'σ (residual SD)'), F(Math.sqrt(est.s2), 2), F(sigE, 2), tx(`Variación de las personas alrededor de la recta de su ${C.n}.`, `Variation of people around the line of their ${C.n}.`)],
          ].map(([a, b, c2, d]) => h('tr', null, h('th', null, a), h('td', { class: 'num strong' }, b), h('td', { class: 'num muted' }, c2), h('td', null, d))))));
      }
      function all() { simulate(); drawPlot(); drawCat(); drawVC(); }
      simulate();

      const seg = h('div', { class: 'seg' }, [['ri', tx('Rectas paralelas', 'Parallel lines')], ['rs', tx('Pendientes aleatorias', 'Random slopes')], ['np', tx('Por separado', 'Separately')]].map(([k, lbl]) => {
        const b = h('button', { type: 'button', class: k === view ? 'on' : '', onclick: () => { view = k; seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); drawPlot(); } }, lbl);
        return b;
      }));
      el.appendChild(dcard(1, tx(`¿El efecto de ${X.short} es igual en ${G.cada} ${C.n}?`, `Is the effect of ${X.short} the same in every ${C.n}?`),
        lead(tx(`${SIZES.length} ${C.p} ${G.simulados}. Ajusta cuánto varía realmente el efecto entre ${C.p} y compara un modelo que obliga a rectas paralelas (sólo intercepto aleatorio) con uno que permite pendientes distintas.`, `${SIZES.length} simulated ${C.p}. Adjust how much the effect really varies across ${C.p} and compare a model that forces parallel lines (random intercept only) with one that allows different slopes.`)),
        h('div', { class: 'controls' }, seg,
          slider({ label: tx(`Variación de las pendientes (τ₁)`, `Variation of the slopes (τ₁)`), min: 0, max: 1.5, step: 0.05, value: tau1f, fmt: (v) => F(v * 100, 0) + tx('% de |β|', '% of |β|'), onInput: (v) => { tau1f = v; all(); } }),
          slider({ label: tx('Variación de los interceptos (τ₀)', 'Variation of the intercepts (τ₀)'), min: 0, max: 1, step: 0.05, value: tau0f, fmt: (v) => F(v, 2) + '·σ', onInput: (v) => { tau0f = v; all(); } })),
        plotBox,
        callout('tip', tx(`Pon τ₁ en 0: las rectas de "pendientes aleatorias" se vuelven casi paralelas y el modelo equivale al de intercepto aleatorio. Súbelo: el efecto de ${X.short} pasa a depender ${G.del} ${C.n}.`, `Set τ₁ to 0: the "random slopes" lines become almost parallel and the model is equivalent to the random intercept one. Raise it: the effect of ${X.short} comes to depend on the ${C.n}.`))));

      el.appendChild(dcard(1, tx('Las pendientes de cada grupo, y cuánto se encogen', 'The slopes of each group, and how much they shrink'),
        lead(tx(`Círculos huecos: pendiente estimada sólo con los datos ${G.del} ${C.n} (tamaño = n). Puntos sólidos: estimación multinivel. La banda sombreada muestra el rango donde caería ~95% de las pendientes.`, `Hollow circles: slope estimated only with the data of the ${C.n} (size = n). Solid dots: multilevel estimate. The shaded band shows the range where ~95% of the slopes would fall.`)),
        catBox,
        callout('note', tx(`Las pendientes se encogen <b>más</b> que los interceptos: estimar una pendiente requiere más información que estimar un promedio, sobre todo en ${C.p} ${G.pequenos} o con poca variación en ${X.short}.`, `Slopes shrink <b>more</b> than intercepts: estimating a slope requires more information than estimating an average, especially in small ${C.p} or with little variation in ${X.short}.`))));

      const EQ = () => [
        h('div', { class: 'f-caption' }, tx('Nivel 1: personas', 'Level 1: people')),
        formula([
          { t: 'y<sub>ij</sub>', title: tx('Resultado de la persona i en el grupo j', 'Outcome of person i in group j'), body: Y.name }, ' = ',
          { t: 'β<sub>0j</sub>', title: tx('Intercepto del grupo j', 'Intercept of group j'), body: tx('Varía entre grupos.', 'It varies across groups.') }, ' + ',
          { t: 'β<sub>1j</sub>', title: tx('Pendiente del grupo j', 'Slope of group j'), body: tx(`<b>Nuevo:</b> ahora la pendiente también lleva el subíndice j. Cada ${C.n} tiene su propio efecto de ${X.short}.`, `<b>New:</b> now the slope also carries the subscript j. Each ${C.n} has its own effect of ${X.short}.`) },
          { t: 'x<sub>ij</sub>', title: X.name, body: tx('Centrado en su media.', 'Centered at its mean.') }, ' + ',
          { t: 'e<sub>ij</sub>', title: tx('Error individual', 'Individual error'), body: tx('Varianza σ².', 'Variance σ².') }]),
        h('div', { class: 'f-caption' }, tx('Nivel 2: grupos', 'Level 2: groups')),
        formula([
          { t: 'β<sub>0j</sub> = γ<sub>00</sub> + u<sub>0j</sub>', title: tx('Interceptos', 'Intercepts'), body: tx('Promedio + desviación aleatoria del grupo (varianza τ₀²).', 'Average + random deviation of the group (variance τ₀²).') }, '&nbsp;&nbsp;&nbsp;&nbsp;',
          { t: 'β<sub>1j</sub> = γ<sub>10</sub> + u<sub>1j</sub>', title: tx('Pendientes', 'Slopes'), body: tx('Pendiente promedio + desviación aleatoria del grupo (varianza τ₁²). u₀ⱼ y u₁ⱼ pueden estar correlacionados (ρ₀₁).', 'Average slope + random deviation of the group (variance τ₁²). u₀ⱼ and u₁ⱼ can be correlated (ρ₀₁).') }]),
        h('div', { class: 'table-wrap' }, vcBox)];

      drawPlot(); drawCat(); drawVC();
      el.appendChild(stepsCard());
      const EX = { type: 'opt', title: tx('Leer una pendiente aleatoria', 'Read a random slope'),
        question: tx(`Un modelo de ${Y.short} con pendiente aleatoria para ${X.short} estima γ₁₀ = 2,0 y τ₁ = 0,5. ¿Cuál es la interpretación correcta?`, `A model of ${Y.short} with a random slope for ${X.short} estimates γ₁₀ = 2.0 and τ₁ = 0.5. What is the correct interpretation?`),
        options: shuffle([
          { text: tx(`En promedio, cada unidad de ${X.short} se asocia con +2,0 en ${Y.short}, pero ese efecto varía entre ${C.p}: en ~95% de ${G.los} ${C.p} estaría aproximadamente entre 1,0 y 3,0.`, `On average, each unit of ${X.short} is associated with +2.0 in ${Y.short}, but that effect varies across ${C.p}: in ~95% of ${C.p} it would be roughly between 1.0 and 3.0.`), correct: true, why: tx('γ₁₀ ± 1,96·τ₁ ≈ 2,0 ± 1,0. τ₁ es la desviación estándar de las pendientes entre grupos.', 'γ₁₀ ± 1.96·τ₁ ≈ 2.0 ± 1.0. τ₁ is the standard deviation of the slopes across groups.') },
          { text: tx(`El efecto de ${X.short} es 2,0 con un error estándar de 0,5.`, `The effect of ${X.short} is 2.0 with a standard error of 0.5.`), why: tx('τ₁ no es un error estándar: describe variación real entre grupos, no incertidumbre de la estimación.', 'τ₁ is not a standard error: it describes real variation across groups, not uncertainty of the estimate.') },
          { text: tx(`El efecto de ${X.short} es 2,0 en ${fem ? 'todas las' : 'todos los'} ${C.p}.`, `The effect of ${X.short} is 2.0 in all ${C.p}.`), why: tx('Eso sería un modelo sin pendiente aleatoria (τ₁ = 0).', 'That would be a model without a random slope (τ₁ = 0).') },
          { text: tx(`El 50% de ${G.los} ${C.p} tiene un efecto significativo.`, `50% of the ${C.p} have a significant effect.`), why: tx('τ₁ no es un porcentaje ni dice nada sobre significancia por grupo.', 'τ₁ is not a percentage and says nothing about significance by group.') },
        ], 111) };
      el.append(fichas(Fichas.pendientes(T, { EQ, get: () => ({ est, groups }) })), practice([
        EX,
        { type: 'num', title: tx('Rango de efectos', 'Range of effects'), question: tx('En un modelo de puntaje, cada hora de estudio agrega en promedio <b>6</b> puntos y la desviación estándar de las pendientes entre colegios es <b>1,5</b>. ¿Cuál es el efecto en los colegios donde más rinde? Usa el promedio más 2 desviaciones estándar.', 'In a model of scores, each hour of study adds <b>6</b> points on average and the standard deviation of the slopes across schools is <b>1.5</b>. What is the effect in the schools where it pays off most? Use the mean plus 2 standard deviations.'), answer: 9, unit: tx('puntos', 'points'), hint: tx('Suma dos veces 1,5 al efecto promedio.', 'Add 1.5 twice to the average effect.'), why: '6 + 2 × ' + F(1.5, 1) + ' = 9. ' + tx('Con el mismo cálculo hacia abajo, donde menos rinde agrega 3.', 'With the same calculation downward, where it pays off least it adds 3.'), wrong: [[7.5, tx('Sumaste una sola desviación estándar.', 'You added only one standard deviation.')], [3, tx('Ese es el extremo inferior.', 'That is the lower end.')]] },
        { type: 'opt', title: tx('¿Puede tener pendiente aleatoria?', 'Can it have a random slope?'), question: tx('Datos de estudiantes en colegios. ¿El efecto de cuál de estas variables <b>no</b> puede variar entre colegios?', 'Data on students in schools. The effect of which of these variables <b>cannot</b> vary across schools?'), options: shuffle([{ text: tx('El tamaño del colegio.', 'School size.'), correct: true, why: tx('Todos los estudiantes de un colegio tienen el mismo valor, así que dentro de él no hay nada que comparar.', 'All students in a school have the same value, so there is nothing to compare within it.') }, { text: tx('Las horas de estudio.', 'Study hours.'), why: tx('Varían entre estudiantes de un mismo colegio: se puede estimar una pendiente en cada uno.', 'They vary between students in the same school: a slope can be estimated in each one.') }, { text: tx('El género del estudiante.', "The student's gender."), why: tx('Si hay hombres y mujeres en cada colegio, la brecha se puede calcular en cada uno.', 'If there are men and women in each school, the gap can be calculated in each one.') }], 112) },
        { type: 'num', title: tx('Interacción entre niveles', 'Cross-level interaction'), question: tx('El efecto de cada hora de estudio en un colegio es <b>10 − 2 × apoyo</b>, donde "apoyo" va de 0 a 4 tutores. ¿Cuántos puntos agrega una hora en un colegio con <b>3</b> tutores?', 'The effect of each hour of study in a school is <b>10 − 2 × support</b>, where "support" goes from 0 to 4 tutors. How many points does an hour add in a school with <b>3</b> tutors?'), answer: 4, unit: tx('puntos', 'points'), hint: tx('Reemplaza "apoyo" por 3.', 'Replace "support" with 3.'), why: '10 − 2 × 3 = 4. ' + tx('Con más apoyo, el resultado depende menos de cuánto estudia cada uno.', 'With more support, the result depends less on how much each student studies.'), wrong: [[24, tx('Primero multiplica 2 × 3 y luego resta.', 'First multiply 2 × 3, then subtract.')], [16, tx('El signo es negativo: hay que restar.', 'The sign is negative: you need to subtract.')]] },
        { type: 'opt', title: tx('Leer una correlación', 'Read a correlation'), question: tx('La correlación entre interceptos y pendientes de los colegios es −0,6. X son las horas de estudio, centradas en su promedio. ¿Qué indica?', 'The correlation between the intercepts and slopes of the schools is −0.6. X is study hours, centered at its mean. What does it indicate?'), options: shuffle([{ text: tx('En los colegios con mejor puntaje, estudiar más hace menos diferencia.', 'In schools with better scores, studying more makes less of a difference.'), correct: true, why: tx('Nivel alto y pendiente suave van juntos.', 'A high level and a gentle slope go together.') }, { text: tx('Estudiar más baja el puntaje.', 'Studying more lowers the score.'), why: tx('Eso lo diría una pendiente promedio negativa, no esta correlación.', 'That would be shown by a negative average slope, not by this correlation.') }, { text: tx('Los estudiantes con mejor puntaje estudian menos.', 'Students with better scores study less.'), why: tx('La correlación describe a los colegios, no a los estudiantes.', 'The correlation describes schools, not students.') }], 113) },
      ]));
    },
  });
})();
