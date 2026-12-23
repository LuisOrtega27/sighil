import pool from "../database.js";
import { ROLES } from "../lib/roles.js";

/* SIROH EOH fue normalizada: la ficha vive en inspeccion_campo (base) +
   sh_inspeccion_eoh (detalle) + tablas de participantes/hallazgos/características.
   El formulario conserva los names legacy (ficha_eoh plana); este controlador
   traduce ese payload al esquema normalizado y reconstruye la forma legacy al leer. */

const toInt = (v) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const toNum = (v) => {
  if (v === null || v === undefined || v === "") return null;
  const s = String(v).trim().replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};
const toText = (v) => {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s === "" ? null : s;
};
const padId = (id) => String(id).padStart(6, "0");

const truthy = (v) => {
  if (v === null || v === undefined) return false;
  const s = String(v).trim().toLowerCase();
  return s !== "" && s !== "0" && s !== "false" && s !== "null" && s !== "no";
};

async function getInspectorId(userId) {
  if (!userId) return null;
  const [rows] = await pool.query(
    "SELECT id_inspector FROM inspectores_imgrad WHERE id_usuario = ? LIMIT 1",
    [userId]
  );
  return rows[0]?.id_inspector ?? null;
}

function normalizeNivel(v) {
  const s = toText(v);
  if (!s) return null;
  const up = s.toUpperCase();
  if (up === "A" || up === "ALTO") return "ALTO";
  if (up === "M" || up === "MEDIO") return "MEDIO";
  if (up === "B" || up === "BAJO") return "BAJO";
  return s;
}

/* Mapea un payload legacy (names del form) a las columnas de sh_inspeccion_eoh. */
function mapEoh(payload) {
  return {
    subcuenca_id: toInt(payload.sub_cuenca_id ?? payload.subcuenca_id),
    cod_n_origen: null, // legacy
    coor_utm_n: toNum(payload.coor_utm__n),
    coor_utm_e: toNum(payload.coor_utm__e),
    huso: toInt(payload.header_codigo__huso) ?? 19,
    altura_msnm: toNum(payload.header_codigo__altura),
    tiempo_inspeccion_hrs: toNum(payload.tiem_ins),
    centro_poblado: toText(payload.datos_cuenta__cent_pobl),
    altura_prom_vegetacion_m: toNum(payload.ent_fisi__alt_pro),
    nivel_contaminacion: toText(payload.nivel_contaminacion),
    nivel_colmatacion_frontal: normalizeNivel(
      payload.meto_apli__colmatacion_frontal ?? payload.nivel_colmatacion_frontal
    ),
    nivel_colmatacion_corte: normalizeNivel(
      payload.meto_apli__colmatacion_corte ?? payload.nivel_colmatacion_corte
    ),
    prueba_mortero: toText(payload.meto_apli__prueba_mortero),
    ruta_boceto_url: toText(payload.ruta_boceto_url),
    obs_entorno_fisico: toText(payload.ent_fisi__obsevaciones),
    obs_metodologia: toText(payload.meto_apli__observaciones),
    fecha_transcripcion: toText(payload.header_fecha__fecha),
    altura_m: toNum(payload.carac_obra__altura),
    base_m: toNum(payload.carac_obra__base),
    ancho_m: toNum(payload.carac_obra__ancho),
    longitud_m: toNum(payload.carac_obra__longitud),
    diametro_m: toNum(payload.carac_obra__diametro),
    area_m2: toNum(payload.carac_obra__area),
    volumen_m3: toNum(payload.carac_obra__volumen),
  };
}

function mapObra(payload) {
  const nombre = toText(payload.tipo_obra__nombre);
  const anioRaw = toText(payload.tipo_obra__tiempo);
  const anio = anioRaw ? toInt(anioRaw) : null;
  const obs = toText(payload.tipo_obra__observaciones);
  return { nombre, anio, obs };
}

