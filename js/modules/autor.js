/* =========================================================
   Página "Sobre el autor".
   ========================================================= */
(function () {
  'use strict';
  const { h, register, ico } = App;
  const WEB = tx('https://gonzalotr11.github.io/', 'https://gonzalotr11.github.io/index-en.html');
  const ext = { target: '_blank', rel: 'noopener' };

  register({
    id: 'autor', group: 'about', kicker: tx('Sobre el autor', 'About the author'), title: 'Gonzalo Torres Rosales',
    subtitle: tx('Psicólogo social y candidato a doctor en Sociología, Pontificia Universidad Católica de Chile.', 'Social psychologist and PhD candidate in Sociology, Pontificia Universidad Católica de Chile.'),
    render(el) {
      el.appendChild(h('section', { class: 'card author' },
        h('p', null, tx('Estudio cómo el ingreso, la riqueza y la deuda afectan a los hogares: qué riesgos enfrentan, qué decisiones toman y cómo eso se relaciona con su bienestar. Trabajo con métodos cuantitativos y ciencias sociales computacionales.', 'I study how income, wealth, and debt affect households: the risks they face, the decisions they make, and how this relates to their well-being. I work with quantitative methods and computational social science.')),
        h('p', null, tx('También desarrollo herramientas web interactivas y material docente. aula_datos_sociales es una de ellas.', 'I also develop interactive web tools and teaching materials. aula_datos_sociales is one of them.')),
        h('div', { class: 'btn-row' }, h('a', { class: 'btn-continue', href: WEB, ...ext }, tx('Visitar mi página web', 'Visit my website'), ico('arrowRight', 16))),
        h('p', { class: 'muted' }, 'gonzalotr11.github.io')));
    },
  });
})();
