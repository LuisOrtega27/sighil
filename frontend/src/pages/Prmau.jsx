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
     marcados con TODO(backend) en los componentes de formulario.
   - socio economico2.html se conserva en components/prmau como referencia. */

import { lazy, Suspense, useCallback, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth";
import "../prmau.css";
import "../components/siroh/siroh.css";
import Sidebar from "../components/Sidebar";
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
    label: "📋 Vulnerabilidad Física",
    to: "/prmau/vulnerabilidad",
    submenu: "prmau",
    submenuId: "sub-prmau-vulne",
    children: [
      { id: "sub-link-ver-registros-vulne", label: "Ver registros", type: "button" },
    ],
  },
  { key: "socioeconomico", label: "🏘️ Socioeconómico", to: "/prmau/socioeconomico" },
];

const SectionPage = ({ id, children }) => (
  <div id={id} className="page-active">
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

  const sidebarItems = PRMAU_ITEMS.map((item) =>
    item.key !== "vulnerabilidad"
      ? item
      : {
          ...item,
          children: item.children.map((child) =>
            child.id === "sub-link-ver-registros-vulne"
              ? { ...child, onClick: () => setViewRegistrosOpen(true) }
              : child
          ),
        }
  );

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div className="siroh-root flex min-h-screen bg-page text-ink">
      <Sidebar
        title="PRMAU"
        subtitle="Programa de Microzonificación y Asentamientos Urbanos"
        menuId="prmau-menu"
        items={sidebarItems}
        onLogout={handleLogout}
      />

      <main className="ml-72 w-[calc(100%-290px)] p-4">

        <TopNavbar section={activeKey} fallback="vulnerabilidad" onLogout={handleLogout} />

        <Outlet />
      </main>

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
