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
    { n: 1, name: tx('Fundamentos', 'Foundations'), short: tx('Fundamentos', 'Foundations'), desc: tx('Las ideas sobre las que se apoya todo lo demás: cómo se distribuyen los datos, qué es una muestra y qué es una probabilidad.', 'The ideas everything else rests on: how data are distributed, what a sample is and what a probability is.') },
    { n: 2, name: tx('Inferencia y pruebas básicas', 'Inference and basic tests'), short: tx('Inferencia', 'Inference'), desc: tx('Cómo decidir si una diferencia o una relación observada en la muestra existe también en la población.', 'How to decide whether a difference or relationship observed in the sample also exists in the population.') },
    { n: 3, name: tx('Regresión lineal', 'Linear regression'), short: tx('Regresión', 'Regression'), desc: tx('Modelos para explicar una variable numérica a partir de una o varias variables, controlando por otras.', 'Models that explain a numeric variable from one or more variables while controlling for others.') },
    { n: 4, name: tx('Datos categóricos', 'Categorical data'), short: tx('Categóricos', 'Categorical'), desc: tx('Modelos para resultados sí/no o con categorías: odds, regresión logística y extensiones.', 'Models for yes/no or categorical outcomes: odds, logistic regression and extensions.') },
    { n: 5, name: tx('Modelos multinivel', 'Multilevel models'), short: tx('Multinivel', 'Multilevel'), desc: tx('Datos agrupados (personas en escuelas, barrios, países): separar la variación individual de la variación entre grupos.', 'Grouped data (people in schools, neighborhoods, countries): separating individual variation from variation between groups.') },
    { n: 6, name: tx('Medición', 'Measurement'), short: tx('Medición', 'Measurement'), desc: tx('Nivel optativo. Cómo resumir varias preguntas de un cuestionario en una medida confiable y descubrir cuántas cosas distintas miden.', 'Optional level. How to summarize several survey questions in a reliable measure and discover how many different things they measure.') },
  ];

  const NODES = [
    // Nivel 1
    { id: 'datos', level: 1, title: tx('Datos y variables', 'Data and variables'), req: [], status: 'ready', summary: tx('La base de datos, los niveles de medición, tablas de frecuencia y qué gráfico usar.', 'The dataset, levels of measurement, frequency tables and which chart to use.') },
    { id: 'distribuciones', level: 1, title: tx('Describir una variable', 'Describing a variable'), req: ['datos'], status: 'ready', summary: tx('Histograma, centro, dispersión, percentiles, boxplot, asimetría y valores atípicos.', 'Histogram, center, spread, percentiles, boxplot, skewness and outliers.') },
    { id: 'normal', level: 1, title: tx('La curva normal y el puntaje z', 'The normal curve and the z-score'), req: ['distribuciones'], status: 'ready', summary: tx('La regla 68–95–99,7, el puntaje z y cómo pasar de z a percentil.', 'The 68–95–99.7 rule, the z-score and how to go from z to percentile.') },
    { id: 'muestreo', level: 1, title: tx('Población y muestra', 'Population and sample'), req: ['normal'], status: 'ready', summary: tx('Parámetros y estadísticos, error estándar, tipos de muestra y sesgos.', 'Parameters and statistics, standard error, types of sample and bias.') },
    { id: 'proporciones', level: 1, title: tx('Probabilidades y proporciones', 'Probabilities and proportions'), req: ['muestreo'], status: 'ready', summary: tx('Qué es una probabilidad, reglas básicas, tablas de contingencia e independencia.', 'What a probability is, basic rules, contingency tables and independence.') },
    { id: 'intervalos', level: 1, title: tx('Intervalos de confianza', 'Confidence intervals'), req: ['muestreo', 'proporciones'], status: 'ready', summary: tx('Margen de error, qué significa el 95% y cuántos casos se necesitan.', 'Margin of error, what the 95% means and how many cases are needed.') },
    // Nivel 2
    { id: 'logica', level: 2, title: tx('Lógica de las pruebas de hipótesis', 'The logic of hypothesis testing'), req: ['intervalos'], status: 'ready', summary: tx('H₀ y H₁, valor p, nivel de significancia, errores tipo I y II, potencia.', 'H₀ and H₁, p-value, significance level, type I and II errors, power.') },
    { id: 'ttest', level: 2, title: tx('t de Student', "Student's t-test"), req: ['logica'], status: 'ready', summary: tx('Comparar las medias de dos grupos.', 'Comparing the means of two groups.') },
    { id: 'chi', level: 2, title: tx('Chi cuadrado (χ²)', 'Chi-square (χ²)'), req: ['logica', 'proporciones'], status: 'ready', summary: tx('Asociación entre dos variables categóricas.', 'Association between two categorical variables.') },
    { id: 'correlacion', level: 2, title: tx('Correlación', 'Correlation'), req: ['logica'], status: 'ready', summary: tx('Fuerza y dirección de la relación lineal entre dos variables numéricas.', 'Strength and direction of the linear relationship between two numeric variables.') },
    { id: 'anova', level: 2, title: 'ANOVA', req: ['ttest'], status: 'ready', summary: tx('Comparar medias de tres o más grupos.', 'Comparing the means of three or more groups.') },
    { id: 'noparam', level: 2, title: tx('Pruebas no paramétricas', 'Nonparametric tests'), req: ['ttest', 'anova'], status: 'ready', summary: tx('Comparar grupos usando el orden de los datos: Mann-Whitney, Wilcoxon, Kruskal-Wallis y Friedman.', 'Comparing groups using the order of the data: Mann-Whitney, Wilcoxon, Kruskal-Wallis and Friedman.') },
    { id: 'efecto', level: 2, title: tx('Tamaño del efecto y potencia', 'Effect size and power'), req: ['ttest', 'chi', 'correlacion'], status: 'ready', summary: tx('Qué diferencias importan y cuántos casos se necesitan para detectarlas.', 'Which differences matter and how many cases are needed to detect them.') },
    // Nivel 3
    { id: 'regsimple', level: 3, title: tx('Regresión lineal simple', 'Simple linear regression'), req: ['correlacion'], status: 'ready', summary: tx('La recta de mínimos cuadrados: pendiente, intercepto y residuos.', 'The least squares line: slope, intercept and residuals.') },
    { id: 'regresion', level: 3, title: tx('Regresión lineal múltiple', 'Multiple linear regression'), req: ['regsimple', 'ttest'], status: 'ready', summary: tx('Varios predictores, variables dicotómicas y la idea de "controlar".', 'Several predictors, dummy variables and the idea of "controlling".') },
    { id: 'formas', level: 3, title: tx('Categorías, curvas y logaritmos', 'Categories, curves and logarithms'), req: ['regresion', 'anova'], status: 'ready', summary: tx('Predictores de varias categorías, relaciones que se curvan y cambios en porcentajes.', 'Predictors with several categories, relationships that curve and changes in percentages.') },
    { id: 'supuestos', level: 3, title: tx('Supuestos y diagnóstico', 'Assumptions and diagnostics'), req: ['regresion'], status: 'ready', summary: tx('Linealidad, homocedasticidad, normalidad de residuos, multicolinealidad.', 'Linearity, homoscedasticity, normality of residuals, multicollinearity.') },
    { id: 'interacciones', level: 3, title: tx('Interacciones', 'Interactions'), req: ['regresion'], status: 'ready', summary: tx('Cuando el efecto de una variable depende de otra.', 'When the effect of one variable depends on another.') },
    { id: 'modelos', level: 3, title: tx('Construir y comparar modelos', 'Building and comparing models'), req: ['regresion', 'formas'], status: 'ready', summary: tx('Qué variables incluir, cómo comparar modelos y cómo evitar el sobreajuste.', 'Which variables to include, how to compare models and how to avoid overfitting.') },
    { id: 'causalidad', level: 3, title: tx('Causalidad y variables de control', 'Causality and control variables'), req: ['regresion'], status: 'ready', summary: tx('Qué significa causar, qué controlar y qué permite afirmar cada tipo de estudio.', 'What causing means, what to control for and what each type of study allows you to claim.') },
    // Nivel 4
    { id: 'logit', level: 4, title: tx('Regresión logística', 'Logistic regression'), req: ['regresion', 'proporciones'], status: 'ready', summary: tx('Resultados sí/no: probabilidad, odds, log-odds y razones de odds.', 'Yes/no outcomes: probability, odds, log-odds and odds ratios.') },
    { id: 'efectosmarg', level: 4, title: tx('Probabilidades predichas y efectos marginales', 'Predicted probabilities and marginal effects'), req: ['logit'], status: 'ready', summary: tx('Traducir coeficientes logit a cambios en probabilidad.', 'Translating logit coefficients into changes in probability.') },
    { id: 'multinomial', level: 4, title: tx('Logit multinomial y ordinal', 'Multinomial and ordinal logit'), req: ['logit'], status: 'ready', summary: tx('Resultados con más de dos categorías, con o sin orden.', 'Outcomes with more than two categories, ordered or unordered.') },
    { id: 'conteo', level: 4, title: tx('Modelos de conteo', 'Count models'), req: ['logit'], status: 'ready', summary: tx('Optativo. Cuántas veces ocurre algo: Poisson, razón de tasas, sobredispersión y binomial negativa.', 'Optional. How many times something happens: Poisson, rate ratios, overdispersion and negative binomial.') },
    // Nivel 5
    { id: 'multinivel', level: 5, title: tx('Introducción a modelos multinivel', 'Introduction to multilevel models'), req: ['regresion'], status: 'ready', summary: tx('Datos agrupados, intercepto aleatorio, correlación intraclase y "pooling parcial".', 'Grouped data, random intercept, intraclass correlation and "partial pooling".') },
    { id: 'pendientes', level: 5, title: tx('Pendientes aleatorias', 'Random slopes'), req: ['multinivel', 'interacciones'], status: 'ready', summary: tx('Cuando el efecto de un predictor varía entre grupos.', 'When the effect of a predictor varies across groups.') },
    { id: 'logitmulti', level: 5, title: tx('Logit multinivel', 'Multilevel logit'), req: ['multinivel', 'logit'], status: 'ready', summary: tx('Resultados sí/no con datos agrupados.', 'Yes/no outcomes with grouped data.') },
    // Nivel 6
    { id: 'indices', level: 6, title: tx('Índices y confiabilidad', 'Indices and reliability'), req: ['correlacion'], status: 'ready', summary: tx('Invertir y promediar preguntas, alfa de Cronbach, omega y validez.', "Reversing and averaging questions, Cronbach's alpha, omega and validity.") },
    { id: 'factorial', level: 6, title: tx('Análisis factorial', 'Factor analysis'), req: ['indices'], status: 'ready', summary: tx('Cuántas dimensiones mide un cuestionario, cargas, rotación y análisis confirmatorio.', 'How many dimensions a questionnaire measures, loadings, rotation and confirmatory analysis.') },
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
  const BASAL_LABEL = ['', tx('Incremental', 'Incremental'), tx('Intermedio', 'Intermediate'), tx('Importante', 'Important'), tx('Muy basal', 'Very foundational'), tx('Fundamental', 'Fundamental')];

  // código "nivel.posición" para los módulos
  LEVELS.forEach((L) => NODES.filter((n) => n.level === L.n).forEach((n, i) => { n.code = `${L.n}.${i + 1}`; }));

  // Rutas de estudio: selecciones de módulos por propósito. El orden es el de estudio, no el del programa.
  const ROUTES = [
    { id: 'cero', title: tx('Parto de cero', 'Starting from scratch'),
      desc: tx('Desde qué es una variable hasta entender una prueba de hipótesis.', 'From what a variable is to understanding a hypothesis test.'),
      mods: ['datos', 'distribuciones', 'normal', 'muestreo', 'proporciones', 'intervalos', 'logica'],
      note: [tx('No supone conocimientos previos.', 'No prior knowledge is assumed.')],
      after: [tx('Ya tienes la base. El paso natural es ', 'You have the foundations. The natural next step is '), 'ttest', tx(', la primera prueba para comparar grupos.', ', the first test for comparing groups.')] },
    { id: 'prueba', title: tx('Tengo una prueba pronto', 'I have an exam soon'),
      desc: tx('Repaso de lo que más se evalúa en un primer curso de estadística.', 'A review of what is most often assessed in a first statistics course.'),
      mods: ['distribuciones', 'intervalos', 'logica', 'ttest', 'chi', 'correlacion', 'regsimple'],
      note: [tx('Supone que ya viste en clases qué es una muestra y qué es una probabilidad. Si necesitas repasarlo: ', 'It assumes that samples and probability were already covered in class. If you need a review: '), 'muestreo', tx(' y ', ' and '), 'proporciones', tx('. Ten a mano el ', '. Keep the '), '#formulario', tx(', que se puede imprimir.', ' at hand; it can be printed.')],
      after: [tx('Repaso completo. Si tu curso incluye comparar más de dos grupos, agrega ', 'Review complete. If your course covers comparing more than two groups, add '), 'anova', '.'] },
    { id: 'tesis', title: tx('Voy a analizar mi tesis', 'I am analyzing my thesis data'),
      desc: tx('De la pregunta de investigación a un modelo de regresión bien justificado.', 'From the research question to a well-justified regression model.'),
      mods: ['datos', 'logica', 'efecto', 'regsimple', 'regresion', 'supuestos', 'causalidad', 'modelos'],
      note: [tx('Supone que ya tomaste un primer curso de estadística. Si aún no sabes qué técnica corresponde a tus datos, la guía ', 'It assumes you have taken a first statistics course. If you do not yet know which technique suits your data, the guide '), '#guia', tx(' te ayuda a elegirla. Si lo que quieres explicar es de sí o no, agrega al final ', ' helps you choose. If what you want to explain is a yes/no outcome, add at the end '), 'logit', tx('. Si mides un concepto con varias preguntas, revisa primero ', '. If you measure a concept with several questions, first see '), 'indices', '.'],
      after: [tx('Ruta completa. Si tu resultado es de sí o no, sigue con ', 'Route complete. If your outcome is yes/no, continue with '), 'logit', tx('; si tus casos están agrupados en escuelas, comunas o países, con ', '; if your cases are grouped in schools, municipalities or countries, with '), 'multinivel', '.'] },
  ];

  window.Curriculum = { ROUTES, LEVELS, NODES, byId, dependents, ancestors, basal, BASAL_LABEL,
    ordered: () => NODES.filter((n) => n.status === 'ready') };
})();
