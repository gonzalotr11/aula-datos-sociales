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
js/content.js         Introducciones conceptuales ("Antes de empezar") de cada módulo
js/learn.js           Glosario, términos clicables, índice del módulo, lecturas y checklist de calidad
js/references.js      Bibliografía de referencia, lecturas por módulo y checklists (APA JARS–Quant, ASA)
js/modules/*.js       Un archivo por módulo (App.register({...}))
```

## Currículo y profundidad

- `js/curriculum.js` define los **5 niveles** (Fundamentos → Inferencia → Regresión → Categóricos →
  Multinivel), cada módulo con sus **prerrequisitos** y estado (`ready` / `soon`).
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