function mapParticipantes(payload) {
  const out = [];
  const t1 = toText(payload.id_tec__nom_ape_1);
  if (t1) out.push({ rol: "TECNICO_PRINCIPAL", nombre: t1, institucion: null, telefono: toText(payload.id_tec__tlf_1), orden: 1 });
  const t2 = toText(payload.id_tec__nom_ape_2);
  if (t2) out.push({ rol: "TECNICO_APOYO", nombre: t2, institucion: null, telefono: toText(payload.id_tec__tlf_2), orden: 2 });
  for (let i = 1; i <= 5; i++) {
    const nombre = toText(payload[`org_parti__nom_ape_${i}`]);
    const inst = toText(payload[`org_parti__insti_${i}`]);
    const tel = toText(payload[`org_parti__tlf_${i}`]);
    if (nombre || inst || tel) {
      out.push({
        rol: "ORGANIZACION_PARTICIPANTE",
        nombre: nombre || inst || "(sin nombre)",
        institucion: inst,
        telefono: tel,
        orden: i,
      });
    }
  }
  return out;
}

function extractHallazgoCodes(payload, catalog) {
  const codes = new Set();
  const known = new Set(catalog.map((c) => c.codigo_hallazgo));
  for (const [name, value] of Object.entries(payload)) {
    if (!known.has(name)) continue;
    if (truthy(value)) codes.add(name);
  }
  const variacion = toText(payload.ent_fisi__variacion);
  if (variacion) {
    const v = variacion.toLowerCase();
    if (v.includes("perman")) codes.add("variacion_permanente");
    else if (v.includes("intermit")) codes.add("variacion_intermitente");
    else if (v.includes("efim")) codes.add("variacion_efimero");
  }
  const retiro = toText(payload.ent_fisi__retiro_cuerpo_agua);
  if (retiro) {
    const r = retiro.toLowerCase();
    if (r.includes("ocup")) codes.add("retiro_ocupada");
    else if (r.includes("15")) codes.add("retiro_15m");
    else if (r.includes("80")) codes.add("retiro_80m");
    else if (r.includes("100")) codes.add("retiro_100m");
  }
  return [...codes];
}

