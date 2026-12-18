(function () {
  'use strict';
  const { h, s, chart, card, lead, slider, formula, exercise, shuffle, register, callout, dcard } = App;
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

  register({
    id: 'pendientes',
    subtitle: (T) => tx(`En el modelo de intercepto aleatorio, cada ${T.cluster.n} tiene su propio nivel, pero el efecto de ${T.xs[0].short} es igual en todos. Con <b>pendientes aleatorias</b>, el efecto también puede <b>variar entre ${T.cluster.p}</b>.`, `In the random intercept model, each ${T.cluster.n} has its own level, but the effect of ${T.xs[0].short} is the same in all of them. With <b>random slopes</b>, the effect can also <b>vary across ${T.cluster.p}</b>.`),
    render(el, T) {
      const Y = T.y, X = T.xs[0], C = T.cluster, fem = !!C.f, fy = (v) => F(v, Math.max(1, Y.dec));
      const G = { un: fem ? 'una' : 'un', cada: 'cada', los: fem ? 'las' : 'los', Los: fem ? tx('Las', 'The') : tx('Los', 'The'), distintos: fem ? 'distintas' : 'distintos', pequenos: fem ? tx('pequeñas', 'small') : tx('pequeños', 'small'), el: fem ? 'la' : 'el', del: fem ? 'de la' : 'del', este: fem ? 'esta' : 'este', simulados: fem ? 'simuladas' : 'simulados' };
      const r = Stats.rng(Stats.hashStr(T.id + 'rs'));
      const U = SIZES.map(() => [r.normal(), r.normal()]);
      const Z = SIZES.map((n) => Array.from({ length: n }, () => [r.normal(), r.normal()]));
      const sigE = Y.sd * 0.7, beta = X.beta;
      let tau0f = 0.5, tau1f = 0.7, rho = 0, view = 'rs';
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
        const c = chart({ x: [xl, xh], y: [Math.min(...ally), Math.max(...ally)], h: 380, xLabel: `${X.name} (${X.unit})`, yLabel: `${Y.short} (${Y.unit})` });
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
        const c = chart({ x: [-0.5, sorted.length - 0.5], y: [lo - pad, hi + pad], h: 280, xTicks: [], yLabel: tx(`pendiente de ${X.short}`, `slope of ${X.short}`), xLabel: tx(`${C.p}, ordenados por su pendiente propia`, `${C.p}, sorted by their own slope`) });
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
            [tx('ρ₀₁ (correlación intercepto–pendiente)', 'ρ₀₁ (intercept–slope correlation)'), F(est.rho, 2) + ' (aprox.)', F(rho, 2), rho > 0.2 ? tx('Positiva: donde el nivel es más alto, el efecto también es mayor (las rectas se abren en abanico).', 'Positive: where the level is higher, the effect is also larger (the lines fan out).') : rho < -0.2 ? tx('Negativa: donde el nivel es más alto, el efecto es menor (las rectas convergen).', 'Negative: where the level is higher, the effect is smaller (the lines converge).') : tx('Cercana a 0: nivel y efecto varían de forma independiente.', 'Close to 0: level and effect vary independently.')],
            [tx('σ (DE residual)', 'σ (residual SD)'), F(Math.sqrt(est.s2), 2), F(sigE, 2), tx(`Variación de las personas alrededor de la recta de su ${C.n}.`, `Variation of people around the line of their ${C.n}.`)],
          ].map(([a, b, c2, d]) => h('tr', null, h('th', null, a), h('td', { class: 'num strong' }, b), h('td', { class: 'num muted' }, c2), h('td', null, d))))));
      }
      function all() { simulate(); drawPlot(); drawCat(); drawVC(); }
      simulate();

      const seg = h('div', { class: 'seg' }, [['ri', tx('Sólo intercepto aleatorio', 'Random intercept only')], ['rs', tx('Pendientes aleatorias', 'Random slopes')], ['np', tx('Sin pooling', 'No pooling')]].map(([k, lbl]) => {
        const b = h('button', { type: 'button', class: k === view ? 'on' : '', onclick: () => { view = k; seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); drawPlot(); } }, lbl);
        return b;
      }));
      el.appendChild(dcard(1, tx(`¿El efecto de ${X.short} es igual en ${G.cada} ${C.n}?`, `Is the effect of ${X.short} the same in every ${C.n}?`),
        lead(tx(`${SIZES.length} ${C.p} ${G.simulados}. Ajusta cuánto varía realmente el efecto entre ${C.p} y compara un modelo que obliga a rectas paralelas con uno que permite pendientes ${G.distintos}.`, `${SIZES.length} simulated ${C.p}. Adjust how much the effect really varies across ${C.p} and compare a model that forces parallel lines with one that allows different slopes.`)),
        h('div', { class: 'controls' }, seg,
          slider({ label: tx(`Variación de las pendientes (τ₁)`, `Variation of the slopes (τ₁)`), min: 0, max: 1.5, step: 0.05, value: tau1f, fmt: (v) => F(v * 100, 0) + tx('% de |β|', '% of |β|'), onInput: (v) => { tau1f = v; all(); } }),
          slider({ label: tx('Variación de los interceptos (τ₀)', 'Variation of the intercepts (τ₀)'), min: 0, max: 1, step: 0.05, value: tau0f, fmt: (v) => F(v, 2) + '·σ', onInput: (v) => { tau0f = v; all(); } })),
        plotBox,
        callout('tip', tx(`Pon τ₁ en 0: las rectas de "pendientes aleatorias" se vuelven casi paralelas y el modelo equivale al de intercepto aleatorio. Súbelo: el efecto de ${X.short} pasa a depender ${G.del} ${C.n}.`, `Set τ₁ to 0: the "random slopes" lines become almost parallel and the model is equivalent to the random intercept one. Raise it: the effect of ${X.short} comes to depend on the ${C.n}.`))));

      el.appendChild(dcard(1, tx('Las pendientes de cada grupo, y cuánto se encogen', 'The slopes of each group, and how much they shrink'),
        lead(tx(`Círculos huecos: pendiente estimada sólo con los datos ${G.del} ${C.n} (tamaño = n). Puntos sólidos: estimación multinivel. La banda sombreada muestra el rango donde caería ~95% de las pendientes.`, `Hollow circles: slope estimated only with the data of the ${C.n} (size = n). Solid dots: multilevel estimate. The shaded band shows the range where ~95% of the slopes would fall.`)),
        catBox,
        callout('note', tx(`Las pendientes se encogen <b>más</b> que los interceptos: estimar una pendiente requiere más información que estimar un promedio, sobre todo en ${C.p} ${G.pequenos} o con poca variación en ${X.short}.`, `Slopes shrink <b>more</b> than intercepts: estimating a slope requires more information than estimating an average, especially in small ${C.p} or with little variation in ${X.short}.`))));

      el.appendChild(dcard(2, tx('La correlación entre interceptos y pendientes', 'The correlation between intercepts and slopes'),
        lead(tx(`¿${G.Los} ${C.p} con niveles más altos de ${Y.short} también tienen efectos más fuertes de ${X.short}? Mueve ρ₀₁ y mira el gráfico de arriba (vista "Pendientes aleatorias").`, `Do ${C.p} with higher levels of ${Y.short} also have stronger effects of ${X.short}? Move ρ₀₁ and look at the chart above ("Random slopes" view).`)),
        h('div', { class: 'controls' }, slider({ label: tx('Correlación intercepto–pendiente (ρ₀₁)', 'Intercept–slope correlation (ρ₀₁)'), min: -0.9, max: 0.9, step: 0.05, value: rho, fmt: (v) => F(v, 2), onInput: (v) => { rho = v; all(); } })),
        h('div', { class: 'two-col' },
          h('div', { class: 'concept', tip: { tag: 'ρ₀₁ > 0', title: tx('Abanico que se abre', 'Fan opening out'), body: tx(`${G.Los} ${C.p} que parten más alto tienen pendientes más pronunciadas: las diferencias entre ${C.p} <b>crecen</b> a medida que aumenta ${X.short}.`, `${C.p.charAt(0).toUpperCase() + C.p.slice(1)} that start higher have steeper slopes: the differences between ${C.p} <b>grow</b> as ${X.short} increases.`) } }, h('strong', null, 'ρ₀₁ positiva'), h('span', null, tx('las rectas se abren (abanico)', 'the lines fan out'))),
          h('div', { class: 'concept', tip: { tag: 'ρ₀₁ < 0', title: tx('Rectas que convergen', 'Converging lines'), body: tx(`${G.Los} ${C.p} que parten más alto tienen pendientes más suaves: las diferencias entre ${C.p} se <b>achican</b> a medida que aumenta ${X.short}.`, `${C.p.charAt(0).toUpperCase() + C.p.slice(1)} that start higher have flatter slopes: the differences between ${C.p} <b>shrink</b> as ${X.short} increases.`) } }, h('strong', null, 'ρ₀₁ negativa'), h('span', null, tx('las rectas convergen', 'the lines converge')))),
        callout('warn', tx(`La correlación depende de <b>dónde</b> se mide el intercepto. Aquí ${X.short} está centrado en su media; si se centrara en otro valor, ρ₀₁ cambiaría. Por eso centrar los predictores es especialmente importante en estos modelos.`, `The correlation depends on <b>where</b> the intercept is measured. Here ${X.short} is centered at its mean; if it were centered at another value, ρ₀₁ would change. That is why centering predictors is especially important in these models.`))));

      el.appendChild(dcard(2, tx('La ecuación y los componentes de varianza', 'The equation and the variance components'),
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
        h('div', { class: 'table-wrap' }, vcBox)));

      el.appendChild(dcard(2, tx('Explicar por qué varían las pendientes: interacción entre niveles', 'Explaining why slopes vary: cross-level interaction'),
        lead(tx(`Si el efecto de ${X.short} varía entre ${C.p}, la pregunta natural es <b>por qué</b>. Podemos agregar una característica ${G.del} ${C.n} (W) que explique esa variación:`, `If the effect of ${X.short} varies across ${C.p}, the natural question is <b>why</b>. We can add a characteristic of the ${C.n} (W) that explains that variation:`)),
        formula([
          { t: 'β<sub>1j</sub>', title: tx(`Pendiente ${G.del} ${C.n} j`, `Slope of ${C.n} j`), body: tx('Ahora se modela con un predictor.', 'Now it is modeled with a predictor.') }, ' = ',
          { t: 'γ<sub>10</sub>', title: tx('Pendiente base', 'Baseline slope'), body: tx('Efecto de X cuando W = 0.', 'Effect of X when W = 0.') }, ' + ',
          { t: 'γ<sub>11</sub>W<sub>j</sub>', title: tx('Interacción entre niveles', 'Cross-level interaction'), body: tx(`Cuánto cambia el efecto de ${X.short} por cada unidad de W (una característica ${G.del} ${C.n}, por ejemplo su nivel socioeconómico promedio). Es una interacción X×W como las del <a href="#interacciones">módulo 3.4</a>, pero con W medido a nivel de grupo.`, `How much the effect of ${X.short} changes for each unit of W (a characteristic of the ${C.n}, for example its average socioeconomic status). It is an X×W interaction like those in <a href="#interacciones">module 3.4</a>, but with W measured at the group level.`) }, ' + ',
          { t: 'u<sub>1j</sub>', title: tx('Variación no explicada', 'Unexplained variation'), body: tx('Lo que W no logra explicar de las diferencias en pendientes.', 'What W cannot explain about the differences in slopes.') }]),
        callout('note', tx('Buena práctica: incluir la pendiente aleatoria de X cuando se estima una interacción entre niveles con X. Sin ella, los errores estándar de γ₁₁ suelen quedar subestimados.', 'Good practice: include the random slope of X when estimating a cross-level interaction with X. Without it, the standard errors of γ₁₁ tend to be underestimated.'))));

      el.appendChild(dcard(3, tx('Estimación, comparación de modelos y software', 'Estimation, model comparison and software'),
        h('ul', { class: 'tech-list' },
          h('li', { tip: { tag: tx('Comparación', 'Comparison'), title: tx('Prueba de razón de verosimilitudes (LRT)', 'Likelihood ratio test (LRT)'), body: tx('Compara el modelo con pendiente aleatoria contra el de sólo intercepto aleatorio. Como τ₁² = 0 está en el borde del espacio de parámetros, el valor p habitual es conservador; una corrección común es dividirlo por 2.', 'Compares the model with a random slope against the random intercept only model. Since τ₁² = 0 lies on the boundary of the parameter space, the usual p-value is conservative; a common correction is to divide it by 2.') } }, tx('¿Hace falta la pendiente aleatoria? Comparar modelos con una prueba de razón de verosimilitudes (LRT) o con AIC/BIC.', 'Is the random slope needed? Compare models with a likelihood ratio test (LRT) or with AIC/BIC.')),
          h('li', { tip: { tag: tx('Centrado', 'Centering'), title: tx('Centrado en la media del grupo', 'Group-mean centering'), body: tx('Restar a x la media de su grupo separa el efecto "dentro" del grupo del efecto "entre" grupos. Muy recomendable cuando X tiene variación entre grupos.', 'Subtracting the group mean from x separates the "within"-group effect from the "between"-group effect. Highly recommended when X varies across groups.') } }, tx('Centrar X (en la media general o en la del grupo) cambia la interpretación del intercepto y de ρ₀₁.', 'Centering X (at the grand mean or the group mean) changes the interpretation of the intercept and of ρ₀₁.')),
          h('li', { tip: { tag: tx('Convergencia', 'Convergence'), title: tx('Modelos que no convergen', 'Models that do not converge'), body: tx('Con pocos grupos o poca variación, el software puede advertir de "singular fit": suele indicar que τ₁ o ρ₀₁ no se pueden estimar bien. Simplificar el modelo es una opción razonable.', 'With few groups or little variation, the software may warn of a "singular fit": it usually indicates that τ₁ or ρ₀₁ cannot be estimated well. Simplifying the model is a reasonable option.') } }, tx('Con pocos grupos (< 20–30), las varianzas aleatorias se estiman con mucha incertidumbre.', 'With few groups (< 20–30), the random variances are estimated with a lot of uncertainty.'))),
        callout('note', tx('Aquí estimamos por momentos y encogemos interceptos y pendientes por separado, ignorando su covarianza. El software real (REML) los estima en conjunto; los resultados son parecidos pero no idénticos.', 'Here we estimate by moments and shrink intercepts and slopes separately, ignoring their covariance. Real software (REML) estimates them jointly; the results are similar but not identical.')),
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R (lme4)'), h('pre', { class: 'code' }, tx(`m0 <- lmer(${Y.v} ~ ${X.v} + (1 | ${C.v}), data)\nm1 <- lmer(${Y.v} ~ ${X.v} + (1 + ${X.v} | ${C.v}), data)\nanova(m0, m1)          # LRT\nVarCorr(m1)            # τ0, τ1, ρ01, σ\nranef(m1)              # u0j, u1j (encogidos)`, `m0 <- lmer(${Y.v} ~ ${X.v} + (1 | ${C.v}), data)\nm1 <- lmer(${Y.v} ~ ${X.v} + (1 + ${X.v} | ${C.v}), data)\nanova(m0, m1)          # LRT\nVarCorr(m1)            # τ0, τ1, ρ01, σ\nranef(m1)              # u0j, u1j (shrunken)`))),
          h('div', null, h('div', { class: 'f-caption' }, tx('Stata', 'Stata')), h('pre', { class: 'code' }, `mixed ${Y.v} ${X.v} || ${C.v}:, reml\nestimates store m0\nmixed ${Y.v} ${X.v} || ${C.v}: ${X.v}, cov(unstructured) reml\nlrtest m0 .\npredict u1 u0, reffects`)))));

      drawPlot(); drawCat(); drawVC();

      el.appendChild(exercise({
        question: tx(`Un modelo de ${Y.short} con pendiente aleatoria para ${X.short} estima γ₁₀ = 2,0 y τ₁ = 0,5. ¿Cuál es la interpretación correcta?`, `A model of ${Y.short} with a random slope for ${X.short} estimates γ₁₀ = 2.0 and τ₁ = 0.5. What is the correct interpretation?`),
        options: shuffle([
          { text: tx(`En promedio, cada unidad de ${X.short} se asocia con +2,0 en ${Y.short}, pero ese efecto varía entre ${C.p}: en ~95% de ${G.los} ${C.p} estaría aproximadamente entre 1,0 y 3,0.`, `On average, each unit of ${X.short} is associated with +2.0 in ${Y.short}, but that effect varies across ${C.p}: in ~95% of ${C.p} it would be roughly between 1.0 and 3.0.`), correct: true, why: tx('γ₁₀ ± 1,96·τ₁ ≈ 2,0 ± 1,0. τ₁ es la desviación estándar de las pendientes entre grupos.', 'γ₁₀ ± 1.96·τ₁ ≈ 2.0 ± 1.0. τ₁ is the standard deviation of the slopes across groups.') },
          { text: tx(`El efecto de ${X.short} es 2,0 con un error estándar de 0,5.`, `The effect of ${X.short} is 2.0 with a standard error of 0.5.`), why: tx('τ₁ no es un error estándar: describe variación real entre grupos, no incertidumbre de la estimación.', 'τ₁ is not a standard error: it describes real variation across groups, not uncertainty of the estimate.') },
          { text: tx(`El efecto de ${X.short} es 2,0 en todos ${G.los} ${C.p}.`, `The effect of ${X.short} is 2.0 in all ${C.p}.`), why: tx('Eso sería un modelo sin pendiente aleatoria (τ₁ = 0).', 'That would be a model without a random slope (τ₁ = 0).') },
          { text: tx(`El 50% de ${G.los} ${C.p} tiene un efecto significativo.`, `50% of the ${C.p} have a significant effect.`), why: tx('τ₁ no es un porcentaje ni dice nada sobre significancia por grupo.', 'τ₁ is not a percentage and says nothing about significance by group.') },
        ], 111),
      }));
    },
  });
})();
