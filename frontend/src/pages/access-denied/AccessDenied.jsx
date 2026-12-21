import { FaArrowLeft } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/auth";
import { ROLE_LABELS } from "../../auth/permissions";
import { INSTITUTION } from "../../config/institution";

export const AccessDenied = () => {
  const { role } = useAuth();

  return (
    <div className="flex min-h-screen items-center justify-center bg-page p-6 text-ink">
      <div className="w-full max-w-md rounded-2xl border border-line border-t-4 border-t-alert bg-surface p-8 text-center shadow-md">
        <div className="flex items-center justify-center gap-3 border-b border-line pb-5">
          <img
            src={INSTITUTION.logo}
            alt={`Logo ${INSTITUTION.alcaldia}`}
            className="h-10 w-auto"
          />
          <div className="text-left">
            <p className="text-sm font-bold text-primary">{INSTITUTION.sigla}</p>
            <p className="text-[11px] text-muted">{INSTITUTION.alcaldia}</p>
          </div>
        </div>

        <p className="mt-6 font-mono text-5xl font-black text-alert">403</p>
        <h1 className="mt-3 text-xl font-bold tracking-tight text-primary">
          Acceso denegado
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Tu rol ({ROLE_LABELS[role] ?? "sin rol"}) no tiene permiso para ver esta sección.
          Si necesitas acceso, solicítalo al administrador del sistema.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-secondary px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-primary"
        >
          <FaArrowLeft className="h-3.5 w-3.5" />
          <span>Volver al inicio</span>
        </Link>

        <p className="mt-6 border-t border-line pt-4 text-[11px] text-muted">
          {INSTITUTION.nombre} · {INSTITUTION.version}
        </p>
      </div>
    </div>
  );
};
