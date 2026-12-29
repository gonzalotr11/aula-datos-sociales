# aula_datos_sociales

Un aula abierta para aprender estadística desde las preguntas de las ciencias sociales. Sitio interactivo, sin dependencias ni compilación (HTML/CSS/JS puro).

## Cómo abrirlo

- Doble clic en `index.html`, **o**
- `node serve.js` y abrir http://localhost:5173

## Estructura

```
index.html            Página única (navegación por #hash)
css/styles.css        Estilos
js/icons.js           Íconos de línea en SVG (reemplazan los emojis)
js/stats.js           Motor estadístico: RNG con semilla, normal/t/χ²/F, prueba t, χ², MCO, logit (IRLS)
js/themes.js          10 temas con las mismas "ranuras" (y, group, cat1, cat2, xs, logit, cluster) + generador de datos
js/curriculum.js      Niveles, prerrequisitos y basalidad de cada módulo
js/app.js             Núcleo: tooltips explicativos, fórmulas, gráficos SVG, ejercicios, navegación
js/modules/guia.js    Herramienta "¿Qué prueba uso?": árbol de preguntas y tabla de técnicas
js/content.js         Introducciones conceptuales ("Antes de empezar") de cada módulo
js/learn.js           Glosario, términos clicables, índice del módulo, lecturas y checklist de calidad
js/buscador.js        Buscador (Ctrl + K): arma el índice en el navegador a partir del contenido real de los módulos
js/references.js      Bibliografía de referencia, lecturas por módulo y checklists (APA JARS–Quant, ASA)
js/modules/autor.js   Página "Sobre el autor"
js/modules/*.js       Un archivo por módulo (App.register({...}))
```

## Currículo y profundidad

- `js/curriculum.js` define los **6 niveles** (Fundamentos → Inferencia → Regresión → Categóricos →
  Multinivel → Medición, optativo), cada módulo con sus **prerrequisitos** y estado (`ready` / `soon`).
- La **basalidad** (1–5) se calcula sola: cuántos módulos dependen, directa o indirectamente, de cada uno.
- Dentro de cada módulo, los bloques se marcan con `App.dcard(1|2|3, título, ...)`:
  ● Esencial · ◆ Profundiza · ▲ Detalle técnico. El lector puede elegir "Sólo lo esencial".
- Para activar un módulo planificado: crear su archivo en `js/modules/`, registrarlo con el mismo `id`
  y cambiar su `status` a `'ready'`.

## Ideas clave del diseño

- **Tooltips en todo**: `App.tip(el, {tag, title, body})` o el atributo `tip` en `h()`/`s()`.
  Funciona igual en HTML y en SVG.
- **Temas = plantillas**: cada tema rellena las mismas ranuras; los módulos y ejercicios sólo
  leen ranuras, así la estructura no cambia. Para agregar un tema, copiar uno en `themes.js`.
- **Datos simulados** con semilla: reproducibles por tema, con relaciones plausibles.
- **Nuevo módulo**: crear `js/modules/x.js` con `App.register({ id, num, group, title, render })`
  y agregarlo a `index.html`.
- **Estructura común de los módulos** (todos los módulos): `hook` (para qué sirve), intro, tarjetas
  esenciales, paso a paso, fichas "Para saber más" y práctica. Las piezas están en `js/componentes.js`
  y las fichas extensas en `js/fichas/`. Ver `js/modules/distribuciones.js` como modelo.
- **Buscador**: no hay índice que mantener; recorre los módulos, fichas, términos y lecturas. Las fichas y
  términos tienen dirección propia: `#modulo/f3`, `#modulo/s2` (sección), `#glosario/icc`. El número de la ficha
  es su posición: conviene agregar las nuevas al final. Los sinónimos están en `ALIAS`.
- **Rutas de estudio** (portada): `ROUTES` en `js/curriculum.js`. La ruta elegida se recuerda en el navegador y
  define qué abre el botón "Continuar".
- **Formulario** (`js/modules/formulario.js`): cada fórmula es una fila de datos con una notación mínima
  (`\f{a}{b}`, `\r{a}`, `x_i`, `x^2`); de ahí salen la página, la versión impresa y las entradas del buscador.
- **Cuestionarios del nivel 6** (`js/escalas.js`): ocho afirmaciones por área (dos dimensiones de cuatro, con una
  redactada al revés), los datos simulados y los cálculos de alfa, omega y análisis factorial.
- **Conteos del módulo 4.4** (`js/conteos.js`): una variable de conteo por área, sus datos simulados y los modelos de
  Poisson y binomial negativa.
- **Dos idiomas**: cada texto visible se escribe como `tx('texto en español', 'English text')`.
  Los temas tienen además una capa en inglés (`EN` en `themes.js`) con nombres, unidades y
  códigos de variable. Al agregar texto nuevo, escribir siempre ambas versiones.

---

## English

**aula_datos_sociales** is an open classroom for learning statistics through the questions of the
social sciences: an interactive, dependency-free static site (plain HTML/CSS/JS) with 29 modules
in 6 levels, from types of variables to multilevel logit and factor analysis, plus a site search, a printable formula sheet, a glossary, a "which test should I use?" guide, a hypothesis generator and an
R/Stata output reader. Every number, chart and term has a hover explanation, and the examples can
be switched between 10 subject areas (education, work, health, politics, migration, and more).

- Open `index.html` directly, or run `node serve.js` and go to http://localhost:5173
- Switch language with the **ES / EN** button in the header, or add `?lang=en` to the URL.
- The data in the examples are simulated (seeded, reproducible).
