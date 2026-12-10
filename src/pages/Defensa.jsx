import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

/* ==========================================================
   DEFENSA DE TESIS — presentación en /defensa
   Teclado: → / espacio = siguiente · ← = anterior · F = pantalla
   completa · N = notas en pantalla (para ensayar) · P = abre la
   ventana del presentador (guion + teoría, sincronizada).
   Los botones «Ver evidencia» abren la app en la misma pestaña;
   al volver, la presentación retoma la diapositiva en la que estaba.
========================================================== */

const FOTO = "/documentos/cierre";
const VIDEO = `${FOTO}/cierre-defensa.mp4`;
const DEF = "/documentos/defensa";
const CANAL = "defensa-tesis";

/* Abre un enlace de evidencia en la misma pestaña y deja marcado
   que se viene de la presentación, para poder volver a la misma
   diapositiva (la guarda Presentacion en sessionStorage). */
function abrirEvidencia(ev, to, navigate) {
  ev.stopPropagation();
  if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button === 1) return;
  ev.preventDefault();
  try {
    sessionStorage.setItem("defensa-origen", "1");
  } catch {
    /* sin almacenamiento */
  }
  navigate(to);
}

const C = {
  papel: "#F5F0E6",
  papel2: "#ECE4D4",
  tinta: "#17213B",
  suave: "#5B6275",
  naranja: "#D9692B",
  verde: "#1F7A6D",
  azul: "#2D5BA8",
  linea: "#D8CDB8",
};

const SERIF = "'Fraunces', 'Playfair Display', Georgia, serif";
const SANS = "'Inter', system-ui, sans-serif";

/* ---------------------------------------------------------- */
/*  DIAPOSITIVAS                                              */
/* ---------------------------------------------------------- */

