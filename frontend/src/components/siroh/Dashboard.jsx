/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   siroh/Dashboard.jsx
   Dashboard de métricas SIROH (antes: dashboard.html).
   Muestra KPIs, filtros y agregaciones sobre fichas (parroquias, personas,
   condición, características y colmatación).
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

   Notas:
   - Los datos son de ejemplo (SAMPLE_REGISTROS). TODO(backend): reemplazar
     por carga real desde /api/siroh.
   - Los names/keys de muestra coinciden con el formulario SIROH.
   - El layout usa utilidades Tailwind autocontenidas (sin CSS propio) para
     evitar mezclar utilidades del mismo atributo. */

import { useMemo, useState } from "react";

/* =========================================================
   CONFIGURACIÓN (ajustar a names/values reales de options.js)
   ========================================================= */
const CONDICION_CAMPO = "tipo_obra__condicion";
const CONDICION_LABELS = ["Operativo", "Inoperativa", "Con limitación"];
const CONDICION_MAP = {
  operativo: "Operativo",
  operativa: "Operativo",
  buena: "Operativo",
  funcional: "Operativo",
  inoperativo: "Inoperativa",
  inoperativa: "Inoperativa",
  mala: "Inoperativa",
  muy_mala: "Inoperativa",
  inexistente: "Inoperativa",
  con_limitacion: "Con limitación",
  "con limitacion": "Con limitación",
  "con_limitación": "Con limitación",
  limitada: "Con limitación",
  regular: "Con limitación",
};

// Campos de persona a contabilizar (se cuenta 1 vez por ficha por persona).
const CAMPOS_PERSONA = [
  { key: "id_tec__nom_ape_1", rol: "Técnico evaluador 1" },
  { key: "id_tec__nom_ape_2", rol: "Técnico evaluador 2" },
  { key: "org_parti__nom_ape_1", rol: "Organización participante 1" },
  { key: "org_parti__nom_ape_2", rol: "Organización participante 2" },
  { key: "org_parti__nom_ape_3", rol: "Organización participante 3" },
];

// Si conoces los name exactos de options.js, decláralos aquí para mayor precisión.
const ELEMENTOS_CAMPOS = [
  // { key: "tipo_obra__elemento_concreto", label: "Concreto" },
];
const CLASIFICACION_CAMPOS = [
  // { key: "tipo_obra__clasificacion_dique", label: "Dique" },
];

const COLMATACION_CAMPO = "meto_apli__nivel_colmatacion";
const COLMATACION_MAP = {
  sin_colmatacion: "Sin colmatación",
  "sin colmatacion": "Sin colmatación",
  ninguna: "Sin colmatación",
  bajo: "Bajo",
  baja: "Bajo",
  medio: "Medio",
  media: "Medio",
  alto: "Alto",
  alta: "Alto",
};

/* ---------- Características de la obra (canal / dique) ---------- */
const CANAL_OPCIONES = [
  { label: "Rectangular", tokens: ["rectang"] },
  { label: "Trapezoidal", tokens: ["trapez"] },
  { label: "Triangular", tokens: ["triang"] },
];
const DIQUE_CERRADO_OPCIONES = [
  { label: "Rectangular", tokens: ["rectang"] },
  { label: "Trapezoidal", tokens: ["trapez"] },
  { label: "Circular", tokens: ["circular"] },
];
const DIQUE_ABIERTO_OPCIONES = [
  { label: "Ranura", tokens: ["ranura"] },
  { label: "Rastrillo", tokens: ["rastrillo"] },
  { label: "Enrejado", tokens: ["enrejado"] },
];
const CARAC_EXCLUIR = ["observ", "otros", "nombre", "omc", "drp", "medida", "tiempo", "coment"];

/* =========================================================
   DATOS DE EJEMPLO (mismos name del formulario SIROH)
   TODO(backend): reemplazar por carga real.
   ========================================================= */
const SAMPLE_REGISTROS = [
  {
    id: 1,
    ficha_n: "01-02-03-GUA-01",
    header_fecha__fecha: "2026-12-15",
    datos_cuenta__nombre: "Quebrada Guaire",
    datos_cuenta__parroquia: "El Valle",
    id_tec__nom_ape_1: "Carlos Pérez",
    id_tec__nom_ape_2: "Ana Torres",
    tipo_obra__condicion: "Con limitación",
    tipo_obra__elemento_concreto: true,
    tipo_obra__elemento_gaviones: true,
    tipo_obra__clasificacion_dique: true,
    carac_obra__dique_cerrado__rectangular: true,
    carac_obra__tipo_dique: "vertedero",
    meto_apli__nivel_colmatacion: "medio",
  },
  {
    id: 2,
    ficha_n: "01-02-05-CAT-02",
    header_fecha__fecha: "2026-12-14",
    datos_cuenta__nombre: "Quebrada Catuche",
    datos_cuenta__parroquia: "Catedral",
    id_tec__nom_ape_1: "María Gómez",
    id_tec__nom_ape_2: "",
    tipo_obra__condicion: "Inoperativa",
    tipo_obra__elemento_concreto: true,
    tipo_obra__elemento_mamposteria: true,
    tipo_obra__clasificacion_canal: true,
    carac_obra__canal__rectangular: true,
    meto_apli__nivel_colmatacion: "alto",
  },
  {
    id: 3,
    ficha_n: "02-01-01-VAL-01",
    header_fecha__fecha: "2026-12-10",
    datos_cuenta__nombre: "Río Valle",
    datos_cuenta__parroquia: "El Valle",
    id_tec__nom_ape_1: "Carlos Pérez",
    id_tec__nom_ape_2: "",
    tipo_obra__condicion: "Operativo",
    tipo_obra__elemento_concreto: true,
    tipo_obra__clasificacion_canal: true,
    carac_obra__canal__trapezoidal: true,
    meto_apli__nivel_colmatacion: "bajo",
  },
  {
    id: 4,
    ficha_n: "01-03-02-TOC-03",
    header_fecha__fecha: "2026-11-20",
    datos_cuenta__nombre: "Quebrada Tocome",
    datos_cuenta__parroquia: "Sucre",
    id_tec__nom_ape_1: "Luis Rodríguez",
    id_tec__nom_ape_2: "María Gómez",
    tipo_obra__condicion: "Inoperativa",
    tipo_obra__elemento_gaviones: true,
    tipo_obra__elemento_acero: true,
    tipo_obra__clasificacion_dique: true,
    carac_obra__dique_abierto__ranura: true,
    carac_obra__tipo_dique: "toma",
    meto_apli__nivel_colmatacion: "alto",
  },
  {
    id: 5,
    ficha_n: "02-01-04-QUI-01",
    header_fecha__fecha: "2026-10-05",
    datos_cuenta__nombre: "Quebrada Quintero",
    datos_cuenta__parroquia: "Coche",
    id_tec__nom_ape_1: "Ana Torres",
    id_tec__nom_ape_2: "",
    tipo_obra__condicion: "Con limitación",
    tipo_obra__elemento_mamposteria: true,
    tipo_obra__clasificacion_canal: true,
    carac_obra__canal__triangular: true,
    meto_apli__nivel_colmatacion: "medio",
  },
  {
    id: 6,
    ficha_n: "01-02-03-GUA-04",
    header_fecha__fecha: "2025-12-15",
    datos_cuenta__nombre: "Quebrada Guaire",
    datos_cuenta__parroquia: "El Valle",
    id_tec__nom_ape_1: "Luis Rodríguez",
    id_tec__nom_ape_2: "",
    tipo_obra__condicion: "Operativo",
    tipo_obra__elemento_concreto: true,
    tipo_obra__clasificacion_canal: true,
    carac_obra__canal__rectangular: true,
    meto_apli__nivel_colmatacion: "sin_colmatacion",
  },
  {
    id: 7,
    ficha_n: "03-01-01-ANT-01",
    header_fecha__fecha: "2026-12-02",
    datos_cuenta__nombre: "Quebrada Anauco",
    datos_cuenta__parroquia: "La Candelaria",
    id_tec__nom_ape_1: "María Gómez",
    id_tec__nom_ape_2: "",
    tipo_obra__condicion: "Operativo",
    tipo_obra__elemento_mamposteria: true,
    tipo_obra__elemento_concreto: true,
    tipo_obra__clasificacion_dique: true,
    carac_obra__dique_cerrado__circular: true,
    carac_obra__tipo_dique: "vertedero",
    meto_apli__nivel_colmatacion: "bajo",
  },
  {
    id: 8,
    ficha_n: "02-03-01-CAR-01",
    header_fecha__fecha: "2026-09-18",
    datos_cuenta__nombre: "Quebrada Carapita",
    datos_cuenta__parroquia: "Antímano",
    id_tec__nom_ape_1: "Pedro Sánchez",
    id_tec__nom_ape_2: "Carlos Pérez",
    tipo_obra__condicion: "Con limitación",
    tipo_obra__elemento_gaviones: true,
    tipo_obra__clasificacion_dique: true,
    carac_obra__dique_abierto__enrejado: true,
    carac_obra__tipo_dique: "toma",
    meto_apli__nivel_colmatacion: "alto",
  },
  {
    id: 9,
    ficha_n: "03-02-02-SAN-01",
    header_fecha__fecha: "2026-08-22",
    datos_cuenta__nombre: "Quebrada San Pedro",
    datos_cuenta__parroquia: "San Pedro",
    id_tec__nom_ape_1: "Ana Torres",
    id_tec__nom_ape_2: "",
    tipo_obra__condicion: "Operativo",
    tipo_obra__elemento_concreto: true,
    tipo_obra__elemento_acero: true,
    tipo_obra__clasificacion_dique: true,
    carac_obra__dique_cerrado__trapezoidal: true,
    carac_obra__tipo_dique: "vertedero",
    meto_apli__nivel_colmatacion: "bajo",
  },
  {
    id: 10,
    ficha_n: "02-04-03-MAC-01",
    header_fecha__fecha: "2026-07-14",
    datos_cuenta__nombre: "Quebrada Macarao",
    datos_cuenta__parroquia: "Macarao",
    id_tec__nom_ape_1: "Luis Rodríguez",
    id_tec__nom_ape_2: "",
    tipo_obra__condicion: "Con limitación",
    tipo_obra__elemento_gaviones: true,
    tipo_obra__elemento_mamposteria: true,
    tipo_obra__clasificacion_dique: true,
    carac_obra__dique_abierto__rastrillo: true,
    carac_obra__tipo_dique: "toma",
    meto_apli__nivel_colmatacion: "medio",
  },
];

