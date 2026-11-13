(function () {
  'use strict';
  const { h, s, register, callout } = App;

  /** Mapa de aprendizaje: niveles como filas, módulos como nodos, prerrequisitos como flechas. */
  function learningMap() {
    const { LEVELS, NODES } = Curriculum;
    const W = 1000, rowH = 118, top = 18, left = 150, nodeW = 152, nodeH = 64;
    const H = top + LEVELS.length * rowH;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'lmap' });
    const pos = {};
    LEVELS.forEach((L, li) => {
      const row = NODES.filter((n) => n.level === L.n);
      const y = top + li * rowH;
      svg.appendChild(s('rect', { class: 'lmap-band' + (li % 2 ? ' alt' : ''), x: 0, y: y - 8, width: W, height: rowH, rx: 12 }));
      const lab = s('g', { class: 'lmap-level', tip: { tag: 'Nivel ' + L.n, title: L.name, body: L.desc + (L.n === 1 ? '<br><b>Es la base de todo el recorrido.</b>' : '') } });
      lab.appendChild(s('text', { x: 16, y: y + 22, class: 'lmap-lnum' }, 'NIVEL ' + L.n));
      L.short.split(' ').forEach((w, k) => lab.appendChild(s('text', { x: 16, y: y + 44 + k * 17, class: 'lmap-lname' }, w)));
      svg.appendChild(lab);
      const span = (W - left - 10) / row.length;
      row.forEach((n, i) => { pos[n.id] = { x: left + span * i + (span - nodeW) / 2, y: y + 14 }; });
    });
    // flechas de prerrequisitos
    const edges = s('g', { class: 'lmap-edges' });
    NODES.forEach((n) => n.req.forEach((r) => {
      const a = pos[r], b = pos[n.id];
      const x1 = a.x + nodeW / 2, y1 = a.y + nodeH, x2 = b.x + nodeW / 2, y2 = b.y;
      const sameRow = Math.abs(a.y - b.y) < 1;
      const adjacent = sameRow && Math.abs(b.x - a.x) < nodeW * 1.3;
      const arcH = 10 + Math.abs(b.x - a.x) * 0.03;
      const d = adjacent
        ? `M${a.x + nodeW},${a.y + nodeH / 2} L${b.x - 3},${b.y + nodeH / 2}`
        : sameRow
          ? `M${a.x + nodeW - 20},${a.y} C${a.x + nodeW - 20},${a.y - arcH} ${b.x + 20},${b.y - arcH} ${b.x + 20},${b.y - 3}`
          : `M${x1},${y1} C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2 - 4}`;
      edges.appendChild(s('path', { d, class: 'lmap-edge', 'data-from': r, 'data-to': n.id, 'marker-end': 'url(#arrow)' }));
    }));
    svg.appendChild(s('defs', null, s('marker', { id: 'arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0 L10,5 L0,10 z', class: 'lmap-arrowhead' }))));
    svg.appendChild(edges);
    const seen = App.visited();
    const nodesG = s('g');
    NODES.forEach((n) => {
      const p = pos[n.id], b = Curriculum.basal(n.id), deps = Curriculum.dependents(n.id).length;
      const g = s('g', { class: `lmap-node b${b} ${n.status}${seen.includes(n.id) ? ' seen' : ''}`, transform: `translate(${p.x},${p.y})`, 'data-id': n.id,
        tip: { tag: `Nivel ${n.level} · ${n.code}` + (n.status === 'soon' ? ' · próximamente' : ''), title: n.title,
          body: `${n.summary}<br><br><b>Basalidad: ${Curriculum.BASAL_LABEL[b]}</b> — ${deps ? `${deps} módulos se apoyan en este.` : 'ningún módulo depende de este (conocimiento incremental).'}` +
            (n.req.length ? `<br><b>Requiere:</b> ${n.req.map((r) => Curriculum.byId(r).title).join(', ')}.` : '<br><b>Punto de partida</b>: no requiere nada previo.') } });
      g.appendChild(s('rect', { width: nodeW, height: nodeH, rx: 12, class: 'lmap-box' }));
      g.appendChild(s('rect', { width: 6, height: nodeH, rx: 3, class: 'lmap-strip' }));
      g.appendChild(s('text', { x: 14, y: 18, class: 'lmap-code' }, n.code + (n.status === 'soon' ? '  · pronto' : seen.includes(n.id) ? '  ✓' : '')));
      // título en hasta 2 líneas
      const words = n.title.split(' '); const lines = ['']; words.forEach((w) => { if ((lines[lines.length - 1] + ' ' + w).trim().length > 19 && lines.length < 3) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim(); });
      lines.slice(0, 2).forEach((ln, k) => g.appendChild(s('text', { x: 14, y: 36 + k * 15, class: 'lmap-title' }, ln + (k === 1 && lines.length > 2 ? '…' : ''))));
      for (let i = 0; i < 5; i++) g.appendChild(s('circle', { cx: nodeW - 52 + i * 9, cy: 14, r: 3, class: i < b ? 'dot on' : 'dot' }));
      g.addEventListener('click', () => { location.hash = n.id; });
      g.addEventListener('mouseenter', () => highlight(n.id, true));
      g.addEventListener('mouseleave', () => highlight(n.id, false));
      nodesG.appendChild(g);
    });
    svg.appendChild(nodesG);
    function highlight(id, on) {
      const anc = new Set(Curriculum.ancestors(id)), dep = new Set(Curriculum.dependents(id));
      svg.classList.toggle('focus', on);
      svg.querySelectorAll('.lmap-node').forEach((g) => {
        const nid = g.dataset.id;
        g.classList.toggle('is-anc', on && anc.has(nid)); g.classList.toggle('is-dep', on && dep.has(nid)); g.classList.toggle('is-self', on && nid === id);
      });
      svg.querySelectorAll('.lmap-edge').forEach((e) => {
        const f = e.dataset.from, t = e.dataset.to;
        e.classList.toggle('is-anc', on && (t === id || anc.has(t)) && (anc.has(f)));
        e.classList.toggle('is-dep', on && (f === id || dep.has(f)) && dep.has(t));
      });
    }
    return svg;
  }

  register({
    id: 'inicio', group: 'home', icon: '⌂', title: 'Inicio', kicker: 'Estadística para ciencias sociales',
    subtitle: 'Aprende estadística con datos sobre los temas que te importan. Pasa el mouse sobre cualquier fórmula, gráfico o tabla y el sitio te explicará qué significa cada parte.',
    render(el, T) {
      el.appendChild(h('section', { class: 'card hero' },
        h('h2', null, '1 · Elige un tema'),
        h('p', null, 'Todos los módulos usan la misma estructura de ejercicios, pero las variables, poblaciones y ejemplos cambian según tu tema. Puedes cambiarlo cuando quieras desde la esquina superior.'),
        App.themeGrid((id) => App.setTheme(id))));

      const total = Curriculum.NODES.length, ready = Curriculum.ordered().length, seen = App.visited().filter((id) => Curriculum.byId(id)).length;
      el.appendChild(h('section', { class: 'card' },
        h('h2', null, '2 · Tu mapa de aprendizaje'),
        h('p', null, 'El recorrido va de lo más ', h('b', null, 'basal'), ' (arriba) a lo más ', h('b', null, 'incremental'), ' (abajo). Las flechas indican qué conviene saber antes. Pasa el mouse sobre un módulo para ver de qué depende ',
          h('span', { class: 'key-anc' }, 'hacia atrás'), ' y qué habilita ', h('span', { class: 'key-dep' }, 'hacia adelante'), '. Haz clic para abrirlo.'),
        h('div', { class: 'map-legend' },
          h('span', { tip: { tag: 'Leyenda', title: 'Puntos de basalidad', body: 'De 1 a 5: cuántos módulos del sitio se apoyan en este. 5 = fundamental (mucho depende de él); 1 = incremental (nada depende de él).' } }, App.basalDots('distribuciones'), ' basalidad'),
          h('span', null, h('i', { class: 'lg-soon' }), ' próximamente'),
          h('span', null, '✓ visitado'),
          h('span', { class: 'muted' }, `${ready} de ${total} módulos disponibles · has visitado ${seen}`)),
        h('div', { class: 'map-wrap' }, learningMap())));

      el.appendChild(h('section', { class: 'card' },
        h('h2', null, '3 · Capas de profundidad dentro de cada módulo'),
        h('p', null, 'Además del orden entre módulos, cada módulo está dividido en capas. Puedes leer sólo lo esencial en una primera pasada y volver por el resto después.'),
        h('div', { class: 'depth-legend' }, [1, 2, 3].map((d) => h('div', { class: 'depth-row' },
          h('span', { class: 'depth-badge d' + d }, App.DEPTH[d].icon + ' ' + App.DEPTH[d].label), h('span', null, App.DEPTH[d].body))))));

      el.appendChild(h('section', { class: 'card tools-row' },
        h('a', { class: 'tool-tile', href: '#hipotesis' }, h('span', { class: 'tool-icon' }, '💡'), h('strong', null, 'Generador de hipótesis'), h('small', null, 'Combina variables, formula H₀ y H₁, y mira la hipótesis con datos.')),
        h('a', { class: 'tool-tile', href: '#outputs' }, h('span', { class: 'tool-icon' }, '🔎'), h('strong', null, 'Lector de outputs'), h('small', null, 'Aprende a leer tablas de R y Stata pasando el mouse sobre cada número.'))));

      el.appendChild(callout('note', '<b>Sobre los datos:</b> los datos son <i>simulados</i> para cada tema, con relaciones plausibles pero no reales. Sirven para aprender, no para sacar conclusiones sobre el mundo.'));
    },
  });
})();
