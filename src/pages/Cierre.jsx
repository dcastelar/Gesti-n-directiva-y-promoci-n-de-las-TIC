import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

/* ==========================================================
   CIERRE DE LA DEFENSA
   1) Vuelo satelital: del espacio a Sudamérica, Salta y la zona sudeste
   2) Mapa del barrio con la ubicación de la escuela
   3) Recorrido fotográfico con frases de las conclusiones
   4) Frase final + QR
   La música se toma de /documentos/cierre/musica-cierre.mp3 (archivo
   local, NO se sube al repositorio). Si no está, se ofrece Spotify.
========================================================== */

const BASE = "/documentos/cierre";
const MUSICA = `${BASE}/musica-cierre.mp3`;
const SPOTIFY_TRACK = "5ruzrDWcT0vuJIOMW7gMnW";
const MAPLIBRE = "https://unpkg.com/maplibre-gl@5.1.0/dist";

// Tempo del tema ≈ 164 BPM → 8 tiempos ≈ 2,93 s
const BEAT = 60000 / 164;
const CORTA = Math.round(BEAT * 8);
const LARGA = Math.round(BEAT * 12);
const FINAL = Math.round(BEAT * 24);

// Escuela (zona sudeste de Salta) y encuadre del mapa de la Figura 1
const CENTRO_CIUDAD = [-65.425, -24.826];
const PIN_FIGURA = { x: 65.5, y: 70.9 }; // posición del pin en figura-1-mapa.jpg (%)

const ESCENAS = [
  {
    foto: "cierre-15.jpg",
    mov: "acercar",
    dur: LARGA,
    titulo: "Escuela Primaria N.º 4774",
    subtitulo: "“General Juan José Valle” · Barrio Libertad · Salta",
  },
  {
    foto: "cierre-03.jpg",
    mov: "derecha",
    dur: LARGA,
    texto:
      "La gestión directiva construye respuestas frente a la incertidumbre y la escasez…",
  },
  { foto: "cierre-04.jpg", mov: "izquierda", dur: CORTA },
  { foto: "cierre-05.jpg", mov: "acercarIzq", dur: CORTA },
  {
    foto: "cierre-09.jpg",
    mov: "subir",
    dur: LARGA,
    texto:
      "…movilizando los recursos, los saberes y las capacidades de la comunidad educativa.",
  },
  { foto: "cierre-08.jpg", mov: "acercarDer", dur: CORTA },
  {
    foto: "cierre-07.jpg",
    mov: "derecha",
    dur: LARGA,
    texto: "Promover las TIC es mucho más que disponer de tecnología…",
  },
  {
    foto: "cierre-11.jpg",
    mov: "izquierda",
    dur: LARGA,
    texto:
      "…es construir las condiciones para que esté al servicio de los propósitos educativos.",
  },
  { foto: "cierre-12.jpg", mov: "derecha", dur: CORTA },
  {
    foto: "cierre-13.jpg",
    mov: "alejar",
    dur: LARGA,
    texto:
      "La escuela, un espacio para construir oportunidades allí donde las desigualdades condicionan las trayectorias.",
  },
  {
    foto: "cierre-01.jpg",
    mov: "acercarLento",
    dur: FINAL,
    final: "Aun cuando escasean los recursos, no escasean las posibilidades.",
  },
];

