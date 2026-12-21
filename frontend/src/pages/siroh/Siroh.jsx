/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   Siroh.jsx
   Pagina principal del entorno SIROH (antes: siroh.html).
   Orquestador: items del sidebar + rutas de secciones + layout.

   Notas de migracion:
   - La navegacion ya no usa useState: cada item del sidebar apunta a una
     ruta real (/siroh/...) y la seccion activa se renderiza con <Outlet/>.
   - switchMeteorologiaSubPage() del original se resuelve con el query "?sub=".
   - Los items (ids, textos, permisos y submenus) se declaran aqui, en la
     pagina que llama al Sidebar; el componente Sidebar solo los renderiza.
   - El JS original del HTML (js/base.js, js/components/*, js/services/*,
     js/helpers/*) NO existe en el repo: sus acciones estan
     re-implementadas o marcadas con TODO en cada componente.
   - siroh.html se conserva en esta carpeta como referencia. */

import { lazy, Suspense, useCallback, useState } from "react";
import {
  FaArrowLeft,
  FaBroom,
  FaWater,
  FaChartColumn,
  FaClipboardList,
  FaCloudRain,
  FaCompassDrafting,
  FaDroplet,
  FaEarthAmericas,
  FaMapLocationDot,
  FaRightFromBracket,
} from "react-icons/fa6";
import { Navigate, Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/auth";
import { canAccessSirohSection } from "../../auth/ability";
import { INSTITUTION } from "../../config/institution";
import "../siroh/components/siroh.css";
import Sidebar, {
  SidebarFooterButton,
  SidebarFooterLink,
  SidebarLink,
  SidebarSubButton,
  SidebarSubLink,
} from "../../shared/components/Sidebar";
import TopNavbar from "../../shared/components/TopNavbar";
import { ModalLoader } from "../../shared/components/Modal";
import { SectionPage } from "../../shared/components/SectionPage";
import Territorial from "./sections/Territorial";
import Geoportal from "./sections/Geoportal";
import SirohForm from "./components/SirohForm";
import Meteorologia from "./sections/Meteorologia";
import Hidrologia from "./sections/Hidrologia";
import Morfometria from "./sections/Morfometria";
import Dashboard from "./sections/Dashboard";
import RegistroLimpiezas from "./sections/RegistroLimpiezas";
import SaneamientoHidrico from "./sections/SaneamientoHidrico";
import { DASHBOARD_SUB_LINKS, MET_SUB_LINKS } from "./components/options";

const EditFichaModal = lazy(() => import("./components/EditFichaModal"));
const ViewFichasModal = lazy(() => import("./components/ViewFichasModal"));

const buildSubChildren = (basePath, idPrefix, links) =>
  links.map(({ key, label }) => ({
    key,
    id: `${idPrefix}-${key}`,
    label,
    to: `${basePath}?sub=${key}`,
    sub: key,
  }));

const DASHBOARD_CHILDREN = buildSubChildren(
  "/siroh/dashboard",
  "sublink-dashboard",
  DASHBOARD_SUB_LINKS,
);

const MET_CHILDREN = buildSubChildren(
  "/siroh/meteorologia",
  "sublink",
  MET_SUB_LINKS,
);

/* Fuente de verdad del menu de SIROH: la consume el Sidebar y las guardas
   de ruta definidas en App.jsx. Es configuracion estatica, no un componente. */
// eslint-disable-next-line react-refresh/only-export-components
export const SIROH_ITEMS = [
  {
    key: "dashboard",
    id: "link-dashboard",
    label: "Dashboard",
    icon: FaChartColumn,
    to: "/siroh/dashboard",
    submenu: "dashboard",
    submenuId: "sub-dashboard-list",
    children: DASHBOARD_CHILDREN,
  },
  {
    key: "territorial",
    id: "link-territorial",
    label: "Gestión territorial",
    icon: FaMapLocationDot,
    to: "/siroh/territorial",
  },
  {
    key: "geoportal",
    id: "link-geoportal",
    label: "Geoportal Hídrico",
    icon: FaEarthAmericas,
    to: "/siroh/geoportal",
  },
  {
    key: "siroh",
    id: "link-siroh",
    label: "SIROH (Obras)",
    icon: FaClipboardList,
    to: "/siroh/siroh",
    submenu: "ficha",
    submenuId: "sub-for-list",
    children: [
      { id: "sub-link-ver-fichas", label: "Ver fichas", type: "button" },
      { id: "sub-link-editar-ficha", label: "Editar ficha", type: "button" },
      { id: "sub-link-ficha-original", label: "Ficha original", to: "/siroh-raw-Form" },
    ],
  },
  {
    key: "registro-limpiezas",
    id: "link-registro-limpiezas",
    label: "Diario de registro de limpiezas",
    icon: FaBroom,
    to: "/siroh/registro-limpiezas",
  },
  {
    key: "saneamiento-hidrico",
    id: "link-saneamiento-hidrico",
    label: "Saneamiento Hídrico",
    icon: FaWater,
    to: "/siroh/saneamiento-hidrico",
  },
  {
    key: "meteorologia",
    id: "link-meteorologia",
    label: "Meteorología Municipal",
    icon: FaCloudRain,
    to: "/siroh/meteorologia",
    submenu: "met",
    submenuId: "sub-met-list",
    children: MET_CHILDREN,
  },
  {
    key: "hidrologia",
    id: "link-hidrologia",
    label: "Hidrología Municipal",
    icon: FaDroplet,
    to: "/siroh/hidrologia",
  },
  {
    key: "morfometria",
    id: "link-morfometria",
    label: "Morfometría Municipal",
    icon: FaCompassDrafting,
    to: "/siroh/morfometria",
  },
];

/* La subvista del dashboard viaja en la URL (?sub=...). Si falta o no es
   valida, se normaliza para que el sidebar marque "Resumen" como activa. */
const DashboardRoute = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get("sub");

  if (!DASHBOARD_SUB_LINKS.some(({ key }) => key === requested)) {
    return <Navigate to="?sub=resumen" replace />;
  }

  return (
    <Dashboard
      sub={requested}
      onSubChange={(next) =>
        setSearchParams((prev) => {
          const params = new URLSearchParams(prev);
          params.set("sub", next);
          return params;
        })
      }
    />
  );
};

/* La subvista de meteorologia viaja en la URL (?sub=...). Si falta o no es
   valida, se normaliza para que el sidebar marque "Estaciones" como activa. */
const MeteorologiaRoute = () => {
  const [searchParams] = useSearchParams();
  const requested = searchParams.get("sub");

  if (!MET_SUB_LINKS.some(({ key }) => key === requested)) {
    return <Navigate to="?sub=estaciones" replace />;
  }

  return <Meteorologia sub={requested} />;
};

/* Cada entrada se monta como ruta hija; App.jsx decide que renderiza segun
   la URL y aplica la guarda de permisos con el "access" de cada item. */
// eslint-disable-next-line react-refresh/only-export-components
export const SIROH_SECTION_ROUTES = [
  { key: "dashboard", path: "dashboard", element: (<SectionPage id="page-dashboard"><DashboardRoute /></SectionPage>) },
  { key: "territorial", path: "territorial", element: (<SectionPage id="page-territorial"><Territorial /></SectionPage>) },
  { key: "geoportal", path: "geoportal", element: (<SectionPage id="page-geoportal"><Geoportal /></SectionPage>) },
  { key: "siroh", path: "siroh", element: (<SectionPage id="page-siroh"><SirohForm /></SectionPage>) },
  { key: "registro-limpiezas", path: "registro-limpiezas", element: (<SectionPage id="page-registro-limpiezas"><RegistroLimpiezas /></SectionPage>) },
  { key: "saneamiento-hidrico", path: "saneamiento-hidrico", element: (<SectionPage id="page-saneamiento-hidrico"><SaneamientoHidrico /></SectionPage>) },
  { key: "meteorologia", path: "meteorologia", element: (<SectionPage id="page-meteorologia"><MeteorologiaRoute /></SectionPage>) },
  { key: "hidrologia", path: "hidrologia", element: (<SectionPage id="page-hidrologia"><Hidrologia /></SectionPage>) },
  { key: "morfometria", path: "morfometria", element: (<SectionPage id="page-morfometria"><Morfometria /></SectionPage>) },
];

export const Siroh = () => {
  const { signOut, ability } = useAuth();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const sub = new URLSearchParams(search).get("sub");
  const [editFichaOpen, setEditFichaOpen] = useState(false);
  const [viewFichasOpen, setViewFichasOpen] = useState(false);

  const handleEditFichaClose = useCallback(() => setEditFichaOpen(false), []);
  const handleViewFichasClose = useCallback(() => setViewFichasOpen(false), []);
  /* "Editar ficha" y "Abrir" de "Ver fichas" comparten el flujo de carga. */
  const handleOpenFicha = useCallback((ficha) => {
    setEditFichaOpen(false);
    setViewFichasOpen(false);
    navigate(`/siroh/siroh?edit=${ficha.id}`, { state: { ficha } });
  }, [navigate]);

  /* "Editar ficha" exige permiso de edición, distinto del permiso de alta:
     1. La habilidad CASL viene de AuthContext (calculada por rol).
     2. ability.can('edit','SirohFicha') es true solo para admin/editor.
     3. Con eso se muestra/oculta el boton y el modal de editar ficha. */
  const puedeEditarFicha = ability.can("edit", "SirohFicha");

  const isSectionOpen = (to) =>
    pathname === to || pathname.startsWith(`${to}/`);

  /* Mientras el index redirige, el titulo usa la primera seccion permitida. */
  const activeKey =
    pathname.split("/")[2] ||
    SIROH_ITEMS.find(({ key }) => canAccessSirohSection(ability, key))?.key ||
    "geoportal";

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div className="grid h-screen grid-cols-[300px_1fr] overflow-hidden bg-page text-ink">
        <Sidebar
          title={INSTITUTION.sigla}
          subtitle={INSTITUTION.tagline}
          menuId="main-menu"
          footer={
            <>
              <SidebarFooterLink to="/" icon={FaArrowLeft}>
                Volver al inicio
              </SidebarFooterLink>
              <SidebarFooterButton onClick={handleLogout} icon={FaRightFromBracket}>
                Cerrar sesión
              </SidebarFooterButton>
            </>
          }
        >
          {SIROH_ITEMS.map((item) => (
            <li key={item.key}>
              <SidebarLink id={item.id} to={item.to} icon={item.icon}>
                {item.label}
              </SidebarLink>
  
              {item.key === "siroh" && (
                <ul
                  id={item.submenuId}
                  className={`nav-submenu list-none pl-4 ${isSectionOpen(item.to) ? "is-open" : ""}`}
                >
                  <SidebarSubButton
                    id="sub-link-ver-fichas"
                    onClick={() => setViewFichasOpen(true)}
                  >
                    Ver fichas
                  </SidebarSubButton>
                  {puedeEditarFicha && (
                    <SidebarSubButton
                      id="sub-link-editar-ficha"
                      onClick={() => setEditFichaOpen(true)}
                    >
                      Editar ficha
                    </SidebarSubButton>
                  )}
                  <SidebarSubLink id="sub-link-ficha-original" to="/siroh-raw-Form">
                    Ficha original
                  </SidebarSubLink>
                </ul>
              )}
  
              {(item.key === "dashboard" || item.key === "meteorologia") && (
                <ul
                  id={item.submenuId}
                  className={`mb-2.5 list-none pl-4 ${isSectionOpen(item.to) ? "" : "hidden"}`}
                >
                  {item.children.map((child) => (
                    <SidebarSubLink
                      key={child.key}
                      id={child.id}
                      to={child.to}
                      active={sub === child.sub}
                    >
                      {child.label}
                    </SidebarSubLink>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </Sidebar>
  
        <div className="min-w-0 min-h-0 grid h-full grid-rows-[auto_1fr] p-4 sm:p-6">
          <TopNavbar section={activeKey} onLogout={handleLogout} />

          <main className="min-h-0 min-w-0 overflow-y-auto">
            <Outlet />
          </main>
        </div>
  
        {puedeEditarFicha && editFichaOpen && (
          <Suspense fallback={<ModalLoader />}>
            <EditFichaModal
              onClose={handleEditFichaClose}
              onLoaded={handleOpenFicha}
            />
          </Suspense>
        )}
  
        {viewFichasOpen && (
          <Suspense fallback={<ModalLoader />}>
            <ViewFichasModal
              // canOpen={puedeAbrirFicha}
              onClose={handleViewFichasClose}
              onOpen={handleOpenFicha}
            />
          </Suspense>
        )}
      
    </div>

  );
};
