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
    subtitle: (T) => `En el modelo de intercepto aleatorio, cada ${T.cluster.n} tiene su propio nivel, pero el efecto de ${T.xs[0].short} es igual en todos. Con <b>pendientes aleatorias</b>, el efecto también puede <b>variar entre ${T.cluster.p}</b>.`,
    render(el, T) {
      const Y = T.y, X = T.xs[0], C = T.cluster, fem = !!C.f, fy = (v) => F(v, Math.max(1, Y.dec));
      const G = { un: fem ? 'una' : 'un', cada: 'cada', los: fem ? 'las' : 'los', Los: fem ? 'Las' : 'Los', distintos: fem ? 'distintas' : 'distintos', pequenos: fem ? 'pequeñas' : 'pequeños', el: fem ? 'la' : 'el', del: fem ? 'de la' : 'del', este: fem ? 'esta' : 'este', simulados: fem ? 'simuladas' : 'simulados' };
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
          if (view === 'ri') { a = g.aStar; b = est.bCommon; tag = 'Sólo intercepto aleatorio'; body = `Todas las rectas tienen la misma pendiente (${F(b, 3)}): el modelo <b>no permite</b> que el efecto de ${X.short} varíe entre ${C.p}.`; }
          else if (view === 'np') { a = g.a; b = g.b; tag = 'Sin pooling'; body = `Pendiente estimada sólo con los ${g.x.length} casos de ${G.este} ${C.n}: <b>${F(g.b, 3)}</b>. Con pocos casos es muy inestable.`; }
          else { a = g.aStar; b = g.bStar; tag = 'Pendiente aleatoria (pooling parcial)'; body = `Pendiente propia ${F(g.b, 3)} → encogida hacia la pendiente promedio (${F(est.g10, 3)}) → <b>${F(g.bStar, 3)}</b>. Peso de sus datos λ = ${F(g.bLam, 2)}.` }
          const gx0 = Math.min(...g.x), gx1 = Math.max(...g.x);
          c.plot.appendChild(s('line', { class: 'ml-line', x1: c.X(gx0), x2: c.X(gx1), y1: c.Y(a + b * (gx0 - X.mean)), y2: c.Y(a + b * (gx1 - X.mean)), style: { stroke: hue(g.j), strokeWidth: 1.5 + Math.sqrt(g.x.length) / 2 },
            tip: { tag, title: `${g.name} · n = ${g.x.length}`, body: body + `<br><i>Pendiente real (simulada): ${F(g.trueB, 3)}</i>` } }));
        });
        const g10 = view === 'ri' ? est.bCommon : est.g10;
        c.plot.appendChild(s('line', { class: 'reg-simple', x1: c.X(xl), x2: c.X(xh), y1: c.Y(est.g00 + g10 * (xl - X.mean)), y2: c.Y(est.g00 + g10 * (xh - X.mean)),
          tip: { tag: 'Efecto fijo', title: `Pendiente promedio γ₁₀ = ${F(g10, 3)}`, body: `El efecto de ${X.short} en ${G.un} ${C.n} típico.` } }));
        plotBox.appendChild(c.svg);
      }
      function drawCat() {
        catBox.innerHTML = '';
        const sorted = [...groups].sort((p, q) => p.b - q.b);
        const vals = groups.flatMap((g) => [g.b, g.bStar]), lo = Math.min(...vals, 0), hi = Math.max(...vals, 0), pad = (hi - lo) * 0.08;
        const c = chart({ x: [-0.5, sorted.length - 0.5], y: [lo - pad, hi + pad], h: 280, xTicks: [], yLabel: `pendiente de ${X.short}`, xLabel: `${C.p}, ordenados por su pendiente propia` });
        c.plot.appendChild(s('line', { class: 'mean-line thin', x1: c.X(-0.5), x2: c.X(sorted.length - 0.5), y1: c.Y(0), y2: c.Y(0), tip: { tag: 'Referencia', title: 'Pendiente = 0', body: `${C.p.charAt(0).toUpperCase() + C.p.slice(1)} bajo esta línea tendrían un efecto de signo contrario al promedio.` } }));
        c.plot.appendChild(s('line', { class: 'grand-line', x1: c.X(-0.5), x2: c.X(sorted.length - 0.5), y1: c.Y(est.g10), y2: c.Y(est.g10), tip: { tag: 'Efecto fijo', title: `γ₁₀ = ${F(est.g10, 3)}`, body: 'La pendiente promedio, hacia la que se encogen las demás.' } }));
        if (est.tau1 > 0) c.plot.appendChild(s('rect', { class: 'tau-band', x: c.X(-0.5), width: c.X(sorted.length - 0.5) - c.X(-0.5), y: c.Y(est.g10 + 1.96 * est.tau1), height: c.Y(est.g10 - 1.96 * est.tau1) - c.Y(est.g10 + 1.96 * est.tau1),
          tip: { tag: 'Rango de pendientes', title: `γ₁₀ ± 1,96·τ₁ = ${F(est.g10 - 1.96 * est.tau1, 3)} a ${F(est.g10 + 1.96 * est.tau1, 3)}`, body: `Si las pendientes son normales, ~95% de ${G.los} ${C.p} tendría un efecto de ${X.short} en este rango. Es la forma más intuitiva de comunicar τ₁.` } }));
        sorted.forEach((g, k) => {
          c.plot.appendChild(s('line', { class: 'shrink-arrow', x1: c.X(k), x2: c.X(k), y1: c.Y(g.b), y2: c.Y(g.bStar) }));
          const tipObj = { tag: 'Encogimiento de la pendiente', title: `${g.name} · n = ${g.x.length}`, body: `Sin pooling: <b>${F(g.b, 3)}</b> → multinivel: <b>${F(g.bStar, 3)}</b> (λ = ${F(g.bLam, 2)}). Real: ${F(g.trueB, 3)}.` };
          c.plot.appendChild(s('circle', { class: 'cat-raw', cx: c.X(k), cy: c.Y(g.b), r: 2 + Math.sqrt(g.x.length) * 0.8, tip: tipObj }));
          c.plot.appendChild(s('circle', { class: 'cat-star', cx: c.X(k), cy: c.Y(g.bStar), r: 4, tip: tipObj }));
        });
        catBox.appendChild(c.svg);
      }
      function drawVC() {
        vcBox.innerHTML = '';
        vcBox.appendChild(h('table', { class: 'ctab coef-table' },
          h('thead', null, h('tr', null, h('th', null, 'Componente'), h('th', null, 'Estimado'), h('th', { tip: { tag: 'Columna', title: 'Valor usado al simular', body: `El parámetro de la población simulada. Con sólo ${SIZES.length} ${C.p}, las estimaciones pueden alejarse bastante de él por puro azar: los ${SIZES.length} grupos observados son una muestra de todos los posibles. Es una limitación real de los modelos multinivel con pocos grupos.` } }, 'Valor usado al simular'), h('th', { class: 'txt' }, 'Qué significa'))),
          h('tbody', null, [
            ['γ₁₀ (pendiente promedio)', F(est.g10, 3), F(beta, 3), `Efecto fijo de ${X.short}: el promedio entre ${C.p}.`],
            ['τ₀ (DE de los interceptos)', F(est.tau0, 2), F(tau0f * sigE, 2), `Cuánto varía el nivel de ${Y.short} entre ${C.p} (en la media de ${X.short}).`],
            ['τ₁ (DE de las pendientes)', F(est.tau1, 3), F(tau1f * Math.abs(beta), 3), `Cuánto varía el efecto de ${X.short} entre ${C.p}. Si es ~0, basta con intercepto aleatorio.`],
            ['ρ₀₁ (correlación intercepto–pendiente)', F(est.rho, 2) + ' (aprox.)', F(rho, 2), rho > 0.2 ? 'Positiva: donde el nivel es más alto, el efecto también es mayor (las rectas se abren en abanico).' : rho < -0.2 ? 'Negativa: donde el nivel es más alto, el efecto es menor (las rectas convergen).' : 'Cercana a 0: nivel y efecto varían de forma independiente.'],
            ['σ (DE residual)', F(Math.sqrt(est.s2), 2), F(sigE, 2), `Variación de las personas alrededor de la recta de su ${C.n}.`],
          ].map(([a, b, c2, d]) => h('tr', null, h('th', null, a), h('td', { class: 'num strong' }, b), h('td', { class: 'num muted' }, c2), h('td', null, d))))));
      }
      function all() { simulate(); drawPlot(); drawCat(); drawVC(); }
      simulate();

      const seg = h('div', { class: 'seg' }, [['ri', 'Sólo intercepto aleatorio'], ['rs', 'Pendientes aleatorias'], ['np', 'Sin pooling']].map(([k, lbl]) => {
        const b = h('button', { type: 'button', class: k === view ? 'on' : '', onclick: () => { view = k; seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); drawPlot(); } }, lbl);
        return b;
      }));
      el.appendChild(dcard(1, `¿El efecto de ${X.short} es igual en ${G.cada} ${C.n}?`,
        lead(`${SIZES.length} ${C.p} ${G.simulados}. Ajusta cuánto varía realmente el efecto entre ${C.p} y compara un modelo que obliga a rectas paralelas con uno que permite pendientes ${G.distintos}.`),
        h('div', { class: 'controls' }, seg,
          slider({ label: `Variación de las pendientes (τ₁)`, min: 0, max: 1.5, step: 0.05, value: tau1f, fmt: (v) => F(v * 100, 0) + '% de |β|', onInput: (v) => { tau1f = v; all(); } }),
          slider({ label: 'Variación de los interceptos (τ₀)', min: 0, max: 1, step: 0.05, value: tau0f, fmt: (v) => F(v, 2) + '·σ', onInput: (v) => { tau0f = v; all(); } })),
        plotBox,
        callout('tip', `Pon τ₁ en 0: las rectas de "pendientes aleatorias" se vuelven casi paralelas y el modelo equivale al de intercepto aleatorio. Súbelo: el efecto de ${X.short} pasa a depender ${G.del} ${C.n}.`)));

      el.appendChild(dcard(1, 'Las pendientes de cada grupo, y cuánto se encogen',
        lead(`Círculos huecos: pendiente estimada sólo con los datos ${G.del} ${C.n} (tamaño = n). Puntos sólidos: estimación multinivel. La banda sombreada muestra el rango donde caería ~95% de las pendientes.`),
        catBox,
        callout('note', `Las pendientes se encogen <b>más</b> que los interceptos: estimar una pendiente requiere más información que estimar un promedio, sobre todo en ${C.p} ${G.pequenos} o con poca variación en ${X.short}.`)));

      el.appendChild(dcard(2, 'La correlación entre interceptos y pendientes',
        lead(`¿${G.Los} ${C.p} con niveles más altos de ${Y.short} también tienen efectos más fuertes de ${X.short}? Mueve ρ₀₁ y mira el gráfico de arriba (vista "Pendientes aleatorias").`),
        h('div', { class: 'controls' }, slider({ label: 'Correlación intercepto–pendiente (ρ₀₁)', min: -0.9, max: 0.9, step: 0.05, value: rho, fmt: (v) => F(v, 2), onInput: (v) => { rho = v; all(); } })),
        h('div', { class: 'two-col' },
          h('div', { class: 'concept', tip: { tag: 'ρ₀₁ > 0', title: 'Abanico que se abre', body: `${G.Los} ${C.p} que parten más alto tienen pendientes más pronunciadas: las diferencias entre ${C.p} <b>crecen</b> a medida que aumenta ${X.short}.` } }, h('strong', null, 'ρ₀₁ positiva'), h('span', null, 'las rectas se abren (abanico)')),
          h('div', { class: 'concept', tip: { tag: 'ρ₀₁ < 0', title: 'Rectas que convergen', body: `${G.Los} ${C.p} que parten más alto tienen pendientes más suaves: las diferencias entre ${C.p} se <b>achican</b> a medida que aumenta ${X.short}.` } }, h('strong', null, 'ρ₀₁ negativa'), h('span', null, 'las rectas convergen'))),
        callout('warn', `La correlación depende de <b>dónde</b> se mide el intercepto. Aquí ${X.short} está centrado en su media; si se centrara en otro valor, ρ₀₁ cambiaría. Por eso centrar los predictores es especialmente importante en estos modelos.`)));

      el.appendChild(dcard(2, 'La ecuación y los componentes de varianza',
        h('div', { class: 'f-caption' }, 'Nivel 1: personas'),
        formula([
          { t: 'y<sub>ij</sub>', title: 'Resultado de la persona i en el grupo j', body: Y.name }, ' = ',
          { t: 'β<sub>0j</sub>', title: 'Intercepto del grupo j', body: 'Varía entre grupos.' }, ' + ',
          { t: 'β<sub>1j</sub>', title: 'Pendiente del grupo j', body: `<b>Nuevo:</b> ahora la pendiente también lleva el subíndice j. Cada ${C.n} tiene su propio efecto de ${X.short}.` },
          { t: 'x<sub>ij</sub>', title: X.name, body: 'Centrado en su media.' }, ' + ',
          { t: 'e<sub>ij</sub>', title: 'Error individual', body: 'Varianza σ².' }]),
        h('div', { class: 'f-caption' }, 'Nivel 2: grupos'),
        formula([
          { t: 'β<sub>0j</sub> = γ<sub>00</sub> + u<sub>0j</sub>', title: 'Interceptos', body: 'Promedio + desviación aleatoria del grupo (varianza τ₀²).' }, '&nbsp;&nbsp;&nbsp;&nbsp;',
          { t: 'β<sub>1j</sub> = γ<sub>10</sub> + u<sub>1j</sub>', title: 'Pendientes', body: 'Pendiente promedio + desviación aleatoria del grupo (varianza τ₁²). u₀ⱼ y u₁ⱼ pueden estar correlacionados (ρ₀₁).' }]),
        h('div', { class: 'table-wrap' }, vcBox)));

      el.appendChild(dcard(2, 'Explicar por qué varían las pendientes: interacción entre niveles',
        lead(`Si el efecto de ${X.short} varía entre ${C.p}, la pregunta natural es <b>por qué</b>. Podemos agregar una característica ${G.del} ${C.n} (W) que explique esa variación:`),
        formula([
          { t: 'β<sub>1j</sub>', title: `Pendiente ${G.del} ${C.n} j`, body: 'Ahora se modela con un predictor.' }, ' = ',
          { t: 'γ<sub>10</sub>', title: 'Pendiente base', body: 'Efecto de X cuando W = 0.' }, ' + ',
          { t: 'γ<sub>11</sub>W<sub>j</sub>', title: 'Interacción entre niveles', body: `Cuánto cambia el efecto de ${X.short} por cada unidad de W (una característica ${G.del} ${C.n}, por ejemplo su nivel socioeconómico promedio). Es una interacción X×W como las del <a href="#interacciones">módulo 3.4</a>, pero con W medido a nivel de grupo.` }, ' + ',
          { t: 'u<sub>1j</sub>', title: 'Variación no explicada', body: 'Lo que W no logra explicar de las diferencias en pendientes.' }]),
        callout('note', 'Buena práctica: incluir la pendiente aleatoria de X cuando se estima una interacción entre niveles con X. Sin ella, los errores estándar de γ₁₁ suelen quedar subestimados.')));

      el.appendChild(dcard(3, 'Estimación, comparación de modelos y software',
        h('ul', { class: 'tech-list' },
          h('li', { tip: { tag: 'Comparación', title: 'Prueba de razón de verosimilitudes (LRT)', body: 'Compara el modelo con pendiente aleatoria contra el de sólo intercepto aleatorio. Como τ₁² = 0 está en el borde del espacio de parámetros, el valor p habitual es conservador; una corrección común es dividirlo por 2.' } }, '¿Hace falta la pendiente aleatoria? Comparar modelos con una prueba de razón de verosimilitudes (LRT) o con AIC/BIC.'),
          h('li', { tip: { tag: 'Centrado', title: 'Centrado en la media del grupo', body: 'Restar a x la media de su grupo separa el efecto "dentro" del grupo del efecto "entre" grupos. Muy recomendable cuando X tiene variación entre grupos.' } }, 'Centrar X (en la media general o en la del grupo) cambia la interpretación del intercepto y de ρ₀₁.'),
          h('li', { tip: { tag: 'Convergencia', title: 'Modelos que no convergen', body: 'Con pocos grupos o poca variación, el software puede advertir de "singular fit": suele indicar que τ₁ o ρ₀₁ no se pueden estimar bien. Simplificar el modelo es una opción razonable.' } }, 'Con pocos grupos (< 20–30), las varianzas aleatorias se estiman con mucha incertidumbre.')),
        callout('note', 'Aquí estimamos por momentos y encogemos interceptos y pendientes por separado, ignorando su covarianza. El software real (REML) los estima en conjunto; los resultados son parecidos pero no idénticos.'),
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R (lme4)'), h('pre', { class: 'code' }, `m0 <- lmer(${Y.v} ~ ${X.v} + (1 | ${C.v}), data)\nm1 <- lmer(${Y.v} ~ ${X.v} + (1 + ${X.v} | ${C.v}), data)\nanova(m0, m1)          # LRT\nVarCorr(m1)            # τ0, τ1, ρ01, σ\nranef(m1)              # u0j, u1j (encogidos)`)),
          h('div', null, h('div', { class: 'f-caption' }, 'Stata'), h('pre', { class: 'code' }, `mixed ${Y.v} ${X.v} || ${C.v}:, reml\nestimates store m0\nmixed ${Y.v} ${X.v} || ${C.v}: ${X.v}, cov(unstructured) reml\nlrtest m0 .\npredict u1 u0, reffects`)))));

      drawPlot(); drawCat(); drawVC();

      el.appendChild(exercise({
        question: `Un modelo de ${Y.short} con pendiente aleatoria para ${X.short} estima γ₁₀ = 2,0 y τ₁ = 0,5. ¿Cuál es la interpretación correcta?`,
        options: shuffle([
          { text: `En promedio, cada unidad de ${X.short} se asocia con +2,0 en ${Y.short}, pero ese efecto varía entre ${C.p}: en ~95% de ${G.los} ${C.p} estaría aproximadamente entre 1,0 y 3,0.`, correct: true, why: 'γ₁₀ ± 1,96·τ₁ ≈ 2,0 ± 1,0. τ₁ es la desviación estándar de las pendientes entre grupos.' },
          { text: `El efecto de ${X.short} es 2,0 con un error estándar de 0,5.`, why: 'τ₁ no es un error estándar: describe variación real entre grupos, no incertidumbre de la estimación.' },
          { text: `El efecto de ${X.short} es 2,0 en todos ${G.los} ${C.p}.`, why: 'Eso sería un modelo sin pendiente aleatoria (τ₁ = 0).' },
          { text: `El 50% de ${G.los} ${C.p} tiene un efecto significativo.`, why: 'τ₁ no es un porcentaje ni dice nada sobre significancia por grupo.' },
        ], 111),
      }));
    },
  });
})();