const KEYFRAMES = `
@keyframes kb-acercar { from { transform: scale(1.02) } to { transform: scale(1.22) translate(0,-1.5%) } }
@keyframes kb-acercarLento { from { transform: scale(1.0) } to { transform: scale(1.12) } }
@keyframes kb-alejar { from { transform: scale(1.25) translate(2%,0) } to { transform: scale(1.04) } }
@keyframes kb-derecha { from { transform: scale(1.18) translate(-5%,0) } to { transform: scale(1.18) translate(5%,0) } }
@keyframes kb-izquierda { from { transform: scale(1.18) translate(5%,0) } to { transform: scale(1.18) translate(-5%,0) } }
@keyframes kb-subir { from { transform: scale(1.18) translate(0,4%) } to { transform: scale(1.18) translate(0,-4%) } }
@keyframes kb-acercarIzq { from { transform: scale(1.05) } to { transform: scale(1.3) translate(6%,3%) } }
@keyframes kb-acercarDer { from { transform: scale(1.05) } to { transform: scale(1.3) translate(-6%,2%) } }
@keyframes texto-entra { 0% { opacity: 0; transform: translateY(18px) } 15% { opacity: 1; transform: translateY(0) } 85% { opacity: 1 } 100% { opacity: 0 } }
@keyframes final-entra { 0% { opacity: 0; transform: scale(.97) } 20% { opacity: 1; transform: scale(1) } 100% { opacity: 1 } }
@keyframes qr-entra { from { opacity: 0; transform: scale(.96) } to { opacity: 1; transform: scale(1) } }
@keyframes zoom-pin { from { transform: scale(1) } to { transform: scale(1.8) } }
@keyframes pulso { 0% { transform: translate(-50%,-50%) scale(.4); opacity: .9 } 100% { transform: translate(-50%,-50%) scale(2.4); opacity: 0 } }
@keyframes etiqueta { 0% { opacity: 0; transform: translateY(10px) } 12% { opacity: 1; transform: translateY(0) } 88% { opacity: 1 } 100% { opacity: 0 } }
@keyframes parpadeo { 0%,100% { opacity: 1 } 50% { opacity: .25 } }
`;

const ESTRELLAS =
  "radial-gradient(1px 1px at 10% 20%, #fff8, transparent), radial-gradient(1px 1px at 30% 70%, #fff6, transparent), radial-gradient(1.5px 1.5px at 55% 35%, #fff9, transparent), radial-gradient(1px 1px at 75% 15%, #fff7, transparent), radial-gradient(1px 1px at 85% 60%, #fff6, transparent), radial-gradient(1.5px 1.5px at 20% 90%, #fff8, transparent), radial-gradient(1px 1px at 65% 85%, #fff5, transparent), radial-gradient(1px 1px at 92% 88%, #fff7, transparent), radial-gradient(1px 1px at 42% 8%, #fff6, transparent), radial-gradient(ellipse at center, #0b1530 0%, #02040a 70%)";

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

function cargarMapLibre() {
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  return new Promise((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = `${MAPLIBRE}/maplibre-gl.css`;
    document.head.appendChild(css);
    const s = document.createElement("script");
    s.src = `${MAPLIBRE}/maplibre-gl.js`;
    s.onload = () => resolve(window.maplibregl);
    s.onerror = reject;
    document.head.appendChild(s);
    setTimeout(() => reject(new Error("timeout")), 10000);
  });
}

