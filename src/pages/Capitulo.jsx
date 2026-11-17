import { Link, useParams } from "react-router-dom";
import { useState } from "react";

import capitulo0 from "../data/capitulos/capitulo0.json";
import capitulo1 from "../data/capitulos/capitulo1.json";
import capitulo2 from "../data/capitulos/capitulo2.json";
import capitulo3 from "../data/capitulos/capitulo3.json";
import capitulo4 from "../data/capitulos/capitulo4.json";
import capitulo5 from "../data/capitulos/capitulo5.json";
import capitulo6 from "../data/capitulos/capitulo6.json";
import capitulo7 from "../data/capitulos/capitulo7.json";
import capitulo8 from "../data/capitulos/capitulo8.json";

/* =====================================================
   BLOQUE DE TEXTO
   Un párrafo puede ser texto simple o un objeto con
   tipo: "cita" (cita en bloque), "subtitulo" o "lista".
===================================================== */

function Bloque({ bloque }) {
  if (typeof bloque === "string") {
    return (
      <p className="text-slate-300 text-base md:text-lg leading-8 text-justify">
        {bloque}
      </p>
    );
  }

  if (bloque.tipo === "cita") {
    return (
      <blockquote className="my-2 md:ml-8 rounded-3xl border border-emerald-400/20 bg-emerald-500/5 p-6 md:p-8">
        <div className="text-4xl text-emerald-300 mb-2">“</div>
        <p className="text-slate-200 text-base md:text-lg italic leading-8">
          {bloque.texto}
        </p>
        {bloque.fuente && (
          <footer className="mt-4 text-sm text-emerald-300">
            ({bloque.fuente})
          </footer>
        )}
      </blockquote>
    );
  }

  if (bloque.tipo === "subtitulo") {
    return (
      <h3 className="pt-4 text-xl md:text-2xl font-bold text-white">
        {bloque.texto}
      </h3>
    );
  }

  if (bloque.tipo === "lista") {
    return (
      <ul className="space-y-3 pl-6 list-disc marker:text-emerald-300">
        {bloque.items.map((item, index) => (
          <li
            key={index}
            className="text-slate-300 text-base md:text-lg leading-8"
          >
            {item}
          </li>
        ))}
      </ul>
    );
  }

  return null;
}

function ListaItems({ items, className = "text-slate-300" }) {
  if (!items || items.length === 0) {
    return <p className="text-slate-600 text-sm">Sin registro en la base.</p>;
  }
  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <p key={index} className={`${className} text-sm leading-7`}>
          {item}
        </p>
      ))}
    </div>
  );
}

function Celda({ titulo, color, items, italic }) {
  return (
    <div className={`rounded-2xl border p-5 ${color}`}>
      <p className="text-[11px] uppercase tracking-[0.2em] font-semibold mb-3 opacity-90">
        {titulo}
      </p>
      <ListaItems
        items={items}
        className={italic ? "text-slate-200 italic" : "text-slate-300"}
      />
    </div>
  );
}

function Pestanas({ opciones, activa, onChange }) {
  return (
    <div className="flex flex-wrap gap-2 mb-8">
      {opciones.map((texto, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onChange(index)}
          className={`rounded-full border px-4 py-2 text-sm text-left transition ${
            activa === index
              ? "border-emerald-400 bg-emerald-500/15 text-emerald-200"
              : "border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200"
          }`}
        >
          {texto}
        </button>
      ))}
    </div>
  );
}

function CeldaTabla({ items, italic, rowSpan, className = "" }) {
  return (
    <td
      rowSpan={rowSpan}
      className={`px-4 py-4 align-top border border-slate-800 ${className}`}
    >
      {items && items.length > 0 ? (
        <div className="space-y-2">
          {items.map((item, index) => (
            <p
              key={index}
              className={`text-[13px] leading-6 ${
                italic ? "text-slate-200 italic" : "text-slate-300"
              }`}
            >
              {item}
            </p>
          ))}
        </div>
      ) : (
        <span className="text-slate-700">—</span>
      )}
    </td>
  );
}

