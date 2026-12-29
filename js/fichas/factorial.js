/* =========================================================
   Fichas "Para saber más" de 6.2 Análisis factorial.
   ========================================================= */
(function () {
  'use strict';
  const { para, mistake, table, code, callout } = App;
  const F = Stats.fmt;
  window.Fichas = window.Fichas || {};

  Fichas.factorial = (T, M) => {
    const E = window.Escalas, D = M.D, c = App.itemCode, low = (x) => x.toLowerCase();
    return [
      { d: 2, min: 3, topic: tx('Componentes principales', 'Principal components'), q: tx('¿En qué se diferencia del análisis de componentes principales?', 'How does it differ from principal component analysis?'), body: () => {
        const R = E.corrM(D.X.slice(0, 4)), pc = E.pca(R, 1), fa = E.paf(R, 1);
        return [table(['', tx('Componentes principales (ACP)', 'Principal components (PCA)'), tx('Análisis factorial', 'Factor analysis')], [
          [tx('Objetivo', 'Goal'), tx('Resumir muchas variables en pocas', 'Summarize many variables in a few'), tx('Explicar por qué las variables se relacionan', 'Explain why the variables are related')],
          [tx('Qué varianza usa', 'Variance used'), tx('Toda, incluido el error', 'All of it, including error'), tx('Sólo la que las preguntas comparten', 'Only what the questions share')],
          [tx('Qué obtienes', 'What you get'), tx('Combinaciones de las preguntas', 'Combinations of the questions'), tx('Factores que estarían detrás de ellas', 'Factors that would lie behind them')],
          [tx('Úsalo para', 'Use it for'), tx('Un índice de bienes del hogar, reducir predictores', 'A household assets index, reducing predictors'), tx('Actitudes, valores, síntomas', 'Attitudes, values, symptoms')]]),
        para(tx(`Las cargas del ACP salen más altas porque incluyen el error. Con las cuatro preguntas de ${low(D.dims[0])}:`, `PCA loadings come out higher because they include error. With the four ${low(D.dims[0])} questions:`)),
        table([tx('Pregunta', 'Question'), tx('ACP', 'PCA'), tx('Factorial', 'Factor')], pc.map((r, j) => [`${c(j)} ${App.itemText(D, j)}`, F(r[0], 2), F(fa[j][0], 2)])),
        mistake(tx('decir "análisis factorial" cuando el programa hizo componentes principales. Es la opción por defecto en SPSS; en el informe indica siempre el método de extracción.', 'saying "factor analysis" when the software ran principal components. It is the default in SPSS; always state the extraction method in the report.'))]; } },

      { d: 2, min: 3, topic: tx('Número de factores', 'Number of factors'), q: tx('¿Qué criterio uso para elegir cuántos factores?', 'Which criterion do I use to choose how many factors?'), body: () => [
        table([tx('Criterio', 'Criterion'), tx('Regla', 'Rule'), tx('En tus datos', 'In your data'), tx('Comentario', 'Comment')], [
          [tx('Análisis paralelo', 'Parallel analysis'), tx('Autovalores mayores que los del azar', 'Eigenvalues larger than those from chance'), String(M.eig.findIndex((x, i) => x <= M.par[i])), tx('El más recomendado', 'The most recommended')],
          [tx('Codo', 'Elbow'), tx('Antes de que la línea se aplane', 'Before the line flattens'), '2', tx('Útil, aunque a veces el codo no es claro', 'Useful, although sometimes the elbow is unclear')],
          [tx('Kaiser', 'Kaiser'), tx('Autovalores mayores que 1', 'Eigenvalues greater than 1'), String(M.eig.filter((x) => x > 1).length), tx('Con muchas preguntas suele indicar demasiados', 'With many questions it tends to suggest too many')],
          [tx('Interpretación', 'Interpretation'), tx('Cada factor tiene tres preguntas o más y se puede nombrar', 'Each factor has three or more questions and can be named'), '2', tx('Siempre necesaria', 'Always necessary')]]),
        para(tx('Prueba también con un factor más y uno menos. Si al agregar uno sólo se separan dos preguntas muy parecidas, no aporta.', 'Also try with one more and one fewer factor. If adding one only splits off two very similar questions, it does not contribute.')),
        mistake(tx('usar sólo la regla de Kaiser porque es la que viene por defecto. Los criterios suelen discrepar: informa más de uno.', "using only Kaiser's rule because it is the default. Criteria often disagree: report more than one."))] },

      { d: 2, min: 3, topic: tx('Rotación', 'Rotation'), q: tx('¿Qué rotación elijo?', 'Which rotation do I choose?'), body: () => {
        const ph = M.load(2, 'promax').phi[0][1];
        return [para(tx('Hay infinitas formas de girar los ejes que explican igual de bien los datos. La rotación elige una fácil de leer: pocas cargas altas y muchas cercanas a cero.', 'There are infinitely many ways to turn the axes that explain the data equally well. Rotation chooses one that is easy to read: few high loadings and many near zero.')),
          table([tx('Tipo', 'Type'), tx('Supone', 'Assumes'), tx('Nombres habituales', 'Common names')], [
            [tx('Ortogonal', 'Orthogonal'), tx('Los factores no se relacionan', 'The factors are unrelated'), 'Varimax, quartimax'],
            [tx('Oblicua', 'Oblique'), tx('Los factores pueden relacionarse', 'The factors may be related'), 'Oblimin, promax']]),
          para(tx(`En ciencias sociales las actitudes suelen estar relacionadas, así que conviene partir con una oblicua. Si la correlación entre factores resulta casi cero, ambas darán lo mismo. En tus datos es <b>${F(ph, 2)}</b>.`, `In the social sciences attitudes are usually related, so it is best to start with an oblique one. If the correlation between factors turns out near zero, both will give the same. In your data it is <b>${F(ph, 2)}</b>.`)),
          mistake(tx('creer que la rotación mejora el ajuste. La comunalidad de cada pregunta y la varianza total explicada quedan iguales: sólo cambia cómo se reparten.', 'believing that rotation improves fit. The communality of each question and the total variance explained stay the same: only how they are distributed changes.'))]; } },

      { d: 2, min: 3, topic: tx('Requisitos', 'Requirements'), q: tx('¿Mis datos sirven para un análisis factorial?', 'Are my data suitable for factor analysis?'), body: () => [
        table([tx('Qué revisar', 'What to check'), tx('Orientación', 'Guideline')], [
          [tx('Número de casos', 'Number of cases'), tx('200 a 300 suele bastar. Con cargas altas alcanza con menos; con cargas bajas o pocas preguntas por factor se necesitan más', '200 to 300 is usually enough. With high loadings fewer will do; with low loadings or few questions per factor, more are needed')],
          [tx('Preguntas por factor', 'Questions per factor'), tx('Tres como mínimo; cuatro o cinco es mejor', 'Three at minimum; four or five is better')],
          [tx('Correlaciones', 'Correlations'), tx('Varias sobre 0,30. Si ninguna llega, no hay nada en común que explicar', 'Several above 0.30. If none reaches that, there is nothing in common to explain')],
          ['KMO', tx(`Sobre 0,60 es aceptable y sobre 0,80, bueno. En tus datos: <b>${F(E.kmo(M.R), 2)}</b>`, `Above 0.60 is acceptable and above 0.80, good. In your data: <b>${F(E.kmo(M.R), 2)}</b>`)],
          [tx('Prueba de Bartlett', "Bartlett's test"), tx('Debe rechazar que todas las correlaciones sean cero. Con muestras grandes casi siempre lo hace', 'It should reject that all correlations are zero. With large samples it almost always does')]]),
        para(tx('El <b>KMO</b> compara las correlaciones con lo que queda de ellas al descontar las demás preguntas. Si queda poco, es porque comparten algo.', '<b>KMO</b> compares the correlations with what is left of them after accounting for the other questions. If little is left, it is because they share something.')),
        mistake(tx('aplicar reglas fijas como "10 casos por pregunta" sin mirar qué tan fuertes son las cargas.', 'applying fixed rules such as "10 cases per question" without looking at how strong the loadings are.'))] },

      { d: 2, min: 2, topic: tx('Respuestas ordinales', 'Ordinal answers'), q: tx('¿Puedo usarlo con escalas de acuerdo?', 'Can I use it with agreement scales?'), body: () => [
        para(tx('Sí, con cuidado. La correlación de Pearson trata las respuestas como números. Con pocas opciones o respuestas muy cargadas a un lado, sale más baja de lo que debería.', 'Yes, with care. Pearson correlation treats answers as numbers. With few options or answers piled up on one side, it comes out lower than it should.')),
        table([tx('Opciones de respuesta', 'Answer options'), tx('Recomendación', 'Recommendation')], [
          [tx('2 (sí / no)', '2 (yes / no)'), tx('Correlaciones tetracóricas', 'Tetrachoric correlations')],
          [tx('3 o 4, o muy asimétricas', '3 or 4, or very skewed'), tx('Correlaciones <b>policóricas</b>', '<b>Polychoric</b> correlations')],
          [tx('5 o más, repartidas', '5 or more, spread out'), tx('Pearson suele bastar; las policóricas también sirven', 'Pearson is usually enough; polychoric also works')]]),
        para(tx('Las policóricas estiman cuál sería la correlación entre las dos actitudes continuas que estarían detrás de las respuestas.', 'Polychoric correlations estimate what the correlation would be between the two continuous attitudes that would lie behind the answers.')),
        mistake(tx('analizar juntas preguntas de sí o no con el método habitual: pueden aparecer factores que sólo reúnen preguntas fáciles o difíciles.', 'analyzing yes/no questions together with the usual method: factors may appear that merely group easy or hard questions.'))] },

      { d: 2, min: 2, topic: tx('Usar los factores', 'Using the factors'), q: tx('¿Cómo paso de los factores a una variable para mi análisis?', 'How do I go from factors to a variable for my analysis?'), body: () => {
        const X = D.X.slice(0, 4), R = E.corrM(X), l = E.paf(R, 1).map((r) => r[0]), Ri = E.inv(R), w = Ri.map((r) => Stats.sum(r.map((v, k) => v * l[k])));
        const z = X.map((col) => { const m = Stats.mean(col), d = Stats.sd(col); return col.map((v) => (v - m) / d); }), fs = E.rowSum(z.map((col, j) => col.map((v) => v * w[j])));
        return [table([tx('Opción', 'Option'), tx('Ventaja', 'Advantage'), tx('Desventaja', 'Drawback')], [
          [tx('Promedio de las preguntas del factor', 'Mean of the questions in the factor'), tx('Escala conocida, fácil de explicar y de repetir', 'Familiar scale, easy to explain and repeat'), tx('Todas pesan igual', 'All weigh the same')],
          [tx('Puntaje factorial', 'Factor score'), tx('Cada pregunta pesa según su carga', 'Each question weighs according to its loading'), tx('Escala abstracta (media 0) que depende de la muestra', 'Abstract scale (mean 0) that depends on the sample')],
          [tx('Modelo de ecuaciones estructurales', 'Structural equation model'), tx('Incorpora el error de medición', 'It takes measurement error into account'), tx('Exige más datos y más conocimiento', 'It requires more data and more expertise')]]),
        para(tx(`Para ${low(D.dims[0])}, el promedio simple y el puntaje factorial correlacionan <b>${F(Stats.corr(E.rowSum(X), fs), 3)}</b>. Por eso muchos estudios usan el análisis factorial para decidir qué preguntas van juntas y luego el promedio.`, `For ${low(D.dims[0])}, the simple mean and the factor score correlate <b>${F(Stats.corr(E.rowSum(X), fs), 3)}</b>. That is why many studies use factor analysis to decide which questions go together and then use the mean.`)),
        mistake(tx('comparar puntajes factoriales calculados por separado en dos años o dos países. Cada cálculo fija su propia media en 0.', 'comparing factor scores calculated separately in two years or two countries. Each calculation sets its own mean at 0.'))]; } },

      { d: 2, min: 3, topic: tx('Código', 'Code'), q: tx('¿Cómo se hace en R y Stata?', 'How is it done in R and Stata?'), body: () => { const q = tx('p', 'q'); return [
        code(`library(psych)   # ${tx('requiere también', 'also requires')} GPArotation\nitems <- d[, paste0("${q}", 1:8)]\n\nKMO(items)\nfa.parallel(items, fa = "both")\n\nm <- fa(items, nfactors = 2, fm = "pa",\n        rotate = "oblimin")\nprint(m$loadings, cutoff = 0.3)\nm$Phi   # ${tx('correlación entre factores', 'correlation between factors')}\n\n# ${tx('confirmatorio', 'confirmatory')}\nlibrary(lavaan)\nmod <- "A =~ ${q}1 + ${q}2 + ${q}3 + ${q}4\n        B =~ ${q}5 + ${q}6 + ${q}7 + ${q}8"\najuste <- cfa(mod, data = d)\nsummary(ajuste, fit.measures = TRUE,\n        standardized = TRUE)`.replace(/ajuste/g, tx('ajuste', 'fit')),
          `factor ${q}1-${q}8, ipf factors(2)\nrotate, promax blanks(.3)\nestat common   // ${tx('correlación entre factores', 'correlation between factors')}\nestat kmo\nscreeplot\n\n* ${tx('confirmatorio', 'confirmatory')}\nsem (A -> ${q}1 ${q}2 ${q}3 ${q}4) ///\n    (B -> ${q}5 ${q}6 ${q}7 ${q}8), standardized\nestat gof, stats(all)`),
        callout('note', tx('Estos códigos suponen que las preguntas ya están invertidas donde corresponde. Los resultados pueden diferir un poco entre programas porque usan métodos de extracción y rotaciones distintas.', 'This code assumes the questions have already been reversed where needed. Results may differ slightly across programs because they use different extraction methods and rotations.'))]; } },

      { d: 3, min: 2, topic: tx('El modelo', 'The model'), q: tx('¿Cuál es la ecuación detrás del análisis?', 'What is the equation behind the analysis?'), body: () => [
        para(tx('Se parece a una <a href="#regresion">regresión</a> para cada pregunta, con una diferencia: los predictores no se observan.', 'It resembles a <a href="#regresion">regression</a> for each question, with one difference: the predictors are not observed.')),
        App.formula([{ t: 'x<sub>j</sub>', title: tx('Respuesta a la pregunta j', 'Answer to question j'), body: tx('Estandarizada.', 'Standardized.') }, '=', { t: 'λ<sub>j1</sub>F<sub>1</sub>', title: tx('Carga por factor 1', 'Loading times factor 1'), body: tx('Cuánto refleja la pregunta al primer factor.', 'How much the question reflects the first factor.') }, '+', { t: 'λ<sub>j2</sub>F<sub>2</sub>', title: tx('Carga por factor 2', 'Loading times factor 2'), body: tx('Cuánto refleja al segundo.', 'How much it reflects the second.') }, '+', { t: 'e<sub>j</sub>', title: tx('Parte única', 'Unique part'), body: tx('Lo propio de la pregunta más el error. Se supone sin relación con las demás.', 'What is specific to the question plus error. Assumed unrelated to the others.') }]),
        para(tx('Con factores correlacionados, las correlaciones que el modelo espera son <b>R = ΛΦΛ′ + Ψ</b>: cargas (Λ), correlaciones entre factores (Φ) y varianzas únicas (Ψ). Estimar es buscar las cargas que dejan esa matriz lo más cerca posible de la observada.', 'With correlated factors, the correlations the model expects are <b>R = ΛΦΛ′ + Ψ</b>: loadings (Λ), correlations between factors (Φ) and unique variances (Ψ). Estimating means finding the loadings that bring that matrix as close as possible to the observed one.')),
        para(tx('En esta página las cargas se estiman por <b>ejes principales iterados</b>. La otra opción habitual es máxima verosimilitud, que supone normalidad y entrega pruebas de ajuste.', 'On this page loadings are estimated by <b>iterated principal axes</b>. The other common option is maximum likelihood, which assumes normality and provides fit tests.'))] },

      { d: 3, min: 4, topic: tx('Análisis confirmatorio', 'Confirmatory analysis'), q: tx('¿Cómo pongo a prueba una estructura que ya conozco?', 'How do I test a structure I already know?'), body: () => [
        para(tx('El análisis <b>exploratorio</b> deja que cada pregunta cargue en todos los factores. El <b>confirmatorio</b> (AFC) fija de antemano qué pregunta va con qué factor, pone las demás cargas en cero y evalúa si los datos lo permiten.', '<b>Exploratory</b> analysis lets every question load on all factors. <b>Confirmatory</b> analysis (CFA) sets beforehand which question goes with which factor, fixes the other loadings at zero and evaluates whether the data allow it.')),
        table([tx('Índice de ajuste', 'Fit index'), tx('Qué compara', 'What it compares'), tx('Orientación', 'Guideline')], [
          ['χ²', tx('Correlaciones del modelo con las observadas', "The model's correlations with the observed ones"), tx('No significativo sería ideal, pero con muestras grandes casi siempre rechaza', 'Non-significant would be ideal, but with large samples it almost always rejects')],
          ['CFI / TLI', tx('El modelo con uno en que nada se relaciona', 'The model with one where nothing is related'), tx('Cerca de 0,95 o más', 'Close to 0.95 or more')],
          ['RMSEA', tx('Error de aproximación, según la complejidad del modelo', 'Approximation error, given model complexity'), tx('Cerca de 0,06 o menos', 'Close to 0.06 or less')],
          ['SRMR', tx('Residuo típico de las correlaciones', 'Typical residual of the correlations'), tx('Cerca de 0,08 o menos', 'Close to 0.08 or less')]]),
        para(tx('Estos valores vienen de simulaciones de Hu y Bentler (1999) y sus autores no los propusieron como fronteras rígidas. Mira también las cargas y los residuos.', 'These values come from simulations by Hu and Bentler (1999), whose authors did not propose them as rigid cutoffs. Look at the loadings and residuals as well.')),
        mistake(tx('hacer el exploratorio y el confirmatorio con los mismos casos: confirma lo que esos datos ya sugirieron. Usa otra muestra o divide la tuya.', 'running the exploratory and the confirmatory analysis on the same cases: it confirms what those data already suggested. Use another sample or split yours.'))] },

      { d: 3, min: 4, topic: tx('Invarianza', 'Invariance'), q: tx('¿Puedo comparar el promedio de una escala entre países?', "Can I compare a scale's mean across countries?"), body: () => [
        para(tx('Sólo si las preguntas <b>funcionan igual</b> en todos. Si "confiar en los tribunales" se entiende de otra forma en un país, la diferencia de promedios puede venir de la pregunta y no de la confianza. Esto se revisa con análisis confirmatorios cada vez más exigentes:', 'Only if the questions <b>work the same way</b> in all of them. If "trusting the courts" is understood differently in one country, the difference in means may come from the question and not from trust. This is checked with increasingly demanding confirmatory analyses:')),
        table([tx('Nivel', 'Level'), tx('Qué se iguala entre grupos', 'What is held equal across groups'), tx('Qué permite', 'What it allows')], [
          [tx('Configural', 'Configural'), tx('Las mismas preguntas en los mismos factores', 'The same questions on the same factors'), tx('Decir que el concepto se organiza igual', 'Saying the concept is organized the same way')],
          [tx('Métrica', 'Metric'), tx('Además, las cargas', 'Also the loadings'), tx('Comparar <b>relaciones</b>, como correlaciones y pendientes', 'Comparing <b>relationships</b>, such as correlations and slopes')],
          [tx('Escalar', 'Scalar'), tx('Además, los interceptos', 'Also the intercepts'), tx('Comparar <b>promedios</b>', 'Comparing <b>means</b>')]]),
        para(tx('Una orientación común es aceptar el nivel siguiente si el CFI baja 0,01 o menos. Con muchos países, la invarianza escalar completa casi nunca se cumple. Hay alternativas, como la invarianza parcial o el alineamiento.', 'A common guideline is to accept the next level if CFI drops by 0.01 or less. With many countries, full scalar invariance almost never holds. There are alternatives, such as partial invariance or alignment.')),
        para(tx('Lo mismo vale para comparar hombres y mujeres, generaciones o el mismo país en distintos años.', 'The same applies to comparing men and women, generations or the same country in different years.')),
        mistake(tx('hacer un ranking de países con el promedio de una escala sin haber revisado si es comparable.', 'ranking countries by the mean of a scale without having checked whether it is comparable.'))] },
    ];
  };
})();
