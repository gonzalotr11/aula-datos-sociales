(function () {
  'use strict';
  const { h, s, chart, pathFrom, card, lead, slider, formula, exercise, shuffle, register, callout, depth } = App;
  const F = Stats.fmt;

  register({
    id: 'logica',
    subtitle: (T) => `Toda prueba estadística responde la misma pregunta: <b>¿lo que vemos en la muestra podría ser sólo azar?</b> Aquí lo aprendemos con la diferencia de ${T.y.short} entre ${T.group.a} y ${T.group.b}.`,
    render(el, T) {
      const Y = T.y, fy = (v) => F(v, Math.max(1, Y.dec));

      // ---- 1. Las piezas ----
      el.appendChild(depth(1, card('Las piezas de una prueba',
        lead('Cinco ideas que se repiten en <b>todas</b> las pruebas del sitio (t, χ², correlación, regresión...). Pasa el mouse sobre cada una.'),
        h('div', { class: 'steps' }, [
          ['1', 'Hipótesis nula (H₀)', `La postura "aburrida": no hay diferencia ni relación. Ej.: ${T.group.a} y ${T.group.b} tienen el mismo promedio de ${Y.short} en la población.`, 'Es la que se pone a prueba. Nunca la "demostramos": sólo podemos rechazarla o no.'],
          ['2', 'Hipótesis alternativa (H₁)', `Lo que sospechamos: sí hay diferencia. Ej.: el promedio de ${Y.short} difiere entre ${T.group.a} y ${T.group.b}.`, 'Suele ser la hipótesis de investigación traducida a parámetros.'],
          ['3', 'Estadístico de prueba', 'Un número que resume qué tan lejos están los datos de lo que esperaría H₀ (t, χ², z, F...).', 'Casi siempre tiene la forma: (lo observado − lo esperado bajo H₀) ÷ error estándar.'],
          ['4', 'Valor p', 'Si H₀ fuera cierta, ¿qué tan probable sería obtener un resultado tan extremo como el nuestro, o más?', 'Un p pequeño significa: "esto sería muy raro si no hubiera efecto".'],
          ['5', 'Decisión con α', 'Fijamos de antemano un umbral α (usualmente 0,05). Si p < α, rechazamos H₀.', 'α es la probabilidad de error tipo I que estamos dispuestos a aceptar.'],
        ].map(([n, t, b, extra]) => h('div', { class: 'step', tip: { tag: 'Paso ' + n, title: t, body: b + '<br><br>' + extra } }, h('span', { class: 'step-n' }, n), h('strong', null, t)))))));

      // ---- 2. El valor p visual ----
      const n = 50, se = Y.sd * Math.sqrt(2 / n);
      let diff = Y.sd * 0.3;
      const pBox = h('div'), pRead = h('div', { class: 'readout' });
      function drawP() {
        pBox.innerHTML = '';
        const z = diff / se, p = 2 * (1 - Stats.normCdf(Math.abs(z)));
        const c = chart({ x: [-4.2, 4.2], y: [0, 0.45], h: 250, xLabel: 'estadístico z (diferencia ÷ error estándar)', yLabel: 'densidad', yFmt: () => '' });
        const area = (a, b, cls, t) => { const pts = [[c.X(a), c.Y(0)]]; for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80; pts.push([c.X(x), c.Y(Stats.normPdf(x))]); } pts.push([c.X(b), c.Y(0)]); c.plot.appendChild(s('path', { d: pathFrom(pts) + 'Z', class: 'region ' + cls, tip: t })); };
        const az = Math.min(Math.abs(z), 4.2);
        area(-az, az, 'r-accept', { tag: 'Bajo H₀', title: 'Resultados menos extremos que el nuestro', body: `Si no hubiera diferencia real, el ${F((1 - p) * 100, 1)}% de las muestras daría una diferencia más pequeña que la nuestra.` });
        const tail = { tag: 'Valor p', title: `p = ${Stats.fmtP(p)}`, body: `Área de <b>ambas colas</b>: la probabilidad de observar una diferencia de ${fy(Math.abs(diff))} ${Y.unit} o más (en cualquier dirección) <b>si H₀ fuera cierta</b>. ${p < 0.05 ? 'Es menor a 0,05: un resultado así sería raro bajo H₀ → rechazamos H₀.' : 'No es menor a 0,05: un resultado así es bastante esperable por azar → no rechazamos H₀.'}` };
        if (az < 4.2) { area(az, 4.2, 'r-reject', tail); area(-4.2, -az, 'r-reject', tail); }
        const pts = []; for (let i = 0; i <= 200; i++) { const x = -4.2 + 8.4 * i / 200; pts.push([c.X(x), c.Y(Stats.normPdf(x))]); }
        c.plot.appendChild(s('path', { d: pathFrom(pts), class: 'curve strong' }));
        c.plot.appendChild(s('line', { class: 'obs-line', x1: c.X(Math.max(-4.2, Math.min(4.2, z))), x2: c.X(Math.max(-4.2, Math.min(4.2, z))), y1: c.m.t, y2: c.Y(0), tip: { tag: 'Nuestro resultado', title: `z = ${F(z, 2)}`, body: `Diferencia observada (${fy(diff)}) ÷ error estándar (${fy(se)}).` } }));
        pBox.appendChild(c.svg);
        pRead.innerHTML = `Diferencia observada: <b>${fy(diff)} ${Y.unit}</b> → z = <b>${F(z, 2)}</b> → valor p = <b>${Stats.fmtP(p)}</b> → ${p < 0.05 ? '<b style="color:var(--green)">rechazamos H₀</b>' : '<b>no rechazamos H₀</b>'}`;
      }
      drawP();
      el.appendChild(depth(1, card('El valor p, visualmente',
        lead(`Imagina dos muestras de ${n} ${T.pop.units} cada una. La curva muestra qué diferencias esperaríamos <b>si H₀ fuera cierta</b> (sólo azar). Mueve la diferencia observada y mira cómo cambia el área de las colas: ese es el valor p.`),
        h('div', { class: 'controls' }, slider({ label: `Diferencia observada en ${Y.short}`, min: -Y.sd * 0.8, max: Y.sd * 0.8, step: Y.sd / 100, value: diff, fmt: (v) => fy(v) + ' ' + Y.unit, onInput: (v) => { diff = v; drawP(); } })),
        pBox, pRead,
        callout('warn', '<b>Lo que el valor p NO es:</b> no es la probabilidad de que H₀ sea cierta, ni la probabilidad de que el resultado "sea azar", ni mide la importancia del efecto.'))));

      // ---- 3. Errores y potencia ----
      const decisionTable = h('table', { class: 'ctab decision' },
        h('thead', null, h('tr', null, h('th', null, 'Decisión ↓ / Realidad →'), h('th', null, 'H₀ es cierta (no hay efecto)'), h('th', null, 'H₀ es falsa (sí hay efecto)'))),
        h('tbody', null,
          h('tr', null, h('th', null, 'Rechazo H₀'),
            h('td', { class: 'bad', tip: { tag: 'Error tipo I (falso positivo)', title: 'Probabilidad = α', body: `Concluir que ${Y.short} difiere entre ${T.group.a} y ${T.group.b} cuando en realidad <b>no</b> difiere. Lo controlamos fijando α (p. ej. 5%).` } }, '✗ Error tipo I (α)'),
            h('td', { class: 'good', tip: { tag: 'Acierto', title: 'Potencia = 1 − β', body: 'Detectar un efecto que sí existe. La potencia aumenta con el tamaño del efecto, el tamaño de muestra y con α.' } }, '✓ Acierto (potencia)')),
          h('tr', null, h('th', null, 'No rechazo H₀'),
            h('td', { class: 'good', tip: { tag: 'Acierto', title: 'Probabilidad = 1 − α', body: 'No encontrar diferencia cuando efectivamente no la hay.' } }, '✓ Acierto (1 − α)'),
            h('td', { class: 'bad', tip: { tag: 'Error tipo II (falso negativo)', title: 'Probabilidad = β', body: `Existe una diferencia real en ${Y.short}, pero nuestra muestra no logra detectarla. Típico de estudios con muestras pequeñas.` } }, '✗ Error tipo II (β)'))));

      let d = 0.4, nn = 40, alpha = 0.05;
      const eBox = h('div'), eStats = h('div', { class: 'stats-row' });
      function drawE() {
        eBox.innerHTML = '';
        const delta = d * Math.sqrt(nn / 2), crit = Stats.normInv(1 - alpha / 2);
        const power = 1 - Stats.normCdf(crit - delta) + Stats.normCdf(-crit - delta), beta = 1 - power;
        const xlo = -4, xhi = Math.max(5, delta + 4);
        const c = chart({ x: [xlo, xhi], y: [0, 0.45], h: 260, xLabel: 'estadístico z', yLabel: 'densidad', yFmt: () => '' });
        const area = (mu, a, b, cls, t) => { const pts = [[c.X(a), c.Y(0)]]; for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80; pts.push([c.X(x), c.Y(Stats.normPdf(x, mu))]); } pts.push([c.X(b), c.Y(0)]); c.plot.appendChild(s('path', { d: pathFrom(pts) + 'Z', class: 'region ' + cls, tip: t })); };
        area(delta, crit, xhi, 'r-power', { tag: 'Potencia', title: `1 − β = ${F(power * 100, 1)}%`, body: `Si la diferencia real es de ${F(d, 2)} DE, detectaríamos el efecto en el ${F(power * 100, 0)}% de los estudios con n = ${nn} por grupo.` });
        area(delta, xlo, crit, 'r-beta', { tag: 'Error tipo II', title: `β = ${F(beta * 100, 1)}%`, body: 'Parte de la curva H₁ que cae en la zona de "no rechazo": hay efecto, pero no lo vemos.' });
        area(0, crit, xhi, 'r-reject', { tag: 'Error tipo I', title: `α/2 = ${F(alpha * 50, 1)}% (en cada cola)`, body: 'Parte de la curva H₀ que cae en la zona de rechazo: falsas alarmas.' });
        area(0, xlo, -crit, 'r-reject', { tag: 'Error tipo I', title: `α/2 = ${F(alpha * 50, 1)}%`, body: 'La otra cola: prueba bilateral.' });
        [[0, 'H₀', 'curve strong', 'Distribución bajo H₀', 'Qué valores de z veríamos si no hubiera diferencia.'], [delta, 'H₁', 'curve h1', 'Distribución bajo H₁', `Qué valores de z veríamos si la diferencia real fuera ${F(d, 2)} DE (= ${fy(d * Y.sd)} ${Y.unit}).`]].forEach(([mu, lab, cls, tt, bb]) => {
          const pts = []; for (let i = 0; i <= 200; i++) { const x = xlo + (xhi - xlo) * i / 200; pts.push([c.X(x), c.Y(Stats.normPdf(x, mu))]); }
          c.plot.appendChild(s('path', { d: pathFrom(pts), class: cls }));
          c.plot.appendChild(s('text', { x: c.X(mu), y: c.Y(0.41), 'text-anchor': 'middle', class: 'obs-label', tip: { tag: 'Curva', title: tt, body: bb } }, lab));
        });
        c.plot.appendChild(s('line', { class: 'guide', x1: c.X(crit), x2: c.X(crit), y1: c.m.t, y2: c.Y(0), style: { pointerEvents: 'auto' }, tip: { tag: 'Valor crítico', title: `z = ${F(crit, 2)}`, body: 'Frontera de decisión: a la derecha rechazamos H₀.' } }));
        eBox.appendChild(c.svg);
        eStats.innerHTML = '';
        eStats.append(App.stat('α (error tipo I)', F(alpha * 100, 1) + '%', { tag: 'Lo fijamos nosotros', title: 'Nivel de significancia', body: 'Bajar α reduce las falsas alarmas, pero también reduce la potencia.' }),
          App.stat('β (error tipo II)', F(beta * 100, 1) + '%', { tag: 'Depende del diseño', title: 'Probabilidad de no detectar el efecto', body: 'Baja si aumentan el efecto, la muestra o α.' }),
          App.stat('Potencia', F(power * 100, 1) + '%', { tag: 'Diseño de estudios', title: '1 − β', body: 'Convención: buscar al menos 80% de potencia al planificar un estudio.' }));
      }
      drawE();
      el.appendChild(depth(2, card('Dos maneras de equivocarse: errores tipo I y II',
        lead('Como trabajamos con muestras, siempre podemos equivocarnos. La tabla muestra las cuatro combinaciones posibles; el gráfico, cómo se relacionan.'),
        decisionTable,
        h('div', { class: 'controls' },
          slider({ label: 'Efecto real (d, en DE)', min: 0.05, max: 1.2, step: 0.05, value: d, fmt: (v) => F(v, 2), onInput: (v) => { d = v; drawE(); } }),
          slider({ label: 'n por grupo', min: 5, max: 300, step: 5, value: nn, onInput: (v) => { nn = v; drawE(); } }),
          slider({ label: 'α', min: 0.01, max: 0.1, step: 0.01, value: alpha, fmt: (v) => F(v, 2), onInput: (v) => { alpha = v; drawE(); } })),
        eBox, eStats)));

      el.appendChild(depth(3, card('El estadístico z, en general',
        formula([
          { t: 'z', title: 'Estadístico de prueba', body: 'Cuántos errores estándar separan lo observado de lo que diría H₀.' }, ' = ',
          { t: '<span class="frac"><span>estimación − valor bajo H₀</span><span>error estándar</span></span>', title: 'Señal ÷ ruido', body: 'Esta estructura se repite en la t de Student, en los coeficientes de regresión (t value) y en la regresión logística (z value). Reconocerla es la mitad del trabajo para leer cualquier output.' }]),
        callout('note', 'Con muestras pequeñas se usa la distribución <b>t</b> en vez de la normal (z): tiene colas más gruesas para reflejar la incertidumbre adicional de estimar la desviación estándar.'))));

      el.appendChild(exercise({
        question: `Un equipo quiere detectar si ${Y.short} difiere entre ${T.group.a} y ${T.group.b}, pero su estudio tiene baja potencia. ¿Qué cambio <b>aumenta</b> la potencia?`,
        options: shuffle([
          { text: 'Aumentar el tamaño de muestra.', correct: true, why: 'Más casos → menor error estándar → la curva H₁ se aleja de H₀ y una mayor parte cae en la zona de rechazo.' },
          { text: 'Usar α = 0,01 en vez de 0,05.', why: 'Un α más exigente <i>reduce</i> la potencia: corre el valor crítico hacia la derecha.' },
          { text: 'Reportar el valor p con más decimales.', why: 'La precisión del reporte no cambia la probabilidad de detectar un efecto.' },
          { text: 'Plantear H₀ como "sí hay diferencia".', why: 'H₀ siempre es la hipótesis de "no efecto" que se pone a prueba.' },
        ], 21),
      }));
    },
  });
})();