const SLIDES = [
  {
    tipo: "portada",
    seccion: "Inicio · El tema",
    titulo: "Gestión directiva y promoción de las TIC",
    min: 1,
    notas: {
      guion: [
        "Saludo al tribunal y agradecimiento al director, Dr. Alberto Ramiro Quiroga.",
        "El tema: el rol de la gestión directiva en la promoción de las TIC, en un estudio de caso en la Escuela Primaria N.º 4774 «General Juan José Valle», del Barrio Libertad.",
        "Por qué este tema: contá tu vínculo con la escuela y con la gestión (con tus palabras). Es relevante (TIC y desigualdad), factible (tuve acceso a directivas, docentes y documentos) y demostrable con datos.",
        "Elegí «promoción» y no «integración»: la integración ocurre en el aula y la hace el docente; la promoción es lo que hace la gestión para que esa integración sea posible y se sostenga.",
      ],
      teoria: [
        { autor: "Hernández Sampieri et al. (2014)", idea: "Criterios para evaluar un planteamiento: conveniencia, relevancia social, implicaciones prácticas y viabilidad." },
      ],
    },
  },
  {
    tipo: "contexto",
    seccion: "Introducción · El contexto",
    titulo: "Escuela N.º 4774 · Barrio Libertad",
    min: 2,
    notas: {
      guion: [
        "La escuela está en el Barrio Libertad, en la zona sudeste de la ciudad de Salta, en un contexto de vulnerabilidad social.",
        "Planta de 62 docentes. Recursos tecnológicos escasos y compartidos: equipos antiguos, un proyector comprado con la cooperadora y el Fondo Escolar, conectividad inestable.",
        "A eso se suman robos y destrozos que obligan a reorganizar y volver a empezar.",
        "Pero la comunidad no se define por la vulnerabilidad, sino por su capacidad de organización: no hay que estigmatizar a la escuela por el barrio en el que está.",
        "La vicedirectora lo resume en la cita de la pantalla (dejar que la lean, no leerla entera).",
      ],
      teoria: [
        { autor: "Chachagua (2019)", idea: "En Salta, las desigualdades de acceso y apropiación de las tecnologías condicionan la inclusión digital." },
      ],
    },
  },
  {
    tipo: "problema",
    seccion: "Introducción · El problema",
    titulo: "Planteo del problema",
    foto: "cierre-11.jpg",
    min: 2,
    notas: {
      guion: [
        "La disponibilidad de tecnología, por sí sola, no garantiza su incorporación significativa.",
        "Por eso el problema no es qué tecnología tiene la escuela, sino qué hace con lo que tiene, qué decide frente a lo que no tiene y cómo moviliza a sus actores.",
        "Antecedentes (abajo en la pantalla): Chachagua 2019, Medina 2020, María Laura 2020, Nobile y Tobeña 2023, Spinetta 2025. Mi aporte: no cuánta tecnología hay, sino cómo un equipo directivo la promueve en la escasez.",
      ],
      teoria: [
        { autor: "Blejmar (2005)", idea: "Conducir es generar condiciones para que las acciones puedan concretarse en escenarios complejos." },
        { autor: "Litwin (2005)", idea: "La mera incorporación de recursos tecnológicos no garantiza procesos de innovación pedagógica." },
      ],
    },
  },
  {
    tipo: "objetivos",
    seccion: "Introducción · Objetivos y preguntas",
    titulo: "Objetivos y preguntas",
    min: 2,
    notas: {
      guion: [
        "General: analizar el rol de la gestión directiva en la promoción de las TIC, durante el ciclo lectivo 2025, en la Escuela Primaria N.º 4774.",
        "Cada objetivo se tradujo en una pregunta (en cursiva debajo de cada uno).",
        "Específico 1: describir las estrategias. Específico 2: identificar las dificultades y cómo se abordan. Específico 3: explorar desafíos y oportunidades.",
        "Los verbos corresponden a un alcance exploratorio-descriptivo. Son los objetivos del proyecto aprobado, sin cambios.",
      ],
      teoria: [
        { autor: "Yuni y Urbano", idea: "Un objetivo se formula como VERBO + VARIABLE (categoría) + UNIDADES DE OBSERVACIÓN + CONTEXTUALIZACIÓN. Por eso cada objetivo ya contiene su categoría." },
      ],
    },
  },
  {
    tipo: "metodo",
    seccion: "Metodología",
    titulo: "Marco metodológico",
    min: 2.5,
    notas: {
      guion: [
        "Para responder estas preguntas trabajé con un enfoque cualitativo, con apoyo de datos cuantitativos descriptivos. ¿Por qué cualitativo? Porque no buscaba medir cuánta tecnología hay en la escuela, sino comprender cómo la dirección promueve las TIC: qué decide, por qué lo decide y en qué condiciones. Eso solo se entiende desde la mirada de los propios actores y en relación con su contexto, como plantea Hernández Sampieri. Lo complementé con datos de una encuesta a docentes, pero con finalidad descriptiva: los números sirven para describir y para contrastar lo que dicen las directivas, no vuelven cuantitativa la investigación.",
        "La estrategia es el estudio de caso, porque me interesa una escuela concreta, la N.º 4774 del Barrio Libertad, con su organización, sus recursos, sus docentes y su comunidad, y estudiarla a fondo sin separarla de su contexto. Un estudio de caso no generaliza, pero permite comprender bien una realidad y ayuda a pensar otras escuelas parecidas. El alcance es exploratorio-descriptivo: exploratorio porque se acerca a un tema y a una escuela que no habían sido estudiados de esta manera, y descriptivo porque cuenta qué hace la gestión, con qué recursos y con qué dificultades. Y el corte es transversal: los datos se relevaron en un único momento, el ciclo lectivo 2025, sin seguir su evolución en el tiempo.",
        "La unidad de análisis es la gestión directiva de la escuela, y el muestreo fue intencional, como plantean Yuni y Urbano: elegí a los participantes por su vínculo con el objeto de estudio. Por ejemplo, entrevisté a la directora y a la vicedirectora porque son quienes toman las decisiones sobre las TIC, y encuesté a docentes de distintos ciclos porque son quienes llevan esas decisiones al aula.",
        "Entrevistas a directora y vicedirectora (profundidad); encuesta a 15 docentes de distintos ciclos sobre 62 (amplitud); análisis documental: PEI, PCI, actas y Plan de Mejora (registro institucional).",
        "Los tres instrumentos comparten los mismos cuatro bloques: Rol, Estrategias, Dificultades y Oportunidades. Eso es lo que permite triangular.",
        "Ajuste respecto del proyecto: la encuesta pasó de 3 a 15 docentes para fortalecer la triangulación. No cambió el enfoque, el método ni los objetivos.",
        "[Si preguntan por qué no es mixto] La encuesta (n = 15) describe y complementa lo que dicen las directivas; no busca generalizar ni probar hipótesis. Por eso los datos cuantitativos son de apoyo y el enfoque sigue siendo cualitativo.",
      ],
      teoria: [
        { autor: "Hernández Sampieri et al. (2014)", idea: "El enfoque cualitativo comprende los fenómenos desde la perspectiva de los participantes; el estudio de caso aborda una unidad en profundidad." },
        { autor: "Yuni y Urbano (2020)", idea: "Muestreo intencional: se eligen los participantes por su vínculo con el objeto de estudio." },
      ],
    },
    evidencia: [
      { label: "Entrevistas", to: "/base-datos/entrevistas" },
      { label: "Encuestas", to: "/base-datos/encuestas" },
      { label: "Documentos", to: "/base-datos/documental" },
    ],
  },
  {
    tipo: "operacionalizacion",
    seccion: "Metodología · Del objetivo a la categoría",
    titulo: "Del objetivo a la categoría",
    min: 2,
    notas: {
      guion: [
        "Esta diapositiva tiene dos momentos: lo que hice antes de ir a la escuela (arriba) y lo que hice después, con los datos ya recogidos (abajo).",
        "ANTES DEL CAMPO. Los instrumentos salen de los objetivos. Cada objetivo me dio una categoría; desde el marco teórico la desagregué en subcategorías y en indicadores, y cada indicador se convirtió en un ítem de los tres instrumentos. Es lo que Yuni y Urbano llaman operacionalización.",
        "Ejemplo: objetivo de describir las estrategias → categoría Estrategias → subcategoría formación docente → indicador «fomenta la capacitación». Ese indicador está en la entrevista (pregunta 5), en la encuesta (ítem 5) y en la guía documental. Los tres preguntan por lo mismo desde fuentes distintas, y eso es lo que permite triangular.",
        "DESPUÉS DEL CAMPO, reduje los datos en tres pasos: codifiqué cada fragmento según la categoría y quién lo dice; reduje los 4 bloques a 3 categorías, porque dificultades y oportunidades aparecían juntas; y ordené todo en dos matrices, que están en los anexos.",
        "Así quedaron 3 categorías alineadas con los objetivos y 9 subcategorías, algunas previstas y otras emergentes, como «Decisiones situadas» (Cisterna).",
        "[No abrir los enlaces durante la exposición: quedan como respaldo si el tribunal pregunta.]",
        "[Si preguntan por Atlas.ti] Fue un apoyo para armar los instrumentos: le cargué el problema, los objetivos y el marco teórico y me propuso conceptos y preguntas. Yo las revisé, descarté y ajusté. Las decisiones fueron mías.",
        "[Si preguntan por las categorías emergentes] Decisiones situadas no estaba prevista: surgió de los datos. Las cuatro fuentes coinciden: la directora busca proyectos sostenibles, la vicedirectora prioriza lo posible con los recursos reales, el 53 % de los docentes dice que los proyectos se eligen según los recursos y el Plan de Mejora parte del diagnóstico de la escuela. Leído desde Bolívar: la dirección planifica de manera situada.",
      ],
      teoria: [
        { autor: "Yuni y Urbano", idea: "La operacionalización es el pasaje del concepto teórico al referente empírico y es requisito para construir los instrumentos." },
        { autor: "Cisterna (2005)", idea: "Categorías apriorísticas (antes del campo) y emergentes (surgen de los datos)." },
      ],
    },
    evidencia: [
      { label: "Ejemplo · Decisiones situadas", to: "/reduccion" },
      { label: "Base · Entrevistas y encuestas", to: "/capitulo/7" },
      { label: "Base · Análisis documental", to: "/capitulo/8" },
    ],
  },
  {
    tipo: "triangulacion",
    seccion: "Análisis · Triangulación",
    titulo: "Triangular para interpretar",
    min: 1.5,
    notas: {
      guion: [
        "[Breve: 1 a 2 minutos.] ¿Cómo puse en relación las fuentes? Trabajé subcategoría por subcategoría, sobre las matrices de los anexos.",
        "Primero, entre fuentes: para cada subcategoría comparé lo que dijo la directora, lo que dijo la vicedirectora, lo que respondieron los docentes en la encuesta y lo que registran los documentos.",
        "Segundo, marqué coincidencias y tensiones. Por ejemplo, directivas y docentes coinciden en que las decisiones sobre TIC son acuerdos institucionales, no imposiciones; y aparece una tensión entre la voluntad de la gestión y la escasez de recursos.",
        "Tercero, interpreté esas coincidencias y tensiones a la luz del marco teórico y de los antecedentes: relacioné algunos hallazgos con resultados de investigaciones previas (por ejemplo, Chachagua 2019 sobre las desigualdades de acceso en Salta). Esa lectura es la que presento en los hallazgos.",
        "Es triangulación de fuentes, metodológica (tres instrumentos) y teórica (Cisterna, 2005).",
      ],
      teoria: [
        { autor: "Cisterna (2005)", idea: "La triangulación entre fuentes y con el marco teórico es un proceso de validación del conocimiento cualitativo." },
      ],
    },
    evidencia: [
      { label: "Rol de la gestión", to: "/categoria/2" },
      { label: "Estrategias", to: "/categoria/3" },
      { label: "Desafíos y oportunidades", to: "/categoria/4" },
    ],
  },
  {
    tipo: "hallazgo",
    seccion: "Hallazgos · Objetivo general",
    num: "Hallazgo 1",
    titulo: "Promover es más que incorporar",
    foto: "cierre-09.jpg",
    min: 3.5,
    puntos: [
      "La gestión media entre lo material y lo pedagógico.",
      "Decide de modo situado: lo viable y sostenible.",
      "Construye el sentido de la tecnología en el proyecto escolar.",
    ],
    voz: { texto: "Tratamos siempre de que los proyectos sean posibles de sostener en el tiempo… que puedan mantenerse con lo que tenemos en la escuela.", fuente: "Directora" },
    lectura: [
      { autor: "Bolívar (2012)", idea: "liderar es crear condiciones para la mejora" },
      { autor: "Area Moreira (2021)", idea: "sin proyecto institucional, la tecnología queda instrumental" },
    ],
    notas: {
      guion: [
        "Responde al objetivo general: el rol de la gestión directiva.",
        "Promover no es solo incorporar recursos: la gestión une lo material (equipos, conectividad) con lo pedagógico (acompañar, formar, decidir).",
        "«Este resultado puede leerse a la luz de Bolívar (2012), para quien liderar es crear condiciones para la mejora; y de Area Moreira (2021): sin proyecto institucional, el uso de la tecnología queda fragmentado.»",
        "No leer la cita entera: comentarla.",
      ],
      teoria: [
        { autor: "Blejmar (2005)", idea: "Gestionar es generar condiciones en escenarios complejos." },
        { autor: "Murillo (2007)", idea: "El liderazgo pedagógico orienta culturalmente a la institución hacia metas comunes." },
      ],
    },
    evidencia: [{ label: "Triangulación · Rol de la gestión", to: "/categoria/2" }],
  },
  {
    tipo: "hallazgo",
    seccion: "Hallazgos · Objetivo específico 1",
    num: "Hallazgo 2",
    titulo: "Acompañar, organizar y colaborar",
    foto: "cierre-07.jpg",
    min: 3.5,
    puntos: [
      "Acompañamiento gradual y dispositivos compartidos.",
      "El trabajo entre pares hace circular los saberes.",
      "TIC también en la gestión: libretas digitales y familias.",
    ],
    voz: { texto: "No imponemos el uso de las tecnologías, sino que invitamos a explorarlas de manera gradual… para que cada uno avance a su ritmo.", fuente: "Directora" },
    lectura: [
      { autor: "Hargreaves (2003)", idea: "la mejora depende de culturas de colaboración" },
      { autor: "Imbernón (2017)", idea: "el aprendizaje entre pares sostiene la mejora" },
    ],
    notas: {
      guion: [
        "Responde al objetivo específico 1: las estrategias.",
        "La transformación digital no depende solo de competencias individuales, sino de espacios institucionales de colaboración. Y no se mide por la cantidad de dispositivos: también es la libreta digital, la plataforma del Ministerio y la comunicación con las familias.",
        "Límite: si depende de la voluntad personal, no se sostiene. Hace falta institucionalizar estas prácticas en el PEI.",
        "«Esto puede leerse a la luz de Hargreaves (2003): la mejora escolar depende de culturas de colaboración que rompan el aislamiento docente.»",
      ],
      teoria: [
        { autor: "Reig (2012)", idea: "De las TIC a las TAC y las TEP: tecnología al servicio del aprendizaje y la participación." },
        { autor: "Coll y Monereo (2008)", idea: "Los entornos digitales transforman los modos de enseñar, aprender y vincularse." },
      ],
    },
    evidencia: [{ label: "Triangulación · Estrategias", to: "/categoria/3" }],
  },
  {
    tipo: "hallazgo",
    seccion: "Hallazgos · Objetivos específicos 2 y 3",
    num: "Hallazgo 3",
    titulo: "Dificultades y oportunidades, entrelazadas",
    grafico: true,
    min: 4,
    puntos: [
      "Equipos escasos, conectividad inestable, poco tiempo.",
      "Respuesta: priorizar lo viable, compartir y reutilizar.",
      "Oportunidad: diversificar la enseñanza y colaborar.",
    ],
    voz: { texto: "No se trata solo de tener computadoras, sino de pensar cómo las usamos para enseñar mejor.", fuente: "Vicedirectora" },
    lectura: [
      { autor: "Van Dijk (2016)", idea: "las decisiones estratégicas mitigan la falta de infraestructura" },
      { autor: "Tenti Fanfani (2005)", idea: "la escasez puede ser escenario de creatividad" },
    ],
    notas: {
      guion: [
        "Responde a los objetivos específicos 2 y 3.",
        "El gráfico es de la encuesta a los 15 docentes (Anexo): lo que más limita es la falta de infraestructura (73 %) y la conectividad (67 %); y el 60 % considera insuficiente el tiempo para planificar con TIC.",
        "A primera vista, los desafíos pesan más que las oportunidades; pero cada obstáculo generó una respuesta de la gestión que abrió una oportunidad. Por eso los analicé juntos en el capítulo 4.",
        "Tu frase del informe: «la tecnología va por el ascensor y la realidad va por la escalera».",
      ],
      teoria: [
        { autor: "Castells (2001)", idea: "En la sociedad red el acceso no es binario: importa la calidad y la continuidad de la conexión." },
        { autor: "Fullan (2015)", idea: "El cambio educativo es reculturización, no solo incorporar programas o tecnologías." },
      ],
    },
    evidencia: [{ label: "Triangulación · Desafíos y oportunidades", to: "/categoria/4" }],
  },
  {
    tipo: "conclusion",
    seccion: "Conclusiones",
    titulo: "La gestión directiva, en el centro",
    foto: "cierre-13.jpg",
    min: 4,
    notas: {
      guion: [
        "Vuelvo al eje de la investigación: el rol de la gestión directiva en la promoción de las TIC. Recupero los hallazgos objetivo por objetivo.",
        "Objetivo general: la gestión directiva media entre lo material y lo pedagógico y decide de manera situada. Por eso sostengo que promover es más que incorporar: es construir el sentido de la tecnología dentro del proyecto escolar.",
        "Objetivo específico 1: sus estrategias son acompañar de manera gradual, organizar los recursos compartidos y promover el trabajo entre pares.",
        "Objetivos específicos 2 y 3: frente a la escasez de equipos, la conectividad inestable y la falta de tiempo, la gestión prioriza lo viable y convierte esos obstáculos en oportunidades de colaboración.",
        "Esa capacidad de la gestión es una forma de resiliencia institucional: una fortaleza, pero que no debe naturalizar las desigualdades ni sustituir las responsabilidades del Estado.",
        "Aportes para la gestión, que surgen del caso y no pretenden generalizarse: fortalecer el PEI como marco para las TIC, redes entre equipos de gestión, alianzas y políticas públicas de infraestructura y formación.",
        "Líneas futuras: la mirada de estudiantes y familias y la sostenibilidad en el tiempo.",
        "Benedetti (como en el informe): «cuando creíamos tener todas las respuestas, de pronto nos cambiaron todas las preguntas».",
      ],
      teoria: [
        { autor: "Dubet (2006)", idea: "Que las diferencias de origen no se conviertan en destinos escolares desiguales." },
      ],
    },
  },
  {
    tipo: "llegar",
    seccion: "Cierre",
    titulo: "Cómo llegar",
    min: 1,
    notas: {
      guion: [
        "«Para terminar, los invito a llegar a la escuela.» Reproducir el video.",
        "Al final aparece el QR: invitar al tribunal a recorrer la versión digital durante las preguntas.",
        "Gracias. Quedo a disposición para las preguntas.",
      ],
      teoria: [],
    },
  },
];

