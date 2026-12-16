/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   Prmau.jsx
   Pagina principal del modulo PRMAU
   (Programa de Microzonificacion y Asentamientos Urbanos).

   Orquestador: items del sidebar + rutas de formularios + layout.

   Notas:
   - La navegacion usa rutas reales (/prmau/...): el formulario activo se
     renderiza con <Outlet/>. A diferencia de Siroh.jsx, aqui se desmonta al
     cambiar de seccion (decision explicita: ya no se conserva el estado de
     los formularios con "hidden").
   - Los items del menu se declaran aqui, en la pagina que llama al Sidebar.
   - Sin backend disponible: los submits usan e.preventDefault() y quedan
     marcados con TODO(backend) en los componentes de formulario.*/

import { lazy, Suspense, useCallback, useState } from "react";
import {
  FaArrowLeft,
  FaClipboardCheck,
  FaHouseChimneyUser,
  FaRightFromBracket,
} from "react-icons/fa6";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth";
import "../prmau.css";
import "../components/siroh/siroh.css";
import Sidebar, {
  SidebarFooterButton,
  SidebarFooterLink,
  SidebarLink,
  SidebarSubButton,
} from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";
import { FormVulne } from "../components/prmau/FormVulne";
import { FormSocio } from "../components/prmau/FormSocio";

const ViewRegistrosVulneModal = lazy(
  () => import("../components/prmau/ViewRegistrosVulneModal")
);

/* Configuracion estatica del menu (no un componente), consumida tambien
   por App.jsx para la redireccion inicial. */
// eslint-disable-next-line react-refresh/only-export-components
export const PRMAU_ITEMS = [
  {
    key: "vulnerabilidad",
    label: "Vulnerabilidad Física",
    icon: FaClipboardCheck,
    to: "/prmau/vulnerabilidad",
    submenu: "prmau",
    submenuId: "sub-prmau-vulne",
    children: [
      { id: "sub-link-ver-registros-vulne", label: "Ver registros", type: "button" },
    ],
  },
  {
    key: "socioeconomico",
    label: "Socioeconómico",
    icon: FaHouseChimneyUser,
    to: "/prmau/socioeconomico",
  },
];

const SectionPage = ({ id, children }) => (
  <div id={id} className="page-active h-full min-h-0">
    {children}
  </div>
);

// eslint-disable-next-line react-refresh/only-export-components
export const PRMAU_SECTION_ROUTES = [
  {
    key: "vulnerabilidad",
    path: "vulnerabilidad",
    element: (
      <SectionPage id="form-vulnerabilidad">
        <FormVulne />
      </SectionPage>
    ),
  },
  {
    key: "socioeconomico",
    path: "socioeconomico",
    element: (
      <SectionPage id="form-socioeconomico">
        <FormSocio />
      </SectionPage>
    ),
  },
];

export const Prmau = () => {
  const { pathname } = useLocation();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [viewRegistrosOpen, setViewRegistrosOpen] = useState(false);

  const activeKey = pathname.split("/")[2] || "vulnerabilidad";
  const isSectionOpen = (to) =>
    pathname === to || pathname.startsWith(`${to}/`);

  const handleViewRegistrosClose = useCallback(() => setViewRegistrosOpen(false), []);

  /* Al elegir una ficha de vulnerabilidad se abre el formulario
     socioeconomico con ese id para guardarlo en control_vfisica. */
  const handleSelectRegistro = useCallback(
    (registro) => {
      setViewRegistrosOpen(false);
      navigate(`/prmau/socioeconomico?control_vfisica=${registro.id}`);
    },
    [navigate]
  );

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div className="grid h-screen grid-cols-[300px_1fr] overflow-hidden bg-page text-ink">
      <Sidebar
        title="PRMAU"
        subtitle="Programa de Microzonificación y Asentamientos Urbanos"
        menuId="prmau-menu"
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
        {PRMAU_ITEMS.map((item) => (
          <li key={item.key}>
            <SidebarLink to={item.to} icon={item.icon}>
              {item.label}
            </SidebarLink>

            {item.key === "vulnerabilidad" && (
              <ul
                id={item.submenuId}
                className={`nav-submenu list-none pl-4 ${isSectionOpen(item.to) ? "is-open" : ""}`}
              >
                <SidebarSubButton
                  id="sub-link-ver-registros-vulne"
                  onClick={() => setViewRegistrosOpen(true)}
                >
                  Ver registros
                </SidebarSubButton>
              </ul>
            )}
          </li>
        ))}
      </Sidebar>

      <div className="min-w-0 min-h-0 grid h-full grid-rows-[auto_1fr] p-4 sm:p-6">
        <TopNavbar section={activeKey} fallback="vulnerabilidad" onLogout={handleLogout} />

        <main className="min-h-0 min-w-0 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {viewRegistrosOpen && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-2000 flex items-center justify-center bg-slate-950/70 text-sm text-white">
              Cargando modal…
            </div>
          }
        >
          <ViewRegistrosVulneModal
            onClose={handleViewRegistrosClose}
            onSelect={handleSelectRegistro}
          />
        </Suspense>
      )}
    </div>
  );
};
