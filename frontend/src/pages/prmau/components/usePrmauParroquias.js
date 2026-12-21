import { useEffect, useState } from "react";
import { getParroquias } from "../../../api/catalogos";

/* Carga unica del catalogo de parroquias usado por los formularios PRMAU. */
export const usePrmauParroquias = () => {
  const [parroquias, setParroquias] = useState([]);
  const [catalogError, setCatalogError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadParroquias = async () => {
      try {
        const data = await getParroquias();
        if (!cancelled) setParroquias(data);
      } catch {
        if (!cancelled) setCatalogError(true);
      }
    };

    loadParroquias();
    return () => { cancelled = true; };
  }, []);

  return { parroquias, catalogError };
};