/* ---------------------------------------------------------- */
/*  ESTILOS Y PIEZAS                                          */
/* ---------------------------------------------------------- */

const KEYFRAMES = `
@keyframes d-up { from { opacity: 0; transform: translateY(28px) } to { opacity: 1; transform: none } }
@keyframes d-left { from { opacity: 0; transform: translateX(-36px) } to { opacity: 1; transform: none } }
@keyframes d-pop { 0% { opacity: 0; transform: scale(.86) } 70% { opacity: 1; transform: scale(1.03) } 100% { opacity: 1; transform: none } }
@keyframes d-fade { from { opacity: 0 } to { opacity: 1 } }
@keyframes d-line { from { transform: scaleX(0) } to { transform: scaleX(1) } }
@keyframes d-kb { from { transform: scale(1.04) translate(0,0) } to { transform: scale(1.16) translate(-2%,-1.5%) } }
@keyframes d-draw { to { stroke-dashoffset: 0 } }
@keyframes d-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
@keyframes d-flow { from { stroke-dashoffset: 52 } to { stroke-dashoffset: 0 } }
@keyframes d-pulse { 0% { transform: scale(.6); opacity: .7 } 100% { transform: scale(1.9); opacity: 0 } }
`;

function R({ d = 0, a = "d-up", dur = 0.8, className = "", style = {}, children }) {
  return (
    <div
      className={className}
      style={{ animation: `${a} ${dur}s cubic-bezier(.2,.7,.2,1) ${d}s both`, ...style }}
    >
      {children}
    </div>
  );
}

function Kicker({ children, color = C.naranja, d = 0 }) {
  return (
    <R d={d} a="d-left">
      <div className="flex items-center gap-4" style={{ color, fontFamily: SANS }}>
        <span
          style={{ width: 56, height: 3, background: color, display: "inline-block", transformOrigin: "left", animation: `d-line .7s ease-out ${d + 0.1}s both` }}
        />
        <span style={{ fontSize: 22, letterSpacing: "0.22em", textTransform: "uppercase", fontWeight: 600 }}>
          {children}
        </span>
      </div>
    </R>
  );
}

function Titulo({ children, d = 0.1, size = 76, color = C.tinta, style = {} }) {
  return (
    <R d={d}>
      <h1 style={{ fontFamily: SERIF, fontSize: size, lineHeight: 1.04, fontWeight: 600, color, letterSpacing: "-0.01em", ...style }}>
        {children}
      </h1>
    </R>
  );
}

function Foto({ src, style = {}, oscuro = 0 }) {
  return (
    <div className="absolute overflow-hidden" style={style}>
      <img
        src={`${FOTO}/${src}`}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ animation: "d-kb 14s ease-out both" }}
      />
      {oscuro > 0 && <div className="absolute inset-0" style={{ background: `rgba(15,20,35,${oscuro})` }} />}
    </div>
  );
}

function Polaroid({ src, d = 0.5, rot = -3, w = 320, h = 190, pie, style = {} }) {
  return (
    <R d={d} a="d-pop" className="absolute" style={{ zIndex: 5, ...style }}>
      <div style={{ background: "#fff", padding: 10, paddingBottom: pie ? 38 : 10, borderRadius: 6, boxShadow: "0 14px 34px rgba(23,33,59,.22)", transform: `rotate(${rot}deg)` }}>
        <img src={src} alt="" style={{ width: w, height: h, objectFit: "cover", display: "block", borderRadius: 3 }} />
        {pie && (
          <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 18, color: C.suave, textAlign: "center", marginTop: 8 }}>{pie}</p>
        )}
      </div>
    </R>
  );
}

function Evidencia({ items, d = 1.2, oscuro = false, corto = false }) {
  const navigate = useNavigate();
  if (!items?.length) return null;
  return (
    <R d={d} className="flex flex-wrap gap-3">
      {items.map((e) => (
        <a
          key={e.to}
          href={e.to}
          onClick={(ev) => abrirEvidencia(ev, e.to, navigate)}
          className="inline-flex items-center gap-3 rounded-full transition hover:-translate-y-0.5"
          style={{
            fontFamily: SANS,
            fontSize: corto ? 17 : 20,
            fontWeight: 600,
            padding: corto ? "9px 16px" : "12px 22px",
            border: `2px solid ${oscuro ? "#ffffffaa" : C.verde}`,
            color: oscuro ? "#fff" : C.verde,
            background: oscuro ? "rgba(255,255,255,.08)" : "rgba(31,122,109,.06)",
          }}
        >
          <span style={{ fontSize: 16 }}>◉</span> {corto ? e.label : `Ver evidencia · ${e.label}`} ↗
        </a>
      ))}
    </R>
  );
}

/* ---------------------------------------------------------- */
/*  DISEÑOS POR TIPO                                          */
/* ---------------------------------------------------------- */

function Portada() {
  return (
    <>
      <Foto src="cierre-15.jpg" style={{ right: 0, top: 0, width: 760, height: 900 }} />
      <div className="absolute" style={{ right: 0, top: 0, width: 760, height: 900, background: `linear-gradient(90deg, ${C.papel} 0%, rgba(245,240,230,0) 28%)` }} />
      <R d={1.25} className="absolute" style={{ left: 110, top: 722 }}>
        <img src="/ucasal-logo.png" alt="Universidad Católica de Salta" style={{ height: 105, display: "block" }} />
      </R>
      <div className="absolute" style={{ left: 110, top: 70, width: 860 }}>
        <Kicker>Defensa de tesis · Gestión Educativa · UCASAL</Kicker>
        <div style={{ height: 22 }} />
        <Titulo size={86} d={0.25}>
          Gestión directiva
          <br />y promoción de las <span style={{ color: C.naranja }}>TIC</span>
        </Titulo>
        <R d={0.6}>
          <p style={{ fontFamily: SERIF, fontSize: 30, lineHeight: 1.35, color: C.suave, marginTop: 26, fontStyle: "italic", maxWidth: 780 }}>
            Un estudio de caso
          </p>
        </R>
        <R d={0.8}>
          <div style={{ marginTop: 34, background: "#fff", borderLeft: `6px solid ${C.naranja}`, borderRadius: 16, padding: "16px 24px", boxShadow: "0 8px 24px rgba(23,33,59,.07)", maxWidth: 800 }}>
            <p style={{ fontFamily: SANS, fontSize: 16, letterSpacing: "0.2em", textTransform: "uppercase", color: C.naranja, fontWeight: 700 }}>Tema de investigación</p>
            <p style={{ fontFamily: SERIF, fontSize: 27, lineHeight: 1.3, color: C.tinta, marginTop: 4 }}>
              El rol de la gestión directiva en la promoción de las TIC en la Escuela Primaria N.º 4774 «General Juan José Valle» del Barrio Libertad, en la ciudad de Salta
            </p>
          </div>
        </R>
        <R d={1.05}>
          <div style={{ marginTop: 40, fontFamily: SANS, color: C.tinta }}>
            <p style={{ fontSize: 30, fontWeight: 700 }}>Diego Hernan Castellanos</p>
            <p style={{ fontSize: 22, color: C.suave, marginTop: 8 }}>
              Director: Dr. Alberto Ramiro Quiroga · Facultad de Educación · 2026
            </p>
          </div>
        </R>
      </div>
    </>
  );
}

function Problema({ s }) {
  return (
    <>
      <Foto src={s.foto} style={{ inset: 0 }} oscuro={0.62} />
      <div className="absolute" style={{ left: 110, top: 100, width: 1380 }}>
        <Kicker color="#F3B27A">Introducción · El problema</Kicker>
        <R d={0.3}>
          <p style={{ fontFamily: SERIF, fontSize: 64, lineHeight: 1.18, color: "#fff", marginTop: 46, fontWeight: 500 }}>
            No se trata de qué tecnología tiene la escuela, sino de{" "}
            <span style={{ color: "#F3B27A", fontStyle: "italic" }}>qué hace con lo que tiene</span>, qué decide frente a lo que no tiene y cómo moviliza a sus actores.
          </p>
        </R>
        <div className="flex" style={{ gap: 26, marginTop: 64 }}>
          {[
            ["Contexto", "Vulnerabilidad social y recursos tecnológicos limitados."],
            ["Supuesto a revisar", "La tecnología, por sí sola, no garantiza su integración."],
            ["Pregunta-problema", "¿Cómo promueve la gestión directiva las TIC entre desafíos y posibilidades?"],
          ].map(([t, d], k) => (
            <R key={t} d={0.9 + k * 0.18} style={{ flex: 1 }}>
              <div style={{ borderLeft: "4px solid #F3B27A", paddingLeft: 22 }}>
                <p style={{ fontFamily: SANS, fontSize: 18, letterSpacing: "0.18em", textTransform: "uppercase", color: "#F3B27A", fontWeight: 700 }}>{t}</p>
                <p style={{ fontFamily: SANS, fontSize: 25, lineHeight: 1.4, color: "#F1ECE2", marginTop: 10 }}>{d}</p>
              </div>
            </R>
          ))}
        </div>
        <R d={1.6}>
          <div className="flex items-center flex-wrap" style={{ gap: 12, marginTop: 70, borderTop: "1.5px solid rgba(255,255,255,.2)", paddingTop: 24 }}>
            <span style={{ fontFamily: SANS, fontSize: 16, letterSpacing: "0.2em", textTransform: "uppercase", color: "#F3B27A", fontWeight: 700, marginRight: 6 }}>Antecedentes</span>
            {["Chachagua (2019)", "Medina (2020)", "María Laura (2020)", "Nobile y Tobeña (2023)", "Spinetta (2025)"].map((x) => (
              <span key={x} style={{ fontFamily: SANS, fontSize: 19, color: "#F1ECE2", border: "1.5px solid rgba(255,255,255,.3)", borderRadius: 999, padding: "6px 16px" }}>{x}</span>
            ))}
          </div>
        </R>
      </div>
    </>
  );
}

