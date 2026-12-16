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
import { useAuth } from "../context/auth";
import { canAccess, SIROH_EDIT_ACCESS, SIROH_SECTION_ACCESS } from "../auth/permissions";
import { INSTITUTION } from "../config/institution";
import "../components/siroh/siroh.css";
import Sidebar, {
  SidebarFooterButton,
  SidebarFooterLink,
  SidebarLink,
  SidebarSubButton,
  SidebarSubLink,
} from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";
import Territorial from "../components/siroh/Territorial";
import Geoportal from "../components/siroh/Geoportal";
import SirohForm from "../components/siroh/SirohForm";
import Meteorologia from "../components/siroh/Meteorologia";
import Hidrologia from "../components/siroh/Hidrologia";
import Morfometria from "../components/siroh/Morfometria";
import Dashboard from "../components/siroh/Dashboard";
import { DASHBOARD_SUB_LINKS, MET_SUB_LINKS } from "../components/siroh/options";

const EditFichaModal = lazy(() => import("../components/siroh/EditFichaModal"));
const ViewFichasModal = lazy(() => import("../components/siroh/ViewFichasModal"));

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
    access: SIROH_SECTION_ACCESS.dashboard,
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
    access: SIROH_SECTION_ACCESS.territorial,
  },
  {
    key: "geoportal",
    id: "link-geoportal",
    label: "Geoportal Hídrico",
    icon: FaEarthAmericas,
    to: "/siroh/geoportal",
    access: SIROH_SECTION_ACCESS.geoportal,
  },
  {
    key: "siroh",
    id: "link-siroh",
    label: "SIROH (Obras)",
    icon: FaClipboardList,
    to: "/siroh/siroh",
    access: SIROH_SECTION_ACCESS.siroh,
    submenu: "ficha",
    submenuId: "sub-for-list",
    children: [
      { id: "sub-link-ver-fichas", label: "Ver fichas", type: "button" },
      { id: "sub-link-editar-ficha", label: "Editar ficha", type: "button" },
      { id: "sub-link-ficha-original", label: "Ficha original", to: "/siroh-raw-Form" },
    ],
  },
  {
    key: "meteorologia",
    id: "link-meteorologia",
    label: "Meteorología Municipal",
    icon: FaCloudRain,
    to: "/siroh/meteorologia",
    access: SIROH_SECTION_ACCESS.meteorologia,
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
    access: SIROH_SECTION_ACCESS.hidrologia,
  },
  {
    key: "morfometria",
    id: "link-morfometria",
    label: "Morfometría Municipal",
    icon: FaCompassDrafting,
    to: "/siroh/morfometria",
    access: SIROH_SECTION_ACCESS.morfometria,
  },
];

const SectionPage = ({ id, children }) => (
  <div id={id} className="page-active h-full min-h-0">
    {children}
  </div>
);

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
  {
    key: "dashboard",
    path: "dashboard",
    access: SIROH_SECTION_ACCESS.dashboard,
    element: (
      <SectionPage id="page-dashboard">
        <DashboardRoute />
      </SectionPage>
    ),
  },
  {
    key: "territorial",
    path: "territorial",
    access: SIROH_SECTION_ACCESS.territorial,
    element: (
      <SectionPage id="page-territorial">
        <Territorial />
      </SectionPage>
    ),
  },
  {
    key: "geoportal",
    path: "geoportal",
    access: SIROH_SECTION_ACCESS.geoportal,
    element: (
      <SectionPage id="page-geoportal">
        <Geoportal />
      </SectionPage>
    ),
  },
  {
    key: "siroh",
    path: "siroh",
    access: SIROH_SECTION_ACCESS.siroh,
    element: (
      <SectionPage id="page-siroh">
        <SirohForm />
      </SectionPage>
    ),
  },
  {
    key: "meteorologia",
    path: "meteorologia",
    access: SIROH_SECTION_ACCESS.meteorologia,
    element: (
      <SectionPage id="page-meteorologia">
        <MeteorologiaRoute />
      </SectionPage>
    ),
  },
  {
    key: "hidrologia",
    path: "hidrologia",
    access: SIROH_SECTION_ACCESS.hidrologia,
    element: (
      <SectionPage id="page-hidrologia">
        <Hidrologia />
      </SectionPage>
    ),
  },
  {
    key: "morfometria",
    path: "morfometria",
    access: SIROH_SECTION_ACCESS.morfometria,
    element: (
      <SectionPage id="page-morfometria">
        <Morfometria />
      </SectionPage>
    ),
  },
];

export const Siroh = () => {
  const { signOut, role } = useAuth();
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
     el transcriptor crea fichas pero no modifica las ya existentes. */
  const puedeEditarFicha = canAccess(SIROH_EDIT_ACCESS, role);

  const isSectionOpen = (to) =>
    pathname === to || pathname.startsWith(`${to}/`);

  /* Mientras el index redirige, el titulo usa la primera seccion permitida. */
  const activeKey =
    pathname.split("/")[2] ||
    SIROH_ITEMS.find(({ access }) => canAccess(access, role))?.key ||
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
          <Suspense
            fallback={
              <div className="fixed inset-0 z-2000 flex items-center justify-center bg-slate-950/70 text-sm text-white">
                Cargando modal…
              </div>
            }
          >
            <EditFichaModal
              onClose={handleEditFichaClose}
              onLoaded={handleOpenFicha}
            />
          </Suspense>
        )}
  
        {viewFichasOpen && (
          <Suspense
            fallback={
              <div className="fixed inset-0 z-2000 flex items-center justify-center bg-slate-950/70 text-sm text-white">
                Cargando modal…
              </div>
            }
          >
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