/* =========================================================
   UTILIDADES
   ========================================================= */
const normalizar = (v) => String(v ?? "").trim().toLowerCase();
const esVerdadero = (v) => {
  if (v === true || v === 1) return true;
  const n = normalizar(v);
  return ["si", "sí", "true", "1", "on", "x"].includes(n);
};

function parseFechaISO(fecha) {
  const v = String(fecha ?? "").slice(0, 10);
  const m = v.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}
const fmt = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};
function inicioSemanaISO(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay() || 7;
  d.setDate(d.getDate() - (day - 1));
  d.setHours(0, 0, 0, 0);
  return d;
}
const mismoDia = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const mismaSemana = (a, ref) => inicioSemanaISO(a).getTime() === inicioSemanaISO(ref).getTime();
const mismoMes = (a, ref) => a.getFullYear() === ref.getFullYear() && a.getMonth() === ref.getMonth();
const mismoAnio = (a, ref) => a.getFullYear() === ref.getFullYear();

function rangoPeriodo(periodo, refStr) {
  const ref = refStr ? new Date(`${refStr}T00:00:00`) : new Date();
  const start = new Date(ref);
  const end = new Date(ref);
  if (periodo === "semana") {
    const dow = (ref.getDay() + 6) % 7;
    start.setDate(ref.getDate() - dow);
    end.setDate(start.getDate() + 6);
  } else if (periodo === "mes") {
    start.setDate(1);
    end.setMonth(ref.getMonth() + 1, 0);
  } else if (periodo === "anio") {
    start.setMonth(0, 1);
    end.setMonth(11, 31);
  }
  return { start: fmt(start), end: fmt(end) };
}

function etiquetaBonitaDesdeKey(key) {
  return String(key)
    .replace(/^tipo_obra__/, "")
    .replace(/^meto_apli__/, "")
    .replace(/^(elemento|elementos|clasificacion|clasificación|nivel_colmatacion|colmatacion)__?/, "")
    .replace(/__/g, " ")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase())
    .trim();
}

function normalizarCondicion(valor) {
  const v = normalizar(valor).replace(/\s+/g, " ");
  if (!v) return "Sin dato";
  return CONDICION_MAP[v] || CONDICION_MAP[v.replace(/ /g, "_")] || CONDICION_LABELS.find((l) => normalizar(l) === v) || "Sin dato";
}
function obtenerCondicion(registro) {
  const directo = registro[CONDICION_CAMPO];
  if (typeof directo === "string" && directo.trim()) return normalizarCondicion(directo);
  const clave = Object.keys(registro).find((k) => normalizar(k).startsWith("tipo_obra__condicion") && esVerdadero(registro[k]));
  if (!clave) return "Sin dato";
  return normalizarCondicion(clave.replace(/^tipo_obra__condicion_?/i, ""));
}
function claseCondicion(label) {
  if (label === "Operativo") return "ok";
  if (label === "Con limitación") return "warn";
  if (label === "Inoperativa") return "danger";
  return "neutral";
}

function obtenerPersonasDeFicha(registro) {
  const personas = [];
  const vistos = new Set();
  for (const { key, rol } of CAMPOS_PERSONA) {
    const nombre = String(registro[key] ?? "").trim();
    if (!nombre) continue;
    const k = normalizar(nombre);
    if (vistos.has(k)) continue;
    vistos.add(k);
    personas.push({ nombre, rol });
  }
  return personas;
}