function Triangulacion({ s }) {
  const A = { x: 400, y: 80 }, B = { x: 180, y: 560 }, D = { x: 620, y: 560 };
  const icono = (p, tipo) => {
    const st = { fill: "none", stroke: "#fff", strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" };
    if (tipo === "libro")
      return (
        <g transform={`translate(${p.x - 32} ${p.y - 26})`}>
          <path d="M32 10 C22 2 8 2 0 6 V50 C8 46 22 46 32 54 C42 46 56 46 64 50 V6 C56 2 42 2 32 10 Z" {...st} />
          <path d="M32 10 V54" {...st} />
        </g>
      );
    return (
      <g transform={`translate(${p.x - 24} ${p.y - 32})`}>
        <rect x="0" y="6" width="48" height="58" rx="6" {...st} />
        <rect x="14" y="0" width="20" height="12" rx="3" {...st} />
        <path d="M11 28 H37 M11 40 H37 M11 52 H28" {...st} />
      </g>
    );
  };
  const nodo = (p, color, t1, t2, d, id, { foto, tipo }) => (
    <g style={{ animation: `d-pop .7s ease-out ${d}s both`, transformOrigin: `${p.x}px ${p.y}px` }}>
      <defs>
        <clipPath id={id}>
          <circle cx={p.x} cy={p.y} r="64" />
        </clipPath>
      </defs>
      <circle cx={p.x} cy={p.y} r="64" fill={color} />
      {foto ? (
        <image href={foto} x={p.x - 64} y={p.y - 64} width="128" height="128" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`} />
      ) : (
        icono(p, tipo)
      )}
      <circle cx={p.x} cy={p.y} r="62" fill="none" stroke={color} strokeWidth="7" />
      <circle cx={p.x} cy={p.y} r="64" fill="none" stroke={color} strokeWidth="3" style={{ animation: `d-pulse 2.4s ease-out ${d + 0.6}s infinite`, transformOrigin: `${p.x}px ${p.y}px` }} />
      <text x={p.x} y={p.y + 106} textAnchor="middle" style={{ fontFamily: SERIF, fontSize: 29, fontWeight: 600, fill: C.tinta, stroke: C.papel, strokeWidth: 10, paintOrder: "stroke" }}>{t1}</text>
      <text x={p.x} y={p.y + 138} textAnchor="middle" style={{ fontFamily: SANS, fontSize: 21, fill: C.suave, stroke: C.papel, strokeWidth: 10, paintOrder: "stroke" }}>{t2}</text>
    </g>
  );
  const flecha = (p, q, d, color, rotulo, lx, ly, o1 = 82, o2 = 92) => {
    const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const x1 = p.x + ux * o1, y1 = p.y + uy * o1, x2 = q.x - ux * o2, y2 = q.y - uy * o2;
    return (
      <g style={{ animation: `d-fade .6s ease-out ${d}s both` }}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="6" strokeLinecap="round" strokeDasharray="16 10" markerEnd={`url(#punta-${rotulo.replace(/\s/g, "-")})`} style={{ animation: "d-flow 1.1s linear infinite" }} />
        <defs>
          <marker id={`punta-${rotulo.replace(/\s/g, "-")}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 Z" fill={color} />
          </marker>
        </defs>
        <text x={lx} y={ly} textAnchor="middle" style={{ fontFamily: SANS, fontSize: 21, fontWeight: 700, fill: color, stroke: C.papel, strokeWidth: 8, paintOrder: "stroke", letterSpacing: "0.04em" }}>{rotulo}</text>
      </g>
    );
  };
  const cards = [
    ["Teoría y antecedentes", "Marco teórico: gestión y liderazgo · TIC y pedagogía · desigualdad y transformación digital. Antecedentes: resultados de investigaciones previas.", C.naranja],
    ["Información empírica", "Lo que dicen directivas y docentes y lo que registran los documentos de la escuela.", C.verde],
    ["Instrumentos", "Entrevistas · encuesta · análisis documental, con los mismos 4 bloques.", C.azul],
  ];
  return (
    <div className="absolute" style={{ left: 110, top: 90, width: 1380 }}>
      <Kicker>Análisis · Triangulación</Kicker>
      <div style={{ height: 24 }} />
      <Titulo>Triangular para interpretar</Titulo>
      <div className="flex" style={{ marginTop: 6 }}>
        <svg width="620" height="572" viewBox="0 0 800 738" style={{ marginLeft: -20, flexShrink: 0 }}>
          {flecha(A, D, 0.5, C.naranja, "orienta", 600, 300, 160)}
          {flecha(D, B, 0.8, C.azul, "recogen", 400, 610)}
          {flecha(B, A, 1.1, C.verde, "se lee desde", 190, 300, 82, 172)}
          <g style={{ animation: "d-pop .8s ease-out 1.6s both", transformOrigin: "400px 400px" }}>
            <circle cx="400" cy="400" r="116" fill={C.tinta} />
            <text x="400" y="392" textAnchor="middle" style={{ fontFamily: SERIF, fontSize: 32, fontWeight: 600, fill: "#F3B27A" }}>Interpretación</text>
            <text x="400" y="428" textAnchor="middle" style={{ fontFamily: SANS, fontSize: 21, fill: "#E4DDD0" }}>del caso</text>
          </g>
          {nodo(A, C.naranja, "Teoría", "Marco teórico y antecedentes", 1.0, "tri-a", { tipo: "libro" })}
          {nodo(B, C.verde, "Información empírica", "Datos del campo", 1.15, "tri-b", { foto: `${DEF}/esc-16.jpg` })}
          {nodo(D, C.azul, "Instrumentos", "De recolección de datos", 1.3, "tri-c", { tipo: "planilla" })}
        </svg>
        <div className="flex flex-col" style={{ flex: 1, gap: 12, marginLeft: 30, paddingTop: 4 }}>
          {cards.map(([t, d, c], k) => (
            <R key={t} d={1.8 + k * 0.16}>
              <div style={{ background: "#fff", borderRadius: 20, padding: "14px 24px", boxShadow: "0 8px 24px rgba(23,33,59,.07)", borderLeft: `7px solid ${c}` }}>
                <p style={{ fontFamily: SERIF, fontSize: 26, fontWeight: 600, color: c }}>{t}</p>
                <p style={{ fontFamily: SANS, fontSize: 19, lineHeight: 1.4, color: C.tinta, marginTop: 2 }}>{d}</p>
              </div>
            </R>
          ))}
          <R d={2.35}>
            <div style={{ background: C.tinta, borderRadius: 20, padding: "16px 24px" }}>
              <p style={{ fontFamily: SERIF, fontSize: 26, fontWeight: 600, color: "#F3B27A" }}>Cómo lo hice</p>
              <p style={{ fontFamily: SANS, fontSize: 19, lineHeight: 1.45, color: "#F1ECE2", marginTop: 4 }}>
                Por subcategoría, en las matrices: <b>1</b> comparé directivas, docentes y documentos · <b>2</b> marqué coincidencias y tensiones · <b>3</b> las interpreté desde el marco teórico y los antecedentes.
              </p>
            </div>
          </R>
          <div style={{ marginTop: 4 }}>
            <Evidencia items={s.evidencia} d={2.6} corto />
          </div>
        </div>
      </div>
    </div>
  );
}

function Contexto() {
  const datos = [
    ["Zona sudeste de Salta", "Barrio Libertad, contexto de vulnerabilidad social"],
    ["62 docentes", "Escuela primaria pública"],
    ["Recursos escasos", "Equipos antiguos, un proyector compartido"],
    ["Conectividad inestable", "Y robos que obligan a volver a empezar"],
  ];
  return (
    <>
      <div className="absolute overflow-hidden" style={{ left: 0, top: 0, width: 720, height: 900 }}>
        <img src={`${FOTO}/figura-mapa.jpg`} alt="" className="absolute" style={{ width: 2309, height: 1320, left: -1152, top: -416, maxWidth: "none", objectFit: "cover", animation: "d-kb 14s ease-out both", transformOrigin: "1512px 936px" }} />
        <span className="absolute" style={{ left: 340, top: 500, width: 40, height: 40, borderRadius: "50%", border: `4px solid ${C.naranja}`, animation: "d-pulse 2s ease-out infinite" }} />
        <div className="absolute" style={{ left: 0, right: 0, bottom: 0, height: 220, background: "linear-gradient(0deg, rgba(15,20,35,.8), rgba(15,20,35,0))" }} />
        <Polaroid src={`${DEF}/lateral.jpg`} d={0.9} rot={-3} w={260} h={120} pie="Vista lateral" style={{ left: 40, top: 50 }} />
        <R d={0.4} className="absolute" style={{ left: 44, bottom: 50 }}>
          <p style={{ fontFamily: SANS, fontSize: 18, letterSpacing: "0.24em", textTransform: "uppercase", color: "#F3B27A", fontWeight: 700 }}>Ubicación</p>
          <p style={{ fontFamily: SERIF, fontSize: 40, color: "#fff", fontWeight: 600 }}>Barrio Libertad · Salta</p>
        </R>
      </div>
      <div className="absolute" style={{ left: 800, top: 90, width: 700 }}>
        <Kicker>Introducción · El contexto</Kicker>
        <div style={{ height: 22 }} />
        <Titulo size={58}>Escuela N.º 4774 «General Juan José Valle»</Titulo>
        <div className="grid grid-cols-2" style={{ gap: 18, marginTop: 34 }}>
          {datos.map(([t, d], k) => (
            <R key={t} d={0.45 + k * 0.14} a="d-pop">
              <div style={{ background: "#fff", borderRadius: 20, padding: "20px 22px", height: 142, boxShadow: "0 8px 24px rgba(23,33,59,.07)" }}>
                <p style={{ fontFamily: SERIF, fontSize: 28, fontWeight: 600, color: [C.naranja, C.verde, C.azul, C.tinta].at(k) }}>{t}</p>
                <p style={{ fontFamily: SANS, fontSize: 19, lineHeight: 1.4, color: C.suave, marginTop: 6 }}>{d}</p>
              </div>
            </R>
          ))}
        </div>
        <R d={1.1}>
          <blockquote style={{ marginTop: 30, borderLeft: `5px solid ${C.naranja}`, paddingLeft: 22 }}>
            <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 25, lineHeight: 1.4, color: C.tinta }}>
              «La escuela cumple una función social importante; cuando hay que incorporar recursos tecnológicos, siempre pensamos en la realidad de las familias.»
            </p>
            <p style={{ fontFamily: SANS, fontSize: 18, color: C.suave, marginTop: 8 }}>— Vicedirectora</p>
          </blockquote>
        </R>
      </div>
    </>
  );
}

function Objetivos() {
  const esp = [
    ["Describir", "las estrategias de la gestión para incorporar las TIC", "¿Qué estrategias desarrolla la gestión para incorporar las TIC?", C.verde],
    ["Identificar", "las dificultades y cómo las aborda el equipo directivo", "¿Qué dificultades surgen y cómo son abordadas?", C.naranja],
    ["Explorar", "los desafíos y oportunidades desde la mirada directiva", "¿Qué desafíos y oportunidades emergen?", C.azul],
  ];
  return (
    <div className="absolute" style={{ left: 110, top: 90, width: 1380 }}>
      <Kicker>Introducción · Objetivos y preguntas</Kicker>
      <div style={{ height: 24 }} />
      <Titulo>Objetivos y preguntas</Titulo>
      <R d={0.35} a="d-pop">
        <div className="flex items-center" style={{ marginTop: 36, background: C.tinta, color: "#fff", borderRadius: 28, padding: "28px 44px", gap: 36 }}>
          <span style={{ fontFamily: SERIF, fontSize: 68, fontWeight: 700, color: "#F3B27A", lineHeight: 1 }}>Analizar</span>
          <div>
            <p style={{ fontFamily: SANS, fontSize: 17, letterSpacing: "0.2em", textTransform: "uppercase", color: "#F3B27A", fontWeight: 700 }}>Objetivo general</p>
            <p style={{ fontFamily: SERIF, fontSize: 32, lineHeight: 1.25, marginTop: 4 }}>el rol de la gestión directiva en la promoción de las TIC · ciclo 2025</p>
            <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 23, lineHeight: 1.3, marginTop: 8, color: "#E4DDD0" }}>¿Cuál es el rol de la gestión directiva en la promoción de las TIC?</p>
          </div>
        </div>
      </R>
      <R d={0.6} a="d-fade">
        <div className="flex justify-around" style={{ height: 40 }}>
          {[0, 1, 2].map((k) => (
            <span key={k} style={{ width: 3, height: 40, background: C.linea }} />
          ))}
        </div>
      </R>
      <div className="grid grid-cols-3" style={{ gap: 24 }}>
        {esp.map(([v, t, q, c], k) => (
          <R key={v} d={0.75 + k * 0.17}>
            <div style={{ background: "#fff", borderRadius: 24, padding: "24px 28px", height: 330, boxShadow: "0 10px 30px rgba(23,33,59,.07)", borderTop: `6px solid ${c}`, display: "flex", flexDirection: "column" }}>
              <p style={{ fontFamily: SANS, fontSize: 16, color: C.suave, fontWeight: 700, letterSpacing: "0.14em" }}>ESPECÍFICO {k + 1}</p>
              <p style={{ fontFamily: SERIF, fontSize: 44, fontWeight: 700, color: c, marginTop: 4 }}>{v}</p>
              <p style={{ fontFamily: SANS, fontSize: 22, lineHeight: 1.4, color: C.tinta, marginTop: 6 }}>{t}</p>
              <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 21, lineHeight: 1.35, color: C.tinta, marginTop: "auto", background: C.papel, borderRadius: 14, padding: "12px 16px" }}>
                <span style={{ color: c, fontWeight: 700, fontStyle: "normal" }}>? </span>
                {q}
              </p>
            </div>
          </R>
        ))}
      </div>
    </div>
  );
}

function Metodo() {
  const datos = [
    ["Enfoque", "Cualitativo, con apoyo de datos cuantitativos descriptivos"],
    ["Estrategia", "Estudio de caso · corte transversal (2025)"],
    ["Alcance", "Exploratorio-descriptivo"],
    ["Unidad de análisis", "La gestión directiva de la Escuela"],
    ["Muestreo", "Intencional (Yuni y Urbano, 2020)"],
  ];
  const fuentes = [
    { n: "2", t: "Entrevistas", d: "Directora y vicedirectora", a: "Profundidad", c: C.naranja },
    { n: "15", t: "Encuestas a docentes", d: "De distintos ciclos, sobre 62", a: "Amplitud", c: C.verde },
    { n: "5", t: "Documentos", d: "PEI · PCI · actas · Plan de Mejora", a: "Registro institucional", c: C.azul, fotos: ["act-02", "pci-01"] },
  ];
  return (
    <div className="absolute" style={{ left: 110, top: 90, width: 1380 }}>
      <Kicker>Metodología</Kicker>
      <div style={{ height: 24 }} />
      <Titulo>Marco metodológico</Titulo>
      <div className="flex" style={{ gap: 40, marginTop: 30 }}>
        <div style={{ width: 560 }}>
          {datos.map(([t, d], k) => (
            <R key={t} d={0.35 + k * 0.12} a="d-left">
              <div style={{ borderBottom: `1.5px solid ${C.linea}`, padding: "11px 0" }}>
                <p style={{ fontFamily: SANS, fontSize: 16, letterSpacing: "0.18em", textTransform: "uppercase", color: C.naranja, fontWeight: 700 }}>{t}</p>
                <p style={{ fontFamily: SERIF, fontSize: 26, color: C.tinta, marginTop: 2 }}>{d}</p>
              </div>
            </R>
          ))}
        </div>
        <div className="flex flex-col" style={{ gap: 18, flex: 1 }}>
          {fuentes.map((f, k) => (
            <R key={f.t} d={0.7 + k * 0.18} a="d-pop">
              <div className="flex items-center" style={{ gap: 26, background: "#fff", borderRadius: 24, padding: "20px 30px", boxShadow: "0 10px 30px rgba(23,33,59,.08)", borderLeft: `8px solid ${f.c}` }}>
                <span style={{ fontFamily: SERIF, fontSize: 76, fontWeight: 700, color: f.c, width: 110, textAlign: "center", lineHeight: 1 }}>{f.n}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontFamily: SANS, fontSize: 15, letterSpacing: "0.18em", textTransform: "uppercase", color: f.c, fontWeight: 700 }}>{f.a}</p>
                  <p style={{ fontFamily: SERIF, fontSize: 30, fontWeight: 600, color: C.tinta }}>{f.t}</p>
                  <p style={{ fontFamily: SANS, fontSize: 20, color: C.suave, marginTop: 2 }}>{f.d}</p>
                </div>
                {f.fotos && (
                  <div className="flex" style={{ gap: 8 }}>
                    {f.fotos.map((x, j) => (
                      <img key={x} src={`${DEF}/${x}.jpg`} alt="" style={{ width: 70, height: 70, objectFit: "cover", borderRadius: 10, transform: `rotate(${j ? 4 : -4}deg)`, boxShadow: "0 6px 14px rgba(23,33,59,.2)" }} />
                    ))}
                  </div>
                )}
              </div>
            </R>
          ))}
        </div>
      </div>
      <R d={1.3}>
        <div className="flex items-center flex-wrap" style={{ gap: 12, marginTop: 30 }}>
          <span style={{ fontFamily: SANS, fontSize: 18, fontWeight: 700, color: C.suave, letterSpacing: "0.14em", textTransform: "uppercase" }}>Los tres instrumentos, en 4 bloques:</span>
          {["Rol", "Estrategias", "Dificultades", "Oportunidades"].map((b, j) => (
            <span key={b} style={{ fontFamily: SANS, fontSize: 20, fontWeight: 700, color: "#fff", background: [C.tinta, C.verde, C.naranja, C.azul].at(j), borderRadius: 999, padding: "7px 18px", animation: `d-pop .5s ease-out ${1.4 + j * 0.1}s both` }}>{b}</span>
          ))}
        </div>
      </R>
    </div>
  );
}

function Operacionalizacion({ s }) {
  const navigate = useNavigate();
  const pasos = [
    ["Objetivo", "Describir las estrategias…", C.tinta],
    ["Categoría", "Estrategias", C.naranja],
    ["Subcategoría", "Formación docente", C.verde],
    ["Indicador", "Fomenta la capacitación", C.azul],
  ];
  const instrumentos = [
    ["Entrevista · pregunta 5", "¿Cómo organizan tiempos y recursos para la formación docente?", C.naranja, "/instrumentos/entrevista", "Ver guía de entrevista"],
    ["Encuesta · ítem 5 (1 a 5)", "«El equipo directivo fomenta la capacitación en TIC.»", C.verde, "/instrumentos/encuesta", "Ver guía de encuesta"],
    ["Análisis documental", "Decisiones del equipo directivo sobre TIC en actas y proyectos.", C.azul, "/instrumentos/documental", "Ver guía de análisis documental"],
  ];
  const red = [
    ["1 · Codificar", "Categoría + quién lo dice", C.verde],
    ["2 · Reducir", "4 bloques → 3 categorías", C.azul],
    ["3 · Ordenar", "2 matrices en los anexos", C.naranja],
  ];
  const rotulo = (txt, color, extra = {}) => (
    <p style={{ fontFamily: SANS, fontSize: 17, letterSpacing: "0.2em", textTransform: "uppercase", color, fontWeight: 700, ...extra }}>{txt}</p>
  );
  return (
    <div className="absolute" style={{ left: 110, top: 80, width: 1380 }}>
      <Kicker>Metodología · Operacionalización y reducción</Kicker>
      <div style={{ height: 18 }} />
      <Titulo size={70}>Del objetivo a la categoría</Titulo>
      {rotulo("Antes del campo · construcción de los instrumentos (con apoyo de Atlas.ti)", C.naranja, { marginTop: 24 })}
      <div className="flex items-stretch" style={{ marginTop: 10 }}>
        {pasos.map(([t, d, c], k) => (
          <div key={t} className="flex items-center" style={{ flex: 1 }}>
            <R d={0.4 + k * 0.15} a="d-pop" style={{ flex: 1 }}>
              <div style={{ background: "#fff", color: C.tinta, borderRadius: 18, padding: "12px 20px", height: 92, boxShadow: "0 10px 30px rgba(23,33,59,.08)", borderTop: `6px solid ${c === C.tinta ? C.naranja : c}` }}>
                <p style={{ fontFamily: SERIF, fontSize: 26, fontWeight: 600 }}>{t}</p>
                <p style={{ fontFamily: SANS, fontSize: 19, lineHeight: 1.3, marginTop: 4, opacity: 0.85 }}>{d}</p>
              </div>
            </R>
            {k < pasos.length - 1 && (
              <R d={0.5 + k * 0.15} a="d-fade">
                <span style={{ fontSize: 32, color: C.naranja, padding: "0 8px" }}>→</span>
              </R>
            )}
          </div>
        ))}
      </div>
      <R d={1.0} a="d-fade">
        <p style={{ fontFamily: SANS, fontSize: 19, color: C.suave, marginTop: 14 }}>
          <span style={{ color: C.naranja, fontWeight: 700 }}>↓</span> Un mismo indicador, en los tres instrumentos
        </p>
      </R>
      <div className="grid grid-cols-3" style={{ gap: 20, marginTop: 10 }}>
        {instrumentos.map(([t, d, c, href, ver], k) => (
          <R key={t} d={1.15 + k * 0.15} a="d-up">
            <a
              href={href}
              onClick={(ev) => abrirEvidencia(ev, href, navigate)}
              className="flex flex-col transition hover:-translate-y-0.5"
              style={{ background: C.tinta, borderRadius: 18, padding: "14px 22px", height: 128, boxShadow: "0 10px 30px rgba(23,33,59,.12)", borderTop: `6px solid ${c}`, textDecoration: "none" }}
            >
              <p style={{ fontFamily: SANS, fontSize: 15, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 700, color: "#F3B27A" }}>{t}</p>
              <p style={{ fontFamily: SERIF, fontSize: 22, lineHeight: 1.3, color: "#F7F3EA", marginTop: 6 }}>{d}</p>
              <p style={{ fontFamily: SANS, fontSize: 16, fontWeight: 700, color: "#9FE0D3", marginTop: "auto" }}>◉ {ver} ↗</p>
            </a>
          </R>
        ))}
      </div>
      <div className="flex items-baseline" style={{ gap: 18, marginTop: 28 }}>
        {rotulo("Después del campo · reducción de datos", C.verde)}
        <R d={1.7} a="d-fade">
          <p style={{ fontFamily: SERIF, fontSize: 24, color: C.tinta }}>
            <b style={{ color: C.naranja }}>3</b> categorías · <b style={{ color: C.naranja }}>9</b> subcategorías · <b style={{ color: C.naranja }}>2</b> matrices
          </p>
        </R>
      </div>
      <div className="grid grid-cols-3" style={{ gap: 20, marginTop: 10 }}>
        {red.map(([t, d, c], k) => (
          <R key={t} d={1.8 + k * 0.15} a="d-left">
            <div style={{ background: "#fff", borderRadius: 18, padding: "12px 22px", height: 84, boxShadow: "0 8px 24px rgba(23,33,59,.07)", borderLeft: `8px solid ${c}` }}>
              <p style={{ fontFamily: SERIF, fontSize: 24, fontWeight: 600, color: c }}>{t}</p>
              <p style={{ fontFamily: SANS, fontSize: 20, lineHeight: 1.3, color: C.tinta, marginTop: 2 }}>{d}</p>
            </div>
          </R>
        ))}
      </div>
      <div style={{ marginTop: 14 }}>
        <Evidencia items={s.evidencia} d={2.3} corto />
      </div>
    </div>
  );
}

const ENCUESTA = [
  ["Falta de infraestructura", 11],
  ["Conectividad limitada", 10],
  ["Resistencia al cambio", 3],
  ["Falta de acuerdos", 3],
  ["Falta de tiempo", 2],
  ["Formación insuficiente", 2],
];

function GraficoEncuesta() {
  return (
    <div className="absolute" style={{ left: 0, top: 0, width: 620, height: 900, background: C.tinta, padding: "84px 52px 0 56px" }}>
      <R d={0.2}>
        <p style={{ fontFamily: SANS, fontSize: 17, letterSpacing: "0.24em", textTransform: "uppercase", color: "#F3B27A", fontWeight: 700 }}>Encuesta a docentes · n = 15</p>
        <p style={{ fontFamily: SERIF, fontSize: 34, lineHeight: 1.2, color: "#fff", marginTop: 10, fontWeight: 600 }}>¿Qué limita más el uso de TIC en la escuela?</p>
        <p style={{ fontFamily: SANS, fontSize: 17, color: "#B9BFCC", marginTop: 6 }}>Hasta 2 opciones por docente · Fuente: Anexo, ítems 6 y 8</p>
      </R>
      <div className="flex flex-col" style={{ gap: 14, marginTop: 30 }}>
        {ENCUESTA.map(([t, n], k) => {
          const pct = Math.round((n / 15) * 100);
          const fuerte = k < 2;
          return (
            <div key={t}>
              <div className="flex justify-between" style={{ fontFamily: SANS, fontSize: 20, color: fuerte ? "#fff" : "#B9BFCC", fontWeight: fuerte ? 700 : 500 }}>
                <span>{t}</span>
                <span>{pct} %</span>
              </div>
              <div style={{ height: 18, background: "rgba(255,255,255,.08)", borderRadius: 6, marginTop: 6, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${pct}%`, background: fuerte ? C.naranja : "#7F8BA3", borderRadius: 6, transformOrigin: "left", animation: `d-line .9s cubic-bezier(.2,.7,.2,1) ${0.5 + k * 0.12}s both` }} />
              </div>
            </div>
          );
        })}
      </div>
      <R d={1.4}>
        <div className="flex items-baseline" style={{ gap: 16, marginTop: 40, borderTop: "1.5px solid rgba(255,255,255,.18)", paddingTop: 22 }}>
          <span style={{ fontFamily: SERIF, fontSize: 64, fontWeight: 700, color: "#F3B27A", lineHeight: 1, whiteSpace: "nowrap" }}>60 %</span>
          <span style={{ fontFamily: SANS, fontSize: 21, lineHeight: 1.35, color: "#E4DDD0" }}>considera insuficiente el tiempo para planificar con TIC</span>
        </div>
      </R>
    </div>
  );
}

