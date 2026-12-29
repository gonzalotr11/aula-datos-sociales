/* =========================================================
   Medición (nivel 6): cuestionarios por área y cálculos.
   - Cada área tiene 8 afirmaciones, de 1 (muy en desacuerdo) a 5 (muy de
     acuerdo): 4 de una dimensión A (la última está formulada al revés) y
     4 de una dimensión B. phi es la correlación real entre dimensiones.
   - Escalas: alfa, omega, ejes principales, varimax, promax, KMO y
     análisis paralelo.
   ========================================================= */
(function () {
  'use strict';
  const B = {
    educacion: { phi: 0.35, a: [tx('Pertenencia a la escuela', 'School belonging'), tx('Me siento parte de mi escuela', 'I feel part of my school'), tx('Tengo buenos amigos en mi escuela', 'I have good friends at my school'), tx('En mi escuela me respetan', 'I am respected at my school'), tx('En mi escuela me siento fuera de lugar', 'I feel out of place at my school')],
      b: [tx('Interés por aprender', 'Interest in learning'), tx('Me gusta aprender cosas nuevas', 'I like learning new things'), tx('Las clases me parecen interesantes', 'I find classes interesting'), tx('Estudio aunque no haya prueba', 'I study even when there is no test'), tx('Me esfuerzo en las tareas difíciles', 'I make an effort on hard assignments')] },
    trabajo: { phi: 0.35, a: [tx('Satisfacción con el trabajo', 'Job satisfaction'), tx('Me gusta lo que hago en mi trabajo', 'I like what I do at work'), tx('Mi trabajo tiene sentido para mí', 'My work is meaningful to me'), tx('Recomendaría mi lugar de trabajo', 'I would recommend my workplace'), tx('Si pudiera, cambiaría de trabajo', 'If I could, I would change jobs')],
      b: [tx('Seguridad económica', 'Economic security'), tx('Mi empleo es estable', 'My job is stable'), tx('Mi sueldo alcanza para vivir', 'My pay is enough to live on'), tx('Puedo cubrir un gasto imprevisto', 'I can cover an unexpected expense'), tx('Llego a fin de mes sin deudas', 'I get to the end of the month without debt')] },
    salud: { phi: 0.3, a: [tx('Bienestar emocional', 'Emotional well-being'), tx('Disfruto mis actividades diarias', 'I enjoy my daily activities'), tx('Me siento con energía', 'I feel energetic'), tx('Duermo bien', 'I sleep well'), tx('Me siento triste con frecuencia', 'I often feel sad')],
      b: [tx('Acceso a la salud', 'Access to health care'), tx('Consigo hora médica a tiempo', 'I get medical appointments in time'), tx('Puedo pagar mis remedios', 'I can afford my medicines'), tx('Tengo un centro de salud cerca', 'I have a health center nearby'), tx('Recibo la atención que necesito', 'I receive the care I need')] },
    politica: { phi: 0.35, a: [tx('Confianza en las instituciones', 'Trust in institutions'), tx('Confío en el Congreso', 'I trust Congress'), tx('Confío en los tribunales', 'I trust the courts'), tx('Confío en el gobierno', 'I trust the government'), tx('Las instituciones sirven a unos pocos', 'Institutions serve only a few')],
      b: [tx('Confianza en las personas', 'Trust in people'), tx('Se puede confiar en la mayoría', 'Most people can be trusted'), tx('La gente suele ayudar a los demás', 'People usually help others'), tx('Confío en mis vecinos', 'I trust my neighbors'), tx('La mayoría trata de ser justa', 'Most people try to be fair')] },
    migracion: { phi: 0.4, a: [tx('Pertenencia al país', 'Belonging to the country'), tx('Siento este país como mi hogar', 'This country feels like home'), tx('Me siento parte de mi barrio', 'I feel part of my neighborhood'), tx('Quiero quedarme a vivir aquí', 'I want to stay and live here'), tx('Aquí me siento de paso', 'I feel I am just passing through')],
      b: [tx('Trato recibido', 'Treatment received'), tx('Me atienden con respeto en los servicios', 'Public services treat me with respect'), tx('Tengo las mismas oportunidades de empleo', 'I have the same job opportunities'), tx('Mis vecinos me tratan bien', 'My neighbors treat me well'), tx('Vivo mis costumbres con libertad', 'I can live by my customs freely')] },
    genero: { phi: 0.2, a: [tx('Actitud hacia la igualdad', 'Attitude toward equality'), tx('Las tareas del hogar se reparten por igual', 'Housework should be shared equally'), tx('Mujeres y hombres lideran igual de bien', 'Women and men lead equally well'), tx('Los padres deben cuidar tanto como las madres', 'Fathers should care as much as mothers'), tx('Cuidar a los hijos es tarea de la mujer', "Raising children is a woman's job")],
      b: [tx('Apoyo para cuidar', 'Support for caregiving'), tx('Tengo con quién compartir los cuidados', 'I have someone to share care with'), tx('Mi trabajo me permite cuidar', 'My job allows me to provide care'), tx('Hay servicios de cuidado cerca', 'There are care services nearby'), tx('Tengo tiempo para descansar', 'I have time to rest')] },
    ambiente: { phi: 0.4, a: [tx('Preocupación ambiental', 'Environmental concern'), tx('Me preocupa el cambio climático', 'I am worried about climate change'), tx('El daño ambiental es urgente', 'Environmental damage is urgent'), tx('Afectará a las próximas generaciones', 'It will affect future generations'), tx('Se exagera el problema ambiental', 'The environmental problem is exaggerated')],
      b: [tx('Conducta ambiental', 'Environmental behavior'), tx('Separo la basura para reciclar', 'I sort my waste for recycling'), tx('Ahorro agua en mi casa', 'I save water at home'), tx('Evito los plásticos de un solo uso', 'I avoid single-use plastics'), tx('Prefiero caminar o usar transporte público', 'I prefer walking or public transport')] },
    seguridad: { phi: -0.3, a: [tx('Temor al delito', 'Fear of crime'), tx('Temo que me asalten en la calle', 'I fear being mugged on the street'), tx('Me preocupa que entren a robar a mi casa', 'I worry about my home being burgled'), tx('Evito salir de noche', 'I avoid going out at night'), tx('Camino con tranquilidad por mi barrio', 'I walk calmly in my neighborhood')],
      b: [tx('Confianza en la policía', 'Trust in the police'), tx('Confío en la policía de mi barrio', 'I trust the police in my neighborhood'), tx('La policía llega cuando se la necesita', 'The police come when needed'), tx('La policía trata bien a las personas', 'The police treat people well'), tx('Denunciar un delito sirve', 'Reporting a crime is useful')] },
    redes: { phi: -0.25, a: [tx('Uso excesivo de redes', 'Excessive social media use'), tx('Me cuesta dejar de usar las redes', 'I find it hard to stop using social media'), tx('Pierdo la noción del tiempo en redes', 'I lose track of time on social media'), tx('Reviso las redes apenas despierto', 'I check social media as soon as I wake up'), tx('Puedo pasar un día sin redes', 'I can go a day without social media')],
      b: [tx('Cuidado con la información', 'Care with information'), tx('Reviso la fuente antes de compartir', 'I check the source before sharing'), tx('Comparo la noticia en varios medios', 'I compare the news across outlets'), tx('Desconfío de los titulares llamativos', 'I distrust flashy headlines'), tx('Leo la noticia completa antes de opinar', 'I read the whole story before commenting')] },
    ciudad: { phi: 0.4, a: [tx('Apego al barrio', 'Neighborhood attachment'), tx('Me gusta vivir en mi barrio', 'I like living in my neighborhood'), tx('Echaría de menos mi barrio si me fuera', 'I would miss my neighborhood if I left'), tx('Conozco a mis vecinos', 'I know my neighbors'), tx('Si pudiera, me cambiaría de barrio', 'If I could, I would move elsewhere')],
      b: [tx('Calidad del entorno', 'Quality of surroundings'), tx('Las calles están limpias', 'The streets are clean'), tx('Hay áreas verdes cerca', 'There are green areas nearby'), tx('El transporte público funciona bien', 'Public transport works well'), tx('Tengo comercio y servicios cerca', 'I have shops and services nearby')] },
  };
  const LOAD = [0.82, 0.76, 0.68, 0.66, 0.8, 0.73, 0.66, 0.6];
  // Umbrales: cada pregunta reparte distinto sus cinco respuestas
  const CUTS = [[-1.5, -0.8, 0, 1], [-1.3, -0.5, 0.2, 1.2], [-1.7, -0.9, -0.2, 0.9], [-1.2, -0.4, 0.4, 1.4], [-1.6, -0.9, -0.1, 0.9], [-1.1, -0.3, 0.4, 1.3], [-1, -0.2, 0.5, 1.4], [-1.4, -0.6, 0.1, 1.1]];
  const N = 500, cache = {};

  /** Datos del área: items (texto, dim, rev), raw (como se respondió) y X (con la inversa ya recodificada), por columnas. */
  function data(T) {
    if (cache[T.id]) return cache[T.id];
    const b = B[T.id] || B.educacion, r = Stats.rng(Stats.hashStr(T.id + 'escala')), X = LOAD.map(() => []);
    for (let i = 0; i < N; i++) {
      const fa = r.normal(), fb = b.phi * fa + Math.sqrt(1 - b.phi ** 2) * r.normal();
      LOAD.forEach((l, j) => { const z = l * (j < 4 ? fa : fb) + Math.sqrt(1 - l * l) * r.normal(); X[j].push(1 + CUTS[j].filter((c) => z > c).length); });
    }
    const items = [...b.a.slice(1).map((t, j) => ({ t, dim: 0, rev: j === 3 })), ...b.b.slice(1).map((t) => ({ t, dim: 1, rev: false }))];
    const raw = X.map((c, j) => (items[j].rev ? c.map((v) => 6 - v) : c));
    return (cache[T.id] = { items, X, raw, dims: [b.a[0], b.b[0]], phi: b.phi, n: N });
  }

  // ---------- Cálculos ----------
  const corrM = (cols) => cols.map((a, i) => cols.map((b, j) => (i === j ? 1 : Stats.corr(a, b))));
  const rowSum = (cols) => cols[0].map((_, i) => Stats.sum(cols.map((c) => c[i])));
  function alpha(cols) { const k = cols.length; return k < 2 ? NaN : k / (k - 1) * (1 - Stats.sum(cols.map(Stats.variance)) / Stats.variance(rowSum(cols))); }
  const meanR = (R) => { let s = 0, n = 0; R.forEach((r, i) => r.forEach((v, j) => { if (j > i) { s += v; n++; } })); return s / n; };
  const mul = (A, C) => A.map((r) => C[0].map((_, j) => r.reduce((s, v, k) => s + v * C[k][j], 0)));
  const tr = (A) => A[0].map((_, j) => A.map((r) => r[j]));
  function inv(M) {
    const n = M.length, A = M.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
      [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c]; A[c] = A[c].map((v) => v / d);
      for (let i = 0; i < n; i++) if (i !== c) { const f = A[i][c]; A[i] = A[i].map((v, j) => v - f * A[c][j]); }
    }
    return A.map((r) => r.slice(n));
  }
  /** Autovalores y autovectores (columnas) de una matriz simétrica, por Jacobi, de mayor a menor. */
  function eigen(M) {
    const n = M.length, A = M.map((r) => [...r]), V = M.map((_, i) => M.map((__, j) => (i === j ? 1 : 0)));
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] ** 2;
      if (off < 1e-18) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-14) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = (th < 0 ? -1 : 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - s * b; A[k][q] = s * a + c * b; }
        for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - s * b; A[q][k] = s * a + c * b; }
        for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - s * b; V[k][q] = s * a + c * b; }
      }
    }
    const o = A.map((_, i) => i).sort((a, b) => A[b][b] - A[a][a]);
    return { values: o.map((i) => A[i][i]), vectors: V.map((r) => o.map((i) => r[i])) };
  }
  const flip = (L) => { const s = L[0].map((_, j) => (Stats.sum(L.map((r) => r[j])) < 0 ? -1 : 1)); return L.map((r) => r.map((v, j) => v * s[j])); };
  /** Cargas de componentes principales. */
  function pca(R, m) { const e = eigen(R); return flip(R.map((_, i) => Array.from({ length: m }, (__, j) => e.vectors[i][j] * Math.sqrt(e.values[j])))); }
  /** Análisis factorial por ejes principales iterados. */
  function paf(R, m) {
    const I = inv(R); let h2 = R.map((_, i) => 1 - 1 / I[i][i]), L;
    for (let it = 0; it < 500; it++) {
      const e = eigen(R.map((r, i) => r.map((v, j) => (i === j ? h2[i] : v))));
      L = R.map((_, i) => Array.from({ length: m }, (__, j) => e.vectors[i][j] * Math.sqrt(Math.max(0, e.values[j]))));
      const nw = L.map((r) => Math.min(0.995, Stats.sum(r.map((v) => v * v)))), d = Math.max(...nw.map((v, i) => Math.abs(v - h2[i])));
      h2 = nw; if (d < 1e-6) break;
    }
    return flip(L);
  }
  /** Varimax con normalización de Kaiser. */
  function varimax(L0) {
    const p = L0.length, m = L0[0].length; if (m < 2) return L0;
    const h = L0.map((r) => Math.sqrt(Stats.sum(r.map((v) => v * v))) || 1), L = L0.map((r, i) => r.map((v) => v / h[i]));
    for (let it = 0; it < 200; it++) {
      let mx = 0;
      for (let a = 0; a < m; a++) for (let b = a + 1; b < m; b++) {
        let u = 0, v = 0, uu = 0, uv = 0;
        L.forEach((r) => { const x = r[a] ** 2 - r[b] ** 2, y = 2 * r[a] * r[b]; u += x; v += y; uu += x * x - y * y; uv += 2 * x * y; });
        const ang = Math.atan2(uv - 2 * u * v / p, uu - (u * u - v * v) / p) / 4; mx = Math.max(mx, Math.abs(ang));
        const c = Math.cos(ang), s = Math.sin(ang);
        L.forEach((r) => { const x = r[a], y = r[b]; r[a] = c * x + s * y; r[b] = -s * x + c * y; });
      }
      if (mx < 1e-7) break;
    }
    return flip(L.map((r, i) => r.map((v) => v * h[i])));
  }
  /** Promax (potencia 4) desde varimax: cargas (patrón) y correlación entre factores. */
  function promax(L0) {
    const V = varimax(L0), m = V[0].length; if (m < 2) return { L: V, phi: [[1]] };
    const Q = V.map((r) => r.map((v) => Math.sign(v) * Math.abs(v) ** 4)), U = mul(inv(mul(tr(V), V)), mul(tr(V), Q)), d = inv(mul(tr(U), U)).map((r, i) => Math.sqrt(r[i]));
    const W = U.map((r) => r.map((v, j) => v * d[j]));
    return { L: mul(V, W), phi: inv(mul(tr(W), W)) };
  }
  function omega(R) { const l = paf(R, 1).map((r) => r[0]), s = Stats.sum(l) ** 2; return { w: s / (s + Stats.sum(l.map((v) => 1 - v * v))), l }; }
  function kmo(R) { const I = inv(R); let a = 0, b = 0; R.forEach((r, i) => r.forEach((v, j) => { if (i !== j) { a += v * v; b += I[i][j] ** 2 / (I[i][i] * I[j][j]); } })); return a / (a + b); }
  let par = null;
  /** Análisis paralelo: autovalores medios de datos al azar, con el mismo n y número de preguntas. */
  function parallel(n = N, p = 8, reps = 40) {
    if (par) return par;
    const r = Stats.rng(20), acc = Array(p).fill(0);
    for (let k = 0; k < reps; k++) eigen(corrM(Array.from({ length: p }, () => Array.from({ length: n }, () => r.normal())))).values.forEach((v, j) => { acc[j] += v / reps; });
    return (par = acc);
  }

  window.Escalas = { B, data, corrM, rowSum, alpha, meanR, inv, eigen, pca, paf, varimax, promax, omega, kmo, parallel };
})();
