/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   TopNavbar.jsx
   Barra superior compartida por SIROH, PRMAU, Perfil y Administracion:
   titulo/descripcion de la seccion activa y accesos rapidos de usuario.
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

import { FaArrowLeft, FaShieldHalved, FaUser } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { canAccessRoute } from "../../auth/ability";
import { useAuth } from "../../context/auth";

const SECTION_META = {
  // SIROH
  territorial: {
    title: "Gestión Territorial",
    desc: "Inventario y gestión de cuerpos de agua del municipio.",
  },
  geoportal: {
    title: "Geoportal Hídrico Municipal",
    desc: "Visor de mapas interactivo y mapas base (Capas SIG).",
  },
  siroh: {
    title: "SIROH (Obras Hidráulicas)",
    desc: "Sistema de Inspección y Registro de Obras Hidráulicas.",
  },
  meteorologia: {
    title: "Meteorología Municipal",
    desc: "Red pluviométrica, ingesta de lecturas y tablero de alerta temprana.",
  },
  hidrologia: {
    title: "Hidrología Municipal",
    desc: "Inventario y caracterización macro de cuencas.",
  },
  morfometria: {
    title: "Morfometría Municipal",
    desc: "Estudios de parámetros de forma y relieve.",
  },
  // PRMAU
  vulnerabilidad: {
    title: "Vulnerabilidad Física",
    desc: "Registro de vulnerabilidad física (IMGRAD).",
  },
  socioeconomico: {
    title: "Registro Socioeconómico",
    desc: "Levantamiento socioeconómico de ocupantes e inmueble.",
  },
  // Perfil
  perfil: {
    title: "Mi Perfil",
    desc: "Consulta y actualiza tus datos personales e institucionales.",
  },
  // Administracion (solo visible para administradores)
  administracion: {
    title: "Administración",
    desc: "Gestión de usuarios, roles y estadísticas de formularios.",
  },
};

const TopNavbar = ({ section, fallback = "territorial" }) => {
  // 1. Obtiene la habilidad CASL del usuario actual desde AuthContext.
  const { ability } = useAuth();
  const meta = SECTION_META[section] ?? SECTION_META[fallback] ?? SECTION_META.territorial;

  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
      <div>
        <Link
          to="/"
          id="siroh-back-home"
          className="inline-flex items-center gap-2 rounded-lg bg-secondary px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-primary"
        >
          <FaArrowLeft className="h-3.5 w-3.5" />
          <span>Volver al inicio</span>
        </Link>
      </div>

      <div className="min-w-50 flex-1 text-center">
        <h1 className="text-xl font-bold tracking-tight text-primary sm:text-2xl">
          {meta.title}
        </h1>
        <p className="mt-0.5 text-xs text-muted">{meta.desc}</p>
      </div>

      <div className="flex items-center gap-2.5">
        {/* 2. Renderiza el boton de Administracion solo si CASL permite acceder a la ruta /administracion. */}
        {canAccessRoute(ability, "/administracion") && (
          <Link
            to="/administracion"
            id="topnav-admin"
            title="Administración"
            aria-label="Administración"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-primary bg-primary text-white shadow-xs transition-opacity hover:opacity-90"
          >
            <FaShieldHalved className="h-4 w-4" />
          </Link>
        )}
        <Link
          to="/perfil"
          id="topnav-profile"
          title="Mi Perfil"
          aria-label="Mi Perfil"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-secondary bg-secondary text-white shadow-xs transition-colors hover:bg-primary"
        >
          <FaUser className="h-4 w-4" />
        </Link>
      </div>
    </header>
  );
};

export default TopNavbar;
