/* =========================================================
   Fichas "Para saber más" de 6.1 Índices y confiabilidad.
   ========================================================= */
(function () {
  'use strict';
  const { h, para, mistake, table, code, slider, callout } = App;
  const F = Stats.fmt;
  window.Fichas = window.Fichas || {};
  const ctl = (...x) => h('div', { class: 'controls' }, x);

  Fichas.indices = (T, D) => {
    const E = window.Escalas, A = D.X.slice(0, 4), low = (x) => x.toLowerCase(), c = App.itemCode;
    return [
      { d: 2, min: 3, topic: tx('Tipos de validez', 'Types of validity'), q: tx('¿Cómo sé si el índice mide lo que quiero medir?', 'How do I know whether the index measures what I want?'), body: () => {
        const i1 = E.rowSum(A), i2 = E.rowSum(D.X.slice(4));
        return [para(tx('La confiabilidad es necesaria, pero no alcanza. La validez se argumenta reuniendo varios tipos de evidencia:', 'Reliability is necessary but not enough. Validity is argued by gathering several kinds of evidence:')),
          table([tx('Evidencia', 'Evidence'), tx('Pregunta', 'Question'), tx('Cómo se revisa', 'How it is checked')], [
            [tx('De contenido', 'Content'), tx('¿Las preguntas cubren todo el concepto?', 'Do the questions cover the whole concept?'), tx('Revisión de especialistas y entrevistas de prueba', 'Expert review and pilot interviews')],
            [tx('De estructura', 'Structural'), tx('¿Se agrupan como se esperaba?', 'Do they group as expected?'), tx('<a href="#factorial">Análisis factorial</a>', '<a href="#factorial">Factor analysis</a>')],
            [tx('Convergente', 'Convergent'), tx('¿Se relaciona con otras medidas de lo mismo?', 'Is it related to other measures of the same thing?'), tx('Correlación alta con una escala ya probada', 'High correlation with an established scale')],
            [tx('Discriminante', 'Discriminant'), tx('¿Se distingue de conceptos vecinos?', 'Is it distinct from neighboring concepts?'), tx('Correlación más baja con ellos', 'Lower correlation with them')],
            [tx('De criterio', 'Criterion'), tx('¿Predice algo que debería predecir?', 'Does it predict something it should?'), tx('Relación con una conducta o un resultado externo', 'Relationship with an external behavior or outcome')]]),
          para(tx(`En los datos de tu área, el índice de ${low(D.dims[0])} correlaciona ${F(Stats.corr(i1, i2), 2)} con el de ${low(D.dims[1])}. Se relacionan, pero están lejos de ser lo mismo: es una evidencia discriminante a favor.`, `In the data for your area, the ${low(D.dims[0])} index correlates ${F(Stats.corr(i1, i2), 2)} with the ${low(D.dims[1])} index. They are related but far from being the same: this is favorable discriminant evidence.`)),
          mistake(tx('escribir "la escala es válida (α = 0,88)". Alfa informa consistencia, no validez.', 'writing "the scale is valid (α = 0.88)". Alpha reports consistency, not validity.'))]; } },

      { d: 2, min: 3, topic: 'Omega', q: tx('¿Por qué cada vez más estudios informan omega?', 'Why do more and more studies report omega?'), body: () => {
        const O = E.omega(E.corrM(A));
        return [para(tx('Alfa supone que todas las preguntas reflejan el concepto <b>con la misma fuerza</b>. Rara vez ocurre. El <b>omega de McDonald</b> permite que cada una pese distinto, porque parte de un análisis factorial.', "Alpha assumes that all questions reflect the concept <b>with the same strength</b>. That rarely happens. <b>McDonald's omega</b> lets each one weigh differently, because it starts from a factor analysis.")),
          table([tx('Pregunta', 'Question'), tx('Carga', 'Loading')], O.l.map((l, j) => [`${c(j)} ${App.itemText(D, j)}`, F(l, 2)])),
          para(tx(`Con estas cargas, omega es <b>${F(O.w, 2)}</b> y alfa, <b>${F(E.alpha(A), 2)}</b>. Cuando las cargas son parecidas, ambos casi coinciden. Se leen igual.`, `With these loadings, omega is <b>${F(O.w, 2)}</b> and alpha, <b>${F(E.alpha(A), 2)}</b>. When the loadings are similar, the two almost coincide. They are read the same way.`)),
          para(tx('Fórmula: ω = (Σλ)² / [(Σλ)² + Σ(1 − λ²)], donde λ es la carga de cada pregunta.', 'Formula: ω = (Σλ)² / [(Σλ)² + Σ(1 − λ²)], where λ is the loading of each question.')),
          mistake(tx('informar "omega" sin decir cuál. Existen el total y el jerárquico, que sólo cuenta lo común a todas las preguntas cuando hay subtemas.', 'reporting "omega" without saying which. There is a total version and a hierarchical one, which counts only what is common to all questions when there are subtopics.'))]; } },

      { d: 2, min: 3, topic: tx('Sumar o ponderar', 'Adding or weighting'), q: tx('¿Todas las preguntas deben pesar lo mismo?', 'Should all questions weigh the same?'), body: () => {
        const O = E.omega(E.corrM(A)), simple = E.rowSum(A), w = E.rowSum(A.map((col, j) => col.map((v) => v * O.l[j])));
        return [table([tx('Forma', 'Form'), tx('Cuándo conviene', 'When it is suitable')], [
          [tx('Promedio simple', 'Simple mean'), tx('Mismas opciones de respuesta y preguntas que miden una sola cosa. Es lo más transparente y lo más fácil de repetir en otro estudio', 'Same answer options and questions measuring a single thing. It is the most transparent and the easiest to repeat in another study')],
          [tx('Promedio de puntajes z', 'Mean of z-scores'), tx('Las preguntas tienen escalas distintas, por ejemplo 1 a 5 y 0 a 10. Primero se <a href="#normal">estandariza</a> cada una', 'The questions have different scales, for example 1 to 5 and 0 to 10. Each one is first <a href="#normal">standardized</a>')],
          [tx('Ponderado por teoría', 'Weighted by theory'), tx('Un acuerdo explícito dice que un componente importa más, como en los índices de pobreza', 'An explicit agreement says one component matters more, as in poverty indices')],
          [tx('Ponderado por datos', 'Weighted by data'), tx('Pesos que salen de un <a href="#factorial">análisis factorial</a>. Cambian de una muestra a otra', 'Weights derived from a <a href="#factorial">factor analysis</a>. They change from one sample to another')]]),
        para(tx(`En la práctica, la diferencia suele ser pequeña. En los datos de tu área, el promedio simple y el ponderado por cargas correlacionan <b>${F(Stats.corr(simple, w), 3)}</b>.`, `In practice, the difference is usually small. In the data for your area, the simple mean and the loading-weighted one correlate <b>${F(Stats.corr(simple, w), 3)}</b>.`)),
        mistake(tx('promediar directamente preguntas con escalas distintas. La de rango más amplio domina el resultado sin que nadie lo haya decidido.', 'averaging questions with different scales directly. The one with the widest range dominates the result without anyone having decided so.'))]; } },

      { d: 2, min: 3, topic: tx('Reflectivos y formativos', 'Reflective and formative'), q: tx('¿Siempre deben ir juntas las preguntas de un índice?', 'Must the questions of an index always go together?'), body: () => [
        para(tx('No. Depende de la dirección entre el concepto y las preguntas.', 'No. It depends on the direction between the concept and the questions.')),
        table(['', tx('Reflectivo', 'Reflective'), tx('Formativo', 'Formative')], [
          [tx('Relación', 'Relationship'), tx('El concepto <b>produce</b> las respuestas', 'The concept <b>produces</b> the answers'), tx('Los componentes <b>forman</b> el concepto', 'The components <b>form</b> the concept')],
          [tx('Ejemplo', 'Example'), tx('Ansiedad → nerviosismo, insomnio, preocupación', 'Anxiety → nervousness, insomnia, worry'), tx('Falta de vivienda, salud y educación → pobreza', 'Lack of housing, health and education → poverty')],
          [tx('¿Deben correlacionar?', 'Must they correlate?'), tx('Sí', 'Yes'), tx('No necesariamente', 'Not necessarily')],
          [tx('¿Sirven alfa y análisis factorial?', 'Are alpha and factor analysis useful?'), tx('Sí', 'Yes'), tx('No', 'No')],
          [tx('Si quito una pregunta', 'If I drop a question'), tx('El concepto sigue igual', 'The concept stays the same'), tx('Cambia lo que se mide', 'What is measured changes')]]),
        para(tx('Para distinguirlos pregúntate: si el concepto aumenta, ¿deberían subir todas las respuestas a la vez? Si la respuesta es sí, es reflectivo.', 'To tell them apart, ask yourself: if the concept increases, should all the answers rise at once? If so, it is reflective.')),
        mistake(tx('eliminar un componente de un índice de pobreza o de calidad de vida para "subir el alfa".', 'dropping a component from a poverty or quality-of-life index to "raise alpha".'))] },

      { d: 2, min: 2, topic: tx('Respuestas perdidas', 'Missing answers'), q: tx('¿Qué hago si alguien no respondió todas?', 'What do I do if someone did not answer them all?'), body: () => [
        para(tx('Fija una regla <b>antes</b> de calcular e infórmala. Una habitual es exigir al menos la mitad o dos tercios de las respuestas y promediar las que existan.', 'Set a rule <b>before</b> calculating and report it. A common one is to require at least half or two thirds of the answers and average those available.')),
        table([tx('Opción', 'Option'), tx('Consecuencia', 'Consequence')], [
          [tx('Exigir todas las respuestas', 'Require all answers'), tx('Simple, pero puedes perder muchos casos', 'Simple, but you may lose many cases')],
          [tx('Promediar las disponibles', 'Average those available'), tx('Conserva casos. Supone que la pregunta que falta se parece a las demás', 'Keeps cases. It assumes the missing question resembles the others')],
          [tx('Sumar las disponibles', 'Add those available'), tx('No lo hagas: contar menos preguntas baja el puntaje', 'Do not do it: counting fewer questions lowers the score')],
          [tx('Imputación múltiple', 'Multiple imputation'), tx('Preferible si faltan muchas respuestas. Ver <a href="#modelos">datos perdidos</a>', 'Preferable if many answers are missing. See <a href="#modelos">missing data</a>')]]),
        mistake(tx('dejar los códigos 88 o 99 ("no sabe", "no responde") como si fueran respuestas. Un solo 99 arruina el promedio.', 'leaving codes 88 or 99 ("don\'t know", "no answer") as if they were answers. A single 99 ruins the mean.'))] },

      { d: 2, min: 3, topic: tx('Largo del cuestionario', 'Questionnaire length'), q: tx('¿Cuántas preguntas necesito?', 'How many questions do I need?'), body: () => {
        let a = 0.6, m = 2; const out = h('p', { class: 'readout big' });
        const draw = () => { const r = m * a / (1 + (m - 1) * a), need = 0.8 * (1 - a) / (a * 0.2); out.innerHTML = tx(`Con ${F(m, 1)} veces las preguntas actuales, la confiabilidad pasaría de ${F(a, 2)} a <b>${F(r, 2)}</b>. Para llegar a 0,80 necesitarías <b>${F(need, 1)} veces</b> las actuales.`, `With ${F(m, 1)} times the current questions, reliability would go from ${F(a, 2)} to <b>${F(r, 2)}</b>. To reach 0.80 you would need <b>${F(need, 1)} times</b> the current number.`); }; draw();
        return [para(tx('La fórmula de <b>Spearman-Brown</b> estima qué pasaría al alargar o acortar una escala con preguntas parecidas:', 'The <b>Spearman-Brown</b> formula estimates what would happen when lengthening or shortening a scale with similar questions:')),
          ctl(slider({ label: tx('Confiabilidad actual', 'Current reliability'), min: 0.3, max: 0.9, step: 0.05, value: a, fmt: (v) => F(v, 2), onInput: (v) => { a = v; draw(); } }), slider({ label: tx('Multiplicar las preguntas por', 'Multiply the questions by'), min: 0.5, max: 4, step: 0.5, value: m, fmt: (v) => F(v, 1), onInput: (v) => { m = v; draw(); } })), out,
          para(tx('Cada pregunta extra aporta menos que la anterior y cansa a quien responde. En encuestas generales son comunes las escalas de 3 a 6 preguntas por concepto.', 'Each extra question adds less than the previous one and tires respondents. In general surveys, scales with 3 to 6 questions per concept are common.')),
          mistake(tx('agregar preguntas casi idénticas para subir el alfa. Aumenta la consistencia, no la calidad de lo que mides.', 'adding nearly identical questions to raise alpha. It increases consistency, not the quality of what you measure.'))]; } },

      { d: 2, min: 2, topic: tx('Depurar una escala', 'Refining a scale'), q: tx('¿Cuándo conviene eliminar una pregunta?', 'When should a question be dropped?'), body: () => [
        para(tx('Los programas muestran la correlación de cada pregunta con el resto y el alfa si se la quita. Son señales para mirar, no órdenes.', 'Software shows the correlation of each question with the rest and alpha if it is dropped. They are signals to look at, not orders.')),
        table([tx('Lo que ves', 'What you see'), tx('Qué hacer', 'What to do')], [
          [tx('Correlación negativa con el resto', 'Negative correlation with the rest'), tx('Revisar si faltó invertirla', 'Check whether it was not reversed')],
          [tx('Correlación bajo 0,30', 'Correlation below 0.30'), tx('Leer la pregunta: puede ser confusa o tratar de otra cosa', 'Read the question: it may be confusing or be about something else')],
          [tx('Alfa sube 0,01 al quitarla', 'Alpha rises 0.01 when dropped'), tx('Dejarla: la mejora no compensa perder contenido', 'Keep it: the improvement does not make up for losing content')],
          [tx('Alfa sube mucho y la pregunta no calza con el concepto', 'Alpha rises a lot and the question does not fit the concept'), tx('Quitarla y contarlo en el informe', 'Drop it and say so in the report')]]),
        mistake(tx('quitar preguntas una a una hasta alcanzar 0,70. El resultado se ajusta a esa muestra y puede fallar en la siguiente.', 'dropping questions one by one until reaching 0.70. The result is fitted to that sample and may fail in the next one.'))] },

      { d: 2, min: 3, topic: tx('Código', 'Code'), q: tx('¿Cómo se hace en R y Stata?', 'How is it done in R and Stata?'), body: () => [
        code(tx('# invertir la pregunta 4 (escala 1 a 5)\nd$p4r <- 6 - d$p4\nitems <- d[, c("p1", "p2", "p3", "p4r")]\n\n# promedio si hay 3 respuestas o más\nn_ok <- rowSums(!is.na(items))\nd$indice <- ifelse(n_ok >= 3,\n  rowMeans(items, na.rm = TRUE), NA)\n\n# requiere también GPArotation\nlibrary(psych)\nalpha(items)\nomega(items, nfactors = 1)', '# reverse question 4 (1 to 5 scale)\nd$q4r <- 6 - d$q4\nitems <- d[, c("q1", "q2", "q3", "q4r")]\n\n# mean if there are 3 answers or more\nn_ok <- rowSums(!is.na(items))\nd$index <- ifelse(n_ok >= 3,\n  rowMeans(items, na.rm = TRUE), NA)\n\n# also requires GPArotation\nlibrary(psych)\nalpha(items)\nomega(items, nfactors = 1)'),
          tx('* invertir la pregunta 4 (escala 1 a 5)\ngen p4r = 6 - p4\n\n* promedio si hay 3 respuestas o más\negen n_ok = rownonmiss(p1 p2 p3 p4r)\negen indice = rowmean(p1 p2 p3 p4r)\nreplace indice = . if n_ok < 3\n\nalpha p1 p2 p3 p4r, item asis', '* reverse question 4 (1 to 5 scale)\ngen q4r = 6 - q4\n\n* mean if there are 3 answers or more\negen n_ok = rownonmiss(q1 q2 q3 q4r)\negen index = rowmean(q1 q2 q3 q4r)\nreplace index = . if n_ok < 3\n\nalpha q1 q2 q3 q4r, item asis')),
        callout('note', tx('Sin la opción <code>asis</code>, Stata cambia por su cuenta el signo de las preguntas que van en contra. Con <code>asis</code> verás el problema en vez de que quede oculto.', 'Without the <code>asis</code> option, Stata changes the sign of opposing questions on its own. With <code>asis</code> you will see the problem instead of having it hidden.'))] },

      { d: 3, min: 3, topic: tx('Error de medición', 'Measurement error'), q: tx('¿Qué pasa si uso un índice poco confiable en una correlación?', 'What happens if I use an unreliable index in a correlation?'), body: () => {
        let r = 0.5, rx = 0.6, ry = 0.8; const out = h('p', { class: 'readout big' });
        const draw = () => { out.innerHTML = tx(`Correlación real ${F(r, 2)} → observada <b>${F(r * Math.sqrt(rx * ry), 2)}</b>, en promedio.`, `True correlation ${F(r, 2)} → observed <b>${F(r * Math.sqrt(rx * ry), 2)}</b>, on average.`); }; draw();
        const sl = (l, v, f) => slider({ label: l, min: 0.3, max: 1, step: 0.05, value: v, fmt: (x) => F(x, 2), onInput: (x) => { f(x); draw(); } });
        return [para(tx('El error de medición al azar <b>debilita</b> las correlaciones. A esto se le llama atenuación:', 'Random measurement error <b>weakens</b> correlations. This is called attenuation:')),
          ctl(sl(tx('Correlación real', 'True correlation'), r, (v) => { r = v; }), sl(tx('Confiabilidad de X', 'Reliability of X'), rx, (v) => { rx = v; }), sl(tx('Confiabilidad de Y', 'Reliability of Y'), ry, (v) => { ry = v; })), out,
          para(tx('r observada = r real × √(confiabilidad de X × confiabilidad de Y). En una regresión múltiple el efecto es menos predecible: si la variable mal medida es un control, controla sólo a medias y otros coeficientes pueden quedar inflados.', 'Observed r = true r × √(reliability of X × reliability of Y). In multiple regression the effect is less predictable: if the poorly measured variable is a control, it controls only partially and other coefficients may be inflated.')),
          mistake(tx('concluir que dos conceptos casi no se relacionan sin revisar qué tan bien se midió cada uno.', 'concluding that two concepts are barely related without checking how well each was measured.'))]; } },

      { d: 3, min: 3, topic: tx('Supuestos de alfa', 'Assumptions of alpha'), q: tx('¿Cuándo es exacto alfa y cuándo se equivoca?', 'When is alpha exact and when is it wrong?'), body: () => [
        para(tx('En la teoría clásica, cada respuesta es un <b>puntaje verdadero más error</b>, y la confiabilidad es la parte de la varianza que corresponde al puntaje verdadero. Alfa la estima bien si se cumplen tres condiciones:', 'In classical theory, each answer is a <b>true score plus error</b>, and reliability is the share of variance belonging to the true score. Alpha estimates it well if three conditions hold:')),
        table([tx('Condición', 'Condition'), tx('Si no se cumple', 'If it does not hold')], [
          [tx('Hay una sola dimensión', 'There is a single dimension'), tx('Alfa pierde su interpretación', 'Alpha loses its interpretation')],
          [tx('Todas las preguntas reflejan el concepto con igual fuerza (tau-equivalencia)', 'All questions reflect the concept with equal strength (tau-equivalence)'), tx('Alfa <b>subestima</b> la confiabilidad', 'Alpha <b>underestimates</b> reliability')],
          [tx('Los errores no se relacionan entre sí', 'The errors are unrelated to each other'), tx('Si dos preguntas comparten redacción, alfa suele <b>sobrestimarla</b>', 'If two questions share wording, alpha usually <b>overestimates</b> it')]]),
        para(tx('De ahí viene la idea de que alfa es un "límite inferior" de la confiabilidad: es cierta sólo si los errores no están relacionados. Con respuestas de pocas opciones existe además una versión ordinal, basada en correlaciones policóricas.', 'Hence the idea that alpha is a "lower bound" of reliability: it is true only if the errors are unrelated. For answers with few options there is also an ordinal version, based on polychoric correlations.')),
        mistake(tx('informar un alfa con dos preguntas sin más. Para dos se recomienda el coeficiente de Spearman-Brown, que es k = 2 en la fórmula de alfa estandarizado.', 'reporting an alpha for two questions without comment. For two, the Spearman-Brown coefficient is recommended, which is k = 2 in the standardized alpha formula.'))] },
    ];
  };
})();