function Hallazgo({ s }) {
  return (
    <>
      {s.grafico ? (
        <GraficoEncuesta />
      ) : (
        <>
          <Foto src={s.foto} style={{ left: 0, top: 0, width: 620, height: 900 }} />
          <div className="absolute" style={{ left: 0, top: 0, width: 620, height: 900, background: "linear-gradient(0deg, rgba(15,20,35,.75), rgba(15,20,35,0) 55%)" }} />
          <R d={0.3} className="absolute" style={{ left: 56, bottom: 110 }}>
            <p style={{ fontFamily: SERIF, fontSize: 120, fontWeight: 700, color: "#fff", lineHeight: 1, opacity: 0.95 }}>{s.num.split(" ").at(1)}</p>
            <p style={{ fontFamily: SANS, fontSize: 20, letterSpacing: "0.3em", textTransform: "uppercase", color: "#F3B27A", fontWeight: 700 }}>Hallazgo</p>
          </R>
        </>
      )}
      <div className="absolute" style={{ left: 700, top: 80, width: 810 }}>
        <Kicker>{s.grafico ? `${s.num} · ${s.seccion.split(" · ").at(1)}` : s.seccion}</Kicker>
        <div style={{ height: 20 }} />
        <Titulo size={56}>{s.titulo}</Titulo>
        <div className="flex flex-col" style={{ gap: 10, marginTop: 24 }}>
          {s.puntos.map((p, k) => (
            <R key={p} d={0.45 + k * 0.16} a="d-left">
              <div className="flex" style={{ gap: 16 }}>
                <span style={{ width: 13, height: 13, borderRadius: 4, background: C.naranja, marginTop: 13, flexShrink: 0 }} />
                <p style={{ fontFamily: SANS, fontSize: 25, lineHeight: 1.4, color: C.tinta }}>{p}</p>
              </div>
            </R>
          ))}
        </div>
        {s.voz && (
          <R d={0.95}>
            <blockquote style={{ marginTop: 24, background: "#fff", borderRadius: 20, padding: "18px 26px", borderLeft: `6px solid ${C.naranja}`, boxShadow: "0 8px 24px rgba(23,33,59,.07)" }}>
              <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 24, lineHeight: 1.4, color: C.tinta }}>«{s.voz.texto}»</p>
              <p style={{ fontFamily: SANS, fontSize: 17, color: C.suave, marginTop: 6 }}>— {s.voz.fuente} · entrevista</p>
            </blockquote>
          </R>
        )}
        {s.lectura && (
          <R d={1.25}>
            <div style={{ marginTop: 20 }}>
              <p style={{ fontFamily: SANS, fontSize: 16, letterSpacing: "0.2em", textTransform: "uppercase", color: C.verde, fontWeight: 700 }}>A la luz de</p>
              <div className="flex flex-col" style={{ gap: 6, marginTop: 8 }}>
                {s.lectura.map((l) => (
                  <p key={l.autor} style={{ fontFamily: SANS, fontSize: 21, lineHeight: 1.35, color: C.tinta }}>
                    <b style={{ color: C.verde }}>{l.autor}</b> — {l.idea}
                  </p>
                ))}
              </div>
            </div>
          </R>
        )}
        <div style={{ marginTop: 20 }}>
          <Evidencia items={s.evidencia} d={1.5} corto />
        </div>
      </div>
    </>
  );
}

