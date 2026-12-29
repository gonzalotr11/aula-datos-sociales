/* =========================================================
   Fichas "Para saber más" de 4.4 Modelos de conteo.
   ========================================================= */
(function () {
  'use strict';
  const { h, para, mistake, table, code, slider, callout } = App;
  const F = Stats.fmt;
  window.Fichas = window.Fichas || {};
  const ctl = (...x) => h('div', { class: 'controls' }, x);

  Fichas.conteo = (T, D) => {
    const pct = (p) => F(p * 100, 0) + '%';
    return [
      { d: 2, min: 3, topic: tx('Exposición', 'Exposure'), q: tx('¿Y si unos casos tuvieron más oportunidades que otros?', 'What if some cases had more opportunities than others?'), body: () => {
        let a = 20, b = 45; const out = h('p', { class: 'readout big' });
        const draw = () => { const ra = 60 / a, rb = 90 / b; out.innerHTML = tx(`Comuna A: 60 robos, ${F(ra, 2)} por mil habitantes. Comuna B: 90 robos, ${F(rb, 2)} por mil. La razón de tasas B / A es <b>${F(rb / ra, 2)}</b>, aunque la razón de robos es 1,50.`, `Municipality A: 60 thefts, ${F(ra, 2)} per thousand inhabitants. Municipality B: 90 thefts, ${F(rb, 2)} per thousand. The rate ratio B / A is <b>${F(rb / ra, 2)}</b>, although the ratio of thefts is 1.50.`); }; draw();
        const sl = (l, v, f) => slider({ label: l, min: 10, max: 80, step: 5, value: v, fmt: (x) => tx(`${x} mil`, `${x} thousand`), onInput: (x) => { f(x); draw(); } });
        return [para(tx('Una comuna grande tiene más robos sólo porque vive más gente. Lo mismo ocurre si a unas personas se las siguió dos años y a otras, uno. Esa cantidad de oportunidades se llama <b>exposición</b>.', 'A large municipality has more thefts just because more people live there. The same happens if some people were followed for two years and others for one. That amount of opportunity is called <b>exposure</b>.')),
          ctl(sl(tx('Habitantes de A', 'Inhabitants of A'), a, (v) => { a = v; }), sl(tx('Habitantes de B', 'Inhabitants of B'), b, (v) => { b = v; })), out,
          para(tx('En el modelo se agrega el logaritmo de la exposición con un coeficiente fijo en 1. Se llama <b>offset</b>, y hace que los resultados hablen de tasas:', 'The logarithm of exposure is added to the model with a coefficient fixed at 1. It is called an <b>offset</b>, and it makes the results refer to rates:')),
          para('ln(μ) = ln(' + tx('habitantes', 'inhabitants') + ') + β<sub>0</sub> + β<sub>1</sub>X'),
          mistake(tx('incluir la población como un predictor más, sin logaritmo. Eso no convierte el conteo en una tasa.', 'including population as just another predictor, without the logarithm. That does not turn the count into a rate.'))]; } },

      { d: 2, min: 3, topic: tx('Binomial negativa', 'Negative binomial'), q: tx('¿Qué agrega la binomial negativa?', 'What does the negative binomial add?'), body: () => {
        const al = 1 / D.B.th;
        return [para(tx('La Poisson supone que dos personas con los mismos valores en las variables tienen exactamente el mismo ritmo. La binomial negativa admite que difieran por razones que no medimos. La varianza pasa de μ a:', 'The Poisson assumes that two people with the same values on the variables have exactly the same rate. The negative binomial allows them to differ for reasons we did not measure. The variance goes from μ to:')),
          para('Var(Y) = μ + αμ²'),
          para(tx(`Si α = 0, vuelve a ser una Poisson. En tus datos α = <b>${F(al, 2)}</b>: con un conteo esperado de 3, la varianza sería ${F(3 + al * 9, 1)} en vez de 3.`, `If α = 0, it is a Poisson again. In your data α = <b>${F(al, 2)}</b>: with an expected count of 3, the variance would be ${F(3 + al * 9, 1)} instead of 3.`)),
          table([tx('Programa', 'Software'), tx('Qué informa', 'What it reports')], [['Stata (<code>nbreg</code>)', tx('alpha = α. Más alto, más dispersión', 'alpha = α. Higher means more dispersion')], ['R (<code>MASS::glm.nb</code>)', tx('theta = 1 / α. Más <b>bajo</b>, más dispersión', 'theta = 1 / α. <b>Lower</b> means more dispersion')]]),
          mistake(tx('comparar el theta de R con el alpha de Stata como si fueran lo mismo. Uno es el inverso del otro.', "comparing R's theta with Stata's alpha as if they were the same. One is the inverse of the other."))]; } },

      { d: 2, min: 3, topic: tx('Elegir el modelo', 'Choosing the model'), q: tx('¿Cómo decido entre los distintos modelos?', 'How do I decide between the different models?'), body: () => [
        table([tx('Situación', 'Situation'), tx('Modelo', 'Model')], [
          [tx('Dispersión cercana a 1', 'Dispersion close to 1'), 'Poisson'],
          [tx('Dispersión mayor que 1', 'Dispersion above 1'), tx('Binomial negativa', 'Negative binomial')],
          [tx('Sólo interesa el promedio, no la distribución', 'Only the mean matters, not the distribution'), tx('Poisson con errores estándar robustos: da razones de tasas correctas si el promedio está bien especificado', 'Poisson with robust standard errors: it gives correct rate ratios if the mean is well specified')],
          [tx('Siguen sobrando ceros y hay casos que nunca podrían tener un evento', 'There are still too many zeros and some cases could never have an event'), tx('Modelos con exceso de ceros', 'Zero-inflated models')],
          [tx('Nadie tiene cero por diseño, como en una encuesta a pacientes', 'Nobody has zero by design, as in a survey of patients'), tx('Modelo truncado en cero', 'Zero-truncated model')],
          [tx('Personas agrupadas o seguidas en el tiempo', 'People grouped or followed over time'), tx('Conteo <a href="#multinivel">multinivel</a>', '<a href="#multinivel">Multilevel</a> count model')]]),
        para(tx(`En tus datos la dispersión es ${F(D.P.disp, 2)} con Poisson y ${F(D.B.disp, 2)} con binomial negativa. El AIC baja de ${F(D.P.aic, 0)} a ${F(D.B.aic, 0)}.`, `In your data the dispersion is ${F(D.P.disp, 2)} with Poisson and ${F(D.B.disp, 2)} with negative binomial. The AIC falls from ${F(D.P.aic, 0)} to ${F(D.B.aic, 0)}.`)),
        mistake(tx('decidir comparando media y varianza sin variables en el modelo. Parte de esa variación puede explicarse con los predictores.', 'deciding by comparing mean and variance with no variables in the model. Part of that variation may be explained by the predictors.'))] },

      { d: 2, min: 2, topic: tx('Comunicar', 'Communicating'), q: tx('¿Cómo cuento los resultados a quien no sabe estadística?', 'How do I explain the results to someone who does not know statistics?'), body: () => {
        const m = (g) => Stats.mean(D.xv.map((x) => Math.exp(D.B.b[0] + D.B.b[1] * (x - D.X.mean) + D.B.b[2] * g))), a = m(0), b = m(1);
        return [para(tx('Una razón sin punto de partida dice poco: "el doble" puede ser pasar de 0,1 a 0,2 o de 5 a 10. Acompáñala con los conteos predichos.', 'A ratio without a starting point says little: "double" can mean going from 0.1 to 0.2 or from 5 to 10. Report it with the predicted counts.')),
          table(['', tx(`${D.short} (promedio esperado)`, `${D.short} (expected mean)`)], [[D.G.a, F(a, 2)], [D.G.b, F(b, 2)], [tx('Diferencia', 'Difference'), `<b>${F(b - a, 2)}</b>`], [tx('Razón', 'Ratio'), `<b>${F(b / a, 2)}</b>`]]),
          para(tx(`Son promedios sobre todos los casos, como en los <a href="#efectosmarg">efectos marginales</a>: se calcula el conteo de cada persona como si fuera de un grupo y luego del otro, sin cambiar su ${D.X.short}.`, `They are averages over all cases, as in <a href="#efectosmarg">marginal effects</a>: each person's count is calculated as if they belonged to one group and then the other, without changing their ${D.X.short}.`)),
          mistake(tx('escribir sólo "aumenta 1,3 veces", que algunos leen como 30% más y otros como 130% más. Mejor: "un 30% más".', 'writing only "increases 1.3 times", which some read as 30% more and others as 130% more. Better: "30% more".'))]; } },

      { d: 2, min: 3, topic: tx('Alternativas simples', 'Simple alternatives'), q: tx('¿Puedo usar regresión lineal, un logaritmo o un sí / no?', 'Can I use linear regression, a logarithm or a yes / no?'), body: () => [
        table([tx('Opción', 'Option'), tx('Cuándo sirve', 'When it works'), tx('Riesgo', 'Risk')], [
          [tx('Regresión lineal', 'Linear regression'), tx('Conteos altos, sin ceros y con forma pareja, como habitantes por manzana', 'High counts, without zeros and evenly shaped, such as residents per block'), tx('Predicciones negativas y errores estándar equivocados', 'Negative predictions and wrong standard errors')],
          ['ln(y + 1)', tx('Casi nunca es la mejor opción', 'Almost never the best option'), tx('El resultado depende de la constante que se suma y no es una razón de tasas', 'The result depends on the constant added and is not a rate ratio')],
          [tx('Convertir en sí / no', 'Turn it into yes / no'), tx('Si la pregunta es si ocurrió alguna vez: usa <a href="#logit">logística</a>', 'If the question is whether it ever happened: use <a href="#logit">logistic regression</a>'), tx('Trata igual a quien lo vivió una vez y a quien lo vivió veinte', 'It treats someone who experienced it once like someone who did so twenty times')]]),
        mistake(tx('usar Poisson porque la variable tiene números enteros. La edad también los tiene, y no es un conteo de eventos.', 'using Poisson because the variable has whole numbers. Age has them too, and it is not a count of events.'))] },

      { d: 2, min: 3, topic: tx('Código', 'Code'), q: tx('¿Cómo se hace en R y Stata?', 'How is it done in R and Stata?'), body: () => {
        const y = D.v, x = D.X.v, g = D.G.v, ds = tx('encuesta', 'survey'), ex = tx('exposicion', 'exposure');
        return [code(`# Poisson\np <- glm(${y} ~ ${x} + ${g}, data = ${ds},\n         family = poisson)\n\n# ${tx('dispersión: cerca de 1 es buena señal', 'dispersion: close to 1 is a good sign')}\nsum(residuals(p, "pearson")^2) / p$df.residual\n\n# ${tx('binomial negativa', 'negative binomial')}\nm <- MASS::glm.nb(${y} ~ ${x} + ${g}, data = ${ds})\nexp(cbind(IRR = coef(m), confint(m)))\nAIC(p, m)\n\n# ${tx('con exposición', 'with exposure')}\nglm(${y} ~ ${x} + offset(log(${ex})),\n    data = ${ds}, family = poisson)`,
          `* Poisson\npoisson ${y} ${x} i.${g}, irr\nestat gof\n\n* ${tx('binomial negativa', 'negative binomial')}\nnbreg ${y} ${x} i.${g}, irr\n\n* ${tx('conteos predichos por grupo', 'predicted counts by group')}\nmargins ${g}\n\n* ${tx('con exposición', 'with exposure')}\npoisson ${y} ${x}, exposure(${ex}) irr\n\n* ${tx('errores estándar robustos', 'robust standard errors')}\npoisson ${y} ${x} i.${g}, vce(robust) irr`),
          callout('note', tx('Al final de <code>nbreg</code> aparece una prueba de alpha = 0. Si se rechaza, la binomial negativa es preferible a la Poisson.', 'At the end of <code>nbreg</code> there is a test of alpha = 0. If it is rejected, the negative binomial is preferable to the Poisson.'))]; } },

      { d: 2, min: 2, topic: tx('Conteos con tope', 'Counts with a ceiling'), q: tx('¿Qué hago si el conteo tiene un máximo?', 'What do I do if the count has a maximum?'), body: () => [
        para(tx('La Poisson supone que siempre se puede sumar uno más. No es así con "días de la semana en que hizo ejercicio" (máximo 7) o "preguntas correctas de 20".', 'The Poisson assumes that one more is always possible. That is not the case with "days of the week you exercised" (maximum 7) or "correct answers out of 20".')),
        table([tx('Tipo de dato', 'Type of data'), tx('Modelo', 'Model')], [[tx('Veces sobre un total conocido', 'Times out of a known total'), tx('Regresión binomial, la misma familia de la <a href="#logit">logística</a>', 'Binomial regression, the same family as <a href="#logit">logistic</a>')], [tx('Conteo sin máximo claro', 'Count without a clear maximum'), tx('Poisson o binomial negativa', 'Poisson or negative binomial')], [tx('Tramos: "1 a 2", "3 a 5", "más de 5"', 'Brackets: "1 to 2", "3 to 5", "more than 5"'), tx('<a href="#multinomial">Logit ordinal</a>', '<a href="#multinomial">Ordinal logit</a>')]]),
        para(tx('Si el máximo está muy lejos de los valores observados, por ejemplo días de licencia en un año, la Poisson o la binomial negativa funcionan bien en la práctica.', 'If the maximum is far from the observed values, for example days of sick leave in a year, the Poisson or negative binomial work well in practice.'))] },

      { d: 3, min: 3, topic: tx('Exceso de ceros', 'Excess zeros'), q: tx('¿Qué hago si hay demasiados ceros?', 'What do I do if there are too many zeros?'), body: () => [
        para(tx('Muchos ceros no obligan a usar un modelo especial. Primero compara cuántos espera cada modelo:', 'Many zeros do not require a special model. First compare how many each model expects:')),
        table(['', tx('Ceros', 'Zeros')], [[tx('En los datos', 'In the data'), `<b>${pct(D.freq[0])}</b>`], [tx('Esperados con Poisson', 'Expected with Poisson'), pct(D.expP[0])], [tx('Esperados con binomial negativa', 'Expected with negative binomial'), pct(D.expB[0])]]),
        para(tx('Aquí la binomial negativa basta. Si no bastara, hay dos familias, y se eligen por teoría:', 'Here the negative binomial is enough. If it were not, there are two families, chosen on theoretical grounds:')),
        table([tx('Modelo', 'Model'), tx('Qué supone', 'What it assumes'), tx('Ejemplo', 'Example')], [
          [tx('Inflado en cero (ZIP, ZINB)', 'Zero-inflated (ZIP, ZINB)'), tx('Hay dos tipos de ceros: quienes nunca podrían y quienes esta vez no', 'There are two kinds of zeros: those who never could and those who just did not this time'), tx('Cigarrillos al día: quienes no fuman, y fumadores que ayer no fumaron', 'Cigarettes per day: non-smokers, and smokers who did not smoke yesterday')],
          [tx('Con valla (hurdle)', 'Hurdle'), tx('Una decisión separa el cero del resto, y otra determina cuántas veces', 'One decision separates zero from the rest, and another determines how many times'), tx('Ir o no al médico, y luego cuántas veces', 'Whether to see a doctor, and then how many times')]]),
        para(tx('Ambos entregan dos juegos de coeficientes: uno para el cero y otro para el conteo. Hay que interpretar los dos.', 'Both give two sets of coefficients: one for the zero and another for the count. Both must be interpreted.')),
        mistake(tx('leer la parte del cero al revés. En los modelos inflados, un coeficiente positivo suele indicar <b>más</b> probabilidad de ser un cero seguro.', 'reading the zero part backwards. In zero-inflated models, a positive coefficient usually indicates a <b>higher</b> probability of being a certain zero.'))] },

      { d: 3, min: 3, topic: tx('El modelo', 'The model'), q: tx('¿Cuál es la ecuación y cómo se estima?', 'What is the equation and how is it estimated?'), body: () => [
        para(tx('Es un <b>modelo lineal generalizado</b>, igual que la logística: una parte lineal, una función que la conecta con el promedio y una distribución para los datos.', 'It is a <b>generalized linear model</b>, like logistic regression: a linear part, a function connecting it to the mean and a distribution for the data.')),
        App.formula([{ t: 'ln(μ<sub>i</sub>)', title: tx('Enlace logarítmico', 'Log link'), body: tx('Asegura que el promedio esperado sea siempre positivo.', 'It ensures that the expected mean is always positive.') }, '=', { t: 'β<sub>0</sub>', title: tx('Intercepto', 'Intercept'), body: tx('Su exponencial es el conteo esperado cuando X = 0.', 'Its exponential is the expected count when X = 0.') }, '+', { t: 'β<sub>1</sub>X<sub>i</sub>', title: tx('Efecto de X', 'Effect of X'), body: tx('Suma en logaritmos, multiplica en conteos.', 'It adds in logs and multiplies in counts.') }]),
        table(['', tx('Lineal', 'Linear'), tx('Logística', 'Logistic'), 'Poisson'], [[tx('Resultado', 'Outcome'), tx('Número', 'Number'), tx('Sí / no', 'Yes / no'), tx('Conteo', 'Count')], [tx('Enlace', 'Link'), tx('Ninguno', 'None'), 'ln(p / (1 − p))', 'ln(μ)'], [tx('Al aplicar la exponencial', 'After exponentiating'), '–', tx('Razón de odds', 'Odds ratio'), tx('Razón de tasas', 'Rate ratio')]]),
        para(tx('Los coeficientes se estiman por máxima verosimilitud: se eligen los que hacen más probables los conteos observados.', 'The coefficients are estimated by maximum likelihood: those that make the observed counts most probable are chosen.')),
        para(tx('No se modela el logaritmo de cada respuesta, sino el logaritmo del <b>promedio</b>. Por eso los ceros no son un problema, aunque ln(0) no exista.', 'What is modeled is not the logarithm of each answer but the logarithm of the <b>mean</b>. That is why zeros are not a problem, even though ln(0) does not exist.'))] },
    ];
  };
})();
