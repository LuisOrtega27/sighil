/* Armado del codigo catastral PRMAU.
   Formato vulnerabilidad: EE-MMM-PPP-U01-SSS-MMM-PPP (26 caracteres con guiones).
   Formato socioeconomico:  EE-MMM-PPP-U01-SSS-MMM-PPP-SPP-NN-UU (36 caracteres con guiones).
   Los segmentos vienen del `codigo` de cada catalogo; los ultimos segmentos
   los ingresa el usuario y se completan con ceros a la izquierda. */

const AMBIENTE = "U01";
const ANCHO_AMBIENTE = 3;

const ANCHOS = {
    estado: 2,
    municipio: 3,
    parroquia: 3,
    sector: 3,
    manzana: 3,
    parcela: 3,
};

const ANCHOS_SOCIO = {
    ...ANCHOS,
    subparcela: 3,
    nivel: 2,
    unidad: 2,
};

export const LARGO_CODIGO_CATASTRAL = 26;
export const LARGO_CODIGO_CATASTRAL_SOCIO = 36;

/* Unicos registros existentes en los catalogos de la base de datos. */
export const ESTADO_FIJO = { codigo: "01", nombre: "DISTRITO CAPITAL" };
export const MUNICIPIO_FIJO = { codigo: "001", nombre: "LIBERTADOR" };

const normalizar = (valor, ancho) => {
    if (valor === undefined || valor === null) return "";
    const texto = String(valor).trim();
    if (!texto || texto.length > ancho) return "";
    return texto.padStart(ancho, "0");
};

/* El ambito es alfanumerico fijo (U01): no se rellena con ceros, solo se
   exige el ancho exacto para no romper el formato del codigo. */
const ambienteDe = (valor) => {
    const texto = String(valor ?? AMBIENTE).trim();
    return texto.length === ANCHO_AMBIENTE ? texto : "";
};

export const buildCodigoCatastral = ({
    estado,
    municipio,
    parroquia,
    sector,
    manzana,
    parcela,
}) => {
    const partes = [
        normalizar(estado, ANCHOS.estado),
        normalizar(municipio, ANCHOS.municipio),
        normalizar(parroquia, ANCHOS.parroquia),
        AMBIENTE,
        normalizar(sector, ANCHOS.sector),
        normalizar(manzana, ANCHOS.manzana),
        normalizar(parcela, ANCHOS.parcela),
    ];

    if (partes.some((parte) => !parte)) return "";

    return partes.join("-");
};

export const buildCodigoCatastralSocio = ({
    estado,
    municipio,
    parroquia,
    ambito = AMBIENTE,
    sector,
    manzana,
    parcela,
    subparcela,
    nivel,
    unidad,
}) => {
    const partes = [
        normalizar(estado, ANCHOS_SOCIO.estado),
        normalizar(municipio, ANCHOS_SOCIO.municipio),
        normalizar(parroquia, ANCHOS_SOCIO.parroquia),
        ambienteDe(ambito),
        normalizar(sector, ANCHOS_SOCIO.sector),
        normalizar(manzana, ANCHOS_SOCIO.manzana),
        normalizar(parcela, ANCHOS_SOCIO.parcela),
        normalizar(subparcela, ANCHOS_SOCIO.subparcela),
        normalizar(nivel, ANCHOS_SOCIO.nivel),
        normalizar(unidad, ANCHOS_SOCIO.unidad),
    ];

    if (partes.some((parte) => !parte)) return "";

    return partes.join("-");
};