function obtenerSeleccionados(registro, camposConfigurados, prefijos, excluir = []) {
  const resultado = [];
  const vistos = new Set();
  const push = (label) => {
    const limpio = String(label ?? "").trim();
    if (!limpio) return;
    const k = normalizar(limpio);
    if (vistos.has(k)) return;
    vistos.add(k);
    resultado.push(limpio);
  };
  for (const item of camposConfigurados) if (esVerdadero(registro[item.key])) push(item.label);
  if (resultado.length) return resultado;
  for (const [key, value] of Object.entries(registro)) {
    const k = normalizar(key);
    if (excluir.some((ex) => k.includes(ex))) continue;
    const coincide = prefijos.some((p) => k.startsWith(p) || k.includes(p));
    if (!coincide) continue;
    if (esVerdadero(value)) {
      const v = String(value).trim();
      const esFlag = ["si", "sí", "true", "1", "on", "x"].includes(normalizar(v));
      push(esFlag ? etiquetaBonitaDesdeKey(key) : v);
    } else if (typeof value === "string" && value.trim() && prefijos.some((p) => k === p || k === p.replace(/__$/, ""))) {
      push(value.trim());
    }
  }
  return resultado;
}
const obtenerElementos = (r) => obtenerSeleccionados(r, ELEMENTOS_CAMPOS, ["tipo_obra__elemento", "tipo_obra__elem", "elemento_constru"], ["clasif", "colmat", "condicion"]);
function obtenerClasificacion(r) {
  const directo = r["tipo_obra__clasificacion"];
  if (typeof directo === "string" && directo.trim()) return [directo.trim()];
  return obtenerSeleccionados(r, CLASIFICACION_CAMPOS, ["tipo_obra__clasif", "clasificacion"], ["elemento", "colmat", "condicion"]);
}
function obtenerNivelColmatacion(registro) {
  const directo = registro[COLMATACION_CAMPO];
  if (typeof directo === "string" && directo.trim()) {
    const v = normalizar(directo);
    return COLMATACION_MAP[v] || COLMATACION_MAP[v.replace(/ /g, "_")] || etiquetaBonitaDesdeKey(directo);
  }
  for (const [key, value] of Object.entries(registro)) {
    const k = normalizar(key);
    if ((k.startsWith("meto_apli__nivel_colmat") || k.startsWith("meto_apli__colmat")) && esVerdadero(value)) {
      const raw = k.replace(/^meto_apli__nivel_colmatacion_?/, "").replace(/^meto_apli__colmatacion_?/, "").replace(/^meto_apli__colmat_?/, "");
      return COLMATACION_MAP[raw] || COLMATACION_MAP[raw.replace(/_/g, " ")] || etiquetaBonitaDesdeKey(raw);
    }
  }
  return "Sin dato";
}