function Conclusion({ s }) {
  const sombra = "0 2px 14px rgba(0,0,0,.55)";
  const ejes = [
    ["Objetivo general · Rol", "Media entre lo material y lo pedagógico y decide de manera situada: promover es más que incorporar.", "#F3B27A"],
    ["Específico 1 · Estrategias", "Acompaña de forma gradual, organiza los recursos compartidos y promueve el trabajo entre pares.", "#9FE0D3"],
    ["Específicos 2 y 3 · Desafíos y oportunidades", "Ante la escasez, prioriza lo viable y convierte los obstáculos en oportunidades de colaboración.", "#A9C1F0"],
  ];
  return (
    <>
      <Foto src={s.foto} style={{ inset: 0 }} oscuro={0.82} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(12,16,30,.55), rgba(12,16,30,.15))" }} />
      <div className="absolute" style={{ left: 110, top: 80, width: 1380, textShadow: sombra }}>
        <Kicker color="#F3B27A">Conclusiones</Kicker>
        <Titulo size={78} color="#fff" d={0.25} style={{ marginTop: 22 }}>
          La gestión directiva, <span style={{ color: "#F3B27A", fontStyle: "italic" }}>en el centro</span>
        </Titulo>
        <div className="grid grid-cols-3" style={{ gap: 22, marginTop: 30 }}>
          {ejes.map(([t, d, c], k) => (
            <R key={t} d={0.6 + k * 0.18} a="d-pop">
              <div style={{ background: "rgba(12,16,30,.72)", borderTop: `6px solid ${c}`, borderRadius: 22, padding: "20px 24px", height: 208, textShadow: "none" }}>
                <p style={{ fontFamily: SANS, fontSize: 16, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 700, color: c }}>{t}</p>
                <p style={{ fontFamily: SERIF, fontSize: 26, lineHeight: 1.35, color: "#fff", marginTop: 10 }}>{d}</p>
              </div>
            </R>
          ))}
        </div>
        <R d={1.25}>
          <p style={{ fontFamily: SERIF, fontSize: 28, lineHeight: 1.4, color: "#fff", marginTop: 28, maxWidth: 1240 }}>
            <b style={{ color: "#F3B27A", fontStyle: "italic" }}>Resiliencia institucional:</b> una fortaleza de la gestión, sin naturalizar las desigualdades que la hacen necesaria.
          </p>
        </R>
        <R d={1.5}>
          <div className="flex items-center flex-wrap" style={{ gap: 12, marginTop: 22 }}>
            <span style={{ fontFamily: SANS, fontSize: 16, fontWeight: 700, color: "#F3B27A", letterSpacing: "0.14em", textTransform: "uppercase", marginRight: 6 }}>Aportes para la gestión</span>
            {["Fortalecer el PEI", "Redes entre escuelas", "Alianzas", "Políticas públicas"].map((t) => (
              <span key={t} style={{ fontFamily: SANS, fontSize: 20, fontWeight: 600, color: "#fff", background: "rgba(12,16,30,.72)", border: "1.5px solid rgba(255,255,255,.35)", borderRadius: 999, padding: "7px 18px", textShadow: "none" }}>{t}</span>
            ))}
          </div>
        </R>
        <R d={1.8}>
          <div className="flex" style={{ gap: 40, marginTop: 30, borderTop: "1.5px solid rgba(255,255,255,.3)", paddingTop: 20 }}>
            {[
              ["Líneas futuras", "La mirada de estudiantes y familias · la sostenibilidad en el tiempo."],
            ].map(([t, d]) => (
              <p key={t} style={{ flex: 1, fontFamily: SANS, fontSize: 21, lineHeight: 1.4, color: "#fff" }}>
                <b style={{ color: "#F3B27A", letterSpacing: "0.14em", textTransform: "uppercase", fontSize: 16, display: "block" }}>{t}</b>
                {d}
              </p>
            ))}
          </div>
        </R>
      </div>
    </>
  );
}

