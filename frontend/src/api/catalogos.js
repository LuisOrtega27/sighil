import client from "./client";

export const getCuencas = async () => {
    const { data } = await client.get("/catalogos/cuencas");
    return data;
};

export const getSubcuencas = async (cuencaId) => {
    const { data } = await client.get("/catalogos/subcuencas", {
        params: { cuenca_id: cuencaId },
    });
    return data;
};

export const getEstados = async () => {
    const { data } = await client.get("/catalogos/estados");
    return data;
};

export const getMunicipios = async (estadoId) => {
    const params = estadoId ? { estado_id: estadoId } : undefined;
    const { data } = await client.get("/catalogos/municipios", { params });
    return data;
};

export const getParroquias = async (municipioId) => {
    const params = municipioId ? { municipio_id: municipioId } : undefined;
    const { data } = await client.get("/catalogos/parroquias", { params });
    return data;
};

export const getSectores = async (parroquiaId) => {
    const params = parroquiaId ? { parroquia_id: parroquiaId } : undefined;
    const { data } = await client.get("/catalogos/sectores", { params });
    return data;
};
