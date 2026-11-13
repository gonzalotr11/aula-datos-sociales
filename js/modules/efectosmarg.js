(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, callout, dcard, select } = App;
  const F = Stats.fmt, P = (x) => Stats.pctFmt(x);
  const pp = (x, d = 1) => F(x * 100, d) + ' pp';

  /** Efectos marginales del modelo logit estándar del tema, con errores estándar por método delta. */
  function margins(T) {
    const fit = App.fitLogit(T), { x, g, M } = fit;
    const n = x.length, L = Stats.logistic;
    const ameX = (b) => Stats.mean(x.map((xi, i) => { const p = L(b[0] + b[1] * xi + b[2] * g[i]); return b[1] * p * (1 - p); }));
    const ameG = (b) => Stats.mean(x.map((xi) => L(b[0] + b[1] * xi + b[2]) - L(b[0] + b[1] * xi)));
    const xbar = Stats.mean(x), gbar = Stats.mean(g);
    const memX = (b) => { const p = L(b[0] + b[1] * xbar + b[2] * gbar); return b[1] * p * (1 - p); };
    const memG = (b) => L(b[0] + b[1] * xbar + b[2]) - L(b[0] + b[1] * xbar);
    function delta(fn) {
      const est = fn(M.beta), eps = 1e-6;
      const grad = M.beta.map((_, j) => { const b = [...M.beta]; b[j] += eps; return (fn(b) - est) / eps; });
      const v = Stats.sum(grad.map((gi, a) => Stats.sum(grad.map((gj, c) => gi * M.vcov[a][c] * gj))));
      const se = Math.sqrt(v), z = est / se;
      return { est, se, z, p: 2 * (1 - Stats.normCdf(Math.abs(z))), ci: [est - 1.96 * se, est + 1.96 * se] };
    }
    return { ...fit, n, xbar, gbar, ame: [delta(ameX), delta(ameG)], mem: [delta(memX), delta(memG)] };
  }
  App.margins = margins;

  register({
    id: 'efectosmarg',
    subtitle: (T) => `Los coeficientes logit están en log-odds y las razones de odds multiplican odds: ninguno dice directamente <b>cuántos puntos porcentuales</b> cambia la probabilidad de ${T.cat2.event}. Los efectos marginales sí.`,
    render(el, T) {
      const R = margins(T);
      const { x, g, X, M } = R, [b0, b1, b2] = M.beta, ev = T.cat2.event;
      const xl = Math.min(...x), xh = Math.max(...x);
      const prob = (xv, gv) => Stats.logistic(b0 + b1 * xv + b2 * gv);
      const me = (xv, gv) => { const p = prob(xv, gv); return b1 * p * (1 - p); };

      // ---- 1. Pendiente de la curva ----
      let xv = +(X.mean).toFixed(1), gv = 0;
      const tanBox = h('div'), tanStats = h('div', { class: 'stats-row' });
      function drawTan() {
        tanBox.innerHTML = '';
        const c = chart({ x: [xl, xh], y: [0, 1], h: 330, xLabel: `${X.name} (${X.unit})`, yLabel: `P(${ev})`, yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%' });
        const pts = []; for (let i = 0; i <= 160; i++) { const xx = xl + (xh - xl) * i / 160; pts.push([c.X(xx), c.Y(prob(xx, gv))]); }
        c.plot.appendChild(s('path', { d: pathFrom(pts), class: 'logit-curve', tip: { tag: 'Probabilidad predicha', title: `P(${ev}) según ${X.short}`, body: `Para ${T.pop.units} del grupo "${gv ? T.group.b : T.group.a}". La curva tiene distinta inclinación en cada punto: por eso el efecto en probabilidad no es constante.` } }));
        const p0 = prob(xv, gv), m = me(xv, gv), span = (xh - xl) * 0.18;
        const t0 = Math.max(0, Math.min(1, p0 - m * span)), t1 = Math.max(0, Math.min(1, p0 + m * span));
        c.plot.appendChild(s('line', { class: 'tangent', x1: c.X(xv - span), x2: c.X(xv + span), y1: c.Y(p0 - m * span), y2: c.Y(p0 + m * span),
          tip: { tag: 'Efecto marginal', title: `Pendiente en ${X.short} = ${F(xv, 1)}: ${pp(m, 2)} por unidad`, body: `La recta tangente muestra la inclinación de la curva <b>en este punto</b>. Si ${X.short} sube una unidad (desde ${F(xv, 1)}), la probabilidad de ${ev} cambia aproximadamente <b>${pp(m, 2)}</b>.` } }));
        c.plot.appendChild(s('line', { class: 'guide', x1: c.X(xv), x2: c.X(xv), y1: c.Y(0), y2: c.Y(p0) }));
        c.plot.appendChild(s('circle', { class: 'ci-point', cx: c.X(xv), cy: c.Y(p0), r: 7, tip: { tag: 'Punto de evaluación', title: `${X.short} = ${F(xv, 1)} → P = ${P(p0)}`, body: `Aquí p(1 − p) = ${F(p0 * (1 - p0), 3)}. Es máximo (0,25) cuando p = 50%, y pequeño cerca de 0% o 100%.` } }));
        tanBox.appendChild(c.svg);
        tanStats.innerHTML = '';
        tanStats.append(
          App.stat('Probabilidad', P(p0), { tag: 'Predicción', title: `P(${ev})`, body: `Para ${X.short} = ${F(xv, 1)} y grupo ${gv ? T.group.b : T.group.a}.` }),
          App.stat('Efecto marginal', pp(m, 2), { tag: 'dP/dX', title: `β₁ · p(1 − p) = ${F(b1, 3)} × ${F(p0 * (1 - p0), 3)}`, body: 'Cambio en la probabilidad por unidad de X, evaluado en este punto.' }),
          App.stat('Razón de odds', F(M.or[1], 3), { tag: 'Constante', title: 'El OR no cambia', body: 'Mueve el control: el OR es el mismo en todo el rango, pero el efecto en puntos porcentuales sí cambia.' }));
      }
      drawTan();
      el.appendChild(dcard(1, 'Un mismo coeficiente, efectos distintos',
        lead(`La probabilidad predicha sigue una curva en S. El <b>efecto marginal</b> es su pendiente: cuántos puntos porcentuales cambia la probabilidad por cada unidad de ${X.short}. Mueve el punto y mira la recta tangente.`),
        h('div', { class: 'controls' },
          slider({ label: `Evaluar en ${X.short} =`, min: Math.floor(xl), max: Math.ceil(xh), step: 0.1, value: xv, fmt: (v) => F(v, 1), onInput: (v) => { xv = v; drawTan(); } }),
          h('label', { class: 'slider' }, h('span', { class: 'slider-label' }, T.group.name), select([{ value: '0', label: T.group.a }, { value: '1', label: T.group.b }], '0', (v) => { gv = +v; drawTan(); }))),
        tanBox, tanStats));

      // ---- 2. Tres resúmenes ----
      const meCurve = (() => {
        const lo = 0, hi = Math.abs(b1) * 0.25 * 1.15;
        const c = chart({ x: [xl, xh], y: [Math.min(0, b1 * 0.25 * 1.15), Math.max(0, b1 * 0.25 * 1.15)], h: 240, xLabel: `${X.name} (${X.unit})`, yLabel: 'efecto marginal (pp)', yFmt: (v) => F(v * 100, 1) });
        const pts = []; for (let i = 0; i <= 160; i++) { const xx = xl + (xh - xl) * i / 160; pts.push([c.X(xx), c.Y(me(xx, Math.round(R.gbar)))]); }
        c.plot.appendChild(s('path', { d: pathFrom(pts), class: 'curve strong' }));
        // histograma de X (dónde están los datos)
        const bins = App.histogram(x, xl, xh, 24), mx = Math.max(...bins.map((b) => b.n)), ymin = c.Y.domain[0], yr = c.Y.domain[1] - c.Y.domain[0];
        bins.forEach((b) => c.plot.appendChild(s('rect', { class: 'bar pop', x: c.X(b.x0), width: c.X(b.x1) - c.X(b.x0) - 1, y: c.Y(ymin + yr * 0.25 * b.n / mx), height: c.Y(ymin) - c.Y(ymin + yr * 0.25 * b.n / mx),
          tip: { tag: 'Dónde están los datos', title: `${b.n} casos con ${X.short} entre ${F(b.x0, 1)} y ${F(b.x1, 1)}`, body: 'El AME promedia el efecto marginal de cada caso: los tramos con más casos pesan más.' } })));
        const ameV = R.ame[0].est, memV = R.mem[0].est;
        c.plot.appendChild(s('line', { class: 'ame-line', x1: c.X(xl), x2: c.X(xh), y1: c.Y(ameV), y2: c.Y(ameV), tip: { tag: 'AME', title: `Efecto marginal promedio = ${pp(ameV, 2)}`, body: 'Promedio de los efectos marginales de todas las personas de la muestra, cada una con sus propios valores.' } }));
        c.plot.appendChild(s('circle', { class: 'ci-point', cx: c.X(R.xbar), cy: c.Y(memV), r: 6, tip: { tag: 'MEM', title: `Efecto en la media = ${pp(memV, 2)}`, body: `El efecto marginal de una persona "promedio" (${X.short} = ${F(R.xbar, 1)}, ${T.group.v} = ${F(R.gbar, 2)}). Ojo: nadie tiene ${T.group.v} = ${F(R.gbar, 2)}.` } }));
        return c.svg;
      })();
      const row = (name, kind, r, body) => h('tr', null, h('th', null, name), h('td', null, kind),
        h('td', { class: 'num strong', tip: { tag: kind, title: `${pp(r.est, 2)}`, body } }, pp(r.est, 2)),
        h('td', { class: 'num', tip: { tag: 'IC 95% (método delta)', title: `${pp(r.ci[0], 2)} a ${pp(r.ci[1], 2)}`, body: r.ci[0] > 0 || r.ci[1] < 0 ? 'No incluye 0: efecto significativo.' : 'Incluye 0: no podemos descartar ausencia de efecto.' } }, `${F(r.ci[0] * 100, 1)} a ${F(r.ci[1] * 100, 1)}`),
        h('td', { class: 'num' }, Stats.fmtP(r.p)));
      el.appendChild(dcard(1, 'Resumir en un solo número: AME y MEM',
        lead('Como el efecto cambia de persona a persona, hay que decidir <b>dónde</b> evaluarlo. Las dos opciones más usadas:'),
        h('div', { class: 'two-col' },
          h('div', { class: 'concept', tip: { tag: 'Recomendado', title: 'AME: Average Marginal Effect', body: 'Se calcula el efecto marginal para <b>cada persona</b> con sus valores reales y luego se promedia. Es el más usado hoy: describe el efecto típico en la población estudiada.' } }, h('strong', null, 'AME · efecto marginal promedio'), h('span', null, 'Promedio de los efectos de cada caso')),
          h('div', { class: 'concept', tip: { tag: 'Alternativa', title: 'MEM: Marginal Effect at the Means', body: 'Se evalúa una sola vez, con todas las variables en su media. Problema: con variables dicotómicas, "la media" (ej. 0,5) no corresponde a ninguna persona real.' } }, h('strong', null, 'MEM · efecto en la media'), h('span', null, 'Efecto de una persona "promedio"'))),
        meCurve,
        h('div', { class: 'table-wrap' }, h('table', { class: 'ctab coef-table' },
          h('thead', null, h('tr', null, h('th', null, 'Variable'), h('th', { class: 'txt' }, 'Tipo'), h('th', { tip: { tag: 'Columna', title: 'Puntos porcentuales (pp)', body: 'Diferencia entre dos porcentajes. Pasar de 40% a 45% es +5 pp (no "+5%", que sería 42%).' } }, 'Efecto'), h('th', null, 'IC 95%'), h('th', null, 'p'))),
          h('tbody', null,
            row(X.v, 'AME', R.ame[0], `En promedio, una unidad más de ${X.short} se asocia con un cambio de <b>${pp(R.ame[0].est, 2)}</b> en la probabilidad de ${ev}, manteniendo constante ${T.group.name}.`),
            row(X.v, 'MEM', R.mem[0], `Para una persona con valores promedio, una unidad más de ${X.short} cambia la probabilidad en <b>${pp(R.mem[0].est, 2)}</b>.`),
            row(T.group.v, 'AME (cambio discreto)', R.ame[1], `Si cada persona pasara de ${T.group.a} a ${T.group.b} (con su propio ${X.short}), su probabilidad de ${ev} cambiaría en promedio <b>${pp(R.ame[1].est, 2)}</b>. Para variables dicotómicas se calcula la <b>diferencia</b> entre las dos probabilidades, no una derivada.`)))),
        callout('tip', `<b>Para reportar:</b> "En promedio, cada unidad adicional de ${X.short} se asocia con ${R.ame[0].est >= 0 ? 'un aumento' : 'una disminución'} de ${F(Math.abs(R.ame[0].est) * 100, 1)} puntos porcentuales en la probabilidad de ${ev} (AME; IC 95%: ${F(R.ame[0].ci[0] * 100, 1)} a ${F(R.ame[0].ci[1] * 100, 1)})."`)));

      // ---- 3. Probabilidades predichas por grupo ----
      let xg = +(X.mean).toFixed(1);
      const grpBox = h('div');
      function drawGrp() {
        grpBox.innerHTML = '';
        const c = chart({ x: [xl, xh], y: [0, 1], h: 300, xLabel: `${X.name} (${X.unit})`, yLabel: `P(${ev})`, yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: (v) => F(v * 100, 0) + '%' });
        [0, 1].forEach((gg) => {
          const pts = []; for (let i = 0; i <= 160; i++) { const xx = xl + (xh - xl) * i / 160; pts.push([c.X(xx), c.Y(prob(xx, gg))]); }
          c.plot.appendChild(s('path', { d: pathFrom(pts), class: 'pred-curve ' + (gg ? 'gb' : 'ga'), tip: { tag: 'Probabilidad predicha', title: gg ? T.group.b : T.group.a, body: `Probabilidad de ${ev} para ${T.pop.units} ${gg ? T.group.b : T.group.a}, según ${X.short}.` } }));
        });
        const pa = prob(xg, 0), pb = prob(xg, 1);
        c.plot.appendChild(s('line', { class: 'gap-line', x1: c.X(xg), x2: c.X(xg), y1: c.Y(pa), y2: c.Y(pb), tip: { tag: 'Diferencia entre grupos', title: `${pp(pb - pa, 2)} con ${X.short} = ${F(xg, 1)}`, body: `${T.group.b}: ${P(pb)} · ${T.group.a}: ${P(pa)}. La razón de odds entre grupos es siempre ${F(M.or[2], 2)}, pero la brecha en puntos porcentuales <b>cambia</b> según ${X.short}.` } }));
        [[pa, 'ga'], [pb, 'gb']].forEach(([p, cls]) => c.plot.appendChild(s('circle', { class: 'pt ' + cls, cx: c.X(xg), cy: c.Y(p), r: 6 })));
        grpBox.appendChild(c.svg);
      }
      drawGrp();
      el.appendChild(dcard(1, 'Probabilidades predichas: la forma más clara de comunicar',
        lead(`Muchas veces lo mejor es mostrar directamente las probabilidades predichas para perfiles concretos. Aquí, ${T.group.a} vs. ${T.group.b} a lo largo de ${X.short}. Mueve el punto de comparación.`),
        h('div', { class: 'controls' }, slider({ label: `Comparar con ${X.short} =`, min: Math.floor(xl), max: Math.ceil(xh), step: 0.1, value: xg, fmt: (v) => F(v, 1), onInput: (v) => { xg = v; drawGrp(); } })),
        grpBox, h('div', { class: 'legend' }, h('span', { class: 'lg ga' }, T.group.a), h('span', { class: 'lg gb' }, T.group.b))));

      // ---- 4. Fórmulas ----
      el.appendChild(dcard(2, 'De dónde sale el efecto marginal',
        formula([
          { t: '<span class="frac"><span>∂p</span><span>∂x</span></span>', title: 'Derivada de la probabilidad respecto de X', body: 'La pendiente de la curva logística en un punto: el cambio instantáneo en la probabilidad.' }, ' = ',
          { t: 'β<sub>1</sub>', title: 'Coeficiente logit', body: `Aquí ${F(b1, 3)}. Determina el signo del efecto.` }, ' · ',
          { t: 'p(1 − p)', title: 'Factor que depende del punto', body: 'Vale 0,25 cuando p = 0,5 y se acerca a 0 cuando p está cerca de 0 o 1. Por eso el efecto es mayor en la zona media de la curva.' }]),
        h('div', { class: 'f-caption' }, 'Atajo: la regla de dividir por 4'),
        formula([
          { t: 'efecto máximo', title: 'Cota superior del efecto marginal', body: 'Como p(1 − p) nunca supera 0,25, el efecto marginal nunca supera β/4.' }, ' ≈ ',
          { t: '<span class="frac"><span>β<sub>1</sub></span><span>4</span></span>', title: `${F(b1, 3)} / 4 = ${F(b1 / 4, 4)}`, body: `Con β₁ = ${F(b1, 3)}, el efecto marginal de ${X.short} es como máximo ${pp(Math.abs(b1) / 4, 2)} por unidad. Útil para leer un output logit "a ojo".` }]),
        callout('note', 'Para predictores dicotómicos no se usa la derivada sino el <b>cambio discreto</b>: P(Y=1 | grupo=1) − P(Y=1 | grupo=0), calculado para cada caso y promediado.')));

      el.appendChild(dcard(3, 'Errores estándar: el método delta, y cómo pedirlos al software',
        lead('El AME es una función no lineal de los coeficientes. Su error estándar se obtiene con el <b>método delta</b>: se aproxima la función por su gradiente y se combina con la matriz de covarianzas de los β.'),
        formula([
          { t: 'Var(AME)', title: 'Varianza del efecto marginal promedio', body: 'Su raíz es el error estándar que aparece en los outputs.' }, ' ≈ ',
          { t: '∇g(β)<sup>⊤</sup>', title: 'Gradiente', body: 'Cuánto cambia el AME si se mueve levemente cada coeficiente.' },
          { t: 'V(β)', title: 'Matriz de covarianzas de los coeficientes', body: 'La entrega el modelo logit (inversa de la información de Fisher).' },
          { t: '∇g(β)', title: 'Gradiente', body: 'El mismo vector, a ambos lados.' }]),
        h('div', { class: 'code-pair' },
          h('div', null, h('div', { class: 'f-caption' }, 'R (paquete marginaleffects)'), h('pre', { class: 'code' }, `m <- glm(${T.cat2.v} ~ ${X.v} + ${T.group.v},\n         family = binomial, data = encuesta)\navg_slopes(m)        # AME\nslopes(m, newdata = "mean")   # MEM\navg_predictions(m, by = "${T.group.v}")`)),
          h('div', null, h('div', { class: 'f-caption' }, 'Stata'), h('pre', { class: 'code' }, `logit ${T.cat2.v} ${X.v} i.${T.group.v}\nmargins, dydx(*)            // AME\nmargins, dydx(*) atmeans    // MEM\nmargins ${T.group.v}, at(${X.v}=(${Math.round(xl)}(${Math.max(1, Math.round((xh - xl) / 5))})${Math.round(xh)}))`))),
        h('p', { class: 'muted' }, 'Puedes ver cómo luce la salida de ', h('code', null, 'margins'), ' de Stata en el ', h('a', { href: '#outputs' }, 'Lector de outputs'), '.')));

      const a = R.ame[0].est;
      el.appendChild(exercise({
        question: `Un estudio reporta para ${X.short} un AME = <b>${F(a, 3)}</b> sobre la probabilidad de ${ev}. ¿Cómo se interpreta?`,
        options: shuffle([
          { text: `En promedio, una unidad más de ${X.short} se asocia con ${a >= 0 ? 'un aumento' : 'una disminución'} de ${F(Math.abs(a) * 100, 1)} puntos porcentuales en la probabilidad.`, correct: true, why: `El AME está en la escala de probabilidad: ${F(a, 3)} = ${F(a * 100, 1)} puntos porcentuales.` },
          { text: `Una unidad más de ${X.short} multiplica la probabilidad por ${F(a, 3)}.`, why: 'Eso confunde el AME con una razón (como el OR). El AME es una diferencia, no un multiplicador.' },
          { text: `Una unidad más de ${X.short} ${a >= 0 ? 'aumenta' : 'disminuye'} la probabilidad un ${F(Math.abs(a) * 100, 1)}% para todas las personas por igual.`, why: 'Es un <b>promedio</b>: el efecto es mayor para quienes están cerca de p = 50% y menor en los extremos.' },
          { text: `Los log-odds cambian en ${F(a, 3)} por unidad.`, why: 'El cambio en log-odds es el coeficiente β, no el AME.' },
        ], 71),
      }));
    },
  });
})();
