/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   useSirohEdit.js
   Aplica una ficha existente cuando la URL trae ?edit=<id>. El modal ya
   consulto el registro y lo pasa por location.state; si la URL se abre directo,
   se hace la consulta de respaldo. Al terminar limpia el query/state.
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

import { useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";

import { getInspeccion } from "../../../api/siroh";
import { useAuth } from "../../../context/auth";
import { canAccessSirohSection } from "../../../auth/ability";

export const useSirohEdit = ({ cargarInspeccion, setSaveMessage }) => {
  const { ability } = useAuth();
  /* Cualquier rol con acceso a fichas puede cargarla; solo admin/editor
     conserva la edición. Los demás la abren en modo consulta. */
  const puedeCargar = canAccessSirohSection(ability, "siroh");
  const soloLectura = !ability.can("edit", "SirohFicha");
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const editId = searchParams.get("edit");

  useEffect(() => {
    if (!editId) return undefined;

    if (!puedeCargar) {
      setSearchParams({}, { replace: true, state: {} });
      setSaveMessage({
        tipo: "error",
        texto: "Tu rol no puede cargar fichas existentes.",
      });
      return undefined;
    }

    let active = true;

    const load = async () => {
      try {
        const ficha = location.state?.ficha ?? (await getInspeccion(editId));
        if (!active) return;
        await cargarInspeccion(ficha, { soloLectura });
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
  }, [editId, puedeCargar, soloLectura, location.state, cargarInspeccion, setSaveMessage, setSearchParams]);

  return editId;
};
