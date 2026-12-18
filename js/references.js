/* =========================================================
   Fundamentos bibliográficos y estándares de calidad.
   - REFS: obras de referencia (manuales, handbooks, estándares).
   - BY_MODULE: qué leer en cada módulo y por qué.
   - CHECKLISTS: lista de verificación de calidad del reporte,
     basada en APA JARS–Quant (2018) y las declaraciones de la ASA.
   Las indicaciones de lectura son temáticas (no números de
   capítulo), porque las ediciones cambian la numeración.
   ========================================================= */
(function () {
  'use strict';

  const REFS = {
    'agresti-ssm': { area: 'general', authors: 'Agresti, A.', year: '2018', title: 'Statistical Methods for the Social Sciences (5.ª ed.)', pub: 'Pearson', url: 'https://www.pearson.com/en-us/subject-catalog/p/statistical-methods-for-the-social-sciences/P200000006062/9780134512792', access: 'pago',
      about: 'Manual clásico para ciencias sociales: no supone conocimientos previos y cubre desde la estadística descriptiva hasta la regresión múltiple, la logística y una introducción a modelos multinivel, con salidas de R y Stata.' },
    'oxford-qm': { area: 'general', authors: 'Little, T. D. (ed.)', year: '2013', title: 'The Oxford Handbook of Quantitative Methods (2 vols.)', pub: 'Oxford University Press', url: 'https://doi.org/10.1093/oxfordhb/9780199934898.001.0001', access: 'pago',
      about: 'Handbook de buenas prácticas en métodos cuantitativos para ciencias sociales y del comportamiento. El volumen 2 trata modelos lineales generalizados, datos categóricos, moderación, datos faltantes y metaanálisis.' },
    'openintro': { area: 'general', authors: 'Diez, D., Çetinkaya-Rundel, M. y Barr, C.', year: '2019', title: 'OpenIntro Statistics (4.ª ed.)', pub: 'OpenIntro', url: 'https://openintro.org/book/os/', access: 'gratuito',
      about: 'Manual introductorio de acceso libre. Muy claro para los fundamentos: probabilidad, distribuciones, inferencia y regresión básica.' },
    'ros': { area: 'regresion', authors: 'Gelman, A., Hill, J. y Vehtari, A.', year: '2020', title: 'Regression and Other Stories', pub: 'Cambridge University Press', url: 'https://avehtari.github.io/ROS-Examples', access: 'gratuito (PDF personal)',
      about: 'Regresión aplicada con ejemplos de ciencias sociales, énfasis en la incertidumbre, la simulación y la interpretación. El PDF es gratuito para uso personal.' },
    'fox': { area: 'regresion', authors: 'Fox, J.', year: '2016', title: 'Applied Regression Analysis and Generalized Linear Models (3.ª ed.)', pub: 'SAGE', url: 'https://www.sagepub.com/en-us/nam/applied-regression-analysis-and-generalized-linear-models/book237254', access: 'pago',
      about: 'Referencia completa sobre modelos lineales, ANOVA, diagnóstico de regresión, modelos lineales generalizados y modelos mixtos.' },
    'sage-reg': { area: 'regresion', authors: 'Best, H. y Wolf, C. (eds.)', year: '2014', title: 'The SAGE Handbook of Regression Analysis and Causal Inference', pub: 'SAGE', url: 'https://in.sagepub.com/en-in/sas/the-sage-handbook-of-regression-analysis-and-causal-inference/book238839', access: 'pago',
      about: 'Handbook con capítulos sobre regresión lineal, logística, modelos para datos de corte transversal e inferencia causal, ilustrados con la Encuesta Social Europea y el panel socioeconómico alemán.' },
    'agresti-cda': { area: 'categoricos', authors: 'Agresti, A.', year: '2013', title: 'Categorical Data Analysis (3.ª ed.)', pub: 'Wiley', url: 'https://users.stat.ufl.edu/~aa/cda/cda.html', access: 'pago',
      about: 'La referencia técnica estándar sobre tablas de contingencia, regresión logística y modelos para respuestas nominales y ordinales. El link lleva al sitio de apoyo del autor.' },
    'long-freese': { area: 'categoricos', authors: 'Long, J. S. y Freese, J.', year: '2014', title: 'Regression Models for Categorical Dependent Variables Using Stata (3.ª ed.)', pub: 'Stata Press', url: 'https://www.stata.com/bookstore/long3_review.html', access: 'pago',
      about: 'La guía práctica para estimar e interpretar modelos logit, ordinales y multinomiales, con énfasis en probabilidades predichas y efectos marginales (margins).' },
    'mize': { area: 'categoricos', authors: 'Mize, T. D.', year: '2019', title: 'Best Practices for Estimating, Interpreting, and Presenting Nonlinear Interaction Effects', pub: 'Sociological Science, 6, 81–117', url: 'https://doi.org/10.15195/v6.a4', access: 'acceso abierto',
      about: 'Artículo que sintetiza cómo interpretar y presentar interacciones en modelos no lineales. Muestra que la mayoría de los artículos publicados las interpreta mal mirando sólo el coeficiente del producto.' },
    'snijders': { area: 'multinivel', authors: 'Snijders, T. A. B. y Bosker, R. J.', year: '2012', title: 'Multilevel Analysis: An Introduction to Basic and Advanced Multilevel Modeling (2.ª ed.)', pub: 'SAGE', url: 'https://www.stats.ox.ac.uk/~snijders/mlbook.htm', access: 'pago',
      about: 'Texto de referencia en sociología sobre modelos multinivel: intercepto y pendientes aleatorias, ICC, modelos para variables discretas y datos longitudinales. El link lleva a la página de los autores.' },
    'hox': { area: 'multinivel', authors: 'Hox, J. J., Moerbeek, M. y van de Schoot, R.', year: '2018', title: 'Multilevel Analysis: Techniques and Applications (3.ª ed.)', pub: 'Routledge', url: 'https://www.routledge.com/Multilevel-Analysis-Techniques-and-Applications-Third-Edition/Hox-Moerbeek-van-de-Schoot/p/book/9781138121362', access: 'pago',
      about: 'Manual aplicado de modelos multinivel con capítulos sobre resultados dicotómicos, modelos longitudinales y estimación bayesiana.' },
    'mixtape': { area: 'causal', authors: 'Cunningham, S.', year: '2021', title: 'Causal Inference: The Mixtape', pub: 'Yale University Press', url: 'https://mixtape.scunning.com/', access: 'gratuito online',
      about: 'Introducción a la inferencia causal para ciencias sociales (grafos causales, emparejamiento, diferencias en diferencias, variables instrumentales), con código en R, Stata y Python.' },
    'effect': { area: 'causal', authors: 'Huntington-Klein, N.', year: '2021', title: 'The Effect: An Introduction to Research Design and Causality', pub: 'CRC Press / Routledge', url: 'https://theeffectbook.net/', access: 'gratuito online',
      about: 'Diseño de investigación e inferencia causal con datos observacionales, escrito para lectores sin formación matemática avanzada.' },
    'jars': { area: 'calidad', authors: 'American Psychological Association', year: '2018', title: 'Journal Article Reporting Standards for Quantitative Research (JARS–Quant)', pub: 'APA Style', url: 'https://apastyle.apa.org/jars/quantitative', access: 'gratuito',
      about: 'Estándares oficiales sobre qué información debe reportar un estudio cuantitativo según su diseño. Es la base de los checklists de calidad de este sitio.' },
    'asa2016': { area: 'calidad', authors: 'Wasserstein, R. L. y Lazar, N. A.', year: '2016', title: "The ASA's Statement on p-Values: Context, Process, and Purpose", pub: 'The American Statistician, 70(2), 129–133', url: 'https://doi.org/10.1080/00031305.2016.1154108', access: 'acceso abierto',
      about: 'Declaración oficial de la Asociación Estadística Estadounidense (ASA): qué significa un valor p, qué no significa y por qué no basar conclusiones sólo en él.' },
    'asa2019': { area: 'calidad', authors: 'Wasserstein, R. L., Schirm, A. L. y Lazar, N. A.', year: '2019', title: 'Moving to a World Beyond "p < 0.05"', pub: 'The American Statistician, 73(sup1), 1–19', url: 'https://doi.org/10.1080/00031305.2019.1583913', access: 'acceso abierto',
      about: 'Editorial de un número especial que propone dejar de usar la etiqueta "estadísticamente significativo" y reportar valores p exactos, estimaciones e incertidumbre.' },
  };

  const AREAS = [
    ['general', 'Manuales generales'], ['regresion', 'Regresión'], ['categoricos', 'Datos categóricos'],
    ['multinivel', 'Modelos multinivel'], ['causal', 'Inferencia causal'], ['calidad', 'Estándares de calidad y reporte'],
  ];

  // Qué leer en cada módulo (temas, no números de capítulo)
  const BY_MODULE = {
    distribuciones: [['agresti-ssm', 'Los capítulos sobre estadística descriptiva y distribuciones de probabilidad.'], ['openintro', 'La introducción a los datos y la sección sobre la distribución normal.']],
    muestreo: [['agresti-ssm', 'Los capítulos sobre muestreo, distribuciones muestrales y estimación por intervalos.'], ['openintro', 'Los fundamentos de la inferencia: variabilidad muestral e intervalos de confianza.'], ['ros', 'La primera parte, sobre incertidumbre y simulación.']],
    proporciones: [['agresti-ssm', 'La probabilidad y la estimación de proporciones.'], ['openintro', 'Probabilidad condicional e inferencia para datos categóricos.']],
    logica: [['agresti-ssm', 'El capítulo sobre pruebas de significancia (errores tipo I y II, potencia).'], ['asa2016', 'Los seis principios sobre qué es y qué no es un valor p.'], ['asa2019', 'Las recomendaciones para ir "más allá de p < 0,05".']],
    ttest: [['agresti-ssm', 'La comparación de dos grupos (medias y proporciones).'], ['openintro', 'La inferencia para datos numéricos y la distribución t.']],
    chi: [['agresti-ssm', 'El análisis de la asociación entre variables categóricas.'], ['agresti-cda', 'Los capítulos sobre tablas de contingencia (para profundizar).']],
    correlacion: [['agresti-ssm', 'La regresión lineal y la correlación.'], ['effect', 'La explicación de por qué una correlación no basta para hablar de causalidad.']],
    anova: [['agresti-ssm', 'La regresión múltiple con predictores categóricos (ANOVA).'], ['fox', 'Los modelos lineales con predictores categóricos y el análisis de varianza.']],
    regsimple: [['ros', 'Los capítulos de regresión lineal simple: ajuste, interpretación e incertidumbre.'], ['agresti-ssm', 'La regresión lineal y la correlación.']],
    regresion: [['ros', 'La regresión con múltiples predictores y su interpretación.'], ['sage-reg', 'El capítulo de regresión lineal (Wolf y Best).'], ['mixtape', 'Para ir más allá: por qué "controlar" no siempre basta para identificar un efecto causal.']],
    supuestos: [['fox', 'Los capítulos sobre diagnóstico de regresión: residuos, casos influyentes, heterocedasticidad y colinealidad.'], ['ros', 'Los supuestos de la regresión y la revisión del modelo.'], ['jars', 'Qué reportar sobre los supuestos y las decisiones analíticas.']],
    interacciones: [['ros', 'Las secciones sobre interacciones y transformaciones.'], ['mize', 'Cómo interpretar y presentar interacciones, sobre todo en modelos no lineales.']],
    logit: [['sage-reg', 'El capítulo de regresión logística (Best y Wolf).'], ['ros', 'La regresión logística y su interpretación en probabilidades.'], ['long-freese', 'La estimación e interpretación de modelos para resultados binarios.']],
    efectosmarg: [['long-freese', 'La interpretación con probabilidades predichas y efectos marginales (margins).'], ['mize', 'Por qué interpretar en la escala de probabilidad, sobre todo con interacciones.']],
    multinomial: [['long-freese', 'Los modelos para resultados ordinales y nominales.'], ['agresti-cda', 'Los modelos logit para respuestas multicategóricas.']],
    multinivel: [['snijders', 'Los primeros capítulos: datos anidados, ICC e intercepto aleatorio.'], ['hox', 'La introducción al modelo multinivel básico.']],
    pendientes: [['snijders', 'El modelo de pendientes aleatorias y las interacciones entre niveles.'], ['hox', 'El modelo multinivel con pendientes aleatorias.']],
    logitmulti: [['snijders', 'Los modelos multinivel para variables dependientes discretas.'], ['hox', 'El capítulo sobre resultados dicotómicos y proporciones.']],
  };

  // Checklists de calidad del reporte (inspirados en JARS–Quant y en la ASA)
  const CK = {
    desc: [
      'Reportar el tamaño de muestra (n) y cuántos casos tienen datos faltantes en cada variable.',
      'Elegir la medida de centro según la forma: media y DE si es simétrica; mediana y rango intercuartílico si es asimétrica.',
      'Indicar el denominador de cada porcentaje (¿sobre el total, sobre una fila?).',
      'Acompañar las estimaciones con su incertidumbre (error estándar o intervalo de confianza).',
      'Describir cómo se seleccionó la muestra y si se usaron ponderadores.',
    ],
    test: [
      'Plantear las hipótesis antes de mirar los datos y declarar cuáles análisis son exploratorios.',
      'Reportar el estadístico, sus grados de libertad y el valor p exacto (p = 0,032, no sólo p < 0,05).',
      'Reportar un tamaño del efecto con su intervalo de confianza.',
      'Indicar cómo se revisaron los supuestos de la prueba.',
      'Si se hacen varias comparaciones, indicar la corrección usada.',
      'No decir "aceptamos H₀" ni "no hay diferencia" cuando p > 0,05.',
    ],
    reg: [
      'Justificar la elección de las variables del modelo (teoría, no sólo significancia).',
      'Reportar coeficientes con errores estándar o intervalos de confianza, n y R².',
      'Interpretar los coeficientes en las unidades de las variables y con la cláusula "manteniendo lo demás constante".',
      'Indicar qué errores estándar se usaron (clásicos, robustos, agrupados).',
      'Describir los diagnósticos realizados y cómo se trataron los casos influyentes.',
      'Explicar cómo se manejaron los datos faltantes.',
    ],
    inter: [
      'Incluir siempre los términos principales junto al término de interacción.',
      'Indicar si las variables se centraron y en qué valor.',
      'Reportar los efectos condicionales (pendientes simples) con su incertidumbre, no sólo el coeficiente del producto.',
      'Presentar un gráfico de los efectos o de las predicciones por grupo.',
    ],
    cat: [
      'Indicar la codificación del resultado y la categoría de referencia.',
      'Reportar razones de odds (o RRR) con intervalos de confianza, aclarando que no son razones de probabilidades.',
      'Traducir los resultados a probabilidades predichas o efectos marginales.',
      'Reportar medidas de ajuste (pseudo-R², AIC) y el número de casos en cada categoría.',
      'No comparar coeficientes logit entre modelos o grupos sin considerar el cambio de escala.',
    ],
    ml: [
      'Describir la estructura de los datos: número de grupos y tamaño (mínimo, máximo, promedio) de cada uno.',
      'Reportar el modelo nulo y el ICC.',
      'Reportar los efectos fijos y los componentes de varianza (τ², σ²), no sólo los coeficientes.',
      'Indicar el método de estimación (REML, ML, aproximación de Laplace o cuadratura) y el software.',
      'Explicar cómo se centraron los predictores.',
      'Advertir si hubo problemas de convergencia o "singular fit".',
    ],
  };
  const CHECKLISTS = {
    distribuciones: CK.desc, muestreo: CK.desc, proporciones: CK.desc,
    logica: CK.test, ttest: CK.test, chi: CK.test, correlacion: CK.test, anova: CK.test,
    regsimple: CK.reg, regresion: CK.reg, supuestos: CK.reg, interacciones: CK.inter,
    logit: CK.cat, efectosmarg: CK.cat,
    multinomial: CK.cat.concat(['Revisar el supuesto de odds proporcionales (ordinal) o de independencia de alternativas irrelevantes (multinomial).']),
    multinivel: CK.ml, pendientes: CK.ml.concat(['Comparar el modelo con y sin pendiente aleatoria (prueba de razón de verosimilitudes).']),
    logitmulti: CK.ml.concat(['Distinguir efectos condicionales (dentro de grupos) de efectos marginales (promedio poblacional).']),
  };

  /** Cita en formato APA simplificado */
  function cite(r) { return `${r.authors} (${r.year}). <i>${r.title}</i>. ${r.pub}.`; }

  window.Refs = { REFS, AREAS, BY_MODULE, CHECKLISTS, cite };
})();
