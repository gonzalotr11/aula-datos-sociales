/* =========================================================
   Temas: cada tema rellena las MISMAS "ranuras" (slots).
   Los módulos y ejercicios sólo usan las ranuras, así la
   estructura se mantiene y cambia el contenido.

   Ranuras:
   - pop:   población de estudio
   - y:     variable resultado numérica (dependiente)
   - group: variable binaria de grupo (para t de Student)
   - cat1:  variable categórica de 3 niveles
   - cat2:  variable binaria sí/no (proporciones y chi²)
   - xs:    3 predictores numéricos (regresión múltiple)
   ========================================================= */
(function () {
  'use strict';

  const THEMES = [
    {
      id: 'educacion', name: 'Educación', icon: '📚', tagline: 'Rendimiento escolar y desigualdad educativa',
      pop: { who: 'estudiantes de enseñanza media', unit: 'estudiante', units: 'estudiantes', N: 800000 },
      y: { name: 'puntaje en la prueba de matemáticas', short: 'puntaje', v: 'puntaje', unit: 'puntos', mean: 500, sd: 100, min: 150, max: 850, dec: 0 },
      group: { name: 'tipo de establecimiento', v: 'privado', a: 'público', b: 'privado', d: 0.45 },
      cat1: { name: 'nivel socioeconómico', v: 'nse', levels: ['bajo', 'medio', 'alto'], probs: [0.35, 0.4, 0.25], yShift: [-0.25, 0, 0.3] },
      cat2: { name: 'aspiración a la universidad', v: 'aspira_univ', yes: 'aspira', no: 'no aspira', pYes: [0.45, 0.62, 0.82], event: 'aspirar a entrar a la universidad' },
      xs: [
        { name: 'horas de estudio semanales', short: 'horas de estudio', v: 'horas_estudio', unit: 'horas', mean: 6, sd: 3, min: 0, beta: 8, dec: 1 },
        { name: 'años de escolaridad de la madre', short: 'educación de la madre', v: 'educ_madre', unit: 'años', mean: 11, sd: 3.5, min: 0, beta: 6, dec: 1 },
        { name: 'libros en el hogar (decenas)', short: 'libros en el hogar', v: 'libros', unit: 'decenas de libros', mean: 5, sd: 3, min: 0, beta: 4, dec: 1 },
      ],
    },
    {
      id: 'trabajo', name: 'Trabajo e ingresos', icon: '💼', tagline: 'Mercado laboral, brechas salariales e informalidad',
      pop: { who: 'personas ocupadas de 25 a 64 años', unit: 'persona', units: 'personas', N: 6000000 },
      y: { name: 'ingreso mensual del trabajo', short: 'ingreso', v: 'ingreso', unit: 'miles de $', mean: 750, sd: 300, min: 150, max: 3000, dec: 0 },
      group: { name: 'sexo', v: 'mujer', a: 'hombres', b: 'mujeres', d: -0.35 },
      cat1: { name: 'nivel educativo', v: 'nivel_educ', levels: ['básica', 'media', 'superior'], probs: [0.25, 0.45, 0.3], yShift: [-0.4, -0.05, 0.45] },
      cat2: { name: 'formalidad del empleo', v: 'formal', yes: 'formal', no: 'informal', pYes: [0.45, 0.65, 0.85], event: 'tener un empleo formal (con contrato)' },
      xs: [
        { name: 'años de escolaridad', short: 'escolaridad', v: 'escolaridad', unit: 'años', mean: 12, sd: 3.5, min: 0, beta: 30, dec: 1 },
        { name: 'años de experiencia laboral', short: 'experiencia', v: 'experiencia', unit: 'años', mean: 18, sd: 9, min: 0, beta: 6, dec: 1 },
        { name: 'horas trabajadas por semana', short: 'horas trabajadas', v: 'horas', unit: 'horas', mean: 42, sd: 9, min: 5, beta: 5, dec: 0 },
      ],
    },
    {
      id: 'salud', name: 'Salud', icon: '🩺', tagline: 'Bienestar, acceso a salud y hábitos',
      pop: { who: 'personas adultas', unit: 'persona', units: 'personas', N: 14000000 },
      y: { name: 'índice de salud autorreportada', short: 'salud', v: 'salud', unit: 'puntos (0–100)', mean: 65, sd: 15, min: 0, max: 100, dec: 1 },
      group: { name: 'sistema de salud', v: 'privado', a: 'sistema público', b: 'sistema privado', d: 0.3 },
      cat1: { name: 'grupo de edad', v: 'edad_grupo', levels: ['18–34', '35–59', '60+'], probs: [0.35, 0.4, 0.25], yShift: [0.25, 0, -0.35] },
      cat2: { name: 'consulta médica en el último año', v: 'consulta', yes: 'consultó', no: 'no consultó', pYes: [0.5, 0.65, 0.85], event: 'haber consultado a un médico en el último año' },
      xs: [
        { name: 'horas de actividad física semanal', short: 'actividad física', v: 'act_fisica', unit: 'horas', mean: 3, sd: 2.5, min: 0, beta: 2, dec: 1 },
        { name: 'ingreso del hogar (cientos de miles $)', short: 'ingreso', v: 'ingreso', unit: 'cientos de miles $', mean: 9, sd: 5, min: 1, beta: 0.6, dec: 1 },
        { name: 'edad', short: 'edad', v: 'edad', unit: 'años', mean: 45, sd: 15, min: 18, beta: -0.25, dec: 0 },
      ],
    },
    {
      id: 'politica', name: 'Política y participación', icon: '🗳️', tagline: 'Confianza, voto e ideología',
      pop: { who: 'personas con derecho a voto', unit: 'persona', units: 'personas', N: 15000000 },
      y: { name: 'confianza en las instituciones', short: 'confianza institucional', v: 'confianza', unit: 'puntos (0–10)', mean: 4.2, sd: 1.8, min: 0, max: 10, dec: 1 },
      group: { name: 'participación electoral', v: 'voto', a: 'no votó', b: 'votó', d: 0.3 },
      cat1: { name: 'posición ideológica', v: 'ideologia', levels: ['izquierda', 'centro', 'derecha'], probs: [0.33, 0.34, 0.33], yShift: [-0.1, 0.15, 0.05] },
      cat2: { name: 'participación en protestas', v: 'protesta', yes: 'participó', no: 'no participó', pYes: [0.35, 0.15, 0.1], event: 'haber participado en una protesta en el último año' },
      xs: [
        { name: 'interés en la política (0–10)', short: 'interés en política', v: 'interes', unit: 'puntos', mean: 5, sd: 2.5, min: 0, beta: 0.25, dec: 1 },
        { name: 'años de escolaridad', short: 'escolaridad', v: 'escolaridad', unit: 'años', mean: 12, sd: 3.5, min: 0, beta: 0.08, dec: 1 },
        { name: 'horas semanales viendo noticias', short: 'consumo de noticias', v: 'noticias', unit: 'horas', mean: 5, sd: 3, min: 0, beta: -0.1, dec: 1 },
      ],
    },
    {
      id: 'migracion', name: 'Migración', icon: '🌎', tagline: 'Integración, pertenencia y discriminación',
      pop: { who: 'personas migrantes residentes en el país', unit: 'persona', units: 'personas', N: 1600000 },
      y: { name: 'sentido de pertenencia al país', short: 'pertenencia', v: 'pertenencia', unit: 'puntos (0–100)', mean: 60, sd: 18, min: 0, max: 100, dec: 1 },
      group: { name: 'generación migrante', v: 'segunda_gen', a: 'primera generación', b: 'segunda generación', d: 0.5 },
      cat1: { name: 'tiempo de residencia', v: 'residencia', levels: ['< 5 años', '5–10 años', '> 10 años'], probs: [0.4, 0.35, 0.25], yShift: [-0.3, 0, 0.3] },
      cat2: { name: 'experiencia de discriminación', v: 'discriminacion', yes: 'la reporta', no: 'no la reporta', pYes: [0.55, 0.42, 0.3], event: 'haber experimentado discriminación' },
      xs: [
        { name: 'años de residencia en el país', short: 'años de residencia', v: 'anios_res', unit: 'años', mean: 7, sd: 5, min: 0, beta: 1.2, dec: 1 },
        { name: 'tamaño de la red de apoyo', short: 'red de apoyo', v: 'red_apoyo', unit: 'personas', mean: 6, sd: 3, min: 0, beta: 1.5, dec: 0 },
        { name: 'discriminación percibida (0–10)', short: 'discriminación percibida', v: 'discrim', unit: 'puntos', mean: 4, sd: 2, min: 0, beta: -2, dec: 1 },
      ],
    },
    {
      id: 'genero', name: 'Género y cuidados', icon: '⚖️', tagline: 'Trabajo doméstico, cuidados y roles de género',
      pop: { who: 'personas adultas que viven en pareja', unit: 'persona', units: 'personas', N: 7000000 },
      y: { name: 'horas semanales de trabajo doméstico no remunerado', short: 'trabajo doméstico', v: 'hrs_domest', unit: 'horas/semana', mean: 20, sd: 10, min: 0, max: 80, dec: 1 },
      group: { name: 'sexo', v: 'mujer', a: 'hombres', b: 'mujeres', d: 0.8 },
      cat1: { name: 'tipo de hogar', v: 'hogar', levels: ['sin hijos', 'hijos pequeños', 'hijos mayores'], probs: [0.3, 0.35, 0.35], yShift: [-0.3, 0.35, 0] },
      cat2: { name: 'acuerdo con roles tradicionales', v: 'roles_trad', yes: 'de acuerdo', no: 'en desacuerdo', pYes: [0.25, 0.35, 0.4], event: 'estar de acuerdo con roles tradicionales de género' },
      xs: [
        { name: 'horas semanales de trabajo remunerado', short: 'trabajo remunerado', v: 'hrs_remun', unit: 'horas', mean: 35, sd: 12, min: 0, beta: -0.2, dec: 0 },
        { name: 'número de hijos/as', short: 'n° de hijos', v: 'hijos', unit: 'hijos/as', mean: 1.5, sd: 1.2, min: 0, beta: 3, dec: 0 },
        { name: 'años de escolaridad', short: 'escolaridad', v: 'escolaridad', unit: 'años', mean: 12, sd: 3.5, min: 0, beta: -0.5, dec: 1 },
      ],
    },
    {
      id: 'ambiente', name: 'Medio ambiente', icon: '🌱', tagline: 'Actitudes y conductas proambientales',
      pop: { who: 'habitantes de zonas urbanas y rurales', unit: 'persona', units: 'personas', N: 15000000 },
      y: { name: 'índice de conducta proambiental', short: 'conducta proambiental', v: 'proamb', unit: 'puntos (0–100)', mean: 55, sd: 16, min: 0, max: 100, dec: 1 },
      group: { name: 'zona de residencia', v: 'urbano', a: 'rural', b: 'urbana', d: 0.25 },
      cat1: { name: 'grupo de edad', v: 'edad_grupo', levels: ['18–29', '30–49', '50+'], probs: [0.3, 0.4, 0.3], yShift: [0.2, 0, -0.1] },
      cat2: { name: 'reciclaje regular', v: 'recicla', yes: 'recicla', no: 'no recicla', pYes: [0.55, 0.45, 0.35], event: 'reciclar regularmente' },
      xs: [
        { name: 'preocupación ambiental (0–10)', short: 'preocupación ambiental', v: 'preocup', unit: 'puntos', mean: 6, sd: 2, min: 0, beta: 2.5, dec: 1 },
        { name: 'años de escolaridad', short: 'escolaridad', v: 'escolaridad', unit: 'años', mean: 12, sd: 3.5, min: 0, beta: 0.9, dec: 1 },
        { name: 'ingreso del hogar (cientos de miles $)', short: 'ingreso', v: 'ingreso', unit: 'cientos de miles $', mean: 9, sd: 5, min: 1, beta: 0.4, dec: 1 },
      ],
    },
    {
      id: 'seguridad', name: 'Seguridad y delito', icon: '🚨', tagline: 'Inseguridad, victimización y confianza en la policía',
      pop: { who: 'residentes de zonas urbanas', unit: 'persona', units: 'personas', N: 12000000 },
      y: { name: 'percepción de inseguridad', short: 'inseguridad', v: 'insegur', unit: 'puntos (0–100)', mean: 58, sd: 17, min: 0, max: 100, dec: 1 },
      group: { name: 'victimización en el último año', v: 'victima', a: 'no víctima', b: 'víctima', d: 0.45 },
      cat1: { name: 'nivel socioeconómico del barrio', v: 'nse_barrio', levels: ['bajo', 'medio', 'alto'], probs: [0.35, 0.4, 0.25], yShift: [0.25, 0, -0.2] },
      cat2: { name: 'confianza en la policía', v: 'confia_pol', yes: 'confía', no: 'no confía', pYes: [0.35, 0.48, 0.6], event: 'confiar en la policía' },
      xs: [
        { name: 'horas semanales de noticias policiales', short: 'noticias policiales', v: 'noticias_pol', unit: 'horas', mean: 4, sd: 3, min: 0, beta: 1.8, dec: 1 },
        { name: 'cohesión barrial (0–10)', short: 'cohesión barrial', v: 'cohesion', unit: 'puntos', mean: 5, sd: 2, min: 0, beta: -2, dec: 1 },
        { name: 'edad', short: 'edad', v: 'edad', unit: 'años', mean: 44, sd: 15, min: 18, beta: 0.15, dec: 0 },
      ],
    },
    {
      id: 'redes', name: 'Redes sociales y medios', icon: '📱', tagline: 'Uso de redes, información y bienestar',
      pop: { who: 'personas usuarias de internet', unit: 'persona', units: 'personas', N: 13000000 },
      y: { name: 'minutos diarios en redes sociales', short: 'uso de redes', v: 'min_redes', unit: 'minutos/día', mean: 150, sd: 60, min: 0, max: 600, dec: 0 },
      group: { name: 'actividad principal', v: 'estudia', a: 'trabaja', b: 'estudia', d: 0.4 },
      cat1: { name: 'grupo de edad', v: 'edad_grupo', levels: ['15–24', '25–44', '45+'], probs: [0.3, 0.4, 0.3], yShift: [0.35, 0, -0.35] },
      cat2: { name: 'se informa principalmente por redes', v: 'info_redes', yes: 'sí', no: 'no', pYes: [0.7, 0.5, 0.3], event: 'informarse principalmente por redes sociales' },
      xs: [
        { name: 'edad', short: 'edad', v: 'edad', unit: 'años', mean: 35, sd: 13, min: 15, beta: -1.5, dec: 0 },
        { name: 'sensación de soledad (0–10)', short: 'soledad', v: 'soledad', unit: 'puntos', mean: 4.5, sd: 2.2, min: 0, beta: 6, dec: 1 },
        { name: 'horas de sueño por noche', short: 'horas de sueño', v: 'sueno', unit: 'horas', mean: 7, sd: 1.1, min: 3, beta: -9, dec: 1 },
      ],
    },
    {
      id: 'ciudad', name: 'Vivienda y ciudad', icon: '🏙️', tagline: 'Segregación, movilidad y traslados',
      pop: { who: 'personas que trabajan fuera de casa en una gran ciudad', unit: 'persona', units: 'personas', N: 3500000 },
      y: { name: 'tiempo de traslado al trabajo', short: 'tiempo de traslado', v: 'traslado', unit: 'minutos', mean: 50, sd: 20, min: 5, max: 180, dec: 0 },
      group: { name: 'tenencia de la vivienda', v: 'arrienda', a: 'propietarios', b: 'arrendatarios', d: -0.2 },
      cat1: { name: 'zona de residencia', v: 'zona', levels: ['centro', 'pericentro', 'periferia'], probs: [0.25, 0.4, 0.35], yShift: [-0.4, 0, 0.4] },
      cat2: { name: 'uso de transporte público', v: 'transp_pub', yes: 'lo usa', no: 'no lo usa', pYes: [0.5, 0.62, 0.72], event: 'usar transporte público para ir al trabajo' },
      xs: [
        { name: 'distancia al trabajo (km)', short: 'distancia', v: 'distancia', unit: 'km', mean: 12, sd: 6, min: 0.5, beta: 1.2, dec: 1 },
        { name: 'ingreso del hogar (cientos de miles $)', short: 'ingreso', v: 'ingreso', unit: 'cientos de miles $', mean: 10, sd: 6, min: 1, beta: -0.6, dec: 1 },
        { name: 'años viviendo en la vivienda', short: 'años en la vivienda', v: 'anios_viv', unit: 'años', mean: 8, sd: 6, min: 0, beta: -0.3, dec: 1 },
      ],
    },
  ];

  /* Ranuras adicionales:
     - logit:   qué predictor (índice de xs) influye en cat2 y con qué fuerza
                (cambio en log-odds por cada desviación estándar del predictor)
     - cluster: unidad de agrupación para modelos multinivel */
  const EXTRA = {
    educacion: { logit: { x: 0, b: 0.6 }, cluster: { f: true, n: 'escuela', p: 'escuelas', v: 'escuela' } },
    trabajo: { logit: { x: 0, b: 0.7 }, cluster: { f: true, n: 'empresa', p: 'empresas', v: 'empresa' } },
    salud: { logit: { x: 2, b: 0.5 }, cluster: { f: true, n: 'comuna', p: 'comunas', v: 'comuna' } },
    politica: { logit: { x: 0, b: 0.6 }, cluster: { f: true, n: 'comuna', p: 'comunas', v: 'comuna' } },
    migracion: { logit: { x: 2, b: 0.8 }, cluster: { n: 'barrio', p: 'barrios', v: 'barrio' } },
    genero: { logit: { x: 2, b: -0.6 }, cluster: { f: true, n: 'comuna', p: 'comunas', v: 'comuna' } },
    ambiente: { logit: { x: 0, b: 0.7 }, cluster: { n: 'municipio', p: 'municipios', v: 'municipio' } },
    seguridad: { logit: { x: 1, b: 0.5 }, cluster: { n: 'barrio', p: 'barrios', v: 'barrio' } },
    redes: { logit: { x: 0, b: -0.7 }, cluster: { n: 'establecimiento', p: 'establecimientos', v: 'establec' } },
    ciudad: { logit: { x: 1, b: -0.6 }, cluster: { n: 'barrio', p: 'barrios', v: 'barrio' } },
  };
  THEMES.forEach((t) => Object.assign(t, EXTRA[t.id]));

  /* Ranura "nominal": resultado con 3 categorías SIN orden (logit multinomial).
     base = probabilidades cuando x está en su media; b = efecto en log-odds (vs. la 1ª categoría)
     por cada desviación estándar del predictor xs[x]. */
  const NOMINAL = {
    educacion: { name: 'plan al terminar la enseñanza media', v: 'plan', levels: ['universidad', 'técnico-profesional', 'trabajar'], x: 0, base: [0.45, 0.3, 0.25], b: [0, -0.5, -0.9] },
    trabajo: { name: 'tipo de empleo', v: 'tipo_empleo', levels: ['asalariado privado', 'sector público', 'cuenta propia'], x: 0, base: [0.55, 0.2, 0.25], b: [0, 0.5, -0.6] },
    salud: { name: 'lugar de atención habitual', v: 'atencion', levels: ['consultorio público', 'clínica privada', 'servicio de urgencia'], x: 1, base: [0.55, 0.25, 0.2], b: [0, 0.9, -0.2] },
    politica: { name: 'intención de voto', v: 'intencion', levels: ['oficialismo', 'oposición', 'no votaría'], x: 0, base: [0.35, 0.35, 0.3], b: [0, 0.1, -0.9] },
    migracion: { name: 'plan migratorio', v: 'plan_mig', levels: ['quedarse', 'volver al país de origen', 'migrar a otro país'], x: 0, base: [0.6, 0.2, 0.2], b: [0, -0.7, -0.4] },
    genero: { name: 'arreglo de cuidado infantil', v: 'cuidado', levels: ['principalmente la madre', 'ambos por igual', 'cuidado externo'], x: 2, base: [0.5, 0.3, 0.2], b: [0, 0.6, 0.5] },
    ambiente: { name: 'medio de transporte habitual', v: 'transporte', levels: ['auto', 'transporte público', 'bicicleta o a pie'], x: 0, base: [0.4, 0.4, 0.2], b: [0, 0.4, 0.8] },
    seguridad: { name: 'reacción ante un delito', v: 'reaccion', levels: ['denunciar a la policía', 'no hacer nada', 'recurrir a vecinos'], x: 1, base: [0.45, 0.35, 0.2], b: [0, -0.3, 0.7] },
    redes: { name: 'uso principal de redes', v: 'uso_redes', levels: ['entretenimiento', 'información', 'comunicación con cercanos'], x: 0, base: [0.45, 0.25, 0.3], b: [0, 0.5, 0.7] },
    ciudad: { name: 'modo de transporte al trabajo', v: 'modo', levels: ['auto', 'transporte público', 'bicicleta o a pie'], x: 0, base: [0.35, 0.45, 0.2], b: [0, 0.3, -0.9] },
  };
  THEMES.forEach((t) => { t.nominal = NOMINAL[t.id]; });

  const clamp = (v, lo, hi) => Math.max(lo ?? -Infinity, Math.min(hi ?? Infinity, v));
  const roundTo = (v, d) => { const f = 10 ** d; return Math.round(v * f) / f; };

  /** Genera un conjunto de datos simulado coherente con el tema. */
  function generate(theme, n, seed) {
    const r = Stats.rng(seed ?? Stats.hashStr(theme.id));
    const T = theme, rows = [];
    for (let i = 0; i < n; i++) {
      const c1 = r.pick(T.cat1.probs);
      const g = r.bern(0.5);
      const x = T.xs.map((xv, j) => {
        let v = r.normal(xv.mean, xv.sd);
        if (j === 0) v += (c1 - 1) * 0.25 * xv.sd; // leve correlación con cat1
        return roundTo(clamp(v, xv.min, xv.max), xv.dec);
      });
      // cat2 depende de cat1 y (vía logit) de un predictor numérico
      const p0 = T.cat2.pYes[c1], lx = T.xs[T.logit.x];
      const eta = Math.log(p0 / (1 - p0)) + T.logit.b * (x[T.logit.x] - lx.mean) / lx.sd;
      const c2 = r.bern(1 / (1 + Math.exp(-eta)));
      let y = T.y.mean + T.y.sd * (T.group.d * (g - 0.5) + T.cat1.yShift[c1]);
      T.xs.forEach((xv, j) => { y += xv.beta * (x[j] - xv.mean); });
      y += r.normal(0, T.y.sd * 0.72);
      y = roundTo(clamp(y, T.y.min, T.y.max), T.y.dec);
      rows.push({ y, g, c1, c2, x });
    }
    return rows;
  }

  /** Lista de variables (para el generador de hipótesis). */
  function variables(T) {
    return [
      { key: 'y', label: T.y.name, short: T.y.short, v: T.y.v, type: 'num', unit: T.y.unit, get: (r) => r.y },
      ...T.xs.map((x, j) => ({ key: 'x' + j, label: x.name, short: x.short, v: x.v, type: 'num', unit: x.unit, get: (r) => r.x[j] })),
      { key: 'g', label: T.group.name, short: T.group.name, v: T.group.v, type: 'bin', levels: [T.group.a, T.group.b], get: (r) => r.g },
      { key: 'c2', label: T.cat2.name, short: T.cat2.name, v: T.cat2.v, type: 'bin', levels: [T.cat2.no, T.cat2.yes], get: (r) => r.c2 },
      { key: 'c1', label: T.cat1.name, short: T.cat1.name, v: T.cat1.v, type: 'cat', levels: T.cat1.levels, get: (r) => r.c1 },
    ];
  }

  window.Themes = { list: THEMES, byId: (id) => THEMES.find((t) => t.id === id) || THEMES[0], generate, variables };
})();
