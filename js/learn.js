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
    'variable': { t: 'Variable', b: (T) => `Una característica que cambia de un caso a otro. Ej.: ${T.y.name} o ${T.cat1.name}. Pueden ser <b>numéricas</b> (se miden en una escala) o <b>categóricas</b> (indican a qué grupo pertenece cada caso).`, see: ['distribuciones'] },
    'unidad': { t: 'Unidad de análisis', b: (T) => `El "qué" o "quién" que se estudia y sobre el cual se miden las variables. Aquí, cada ${T.pop.unit}. En otros estudios pueden ser hogares, países, municipios o escuelas.`, see: ['muestreo'] },
    'distribucion': { t: 'Distribución', b: 'La forma en que se reparten los valores de una variable: cuáles son frecuentes, cuáles raros, dónde está el centro y cuánto se dispersan. Se suele mirar con un histograma.', see: ['distribuciones'] },
    'media': { t: 'Media (promedio)', b: 'Suma de todos los valores dividida por el número de casos. Es el "centro de gravedad" de la distribución. Es sensible a valores extremos: unos pocos ingresos muy altos pueden subirla mucho.', see: ['distribuciones'] },
    'mediana': { t: 'Mediana', b: 'El valor que deja a la mitad de los casos por debajo y a la otra mitad por encima. Es robusta a valores extremos, por eso se prefiere para variables asimétricas como el ingreso.', see: ['distribuciones'] },
    'desviacion': { t: 'Desviación estándar', b: 'La distancia típica entre cada valor y la media, en las mismas unidades de la variable. Una desviación estándar pequeña indica casos parecidos entre sí; una grande, mucha heterogeneidad.', see: ['distribuciones'] },
    'varianza': { t: 'Varianza', b: 'La desviación estándar al cuadrado. Es menos intuitiva (sus unidades están al cuadrado), pero es la "moneda" con la que trabajan muchas técnicas: ANOVA, R², modelos multinivel.', see: ['anova', 'multinivel'] },
    'z': { t: 'Puntaje z (estandarizado)', b: 'Cuántas desviaciones estándar se aleja un caso de la media: z = (x − media) / DE. Permite comparar variables medidas en unidades distintas.', see: ['distribuciones'] },
    'normal': { t: 'Distribución normal', b: 'La "campana de Gauss": simétrica, con la mayoría de los casos cerca de la media. Regla práctica: ~68% de los casos a ±1 DE, ~95% a ±2 DE. Muchas pruebas estadísticas se basan en ella.', see: ['distribuciones'] },
    'poblacion': { t: 'Población', b: (T) => `El conjunto completo sobre el que queremos concluir: ${T.pop.who}. Sus características (parámetros) casi nunca se conocen directamente.`, see: ['muestreo'] },
    'muestra': { t: 'Muestra', b: 'El subconjunto de la población que efectivamente observamos. Si es aleatoria, permite estimar la población y cuantificar el error de esa estimación.', see: ['muestreo'] },
    'parametro': { t: 'Parámetro', b: 'Una característica de la población (μ, σ, π, β...). Es fijo pero desconocido. Se escribe con letras griegas.', see: ['muestreo'] },
    'estadistico': { t: 'Estadístico', b: 'Un número calculado con los datos de la muestra (x̄, s, p̂, b...). Cambia de muestra en muestra y se usa para estimar un parámetro.', see: ['muestreo'] },
    'aleatorio': { t: 'Muestreo aleatorio', b: 'Selección donde cada caso de la población tiene una probabilidad conocida (y, en el caso simple, igual) de ser elegido. Es lo que permite generalizar de la muestra a la población.', see: ['muestreo'] },
    'dist-muestral': { t: 'Distribución muestral', b: 'La distribución que tendría un estadístico (por ejemplo, la media) si repitiéramos el muestreo muchísimas veces. Es la base de toda la inferencia: nos dice cuánto puede variar una estimación por azar.', see: ['muestreo', 'logica'] },
    'error-estandar': { t: 'Error estándar', b: 'La desviación estándar de la distribución muestral: cuánto varía típicamente una estimación de una muestra a otra. Disminuye con el tamaño de muestra (σ/√n). No confundir con la desviación estándar de los datos.', see: ['muestreo'] },
    'tcl': { t: 'Teorema central del límite', b: 'Con muestras suficientemente grandes, la media muestral se distribuye aproximadamente normal, aunque la variable original no lo sea. Por eso la normal aparece en tantas pruebas.', see: ['muestreo'] },
    'ic': { t: 'Intervalo de confianza', b: 'Un rango de valores plausibles para un parámetro. Un IC al 95% se construye con un método que, aplicado a muchas muestras, contendría el valor verdadero en el 95% de ellas.', see: ['muestreo', 'proporciones'] },
    'proporcion': { t: 'Proporción', b: 'La fracción de casos que tienen una característica (entre 0 y 1, o entre 0% y 100%). Leída como probabilidad: la chance de que un caso elegido al azar la tenga.', see: ['proporciones'] },
    'condicional': { t: 'Probabilidad condicional', b: 'La probabilidad de un evento sabiendo que ocurrió otro: P(A | B). En una tabla, se calcula dentro de una fila o columna, no sobre el total.', see: ['proporciones'] },
    'independencia': { t: 'Independencia', b: 'Dos variables son independientes si saber el valor de una no cambia la probabilidad de la otra: P(A | B) = P(A). La prueba χ² evalúa esta idea.', see: ['proporciones', 'chi'] },
    'h0': { t: 'Hipótesis nula (H₀)', b: 'La afirmación de "no efecto" o "no diferencia" que se pone a prueba. Nunca se demuestra: sólo se rechaza o no se rechaza.', see: ['logica'] },
    'h1': { t: 'Hipótesis alternativa (H₁)', b: 'Lo que el investigador sospecha: que sí hay diferencia o relación. Puede ser direccional ("mayor que") o no direccional ("distinto de").', see: ['logica'] },
    'valor-p': { t: 'Valor p', b: 'La probabilidad de obtener un resultado tan extremo como el observado, o más, <b>si H₀ fuera cierta</b>. No es la probabilidad de que H₀ sea cierta ni mide la importancia del efecto.', see: ['logica'] },
    'alfa': { t: 'Nivel de significancia (α)', b: 'El umbral que fijamos antes de mirar los datos (usualmente 0,05). Si p < α, rechazamos H₀. Es también la probabilidad de error tipo I que aceptamos.', see: ['logica'] },
    'tipo1': { t: 'Error tipo I (falso positivo)', b: 'Rechazar H₀ cuando en realidad es cierta: "ver" un efecto que no existe. Su probabilidad es α.', see: ['logica'] },
    'tipo2': { t: 'Error tipo II (falso negativo)', b: 'No rechazar H₀ cuando es falsa: no detectar un efecto que sí existe. Es frecuente con muestras pequeñas.', see: ['logica'] },
    'potencia': { t: 'Potencia estadística', b: 'La probabilidad de detectar un efecto que existe (1 − β). Aumenta con el tamaño del efecto, el tamaño de muestra y α. Se busca al menos 80% al diseñar un estudio.', see: ['logica'] },
    'efecto': { t: 'Tamaño del efecto', b: 'Qué tan grande es una diferencia o relación, independientemente del tamaño de muestra (d de Cohen, V de Cramér, r, η², OR...). Complementa al valor p, que sólo indica si el efecto es distinguible del azar.', see: ['ttest', 'chi'] },
    'gl': { t: 'Grados de libertad', b: 'Cuánta información "libre" queda para estimar la variabilidad, después de estimar otros parámetros. Determinan la forma exacta de las distribuciones t, χ² y F.', see: ['ttest', 'chi', 'anova'] },
    'prueba': { t: 'Estadístico de prueba', b: 'Un número que resume qué tan lejos están los datos de lo que predice H₀ (t, χ², F, z). Casi siempre tiene la forma (observado − esperado) / error estándar.', see: ['logica'] },
    'esperada': { t: 'Frecuencia esperada', b: 'En una tabla de contingencia, la cantidad de casos que habría en cada celda si las variables fueran independientes: total de fila × total de columna ÷ n.', see: ['chi'] },
    'correlacion': { t: 'Correlación (r de Pearson)', b: 'Mide la fuerza y dirección de la relación <b>lineal</b> entre dos variables numéricas, entre −1 y +1. r² indica la proporción de variación compartida.', see: ['correlacion'] },
    'causalidad': { t: 'Correlación y causalidad', b: 'Que dos variables se muevan juntas no implica que una cause la otra. Puede haber causalidad inversa, una tercera variable que influye en ambas, o simple coincidencia. Establecer causalidad requiere diseño (experimentos, cuasi-experimentos) o supuestos fuertes.', see: ['correlacion', 'regresion'] },
    'confusion': { t: 'Variable de confusión', b: (T) => `Una tercera variable que influye en el predictor y en el resultado a la vez, creando una relación aparente. Ej.: el nivel socioeconómico podría influir tanto en ${T.xs[0].short} como en ${T.y.short}. La regresión múltiple permite "controlarla" si se mide.`, see: ['regresion'] },
    'mco': { t: 'Mínimos cuadrados ordinarios (MCO)', b: 'El método estándar para estimar una regresión lineal: elige la recta que hace mínima la suma de los residuos al cuadrado. En inglés, OLS.', see: ['regsimple'] },
    'residuo': { t: 'Residuo', b: 'La diferencia entre el valor observado y el predicho por el modelo (y − ŷ). Representa lo que el modelo no logra explicar de cada caso. Su análisis es la base del diagnóstico.', see: ['regsimple', 'supuestos'] },
    'r2': { t: 'R² (coeficiente de determinación)', b: 'La proporción de la variación de la variable dependiente que el modelo explica (0 a 1). En ciencias sociales son comunes valores entre 0,1 y 0,4: el comportamiento humano depende de muchísimos factores.', see: ['regsimple', 'regresion'] },
    'coeficiente': { t: 'Coeficiente de regresión (β)', b: 'El cambio promedio esperado en la variable dependiente por cada unidad adicional del predictor. En regresión múltiple, manteniendo constantes los demás predictores.', see: ['regsimple', 'regresion'] },
    'dependiente': { t: 'Variable dependiente', b: 'La que queremos explicar o predecir (Y). También: variable respuesta, resultado o "outcome".', see: ['regsimple'] },
    'independiente': { t: 'Variable independiente', b: 'La que usamos para explicar (X). También: predictor, variable explicativa o covariable.', see: ['regsimple'] },
    'dummy': { t: 'Variable dicotómica (dummy)', b: 'Una variable que vale 1 o 0 para indicar pertenencia a un grupo. Su coeficiente es la diferencia promedio entre ese grupo y la categoría de referencia.', see: ['regresion', 'anova'] },
    'referencia': { t: 'Categoría de referencia', b: 'La categoría omitida al crear dummies (o en un logit multinomial). Todos los coeficientes se interpretan como comparaciones contra ella.', see: ['regresion', 'multinomial'] },
    'control': { t: 'Controlar por (ceteris paribus)', b: 'Comparar casos que tienen los mismos valores en las demás variables del modelo. El coeficiente de X en una regresión múltiple es su efecto "manteniendo todo lo demás constante".', see: ['regresion'] },
    'interaccion': { t: 'Interacción (moderación)', b: 'Cuando el efecto de una variable depende del valor de otra. Se modela incluyendo el producto de ambas (X × Z).', see: ['interacciones'] },
    'centrar': { t: 'Centrar una variable', b: 'Restarle un valor de referencia (normalmente su media). No cambia el modelo, pero hace que el intercepto y los efectos principales se interpreten en ese valor y no en 0.', see: ['interacciones'] },
    'hetero': { t: 'Heterocedasticidad', b: 'Cuando la dispersión de los residuos no es constante (por ejemplo, crece con X). No sesga los coeficientes, pero invalida los errores estándar clásicos. Solución habitual: errores estándar robustos.', see: ['supuestos'] },
    'multicol': { t: 'Multicolinealidad', b: 'Correlación alta entre predictores. Hace inestables los coeficientes de esas variables e infla sus errores estándar. Se mide con el VIF.', see: ['supuestos'] },
    'influyente': { t: 'Caso influyente', b: 'Una observación que, por sí sola, cambia notablemente los resultados. Combina un valor extremo en X (leverage) con un residuo grande. Se detecta con la distancia de Cook.', see: ['supuestos'] },
    'robustos': { t: 'Errores estándar robustos', b: 'Errores estándar que no suponen varianza constante de los errores (estimador "sándwich", HC1). Son la opción por defecto en buena parte de la investigación social aplicada.', see: ['supuestos'] },
    'odds': { t: 'Odds (chance)', b: 'La razón entre la probabilidad de que algo ocurra y la de que no ocurra: p / (1 − p). Un 75% de probabilidad equivale a odds de 3 (3 a 1).', see: ['logit'] },
    'or': { t: 'Razón de odds (odds ratio, OR)', b: 'Cuántas veces se multiplican los odds por un aumento de una unidad en X (o al pasar de un grupo a otro). OR = 1: sin efecto; > 1: aumenta; < 1: disminuye. No es una razón de probabilidades.', see: ['logit'] },
    'logodds': { t: 'Log-odds (logit)', b: 'El logaritmo de los odds. Va de −∞ a +∞, lo que permite modelarlo con una ecuación lineal. Los coeficientes de una regresión logística están en esta escala.', see: ['logit'] },
    'marginal': { t: 'Efecto marginal', b: 'El cambio en la probabilidad (en puntos porcentuales) asociado a un cambio en X. En modelos logit depende del punto en que se evalúe; el AME es su promedio sobre la muestra.', see: ['efectosmarg'] },
    'pp': { t: 'Puntos porcentuales', b: 'La diferencia aritmética entre dos porcentajes. Pasar de 40% a 50% es +10 puntos porcentuales, pero un aumento de 25% (relativo).', see: ['efectosmarg'] },
    'mv': { t: 'Máxima verosimilitud', b: 'Método de estimación que elige los parámetros que hacen más probables los datos observados. Se usa en logit, modelos multinivel y muchos otros.', see: ['logit', 'logitmulti'] },
    'nominal': { t: 'Variable nominal', b: 'Categórica sin orden natural (religión, partido, medio de transporte). Las categorías sólo se distinguen, no se ordenan.', see: ['multinomial'] },
    'ordinal': { t: 'Variable ordinal', b: 'Categórica con orden (bajo < medio < alto; escalas de acuerdo), pero sin distancias iguales garantizadas entre categorías.', see: ['multinomial'] },
    'latente': { t: 'Variable latente', b: 'Una variable no observada que imaginamos detrás de lo que medimos. En el logit ordinal, una "propensión" continua que se corta en umbrales para producir las categorías.', see: ['multinomial'] },
    'anidados': { t: 'Datos anidados (jerárquicos)', b: (T) => `Datos donde las unidades están agrupadas en unidades mayores: ${T.pop.units} dentro de ${T.cluster.p}, ${T.cluster.p} dentro de regiones... Los casos de un mismo grupo tienden a parecerse, lo que viola el supuesto de independencia.`, see: ['multinivel'] },
    'icc': { t: 'Correlación intraclase (ICC)', b: 'La proporción de la varianza total que se debe a diferencias entre grupos. También es la correlación esperada entre dos casos del mismo grupo.', see: ['multinivel', 'logitmulti'] },
    'aleatorio-ef': { t: 'Efecto aleatorio', b: 'Un parámetro que se permite variar entre grupos y que se modela como extraído de una distribución (normalmente normal), con una varianza que se estima. Ej.: el intercepto de cada grupo.', see: ['multinivel', 'pendientes'] },
    'fijo-ef': { t: 'Efecto fijo', b: 'En un modelo multinivel, un coeficiente que se estima como un único valor para toda la población (el promedio entre grupos).', see: ['multinivel'] },
    'shrinkage': { t: 'Encogimiento (shrinkage)', b: 'En los modelos multinivel, la estimación de cada grupo se "acerca" a la media general, más cuanto menos información tiene ese grupo. Evita conclusiones exageradas a partir de grupos pequeños.', see: ['multinivel'] },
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
        h('div', { class: 'gl-head' }, h('span', { class: 'gl-tag' }, 'Glosario'), h('strong', null, entry.t),
          h('button', { type: 'button', class: 'gl-close', 'aria-label': 'Cerrar', onclick: () => { box.remove(); btn.classList.remove('open'); } }, '✕')),
        h('div', { class: 'gl-text', html: glossaryBody(key, T) }),
        entry.see && entry.see.length ? h('div', { class: 'gl-see' }, h('span', null, 'Se trabaja en: '), entry.see.map((id) => App.nodeChip(id))) : null);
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
    const card = h('section', { class: 'card intro-card', 'data-title': 'Antes de empezar' },
      h('div', { class: 'intro-kicker', html: Icons.svg('book', 16) + ' Antes de empezar' }),
      h('p', { class: 'intro-idea', html: C.idea }),
      h('div', { class: 'intro-grid' },
        h('div', { class: 'intro-box' }, h('span', { class: 'ib-label' }, '¿Para qué sirve?'), h('div', { html: C.para })),
        h('div', { class: 'intro-box' }, h('span', { class: 'ib-label' }, '¿Cuándo se usa?'), h('div', { html: C.cuando })),
        h('div', { class: 'intro-box' }, h('span', { class: 'ib-label' }, '¿Qué necesito?'), h('div', { html: C.datos }))),
      h('p', { class: 'intro-hint' }, 'Los términos ', h('span', { class: 'gl demo' }, 'resaltados así'), ' se pueden pinchar para desplegar su explicación. Abre los cuadros de abajo para profundizar.'),
      h('div', { class: 'intro-text' }, h('h4', null, 'La intuición'), C.intuicion.map((p) => h('p', { html: p }))),
      h('div', { class: 'intro-accs' },
        C.pasos ? acc('Paso a paso', 'steps', list(C.pasos, true)) : null,
        C.ejemplo ? acc(`Un ejemplo en tu área: ${T.name}`, Icons.theme(T.id), h('div', { html: C.ejemplo })) : null,
        C.errores ? acc('Errores frecuentes', 'alert', list(C.errores)) : null,
        C.reporte ? acc('Cómo se reporta en un artículo (ejemplo de redacción)', 'pen', h('div', { html: C.reporte })) : null,
        C.mas ? acc('Para saber más', 'compass', h('div', { html: C.mas })) : null,
        refsAcc(id, acc),
        checklistAcc(id, acc)));
    return card;
  }

  // ---------- Fundamentos bibliográficos y checklist de calidad ----------
  const accessBadge = (a) => h('span', { class: 'ref-access ' + (/gratuito|abierto/.test(a) ? 'free' : 'paid') }, a);
  function refItem(key, why) {
    const r = Refs.REFS[key];
    return h('li', { class: 'ref-item' },
      h('div', { class: 'ref-cite' }, h('span', { html: Refs.cite(r) }), ' ', accessBadge(r.access)),
      why ? h('div', { class: 'ref-why' }, h('b', null, 'Qué leer: '), why) : null,
      h('a', { class: 'ref-link', href: r.url, target: '_blank', rel: 'noopener' }, 'Ir al sitio oficial ↗'));
  }
  function refsAcc(id, acc) {
    const list = (window.Refs && Refs.BY_MODULE[id]) || [];
    if (!list.length) return null;
    return acc('Fundamentos y lecturas', 'library', h('div', null,
      h('p', { class: 'ref-intro' }, 'Este módulo se apoya en estas obras de referencia. Si quieres profundizar, empieza por aquí:'),
      h('ol', { class: 'ref-list' }, list.map(([k, why]) => refItem(k, why))),
      h('p', { class: 'ref-more' }, 'Ver todas las referencias en la ', h('a', { href: '#bibliografia' }, 'Bibliografía'), '.')));
  }
  function checklistAcc(id, acc) {
    const items = (window.Refs && Refs.CHECKLISTS[id]) || [];
    if (!items.length) return null;
    const J = Refs.REFS.jars, A = Refs.REFS.asa2016;
    return acc('Checklist de calidad para tu propio análisis', 'checklist', h('div', null,
      h('p', { class: 'ref-intro' }, 'Antes de reportar un análisis de este tipo, revisa que tu informe cumpla con lo siguiente. Puedes ir marcando cada punto:'),
      h('ul', { class: 'qc-list' }, items.map((t, i) => h('li', null, h('label', null, h('input', { type: 'checkbox' }), h('span', { html: t }))))),
      h('p', { class: 'qc-source' }, 'Basado en ', h('a', { href: J.url, target: '_blank', rel: 'noopener' }, 'APA JARS–Quant (2018)'), ' y en la ', h('a', { href: A.url, target: '_blank', rel: 'noopener' }, 'declaración de la ASA sobre valores p (2016)'), '.')));
  }

  // ---------- Índice del módulo ----------
  function moduleToc(body) {
    const cards = [...body.querySelectorAll(':scope > .card:not(.intro-card)')];
    if (cards.length < 3) return null;
    const items = cards.map((c, i) => {
      const t = c.querySelector('h3');
      if (!t) return null;
      if (!c.id) c.id = 'sec-' + i;
      const d = c.dataset.depth;
      const badge = d ? h('span', { class: 'toc-badge d' + d }, App.DEPTH[d].icon) : h('span', { class: 'toc-badge ex' }, '✎');
      return h('li', { class: d ? 'depth-' + d : 'ex' }, h('a', { href: '#', onclick: (e) => { e.preventDefault(); c.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, badge, t.textContent));
    }).filter(Boolean);
    return h('nav', { class: 'mod-toc' }, h('span', { class: 'toc-title' }, 'En este módulo'), h('ol', null, items));
  }

  function decorate(body, node, T) {
    if (!node || node.status !== 'ready') return;
    const intro = introCard(node.id, T);
    const toc = moduleToc(body);
    if (toc) body.insertBefore(toc, body.firstChild);
    if (intro) body.insertBefore(intro, body.firstChild);
  }

  // ---------- Página de glosario ----------
  App.register({
    id: 'glosario', group: 'tools', icon: 'book', blurb: 'Los conceptos del sitio, con ejemplos', title: 'Glosario', kicker: 'Herramienta',
    subtitle: 'Todos los conceptos del sitio en un solo lugar. Escribe para buscar y pincha cualquier término para desplegar su explicación.',
    render(el, T) {
      const keys = Object.keys(GLOSSARY).sort((a, b) => GLOSSARY[a].t.localeCompare(GLOSSARY[b].t, 'es'));
      const listBox = h('div', { class: 'gl-list' });
      const input = h('input', { type: 'search', class: 'gl-search', placeholder: 'Buscar un concepto… (ej.: valor p, odds, residuo)' });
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
            e.see ? h('div', { class: 'gl-see' }, h('span', null, 'Se trabaja en: '), e.see.map((id) => App.nodeChip(id))) : null));
        });
        if (!listBox.children.length) listBox.appendChild(h('p', { class: 'muted' }, 'No se encontraron conceptos.'));
      };
      input.addEventListener('input', draw);
      el.appendChild(h('section', { class: 'card' }, input, h('p', { class: 'muted' }, `${keys.length} conceptos. Los ejemplos se adaptan a tu tema (${T.name}).`), listBox));
      draw();
    },
  });

  // ---------- Página de bibliografía ----------
  App.register({
    id: 'bibliografia', group: 'tools', icon: 'library', blurb: 'Obras de referencia y estándares', title: 'Bibliografía', kicker: 'Herramienta',
    subtitle: 'Las obras de referencia en que se basa el sitio: manuales, handbooks y estándares de calidad para el análisis cuantitativo en ciencias sociales.',
    render(el) {
      const usedIn = (key) => Object.entries(Refs.BY_MODULE).filter(([, l]) => l.some(([k]) => k === key)).map(([id]) => id);
      el.appendChild(App.callout('note', 'Los links llevan a la página oficial de la editorial o de los autores (o al DOI, en el caso de artículos). Las indicaciones de lectura de cada módulo están en su sección <b>Antes de empezar → Fundamentos y lecturas</b>.'));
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
                h('a', { class: 'ref-link', href: r.url, target: '_blank', rel: 'noopener' }, 'Ir al sitio oficial ↗'),
                mods.length ? h('span', { class: 'gl-see' }, h('span', null, 'Se usa en: '), mods.map((id) => App.nodeChip(id))) : null));
          }))));
      });
    },
  });

  initGlossaryClicks();
  window.Learn = { G, GLOSSARY, decorate, glossaryBody };
})();
