/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   siroh/ViewFichasModal.jsx
   Modal del boton "Ver fichas" del submenu SIROH. Busca registros anteriores
   por id, ficha_n o fecha_transcripcion (combinados con OR) y muestra
   todas las columnas de la ficha en una tabla con scroll horizontal.
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

import { useMemo, useState } from "react";

import { searchInspecciones } from "../../../api/siroh";
import Modal from "../../../shared/components/Modal";

const EMPTY_FILTERS = { id: "", ficha_n: "", fecha: "" };

const inputCls = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-sub focus:ring-1 focus:ring-sub"
const thCls = "whitespace-nowrap border-b border-slate-300 px-2.5 py-2 text-left text-[10px] font-bold uppercase tracking-wide text-slate-600"
const tdCls = "whitespace-nowrap border-b border-slate-100 px-2.5 py-2 text-[11px] text-slate-700"

const formatCell = (column, value) => {
  if (value === null || value === undefined || value === "") return "—";
  if (column === "id") return String(value).padStart(6, "0");
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return value.slice(0, 10);
  }
  return String(value);
};

const ViewFichasModal = ({ onClose, onOpen, canOpen = true }) => {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const activeFilters = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value.trim() !== "")
      );
      const rows = await searchInspecciones(activeFilters);
      setResults(Array.isArray(rows) ? rows : []);
      setSearched(true);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ?? "No se pudo realizar la búsqueda. Intente nuevamente."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setFilters(EMPTY_FILTERS);
    setResults([]);
    setSearched(false);
    setError("");
  };

  /* Las columnas se derivan de la primera fila: el backend devuelve SELECT *. */
  const columns = useMemo(
    () => (results.length ? Object.keys(results[0]) : []),
    [results]
  );

  return (
    <Modal
      title="Ver fichas"
      titleId="view-fichas-modal-title"
      description="Busca registros anteriores por número (id), código (ficha_n) o fecha de transcripción. Los filtros se combinan con OR."
      onClose={onClose}
      closeDisabled={loading}
      size="xl"
    >
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-5 grid gap-3 sm:grid-cols-[1fr_2fr_1fr_auto_auto] sm:items-end"
        >
          <label className="flex flex-col text-xs font-semibold text-slate-600">
            Número (id)
            <input
              name="id"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="Ej. 9 o 000009"
              value={filters.id}
              onChange={handleChange}
              className={inputCls}
            />
          </label>

          <label className="flex flex-col text-xs font-semibold text-slate-600">
            Código (ficha_n)
            <input
              name="ficha_n"
              type="text"
              autoComplete="off"
              placeholder="Ej. 01-02-03-ABC-04"
              value={filters.ficha_n}
              onChange={handleChange}
              className={inputCls}
            />
          </label>

          <label className="flex flex-col text-xs font-semibold text-slate-600">
            Fecha (fecha_transcripcion)
            <input
              name="fecha"
              type="date"
              value={filters.fecha}
              onChange={handleChange}
              className={inputCls}
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Buscando…" : "Buscar"}
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={loading}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-60"
          >
            Limpiar
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-red-100 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </p>
        )}

        <div className="mt-5 min-h-0 flex-1 overflow-auto rounded-lg border border-slate-200">
          {loading ? (
            <p className="p-8 text-center text-sm text-slate-500">Buscando registros…</p>
          ) : !searched ? (
            <p className="p-8 text-center text-sm text-slate-500">
              Ingresa un filtro y pulsa Buscar para ver los registros.
            </p>
          ) : results.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              No hay coincidencias con los filtros aplicados.
            </p>
          ) : (
            <table className="w-max border-collapse">
              <thead className="sticky top-0 bg-slate-100">
                <tr>
                  {canOpen && (
                    <th className={`${thCls} sticky left-0 z-10 bg-slate-100`}>Acción</th>
                  )}
                  {columns.map((column) => (
                    <th key={column} className={thCls}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100">
                    {canOpen && (
                      <td className={`${tdCls} sticky left-0 z-10 bg-white`}>
                        <button
                          type="button"
                          onClick={() => onOpen(row)}
                          className="rounded border border-primary px-2 py-1 text-[10px] font-bold text-primary transition hover:bg-primary hover:text-white"
                        >
                          Abrir
                        </button>
                      </td>
                    )}
                    {columns.map((column) => (
                      <td key={column} className={tdCls}>
                        {formatCell(column, row[column])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {searched && results.length > 0 && (
          <p className="mt-3 text-[11px] text-slate-400">
            {results.length} registro(s) — desplázate horizontalmente para ver todos los campos.
          </p>
        )}
    </Modal>
  );
};

export default ViewFichasModal;
