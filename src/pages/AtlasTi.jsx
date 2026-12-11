import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import mammoth from "mammoth";
import atlas from "../data/atlas.json";

/* Recreación, con el aspecto de ATLAS.ti, de la codificación de la tesis.
   - Codificación inicial: proyecto real de ATLAS.ti (2 entrevistas, 15 códigos, 20 citas).
   - Codificación por categoría: los códigos y las citas de los Anexos 1 y 2
     (entrevistas, encuesta, PEI, PCI, actas y Plan de Mejora). */

const T = {
  fondo: "#1E1E1E",
  panel: "#252526",
  barra: "#2D2D30",
  borde: "#3C3C3C",
  texto: "#E6E6E6",
  suave: "#A0A0A0",
  sel: "#3E5F8A",
  azul: "#4FA3E0",
  verde: "#7BC86C",
  naranja: "#E8A33D",
  rosa: "#E06C9F",
  violeta: "#9B8CE0",
};

const GRUPOS = Object.fromEntries(atlas.grupos.map((g) => [g.id, g]));
const colorCodigo = (c) => GRUPOS[c.grupo]?.color || T.verde;
const DOCS = Object.fromEntries(atlas.documentos.map((d) => [d.id, d]));
const INICIALES = atlas.codigos_iniciales.codigos.map((c) => ({ ...c, grupo: "INI" }));
const TOTAL_CODIGOS = INICIALES.length + atlas.codigos.length;
const TOTAL_CITAS = atlas.codigos_iniciales.citas + atlas.citas.length;
const citasDoc = (d) => (d.citas_inicial || 0) + d.citas_categoria;

function Icono({ tipo, color }) {
  const s = { width: 14, height: 14, display: "inline-block", flexShrink: 0 };
  if (tipo === "doc")
    return (
      <svg viewBox="0 0 16 16" style={s}><path d="M3 1h7l3 3v11H3z" fill="none" stroke={color} strokeWidth="1.3" /></svg>
    );
  if (tipo === "cod")
    return (
      <svg viewBox="0 0 16 16" style={s}><path d="M8 1.5 14.5 8 8 14.5 1.5 8z" fill="none" stroke={color} strokeWidth="1.4" /></svg>
    );
  if (tipo === "grupo")
    return (
      <svg viewBox="0 0 16 16" style={s}><path d="M6 2 11 7 6 12 1 7z M10 4 15 9 10 14" fill="none" stroke={color} strokeWidth="1.3" /></svg>
    );
  if (tipo === "cita")
    return (
      <svg viewBox="0 0 16 16" style={s}><circle cx="8" cy="8" r="5.5" fill="none" stroke={color} strokeWidth="1.4" /><path d="M6 7v2M10 7v2" stroke={color} strokeWidth="1.4" /></svg>
    );
  return (
    <svg viewBox="0 0 16 16" style={s}><rect x="1.5" y="3" width="13" height="10" rx="1" fill="none" stroke={color} strokeWidth="1.3" /></svg>
  );
}

const CINTA = [
  ["Agregar documentos", T.azul],
  ["Crear entidades", T.verde],
  ["Comentario del proyecto", T.naranja],
  ["Navegador", T.azul],
  ["Documentos", T.azul],
  ["Citas", T.naranja],
  ["Códigos", T.verde],
  ["Memos", T.rosa],
  ["Redes", T.violeta],
  ["Vínculos", T.azul],
];

