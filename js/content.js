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
  const n = (v) => Number(v).toLocaleString('es-CL', { maximumFractionDigits: 2 });

  // ===================== NIVEL 1 =====================
  C.distribuciones = (T, G) => ({
    idea: `Antes de cualquier prueba o modelo, hay que <b>mirar cómo se reparten los datos</b>: dónde está el centro, cuánto varían y qué forma tienen.`,
    para: `Describir una ${G('variable', 'variable')} de forma resumida y detectar rarezas (valores extremos, asimetrías, errores de digitación).`,
    cuando: 'Siempre, como primer paso de cualquier análisis. Toda técnica posterior se apoya en estas ideas.',
    datos: `Una variable numérica medida en un conjunto de casos (aquí, ${T.y.name}).`,
    intuicion: [
      `Si ordenáramos a todos los ${T.pop.units} según su ${T.y.short}, veríamos que la mayoría se concentra en ciertos valores y unos pocos quedan en los extremos. Esa "silueta" es la ${G('distribucion', 'distribución')}.`,
      `Para resumirla usamos dos tipos de números: uno de <b>centro</b> (la ${G('media', 'media')} o la ${G('mediana', 'mediana')}) y uno de <b>dispersión</b> (la ${G('desviacion', 'desviación estándar')}). Dos grupos pueden tener la misma media y ser muy distintos si uno es mucho más heterogéneo.`,
      `Muchas variables sociales se parecen a una campana: la ${G('normal', 'distribución normal')}. Conocer su forma permite calcular qué tan "raro" es un valor, usando el ${G('z', 'puntaje z')}.`,
    ],
    pasos: [
      'Mirar un histograma: ¿es simétrico?, ¿tiene una cola larga?, ¿hay valores imposibles?',
      'Calcular centro (media y mediana). Si difieren mucho, la distribución es asimétrica.',
      'Calcular dispersión (desviación estándar, rango).',
      'Si la forma es aproximadamente normal, usar la regla 68–95–99,7 para interpretar valores.',
    ],
    ejemplo: `Supón que la media de ${T.y.name} es ${n(T.y.mean)} ${T.y.unit} y la desviación estándar ${n(T.y.sd)}. Un caso con ${n(T.y.mean + T.y.sd)} ${T.y.unit} está 1 DE sobre la media (z = 1): aproximadamente el 84% de ${T.pop.units} tiene un valor menor.`,
    errores: [
      'Reportar sólo la media en variables muy asimétricas (como el ingreso): la mediana suele representar mejor al caso típico.',
      'Confundir desviación estándar (variación entre personas) con error estándar (precisión de una estimación).',
      'Suponer que todo es normal sin mirar el gráfico.',
    ],
    reporte: `"El puntaje promedio fue de 500 puntos (DE = 100; mediana = 504)." En tablas descriptivas se reportan media, DE, mínimo, máximo y n de cada variable.`,
  });

  C.muestreo = (T, G) => ({
    idea: `Casi nunca observamos a toda la ${G('poblacion', 'población')}. Con una ${G('muestra', 'muestra')} aleatoria podemos estimarla, <b>y además saber cuánto podríamos equivocarnos</b>.`,
    para: 'Entender por qué una encuesta de 1.000 personas puede describir a millones, y cómo medir la incertidumbre de esa descripción.',
    cuando: 'Es la base de toda la inferencia estadística: intervalos de confianza, pruebas de hipótesis y modelos.',
    datos: `Una muestra seleccionada al azar (${G('aleatorio', 'muestreo aleatorio')}) de la población de interés.`,
    intuicion: [
      `Las características de la población se llaman ${G('parametro', 'parámetros')} (μ, σ) y las de la muestra, ${G('estadistico', 'estadísticos')} (x̄, s). Cada muestra distinta daría un estadístico distinto: es el error muestral.`,
      `Si repitiéramos el muestreo muchas veces, las medias formarían su propia distribución: la ${G('dist-muestral', 'distribución muestral')}. Su dispersión es el ${G('error-estandar', 'error estándar')}, que se achica cuando la muestra crece.`,
      `El ${G('tcl', 'teorema central del límite')} garantiza que esa distribución es aproximadamente normal, lo que permite construir ${G('ic', 'intervalos de confianza')}.`,
    ],
    pasos: [
      'Definir la población y el parámetro de interés.',
      'Tomar una muestra aleatoria de tamaño n.',
      'Calcular el estadístico (por ejemplo, la media).',
      'Calcular el error estándar (s / √n).',
      'Construir el intervalo: estimación ± 1,96 × error estándar.',
    ],
    ejemplo: `Con 400 ${T.pop.units} y una DE de ${n(T.y.sd)}, el error estándar de la media de ${T.y.short} es ${n(T.y.sd)}/√400 = ${(T.y.sd / 20).toFixed(1).replace('.', ',')}. El IC 95% sería la media ± ${(1.96 * T.y.sd / 20).toFixed(1).replace('.', ',')} ${T.y.unit}.`,
    errores: [
      'Creer que una muestra grande pero sesgada (por ejemplo, una encuesta online voluntaria) representa a la población: el tamaño no corrige el sesgo.',
      'Interpretar un IC 95% como "hay 95% de probabilidad de que μ esté aquí" para un intervalo ya calculado (la probabilidad se refiere al método).',
      'Pensar que para reducir el error a la mitad basta duplicar n (hay que cuadruplicarlo).',
    ],
    reporte: '"La media estimada fue 502 puntos (IC 95%: 492–512)." En encuestas se suele reportar el margen de error: "±3,1 puntos porcentuales con 95% de confianza".',
  });

  C.proporciones = (T, G) => ({
    idea: `Una ${G('proporcion', 'proporción')} cuenta cuántos casos tienen una característica. Leída como probabilidad, responde: <b>¿qué tan probable es esto si elijo un caso al azar?</b>`,
    para: `Describir variables categóricas (sí/no, grupos) y ver si una probabilidad cambia según el grupo: la ${G('condicional', 'probabilidad condicional')}.`,
    cuando: 'Con variables categóricas, que son muy frecuentes en encuestas: votó/no votó, tiene empleo formal, nivel educativo...',
    datos: `Variables categóricas. Aquí: ${T.cat1.name} y ${T.cat2.name}.`,
    intuicion: [
      'Una tabla de contingencia cruza dos variables categóricas. Cada celda puede leerse de tres maneras: como conteo, como porcentaje del total (probabilidad <b>conjunta</b>) o como porcentaje de su fila (probabilidad <b>condicional</b>).',
      `Si la probabilidad de "${T.cat2.yes}" es la misma en todos los niveles de ${T.cat1.name}, las variables son ${G('independencia', 'independientes')}. Si cambia, hay asociación: el siguiente paso será probarlo con χ².`,
      `Como toda estimación, una proporción muestral tiene incertidumbre: se resume con un ${G('ic', 'intervalo de confianza')}.`,
    ],
    pasos: [
      'Construir la tabla de conteos.',
      'Elegir la dirección de los porcentajes: normalmente, porcentajes dentro de las categorías de la variable explicativa.',
      'Comparar las proporciones condicionales entre grupos.',
      'Estimar el intervalo de confianza de la proporción de interés.',
    ],
    ejemplo: `Si entre ${T.pop.units} con ${T.cat1.name} "${T.cat1.levels[2]}" el ${Math.round(T.cat2.pYes[2] * 100)}% cumple "${T.cat2.event}", y entre quienes tienen "${T.cat1.levels[0]}" sólo el ${Math.round(T.cat2.pYes[0] * 100)}%, la probabilidad depende del grupo: las variables no son independientes.`,
    errores: [
      'Calcular los porcentajes en la dirección equivocada: P(A | B) no es lo mismo que P(B | A).',
      'Comparar conteos en vez de porcentajes cuando los grupos tienen tamaños distintos.',
      'Confundir diferencias en puntos porcentuales con diferencias relativas.',
    ],
    reporte: '"El 62% de los estudiantes aspira a la universidad (IC 95%: 58%–66%); la proporción varía entre 45% en el nivel bajo y 82% en el alto."',
  });

  // ===================== NIVEL 2 =====================
  C.logica = (T, G) => ({
    idea: 'Todas las pruebas estadísticas hacen la misma pregunta: <b>¿lo que vemos en la muestra es demasiado grande para ser sólo azar?</b>',
    para: 'Decidir, con un riesgo de error controlado, si una diferencia o relación observada probablemente existe también en la población.',
    cuando: 'Cada vez que se quiere generalizar de una muestra a una población: comparar grupos, evaluar asociaciones o coeficientes.',
    datos: 'Una pregunta formulada como hipótesis y datos de una muestra aleatoria.',
    intuicion: [
      `Empezamos suponiendo que no pasa nada: la ${G('h0', 'hipótesis nula')}. Luego calculamos un ${G('prueba', 'estadístico de prueba')} que mide qué tan lejos están los datos de esa suposición.`,
      `El ${G('valor-p', 'valor p')} responde: si H₀ fuera cierta, ¿qué tan seguido veríamos algo así de extremo? Si es muy raro (p < ${G('alfa', 'α')}), dudamos de H₀ y la rechazamos.`,
      `Como trabajamos con muestras, podemos equivocarnos de dos formas: ${G('tipo1', 'falso positivo')} o ${G('tipo2', 'falso negativo')}. La ${G('potencia', 'potencia')} es la capacidad de detectar un efecto que sí existe.`,
    ],
    pasos: [
      'Plantear H₀ (no hay efecto) y H₁ (sí hay efecto).',
      'Fijar α antes de mirar los datos (usualmente 0,05).',
      'Calcular el estadístico de prueba con los datos.',
      'Obtener el valor p.',
      'Decidir: si p < α, rechazar H₀. Reportar también el tamaño del efecto.',
    ],
    ejemplo: `Pregunta: ¿difiere ${T.y.short} entre ${T.group.a} y ${T.group.b}? H₀: las medias poblacionales son iguales. Si obtenemos p = 0,01, significa que una diferencia como la observada aparecería sólo 1 de cada 100 veces si en la población no hubiera diferencia.`,
    errores: [
      'Interpretar p como la probabilidad de que H₀ sea verdadera.',
      'Decir "aceptamos H₀" o "se demostró que no hay diferencia" cuando p > 0,05.',
      'Confundir significancia estadística con importancia práctica: con n muy grande, diferencias triviales son "significativas".',
      'Probar muchas hipótesis y reportar sólo las significativas (p-hacking).',
    ],
    reporte: '"La diferencia fue estadísticamente significativa, t(198) = 2,61, p = 0,010, d = 0,37." Se recomienda reportar siempre el estadístico, los grados de libertad, el valor p exacto y un tamaño del efecto.',
  });

  C.ttest = (T, G) => ({
    idea: `La prueba t compara el <b>promedio</b> de una variable numérica entre <b>dos grupos</b> y pregunta si la diferencia es mayor que la esperable por azar.`,
    para: `Responder preguntas como: ¿${T.group.b} y ${T.group.a} difieren en ${T.y.short}?`,
    cuando: 'Una variable numérica (dependiente) y una variable con dos grupos (independiente). Para tres o más grupos, se usa ANOVA.',
    datos: 'Observaciones independientes; la variable numérica aproximadamente normal en cada grupo (menos importante con muestras grandes).',
    intuicion: [
      'El estadístico t es una razón <b>señal / ruido</b>: la diferencia entre las medias, dividida por su incertidumbre (el error estándar de la diferencia).',
      'Una misma diferencia puede ser convincente o no: si los grupos son muy dispersos o pequeños, el ruido es grande y t queda chico.',
      `Además del valor p, conviene reportar el ${G('efecto', 'tamaño del efecto')} (d de Cohen), que dice qué tan grande es la diferencia en desviaciones estándar.`,
    ],
    pasos: [
      'Calcular la media y la desviación estándar de cada grupo.',
      'Calcular la diferencia de medias y su error estándar.',
      'Calcular t = diferencia / error estándar y sus grados de libertad.',
      'Obtener el valor p y el intervalo de confianza de la diferencia.',
      'Calcular d de Cohen para la magnitud.',
    ],
    ejemplo: `Si ${T.group.b} promedia ${n(T.y.mean + T.group.d * T.y.sd / 2)} y ${T.group.a} ${n(T.y.mean - T.group.d * T.y.sd / 2)} ${T.y.unit}, la diferencia es ${n(Math.abs(T.group.d * T.y.sd))} (d ≈ ${Math.abs(T.group.d).toFixed(2).replace('.', ',').replace('.', ',')}). Con 40 casos por grupo podría no ser significativa; con 400, casi seguro lo sería.`,
    errores: [
      'Usar la prueba t para comparar más de dos grupos haciendo varias pruebas (infla el error tipo I).',
      'Olvidar que los casos deben ser independientes (para mediciones repetidas se usa la t pareada).',
      'Concluir que "no hay diferencia" cuando p > 0,05 en una muestra pequeña.',
    ],
    reporte: '"Los estudiantes de establecimientos privados obtuvieron puntajes más altos (M = 522, DE = 98) que los de públicos (M = 478, DE = 101), t(197,8) = 3,12, p = 0,002, d = 0,44."',
  });

  C.chi = (T, G) => ({
    idea: 'La prueba χ² compara la tabla que observamos con la que esperaríamos <b>si las dos variables categóricas no estuvieran relacionadas</b>.',
    para: `Evaluar si dos variables categóricas están asociadas: ¿se relaciona ${T.cat1.name} con ${T.cat2.name}?`,
    cuando: 'Ambas variables categóricas (nominales u ordinales), con observaciones independientes.',
    datos: `Una tabla de contingencia con conteos. Se recomienda que las ${G('esperada', 'frecuencias esperadas')} sean al menos 5 en cada celda.`,
    intuicion: [
      `Si las variables fueran ${G('independencia', 'independientes')}, cada celda tendría un número "esperado" de casos que sólo depende de los totales de su fila y su columna.`,
      'χ² suma, celda por celda, qué tan lejos están los conteos observados de los esperados. Mientras más lejos, más evidencia de asociación.',
      `χ² dice <b>si</b> hay asociación, no qué tan fuerte es: para eso se usa la V de Cramér (un ${G('efecto', 'tamaño del efecto')}).`,
    ],
    pasos: [
      'Construir la tabla de conteos observados.',
      'Calcular las frecuencias esperadas bajo independencia.',
      'Sumar (O − E)² / E en todas las celdas.',
      `Comparar con la distribución χ² con (filas − 1) × (columnas − 1) ${G('gl', 'grados de libertad')}.`,
      'Mirar los residuos para ver qué celdas explican la asociación, y la V de Cramér para su fuerza.',
    ],
    ejemplo: `En una tabla de ${T.cat1.name} × ${T.cat2.name}, si en el nivel "${T.cat1.levels[2]}" hay muchos más casos de "${T.cat2.yes}" que los esperados, esa celda tendrá un residuo positivo grande y contribuirá mucho al χ².`,
    errores: [
      'Usarla con frecuencias esperadas muy pequeñas (usar la prueba exacta de Fisher).',
      'Interpretar un χ² grande como asociación fuerte (depende del tamaño de muestra).',
      'Usar porcentajes en vez de conteos para calcular el estadístico.',
    ],
    reporte: '"Se encontró una asociación significativa entre nivel socioeconómico y aspiración universitaria, χ²(2, N = 600) = 35,9, p < 0,001, V de Cramér = 0,24."',
  });

  C.correlacion = (T, G) => ({
    idea: `La ${G('correlacion', 'correlación')} resume en un número, entre −1 y +1, <b>qué tan bien se alinean dos variables numéricas en una recta</b>.`,
    para: `Medir la fuerza y la dirección de la relación entre ${T.xs[0].name} y ${T.y.name}.`,
    cuando: 'Dos variables numéricas cuya relación es aproximadamente lineal. Es el puente hacia la regresión.',
    datos: 'Pares de valores (x, y) para cada caso. Conviene graficarlos siempre antes de calcular r.',
    intuicion: [
      'Si los casos con valores altos en X también tienden a tener valores altos en Y, la correlación es positiva; si los altos en X tienden a ser bajos en Y, es negativa.',
      'r se basa en multiplicar las desviaciones de cada caso respecto de las medias: los cuadrantes "concordantes" la empujan hacia +1, los "discordantes" hacia −1.',
      `r² indica la proporción de variación compartida. Y atención: ${G('causalidad', 'correlación no implica causalidad')}.`,
    ],
    pasos: [
      'Graficar el diagrama de dispersión.',
      'Revisar si la relación es lineal y si hay valores atípicos.',
      'Calcular r y r².',
      'Probar H₀: ρ = 0 con un estadístico t.',
    ],
    ejemplo: `Si r = 0,36 entre ${T.xs[0].short} y ${T.y.short}, la relación es moderada y positiva, y las variables comparten un 13% de su variación (0,36²). El 87% restante depende de otros factores.`,
    errores: [
      'Concluir causalidad a partir de una correlación.',
      'Calcular r en relaciones no lineales (una U puede tener r ≈ 0).',
      'No revisar valores atípicos, que pueden crear o destruir una correlación.',
    ],
    reporte: '"Las horas de estudio se correlacionaron positivamente con el puntaje, r(118) = 0,36, p < 0,001."',
  });

  C.anova = (T, G) => ({
    idea: 'El ANOVA compara las medias de <b>tres o más grupos</b> con una sola prueba, preguntando si las diferencias <b>entre</b> grupos son grandes en relación con la variación <b>dentro</b> de ellos.',
    para: `Saber si ${T.y.short} difiere según ${T.cat1.name} (${T.cat1.levels.join(', ')}).`,
    cuando: 'Una variable numérica y una variable categórica con 3 o más grupos. Es la generalización de la prueba t.',
    datos: `Observaciones independientes, distribución aproximadamente normal en cada grupo y ${G('varianza', 'varianzas')} parecidas entre grupos.`,
    intuicion: [
      'La variación total de los datos se divide en dos partes: la que se debe a que los grupos tienen medias distintas (entre) y la que se debe a diferencias individuales (dentro).',
      'El estadístico F compara ambas. Si los grupos no difirieran en la población, F rondaría 1; un F grande indica que la separación entre medias es mayor que el "ruido".',
      'Un F significativo dice que <b>al menos una</b> media difiere, no cuál: para eso se usan comparaciones post hoc.',
    ],
    pasos: [
      'Calcular la media de cada grupo y la media general.',
      'Descomponer la variación: suma de cuadrados entre y dentro de grupos.',
      'Dividir por los grados de libertad y calcular F.',
      'Obtener el valor p y η² (tamaño del efecto).',
      'Si F es significativo, hacer comparaciones post hoc (Tukey, Bonferroni).',
    ],
    ejemplo: `Si las medias de ${T.y.short} en los niveles ${T.cat1.levels.join(', ')} son claramente distintas y cada grupo es relativamente homogéneo, F será grande. Si los grupos se superponen mucho, aun con medias algo distintas, F será pequeño.`,
    errores: [
      'Hacer muchas pruebas t en vez de un ANOVA.',
      'Concluir cuál grupo difiere sólo con el F global.',
      'Ignorar varianzas muy distintas entre grupos (usar ANOVA de Welch).',
    ],
    reporte: '"El puntaje difirió según nivel socioeconómico, F(2, 207) = 20,9, p < 0,001, η² = 0,17. Las comparaciones de Tukey mostraron que el grupo alto superó a los otros dos."',
  });

  // ===================== NIVEL 3 =====================
  C.regsimple = (T, G) => ({
    idea: `La regresión simple encuentra <b>la recta que mejor resume</b> cómo cambia una variable cuando cambia otra, y cuantifica ese cambio con un número: la pendiente.`,
    para: `Estimar cuánto cambia ${T.y.short} por cada unidad de ${T.xs[0].short}, y predecir valores.`,
    cuando: `Una ${G('dependiente', 'variable dependiente')} numérica y una ${G('independiente', 'variable independiente')} (numérica o dicotómica), con relación aproximadamente lineal.`,
    datos: 'Pares (x, y) por caso. Los supuestos se revisan en el módulo 3.3.',
    intuicion: [
      `La recta Ŷ = b₀ + b₁X tiene dos números: el intercepto (dónde corta el eje cuando X = 0) y la pendiente o ${G('coeficiente', 'coeficiente')} (cuánto sube Y por cada unidad de X).`,
      `Ninguna recta pasa por todos los puntos: la distancia vertical entre cada punto y la recta es su ${G('residuo', 'residuo')}. El método de ${G('mco', 'mínimos cuadrados')} elige la recta que hace la suma de residuos al cuadrado lo más pequeña posible.`,
      `El ${G('r2', 'R²')} indica qué parte de la variación de Y explica la recta. En regresión simple, R² = r².`,
    ],
    pasos: [
      'Graficar Y contra X.',
      'Estimar la recta por MCO.',
      'Interpretar la pendiente en las unidades de las variables.',
      'Evaluar su significancia (t y p) y el ajuste (R²).',
      'Revisar los residuos.',
    ],
    ejemplo: `Si la pendiente fuera ${String(T.xs[0].beta).replace('.', ',')}, cada unidad adicional de ${T.xs[0].short} (${T.xs[0].unit}) se asociaría, en promedio, con ${T.xs[0].beta >= 0 ? 'un aumento' : 'una disminución'} de ${String(Math.abs(T.xs[0].beta)).replace('.', ',')} ${T.y.unit} en ${T.y.short}.`,
    errores: [
      'Interpretar la pendiente como un efecto causal sin un diseño que lo justifique.',
      'Interpretar el intercepto cuando X = 0 está fuera del rango de los datos.',
      'Extrapolar predicciones muy lejos de los valores observados.',
    ],
    reporte: '"Cada hora adicional de estudio semanal se asoció con un aumento de 9,7 puntos en la prueba (b = 9,7, EE = 2,1, p < 0,001; R² = 0,16)."',
  });

  C.regresion = (T, G) => ({
    idea: `La regresión múltiple estima el efecto de cada variable <b>manteniendo constantes las demás</b>: es la forma estadística de "${G('control', 'controlar')}".`,
    para: `Separar la contribución de varias variables a ${T.y.short}, y reducir el riesgo de que una relación se deba a una ${G('confusion', 'variable de confusión')}.`,
    cuando: 'Una variable dependiente numérica y varios predictores (numéricos o categóricos codificados como dummies). Es la herramienta central de la investigación social cuantitativa.',
    datos: 'Una base de datos con la dependiente y todos los predictores para cada caso.',
    intuicion: [
      `En la regresión simple, la pendiente de ${T.xs[0].short} mezcla su efecto propio con el de todo lo que se relaciona con ella. En la múltiple, cada coeficiente responde: si comparo casos iguales en las demás variables, ¿cuánto difieren en Y por una unidad más de X?`,
      `Las variables categóricas entran como ${G('dummy', 'variables dicotómicas')}: su coeficiente es la diferencia con la ${G('referencia', 'categoría de referencia')}.`,
      'El R² del modelo indica cuánto explica el conjunto; cada coeficiente tiene su propia prueba t.',
    ],
    pasos: [
      'Definir el modelo según la teoría: ¿qué controles son necesarios?',
      'Estimar por MCO.',
      'Interpretar cada coeficiente "manteniendo lo demás constante".',
      'Evaluar significancia, intervalos y R².',
      'Revisar supuestos (módulo 3.3) y considerar interacciones (módulo 3.4).',
    ],
    ejemplo: `Si el coeficiente de ${T.group.v} es positivo, significa que, entre ${T.pop.units} con los mismos valores de ${T.xs.map((x) => x.short).join(', ')}, quienes pertenecen a ${T.group.b} tienen en promedio más ${T.y.short} que ${T.group.a}.`,
    errores: [
      'Agregar controles que son consecuencia de la variable de interés (controlar por un mediador).',
      'Comparar la magnitud de coeficientes de variables medidas en unidades distintas.',
      'Interpretar un coeficiente sin la cláusula "manteniendo constantes las demás variables".',
    ],
    reporte: 'Se presenta una tabla con coeficientes, errores estándar (o IC) y estrellas de significancia, con varios modelos en columnas (por ejemplo, sin y con controles), más R² y n al pie.',
  });

  C.supuestos = (T, G) => ({
    idea: `Un modelo de regresión siempre entrega números. <b>Diagnosticarlo</b> es revisar si esos números son confiables, mirando sobre todo los ${G('residuo', 'residuos')}.`,
    para: 'Detectar problemas que sesgan los coeficientes o invalidan los errores estándar, y saber cómo corregirlos.',
    cuando: 'Después de estimar cualquier regresión, antes de interpretarla con confianza.',
    datos: 'El modelo estimado y sus residuos.',
    intuicion: [
      'Los supuestos se recuerdan con L·I·N·E: Linealidad, Independencia, Normalidad de los residuos e igualdad de varianzas (homocedasticidad).',
      `No todos los problemas son igual de graves: la no linealidad sesga los coeficientes; la ${G('hetero', 'heterocedasticidad')} "sólo" afecta los errores estándar (se corrige con ${G('robustos', 'errores robustos')}); la falta de normalidad importa poco con muestras grandes.`,
      `También hay que revisar ${G('influyente', 'casos influyentes')} y ${G('multicol', 'multicolinealidad')}.`,
    ],
    pasos: [
      'Graficar residuos vs. valores ajustados (linealidad y varianza).',
      'Mirar el gráfico Q-Q (normalidad).',
      'Revisar la distancia de Cook (influencia).',
      'Calcular VIF (multicolinealidad).',
      'Pensar en el diseño: ¿hay agrupación o mediciones repetidas? (independencia).',
    ],
    ejemplo: `Si al graficar los residuos de ${T.y.short} vemos que su dispersión crece con los valores ajustados (forma de embudo), los coeficientes siguen siendo válidos, pero conviene reportar errores estándar robustos.`,
    errores: [
      'Eliminar casos atípicos sólo para "mejorar" el ajuste.',
      'Obsesionarse con la normalidad de los residuos en muestras grandes.',
      'Ignorar la independencia cuando los datos están agrupados.',
    ],
    reporte: '"Los diagnósticos no mostraron problemas de multicolinealidad (VIF < 2). Dada la evidencia de heterocedasticidad (Breusch-Pagan p < 0,01), se reportan errores estándar robustos (HC1)."',
  });

  C.interacciones = (T, G) => ({
    idea: `Una ${G('interaccion', 'interacción')} permite que el efecto de una variable <b>dependa</b> del valor de otra.`,
    para: `Responder preguntas como: ¿el efecto de ${T.xs[0].short} sobre ${T.y.short} es el mismo en ${T.group.a} y ${T.group.b}?`,
    cuando: 'Cuando la teoría sugiere que una variable modera el efecto de otra: efectos distintos por género, nivel socioeconómico, contexto...',
    datos: 'Las dos variables que interactúan y su producto, además de los términos principales.',
    intuicion: [
      'Sin interacción, el modelo obliga a que las rectas de cada grupo sean paralelas: misma pendiente, distinta altura. Con interacción, las pendientes pueden diferir.',
      `Al incluir el producto X × D, cambia el significado de los demás coeficientes: el de X pasa a ser su efecto <b>sólo cuando D = 0</b>. Por eso conviene ${G('centrar', 'centrar')} las variables.`,
      'La forma más clara de comunicar una interacción es mostrar el efecto de X dentro de cada grupo (pendientes simples) o graficar las rectas.',
    ],
    pasos: [
      'Plantear la hipótesis de moderación.',
      'Incluir X, Z y X × Z en el modelo.',
      'Interpretar el coeficiente de la interacción (diferencia de pendientes).',
      'Calcular y graficar los efectos de X en distintos valores de Z.',
    ],
    ejemplo: `Si el coeficiente de ${T.xs[0].v}:${T.group.v} es negativo, el efecto de ${T.xs[0].short} es más débil en ${T.group.b} que en ${T.group.a}.`,
    errores: [
      'Omitir los términos principales y dejar sólo el producto.',
      'Interpretar el coeficiente de X como "el efecto de X" en un modelo con interacción.',
      'Concluir que "hay efecto en un grupo y no en el otro" sin probar la diferencia entre pendientes.',
    ],
    reporte: '"La interacción entre horas de estudio y tipo de establecimiento fue significativa (b = −5,8, p = 0,04): el efecto de las horas fue de 8,8 puntos en establecimientos públicos y de 3,0 en privados."',
  });

  // ===================== NIVEL 4 =====================
  C.logit = (T, G) => ({
    idea: 'Cuando el resultado es <b>sí/no</b>, la regresión logística modela la <b>probabilidad</b> de que ocurra, garantizando que siempre quede entre 0% y 100%.',
    para: `Explicar resultados dicotómicos: ${T.cat2.event}, votar, estar empleado, haber sido víctima de un delito...`,
    cuando: 'Variable dependiente con dos categorías (0/1) y uno o más predictores.',
    datos: 'Una variable 0/1 y los predictores. Se necesitan suficientes casos en ambas categorías.',
    intuicion: [
      'Una recta aplicada a datos 0/1 puede predecir probabilidades negativas o mayores a 100%. La regresión logística usa una curva en forma de S.',
      `Para lograrlo, modela los ${G('logodds', 'log-odds')} con una ecuación lineal. Por eso los coeficientes están en esa escala, poco intuitiva, y se traducen a ${G('or', 'razones de odds')} con e^β.`,
      `Se estima por ${G('mv', 'máxima verosimilitud')}. Para comunicar resultados, muchas veces lo más claro son las probabilidades predichas.`,
    ],
    pasos: [
      'Codificar el resultado como 0/1.',
      'Estimar el modelo logit.',
      'Mirar el signo de cada β (¿aumenta o reduce la probabilidad?).',
      'Calcular las razones de odds (e^β) para la magnitud.',
      'Traducir a probabilidades predichas o efectos marginales (módulo 4.2).',
    ],
    ejemplo: `Si el OR de ${T.xs[T.logit.x].short} es 1,21, cada unidad adicional multiplica los ${G('odds', 'odds')} de ${T.cat2.event} por 1,21 (un 21% más), manteniendo lo demás constante.`,
    errores: [
      'Leer el OR como una razón de probabilidades ("1,21 veces más probable").',
      'Interpretar los coeficientes β directamente como cambios en probabilidad.',
      'Comparar coeficientes logit entre modelos o grupos distintos sin cuidado (la escala cambia).',
    ],
    reporte: '"Las horas de estudio se asociaron con mayores odds de aspirar a la universidad (OR = 1,21; IC 95%: 1,13–1,29; p < 0,001)."',
  });

  C.efectosmarg = (T, G) => ({
    idea: `Los ${G('marginal', 'efectos marginales')} traducen un modelo logit al lenguaje que todos entienden: <b>cuántos puntos porcentuales cambia la probabilidad</b>.`,
    para: 'Comunicar resultados de modelos logit de forma intuitiva y comparable.',
    cuando: 'Después de estimar cualquier modelo no lineal (logit, probit, multinomial, ordinal).',
    datos: 'Un modelo ya estimado y los datos con los que se estimó.',
    intuicion: [
      'En la curva logística, un mismo cambio en X mueve más la probabilidad en el centro (cerca de 50%) que en los extremos. Por eso el efecto en probabilidad no es un único número.',
      'Hay que elegir dónde evaluarlo: el AME promedia el efecto de cada persona de la muestra; el MEM lo evalúa en una persona "promedio".',
      `Para variables dicotómicas se calcula un cambio discreto: la diferencia entre la probabilidad con y sin la característica, en ${G('pp', 'puntos porcentuales')}.`,
    ],
    pasos: [
      'Estimar el modelo logit.',
      'Calcular la probabilidad predicha de cada caso.',
      'Calcular el efecto de cada predictor caso a caso (derivada o cambio discreto).',
      'Promediar: ese es el AME. Obtener su error estándar por el método delta.',
    ],
    ejemplo: `Un AME de 0,043 para ${T.xs[T.logit.x].short} significa que, en promedio, una unidad más se asocia con 4,3 puntos porcentuales más de probabilidad de ${T.cat2.event}.`,
    errores: [
      'Confundir puntos porcentuales con porcentajes relativos.',
      'Reportar el MEM con dummies evaluadas en valores imposibles (0,5).',
      'Olvidar que el efecto marginal promedio puede ocultar efectos muy distintos entre personas.',
    ],
    reporte: '"En promedio, cada hora adicional de estudio aumentó la probabilidad de aspirar a la universidad en 4,3 puntos porcentuales (AME = 0,043; IC 95%: 0,030–0,056)."',
  });

  C.multinomial = (T, G) => ({
    idea: 'Cuando el resultado tiene <b>más de dos categorías</b>, el modelo depende de si esas categorías tienen orden o no.',
    para: `Explicar resultados como ${T.nominal.name} (sin orden) o niveles bajo/medio/alto (con orden).`,
    cuando: `Resultado ${G('nominal', 'nominal')} (3+ categorías sin orden) → logit multinomial. Resultado ${G('ordinal', 'ordinal')} → logit ordinal.`,
    datos: 'Suficientes casos en cada categoría del resultado.',
    intuicion: [
      `El logit multinomial estima una ecuación por cada categoría, comparada con una ${G('referencia', 'categoría de referencia')}. Sus coeficientes (RRR) siempre se leen "frente a la referencia".`,
      `El logit ordinal imagina una ${G('latente', 'variable latente')} continua que se corta en umbrales, y estima un único coeficiente por predictor.`,
      'El ordinal es más simple y eficiente, pero supone que el efecto es igual en todos los cortes (odds proporcionales).',
    ],
    pasos: [
      'Decidir si el resultado es nominal u ordinal.',
      'Multinomial: elegir la categoría de referencia y estimar.',
      'Ordinal: estimar y revisar el supuesto de odds proporcionales.',
      'Comunicar con probabilidades predichas o efectos marginales por categoría.',
    ],
    ejemplo: `En el multinomial de ${T.nominal.name}, un RRR de 0,87 para "${T.nominal.levels[1]}" significa que cada unidad de ${T.xs[T.nominal.x].short} reduce la razón P(${T.nominal.levels[1]}) / P(${T.nominal.levels[0]}) en 13%.`,
    errores: [
      'Usar regresión lineal con categorías codificadas 1, 2, 3.',
      'Interpretar un RRR como efecto sobre una categoría por sí sola.',
      'Usar el logit ordinal sin revisar el supuesto de odds proporcionales.',
    ],
    reporte: 'Para el multinomial se presenta una columna por categoría (frente a la referencia) con RRR o coeficientes; para el ordinal, los OR y los umbrales. En ambos casos conviene agregar un gráfico de probabilidades predichas.',
  });

  // ===================== NIVEL 5 =====================
  C.multinivel = (T, G) => ({
    idea: `Cuando los datos están ${G('anidados', 'agrupados')} (${T.pop.units} dentro de ${T.cluster.p}), los casos de un mismo grupo se parecen. Los modelos multinivel <b>separan la variación entre grupos de la variación entre individuos</b>.`,
    para: `Analizar datos agrupados sin subestimar la incertidumbre, y estudiar cuánto importa el grupo (${T.cluster.n}) en ${T.y.short}.`,
    cuando: 'Datos con estructura jerárquica: estudiantes en escuelas, personas en barrios, países en regiones, mediciones repetidas en personas.',
    datos: 'Un identificador de grupo para cada caso. Idealmente, al menos 20–30 grupos.',
    intuicion: [
      'Tratar a todos como independientes (pooling completo) subestima los errores estándar; estimar cada grupo por separado (sin pooling) da estimaciones inestables en grupos pequeños.',
      `El modelo multinivel hace un punto medio: cada grupo tiene su propio intercepto (un ${G('aleatorio-ef', 'efecto aleatorio')}), pero los grupos pequeños se acercan a la media general (${G('shrinkage', 'encogimiento')}).`,
      `La ${G('icc', 'correlación intraclase')} indica qué parte de la variación está entre grupos.`,
    ],
    pasos: [
      'Estimar un modelo nulo (sólo intercepto aleatorio) y calcular el ICC.',
      'Agregar predictores de nivel individual.',
      'Agregar predictores de nivel grupal.',
      'Considerar pendientes aleatorias (módulo 5.2).',
    ],
    ejemplo: `Si el ICC de ${T.y.short} es 0,25, un cuarto de la variación se debe a en qué ${T.cluster.n} está cada ${T.pop.unit}, y tres cuartos a diferencias individuales.`,
    errores: [
      'Ignorar la agrupación y usar MCO común.',
      'Usar modelos multinivel con muy pocos grupos (menos de ~10).',
      'Confundir efectos de nivel individual con efectos de nivel grupal (falacia ecológica).',
    ],
    reporte: 'Se presentan los efectos fijos (como en una regresión) y, aparte, los componentes de varianza (τ², σ²) y el ICC del modelo nulo.',
  });

  C.pendientes = (T, G) => ({
    idea: `Las pendientes aleatorias permiten que el <b>efecto</b> de una variable también <b>varíe entre grupos</b>, no sólo el nivel.`,
    para: `Responder preguntas como: ¿el efecto de ${T.xs[0].short} sobre ${T.y.short} es igual en todos los ${T.cluster.p}, o es más fuerte en algunos?`,
    cuando: 'Cuando la teoría sugiere que el contexto modifica el efecto de una variable individual, y hay suficientes grupos y casos por grupo.',
    datos: 'Datos agrupados, con variación del predictor dentro de cada grupo.',
    intuicion: [
      'En el modelo de intercepto aleatorio, las rectas de los grupos son paralelas. Con pendiente aleatoria, cada grupo tiene su propia inclinación.',
      `τ₁ (la desviación estándar de las pendientes) dice cuánto varía el efecto entre grupos. γ₁₀ ± 2·τ₁ da el rango donde caen la mayoría de los efectos.`,
      'Si las pendientes varían, el paso siguiente es explicar por qué, con una interacción entre niveles.',
    ],
    pasos: [
      'Partir de un modelo con intercepto aleatorio.',
      'Agregar la pendiente aleatoria del predictor.',
      'Comparar ambos modelos (prueba de razón de verosimilitudes).',
      'Si hay variación, probar predictores de nivel grupal que la expliquen.',
    ],
    ejemplo: (() => { const b = T.xs[0].beta, t = Math.abs(b) * 0.6, f = (v) => (Math.round(v * 100) / 100).toLocaleString('es-CL'); return `Si γ₁₀ = ${f(b)} y τ₁ = ${f(t)} para ${T.xs[0].short}, el efecto promedio es ${f(b)}, pero en la mayoría de los grupos estaría entre ${f(b - 2 * t)} y ${f(b + 2 * t)}: en algunos podría ser casi nulo o incluso de signo contrario.`; })(),
    errores: [
      'Confundir τ₁ con un error estándar.',
      'Agregar pendientes aleatorias con muy pocos grupos (problemas de convergencia).',
      'No centrar los predictores, lo que vuelve difícil interpretar la correlación intercepto–pendiente.',
    ],
    reporte: '"El efecto de las horas de estudio varió entre escuelas (DE de la pendiente = 5,1; LRT χ² = 12,4, p < 0,01)."',
  });

  C.logitmulti = (T, G) => ({
    idea: 'El logit multinivel combina un <b>resultado sí/no</b> con <b>datos agrupados</b>: cada grupo puede tener una probabilidad de base distinta.',
    para: `Explicar ${T.cat2.event} considerando que ${T.pop.units} de un mismo ${T.cluster.n} se parecen entre sí.`,
    cuando: 'Resultado dicotómico y estructura jerárquica.',
    datos: 'Variable 0/1, predictores e identificador de grupo.',
    intuicion: [
      'Cada grupo tiene su propio intercepto en la escala de log-odds: su curva en S se desplaza a la izquierda o a la derecha.',
      `El ${G('icc', 'ICC')} se calcula en la escala de una ${G('latente', 'variable latente')}, donde la varianza individual es fija (π²/3 ≈ 3,29).`,
      'Una sutileza clave: los efectos del modelo son <b>condicionales</b> (dentro de un grupo) y suelen ser mayores que los efectos <b>marginales</b> (promedio en la población) que entrega un logit común.',
    ],
    pasos: [
      'Estimar un modelo nulo y calcular el ICC latente y la mediana de la razón de odds (MOR).',
      'Agregar predictores.',
      'Interpretar los OR como efectos dentro de un grupo.',
      'Si interesa el efecto poblacional, calcular efectos marginales promedio.',
    ],
    ejemplo: `Una MOR de 2,5 significa que dos ${T.pop.units} idénticos de dos ${T.cluster.p} al azar difieren, en mediana, en odds 2,5 veces mayores de ${T.cat2.event} por el solo hecho de estar en ${T.cluster.p} distintos.`,
    errores: [
      'Comparar directamente los OR de un logit multinivel con los de un logit común.',
      'Calcular el ICC con la fórmula del modelo lineal.',
      'Usar muy pocos grupos o grupos con casi todos 0 o todos 1 sin revisar la estimación.',
    ],
    reporte: '"El ICC latente del modelo nulo fue 0,24 (MOR = 2,6). Las horas de estudio se asociaron con mayores odds de aspirar a la universidad dentro de cada escuela (OR = 1,34; IC 95%: 1,19–1,51)."',
  });

  window.Content = C;
})();
