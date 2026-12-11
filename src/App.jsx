import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import CategoriaGestion from "./pages/CategoriaGestion";
import Encuestas from "./pages/Encuestas";
import Entrevistas from "./pages/Entrevistas";
import Documental from "./pages/Documental";
import Capitulo from "./pages/Capitulo";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AnalisisSubcategoria from "./pages/AnalisisSubcategoria";
import Metodologia from "./pages/Metodologia";
import PorQueEsteTema from "./pages/PorQueEsteTema";
import PlanMejora from "./pages/PlanMejora";
import Cierre from "./pages/Cierre";
import Defensa from "./pages/Defensa";
import Instrumentos from "./pages/Instrumentos";
import Reduccion from "./pages/Reduccion";
import AtlasTi from "./pages/AtlasTi";
import { Analytics } from "@vercel/analytics/react"; // ⬅️ Tu importación está perfecta aquí

// Componente auxiliar para subir al inicio al cambiar de página
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}


// Si se llegó a una página desde un enlace de la presentación /defensa,
// muestra un botón para volver a la misma diapositiva. Los «← Volver»
// propios de cada página que llevan al inicio también vuelven a /defensa.
function VolverDefensa() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  let desde = false;
  let diapo = 1;
  try {
    desde = sessionStorage.getItem("defensa-origen") === "1";
    diapo = Number(sessionStorage.getItem("defensa-slide") || 0) + 1;
  } catch {
    /* sin almacenamiento */
  }

  useEffect(() => {
    if (desde && pathname === "/") navigate("/defensa", { replace: true });
  }, [desde, pathname, navigate]);

  if (!desde || pathname === "/" || pathname === "/defensa") return null;
  return (
    <button
      type="button"
      onClick={() => navigate("/defensa")}
      style={{
        position: "fixed",
        right: 24,
        bottom: 24,
        zIndex: 9999,
        padding: "12px 20px",
        borderRadius: 999,
        border: "none",
        background: "#1F7A6D",
        color: "#fff",
        fontWeight: 700,
        fontSize: 16,
        boxShadow: "0 10px 30px rgba(0,0,0,.35)",
        cursor: "pointer",
      }}
    >
      ← Volver a la presentación (diapositiva {diapo})
    </button>
  );
}

// Componente principal unificado
export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <VolverDefensa />
      
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/categoria/:id" element={<CategoriaGestion />} />
        <Route path="/base-datos/encuestas" element={<Encuestas />} />
        <Route path="/base-datos/entrevistas" element={<Entrevistas />} />
        <Route path="/base-datos/documental" element={<Documental />} />
        <Route path="/capitulo/:numero" element={<Capitulo />} />
        <Route path="/analisis/:nombre" element={<AnalisisSubcategoria />} />
        <Route path="/metodologia" element={<Metodologia />} />
        <Route path="/por-que-este-tema" element={<PorQueEsteTema />} />
        <Route path="/plan-mejora" element={<PlanMejora />} />
        <Route path="/cierre" element={<Cierre />} />
        <Route path="/defensa" element={<Defensa />} />
        <Route path="/instrumentos/:tipo?" element={<Instrumentos />} />
        <Route path="/reduccion" element={<Reduccion />} />
        <Route path="/atlas" element={<AtlasTi />} />
      </Routes>

      <Analytics /> {/* ⬅️ Colocado aquí rastreará con éxito todas tus rutas */}
    </BrowserRouter>
  );
}
