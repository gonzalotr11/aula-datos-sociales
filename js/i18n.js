/* =========================================================
   Idioma del sitio (español / inglés).
   - tx('texto en español', 'English text') devuelve el texto
     del idioma activo. Cada texto del sitio está escrito así,
     con sus dos versiones juntas (t es un alias de tx).
   - El idioma se elige con el botón ES / EN (se guarda en el
     navegador) o con ?lang=en en la dirección.
   ========================================================= */
(function () {
  'use strict';
  let lang = 'es';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'en' || q === 'es') { lang = q; localStorage.setItem('ecs-lang', q); }
    else lang = localStorage.getItem('ecs-lang') || 'es';
  } catch (e) { /* sin almacenamiento */ }
  window.LANG = lang === 'en' ? 'en' : 'es';
  window.LOCALE = window.LANG === 'en' ? 'en-US' : 'es-CL';
  window.tx = (es, en) => (window.LANG === 'en' && en != null ? en : es);
  window.t = window.tx;
  window.setLang = (l) => {
    try { localStorage.setItem('ecs-lang', l); } catch (e) { /* sin almacenamiento */ }
    // Se recarga con ?lang= en la dirección: funciona aunque el navegador no guarde datos.
    const url = new URL(location.href);
    url.searchParams.set('lang', l);
    location.replace(url.href);
  };
  document.documentElement.lang = window.LANG;
})();