/* ---------- Características: canal / dique ---------- */
const humanizar = (valor) =>
  String(valor ?? "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (m) => m.toUpperCase());

function esMarcadoCaracteristica(value) {
  if (Array.isArray(value)) return value.some((v) => esMarcadoCaracteristica(v));
  if (esVerdadero(value)) return true;
  if (typeof value === "boolean") return false;
  if (typeof value === "string" && value.trim()) {
    return !["no", "false", "0", "off"].includes(normalizar(value));
  }
  return false;
}

function marcarCaracteristica(registro, grupoTokens, opcionTokens) {
  for (const [key, value] of Object.entries(registro)) {
    const k = normalizar(key).replace(/[_-]+/g, " ");
    if (CARAC_EXCLUIR.some((ex) => k.includes(ex))) continue;
    if (!esMarcadoCaracteristica(value)) continue;
    const v = normalizar(value).replace(/[_-]+/g, " ");
    const texto = `${k} ${v}`;
    if (!grupoTokens.every((t) => texto.includes(t))) continue;
    if (opcionTokens.some((t) => texto.includes(t))) return true;
  }
  return false;
}

function obtenerFormasCaracteristica(registro, grupoTokens, opciones) {
  const formas = [];
  for (const opcion of opciones) {
    if (marcarCaracteristica(registro, grupoTokens, opcion.tokens)) formas.push(opcion.label);
  }
  return formas;
}

const obtenerFormasCanal = (r) => obtenerFormasCaracteristica(r, ["canal"], CANAL_OPCIONES);
const obtenerFormasDiqueCerrado = (r) => obtenerFormasCaracteristica(r, ["dique", "cerrad"], DIQUE_CERRADO_OPCIONES);
const obtenerFormasDiqueAbierto = (r) => obtenerFormasCaracteristica(r, ["dique", "abiert"], DIQUE_ABIERTO_OPCIONES);

function obtenerTipoObra(registro) {
  let esCanal = false;
  let esDique = false;
  for (const [key, value] of Object.entries(registro)) {
    const k = normalizar(key).replace(/[_-]+/g, " ");
    if (CARAC_EXCLUIR.some((ex) => k.includes(ex))) continue;
    if (!esMarcadoCaracteristica(value)) continue;
    const relevante = k.includes("canal") || k.includes("dique") || k.includes("clasific") || k.includes("tipo");
    if (!relevante) continue;
    const texto = `${k} ${normalizar(value).replace(/[_-]+/g, " ")}`;
    if (texto.includes("canal")) esCanal = true;
    if (texto.includes("dique")) esDique = true;
  }
  if (esCanal && esDique) return "Canal y dique";
  if (esCanal) return "Canal";
  if (esDique) return "Dique";
  return "Sin dato";
}

function obtenerTipoDique(registro) {
  const directo = registro["carac_obra__tipo_dique"] ?? registro["tipo_obra__tipo_dique"];
  if (typeof directo === "string" && directo.trim()) return humanizar(directo);
  for (const [key, value] of Object.entries(registro)) {
    const k = normalizar(key).replace(/[_-]+/g, " ");
    if (!k.includes("tipo") || !k.includes("dique")) continue;
    if (!esMarcadoCaracteristica(value)) continue;
    let raw = k.replace(/^.*tipo dique\s*/, "").trim();
    if (!raw && typeof value === "string") raw = normalizar(value);
    return humanizar(raw || "Sin dato");
  }
  return "Sin dato";
}

function obtenerCaracteristicasResumen(registro) {
  const items = [];
  for (const f of obtenerFormasCanal(registro)) items.push({ tipo: "Canal", carac: f });
  for (const f of obtenerFormasDiqueCerrado(registro)) items.push({ tipo: "Dique", carac: `Dique cerrado · ${f}` });
  for (const f of obtenerFormasDiqueAbierto(registro)) items.push({ tipo: "Dique", carac: `Dique abierto · ${f}` });
  return items;
}

function describirCaracteristicas(registro) {
  const items = obtenerCaracteristicasResumen(registro);
  if (!items.length) return "Sin dato";
  return items.map((i) => (i.tipo === "Canal" ? `Canal · ${i.carac}` : i.carac)).join(", ");
}

function contarPor(items, getKey) {
  const mapa = new Map();
  for (const item of items) {
    const k = String(getKey(item) ?? "").trim() || "Sin dato";
    mapa.set(k, (mapa.get(k) || 0) + 1);
  }
  return Array.from(mapa.entries())
    .map(([label, total]) => ({ label, total }))
    .sort((a, b) => b.total - a.total || a.label.localeCompare(b.label, "es"));
}
function contarPorLista(items, getLista) {
  const mapa = new Map();
  for (const item of items) {
    const vistos = new Set();
    for (const valor of getLista(item) || []) {
      const k = String(valor ?? "").trim();
      if (!k) continue;
      const n = normalizar(k);
      if (vistos.has(n)) continue;
      vistos.add(n);
      mapa.set(k, (mapa.get(k) || 0) + 1);
    }
  }
  return Array.from(mapa.entries())
    .map(([label, total]) => ({ label, total }))
    .sort((a, b) => b.total - a.total || a.label.localeCompare(b.label, "es"));
}
function contarPersonas(items) {
  const mapa = new Map();
  for (const item of items) {
    for (const p of obtenerPersonasDeFicha(item)) {
      const key = normalizar(p.nombre);
      const actual = mapa.get(key) || { label: p.nombre, total: 0, roles: new Set() };
      actual.total += 1;
      actual.roles.add(p.rol);
      mapa.set(key, actual);
    }
  }
  return Array.from(mapa.values())
    .map((v) => ({ label: v.label, total: v.total, roles: Array.from(v.roles).join(", ") }))
    .sort((a, b) => b.total - a.total || a.label.localeCompare(b.label, "es"));
}
const pct = (parte, total) => (total ? Math.round((parte / total) * 100) : 0);

/* =========================================================
   CLASES TAILWIND (autocontenidas, sin atributos duplicados)
   ========================================================= */
const CARD_SHADOW =
  "shadow-[0_1px_2px_rgba(15,23,42,0.06),0_4px_12px_rgba(15,23,42,0.04)]";

const FILTER_LABEL = "text-[10.5px] font-bold uppercase tracking-[0.4px] text-muted";
const FILTER_FIELD =
  "rounded-lg border border-slate-200 bg-white px-2.5 py-[7px] text-xs text-ink outline-none transition-colors focus:border-secondary focus:ring-1 focus:ring-secondary";
const PERIOD_GROUP =
  "inline-flex overflow-hidden rounded-lg border border-slate-200 bg-white";
const PERIOD_BTN =
  "cursor-pointer px-2.5 py-[7px] text-[11px] font-bold uppercase tracking-[0.3px] transition-colors";
const PERIOD_BTN_ACTIVE = "bg-secondary text-white";
const PERIOD_BTN_IDLE = "bg-white text-muted hover:text-primary";
const BTN_PRIMARY =
  "cursor-pointer rounded-lg bg-secondary px-3 py-[7px] text-[11.5px] font-bold uppercase text-white transition hover:opacity-90";
const BTN_GHOST =
  "cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-[7px] text-[11.5px] font-bold uppercase text-secondary transition hover:bg-slate-50";

const KPI_CARD = `relative overflow-hidden rounded-xl border border-slate-200 bg-surface py-3 pl-4 pr-3.5 ${CARD_SHADOW}`;
const KPI_BAR = "absolute inset-y-0 left-0 w-1";
const KPI_LABEL = "text-[10px] font-bold uppercase tracking-[0.4px] text-muted";
const KPI_VALUE = "mt-1 text-[22px] font-extrabold text-primary";
const KPI_SUB = "mt-0.5 text-[10px] text-muted";

const TAB_BTN =
  "-mb-0.5 cursor-pointer border-b-2 px-3 py-[9px] text-xs font-bold uppercase tracking-[0.3px] transition-colors";
const TAB_BTN_ACTIVE = "border-secondary text-primary";
const TAB_BTN_IDLE = "border-transparent text-muted hover:text-primary";

const PANEL = `mb-4 rounded-xl border border-slate-200 bg-surface p-4 ${CARD_SHADOW}`;
const PANEL_TITLE =
  "mb-3 flex items-center justify-between gap-2 text-[12.5px] font-bold uppercase tracking-[0.4px] text-primary";
const PANEL_HINT = "text-[10px] font-semibold normal-case tracking-normal text-muted";
const COLS_2 = "grid gap-4 md:grid-cols-2";
const COLS_3 = "grid gap-4 md:grid-cols-3";

const TABLE = "w-full border-collapse text-left text-xs [&_tbody_tr:last-child_td]:border-b-0";
const TH =
  "border-b border-slate-200 bg-slate-50 px-[9px] py-[7px] text-[10.5px] font-bold uppercase tracking-[0.4px] text-muted";
const TD = "border-b border-slate-200 px-[9px] py-[7px]";
const NUM = "text-right tabular-nums";
const EMPTY_TD = "px-[9px] py-4 text-center italic text-muted";
const NOTE = "mt-3 text-[11px] text-muted";
const MUTED_TEXT = "text-muted";

const PILL = "inline-block rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase";
const PILL_TONES = {
  ok: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  warn: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  danger: "bg-red-50 text-red-700 ring-1 ring-red-200",
  neutral: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
};

const RANK = "mr-1.5 inline-block size-5 rounded-full text-center text-[10.5px] font-bold leading-5";
const RANK_TONES = {
  top1: "bg-amber-100 text-amber-800",
  top2: "bg-slate-200 text-slate-600",
  top3: "bg-orange-100 text-orange-800",
  none: "bg-slate-100 text-muted",
};

const BAR_ROW = "mb-[7px] flex items-center gap-2 text-[11.5px]";
const BAR_NAME = "w-[170px] flex-none truncate text-muted";
const BAR_TRACK = "h-[9px] flex-1 overflow-hidden rounded-md bg-slate-100";
const BAR_FILL = "block h-full rounded-md";
const BAR_TONE = {
  ok: "bg-success",
  warn: "bg-warning",
  danger: "bg-alert",
  neutral: "bg-slate-400",
  canal: "bg-secondary",
  dique: "bg-primary",
};
const BAR_NUM = "w-[34px] text-right font-bold text-primary tabular-nums";

/* =========================================================
   COMPONENTES PEQUEÑOS
   ========================================================= */
const BarList = ({ items, emptyText, colorFn }) => {
  if (!items.length) return <p className="text-xs italic text-muted">{emptyText}</p>;
  const max = items[0].total || 0;
  return items.map((item) => {
    const ancho = max ? Math.max((item.total / max) * 100, item.total > 0 ? 6 : 0) : 0;
    const tone = colorFn ? colorFn(item) : "";
    const fill = BAR_TONE[tone] || BAR_TONE.canal;
    return (
      <div className={BAR_ROW} key={item.label}>
        <span className={BAR_NAME} title={item.label}>{item.label}</span>
        <span className={BAR_TRACK}><span className={`${BAR_FILL} ${fill}`} style={{ width: `${ancho}%` }} /></span>
        <span className={BAR_NUM}>{item.total}</span>
      </div>
    );
  });
};

const CHART_FILL = {
  "Sin colmatación": "fill-success",
  Bajo: "fill-success",
  Medio: "fill-warning",
  Alto: "fill-alert",
};
const AXIS_LINE = "stroke-slate-300";

const ColmatacionChart = ({ items }) => {
  const orden = ["Sin colmatación", "Bajo", "Medio", "Alto"];
  const map = new Map(items.map((i) => [i.label, i.total]));
  const data = orden.map((label) => ({ label, total: map.get(label) || 0 }));
  items.forEach((i) => {
    if (!orden.includes(i.label) && i.label !== "Sin dato") data.push(i);
  });
  const max = Math.max(1, ...data.map((d) => d.total));
  const chartH = 100;
  const baseY = 140;
  const left = 40;
  const slot = 320 / Math.max(data.length, 1);
  const barW = Math.min(42, slot - 24);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t));

  return (
    <svg className="block h-[170px] w-full" viewBox="0 0 360 170" role="img" aria-label="Niveles de colmatación">
      <line className={AXIS_LINE} x1="34" y1="10" x2="34" y2="140" />
      <line className={AXIS_LINE} x1="34" y1="140" x2="350" y2="140" />
      {ticks.map((t) => {
        const y = baseY - (t / max) * chartH;
        return (
          <g key={`tick-${t}-${y}`}>
            <line className={AXIS_LINE} x1="34" y1={y} x2="350" y2={y} strokeDasharray="2 3" />
            <text className="fill-slate-500 text-[9px]" x="28" y={y + 3} textAnchor="end">{t}</text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const h = (d.total / max) * chartH;
        const x = left + i * slot + (slot - barW) / 2;
        const y = baseY - h;
        const fill = CHART_FILL[d.label] || "fill-secondary";
        const short = d.label === "Sin colmatación" ? "Sin" : d.label;
        return (
          <g key={d.label}>
            <rect className={fill} x={x} y={y} width={barW} height={Math.max(h, 0)} rx="3" />
            <text className="fill-primary text-[9px] font-bold" x={x + barW / 2} y={Math.max(y - 5, 12)} textAnchor="middle">{d.total}</text>
            <text className="fill-slate-600 text-[9px]" x={x + barW / 2} y="156" textAnchor="middle">{short}</text>
          </g>
        );
      })}
    </svg>
  );
};

