import pool from "../database.js";

/* Catálogos para FormVulne. Responden con el shape esperado por el frontend
   (id, nombre, cod y llaves foráneas para filtrado). */
const getVulnParroquias = async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, nombre, codigo AS cod FROM parroquias ORDER BY nombre, id"
    );
    res.status(200).json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "internal server error" });
  }
};

const getVulnSectores = async (req, res) => {
  const { parroquia_id: parroquiaId } = req.query;

  try {
    let sql = "SELECT id, parroquia_id, nombre, codigo AS cod FROM sectores";
    const params = [];
    if (parroquiaId !== undefined && parroquiaId !== "") {
      if (Number.isNaN(Number(parroquiaId))) {
        return res.status(400).json({ message: "parroquia_id is invalid" });
      }
      sql += " WHERE parroquia_id = ?";
      params.push(parroquiaId);
    }
    sql += " ORDER BY nombre, id";

    const [rows] = await pool.query(sql, params);
    res.status(200).json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "internal server error" });
  }
};

const getVulnManzanas = async (req, res) => {

  
  const { sector_id: sectorId } = req.query;
  
  try {
    let sql = "SELECT id, sector_id, codigo, nombre FROM manzanas";
    
    const params = [];

    if (sectorId !== undefined && sectorId !== "") {
      if (Number.isNaN(Number(sectorId))) {
        return res.status(400).json({ message: "sector_id is invalid" });
      }
      sql += " WHERE sector_id = ?";
      params.push(sectorId);
    }
    sql += " ORDER BY codigo, id";
    
    const [rows] = await pool.query(sql, params);
    res.status(200).json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "internal server error" });
  }
};

/* El esquema actual no tiene tabla de organizaciones. Se responde vacío
   para que el formulario siga cargando sin errores. */
const getVulnOrganizaciones = async (_req, res) => {
  res.status(200).json([]);
};

const valueOf = (value) => (Array.isArray(value) ? value[0] : value);

const toInt = (value) => {
  const raw = valueOf(value);
  if (raw === undefined || raw === null || raw === "") return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : null;
};

const toText = (value, maxLength) => {
  const raw = valueOf(value);
  if (raw === undefined || raw === null) return null;
  const text = String(raw).trim();
  if (!text) return null;
  return maxLength ? text.slice(0, maxLength) : text;
};

const toDigits = (value, maxLength) => {
  const text = toText(value);
  if (!text) return null;
  return text.replace(/\D/g, "").slice(0, maxLength);
};

/* El formulario usa input type=date (YYYY-MM-DD). fch_transcrip solo admite
   9 caracteres, por eso se guarda como D/M/YY; fch_levan admite D/M/YYYY. */
const toFecha = (value, corta = false) => {
  const text = toText(value);
  if (!text) return null;

  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!iso) return text.slice(0, corta ? 9 : 10);

  const [, year, month, day] = iso;
  const anio = corta ? year.slice(-2) : year;
  return `${Number(day)}/${Number(month)}/${anio}`;
};

/* Filas de la tabla de ocupantes: solo se guardan las que tienen datos de
   identidad. sexo, nacionalidad, estado civil, nivel de estudio y trabaja
   traen valores por defecto y no cuentan como fila llena. */
const OCUPANTE_FIELDS = [
  "apellidos_nombres",
  "ci",
  "parentesco",
  "sexo",
  "anio_nac",
  "nacionalidad",
  "estado_civil",
  "nivel_estudio",
  "trabaja",
];

const OCUPANTE_DATA_FIELDS = ["apellidos_nombres", "ci", "parentesco", "anio_nac"];

const hasOcupanteData = (row) =>
  OCUPANTE_DATA_FIELDS.some((field) => toText(row?.[field]) !== null);

const normalizeOcupantes = (value) => {
  if (!Array.isArray(value)) return [];

  return value
    .filter((row) => row && typeof row === "object" && !Array.isArray(row))
    .filter(hasOcupanteData)
    .slice(0, 20)
    .map((row) =>
      Object.fromEntries(
        OCUPANTE_FIELDS.map((field) => [field, toText(row[field]) ?? ""])
      )
    );
};

/* ft_ingreso_tipo es entero: 1 = ingreso en Bs, 2 = no tuvo ingresos. */
const ingresoType = (value) => {
  const text = toText(value);
  if (!text) return 0;
  if (text.startsWith("a-")) return 1;
  if (text.startsWith("b-")) return 2;
  return 0;
};

