/* =========================================================
   Capa pedagógica:
   - Glosario de términos (con ejemplos según el tema).
   - Términos clicables que despliegan un cuadro explicativo.
   - Introducción conceptual de cada módulo ("Antes de empezar").
   - Índice del módulo ("En este módulo").
   El contenido de las introducciones vive en js/content.js.
   ========================================================= */
(function () {
  'use strict';
  const { h } = App;

  /** Marca un término del glosario dentro de un texto HTML. */
  const G = (key, label) => `<button type="button" class="gl" data-g="${key}">${label}</button>`;

  // ---------- Glosario ----------
  // body puede ser string o función (T) => string, para ejemplos según el tema.
  const GLOSSARY = {
    'variable': { t: tx('Variable', 'Variable'), b: (T) => tx(`Una característica que cambia de un caso a otro. Ej.: ${T.y.name} o ${T.cat1.name}. Pueden ser <b>numéricas</b> (se miden en una escala) o <b>categóricas</b> (indican a qué grupo pertenece cada caso).`, `A characteristic that changes from one case to another. E.g.: ${T.y.name} or ${T.cat1.name}. Variables can be <b>numeric</b> (measured on a scale) or <b>categorical</b> (indicating which group each case belongs to).`), see: ['datos', 'distribuciones'] },
    'unidad': { t: tx('Unidad de análisis', 'Unit of analysis'), b: (T) => tx(`El "qué" o "quién" que se estudia y sobre el cual se miden las variables. Aquí, cada ${T.pop.unit}. En otros estudios pueden ser hogares, países, municipios o escuelas.`, `The "what" or "who" being studied, on which the variables are measured. Here, each ${T.pop.unit}. In other studies it can be households, countries, municipalities or schools.`), see: ['muestreo'] },
    'nivel-medicion': { t: tx('Nivel de medición', 'Level of measurement'), b: tx('Lo que significan los valores de una variable: sólo nombres (nominal), un orden (ordinal), distancias iguales (intervalo) o cantidades con un cero real (razón).', 'What the values of a variable mean: only names (nominal), an order (ordinal), equal distances (interval) or quantities with a true zero (ratio).'), see: ['datos'] },
    'frecuencia': { t: tx('Frecuencia', 'Frequency'), b: tx('Cuántos casos hay en cada categoría. La absoluta es el conteo; la relativa, el porcentaje; la acumulada suma las categorías anteriores.', 'How many cases there are in each category. Absolute is the count; relative, the percentage; cumulative adds up the previous categories.'), see: ['datos'] },
    'validez': { t: tx('Validez', 'Validity'), b: tx('Grado en que una medición capta lo que dice medir, y no otra cosa.', 'The degree to which a measurement captures what it claims to measure, and not something else.'), see: ['datos'] },
    'confiabilidad': { t: tx('Confiabilidad', 'Reliability'), b: tx('Grado en que una medición da resultados parecidos al repetirse en las mismas condiciones.', 'The degree to which a measurement gives similar results when repeated under the same conditions.'), see: ['datos'] },
    'perdidos': { t: tx('Datos perdidos', 'Missing data'), b: tx('Valores que faltan en la base. Importa cuántos son y por qué faltan: si no es al azar, pueden sesgar el resultado.', 'Values missing from the dataset. It matters how many there are and why: if they are not missing at random, they can bias the result.'), see: ['datos'] },
    'distribucion': { t: tx('Distribución', 'Distribution'), b: tx('La forma en que se reparten los valores de una variable: cuáles son frecuentes, cuáles raros, dónde está el centro y cuánto se dispersan. Se suele mirar con un histograma.', 'How the values of a variable are spread out: which are common, which are rare, where the center is and how dispersed they are. It is usually examined with a histogram.'), see: ['distribuciones'] },
    'media': { t: tx('Media (promedio)', 'Mean (average)'), b: tx('Suma de todos los valores dividida por el número de casos. Es el "centro de gravedad" de la distribución. Es sensible a valores extremos: unos pocos ingresos muy altos pueden subirla mucho.', 'The sum of all values divided by the number of cases. It is the "center of gravity" of the distribution. It is sensitive to extreme values: a few very high incomes can pull it up a lot.'), see: ['distribuciones'] },
    'mediana': { t: tx('Mediana', 'Median'), b: tx('El valor que deja a la mitad de los casos por debajo y a la otra mitad por encima. Es robusta a valores extremos, por eso se prefiere para variables asimétricas como el ingreso.', 'The value that leaves half of the cases below and the other half above. It is robust to extreme values, which is why it is preferred for skewed variables such as income.'), see: ['distribuciones'] },
    'histograma': { t: tx('Histograma', 'Histogram'), b: tx('Gráfico que divide los valores en tramos del mismo ancho y dibuja una barra por tramo. La altura indica cuántos casos hay.', 'A chart that divides the values into intervals of equal width and draws one bar per interval. The height shows how many cases there are.'), see: ['distribuciones'] },
    'moda': { t: tx('Moda', 'Mode'), b: tx('El valor o la categoría que más se repite. Es la única medida de centro que sirve para variables nominales.', 'The value or category that appears most often. It is the only measure of center that works for nominal variables.'), see: ['distribuciones'] },
    'percentil': { t: tx('Percentil', 'Percentile'), b: tx('El valor que deja por debajo a cierto porcentaje de los casos. El percentil 80 deja al 80% por debajo. No es un porcentaje de logro.', 'The value that leaves a certain percentage of cases below it. The 80th percentile leaves 80% below. It is not a percent score.'), see: ['distribuciones'] },
    'cuartil': { t: tx('Cuartil', 'Quartile'), b: tx('Los tres valores que dividen los casos ordenados en cuatro partes iguales: Q1 (percentil 25), Q2 (la mediana) y Q3 (percentil 75).', 'The three values that divide the sorted cases into four equal parts: Q1 (25th percentile), Q2 (the median) and Q3 (75th percentile).'), see: ['distribuciones'] },
    'ric': { t: tx('Rango intercuartílico (RIC)', 'Interquartile range (IQR)'), b: tx('La distancia entre Q3 y Q1: el ancho de la mitad central de los casos. No le afectan los valores extremos.', 'The distance between Q3 and Q1: the width of the middle half of the cases. It is not affected by extreme values.'), see: ['distribuciones'] },
    'boxplot': { t: tx('Boxplot (diagrama de caja)', 'Boxplot'), b: tx('Gráfico que resume una distribución con la mediana (línea), la mitad central (caja), los casos no extremos (bigotes) y los atípicos (puntos).', 'A chart that summarizes a distribution with the median (line), the middle half (box), the non-extreme cases (whiskers) and the outliers (dots).'), see: ['distribuciones'] },
    'asimetria': { t: tx('Asimetría', 'Skewness'), b: tx('Cuando un lado de la distribución se estira más que el otro. El nombre lo da la cola larga: a la derecha (como el ingreso) o a la izquierda.', 'When one side of the distribution stretches further than the other. The long tail gives the name: to the right (like income) or to the left.'), see: ['distribuciones'] },
    'atipico': { t: tx('Valor atípico (outlier)', 'Outlier'), b: tx('Un caso muy alejado del resto. En un boxplot, el que queda a más de 1,5 veces el RIC de la caja. Puede ser un error o un caso real: hay que revisarlo.', 'A case far away from the rest. In a boxplot, one that lies more than 1.5 times the IQR from the box. It may be an error or a real case: it needs to be checked.'), see: ['distribuciones'] },
    'desviacion': { t: tx('Desviación estándar', 'Standard deviation'), b: tx('La distancia típica entre cada valor y la media, en las mismas unidades de la variable. Una desviación estándar pequeña indica casos parecidos entre sí; una grande, mucha heterogeneidad.', 'The typical distance between each value and the mean, in the same units as the variable. A small standard deviation means similar cases; a large one, a lot of heterogeneity.'), see: ['distribuciones'] },
    'varianza': { t: tx('Varianza', 'Variance'), b: tx('La desviación estándar al cuadrado. Es menos intuitiva (sus unidades están al cuadrado), pero es la "moneda" con la que trabajan muchas técnicas: ANOVA, R², modelos multinivel.', 'The standard deviation squared. It is less intuitive (its units are squared), but it is the "currency" many techniques work with: ANOVA, R², multilevel models.'), see: ['anova', 'multinivel'] },
    'z': { t: tx('Puntaje z (estandarizado)', 'z-score (standardized)'), b: tx('Cuántas desviaciones estándar se aleja un caso de la media: z = (x − media) / DE. Permite comparar variables medidas en unidades distintas.', 'How many standard deviations a case lies from the mean: z = (x − mean) / SD. It allows comparing variables measured in different units.'), see: ['normal'] },
    'normal': { t: tx('Distribución normal', 'Normal distribution'), b: tx('La "campana de Gauss": simétrica, con la mayoría de los casos cerca de la media. Regla práctica: ~68% de los casos a ±1 DE, ~95% a ±2 DE. Muchas pruebas estadísticas se basan en ella.', 'The "bell curve": symmetric, with most cases near the mean. Rule of thumb: ~68% of cases within ±1 SD, ~95% within ±2 SD. Many statistical tests are based on it.'), see: ['normal'] },
    'poblacion': { t: tx('Población', 'Population'), b: (T) => tx(`El conjunto completo sobre el que queremos concluir: ${T.pop.who}. Sus características (parámetros) casi nunca se conocen directamente.`, `The complete set we want to draw conclusions about: ${T.pop.who}. Its characteristics (parameters) are almost never known directly.`), see: ['muestreo'] },
    'muestra': { t: tx('Muestra', 'Sample'), b: tx('El subconjunto de la población que efectivamente observamos. Si es aleatoria, permite estimar la población y cuantificar el error de esa estimación.', 'The subset of the population we actually observe. If it is random, it allows us to estimate the population and quantify the error of that estimate.'), see: ['muestreo'] },
    'parametro': { t: tx('Parámetro', 'Parameter'), b: tx('Una característica de la población (μ, σ, π, β...). Es fijo pero desconocido. Se escribe con letras griegas.', 'A characteristic of the population (μ, σ, π, β...). It is fixed but unknown. It is written with Greek letters.'), see: ['muestreo'] },
    'estadistico': { t: tx('Estadístico', 'Statistic'), b: tx('Un número calculado con los datos de la muestra (x̄, s, p̂, b...). Cambia de muestra en muestra y se usa para estimar un parámetro.', 'A number calculated from the sample data (x̄, s, p̂, b...). It changes from sample to sample and is used to estimate a parameter.'), see: ['muestreo'] },
    'aleatorio': { t: tx('Muestreo aleatorio', 'Random sampling'), b: tx('Selección donde cada caso de la población tiene una probabilidad conocida (y, en el caso simple, igual) de ser elegido. Es lo que permite generalizar de la muestra a la población.', 'A selection where each case in the population has a known (and, in the simple case, equal) probability of being chosen. It is what allows generalizing from the sample to the population.'), see: ['muestreo'] },
    'dist-muestral': { t: tx('Distribución muestral', 'Sampling distribution'), b: tx('La distribución que tendría un estadístico (por ejemplo, la media) si repitiéramos el muestreo muchísimas veces. Es la base de toda la inferencia: nos dice cuánto puede variar una estimación por azar.', 'The distribution a statistic (for example, the mean) would have if we repeated the sampling a great many times. It is the basis of all inference: it tells us how much an estimate can vary by chance.'), see: ['muestreo', 'logica'] },
    'error-estandar': { t: tx('Error estándar', 'Standard error'), b: tx('La desviación estándar de la distribución muestral: cuánto varía típicamente una estimación de una muestra a otra. Disminuye con el tamaño de muestra (σ/√n). No confundir con la desviación estándar de los datos.', 'The standard deviation of the sampling distribution: how much an estimate typically varies from one sample to another. It decreases with sample size (σ/√n). Not to be confused with the standard deviation of the data.'), see: ['muestreo'] },
    'tcl': { t: tx('Teorema central del límite', 'Central limit theorem'), b: tx('Con muestras suficientemente grandes, la media muestral se distribuye aproximadamente normal, aunque la variable original no lo sea. Por eso la normal aparece en tantas pruebas.', 'With large enough samples, the sample mean is approximately normally distributed even if the original variable is not. That is why the normal distribution shows up in so many tests.'), see: ['muestreo'] },
    'ic': { t: tx('Intervalo de confianza', 'Confidence interval'), b: tx('Un rango de valores plausibles para un parámetro. Un IC al 95% se construye con un método que, aplicado a muchas muestras, contendría el valor verdadero en el 95% de ellas.', 'A range of plausible values for a parameter. A 95% CI is built with a method that, applied to many samples, would contain the true value in 95% of them.'), see: ['intervalos'] },
    'margen-error': { t: tx('Margen de error', 'Margin of error'), b: tx('Cuánto se suma y se resta a una estimación para formar su intervalo de confianza. Al 95%, es 1,96 veces el error estándar. Sólo mide el azar del muestreo, no los sesgos.', 'How much is added to and subtracted from an estimate to form its confidence interval. At 95%, it is 1.96 times the standard error. It only measures the randomness of sampling, not bias.'), see: ['intervalos', 'muestreo'] },
    'sesgo': { t: tx('Sesgo', 'Bias'), b: tx('Error que empuja siempre hacia el mismo lado, por ejemplo cuando cierto grupo no pudo ser encuestado. No se corrige aumentando la muestra.', 'An error that always pushes in the same direction, for example when a certain group could not be surveyed. It is not corrected by increasing the sample.'), see: ['muestreo'] },
    'estratos': { t: tx('Estratos y conglomerados', 'Strata and clusters'), b: tx('Un estrato es un grupo de la población dentro del cual siempre se sortean casos. Un conglomerado es un grupo que se sortea completo, como una escuela o una manzana.', 'A stratum is a population group within which cases are always drawn. A cluster is a group that is drawn as a whole, such as a school or a block.'), see: ['muestreo'] },
    'ponderador': { t: tx('Ponderador', 'Survey weight'), b: tx('Número que indica cuánto pesa cada caso en el resultado, para corregir grupos sobrerrepresentados o subrepresentados en la muestra.', 'A number indicating how much each case counts in the result, to correct for groups that are over- or underrepresented in the sample.'), see: ['muestreo'] },
    'bootstrap': { t: tx('Bootstrap', 'Bootstrap'), b: tx('Método para medir la incertidumbre que saca muchas remuestras, con reposición, de la propia muestra y mira cuánto cambia el resultado.', 'A method for measuring uncertainty that takes many resamples, with replacement, from the sample itself and sees how much the result changes.'), see: ['intervalos'] },
    'proporcion': { t: tx('Proporción', 'Proportion'), b: tx('La fracción de casos que tienen una característica (entre 0 y 1, o entre 0% y 100%). Leída como probabilidad: la chance de que un caso elegido al azar la tenga.', 'The fraction of cases that have a characteristic (between 0 and 1, or between 0% and 100%). Read as a probability: the chance that a randomly chosen case has it.'), see: ['proporciones'] },
    'condicional': { t: tx('Probabilidad condicional', 'Conditional probability'), b: tx('La probabilidad de un evento sabiendo que ocurrió otro: P(A | B). En una tabla, se calcula dentro de una fila o columna, no sobre el total.', 'The probability of an event given that another one occurred: P(A | B). In a table, it is calculated within a row or column, not over the total.'), see: ['proporciones'] },
    'independencia': { t: tx('Independencia', 'Independence'), b: tx('Dos variables son independientes si saber el valor de una no cambia la probabilidad de la otra: P(A | B) = P(A). La prueba χ² evalúa esta idea.', 'Two variables are independent if knowing the value of one does not change the probability of the other: P(A | B) = P(A). The χ² test evaluates this idea.'), see: ['proporciones', 'chi'] },
    'bayes': { t: tx('Teorema de Bayes', 'Bayes’ theorem'), b: tx('Permite pasar de P(B | A) a P(A | B) tomando en cuenta qué tan común es A. Explica por qué un test positivo puede ser casi siempre falso si la condición es rara.', 'Lets you go from P(B | A) to P(A | B) by taking into account how common A is. It explains why a positive test can be almost always wrong if the condition is rare.'), see: ['proporciones'] },
    'riesgo-relativo': { t: tx('Riesgo relativo', 'Relative risk'), b: tx('La probabilidad de un grupo dividida por la de otro. Si es 2, el evento es el doble de probable en el primero.', 'The probability in one group divided by that in another. If it is 2, the event is twice as likely in the first.'), see: ['proporciones'] },
    'binomial': { t: tx('Distribución binomial', 'Binomial distribution'), b: tx('La probabilidad de obtener cada número posible de "sí" al repetir n veces, de forma independiente, algo con probabilidad p.', 'The probability of getting each possible number of "yes" results when something with probability p is repeated n times independently.'), see: ['proporciones'] },
    'simpson': { t: tx('Paradoja de Simpson', 'Simpson’s paradox'), b: tx('Cuando una relación se invierte al separar los datos por una tercera variable. Es una señal de confusión.', 'When a relationship reverses once the data are split by a third variable. It is a sign of confounding.'), see: ['proporciones'] },
    'h0': { t: tx('Hipótesis nula (H₀)', 'Null hypothesis (H₀)'), b: tx('La afirmación de "no efecto" o "no diferencia" que se pone a prueba. Nunca se demuestra: sólo se rechaza o no se rechaza.', 'The statement of "no effect" or "no difference" that is put to the test. It is never proven: it is only rejected or not rejected.'), see: ['logica'] },
    'h1': { t: tx('Hipótesis alternativa (H₁)', 'Alternative hypothesis (H₁)'), b: tx('Lo que el investigador sospecha: que sí hay diferencia o relación. Puede ser direccional ("mayor que") o no direccional ("distinto de").', 'What the researcher suspects: that there is a difference or relationship. It can be directional ("greater than") or non-directional ("different from").'), see: ['logica'] },
    'valor-p': { t: tx('Valor p', 'p-value'), b: tx('La probabilidad de obtener un resultado tan extremo como el observado, o más, <b>si H₀ fuera cierta</b>. No es la probabilidad de que H₀ sea cierta ni mide la importancia del efecto.', 'The probability of obtaining a result as extreme as the one observed, or more, <b>if H₀ were true</b>. It is not the probability that H₀ is true, nor does it measure the importance of the effect.'), see: ['logica'] },
    'alfa': { t: tx('Nivel de significancia (α)', 'Significance level (α)'), b: tx('El umbral que fijamos antes de mirar los datos (usualmente 0,05). Si p < α, rechazamos H₀. Es también la probabilidad de error tipo I que aceptamos.', 'The threshold we set before looking at the data (usually 0.05). If p < α, we reject H₀. It is also the probability of a type I error we are willing to accept.'), see: ['logica'] },
    'tipo1': { t: tx('Error tipo I (falso positivo)', 'Type I error (false positive)'), b: tx('Rechazar H₀ cuando en realidad es cierta: "ver" un efecto que no existe. Su probabilidad es α.', 'Rejecting H₀ when it is actually true: "seeing" an effect that does not exist. Its probability is α.'), see: ['logica'] },
    'tipo2': { t: tx('Error tipo II (falso negativo)', 'Type II error (false negative)'), b: tx('No rechazar H₀ cuando es falsa: no detectar un efecto que sí existe. Es frecuente con muestras pequeñas.', 'Failing to reject H₀ when it is false: not detecting an effect that does exist. It is common with small samples.'), see: ['logica'] },
    'potencia': { t: tx('Potencia estadística', 'Statistical power'), b: tx('La probabilidad de detectar un efecto que existe (1 − β). Aumenta con el tamaño del efecto, el tamaño de muestra y α. Se busca al menos 80% al diseñar un estudio.', 'The probability of detecting an effect that exists (1 − β). It increases with effect size, sample size and α. At least 80% is sought when designing a study.'), see: ['logica'] },
    'efecto': { t: tx('Tamaño del efecto', 'Effect size'), b: tx('Qué tan grande es una diferencia o relación, independientemente del tamaño de muestra (d de Cohen, V de Cramér, r, η², OR...). Complementa al valor p, que sólo indica si el efecto es distinguible del azar.', "How large a difference or relationship is, regardless of sample size (Cohen's d, Cramér's V, r, η², OR...). It complements the p-value, which only indicates whether the effect is distinguishable from chance."), see: ['ttest', 'chi'] },
    'gl': { t: tx('Grados de libertad', 'Degrees of freedom'), b: tx('Cuánta información "libre" queda para estimar la variabilidad, después de estimar otros parámetros. Determinan la forma exacta de las distribuciones t, χ² y F.', 'How much "free" information is left to estimate variability after estimating other parameters. They determine the exact shape of the t, χ² and F distributions.'), see: ['ttest', 'chi', 'anova'] },
    'prueba': { t: tx('Estadístico de prueba', 'Test statistic'), b: tx('Un número que resume qué tan lejos están los datos de lo que predice H₀ (t, χ², F, z). Casi siempre tiene la forma (observado − esperado) / error estándar.', 'A number that summarizes how far the data are from what H₀ predicts (t, χ², F, z). It almost always has the form (observed − expected) / standard error.'), see: ['logica'] },
    'esperada': { t: tx('Frecuencia esperada', 'Expected frequency'), b: tx('En una tabla de contingencia, la cantidad de casos que habría en cada celda si las variables fueran independientes: total de fila × total de columna ÷ n.', 'In a contingency table, the number of cases each cell would have if the variables were independent: row total × column total ÷ n.'), see: ['chi'] },
    'bilateral': { t: tx('Prueba de una o dos colas', "One- or two-tailed test"), b: tx('Con dos colas se buscan diferencias en cualquier dirección; con una, sólo en la anunciada de antemano. Lo habitual es usar dos.', "With two tails, differences in either direction are sought; with one, only in the direction announced beforehand. Two is the usual choice."), see: ['logica'] },
    'multiples': { t: tx('Comparaciones múltiples', "Multiple comparisons"), b: tx('Hacer muchas pruebas aumenta la probabilidad de alguna falsa alarma. Se corrige con métodos como Bonferroni, Holm o Tukey.', "Running many tests increases the probability of some false alarm. It is corrected with methods such as Bonferroni, Holm or Tukey."), see: ['logica'] },
    'permutacion': { t: tx('Prueba de permutación', "Permutation test"), b: tx('Reparte las etiquetas de grupo al azar muchas veces para ver qué diferencias produce el azar, sin usar una curva teórica.', "It reassigns group labels at random many times to see which differences chance produces, without using a theoretical curve."), see: ['logica'] },
    'pareada': { t: tx('Prueba t pareada', "Paired t-test"), b: tx('Compara dos mediciones de los mismos casos, mirando el cambio de cada uno.', "It compares two measurements of the same cases, looking at the change in each one."), see: ['ttest'] },
    'cohen': { t: tx('d de Cohen', "Cohen's d"), b: tx('Diferencia entre dos medias expresada en desviaciones estándar.', "Difference between two means expressed in standard deviations."), see: ['ttest'] },
    'cramer': { t: tx('V de Cramér', "Cramér's V"), b: tx('Fuerza de la asociación entre dos variables categóricas, de 0 (ninguna) a 1 (total).', "Strength of the association between two categorical variables, from 0 (none) to 1 (total)."), see: ['chi'] },
    'spearman': { t: tx('Correlación de Spearman', "Spearman correlation"), b: tx('Correlación calculada con las posiciones de los casos en vez de sus valores. Sirve con datos ordinales o relaciones curvas que siempre suben o siempre bajan.', "Correlation calculated from the positions of cases rather than their values. Useful with ordinal data or curved relationships that always rise or always fall."), see: ['correlacion'] },
    'ecologica': { t: tx('Falacia ecológica', "Ecological fallacy"), b: tx('Concluir algo sobre personas a partir de datos de grupos, como países o comunas.', "Drawing conclusions about people from group data, such as countries or districts."), see: ['correlacion'] },
    'posthoc': { t: tx('Comparaciones post hoc', "Post hoc comparisons"), b: tx('Comparaciones entre parejas de grupos que se hacen después de un ANOVA, corregidas por su número.', "Comparisons between pairs of groups made after an ANOVA, corrected for their number."), see: ['anova'] },
    'rango': { t: tx('Rango o puesto', "Rank"), b: tx('Lugar que ocupa un caso al ordenar los datos de menor a mayor. Los empates comparten el promedio de sus puestos.', "Place a case takes when the data are ordered from smallest to largest. Ties share the average of their ranks."), see: ['noparam'] },
    'noparametrica': { t: tx('Prueba no paramétrica', "Nonparametric test"), b: tx('Prueba que no supone una forma particular para los datos, como la normal. Las más usadas trabajan con rangos.', "A test that does not assume a particular shape for the data, such as the normal. The most common ones work with ranks."), see: ['noparam'] },
    'mannwhitney': { t: tx('Mann-Whitney', "Mann-Whitney"), b: tx('Compara dos grupos distintos por medio de los puestos de sus casos. También se llama suma de rangos de Wilcoxon.', "It compares two different groups through the ranks of their cases. Also called the Wilcoxon rank-sum test."), see: ['noparam'] },
    'wilcoxon': { t: tx('Wilcoxon de rangos con signo', "Wilcoxon signed-rank"), b: tx('Compara dos mediciones de las mismas personas, ordenando el tamaño de sus cambios.', "It compares two measurements of the same people by ranking the size of their changes."), see: ['noparam'] },
    'kruskal': { t: tx('Kruskal-Wallis', "Kruskal-Wallis"), b: tx('Compara tres o más grupos distintos por medio de los puestos de sus casos.', "It compares three or more different groups through the ranks of their cases."), see: ['noparam'] },
    'superioridad': { t: tx('Probabilidad de superioridad', "Probability of superiority"), b: tx('Al elegir al azar un caso de cada grupo, probabilidad de que el del segundo sea mayor. 50% indica que no hay diferencia.', "When picking one case at random from each group, the probability that the one from the second is larger. 50% means no difference."), see: ['noparam'] },
    'relevante': { t: tx('Diferencia mínima relevante', "Smallest relevant difference"), b: tx('La diferencia más pequeña que valdría la pena en la práctica. Se define antes de ver los datos.', "The smallest difference that would be worthwhile in practice. It is defined before seeing the data."), see: ['efecto'] },
    'metaanalisis': { t: tx('Metaanálisis', "Meta-analysis"), b: tx('Combina los tamaños del efecto de varios estudios sobre una misma pregunta, con más peso para los más precisos.', "It combines the effect sizes of several studies on the same question, giving more weight to the more precise ones."), see: ['efecto'] },
    'sesgo-pub': { t: tx('Sesgo de publicación', "Publication bias"), b: tx('Los estudios con resultados significativos se publican más, por lo que la literatura tiende a exagerar los efectos.', "Studies with significant results are published more often, so the literature tends to exaggerate effects."), see: ['efecto'] },
    'deff': { t: tx('Efecto de diseño', "Design effect"), b: tx('Cuánto hay que aumentar una muestra cuando se eligen grupos completos, como cursos o barrios, en vez de personas al azar.', "How much a sample must be increased when entire groups, such as classes or neighborhoods, are chosen instead of random people."), see: ['efecto'] },
    'extrapolar': { t: tx('Extrapolar', "Extrapolate"), b: tx('Predecir para valores que están fuera del rango de los datos observados. Nada asegura que la relación continúe igual.', "Predicting for values outside the range of the observed data. Nothing guarantees that the relationship stays the same."), see: ['regsimple'] },
    'regresion-media': { t: tx('Regresión a la media', "Regression to the mean"), b: tx('Los casos extremos en una medición tienden a estar más cerca del promedio en la siguiente, aunque nada haya cambiado.', "Extreme cases on one measurement tend to be closer to the average on the next, even if nothing has changed."), see: ['regsimple'] },
    'omitida': { t: tx('Sesgo por variable omitida', "Omitted variable bias"), b: tx('Error en un coeficiente por dejar fuera del modelo una variable relacionada con el predictor y con el resultado.', "Error in a coefficient caused by leaving out of the model a variable related to both the predictor and the outcome."), see: ['regresion'] },
    'mediador': { t: tx('Variable mediadora', "Mediator"), b: tx('Variable por la que pasa parte del efecto de X en Y. Al controlarla, se borra esa parte del efecto.', "A variable through which part of the effect of X on Y passes. Controlling for it erases that part of the effect."), see: ['regresion'] },
    'colisionador': { t: tx('Colisionador', "Collider"), b: tx('Variable en la que influyen tanto X como Y. Controlar por ella crea una relación que no existe.', "A variable influenced by both X and Y. Controlling for it creates a relationship that does not exist."), see: ['regresion'] },
    'correlacion': { t: tx('Correlación (r de Pearson)', "Correlation (Pearson's r)"), b: tx('Mide la fuerza y dirección de la relación <b>lineal</b> entre dos variables numéricas, entre −1 y +1. r² indica la proporción de variación compartida.', 'Measures the strength and direction of the <b>linear</b> relationship between two numeric variables, from −1 to +1. r² indicates the proportion of shared variation.'), see: ['correlacion'] },
    'causalidad': { t: tx('Correlación y causalidad', 'Correlation and causation'), b: tx('Que dos variables se muevan juntas no implica que una cause la otra. Puede haber causalidad inversa, una tercera variable que influye en ambas, o simple coincidencia. Establecer causalidad requiere diseño (experimentos, cuasi-experimentos) o supuestos fuertes.', 'Two variables moving together does not mean one causes the other. There may be reverse causation, a third variable influencing both, or simple coincidence. Establishing causation requires design (experiments, quasi-experiments) or strong assumptions.'), see: ['correlacion', 'regresion'] },
    'confusion': { t: tx('Variable de confusión', 'Confounding variable'), b: (T) => tx(`Una tercera variable que influye en el predictor y en el resultado a la vez, creando una relación aparente. Ej.: el nivel socioeconómico podría influir tanto en ${T.xs[0].short} como en ${T.y.short}. La regresión múltiple permite "controlarla" si se mide.`, `A third variable that influences both the predictor and the outcome, creating an apparent relationship. E.g.: socioeconomic status could influence both ${T.xs[0].short} and ${T.y.short}. Multiple regression allows "controlling for it" if it is measured.`), see: ['regresion'] },
    'mco': { t: tx('Mínimos cuadrados ordinarios (MCO)', 'Ordinary least squares (OLS)'), b: tx('El método estándar para estimar una regresión lineal: elige la recta que hace mínima la suma de los residuos al cuadrado. En inglés, OLS.', 'The standard method to estimate a linear regression: it chooses the line that minimizes the sum of squared residuals.'), see: ['regsimple'] },
    'residuo': { t: tx('Residuo', 'Residual'), b: tx('La diferencia entre el valor observado y el predicho por el modelo (y − ŷ). Representa lo que el modelo no logra explicar de cada caso. Su análisis es la base del diagnóstico.', 'The difference between the observed value and the one predicted by the model (y − ŷ). It represents what the model cannot explain about each case. Analyzing residuals is the basis of diagnostics.'), see: ['regsimple', 'supuestos'] },
    'r2': { t: tx('R² (coeficiente de determinación)', 'R² (coefficient of determination)'), b: tx('La proporción de la variación de la variable dependiente que el modelo explica (0 a 1). En ciencias sociales son comunes valores entre 0,1 y 0,4: el comportamiento humano depende de muchísimos factores.', 'The proportion of the variation in the dependent variable that the model explains (0 to 1). In the social sciences, values between 0.1 and 0.4 are common: human behavior depends on a great many factors.'), see: ['regsimple', 'regresion'] },
    'coeficiente': { t: tx('Coeficiente de regresión (β)', 'Regression coefficient (β)'), b: tx('El cambio promedio esperado en la variable dependiente por cada unidad adicional del predictor. En regresión múltiple, manteniendo constantes los demás predictores.', 'The expected average change in the dependent variable for each additional unit of the predictor. In multiple regression, holding the other predictors constant.'), see: ['regsimple', 'regresion'] },
    'dependiente': { t: tx('Variable dependiente', 'Dependent variable'), b: tx('La que queremos explicar o predecir (Y). También: variable respuesta, resultado o "outcome".', 'The one we want to explain or predict (Y). Also called response variable or outcome.'), see: ['regsimple'] },
    'independiente': { t: tx('Variable independiente', 'Independent variable'), b: tx('La que usamos para explicar (X). También: predictor, variable explicativa o covariable.', 'The one we use to explain (X). Also called predictor, explanatory variable or covariate.'), see: ['regsimple'] },
    'dummy': { t: tx('Variable dicotómica (dummy)', 'Dummy variable'), b: tx('Una variable que vale 1 o 0 para indicar pertenencia a un grupo. Su coeficiente es la diferencia promedio entre ese grupo y la categoría de referencia.', 'A variable that equals 1 or 0 to indicate membership in a group. Its coefficient is the average difference between that group and the reference category.'), see: ['regresion', 'anova'] },
    'referencia': { t: tx('Categoría de referencia', 'Reference category'), b: tx('La categoría omitida al crear dummies (o en un logit multinomial). Todos los coeficientes se interpretan como comparaciones contra ella.', 'The category left out when creating dummies (or in a multinomial logit). All coefficients are interpreted as comparisons against it.'), see: ['regresion', 'multinomial'] },
    'control': { t: tx('Controlar por (ceteris paribus)', 'Controlling for (ceteris paribus)'), b: tx('Comparar casos que tienen los mismos valores en las demás variables del modelo. El coeficiente de X en una regresión múltiple es su efecto "manteniendo todo lo demás constante".', 'Comparing cases that have the same values on the other variables in the model. The coefficient of X in a multiple regression is its effect "holding everything else constant".'), see: ['regresion'] },
    'modanidados': { t: tx('Modelos anidados', "Nested models"), b: tx('Dos modelos en que uno contiene todas las variables del otro y algunas más. Se comparan con una prueba F. No confundir con datos anidados.', "Two models in which one contains all the variables of the other and some more. They are compared with an F-test. Not to be confused with nested data."), see: ['modelos'] },
    'aic': { t: tx('AIC y BIC', "AIC and BIC"), b: tx('Medidas para comparar modelos: suman el desajuste y un castigo por cada variable. Menos es mejor, y sólo importa la diferencia entre modelos.', "Measures for comparing models: they add up the misfit and a penalty for each variable. Lower is better, and only the difference between models matters."), see: ['modelos'] },
    'sobreajuste': { t: tx('Sobreajuste', "Overfitting"), b: tx('Cuando un modelo aprende también el azar de la muestra. Describe muy bien esos datos y mal los nuevos.', "When a model also learns the randomness of the sample. It describes those data very well and new data badly."), see: ['modelos'] },
    'stepwise': { t: tx('Selección automática (stepwise)', "Automatic selection (stepwise)"), b: tx('Procedimiento que agrega o quita variables según su valor p. Produce valores p engañosos y no se recomienda para explicar.', "A procedure that adds or removes variables according to their p-value. It produces misleading p-values and is not recommended for explaining."), see: ['modelos'] },
    'imputacion': { t: tx('Imputación múltiple', "Multiple imputation"), b: tx('Completar los datos que faltan varias veces con valores probables, estimar en cada versión y combinar los resultados.', "Filling in the missing data several times with plausible values, estimating in each version and combining the results."), see: ['modelos'] },
    'validacioncruzada': { t: tx('Validación cruzada', "Cross-validation"), b: tx('Medir el error de un modelo prediciendo partes de los datos que no se usaron para estimarlo.', "Measuring a model's error by predicting parts of the data that were not used to estimate it."), see: ['modelos'] },
    'contrafactual': { t: tx('Contrafactual', "Counterfactual"), b: tx('Lo que habría ocurrido con la misma persona o lugar si la causa hubiera sido distinta. No se puede observar.', "What would have happened to the same person or place if the cause had been different. It cannot be observed."), see: ['causalidad'] },
    'asignacion': { t: tx('Asignación aleatoria', "Random assignment"), b: tx('Decidir por sorteo quién recibe la causa. Hace que los grupos sean comparables. No es lo mismo que elegir la muestra al azar.', "Deciding by lottery who receives the cause. It makes the groups comparable. It is not the same as choosing the sample at random."), see: ['causalidad'] },
    'seleccion': { t: tx('Sesgo de selección', "Selection bias"), b: tx('Error que aparece cuando los casos estudiados se eligieron, o se quedaron, por algo relacionado con el resultado.', "Error that appears when the cases studied were chosen, or remained, because of something related to the outcome."), see: ['causalidad'] },
    'validezinterna': { t: tx('Validez interna y externa', "Internal and external validity"), b: tx('Interna: el cambio se debe a la causa estudiada. Externa: el resultado se repetiría con otras personas o lugares.', "Internal: the change is due to the cause studied. External: the result would be repeated with other people or places."), see: ['causalidad'] },
    'dif-dif': { t: tx('Diferencias en diferencias', "Difference-in-differences"), b: tx('Comparar el cambio de un grupo que recibió una política con el cambio de otro que no la recibió.', "Comparing the change in a group that received a policy with the change in another that did not."), see: ['causalidad'] },
    'discontinua': { t: tx('Regresión discontinua', "Regression discontinuity"), b: tx('Comparar casos justo a ambos lados de un corte que decide quién recibe un beneficio.', "Comparing cases just on either side of a cutoff that decides who receives a benefit."), see: ['causalidad'] },
    'instrumental': { t: tx('Variable instrumental', "Instrumental variable"), b: tx('Algo externo que cambia la causa y que sólo por esa vía influye en el resultado, como un sorteo de cupos.', "Something external that changes the cause and influences the outcome only through it, such as a lottery for places."), see: ['causalidad'] },
    'interaccion': { t: tx('Interacción (moderación)', 'Interaction (moderation)'), b: tx('Cuando el efecto de una variable depende del valor de otra. Se modela incluyendo el producto de ambas (X × Z).', 'When the effect of one variable depends on the value of another. It is modeled by including the product of both (X × Z).'), see: ['interacciones'] },
    'centrar': { t: tx('Centrar una variable', 'Centering a variable'), b: tx('Restarle un valor de referencia (normalmente su media). No cambia el modelo, pero hace que el intercepto y los efectos principales se interpreten en ese valor y no en 0.', 'Subtracting a reference value (usually its mean). It does not change the model, but makes the intercept and main effects interpretable at that value instead of at 0.'), see: ['interacciones'] },
    'cuadratico': { t: tx('Término cuadrático', "Quadratic term"), b: tx('El cuadrado de un predictor, que se agrega al modelo para que la relación pueda curvarse y tener un punto máximo o mínimo.', "The square of a predictor, added to the model so that the relationship can curve and have a maximum or minimum point."), see: ['formas'] },
    'logaritmo': { t: tx('Logaritmo', "Logarithm"), b: tx('Transformación que acorta las distancias entre valores grandes. En regresión permite leer los efectos como porcentajes.', "A transformation that shortens the distances between large values. In regression it allows effects to be read as percentages."), see: ['formas'] },
    'elasticidad': { t: tx('Elasticidad', "Elasticity"), b: tx('Cambio porcentual de Y cuando X aumenta 1%. Es el coeficiente de un modelo con logaritmos en ambos lados.', "Percentage change in Y when X increases by 1%. It is the coefficient of a model with logarithms on both sides."), see: ['formas'] },
    'leverage': { t: tx('Palanca (leverage)', "Leverage"), b: tx('Qué tan lejos está un caso del centro de los predictores. Mucha palanca más un residuo grande hacen a un caso influyente.', "How far a case is from the center of the predictors. High leverage plus a large residual makes a case influential."), see: ['supuestos'] },
    'cuantilica': { t: tx('Regresión por cuantiles', "Quantile regression"), b: tx('Describe cómo cambia la mediana, u otro percentil de Y, en vez del promedio.', "It describes how the median, or another percentile of Y, changes instead of the mean."), see: ['supuestos'] },
    'hetero': { t: tx('Heterocedasticidad', 'Heteroscedasticity'), b: tx('Cuando la dispersión de los residuos no es constante (por ejemplo, crece con X). No sesga los coeficientes, pero invalida los errores estándar clásicos. Solución habitual: errores estándar robustos.', 'When the spread of the residuals is not constant (for example, it grows with X). It does not bias the coefficients but invalidates the classical standard errors. Usual fix: robust standard errors.'), see: ['supuestos'] },
    'multicol': { t: tx('Multicolinealidad', 'Multicollinearity'), b: tx('Correlación alta entre predictores. Hace inestables los coeficientes de esas variables e infla sus errores estándar. Se mide con el VIF.', 'High correlation among predictors. It makes those coefficients unstable and inflates their standard errors. It is measured with the VIF.'), see: ['supuestos'] },
    'influyente': { t: tx('Caso influyente', 'Influential case'), b: tx('Una observación que, por sí sola, cambia notablemente los resultados. Combina un valor extremo en X (leverage) con un residuo grande. Se detecta con la distancia de Cook.', "An observation that, on its own, noticeably changes the results. It combines an extreme value in X (leverage) with a large residual. It is detected with Cook's distance."), see: ['supuestos'] },
    'robustos': { t: tx('Errores estándar robustos', 'Robust standard errors'), b: tx('Errores estándar que no suponen varianza constante de los errores (estimador "sándwich", HC1). Son la opción por defecto en buena parte de la investigación social aplicada.', 'Standard errors that do not assume constant error variance ("sandwich" estimator, HC1). They are the default choice in much applied social research.'), see: ['supuestos'] },
    'odds': { t: tx('Odds (chance)', 'Odds'), b: tx('La razón entre la probabilidad de que algo ocurra y la de que no ocurra: p / (1 − p). Un 75% de probabilidad equivale a odds de 3 (3 a 1).', 'The ratio between the probability that something happens and the probability that it does not: p / (1 − p). A 75% probability equals odds of 3 (3 to 1).'), see: ['logit'] },
    'or': { t: tx('Razón de odds (odds ratio, OR)', 'Odds ratio (OR)'), b: tx('Cuántas veces se multiplican los odds por un aumento de una unidad en X (o al pasar de un grupo a otro). OR = 1: sin efecto; > 1: aumenta; < 1: disminuye. No es una razón de probabilidades.', 'How many times the odds are multiplied by a one-unit increase in X (or by moving from one group to another). OR = 1: no effect; > 1: increases; < 1: decreases. It is not a ratio of probabilities.'), see: ['logit'] },
    'logodds': { t: tx('Log-odds (logit)', 'Log-odds (logit)'), b: tx('El logaritmo de los odds. Va de −∞ a +∞, lo que permite modelarlo con una ecuación lineal. Los coeficientes de una regresión logística están en esta escala.', 'The logarithm of the odds. It ranges from −∞ to +∞, which allows modeling it with a linear equation. Logistic regression coefficients are on this scale.'), see: ['logit'] },
    'marginal': { t: tx('Efecto marginal', 'Marginal effect'), b: tx('El cambio en la probabilidad (en puntos porcentuales) asociado a un cambio en X. En modelos logit depende del punto en que se evalúe; el AME es su promedio sobre la muestra.', 'The change in probability (in percentage points) associated with a change in X. In logit models it depends on the point where it is evaluated; the AME is its average over the sample.'), see: ['efectosmarg'] },
    'pp': { t: tx('Puntos porcentuales', 'Percentage points'), b: tx('La diferencia aritmética entre dos porcentajes. Pasar de 40% a 50% es +10 puntos porcentuales, pero un aumento de 25% (relativo).', 'The arithmetic difference between two percentages. Going from 40% to 50% is +10 percentage points, but a 25% (relative) increase.'), see: ['efectosmarg'] },
    'mv': { t: tx('Máxima verosimilitud', 'Maximum likelihood'), b: tx('Método de estimación que elige los parámetros que hacen más probables los datos observados. Se usa en logit, modelos multinivel y muchos otros.', 'An estimation method that chooses the parameters that make the observed data most probable. It is used in logit, multilevel models and many others.'), see: ['logit', 'logitmulti'] },
    'nominal': { t: tx('Variable nominal', 'Nominal variable'), b: tx('Categórica sin orden natural (religión, partido, medio de transporte). Las categorías sólo se distinguen, no se ordenan.', 'Categorical with no natural order (religion, party, means of transport). The categories are only distinguished, not ordered.'), see: ['datos', 'multinomial'] },
    'ordinal': { t: tx('Variable ordinal', 'Ordinal variable'), b: tx('Categórica con orden (bajo < medio < alto; escalas de acuerdo), pero sin distancias iguales garantizadas entre categorías.', 'Categorical with an order (low < middle < high; agreement scales), but with no guaranteed equal distances between categories.'), see: ['datos', 'multinomial'] },
    'latente': { t: tx('Variable latente', 'Latent variable'), b: tx('Una variable no observada que imaginamos detrás de lo que medimos. En el logit ordinal, una "propensión" continua que se corta en umbrales para producir las categorías.', 'An unobserved variable we imagine behind what we measure. In the ordinal logit, a continuous "propensity" that is cut at thresholds to produce the categories.'), see: ['multinomial'] },
    'anidados': { t: tx('Datos anidados (jerárquicos)', 'Nested (hierarchical) data'), b: (T) => tx(`Datos donde las unidades están agrupadas en unidades mayores: ${T.pop.units} dentro de ${T.cluster.p}, ${T.cluster.p} dentro de regiones... Los casos de un mismo grupo tienden a parecerse, lo que viola el supuesto de independencia.`, `Data where units are grouped into larger units: ${T.pop.units} within ${T.cluster.p}, ${T.cluster.p} within regions... Cases in the same group tend to resemble each other, which violates the independence assumption.`), see: ['multinivel'] },
    'icc': { t: tx('Correlación intraclase (ICC)', 'Intraclass correlation (ICC)'), b: tx('La proporción de la varianza total que se debe a diferencias entre grupos. También es la correlación esperada entre dos casos del mismo grupo.', 'The proportion of the total variance due to differences between groups. It is also the expected correlation between two cases in the same group.'), see: ['multinivel', 'logitmulti'] },
    'aleatorio-ef': { t: tx('Efecto aleatorio', 'Random effect'), b: tx('Un parámetro que se permite variar entre grupos y que se modela como extraído de una distribución (normalmente normal), con una varianza que se estima. Ej.: el intercepto de cada grupo.', 'A parameter allowed to vary across groups and modeled as drawn from a distribution (usually normal), whose variance is estimated. E.g.: the intercept of each group.'), see: ['multinivel', 'pendientes'] },
    'fijo-ef': { t: tx('Efecto fijo', 'Fixed effect'), b: tx('En un modelo multinivel, un coeficiente que se estima como un único valor para toda la población (el promedio entre grupos).', 'In a multilevel model, a coefficient estimated as a single value for the whole population (the average across groups).'), see: ['multinivel'] },
    'shrinkage': { t: tx('Encogimiento (shrinkage)', 'Shrinkage'), b: tx('En los modelos multinivel, la estimación de cada grupo se "acerca" a la media general, más cuanto menos información tiene ese grupo. Evita conclusiones exageradas a partir de grupos pequeños.', 'In multilevel models, the estimate for each group is pulled toward the overall mean, more so the less information that group has. It avoids exaggerated conclusions from small groups.'), see: ['multinivel'] },
  };

  function glossaryBody(key, T) { const e = GLOSSARY[key]; if (!e) return ''; return typeof e.b === 'function' ? e.b(T) : e.b; }

  // ---------- Cuadros desplegables al hacer clic en un término ----------
  function initGlossaryClicks() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.gl');
      if (!btn) return;
      e.preventDefault();
      const key = btn.dataset.g, entry = GLOSSARY[key];
      if (!entry) return;
      const host = btn.closest('p, li, .intro-box, .lead, .gl-box, td, .callout') || btn.parentElement;
      // si ya está abierto el mismo término en este bloque, se cierra
      const next = host.nextElementSibling;
      if (next && next.classList.contains('gl-box') && next.dataset.g === key) { next.remove(); btn.classList.remove('open'); return; }
      if (next && next.classList.contains('gl-box')) next.remove();
      host.parentNode.querySelectorAll(':scope > .gl-box').forEach((x) => x.remove());
      document.querySelectorAll('.gl.open').forEach((x) => x.classList.remove('open'));
      btn.classList.add('open');
      const T = App.theme();
      const box = h('div', { class: 'gl-box', 'data-g': key },
        h('div', { class: 'gl-head' }, h('span', { class: 'gl-tag' }, tx('Glosario', 'Glossary')), h('strong', null, entry.t),
          h('button', { type: 'button', class: 'gl-close', 'aria-label': tx('Cerrar', 'Close'), onclick: () => { box.remove(); btn.classList.remove('open'); } }, '✕')),
        h('div', { class: 'gl-text', html: glossaryBody(key, T) }),
        entry.see && entry.see.length ? h('div', { class: 'gl-see' }, h('span', null, tx('Se trabaja en: ', 'Covered in: ')), entry.see.map((id) => App.nodeChip(id))) : null);
      host.after(box);
    });
  }

  // ---------- Introducción conceptual ----------
  function introCard(id, T) {
    const make = (window.Content || {})[id];
    if (!make) return null;
    const C = make(T, G);
    const acc = (title, icon, content, open) => {
      const d = h('details', { class: 'intro-acc' }, h('summary', null, h('span', { class: 'acc-icon', html: Icons.svg(icon, 18) }), title), h('div', { class: 'acc-body' }, content));
      if (open) d.open = true;
      return d;
    };
    const list = (items, ordered) => h(ordered ? 'ol' : 'ul', { class: 'intro-list' }, items.map((x) => h('li', { html: x })));
    const card = h('section', { class: 'card intro-card', 'data-title': tx('Antes de empezar', 'Before you start') },
      h('div', { class: 'intro-kicker', html: Icons.svg('book', 16) + tx(' Antes de empezar', ' Before you start') }),
      h('p', { class: 'intro-idea', html: C.idea }),
      h('div', { class: 'intro-grid' },
        h('div', { class: 'intro-box' }, h('span', { class: 'ib-label' }, tx('¿Para qué sirve?', 'What is it for?')), h('div', { html: C.para })),
        h('div', { class: 'intro-box' }, h('span', { class: 'ib-label' }, tx('¿Cuándo se usa?', 'When is it used?')), h('div', { html: C.cuando })),
        h('div', { class: 'intro-box' }, h('span', { class: 'ib-label' }, tx('¿Qué necesito?', 'What do I need?')), h('div', { html: C.datos }))),
      h('p', { class: 'intro-hint' }, tx('Los términos ', 'Terms '), h('span', { class: 'gl demo' }, tx('resaltados así', 'highlighted like this')), tx(' se pueden pinchar para desplegar su explicación. Abre los cuadros de abajo para profundizar.', ' can be clicked to show their explanation. Open the boxes below to go deeper.')),
      h('div', { class: 'intro-text' }, h('h4', null, tx('La intuición', 'The intuition')), C.intuicion.map((p) => h('p', { html: p }))),
      h('div', { class: 'intro-accs' },
        C.pasos ? acc(tx('Paso a paso', 'Step by step'), 'steps', list(C.pasos, true)) : null,
        C.ejemplo ? acc(tx(`Un ejemplo en tu área: ${T.name}`, `An example in your area: ${T.name}`), Icons.theme(T.id), h('div', { html: C.ejemplo })) : null,
        C.errores ? acc(tx('Errores frecuentes', 'Common mistakes'), 'alert', list(C.errores)) : null,
        C.reporte ? acc(tx('Cómo se reporta en un artículo (ejemplo de redacción)', 'How it is reported in a paper (sample wording)'), 'pen', h('div', { html: C.reporte })) : null,
        C.mas ? acc(tx('Para saber más', 'To learn more'), 'compass', h('div', { html: C.mas })) : null,
        refsAcc(id, acc),
        checklistAcc(id, acc)));
    return card;
  }

  // ---------- Fundamentos bibliográficos y checklist de calidad ----------
  const accessBadge = (a) => h('span', { class: 'ref-access ' + (/gratuito|abierto/.test(a) ? 'free' : 'paid') }, ({ gratuito: tx('gratuito', 'free'), 'acceso abierto': tx('acceso abierto', 'open access'), 'gratuito (PDF personal)': tx('gratuito (PDF personal)', 'free (personal PDF)'), 'gratuito online': tx('gratuito online', 'free online'), pago: tx('pago', 'paid') })[a] || a);
  function refItem(key, why) {
    const r = Refs.REFS[key];
    return h('li', { class: 'ref-item' },
      h('div', { class: 'ref-cite' }, h('span', { html: Refs.cite(r) }), ' ', accessBadge(r.access)),
      why ? h('div', { class: 'ref-why' }, h('b', null, tx('Qué leer: ', 'What to read: ')), why) : null,
      h('a', { class: 'ref-link', href: r.url, target: '_blank', rel: 'noopener' }, tx('Ir al sitio oficial ↗', 'Go to the official site ↗')));
  }
  function refsAcc(id, acc) {
    const list = (window.Refs && Refs.BY_MODULE[id]) || [];
    if (!list.length) return null;
    return acc(tx('Fundamentos y lecturas', 'Foundations and readings'), 'library', h('div', null,
      h('p', { class: 'ref-intro' }, tx('Este módulo se apoya en estas obras de referencia. Si quieres profundizar, empieza por aquí:', 'This module builds on these reference works. If you want to go deeper, start here:')),
      h('ol', { class: 'ref-list' }, list.map(([k, why]) => refItem(k, why))),
      h('p', { class: 'ref-more' }, tx('Ver todas las referencias en la ', 'See all references in the '), h('a', { href: '#bibliografia' }, tx('Bibliografía', 'Bibliography')), '.')));
  }
  function checklistAcc(id, acc) {
    const items = (window.Refs && Refs.CHECKLISTS[id]) || [];
    if (!items.length) return null;
    const J = Refs.REFS.jars, A = Refs.REFS.asa2016;
    return acc(tx('Checklist de calidad para tu propio análisis', 'Quality checklist for your own analysis'), 'checklist', h('div', null,
      h('p', { class: 'ref-intro' }, tx('Antes de reportar un análisis de este tipo, revisa que tu informe cumpla con lo siguiente. Puedes ir marcando cada punto:', 'Before reporting an analysis of this kind, check that your report includes the following. You can tick each item:')),
      h('ul', { class: 'qc-list' }, items.map((t, i) => h('li', null, h('label', null, h('input', { type: 'checkbox' }), h('span', { html: t }))))),
      h('p', { class: 'qc-source' }, tx('Basado en ', 'Based on '), h('a', { href: J.url, target: '_blank', rel: 'noopener' }, 'APA JARS–Quant (2018)'), tx(' y en la ', ' and on the '), h('a', { href: A.url, target: '_blank', rel: 'noopener' }, tx('declaración de la ASA sobre valores p (2016)', 'ASA statement on p-values (2016)')), '.')));
  }

  // ---------- Índice del módulo ----------
  function moduleToc(body) {
    const cards = [...body.querySelectorAll(':scope > .card:not(.intro-card):not(.hook-card)')];
    if (cards.length < 3) return null;
    const items = cards.map((c, i) => {
      const t = c.querySelector('h3');
      if (!t) return null;
      if (!c.id) c.id = 'sec-' + i;
      const d = c.dataset.depth;
      const badge = d ? h('span', { class: 'toc-badge d' + d }, App.DEPTH[d].icon) : h('span', { class: 'toc-badge ex' }, '✎');
      return h('li', { class: d ? 'depth-' + d : 'ex' }, h('a', { href: '#', onclick: (e) => { e.preventDefault(); c.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, badge, t.textContent));
    }).filter(Boolean);
    return h('nav', { class: 'mod-toc' }, h('span', { class: 'toc-title' }, tx('En este módulo', 'In this module')), h('ol', null, items));
  }

  function decorate(body, node, T, mod) {
    if (!node || node.status !== 'ready') return;
    const intro = introCard(node.id, T);
    const toc = moduleToc(body);
    if (toc) body.insertBefore(toc, body.firstChild);
    if (intro) body.insertBefore(intro, body.firstChild);
    if (mod && mod.hook) body.insertBefore(mod.hook(T), body.firstChild);
  }

  // ---------- Página de glosario ----------
  App.register({
    id: 'glosario', group: 'tools', icon: 'book', blurb: tx('Los conceptos del sitio, con ejemplos', 'The concepts of the site, with examples'), title: tx('Glosario', 'Glossary'), kicker: tx('Herramienta', 'Tool'),
    subtitle: tx('Todos los conceptos del sitio en un solo lugar. Escribe para buscar y pincha cualquier término para desplegar su explicación.', 'All the concepts of the site in one place. Type to search and click any term to show its explanation.'),
    render(el, T) {
      const keys = Object.keys(GLOSSARY).sort((a, b) => GLOSSARY[a].t.localeCompare(GLOSSARY[b].t, LANG));
      const listBox = h('div', { class: 'gl-list' });
      const input = h('input', { type: 'search', class: 'gl-search', placeholder: tx('Buscar un concepto… (ej.: valor p, odds, residuo)', 'Search for a concept… (e.g. p-value, odds, residual)') });
      const draw = () => {
        const q = input.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        listBox.innerHTML = '';
        keys.filter((k) => {
          const txt = (GLOSSARY[k].t + ' ' + glossaryBody(k, T)).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
          return !q || txt.includes(q);
        }).forEach((k) => {
          const e = GLOSSARY[k];
          listBox.appendChild(h('details', { class: 'gl-entry' }, h('summary', null, e.t),
            h('div', { class: 'gl-text', html: glossaryBody(k, T) }),
            e.see ? h('div', { class: 'gl-see' }, h('span', null, tx('Se trabaja en: ', 'Covered in: ')), e.see.map((id) => App.nodeChip(id))) : null));
        });
        if (!listBox.children.length) listBox.appendChild(h('p', { class: 'muted' }, tx('No se encontraron conceptos.', 'No concepts found.')));
      };
      input.addEventListener('input', draw);
      el.appendChild(h('section', { class: 'card' }, input, h('p', { class: 'muted' }, tx(`${keys.length} conceptos. Los ejemplos se adaptan a tu tema (${T.name}).`, `${keys.length} concepts. The examples adapt to your area (${T.name}).`)), listBox));
      draw();
    },
  });

  // ---------- Página de bibliografía ----------
  App.register({
    id: 'bibliografia', group: 'tools', icon: 'library', blurb: tx('Obras de referencia y estándares', 'Reference works and standards'), title: tx('Bibliografía', 'Bibliography'), kicker: tx('Herramienta', 'Tool'),
    subtitle: tx('Las obras de referencia en que se basa el sitio: manuales, handbooks y estándares de calidad para el análisis cuantitativo en ciencias sociales.', 'The reference works the site is based on: textbooks, handbooks and quality standards for quantitative analysis in the social sciences.'),
    render(el) {
      const usedIn = (key) => Object.entries(Refs.BY_MODULE).filter(([, l]) => l.some(([k]) => k === key)).map(([id]) => id);
      el.appendChild(App.callout('note', tx('Los links llevan a la página oficial de la editorial o de los autores (o al DOI, en el caso de artículos). Las indicaciones de lectura de cada módulo están en su sección <b>Antes de empezar → Fundamentos y lecturas</b>.', 'The links lead to the official page of the publisher or authors (or to the DOI, for articles). The reading suggestions for each module are in its <b>Before you start → Foundations and readings</b> section.')));
      Refs.AREAS.forEach(([area, label]) => {
        const keys = Object.keys(Refs.REFS).filter((k) => Refs.REFS[k].area === area);
        if (!keys.length) return;
        el.appendChild(h('section', { class: 'card' }, h('h3', null, label),
          h('ul', { class: 'ref-list bib' }, keys.map((k) => {
            const r = Refs.REFS[k], mods = usedIn(k);
            return h('li', { class: 'ref-item' },
              h('div', { class: 'ref-cite' }, h('span', { html: Refs.cite(r) }), ' ', accessBadge(r.access)),
              h('div', { class: 'ref-why' }, r.about),
              h('div', { class: 'ref-foot' },
                h('a', { class: 'ref-link', href: r.url, target: '_blank', rel: 'noopener' }, tx('Ir al sitio oficial ↗', 'Go to the official site ↗')),
                mods.length ? h('span', { class: 'gl-see' }, h('span', null, tx('Se usa en: ', 'Used in: ')), mods.map((id) => App.nodeChip(id))) : null));
          }))));
      });
    },
  });

  initGlossaryClicks();
  window.Learn = { G, GLOSSARY, decorate, glossaryBody };
})();
