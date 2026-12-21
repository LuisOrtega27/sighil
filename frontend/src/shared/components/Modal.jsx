/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   Modal.jsx
   Contenedor comun de modales: overlay, cierre por backdrop/Escape,
   cabecera con titulo/descripcion y boton de cerrar.
   variant "plain" (tarjeta blanca con cierre arriba a la derecha) o
   "bar" (cabecera azul institucional).
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

import { useEffect } from "react";

/* Mientras se carga un modal diferido (React.lazy). */
export const ModalLoader = ({ children = "Cargando modal…" }) => (
  <div className="fixed inset-0 z-2000 flex items-center justify-center bg-slate-950/70 text-sm text-white">
    {children}
  </div>
);

const SIZE_CLASS = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-4xl",
  xl: "max-w-6xl",
};

const PANEL_CLASS = {
  plain: "flex max-h-[92vh] flex-col rounded-xl bg-white p-6 shadow-2xl",
  bar: "overflow-hidden rounded-2xl bg-white shadow-2xl",
};

const Modal = ({
  title,
  titleId,
  description,
  onClose,
  closeDisabled = false,
  closeOnEscape = true,
  closeLabel = "Cerrar",
  size = "md",
  variant = "plain",
  children,
}) => {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== "Escape" || closeDisabled) return;
      const allowed =
        typeof closeOnEscape === "function" ? closeOnEscape(event) : closeOnEscape;
      if (allowed) onClose?.();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose, closeDisabled, closeOnEscape]);

  const handleBackdrop = (event) => {
    if (event.target === event.currentTarget && !closeDisabled) onClose?.();
  };

  const sizeClass = SIZE_CLASS[size] ?? SIZE_CLASS.md;
  const panelClass = PANEL_CLASS[variant] ?? PANEL_CLASS.plain;

  return (
    <div
      className="fixed inset-0 z-2000 flex items-center justify-center bg-slate-950/70 p-4"
      onMouseDown={handleBackdrop}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`${sizeClass} ${panelClass}`}
      >
        {variant === "bar" ? (
          <div className="flex items-center justify-between gap-4 border-b border-line bg-primary px-5 py-3 text-white">
            <div>
              <h2 id={titleId} className="text-sm font-bold">
                {title}
              </h2>
              {description ? (
                <p className="text-[11px] text-slate-300">{description}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={closeDisabled}
              aria-label={closeLabel}
              className="rounded-lg px-3 py-1.5 text-lg leading-none text-white transition hover:bg-white/10 disabled:opacity-60"
            >
              ×
            </button>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id={titleId} className="text-base font-bold text-slate-900">
                {title}
              </h2>
              {description ? (
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={closeDisabled}
              aria-label={closeLabel}
              className="rounded-lg px-2 py-1 text-lg leading-none text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-60"
            >
              ×
            </button>
          </div>
        )}

        {children}
      </div>
    </div>
  );
};

export default Modal;