function SelectorVista({ vista, setVista }) {
  return (
    <div className="inline-flex rounded-full border border-slate-700 bg-slate-900 p-1 mb-6">
      {[
        ["tabla", "Tabla del informe"],
        ["tarjetas", "Vista en tarjetas"],
      ].map(([valor, texto]) => (
        <button
          key={valor}
          type="button"
          onClick={() => setVista(valor)}
          className={`rounded-full px-4 py-1.5 text-sm transition ${
            vista === valor
              ? "bg-emerald-500/20 text-emerald-200"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          {texto}
        </button>
      ))}
    </div>
  );
}

const thClase =
  "px-4 py-4 text-left align-bottom border border-slate-700 bg-slate-800 text-emerald-300 text-xs uppercase tracking-wider font-semibold";

function TablaEntrevistas({ categorias }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl">
      <table className="min-w-[1900px] w-full border-collapse">
        <thead>
          <tr>
            <th className={`${thClase} w-[170px]`}>Categoría</th>
            <th className={`${thClase} w-[180px]`}>Subcategoría</th>
            <th className={`${thClase} w-[320px]`}>Definición teórica (resumen)</th>
            <th className={`${thClase} w-[300px]`}>Directora (extracto)</th>
            <th className={`${thClase} w-[300px]`}>Vicedirectora (extracto)</th>
            <th className={`${thClase} w-[260px]`}>Docente / Encuesta</th>
            <th className={`${thClase} w-[320px]`}>Interpretación preliminar</th>
          </tr>
        </thead>
        <tbody>
          {categorias.map((cat, ci) =>
            cat.subcategorias.map((sub, si) => (
              <tr key={`${ci}-${si}`} className="hover:bg-slate-800/30">
                {si === 0 && (
                  <td
                    rowSpan={cat.subcategorias.length}
                    className="px-4 py-4 align-top border border-slate-800 bg-slate-900 font-bold text-white text-sm"
                  >
                    {cat.categoria}
                  </td>
                )}
                <td className="px-4 py-4 align-top border border-slate-800 text-emerald-300 font-semibold text-sm">
                  {sub.subcategoria}
                </td>
                <CeldaTabla items={sub.definicion_teorica} className="bg-violet-500/[0.03]" />
                <CeldaTabla items={sub.directora} italic className="bg-cyan-500/[0.03]" />
                <CeldaTabla items={sub.vicedirectora} italic className="bg-sky-500/[0.03]" />
                <CeldaTabla items={sub.docentes} className="bg-amber-500/[0.03]" />
                <CeldaTabla items={sub.interpretacion} className="bg-emerald-500/[0.03]" />
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function TablaDocumental({ documentos }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl">
      <table className="min-w-[2300px] w-full border-collapse">
        <thead>
          <tr>
            <th className={`${thClase} w-[170px]`}>Fuente</th>
            <th className={`${thClase} w-[90px]`}>Grado</th>
            <th className={`${thClase} w-[130px]`}>Área</th>
            <th className={`${thClase} w-[170px]`}>Tema</th>
            <th className={`${thClase} w-[260px]`}>Descripción</th>
            <th className={`${thClase} w-[320px]`}>Definición teórica (resumen)</th>
            <th className={`${thClase} w-[260px]`}>Rol de la gestión</th>
            <th className={`${thClase} w-[240px]`}>Estrategias TIC</th>
            <th className={`${thClase} w-[260px]`}>Desafíos y oportunidades</th>
            <th className={`${thClase} w-[320px]`}>Interpretación preliminar</th>
          </tr>
        </thead>
        <tbody>
          {documentos.map((doc, di) =>
            doc.registros.map((reg, ri) => (
              <tr key={`${di}-${ri}`} className="hover:bg-slate-800/30">
                {ri === 0 && (
                  <td
                    rowSpan={doc.registros.length}
                    className="px-4 py-4 align-top border border-slate-800 bg-slate-900 font-bold text-white text-sm"
                  >
                    {doc.fuente}
                  </td>
                )}
                <td className="px-4 py-4 align-top border border-slate-800 text-slate-300 text-sm whitespace-nowrap">
                  {reg.grado || "—"}
                </td>
                <td className="px-4 py-4 align-top border border-slate-800 text-slate-300 text-sm">
                  {reg.area || "—"}
                </td>
                <td className="px-4 py-4 align-top border border-slate-800 text-emerald-300 font-semibold text-sm">
                  {reg.tema || "—"}
                </td>
                <CeldaTabla items={reg.descripcion} />
                {ri === 0 && (
                  <CeldaTabla
                    items={doc.definicion_teorica}
                    rowSpan={doc.registros.length}
                    className="bg-violet-500/[0.03]"
                  />
                )}
                <CeldaTabla items={reg.rol_gestion} className="bg-cyan-500/[0.03]" />
                <CeldaTabla items={reg.estrategias_tic} className="bg-sky-500/[0.03]" />
                <CeldaTabla items={reg.desafios_oportunidades} className="bg-amber-500/[0.03]" />
                {ri === 0 && (
                  <CeldaTabla
                    items={doc.interpretacion}
                    rowSpan={doc.registros.length}
                    className="bg-emerald-500/[0.03]"
                  />
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function BaseEntrevistas({ categorias }) {
  const [abierta, setAbierta] = useState(0);
  const [vista, setVista] = useState("tabla");
  const cat = categorias[abierta];

  return (
    <section className="mt-12">
      <div className="mb-6">
        <p className="text-xs text-emerald-300 uppercase tracking-widest mb-2">
          Base de datos
        </p>
        <h2 className="text-2xl md:text-3xl font-bold">
          Entrevistas y encuestas
        </h2>
        <p className="text-slate-400 mt-3 leading-relaxed">
          Cada subcategoría reúne la definición teórica, los extractos de la
          directora y de la vicedirectora, los resultados de la encuesta a
          docentes y la interpretación preliminar.
        </p>
      </div>

      <SelectorVista vista={vista} setVista={setVista} />

      <div className="mb-6 rounded-2xl border border-emerald-400/20 bg-emerald-500/5 p-5 text-sm text-slate-300 leading-7">
        <span className="font-semibold text-emerald-300">Cómo leer la reducción de datos: </span>
        de izquierda a derecha, cada fila parte de una categoría y su
        subcategoría, la vincula con su definición teórica, reúne los
        extractos de la directora y la vicedirectora y los resultados de la
        encuesta a docentes, y culmina en una interpretación preliminar que
        alimenta el análisis de los capítulos.
      </div>

      {vista === "tabla" ? (
        <>
          <TablaEntrevistas categorias={categorias} />
          <p className="mt-3 text-xs text-slate-500">
            Desplazá la tabla horizontalmente para ver todas las columnas.
          </p>
        </>
      ) : (
      <>
      <Pestanas
        opciones={categorias.map((c, i) => `${i + 1}. ${c.categoria}`)}
        activa={abierta}
        onChange={setAbierta}
      />

      <div className="space-y-10">
        <h3 className="text-xl md:text-2xl font-bold text-white">
          Categoría: {cat.categoria}
        </h3>

        {cat.subcategorias.map((sub, si) => (
          <article
            key={`${abierta}-${si}`}
            className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 md:p-8 space-y-5"
          >
            <div className="flex items-start gap-4">
              <span className="shrink-0 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-sm font-bold text-emerald-300">
                {abierta + 1}.{si + 1}
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">
                  Subcategoría
                </p>
                <h4 className="text-lg md:text-xl font-bold text-emerald-200">
                  {sub.subcategoria}
                </h4>
              </div>
            </div>

            <Celda
              titulo="Definición teórica"
              color="border-violet-400/20 bg-violet-500/5 text-violet-300"
              items={sub.definicion_teorica}
            />

            <div className="grid md:grid-cols-3 gap-4">
              <Celda
                titulo="Directora"
                color="border-cyan-400/20 bg-cyan-500/5 text-cyan-300"
                items={sub.directora}
                italic
              />
              <Celda
                titulo="Vicedirectora"
                color="border-sky-400/20 bg-sky-500/5 text-sky-300"
                items={sub.vicedirectora}
                italic
              />
              <Celda
                titulo="Docentes · Encuesta"
                color="border-amber-400/20 bg-amber-500/5 text-amber-300"
                items={sub.docentes}
              />
            </div>

            <Celda
              titulo="Interpretación preliminar"
              color="border-emerald-400/20 bg-emerald-500/5 text-emerald-300"
              items={sub.interpretacion}
            />
          </article>
        ))}
      </div>
      </>
      )}
    </section>
  );
}

function BaseDocumental({ documentos }) {
  const [abierto, setAbierto] = useState(0);
  const [vista, setVista] = useState("tabla");
  const doc = documentos[abierto];

  return (
    <section className="mt-12">
      <div className="mb-6">
        <p className="text-xs text-emerald-300 uppercase tracking-widest mb-2">
          Base de datos
        </p>
        <h2 className="text-2xl md:text-3xl font-bold">Análisis documental</h2>
        <p className="text-slate-400 mt-3 leading-relaxed">
          Vaciado analítico de los documentos institucionales y de las actas
          de seguimiento pedagógico, en relación con el rol de la gestión, las
          estrategias TIC y los desafíos y oportunidades identificados.
        </p>
      </div>

      <SelectorVista vista={vista} setVista={setVista} />

      <div className="mb-6 rounded-2xl border border-emerald-400/20 bg-emerald-500/5 p-5 text-sm text-slate-300 leading-7">
        <span className="font-semibold text-emerald-300">Cómo leer la reducción de datos: </span>
        cada documento se vacía en sus registros (grado, área, tema y
        descripción), se analiza según el rol de la gestión, las estrategias
        TIC y los desafíos y oportunidades, y se contrasta con la definición
        teórica hasta llegar a una interpretación preliminar.
      </div>

      {vista === "tabla" ? (
        <>
          <TablaDocumental documentos={documentos} />
          <p className="mt-3 text-xs text-slate-500">
            Desplazá la tabla horizontalmente para ver todas las columnas.
          </p>
        </>
      ) : (
      <>
      <Pestanas
        opciones={documentos.map((d) => d.fuente)}
        activa={abierto}
        onChange={setAbierto}
      />

      <div className="space-y-6">
        <h3 className="text-xl md:text-2xl font-bold text-white">
          {doc.fuente}
        </h3>

        <Celda
          titulo="Definición teórica"
          color="border-violet-400/20 bg-violet-500/5 text-violet-300"
          items={doc.definicion_teorica}
        />

        {doc.registros.map((reg, ri) => (
          <article
            key={`${abierto}-${ri}`}
            className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 md:p-8 space-y-5"
          >
            {(reg.grado || reg.area) && (
              <div className="flex flex-wrap gap-2 text-xs">
                {reg.grado && (
                  <span className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-slate-300">
                    Grado: {reg.grado}
                  </span>
                )}
                {reg.area && (
                  <span className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-slate-300">
                    Área: {reg.area}
                  </span>
                )}
              </div>
            )}

            {reg.tema && (
              <h4 className="text-lg font-bold text-emerald-200">{reg.tema}</h4>
            )}

            {reg.descripcion.length > 0 && <ListaItems items={reg.descripcion} />}

            <div className="grid md:grid-cols-3 gap-4">
              <Celda
                titulo="Rol de la gestión"
                color="border-cyan-400/20 bg-cyan-500/5 text-cyan-300"
                items={reg.rol_gestion}
              />
              <Celda
                titulo="Estrategias TIC"
                color="border-sky-400/20 bg-sky-500/5 text-sky-300"
                items={reg.estrategias_tic}
              />
              <Celda
                titulo="Desafíos y oportunidades"
                color="border-amber-400/20 bg-amber-500/5 text-amber-300"
                items={reg.desafios_oportunidades}
              />
            </div>
          </article>
        ))}

        <Celda
          titulo="Interpretación preliminar"
          color="border-emerald-400/20 bg-emerald-500/5 text-emerald-300"
          items={doc.interpretacion}
        />
      </div>
      </>
      )}
    </section>
  );
}

export default function Capitulo() {
  const { numero } = useParams();

  const esBaseDatos = numero === "7" || numero === "8";

  let capitulo = null;

  switch (numero) {
    case "0":
      capitulo = capitulo0;
      break;
    case "1":
      capitulo = capitulo1;
      break;
    case "2":
      capitulo = capitulo2;
      break;
    case "3":
      capitulo = capitulo3;
      break;
    case "4":
      capitulo = capitulo4;
      break;
    case "5":
      capitulo = capitulo5;
      break;
    case "6":
      capitulo = capitulo6;
      break;
    case "7":
      capitulo = capitulo7;
      break;
    case "8":
      capitulo = capitulo8;
      break;
    default:
      capitulo = null;
  }

  if (!capitulo) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-10">
        <Link
          to="/"
          className="text-slate-400 hover:text-emerald-300"
        >
          ← Volver
        </Link>

        <div className="max-w-4xl mx-auto mt-20 text-center">
          <h1 className="text-3xl font-bold">
            Capítulo no encontrado
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        esBaseDatos
          ? "min-h-screen bg-slate-950 text-white p-3 md:p-6"
          : "min-h-screen bg-slate-950 text-white p-6 md:p-10"
      }
    >
      <div
        className={
          esBaseDatos
            ? "w-full max-w-none"
            : "max-w-5xl mx-auto"
        }
      >
        {/* =====================================================
            NAVEGACIÓN
        ===================================================== */}

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-300 mb-10 transition-colors"
        >
          ← Volver al inicio
        </Link>

        {/* =====================================================
            ENCABEZADO
        ===================================================== */}

        <header className={esBaseDatos ? "mb-8" : "mb-14"}>
          <p className="text-emerald-300 text-sm uppercase tracking-[0.25em] mb-3">
            {capitulo.numero}
          </p>

          <h1 className="text-4xl md:text-6xl font-black tracking-tight">
            {capitulo.titulo}
          </h1>

          {capitulo.introduccion && (
            <div className="mt-8 border-l-4 border-emerald-400 pl-6">
              <p className="text-slate-300 text-lg leading-relaxed">
                {capitulo.introduccion}
              </p>
            </div>
          )}
        </header>

        {/* =====================================================
            CONTENIDO DEL CAPÍTULO
        ===================================================== */}

        {capitulo.secciones?.length > 0 && (
          <>
            {/* =================================================
                ÍNDICE DEL CAPÍTULO
            ================================================= */}

            <div className="mb-14 rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
              <p className="text-xs text-emerald-300 uppercase tracking-widest mb-4">
                En este capítulo
              </p>

              <div className="grid md:grid-cols-2 gap-3">
                {capitulo.secciones.map((seccion) => (
                  <a
                    key={seccion.id}
                    href={`#seccion-${seccion.id}`}
                    className="text-slate-400 hover:text-emerald-300 transition-colors"
                  >
                    {seccion.id} — {seccion.titulo}
                  </a>
                ))}
              </div>
            </div>

            {/* =================================================
                SECCIONES
            ================================================= */}

            <main>
              {capitulo.secciones.map((seccion) => (
                <section
                  key={seccion.id}
                  id={`seccion-${seccion.id}`}
                  className="mb-16 scroll-mt-10"
                >
   {/* =================================================*
    CABECERA DE SECCIÓN
================================================= */}
{numero === "6" ? (
  <div className="mb-8">
    <h2 className="text-2xl md:text-3xl font-bold text-white">
      {seccion.titulo}
    </h2>
  </div>
) : (
  <div className="flex items-start gap-4 mb-6">
    <span className="flex-shrink-0 w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center text-emerald-300 font-bold">
      {seccion.id}
    </span>

    <div>
      <p className="text-xs text-emerald-300 uppercase tracking-widest mb-1">
        Sección
      </p>

      <h2 className="text-2xl md:text-3xl font-bold">
        {seccion.titulo}
      </h2>
    </div>
  </div>
)}
                  {/* =================================================
                      PÁRRAFOS
                  ================================================= */}

                  <div className="space-y-5">
                    {seccion.parrafos?.map((parrafo, index) => (
                      <Bloque key={index} bloque={parrafo} />
                    ))}
                  </div>
                  {/* =================================================*
    REFERENCIAS BIBLIOGRÁFICAS
================================================= */}
{seccion.autores?.length > 0 && (
  <div className="mt-8 space-y-4">
    {seccion.autores.map((autor) => {
      const partes = autor.cita.split(
        /(https?:\/\/[^\s]+)/
      );

      return (
        <div
          key={autor.id}
          className="border-b border-slate-800 pb-4 text-slate-300 text-base md:text-lg leading-8"
        >
          {partes.map((parte, index) => {
            if (
              parte.startsWith("http://") ||
              parte.startsWith("https://")
            ) {
              return (
                <a
                  key={index}
                  href={parte}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-300 hover:text-emerald-200 underline break-all"
                >
                  {parte}
                </a>
              );
            }

            return <span key={index}>{parte}</span>;
          })}
        </div>
      );
    })}
  </div>
)}

                  {/* =================================================
                      CITAS
                  ================================================= */}

                  {seccion.citas?.length > 0 && (
                    <div className="mt-8 space-y-5">
                      {seccion.citas.map((cita, index) => (
                        <blockquote
                          key={index}
                          className="rounded-3xl border border-emerald-400/20 bg-emerald-500/5 p-6 md:p-8"
                        >
                          <div className="text-4xl text-emerald-300 mb-2">
                            “
                          </div>

                          <p className="text-slate-200 text-lg italic leading-8">
                            {cita.texto}
                          </p>

                          <footer className="mt-4 text-sm text-emerald-300">
                            {cita.fuente}
                          </footer>
                        </blockquote>
                      ))}
                    </div>
                  )}

                  {/* =================================================
                      DATOS
                  ================================================= */}

                  {seccion.datos?.length > 0 && (
                    <div className="grid md:grid-cols-2 gap-4 mt-8">
                      {seccion.datos.map((dato, index) => (
                        <div
                          key={index}
                          className="rounded-3xl border border-slate-800 bg-slate-900 p-6"
                        >
                          <p className="text-4xl font-black text-emerald-300">
                            {dato.valor}
                          </p>

                          <p className="text-slate-300 mt-3 leading-relaxed">
                            {dato.descripcion}
                          </p>

                          <p className="text-xs text-slate-500 mt-4">
                            {dato.fuente}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* =================================================
                      FIGURAS
                  ================================================= */}

                  {seccion.figuras?.length > 0 && (
                    <div className="mt-10 space-y-8">
                      {seccion.figuras.map((figura, index) => (
                        <figure
                          key={index}
                          className="rounded-3xl border border-slate-800 bg-slate-900 overflow-hidden"
                        >
                          <img
                            src={figura.imagen}
                            alt={figura.titulo}
                            className="w-full max-h-[600px] object-contain bg-slate-950"
                          />

                          <figcaption className="p-6">
                            <p className="text-sm font-semibold text-slate-200">
                              {figura.numero}
                            </p>

                            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                              {figura.titulo}
                            </p>

                            <p className="text-xs text-slate-500 mt-3">
                              {figura.fuente}
                            </p>
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </main>
          </>
        )}

        {/* =====================================================
            CONTENIDO SIMPLE
            INTRODUCCIÓN
        ===================================================== */}

        {capitulo.parrafos?.length > 0 && (
          <main className="space-y-6">
            {capitulo.parrafos.map((parrafo, index) => (
              <Bloque key={index} bloque={parrafo} />
            ))}
          </main>
        )}

        {capitulo.categorias_bd?.length > 0 && (
          <BaseEntrevistas categorias={capitulo.categorias_bd} />
        )}

        {capitulo.documentos_bd?.length > 0 && (
          <BaseDocumental documentos={capitulo.documentos_bd} />
        )}

        {/* =====================================================
            VOLVER AL ÍNDICE
        ===================================================== */}

        <div className="border-t border-slate-800 pt-8 mt-16">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 px-5 py-3 text-emerald-300 font-semibold hover:bg-emerald-500/20 transition"
          >
            ← Volver al índice de la investigación
          </Link>
        </div>
      </div>
    </div>
  );
}