function CierreAnimado() {
  // inicio | vuelo | barrio | fotos | fin
  const [fase, setFase] = useState("inicio");
  const [idx, setIdx] = useState(0);
  const [pausa, setPausa] = useState(false);
  const [vuelta, setVuelta] = useState(0);
  const [etiqueta, setEtiqueta] = useState(null);
  const [hud, setHud] = useState({ lat: 15, lon: 10, alt: 11000 });
  const [mapaListo, setMapaListo] = useState(false);
  const [sinMusica, setSinMusica] = useState(false);

  const mapDiv = useRef(null);
  const mapa = useRef(null);
  const audio = useRef(null);
  const token = useRef(0);
  const timer = useRef(null);

  /* ---------- Precarga: fotos, música y mapa ---------- */
  useEffect(() => {
    [...ESCENAS.map((e) => e.foto), "figura-mapa.jpg"].forEach((f) => {
      const img = new Image();
      img.src = `${BASE}/${f}`;
    });

    const a = new Audio(MUSICA);
    a.preload = "auto";
    a.onerror = () => setSinMusica(true);
    audio.current = a;

    let vivo = true;
    cargarMapLibre()
      .then((maplibregl) => {
        if (!vivo || !mapDiv.current) return;
        const m = new maplibregl.Map({
          container: mapDiv.current,
          style: {
            version: 8,
            projection: { type: "globe" },
            sources: {
              sat: {
                type: "raster",
                tiles: [
                  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
                ],
                tileSize: 256,
                maxzoom: 18,
                attribution:
                  "Imágenes © Esri, Maxar, Earthstar Geographics",
              },
            },
            layers: [{ id: "sat", type: "raster", source: "sat" }],
          },
          center: [10, 15],
          zoom: 1.2,
          interactive: false,
          attributionControl: { compact: true },
          fadeDuration: 0,
        });
        m.on("style.load", () => {
          try {
            m.setProjection({ type: "globe" });
          } catch {
            /* versiones sin globo: queda en plano */
          }
        });
        m.on("load", () => vivo && setMapaListo(true));
        m.on("move", () => {
          const c = m.getCenter();
          setHud({
            lat: c.lat,
            lon: c.lng,
            alt: 27000 / Math.pow(2, m.getZoom()),
          });
        });
        mapa.current = m;
      })
      .catch(() => {
        /* sin conexión: el cierre empieza en el mapa del barrio */
      });

    return () => {
      vivo = false;
      token.current++;
      clearTimeout(timer.current);
      audio.current?.pause();
      mapa.current?.remove();
    };
  }, []);

  /* ---------- Fotos: avance automático ---------- */
  const avanzar = useCallback(() => {
    setIdx((i) => {
      if (i >= ESCENAS.length - 1) {
        setFase("fin");
        return i;
      }
      return i + 1;
    });
  }, []);

  useEffect(() => {
    clearTimeout(timer.current);
    if (fase !== "fotos" || pausa) return;
    timer.current = setTimeout(avanzar, ESCENAS[idx].dur);
    return () => clearTimeout(timer.current);
  }, [fase, idx, pausa, avanzar, vuelta]);

  /* ---------- Música: bajar al final ---------- */
  useEffect(() => {
    if (fase !== "fin" || !audio.current) return;
    const a = audio.current;
    let v = a.volume;
    const id = setInterval(() => {
      v = Math.max(0, v - 0.04);
      a.volume = v;
      if (v <= 0) {
        a.pause();
        clearInterval(id);
      }
    }, 250);
    return () => clearInterval(id);
  }, [fase]);

  /* ---------- Secuencia completa ---------- */
  const comenzar = async () => {
    const t = ++token.current;
    const sigue = () => token.current === t;
    setPausa(false);
    setIdx(0);
    setVuelta((v) => v + 1);
    setEtiqueta(null);

    try {
      document.documentElement.requestFullscreen?.();
    } catch {
      /* sin pantalla completa */
    }

    const a = audio.current;
    if (a && !sinMusica) {
      a.currentTime = 0;
      a.volume = 1;
      a.play().catch(() => setSinMusica(true));
    }

    const m = mapa.current;
    if (m && mapaListo) {
      setFase("vuelo");
      m.jumpTo({ center: [10, 15], zoom: 1.2, bearing: 0, pitch: 0 });
      await esperar(1200);
      if (!sigue()) return;

      setEtiqueta({ texto: "Planeta Tierra", sub: "Una escuela entre millones" });
      m.easeTo({ center: [-25, 0], zoom: 1.5, duration: 3500, easing: (x) => x });
      await esperar(3500);
      if (!sigue()) return;

      setEtiqueta({ texto: "Sudamérica", sub: "" });
      m.flyTo({ center: [-60, -18], zoom: 2.7, duration: 4500, curve: 1.3 });
      await esperar(4500);
      if (!sigue()) return;

      setEtiqueta({ texto: "Argentina · Provincia de Salta", sub: "" });
      m.flyTo({ center: [-65.2, -24.9], zoom: 6.2, duration: 5000, curve: 1.4 });
      await esperar(5000);
      if (!sigue()) return;

      setEtiqueta({ texto: "Ciudad de Salta · Zona sudeste", sub: "" });
      m.flyTo({ center: CENTRO_CIUDAD, zoom: 13.2, duration: 6000, curve: 1.5 });
      await esperar(6200);
      if (!sigue()) return;
    }

    setEtiqueta(null);
    setFase("barrio");
    await esperar(LARGA + 600);
    if (!sigue()) return;

    setFase("fotos");
  };

  const reiniciar = () => {
    token.current++;
    clearTimeout(timer.current);
    audio.current?.pause();
    setFase("inicio");
  };

  useEffect(() => {
    const onKey = (e) => {
      if (fase === "inicio") return;
      if (e.key === "Escape") reiniciar();
      if (fase !== "fotos") return;
      if (e.key === "ArrowRight") avanzar();
      else if (e.key === "ArrowLeft") setIdx((i) => Math.max(0, i - 1));
      else if (e.key === " ") {
        e.preventDefault();
        setPausa((p) => {
          if (!p) audio.current?.pause();
          else audio.current?.play().catch(() => {});
          return !p;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fase, avanzar]);

  const enVuelo = fase === "vuelo";

  return (
    <div
      className="fixed inset-0 bg-black text-white overflow-hidden select-none"
      style={{ background: ESTRELLAS }}
    >
      <style>{KEYFRAMES}</style>

      {/* ================= MAPA SATELITAL (vuelo) ================= */}
      <div
        className="absolute inset-0 transition-opacity duration-[1200ms]"
        style={{ opacity: enVuelo ? 1 : 0 }}
      >
        <div ref={mapDiv} className="absolute inset-0" style={{ background: "transparent" }} />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,.55)_100%)]" />
      </div>

      {/* HUD tecnológico */}
      {enVuelo && (
        <>
          <div className="pointer-events-none absolute left-6 top-6 font-mono text-[11px] md:text-xs leading-6 text-cyan-300/90">
            <p style={{ animation: "parpadeo 1.2s infinite" }}>● REC · VUELO SATELITAL</p>
            <p>LAT {hud.lat.toFixed(4)}°</p>
            <p>LON {hud.lon.toFixed(4)}°</p>
            <p>
              ALT{" "}
              {hud.alt >= 1
                ? `${Math.round(hud.alt).toLocaleString("es-AR")} km`
                : `${Math.round(hud.alt * 1000)} m`}
            </p>
          </div>
          <div className="pointer-events-none absolute right-6 top-6 font-mono text-[11px] md:text-xs text-cyan-300/70 text-right leading-6">
            <p>DESTINO</p>
            <p className="text-white">ESCUELA N.º 4774</p>
            <p>BARRIO LIBERTAD · SALTA</p>
          </div>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-24 w-24 rounded-full border border-cyan-300/30" />
            <div className="absolute h-px w-10 bg-cyan-300/60" />
            <div className="absolute h-10 w-px bg-cyan-300/60" />
          </div>
        </>
      )}

      {etiqueta && enVuelo && (
        <div
          key={etiqueta.texto}
          className="pointer-events-none absolute inset-x-0 bottom-[12%] text-center"
          style={{ animation: "etiqueta 4400ms ease-out forwards" }}
        >
          <p className="font-mono text-cyan-300 text-xs tracking-[0.4em] uppercase mb-2">
            ▸ localizando
          </p>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight drop-shadow-2xl">
            {etiqueta.texto}
          </h2>
          {etiqueta.sub && (
            <p className="mt-2 text-slate-300 text-lg">{etiqueta.sub}</p>
          )}
        </div>
      )}

      {/* ================= MAPA DEL BARRIO (Figura 1) ================= */}
      {fase === "barrio" && (
        <div className="absolute inset-0 overflow-hidden" style={{ animation: "qr-entra 1200ms ease-out forwards" }}>
          <div
            className="absolute left-1/2 top-1/2"
            style={{
              width: "max(100vw, calc(100vh * 1.749))",
              aspectRatio: "1443 / 825",
              transform: "translate(-50%, -50%)",
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                transformOrigin: `${PIN_FIGURA.x}% ${PIN_FIGURA.y}%`,
                animation: `zoom-pin ${LARGA + 600}ms ease-in-out forwards`,
              }}
            >
              <img src={`${BASE}/figura-mapa.jpg`} alt="" className="absolute inset-0 w-full h-full" />
              {[0, 700, 1400].map((d) => (
                <span
                  key={d}
                  className="absolute h-16 w-16 rounded-full border-2 border-cyan-300"
                  style={{
                    left: `${PIN_FIGURA.x}%`,
                    top: `${PIN_FIGURA.y - 1.5}%`,
                    animation: `pulso 2100ms ${d}ms ease-out infinite`,
                  }}
                />
              ))}
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
          <div className="absolute inset-x-0 bottom-[10%] text-center px-6">
            <p className="font-mono text-cyan-300 text-xs tracking-[0.4em] uppercase mb-2">
              ▸ destino alcanzado
            </p>
            <h2 className="text-3xl md:text-5xl font-black drop-shadow-2xl">
              Barrio Libertad
            </h2>
            <p className="mt-2 text-slate-200 text-lg">Escuela N.º 4774 “General Juan José Valle”</p>
          </div>
        </div>
      )}

      {/* ================= FOTOS ================= */}
      {fase === "fotos" &&
        ESCENAS.map((esc, i) => {
          const activa = i === idx;
          return (
            <div
              key={i}
              className="absolute inset-0 transition-opacity duration-[900ms] ease-in-out"
              style={{ opacity: activa ? 1 : 0 }}
            >
              {(activa || i === idx - 1) && (
                <img
                  key={`${vuelta}-${i}`}
                  src={`${BASE}/${esc.foto}`}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    animation: `kb-${esc.mov} ${esc.dur + 900}ms ease-in-out forwards`,
                    animationPlayState: pausa ? "paused" : "running",
                  }}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/30" />

              {activa && esc.titulo && (
                <div
                  key={`t-${vuelta}-${i}`}
                  className="absolute inset-x-0 bottom-[14%] text-center px-8"
                  style={{ animation: `texto-entra ${esc.dur}ms ease-out forwards` }}
                >
                  <h1 className="text-4xl md:text-6xl font-black tracking-tight drop-shadow-2xl">
                    {esc.titulo}
                  </h1>
                  <p className="mt-4 text-lg md:text-2xl text-cyan-200 drop-shadow-xl">
                    {esc.subtitulo}
                  </p>
                </div>
              )}

              {activa && esc.texto && (
                <div
                  key={`x-${vuelta}-${i}`}
                  className="absolute inset-x-0 bottom-[12%] flex justify-center px-8"
                  style={{ animation: `texto-entra ${esc.dur}ms ease-out forwards` }}
                >
                  <p className="max-w-4xl text-center text-2xl md:text-4xl font-semibold leading-snug drop-shadow-2xl">
                    {esc.texto}
                  </p>
                </div>
              )}

              {activa && esc.final && (
                <div
                  key={`f-${vuelta}-${i}`}
                  className="absolute inset-0 flex items-center justify-center px-8 bg-black/40"
                  style={{ animation: "final-entra 2500ms ease-out forwards" }}
                >
                  <p className="max-w-5xl text-center text-3xl md:text-6xl font-black leading-tight drop-shadow-2xl">
                    {esc.final}
                  </p>
                </div>
              )}
            </div>
          );
        })}

      {/* ================= QR FINAL ================= */}
      {fase === "fin" && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-7 bg-slate-950/95 px-6 text-center"
          style={{ animation: "qr-entra 1500ms ease-out forwards" }}
        >
          <p className="text-cyan-300 uppercase tracking-[0.35em] text-sm">Gracias</p>
          <h2 className="max-w-3xl text-3xl md:text-5xl font-black leading-tight">
            Los invito a recorrer la investigación
          </h2>
          <div className="rounded-3xl bg-white p-5 shadow-2xl shadow-cyan-500/20">
            <img
              src={`${BASE}/qr-app.png`}
              alt="Código QR de la versión digital de la tesis"
              className="w-56 h-56 md:w-72 md:h-72"
            />
          </div>
          <div className="text-slate-400 text-sm md:text-base leading-relaxed">
            <p className="font-semibold text-slate-200">Diego Castellanos</p>
            <p>Licenciatura en Gestión Educativa · UCASAL</p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={comenzar}
              className="rounded-full border border-slate-700 px-5 py-2 text-sm text-slate-300 hover:border-cyan-400 hover:text-cyan-200"
            >
              ↺ Repetir
            </button>
            <Link
              to="/"
              className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-5 py-2 text-sm text-cyan-200 hover:bg-cyan-500/20"
            >
              Ir a la app →
            </Link>
          </div>
        </div>
      )}

      {/* ================= PANTALLA DE INICIO ================= */}
      {fase === "inicio" && (
        <div className="absolute inset-0 overflow-y-auto bg-black/40">
          <div className="relative min-h-full flex flex-col items-center justify-center gap-6 px-6 py-12 text-center">
            <p className="font-mono text-cyan-300 uppercase tracking-[0.35em] text-xs">
              Cierre de la defensa
            </p>
            <h1 className="text-3xl md:text-5xl font-black max-w-3xl leading-tight">
              Del planeta al Barrio Libertad
            </h1>
            <p className="text-slate-400 max-w-xl">
              Un vuelo satelital hasta la Escuela N.º 4774 y un recorrido por
              su vida cotidiana.
            </p>
            <div className="font-mono text-xs text-slate-400 space-y-1">
              <p>
                Mapa satelital:{" "}
                <span className={mapaListo ? "text-emerald-300" : "text-amber-300"}>
                  {mapaListo ? "listo" : "cargando… (requiere internet)"}
                </span>
              </p>
              <p>
                Música:{" "}
                <span className={sinMusica ? "text-amber-300" : "text-emerald-300"}>
                  {sinMusica ? "usar Spotify (abajo)" : "lista"}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={comenzar}
              className="rounded-full bg-cyan-400 px-8 py-3 text-lg font-bold text-slate-950 hover:bg-cyan-300 transition"
            >
              ▶ Comenzar
            </button>
            <p className="text-slate-500 text-xs">
              Esc = salir · en las fotos: espacio = pausa · flechas = avanzar / retroceder
            </p>
            <Link to="/" className="text-slate-400 text-sm hover:text-cyan-300">
              ← Volver al inicio
            </Link>
          </div>
        </div>
      )}

      {/* Spotify solo si no está el archivo de música local */}
      {sinMusica && (
        <div
          className="fixed z-50 transition-all duration-700"
          style={
            fase === "inicio"
              ? { left: "50%", bottom: 24, width: "min(520px, calc(100% - 32px))", transform: "translateX(-50%)" }
              : { right: 16, bottom: 16, width: 300, opacity: 0.2 }
          }
        >
          <iframe
            title="Música del cierre"
            src={`https://open.spotify.com/embed/track/${SPOTIFY_TRACK}?utm_source=generator&theme=0`}
            width="100%"
            height="80"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            style={{ borderRadius: 12 }}
          />
        </div>
      )}
    </div>
  );
}

