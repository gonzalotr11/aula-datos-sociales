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
    subtitle: (T) => `Une los dos mundos: un resultado <b>sí/no</b> (${T.cat2.event}) con datos <b>agrupados</b> en ${T.cluster.p}. Cada ${T.cluster.n} puede tener una probabilidad de base distinta.`,
    render(el, T) {
      const C = T.cluster, fem = !!C.f, X = T.xs[T.logit.x], ev = T.cat2.event;
      const G = { un: fem ? 'una' : 'un', mismo: fem ? 'misma' : 'mismo', del: fem ? 'de la' : 'del', los: fem ? 'las' : 'los', Los: fem ? 'Las' : 'Los', simulados: fem ? 'simuladas' : 'simulados', pequenos: fem ? 'pequeñas' : 'pequeños', tipico: fem ? 'típica' : 'típico', otro: fem ? 'otra' : 'otro' };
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
          curve((x) => L(pooled.beta[0] + pooled.beta[1] * x), 'logit-curve', null, { tag: 'Logit simple', title: 'Una sola curva para todos', body: `Ignora a qué ${C.n} pertenece cada persona. OR = ${F(pooled.or[1], 3)} por unidad de ${X.short}.` });
        } else if (view === 'groups') {
          groups.forEach((g) => curve((x) => L(M.b0 + M.b1 * x + g.uHat), 'ml-curve', { stroke: hue(g.j), strokeWidth: 1.2 + Math.sqrt(g.x.length) / 2.5 }, { tag: `Curva de ${G.un} ${C.n}`, title: `${g.name} · n = ${g.x.length}`, body: `Proporción observada: ${P(Stats.mean(g.y))}. Intercepto propio û = ${F(g.uHat, 2)} (real: ${F(g.uTrue, 2)}). Todas las curvas tienen la misma forma: sólo se desplazan a izquierda o derecha.` }));
          curve((x) => L(M.b0 + M.b1 * x), 'logit-curve dark', null, { tag: 'Efecto fijo', title: `${C.n.charAt(0).toUpperCase() + C.n.slice(1)} ${G.tipico} (u = 0)`, body: `γ₀₀ = ${F(M.b0, 2)}, γ₁₀ = ${F(M.b1, 3)}.` });
        } else {
          curve((x) => L(M.b0 + M.b1 * x), 'logit-curve dark', null, { tag: 'Efecto condicional', title: `${C.n.charAt(0).toUpperCase() + C.n.slice(1)} ${G.tipico}`, body: `Probabilidad para alguien de ${G.un} ${C.n} con u = 0. OR condicional = ${F(Math.exp(M.b1), 3)}: compara dos personas <b>${G.del} ${G.mismo} ${C.n}</b>.` });
          curve((x) => margP(M.b0 + M.b1 * x, M.tau), 'marg-curve', null, { tag: 'Efecto marginal (promedio poblacional)', title: 'Promedio de todas las curvas de grupo', body: `Probabilidad promedio en la población, mezclando todos los ${C.p}. Es <b>más plana</b>: promediar curvas en S produce una S más suave. El OR equivalente (~${F(Math.exp(M.b1 / Math.sqrt(1 + 0.346 * M.tau ** 2)), 3)}) es menor.` });
        }
        // proporción observada por grupo, en su x medio
        groups.forEach((g) => c.plot.appendChild(s('circle', { class: 'grp-prop', cx: c.X(X.mean + Stats.mean(g.x)), cy: c.Y(Stats.mean(g.y)), r: 2 + Math.sqrt(g.x.length) * 0.7, style: { stroke: hue(g.j) },
          tip: { tag: 'Proporción observada', title: `${g.name}: ${P(Stats.mean(g.y))}`, body: `${Stats.sum(g.y)} de ${g.x.length} ${T.pop.units} cumplen "${ev}".` } })));
        plotBox.appendChild(c.svg);
      }
      function drawIcc() {
        iccBox.innerHTML = '';
        const t2 = M.tau ** 2, icc = t2 / (t2 + Math.PI ** 2 / 3), mor = Math.exp(Math.sqrt(2 * t2) * 0.6745);
        iccBox.appendChild(h('div', { class: 'vpart' },
          h('div', { class: 'vpart-b', style: { width: Math.max(0.5, icc * 100) + '%' }, tip: { tag: 'Varianza entre grupos', title: `τ² = ${F(t2, 3)}`, body: `Varianza de los interceptos de ${G.los} ${C.p}, en escala de log-odds.` } }, icc > 0.08 ? 'entre' : ''),
          h('div', { class: 'vpart-w', style: { width: ((1 - icc) * 100) + '%' }, tip: { tag: 'Varianza individual (fija)', title: 'π²/3 ≈ 3,29', body: 'En el logit no se estima una varianza residual: la distribución logística tiene varianza fija π²/3. Por eso el ICC se calcula en la escala de la variable <b>latente</b>.' } }, 'dentro (π²/3)')));
        if (M.singular) iccBox.appendChild(callout('warn', `<b>τ estimado = 0 ("singular fit").</b> Con estas diferencias tan pequeñas entre ${C.p}, el modelo no detecta variación entre grupos y se reduce a un logit simple. lme4 mostraría la advertencia <code>boundary (singular) fit</code>.`));
        iccBox.appendChild(h('div', { class: 'stats-row' },
          App.stat('τ (DE de interceptos)', F(M.tau, 3), { tag: 'Efecto aleatorio', title: `τ = ${F(M.tau, 3)} (simulado: ${F(tauTrue, 2)})`, body: `Desviación estándar de los interceptos de ${G.los} ${C.p}, en log-odds.` }),
          App.stat('ICC latente', F(icc, 3), { tag: 'Correlación intraclase', title: `τ² / (τ² + π²/3) = ${F(icc, 3)}`, body: `El ${F(icc * 100, 1)}% de la variación en la propensión latente a ${ev} se debe a diferencias entre ${C.p}.` }),
          App.stat('Mediana de la razón de odds (MOR)', F(mor, 2), { tag: 'Medida intuitiva', title: `MOR = exp(√(2τ²) · 0,6745) = ${F(mor, 2)}`, body: `Si tomamos dos personas idénticas de dos ${C.p} al azar, la que está en el ${C.n} de mayor riesgo tiene, en mediana, odds <b>${F(mor, 2)} veces</b> mayores. Se compara directamente con los OR de los predictores: el ${C.n} pesa ${mor > Math.exp(Math.abs(M.b1) * X.sd) ? 'más' : 'menos'} que una DE de ${X.short} (OR ${F(Math.exp(Math.abs(M.b1) * X.sd), 2)}).` })));
      }
      function drawCat() {
        catBox.innerHTML = '';
        const sorted = [...groups].sort((a, b) => Stats.mean(a.y) - Stats.mean(b.y));
        const c = chart({ x: [-0.5, sorted.length - 0.5], y: [0, 1], h: 260, xTicks: [], yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%', yLabel: `P(${ev})`, xLabel: `${C.p}, ordenados por su proporción observada` });
        c.plot.appendChild(s('line', { class: 'grand-line', x1: c.X(-0.5), x2: c.X(sorted.length - 0.5), y1: c.Y(L(M.b0)), y2: c.Y(L(M.b0)), tip: { tag: 'Efecto fijo', title: `${C.n.charAt(0).toUpperCase() + C.n.slice(1)} ${G.tipico}: ${P(L(M.b0))}`, body: `Probabilidad para alguien con ${X.short} promedio en ${G.un} ${C.n} con u = 0.` } }));
        sorted.forEach((g, k) => {
          const raw = Stats.mean(g.y), shr = L(M.b0 + g.uHat);
          const tipObj = { tag: 'Encogimiento', title: `${g.name} · n = ${g.x.length}`, body: `Observado: <b>${P(raw)}</b> → multinivel: <b>${P(shr)}</b>. ${g.x.length < 12 ? `Con sólo ${g.x.length} casos, una proporción de ${P(raw)} es muy poco confiable (¡podría ser 0% o 100% por azar!), así que se acerca mucho al promedio.` : 'Con muchos casos, casi no se mueve.'}` };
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
          App.stat('OR condicional (multinivel)', F(orC, 3), { tag: 'Dentro de un grupo', title: `e^γ₁₀ = ${F(orC, 3)} (simulado: ${F(Math.exp(b1True), 3)})`, body: `Compara a dos personas ${G.del} ${G.mismo} ${C.n} que difieren en una unidad de ${X.short}. Es lo que entrega <code>glmer</code> o <code>melogit</code>.` }),
          App.stat('OR marginal (aprox.)', F(orM, 3), { tag: 'Promedio poblacional', title: `≈ e^(γ₁₀ / √(1 + 0,346·τ²)) = ${F(orM, 3)}`, body: 'Efecto promedio en la población, mezclando grupos. Siempre más cercano a 1 que el condicional cuando τ > 0.' }),
          App.stat('OR del logit simple', F(orP, 3), { tag: 'Ignorando los grupos', title: F(orP, 3), body: 'Un logit común estima, aproximadamente, el efecto <b>marginal</b>, no el condicional. Por eso sus coeficientes suelen ser más pequeños que los del modelo multinivel.' })));
      }
      function all() { simulate(); drawPlot(); drawIcc(); drawCat(); drawCmp(); }

      const seg = h('div', { class: 'seg' }, [['pool', 'Logit simple'], ['groups', `Curva por ${C.n}`], ['marg', 'Condicional vs. marginal']].map(([k, lbl]) => {
        const b = h('button', { type: 'button', class: k === view ? 'on' : '', onclick: () => { view = k; seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); drawPlot(); } }, lbl);
        return b;
      }));
      el.appendChild(dcard(1, `Probabilidades distintas en ${G.cada || 'cada'} ${C.n}`,
        lead(`${SIZES.length} ${C.p} ${G.simulados}. Los círculos son la proporción observada en ${G.cada || 'cada'} ${C.n}. Ajusta cuánto difieren realmente ${G.los} ${C.p} (τ) y compara las vistas.`),
        h('div', { class: 'controls' }, seg, slider({ label: `Diferencias reales entre ${C.p} (τ, en log-odds)`, min: 0.05, max: 2, step: 0.05, value: tauTrue, fmt: (v) => F(v, 2), onInput: (v) => { tauTrue = v; all(); } })),
        plotBox,
        callout('tip', `En la vista "Curva por ${C.n}", todas las curvas tienen la misma forma y sólo se corren de lado: eso es un <b>intercepto aleatorio</b> en la escala de log-odds. En probabilidades, ese mismo desplazamiento tiene efectos distintos según el punto de la curva.`)));

      el.appendChild(dcard(1, `¿Cuánto importa el ${C.n}? ICC y MOR`, lead('En el logit, la varianza individual es fija (π²/3), así que la partición se hace en la escala latente.'), iccBox));
      el.appendChild(dcard(1, 'Encogimiento de las proporciones',
        lead(`Círculos huecos: proporción observada (tamaño = n). Puntos sólidos: probabilidad estimada por el modelo multinivel. ${G.Los} ${C.p} ${G.pequenos} con proporciones extremas son los que más se mueven.`),
        catBox));
      el.appendChild(dcard(2, 'Efectos condicionales vs. marginales: una sutileza clave',
        lead(`En modelos lineales, el efecto "dentro de un grupo" y el efecto "promedio en la población" coinciden. En modelos logit <b>no</b>: promediar curvas en S produce una curva más plana. Mira la vista "Condicional vs. marginal" del gráfico de arriba.`),
        cmpBox,
        callout('note', 'Ninguno es "el correcto": responden preguntas distintas. El condicional sirve para comparar personas de un mismo grupo; el marginal, para describir la población (por ejemplo, en políticas públicas). Los modelos GEE estiman directamente efectos marginales.')));

      el.appendChild(dcard(2, 'La ecuación',
        formula([
          { t: 'logit P(y<sub>ij</sub> = 1)', title: 'Log-odds de la persona i en el grupo j', body: `Probabilidad de ${ev}, en escala logit.` }, ' = ',
          { t: 'γ<sub>00</sub>', title: 'Intercepto promedio', body: `Log-odds para ${G.un} ${C.n} ${G.tipico} con ${X.short} en su media.` }, ' + ',
          { t: 'γ<sub>10</sub>x<sub>ij</sub>', title: 'Efecto del predictor', body: 'Condicional al grupo: e^γ₁₀ es el OR dentro de un grupo.' }, ' + ',
          { t: 'u<sub>0j</sub>', title: 'Efecto aleatorio del grupo', body: `u₀ⱼ ~ N(0, τ²). Desplaza la curva de cada ${C.n}.` }]),
        callout('note', 'A diferencia del modelo lineal multinivel, <b>no hay término de error individual eᵢⱼ</b> en la ecuación: la aleatoriedad individual viene de la distribución binomial (sí/no) del resultado.')));

      el.appendChild(dcard(3, 'Estimación y software',
        lead('La verosimilitud requiere integrar sobre los efectos aleatorios, y esa integral no tiene solución cerrada. El software la aproxima numéricamente (Laplace o cuadratura de Gauss-Hermite adaptativa).'),
        h('div', { class: 'stats-row' },
          App.stat('γ₀₀', F(M.b0, 3), { tag: 'Estimación', title: `e.s. = ${F(M.se[0], 3)}`, body: `Simulado: ${F(b0True, 3)}.` }),
          App.stat('γ₁₀', F(M.b1, 4), { tag: 'Estimación', title: `e.s. = ${F(M.se[1], 4)}, p = ${Stats.fmtP(M.p[1])}`, body: `Simulado: ${F(b1True, 4)}.` }),
          App.stat('log-verosimilitud', F(M.ll, 2), { tag: 'Ajuste', title: 'log L marginal', body: 'Integrando sobre los efectos aleatorios.' })),
        callout('note', 'Este sitio estima el modelo de verdad (máxima verosimilitud con cuadratura numérica), así que los resultados deberían coincidir de cerca con los de glmer o melogit.'),
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R (lme4)'), h('pre', { class: 'code' }, `m <- glmer(${T.cat2.v} ~ ${X.v} + (1 | ${C.v}),\n           family = binomial, data = encuesta, nAGQ = 10)\nsummary(m); exp(fixef(m))      # OR condicionales\nperformance::icc(m)            # ICC latente\nranef(m)                       # u0j encogidos`)),
          h('div', null, h('div', { class: 'f-caption' }, 'Stata'), h('pre', { class: 'code' }, `melogit ${T.cat2.v} ${X.v} || ${C.v}:, or intpoints(10)\nestat icc\npredict u0, reffects\nmargins, dydx(${X.v})          // efecto marginal promedio`)))));

      drawPlot(); drawIcc(); drawCat(); drawCmp();

      el.appendChild(exercise({
        question: `Un logit multinivel de ${ev} con ${T.pop.units} en ${C.p} entrega un OR = 1,8 para ${X.short}. Un logit simple con los mismos datos entrega OR = 1,6. ¿Por qué difieren?`,
        options: shuffle([
          { text: `El multinivel estima un efecto condicional (dentro de ${G.un} ${G.mismo} ${C.n}); el logit simple, uno aproximadamente marginal, que es más cercano a 1 cuando hay variación entre ${C.p}.`, correct: true, why: 'Es una propiedad de los modelos no lineales: los efectos condicionales son mayores (en valor absoluto) que los marginales cuando τ > 0.' },
          { text: 'Uno de los dos modelos está mal estimado.', why: 'Ambos pueden estar bien: responden preguntas distintas.' },
          { text: 'El modelo multinivel siempre exagera los efectos.', why: 'No los exagera: los mide en otra escala (dentro de grupos).' },
          { text: `Porque el multinivel tiene menos ${T.pop.units}.`, why: 'Ambos usan los mismos datos.' },
        ], 131),
      }));
    },
  });
})();