const isChecked = (value, label) => {
  if (Array.isArray(value)) return value.includes(label) ? 1 : 0;
  return value === label ? 1 : 0;
};

const has = (value, label) => (isChecked(value, label) ? "1" : "0");

const FACTORES_RIESGO = {
  "Deslizamientos o Derrumbes Recientes": "st_derrumbes",
  "Árboles y/o Postes Inclinados": "st_arboles",
  "Grietas y Hundimientos en Calles/Escaleras": "st_calle",
  "Grietas y Hundimientos en el Terreno": "st_terreno1",
  "Botes de Agua (Blanca y/o Servida)": "st_botes",
  "Terreno Húmedo (Sobresaturado)": "st_terreno2",
  "Socavación (Por Acción Humana)": "st_socavacion",
  "Procesos Erosivos Activos": "st_erosivos",
  "Cauces o Quebradas Adyacentes": "st_quebradas",
  "Botaderos de Basura en las Cercanías": "st_botaderos",
};

const PAREDES = {
  Zinc: "tcp_zinc",
  Madera: "tcp_madera",
  "Bahareque / Adobe": "tcp_bah_ado",
  Cartón: "tcp_carton",
  "Bloques Cemento / Arcilla": "tcp_bloque",
};

const TECHO = {
  "Paja / Bambú": "tct_paja",
  "Zinc y/o Acerolit": "tct_zinc",
  Tabelones: "tct_tabelones",
  "Losa Acero": "tct_losa",
  Madera: "tct_madera",
};

const COLUMNAS = {
  Acero: "eec_acero",
  "Concreto Armado": "eec_concreto",
  Madera: "eec_madera",
  Prefabricado: "eec_prefabricado",
  Ninguno: "eec_ninguno",
};

const VIGAS = {
  Acero: "eev_acero",
  "Concreto Armado": "eev_concreto",
  Madera: "eev_madera",
  Prefabricado: "eev_prefabricado",
  Ninguno: "eev_ninguno",
};

const PATOLOGIAS = [
  "Grietas Diagonales en Paredes",
  "Grietas Horizontales en Paredes",
  "Presencia de Humedad Activa",
  "Filtraciones en Losas/Techos",
  "Presenta Hundimientos en Pisos",
  "Presenta Grietas en Pisos",
  "Puertas/Ventanas Trabadas (Descuadre)",
  "Desniveles Piso-Terreno / Columnas Expuestas",
  "Fundaciones Visibles (Erosión)",
  "Techo con Vigas en Ambos Sentidos",
  "Vigas con Daño / Elementos Arqueados",
  "Columnas con Espesor Adecuado (25x25cm)",
  "Continuidad de Columnas en todos los Niveles",
  "Columnas con Daños / Agrietamientos",
  "Efecto de Columna Corta",
];

/* Columna renombrada en el esquema y la base de datos. */
const COLUMNA_NINOS = "cv_ninos";

