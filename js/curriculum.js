/* =========================================================
   Currículo: niveles, módulos, prerrequisitos y "basalidad".

   - level: sección/nivel de profundidad (1 = más basal).
   - req:   módulos que conviene dominar antes.
   - status: 'ready' (disponible) | 'soon' (planificado).
   La basalidad de un módulo = cuántos módulos dependen de él
   (directa o indirectamente). Se calcula, no se escribe a mano.
   ========================================================= */
(function () {
  'use strict';

  const LEVELS = [
    { n: 1, name: 'Fundamentos', short: 'Fundamentos', desc: 'Las ideas sobre las que se apoya todo lo demás: cómo se distribuyen los datos, qué es una muestra y qué es una probabilidad.' },
    { n: 2, name: 'Inferencia y pruebas básicas', short: 'Inferencia', desc: 'Cómo decidir si una diferencia o una relación observada en la muestra existe también en la población.' },
    { n: 3, name: 'Regresión lineal', short: 'Regresión', desc: 'Modelos para explicar una variable numérica a partir de una o varias variables, controlando por otras.' },
    { n: 4, name: 'Datos categóricos', short: 'Categóricos', desc: 'Modelos para resultados sí/no o con categorías: odds, regresión logística y extensiones.' },
    { n: 5, name: 'Modelos multinivel', short: 'Multinivel', desc: 'Datos agrupados (personas en escuelas, barrios, países): separar la variación individual de la variación entre grupos.' },
  ];

  const NODES = [
    // Nivel 1
    { id: 'distribuciones', level: 1, title: 'Distribuciones', req: [], status: 'ready', summary: 'Histogramas, media, desviación estándar, la curva normal y el puntaje z.' },
    { id: 'muestreo', level: 1, title: 'Población y muestra', req: ['distribuciones'], status: 'ready', summary: 'Parámetros vs. estadísticos, distribución muestral, error estándar.' },
    { id: 'proporciones', level: 1, title: 'Probabilidades y proporciones', req: ['muestreo'], status: 'ready', summary: 'Probabilidad conjunta, marginal y condicional; intervalo para una proporción.' },
    // Nivel 2
    { id: 'logica', level: 2, title: 'Lógica de las pruebas de hipótesis', req: ['muestreo'], status: 'ready', summary: 'H₀ y H₁, valor p, nivel de significancia, errores tipo I y II, potencia.' },
    { id: 'ttest', level: 2, title: 't de Student', req: ['logica'], status: 'ready', summary: 'Comparar las medias de dos grupos.' },
    { id: 'chi', level: 2, title: 'Chi cuadrado (χ²)', req: ['logica', 'proporciones'], status: 'ready', summary: 'Asociación entre dos variables categóricas.' },
    { id: 'correlacion', level: 2, title: 'Correlación', req: ['logica'], status: 'ready', summary: 'Fuerza y dirección de la relación lineal entre dos variables numéricas.' },
    { id: 'anova', level: 2, title: 'ANOVA', req: ['ttest'], status: 'ready', summary: 'Comparar medias de tres o más grupos.' },
    // Nivel 3
    { id: 'regsimple', level: 3, title: 'Regresión lineal simple', req: ['correlacion'], status: 'ready', summary: 'La recta de mínimos cuadrados: pendiente, intercepto y residuos.' },
    { id: 'regresion', level: 3, title: 'Regresión lineal múltiple', req: ['regsimple', 'ttest'], status: 'ready', summary: 'Varios predictores, variables dicotómicas y la idea de "controlar".' },
    { id: 'supuestos', level: 3, title: 'Supuestos y diagnóstico', req: ['regresion'], status: 'ready', summary: 'Linealidad, homocedasticidad, normalidad de residuos, multicolinealidad.' },
    { id: 'interacciones', level: 3, title: 'Interacciones', req: ['regresion'], status: 'ready', summary: 'Cuando el efecto de una variable depende de otra.' },
    // Nivel 4
    { id: 'logit', level: 4, title: 'Regresión logística', req: ['regresion', 'proporciones'], status: 'ready', summary: 'Resultados sí/no: probabilidad, odds, log-odds y razones de odds.' },
    { id: 'efectosmarg', level: 4, title: 'Probabilidades predichas y efectos marginales', req: ['logit'], status: 'ready', summary: 'Traducir coeficientes logit a cambios en probabilidad.' },
    { id: 'multinomial', level: 4, title: 'Logit multinomial y ordinal', req: ['logit'], status: 'ready', summary: 'Resultados con más de dos categorías, con o sin orden.' },
    // Nivel 5
    { id: 'multinivel', level: 5, title: 'Introducción a modelos multinivel', req: ['regresion'], status: 'ready', summary: 'Datos agrupados, intercepto aleatorio, correlación intraclase y "pooling parcial".' },
    { id: 'pendientes', level: 5, title: 'Pendientes aleatorias', req: ['multinivel', 'interacciones'], status: 'ready', summary: 'Cuando el efecto de un predictor varía entre grupos.' },
    { id: 'logitmulti', level: 5, title: 'Logit multinivel', req: ['multinivel', 'logit'], status: 'ready', summary: 'Resultados sí/no con datos agrupados.' },
  ];

  const byId = (id) => NODES.find((n) => n.id === id);

  // descendientes transitivos (quiénes dependen de este módulo)
  function dependents(id) {
    const out = new Set(), stack = [id];
    while (stack.length) {
      const cur = stack.pop();
      NODES.forEach((n) => { if (n.req.includes(cur) && !out.has(n.id)) { out.add(n.id); stack.push(n.id); } });
    }
    return [...out];
  }
  function ancestors(id) {
    const out = new Set(), stack = [id];
    while (stack.length) { const cur = byId(stack.pop()); (cur?.req || []).forEach((r) => { if (!out.has(r)) { out.add(r); stack.push(r); } }); }
    return [...out];
  }
  const maxDep = Math.max(...NODES.map((n) => dependents(n.id).length));
  /** Basalidad de 1 (incremental) a 5 (muy basal). */
  function basal(id) {
    const d = dependents(id).length;
    return d === 0 ? 1 : Math.min(5, 1 + Math.ceil(4 * d / maxDep));
  }
  const BASAL_LABEL = ['', 'Incremental', 'Intermedio', 'Importante', 'Muy basal', 'Fundamental'];

  // código "nivel.posición" para los módulos
  LEVELS.forEach((L) => NODES.filter((n) => n.level === L.n).forEach((n, i) => { n.code = `${L.n}.${i + 1}`; }));

  window.Curriculum = { LEVELS, NODES, byId, dependents, ancestors, basal, BASAL_LABEL,
    ordered: () => NODES.filter((n) => n.status === 'ready') };
})();