/* ==========================================================
   Si en la notebook está el video final (public/documentos/cierre/
   cierre-defensa.mp4, no se sube al repositorio), se reproduce ese
   video. Si no está (web pública), se muestra la versión animada.
========================================================== */
const VIDEO = `${BASE}/cierre-defensa.mp4`;

function CierreVideo() {
  const ref = useRef(null);
  const [jugando, setJugando] = useState(false);

  const comenzar = () => {
    const v = ref.current;
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {});
    setJugando(true);
    try {
      (v.parentElement || v).requestFullscreen?.();
    } catch {
      /* sin pantalla completa */
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === " " && jugando) {
        e.preventDefault();
        const v = ref.current;
        if (v.paused) v.play(); else v.pause();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [jugando]);

  return (
    <div className="fixed inset-0 bg-black text-white" style={{ background: ESTRELLAS }}>
      <video
        ref={ref}
        src={VIDEO}
        preload="auto"
        playsInline
        className="absolute inset-0 w-full h-full object-contain bg-black transition-opacity duration-700"
        style={{ opacity: jugando ? 1 : 0 }}
      />
      {!jugando && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-6 text-center">
          <p className="font-mono text-cyan-300 uppercase tracking-[0.35em] text-xs">
            Cierre de la defensa
          </p>
          <h1 className="text-3xl md:text-5xl font-black max-w-3xl leading-tight">
            Del planeta al Barrio Libertad
          </h1>
          <button
            type="button"
            onClick={comenzar}
            className="rounded-full bg-cyan-400 px-8 py-3 text-lg font-bold text-slate-950 hover:bg-cyan-300 transition"
          >
            ▶ Comenzar
          </button>
          <p className="text-slate-500 text-xs">Espacio = pausa · Esc = salir de pantalla completa</p>
          <Link to="/" className="text-slate-400 text-sm hover:text-cyan-300">
            ← Volver al inicio
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Cierre() {
  const [hayVideo, setHayVideo] = useState(null);

  useEffect(() => {
    fetch(VIDEO, { method: "HEAD" })
      .then((r) =>
        setHayVideo(r.ok && (r.headers.get("content-type") || "").includes("video"))
      )
      .catch(() => setHayVideo(false));
  }, []);

  if (hayVideo === null) return <div className="fixed inset-0 bg-black" />;
  return hayVideo ? <CierreVideo /> : <CierreAnimado />;
}
