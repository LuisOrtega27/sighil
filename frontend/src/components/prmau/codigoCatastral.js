/* Armado del codigo catastral PRMAU.
   Formato: EE-MMM-PPP-U01-SSS-MMM-PPP (26 caracteres con guiones).
   Los segmentos vienen del `codigo` de cada catalogo; la parcela la
   ingresa el usuario y se completa con ceros a la izquierda. */

const AMBIENTE = "U01";

const ANCHOS = {
    estado: 2,
    municipio: 3,
    parroquia: 3,
    sector: 3,
    manzana: 3,
    parcela: 3,
};

export const LARGO_CODIGO_CATASTRAL = 26;

const normalizar = (valor, ancho) => {
    if (valor === undefined || valor === null) return "";
    const texto = String(valor).trim();
    if (!texto || texto.length > ancho) return "";
    return texto.padStart(ancho, "0");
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
