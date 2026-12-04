import { Link, useParams } from "react-router-dom";
import datos from "../data/instrumentos.json";

const PESTANAS = [
  ["entrevista", "Guía de entrevista"],
  ["encuesta", "Guía de encuesta"],
  ["documental", "Guía de análisis documental"],
];

function Bloques({ g }) {
  return (
    <div className="space-y-6">
      {g.bloques.map((b) => (
        <section key={b.categoria} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-cyan-300 text-sm uppercase tracking-[0.2em] font-bold mb-4">{b.categoria}</h2>
          <ol className="space-y-3">
            {b.items.map((it) => (
              <li
                key={it.n}
                className={`flex gap-4 rounded-xl px-4 py-3 ${it.destacado ? "bg-orange-500/10 border border-orange-400/40" : ""}`}
              >
                <span className="text-orange-300 font-bold w-8 shrink-0 text-right">{it.n}.</span>
                <span className="text-slate-200 leading-relaxed">
                  {it.t}
                  {it.destacado && (
                    <span className="block text-xs text-orange-300 mt-1 uppercase tracking-wider">
                      Indicador: el equipo directivo fomenta la capacitación
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ol>
          {b.abierta && (
            <p className="mt-4 text-slate-300 italic border-t border-slate-800 pt-4">
              <span className="not-italic text-xs uppercase tracking-wider text-slate-500 mr-2">Pregunta abierta</span>
              {b.abierta}
            </p>
          )}
        </section>
      ))}
    </div>
  );
}

function Tabla({ g }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-800">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-900 text-cyan-300 uppercase tracking-wider text-xs">
          <tr>
            {g.columnas.map((c) => (
              <th key={c} className="px-4 py-3">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {g.filas.map((f, i) => (
            <tr key={f[0]} className={`border-t border-slate-800 ${i === 0 ? "bg-orange-500/10" : ""}`}>
              {f.map((c, k) => (
                <td key={k} className={`px-4 py-3 align-top leading-relaxed ${k === 0 ? "font-semibold text-white" : "text-slate-300"}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Instrumentos() {
  const { tipo = "entrevista" } = useParams();
  const g = datos[tipo] || datos.entrevista;

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <Link
          to="/defensa"
          className="inline-flex items-center gap-2 mb-6 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-slate-300 hover:border-cyan-400/30 hover:text-cyan-300 transition-all"
        >
          ← Volver a la presentación
        </Link>

        <p className="text-cyan-300 text-sm uppercase tracking-[0.25em] mb-2">Instrumentos · antes del campo</p>
        <h1 className="text-3xl md:text-4xl font-black">{g.titulo}</h1>
        <p className="text-slate-400 mt-2">{g.destinatarios}</p>

        <nav className="flex flex-wrap gap-2 mt-6 mb-6">
          {PESTANAS.map(([id, nombre]) => (
            <Link
              key={id}
              to={`/instrumentos/${id}`}
              className={`rounded-full px-4 py-2 text-sm font-semibold border transition-all ${
                tipo === id
                  ? "bg-cyan-500 text-slate-950 border-cyan-500"
                  : "border-slate-700 text-slate-300 hover:border-cyan-400/40"
              }`}
            >
              {nombre}
            </Link>
          ))}
        </nav>

        <p className="text-slate-300 mb-4">{g.nota}</p>
        {g.escala && (
          <div className="flex flex-wrap gap-2 mb-6">
            {g.escala.map((e) => (
              <span key={e} className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-1 text-xs text-slate-300">{e}</span>
            ))}
          </div>
        )}

        {g.bloques ? <Bloques g={g} /> : <Tabla g={g} />}
      </div>
    </div>
  );
}