const EmptyRow = ({ colSpan, text }) => (
  <tr><td colSpan={colSpan} className={EMPTY_TD}>{text}</td></tr>
);

const TAB_TITLES = {
  resumen: ["Resumen", "Métricas de fichas SIROH (filtrables)"],
  parroquias: ["Parroquias", "Fichas por parroquias"],
  personas: ["Personas", "Personas y cantidad de fichas por personas"],
  condicion: ["Condición y tipología", "Condición de la obra, elementos de construcción y clasificación"],
  caracteristicas: ["Características", "Tipo de obra: canal o dique y sus características"],
  colmatacion: ["Colmatación", "Nivel de colmatación de las obras"],
  detalle: ["Detalle de fichas", "Listado de fichas según filtros aplicados"],
};

const TABS = [
  { key: "resumen", label: "Resumen" },
  { key: "parroquias", label: "Parroquias" },
  { key: "personas", label: "Personas" },
  { key: "condicion", label: "Condición y tipología" },
  { key: "caracteristicas", label: "Características" },
  { key: "colmatacion", label: "Colmatación" },
  { key: "detalle", label: "Detalle" },
];

const EMPTY_TEXT = "Sin datos — pendiente de conexión con el backend.";

export default function Dashboard({ sub = "resumen", onSubChange }) {
  const ultima = useMemo(() => {
    const fechas = SAMPLE_REGISTROS.map((r) => parseFechaISO(r.header_fecha__fecha)).filter(Boolean).sort((a, b) => b - a);
    return fechas[0] ? fmt(fechas[0]) : fmt(new Date());
  }, []);

  const parroquiasOpts = useMemo(
    () => Array.from(new Set(SAMPLE_REGISTROS.map((r) => String(r.datos_cuenta__parroquia ?? "").trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, "es")),
    [],
  );
  const personasOpts = useMemo(
    () => Array.from(new Set(SAMPLE_REGISTROS.flatMap((r) => obtenerPersonasDeFicha(r).map((p) => p.nombre)))).sort((a, b) => a.localeCompare(b, "es")),
    [],
  );

  const [localTab, setLocalTab] = useState("resumen");
  const activeTab = onSubChange ? (TAB_TITLES[sub] ? sub : "resumen") : localTab;
  const setActiveTab = (next) => (onSubChange ? onSubChange(next) : setLocalTab(next));
  const [periodo, setPeriodo] = useState("dia");
  const [refDate, setRefDate] = useState(ultima);
  const [filtros, setFiltros] = useState({
    parroquia: "",
    persona: "",
    condicion: "",
    desde: "",
    hasta: "",
    busqueda: "",
  });

  const setFiltro = (key, value) => setFiltros((prev) => ({ ...prev, [key]: value }));
  const limpiarFiltros = () => {
    setFiltros({ parroquia: "", persona: "", condicion: "", desde: "", hasta: "", busqueda: "" });
    setPeriodo("dia");
    setRefDate(ultima);
  };

  const filtrados = useMemo(() => {
    const busqueda = normalizar(filtros.busqueda);
    return SAMPLE_REGISTROS.filter((r) => {
      const fecha = String(r.header_fecha__fecha ?? "").slice(0, 10);
      const parroquia = String(r.datos_cuenta__parroquia ?? "");
      const condicion = obtenerCondicion(r);
      const personas = obtenerPersonasDeFicha(r).map((p) => p.nombre);
      if (filtros.desde && (!fecha || fecha < filtros.desde)) return false;
      if (filtros.hasta && (!fecha || fecha > filtros.hasta)) return false;
      if (filtros.parroquia && normalizar(parroquia) !== normalizar(filtros.parroquia)) return false;
      if (filtros.condicion && condicion !== filtros.condicion) return false;
      if (filtros.persona && !personas.some((p) => normalizar(p) === normalizar(filtros.persona))) return false;
      if (busqueda) {
        const texto = [r.id, r.ficha_n, parroquia, r.datos_cuenta__nombre, ...personas].map(normalizar).join(" ");
        if (!texto.includes(busqueda)) return false;
      }
      return true;
    });
  }, [filtros]);

  const ref = useMemo(() => (refDate ? new Date(`${refDate}T00:00:00`) : new Date()), [refDate]);
  const rango = useMemo(() => rangoPeriodo(periodo, refDate), [periodo, refDate]);

  const kpis = useMemo(() => {
    let diario = 0;
    let semanal = 0;
    let mensual = 0;
    let anual = 0;
    for (const r of filtrados) {
      const d = parseFechaISO(r.header_fecha__fecha);
      if (!d) continue;
      if (mismoDia(d, ref)) diario += 1;
      if (mismaSemana(d, ref)) semanal += 1;
      if (mismoMes(d, ref)) mensual += 1;
      if (mismoAnio(d, ref)) anual += 1;
    }
    return { diario, semanal, mensual, anual };
  }, [filtrados, ref]);

  const agg = useMemo(() => {
    const porParroquia = contarPor(filtrados, (r) => r.datos_cuenta__parroquia);
    const porPersona = contarPersonas(filtrados);
    const conteoCondicion = contarPor(filtrados, (r) => obtenerCondicion(r));
    const condMap = new Map(conteoCondicion.map((i) => [i.label, i.total]));
    const porCondicion = [...CONDICION_LABELS, "Sin dato"]
      .map((label) => ({ label, total: condMap.get(label) || 0 }))
      .filter((i) => CONDICION_LABELS.includes(i.label) || i.total > 0);
    const porElementos = contarPorLista(filtrados, obtenerElementos);
    const porClasificacion = contarPorLista(filtrados, obtenerClasificacion);
    const porColmatacion = contarPor(filtrados, (r) => obtenerNivelColmatacion(r));

    const porTipoObra = contarPor(filtrados, (r) => obtenerTipoObra(r));
    const tipoObraMap = new Map(porTipoObra.map((i) => [i.label, i.total]));
    const tipoObraCompleto = ["Canal", "Dique", "Canal y dique", "Sin dato"]
      .map((label) => ({ label, total: tipoObraMap.get(label) || 0 }))
      .filter((i) => i.label === "Canal" || i.label === "Dique" || i.total > 0);

    const porCanal = contarPorLista(filtrados, obtenerFormasCanal);
    const canalMap = new Map(porCanal.map((i) => [i.label, i.total]));
    const canalCompleto = CANAL_OPCIONES.map((o) => ({ label: o.label, total: canalMap.get(o.label) || 0 }));

    const porDiqueCerrado = contarPorLista(filtrados, obtenerFormasDiqueCerrado);
    const diqueCerradoMap = new Map(porDiqueCerrado.map((i) => [i.label, i.total]));
    const diqueCerradoCompleto = DIQUE_CERRADO_OPCIONES.map((o) => ({ label: o.label, total: diqueCerradoMap.get(o.label) || 0 }));

    const porDiqueAbierto = contarPorLista(filtrados, obtenerFormasDiqueAbierto);
    const diqueAbiertoMap = new Map(porDiqueAbierto.map((i) => [i.label, i.total]));
    const diqueAbiertoCompleto = DIQUE_ABIERTO_OPCIONES.map((o) => ({ label: o.label, total: diqueAbiertoMap.get(o.label) || 0 }));

    const porTipoDique = contarPor(filtrados, (r) => obtenerTipoDique(r)).filter((i) => i.label !== "Sin dato");
    const porAbiertoCerrado = [
      { label: "Diques cerrados", total: filtrados.filter((r) => obtenerFormasDiqueCerrado(r).length > 0).length },
      { label: "Diques abiertos", total: filtrados.filter((r) => obtenerFormasDiqueAbierto(r).length > 0).length },
    ];

    const resumenCaracMap = new Map();
    for (const r of filtrados) {
      for (const item of obtenerCaracteristicasResumen(r)) {
        const key = `${item.tipo}|${item.carac}`;
        const actual = resumenCaracMap.get(key) || { tipo: item.tipo, carac: item.carac, total: 0 };
        actual.total += 1;
        resumenCaracMap.set(key, actual);
      }
    }
    const resumenCarac = Array.from(resumenCaracMap.values()).sort(
      (a, b) => a.tipo.localeCompare(b.tipo, "es") || b.total - a.total,
    );

    return {
      porParroquia,
      porPersona,
      porCondicion,
      porElementos,
      porClasificacion,
      porColmatacion,
      tipoObraCompleto,
      canalCompleto,
      diqueCerradoCompleto,
      diqueAbiertoCompleto,
      porTipoDique,
      porAbiertoCerrado,
      resumenCarac,
    };
  }, [filtrados]);

  const total = filtrados.length;

  return (
    <div className="text-sm text-ink">

      <div className={`mb-[18px] flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 bg-surface px-3.5 py-3 ${CARD_SHADOW}`}>
        <label htmlFor="db-parroquia" className={FILTER_LABEL}>Parroquia</label>
        <select id="db-parroquia" value={filtros.parroquia} onChange={(e) => setFiltro("parroquia", e.target.value)} className={FILTER_FIELD}>
          <option value="">Todas</option>
          {parroquiasOpts.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>

        <label htmlFor="db-persona" className={FILTER_LABEL}>Persona</label>
        <select id="db-persona" value={filtros.persona} onChange={(e) => setFiltro("persona", e.target.value)} className={FILTER_FIELD}>
          <option value="">Todas</option>
          {personasOpts.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>

        <label htmlFor="db-condicion" className={FILTER_LABEL}>Condición</label>
        <select id="db-condicion" value={filtros.condicion} onChange={(e) => setFiltro("condicion", e.target.value)} className={FILTER_FIELD}>
          <option value="">Todas</option>
          <option value="Operativo">Operativo</option>
          <option value="Inoperativa">Inoperativa</option>
          <option value="Con limitación">Con limitación</option>
        </select>

        <div className={PERIOD_GROUP} role="group" aria-label="Periodo">
          {[
            { key: "dia", label: "Diario" },
            { key: "semana", label: "Semanal" },
            { key: "mes", label: "Mensual" },
            { key: "anio", label: "Anual" },
          ].map((p) => (
            <button
              key={p.key}
              type="button"
              className={`${PERIOD_BTN} ${periodo === p.key ? PERIOD_BTN_ACTIVE : PERIOD_BTN_IDLE}`}
              onClick={() => setPeriodo(p.key)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <input type="date" value={refDate} onChange={(e) => setRefDate(e.target.value)} title="Fecha de referencia" className={FILTER_FIELD} />

        <label htmlFor="db-desde" className={FILTER_LABEL}>Desde</label>
        <input id="db-desde" type="date" value={filtros.desde} onChange={(e) => setFiltro("desde", e.target.value)} className={FILTER_FIELD} />
        <label htmlFor="db-hasta" className={FILTER_LABEL}>Hasta</label>
        <input id="db-hasta" type="date" value={filtros.hasta} onChange={(e) => setFiltro("hasta", e.target.value)} className={FILTER_FIELD} />

        <input
          type="text"
          value={filtros.busqueda}
          onChange={(e) => setFiltro("busqueda", e.target.value)}
          placeholder="Buscar ficha / persona / parroquia..."
          className={`${FILTER_FIELD} min-w-[220px]`}
        />
        <span className="ml-auto text-[11px] font-semibold text-muted">Periodo: {rango.start} → {rango.end}</span>

        <button className={BTN_PRIMARY} type="button">Filtrar</button>
        <button className={BTN_GHOST} type="button" onClick={limpiarFiltros}>Limpiar</button>
      </div>

      <section className="mb-[18px] grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5" aria-label="Indicadores">
        <div className={KPI_CARD}>
          <span className={`${KPI_BAR} bg-secondary`} />
          <div className={KPI_LABEL}>Fichas diarias</div>
          <div className={KPI_VALUE}>{kpis.diario}</div>
          <div className={KPI_SUB}>Día: {fmt(ref)}</div>
        </div>
        <div className={KPI_CARD}>
          <span className={`${KPI_BAR} bg-secondary`} />
          <div className={KPI_LABEL}>Fichas semanal</div>
          <div className={KPI_VALUE}>{kpis.semanal}</div>
          <div className={KPI_SUB}>Semana: {rangoPeriodo("semana", fmt(ref)).start} → {rangoPeriodo("semana", fmt(ref)).end}</div>
        </div>
        <div className={KPI_CARD}>
          <span className={`${KPI_BAR} bg-secondary`} />
          <div className={KPI_LABEL}>Fichas mensual</div>
          <div className={KPI_VALUE}>{kpis.mensual}</div>
          <div className={KPI_SUB}>Mes: {ref.getFullYear()}-{String(ref.getMonth() + 1).padStart(2, "0")}</div>
        </div>
        <div className={KPI_CARD}>
          <span className={`${KPI_BAR} bg-secondary`} />
          <div className={KPI_LABEL}>Fichas anual</div>
          <div className={KPI_VALUE}>{kpis.anual}</div>
          <div className={KPI_SUB}>Año: {ref.getFullYear()}</div>
        </div>
        <div className={KPI_CARD}>
          <span className={`${KPI_BAR} bg-success`} />
          <div className={KPI_LABEL}>Total de fichas</div>
          <div className={KPI_VALUE}>{total}</div>
          <div className={KPI_SUB}>de {SAMPLE_REGISTROS.length} registro(s) cargado(s)</div>
        </div>
      </section>

      <div className="mb-4 flex flex-wrap gap-1 border-b-2 border-slate-200" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            className={`${TAB_BTN} ${activeTab === tab.key ? TAB_BTN_ACTIVE : TAB_BTN_IDLE}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "resumen" && (
        <div>
          <div className={COLS_2}>
            <section className={PANEL}>
              <h3 className={PANEL_TITLE}>Fichas por parroquias <span className={PANEL_HINT}>Conteo por parroquia</span></h3>
              <BarList items={agg.porParroquia.slice(0, 6)} emptyText={EMPTY_TEXT} />
            </section>

            <section className={PANEL}>
              <h3 className={PANEL_TITLE}>Condición de la obra <span className={PANEL_HINT}>Operativo / Inoperativa / Con limitación</span></h3>
              <BarList items={agg.porCondicion} emptyText={EMPTY_TEXT} colorFn={(item) => claseCondicion(item.label)} />
              <table className={`${TABLE} mt-2.5`}>
                <thead><tr><th className={TH}>Condición</th><th className={`${TH} ${NUM}`}>Fichas</th><th className={`${TH} ${NUM}`}>%</th></tr></thead>
                <tbody>
                  {agg.porCondicion.length ? agg.porCondicion.map((i) => (
                    <tr key={i.label}>
                      <td className={TD}><span className={`${PILL} ${PILL_TONES[claseCondicion(i.label)]}`}>{i.label}</span></td>
                      <td className={`${TD} ${NUM}`}>{i.total}</td>
                      <td className={`${TD} ${NUM}`}>{pct(i.total, total)}%</td>
                    </tr>
                  )) : <EmptyRow colSpan={3} text={EMPTY_TEXT} />}
                </tbody>
              </table>
            </section>
          </div>

          <div className={COLS_2}>
            <section className={PANEL}>
              <h3 className={PANEL_TITLE}>Personas y cantidad de fichas por personas <span className={PANEL_HINT}>Top responsables</span></h3>
              <table className={TABLE}>
                <thead><tr><th className={`${TH} w-10`}>#</th><th className={TH}>Persona</th><th className={`${TH} ${NUM}`}>Fichas</th><th className={`${TH} ${NUM}`}>%</th></tr></thead>
                <tbody>
                  {agg.porPersona.length ? agg.porPersona.slice(0, 7).map((p, idx) => {
                    const rk = idx === 0 ? "top1" : idx === 1 ? "top2" : idx === 2 ? "top3" : "none";
                    return (
                      <tr key={p.label}>
                        <td className={TD}><span className={`${RANK} ${RANK_TONES[rk]}`}>{idx + 1}</span></td>
                        <td className={TD}>{p.label}</td>
                        <td className={`${TD} ${NUM}`}>{p.total}</td>
                        <td className={`${TD} ${NUM}`}>{pct(p.total, total)}%</td>
                      </tr>
                    );
                  }) : <EmptyRow colSpan={4} text={EMPTY_TEXT} />}
                </tbody>
              </table>
            </section>

            <section className={PANEL}>
              <h3 className={PANEL_TITLE}>Nivel de colmatación <span className={PANEL_HINT}>Distribución</span></h3>
              <ColmatacionChart items={agg.porColmatacion} />
            </section>
          </div>
        </div>
      )}

      {activeTab === "parroquias" && (
        <section className={PANEL}>
          <h3 className={PANEL_TITLE}>Fichas por parroquias <span className={PANEL_HINT}>Todas las parroquias (resultado filtrado)</span></h3>
          <table className={TABLE}>
            <thead><tr><th className={TH}>Parroquia</th><th className={`${TH} ${NUM}`}>Cantidad de fichas</th><th className={`${TH} ${NUM}`}>%</th></tr></thead>
            <tbody>
              {agg.porParroquia.length ? agg.porParroquia.map((i) => (
                <tr key={i.label}>
                  <td className={TD}>{i.label}</td>
                  <td className={`${TD} ${NUM}`}>{i.total}</td>
                  <td className={`${TD} ${NUM}`}>{pct(i.total, total)}%</td>
                </tr>
              )) : <EmptyRow colSpan={3} text={EMPTY_TEXT} />}
            </tbody>
          </table>
        </section>
      )}

      {activeTab === "personas" && (
        <section className={PANEL}>
          <h3 className={PANEL_TITLE}>Personas y cantidad de fichas por personas <span className={PANEL_HINT}>Técnicos / participantes</span></h3>
          <table className={TABLE}>
            <thead><tr><th className={`${TH} w-10`}>#</th><th className={TH}>Persona</th><th className={TH}>Rol / origen</th><th className={`${TH} ${NUM}`}>Cantidad de fichas</th><th className={`${TH} ${NUM}`}>%</th></tr></thead>
            <tbody>
              {agg.porPersona.length ? agg.porPersona.map((p, idx) => {
                const rk = idx === 0 ? "top1" : idx === 1 ? "top2" : idx === 2 ? "top3" : "none";
                return (
                  <tr key={p.label}>
                    <td className={TD}><span className={`${RANK} ${RANK_TONES[rk]}`}>{idx + 1}</span></td>
                    <td className={TD}>{p.label}</td>
                    <td className={TD}>{p.roles}</td>
                    <td className={`${TD} ${NUM}`}>{p.total}</td>
                    <td className={`${TD} ${NUM}`}>{pct(p.total, total)}%</td>
                  </tr>
                );
              }) : <EmptyRow colSpan={5} text={EMPTY_TEXT} />}
            </tbody>
          </table>
          <p className={NOTE}>Se cuenta la ficha una vez por persona (aunque aparezca en más de un campo de la misma ficha). {/* TODO(backend): definir fuente oficial de "persona". */}</p>
        </section>
      )}

      {activeTab === "condicion" && (
        <div className={COLS_3}>
          <section className={PANEL}>
            <h3 className={PANEL_TITLE}>Condición de la obra</h3>
            <BarList items={agg.porCondicion} emptyText={EMPTY_TEXT} colorFn={(item) => claseCondicion(item.label)} />
          </section>
          <section className={PANEL}>
            <h3 className={PANEL_TITLE}>Elementos de construcción</h3>
            <BarList items={agg.porElementos} emptyText={EMPTY_TEXT} />
          </section>
          <section className={PANEL}>
            <h3 className={PANEL_TITLE}>Clasificación de las obras</h3>
            <BarList items={agg.porClasificacion} emptyText={EMPTY_TEXT} />
          </section>
        </div>
      )}

      {activeTab === "caracteristicas" && (
        <div>
          <div className={COLS_2}>
            <section className={PANEL}>
              <h3 className={PANEL_TITLE}>Tipo de obra <span className={PANEL_HINT}>Canal / Dique</span></h3>
              <BarList
                items={agg.tipoObraCompleto}
                emptyText={EMPTY_TEXT}
                colorFn={(item) => {
                  if (item.label === "Canal") return "canal";
                  if (item.label === "Dique") return "dique";
                  return "neutral";
                }}
              />
              <table className={`${TABLE} mt-2.5`}>
                <thead><tr><th className={TH}>Tipo de obra</th><th className={`${TH} ${NUM}`}>Fichas</th><th className={`${TH} ${NUM}`}>%</th></tr></thead>
                <tbody>
                  {agg.tipoObraCompleto.length ? agg.tipoObraCompleto.map((i) => (
                    <tr key={i.label}>
                      <td className={TD}>{i.label}</td>
                      <td className={`${TD} ${NUM}`}>{i.total}</td>
                      <td className={`${TD} ${NUM}`}>{pct(i.total, total)}%</td>
                    </tr>
                  )) : <EmptyRow colSpan={3} text={EMPTY_TEXT} />}
                </tbody>
              </table>
            </section>

            <section className={PANEL}>
              <h3 className={PANEL_TITLE}>Resumen de características <span className={PANEL_HINT}>Canal y dique</span></h3>
              <table className={TABLE}>
                <thead><tr><th className={TH}>Tipo de obra</th><th className={TH}>Característica</th><th className={`${TH} ${NUM}`}>Fichas</th></tr></thead>
                <tbody>
                  {agg.resumenCarac.length ? agg.resumenCarac.map((i) => (
                    <tr key={`${i.tipo}-${i.carac}`}>
                      <td className={TD}>{i.tipo}</td>
                      <td className={TD}>{i.carac}</td>
                      <td className={`${TD} ${NUM}`}>{i.total}</td>
                    </tr>
                  )) : <EmptyRow colSpan={3} text={EMPTY_TEXT} />}
                </tbody>
              </table>
            </section>
          </div>

          <div className={COLS_3}>
            <section className={PANEL}>
              <h3 className={PANEL_TITLE}>Canales <span className={PANEL_HINT}>Rectangular / Trapezoidal / Triangular</span></h3>
              <BarList items={agg.canalCompleto} emptyText={EMPTY_TEXT} colorFn={() => "canal"} />
              <table className={`${TABLE} mt-2.5`}>
                <thead><tr><th className={TH}>Tipo de canal</th><th className={`${TH} ${NUM}`}>Fichas</th></tr></thead>
                <tbody>
                  {agg.canalCompleto.map((i) => (
                    <tr key={i.label}><td className={TD}>{i.label}</td><td className={`${TD} ${NUM}`}>{i.total}</td></tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className={PANEL}>
              <h3 className={PANEL_TITLE}>Diques cerrados <span className={PANEL_HINT}>Rectangular / Trapezoidal / Circular</span></h3>
              <BarList items={agg.diqueCerradoCompleto} emptyText={EMPTY_TEXT} colorFn={() => "dique"} />
              <table className={`${TABLE} mt-2.5`}>
                <thead><tr><th className={TH}>Tipo</th><th className={`${TH} ${NUM}`}>Fichas</th></tr></thead>
                <tbody>
                  {agg.diqueCerradoCompleto.map((i) => (
                    <tr key={i.label}><td className={TD}>{i.label}</td><td className={`${TD} ${NUM}`}>{i.total}</td></tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className={PANEL}>
              <h3 className={PANEL_TITLE}>Diques abiertos <span className={PANEL_HINT}>Ranura / Rastrillo / Enrejado</span></h3>
              <BarList items={agg.diqueAbiertoCompleto} emptyText={EMPTY_TEXT} colorFn={() => "dique"} />
              <table className={`${TABLE} mt-2.5`}>
                <thead><tr><th className={TH}>Tipo</th><th className={`${TH} ${NUM}`}>Fichas</th></tr></thead>
                <tbody>
                  {agg.diqueAbiertoCompleto.map((i) => (
                    <tr key={i.label}><td className={TD}>{i.label}</td><td className={`${TD} ${NUM}`}>{i.total}</td></tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>

          <div className={COLS_2}>
            <section className={PANEL}>
              <h3 className={PANEL_TITLE}>Tipo de dique <span className={PANEL_HINT}>Según formulario</span></h3>
              <BarList items={agg.porTipoDique} emptyText={EMPTY_TEXT} colorFn={() => "dique"} />
              <table className={`${TABLE} mt-2.5`}>
                <thead><tr><th className={TH}>Tipo de dique</th><th className={`${TH} ${NUM}`}>Fichas</th></tr></thead>
                <tbody>
                  {agg.porTipoDique.length ? agg.porTipoDique.map((i) => (
                    <tr key={i.label}><td className={TD}>{i.label}</td><td className={`${TD} ${NUM}`}>{i.total}</td></tr>
                  )) : <EmptyRow colSpan={2} text={EMPTY_TEXT} />}
                </tbody>
              </table>
            </section>

            <section className={PANEL}>
              <h3 className={PANEL_TITLE}>Diques: abierto o cerrado <span className={PANEL_HINT}>Conteo derivado</span></h3>
              <BarList items={agg.porAbiertoCerrado} emptyText={EMPTY_TEXT} colorFn={() => "dique"} />
              <table className={`${TABLE} mt-2.5`}>
                <thead><tr><th className={TH}>Condición</th><th className={`${TH} ${NUM}`}>Fichas</th></tr></thead>
                <tbody>
                  {agg.porAbiertoCerrado.map((i) => (
                    <tr key={i.label}><td className={TD}>{i.label}</td><td className={`${TD} ${NUM}`}>{i.total}</td></tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
        </div>
      )}

      {activeTab === "colmatacion" && (
        <div className={COLS_2}>
          <section className={PANEL}>
            <h3 className={PANEL_TITLE}>Nivel de colmatación · detalle <span className={PANEL_HINT}>conteo y %</span></h3>
            <BarList
              items={agg.porColmatacion}
              emptyText={EMPTY_TEXT}
              colorFn={(item) => {
                if (item.label === "Alto") return "danger";
                if (item.label === "Medio") return "warn";
                if (item.label === "Bajo" || item.label === "Sin colmatación") return "ok";
                return "neutral";
              }}
            />
            <table className={`${TABLE} mt-2.5`}>
              <thead><tr><th className={TH}>Nivel</th><th className={`${TH} ${NUM}`}>Fichas</th><th className={`${TH} ${NUM}`}>%</th></tr></thead>
              <tbody>
                {agg.porColmatacion.length ? agg.porColmatacion.map((i) => (
                  <tr key={i.label}>
                    <td className={TD}>{i.label}</td>
                    <td className={`${TD} ${NUM}`}>{i.total}</td>
                    <td className={`${TD} ${NUM}`}>{pct(i.total, total)}%</td>
                  </tr>
                )) : <EmptyRow colSpan={3} text={EMPTY_TEXT} />}
              </tbody>
            </table>
          </section>
          <section className={PANEL}>
            <h3 className={PANEL_TITLE}>Distribución por nivel <span className={PANEL_HINT}>gráfico</span></h3>
            <ColmatacionChart items={agg.porColmatacion} />
          </section>
        </div>
      )}

      {activeTab === "detalle" && (
        <section className={PANEL}>
          <h3 className={PANEL_TITLE}>Detalle de fichas <span className={PANEL_HINT}>{filtrados.length} registro(s)</span></h3>
          <div className="overflow-x-auto">
            <table className={`${TABLE} min-w-[980px]`}>
              <thead>
                <tr>
                  <th className={TH}>ID</th>
                  <th className={TH}>Ficha</th>
                  <th className={TH}>Fecha</th>
                  <th className={TH}>Parroquia</th>
                  <th className={TH}>Persona</th>
                  <th className={TH}>Condición</th>
                  <th className={TH}>Elementos</th>
                  <th className={TH}>Clasificación</th>
                  <th className={TH}>Características</th>
                  <th className={TH}>Colmatación</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.length ? filtrados
                  .slice()
                  .sort((a, b) => String(b.header_fecha__fecha ?? "").localeCompare(String(a.header_fecha__fecha ?? "")))
                  .map((r) => {
                    const condicion = obtenerCondicion(r);
                    const persona = String(r.id_tec__nom_ape_1 ?? "").trim() || "—";
                    const elems = obtenerElementos(r);
                    const clas = obtenerClasificacion(r);
                    const carac = describirCaracteristicas(r);
                    const colm = obtenerNivelColmatacion(r);
                    return (
                      <tr key={r.id}>
                        <td className={TD}>{String(r.id ?? "").padStart(6, "0")}</td>
                        <td className={TD}>{r.ficha_n || "—"}</td>
                        <td className={TD}>{r.header_fecha__fecha || "—"}</td>
                        <td className={TD}>{r.datos_cuenta__parroquia || "—"}</td>
                        <td className={TD}>{persona}</td>
                        <td className={TD}><span className={`${PILL} ${PILL_TONES[claseCondicion(condicion)]}`}>{condicion}</span></td>
                        <td className={TD}>{elems.length ? elems.join(", ") : <span className={MUTED_TEXT}>Sin dato</span>}</td>
                        <td className={TD}>{clas.length ? clas.join(", ") : <span className={MUTED_TEXT}>Sin dato</span>}</td>
                        <td className={TD}>{carac !== "Sin dato" ? carac : <span className={MUTED_TEXT}>Sin dato</span>}</td>
                        <td className={TD}>{colm || "Sin dato"}</td>
                      </tr>
                    );
                  }) : <EmptyRow colSpan={10} text={EMPTY_TEXT} />}
              </tbody>
            </table>
          </div>
          <p className={NOTE}>{/* TODO(backend): conectar a GET /api/siroh/fichas o endpoint equivalente. */}</p>
        </section>
      )}
    </div>
  );
}
