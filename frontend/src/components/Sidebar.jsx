/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   Sidebar.jsx
   Contenedor visual unico de SIGHIL, compartido por /siroh y /prmau.
   No contiene logica de rutas, permisos ni acciones: cada pagina compone
   su navegacion y acciones mediante children y footer.
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

import { Link, NavLink } from "react-router-dom";
import { INSTITUTION } from "../config/institution";

export const SidebarLink = ({ to, id, icon: Icon, children }) => (
  <NavLink
    id={id}
    to={to}
    end
    className={({ isActive }) =>
      `mb-1 flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] transition-colors ${
        isActive
          ? "bg-secondary font-semibold text-white shadow-xs"
          : "text-slate-200 hover:bg-white/10 hover:text-white"
      }`
    }
  >
    {Icon && <Icon className="h-4 w-4 shrink-0 opacity-90" />}
    <span className="truncate">{children}</span>
  </NavLink>
);

export const SidebarSubLink = ({ to, id, active, children }) => (
  <li>
    <NavLink
      id={id}
      to={to}
      end
      className={({ isActive }) => {
        const selected = active !== undefined ? active : isActive;
        return `mb-0.5 block cursor-pointer rounded-r border-l-2 py-1.5 pr-2.5 pl-3 text-xs transition-colors ${
          selected
            ? "border-l-sub bg-white/10 font-medium text-white"
            : "border-white/20 text-slate-300 hover:border-l-sub hover:bg-white/10 hover:text-white"
        }`;
      }}
    >
      {children}
    </NavLink>
  </li>
);

export const SidebarSubButton = ({ id, onClick, children }) => (
  <li>
    <button
      type="button"
      id={id}
      onClick={onClick}
      className="mb-0.5 block w-full cursor-pointer rounded-r border-l-2 border-white/20 bg-transparent py-1.5 pr-2.5 pl-3 text-left text-xs text-slate-200 transition-colors hover:border-l-white hover:bg-white/5 hover:text-white"
    >
      {children}
    </button>
  </li>
);

export const SidebarFooterLink = ({ to, icon: Icon, children }) => (
  <li>
    <Link
      to={to}
      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
      <span>{children}</span>
    </Link>
  </li>
);

export const SidebarFooterButton = ({ onClick, icon: Icon, children }) => (
  <li>
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-semibold text-red-300 transition-colors hover:bg-alert/20 hover:text-white"
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
      <span>{children}</span>
    </button>
  </li>
);

const Sidebar = ({ title, subtitle, menuId, children, footer }) => {
  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col justify-between overflow-y-auto bg-primary px-4 py-6 text-white shadow-lg">
      <div>
        <Link
          to="/"
          className="mb-4 flex max-h-22 w-full items-center justify-center rounded-xl bg-white/8 p-2.5 transition-colors hover:bg-white/12"
        >
          <img
            src={INSTITUTION.logo}
            alt={`Logo ${INSTITUTION.alcaldia}`}
            className="max-h-14 max-w-full object-contain"
          />
        </Link>

        <div className="text-center">
          <h2 className="mb-2 border-b border-secondary/60 pb-2 text-xl font-extrabold tracking-wide">
            {title}
          </h2>
          <p className="text-[10.5px] font-semibold uppercase leading-snug tracking-wider text-slate-300">
            {subtitle}
          </p>
        </div>

        <nav aria-label={`Navegación ${title}`} className="mt-6">
          <ul id={menuId} className="flex list-none flex-col gap-1">
            {children}
          </ul>
        </nav>
      </div>

      <div className="mt-6 space-y-3">
        {footer && (
          <ul className="list-none space-y-1 border-t border-white/15 pt-3">
            {footer}
          </ul>
        )}

        <div className="border-t border-white/15 pt-3 text-center text-[10.5px] leading-snug text-slate-400">
          {INSTITUTION.alcaldiaMunicipio}
          <br />
          {INSTITUTION.gestion}
          <br />
          <span className="font-semibold text-slate-300">{INSTITUTION.entorno}</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
