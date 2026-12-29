/* =========================================================
   Página "Sobre el autor".
   ========================================================= */
(function () {
  'use strict';
  const { h, register } = App;
  const WEB = tx('https://gonzalotr11.github.io/', 'https://gonzalotr11.github.io/index-en.html');
  const ext = { target: '_blank', rel: 'noopener' };

  register({
    id: 'autor', group: 'about', kicker: tx('Sobre el autor', 'About the author'), title: 'Gonzalo Torres Rosales',
    subtitle: tx('Psicólogo social y candidato a doctor en Sociología, Pontificia Universidad Católica de Chile.', 'Social psychologist and PhD candidate in Sociology, Pontificia Universidad Católica de Chile.'),
    render(el) {
      el.appendChild(h('section', { class: 'card author' },
        h('img', { class: 'author-photo', src: 'img/gonzalo-torres.jpg', width: 472, height: 590, alt: tx('Retrato de Gonzalo Torres Rosales', 'Portrait of Gonzalo Torres Rosales') }),
        h('div', { class: 'author-text' },
          h('p', null, tx('Enfoco mi trabajo en el estudio de la desigualdad socioeconómica desde una perspectiva interdisciplinaria, mezclando aproximaciones sociológicas, psicológicas y económicas. Me interesa también contribuir a la enseñanza y el aprendizaje de métodos de investigación, particularmente cuantitativos, y la difusión de las ciencias sociales para lograr impacto en la toma de decisiones públicas.', 'My work focuses on the study of socioeconomic inequality from an interdisciplinary perspective, combining sociological, psychological, and economic approaches. I am also interested in contributing to the teaching and learning of research methods, particularly quantitative ones, and to the dissemination of the social sciences so that they have an impact on public decision-making.')),
          h('p', null, tx('Conoce más de mi trabajo como investigador y desarrollador en ', 'Learn more about my work as a researcher and developer on '), h('a', { href: WEB, ...ext }, tx('mi página web', 'my website')), '.'))));
    },
  });
})();
