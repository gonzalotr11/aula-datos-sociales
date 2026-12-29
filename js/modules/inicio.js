(function () {
  'use strict';
  const { h, register } = App;
  const ico = (n, s) => App.ico(n, s);

  // Pregunta de investigación de cada módulo (según el área elegida) y duración estimada
  const QUESTION = {
    datos: (T) => tx(`¿Qué tipo de información tenemos sobre ${T.pop.units} y qué podemos hacer con ella?`, `What kind of information do we have about ${T.pop.units} and what can we do with it?`),
    intervalos: (T) => tx(`¿Entre qué valores estaría la media real de ${T.y.short}?`, `Between which values would the true mean of ${T.y.short} lie?`),
    distribuciones: (T) => tx(`¿Cómo se reparte ${T.y.name} entre ${T.pop.units}?`, `How is ${T.y.name} distributed among ${T.pop.units}?`),
    normal: (T) => tx(`¿Qué tan alto o bajo es un valor de ${T.y.short} comparado con el resto?`, `How high or low is a value of ${T.y.short} compared with everyone else?`),
    muestreo: (T) => tx(`¿Qué tan bien describe una muestra de ${T.pop.units} a toda la población?`, `How well does a sample of ${T.pop.units} describe the whole population?`),
    proporciones: (T) => tx(`¿Qué proporción de ${T.pop.units} cumple con "${T.cat2.event}"?`, `What proportion of ${T.pop.units} meet the condition "${T.cat2.event}"?`),
    logica: () => tx('¿Cuándo una diferencia observada deja de ser atribuible al azar?', 'When does an observed difference stop being attributable to chance?'),
    ttest: (T) => tx(`¿Difiere ${T.y.short} entre ${T.group.a} y ${T.group.b}?`, `Does ${T.y.short} differ between ${T.group.a} and ${T.group.b}?`),
    chi: (T) => tx(`¿Se relaciona ${T.cat1.name}${tx(' con ', ' with ')}${T.cat2.name}?`, `Is ${T.cat1.name} related to ${T.cat2.name}?`),
    correlacion: (T) => tx(`¿Varían en conjunto ${T.xs[0].short} y ${T.y.short}?`, `Do ${T.xs[0].short} and ${T.y.short} vary together?`),
    anova: (T) => tx(`¿Difiere ${T.y.short} según ${T.cat1.name}?`, `Does ${T.y.short} differ by ${T.cat1.name}?`),
    noparam: (T) => tx(`¿Cómo comparar ${T.group.a} y ${T.group.b} con pocos casos o una escala de 1 a 5?`, `How can ${T.group.a} and ${T.group.b} be compared with few cases or a scale from 1 to 5?`),
    efecto: () => tx('Con 50.000 casos, casi todo sale significativo. ¿Qué diferencias importan?', 'With 50,000 cases, almost everything is significant. Which differences matter?'),
    regsimple: (T) => tx(`¿Cuánto cambia ${T.y.short} por cada unidad de ${T.xs[0].short}?`, `How much does ${T.y.short} change for each unit of ${T.xs[0].short}?`),
    regresion: (T) => tx(`¿Qué explica ${T.y.short} cuando se controla por otras variables?`, `What explains ${T.y.short} when controlling for other variables?`),
    formas: () => tx('¿El ingreso aumenta con la edad para siempre, o llega a un máximo?', 'Does income increase with age forever, or does it reach a maximum?'),
    supuestos: () => tx('¿Se cumplen las condiciones para confiar en una regresión?', 'Are the conditions met to trust a regression?'),
    causalidad: () => tx('Donde hay más policías hay más delitos. ¿Los policías causan delitos?', 'Where there are more police officers there is more crime. Do the police cause crime?'),
    modelos: () => tx('Tengo 15 variables posibles. ¿Cuáles incluyo?', 'I have 15 possible variables. Which do I include?'),
    interacciones: (T) => tx(`¿Es igual el efecto de ${T.xs[0].short} en ${T.group.a} y en ${T.group.b}?`, `Is the effect of ${T.xs[0].short} the same for ${T.group.a} and ${T.group.b}?`),
    logit: (T) => tx(`¿Qué factores se asocian con la probabilidad de ${T.cat2.event}?`, `Which factors are associated with the probability of ${T.cat2.event}?`),
    efectosmarg: (T) => tx(`¿En cuántos puntos porcentuales cambia la probabilidad de ${T.cat2.event}?`, `By how many percentage points does the probability of ${T.cat2.event} change?`),
    multinomial: (T) => tx(`¿Qué explica ${T.nominal.name}?`, `What explains ${T.nominal.name}?`),
    conteo: (T) => { const D = Conteos.data(T); return tx(`¿De qué depende el número de ${D.y}?`, `What does the number of ${D.y} depend on?`); },
    multinivel: (T) => tx(`¿Qué parte de las diferencias en ${T.y.short} se debe a ${T.cluster.f ? 'la' : 'el'} ${T.cluster.n}?`, `How much of the differences in ${T.y.short} is due to the ${T.cluster.n}?`),
    pendientes: (T) => tx(`¿Tiene ${T.xs[0].short} el mismo efecto en cada ${T.cluster.n}?`, `Does ${T.xs[0].short} have the same effect in every ${T.cluster.n}?`),
    indices: (T) => { const d = Escalas.data(T).dims[0].toLowerCase(); return tx(`¿Cómo resumir varias preguntas sobre ${d} en un solo número confiable?`, `How can several questions on ${d} be summarized in a single reliable number?`); },
    factorial: (T) => { const d = Escalas.data(T).dims.map((x) => x.toLowerCase()); return tx(`¿Las preguntas sobre ${d[0]} y ${d[1]} miden una sola cosa o dos?`, `Do the questions on ${d[0]} and ${d[1]} measure one thing or two?`); },
    logitmulti: (T) => tx(`¿Cambia la probabilidad de ${T.cat2.event} de ${T.cluster.f ? 'una' : 'un'} ${T.cluster.n} a otr${T.cluster.f ? 'a' : 'o'}?`, `Does the probability of ${T.cat2.event} change from one ${T.cluster.n} to another?`),
  };
  const MINUTES = { datos: 25, intervalos: 25, distribuciones: 25, normal: 20, muestreo: 25, proporciones: 25, logica: 30, ttest: 25, chi: 25, correlacion: 25, anova: 30, noparam: 30, efecto: 30, regsimple: 30, regresion: 35, formas: 30, supuestos: 30, interacciones: 30, modelos: 35, causalidad: 35, logit: 25, efectosmarg: 20, multinomial: 25, conteo: 30, multinivel: 25, pendientes: 25, logitmulti: 25, indices: 30, factorial: 35 };
  const question = (id, T) => (QUESTION[id] ? QUESTION[id](T) : Curriculum.byId(id).summary);

  // ---------- Selector de área (carrusel) ----------
  function areaPicker(T) {
    const list = Themes.list, idx = list.findIndex((t) => t.id === T.id);
    const track = h('div', { class: 'area-track', role: 'list' }, list.map((t) =>
      h('button', { type: 'button', role: 'listitem', class: 'area-card' + (t.id === T.id ? ' on' : ''), 'aria-pressed': t.id === T.id ? 'true' : 'false', onclick: () => { if (t.id !== T.id) App.setTheme(t.id); } },
        ico(Icons.theme(t.id), 30),
        h('span', null, h('strong', null, t.name), h('small', null, t.id === T.id ? tx('Área elegida', 'Selected area') : t.tagline)))));
    const step = (dir) => { const c = track.querySelector('.area-card'); track.scrollBy({ left: dir * (c ? c.offsetWidth + 12 : 200), behavior: 'smooth' }); };
    requestAnimationFrame(() => { const on = track.querySelector('.area-card.on'); if (on) track.scrollLeft = on.offsetLeft - track.offsetLeft; });
    return h('div', { class: 'area-picker' },
      h('strong', { class: 'ap-title' }, tx('Elige el área de tus ejemplos', 'Choose the area for your examples')),
      track,
      h('div', { class: 'ap-foot' },
        h('span', null, tx(`${idx + 1} de ${list.length} áreas · los conceptos son los mismos, cambian los datos`, `${idx + 1} of ${list.length} areas · the concepts stay the same, the data change`)),
        h('span', { class: 'ap-arrows' },
          h('button', { type: 'button', class: 'round-btn', 'aria-label': tx('Áreas anteriores', 'Previous areas'), onclick: () => step(-1) }, ico('chevLeft', 18)),
          h('button', { type: 'button', class: 'round-btn dark', 'aria-label': tx('Más áreas', 'More areas'), onclick: () => step(1) }, ico('chevRight', 18)))));
  }

  // ---------- Programa de estudio ----------
  function preview(n, T, seen, nextId) {
    const done = seen.includes(n.id), isNext = n.id === nextId;
    const req = n.req.map((r) => Curriculum.byId(r));
    return h('div', { class: 'pv-card' },
      h('span', { class: 'pv-kicker' }, `${isNext ? tx('Siguiente módulo', 'Next module') : done ? tx('Módulo revisado', 'Module reviewed') : tx('Módulo', 'Module')} · ${n.code} · ${MINUTES[n.id] || 20} ${tx('min aprox.', 'min approx.')}`),
      h('strong', { class: 'pv-title' }, n.title),
      h('p', { class: 'pv-q' }, h('span', null, tx('Pregunta de investigación: ', 'Research question: ')), question(n.id, T)),
      h('p', { class: 'pv-req' }, req.length ? tx('Requiere: ', 'Requires: ') + req.map((r) => `${r.code} ${r.title}`).join(' · ') : tx('Sin requisitos previos', 'No prerequisites')),
      h('a', { class: 'pv-btn', href: '#' + n.id }, done ? tx('Volver a abrir', 'Open again') : tx('Abrir módulo', 'Open module'), ico('arrowRight', 16)));
  }

  function modulePath(mods, T, seen, nextId, host) {
    const k = mods.length, H = 190;
    const pts = mods.map((n, i) => ({ x: k > 1 ? 8 + 84 * i / (k - 1) : 50, y: i % 2 ? 104 : 28 }));
    const curve = (arr) => arr.map((p, i) => {
      if (!i) return `M${p.x * 10},${p.y + 28}`;
      const a = arr[i - 1], dx = (p.x - a.x) * 10 / 2;
      return `C${a.x * 10 + dx},${a.y + 28} ${p.x * 10 - dx},${p.y + 28} ${p.x * 10},${p.y + 28}`;
    }).join(' ');
    // el tramo coloreado llega hasta el último módulo revisado sin saltos
    let lastDone = -1; while (lastDone + 1 < k && seen.includes(mods[lastDone + 1].id)) lastDone++;
    let sel = mods.find((n) => n.id === nextId) || mods.find((n) => !seen.includes(n.id)) || mods[0];
    const pv = h('div', { class: 'pv-slot' });
    const nodes = mods.map((n, i) => {
      const st = n.id === nextId ? 'current' : seen.includes(n.id) ? 'done' : 'pending';
      const b = h('button', { type: 'button', class: `pn lv${n.level} ${st}`, style: { left: pts[i].x + '%', top: pts[i].y + 'px' }, 'aria-label': `${n.code} ${n.title}`,
        onclick: () => { sel = n; drawPv(); } },
        h('span', { class: 'pn-dot' }, st === 'done' ? ico('check', 22) : n.code),
        h('span', { class: 'pn-label' }, h('b', null, n.code), ' ', n.title));
      b._node = n;
      return b;
    });
    const drawPv = () => { pv.innerHTML = ''; pv.appendChild(preview(sel, T, seen, nextId)); nodes.forEach((b) => b.classList.toggle('sel', b._node === sel)); };
    drawPv();
    const svg = `<svg class="pn-svg" aria-hidden="true" viewBox="0 0 1000 ${H}" preserveAspectRatio="none"><path d="${curve(pts)}" class="pn-base" vector-effect="non-scaling-stroke"/>${lastDone > 0 ? `<path d="${curve(pts.slice(0, lastDone + 1))}" class="pn-done" vector-effect="non-scaling-stroke"/>` : ''}</svg>`;
    host.append(h('div', { class: 'lv-path' }, h('div', { class: 'pn-area', style: { height: H + 'px' } }, h('div', { html: svg, class: 'pn-svgwrap' }), nodes)), pv);
  }

  // ---------- Rutas de estudio ----------
  // Las notas de cada ruta mezclan texto con ids: 'ttest' o '#guia' se vuelven enlaces.
  const linked = (parts) => parts.map((p) => {
    const n = Curriculum.byId(p);
    if (n) return h('a', { href: '#' + p }, `${n.code} ${n.title}`);
    const tool = { '#guia': tx('¿Qué prueba uso?', 'Which test should I use?'), '#formulario': tx('formulario', 'formula sheet') }[p];
    return tool ? h('a', { href: p }, tool) : p;
  });

  function routeView(R, T, host) {
    const seen = App.visited(), mods = R.mods.map((id) => Curriculum.byId(id));
    const done = mods.filter((n) => seen.includes(n.id)).length, all = done === mods.length;
    const next = mods.find((n) => !seen.includes(n.id));
    const hours = Math.round(mods.reduce((a, n) => a + (MINUTES[n.id] || 20), 0) / 60);
    const body = h('div', { class: 'lv-body' });
    host.appendChild(h('div', { class: 'lv-block lv2 route-block' },
      h('div', { class: 'lv-head' },
        h('span', { class: 'lv-status' }, all ? tx(`Completada · ${mods.length} módulos`, `Completed · ${mods.length} modules`)
          : tx(`${done} de ${mods.length} módulos revisados · ${hours} horas aprox. en total`, `${done} of ${mods.length} modules reviewed · about ${hours} hours in total`))),
      h('p', { class: 'route-note' }, linked(all ? R.after : R.note)),
      body));
    modulePath(mods, T, seen, next ? next.id : null, body);
  }

  function program(T) {
    const wrap = h('section', { class: 'program' }), sub = h('p', { class: 'pg-sub', 'aria-live': 'polite' }), host = h('div');
    const options = [{ id: '', title: tx('Programa completo', 'Full program') }].concat(Curriculum.ROUTES);
    const tabs = h('div', { class: 'route-tabs', role: 'group', 'aria-label': tx('Elegir una ruta de estudio', 'Choose a study route') }, options.map((o) =>
      h('button', { type: 'button', 'data-route': o.id, onclick: () => { App.setRoute(o.id); draw(); } }, o.title)));
    function draw() {
      const R = App.studyRoute();
      tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.route === (R ? R.id : '') ? 'true' : 'false'));
      sub.textContent = R ? R.desc : tx('Los módulos están ordenados de lo más basal a lo más avanzado. Selecciona uno para ver de qué trata; los niveles que aún no comienzas aparecen resumidos.', 'Modules are ordered from the most foundational to the most advanced. Select one to see what it covers; levels you have not started yet appear in summary form.');
      host.innerHTML = '';
      if (R) routeView(R, T, host); else levels(T, host);
    }
    wrap.append(
      h('div', { class: 'pg-head' },
        h('h2', null, tx('Programa de estudio', 'Study program')),
        h('div', { class: 'pg-legend' },
          h('span', null, h('i', { class: 'lg-done' }), tx('Revisado', 'Reviewed')),
          h('span', null, h('i', { class: 'lg-cur' }), tx('Siguiente módulo', 'Next module')),
          h('span', null, h('i', { class: 'lg-pend' }), tx('Pendiente', 'Pending')))),
      tabs, sub, host);
    draw();
    return wrap;
  }

  function levels(T, wrap) {
    const seen = App.visited(), nextId = App.continueNode().id;
    Curriculum.LEVELS.forEach((L) => {
      const st = App.levelStatus(L);
      const mods = Curriculum.NODES.filter((n) => n.level === L.n && n.status === 'ready');
      const body = h('div', { class: 'lv-body' });
      let open = st.status !== 'pending';
      const toggle = h('button', { type: 'button', class: 'lv-toggle' });
      const block = h('div', { class: `lv-block lv${L.n} ${st.status}` },
        h('div', { class: 'lv-head' },
          h('span', { class: 'lv-pill' }, tx(`Nivel ${L.n} · ${L.name}`, `Level ${L.n} · ${L.name}`)),
          h('span', { class: 'lv-status' }, st.status === 'progress' ? tx(`En curso · ${st.done} de ${st.total}`, `In progress · ${st.done} of ${st.total}`) : tx(`${st.label} · ${st.total} módulos`, `${st.label} · ${st.total} modules`)),
          toggle),
        body);
      const draw = () => {
        body.innerHTML = '';
        toggle.textContent = open ? tx('Ocultar', 'Hide') : tx('Ver módulos', 'Show modules');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) modulePath(mods, T, seen, nextId, body);
        else body.appendChild(h('p', { class: 'lv-summary' }, mods.map((n) => n.title).join(' · ')));
      };
      toggle.addEventListener('click', () => { open = !open; draw(); });
      draw();
      wrap.appendChild(block);
    });
  }

  register({
    id: 'inicio', group: 'home', icon: 'home', title: tx('Inicio', 'Home'),
    render(el, T) {
      const ready = Curriculum.ordered().length, nGloss = window.Learn ? Object.keys(Learn.GLOSSARY).length : 0;
      el.closest('main').querySelector('.mod-head')?.remove();
      el.appendChild(h('section', { class: 'hero' },
        h('div', { class: 'hero-text' },
          h('h1', { class: 'wordmark big', 'aria-label': 'aula_datos_sociales' }, 'aula', h('i', null, '_'), 'datos', h('i', null, '_'), 'sociales'),
          h('p', { class: 'hero-lead' }, tx('Un aula abierta para aprender estadística desde las preguntas de las ciencias sociales.', 'An open classroom for learning statistics through the questions of the social sciences.')),
          h('p', { class: 'hero-sub' }, tx('Cada técnica parte de una pregunta de investigación, se explica en lenguaje simple y se explora con gráficos que puedes manipular. No necesitas conocimientos previos.', 'Each technique starts from a research question, is explained in plain language and explored with charts you can manipulate. No prior knowledge needed.')),
          h('div', { class: 'hero-stats' },
            h('div', { class: 'hs lv1' }, h('strong', null, String(ready)), h('span', null, tx('módulos en 6 niveles', 'modules in 6 levels'))),
            h('div', { class: 'hs lv2' }, h('strong', null, String(Themes.list.length)), h('span', null, tx('áreas para los ejemplos', 'areas for the examples'))),
            h('div', { class: 'hs acc' }, h('strong', null, String(nGloss)), h('span', null, tx('conceptos en el glosario', 'concepts in the glossary'))))),
        areaPicker(T)));

      el.appendChild(program(T));

      el.appendChild(h('section', { class: 'home-tools' },
        h('h2', null, tx('Herramientas', 'Tools')),
        h('div', { class: 'tool-grid' }, [['guia', 'route'], ['hipotesis', 'bulb'], ['outputs', 'search'], ['formulario', 'formula'], ['glosario', 'book'], ['bibliografia', 'library']].map(([id, icon]) => {
          const m = { guia: [tx('¿Qué prueba uso?', 'Which test should I use?'), tx('Responde unas preguntas sobre tus datos y llega a la técnica adecuada.', 'Answer a few questions about your data and arrive at the right technique.')], hipotesis: [tx('Generador de hipótesis', 'Hypothesis generator'), tx('Formula H₀ y H₁ a partir de las variables de tu área y revísalas con datos.', 'Write H₀ and H₁ from the variables in your area and check them with data.')], outputs: [tx('Lector de outputs', 'Output reader'), tx('Aprende a leer salidas de R y Stata pasando el mouse sobre cada número.', 'Learn to read R and Stata output by hovering over each number.')], formulario: [tx('Formulario', 'Formula sheet'), tx('Todas las fórmulas, con el significado de cada símbolo y una versión para imprimir.', 'All the formulas, with the meaning of each symbol and a printable version.')], glosario: [tx('Glosario', 'Glossary'), tx('Los conceptos del sitio, con definiciones y ejemplos en tu área.', 'The concepts of the site, with definitions and examples in your area.')], bibliografia: [tx('Bibliografía', 'Bibliography'), tx('Manuales, handbooks y estándares de calidad en que se basa el sitio.', 'Handbooks, textbooks and quality standards the site is based on.')] }[id];
          return h('a', { class: 'tool-tile', href: '#' + id }, ico(icon, 26), h('strong', null, m[0]), h('small', null, m[1]));
        }))));

      el.appendChild(h('section', { class: 'home-layers' },
        h('h2', null, tx('Cómo se organiza cada módulo', 'How each module is organized')),
        h('p', null, tx('Cada módulo abre con una introducción conceptual y luego avanza por secciones marcadas según su profundidad. En una primera lectura puedes quedarte con lo esencial.', 'Each module opens with a conceptual introduction and then moves through sections marked by depth. On a first read you can stick to the essentials.')),
        h('div', { class: 'depth-legend' }, [1, 2, 3].map((d) => h('div', { class: 'depth-row' },
          h('span', { class: 'depth-badge d' + d }, App.DEPTH[d].icon + ' ' + App.DEPTH[d].label), h('span', null, App.DEPTH[d].body))))));
    },
  });
})();
