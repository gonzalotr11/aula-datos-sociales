/* =========================================================
   Conteos (módulo 4.4): una variable de conteo por área y los
   modelos de Poisson y binomial negativa.
   y: nombre · short · v: código · mean · th: dispersión (theta)
   x: predictor (índice en T.xs), b por unidad, step para leerlo
   g: efecto del grupo T.group (o de un grupo propio, grp)
   ========================================================= */
(function () {
  'use strict';
  const C = {
    educacion: { y: tx('inasistencias a clases en el semestre', 'school absences in the semester'), short: tx('inasistencias', 'absences'), v: tx('inasistencias', 'absences'), mean: 3.6, th: 1.5, x: 0, b: -0.09, step: 1, g: -0.3 },
    trabajo: { y: tx('cambios de empleo en diez años', 'job changes in ten years'), short: tx('cambios de empleo', 'job changes'), v: tx('cambios_empleo', 'job_changes'), mean: 1.8, th: 1.6, x: 1, b: -0.04, step: 5, g: 0.25 },
    salud: { y: tx('consultas médicas en el último año', 'doctor visits in the past year'), short: tx('consultas médicas', 'doctor visits'), v: tx('consultas', 'visits'), mean: 3, th: 1.3, x: 2, b: 0.022, step: 10, g: 0.3 },
    politica: { y: tx('protestas a las que asistió en el último año', 'protests attended in the past year'), short: tx('protestas', 'protests'), v: tx('protestas', 'protests'), mean: 1, th: 0.7, x: 0, b: 0.24, step: 1, g: 0.35 },
    migracion: { y: tx('episodios de discriminación en el último año', 'episodes of discrimination in the past year'), short: tx('episodios de discriminación', 'episodes of discrimination'), v: tx('episodios', 'episodes'), mean: 2.2, th: 1, x: 1, b: -0.1, step: 1, g: -0.3 },
    genero: { y: tx('controles médicos a los que acompañó a un familiar en el último año', 'medical appointments to which they accompanied a relative in the past year'), short: tx('controles acompañados', 'accompanied appointments'), v: tx('controles', 'appointments'), mean: 2.2, th: 1.3, x: 1, b: 0.3, step: 1, g: 0.6 },
    ambiente: { y: tx('actividades ambientales en las que participó en el último año', 'environmental activities joined in the past year'), short: tx('actividades ambientales', 'environmental activities'), v: tx('actividades', 'activities'), mean: 1.4, th: 0.9, x: 0, b: 0.24, step: 1, g: 0.3 },
    seguridad: { y: tx('delitos sufridos en los últimos cinco años', 'crimes suffered in the past five years'), short: tx('delitos sufridos', 'crimes suffered'), v: tx('delitos', 'crimes'), mean: 1.3, th: 1, x: 1, b: -0.18, step: 1, g: 0.4, grp: { name: tx('lugar de residencia', 'place of residence'), v: 'capital', a: tx('resto del país', 'rest of the country'), b: tx('capital', 'capital city') } },
    redes: { y: tx('publicaciones en redes en la última semana', 'social media posts in the past week'), short: tx('publicaciones', 'posts'), v: tx('publicaciones', 'posts'), mean: 3, th: 0.9, x: 0, b: -0.035, step: 10, g: 0.3 },
    ciudad: { y: tx('mudanzas en los últimos diez años', 'moves in the past ten years'), short: tx('mudanzas', 'moves'), v: tx('mudanzas', 'moves'), mean: 1.5, th: 2, x: 2, b: -0.08, step: 1, g: 0.6 },
  };
  const N = 400, cache = {};

  /** Probabilidades 0..K de una Poisson; con th, de una binomial negativa de media m. */
  function pmf(m, K, th) {
    const p = [th ? Math.pow(th / (th + m), th) : Math.exp(-m)];
    for (let k = 1; k <= K; k++) p.push(p[k - 1] * (th ? (th + k - 1) / k * (m / (m + th)) : m / k));
    return p;
  }
  const lfact = (() => { const t = [0]; return (k) => { while (t.length <= k) t.push(t[t.length - 1] + Math.log(t.length)); return t[k]; }; })();

  /** Poisson o binomial negativa (nb) por máxima verosimilitud. X: columnas sin constante. */
  function fit(y, X, nb) {
    const k = X.length + 1, mu = (t, i) => { let e = t[0]; for (let j = 1; j < k; j++) e += t[j] * X[j - 1][i]; return Math.exp(Math.min(e, 30)); };
    const ll = (t) => { let s = 0; const th = nb ? Math.exp(t[k]) : 0;
      for (let i = 0; i < y.length; i++) { const m = mu(t, i);
        if (!nb) s += y[i] * Math.log(m) - m - lfact(y[i]);
        else { let g = 0; for (let q = 0; q < y[i]; q++) g += Math.log(th + q); s += g - lfact(y[i]) + th * Math.log(th / (th + m)) + y[i] * Math.log(m / (th + m)); } }
      return s; };
    const R = Stats.mle(ll, [Math.log(Stats.mean(y)), ...X.map(() => 0), ...(nb ? [0] : [])]), b = R.est.slice(0, k);
    const m = y.map((_, i) => mu(b, i)), th = nb ? Math.exp(R.est[k]) : null;
    const disp = Stats.sum(y.map((v, i) => (v - m[i]) ** 2 / (m[i] + (nb ? m[i] ** 2 / th : 0)))) / (y.length - k);
    return { b, se: R.se.slice(0, k), p: R.p.slice(0, k), ll: R.ll, aic: 2 * R.est.length - 2 * R.ll, mu: m, th, disp };
  }

  function data(T) {
    if (cache[T.id]) return cache[T.id];
    const c = C[T.id] || C.salud, X = T.xs[c.x], G = c.grp || T.group, r = Stats.rng(Stats.hashStr(T.id + 'conteo')), x = [], g = [], y = [];
    const b0 = Math.log(c.mean) - c.b * c.b * X.sd * X.sd / 2 - c.g / 2;
    for (let i = 0; i < N; i++) {
      const xi = +Math.max(X.min || 0, X.mean + X.sd * r.normal()).toFixed(X.dec), gi = r() < 0.5 ? 1 : 0;
      const p = pmf(Math.exp(b0 + c.b * (xi - X.mean) + c.g * gi), 60, c.th), u = r(); let k = 0, a = p[0]; while (a < u && k < 60) a += p[++k];
      x.push(xi); g.push(gi); y.push(k);
    }
    const xc = x.map((v) => v - X.mean), P = fit(y, [xc, g]), B = fit(y, [xc, g], true), L = Stats.ols(y, [xc, g]);
    const avg = (M) => { const K = Math.max(...y), s = Array(K + 1).fill(0); M.mu.forEach((m) => pmf(m, K, M.th).forEach((v, k) => { s[k] += v / N; })); return s; };
    return (cache[T.id] = { ...c, X, G, xv: x, gv: g, yv: y, n: N, P, B, L, freq: Array.from({ length: Math.max(...y) + 1 }, (_, k) => y.filter((v) => v === k).length / N), expP: avg(P), expB: avg(B) });
  }
  window.Conteos = { C, data, fit, pmf };
})();