function Llegar({ jugando, setJugando }) {
  const ref = useRef(null);
  const [hayVideo, setHayVideo] = useState(null);
  const [fin, setFin] = useState(false);

  useEffect(() => {
    fetch(VIDEO, { method: "HEAD" })
      .then((r) => setHayVideo(r.ok && (r.headers.get("content-type") || "").includes("video")))
      .catch(() => setHayVideo(false));
  }, []);

  const play = () => {
    setFin(false);
    setJugando(true);
    const v = ref.current;
    if (v) {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
  };

  return (
    <>
      <div className="absolute inset-0" style={{ background: "#0B1020" }} />
      {hayVideo && (
        <video
          ref={ref}
          src={VIDEO}
          preload="auto"
          playsInline
          onEnded={() => {
            setFin(true);
            setJugando(false);
          }}
          className="absolute inset-0 w-full h-full"
          style={{ objectFit: "contain", opacity: jugando || fin ? 1 : 0, transition: "opacity .8s" }}
        />
      )}
      {!jugando && !fin && (
        <>
          <Foto src="figura-mapa.jpg" style={{ inset: 0 }} oscuro={0.72} />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ padding: 80 }}>
            <Kicker color="#F3B27A">Cierre</Kicker>
            <Titulo size={110} color="#fff" d={0.25} style={{ marginTop: 24 }}>
              Cómo llegar
            </Titulo>
            <R d={0.55}>
              <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 36, color: "#E4DDD0", marginTop: 18 }}>
                Del planeta al Barrio Libertad
              </p>
            </R>
            <R d={0.9} a="d-pop">
              {hayVideo === false ? (
                <Link
                  to="/cierre"
                  style={{ display: "inline-block", marginTop: 56, fontFamily: SANS, fontSize: 28, fontWeight: 700, color: C.tinta, background: "#F3B27A", borderRadius: 999, padding: "20px 44px" }}
                >
                  ▶ Ver el recorrido
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    play();
                  }}
                  style={{ marginTop: 56, width: 150, height: 150, borderRadius: "50%", background: "#F3B27A", color: C.tinta, fontSize: 56, boxShadow: "0 0 0 14px rgba(243,178,122,.25)", animation: "d-float 2.6s ease-in-out infinite" }}
                  aria-label="Reproducir el video"
                >
                  ▶
                </button>
              )}
            </R>
          </div>
        </>
      )}
      {fin && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            play();
          }}
          className="absolute"
          style={{ right: 40, bottom: 40, fontFamily: SANS, fontSize: 20, color: "#fff", border: "1.5px solid #ffffff66", borderRadius: 999, padding: "10px 22px", background: "rgba(0,0,0,.35)" }}
        >
          ↺ Ver de nuevo
        </button>
      )}
    </>
  );
}

/* ---------------------------------------------------------- */
/*  ESCENARIO 16:9 Y NAVEGACIÓN                               */
/* ---------------------------------------------------------- */

/* Escala la diapositiva (1600×900) a la pantalla.
   En celular vertical deja lugar abajo para la barra de controles. */
const BARRA = 84;
function useEscala() {
  const medir = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const tactil = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    const retrato = tactil && h > w;
    const alto = retrato ? h - BARRA : h;
    return { escala: Math.min(w / 1600, alto / 900), retrato, tactil, centroY: alto / 2 };
  };
  const [m, setM] = useState(() =>
    typeof window === "undefined" ? { escala: 1, retrato: false, tactil: false, centroY: 450 } : medir()
  );
  useEffect(() => {
    const f = () => setM(medir());
    f();
    window.addEventListener("resize", f);
    window.addEventListener("orientationchange", f);
    return () => {
      window.removeEventListener("resize", f);
      window.removeEventListener("orientationchange", f);
    };
  }, []);
  return m;
}

/* Pantalla completa; en celulares Android intenta además girar a horizontal. */
function pantallaCompleta() {
  if (document.fullscreenElement) {
    document.exitFullscreen?.();
    return;
  }
  const p = document.documentElement.requestFullscreen?.();
  p?.then(() => screen.orientation?.lock?.("landscape").catch(() => {})).catch(() => {});
}

function cargarFuentes() {
  if (document.getElementById("fuentes-defensa")) return;
  const l = document.createElement("link");
  l.id = "fuentes-defensa";
  l.rel = "stylesheet";
  l.href =
    "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700&family=Inter:wght@400;600;700&display=swap";
  document.head.appendChild(l);
}

function Diapositiva({ s, jugando, setJugando }) {
  const oscura = ["problema", "conclusion", "llegar"].includes(s.tipo);
  return (
    <div className="absolute inset-0" style={{ background: oscura ? "#0B1020" : C.papel }}>
      {s.tipo === "portada" && <Portada />}
      {s.tipo === "contexto" && <Contexto />}
      {s.tipo === "problema" && <Problema s={s} />}
      {s.tipo === "objetivos" && <Objetivos />}
      {s.tipo === "metodo" && <Metodo />}
      {s.tipo === "operacionalizacion" && <Operacionalizacion s={s} />}
      {s.tipo === "triangulacion" && <Triangulacion s={s} />}
      {s.tipo === "hallazgo" && <Hallazgo s={s} />}
      {s.tipo === "conclusion" && <Conclusion s={s} />}
      {s.tipo === "llegar" && <Llegar jugando={jugando} setJugando={setJugando} />}
    </div>
  );
}

