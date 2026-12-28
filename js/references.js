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
    'agresti-ssm': { area: 'general', authors: tx('Agresti, A.', 'Agresti, A.'), year: '2018', title: tx('Statistical Methods for the Social Sciences (5.ª ed.)', 'Statistical Methods for the Social Sciences (5th ed.)'), pub: tx('Pearson', 'Pearson'), url: 'https://www.pearson.com/en-us/subject-catalog/p/statistical-methods-for-the-social-sciences/P200000006062/9780134512792', access: 'pago',
      about: tx('Manual clásico para ciencias sociales: no supone conocimientos previos y cubre desde la estadística descriptiva hasta la regresión múltiple, la logística y una introducción a modelos multinivel, con salidas de R y Stata.', 'A classic textbook for the social sciences: it assumes no prior knowledge and covers everything from descriptive statistics to multiple regression, logistic regression and an introduction to multilevel models, with R and Stata output.') },
    'oxford-qm': { area: 'general', authors: tx('Little, T. D. (ed.)', 'Little, T. D. (ed.)'), year: '2013', title: tx('The Oxford Handbook of Quantitative Methods (2 vols.)', 'The Oxford Handbook of Quantitative Methods (2 vols.)'), pub: tx('Oxford University Press', 'Oxford University Press'), url: 'https://doi.org/10.1093/oxfordhb/9780199934898.001.0001', access: 'pago',
      about: tx('Handbook de buenas prácticas en métodos cuantitativos para ciencias sociales y del comportamiento. El volumen 2 trata modelos lineales generalizados, datos categóricos, moderación, datos faltantes y metaanálisis.', 'A handbook of good practice in quantitative methods for the social and behavioral sciences. Volume 2 covers generalized linear models, categorical data, moderation, missing data and meta-analysis.') },
    'openintro': { area: 'general', authors: tx('Diez, D., Çetinkaya-Rundel, M. y Barr, C.', 'Diez, D., Çetinkaya-Rundel, M. and Barr, C.'), year: '2019', title: tx('OpenIntro Statistics (4.ª ed.)', 'OpenIntro Statistics (4th ed.)'), pub: tx('OpenIntro', 'OpenIntro'), url: 'https://openintro.org/book/os/', access: 'gratuito',
      about: tx('Manual introductorio de acceso libre. Muy claro para los fundamentos: probabilidad, distribuciones, inferencia y regresión básica.', 'A free introductory textbook. Very clear on the fundamentals: probability, distributions, inference and basic regression.') },
    'ros': { area: 'regresion', authors: tx('Gelman, A., Hill, J. y Vehtari, A.', 'Gelman, A., Hill, J. and Vehtari, A.'), year: '2020', title: tx('Regression and Other Stories', 'Regression and Other Stories'), pub: tx('Cambridge University Press', 'Cambridge University Press'), url: 'https://avehtari.github.io/ROS-Examples', access: 'gratuito (PDF personal)',
      about: tx('Regresión aplicada con ejemplos de ciencias sociales, énfasis en la incertidumbre, la simulación y la interpretación. El PDF es gratuito para uso personal.', 'Applied regression with social science examples, emphasizing uncertainty, simulation and interpretation. The PDF is free for personal use.') },
    'fox': { area: 'regresion', authors: tx('Fox, J.', 'Fox, J.'), year: '2016', title: tx('Applied Regression Analysis and Generalized Linear Models (3.ª ed.)', 'Applied Regression Analysis and Generalized Linear Models (3rd ed.)'), pub: 'SAGE', url: 'https://www.sagepub.com/en-us/nam/applied-regression-analysis-and-generalized-linear-models/book237254', access: 'pago',
      about: tx('Referencia completa sobre modelos lineales, ANOVA, diagnóstico de regresión, modelos lineales generalizados y modelos mixtos.', 'A comprehensive reference on linear models, ANOVA, regression diagnostics, generalized linear models and mixed models.') },
    'sage-reg': { area: 'regresion', authors: tx('Best, H. y Wolf, C. (eds.)', 'Best, H. and Wolf, C. (eds.)'), year: '2014', title: tx('The SAGE Handbook of Regression Analysis and Causal Inference', 'The SAGE Handbook of Regression Analysis and Causal Inference'), pub: 'SAGE', url: 'https://in.sagepub.com/en-in/sas/the-sage-handbook-of-regression-analysis-and-causal-inference/book238839', access: 'pago',
      about: tx('Handbook con capítulos sobre regresión lineal, logística, modelos para datos de corte transversal e inferencia causal, ilustrados con la Encuesta Social Europea y el panel socioeconómico alemán.', 'A handbook with chapters on linear and logistic regression, models for cross-sectional data and causal inference, illustrated with the European Social Survey and the German Socio-Economic Panel.') },
    'agresti-cda': { area: 'categoricos', authors: tx('Agresti, A.', 'Agresti, A.'), year: '2013', title: tx('Categorical Data Analysis (3.ª ed.)', 'Categorical Data Analysis (3rd ed.)'), pub: tx('Wiley', 'Wiley'), url: 'https://users.stat.ufl.edu/~aa/cda/cda.html', access: 'pago',
      about: tx('La referencia técnica estándar sobre tablas de contingencia, regresión logística y modelos para respuestas nominales y ordinales. El link lleva al sitio de apoyo del autor.', "The standard technical reference on contingency tables, logistic regression and models for nominal and ordinal responses. The link leads to the author's companion site.") },
    'long-freese': { area: 'categoricos', authors: tx('Long, J. S. y Freese, J.', 'Long, J. S. and Freese, J.'), year: '2014', title: tx('Regression Models for Categorical Dependent Variables Using Stata (3.ª ed.)', 'Regression Models for Categorical Dependent Variables Using Stata (3rd ed.)'), pub: tx('Stata Press', 'Stata Press'), url: 'https://www.stata.com/bookstore/long3_review.html', access: 'pago',
      about: tx('La guía práctica para estimar e interpretar modelos logit, ordinales y multinomiales, con énfasis en probabilidades predichas y efectos marginales (margins).', 'The practical guide to estimating and interpreting logit, ordinal and multinomial models, with an emphasis on predicted probabilities and marginal effects (margins).') },
    'mize': { area: 'categoricos', authors: tx('Mize, T. D.', 'Mize, T. D.'), year: '2019', title: tx('Best Practices for Estimating, Interpreting, and Presenting Nonlinear Interaction Effects', 'Best Practices for Estimating, Interpreting, and Presenting Nonlinear Interaction Effects'), pub: tx('Sociological Science, 6, 81–117', 'Sociological Science, 6, 81–117'), url: 'https://doi.org/10.15195/v6.a4', access: 'acceso abierto',
      about: tx('Artículo que sintetiza cómo interpretar y presentar interacciones en modelos no lineales. Muestra que la mayoría de los artículos publicados las interpreta mal mirando sólo el coeficiente del producto.', 'An article summarizing how to interpret and present interactions in nonlinear models. It shows that most published articles misinterpret them by looking only at the coefficient of the product term.') },
    'snijders': { area: 'multinivel', authors: tx('Snijders, T. A. B. y Bosker, R. J.', 'Snijders, T. A. B. and Bosker, R. J.'), year: '2012', title: tx('Multilevel Analysis: An Introduction to Basic and Advanced Multilevel Modeling (2.ª ed.)', 'Multilevel Analysis: An Introduction to Basic and Advanced Multilevel Modeling (2nd ed.)'), pub: 'SAGE', url: 'https://www.stats.ox.ac.uk/~snijders/mlbook.htm', access: 'pago',
      about: tx('Texto de referencia en sociología sobre modelos multinivel: intercepto y pendientes aleatorias, ICC, modelos para variables discretas y datos longitudinales. El link lleva a la página de los autores.', "A reference text in sociology on multilevel models: random intercepts and slopes, ICC, models for discrete outcomes and longitudinal data. The link leads to the authors' page.") },
    'hox': { area: 'multinivel', authors: tx('Hox, J. J., Moerbeek, M. y van de Schoot, R.', 'Hox, J. J., Moerbeek, M. and van de Schoot, R.'), year: '2018', title: tx('Multilevel Analysis: Techniques and Applications (3.ª ed.)', 'Multilevel Analysis: Techniques and Applications (3rd ed.)'), pub: tx('Routledge', 'Routledge'), url: 'https://www.routledge.com/Multilevel-Analysis-Techniques-and-Applications-Third-Edition/Hox-Moerbeek-van-de-Schoot/p/book/9781138121362', access: 'pago',
      about: tx('Manual aplicado de modelos multinivel con capítulos sobre resultados dicotómicos, modelos longitudinales y estimación bayesiana.', 'An applied multilevel modeling textbook with chapters on dichotomous outcomes, longitudinal models and Bayesian estimation.') },
    'mixtape': { area: 'causal', authors: tx('Cunningham, S.', 'Cunningham, S.'), year: '2021', title: tx('Causal Inference: The Mixtape', 'Causal Inference: The Mixtape'), pub: tx('Yale University Press', 'Yale University Press'), url: 'https://mixtape.scunning.com/', access: 'gratuito online',
      about: tx('Introducción a la inferencia causal para ciencias sociales (grafos causales, emparejamiento, diferencias en diferencias, variables instrumentales), con código en R, Stata y Python.', 'An introduction to causal inference for the social sciences (causal graphs, matching, difference-in-differences, instrumental variables), with code in R, Stata and Python.') },
    'effect': { area: 'causal', authors: tx('Huntington-Klein, N.', 'Huntington-Klein, N.'), year: '2021', title: tx('The Effect: An Introduction to Research Design and Causality', 'The Effect: An Introduction to Research Design and Causality'), pub: 'CRC Press / Routledge', url: 'https://theeffectbook.net/', access: 'gratuito online',
      about: tx('Diseño de investigación e inferencia causal con datos observacionales, escrito para lectores sin formación matemática avanzada.', 'Research design and causal inference with observational data, written for readers without advanced mathematical training.') },
    'jars': { area: 'calidad', authors: tx('American Psychological Association', 'American Psychological Association'), year: '2018', title: tx('Journal Article Reporting Standards for Quantitative Research (JARS–Quant)', 'Journal Article Reporting Standards for Quantitative Research (JARS–Quant)'), pub: 'APA Style', url: 'https://apastyle.apa.org/jars/quantitative', access: 'gratuito',
      about: tx('Estándares oficiales sobre qué información debe reportar un estudio cuantitativo según su diseño. Es la base de los checklists de calidad de este sitio.', 'Official standards on what information a quantitative study should report depending on its design. They are the basis of this site\'s quality checklists.') },
    'asa2016': { area: 'calidad', authors: tx('Wasserstein, R. L. y Lazar, N. A.', 'Wasserstein, R. L. and Lazar, N. A.'), year: '2016', title: tx("The ASA's Statement on p-Values: Context, Process, and Purpose", "The ASA's Statement on p-Values: Context, Process, and Purpose"), pub: tx('The American Statistician, 70(2), 129–133', 'The American Statistician, 70(2), 129–133'), url: 'https://doi.org/10.1080/00031305.2016.1154108', access: 'acceso abierto',
      about: tx('Declaración oficial de la Asociación Estadística Estadounidense (ASA): qué significa un valor p, qué no significa y por qué no basar conclusiones sólo en él.', 'The official statement of the American Statistical Association (ASA): what a p-value means, what it does not mean, and why conclusions should not rest on it alone.') },
    'asa2019': { area: 'calidad', authors: tx('Wasserstein, R. L., Schirm, A. L. y Lazar, N. A.', 'Wasserstein, R. L., Schirm, A. L. and Lazar, N. A.'), year: '2019', title: tx('Moving to a World Beyond "p < 0.05"', 'Moving to a World Beyond "p < 0.05"'), pub: tx('The American Statistician, 73(sup1), 1–19', 'The American Statistician, 73(sup1), 1–19'), url: 'https://doi.org/10.1080/00031305.2019.1583913', access: 'acceso abierto',
      about: tx('Editorial de un número especial que propone dejar de usar la etiqueta "estadísticamente significativo" y reportar valores p exactos, estimaciones e incertidumbre.', 'Editorial of a special issue proposing to stop using the label "statistically significant" and to report exact p-values, estimates and uncertainty.') },
  };

  const AREAS = [
    ['general', tx('Manuales generales', 'General textbooks')], ['regresion', tx('Regresión', 'Regression')], ['categoricos', tx('Datos categóricos', 'Categorical data')],
    ['multinivel', tx('Modelos multinivel', 'Multilevel models')], ['causal', tx('Inferencia causal', 'Causal inference')], ['calidad', tx('Estándares de calidad y reporte', 'Quality and reporting standards')],
  ];

  // Qué leer en cada módulo (temas, no números de capítulo)
  const BY_MODULE = {
    datos: [['agresti-ssm', tx('El capítulo sobre muestreo y medición.', 'The chapter on sampling and measurement.')], ['openintro', tx('La introducción a los datos: matrices, tipos de variables y gráficos.', 'The introduction to data: matrices, types of variables and charts.')]],
    intervalos: [['agresti-ssm', tx('El capítulo sobre estimación e intervalos de confianza.', 'The chapter on estimation and confidence intervals.')], ['openintro', tx('Los fundamentos de la inferencia y los intervalos de confianza.', 'The foundations of inference and confidence intervals.')], ['asa2016', tx('Por qué conviene acompañar o reemplazar el valor p por estimaciones con su incertidumbre.', 'Why it is advisable to complement or replace p-values with estimates and their uncertainty.')]],
    distribuciones: [['agresti-ssm', tx('Los capítulos sobre estadística descriptiva y distribuciones de probabilidad.', 'The chapters on descriptive statistics and probability distributions.')], ['openintro', tx('La introducción a los datos y la sección sobre la distribución normal.', 'The introduction to data and the section on the normal distribution.')]],
    normal: [['agresti-ssm', tx('El capítulo sobre distribuciones de probabilidad.', 'The chapter on probability distributions.')], ['openintro', tx('La sección sobre la distribución normal.', 'The section on the normal distribution.')]],
    muestreo: [['agresti-ssm', tx('Los capítulos sobre muestreo, distribuciones muestrales y estimación por intervalos.', 'The chapters on sampling, sampling distributions and interval estimation.')], ['openintro', tx('Los fundamentos de la inferencia: variabilidad muestral e intervalos de confianza.', 'The foundations of inference: sampling variability and confidence intervals.')], ['ros', tx('La primera parte, sobre incertidumbre y simulación.', 'The first part, on uncertainty and simulation.')]],
    proporciones: [['agresti-ssm', tx('La probabilidad y la estimación de proporciones.', 'Probability and the estimation of proportions.')], ['openintro', tx('Probabilidad condicional e inferencia para datos categóricos.', 'Conditional probability and inference for categorical data.')]],
    logica: [['agresti-ssm', tx('El capítulo sobre pruebas de significancia (errores tipo I y II, potencia).', 'The chapter on significance tests (type I and II errors, power).')], ['asa2016', tx('Los seis principios sobre qué es y qué no es un valor p.', 'The six principles on what a p-value is and is not.')], ['asa2019', tx('Las recomendaciones para ir "más allá de p < 0,05".', 'The recommendations for going "beyond p < 0.05".')]],
    ttest: [['agresti-ssm', tx('La comparación de dos grupos (medias y proporciones).', 'Comparing two groups (means and proportions).')], ['openintro', tx('La inferencia para datos numéricos y la distribución t.', 'Inference for numerical data and the t distribution.')]],
    chi: [['agresti-ssm', tx('El análisis de la asociación entre variables categóricas.', 'The analysis of association between categorical variables.')], ['agresti-cda', tx('Los capítulos sobre tablas de contingencia (para profundizar).', 'The chapters on contingency tables (to go deeper).')]],
    correlacion: [['agresti-ssm', tx('La regresión lineal y la correlación.', 'Linear regression and correlation.')], ['effect', tx('La explicación de por qué una correlación no basta para hablar de causalidad.', 'The explanation of why a correlation is not enough to speak of causation.')]],
    anova: [['agresti-ssm', tx('La regresión múltiple con predictores categóricos (ANOVA).', 'Multiple regression with categorical predictors (ANOVA).')], ['fox', tx('Los modelos lineales con predictores categóricos y el análisis de varianza.', 'Linear models with categorical predictors and analysis of variance.')]],
    noparam: [['agresti-ssm', tx('La sección sobre métodos no paramétricos para comparar grupos.', 'The section on nonparametric methods for comparing groups.')], ['jars', tx('Qué informar de cada prueba, incluido el tamaño del efecto.', 'What to report for each test, including the effect size.')]],
    efecto: [['agresti-ssm', tx('La potencia, el tamaño de muestra y la diferencia entre significancia estadística y práctica.', 'Power, sample size and the difference between statistical and practical significance.')], ['asa2016', tx('El principio de que un valor p no mide el tamaño de un efecto ni la importancia de un resultado.', 'The principle that a p-value does not measure the size of an effect or the importance of a result.')], ['jars', tx('Qué informar sobre tamaños de efecto, precisión y cálculo del tamaño de muestra.', 'What to report about effect sizes, precision and sample size calculation.')]],
    regsimple: [['ros', tx('Los capítulos de regresión lineal simple: ajuste, interpretación e incertidumbre.', 'The chapters on simple linear regression: fitting, interpretation and uncertainty.')], ['agresti-ssm', tx('La regresión lineal y la correlación.', 'Linear regression and correlation.')]],
    regresion: [['ros', tx('La regresión con múltiples predictores y su interpretación.', 'Regression with multiple predictors and its interpretation.')], ['sage-reg', tx('El capítulo de regresión lineal (Wolf y Best).', 'The linear regression chapter (Wolf and Best).')], ['mixtape', tx('Para ir más allá: por qué "controlar" no siempre basta para identificar un efecto causal.', 'Going further: why "controlling" is not always enough to identify a causal effect.')]],
    formas: [['ros', tx('Las secciones sobre indicadores, transformaciones y logaritmos.', 'The sections on indicators, transformations and logarithms.')], ['fox', tx('Los capítulos sobre variables dicotómicas, transformaciones y regresión no lineal.', 'The chapters on dummy variables, transformations and nonlinear regression.')]],
    supuestos: [['fox', tx('Los capítulos sobre diagnóstico de regresión: residuos, casos influyentes, heterocedasticidad y colinealidad.', 'The chapters on regression diagnostics: residuals, influential cases, heteroscedasticity and collinearity.')], ['ros', tx('Los supuestos de la regresión y la revisión del modelo.', 'Regression assumptions and model checking.')], ['jars', tx('Qué reportar sobre los supuestos y las decisiones analíticas.', 'What to report about assumptions and analytical decisions.')]],
    causalidad: [['effect', tx('Los diagramas causales y los métodos, explicados con muy pocas fórmulas.', 'Causal diagrams and the methods, explained with very few formulas.')], ['mixtape', tx('Diferencias en diferencias, regresión discontinua y variables instrumentales, con código.', 'Difference-in-differences, regression discontinuity and instrumental variables, with code.')], ['ros', tx('Las secciones sobre inferencia causal y experimentos.', 'The sections on causal inference and experiments.')]],
    modelos: [['ros', tx('Las secciones sobre comparación de modelos, validación cruzada y datos perdidos.', 'The sections on model comparison, cross-validation and missing data.')], ['fox', tx('Los capítulos sobre selección de modelos y datos perdidos.', 'The chapters on model selection and missing data.')]],
    interacciones: [['ros', tx('Las secciones sobre interacciones y transformaciones.', 'The sections on interactions and transformations.')], ['mize', tx('Cómo interpretar y presentar interacciones, sobre todo en modelos no lineales.', 'How to interpret and present interactions, especially in nonlinear models.')]],
    logit: [['sage-reg', tx('El capítulo de regresión logística (Best y Wolf).', 'The logistic regression chapter (Best and Wolf).')], ['ros', tx('La regresión logística y su interpretación en probabilidades.', 'Logistic regression and its interpretation in probabilities.')], ['long-freese', tx('La estimación e interpretación de modelos para resultados binarios.', 'Estimating and interpreting models for binary outcomes.')]],
    efectosmarg: [['long-freese', tx('La interpretación con probabilidades predichas y efectos marginales (margins).', 'Interpretation with predicted probabilities and marginal effects (margins).')], ['mize', tx('Por qué interpretar en la escala de probabilidad, sobre todo con interacciones.', 'Why to interpret on the probability scale, especially with interactions.')]],
    multinomial: [['long-freese', tx('Los modelos para resultados ordinales y nominales.', 'Models for ordinal and nominal outcomes.')], ['agresti-cda', tx('Los modelos logit para respuestas multicategóricas.', 'Logit models for multicategory responses.')]],
    multinivel: [['snijders', tx('Los primeros capítulos: datos anidados, ICC e intercepto aleatorio.', 'The first chapters: nested data, ICC and random intercepts.')], ['hox', tx('La introducción al modelo multinivel básico.', 'The introduction to the basic multilevel model.')]],
    pendientes: [['snijders', tx('El modelo de pendientes aleatorias y las interacciones entre niveles.', 'The random slopes model and cross-level interactions.')], ['hox', tx('El modelo multinivel con pendientes aleatorias.', 'The multilevel model with random slopes.')]],
    logitmulti: [['snijders', tx('Los modelos multinivel para variables dependientes discretas.', 'Multilevel models for discrete dependent variables.')], ['hox', tx('El capítulo sobre resultados dicotómicos y proporciones.', 'The chapter on dichotomous outcomes and proportions.')]],
  };

  // Checklists de calidad del reporte (inspirados en JARS–Quant y en la ASA)
  const CK = {
    desc: [
      tx('Reportar el tamaño de muestra (n) y cuántos casos tienen datos faltantes en cada variable.', 'Report the sample size (n) and how many cases have missing data on each variable.'),
      tx('Elegir la medida de centro según la forma: media y DE si es simétrica; mediana y rango intercuartílico si es asimétrica.', 'Choose the measure of center according to shape: mean and SD if symmetric; median and interquartile range if skewed.'),
      tx('Indicar el denominador de cada porcentaje (¿sobre el total, sobre una fila?).', 'State the denominator of each percentage (of the total? of a row?).'),
      tx('Acompañar las estimaciones con su incertidumbre (error estándar o intervalo de confianza).', 'Accompany estimates with their uncertainty (standard error or confidence interval).'),
      tx('Describir cómo se seleccionó la muestra y si se usaron ponderadores.', 'Describe how the sample was selected and whether weights were used.'),
    ],
    test: [
      tx('Plantear las hipótesis antes de mirar los datos y declarar cuáles análisis son exploratorios.', 'State the hypotheses before looking at the data and declare which analyses are exploratory.'),
      tx('Reportar el estadístico, sus grados de libertad y el valor p exacto (p = 0,032, no sólo p < 0,05).', 'Report the statistic, its degrees of freedom and the exact p-value (p = 0.032, not just p < 0.05).'),
      tx('Reportar un tamaño del efecto con su intervalo de confianza.', 'Report an effect size with its confidence interval.'),
      tx('Indicar cómo se revisaron los supuestos de la prueba.', 'State how the assumptions of the test were checked.'),
      tx('Si se hacen varias comparaciones, indicar la corrección usada.', 'If several comparisons are made, state the correction used.'),
      tx('No decir "aceptamos H₀" ni "no hay diferencia" cuando p > 0,05.', 'Do not say "we accept H₀" or "there is no difference" when p > 0.05.'),
    ],
    reg: [
      tx('Justificar la elección de las variables del modelo (teoría, no sólo significancia).', 'Justify the choice of variables in the model (theory, not only significance).'),
      tx('Reportar coeficientes con errores estándar o intervalos de confianza, n y R².', 'Report coefficients with standard errors or confidence intervals, n and R².'),
      tx('Interpretar los coeficientes en las unidades de las variables y con la cláusula "manteniendo lo demás constante".', 'Interpret coefficients in the units of the variables and with the clause "holding everything else constant".'),
      tx('Indicar qué errores estándar se usaron (clásicos, robustos, agrupados).', 'State which standard errors were used (classical, robust, clustered).'),
      tx('Describir los diagnósticos realizados y cómo se trataron los casos influyentes.', 'Describe the diagnostics performed and how influential cases were handled.'),
      tx('Explicar cómo se manejaron los datos faltantes.', 'Explain how missing data were handled.'),
    ],
    inter: [
      tx('Incluir siempre los términos principales junto al término de interacción.', 'Always include the main terms along with the interaction term.'),
      tx('Indicar si las variables se centraron y en qué valor.', 'State whether variables were centered and at what value.'),
      tx('Reportar los efectos condicionales (pendientes simples) con su incertidumbre, no sólo el coeficiente del producto.', 'Report conditional effects (simple slopes) with their uncertainty, not only the coefficient of the product.'),
      tx('Presentar un gráfico de los efectos o de las predicciones por grupo.', 'Present a plot of the effects or of the predictions by group.'),
    ],
    cat: [
      tx('Indicar la codificación del resultado y la categoría de referencia.', 'State the coding of the outcome and the reference category.'),
      tx('Reportar razones de odds (o RRR) con intervalos de confianza, aclarando que no son razones de probabilidades.', 'Report odds ratios (or RRR) with confidence intervals, making clear they are not ratios of probabilities.'),
      tx('Traducir los resultados a probabilidades predichas o efectos marginales.', 'Translate the results into predicted probabilities or marginal effects.'),
      tx('Reportar medidas de ajuste (pseudo-R², AIC) y el número de casos en cada categoría.', 'Report fit measures (pseudo-R², AIC) and the number of cases in each category.'),
      tx('No comparar coeficientes logit entre modelos o grupos sin considerar el cambio de escala.', 'Do not compare logit coefficients across models or groups without considering the change in scale.'),
    ],
    ml: [
      tx('Describir la estructura de los datos: número de grupos y tamaño (mínimo, máximo, promedio) de cada uno.', 'Describe the data structure: number of groups and size (minimum, maximum, average) of each.'),
      tx('Reportar el modelo nulo y el ICC.', 'Report the null model and the ICC.'),
      tx('Reportar los efectos fijos y los componentes de varianza (τ², σ²), no sólo los coeficientes.', 'Report the fixed effects and the variance components (τ², σ²), not only the coefficients.'),
      tx('Indicar el método de estimación (REML, ML, aproximación de Laplace o cuadratura) y el software.', 'State the estimation method (REML, ML, Laplace approximation or quadrature) and the software.'),
      tx('Explicar cómo se centraron los predictores.', 'Explain how the predictors were centered.'),
      tx('Advertir si hubo problemas de convergencia o "singular fit".', 'Warn if there were convergence problems or a "singular fit".'),
    ],
  };
  const CHECKLISTS = {
    datos: [
      tx('Indicar qué representa cada fila (la unidad de análisis) y cuántos casos hay.', 'State what each row represents (the unit of analysis) and how many cases there are.'),
      tx('Explicar cómo se midió cada variable, con el texto de la pregunta si es una encuesta.', 'Explain how each variable was measured, with the question wording if it is a survey.'),
      tx('Declarar los códigos de datos perdidos y cuántos faltan en cada variable.', 'Declare the missing data codes and how many values are missing in each variable.'),
      tx('Documentar las recodificaciones en un archivo de código, sin modificar la base original.', 'Document recoding in a code file, without modifying the original dataset.'),
      tx('Elegir el gráfico según el tipo de variable, y partir las barras desde cero.', 'Choose the chart according to the type of variable, and start bars at zero.'),
    ],
    intervalos: [
      tx('Informar la estimación, el intervalo y el nivel de confianza.', 'Report the estimate, the interval and the confidence level.'),
      tx('Indicar el número de casos y cómo se seleccionó la muestra.', 'State the number of cases and how the sample was selected.'),
      tx('Interpretar los dos extremos del intervalo, no sólo si incluye el cero.', 'Interpret both ends of the interval, not only whether it includes zero.'),
      tx('Para comparar grupos, calcular el intervalo de la diferencia.', 'To compare groups, calculate the interval of the difference.'),
      tx('Decir qué representan las barras de error en cada gráfico.', 'State what the error bars represent in every chart.'),
    ],
    distribuciones: CK.desc, normal: CK.desc, muestreo: CK.desc, proporciones: CK.desc,
    logica: CK.test, ttest: CK.test, chi: CK.test, correlacion: CK.test, anova: CK.test,
    efecto: [
      tx('Definir la diferencia mínima que importa antes de ver los datos, y justificarla.', 'Define the smallest difference that matters before seeing the data, and justify it.'),
      tx('Informar cómo se calculó el tamaño de la muestra: efecto esperado, α, potencia y pérdidas previstas.', 'Report how the sample size was calculated: expected effect, α, power and expected losses.'),
      tx('Acompañar cada prueba con su tamaño del efecto y un intervalo de confianza.', 'Accompany each test with its effect size and a confidence interval.'),
      tx('Expresar el efecto también en las unidades originales.', 'Also express the effect in the original units.'),
      tx('Discutir la relevancia práctica comparando con otros estudios del tema.', 'Discuss practical relevance by comparing with other studies on the topic.'),
    ],
    noparam: CK.test.concat([tx('Explicar por qué se eligió una prueba con rangos y nombrarla sin ambigüedad (suma de rangos o rangos con signo).', 'Explain why a rank test was chosen and name it unambiguously (rank-sum or signed-rank).')]),
    regsimple: CK.reg, regresion: CK.reg, supuestos: CK.reg,
    formas: CK.reg.concat([tx('Indicar la categoría de referencia de cada variable categórica.', 'State the reference category of each categorical variable.'), tx('Justificar los términos cuadráticos y logaritmos, y mostrar la curva en un gráfico.', 'Justify quadratic terms and logarithms, and show the curve in a chart.')]),
    causalidad: [tx('Decir si la pregunta es causal o descriptiva.', 'State whether the question is causal or descriptive.'), tx('Mostrar el diagrama o explicar por qué se eligió cada control.', 'Show the diagram or explain why each control was chosen.'), tx('Explicar cómo se asignó la causa: sorteo, decisión propia, una regla o un corte.', 'Explain how the cause was assigned: lottery, own choice, a rule or a cutoff.'), tx('Declarar los supuestos y los confusores que no se midieron.', 'State the assumptions and the confounders that were not measured.'), tx('Usar en las conclusiones un lenguaje acorde con el diseño.', 'Use language in the conclusions that matches the design.')],
    modelos: CK.reg.concat([tx('Informar el mismo n en todos los modelos que se comparan, o explicar por qué cambia.', 'Report the same n in all the models being compared, or explain why it changes.'), tx('Explicar cómo se eligieron las variables y qué otros modelos se probaron.', 'Explain how the variables were chosen and which other models were tried.'), tx('Informar cuántos datos faltan y cómo se trataron.', 'Report how many data are missing and how they were handled.')]),
    interacciones: CK.inter,
    logit: CK.cat, efectosmarg: CK.cat,
    multinomial: CK.cat.concat([tx('Revisar el supuesto de odds proporcionales (ordinal) o de independencia de alternativas irrelevantes (multinomial).', 'Check the proportional odds assumption (ordinal) or independence of irrelevant alternatives (multinomial).')]),
    multinivel: CK.ml, pendientes: CK.ml.concat([tx('Comparar el modelo con y sin pendiente aleatoria (prueba de razón de verosimilitudes).', 'Compare the model with and without the random slope (likelihood ratio test).')]),
    logitmulti: CK.ml.concat([tx('Distinguir efectos condicionales (dentro de grupos) de efectos marginales (promedio poblacional).', 'Distinguish conditional effects (within groups) from marginal effects (population average).')]),
  };

  /** Cita en formato APA simplificado */
  function cite(r) { return `${r.authors} (${r.year}). <i>${r.title}</i>. ${r.pub}.`; }

  window.Refs = { REFS, AREAS, BY_MODULE, CHECKLISTS, cite };
})();
