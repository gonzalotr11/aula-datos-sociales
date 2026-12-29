/* =========================================================
   Íconos de línea (SVG en línea, sin dependencias).
   Icons.svg(nombre, tamaño) devuelve el SVG como texto.
   ========================================================= */
(function () {
  'use strict';
  const P = {
    formula: 'M18 7V4H6l6 8-6 8h12v-3',
    print: 'M7 9V3h10v6 M7 17H4V9h16v8h-3 M7 14h10v7H7z',
    user: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7',
    home: 'M4 11l8-7 8 7v9h-5v-6h-6v6H4z',
    cap: 'M3 9l9-5 9 5-9 5-9-5z M7 11v5c3 2 7 2 10 0v-5',
    briefcase: 'M3 8h18v12H3z M9 8V5h6v3 M3 13h18',
    heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    ballot: 'M4 12h16v8H4z M8 12V4h8v8 M10 8h4',
    globe: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18',
    scale: 'M12 4v16 M7 20h10 M5 7h14 M5 7l-3 6h6z M19 7l-3 6h6z',
    leaf: 'M5 19c0-8 6-14 15-14 0 9-6 15-14 15 M5 19l8-8',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    chat: 'M4 5h16v11H9l-5 4z M8 9h8 M8 12h5',
    city: 'M3 21V9l6-3v15 M9 21V4l8 4v13 M17 21v-9l4 2v7 M2 21h20',
    bulb: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z',
    route: 'M6 21a2 2 0 1 0 0-4a2 2 0 1 0 0 4z M18 7a2 2 0 1 0 0-4a2 2 0 1 0 0 4z M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7',
    search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14z M20 20l-4-4',
    book: 'M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z M4 20V5 M8 7h7',
    library: 'M4 4h4v16H4z M10 4h4v16h-4z M16 6l3-1 3 14-3 1z',
    menu: 'M4 6h16 M4 12h16 M4 18h16',
    x: 'M6 6l12 12 M18 6L6 18',
    check: 'M5 12l5 5 9-10',
    arrowRight: 'M5 12h14 M13 6l6 6-6 6',
    chevDown: 'M6 9l6 6 6-6',
    chevLeft: 'M15 6l-6 6 6 6',
    chevRight: 'M9 6l6 6-6 6',
    clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M12 7v5l3 2',
    steps: 'M4 20h4v-4h4v-4h4V8h4',
    alert: 'M12 4l9 16H3z M12 10v4 M12 17v.5',
    pen: 'M4 20l4-1 11-11-3-3L5 16z',
    compass: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M15 9l-2 5-4 1 2-5z',
    checklist: 'M4 6l2 2 3-3 M4 13l2 2 3-3 M12 7h8 M12 14h8 M4 19h16',
    layers: 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5',
    panel: 'M4 4h16v16H4z M10 4v16',
    tools: 'M14 6a4 4 0 0 0 5 5l-9 9-3-3 9-9 M4 4l4 4 M3 8l5-5',
    chart: 'M4 20V4 M4 20h16 M8 16v-4 M12 16V8 M16 16v-6',
  };
  const THEME_ICON = { educacion: 'cap', trabajo: 'briefcase', salud: 'heart', politica: 'ballot', migracion: 'globe', genero: 'scale', ambiente: 'leaf', seguridad: 'shield', redes: 'chat', ciudad: 'city' };

  function svg(name, size = 20) {
    const d = P[name] || P.chart;
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  }
  window.Icons = { svg, theme: (id) => THEME_ICON[id] || 'chart', names: Object.keys(P) };
})();
