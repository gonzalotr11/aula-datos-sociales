/* =========================================================
   Introducciones conceptuales ("Antes de empezar") por módulo.
   Cada entrada es (T, G) => contenido, donde T es el tema activo
   y G(clave, texto) marca un término clicable del glosario.

   Campos: idea, para, cuando, datos, intuicion[], pasos[],
           ejemplo, errores[], reporte, mas
   ========================================================= */
(function () {
  'use strict';
  const C = {};
  const n = (v) => Number(v).toLocaleString(LOCALE, { maximumFractionDigits: 2 });

  // ===================== NIVEL 1 =====================
  C.datos = (T, G) => ({
    idea: tx(`Antes de calcular hay que saber qué tenemos delante: qué representa cada fila y <b>qué significa cada número</b>. De eso depende todo lo que sigue.`, `Before calculating, you need to know what is in front of you: what each row represents and <b>what each number means</b>. Everything that follows depends on it.`),
    para: tx('Entender una base de datos ajena, elegir el gráfico correcto y no hacer cálculos sin sentido.', 'Understand someone else\'s dataset, choose the right chart and avoid meaningless calculations.'),
    cuando: tx('Al recibir o construir cualquier base de datos, antes de analizarla.', 'When receiving or building any dataset, before analyzing it.'),
    datos: tx('Una tabla de datos y su manual de códigos, que explica cada variable.', 'A data table and its codebook, which explains each variable.'),
    intuicion: [
      tx(`Una base de datos es una tabla: cada fila es una ${G('unidad', 'unidad de análisis')} y cada columna, una ${G('variable', 'variable')}. Con esa imagen se entiende casi cualquier archivo.`, `A dataset is a table: each row is a ${G('unidad', 'unit of analysis')} and each column, a ${G('variable', 'variable')}. With that picture you can understand almost any file.`),
      tx(`Las variables no son todas iguales. Algunas sólo nombran (${G('nominal', 'nominales')}), otras ordenan (${G('ordinal', 'ordinales')}) y otras miden cantidades. Es su ${G('nivel-medicion', 'nivel de medición')}.`, `Not all variables are alike. Some only name (${G('nominal', 'nominal')}), others rank (${G('ordinal', 'ordinal')}) and others measure quantities. This is their ${G('nivel-medicion', 'level of measurement')}.`),
      tx('El software calcula lo que le pidas, tenga sentido o no. Puede promediar códigos postales sin avisar. Decidir si corresponde es tarea tuya.', 'Software calculates whatever you ask, whether it makes sense or not. It can average postal codes without any warning. Deciding whether it is appropriate is up to you.'),
    ],
    pasos: [
      tx('Identificar qué representa cada fila.', 'Identify what each row represents.'),
      tx('Leer el manual de códigos y reconocer el tipo de cada variable.', 'Read the codebook and identify the type of each variable.'),
      tx(`Buscar ${G('perdidos', 'datos perdidos')} y valores imposibles.`, `Look for ${G('perdidos', 'missing data')} and impossible values.`),
      tx('Hacer una tabla de frecuencias de cada categórica y un histograma de cada numérica.', 'Make a frequency table for each categorical variable and a histogram for each numeric one.'),
    ],
    errores: [
      tx('Promediar códigos numéricos que sólo son etiquetas.', 'Averaging numeric codes that are only labels.'),
      tx('Tratar los códigos 88 o 99 como valores reales.', 'Treating codes 88 or 99 as real values.'),
      tx('Sacar conclusiones sobre personas cuando cada fila es un hogar, una escuela o un país.', 'Drawing conclusions about people when each row is a household, a school or a country.'),
    ],
    reporte: tx('"La muestra incluye 1.850 hogares. La satisfacción con el barrio se midió con una pregunta de cinco categorías; un 4% no respondió."', '"The sample includes 1,850 households. Satisfaction with the neighborhood was measured with a five-category question; 4% did not answer."'),
  });

  C.distribuciones = (T, G) => ({
    idea: tx(`Una lista con cientos de valores no se entiende a simple vista. Describir es <b>resumirla sin deformarla</b>: dónde está el centro, cuánto varían los casos, qué lugar ocupa cada uno y qué forma tiene el conjunto.`, `A list with hundreds of values cannot be understood at a glance. Describing it means <b>summarizing it without distorting it</b>: where the center is, how much the cases vary, where each one stands and what shape the whole has.`),
    para: tx(`Conocer una ${G('variable', 'variable')} antes de analizarla, resumirla en una tabla y detectar rarezas o errores.`, `Get to know a ${G('variable', 'variable')} before analyzing it, summarize it in a table and spot oddities or errors.`),
    cuando: tx('Siempre, como primer paso de cualquier análisis.', 'Always, as the first step of any analysis.'),
    datos: tx(`Una variable numérica medida en un conjunto de casos. Aquí usamos dos: ${T.y.name} y ${T.skew.name}.`, `A numeric variable measured on a set of cases. Here we use two: ${T.y.name} and ${T.skew.name}.`),
    intuicion: [
      tx(`Imagina a todos los casos ordenados según su valor. Muchos se concentran en ciertos valores y pocos quedan en los extremos. Esa silueta es la ${G('distribucion', 'distribución')}, y el ${G('histograma', 'histograma')} la dibuja.`, `Picture all the cases sorted by their value. Many cluster around certain values and few sit at the extremes. That silhouette is the ${G('distribucion', 'distribution')}, and the ${G('histograma', 'histogram')} draws it.`),
      tx(`Para resumirla respondemos cuatro preguntas. ¿Dónde está el <b>centro</b>? (${G('media', 'media')}, ${G('mediana', 'mediana')}, ${G('moda', 'moda')}). ¿Cuánto se <b>dispersan</b>? (${G('desviacion', 'desviación estándar')}, ${G('ric', 'rango intercuartílico')}). ¿Qué <b>posición</b> ocupa un caso? (${G('percentil', 'percentiles')}). ¿Qué <b>forma</b> tiene? (${G('asimetria', 'asimetría')}).`, `To summarize it we answer four questions. Where is the <b>center</b>? (${G('media', 'mean')}, ${G('mediana', 'median')}, ${G('moda', 'mode')}). How much do cases <b>spread</b>? (${G('desviacion', 'standard deviation')}, ${G('ric', 'interquartile range')}). What <b>position</b> does a case hold? (${G('percentil', 'percentiles')}). What <b>shape</b> does it have? (${G('asimetria', 'skewness')}).`),
      tx(`El ${G('boxplot', 'boxplot')} reúne casi todo en un dibujo pequeño, ideal para comparar grupos.`, `The ${G('boxplot', 'boxplot')} brings almost everything together in a small drawing, ideal for comparing groups.`),
    ],
    pasos: [
      tx('Mirar un histograma: ¿una o más concentraciones?, ¿cola larga?, ¿valores imposibles?', 'Look at a histogram: one or more concentrations? a long tail? impossible values?'),
      tx('Calcular la media y la mediana, y compararlas.', 'Calculate the mean and the median, and compare them.'),
      tx('Elegir la pareja de resumen: media y desviación estándar si es simétrica; mediana y rango intercuartílico si es asimétrica.', 'Choose the summary pair: mean and standard deviation if symmetric; median and interquartile range if skewed.'),
      tx('Revisar los valores atípicos uno por uno.', 'Check the outliers one by one.'),
      tx('Informar cuántos casos hay y cuántos datos faltan.', 'Report how many cases there are and how many values are missing.'),
    ],
    errores: [
      tx('Informar sólo la media en variables muy asimétricas, como el ingreso.', 'Reporting only the mean for very skewed variables, such as income.'),
      tx('Confundir percentil con porcentaje de logro.', 'Confusing a percentile with a percent score.'),
      tx('Borrar los valores atípicos sin averiguar qué son.', 'Deleting outliers without finding out what they are.'),
      tx('Confundir desviación estándar (variación entre casos) con error estándar (precisión de una estimación).', 'Confusing the standard deviation (variation between cases) with the standard error (precision of an estimate).'),
    ],
    reporte: tx('"El ingreso mensual mediano fue de $620 mil (RIC: 430–910; n = 1.204). El puntaje promedio fue de 500 puntos (DE = 100)." Se usa mediana y RIC para la variable asimétrica, y media y DE para la simétrica.', '"The median monthly income was $620 thousand (IQR: 430–910; n = 1,204). The average score was 500 points (SD = 100)." The median and IQR are used for the skewed variable, and the mean and SD for the symmetric one.'),
  });

  C.normal = (T, G) => ({
    idea: tx(`Un valor suelto no dice si es alto o bajo. La ${G('normal', 'curva normal')} y el ${G('z', 'puntaje z')} permiten ubicarlo <b>respecto de todos los demás</b>, en cualquier escala.`, `A single value does not tell you whether it is high or low. The ${G('normal', 'normal curve')} and the ${G('z', 'z-score')} let you place it <b>relative to everyone else</b>, on any scale.`),
    para: tx('Saber qué tan usual es un valor y comparar variables con unidades distintas.', 'Know how usual a value is and compare variables with different units.'),
    cuando: tx('Cuando la variable tiene forma de campana. Es también la base de los intervalos y las pruebas que vienen después.', 'When the variable is bell-shaped. It is also the basis of the intervals and tests that come later.'),
    datos: tx('La media y la desviación estándar de la variable.', 'The mean and standard deviation of the variable.'),
    intuicion: [
      tx(`En muchas variables, como ${T.y.short}, la mayoría de los casos está cerca de la ${G('media', 'media')} y cada vez hay menos hacia los extremos, por igual en ambos lados. Esa es la campana.`, `In many variables, such as ${T.y.short}, most cases are close to the ${G('media', 'mean')} and there are fewer and fewer toward the extremes, equally on both sides. That is the bell.`),
      tx(`La ${G('desviacion', 'desviación estándar')} funciona como un paso de tamaño fijo. A un paso de la media ya está el 68% de los casos; a dos pasos, el 95%.`, `The ${G('desviacion', 'standard deviation')} works like a step of fixed size. Within one step of the mean you already find 68% of the cases; within two steps, 95%.`),
      tx('El puntaje z cuenta esos pasos. Como ya no tiene unidades, sirve para comparar puntos con horas, o kilos con pesos.', 'The z-score counts those steps. Since it no longer has units, it can compare points with hours, or kilos with dollars.'),
    ],
    pasos: [
      tx('Mirar el histograma y confirmar que la forma es parecida a una campana.', 'Look at the histogram and confirm that the shape resembles a bell.'),
      tx('Restar la media al valor y dividir por la desviación estándar.', 'Subtract the mean from the value and divide by the standard deviation.'),
      tx('Interpretar el signo (sobre o bajo la media) y el tamaño (más de 2 es poco usual).', 'Interpret the sign (above or below the mean) and the size (more than 2 is unusual).'),
      tx('Si hace falta, convertir el z en percentil.', 'If needed, convert the z into a percentile.'),
    ],
    ejemplo: tx(`Si ${T.y.name} tiene media ${n(T.y.mean)} y desviación estándar ${n(T.y.sd)}, un caso con ${n(T.y.mean + T.y.sd)} ${T.y.unit} tiene z = 1: supera a cerca del 84% de los casos.`, `If ${T.y.name} has mean ${n(T.y.mean)} and standard deviation ${n(T.y.sd)}, a case with ${n(T.y.mean + T.y.sd)} ${T.y.unit} has z = 1: it is above about 84% of the cases.`),
    errores: [
      tx('Suponer que toda variable es normal sin mirar el gráfico.', 'Assuming every variable is normal without looking at the plot.'),
      tx('Convertir z en percentil cuando la distribución es asimétrica.', 'Converting z into a percentile when the distribution is skewed.'),
      tx('Creer que estandarizar vuelve normal a una variable: cambia la escala, no la forma.', 'Thinking that standardizing makes a variable normal: it changes the scale, not the shape.'),
    ],
    reporte: tx('"Su puntaje estuvo 1,5 desviaciones estándar sobre la media nacional (z = 1,5; percentil 93)."', '"Their score was 1.5 standard deviations above the national mean (z = 1.5; 93rd percentile)."'),
  });

  C.muestreo = (T, G) => ({
    idea: tx(`Casi nunca observamos a toda la ${G('poblacion', 'población')}. Con una ${G('muestra', 'muestra')} aleatoria podemos estimarla, <b>y además saber cuánto podríamos equivocarnos</b>.`, `We almost never observe the whole ${G('poblacion', 'population')}. With a random ${G('muestra', 'sample')} we can estimate it, <b>and also know how wrong we might be</b>.`),
    para: tx('Entender por qué una encuesta de 1.000 personas puede describir a millones, y cómo medir la incertidumbre de esa descripción.', 'Understand why a survey of 1,000 people can describe millions, and how to measure the uncertainty of that description.'),
    cuando: tx('Es la base de toda la inferencia estadística: intervalos de confianza, pruebas de hipótesis y modelos.', 'It is the basis of all statistical inference: confidence intervals, hypothesis tests and models.'),
    datos: tx(`Una muestra seleccionada al azar (${G('aleatorio', 'muestreo aleatorio')}) de la población de interés.`, `A sample selected at random (${G('aleatorio', 'random sampling')}) from the population of interest.`),
    intuicion: [
      tx(`Las características de la población se llaman ${G('parametro', 'parámetros')} (μ, σ) y las de la muestra, ${G('estadistico', 'estadísticos')} (x̄, s). Cada muestra distinta daría un estadístico distinto: es el error muestral.`, `The characteristics of the population are called ${G('parametro', 'parameters')} (μ, σ) and those of the sample, ${G('estadistico', 'statistics')} (x̄, s). Each different sample would give a different statistic: that is sampling error.`),
      tx(`Si repitiéramos el muestreo muchas veces, las medias formarían su propia distribución: la ${G('dist-muestral', 'distribución muestral')}. Su dispersión es el ${G('error-estandar', 'error estándar')}, que se achica cuando la muestra crece.`, `If we repeated the sampling many times, the means would form their own distribution: the ${G('dist-muestral', 'sampling distribution')}. Its spread is the ${G('error-estandar', 'standard error')}, which shrinks as the sample grows.`),
      tx(`El ${G('tcl', 'teorema central del límite')} garantiza que esa distribución es aproximadamente normal, lo que permite construir ${G('ic', 'intervalos de confianza')}.`, `The ${G('tcl', 'central limit theorem')} ensures that this distribution is approximately normal, which allows us to build ${G('ic', 'confidence intervals')}.`),
    ],
    pasos: [
      tx('Definir la población y el parámetro de interés.', 'Define the population and the parameter of interest.'),
      tx('Tomar una muestra aleatoria de tamaño n.', 'Draw a random sample of size n.'),
      tx('Calcular el estadístico (por ejemplo, la media).', 'Calculate the statistic (for example, the mean).'),
      tx('Calcular el error estándar (s / √n).', 'Calculate the standard error (s / √n).'),
      tx('Construir el intervalo: estimación ± 1,96 × error estándar.', 'Build the interval: estimate ± 1.96 × standard error.'),
    ],
    ejemplo: tx(`Con 400 ${T.pop.units} y una DE de ${n(T.y.sd)}, el error estándar de la media de ${T.y.short} es ${n(T.y.sd)}/√400 = ${(T.y.sd / 20).toFixed(1).replace('.', ',')}. El IC 95% sería la media ± ${(1.96 * T.y.sd / 20).toFixed(1).replace('.', ',')} ${T.y.unit}.`, `With 400 ${T.pop.units} and an SD of ${n(T.y.sd)}, the standard error of the mean of ${T.y.short} is ${n(T.y.sd)}/√400 = ${(T.y.sd / 20).toFixed(1)}. The 95% CI would be the mean ± ${(1.96 * T.y.sd / 20).toFixed(1)} ${T.y.unit}.`),
    errores: [
      tx(`Creer que una muestra grande pero ${G('sesgo', 'sesgada')} (por ejemplo, una encuesta online voluntaria) representa a la población: el tamaño no corrige el sesgo.`, `Believing that a large but ${G('sesgo', 'biased')} sample (for example, a voluntary online survey) represents the population: size does not correct bias.`),
      tx('Interpretar un IC 95% como "hay 95% de probabilidad de que μ esté aquí" para un intervalo ya calculado (la probabilidad se refiere al método).', 'Interpreting a 95% CI as "there is a 95% probability that μ is here" for an interval already calculated (the probability refers to the method).'),
      tx('Pensar que para reducir el error a la mitad basta duplicar n (hay que cuadruplicarlo).', 'Thinking that doubling n is enough to cut the error in half (you need to quadruple it).'),
    ],
    reporte: tx('"La media estimada fue 502 puntos (IC 95%: 492–512)." En encuestas se suele reportar el margen de error: "±3,1 puntos porcentuales con 95% de confianza".', '"The estimated mean was 502 points (95% CI: 492–512)." Surveys usually report the margin of error: "±3.1 percentage points with 95% confidence".'),
  });

  C.proporciones = (T, G) => ({
    idea: tx(`Una ${G('proporcion', 'proporción')} cuenta cuántos casos tienen una característica. Leída como probabilidad, responde: <b>¿qué tan probable es esto si elijo un caso al azar?</b>`, `A ${G('proporcion', 'proportion')} counts how many cases have a characteristic. Read as a probability, it answers: <b>how likely is this if I pick a case at random?</b>`),
    para: tx(`Describir variables categóricas (sí/no, grupos) y ver si una probabilidad cambia según el grupo: la ${G('condicional', 'probabilidad condicional')}.`, `Describe categorical variables (yes/no, groups) and see whether a probability changes by group: the ${G('condicional', 'conditional probability')}.`),
    cuando: tx('Con variables categóricas, que son muy frecuentes en encuestas: votó/no votó, tiene empleo formal, nivel educativo...', 'With categorical variables, which are very common in surveys: voted/did not vote, has a formal job, education level...'),
    datos: tx(`Variables categóricas. Aquí: ${T.cat1.name} y ${T.cat2.name}.`, `Categorical variables. Here: ${T.cat1.name} and ${T.cat2.name}.`),
    intuicion: [
      tx('Una tabla de contingencia cruza dos variables categóricas. Cada celda puede leerse de tres maneras: como conteo, como porcentaje del total (probabilidad <b>conjunta</b>) o como porcentaje de su fila (probabilidad <b>condicional</b>).', 'A contingency table crosses two categorical variables. Each cell can be read in three ways: as a count, as a percentage of the total (<b>joint</b> probability) or as a percentage of its row (<b>conditional</b> probability).'),
      tx(`Si la probabilidad de "${T.cat2.yes}" es la misma en todos los niveles de ${T.cat1.name}, las variables son ${G('independencia', 'independientes')}. Si cambia, hay asociación: el siguiente paso será probarlo con χ².`, `If the probability of "${T.cat2.yes}" is the same at every level of ${T.cat1.name}, the variables are ${G('independencia', 'independent')}. If it changes, there is an association: the next step is to test it with χ².`),
      tx(`Como toda estimación, una proporción muestral tiene incertidumbre: se resume con un ${G('ic', 'intervalo de confianza')}.`, `Like any estimate, a sample proportion has uncertainty: it is summarized with a ${G('ic', 'confidence interval')}.`),
    ],
    pasos: [
      tx('Construir la tabla de conteos.', 'Build the table of counts.'),
      tx('Elegir la dirección de los porcentajes: normalmente, porcentajes dentro de las categorías de la variable explicativa.', 'Choose the direction of the percentages: usually, percentages within the categories of the explanatory variable.'),
      tx('Comparar las proporciones condicionales entre grupos.', 'Compare the conditional proportions across groups.'),
      tx('Estimar el intervalo de confianza de la proporción de interés.', 'Estimate the confidence interval of the proportion of interest.'),
    ],
    ejemplo: tx(`Si entre ${T.pop.units} con ${T.cat1.name} "${T.cat1.levels[2]}" el ${Math.round(T.cat2.pYes[2] * 100)}% cumple "${T.cat2.event}", y entre quienes tienen "${T.cat1.levels[0]}" sólo el ${Math.round(T.cat2.pYes[0] * 100)}%, la probabilidad depende del grupo: las variables no son independientes.`, `If among ${T.pop.units} with ${T.cat1.name} "${T.cat1.levels[2]}" ${Math.round(T.cat2.pYes[2] * 100)}% meet "${T.cat2.event}", and among those with "${T.cat1.levels[0]}" only ${Math.round(T.cat2.pYes[0] * 100)}%, the probability depends on the group: the variables are not independent.`),
    errores: [
      tx('Calcular los porcentajes en la dirección equivocada: P(A | B) no es lo mismo que P(B | A).', 'Calculating the percentages in the wrong direction: P(A | B) is not the same as P(B | A).'),
      tx('Comparar conteos en vez de porcentajes cuando los grupos tienen tamaños distintos.', 'Comparing counts instead of percentages when the groups have different sizes.'),
      tx('Confundir diferencias en puntos porcentuales con diferencias relativas.', 'Confusing differences in percentage points with relative differences.'),
    ],
    reporte: tx('"El 62% de los estudiantes aspira a la universidad (IC 95%: 58%–66%); la proporción varía entre 45% en el nivel bajo y 82% en el alto."', '"62% of students aspire to go to university (95% CI: 58%–66%); the proportion ranges from 45% in the low level to 82% in the high level."'),
  });

  C.intervalos = (T, G) => ({
    idea: tx(`Una estimación sin su incertidumbre está incompleta. El ${G('ic', 'intervalo de confianza')} responde: <b>¿qué otros valores también serían compatibles con estos datos?</b>`, `An estimate without its uncertainty is incomplete. The ${G('ic', 'confidence interval')} answers: <b>which other values would also be compatible with these data?</b>`),
    para: tx('Comunicar cuán precisa es una estimación y evitar conclusiones apresuradas.', 'Communicate how precise an estimate is and avoid hasty conclusions.'),
    cuando: tx('Cada vez que se usa una muestra para hablar de una población: medias, porcentajes, diferencias o coeficientes.', 'Every time a sample is used to talk about a population: means, percentages, differences or coefficients.'),
    datos: tx(`Una muestra aleatoria, la estimación y su ${G('error-estandar', 'error estándar')}.`, `A random sample, the estimate and its ${G('error-estandar', 'standard error')}.`),
    intuicion: [
      tx(`En <a href="#muestreo">Población y muestra</a> vimos que cada ${G('muestra', 'muestra')} da un resultado algo distinto, y que el error estándar mide esa variación.`, `In <a href="#muestreo">Population and sample</a> we saw that each ${G('muestra', 'sample')} gives a slightly different result, and that the standard error measures that variation.`),
      tx(`Si casi siempre nos equivocamos por menos de dos errores estándar, basta con abrir ese espacio a ambos lados de la estimación para alcanzar casi siempre el valor real. Ese espacio es el ${G('margen-error', 'margen de error')}.`, `If we are almost always off by less than two standard errors, opening up that much space on both sides of the estimate will almost always reach the true value. That space is the ${G('margen-error', 'margin of error')}.`),
      tx('Es como lanzar una red en lugar de una flecha: una red más ancha acierta más seguido, pero informa menos sobre dónde está el pez.', 'It is like casting a net instead of shooting an arrow: a wider net succeeds more often, but tells you less about where the fish is.'),
    ],
    pasos: [
      tx('Calcular la estimación (media, porcentaje o diferencia).', 'Calculate the estimate (mean, percentage or difference).'),
      tx('Calcular su error estándar.', 'Calculate its standard error.'),
      tx('Elegir el nivel de confianza, normalmente 95%.', 'Choose the confidence level, usually 95%.'),
      tx('Multiplicar y sumar a ambos lados.', 'Multiply and add on both sides.'),
      tx('Interpretar los dos extremos: ¿llevarían a la misma conclusión?', 'Interpret both ends: would they lead to the same conclusion?'),
    ],
    errores: [
      tx('Decir que "el 95% de las personas" está dentro del intervalo.', 'Saying that "95% of people" are inside the interval.'),
      tx('Usar un margen de error con una muestra que no es aleatoria.', 'Using a margin of error with a sample that is not random.'),
      tx('Concluir que no hay diferencia porque dos intervalos se cruzan.', 'Concluding that there is no difference because two intervals overlap.'),
      tx('Afirmar que "no hay efecto" cuando el intervalo incluye el cero y también valores grandes.', 'Claiming "there is no effect" when the interval includes zero and also large values.'),
    ],
    reporte: tx('"El 48% apoya la medida (IC 95%: 45–51; n = 1.050)." Para una diferencia: "4,2 puntos más (IC 95%: 1,1–7,3)".', '"48% support the measure (95% CI: 45–51; n = 1,050)." For a difference: "4.2 points higher (95% CI: 1.1–7.3)".'),
  });

  // ===================== NIVEL 2 =====================
  C.logica = (T, G) => ({
    idea: tx('Todas las pruebas estadísticas hacen la misma pregunta: <b>¿lo que vemos en la muestra es demasiado grande para ser sólo azar?</b>', 'All statistical tests ask the same question: <b>is what we see in the sample too large to be just chance?</b>'),
    para: tx('Decidir, con un riesgo de error controlado, si una diferencia o relación observada probablemente existe también en la población.', 'Decide, with a controlled risk of error, whether an observed difference or relationship probably also exists in the population.'),
    cuando: tx('Cada vez que se quiere generalizar de una muestra a una población: comparar grupos, evaluar asociaciones o coeficientes.', 'Whenever you want to generalize from a sample to a population: comparing groups, evaluating associations or coefficients.'),
    datos: tx('Una pregunta formulada como hipótesis y datos de una muestra aleatoria.', 'A question stated as a hypothesis and data from a random sample.'),
    intuicion: [
      tx(`Empezamos suponiendo que no pasa nada: la ${G('h0', 'hipótesis nula')}. Luego calculamos un ${G('prueba', 'estadístico de prueba')} que mide qué tan lejos están los datos de esa suposición.`, `We start by assuming nothing is going on: the ${G('h0', 'null hypothesis')}. Then we calculate a ${G('prueba', 'test statistic')} that measures how far the data are from that assumption.`),
      tx(`El ${G('valor-p', 'valor p')} responde: si H₀ fuera cierta, ¿qué tan seguido veríamos algo así de extremo? Si es muy raro (p < ${G('alfa', 'α')}), dudamos de H₀ y la rechazamos.`, `The ${G('valor-p', 'p-value')} answers: if H₀ were true, how often would we see something this extreme? If it is very rare (p < ${G('alfa', 'α')}), we doubt H₀ and reject it.`),
      tx(`Como trabajamos con muestras, podemos equivocarnos de dos formas: ${G('tipo1', 'falso positivo')} o ${G('tipo2', 'falso negativo')}. La ${G('potencia', 'potencia')} es la capacidad de detectar un efecto que sí existe.`, `Because we work with samples, we can be wrong in two ways: a ${G('tipo1', 'false positive')} or a ${G('tipo2', 'false negative')}. ${G('potencia', 'Power')} is the ability to detect an effect that does exist.`),
    ],
    pasos: [
      tx('Plantear H₀ (no hay efecto) y H₁ (sí hay efecto).', 'State H₀ (no effect) and H₁ (there is an effect).'),
      tx('Fijar α antes de mirar los datos (usualmente 0,05).', 'Set α before looking at the data (usually 0.05).'),
      tx('Calcular el estadístico de prueba con los datos.', 'Calculate the test statistic from the data.'),
      tx('Obtener el valor p.', 'Obtain the p-value.'),
      tx('Decidir: si p < α, rechazar H₀. Reportar también el tamaño del efecto.', 'Decide: if p < α, reject H₀. Also report the effect size.'),
    ],
    ejemplo: tx(`Pregunta: ¿difiere ${T.y.short} entre ${T.group.a} y ${T.group.b}? H₀: las medias poblacionales son iguales. Si obtenemos p = 0,01, significa que una diferencia como la observada aparecería sólo 1 de cada 100 veces si en la población no hubiera diferencia.`, `Question: does ${T.y.short} differ between ${T.group.a} and ${T.group.b}? H₀: the population means are equal. If we get p = 0.01, it means a difference like the one observed would appear only 1 in 100 times if there were no difference in the population.`),
    errores: [
      tx('Interpretar p como la probabilidad de que H₀ sea verdadera.', 'Interpreting p as the probability that H₀ is true.'),
      tx('Decir "aceptamos H₀" o "se demostró que no hay diferencia" cuando p > 0,05.', 'Saying "we accept H₀" or "it was shown that there is no difference" when p > 0.05.'),
      tx('Confundir significancia estadística con importancia práctica: con n muy grande, diferencias triviales son "significativas".', 'Confusing statistical significance with practical importance: with a very large n, trivial differences are "significant".'),
      tx('Probar muchas hipótesis y reportar sólo las significativas (p-hacking).', 'Testing many hypotheses and reporting only the significant ones (p-hacking).'),
    ],
    reporte: tx('"La diferencia fue estadísticamente significativa, t(198) = 2,61, p = 0,010, d = 0,37." Se recomienda reportar siempre el estadístico, los grados de libertad, el valor p exacto y un tamaño del efecto.', '"The difference was statistically significant, t(198) = 2.61, p = 0.010, d = 0.37." Always report the statistic, the degrees of freedom, the exact p-value and an effect size.'),
  });

  C.ttest = (T, G) => ({
    idea: tx(`La prueba t compara el <b>promedio</b> de una variable numérica entre <b>dos grupos</b> y pregunta si la diferencia es mayor que la esperable por azar.`, `The t-test compares the <b>mean</b> of a numeric variable between <b>two groups</b> and asks whether the difference is larger than chance would produce.`),
    para: tx(`Responder preguntas como: ¿${T.group.b} y ${T.group.a} difieren en ${T.y.short}?`, `Answer questions such as: do ${T.group.b} and ${T.group.a} differ in ${T.y.short}?`),
    cuando: tx('Una variable numérica (dependiente) y una variable con dos grupos (independiente). Para tres o más grupos, se usa ANOVA.', 'A numeric (dependent) variable and a variable with two groups (independent). For three or more groups, ANOVA is used.'),
    datos: tx('Observaciones independientes; la variable numérica aproximadamente normal en cada grupo (menos importante con muestras grandes).', 'Independent observations; the numeric variable approximately normal in each group (less important with large samples).'),
    intuicion: [
      tx('El estadístico t es una razón <b>señal / ruido</b>: la diferencia entre las medias, dividida por su incertidumbre (el error estándar de la diferencia).', 'The t statistic is a <b>signal / noise</b> ratio: the difference between the means divided by its uncertainty (the standard error of the difference).'),
      tx('Una misma diferencia puede ser convincente o no: si los grupos son muy dispersos o pequeños, el ruido es grande y t queda chico.', 'The same difference may or may not be convincing: if the groups are very spread out or small, the noise is large and t stays small.'),
      tx(`Además del valor p, conviene reportar el ${G('efecto', 'tamaño del efecto')} (d de Cohen), que dice qué tan grande es la diferencia en desviaciones estándar.`, `Besides the p-value, it is good practice to report the ${G('efecto', 'effect size')} (Cohen's d), which says how large the difference is in standard deviations.`),
    ],
    pasos: [
      tx('Calcular la media y la desviación estándar de cada grupo.', 'Calculate the mean and standard deviation of each group.'),
      tx('Calcular la diferencia de medias y su error estándar.', 'Calculate the difference in means and its standard error.'),
      tx('Calcular t = diferencia / error estándar y sus grados de libertad.', 'Calculate t = difference / standard error and its degrees of freedom.'),
      tx('Obtener el valor p y el intervalo de confianza de la diferencia.', 'Obtain the p-value and the confidence interval of the difference.'),
      tx('Calcular d de Cohen para la magnitud.', "Calculate Cohen's d for the magnitude."),
    ],
    ejemplo: tx(`Si ${T.group.b} promedia ${n(T.y.mean + T.group.d * T.y.sd / 2)} y ${T.group.a} ${n(T.y.mean - T.group.d * T.y.sd / 2)} ${T.y.unit}, la diferencia es ${n(Math.abs(T.group.d * T.y.sd))} (d ≈ ${Math.abs(T.group.d).toFixed(2).replace('.', ',').replace('.', ',')}). Con 40 casos por grupo podría no ser significativa; con 400, casi seguro lo sería.`, `If ${T.group.b} average ${n(T.y.mean + T.group.d * T.y.sd / 2)} and ${T.group.a} ${n(T.y.mean - T.group.d * T.y.sd / 2)} ${T.y.unit}, the difference is ${n(Math.abs(T.group.d * T.y.sd))} (d ≈ ${Math.abs(T.group.d).toFixed(2)}). With 40 cases per group it might not be significant; with 400, it almost certainly would be.`),
    errores: [
      tx('Usar la prueba t para comparar más de dos grupos haciendo varias pruebas (infla el error tipo I).', 'Using the t-test to compare more than two groups by running several tests (it inflates the type I error).'),
      tx('Olvidar que los casos deben ser independientes (para mediciones repetidas se usa la t pareada).', 'Forgetting that cases must be independent (for repeated measures, the paired t-test is used).'),
      tx('Concluir que "no hay diferencia" cuando p > 0,05 en una muestra pequeña.', 'Concluding that "there is no difference" when p > 0.05 in a small sample.'),
    ],
    reporte: tx('"Los estudiantes de establecimientos privados obtuvieron puntajes más altos (M = 522, DE = 98) que los de públicos (M = 478, DE = 101), t(197,8) = 3,12, p = 0,002, d = 0,44."', '"Students in private schools scored higher (M = 522, SD = 98) than those in public schools (M = 478, SD = 101), t(197.8) = 3.12, p = 0.002, d = 0.44."'),
  });

  C.chi = (T, G) => ({
    idea: tx('La prueba χ² compara la tabla que observamos con la que esperaríamos <b>si las dos variables categóricas no estuvieran relacionadas</b>.', 'The χ² test compares the table we observe with the one we would expect <b>if the two categorical variables were unrelated</b>.'),
    para: tx(`Evaluar si dos variables categóricas están asociadas: ¿se relaciona ${T.cat1.name} con ${T.cat2.name}?`, `Evaluate whether two categorical variables are associated: is ${T.cat1.name} related to ${T.cat2.name}?`),
    cuando: tx('Ambas variables categóricas (nominales u ordinales), con observaciones independientes.', 'Both variables categorical (nominal or ordinal), with independent observations.'),
    datos: tx(`Una tabla de contingencia con conteos. Se recomienda que las ${G('esperada', 'frecuencias esperadas')} sean al menos 5 en cada celda.`, `A contingency table with counts. The ${G('esperada', 'expected frequencies')} should be at least 5 in each cell.`),
    intuicion: [
      tx(`Si las variables fueran ${G('independencia', 'independientes')}, cada celda tendría un número "esperado" de casos que sólo depende de los totales de su fila y su columna.`, `If the variables were ${G('independencia', 'independent')}, each cell would have an "expected" number of cases that depends only on its row and column totals.`),
      tx('χ² suma, celda por celda, qué tan lejos están los conteos observados de los esperados. Mientras más lejos, más evidencia de asociación.', 'χ² adds up, cell by cell, how far the observed counts are from the expected ones. The farther they are, the more evidence of association.'),
      tx(`χ² dice <b>si</b> hay asociación, no qué tan fuerte es: para eso se usa la V de Cramér (un ${G('efecto', 'tamaño del efecto')}).`, `χ² tells you <b>whether</b> there is an association, not how strong it is: for that, Cramér's V is used (an ${G('efecto', 'effect size')}).`),
    ],
    pasos: [
      tx('Construir la tabla de conteos observados.', 'Build the table of observed counts.'),
      tx('Calcular las frecuencias esperadas bajo independencia.', 'Calculate the expected frequencies under independence.'),
      tx('Sumar (O − E)² / E en todas las celdas.', 'Add up (O − E)² / E over all cells.'),
      tx(`Comparar con la distribución χ² con (filas − 1) × (columnas − 1) ${G('gl', 'grados de libertad')}.`, `Compare with the χ² distribution with (rows − 1) × (columns − 1) ${G('gl', 'degrees of freedom')}.`),
      tx('Mirar los residuos para ver qué celdas explican la asociación, y la V de Cramér para su fuerza.', "Look at the residuals to see which cells drive the association, and at Cramér's V for its strength."),
    ],
    ejemplo: tx(`En una tabla de ${T.cat1.name} × ${T.cat2.name}, si en el nivel "${T.cat1.levels[2]}" hay muchos más casos de "${T.cat2.yes}" que los esperados, esa celda tendrá un residuo positivo grande y contribuirá mucho al χ².`, `In a ${T.cat1.name} × ${T.cat2.name} table, if at the "${T.cat1.levels[2]}" level there are many more "${T.cat2.yes}" cases than expected, that cell will have a large positive residual and will contribute a lot to χ².`),
    errores: [
      tx('Usarla con frecuencias esperadas muy pequeñas (usar la prueba exacta de Fisher).', "Using it with very small expected frequencies (use Fisher's exact test)."),
      tx('Interpretar un χ² grande como asociación fuerte (depende del tamaño de muestra).', 'Interpreting a large χ² as a strong association (it depends on sample size).'),
      tx('Usar porcentajes en vez de conteos para calcular el estadístico.', 'Using percentages instead of counts to calculate the statistic.'),
    ],
    reporte: tx('"Se encontró una asociación significativa entre nivel socioeconómico y aspiración universitaria, χ²(2, N = 600) = 35,9, p < 0,001, V de Cramér = 0,24."', '"A significant association was found between socioeconomic status and university aspiration, χ²(2, N = 600) = 35.9, p < 0.001, Cramér\'s V = 0.24."'),
  });

  C.correlacion = (T, G) => ({
    idea: tx(`La ${G('correlacion', 'correlación')} resume en un número, entre −1 y +1, <b>qué tan bien se alinean dos variables numéricas en una recta</b>.`, `${G('correlacion', 'Correlation')} summarizes in one number, between −1 and +1, <b>how well two numeric variables line up along a straight line</b>.`),
    para: tx(`Medir la fuerza y la dirección de la relación entre ${T.xs[0].name} y ${T.y.name}.`, `Measure the strength and direction of the relationship between ${T.xs[0].name} and ${T.y.name}.`),
    cuando: tx('Dos variables numéricas cuya relación es aproximadamente lineal. Es el puente hacia la regresión.', 'Two numeric variables whose relationship is approximately linear. It is the bridge to regression.'),
    datos: tx('Pares de valores (x, y) para cada caso. Conviene graficarlos siempre antes de calcular r.', 'Pairs of values (x, y) for each case. Always plot them before calculating r.'),
    intuicion: [
      tx('Si los casos con valores altos en X también tienden a tener valores altos en Y, la correlación es positiva; si los altos en X tienden a ser bajos en Y, es negativa.', 'If cases with high values on X also tend to have high values on Y, the correlation is positive; if those high on X tend to be low on Y, it is negative.'),
      tx('r se basa en multiplicar las desviaciones de cada caso respecto de las medias: los cuadrantes "concordantes" la empujan hacia +1, los "discordantes" hacia −1.', 'r is based on multiplying each case\'s deviations from the means: the "concordant" quadrants push it toward +1, the "discordant" ones toward −1.'),
      tx(`r² indica la proporción de variación compartida. Y atención: ${G('causalidad', 'correlación no implica causalidad')}.`, `r² indicates the proportion of shared variation. And beware: ${G('causalidad', 'correlation does not imply causation')}.`),
    ],
    pasos: [
      tx('Graficar el diagrama de dispersión.', 'Plot the scatter diagram.'),
      tx('Revisar si la relación es lineal y si hay valores atípicos.', 'Check whether the relationship is linear and whether there are outliers.'),
      tx('Calcular r y r².', 'Calculate r and r².'),
      tx('Probar H₀: ρ = 0 con un estadístico t.', 'Test H₀: ρ = 0 with a t statistic.'),
    ],
    ejemplo: tx(`Si r = 0,36 entre ${T.xs[0].short} y ${T.y.short}, la relación es moderada y positiva, y las variables comparten un 13% de su variación (0,36²). El 87% restante depende de otros factores.`, `If r = 0.36 between ${T.xs[0].short} and ${T.y.short}, the relationship is moderate and positive, and the variables share 13% of their variation (0.36²). The remaining 87% depends on other factors.`),
    errores: [
      tx('Concluir causalidad a partir de una correlación.', 'Concluding causation from a correlation.'),
      tx('Calcular r en relaciones no lineales (una U puede tener r ≈ 0).', 'Calculating r for nonlinear relationships (a U shape can have r ≈ 0).'),
      tx('No revisar valores atípicos, que pueden crear o destruir una correlación.', 'Not checking for outliers, which can create or destroy a correlation.'),
    ],
    reporte: tx('"Las horas de estudio se correlacionaron positivamente con el puntaje, r(118) = 0,36, p < 0,001."', '"Study hours were positively correlated with the score, r(118) = 0.36, p < 0.001."'),
  });

  C.anova = (T, G) => ({
    idea: tx('El ANOVA compara las medias de <b>tres o más grupos</b> con una sola prueba, preguntando si las diferencias <b>entre</b> grupos son grandes en relación con la variación <b>dentro</b> de ellos.', 'ANOVA compares the means of <b>three or more groups</b> with a single test, asking whether the differences <b>between</b> groups are large relative to the variation <b>within</b> them.'),
    para: tx(`Saber si ${T.y.short} difiere según ${T.cat1.name} (${T.cat1.levels.join(', ')}).`, `Find out whether ${T.y.short} differs by ${T.cat1.name} (${T.cat1.levels.join(', ')}).`),
    cuando: tx('Una variable numérica y una variable categórica con 3 o más grupos. Es la generalización de la prueba t.', 'A numeric variable and a categorical variable with 3 or more groups. It is the generalization of the t-test.'),
    datos: tx(`Observaciones independientes, distribución aproximadamente normal en cada grupo y ${G('varianza', 'varianzas')} parecidas entre grupos.`, `Independent observations, an approximately normal distribution in each group and similar ${G('varianza', 'variances')} across groups.`),
    intuicion: [
      tx('La variación total de los datos se divide en dos partes: la que se debe a que los grupos tienen medias distintas (entre) y la que se debe a diferencias individuales (dentro).', 'The total variation in the data is split into two parts: the part due to groups having different means (between) and the part due to individual differences (within).'),
      tx('El estadístico F compara ambas. Si los grupos no difirieran en la población, F rondaría 1; un F grande indica que la separación entre medias es mayor que el "ruido".', 'The F statistic compares the two. If the groups did not differ in the population, F would hover around 1; a large F indicates the separation between means is greater than the "noise".'),
      tx('Un F significativo dice que <b>al menos una</b> media difiere, no cuál: para eso se usan comparaciones post hoc.', 'A significant F says that <b>at least one</b> mean differs, not which one: post hoc comparisons are used for that.'),
    ],
    pasos: [
      tx('Calcular la media de cada grupo y la media general.', 'Calculate the mean of each group and the grand mean.'),
      tx('Descomponer la variación: suma de cuadrados entre y dentro de grupos.', 'Decompose the variation: between-group and within-group sums of squares.'),
      tx('Dividir por los grados de libertad y calcular F.', 'Divide by the degrees of freedom and calculate F.'),
      tx('Obtener el valor p y η² (tamaño del efecto).', 'Obtain the p-value and η² (effect size).'),
      tx('Si F es significativo, hacer comparaciones post hoc (Tukey, Bonferroni).', 'If F is significant, run post hoc comparisons (Tukey, Bonferroni).'),
    ],
    ejemplo: tx(`Si las medias de ${T.y.short} en los niveles ${T.cat1.levels.join(', ')} son claramente distintas y cada grupo es relativamente homogéneo, F será grande. Si los grupos se superponen mucho, aun con medias algo distintas, F será pequeño.`, `If the means of ${T.y.short} at levels ${T.cat1.levels.join(', ')} are clearly different and each group is relatively homogeneous, F will be large. If the groups overlap a lot, even with somewhat different means, F will be small.`),
    errores: [
      tx('Hacer muchas pruebas t en vez de un ANOVA.', 'Running many t-tests instead of an ANOVA.'),
      tx('Concluir cuál grupo difiere sólo con el F global.', 'Concluding which group differs from the overall F alone.'),
      tx('Ignorar varianzas muy distintas entre grupos (usar ANOVA de Welch).', "Ignoring very different variances across groups (use Welch's ANOVA)."),
    ],
    reporte: tx('"El puntaje difirió según nivel socioeconómico, F(2, 207) = 20,9, p < 0,001, η² = 0,17. Las comparaciones de Tukey mostraron que el grupo alto superó a los otros dos."', '"The score differed by socioeconomic status, F(2, 207) = 20.9, p < 0.001, η² = 0.17. Tukey comparisons showed that the high group outperformed the other two."'),
  });

  C.noparam = (T, G) => ({
    idea: tx('Las pruebas no paramétricas comparan grupos usando <b>el orden de los datos y no sus valores</b>, por lo que sirven con escalas ordinales, pocos casos o valores muy extremos.', 'Nonparametric tests compare groups using <b>the order of the data rather than their values</b>, so they work with ordinal scales, few cases or very extreme values.'),
    para: tx(`Saber si los casos de un grupo tienden a tener valores mayores que los de otro; por ejemplo, ${T.group.a} y ${T.group.b}.`, `Find out whether the cases in one group tend to have larger values than those in another; for example, ${T.group.a} and ${T.group.b}.`),
    cuando: tx('Una variable ordinal, o una numérica con pocos casos y forma muy asimétrica. Son la alternativa a la prueba t y al ANOVA.', 'An ordinal variable, or a numeric one with few cases and a very skewed shape. They are the alternative to the t-test and ANOVA.'),
    datos: tx('Datos que se puedan ordenar de menor a mayor. Los casos deben ser independientes, o estar correctamente emparejados.', 'Data that can be put in order from smallest to largest. Cases must be independent, or correctly paired.'),
    intuicion: [
      tx('Pon a todos en una sola fila, del menor al mayor, sin mirar de qué grupo vienen. Cada uno recibe su puesto.', 'Put everyone in a single line, from smallest to largest, without looking at which group they come from. Each one gets a rank.'),
      tx('Si los grupos fueran iguales, estarían mezclados a lo largo de la fila. Si uno tiende a valores mayores, se concentrará al final.', 'If the groups were equal, they would be mixed along the line. If one tends to have larger values, it will be concentrated at the end.'),
      tx(`El ${G('valor-p', 'valor p')} indica con qué frecuencia aparecería una separación así sólo por azar.`, `The ${G('valor-p', 'p-value')} shows how often a separation like this would appear by chance alone.`),
    ],
    pasos: [
      tx('Identificar si los grupos son de personas distintas o de las mismas.', 'Identify whether the groups are made up of different people or the same ones.'),
      tx('Ordenar los datos y asignar puestos; los empates comparten el promedio.', 'Put the data in order and assign ranks; ties share the average.'),
      tx('Sumar los puestos de cada grupo y calcular el estadístico (U, W o H).', 'Add up the ranks of each group and calculate the statistic (U, W or H).'),
      tx('Obtener el valor p.', 'Obtain the p-value.'),
      tx('Informar un tamaño del efecto, como la probabilidad de superioridad.', 'Report an effect size, such as the probability of superiority.'),
    ],
    ejemplo: tx(`Doce personas responden de 1 a 5 qué tan satisfechas están. Si las seis de "${T.group.b}" ocupan en su mayoría los últimos puestos de la fila, hay indicios de que su satisfacción tiende a ser mayor.`, `Twelve people answer from 1 to 5 how satisfied they are. If most of the six from "${T.group.b}" take up the last places in the line, there are signs that their satisfaction tends to be higher.`),
    errores: [
      tx('Creer que no tienen ningún supuesto: la independencia de los casos sigue siendo necesaria.', 'Thinking they have no assumptions: independence of cases is still necessary.'),
      tx('Afirmar siempre que comparan medianas.', 'Always claiming that they compare medians.'),
      tx('Confundir la suma de rangos de Wilcoxon (grupos distintos) con la de rangos con signo (datos pareados).', 'Confusing the Wilcoxon rank-sum test (different groups) with the signed-rank test (paired data).'),
      tx('Usar Mann-Whitney con las mismas personas medidas dos veces.', 'Using Mann-Whitney with the same people measured twice.'),
    ],
    reporte: tx('"Quienes participaron en el taller informaron mayor satisfacción (mediana = 4) que quienes no participaron (mediana = 2), U = 4,5; p = 0,037; probabilidad de superioridad = 0,88."', '"Those who took part in the workshop reported higher satisfaction (median = 4) than those who did not (median = 2), U = 4.5, p = 0.037, probability of superiority = 0.88."'),
  });

  C.efecto = (T, G) => ({
    idea: tx(`El ${G('efecto', 'tamaño del efecto')} mide <b>qué tan grande</b> es una diferencia o relación. La ${G('potencia', 'potencia')} indica <b>qué tan capaz</b> es un estudio de detectarla.`, `${G('efecto', 'Effect size')} measures <b>how large</b> a difference or relationship is. ${G('potencia', 'Power')} indicates <b>how capable</b> a study is of detecting it.`),
    para: tx('Decidir si un resultado importa en la práctica, y planificar cuántos casos se necesitan antes de recoger los datos.', 'Decide whether a result matters in practice, and plan how many cases are needed before collecting the data.'),
    cuando: tx('Siempre que se informe una prueba de hipótesis, y al diseñar cualquier estudio que compare grupos o relacione variables.', 'Whenever a hypothesis test is reported, and when designing any study that compares groups or relates variables.'),
    datos: tx('Para el efecto: las medias y desviaciones, o los porcentajes de cada grupo. Para planificar: la diferencia mínima que importa, α y la potencia deseada.', 'For the effect: the means and standard deviations, or the percentages of each group. For planning: the smallest difference that matters, α and the desired power.'),
    intuicion: [
      tx('El valor p mezcla dos cosas: el tamaño de la diferencia y el número de casos. Con suficientes casos, hasta una diferencia mínima resulta significativa.', 'The p-value mixes two things: the size of the difference and the number of cases. With enough cases, even a tiny difference is significant.'),
      tx('El tamaño del efecto separa la primera. No crece por tener más casos: sólo se estima con mayor precisión.', 'Effect size isolates the first. It does not grow with more cases: it is only estimated more precisely.'),
      tx('Con pocos casos ocurre lo contrario: una diferencia importante puede pasar inadvertida. Un resultado no significativo con poca potencia dice muy poco.', 'With few cases the opposite happens: an important difference may go unnoticed. A non-significant result with low power says very little.'),
    ],
    pasos: [
      tx('Definir la diferencia mínima que importaría.', 'Define the smallest difference that would matter.'),
      tx('Calcular los casos necesarios para detectarla.', 'Calculate the cases needed to detect it.'),
      tx('Recoger los datos y hacer la prueba.', 'Collect the data and run the test.'),
      tx('Informar el efecto con su intervalo de confianza, en unidades originales y estandarizadas.', 'Report the effect with its confidence interval, in original and standardized units.'),
      tx('Discutir si esa magnitud es relevante.', 'Discuss whether that magnitude is relevant.'),
    ],
    ejemplo: tx(`En ${T.y.name}, la desviación estándar es de ${T.y.sd} ${T.y.unit}. Un efecto de d = 0,2 entre ${T.group.a} y ${T.group.b} equivale a ${Stats.fmt(0.2 * T.y.sd, 1)} ${T.y.unit}. ¿Es mucho o poco? Depende de lo que esa diferencia signifique para ${T.pop.who}.`, `In ${T.y.name}, the standard deviation is ${T.y.sd} ${T.y.unit}. An effect of d = 0.2 between ${T.group.a} and ${T.group.b} is equivalent to ${Stats.fmt(0.2 * T.y.sd, 1)} ${T.y.unit}. Is that a lot or a little? It depends on what that difference means for ${T.pop.who}.`),
    errores: [
      tx('Usar el valor p como medida de importancia.', 'Using the p-value as a measure of importance.'),
      tx('Concluir "no hay efecto" a partir de un estudio pequeño no significativo.', 'Concluding "there is no effect" from a small non-significant study.'),
      tx('Aplicar las etiquetas "pequeño, mediano, grande" sin mirar el contexto.', 'Applying the labels "small, medium, large" without looking at the context.'),
      tx('Calcular la potencia después del estudio con el efecto observado.', 'Calculating power after the study with the observed effect.'),
    ],
    reporte: tx('"El grupo que asistió al taller informó mayor confianza (M = 6,4; DE = 1,8) que el grupo de comparación (M = 5,5; DE = 1,8), diferencia = 0,9 puntos, IC 95% [0,1; 1,7], d = 0,50. El tamaño de la muestra se definió para detectar d = 0,65 con una potencia de 80%."', '"The group that attended the workshop reported higher trust (M = 6.4, SD = 1.8) than the comparison group (M = 5.5, SD = 1.8), difference = 0.9 points, 95% CI [0.1, 1.7], d = 0.50. The sample size was set to detect d = 0.65 with 80% power."'),
  });

  // ===================== NIVEL 3 =====================
  C.regsimple = (T, G) => ({
    idea: tx(`La regresión simple encuentra <b>la recta que mejor resume</b> cómo cambia una variable cuando cambia otra, y cuantifica ese cambio con un número: la pendiente.`, `Simple regression finds <b>the line that best summarizes</b> how one variable changes when another changes, and quantifies that change with one number: the slope.`),
    para: tx(`Estimar cuánto cambia ${T.y.short} por cada unidad de ${T.xs[0].short}, y predecir valores.`, `Estimate how much ${T.y.short} changes for each unit of ${T.xs[0].short}, and predict values.`),
    cuando: tx(`Una ${G('dependiente', 'variable dependiente')} numérica y una ${G('independiente', 'variable independiente')} (numérica o dicotómica), con relación aproximadamente lineal.`, `A numeric ${G('dependiente', 'dependent variable')} and an ${G('independiente', 'independent variable')} (numeric or dichotomous), with an approximately linear relationship.`),
    datos: tx('Pares (x, y) por caso. Los supuestos se revisan en el módulo 3.4.', 'Pairs (x, y) per case. Assumptions are checked in module 3.4.'),
    intuicion: [
      tx(`La recta Ŷ = b₀ + b₁X tiene dos números: el intercepto (dónde corta el eje cuando X = 0) y la pendiente o ${G('coeficiente', 'coeficiente')} (cuánto sube Y por cada unidad de X).`, `The line Ŷ = b₀ + b₁X has two numbers: the intercept (where it crosses the axis when X = 0) and the slope or ${G('coeficiente', 'coefficient')} (how much Y rises for each unit of X).`),
      tx(`Ninguna recta pasa por todos los puntos: la distancia vertical entre cada punto y la recta es su ${G('residuo', 'residuo')}. El método de ${G('mco', 'mínimos cuadrados')} elige la recta que hace la suma de residuos al cuadrado lo más pequeña posible.`, `No line passes through every point: the vertical distance between each point and the line is its ${G('residuo', 'residual')}. The ${G('mco', 'least squares')} method chooses the line that makes the sum of squared residuals as small as possible.`),
      tx(`El ${G('r2', 'R²')} indica qué parte de la variación de Y explica la recta. En regresión simple, R² = r².`, `${G('r2', 'R²')} indicates how much of the variation in Y the line explains. In simple regression, R² = r².`),
    ],
    pasos: [
      tx('Graficar Y contra X.', 'Plot Y against X.'),
      tx('Estimar la recta por MCO.', 'Estimate the line by OLS.'),
      tx('Interpretar la pendiente en las unidades de las variables.', 'Interpret the slope in the units of the variables.'),
      tx('Evaluar su significancia (t y p) y el ajuste (R²).', 'Evaluate its significance (t and p) and the fit (R²).'),
      tx('Revisar los residuos.', 'Check the residuals.'),
    ],
    ejemplo: tx(`Si la pendiente fuera ${String(T.xs[0].beta).replace('.', ',')}, cada unidad adicional de ${T.xs[0].short} (${T.xs[0].unit}) se asociaría, en promedio, con ${T.xs[0].beta >= 0 ? 'un aumento' : 'una disminución'} de ${String(Math.abs(T.xs[0].beta)).replace('.', ',')} ${T.y.unit} en ${T.y.short}.`, `If the slope were ${T.xs[0].beta}, each additional unit of ${T.xs[0].short} (${T.xs[0].unit}) would be associated, on average, with ${T.xs[0].beta >= 0 ? 'an increase' : 'a decrease'} of ${Math.abs(T.xs[0].beta)} ${T.y.unit} in ${T.y.short}.`),
    errores: [
      tx('Interpretar la pendiente como un efecto causal sin un diseño que lo justifique.', 'Interpreting the slope as a causal effect without a design that justifies it.'),
      tx('Interpretar el intercepto cuando X = 0 está fuera del rango de los datos.', 'Interpreting the intercept when X = 0 lies outside the range of the data.'),
      tx('Extrapolar predicciones muy lejos de los valores observados.', 'Extrapolating predictions far from the observed values.'),
    ],
    reporte: tx('"Cada hora adicional de estudio semanal se asoció con un aumento de 9,7 puntos en la prueba (b = 9,7, EE = 2,1, p < 0,001; R² = 0,16)."', '"Each additional weekly hour of study was associated with a 9.7-point increase on the test (b = 9.7, SE = 2.1, p < 0.001; R² = 0.16)."'),
  });

  C.regresion = (T, G) => ({
    idea: tx(`La regresión múltiple estima el efecto de cada variable <b>manteniendo constantes las demás</b>: es la forma estadística de "${G('control', 'controlar')}".`, `Multiple regression estimates the effect of each variable <b>holding the others constant</b>: it is the statistical way to "${G('control', 'control for')}" things.`),
    para: tx(`Separar la contribución de varias variables a ${T.y.short}, y reducir el riesgo de que una relación se deba a una ${G('confusion', 'variable de confusión')}.`, `Separate the contribution of several variables to ${T.y.short}, and reduce the risk that a relationship is due to a ${G('confusion', 'confounding variable')}.`),
    cuando: tx('Una variable dependiente numérica y varios predictores (numéricos o categóricos codificados como dummies). Es la herramienta central de la investigación social cuantitativa.', 'A numeric dependent variable and several predictors (numeric, or categorical coded as dummies). It is the central tool of quantitative social research.'),
    datos: tx('Una base de datos con la dependiente y todos los predictores para cada caso.', 'A dataset with the dependent variable and all the predictors for each case.'),
    intuicion: [
      tx(`En la regresión simple, la pendiente de ${T.xs[0].short} mezcla su efecto propio con el de todo lo que se relaciona con ella. En la múltiple, cada coeficiente responde: si comparo casos iguales en las demás variables, ¿cuánto difieren en Y por una unidad más de X?`, `In simple regression, the slope of ${T.xs[0].short} mixes its own effect with that of everything related to it. In multiple regression, each coefficient answers: if I compare cases that are equal on the other variables, how much do they differ in Y for one more unit of X?`),
      tx(`Las variables categóricas entran como ${G('dummy', 'variables dicotómicas')}: su coeficiente es la diferencia con la ${G('referencia', 'categoría de referencia')}.`, `Categorical variables enter as ${G('dummy', 'dummy variables')}: their coefficient is the difference from the ${G('referencia', 'reference category')}.`),
      tx('El R² del modelo indica cuánto explica el conjunto; cada coeficiente tiene su propia prueba t.', 'The R² of the model indicates how much the set explains; each coefficient has its own t-test.'),
    ],
    pasos: [
      tx('Definir el modelo según la teoría: ¿qué controles son necesarios?', 'Define the model based on theory: which controls are needed?'),
      tx('Estimar por MCO.', 'Estimate by OLS.'),
      tx('Interpretar cada coeficiente "manteniendo lo demás constante".', 'Interpret each coefficient "holding everything else constant".'),
      tx('Evaluar significancia, intervalos y R².', 'Evaluate significance, intervals and R².'),
      tx('Revisar supuestos (módulo 3.4) y considerar interacciones (módulo 3.5).', 'Check assumptions (module 3.4) and consider interactions (module 3.5).'),
    ],
    ejemplo: tx(`Si el coeficiente de ${T.group.v} es positivo, significa que, entre ${T.pop.units} con los mismos valores de ${T.xs.map((x) => x.short).join(', ')}, quienes pertenecen a ${T.group.b} tienen en promedio más ${T.y.short} que ${T.group.a}.`, `If the coefficient of ${T.group.v} is positive, it means that among ${T.pop.units} with the same values of ${T.xs.map((x) => x.short).join(', ')}, those in ${T.group.b} have on average more ${T.y.short} than ${T.group.a}.`),
    errores: [
      tx('Agregar controles que son consecuencia de la variable de interés (controlar por un mediador).', 'Adding controls that are a consequence of the variable of interest (controlling for a mediator).'),
      tx('Comparar la magnitud de coeficientes de variables medidas en unidades distintas.', 'Comparing the magnitude of coefficients of variables measured in different units.'),
      tx('Interpretar un coeficiente sin la cláusula "manteniendo constantes las demás variables".', 'Interpreting a coefficient without the clause "holding the other variables constant".'),
    ],
    reporte: tx('Se presenta una tabla con coeficientes, errores estándar (o IC) y estrellas de significancia, con varios modelos en columnas (por ejemplo, sin y con controles), más R² y n al pie.', 'A table is presented with coefficients, standard errors (or CIs) and significance stars, with several models in columns (for example, without and with controls), plus R² and n at the bottom.'),
  });

  C.formas = (T, G) => ({
    idea: tx(`La regresión puede incluir <b>grupos</b>, <b>curvas</b> y <b>porcentajes</b>: basta con preparar bien las variables antes de estimar.`, `Regression can include <b>groups</b>, <b>curves</b> and <b>percentages</b>: you only need to prepare the variables well before estimating.`),
    para: tx('Comparar tres o más categorías controlando por otras variables, describir relaciones que cambian de dirección y expresar efectos en porcentajes.', 'Compare three or more categories controlling for other variables, describe relationships that change direction and express effects in percentages.'),
    cuando: tx('Cuando un predictor es categórico, cuando el gráfico muestra una curva o cuando los aumentos se entienden mejor como porcentajes, como en los ingresos.', 'When a predictor is categorical, when the chart shows a curve or when increases are better understood as percentages, as with income.'),
    datos: tx('Una variable dependiente numérica. Para el logaritmo, sólo valores mayores que cero.', 'A numeric dependent variable. For the logarithm, only values greater than zero.'),
    intuicion: [
      tx(`Una variable con tres categorías entra como dos ${G('dummy', 'variables dicotómicas')}. La que queda fuera es la ${G('referencia', 'referencia')}, y cada coeficiente es una distancia hasta ella.`, `A variable with three categories enters as two ${G('dummy', 'dummy variables')}. The one left out is the ${G('referencia', 'reference')}, and each coefficient is a distance from it.`),
      tx(`Al agregar X², la recta se convierte en una curva con un ${G('cuadratico', 'punto máximo o mínimo')}. El efecto de X deja de ser un solo número.`, `When X² is added, the line becomes a curve with a ${G('cuadratico', 'maximum or minimum point')}. The effect of X is no longer a single number.`),
      tx(`Al usar el ${G('logaritmo', 'logaritmo')} de Y, los coeficientes pasan a leerse como cambios porcentuales.`, `When the ${G('logaritmo', 'logarithm')} of Y is used, the coefficients are read as percentage changes.`),
    ],
    pasos: [
      tx('Graficar la relación antes de decidir su forma.', 'Plot the relationship before deciding its shape.'),
      tx('Elegir una referencia con sentido para las categorías.', 'Choose a meaningful reference for the categories.'),
      tx('Agregar el cuadrado o el logaritmo si el gráfico o la teoría lo justifican.', 'Add the square or the logarithm if the chart or the theory justifies it.'),
      tx('Estimar y mostrar las predicciones en un gráfico.', 'Estimate and show the predictions in a chart.'),
      tx('Redactar en unidades comprensibles: diferencias, punto de cambio o porcentajes.', 'Write it up in understandable units: differences, turning point or percentages.'),
    ],
    ejemplo: tx(`Para comparar ${T.y.short} según ${T.cat1.name}, se deja "${T.cat1.levels[0]}" como referencia. El modelo entrega dos coeficientes: la distancia de "${T.cat1.levels[1]}" y la de "${T.cat1.levels[2]}" respecto de ese grupo.`, `To compare ${T.y.short} by ${T.cat1.name}, "${T.cat1.levels[0]}" is left as the reference. The model gives two coefficients: the distance of "${T.cat1.levels[1]}" and that of "${T.cat1.levels[2]}" from that group.`),
    errores: [
      tx('Usar códigos de categorías sin orden (1 = norte, 2 = centro…) como si fueran números.', 'Using codes of unordered categories (1 = north, 2 = center…) as if they were numbers.'),
      tx('Interpretar un coeficiente de categoría sin decir con quién se compara.', 'Interpreting a category coefficient without saying who it is compared with.'),
      tx('Interpretar por separado los coeficientes de X y X².', 'Interpreting the coefficients of X and X² separately.'),
      tx('Usar el logaritmo sin notar que se perdieron los casos con valor cero.', 'Using the logarithm without noticing that cases with a value of zero were lost.'),
    ],
    reporte: tx('"El ingreso aumenta con la edad hasta los 50 años y luego disminuye (edad: b = 60, p < 0,001; edad²: b = −0,6, p < 0,001). Un gráfico muestra las predicciones entre los 20 y los 75 años."', '"Income increases with age up to age 50 and then decreases (age: b = 60, p < 0.001; age²: b = −0.6, p < 0.001). A chart shows the predictions between ages 20 and 75."'),
  });

  C.supuestos = (T, G) => ({
    idea: tx(`Un modelo de regresión siempre entrega números. <b>Diagnosticarlo</b> es revisar si esos números son confiables, mirando sobre todo los ${G('residuo', 'residuos')}.`, `A regression model always returns numbers. <b>Diagnosing</b> it means checking whether those numbers can be trusted, looking mainly at the ${G('residuo', 'residuals')}.`),
    para: tx('Detectar problemas que sesgan los coeficientes o invalidan los errores estándar, y saber cómo corregirlos.', 'Detect problems that bias the coefficients or invalidate the standard errors, and know how to fix them.'),
    cuando: tx('Después de estimar cualquier regresión, antes de interpretarla con confianza.', 'After estimating any regression, before interpreting it with confidence.'),
    datos: tx('El modelo estimado y sus residuos.', 'The estimated model and its residuals.'),
    intuicion: [
      tx('Los supuestos se recuerdan con L·I·N·E: Linealidad, Independencia, Normalidad de los residuos e igualdad de varianzas (homocedasticidad).', 'The assumptions are remembered as L·I·N·E: Linearity, Independence, Normality of residuals and Equal variance (homoscedasticity).'),
      tx(`No todos los problemas son igual de graves: la no linealidad sesga los coeficientes; la ${G('hetero', 'heterocedasticidad')} "sólo" afecta los errores estándar (se corrige con ${G('robustos', 'errores robustos')}); la falta de normalidad importa poco con muestras grandes.`, `Not all problems are equally serious: nonlinearity biases the coefficients; ${G('hetero', 'heteroscedasticity')} "only" affects the standard errors (fixed with ${G('robustos', 'robust errors')}); non-normality matters little with large samples.`),
      tx(`También hay que revisar ${G('influyente', 'casos influyentes')} y ${G('multicol', 'multicolinealidad')}.`, `You also need to check for ${G('influyente', 'influential cases')} and ${G('multicol', 'multicollinearity')}.`),
    ],
    pasos: [
      tx('Graficar residuos vs. valores ajustados (linealidad y varianza).', 'Plot residuals vs. fitted values (linearity and variance).'),
      tx('Mirar el gráfico Q-Q (normalidad).', 'Look at the Q-Q plot (normality).'),
      tx('Revisar la distancia de Cook (influencia).', "Check Cook's distance (influence)."),
      tx('Calcular VIF (multicolinealidad).', 'Calculate the VIF (multicollinearity).'),
      tx('Pensar en el diseño: ¿hay agrupación o mediciones repetidas? (independencia).', 'Think about the design: is there clustering or repeated measurement? (independence).'),
    ],
    ejemplo: tx(`Si al graficar los residuos de ${T.y.short} vemos que su dispersión crece con los valores ajustados (forma de embudo), los coeficientes siguen siendo válidos, pero conviene reportar errores estándar robustos.`, `If, when plotting the residuals of ${T.y.short}, we see that their spread grows with the fitted values (a funnel shape), the coefficients are still valid, but robust standard errors should be reported.`),
    errores: [
      tx('Eliminar casos atípicos sólo para "mejorar" el ajuste.', 'Removing outliers just to "improve" the fit.'),
      tx('Obsesionarse con la normalidad de los residuos en muestras grandes.', 'Obsessing over the normality of residuals in large samples.'),
      tx('Ignorar la independencia cuando los datos están agrupados.', 'Ignoring independence when the data are clustered.'),
    ],
    reporte: tx('"Los diagnósticos no mostraron problemas de multicolinealidad (VIF < 2). Dada la evidencia de heterocedasticidad (Breusch-Pagan p < 0,01), se reportan errores estándar robustos (HC1)."', '"The diagnostics showed no multicollinearity problems (VIF < 2). Given evidence of heteroscedasticity (Breusch-Pagan p < 0.01), robust standard errors (HC1) are reported."'),
  });

  C.interacciones = (T, G) => ({
    idea: tx(`Una ${G('interaccion', 'interacción')} permite que el efecto de una variable <b>dependa</b> del valor de otra.`, `An ${G('interaccion', 'interaction')} allows the effect of one variable to <b>depend</b> on the value of another.`),
    para: tx(`Responder preguntas como: ¿el efecto de ${T.xs[0].short} sobre ${T.y.short} es el mismo en ${T.group.a} y ${T.group.b}?`, `Answer questions such as: is the effect of ${T.xs[0].short} on ${T.y.short} the same for ${T.group.a} and ${T.group.b}?`),
    cuando: tx('Cuando la teoría sugiere que una variable modera el efecto de otra: efectos distintos por género, nivel socioeconómico, contexto...', 'When theory suggests that one variable moderates the effect of another: different effects by gender, socioeconomic status, context...'),
    datos: tx('Las dos variables que interactúan y su producto, además de los términos principales.', 'The two interacting variables and their product, in addition to the main terms.'),
    intuicion: [
      tx('Sin interacción, el modelo obliga a que las rectas de cada grupo sean paralelas: misma pendiente, distinta altura. Con interacción, las pendientes pueden diferir.', 'Without an interaction, the model forces the lines for each group to be parallel: same slope, different height. With an interaction, the slopes can differ.'),
      tx(`Al incluir el producto X × D, cambia el significado de los demás coeficientes: el de X pasa a ser su efecto <b>sólo cuando D = 0</b>. Por eso conviene ${G('centrar', 'centrar')} las variables.`, `Including the product X × D changes the meaning of the other coefficients: the coefficient of X becomes its effect <b>only when D = 0</b>. That is why it helps to ${G('centrar', 'center')} the variables.`),
      tx('La forma más clara de comunicar una interacción es mostrar el efecto de X dentro de cada grupo (pendientes simples) o graficar las rectas.', 'The clearest way to communicate an interaction is to show the effect of X within each group (simple slopes) or to plot the lines.'),
    ],
    pasos: [
      tx('Plantear la hipótesis de moderación.', 'State the moderation hypothesis.'),
      tx('Incluir X, Z y X × Z en el modelo.', 'Include X, Z and X × Z in the model.'),
      tx('Interpretar el coeficiente de la interacción (diferencia de pendientes).', 'Interpret the interaction coefficient (difference in slopes).'),
      tx('Calcular y graficar los efectos de X en distintos valores de Z.', 'Calculate and plot the effects of X at different values of Z.'),
    ],
    ejemplo: tx(`Si el coeficiente de ${T.xs[0].v}:${T.group.v} es negativo, el efecto de ${T.xs[0].short} es más débil en ${T.group.b} que en ${T.group.a}.`, `If the coefficient of ${T.xs[0].v}:${T.group.v} is negative, the effect of ${T.xs[0].short} is weaker for ${T.group.b} than for ${T.group.a}.`),
    errores: [
      tx('Omitir los términos principales y dejar sólo el producto.', 'Omitting the main terms and keeping only the product.'),
      tx('Interpretar el coeficiente de X como "el efecto de X" en un modelo con interacción.', 'Interpreting the coefficient of X as "the effect of X" in a model with an interaction.'),
      tx('Concluir que "hay efecto en un grupo y no en el otro" sin probar la diferencia entre pendientes.', 'Concluding that "there is an effect in one group and not in the other" without testing the difference between slopes.'),
    ],
    reporte: tx('"La interacción entre horas de estudio y tipo de establecimiento fue significativa (b = −5,8, p = 0,04): el efecto de las horas fue de 8,8 puntos en establecimientos públicos y de 3,0 en privados."', '"The interaction between study hours and type of school was significant (b = −5.8, p = 0.04): the effect of hours was 8.8 points in public schools and 3.0 in private ones."'),
  });

  C.modelos = (T, G) => ({
    idea: tx('Un buen modelo no es el que tiene más variables ni el R² más alto: es el que <b>responde tu pregunta</b> con las variables necesarias.', 'A good model is not the one with the most variables or the highest R²: it is the one that <b>answers your question</b> with the variables it needs.'),
    para: tx('Decidir qué variables incluir, saber si un grupo de variables aporta algo y elegir entre modelos alternativos.', 'Decide which variables to include, find out whether a set of variables contributes something and choose between alternative models.'),
    cuando: tx('Siempre que tengas más variables disponibles de las que conviene usar, o que presentes varios modelos en una misma tabla.', 'Whenever you have more variables available than you should use, or present several models in the same table.'),
    datos: tx('Los mismos casos en todos los modelos que vas a comparar.', 'The same cases in all the models you are going to compare.'),
    intuicion: [
      tx(`Agregar variables siempre mejora el ajuste a tus datos, aunque sean inútiles. Si el modelo aprende el azar de la muestra, hay ${G('sobreajuste', 'sobreajuste')} y falla con datos nuevos.`, `Adding variables always improves the fit to your data, even if they are useless. If the model learns the randomness of the sample, there is ${G('sobreajuste', 'overfitting')} and it fails with new data.`),
      tx(`Por eso los criterios de comparación, como el ${G('aic', 'AIC y el BIC')}, descuentan puntos por cada variable.`, `That is why comparison criteria, such as ${G('aic', 'AIC and BIC')}, deduct points for each variable.`),
      tx(`Si un modelo contiene a otro, son ${G('modanidados', 'modelos anidados')} y se pueden comparar con una prueba F.`, `If one model contains another, they are ${G('modanidados', 'nested models')} and can be compared with an F-test.`),
    ],
    pasos: [
      tx('Definir si el objetivo es explicar o predecir.', 'Define whether the aim is to explain or to predict.'),
      tx('Elegir las variables con teoría, antes de mirar resultados.', 'Choose the variables with theory, before looking at results.'),
      tx('Fijar una muestra común para todos los modelos.', 'Set a common sample for all the models.'),
      tx('Agregar bloques y ver cómo cambian el coeficiente de interés y el ajuste.', 'Add blocks and see how the coefficient of interest and the fit change.'),
      tx('Comprobar si la conclusión se mantiene con otras decisiones razonables.', 'Check whether the conclusion holds under other reasonable decisions.'),
    ],
    ejemplo: tx(`Para estudiar la relación entre ${T.xs[0].short} y ${T.y.short}, el modelo 1 incluye sólo ${T.xs[0].short}; el modelo 2 agrega ${T.xs[1].short} y ${T.xs[2].short}; el modelo 3 agrega ${T.group.name}.`, `To study the relationship between ${T.xs[0].short} and ${T.y.short}, model 1 includes only ${T.xs[0].short}; model 2 adds ${T.xs[1].short} and ${T.xs[2].short}; model 3 adds ${T.group.name}.`),
    errores: [
      tx('Elegir el modelo con el R² más alto.', 'Choosing the model with the highest R².'),
      tx('Sacar un control importante porque su valor p es mayor que 0,05.', 'Removing an important control because its p-value is above 0.05.'),
      tx('Comparar modelos estimados con distinto número de casos.', 'Comparing models estimated with different numbers of cases.'),
      tx('Probar muchos modelos e informar sólo el que "funcionó".', 'Trying many models and reporting only the one that "worked".'),
    ],
    reporte: tx('"Al agregar las variables familiares, el modelo mejora (ΔR² = 0,06; F(2, 195) = 7,9; p < 0,001) y el coeficiente de horas de estudio baja de 9,1 a 7,4. Los tres modelos usan los mismos 200 casos."', '"When the family variables are added, the model improves (ΔR² = 0.06; F(2, 195) = 7.9; p < 0.001) and the coefficient of study hours falls from 9.1 to 7.4. All three models use the same 200 cases."'),
  });

  C.causalidad = (T, G) => ({
    idea: tx(`Hablar de causas es comparar lo que pasó con lo que <b>habría pasado</b>: el ${G('contrafactual', 'contrafactual')}. Como no se observa, hay que buscar una comparación justa.`, `Talking about causes means comparing what happened with what <b>would have happened</b>: the ${G('contrafactual', 'counterfactual')}. Since it is not observed, a fair comparison must be found.`),
    para: tx('Decidir qué variables controlar, evaluar si un estudio permite hablar de efectos y no prometer más de lo que muestran los datos.', 'Decide which variables to control for, judge whether a study supports talking about effects and avoid promising more than the data show.'),
    cuando: tx('Siempre que la pregunta sea "¿X produce Y?", y también antes de elegir los controles de una regresión.', 'Whenever the question is "does X produce Y?", and also before choosing the controls of a regression.'),
    datos: tx('Antes que datos, conocimiento del tema: qué ocurre primero y qué influye en qué.', 'Before data, knowledge of the subject: what happens first and what influences what.'),
    intuicion: [
      tx(`Una ${G('confusion', 'variable de confusión')} influye en la causa y en el resultado, y crea una relación engañosa. Se corrige comparando casos parecidos.`, `A ${G('confusion', 'confounding variable')} influences the cause and the outcome, and creates a misleading relationship. It is corrected by comparing similar cases.`),
      tx(`Controlar de más también desvía el resultado: ocurre con un ${G('mediador', 'mediador')} o un ${G('colisionador', 'colisionador')}.`, `Controlling for too much also distorts the result: it happens with a ${G('mediador', 'mediator')} or a ${G('colisionador', 'collider')}.`),
      tx(`La ${G('asignacion', 'asignación aleatoria')} equilibra los grupos en todo, incluso en lo que nadie midió.`, `${G('asignacion', 'Random assignment')} balances the groups on everything, even on what nobody measured.`),
    ],
    pasos: [
      tx('Formular la pregunta: qué causa, qué resultado y comparado con qué.', 'State the question: which cause, which outcome and compared with what.'),
      tx('Dibujar un diagrama con flechas.', 'Draw a diagram with arrows.'),
      tx('Identificar confusores, mediadores y colisionadores.', 'Identify confounders, mediators and colliders.'),
      tx('Elegir el diseño o los controles.', 'Choose the design or the controls.'),
      tx('Declarar los supuestos y qué tan sensible es el resultado.', 'State the assumptions and how sensitive the result is.'),
    ],
    ejemplo: tx(`Si ${T.xs[0].short} y ${T.y.short} se relacionan, hay cuatro explicaciones posibles: que lo primero influya en lo segundo, que sea al revés, que una tercera variable influya en ambos o que la muestra se haya elegido de una forma que crea la relación.`, `If ${T.xs[0].short} and ${T.y.short} are related, there are four possible explanations: the first influences the second, it is the other way around, a third variable influences both, or the sample was chosen in a way that creates the relationship.`),
    errores: [
      tx('Controlar por todo lo disponible.', 'Controlling for everything available.'),
      tx('Creer que un valor p pequeño prueba una causa.', 'Believing that a small p-value proves a cause.'),
      tx('Controlar por una consecuencia de X.', 'Controlling for a consequence of X.'),
      tx('Usar palabras causales en las conclusiones de un estudio que sólo describe asociaciones.', 'Using causal words in the conclusions of a study that only describes associations.'),
    ],
    reporte: tx('"Controlando por la educación de los padres y la edad, asistir a los talleres se asocia con 4 puntos más. No se controló por horas de estudio, porque pueden ser consecuencia de los talleres. No se descartan confusores no medidos, como la motivación."', '"Controlling for parents\' education and age, attending the workshops is associated with 4 more points. Study hours were not controlled for, because they may be a consequence of the workshops. Unmeasured confounders, such as motivation, cannot be ruled out."'),
  });

  // ===================== NIVEL 4 =====================
  C.logit = (T, G) => ({
    idea: tx('Cuando el resultado es <b>sí/no</b>, la regresión logística modela la <b>probabilidad</b> de que ocurra, garantizando que siempre quede entre 0% y 100%.', 'When the outcome is <b>yes/no</b>, logistic regression models the <b>probability</b> that it occurs, ensuring it always stays between 0% and 100%.'),
    para: tx(`Explicar resultados dicotómicos: ${T.cat2.event}, votar, estar empleado, haber sido víctima de un delito...`, `Explain dichotomous outcomes: ${T.cat2.event}, voting, being employed, having been a victim of a crime...`),
    cuando: tx('Variable dependiente con dos categorías (0/1) y uno o más predictores.', 'A dependent variable with two categories (0/1) and one or more predictors.'),
    datos: tx('Una variable 0/1 y los predictores. Se necesitan suficientes casos en ambas categorías.', 'A 0/1 variable and the predictors. Enough cases are needed in both categories.'),
    intuicion: [
      tx('Una recta aplicada a datos 0/1 puede predecir probabilidades negativas o mayores a 100%. La regresión logística usa una curva en forma de S.', 'A straight line applied to 0/1 data can predict negative probabilities or probabilities above 100%. Logistic regression uses an S-shaped curve.'),
      tx(`Para lograrlo, modela los ${G('logodds', 'log-odds')} con una ecuación lineal. Por eso los coeficientes están en esa escala, poco intuitiva, y se traducen a ${G('or', 'razones de odds')} con e^β.`, `To do so, it models the ${G('logodds', 'log-odds')} with a linear equation. That is why the coefficients are on that (not very intuitive) scale, and are translated into ${G('or', 'odds ratios')} with e^β.`),
      tx(`Se estima por ${G('mv', 'máxima verosimilitud')}. Para comunicar resultados, muchas veces lo más claro son las probabilidades predichas.`, `It is estimated by ${G('mv', 'maximum likelihood')}. To communicate results, predicted probabilities are often the clearest option.`),
    ],
    pasos: [
      tx('Codificar el resultado como 0/1.', 'Code the outcome as 0/1.'),
      tx('Estimar el modelo logit.', 'Estimate the logit model.'),
      tx('Mirar el signo de cada β (¿aumenta o reduce la probabilidad?).', 'Look at the sign of each β (does it increase or reduce the probability?).'),
      tx('Calcular las razones de odds (e^β) para la magnitud.', 'Calculate the odds ratios (e^β) for the magnitude.'),
      tx('Traducir a probabilidades predichas o efectos marginales (módulo 4.2).', 'Translate into predicted probabilities or marginal effects (module 4.2).'),
    ],
    ejemplo: tx(`Si el OR de ${T.xs[T.logit.x].short} es 1,21, cada unidad adicional multiplica los ${G('odds', 'odds')} de ${T.cat2.event} por 1,21 (un 21% más), manteniendo lo demás constante.`, `If the OR of ${T.xs[T.logit.x].short} is 1.21, each additional unit multiplies the ${G('odds', 'odds')} of ${T.cat2.event} by 1.21 (21% more), holding everything else constant.`),
    errores: [
      tx('Leer el OR como una razón de probabilidades ("1,21 veces más probable").', 'Reading the OR as a ratio of probabilities ("1.21 times more likely").'),
      tx('Interpretar los coeficientes β directamente como cambios en probabilidad.', 'Interpreting the β coefficients directly as changes in probability.'),
      tx('Comparar coeficientes logit entre modelos o grupos distintos sin cuidado (la escala cambia).', 'Comparing logit coefficients across different models or groups carelessly (the scale changes).'),
    ],
    reporte: tx('"Las horas de estudio se asociaron con mayores odds de aspirar a la universidad (OR = 1,21; IC 95%: 1,13–1,29; p < 0,001)."', '"Study hours were associated with higher odds of aspiring to university (OR = 1.21; 95% CI: 1.13–1.29; p < 0.001)."'),
  });

  C.efectosmarg = (T, G) => ({
    idea: tx(`Los ${G('marginal', 'efectos marginales')} traducen un modelo logit al lenguaje que todos entienden: <b>cuántos puntos porcentuales cambia la probabilidad</b>.`, `${G('marginal', 'Marginal effects')} translate a logit model into the language everyone understands: <b>how many percentage points the probability changes</b>.`),
    para: tx('Comunicar resultados de modelos logit de forma intuitiva y comparable.', 'Communicate results of logit models in an intuitive and comparable way.'),
    cuando: tx('Después de estimar cualquier modelo no lineal (logit, probit, multinomial, ordinal).', 'After estimating any nonlinear model (logit, probit, multinomial, ordinal).'),
    datos: tx('Un modelo ya estimado y los datos con los que se estimó.', 'A model already estimated and the data it was estimated with.'),
    intuicion: [
      tx('En la curva logística, un mismo cambio en X mueve más la probabilidad en el centro (cerca de 50%) que en los extremos. Por eso el efecto en probabilidad no es un único número.', 'On the logistic curve, the same change in X moves the probability more in the middle (near 50%) than at the extremes. That is why the effect on probability is not a single number.'),
      tx('Hay que elegir dónde evaluarlo: el AME promedia el efecto de cada persona de la muestra; el MEM lo evalúa en una persona "promedio".', 'You have to choose where to evaluate it: the AME averages the effect for each person in the sample; the MEM evaluates it at an "average" person.'),
      tx(`Para variables dicotómicas se calcula un cambio discreto: la diferencia entre la probabilidad con y sin la característica, en ${G('pp', 'puntos porcentuales')}.`, `For dichotomous variables a discrete change is calculated: the difference between the probability with and without the characteristic, in ${G('pp', 'percentage points')}.`),
    ],
    pasos: [
      tx('Estimar el modelo logit.', 'Estimate the logit model.'),
      tx('Calcular la probabilidad predicha de cada caso.', 'Calculate the predicted probability for each case.'),
      tx('Calcular el efecto de cada predictor caso a caso (derivada o cambio discreto).', 'Calculate the effect of each predictor case by case (derivative or discrete change).'),
      tx('Promediar: ese es el AME. Obtener su error estándar por el método delta.', 'Average: that is the AME. Obtain its standard error by the delta method.'),
    ],
    ejemplo: tx(`Un AME de 0,043 para ${T.xs[T.logit.x].short} significa que, en promedio, una unidad más se asocia con 4,3 puntos porcentuales más de probabilidad de ${T.cat2.event}.`, `An AME of 0.043 for ${T.xs[T.logit.x].short} means that, on average, one more unit is associated with a 4.3 percentage point higher probability of ${T.cat2.event}.`),
    errores: [
      tx('Confundir puntos porcentuales con porcentajes relativos.', 'Confusing percentage points with relative percentages.'),
      tx('Reportar el MEM con dummies evaluadas en valores imposibles (0,5).', 'Reporting the MEM with dummies evaluated at impossible values (0.5).'),
      tx('Olvidar que el efecto marginal promedio puede ocultar efectos muy distintos entre personas.', 'Forgetting that the average marginal effect can hide very different effects across people.'),
    ],
    reporte: tx('"En promedio, cada hora adicional de estudio aumentó la probabilidad de aspirar a la universidad en 4,3 puntos porcentuales (AME = 0,043; IC 95%: 0,030–0,056)."', '"On average, each additional hour of study increased the probability of aspiring to university by 4.3 percentage points (AME = 0.043; 95% CI: 0.030–0.056)."'),
  });

  C.multinomial = (T, G) => ({
    idea: tx('Cuando el resultado tiene <b>más de dos categorías</b>, el modelo depende de si esas categorías tienen orden o no.', 'When the outcome has <b>more than two categories</b>, the model depends on whether those categories are ordered or not.'),
    para: tx(`Explicar resultados como ${T.nominal.name} (sin orden) o niveles bajo/medio/alto (con orden).`, `Explain outcomes such as ${T.nominal.name} (unordered) or low/middle/high levels (ordered).`),
    cuando: tx(`Resultado ${G('nominal', 'nominal')} (3+ categorías sin orden) → logit multinomial. Resultado ${G('ordinal', 'ordinal')} → logit ordinal.`, `${G('nominal', 'Nominal')} outcome (3+ unordered categories) → multinomial logit. ${G('ordinal', 'Ordinal')} outcome → ordinal logit.`),
    datos: tx('Suficientes casos en cada categoría del resultado.', 'Enough cases in each category of the outcome.'),
    intuicion: [
      tx(`El logit multinomial estima una ecuación por cada categoría, comparada con una ${G('referencia', 'categoría de referencia')}. Sus coeficientes (RRR) siempre se leen "frente a la referencia".`, `The multinomial logit estimates one equation per category, compared with a ${G('referencia', 'reference category')}. Its coefficients (RRR) are always read "relative to the reference".`),
      tx(`El logit ordinal imagina una ${G('latente', 'variable latente')} continua que se corta en umbrales, y estima un único coeficiente por predictor.`, `The ordinal logit imagines a continuous ${G('latente', 'latent variable')} that is cut at thresholds, and estimates a single coefficient per predictor.`),
      tx('El ordinal es más simple y eficiente, pero supone que el efecto es igual en todos los cortes (odds proporcionales).', 'The ordinal model is simpler and more efficient, but assumes the effect is the same at every cut (proportional odds).'),
    ],
    pasos: [
      tx('Decidir si el resultado es nominal u ordinal.', 'Decide whether the outcome is nominal or ordinal.'),
      tx('Multinomial: elegir la categoría de referencia y estimar.', 'Multinomial: choose the reference category and estimate.'),
      tx('Ordinal: estimar y revisar el supuesto de odds proporcionales.', 'Ordinal: estimate and check the proportional odds assumption.'),
      tx('Comunicar con probabilidades predichas o efectos marginales por categoría.', 'Communicate with predicted probabilities or marginal effects by category.'),
    ],
    ejemplo: tx(`En el multinomial de ${T.nominal.name}, un RRR de 0,87 para "${T.nominal.levels[1]}" significa que cada unidad de ${T.xs[T.nominal.x].short} reduce la razón P(${T.nominal.levels[1]}) / P(${T.nominal.levels[0]}) en 13%.`, `In the multinomial model of ${T.nominal.name}, an RRR of 0.87 for "${T.nominal.levels[1]}" means that each unit of ${T.xs[T.nominal.x].short} reduces the ratio P(${T.nominal.levels[1]}) / P(${T.nominal.levels[0]}) by 13%.`),
    errores: [
      tx('Usar regresión lineal con categorías codificadas 1, 2, 3.', 'Using linear regression with categories coded 1, 2, 3.'),
      tx('Interpretar un RRR como efecto sobre una categoría por sí sola.', 'Interpreting an RRR as an effect on one category by itself.'),
      tx('Usar el logit ordinal sin revisar el supuesto de odds proporcionales.', 'Using the ordinal logit without checking the proportional odds assumption.'),
    ],
    reporte: tx('Para el multinomial se presenta una columna por categoría (frente a la referencia) con RRR o coeficientes; para el ordinal, los OR y los umbrales. En ambos casos conviene agregar un gráfico de probabilidades predichas.', 'For the multinomial model, one column per category (relative to the reference) is presented with RRRs or coefficients; for the ordinal model, the ORs and the thresholds. In both cases a plot of predicted probabilities helps.'),
  });

  // ===================== NIVEL 5 =====================
  C.conteo = (T, G) => { const D = Conteos.data(T), f = (v) => Stats.fmt(v, 2), M = D.B, r = Math.exp(M.b[2]), ci = [-1.96, 1.96].map((z) => f(Math.exp(M.b[2] + z * M.se[2]))), c0 = f(Stats.mean(D.yv)), v0 = f(Stats.variance(D.yv)); return {
    idea: tx(`Los modelos de conteo explican <b>cuántas veces</b> ocurre algo. En vez de sumar una cantidad, cada variable <b>multiplica</b> el número esperado.`, 'Count models explain <b>how many times</b> something happens. Instead of adding an amount, each variable <b>multiplies</b> the expected number.'),
    para: tx(`Explicar, por ejemplo, el número de ${D.y}.`, `Explaining, for example, the number of ${D.y}.`),
    cuando: tx('El resultado es un número entero desde 0, sin un máximo claro: visitas, delitos, hijos, protestas.', 'The outcome is a whole number from 0, without a clear maximum: visits, crimes, children, protests.'),
    datos: tx(`Una ${G('conteo', 'variable de conteo')}, los predictores y, si difiere entre casos, el tiempo o la población de cada uno.`, `A ${G('conteo', 'count variable')}, the predictors and, if it differs across cases, the time or population of each one.`),
    intuicion: [
      tx(`La ${G('poisson', 'distribución de Poisson')} describe eventos que ocurren a un ritmo promedio. El modelo deja que ese ritmo dependa de las variables.`, `The ${G('poisson', 'Poisson distribution')} describes events occurring at an average rate. The model lets that rate depend on the variables.`),
      tx(`El resultado se lee como ${G('irr', 'razón de tasas')}: 1,30 es un 30% más de eventos esperados y 0,80, un 20% menos.`, `The result is read as a ${G('irr', 'rate ratio')}: 1.30 is 30% more expected events and 0.80, 20% fewer.`),
      tx(`Los datos sociales suelen tener ${G('sobredispersion', 'sobredispersión')}. Para eso existe la ${G('binneg', 'binomial negativa')}.`, `Social data usually have ${G('sobredispersion', 'overdispersion')}. That is what the ${G('binneg', 'negative binomial')} is for.`),
    ],
    pasos: [
      tx('Mirar el gráfico de barras del conteo, su promedio, su varianza y sus ceros.', 'Look at the bar chart of the count, its mean, its variance and its zeros.'),
      tx(`Revisar si todos los casos tuvieron la misma ${G('offset', 'exposición')}.`, `Check whether all cases had the same ${G('offset', 'exposure')}.`),
      tx('Estimar una Poisson y calcular la dispersión.', 'Estimate a Poisson and calculate the dispersion.'),
      tx('Si es bastante mayor que 1, usar la binomial negativa.', 'If it is well above 1, use the negative binomial.'),
      tx('Informar razones de tasas con intervalos y conteos predichos.', 'Report rate ratios with intervals and predicted counts.'),
    ],
    ejemplo: tx(`En los datos simulados, el promedio es ${c0} y la varianza, ${v0}: hay sobredispersión. La razón de tasas de "${D.G.b}" frente a "${D.G.a}" es ${f(r)} (IC 95%: ${ci.join('–')}).`, `In the simulated data, the mean is ${c0} and the variance, ${v0}: there is overdispersion. The rate ratio of "${D.G.b}" versus "${D.G.a}" is ${f(r)} (95% CI: ${ci.join('–')}).`),
    errores: [
      tx('Usar Poisson sin revisar la sobredispersión.', 'Using Poisson without checking for overdispersion.'),
      tx('Leer la razón de tasas como una diferencia o como una probabilidad.', 'Reading the rate ratio as a difference or as a probability.'),
      tx('Comparar conteos de grupos de distinto tamaño o tiempo sin considerar la exposición.', 'Comparing counts of groups with different size or time without considering exposure.'),
    ],
    reporte: tx(`"Se estimó una regresión binomial negativa por sobredispersión (razón de dispersión de Poisson = ${f(D.P.disp)}). La razón de tasas de ${D.G.b} respecto de ${D.G.a} fue ${f(r)} (IC 95%: ${ci.join('–')}), con ${D.X.short} constante."`, `"A negative binomial regression was estimated because of overdispersion (Poisson dispersion ratio = ${f(D.P.disp)}). The rate ratio of ${D.G.b} relative to ${D.G.a} was ${f(r)} (95% CI: ${ci.join('–')}), holding ${D.X.short} constant."`),
  }; };

  C.multinivel = (T, G) => ({
    idea: tx(`Cuando los datos están ${G('anidados', 'agrupados')} (${T.pop.units} dentro de ${T.cluster.p}), los casos de un mismo grupo se parecen. Los modelos multinivel <b>separan la variación entre grupos de la variación entre individuos</b>.`, `When data are ${G('anidados', 'clustered')} (${T.pop.units} within ${T.cluster.p}), cases in the same group resemble each other. Multilevel models <b>separate the variation between groups from the variation between individuals</b>.`),
    para: tx(`Analizar datos agrupados sin subestimar la incertidumbre, y estudiar cuánto importa el grupo (${T.cluster.n}) en ${T.y.short}.`, `Analyze clustered data without underestimating uncertainty, and study how much the group (${T.cluster.n}) matters for ${T.y.short}.`),
    cuando: tx('Datos con estructura jerárquica: estudiantes en escuelas, personas en barrios, países en regiones, mediciones repetidas en personas.', 'Data with a hierarchical structure: students in schools, people in neighborhoods, countries in regions, repeated measures on people.'),
    datos: tx('Un identificador de grupo para cada caso. Idealmente, al menos 20–30 grupos.', 'A group identifier for each case. Ideally, at least 20–30 groups.'),
    intuicion: [
      tx('Tratar a todos como independientes (pooling completo) subestima los errores estándar; estimar cada grupo por separado (sin pooling) da estimaciones inestables en grupos pequeños.', 'Treating everyone as independent (complete pooling) underestimates the standard errors; estimating each group separately (no pooling) gives unstable estimates for small groups.'),
      tx(`El modelo multinivel hace un punto medio: cada grupo tiene su propio intercepto (un ${G('aleatorio-ef', 'efecto aleatorio')}), pero los grupos pequeños se acercan a la media general (${G('shrinkage', 'encogimiento')}).`, `The multilevel model takes a middle path: each group has its own intercept (a ${G('aleatorio-ef', 'random effect')}), but small groups are pulled toward the overall mean (${G('shrinkage', 'shrinkage')}).`),
      tx(`La ${G('icc', 'correlación intraclase')} indica qué parte de la variación está entre grupos.`, `The ${G('icc', 'intraclass correlation')} indicates how much of the variation lies between groups.`),
    ],
    pasos: [
      tx('Estimar un modelo nulo (sólo intercepto aleatorio) y calcular el ICC.', 'Estimate a null model (random intercept only) and calculate the ICC.'),
      tx('Agregar predictores de nivel individual.', 'Add individual-level predictors.'),
      tx('Agregar predictores de nivel grupal.', 'Add group-level predictors.'),
      tx('Considerar pendientes aleatorias (módulo 5.2).', 'Consider random slopes (module 5.2).'),
    ],
    ejemplo: tx(`Si el ICC de ${T.y.short} es 0,25, un cuarto de la variación se debe a en qué ${T.cluster.n} está cada ${T.pop.unit}, y tres cuartos a diferencias individuales.`, `If the ICC of ${T.y.short} is 0.25, a quarter of the variation is due to which ${T.cluster.n} each ${T.pop.unit} is in, and three quarters to individual differences.`),
    errores: [
      tx('Ignorar la agrupación y usar MCO común.', 'Ignoring the clustering and using ordinary OLS.'),
      tx('Usar modelos multinivel con muy pocos grupos (menos de ~10).', 'Using multilevel models with very few groups (fewer than ~10).'),
      tx('Confundir efectos de nivel individual con efectos de nivel grupal (falacia ecológica).', 'Confusing individual-level effects with group-level effects (ecological fallacy).'),
    ],
    reporte: tx('Se presentan los efectos fijos (como en una regresión) y, aparte, los componentes de varianza (τ², σ²) y el ICC del modelo nulo.', 'The fixed effects are presented (as in a regression) and, separately, the variance components (τ², σ²) and the ICC of the null model.'),
  });

  C.pendientes = (T, G) => ({
    idea: tx(`Las pendientes aleatorias permiten que el <b>efecto</b> de una variable también <b>varíe entre grupos</b>, no sólo el nivel.`, `Random slopes allow the <b>effect</b> of a variable to <b>vary across groups</b> too, not just the level.`),
    para: tx(`Responder preguntas como: ¿el efecto de ${T.xs[0].short} sobre ${T.y.short} es igual en ${T.cluster.f ? 'todas las' : 'todos los'} ${T.cluster.p}, o es más fuerte en ${T.cluster.f ? 'algunas' : 'algunos'}?`, `Answer questions such as: is the effect of ${T.xs[0].short} on ${T.y.short} the same in all ${T.cluster.p}, or is it stronger in some?`),
    cuando: tx('Cuando la teoría sugiere que el contexto modifica el efecto de una variable individual, y hay suficientes grupos y casos por grupo.', 'When theory suggests that context modifies the effect of an individual variable, and there are enough groups and cases per group.'),
    datos: tx('Datos agrupados, con variación del predictor dentro de cada grupo.', 'Clustered data, with variation of the predictor within each group.'),
    intuicion: [
      tx('En el modelo de intercepto aleatorio, las rectas de los grupos son paralelas. Con pendiente aleatoria, cada grupo tiene su propia inclinación.', 'In the random intercept model, the group lines are parallel. With a random slope, each group has its own slope.'),
      tx(`τ₁ (la desviación estándar de las pendientes) dice cuánto varía el efecto entre grupos. γ₁₀ ± 2·τ₁ da el rango donde caen la mayoría de los efectos.`, `τ₁ (the standard deviation of the slopes) says how much the effect varies across groups. γ₁₀ ± 2·τ₁ gives the range where most effects fall.`),
      tx('Si las pendientes varían, el paso siguiente es explicar por qué, con una interacción entre niveles.', 'If the slopes vary, the next step is to explain why, with a cross-level interaction.'),
    ],
    pasos: [
      tx('Partir de un modelo con intercepto aleatorio.', 'Start from a random intercept model.'),
      tx('Agregar la pendiente aleatoria del predictor.', 'Add the random slope of the predictor.'),
      tx('Comparar ambos modelos (prueba de razón de verosimilitudes).', 'Compare both models (likelihood ratio test).'),
      tx('Si hay variación, probar predictores de nivel grupal que la expliquen.', 'If there is variation, test group-level predictors that explain it.'),
    ],
    ejemplo: (() => { const b = T.xs[0].beta, t = Math.abs(b) * 0.6, f = (v) => (Math.round(v * 100) / 100).toLocaleString(LOCALE); return tx(`Si γ₁₀ = ${f(b)} y τ₁ = ${f(t)} para ${T.xs[0].short}, el efecto promedio es ${f(b)}, pero en la mayoría de los grupos estaría entre ${f(b - 2 * t)} y ${f(b + 2 * t)}: en algunos podría ser casi nulo o incluso de signo contrario.`, `If γ₁₀ = ${f(b)} and τ₁ = ${f(t)} for ${T.xs[0].short}, the average effect is ${f(b)}, but in most groups it would be between ${f(b - 2 * t)} and ${f(b + 2 * t)}: in some it could be almost zero or even of the opposite sign.`); })(),
    errores: [
      tx('Confundir τ₁ con un error estándar.', 'Confusing τ₁ with a standard error.'),
      tx('Agregar pendientes aleatorias con muy pocos grupos (problemas de convergencia).', 'Adding random slopes with very few groups (convergence problems).'),
      tx('No centrar los predictores, lo que vuelve difícil interpretar la correlación intercepto–pendiente.', 'Not centering the predictors, which makes the intercept–slope correlation hard to interpret.'),
    ],
    reporte: tx('"El efecto de las horas de estudio varió entre escuelas (DE de la pendiente = 5,1; LRT χ² = 12,4, p < 0,01)."', '"The effect of study hours varied across schools (SD of the slope = 5.1; LRT χ² = 12.4, p < 0.01)."'),
  });

  C.logitmulti = (T, G) => ({
    idea: tx('El logit multinivel combina un <b>resultado sí/no</b> con <b>datos agrupados</b>: cada grupo puede tener una probabilidad de base distinta.', 'The multilevel logit combines a <b>yes/no outcome</b> with <b>clustered data</b>: each group can have a different baseline probability.'),
    para: tx(`Explicar ${T.cat2.event} considerando que ${T.pop.units} de ${T.cluster.f ? 'una misma' : 'un mismo'} ${T.cluster.n} se parecen entre sí.`, `Explain ${T.cat2.event} taking into account that ${T.pop.units} in the same ${T.cluster.n} resemble each other.`),
    cuando: tx('Resultado dicotómico y estructura jerárquica.', 'A dichotomous outcome and a hierarchical structure.'),
    datos: tx('Variable 0/1, predictores e identificador de grupo.', 'A 0/1 variable, predictors and a group identifier.'),
    intuicion: [
      tx('Cada grupo tiene su propio intercepto en la escala de log-odds: su curva en S se desplaza a la izquierda o a la derecha.', 'Each group has its own intercept on the log-odds scale: its S-curve shifts left or right.'),
      tx(`El ${G('icc', 'ICC')} se calcula en la escala de una ${G('latente', 'variable latente')}, donde la varianza individual es fija (π²/3 ≈ 3,29).`, `The ${G('icc', 'ICC')} is calculated on the scale of a ${G('latente', 'latent variable')}, where the individual variance is fixed (π²/3 ≈ 3.29).`),
      tx('Una sutileza clave: los efectos del modelo son <b>condicionales</b> (dentro de un grupo) y suelen ser mayores que los efectos <b>marginales</b> (promedio en la población) que entrega un logit común.', 'A key subtlety: the model\'s effects are <b>conditional</b> (within a group) and are usually larger than the <b>marginal</b> effects (population average) that an ordinary logit gives.'),
    ],
    pasos: [
      tx('Estimar un modelo nulo y calcular el ICC latente y la mediana de la razón de odds (MOR).', 'Estimate a null model and calculate the latent ICC and the median odds ratio (MOR).'),
      tx('Agregar predictores.', 'Add predictors.'),
      tx('Interpretar los OR como efectos dentro de un grupo.', 'Interpret the ORs as effects within a group.'),
      tx('Si interesa el efecto poblacional, calcular efectos marginales promedio.', 'If the population effect is of interest, calculate average marginal effects.'),
    ],
    ejemplo: tx(`Una MOR de 2,5 significa que dos ${T.pop.units} idénticos de dos ${T.cluster.p} al azar difieren, en mediana, en odds 2,5 veces mayores de ${T.cat2.event} por el solo hecho de estar en ${T.cluster.p} ${T.cluster.f ? 'distintas' : 'distintos'}.`, `A MOR of 2.5 means that two identical ${T.pop.units} from two random ${T.cluster.p} differ, in the median, by odds of ${T.cat2.event} 2.5 times higher simply because they are in different ${T.cluster.p}.`),
    errores: [
      tx('Comparar directamente los OR de un logit multinivel con los de un logit común.', 'Comparing the ORs of a multilevel logit directly with those of an ordinary logit.'),
      tx('Calcular el ICC con la fórmula del modelo lineal.', 'Calculating the ICC with the formula of the linear model.'),
      tx('Usar muy pocos grupos o grupos con casi todos 0 o todos 1 sin revisar la estimación.', 'Using very few groups, or groups with almost all 0s or all 1s, without checking the estimation.'),
    ],
    reporte: tx('"El ICC latente del modelo nulo fue 0,24 (MOR = 2,6). Las horas de estudio se asociaron con mayores odds de aspirar a la universidad dentro de cada escuela (OR = 1,34; IC 95%: 1,19–1,51)."', '"The latent ICC of the null model was 0.24 (MOR = 2.6). Study hours were associated with higher odds of aspiring to university within each school (OR = 1.34; 95% CI: 1.19–1.51)."'),
  });

  C.indices = (T, G) => { const D = Escalas.data(T), d = D.dims[0].toLowerCase(), A = D.X.slice(0, 4), f = (v) => Stats.fmt(v, 2), al = f(Escalas.alpha(A)); return {
    idea: tx('Un ${i} resume varias preguntas en un puntaje. Antes de usarlo hay que revisar que apunten en la misma dirección y que sus respuestas sean consistentes.', 'An ${i} summarizes several questions in one score. Before using it, check that they point in the same direction and that the answers are consistent.').replace('${i}', G('indice', tx('índice', 'index'))),
    para: tx(`Medir conceptos que una sola pregunta no capta bien, como ${d}.`, `Measuring concepts that a single question does not capture well, such as ${d}.`),
    cuando: tx('Tienes tres o más preguntas sobre un mismo concepto.', 'You have three or more questions on the same concept.'),
    datos: tx('Respuestas con opciones ordenadas, por ejemplo de 1 a 5.', 'Answers with ordered options, for example from 1 to 5.'),
    intuicion: [
      tx('Cada respuesta contiene algo de lo que buscas y algo de azar. Al promediar varias, los errores tienden a compensarse.', 'Each answer contains some of what you are looking for and some chance. When several are averaged, the errors tend to cancel out.'),
      tx(`La ${G('confiabilidad', 'confiabilidad')} dice si el puntaje es consistente. La ${G('validez', 'validez')}, si mide lo que promete.`, `${G('confiabilidad', 'Reliability')} says whether the score is consistent. ${G('validez', 'Validity')}, whether it measures what it promises.`),
      tx(`El ${G('cronbach', 'alfa de Cronbach')} es la medida de consistencia más usada, y también la más malinterpretada.`, `${G('cronbach', "Cronbach's alpha")} is the most widely used measure of consistency, and also the most misread.`),
    ],
    pasos: [
      tx('Leer cada pregunta y marcar las que van en sentido contrario.', 'Read each question and mark those that point the opposite way.'),
      tx('Limpiar los códigos de "no sabe" e invertir esas preguntas.', 'Clean the "don\'t know" codes and reverse those questions.'),
      tx('Revisar las correlaciones entre preguntas y calcular la confiabilidad.', 'Check the correlations between questions and calculate reliability.'),
      tx('Promediar, con una regla para las respuestas que faltan.', 'Average, with a rule for missing answers.'),
      tx('Mirar la distribución del índice y su relación con otras variables.', 'Look at the distribution of the index and its relationship with other variables.'),
    ],
    ejemplo: tx(`En una encuesta simulada a ${D.n} ${T.pop.units}, las cuatro preguntas sobre ${d} tienen un alfa de ${al}: son consistentes y se pueden promediar.`, `In a simulated survey of ${D.n} ${T.pop.units}, the four questions on ${d} have an alpha of ${al}: they are consistent and can be averaged.`),
    errores: [
      tx('Olvidar invertir las preguntas redactadas al revés.', 'Forgetting to reverse the reverse-worded questions.'),
      tx('Tomar un alfa alto como prueba de validez o de que hay una sola dimensión.', 'Taking a high alpha as proof of validity or of a single dimension.'),
      tx('Sumar en vez de promediar cuando hay respuestas perdidas.', 'Adding instead of averaging when there are missing answers.'),
    ],
    reporte: tx(`"El índice de ${d} promedia cuatro preguntas de 1 a 5, una de ellas invertida (α = ${al}; M = ${f(Stats.mean(Escalas.rowSum(A)) / 4)}; DE = ${f(Stats.sd(Escalas.rowSum(A)) / 4)}). Se exigieron al menos tres respuestas."`, `"The ${d} index averages four questions from 1 to 5, one of them reversed (α = ${al}; M = ${f(Stats.mean(Escalas.rowSum(A)) / 4)}; SD = ${f(Stats.sd(Escalas.rowSum(A)) / 4)}). At least three answers were required."`),
  }; };

  C.factorial = (T, G) => { const D = Escalas.data(T), d = D.dims.map((x) => x.toLowerCase()), R = Escalas.corrM(D.X), P = Escalas.promax(Escalas.paf(R, 2)), f = (v) => Stats.fmt(v, 2), ld = P.L.map((r, j) => r[j < 4 ? 0 : 1]); return {
    idea: tx(`El análisis factorial busca <b>cuántas cosas distintas</b> hay detrás de un conjunto de preguntas, a partir de cómo se correlacionan. A cada una la llama ${G('factor', 'factor')}.`, `Factor analysis looks for <b>how many different things</b> lie behind a set of questions, based on how they correlate. It calls each one a ${G('factor', 'factor')}.`),
    para: tx(`Decidir, por ejemplo, si ${d[0]} y ${d[1]} son una sola dimensión o dos.`, `Deciding, for example, whether ${d[0]} and ${d[1]} are one dimension or two.`),
    cuando: tx('Tienes varias preguntas y dudas de cuántos índices construir, o quieres revisar una escala existente.', 'You have several questions and wonder how many indices to build, or want to check an existing scale.'),
    datos: tx('Al menos tres preguntas por factor y, en general, 200 casos o más.', 'At least three questions per factor and, in general, 200 cases or more.'),
    intuicion: [
      tx('Si dos preguntas reflejan lo mismo, sus respuestas se mueven juntas. Un grupo de preguntas muy relacionadas entre sí delata un factor.', 'If two questions reflect the same thing, their answers move together. A group of strongly related questions reveals a factor.'),
      tx(`La ${G('carga', 'carga')} dice cuánto refleja cada pregunta al factor, y la ${G('comunalidad', 'comunalidad')}, cuánto de ella explican todos los factores.`, `The ${G('carga', 'loading')} says how much each question reflects the factor, and the ${G('comunalidad', 'communality')}, how much of it all the factors explain.`),
      tx('El programa encuentra grupos de preguntas. El nombre y el sentido los pone quien investiga.', 'The software finds groups of questions. The name and the meaning are given by the researcher.'),
    ],
    pasos: [
      tx('Mirar la matriz de correlaciones.', 'Look at the correlation matrix.'),
      tx('Decidir cuántos factores conservar, con el análisis paralelo y la teoría.', 'Decide how many factors to keep, with parallel analysis and theory.'),
      tx(`Estimar y aplicar una ${G('rotacion', 'rotación')}, de preferencia oblicua.`, `Estimate and apply a ${G('rotacion', 'rotation')}, preferably oblique.`),
      tx('Leer las cargas, nombrar los factores y revisar las preguntas dudosas.', 'Read the loadings, name the factors and review doubtful questions.'),
      tx('Construir un índice por factor o confirmar la estructura en otra muestra.', 'Build one index per factor or confirm the structure in another sample.'),
    ],
    ejemplo: tx(`En la encuesta simulada aparecen dos factores, con una correlación de ${f(P.phi[0][1])}: ${d[0]} y ${d[1]}. Corresponde construir dos índices.`, `In the simulated survey two factors appear, with a correlation of ${f(P.phi[0][1])}: ${d[0]} and ${d[1]}. Two indices should be built.`),
    errores: [
      tx('Creer que el factor existe porque el programa lo entregó y tiene nombre.', 'Believing that the factor exists because the software produced it and it has a name.'),
      tx('Usar componentes principales y llamarlo análisis factorial.', 'Using principal components and calling it factor analysis.'),
      tx('Elegir el número de factores sólo con la regla de autovalor mayor que 1.', 'Choosing the number of factors only with the eigenvalue-greater-than-1 rule.'),
    ],
    reporte: tx(`"Se realizó un análisis factorial exploratorio (ejes principales, rotación promax). El análisis paralelo sugirió dos factores, con cargas entre ${f(Math.min(...ld))} y ${f(Math.max(...ld))} y una correlación de ${f(P.phi[0][1])}."`, `"An exploratory factor analysis was performed (principal axes, promax rotation). Parallel analysis suggested two factors, with loadings between ${f(Math.min(...ld))} and ${f(Math.max(...ld))} and a correlation of ${f(P.phi[0][1])}."`),
  }; };

  window.Content = C;
})();
