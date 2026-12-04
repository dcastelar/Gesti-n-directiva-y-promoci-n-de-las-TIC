import { Link } from "react-router-dom";

const SUBCATEGORIAS = [
  { nombre: "Incorporación de las TIC" },
  { nombre: "Liderazgo pedagógico" },
  { nombre: "Decisiones situadas", emergente: true },
  { nombre: "Promoción de las TIC como eje" },
];

const FUENTES = [
  {
    quien: "Directora",
    icono: "🎙️",
    texto: "«Tratamos siempre de que los proyectos sean posibles de sostener en el tiempo».",
    color: "border-violet-400/50",
  },
  {
    quien: "Vicedirectora",
    icono: "🎙️",
    texto: "«Priorizamos siempre lo que podemos hacer con los recursos reales de la escuela».",
    color: "border-violet-400/50",
  },
  {
    quien: "Docentes (encuesta)",
    icono: "📊",
    texto: "El 53 % dice que los proyectos con TIC se eligen según la viabilidad y los recursos disponibles.",
    color: "border-emerald-400/50",
  },
  {
    quien: "Documentos",
    icono: "📄",
    texto: "El Plan de Mejora «Rutas, hacia una nueva escuela» parte del diagnóstico de la propia escuela y lo convierte en acciones concretas.",
    color: "border-sky-400/50",
  },
];

function Paso({ n, titulo, children }) {
  return (
    <section className="mb-10">
      <p className="text-orange-300 text-sm uppercase tracking-[0.25em] font-bold mb-3">
        {n} · {titulo}
      </p>
      {children}
    </section>
  );
}

export default function Reduccion() {
  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 md:p-10">
      <div className="max-w-5xl mx-auto">
        <Link
          to="/defensa"
          className="inline-flex items-center gap-2 mb-8 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-slate-300 hover:border-cyan-400/30 hover:text-cyan-300 transition-all"
        >
          ← Volver a la presentación
        </Link>

        <p className="text-cyan-300 text-sm uppercase tracking-[0.25em] mb-2">Un ejemplo de reducción de datos</p>
        <h1 className="text-3xl md:text-5xl font-black mb-10">Rol de la gestión directiva</h1>

        <Paso n="1" titulo="De dónde parte">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-violet-500/30 bg-violet-500/5 p-6">
              <p className="text-xs uppercase tracking-wider text-violet-300 mb-2">Objetivo general</p>
              <p className="text-lg text-slate-100 leading-relaxed">
                Analizar el rol de la gestión directiva en la promoción de las TIC, durante el ciclo lectivo 2025, en la Escuela Primaria N.º 4774.
              </p>
            </div>
            <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-6">
              <p className="text-xs uppercase tracking-wider text-cyan-300 mb-2">Pregunta</p>
              <p className="text-lg text-slate-100 leading-relaxed">
                ¿Cuál es el rol que desempeña la gestión directiva en la promoción del uso de las TIC en la escuela?
              </p>
            </div>
          </div>
        </Paso>

        <Paso n="2" titulo="Qué quedó después de analizar los datos">
          <p className="text-slate-300 text-lg mb-4">La categoría quedó con 4 subcategorías:</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {SUBCATEGORIAS.map((s) => (
              <div
                key={s.nombre}
                className={`rounded-2xl p-5 text-lg font-semibold leading-snug ${
                  s.emergente
                    ? "bg-orange-500/15 border-2 border-orange-400 text-white"
                    : "bg-slate-900 border border-slate-800 text-slate-300"
                }`}
              >
                {s.nombre}
                {s.emergente && (
                  <span className="block mt-2 text-xs uppercase tracking-wider text-orange-300">
                    ★ Surgió de los datos
                  </span>
                )}
              </div>
            ))}
          </div>
        </Paso>

        <Paso n="3" titulo="Por qué «Decisiones situadas»: las cuatro fuentes dicen lo mismo">
          <div className="grid md:grid-cols-4 gap-3">
            {FUENTES.map((f) => (
              <div key={f.quien} className={`rounded-2xl bg-slate-900 border-2 ${f.color} p-5`}>
                <p className="text-2xl mb-2">{f.icono}</p>
                <p className="text-xs uppercase tracking-wider text-slate-400 mb-2">{f.quien}</p>
                <p className="text-slate-100 leading-relaxed">{f.texto}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <p className="text-slate-300">
              <span className="text-cyan-300 font-semibold">A la luz de Bolívar (2012):</span> decidir para crear condiciones de mejora que se puedan sostener con los recursos disponibles.
            </p>
          </div>
        </Paso>

        <Paso n="4" titulo="Lo que interpreto">
          <p className="text-2xl md:text-3xl font-semibold leading-snug text-white">
            La dirección planifica de manera situada, con los recursos reales de la escuela: evita el tecnocentrismo y fortalece la autonomía de los docentes.
          </p>
        </Paso>

        <Link to="/categoria/2" className="text-sm text-slate-400 hover:text-cyan-300">
          Ver la categoría completa, con todas las evidencias →
        </Link>
      </div>
    </div>
  );
}
