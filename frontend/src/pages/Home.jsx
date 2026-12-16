import {
  FaArrowRight,
  FaClipboardList,
  FaHouseChimneyUser,
  FaRightFromBracket,
  FaShieldHalved,
  FaUser,
} from "react-icons/fa6";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth";
import { canAccess, ROUTE_ACCESS } from "../auth/permissions";
import { INSTITUTION } from "../config/institution";

const menu = [
  {
    to: "/siroh",
    titulo: "SIROH",
    descripcion: "Sistema de Inspección y Registro de Obras Hidraulicas.",
    icon: FaClipboardList,
  },
  {
    to: "/prmau",
    titulo: "PRMAU",
    descripcion: "Programa de Microzonificación y Asentamientos Urbanos.",
    icon: FaHouseChimneyUser,
  },
  {
    to: "/perfil",
    titulo: "Mi Perfil",
    descripcion: "Consulta y actualiza tus datos personales e institucionales.",
    icon: FaUser,
  },
  {
    to: "/administracion",
    titulo: "Administración",
    descripcion: "Gestiona usuarios, roles y estadísticas de formularios.",
    icon: FaShieldHalved,
  },
];

export const Home = () => {
  const { role, signOut } = useAuth();
  const navigate = useNavigate();
  const visibleMenu = menu.filter(({ to }) => canAccess(ROUTE_ACCESS[to], role));

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-page text-ink">
      {/* ============ BANNER ============ */}
      <header className="border-b-4 border-secondary bg-primary text-white shadow-md">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-6 py-10 md:flex-row">
          <div className="shrink-0 rounded-xl bg-white/10 p-4 ring-1 ring-white/15">
            <img
              src={INSTITUTION.logo}
              alt={`Logo ${INSTITUTION.alcaldia}`}
              className="h-20 w-auto md:h-26"
            />
          </div>

          <div className="text-center md:text-left">
            <p className="text-xs font-semibold uppercase tracking-widest text-sub md:text-sm">
              {INSTITUTION.alcaldia}
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">
              {INSTITUTION.nombre}
            </h1>
            <p className="mt-2 text-sm text-slate-200 md:text-base">
              {INSTITUTION.sigla} · {INSTITUTION.tagline}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              {INSTITUTION.coordinacion}
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300">
              {INSTITUTION.descripcion}
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-alert px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                <FaRightFromBracket className="h-3.5 w-3.5" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ============ MENÚ CENTRAL ============ */}
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 py-12">
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-primary md:text-3xl">
              Módulos del sistema
            </h2>
            <p className="mt-2 text-sm text-muted">
              Selecciona un módulo para consultar o registrar información técnica.
            </p>
          </div>

          <nav aria-label="Módulos principales" className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visibleMenu.map(({ to, titulo, descripcion, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="group flex flex-col justify-between rounded-xl border border-line border-t-4 border-t-secondary bg-surface p-6 shadow-xs transition-colors hover:border-secondary"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-lightblue text-secondary transition-colors group-hover:bg-secondary group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-primary">
                    {titulo}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {descripcion}
                  </p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-secondary group-hover:text-primary">
                  <span>Abrir módulo</span>
                  <FaArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </nav>
        </section>
      </main>

      {/* ============ FOOTER ============ */}
      <footer className="border-t border-line bg-primary text-slate-300">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 py-10 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <h4 className="text-base font-bold text-white">{INSTITUTION.sigla}</h4>
            <p className="mt-2 text-sm text-slate-300">{INSTITUTION.nombre}</p>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              {INSTITUTION.descripcion}
            </p>
          </div>

          <div>
            <h4 className="text-base font-bold text-white">Enlaces rápidos</h4>
            <ul className="mt-3 space-y-2 text-sm">
              {visibleMenu.map(({ to, titulo }) => (
                <li key={to}>
                  <Link to={to} className="transition-colors hover:text-sub">
                    {titulo}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-base font-bold text-white">Acceso institucional</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>{INSTITUTION.alcaldiaMunicipio}</li>
              <li>{INSTITUTION.gestion}</li>
              <li>{INSTITUTION.version}</li>
              <li>{INSTITUTION.acceso}</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto max-w-6xl px-6 py-4 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} {INSTITUTION.alcaldia} — {INSTITUTION.sigla}
          </div>
        </div>
      </footer>
    </div>
  );
};
