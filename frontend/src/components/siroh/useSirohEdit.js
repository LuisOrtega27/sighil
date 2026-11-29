/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   useSirohEdit.js
   Aplica una ficha existente cuando la URL trae ?edit=<cod_n>. El modal ya
   consulto el registro y lo pasa por location.state; si la URL se abre directo,
   se hace la consulta de respaldo. Al terminar limpia el query/state.
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

import { useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";

import { getInspeccion } from "../../api/siroh";
import { useAuth } from "../../context/auth";
import { canAccess, SIROH_EDIT_ACCESS } from "../../auth/permissions";

export const useSirohEdit = ({ cargarInspeccion, setSaveMessage }) => {
  const { role } = useAuth();
  const puedeEditar = canAccess(SIROH_EDIT_ACCESS, role);
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const editId = searchParams.get("edit");

  useEffect(() => {
    if (!editId) return undefined;

    /* El transcriptor puede dar de alta fichas, pero no cargar una existente
       para modificarla. Se limpia la URL y se avisa sin consultar al backend. */
    if (!puedeEditar) {
      setSearchParams({}, { replace: true, state: {} });
      setSaveMessage({
        tipo: "error",
        texto: "Tu rol no puede editar fichas existentes. Puedes crear una nueva ficha.",
      });
      return undefined;
    }

    let active = true;

    const load = async () => {
      try {
        const ficha = location.state?.ficha ?? (await getInspeccion(editId));
        if (!active) return;
        await cargarInspeccion(ficha);
      } catch {
        if (active) {
          setSaveMessage({
            tipo: "error",
            texto: "No se pudo cargar la ficha solicitada.",
          });
        }
      } finally {
        if (active) setSearchParams({}, { replace: true, state: {} });
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [editId, puedeEditar, location.state, cargarInspeccion, setSaveMessage, setSearchParams]);

  return editId;
};