function extractCaracteristicas(payload, catalog) {
  const selected = [];
  const byCode = new Map();
  for (const c of catalog) {
    const list = byCode.get(c.codigo_caracteristica) || [];
    list.push(c);
    byCode.set(c.codigo_caracteristica, list);
  }
  const norm = (s) =>
    String(s || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const auxNumericos = new Set([
    "carac_obra__mechi",
    "carac_obra__disp_ener",
    "carac_obra__malla_cont",
    "carac_obra__alivi",
    "carac_obra__peine_debas",
    "carac_obra__contradic",
    "carac_obra__espigo",
    "carac_obra__enroca",
  ]);

  for (const [code, items] of byCode.entries()) {
    const raw = payload[code];
    if (raw === undefined || raw === null || raw === "") continue;

    if (items.length === 1 && auxNumericos.has(code)) {
      const qty = toNum(raw);
      if (qty && qty > 0) selected.push({ id: items[0].id_caracteristica, cantidad: qty });
      continue;
    }
    if (items.length > 1) {
      const rv = norm(raw);
      const match = items.find((it) => {
        const et = norm(it.etiqueta);
        return et === rv || et.includes(rv) || rv.includes(et);
      });
      if (match) selected.push({ id: match.id_caracteristica, cantidad: null });
      continue;
    }
    if (truthy(raw)) selected.push({ id: items[0].id_caracteristica, cantidad: toNum(raw) });
  }
  return selected;
}

async function loadCatalogos() {
  const [hallazgos] = await pool.query(
    "SELECT id_hallazgo, codigo_hallazgo FROM sh_catalogo_hallazgos_eoh"
  );
  const [caracts] = await pool.query(
    "SELECT id_caracteristica, categoria, codigo_caracteristica, etiqueta FROM sh_caracteristicas_obra"
  );
  return { hallazgos, caracts };
}

async function replaceHallazgos(idInspeccion, codes, catalog) {
  await pool.query("DELETE FROM sh_inspeccion_eoh_hallazgos WHERE id_inspeccion = ?", [idInspeccion]);
  if (!codes.length) return;
  const byCode = new Map(catalog.map((c) => [c.codigo_hallazgo, c.id_hallazgo]));
  const ids = [...new Set(codes.map((c) => byCode.get(c)).filter((v) => v != null))];
  for (const idHallazgo of ids) {
    await pool.query(
      "INSERT INTO sh_inspeccion_eoh_hallazgos (id_inspeccion, id_hallazgo) VALUES (?, ?) ON CONFLICT DO NOTHING",
      [idInspeccion, idHallazgo]
    );
  }
}

async function replaceParticipantes(idInspeccion, participantes) {
  await pool.query("DELETE FROM sh_inspeccion_eoh_participantes WHERE id_inspeccion = ?", [idInspeccion]);
  for (const p of participantes) {
    await pool.query(
      `INSERT INTO sh_inspeccion_eoh_participantes
       (id_inspeccion, rol_participacion, nombre_completo, institucion, telefono, orden_en_ficha)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [idInspeccion, p.rol, p.nombre, p.institucion, p.telefono, p.orden]
    );
  }
}

async function upsertObra(payload) {
  const { nombre, anio, obs } = mapObra(payload);
  if (!nombre) return null;
  const [existing] = await pool.query(
    "SELECT id_obra FROM sh_obra WHERE lower(nombre_obra) = lower(?) ORDER BY id_obra LIMIT 1",
    [nombre]
  );
  if (existing.length) {
    await pool.query(
      "UPDATE sh_obra SET nombre_obra = ?, anio_construido = COALESCE(?, anio_construido), observaciones_obra = COALESCE(?, observaciones_obra) WHERE id_obra = ?",
      [nombre, anio, obs, existing[0].id_obra]
    );
    return existing[0].id_obra;
  }
  const [res] = await pool.query(
    "INSERT INTO sh_obra (nombre_obra, anio_construido, observaciones_obra) VALUES (?, ?, ?) RETURNING id_obra",
    [nombre, anio, obs]
  );
  return res[0]?.id_obra ?? res.insertId ?? null;
}

async function replaceObraCaracteristicas(idObra, caracteristicas) {
  if (!idObra) return;
  await pool.query("DELETE FROM sh_obra_caract_obra WHERE id_obra = ?", [idObra]);
  for (const c of caracteristicas) {
    await pool.query(
      "INSERT INTO sh_obra_caract_obra (id_obra, id_caracteristica, cantidad) VALUES (?, ?, ?) ON CONFLICT DO NOTHING",
      [idObra, c.id, c.cantidad]
    );
  }
}

/* Reconstruye el objeto "plano" legacy que espera el frontend. */
async function buildLegacyFicha(idInspeccion) {
  const [baseRows] = await pool.query(
    `SELECT ic.id_inspeccion, ic.id_usuario, ic.finalizado, ic.fecha_hora_levantamiento,
            ic.numero_ficha_control,
            e.*, s.codigo AS subcuenca_codigo, s.nombre AS subcuenca_nombre, s.abreviatura AS subcuenca_abreviatura,
            c.id AS cuenca_id, c.nombre AS cuenca_nombre,
            o.id_obra, o.nombre_obra, o.anio_construido, o.observaciones_obra
       FROM inspeccion_campo ic
       LEFT JOIN sh_inspeccion_eoh e ON e.id_inspeccion = ic.id_inspeccion
       LEFT JOIN sh_subcuencas s ON s.id = e.subcuenca_id
       LEFT JOIN sh_cuencas c ON c.id = s.cuenca_id
       LEFT JOIN sh_obra o ON o.id_obra = e.id_obra
      WHERE ic.id_inspeccion = ?`,
    [idInspeccion]
  );
  if (!baseRows.length) return null;
  const row = baseRows[0];

  const [parts] = await pool.query(
    `SELECT rol_participacion, nombre_completo, institucion, telefono, orden_en_ficha
       FROM sh_inspeccion_eoh_participantes
      WHERE id_inspeccion = ?
      ORDER BY rol_participacion, orden_en_ficha, id_participante`,
    [idInspeccion]
  );
  const [halls] = await pool.query(
    `SELECT h.codigo_hallazgo
       FROM sh_inspeccion_eoh_hallazgos eh
       JOIN sh_catalogo_hallazgos_eoh h ON h.id_hallazgo = eh.id_hallazgo
      WHERE eh.id_inspeccion = ?`,
    [idInspeccion]
  );
  const [caracs] = await pool.query(
    `SELECT c.codigo_caracteristica, c.etiqueta, oc.cantidad
       FROM sh_obra_caract_obra oc
       JOIN sh_caracteristicas_obra c ON c.id_caracteristica = oc.id_caracteristica
      WHERE oc.id_obra = ?`,
    [row.id_obra]
  );

  const ficha = {
    id: row.id_inspeccion,
    id_inspeccion: row.id_inspeccion,
    user_id: row.id_usuario,
    finalizado: row.finalizado ? 1 : 0,
    numero_ficha_control: row.numero_ficha_control,
    fecha_transcripcion: row.fecha_transcripcion,
    header_fecha__fecha: row.fecha_transcripcion ? new Date(row.fecha_transcripcion).toISOString().slice(0, 10) : null,
    ficha_n: row.numero_ficha_control || null,
    coor_utm__n: row.coor_utm_n,
    coor_utm__e: row.coor_utm_e,
    header_codigo__huso: row.huso,
    header_codigo__altura: row.altura_msnm,
    tiem_ins: row.tiempo_inspeccion_hrs,
    datos_cuenta__cent_pobl: row.centro_poblado,
    ent_fisi__alt_pro: row.altura_prom_vegetacion_m,
    nivel_contaminacion: row.nivel_contaminacion,
    nivel_colmatacion_frontal: row.nivel_colmatacion_frontal,
    nivel_colmatacion_corte: row.nivel_colmatacion_corte,
    meto_apli__prueba_mortero: row.prueba_mortero,
    ruta_boceto_url: row.ruta_boceto_url,
    ent_fisi__obsevaciones: row.obs_entorno_fisico,
    meto_apli__observaciones: row.obs_metodologia,
    carac_obra__altura: row.altura_m,
    carac_obra__base: row.base_m,
    carac_obra__ancho: row.ancho_m,
    carac_obra__longitud: row.longitud_m,
    carac_obra__diametro: row.diametro_m,
    carac_obra__area: row.area_m2,
    carac_obra__volumen: row.volumen_m3,
    sub_cuenca_id: row.subcuenca_id,
    subcuenca_id: row.subcuenca_id,
    cuenca_id: row.cuenca_id,
    cuenca_nombre: row.cuenca_nombre,
    subcuenca_nombre: row.subcuenca_nombre,
    subcuenca_codigo: row.subcuenca_codigo,
    subcuenca_abreviatura: row.subcuenca_abreviatura,
    tipo_obra__nombre: row.nombre_obra,
    tipo_obra__tiempo: row.anio_construido,
    tipo_obra__observaciones: row.observaciones_obra,
  };

  // participantes
  const tecnicos = parts.filter((p) => p.rol_participacion === "TECNICO_PRINCIPAL" || p.rol_participacion === "TECNICO_APOYO");
  if (tecnicos[0]) { ficha.id_tec__nom_ape_1 = tecnicos[0].nombre_completo; ficha.id_tec__tlf_1 = tecnicos[0].telefono; }
  if (tecnicos[1]) { ficha.id_tec__nom_ape_2 = tecnicos[1].nombre_completo; ficha.id_tec__tlf_2 = tecnicos[1].telefono; }
  const orgs = parts.filter((p) => p.rol_participacion === "ORGANIZACION_PARTICIPANTE");
  orgs.forEach((p, i) => {
    const n = i + 1;
    ficha[`org_parti__nom_ape_${n}`] = p.nombre_completo;
    ficha[`org_parti__insti_${n}`] = p.institucion;
    ficha[`org_parti__tlf_${n}`] = p.telefono;
  });

  // hallazgos (checkboxes)
  for (const h of halls) {
    if (h.codigo_hallazgo) ficha[h.codigo_hallazgo] = "1";
    // reconstruir radios
    if (h.codigo_hallazgo === "variacion_permanente") ficha.ent_fisi__variacion = "permanente";
    if (h.codigo_hallazgo === "variacion_intermitente") ficha.ent_fisi__variacion = "intermitente";
    if (h.codigo_hallazgo === "variacion_efimero") ficha.ent_fisi__variacion = "efimero";
    if (h.codigo_hallazgo === "retiro_ocupada") ficha.ent_fisi__retiro_cuerpo_agua = "proteccion ocupada";
    if (h.codigo_hallazgo === "retiro_15m") ficha.ent_fisi__retiro_cuerpo_agua = "proteccion 15M";
    if (h.codigo_hallazgo === "retiro_80m") ficha.ent_fisi__retiro_cuerpo_agua = "proteccion 80M";
    if (h.codigo_hallazgo === "retiro_100m") ficha.ent_fisi__retiro_cuerpo_agua = "proteccion 100M";
  }

  // características
  for (const c of caracs) {
    const code = c.codigo_caracteristica;
    if (!code) continue;
    const aux = ["carac_obra__mechi","carac_obra__disp_ener","carac_obra__malla_cont","carac_obra__alivi","carac_obra__peine_debas","carac_obra__contradic","carac_obra__espigo","carac_obra__enroca"];
    if (aux.includes(code)) {
      ficha[code] = c.cantidad;
    } else {
      // radio groups share name=code; set value to etiqueta so radio matching works
      // but also set truthy for single-checkbox items
      const radioGroups = new Set(["carac_obra__diseno_obra","carac_obra__tipo_dique","carac_obra__tipo_muro","carac_obra__tipo_descanso","carac_obra__vertederos"]);
      if (radioGroups.has(code)) ficha[code] = c.etiqueta;
      else ficha[code] = "1";
    }
  }

  return ficha;
}

const getInspeccion = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "invalid inspeccion id" });
  }
  try {
    const ficha = await buildLegacyFicha(id);
    if (!ficha) return res.status(404).json({ message: "inspeccion not found" });
    res.status(200).json(ficha);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "internal server error" });
  }
};

const searchInspecciones = async (req, res) => {
  const { id: idParam, ficha_n: fichaN, fecha } = req.query ?? {};
  if (req.query?.cod_n !== undefined) {
    return res.status(400).json({ message: "cod_n ya no existe; usa id" });
  }

  const conditions = ["ic.tipo_levantamiento = 'CUENCA_EOH'"];
  const values = [];

  if (idParam !== undefined && String(idParam).trim() !== "") {
    const raw = String(idParam).trim();
    if (!/^\d+$/.test(raw)) return res.status(400).json({ message: "id debe ser numérico" });
    conditions.push("ic.id_inspeccion = ?");
    values.push(Number(raw));
  }
  if (fichaN !== undefined && String(fichaN).trim() !== "") {
    conditions.push("ic.numero_ficha_control ILIKE ?");
    values.push(`%${String(fichaN).trim()}%`);
  }
  if (fecha !== undefined && String(fecha).trim() !== "") {
    const rawFecha = String(fecha).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(rawFecha)) {
      return res.status(400).json({ message: "fecha debe tener el formato YYYY-MM-DD" });
    }
    conditions.push("DATE(e.fecha_transcripcion) = ?");
    values.push(rawFecha);
  }

  const where = `WHERE ${conditions.join(" AND ")}`;
  try {
    const [rows] = await pool.query(
      `SELECT ic.id_inspeccion AS id, ic.id_usuario AS user_id, ic.finalizado,
              ic.numero_ficha_control AS ficha_n, e.fecha_transcripcion,
              e.coor_utm_n AS coor_utm__n, e.coor_utm_e AS coor_utm__e,
              e.centro_poblado AS datos_cuenta__cent_pobl, o.nombre_obra AS tipo_obra__nombre,
              s.nombre AS subcuenca_nombre
         FROM inspeccion_campo ic
         LEFT JOIN sh_inspeccion_eoh e ON e.id_inspeccion = ic.id_inspeccion
         LEFT JOIN sh_obra o ON o.id_obra = e.id_obra
         LEFT JOIN sh_subcuencas s ON s.id = e.subcuenca_id
        ${where}
        ORDER BY e.fecha_transcripcion DESC NULLS LAST, ic.id_inspeccion DESC`,
      values
    );
    res.status(200).json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "internal server error" });
  }
};

const createInspeccion = async (req, res) => {
  const userId = req.user?.id_usuario ?? req.user?.id ?? null;
  try {
    const inspectorId = await getInspectorId(userId);
    const [result] = await pool.query(
      `INSERT INTO inspeccion_campo
        (id_inspector, id_usuario, tipo_levantamiento, estatus_caso, finalizado, fecha_hora_levantamiento)
       VALUES (?, ?, 'CUENCA_EOH', 'PENDIENTE', false, NOW())
       RETURNING id_inspeccion`,
      [inspectorId, userId]
    );
    const id = result[0]?.id_inspeccion ?? result.insertId;
    // crear detalle vacío (coordenadas se llenan en PATCH; ya son nullable)
    await pool.query(
      `INSERT INTO sh_inspeccion_eoh (id_inspeccion) VALUES (?) ON CONFLICT (id_inspeccion) DO NOTHING`,
      [id]
    );
    // numero de ficha de control por defecto = id
    await pool.query(
      `UPDATE inspeccion_campo SET numero_ficha_control = ? WHERE id_inspeccion = ? AND numero_ficha_control IS NULL`,
      [padId(id), id]
    );
    res.status(201).json({ id });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "internal server error" });
  }
};

const updateInspeccion = async (req, res) => {
  const id = Number(req.params.id);
  const payload = req.body ?? {};
  const esTranscriptor = Number(req.user?.rol_id) === ROLES.TRANSCRIPTOR;
  const userId = req.user?.id_usuario ?? req.user?.id;

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "invalid inspeccion id" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id_inspeccion, id_usuario, finalizado FROM inspeccion_campo WHERE id_inspeccion = ? AND tipo_levantamiento = 'CUENCA_EOH'",
      [id]
    );
    if (!rows.length) return res.status(404).json({ message: "inspeccion not found" });

    const row = rows[0];
    if (esTranscriptor) {
      if (Number(row.id_usuario) !== Number(userId) || row.finalizado === true) {
        return res.status(403).json({
          message: "Solo puedes completar una vez los registros que creaste.",
        });
      }
    }

    const eoh = mapEoh(payload);
    const fichaN = toText(payload.ficha_n);

    // actualizar cabecera
    await pool.query(
      `UPDATE inspeccion_campo
          SET numero_ficha_control = COALESCE(?, numero_ficha_control),
              fecha_hora_levantamiento = COALESCE(?, fecha_hora_levantamiento),
              finalizado = CASE WHEN ? THEN true ELSE finalizado END
        WHERE id_inspeccion = ?`,
      [fichaN, eoh.fecha_transcripcion, esTranscriptor, id]
    );

    // upsert detalle
    await pool.query(
      `INSERT INTO sh_inspeccion_eoh (
        id_inspeccion, subcuenca_id, cod_n_origen, coor_utm_n, coor_utm_e, huso, altura_msnm,
        tiempo_inspeccion_hrs, centro_poblado, altura_prom_vegetacion_m, nivel_contaminacion,
        nivel_colmatacion_frontal, nivel_colmatacion_corte, prueba_mortero, ruta_boceto_url,
        obs_entorno_fisico, obs_metodologia, fecha_transcripcion, altura_m, base_m, ancho_m,
        longitud_m, diametro_m, area_m2, volumen_m3
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT (id_inspeccion) DO UPDATE SET
        subcuenca_id = EXCLUDED.subcuenca_id,
        cod_n_origen = EXCLUDED.cod_n_origen,
        coor_utm_n = EXCLUDED.coor_utm_n,
        coor_utm_e = EXCLUDED.coor_utm_e,
        huso = EXCLUDED.huso,
        altura_msnm = EXCLUDED.altura_msnm,
        tiempo_inspeccion_hrs = EXCLUDED.tiempo_inspeccion_hrs,
        centro_poblado = EXCLUDED.centro_poblado,
        altura_prom_vegetacion_m = EXCLUDED.altura_prom_vegetacion_m,
        nivel_contaminacion = EXCLUDED.nivel_contaminacion,
        nivel_colmatacion_frontal = EXCLUDED.nivel_colmatacion_frontal,
        nivel_colmatacion_corte = EXCLUDED.nivel_colmatacion_corte,
        prueba_mortero = EXCLUDED.prueba_mortero,
        ruta_boceto_url = EXCLUDED.ruta_boceto_url,
        obs_entorno_fisico = EXCLUDED.obs_entorno_fisico,
        obs_metodologia = EXCLUDED.obs_metodologia,
        fecha_transcripcion = EXCLUDED.fecha_transcripcion,
        altura_m = EXCLUDED.altura_m,
        base_m = EXCLUDED.base_m,
        ancho_m = EXCLUDED.ancho_m,
        longitud_m = EXCLUDED.longitud_m,
        diametro_m = EXCLUDED.diametro_m,
        area_m2 = EXCLUDED.area_m2,
        volumen_m3 = EXCLUDED.volumen_m3`,
      [
        id,
        eoh.subcuenca_id,
        eoh.cod_n_origen,
        eoh.coor_utm_n,
        eoh.coor_utm_e,
        eoh.huso,
        eoh.altura_msnm,
        eoh.tiempo_inspeccion_hrs,
        eoh.centro_poblado,
        eoh.altura_prom_vegetacion_m,
        eoh.nivel_contaminacion,
        eoh.nivel_colmatacion_frontal,
        eoh.nivel_colmatacion_corte,
        eoh.prueba_mortero,
        eoh.ruta_boceto_url,
        eoh.obs_entorno_fisico,
        eoh.obs_metodologia,
        eoh.fecha_transcripcion,
        eoh.altura_m,
        eoh.base_m,
        eoh.ancho_m,
        eoh.longitud_m,
        eoh.diametro_m,
        eoh.area_m2,
        eoh.volumen_m3,
      ]
    );

    // obra + características
    const idObra = await upsertObra(payload);
    if (idObra) {
      await pool.query("UPDATE sh_inspeccion_eoh SET id_obra = ? WHERE id_inspeccion = ?", [idObra, id]);
      const { caracts } = await loadCatalogos();
      const selectedCaracts = extractCaracteristicas(payload, caracts);
      await replaceObraCaracteristicas(idObra, selectedCaracts);
    }

    // hallazgos + participantes
    const { hallazgos } = await loadCatalogos();
    const codes = extractHallazgoCodes(payload, hallazgos);
    await replaceHallazgos(id, codes, hallazgos);
    await replaceParticipantes(id, mapParticipantes(payload));

    res.status(200).json({ id });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "internal server error" });
  }
};

export { getInspeccion, searchInspecciones, createInspeccion, updateInspeccion };
