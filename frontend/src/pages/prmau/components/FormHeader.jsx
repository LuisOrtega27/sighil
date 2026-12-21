import { INSTITUTION } from "../../../config/institution";

/* Cabecera institucional comun de los formularios PRMAU.
   El texto del titulo se pasa verbatim desde cada formulario y los campos
   de control/fechas se entregan como children. */
export const FormHeader = ({ title, children }) => {
  return (
    <header className="mb-6 flex flex-col gap-4 border-b-2 border-primary pb-4 md:flex-row md:items-center md:justify-between">
      <div className="flex-1 text-center md:text-left">
        <h1 className="text-xl font-bold text-primary md:text-2xl">
          {INSTITUTION.alcaldia}
        </h1>
        <h2 className="text-sm font-semibold text-secondary">
          {INSTITUTION.organismo}
        </h2>
        <h3 className="mt-0.5 text-sm font-medium text-ink">{title}</h3>
      </div>

      <div className="meta-info shrink-0">{children}</div>
    </header>
  );
};
