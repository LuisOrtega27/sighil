/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   prmau/ViewRegistrosVulneModal.jsx
   Modal del boton "Ver registros" del submenu de vulnerabilidad fisica.
   Lista las fichas de ficha_vf e indica cuantos registros socioeconomicos
   las referencian mediante ficha_se.control_vfisica, con un menu desplegable
   para ver los ids de esas fichas_se y el total de fichas asociadas. Al
   seleccionar una ficha se avisa a la pagina para abrir el formulario
   socioeconomico con ese id.
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

import { useEffect, useMemo, useState } from "react";

import { getVulnerabilidades } from "../../api/prmau";

const thCls = "whitespace-nowrap border-b border-slate-300 px-2.5 py-2 text-left text-[10px] font-bold uppercase tracking-wide text-slate-600";
const tdCls = "whitespace-nowrap border-b border-slate-100 px-2.5 py-2 text-[11px] text-slate-700";

const formatId = (value) => String(value).padStart(6, "0");

const formatDate = (value) => {
  if (value === null || value === undefined || value === "") return "—";
  return String(value).slice(0, 10);
};

const formatCell = (value) => {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
};

const socioBadgeCls =
  "inline-block whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600";

const socioIdsOf = (row) => {
  if (!Array.isArray(row?.socio_ids)) return [];

  return row.socio_ids
    .map((id) => Number(id))
    .filter((id) => Number.isFinite(id));
};

const socioTotalText = (count) =>
  `Total: ${count} ${count === 1 ? "ficha asociada" : "fichas asociadas"}`;

const ViewRegistrosVulneModal = ({ onClose, onSelect }) => {
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getVulnerabilidades();
        if (!cancelled) {
          setRows(
            Array.isArray(data)
              ? data.map((row) => ({
                  ...row,
                  socio_count: Number(row.socio_count) || 0,
                  socio_ids: socioIdsOf(row),
                }))
              : []
          );
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError.response?.data?.message ??
              "No se pudieron cargar los registros de vulnerabilidad."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleBackdrop = (event) => {
    if (event.target === event.currentTarget) onClose();
  };

  /* El filtro es local: el endpoint devuelve el listado completo. */
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return rows;

    return rows.filter((row) =>
      [row.id, formatId(row.id), row.cedula, row.apellidos_nombres, row.cod_catastral]
        .some((value) => String(value ?? "").toLowerCase().includes(term))
    );
  }, [rows, query]);

  return (
    <div
      className="fixed inset-0 z-2000 flex items-center justify-center bg-slate-950/70 p-4"
      onMouseDown={handleBackdrop}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="view-registros-vulne-modal-title"
        className="flex max-h-[92vh] w-full max-w-6xl flex-col rounded-xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="view-registros-vulne-modal-title" className="text-base font-bold text-slate-900">
              Registros de Vulnerabilidad Física
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Selecciona un registro para completar el formulario socioeconómico vinculado.
              La columna Socioeconómico permite consultar los IDs de las fichas de
              ficha_se asociadas mediante control_vfisica y muestra el total de fichas.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-lg px-2 py-1 text-lg leading-none text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            ×
          </button>
        </div>

        <div className="mt-5">
          <label className="flex flex-col text-xs font-semibold text-slate-600">
            Buscar registro
            <input
              type="text"
              autoComplete="off"
              placeholder="N° de ficha, cédula, nombre o código catastral"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-sub focus:ring-1 focus:ring-sub"
            />
          </label>
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-red-100 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </p>
        )}

        <div className="mt-5 min-h-0 flex-1 overflow-auto rounded-lg border border-slate-200">
          {loading ? (
            <p className="p-8 text-center text-sm text-slate-500">Cargando registros…</p>
          ) : filtered.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              {rows.length === 0
                ? "Todavía no hay registros de vulnerabilidad."
                : "No hay registros que coincidan con la búsqueda."}
            </p>
          ) : (
            <table className="w-full border-collapse">
              <thead className="sticky top-0 bg-slate-100">
                <tr>
                  <th className={thCls}>Acción</th>
                  <th className={thCls}>ID</th>
                  <th className={thCls}>Cédula</th>
                  <th className={thCls}>Apellidos y Nombres</th>
                  <th className={thCls}>Código Catastral</th>
                  <th className={thCls}>F. Levantamiento</th>
                  <th className={thCls}>F. Transcripción</th>
                  <th className={thCls}>Socioeconómico</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className={tdCls}>
                      <button
                        type="button"
                        onClick={() => onSelect(row)}
                        className="rounded border border-primary px-2 py-1 text-[10px] font-bold text-primary transition hover:bg-primary hover:text-white"
                      >
                        Seleccionar
                      </button>
                    </td>
                    <td className={tdCls}>{formatId(row.id)}</td>
                    <td className={tdCls}>{formatCell(row.cedula)}</td>
                    <td className={tdCls}>{formatCell(row.apellidos_nombres)}</td>
                    <td className={tdCls}>{formatCell(row.cod_catastral)}</td>
                    <td className={tdCls}>{formatDate(row.fch_levan)}</td>
                    <td className={tdCls}>{formatDate(row.fecha_transcripcion)}</td>
                    <td className={tdCls}>
                      {row.socio_count > 0 ? (
                        <div className="flex w-36 flex-col gap-1">
                          <select
                            defaultValue=""
                            aria-label={`Fichas socioeconómicas de la ficha ${formatId(row.id)}`}
                            className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-[10px] text-slate-700 outline-none transition focus:border-sub focus:ring-1 focus:ring-sub"
                          >
                            <option value="">Ver IDs ({row.socio_count})</option>
                            {row.socio_ids.map((socioId) => (
                              <option key={socioId} value={socioId}>
                                {formatId(socioId)}
                              </option>
                            ))}
                          </select>
                          <span className="text-[10px] font-semibold text-slate-500">
                            {socioTotalText(row.socio_count)}
                          </span>
                        </div>
                      ) : (
                        <span className={socioBadgeCls}>Sin registro socioeconómico</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {!loading && !error && (
          <p className="mt-3 text-[11px] text-slate-400">
            {filtered.length} registro(s) mostrado(s).
          </p>
        )}
      </div>
    </div>
  );
};

export default ViewRegistrosVulneModal;
