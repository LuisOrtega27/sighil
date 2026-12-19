/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   FormField.jsx
   Campo etiquetado con mensaje de error para los formularios de cuenta
   (Perfil y Administracion). size="sm" es el usado en Administracion y
   size="md" el usado en Perfil.
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

const LABEL_SM = "flex flex-col text-[11px] font-semibold text-slate-600";
const LABEL_MD = "flex flex-col text-xs font-semibold text-slate-600";
const ERROR_SM = "mt-1 text-[10px] font-normal text-red-600";
const ERROR_MD = "mt-1 text-[11px] font-normal text-red-600";

export const FormField = ({ label, error, size = "sm", children }) => {
  const isMd = size === "md";

  return (
    <label className={isMd ? LABEL_MD : LABEL_SM}>
      {label}
      {children}
      {error && <span className={isMd ? ERROR_MD : ERROR_SM}>{error}</span>}
    </label>
  );
};