function Fila({ activo, onClick, sangria = 0, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left flex items-center gap-2"
      style={{
        padding: `4px 8px 4px ${8 + sangria * 16}px`,
        background: activo ? T.sel : "transparent",
        color: T.texto,
        fontSize: 13,
        border: "none",
        cursor: "pointer",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </button>
  );
}

function Chip({ cod }) {
  const c = atlas.codigos.find((x) => x.nombre === cod) || { grupo: cod.slice(0, 3) };
  const color = colorCodigo(c);
  return (
    <span className="inline-flex items-center gap-1" style={{ color, fontSize: 12, fontWeight: 600, marginRight: 8 }}>
      <Icono tipo="cod" color={color} /> {cod}
    </span>
  );
}

function TarjetaCita({ q, conDoc = true }) {
  const color = colorCodigo(atlas.codigos.find((x) => x.nombre === q.codigos[0]) || {});
  return (
    <div style={{ borderLeft: `3px solid ${color}`, background: T.panel, padding: "10px 14px", marginBottom: 10 }}>
      <div className="flex flex-wrap items-center" style={{ gap: 6 }}>
        <span className="inline-flex items-center gap-1" style={{ color: T.naranja, fontSize: 12 }}>
          <Icono tipo="cita" color={T.naranja} /> {q.id}
        </span>
        {q.codigos.map((k) => <Chip key={k} cod={k} />)}
        {conDoc && <span style={{ color: T.suave, fontSize: 12 }}>{DOCS[q.documento]?.nombre}</span>}
      </div>
      <p style={{ fontSize: 14, marginTop: 6, lineHeight: 1.5 }}>«{q.texto}»</p>
      <p style={{ color: T.suave, fontSize: 11.5, marginTop: 4 }}>{q.fuente}</p>
    </div>
  );
}

function Resumen() {
  const tarjetas = [
    ["Documentos", atlas.documentos.length, "doc", T.azul],
    ["Códigos", TOTAL_CODIGOS, "cod", T.verde],
    ["Citas", TOTAL_CITAS, "cita", T.naranja],
    ["Grupos de códigos", atlas.grupos.length, "grupo", T.violeta],
    ["Memos", atlas.memos, "doc", T.rosa],
    ["Redes", atlas.redes, "proj", T.violeta],
  ];
  return (
    <div style={{ padding: "44px 56px", maxWidth: 940 }}>
      <h1 style={{ fontSize: 46, fontWeight: 400, lineHeight: 1.15, color: T.texto, wordBreak: "break-all" }}>{atlas.proyecto}</h1>
      <p style={{ color: T.suave, fontStyle: "italic", fontSize: 13, marginTop: 18 }}>
        Codificación de las entrevistas, la encuesta y los documentos institucionales.
      </p>
      <p style={{ color: T.texto, fontSize: 14, marginTop: 30, paddingBottom: 10, borderBottom: `1px solid ${T.borde}` }}>
        Visión general del proyecto
      </p>
      <div className="flex flex-wrap" style={{ gap: 48, marginTop: 22 }}>
        <div style={{ width: 290 }}>
          {tarjetas.map(([n, v, i, c]) => (
            <div key={n} className="flex items-center gap-3" style={{ background: T.barra, padding: "9px 14px", marginBottom: 7, borderRadius: 2 }}>
              <Icono tipo={i} color={c} />
              <span style={{ flex: 1, fontSize: 14 }}>{n}</span>
              <span style={{ fontSize: 14 }}>{v}</span>
            </div>
          ))}
        </div>
        <div style={{ color: T.texto, fontSize: 13.5, lineHeight: 2 }}>
          <p>{atlas.creado}</p>
          <p>{atlas.modificado}</p>
          <p>{atlas.usuario}</p>
          <p>{atlas.version}</p>
        </div>
      </div>
      <div style={{ marginTop: 34, padding: 16, border: `1px dashed ${T.borde}`, color: T.suave, fontSize: 13, lineHeight: 1.65 }}>
        <b style={{ color: T.texto }}>Dos momentos de codificación.</b> Primero, en ATLAS.ti, una codificación inicial de las dos
        entrevistas ({INICIALES.length} códigos, {atlas.codigos_iniciales.citas} citas). Después, la codificación por categoría de las
        siete fuentes con los códigos de los Anexos 1 y 2: categoría + quién lo dice (por ejemplo, ROL-DIRE1, EST-VICE3,
        DES-DOCE1, ROL-PEI, EST-ACT7) — {atlas.codigos.length} códigos y {atlas.citas.length} citas. Esta vista los reúne en un solo
        proyecto con el aspecto de ATLAS.ti.
      </div>
    </div>
  );
}

function useDocx(archivo) {
  const [html, setHtml] = useState("");
  const [estado, setEstado] = useState("cargando");
  useEffect(() => {
    if (!archivo) return undefined;
    let vivo = true;
    setEstado("cargando");
    (async () => {
      try {
        const r = await fetch(encodeURI(archivo));
        if (!r.ok) throw new Error(String(r.status));
        const res = await mammoth.convertToHtml({ arrayBuffer: await r.arrayBuffer() });
        if (vivo) {
          setHtml(res.value);
          setEstado("ok");
        }
      } catch {
        if (vivo) setEstado("error");
      }
    })();
    return () => {
      vivo = false;
    };
  }, [archivo]);
  return [html, estado];
}

function VisorDocumento({ doc, abrir }) {
  const [html, estado] = useDocx(doc.tipo === "docx" ? doc.archivo : null);
  const citas = atlas.citas.filter((q) => q.documento === doc.id);
  return (
    <div className="flex flex-col lg:flex-row" style={{ minHeight: "100%" }}>
      <div style={{ flex: 1, padding: "26px 36px", minWidth: 0 }}>
        <p style={{ color: T.suave, fontSize: 12, marginBottom: 6 }}>
          Documento · {citasDoc(doc)} citas
          {doc.citas_inicial ? ` (${doc.citas_inicial} de la codificación inicial + ${doc.citas_categoria} por categoría)` : ""}
        </p>
        <h2 className="flex items-center gap-3 flex-wrap" style={{ fontSize: 22, marginBottom: 16 }}>
          {doc.nombre}
          <a
            href={doc.to}
            onClick={(ev) => abrir(ev, doc.to)}
            style={{ fontSize: 13, color: T.azul, textDecoration: "none", fontWeight: 400 }}
          >
            Ver fuente original ↗
          </a>
        </h2>

        {doc.tipo === "docx" && (
          <>
            {estado === "cargando" && <p style={{ color: T.suave }}>Cargando documento…</p>}
            {estado === "error" && <p style={{ color: T.naranja }}>No se pudo abrir el documento.</p>}
            {estado === "ok" && (
              <div
                style={{ background: "#fff", color: "#222", padding: "30px 38px", fontSize: 14.5, lineHeight: 1.7, maxWidth: 820, borderRadius: 2 }}
                dangerouslySetInnerHTML={{ __html: html }}
              />
            )}
          </>
        )}

        {doc.tipo !== "docx" && (
          <div style={{ maxWidth: 860 }}>
            {doc.imagenes && (
              <div className="flex flex-wrap" style={{ gap: 10, marginBottom: 18 }}>
                {doc.imagenes.map((src) => (
                  <img key={src} src={src} alt="" style={{ height: 170, borderRadius: 2, border: `1px solid ${T.borde}` }} />
                ))}
              </div>
            )}
            <p style={{ color: T.suave, fontSize: 12.5, marginBottom: 10 }}>
              {doc.tipo === "encuesta" ? "Resultados codificados de la encuesta (escala de acuerdo 1 a 5)" : "Registros codificados del documento"}
            </p>
            {citas.map((q) => <TarjetaCita key={q.id} q={q} conDoc={false} />)}
          </div>
        )}
      </div>

      {doc.tipo === "docx" && citas.length > 0 && (
        <div style={{ width: "100%", maxWidth: 360, borderLeft: `1px solid ${T.borde}`, padding: 14, background: "rgba(0,0,0,.15)" }}>
          <p style={{ color: T.suave, fontSize: 12, marginBottom: 10 }}>Margen · citas y códigos</p>
          {citas.map((q) => <TarjetaCita key={q.id} q={q} conDoc={false} />)}
        </div>
      )}
    </div>
  );
}

function VistaCodigo({ cod }) {
  const color = colorCodigo(cod);
  const citas = atlas.citas.filter((q) => q.codigos.includes(cod.nombre));
  const grupo = GRUPOS[cod.grupo];
  return (
    <div style={{ padding: "36px 48px", maxWidth: 880 }}>
      <p style={{ color: T.suave, fontSize: 12 }}>Código</p>
      <h2 className="flex items-center gap-3" style={{ fontSize: 30, marginTop: 4 }}>
        <span style={{ width: 14, height: 14, background: color, transform: "rotate(45deg)", display: "inline-block" }} />
        {cod.nombre}
      </h2>
      <div className="flex flex-wrap" style={{ gap: 10, marginTop: 20 }}>
        {[
          ["Grupo de códigos", grupo?.nombre],
          ...(cod.subcategorias?.length ? [["Subcategoría", cod.subcategorias.join(" · ")]] : []),
          ["Fundamentación", `${cod.fundamentacion} ${cod.fundamentacion === 1 ? "cita" : "citas"}`],
          ["Densidad", cod.densidad],
        ].map(([k, v]) => (
          <div key={k} style={{ background: T.barra, padding: "9px 14px" }}>
            <p style={{ color: T.suave, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em" }}>{k}</p>
            <p style={{ fontSize: 15, marginTop: 2 }}>{v}</p>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 22 }}>
        {cod.grupo === "INI" ? (
          <p style={{ color: T.suave, fontSize: 13 }}>
            Código de la codificación inicial de las entrevistas en ATLAS.ti. Sus fragmentos se retomaron después en la
            codificación por categoría.
          </p>
        ) : (
          citas.map((q) => <TarjetaCita key={q.id} q={q} />)
        )}
      </div>
    </div>
  );
}

function VistaGrupo({ g, codigos, elegir }) {
  const citas = codigos.reduce((t, c) => t + c.fundamentacion, 0);
  return (
    <div style={{ padding: "36px 48px", maxWidth: 900 }}>
      <p style={{ color: T.suave, fontSize: 12 }}>Grupo de códigos</p>
      <h2 style={{ fontSize: 28, marginTop: 4, color: g.color }}>{g.nombre}</h2>
      <p style={{ color: T.suave, fontSize: 13, marginTop: 6 }}>{codigos.length} códigos · {citas} citas</p>
      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 8, marginTop: 20 }}>
        {codigos.map((c) => (
          <button
            key={c.nombre}
            type="button"
            onClick={() => elegir({ tipo: "cod", item: c })}
            className="flex items-center gap-2 text-left"
            style={{ background: T.barra, border: "none", color: T.texto, padding: "9px 12px", cursor: "pointer", fontSize: 13 }}
          >
            <Icono tipo="cod" color={g.color} />
            <span style={{ flex: 1 }}>{c.nombre}</span>
            <span style={{ color: T.suave }}>({c.fundamentacion}-{c.densidad})</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function VistaRed({ red, elegir }) {
  const W = 960, H = 600, cx = 480, cy = 300;
  const cita = (cod) => atlas.citas.find((q) => q.codigos.includes(cod));
  const colorRol = GRUPOS[red.grupo]?.color || T.verde;
  const nodos = [
    ...red.nodos.map((n) => ({ ...n, tipo: "cod", color: colorRol, titulo: n.codigo, sub: n.quien, rel: "apoya" })),
    ...red.documentos.map((d) => ({ ...d, tipo: "doc", color: T.azul, titulo: DOCS[d.doc]?.nombre.split(": ")[1] || d.quien, sub: "Documento", rel: "apoya" })),
    { tipo: "teo", color: T.naranja, titulo: red.teoria.autor, sub: "Marco teórico", rel: "se lee desde" },
  ];
  const pos = [
    [200, 80], [760, 80], [835, 300], [760, 520], [200, 520], [125, 300],
  ];
  return (
    <div style={{ padding: "30px 40px", maxWidth: 1100 }}>
      <p style={{ color: T.suave, fontSize: 12 }}>Red · triangulación de una subcategoría</p>
      <h2 style={{ fontSize: 28, marginTop: 4, color: colorRol }}>{red.nombre}</h2>
      <p style={{ color: T.suave, fontSize: 13, marginTop: 4 }}>{red.tipo}</p>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: W, marginTop: 14, background: "rgba(0,0,0,.18)", border: `1px solid ${T.borde}` }}>
        {nodos.map((n, i) => {
          const [x, y] = pos[i];
          const mx = (x + cx) / 2, my = (y + cy) / 2;
          return (
            <g key={"l" + i}>
              <line x1={x} y1={y} x2={cx} y2={cy} stroke={n.color} strokeWidth="2" strokeDasharray={n.tipo === "teo" ? "6 5" : "0"} opacity=".8" />
              <rect x={mx - 46} y={my - 11} width="92" height="20" rx="3" fill={T.fondo} />
              <text x={mx} y={my + 4} textAnchor="middle" fontSize="12" fill={T.suave} fontStyle="italic">{n.rel}</text>
            </g>
          );
        })}
        <g>
          <rect x={cx - 120} y={cy - 38} width="240" height="76" rx="6" fill={T.barra} stroke={colorRol} strokeWidth="3" />
          <text x={cx} y={cy - 6} textAnchor="middle" fontSize="20" fontWeight="600" fill={T.texto}>{red.nombre}</text>
          <text x={cx} y={cy + 20} textAnchor="middle" fontSize="13" fill={colorRol}>subcategoría emergente</text>
        </g>
        {nodos.map((n, i) => {
          const [x, y] = pos[i];
          return (
            <g
              key={"n" + i}
              style={{ cursor: n.tipo === "cod" ? "pointer" : "default" }}
              onClick={() => {
                if (n.tipo === "cod") {
                  const c = atlas.codigos.find((k) => k.nombre === n.codigo);
                  if (c) elegir({ tipo: "cod", item: c });
                }
                if (n.tipo === "doc" && DOCS[n.doc]) elegir({ tipo: "doc", item: DOCS[n.doc] });
              }}
            >
              <rect x={x - 112} y={y - 28} width="224" height="56" rx="5" fill={T.panel} stroke={n.color} strokeWidth="2" />
              {n.tipo === "cod" && <path d={`M${x - 96} ${y - 7} l7 7 -7 7 -7 -7z`} fill="none" stroke={n.color} strokeWidth="2" />}
              {n.tipo === "doc" && <path d={`M${x - 102} ${y - 9}h9l4 4v14h-13z`} fill="none" stroke={n.color} strokeWidth="1.8" />}
              {n.tipo === "teo" && <circle cx={x - 96} cy={y} r="7" fill="none" stroke={n.color} strokeWidth="2" />}
              <text x={x + 10} y={y - 3} textAnchor="middle" fontSize="15" fontWeight="600" fill={n.color}>{n.titulo}</text>
              <text x={x + 10} y={y + 16} textAnchor="middle" fontSize="12" fill={T.suave}>{n.sub}</text>
            </g>
          );
        })}
      </svg>
      <div className="grid md:grid-cols-2" style={{ gap: 10, marginTop: 18 }}>
        {red.nodos.map((n) => {
          const q = cita(n.codigo);
          return q ? <TarjetaCita key={n.codigo} q={q} /> : null;
        })}
        {red.documentos.filter((d) => d.texto).map((d) => (
          <div key={d.doc} style={{ borderLeft: `3px solid ${T.azul}`, background: T.panel, padding: "10px 14px", marginBottom: 10 }}>
            <p style={{ color: T.azul, fontSize: 12, fontWeight: 600 }}>{DOCS[d.doc]?.nombre}</p>
            <p style={{ fontSize: 14, marginTop: 6, lineHeight: 1.5 }}>{d.texto}</p>
          </div>
        ))}
        <div style={{ borderLeft: `3px solid ${T.naranja}`, background: T.panel, padding: "10px 14px", marginBottom: 10 }}>
          <p style={{ color: T.naranja, fontSize: 12, fontWeight: 600 }}>{red.teoria.autor}</p>
          <p style={{ fontSize: 14, marginTop: 6, lineHeight: 1.5 }}>{red.teoria.idea[0].toUpperCase() + red.teoria.idea.slice(1)}.</p>
        </div>
      </div>
      <div style={{ marginTop: 8, background: T.barra, padding: "14px 18px", borderTop: `3px solid ${colorRol}` }}>
        <p style={{ color: T.suave, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em" }}>Interpretación</p>
        <p style={{ fontSize: 16, marginTop: 4, lineHeight: 1.5 }}>{red.interpretacion}</p>
      </div>
    </div>
  );
}

export default function AtlasTi() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redInicial = atlas.redes_lista.find((r) => r.id === params.get("red"));
  const [sel, setSel] = useState(redInicial ? { tipo: "red", item: redInicial } : { tipo: "proyecto" });
  const [abiertos, setAbiertos] = useState({ docs: true, cods: true, INI: false, ROL: true, EST: false, DES: false, redes: true, anexos: true });
  const [menuMovil, setMenuMovil] = useState(false);

  const porGrupo = useMemo(() => {
    const m = { INI: INICIALES };
    for (const c of atlas.codigos) (m[c.grupo] = m[c.grupo] || []).push(c);
    return m;
  }, []);

  const alternar = (k) => setAbiertos((a) => ({ ...a, [k]: !a[k] }));
  const elegir = (s) => {
    setSel(s);
    setMenuMovil(false);
  };
  const abrir = (ev, to) => {
    if (ev.ctrlKey || ev.metaKey) return;
    ev.preventDefault();
    navigate(to);
  };
  const flecha = (k) => <span style={{ color: T.suave, fontSize: 10, width: 10 }}>{abiertos[k] ? "▾" : "▸"}</span>;

  return (
    <div style={{ background: T.fondo, color: T.texto, height: "100vh", fontFamily: "'Segoe UI', system-ui, sans-serif" }} className="flex flex-col">
      {/* Barra de título */}
      <div className="flex items-center" style={{ background: "#000", height: 32, padding: "0 10px", fontSize: 12.5, flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => navigate("/", { replace: true })}
          style={{ background: "none", border: "none", color: T.suave, cursor: "pointer", fontSize: 12.5 }}
        >
          ← Volver
        </button>
        <span className="flex-1 text-center truncate">{atlas.proyecto} - ATLAS.ti</span>
        <span style={{ color: T.naranja, fontSize: 11 }}>Recreación</span>
      </div>

      {/* Menú y cinta */}
      <div style={{ background: T.barra, borderBottom: `1px solid ${T.borde}`, flexShrink: 0 }}>
        <div className="flex overflow-x-auto" style={{ fontSize: 12.5, gap: 2, padding: "0 8px" }}>
          {["Archivo", "Inicio", "Buscar & Codificar", "Analizar", "Importar & Exportar", "Herramientas", "Ayuda"].map((m) => (
            <span
              key={m}
              style={{
                padding: "6px 12px",
                whiteSpace: "nowrap",
                background: m === "Inicio" ? T.fondo : "transparent",
                borderTop: m === "Inicio" ? `2px solid ${T.azul}` : "2px solid transparent",
              }}
            >
              {m}
            </span>
          ))}
        </div>
        <div className="hidden md:flex" style={{ background: T.fondo, padding: "8px 10px", gap: 18, borderTop: `1px solid ${T.borde}` }}>
          {CINTA.map(([n, c]) => (
            <div key={n} className="flex flex-col items-center" style={{ width: 70, fontSize: 11.5, textAlign: "center" }}>
              <span style={{ width: 26, height: 26, border: `2px solid ${c}`, borderRadius: 4, marginBottom: 4 }} />
              {n}
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="md:hidden"
        onClick={() => setMenuMovil((v) => !v)}
        style={{ background: T.panel, color: T.texto, border: "none", borderBottom: `1px solid ${T.borde}`, padding: 10, fontSize: 13, textAlign: "left" }}
      >
        ☰ Explorador del proyecto
      </button>

      <div className="flex flex-1" style={{ minHeight: 0 }}>
        {/* Explorador del proyecto */}
        <aside
          className={`${menuMovil ? "block" : "hidden"} md:block`}
          style={{ width: 310, background: T.panel, borderRight: `1px solid ${T.borde}`, overflow: "auto", flexShrink: 0 }}
        >
          <p style={{ padding: "10px 12px", fontSize: 13, fontWeight: 600 }}>Explorador del proyecto</p>
          <Fila activo={sel.tipo === "proyecto"} onClick={() => elegir({ tipo: "proyecto" })}>
            <Icono tipo="proj" color={T.naranja} /> {atlas.proyecto}
          </Fila>

          <Fila sangria={0.5} onClick={() => alternar("docs")}>
            {flecha("docs")} <Icono tipo="doc" color={T.azul} /> Documentos ({atlas.documentos.length})
          </Fila>
          {abiertos.docs &&
            atlas.documentos.map((d) => (
              <Fila key={d.id} sangria={1.6} activo={sel.tipo === "doc" && sel.item.id === d.id} onClick={() => elegir({ tipo: "doc", item: d })}>
                <Icono tipo="doc" color={T.azul} /> {d.nombre} ({citasDoc(d)})
              </Fila>
            ))}

          <Fila sangria={0.5} onClick={() => alternar("cods")}>
            {flecha("cods")} <Icono tipo="cod" color={T.verde} /> Códigos ({TOTAL_CODIGOS})
          </Fila>
          {abiertos.cods &&
            atlas.grupos.map((g) => (
              <div key={g.id}>
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => alternar(g.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", padding: "4px 0 4px 30px" }}
                  >
                    {flecha(g.id)}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Fila activo={sel.tipo === "grupo" && sel.item.id === g.id} onClick={() => elegir({ tipo: "grupo", item: g })}>
                      <Icono tipo="grupo" color={g.color} />
                      <span style={{ color: g.color }}>{g.nombre}</span> ({porGrupo[g.id]?.length || 0})
                    </Fila>
                  </div>
                </div>
                {abiertos[g.id] &&
                  (porGrupo[g.id] || []).map((c) => (
                    <Fila key={c.nombre} sangria={3} activo={sel.tipo === "cod" && sel.item.nombre === c.nombre} onClick={() => elegir({ tipo: "cod", item: c })}>
                      <Icono tipo="cod" color={g.color} /> {c.nombre} ({c.fundamentacion}-{c.densidad})
                    </Fila>
                  ))}
              </div>
            ))}

          <div style={{ borderTop: `1px solid ${T.borde}`, marginTop: 10, paddingTop: 6, paddingBottom: 16 }}>
            <Fila onClick={() => alternar("anexos")}>
              {flecha("anexos")} <span style={{ color: T.naranja, fontSize: 12, fontWeight: 600 }}>Matrices de la tesis (anexos)</span>
            </Fila>
            {abiertos.anexos &&
              [
                ["Anexo 1 · Entrevistas y encuestas", "3 categorías · 9 subcategorías", "/capitulo/7"],
                ["Anexo 2 · Análisis documental", "PEI · PCI · actas · Plan de Mejora", "/capitulo/8"],
              ].map(([n, d, to]) => (
                <a key={to} href={to} onClick={(ev) => abrir(ev, to)} className="block" style={{ padding: "6px 12px 6px 30px", color: T.texto, fontSize: 13, textDecoration: "none" }}>
                  <span className="flex items-center gap-2">
                    <Icono tipo="doc" color={T.naranja} /> {n} ↗
                  </span>
                  <span style={{ display: "block", color: T.suave, fontSize: 11.5, marginLeft: 22 }}>{d}</span>
                </a>
              ))}
          </div>
        </aside>

        {/* Área principal */}
        <main
          className="flex-1"
          style={{ overflow: "auto", minWidth: 0, backgroundImage: "radial-gradient(#2a2a2a 1px, transparent 1px)", backgroundSize: "22px 22px" }}
        >
          {sel.tipo === "proyecto" && <Resumen />}
          {sel.tipo === "doc" && <VisorDocumento doc={sel.item} abrir={abrir} />}
          {sel.tipo === "cod" && <VistaCodigo cod={sel.item} />}
          {sel.tipo === "red" && <VistaRed red={sel.item} elegir={elegir} />}
          {sel.tipo === "grupo" && <VistaGrupo g={sel.item} codigos={porGrupo[sel.item.id] || []} elegir={elegir} />}
        </main>
      </div>

      <div style={{ background: T.barra, borderTop: `1px solid ${T.borde}`, padding: "4px 10px", fontSize: 11.5, color: T.suave, flexShrink: 0 }}>
        Recreación · {atlas.documentos.length} documentos · {TOTAL_CODIGOS} códigos · {TOTAL_CITAS} citas · codificación inicial en ATLAS.ti +
        codificación por categoría de los Anexos 1 y 2
      </div>
    </div>
  );
}