const buildFichVfRow = (payload) => {
  const row = {
    id: toInt(payload.id),
    usuario_id: toInt(payload.usuario_id),
    fch_levan: toFecha(payload.fch_levan, false),
    cod_catastral: toText(payload.cod_catastral, 36),
    cedula: toDigits(payload.cedula, 8),
    apellidos_nombres: toText(payload.apellidos_nombres, 38),
    tlf_local: toDigits(payload.tlf_local, 10),
    tlf_celular: toDigits(payload.tlf_celular, 10),

    propietario: isChecked(payload.condicion_ocupante, "Propietario"),
    inquilino: isChecked(payload.condicion_ocupante, "Inquilino / Ausente"),
    ausente: isChecked(payload.condicion_ocupante, "Inquilino / Ausente"),

    st_alborde: isChecked(payload.emplazamiento_parcela, "Al Borde del Talud"),
    st_sobre: isChecked(payload.emplazamiento_parcela, "Sobre el Talud"),
    st_pie: isChecked(payload.emplazamiento_parcela, "Al Pie del Talud"),

    st_observacion: toText(payload.obs_parcela, 13),

    cv_unifamiliar: isChecked(payload.tipo_vivienda, "Unifamiliar"),
    cv_multifamiliar: isChecked(payload.tipo_vivienda, "Multifamiliar"),
    cv_n_piso: toInt(payload.n_pisos),
    cv_n_entrada: toInt(payload.n_entradas_indep),
    cv_n_familia: toInt(payload.n_familias),
    cv_lactantes: toInt(payload.n_lactantes),
    [COLUMNA_NINOS]: toInt(payload.n_ninos),
    cv_adultos: toInt(payload.n_adultos),
    cv_adultos_mayores: toInt(payload.n_adultos_mayores),
    cv_discapacitado: toInt(payload.n_discapacitados),
    cv_n_personas: toInt(payload.n_personas),
    cv_obsv: toText(payload.obs_vivienda, 45),

    tcp_obsv: toText(payload.paredes_otros, 20),

    eec_otros: toText(payload.columnas_otros, 50),

    est_subte: isChecked(payload.tanque_almacenamiento, "Subterraneo"),
    est_elevado: isChecked(payload.tanque_almacenamiento, "Elevado"),
    esp_septico: isChecked(payload.tanque_almacenamiento, "Pozo septico"),

    observaciones: toText(payload.obs_equipamientos, 255),
  };

  for (const [label, column] of Object.entries(FACTORES_RIESGO)) {
    row[column] = column === "st_quebradas"
      ? has(payload.factores_riesgo, label)
      : isChecked(payload.factores_riesgo, label);
  }

  for (const [label, column] of Object.entries(PAREDES)) {
    row[column] = isChecked(payload.paredes, label);
  }

  for (const [label, column] of Object.entries(TECHO)) {
    row[column] = isChecked(payload.techo, label);
  }

  for (const [label, column] of Object.entries(COLUMNAS)) {
    row[column] = isChecked(payload.columnas, label);
  }

  for (const [label, column] of Object.entries(VIGAS)) {
    row[column] = isChecked(payload.vigas, label);
  }

  PATOLOGIAS.forEach((label, index) => {
    row[`sv_situacion${24 + index}`] = isChecked(payload.patologias, label);
  });

  return row;
};

/* El frontend arma el codigo socioeconomico con este formato exacto:
   EE-MMM-PPP-U01-SSS-MMM-PPP-SPP-NN-UU (36 caracteres). */
const CODIGO_CATASTRAL_SOCIO_RE = /^\d{2}-\d{3}-\d{3}-U01-\d{3}-\d{3}-\d{3}-\d{3}-\d{2}-\d{2}$/;

/* Mapea el formulario socioeconomico a las columnas de ficha_se. La
   demarcacion llega armada desde el frontend como `cod_catastral`; la firma
   del empadronador queda fuera por ahora. */
const buildFichaSeRow = (payload) => {
  const ocupantes = normalizeOcupantes(payload?.ocupantes);

  console.log(payload)

  return {
    row: {
      usuario_id: toInt(payload?.usuario_id),
      control_vfisica: toInt(payload?.control_vfisica),
      n_hogar: toInt(payload?.n_hogar) ?? 0,
      total_hogares: toInt(payload?.total_hogares) ?? 0,
      cod_catastral: toText(payload?.cod_catastral),
      nombre_empadronador: toText(payload?.nombre_empadronador, 50),
      ci_empadronador: toText(payload?.ci_empadronador, 10) ?? "",
      nombre_transcriptor: toText(payload?.nombre_transcriptor, 50),
      ci_transcriptor: toText(payload?.ci_transcriptor, 50) ?? "",
      ocupantes: JSON.stringify(ocupantes),
      ft_situacion_actual: toText(payload?.ft_situacion_actual, 50) ?? "",
      ft_tiempo_sin_trabajar: toText(payload?.ft_tiempo_sin_trabajar, 50) ?? "",
      ft_ocupacion: toText(payload?.ft_ocupacion, 50) ?? "",
      ft_actividad_empresa: toText(payload?.ft_actividad_empresa, 200) ?? "",
      ft_ingreso_tipo: ingresoType(payload?.ft_ingreso_tipo),
      ft_ingreso_bs: toText(payload?.ft_ingreso_bs, 10) ?? "",
      ft_personas_trabajo_remunerado: toText(payload?.ft_personas_trabajo_remunerado, 50) ?? "",
      ft_ingreso_hogar: toText(payload?.ft_ingreso_hogar, 50) ?? "",
      ft_actividad_economica_vivienda: toText(payload?.ft_actividad_economica_vivienda, 10) ?? "",
      riesgo_vivienda: toText(payload?.riesgo_vivienda) ?? "",
      riesgo_vivienda_otros: toText(payload?.riesgo_vivienda_otros, 200) ?? "",
      riesgo_terreno: toText(payload?.riesgo_terreno) ?? "",
      drenajes_quebradas: toText(payload?.drenajes_quebradas) ?? "",
      nivel_riesgo: toText(payload?.nivel_riesgo, 50) ?? "",
      sin_riesgo_visible: payload?.sin_riesgo_visible
        ? toText(payload.sin_riesgo_visible, 200) ?? ""
        : "",
    },
    nOcupantes: ocupantes.length,
  };
};

