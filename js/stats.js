/* =========================================================
   Motor estadístico (sin dependencias)
   RNG con semilla, distribuciones, pruebas y MCO.
   ========================================================= */
(function () {
  'use strict';

  // ---------- RNG con semilla (mulberry32) ----------
  function rng(seed) {
    let a = seed >>> 0;
    const next = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    let spare = null;
    next.normal = function (mu = 0, sd = 1) {
      if (spare !== null) { const s = spare; spare = null; return mu + sd * s; }
      let u = 0, v = 0;
      while (u === 0) u = next();
      v = next();
      const r = Math.sqrt(-2 * Math.log(u));
      spare = r * Math.sin(2 * Math.PI * v);
      return mu + sd * r * Math.cos(2 * Math.PI * v);
    };
    next.int = (n) => Math.floor(next() * n);
    next.bern = (p) => (next() < p ? 1 : 0);
    next.pick = (probs) => {
      const u = next(); let acc = 0;
      for (let i = 0; i < probs.length; i++) { acc += probs[i]; if (u < acc) return i; }
      return probs.length - 1;
    };
    return next;
  }
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  // ---------- Descriptivos ----------
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const mean = (a) => sum(a) / a.length;
  function variance(a) { const m = mean(a); return sum(a.map((x) => (x - m) ** 2)) / (a.length - 1); }
  const sd = (a) => Math.sqrt(variance(a));
  function quantile(a, q) {
    const s = [...a].sort((x, y) => x - y);
    const pos = (s.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos);
    return s[lo] + (s[hi] - s[lo]) * (pos - lo);
  }
  /** Piezas de un boxplot (regla 1,5 × RIC; cuartiles tipo 7, como R y Excel). */
  function boxStats(a) {
    const s = [...a].sort((x, y) => x - y), q1 = quantile(s, 0.25), med = quantile(s, 0.5), q3 = quantile(s, 0.75), iqr = q3 - q1;
    const fLo = q1 - 1.5 * iqr, fHi = q3 + 1.5 * iqr, ins = s.filter((v) => v >= fLo && v <= fHi);
    return { q1, med, q3, iqr, fLo, fHi, lo: Math.min(q1, ins[0]), hi: Math.max(q3, ins[ins.length - 1]), out: s.filter((v) => v < fLo || v > fHi) };
  }
  /** Asimetría y exceso de curtosis (momentos, sin corrección muestral). */
  function moments(a) {
    const m = mean(a), k = (p) => sum(a.map((x) => (x - m) ** p)) / a.length, m2 = k(2);
    return { skew: k(3) / m2 ** 1.5, kurt: k(4) / m2 ** 2 - 3 };
  }
  /** Curva de Lorenz [(p, L)] y coeficiente de Gini (valores ≥ 0). */
  function lorenz(a) {
    const s = [...a].sort((x, y) => x - y), tot = sum(s), pts = [[0, 0]];
    let acc = 0, area = 0;
    s.forEach((v, i) => { const L0 = acc / tot; acc += v; const L1 = acc / tot; area += (L0 + L1) / 2 / s.length; pts.push([(i + 1) / s.length, L1]); });
    return { pts, gini: 1 - 2 * area };
  }
  function corr(x, y) {
    const mx = mean(x), my = mean(y);
    let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < x.length; i++) {
      sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2;
    }
    return sxy / Math.sqrt(sxx * syy);
  }

  // ---------- Funciones especiales ----------
  function lgamma(x) {
    const c = [76.18009172947146, -86.50532032941677, 24.01409824083091,
      -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, tmp = x + 5.5;
    tmp -= (x + 0.5) * Math.log(tmp);
    let ser = 1.000000000190015;
    for (let j = 0; j < 6; j++) ser += c[j] / ++y;
    return -tmp + Math.log(2.5066282746310005 * ser / x);
  }
  function betacf(a, b, x) {
    const MAXIT = 300, EPS = 3e-14, FPMIN = 1e-300;
    let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    d = 1 / d; let h = d;
    for (let m = 1; m <= MAXIT; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d; const del = d * c; h *= del;
      if (Math.abs(del - 1) < EPS) break;
    }
    return h;
  }
  function ibeta(x, a, b) { // beta incompleta regularizada I_x(a,b)
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    if (x < (a + 1) / (a + b + 2)) return bt * betacf(a, b, x) / a;
    return 1 - bt * betacf(b, a, 1 - x) / b;
  }
  function gammp(a, x) { // gamma incompleta regularizada inferior P(a,x)
    if (x <= 0) return 0;
    if (x < a + 1) {
      let ap = a, s = 1 / a, del = s;
      for (let n = 0; n < 500; n++) { ap++; del *= x / ap; s += del; if (Math.abs(del) < Math.abs(s) * 3e-14) break; }
      return s * Math.exp(-x + a * Math.log(x) - lgamma(a));
    }
    let b = x + 1 - a, c = 1 / 1e-300, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) {
      const an = -i * (i - a); b += 2;
      d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300;
      c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d; const del = d * c; h *= del;
      if (Math.abs(del - 1) < 3e-14) break;
    }
    return 1 - Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
  }

  // ---------- Distribuciones ----------
  const normPdf = (x, mu = 0, s = 1) => Math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
  function normCdf(x, mu = 0, s = 1) {
    const z = (x - mu) / (s * Math.SQRT2);
    // erf de alta precisión vía gamma incompleta
    const e = z >= 0 ? gammp(0.5, z * z) : -gammp(0.5, z * z);
    return 0.5 * (1 + e);
  }
  function normInv(p) { // Acklam
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
    const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
    const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const pl = 0.02425;
    let q, r;
    if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p <= 1 - pl) { q = p - 0.5; r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  const tPdf = (t, df) => Math.exp(lgamma((df + 1) / 2) - lgamma(df / 2)) / Math.sqrt(df * Math.PI) * Math.pow(1 + t * t / df, -(df + 1) / 2);
  function tCdf(t, df) {
    const x = df / (df + t * t);
    const p = 0.5 * ibeta(x, df / 2, 0.5);
    return t >= 0 ? 1 - p : p;
  }
  function tInv(p, df) { // bisección
    let lo = -50, hi = 50;
    for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (tCdf(m, df) < p) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  const chi2Pdf = (x, k) => x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.log(2) - lgamma(k / 2));
  const chi2Cdf = (x, k) => gammp(k / 2, x / 2);
  function chi2Inv(p, k) {
    let lo = 0, hi = 200;
    for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (chi2Cdf(m, k) < p) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  const fPdf = (x, d1, d2) => x <= 0 ? 0 : Math.exp(0.5 * (d1 * Math.log(d1 * x) + d2 * Math.log(d2) - (d1 + d2) * Math.log(d1 * x + d2)) - Math.log(x) - (lgamma(d1 / 2) + lgamma(d2 / 2) - lgamma((d1 + d2) / 2)));
  function fInv(p, d1, d2) { let lo = 0, hi = 100; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (fCdf(m, d1, d2) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  const fCdf = (f, d1, d2) => f <= 0 ? 0 : ibeta(d1 * f / (d1 * f + d2), d1 / 2, d2 / 2);

  // ---------- Pruebas ----------
  function tTestWelch(a, b) {
    const ma = mean(a), mb = mean(b), va = variance(a), vb = variance(b), na = a.length, nb = b.length;
    const se = Math.sqrt(va / na + vb / nb);
    const t = (mb - ma) / se;
    const df = (va / na + vb / nb) ** 2 / ((va / na) ** 2 / (na - 1) + (vb / nb) ** 2 / (nb - 1));
    const p = 2 * (1 - tCdf(Math.abs(t), df));
    const tc = tInv(0.975, df);
    const diff = mb - ma;
    return { ma, mb, sa: Math.sqrt(va), sb: Math.sqrt(vb), na, nb, se, t, df, p, diff, ci: [diff - tc * se, diff + tc * se] };
  }
  function chiSquare(table) { // table: filas x columnas de conteos
    const R = table.length, C = table[0].length;
    const rows = table.map((r) => sum(r));
    const cols = table[0].map((_, j) => sum(table.map((r) => r[j])));
    const N = sum(rows);
    const expected = table.map((r, i) => r.map((_, j) => rows[i] * cols[j] / N));
    const contrib = table.map((r, i) => r.map((o, j) => (o - expected[i][j]) ** 2 / expected[i][j]));
    const chi2 = sum(contrib.map((r) => sum(r)));
    const df = (R - 1) * (C - 1);
    const p = 1 - chi2Cdf(chi2, df);
    const cramerV = Math.sqrt(chi2 / (N * Math.min(R - 1, C - 1)));
    return { observed: table, expected, contrib, rows, cols, N, chi2, df, p, cramerV };
  }
  function propCI(x, n, conf = 0.95) {
    const p = x / n, z = normInv(1 - (1 - conf) / 2), se = Math.sqrt(p * (1 - p) / n);
    return { p, se, z, lo: p - z * se, hi: p + z * se };
  }

  // ---------- MCO ----------
  function invert(M) {
    const n = M.length, A = M.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
    for (let c = 0; c < n; c++) {
      let piv = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
      [A[c], A[piv]] = [A[piv], A[c]];
      const d = A[c][c];
      for (let j = 0; j < 2 * n; j++) A[c][j] /= d;
      for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c]; for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[c][j]; }
    }
    return A.map((r) => r.slice(n));
  }
  /** ols(y, Xcols) con Xcols = arreglo de columnas (sin intercepto) */
  function ols(y, Xcols) {
    const n = y.length, k = Xcols.length + 1;
    const X = y.map((_, i) => [1, ...Xcols.map((c) => c[i])]);
    const XtX = Array.from({ length: k }, (_, a) => Array.from({ length: k }, (_, b) => { let s = 0; for (let i = 0; i < n; i++) s += X[i][a] * X[i][b]; return s; }));
    const Xty = Array.from({ length: k }, (_, a) => { let s = 0; for (let i = 0; i < n; i++) s += X[i][a] * y[i]; return s; });
    const inv = invert(XtX);
    const beta = inv.map((r) => sum(r.map((v, j) => v * Xty[j])));
    const fitted = X.map((r) => sum(r.map((v, j) => v * beta[j])));
    const resid = y.map((v, i) => v - fitted[i]);
    const rss = sum(resid.map((e) => e * e));
    const my = mean(y), tss = sum(y.map((v) => (v - my) ** 2));
    const df = n - k, sigma2 = rss / df;
    const se = inv.map((r, j) => Math.sqrt(sigma2 * r[j]));
    const tvals = beta.map((b, j) => b / se[j]);
    const pvals = tvals.map((t) => 2 * (1 - tCdf(Math.abs(t), df)));
    const tc = tInv(0.975, df);
    const ci = beta.map((b, j) => [b - tc * se[j], b + tc * se[j]]);
    const r2 = 1 - rss / tss, adjR2 = 1 - (1 - r2) * (n - 1) / df;
    const F = ((tss - rss) / (k - 1)) / sigma2;
    const pF = 1 - fCdf(F, k - 1, df);
    return { n, k, beta, se, tvals, pvals, ci, fitted, resid, rss, tss, df, sigma: Math.sqrt(sigma2), vcov: inv.map((r) => r.map((v) => v * sigma2)), r2, adjR2, F, pF, dfModel: k - 1,
      residQ: [quantile(resid, 0), quantile(resid, 0.25), quantile(resid, 0.5), quantile(resid, 0.75), quantile(resid, 1)] };
  }

  // ---------- Regresión logística (IRLS / Newton-Raphson) ----------
  const logistic = (z) => 1 / (1 + Math.exp(-z));
  function logit(y, Xcols) {
    const n = y.length, k = Xcols.length + 1;
    const X = y.map((_, i) => [1, ...Xcols.map((c) => c[i])]);
    let beta = Array(k).fill(0), inv = null;
    for (let it = 0; it < 50; it++) {
      const p = X.map((r) => logistic(sum(r.map((v, j) => v * beta[j]))));
      const H = Array.from({ length: k }, (_, a) => Array.from({ length: k }, (_, b) => { let s = 0; for (let i = 0; i < n; i++) s += X[i][a] * X[i][b] * p[i] * (1 - p[i]); return s; }));
      const g = Array.from({ length: k }, (_, a) => { let s = 0; for (let i = 0; i < n; i++) s += X[i][a] * (y[i] - p[i]); return s; });
      inv = invert(H);
      const step = inv.map((r) => sum(r.map((v, j) => v * g[j])));
      beta = beta.map((b, j) => b + step[j]);
      if (Math.max(...step.map(Math.abs)) < 1e-9) break;
    }
    const p = X.map((r) => logistic(sum(r.map((v, j) => v * beta[j]))));
    const H = Array.from({ length: k }, (_, a) => Array.from({ length: k }, (_, b) => { let s = 0; for (let i = 0; i < n; i++) s += X[i][a] * X[i][b] * p[i] * (1 - p[i]); return s; }));
    inv = invert(H);
    const se = inv.map((r, j) => Math.sqrt(r[j]));
    const z = beta.map((b, j) => b / se[j]);
    const pvals = z.map((v) => 2 * (1 - normCdf(Math.abs(v))));
    const ll = sum(y.map((v, i) => v * Math.log(p[i]) + (1 - v) * Math.log(1 - p[i])));
    const ybar = mean(y), ll0 = n * (ybar * Math.log(ybar) + (1 - ybar) * Math.log(1 - ybar));
    const devRes = y.map((v, i) => Math.sign(v - p[i]) * Math.sqrt(-2 * (v * Math.log(p[i]) + (1 - v) * Math.log(1 - p[i]))));
    return { n, k, beta, se, z, pvals, p, ll, ll0, vcov: inv, X, deviance: -2 * ll, nullDeviance: -2 * ll0, aic: -2 * ll + 2 * k,
      pseudoR2: 1 - ll / ll0, or: beta.map(Math.exp), ci: beta.map((b, j) => [b - 1.96 * se[j], b + 1.96 * se[j]]),
      devQ: [quantile(devRes, 0), quantile(devRes, 0.25), quantile(devRes, 0.5), quantile(devRes, 0.75), quantile(devRes, 1)] };
  }

  // ---------- Máxima verosimilitud genérica (Newton con derivadas numéricas) ----------
  function mle(ll, start) {
    let th = [...start];
    const k = th.length, hh = 1e-4;
    const grad = (t) => t.map((_, j) => { const a = [...t], b = [...t]; a[j] += hh; b[j] -= hh; return (ll(a) - ll(b)) / (2 * hh); });
    const hess = (t) => {
      const H = Array.from({ length: k }, () => Array(k).fill(0));
      for (let p = 0; p < k; p++) for (let q = p; q < k; q++) {
        const f = (dp, dq) => { const a = [...t]; a[p] += dp; a[q] += dq; return ll(a); };
        const v = (f(hh, hh) - f(hh, -hh) - f(-hh, hh) + f(-hh, -hh)) / (4 * hh * hh);
        H[p][q] = H[q][p] = v;
      }
      return H;
    };
    let cur = ll(th);
    for (let it = 0; it < 60; it++) {
      const g = grad(th), H = hess(th), Hi = invert(H.map((r) => r.map((v) => -v)));
      let step = Hi.map((r) => sum(r.map((v, j) => v * g[j]))), lam = 1, next, val;
      const big = Math.max(...step.map(Math.abs)); if (!isFinite(big)) break; if (big > 1) step = step.map((v) => v / big); // pasos acotados
      for (let ls = 0; ls < 30; ls++) { next = th.map((v, j) => v + lam * step[j]); val = ll(next); if (isFinite(val) && val >= cur - 1e-10) break; lam /= 2; }
      const moved = Math.max(...step.map((s) => Math.abs(s * lam)));
      th = next; cur = val;
      if (moved < 1e-7) break;
    }
    const V = invert(hess(th).map((r) => r.map((v) => -v)));
    const se = V.map((r, j) => Math.sqrt(Math.max(0, r[j])));
    const z = th.map((b, j) => b / se[j]);
    return { est: th, se, z, p: z.map((v) => 2 * (1 - normCdf(Math.abs(v)))), vcov: V, ll: cur };
  }

  /** Logit multinomial: y en 0..K-1 (0 = referencia). Parámetros: [b_1 (intercepto, x...), b_2 (...), ...] */
  function mlogit(y, Xcols, K) {
    const n = y.length, X = y.map((_, i) => [1, ...Xcols.map((c) => c[i])]), p = X[0].length;
    const probs = (th, row) => { const e = [1]; for (let k = 1; k < K; k++) e.push(Math.exp(sum(row.map((v, j) => v * th[(k - 1) * p + j])))); const s = sum(e); return e.map((v) => v / s); };
    const ll = (th) => { let s = 0; for (let i = 0; i < n; i++) s += Math.log(probs(th, X[i])[y[i]]); return s; };
    const share = Array.from({ length: K }, (_, k) => y.filter((v) => v === k).length / n);
    const start = []; for (let k = 1; k < K; k++) { start.push(Math.log(share[k] / share[0])); for (let j = 1; j < p; j++) start.push(0); }
    const R = mle(ll, start);
    const ll0 = sum(share.map((s) => n * s * Math.log(s)));
    return { ...R, K, np: p, probs: (row) => probs(R.est, [1, ...row]), ll0, pseudoR2: 1 - R.ll / ll0 };
  }

  /** Logit ordinal de odds proporcionales (parametrización de R polr): logit P(Y ≤ j) = θ_j − xβ */
  function ologit(y, Xcols, K) {
    const n = y.length, m = Xcols.length;
    const cum = (th, i) => { const xb = sum(Xcols.map((c, j) => c[i] * th[K - 1 + j])); return th.slice(0, K - 1).map((t) => logistic(t - xb)); };
    const ll = (th) => {
      for (let j = 1; j < K - 1; j++) if (th[j] <= th[j - 1]) return -Infinity;
      let s = 0;
      for (let i = 0; i < n; i++) { const c = [0, ...cum(th, i), 1]; s += Math.log(Math.max(1e-300, c[y[i] + 1] - c[y[i]])); }
      return s;
    };
    const start = []; let acc = 0;
    for (let j = 0; j < K - 1; j++) { acc += y.filter((v) => v === j).length / n; start.push(Math.log(acc / (1 - acc))); }
    for (let j = 0; j < m; j++) start.push(0);
    const R = mle(ll, start);
    const share = Array.from({ length: K }, (_, k) => y.filter((v) => v === k).length / n);
    const ll0 = sum(share.map((s) => n * s * Math.log(s)));
    const probs = (row) => { const xb = sum(row.map((v, j) => v * R.est[K - 1 + j])); const c = [0, ...R.est.slice(0, K - 1).map((t) => logistic(t - xb)), 1]; return c.slice(1).map((v, j) => v - c[j]); };
    return { ...R, K, probs, ll0, pseudoR2: 1 - R.ll / ll0 };
  }

  // ---------- Pruebas basadas en rangos ----------
  /** Puestos de menor a mayor; los empates comparten el promedio. */
  function ranks(v) {
    const o = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]), r = [];
    for (let i = 0; i < o.length;) { let j = i; while (j < o.length && o[j][0] === o[i][0]) j++; for (let k = i; k < j; k++) r[o[k][1]] = (i + 1 + j) / 2; i = j; }
    return r;
  }
  const tieSum = (v) => { const m = new Map(); v.forEach((x) => m.set(x, (m.get(x) || 0) + 1)); return [...m.values()].reduce((a, t) => a + t ** 3 - t, 0); };
  /** p exacto a dos colas: qué parte de los repartos posibles se aleja del centro tanto como lo observado (size = null: cualquier subconjunto). */
  function exactRankP(r, obs, size) {
    const w = r.map((x) => Math.round(2 * x)), tot = w.reduce((a, b) => a + b, 0), K = size === null ? 0 : size;
    const D = Array.from({ length: K + 1 }, () => new Float64Array(tot + 1)); D[0][0] = 1;
    w.forEach((x) => { if (size === null) for (let t = tot; t >= x; t--) D[0][t] += D[0][t - x]; else for (let k = K; k >= 1; k--) for (let t = tot; t >= x; t--) D[k][t] += D[k - 1][t - x]; });
    const mu = size === null ? tot / 2 : tot * K / r.length, dev = Math.abs(2 * obs - mu) - 1e-9; let all = 0, ext = 0;
    D[K].forEach((c, t) => { all += c; if (Math.abs(t - mu) >= dev) ext += c; });
    return ext / all;
  }
  const zToP = (z) => 2 * (1 - normCdf(Math.abs(z)));
  /** Mann-Whitney. ps = probabilidad de que un caso de b supere a uno de a (empates = ½). */
  function mannWhitney(a, b) {
    const all = a.concat(b), r = ranks(all), na = a.length, nb = b.length, N = na + nb;
    const Ra = r.slice(0, na).reduce((x, y) => x + y, 0), Rb = N * (N + 1) / 2 - Ra, Ua = Ra - na * (na + 1) / 2, Ub = na * nb - Ua;
    const sd = Math.sqrt(na * nb / 12 * (N + 1 - tieSum(all) / (N * (N - 1)))), d = Ub - na * nb / 2, z = sd ? Math.sign(d) * Math.max(0, Math.abs(d) - 0.5) / sd : 0, exact = N <= 40;
    return { r, Ra, Rb, Ua, Ub, U: Math.min(Ua, Ub), z, exact, p: exact ? exactRankP(r, Ra, na) : zToP(z), ps: Ub / (na * nb) };
  }
  /** Wilcoxon de rangos con signo, sobre los cambios d. */
  function signedRank(d) {
    const v = d.filter((x) => x !== 0), r = ranks(v.map(Math.abs)), n = v.length, Wp = r.reduce((a, x, i) => a + (v[i] > 0 ? x : 0), 0), Wm = n * (n + 1) / 2 - Wp;
    const sd = Math.sqrt(n * (n + 1) * (2 * n + 1) / 24 - tieSum(v.map(Math.abs)) / 48);
    return { n, r, Wp, Wm, p: n <= 40 ? exactRankP(r, Wp, null) : zToP((Wp - n * (n + 1) / 4) / sd) };
  }
  function kruskal(groups) {
    const all = groups.flat(), r = ranks(all), N = all.length; let i = 0;
    const R = groups.map((g) => { let t = 0; g.forEach(() => { t += r[i++]; }); return t; });
    const H = (12 / (N * (N + 1)) * R.reduce((a, x, j) => a + x * x / groups[j].length, 0) - 3 * (N + 1)) / (1 - tieSum(all) / (N ** 3 - N)), df = groups.length - 1;
    return { r, R, H, df, p: 1 - chi2Cdf(H, df), eps2: H / (N - 1) };
  }
  /** Friedman: filas = personas, columnas = mediciones. */
  function friedman(rows) {
    const n = rows.length, k = rows[0].length, rr = rows.map(ranks), R = rows[0].map((_, j) => rr.reduce((a, x) => a + x[j], 0)), T = rows.reduce((a, x) => a + tieSum(x), 0);
    const Q = (12 / (n * k * (k + 1)) * R.reduce((a, x) => a + x * x, 0) - 3 * n * (k + 1)) / (1 - T / (n * k * (k * k - 1)));
    return { rr, R, Q, df: k - 1, p: 1 - chi2Cdf(Q, k - 1), W: Q / (n * (k - 1)) };
  }

  // ---------- Potencia y tamaño de muestra (dos colas) ----------
  const twoTail = (delta, za) => 1 - normCdf(za - delta) + normCdf(-za - delta);
  /** Potencia de una t de dos grupos con n casos cada uno (aproximación normal corregida). */
  const powerD = (d, n, a = 0.05) => { const za = normInv(1 - a / 2); return twoTail(Math.abs(d) * Math.sqrt(Math.max(0.5, n - za * za / 4) / 2), za); };
  /** Casos por grupo para dos medias, dos proporciones; total para una correlación. */
  const nMeans = (d, pw = 0.8, a = 0.05) => { const za = normInv(1 - a / 2); return Math.ceil(2 * ((za + normInv(pw)) / d) ** 2 + za * za / 4); };
  const nProps = (p1, p2, pw = 0.8, a = 0.05) => { const m = (p1 + p2) / 2; return Math.ceil(((normInv(1 - a / 2) * Math.sqrt(2 * m * (1 - m)) + normInv(pw) * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) / (p1 - p2)) ** 2); };
  const nCorr = (r, pw = 0.8, a = 0.05) => Math.ceil(((normInv(1 - a / 2) + normInv(pw)) / Math.atanh(r)) ** 2 + 3);

  // ---------- Formato ----------
  function fmt(x, d = 2) {
    if (!isFinite(x)) return '—';
    if (Math.abs(x) < 0.5 * 10 ** -d) x = 0; // evita "-0"
    return x.toLocaleString(LOCALE, { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function fmtP(p) {
    if (p < 0.001) return tx('< 0,001', '< 0.001');
    return fmt(p, 3);
  }
  // Para escribir «p = 0,030» o «p < 0,001» sin que queden los dos signos juntos
  function eqP(p) { const q = fmtP(p); return q.startsWith('<') ? q : '= ' + q; }
  function stars(p) { return p < 0.001 ? '***' : p < 0.01 ? '**' : p < 0.05 ? '*' : p < 0.1 ? '.' : ''; }
  function pctFmt(x, d = 1) { return fmt(x * 100, d) + '%'; }

  window.Stats = { boxStats, moments, lorenz,
    rng, hashStr, sum, mean, variance, sd, quantile, corr,
    normPdf, normCdf, normInv, tPdf, tCdf, tInv, chi2Pdf, chi2Cdf, chi2Inv, fCdf, fPdf, fInv,
    powerD, nMeans, nProps, nCorr, ranks, mannWhitney, signedRank, kruskal, friedman, tTestWelch, chiSquare, propCI, ols, logit, logistic, mle, mlogit, ologit, fmt, fmtP, eqP, stars, pctFmt,
  };
})();