function Notas({ s, i, total, compacto = false }) {
  return (
    <div style={{ fontFamily: SANS, color: C.tinta }}>
      <p style={{ fontSize: 13, letterSpacing: "0.18em", textTransform: "uppercase", color: C.naranja, fontWeight: 700 }}>
        {i + 1} / {total} · {s.seccion} · ⏱ {s.min} min{s.opcional ? " · se puede abreviar" : ""}
      </p>
      <p style={{ fontFamily: SERIF, fontSize: compacto ? 22 : 28, fontWeight: 600, marginTop: 4 }}>{s.titulo}</p>
      <p style={{ fontSize: 12, letterSpacing: "0.16em", textTransform: "uppercase", color: C.suave, fontWeight: 700, marginTop: 16 }}>Guion</p>
      <ul style={{ marginTop: 6, paddingLeft: 18, listStyle: "disc" }}>
        {s.notas.guion.map((g) => (
          <li key={g} style={{ fontSize: compacto ? 15 : 19, lineHeight: 1.5, marginTop: 6 }}>{g}</li>
        ))}
      </ul>
      {s.notas.teoria.length > 0 && (
        <>
          <p style={{ fontSize: 12, letterSpacing: "0.16em", textTransform: "uppercase", color: C.suave, fontWeight: 700, marginTop: 18 }}>Teoría para mencionar</p>
          <div style={{ marginTop: 6 }}>
            {s.notas.teoria.map((t) => (
              <p key={t.autor} style={{ fontSize: compacto ? 15 : 18, lineHeight: 1.5, marginTop: 6 }}>
                <b style={{ color: C.verde }}>{t.autor}:</b> {t.idea}
              </p>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* Ventana del presentador: /defensa?modo=presentador */
function Presentador() {
  const [i, setI] = useState(0);
  const [inicio] = useState(() => Date.now());
  const [ahora, setAhora] = useState(Date.now());
  const canal = useRef(null);

  useEffect(() => {
    cargarFuentes();
    const ch = new BroadcastChannel(CANAL);
    ch.onmessage = (e) => typeof e.data?.i === "number" && setI(e.data.i);
    ch.postMessage({ cmd: "hola" });
    canal.current = ch;
    const t = setInterval(() => setAhora(Date.now()), 1000);
    return () => {
      ch.close();
      clearInterval(t);
    };
  }, []);

  const enviar = useCallback((cmd) => canal.current?.postMessage({ cmd }), []);

  useEffect(() => {
    const onKey = (e) => {
      if (["ArrowRight", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        enviar("sig");
      }
      if (["ArrowLeft", "PageUp"].includes(e.key)) enviar("ant");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enviar]);

  const seg = Math.floor((ahora - inicio) / 1000);
  const meta = Math.round(SLIDES.slice(0, i).reduce((t, x) => t + x.min, 0) * 60);
  const mmss = (v) => `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
  const sig = SLIDES.at(Math.min(i + 1, SLIDES.length - 1));

  return (
    <div className="min-h-screen" style={{ background: C.papel, padding: 28 }}>
      <div className="flex items-center justify-between" style={{ fontFamily: SANS, color: C.tinta }}>
        <p style={{ fontWeight: 700, fontSize: 18 }}>Modo presentador</p>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontFamily: SERIF, fontSize: 36, fontWeight: 600, color: seg > meta + 90 ? C.naranja : C.tinta }}>{mmss(seg)}</p>
          <p style={{ fontFamily: SANS, fontSize: 13, color: C.suave }}>ideal al llegar a esta diapositiva: {mmss(meta)} · total 25-30 min</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => enviar("ant")} style={{ fontSize: 18, padding: "8px 18px", borderRadius: 999, border: `1.5px solid ${C.linea}`, background: "#fff" }}>← Anterior</button>
          <button type="button" onClick={() => enviar("sig")} style={{ fontSize: 18, padding: "8px 18px", borderRadius: 999, background: C.tinta, color: "#fff" }}>Siguiente →</button>
        </div>
      </div>
      <div style={{ background: "#fff", borderRadius: 20, padding: 28, marginTop: 20, boxShadow: "0 8px 24px rgba(23,33,59,.07)" }}>
        <Notas s={SLIDES.at(i)} i={i} total={SLIDES.length} />
      </div>
      {i < SLIDES.length - 1 && (
        <p style={{ fontFamily: SANS, color: C.suave, marginTop: 16, fontSize: 16 }}>
          Siguiente: <b style={{ color: C.tinta }}>{sig.titulo}</b>
        </p>
      )}
    </div>
  );
}

function BotonTactil({ children, onClick, desactivado = false, etiqueta, flotante = false, style }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      disabled={desactivado}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onTouchEnd={(e) => e.stopPropagation()}
      className={flotante ? "fixed" : ""}
      style={{
        width: 56,
        height: 56,
        borderRadius: 999,
        border: "none",
        fontSize: 22,
        color: "#fff",
        background: flotante ? "rgba(11,16,32,.55)" : "rgba(255,255,255,.1)",
        opacity: desactivado ? 0.3 : 1,
        zIndex: 40,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function Presentacion() {
  const { escala, retrato, tactil, centroY } = useEscala();
  const toque = useRef(null);
  const [i, setI] = useState(() => {
    try {
      const v = Number(sessionStorage.getItem("defensa-slide"));
      return Number.isFinite(v) && v >= 0 && v < SLIDES.length ? v : 0;
    } catch {
      return 0;
    }
  });
  const [notas, setNotas] = useState(false);
  const [jugando, setJugando] = useState(false);
  const canal = useRef(null);
  const iRef = useRef(i);
  const total = SLIDES.length;

  const ir = useCallback((n) => {
    setJugando(false);
    setI(() => Math.max(0, Math.min(total - 1, n)));
  }, [total]);
  const sig = useCallback(() => setI((v) => { setJugando(false); return Math.min(total - 1, v + 1); }), [total]);
  const ant = useCallback(() => setI((v) => { setJugando(false); return Math.max(0, v - 1); }), []);

  useEffect(() => {
    try {
      sessionStorage.removeItem("defensa-origen");
    } catch {
      /* sin almacenamiento */
    }
  }, []);

  useEffect(() => {
    cargarFuentes();
    let ch = null;
    try {
      ch = new BroadcastChannel(CANAL);
      ch.onmessage = (e) => {
        if (e.data?.cmd === "sig") sig();
        if (e.data?.cmd === "ant") ant();
        if (e.data?.cmd === "hola") ch.postMessage({ i: iRef.current });
      };
      canal.current = ch;
    } catch {
      /* navegador sin BroadcastChannel */
    }
    return () => ch?.close();
  }, [sig, ant]);

  useEffect(() => {
    iRef.current = i;
    canal.current?.postMessage({ i });
    try {
      sessionStorage.setItem("defensa-slide", String(i));
    } catch {
      /* sin almacenamiento */
    }
  }, [i]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === "INPUT") return;
      if (["ArrowRight", "PageDown"].includes(e.key) || (e.key === " " && !jugando)) {
        e.preventDefault();
        sig();
      } else if (["ArrowLeft", "PageUp"].includes(e.key)) ant();
      else if (e.key === "Home") ir(0);
      else if (e.key === "End") ir(total - 1);
      else if (e.key.toLowerCase() === "n") setNotas((v) => !v);
      else if (e.key.toLowerCase() === "f") pantallaCompleta(); else if (e.key.toLowerCase() === "p") {
        window.open(`${window.location.pathname}?modo=presentador`, "presentador", "width=900,height=760");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sig, ant, ir, total, jugando]);

  const s = SLIDES.at(i);
  const oscura = ["problema", "conclusion", "llegar"].includes(s.tipo);

  return (
    <div
      className="fixed inset-0 overflow-hidden select-none"
      style={{ background: "#0B1020", touchAction: "pan-y" }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        toque.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        const ini = toque.current;
        toque.current = null;
        if (!ini || jugando) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - ini.x;
        const dy = t.clientY - ini.y;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) (dx < 0 ? sig : ant)();
      }}
    >
      <style>{KEYFRAMES}</style>
      <div
        className="absolute overflow-hidden"
        style={{ width: 1600, height: 900, left: "50%", top: centroY, transform: `translate(-50%, -50%) scale(${escala})`, background: C.papel }}
      >
        <div key={i} className="absolute inset-0" style={{ animation: "d-fade .5s ease-out both" }}>
          <Diapositiva s={s} jugando={jugando} setJugando={setJugando} />
        </div>

        {!jugando && (
          <>
            <div className="absolute flex items-center" style={{ left: 110, right: 110, bottom: 34, gap: 22, fontFamily: SANS, fontSize: 17, color: oscura ? "#ffffffaa" : C.suave }}>
              <span style={{ fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>{s.seccion}</span>
              <div style={{ flex: 1, height: 3, background: oscura ? "#ffffff22" : C.linea, borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${((i + 1) / total) * 100}%`, height: "100%", background: C.naranja, transition: "width .6s ease" }} />
              </div>
              <span>{i + 1} / {total}</span>
            </div>
            <button type="button" aria-label="Anterior" onClick={ant} className="absolute" style={{ left: 0, top: 0, width: 80, height: 820, cursor: i > 0 ? "w-resize" : "default" }} />
            <button type="button" aria-label="Siguiente" onClick={sig} className="absolute" style={{ right: 0, top: 0, width: 80, height: 820, cursor: i < total - 1 ? "e-resize" : "default" }} />
          </>
        )}
      </div>

      {retrato && (
        <p
          className="absolute text-center"
          style={{ left: 16, right: 16, top: centroY + (900 * escala) / 2 + 14, fontFamily: SANS, fontSize: 14, color: "#ffffff99" }}
        >
          Girá el celular para verla más grande · deslizá para pasar
        </p>
      )}

      {tactil && retrato && (
        <div
          className="fixed flex items-center justify-between"
          style={{ left: 0, right: 0, bottom: 0, height: BARRA, padding: "0 14px env(safe-area-inset-bottom)", background: "#121a30", fontFamily: SANS, color: "#fff", zIndex: 40 }}
        >
          <BotonTactil onClick={ant} desactivado={i === 0} etiqueta="Anterior">◀</BotonTactil>
          <span style={{ fontSize: 16, fontWeight: 700 }}>{i + 1} / {total}</span>
          {document.fullscreenEnabled && (
            <BotonTactil onClick={pantallaCompleta} etiqueta="Pantalla completa">⛶</BotonTactil>
          )}
          <BotonTactil onClick={sig} desactivado={i === total - 1} etiqueta="Siguiente">▶</BotonTactil>
        </div>
      )}

      {tactil && !retrato && !jugando && (
        <>
          <BotonTactil flotante onClick={ant} desactivado={i === 0} etiqueta="Anterior" style={{ left: 10, bottom: 10 }}>◀</BotonTactil>
          <BotonTactil flotante onClick={sig} desactivado={i === total - 1} etiqueta="Siguiente" style={{ right: 10, bottom: 10 }}>▶</BotonTactil>
          {document.fullscreenEnabled && !document.fullscreenElement && (
            <BotonTactil flotante onClick={pantallaCompleta} etiqueta="Pantalla completa" style={{ right: 10, top: 10 }}>⛶</BotonTactil>
          )}
        </>
      )}

      {notas && (
        <div className="fixed overflow-y-auto" style={{ right: 16, top: 16, bottom: 16, width: 420, background: "rgba(245,240,230,.97)", borderRadius: 18, padding: 22, boxShadow: "0 20px 50px rgba(0,0,0,.35)", zIndex: 50 }}>
          <Notas s={s} i={i} total={total} compacto />
          <p style={{ fontFamily: SANS, fontSize: 12, color: C.suave, marginTop: 18 }}>
            N = ocultar notas · P = ventana del presentador · F = pantalla completa
          </p>
        </div>
      )}
    </div>
  );
}

/* Versión para imprimir: /defensa?modo=imprimir
   Muestra las 12 diapositivas una debajo de la otra, con las
   animaciones ya terminadas. Ctrl+P → Guardar como PDF
   (una diapositiva por hoja, 1600 × 900, sin márgenes). */
const IMPRESION = `
@page { size: 1600px 900px; margin: 0; }
html, body { margin: 0 !important; padding: 0 !important; background: #555 !important; }
.imp-hoja, .imp-hoja * {
  animation-delay: 0s !important;
  animation-duration: 0.001s !important;
  animation-iteration-count: 1 !important;
  transition: none !important;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}
.imp-hoja { position: relative; width: 1600px; height: 900px; overflow: hidden; margin: 0 auto 24px; break-after: page; page-break-after: always; }
.imp-hoja:last-child { break-after: auto; page-break-after: auto; }
.imp-aviso { font-family: ${SANS}; color: #fff; text-align: center; padding: 16px; font-size: 18px; }
@media print {
  html, body { background: #fff !important; }
  .imp-aviso { display: none; }
  .imp-hoja { margin: 0; }
}
`;

function Impresion() {
  useEffect(() => {
    cargarFuentes();
    const t = document.title;
    document.title = "Defensa_Tesis_Castellanos";
    return () => {
      document.title = t;
    };
  }, []);
  const total = SLIDES.length;
  return (
    <div>
      <style>{KEYFRAMES + IMPRESION}</style>
      <p className="imp-aviso">Ctrl+P → Destino: «Guardar como PDF» · Márgenes: ninguno · Activar «Gráficos de fondo»</p>
      {SLIDES.map((s, i) => {
        const oscura = ["problema", "conclusion", "llegar"].includes(s.tipo);
        return (
          <div key={i} className="imp-hoja" style={{ background: C.papel }}>
            <Diapositiva s={s} jugando={false} setJugando={() => {}} />
            <div className="absolute flex items-center" style={{ left: 110, right: 110, bottom: 34, gap: 22, fontFamily: SANS, fontSize: 17, color: oscura ? "#ffffffaa" : C.suave }}>
              <span style={{ fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>{s.seccion}</span>
              <div style={{ flex: 1, height: 3, background: oscura ? "#ffffff22" : C.linea, borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${((i + 1) / total) * 100}%`, height: "100%", background: C.naranja }} />
              </div>
              <span>{i + 1} / {total}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Defensa() {
  const modo = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("modo") : null;
  if (modo === "imprimir") return <Impresion />;
  return modo === "presentador" ? <Presentador /> : <Presentacion />;
}