/* Listado para el modal "Ver registros" de FormVulne. Cada fila indica
   cuantos registros socioeconomicos la referencian con control_vfisica y
   devuelve los ids de esas fichas_se para el menu desplegable. */
const listVulnerabilidades = async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT v.id,
              v.cedula,
              v.apellidos_nombres,
              v.cod_catastral,
              v.fch_levan,
              v.fecha_transcripcion,
              COUNT(s.id) AS socio_count,
              GROUP_CONCAT(s.id ORDER BY s.id) AS socio_ids
         FROM ficha_vf v
         LEFT JOIN ficha_se s ON s.control_vfisica = v.id
        GROUP BY v.id
        ORDER BY v.fecha_transcripcion DESC, v.id DESC`
    );

    res.status(200).json(
      rows.map((row) => ({
        ...row,
        socio_count: Number(row.socio_count) || 0,
        socio_ids: row.socio_ids
          ? String(row.socio_ids).split(",").map((id) => Number(id))
          : [],
      }))
    );
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "internal server error" });
  }
};

/* Recepción del formulario de vulnerabilidad física. El formulario usa
   nombres semanticos y checkboxes repetidos; aqui se convierten a las
   columnas reales de ficha_vf. */
const submitVulnerabilidad = async (req, res) => {
  const row = buildFichVfRow(req.body ?? {});
  const columnas = Object.keys(row);
  const placeholders = columnas.map(() => "?").join(", ");

  try {
    const [result] = await pool.query(
      `INSERT INTO ficha_vf (${columnas.map((column) => `\`${column}\``).join(", ")})
       VALUES (${placeholders})`,
      columnas.map((column) => row[column])
    );

    res.status(201).json({
      id: result.insertId,
      message: "vulnerabilidad guardada",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "internal server error" });
  }
};

/* Recepción del formulario socioeconomico. Los ocupantes se guardan como
   un array JSON en la columna `ocupantes` de ficha_se. */
const submitSocioeconomico = async (req, res) => {
  const payload = req.body ?? {};

  if (!Array.isArray(payload.ocupantes)) {
    return res.status(400).json({ message: "ocupantes debe ser un array" });
  }

  const codigoCatastral = toText(payload.cod_catastral);
  if (!codigoCatastral || !CODIGO_CATASTRAL_SOCIO_RE.test(codigoCatastral)) {
    return res.status(400).json({ message: "cod_catastral es inválido" });
  }

  const controlVfisica = toInt(payload.control_vfisica);
  if (controlVfisica !== null) {
    try {
      const [fichas] = await pool.query(
        "SELECT id FROM ficha_vf WHERE id = ?",
        [controlVfisica]
      );
      if (!fichas.length) {
        return res.status(400).json({ message: "control_vfisica no existe" });
      }
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: "internal server error" });
    }
  }

  const { row, nOcupantes } = buildFichaSeRow(payload);
  const columnas = Object.keys(row);
  const placeholders = columnas.map(() => "?").join(", ");

  try {
    const [result] = await pool.query(
      `INSERT INTO ficha_se (${columnas.map((column) => `\`${column}\``).join(", ")})
       VALUES (${placeholders})`,
      columnas.map((column) => row[column])
    );

    res.status(201).json({
      id: result.insertId,
      message: "socioeconómico guardado",
      n_ocupantes: nOcupantes,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "internal server error" });
  }
};

export {
  getVulnParroquias,
  getVulnSectores,
  getVulnManzanas,
  getVulnOrganizaciones,
  listVulnerabilidades,
  submitVulnerabilidad,
  submitSocioeconomico,
};
