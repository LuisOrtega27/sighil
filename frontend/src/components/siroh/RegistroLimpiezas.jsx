import { useMemo, useState } from "react";
import { PRMAU_INPUT, PRMAU_LABEL } from "../formStyles";

const MESES_ES = [
  "ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO",
  "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE",
];

const EJE_POR_PARROQUIA = {
  "Sucre": "Eje 5",
  "Macarao": "Eje 5",
  "Antímano": "Eje 6",
  "El Valle": "Eje 3",
  "La Vega": "Eje 4",
  "Santa Rosalía": "Eje 2",
  "El Recreo": "Eje 1",
  "Candelaria": "Eje 1",
  "San Juan": "Eje 2",
  "23 de Enero": "Eje 5",
  "Altagracia": "Eje 1",
  "Catedral": "Eje 1",
  "Coche": "Eje 3",
  "El Junquito": "Eje 6",
  "El Paraíso": "Eje 4",
  "La Pastora": "Eje 2",
  "San Agustín": "Eje 2",
  "San Bernardino": "Eje 1",
  "San José": "Eje 1",
  "San Pedro": "Eje 2",
  "Santa Teresa": "Eje 1",
  "Caricuao": "Eje 6",
};

const MICROCUENCAS_POR_SUBCUENCA = {
  "Subcuenca Río Guaire Medio": [
    "Microcuenca Qda. El Progreso",
    "Microcuenca Qda. Morochito Rodríguez",
    "Microcuenca Qda. Mariscal Sucre",
    "Microcuenca Qda. Agua Salud",
  ],
  "Subcuenca Río Valle": [
    "Microcuenca Qda. El Valle",
    "Microcuenca Qda. Coche",
    "Microcuenca Qda. Longaray",
  ],
  "Subcuenca Quebrada Caroata": [
    "Microcuenca Qda. Caroata",
    "Microcuenca Qda. Catuche",
    "Microcuenca Qda. Anauco",
  ],
  "Subcuenca Río Macarao": [
    "Microcuenca Qda. Los Gochos",
    "Microcuenca Qda. Los Unidos",
    "Microcuenca Qda. Paramaconi",
    "Microcuenca Qda. Las Adjuntas",
  ],
  "Subcuenca Quebrada Tacagua": [
    "Microcuenca Qda. Los Frailes",
    "Microcuenca Qda. Tacagua",
    "Microcuenca Qda. El Paují",
  ],
};

const CATALOGO_CODIGOS = {
  "LIB-TOR-014": { tipo: "Torrentera", nombre: "Los Unidos", subCuenca: "Subcuenca Río Macarao", microCuenca: "Microcuenca Qda. Los Unidos", parroquia: "Macarao", sector: "Carretera Vieja" },
  "LIB-QBR-028": { tipo: "Quebrada", nombre: "Los Frailes", subCuenca: "Subcuenca Quebrada Tacagua", microCuenca: "Microcuenca Qda. Los Frailes", parroquia: "Antímano", sector: "Pinchera" },
  "LIB-TOR-052": { tipo: "Torrentera", nombre: "El Progreso", subCuenca: "Subcuenca Río Guaire Medio", microCuenca: "Microcuenca Qda. El Progreso", parroquia: "Sucre", sector: "El Progreso" },
  "LIB-QBR-071": { tipo: "Quebrada", nombre: "Los Gochos", subCuenca: "Subcuenca Río Macarao", microCuenca: "Microcuenca Qda. Los Gochos", parroquia: "Macarao", sector: "El Ciprés" },
  "LIB-TOR-089": { tipo: "Torrentera", nombre: "El Futuro", subCuenca: "Subcuenca Río Guaire Medio", microCuenca: "Microcuenca Qda. Morochito Rodríguez", parroquia: "Sucre", sector: "Plan de Manzano" },
};

const SECTORES = [
  "Carretera Vieja", "Tacagua Vieja", "Pinchera", "El Paují", "El Progreso",
  "La Trincheira", "La Ceiba", "Paramaconi", "El Ciprés", "Plan de Manzano", "Nuevo Día",
];

const PARROQUIAS = [
  "Sucre", "Macarao", "Antímano", "El Valle", "La Vega", "Santa Rosalía",
  "El Recreo", "Candelaria", "San Juan", "23 de Enero", "Altagracia", "Catedral",
  "Coche", "El Junquito", "El Paraíso", "La Pastora", "San Agustín", "San Bernardino",
  "San José", "San Pedro", "Santa Teresa", "Caricuao",
];

const EJES = ["Eje 1", "Eje 2", "Eje 3", "Eje 4", "Eje 5", "Eje 6", "Eje 7"];
const SUBCUENCAS = Object.keys(MICROCUENCAS_POR_SUBCUENCA);
const TIPOS_CUERPO = ["Río", "Quebrada", "Torrentera"];
const REGIMENES = ["Mensual", "Trimestral", "Semestral"];
const ENTES = ["CSML", "GDC", "MOP"];
const CUERPOS_LIST = [
  "Los Unidos", "Mariscal Sucre", "Los Frailes", "Cambural", "Paují Social",
  "Callejón Principal", "El Progreso", "Paramaconi", "Los Gochos", "El Futuro", "La Frontera",
];

const obtenerFechaHoyISO = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const calcularMesDesdeFechaISO = (isoDate) => {
  if (!isoDate) return "";
  const partes = isoDate.split("-");
  if (partes.length !== 3) return "";
  const mesIndex = parseInt(partes[1], 10) - 1;
  return MESES_ES[mesIndex] || "";
};

const baseForm = () => {
  const fecha = obtenerFechaHoyISO();
  return {
    fecha,
    mesAtencion: calcularMesDesdeFechaISO(fecha),
    parroquia: "",
    eje: "",
    sector: "",
    subCuenca: "",
    microCuenca: "",
    codigoCuerpo: "",
    tipoCuerpo: "",
    nombreCuerpo: "",
    regimenLimpieza: "",
    enteResponsable: "",
    acarreo: "",
    acopio: "",
    desmalezamiento: "",
    rastrillado: "",
    distanciaAtendida: "",
    viviendas: "",
    familias: "",
    personas: "",
  };
};

const escapeHtml = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/* Clases locales autocontenidas (sin mezclar utilidades del mismo atributo en conflicto). */
const SECTION_CARD = "rounded-xl border border-line bg-surface shadow-sm";
const SECTION_HEAD = "flex flex-wrap items-start justify-between gap-3 border-b border-line bg-slate-50 px-5 py-4";
const SECTION_TITLE = "text-sm font-bold uppercase tracking-wide text-primary";
const SECTION_HINT = "text-xs text-muted";
const GRID = "grid grid-cols-12 gap-4 p-5";
const FIELD = "flex min-w-0 flex-col gap-1";
const HELP = "text-[11px] leading-4 text-muted";
const HELP_AUTO = "text-[11px] leading-4 font-medium text-secondary";
const BTN_PRIMARY = "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0b2247] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary";
const BTN_SECONDARY = "inline-flex items-center justify-center rounded-md border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary";
const BTN_MINI = "inline-flex shrink-0 items-center justify-center rounded-md border border-secondary bg-lightblue px-3 py-2 text-[11px] font-semibold text-primary transition-colors hover:bg-[#dbeafe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary";
const TH = "whitespace-nowrap border-b border-line bg-slate-50 px-3 py-2 text-left text-[10px] font-bold uppercase tracking-wide text-vul-label";
const TD = "whitespace-nowrap border-b border-slate-100 px-3 py-2 text-[11px] text-ink align-top";

export default function RegistroLimpiezas() {
  const [form, setForm] = useState(baseForm);
  const [mesEditadoManualmente, setMesEditadoManualmente] = useState(false);
  const [personasEditadoManualmente, setPersonasEditadoManualmente] = useState(false);
  const [demoCodeIdx, setDemoCodeIdx] = useState(0);
  const [mantenerRepetitivos, setMantenerRepetitivos] = useState(true);
  const [registrosSesion, setRegistrosSesion] = useState([]);
  const [feedback, setFeedback] = useState({ visible: false, type: "success", title: "", detailHtml: "" });

  const microcuencas = useMemo(() => MICROCUENCAS_POR_SUBCUENCA[form.subCuenca] || [], [form.subCuenca]);

  const ejeSuggestionText = form.parroquia
    ? `Sugerido para ${form.parroquia}: ${EJE_POR_PARROQUIA[form.parroquia] || ""} (ajustable)`
    : "Sugerencia automática según parroquia";

  const referencia = useMemo(() => {
    const viv = parseInt(form.viviendas, 10) || 0;
    const fam = parseInt(form.familias, 10) || 0;
    const base = fam > 0 ? fam : viv;
    const origen = fam > 0 ? `${fam} familia(s)` : `${viv} vivienda(s)`;
    if (base <= 0) return { text: "Ingrese viviendas o familias para ver una estimación orientativa.", estimado: 0 };
    const estimado = base * 4;
    return { text: `Con base en ${origen} × 4 hab. promedio = ~${estimado} personas orientativas.`, estimado };
  }, [form.viviendas, form.familias]);

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const handleFechaChange = (e) => {
    const value = e.target.value;
    setForm((prev) => ({
      ...prev,
      fecha: value,
      mesAtencion: mesEditadoManualmente ? prev.mesAtencion : calcularMesDesdeFechaISO(value),
    }));
  };

  const handleMesChange = (e) => {
    setMesEditadoManualmente(true);
    setField("mesAtencion", e.target.value.toUpperCase());
  };

  const handleParroquiaChange = (e) => {
    const parroquia = e.target.value;
    const sugerido = EJE_POR_PARROQUIA[parroquia] || "";
    setForm((prev) => ({ ...prev, parroquia, eje: sugerido || prev.eje }));
  };

  const handleSubCuencaChange = (e) => {
    const subCuenca = e.target.value;
    setForm((prev) => ({ ...prev, subCuenca, microCuenca: "" }));
  };

  const aplicarCodigoCatalogo = (codigoRaw, { overrideParroquiaSector = false } = {}) => {
    const key = (codigoRaw || "").trim().toUpperCase();
    const item = CATALOGO_CODIGOS[key];
    if (!item) return false;
    setForm((prev) => {
      const next = { ...prev, codigoCuerpo: codigoRaw, tipoCuerpo: item.tipo, nombreCuerpo: item.nombre, subCuenca: item.subCuenca, microCuenca: item.microCuenca };
      if ((overrideParroquiaSector || !prev.parroquia) && item.parroquia) {
        next.parroquia = item.parroquia;
        next.eje = EJE_POR_PARROQUIA[item.parroquia] || prev.eje;
      }
      if ((overrideParroquiaSector || !prev.sector) && item.sector) next.sector = item.sector;
      return next;
    });
    return true;
  };

  const handleCodigoChange = (e) => {
    const value = e.target.value;
    setField("codigoCuerpo", value);
    const key = value.trim().toUpperCase();
    if (CATALOGO_CODIGOS[key]) aplicarCodigoCatalogo(value);
  };

  const handleDemoCode = () => {
    const keys = Object.keys(CATALOGO_CODIGOS);
    const code = keys[demoCodeIdx % keys.length];
    setDemoCodeIdx((i) => i + 1);
    aplicarCodigoCatalogo(code, { overrideParroquiaSector: false });
    setField("codigoCuerpo", code);
  };

  const handleIgualarAcopio = () => {
    if (form.acarreo !== "") setField("acopio", form.acarreo);
  };

  const handleViviendasChange = (e) => {
    const value = e.target.value;
    setForm((prev) => {
      const next = { ...prev, viviendas: value };
      if (!personasEditadoManualmente) {
        const viv = parseInt(value, 10) || 0;
        const fam = parseInt(prev.familias, 10) || 0;
        const base = fam > 0 ? fam : viv;
        if (base > 0) next.personas = String(base * 4);
      }
      return next;
    });
  };

  const handleFamiliasChange = (e) => {
    const value = e.target.value;
    setForm((prev) => {
      const next = { ...prev, familias: value };
      if (!personasEditadoManualmente) {
        const viv = parseInt(prev.viviendas, 10) || 0;
        const fam = parseInt(value, 10) || 0;
        const base = fam > 0 ? fam : viv;
        if (base > 0) next.personas = String(base * 4);
      }
      return next;
    });
  };

  const handlePersonasChange = (e) => {
    setPersonasEditadoManualmente(true);
    setField("personas", e.target.value);
  };

  const handleAplicarRefPersonas = () => {
    if (referencia.estimado > 0) {
      setPersonasEditadoManualmente(false);
      setField("personas", String(referencia.estimado));
    }
  };

  const limpiarFormulario = (respetarRepetitivos) => {
    const keepFecha = mantenerRepetitivos && respetarRepetitivos ? form.fecha : obtenerFechaHoyISO();
    const keepParroquia = mantenerRepetitivos && respetarRepetitivos ? form.parroquia : "";
    const keepEje = mantenerRepetitivos && respetarRepetitivos ? form.eje : "";
    const keepEnte = mantenerRepetitivos && respetarRepetitivos ? form.enteResponsable : "";

    const fresh = baseForm();
    fresh.fecha = keepFecha;
    fresh.mesAtencion = calcularMesDesdeFechaISO(keepFecha);
    fresh.parroquia = keepParroquia;
    fresh.eje = keepEje || (keepParroquia ? EJE_POR_PARROQUIA[keepParroquia] || "" : "");
    fresh.enteResponsable = keepEnte;

    setMesEditadoManualmente(false);
    setPersonasEditadoManualmente(false);
    setForm(fresh);
  };

  const handleLimpiar = () => {
    limpiarFormulario(false);
    setFeedback({ visible: false, type: "success", title: "", detailHtml: "" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    if (!formEl.checkValidity()) {
      formEl.reportValidity();
      setFeedback({
        visible: true,
        type: "error",
        title: "Campos incompletos o con formato inválido",
        detailHtml: "<p>Verifique los campos obligatorios marcados con <strong>*</strong> antes de guardar el registro diario.</p>",
      });
      return;
    }

    const nuevoRegistro = {
      fecha: form.fecha,
      mesAtencion: form.mesAtencion.trim().toUpperCase(),
      parroquia: form.parroquia,
      eje: form.eje,
      sector: form.sector.trim(),
      subCuenca: form.subCuenca,
      microCuenca: form.microCuenca,
      codigoCuerpo: form.codigoCuerpo.trim().toUpperCase(),
      tipoCuerpo: form.tipoCuerpo,
      nombreCuerpo: form.nombreCuerpo.trim(),
      regimenLimpieza: form.regimenLimpieza,
      enteResponsable: form.enteResponsable,
      acarreo: parseFloat(form.acarreo) || 0,
      acopio: parseFloat(form.acopio) || 0,
      desmalezamiento: parseFloat(form.desmalezamiento) || 0,
      rastrillado: parseFloat(form.rastrillado) || 0,
      distanciaAtendida: parseFloat(form.distanciaAtendida) || 0,
      viviendas: parseInt(form.viviendas, 10) || 0,
      familias: parseInt(form.familias, 10) || 0,
      personas: parseInt(form.personas, 10) || 0,
    };

    const nextCount = registrosSesion.length + 1;
    setRegistrosSesion((prev) => [...prev, nuevoRegistro]);
    setFeedback({
      visible: true,
      type: "success",
      title: `Registro #${nextCount} agregado a la vista previa de sesión`,
      detailHtml:
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px 14px;margin-top:8px;">' +
        `<div><strong>Fecha / Mes:</strong> ${escapeHtml(nuevoRegistro.fecha)} (${escapeHtml(nuevoRegistro.mesAtencion)})</div>` +
        `<div><strong>Ubicación:</strong> ${escapeHtml(nuevoRegistro.parroquia)} · ${escapeHtml(nuevoRegistro.eje)} · ${escapeHtml(nuevoRegistro.sector)}</div>` +
        `<div><strong>Unidad:</strong> ${escapeHtml(nuevoRegistro.codigoCuerpo)} (${escapeHtml(nuevoRegistro.tipoCuerpo)} ${escapeHtml(nuevoRegistro.nombreCuerpo)})</div>` +
        `<div><strong>Gestión:</strong> ${escapeHtml(nuevoRegistro.regimenLimpieza)} · <strong>Ente:</strong> ${escapeHtml(nuevoRegistro.enteResponsable)}</div>` +
        `<div><strong>Volúmenes:</strong> Acarreo ${nuevoRegistro.acarreo.toFixed(2)} m³ · Acopio ${nuevoRegistro.acopio.toFixed(2)} m³</div>` +
        `<div><strong>Áreas / Dist.:</strong> Desmal. ${nuevoRegistro.desmalezamiento.toFixed(2)} m² · Rastr. ${nuevoRegistro.rastrillado.toFixed(2)} m² · Dist. ${nuevoRegistro.distanciaAtendida.toFixed(2)} m</div>` +
        `<div><strong>Beneficiados:</strong> ${nuevoRegistro.viviendas} viv. · ${nuevoRegistro.familias} fam. · ${nuevoRegistro.personas} pers.</div>` +
        "</div>",
    });
    limpiarFormulario(true);
  };

  const handleQuitar = (idx) => {
    setRegistrosSesion((prev) => prev.filter((_, i) => i !== idx));
  };

  const col3 = "col-span-12 md:col-span-6 xl:col-span-3";
  const col4 = "col-span-12 md:col-span-6 xl:col-span-4";
  const col6 = "col-span-12 md:col-span-6";

  return (
    <div>
      <header className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-primary px-5 py-2 text-[10px] font-semibold uppercase tracking-wider text-blue-100">
          <span>Alcaldía del Municipio Libertador · IMGRAD</span>
          <span>SIGHIL · Sistema de Información Geográfica e Hidrológica</span>
        </div>
        <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-5">
          <div>
            <span className="mb-2 inline-flex rounded bg-lightblue px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-secondary">
              VISTA PREVIA INTERACTIVA · PROTOTIPO UI
            </span>
            <h1 className="text-xl font-bold uppercase text-primary">
              Módulo de Registro Diario de Limpiezas de Cuerpos de Agua
            </h1>
            <p className="mt-1 text-sm font-semibold uppercase tracking-wide text-muted">
              Control operativo de saneamiento, remoción de sedimentos y cobertura social
            </p>
          </div>
          <div className="rounded-lg border border-line bg-slate-50 px-4 py-3 text-xs">
            <div className="font-bold text-primary">Coordinación de Mantenimiento y Saneamiento</div>
            <div className="text-muted">Municipio Libertador · Caracas</div>
          </div>
        </div>
      </header>

      <form id="limpiezasForm" noValidate onSubmit={handleSubmit} className="space-y-5">
        <section className={SECTION_CARD} aria-labelledby="sec-1-title">
          <div className={SECTION_HEAD}>
            <h2 id="sec-1-title" className={SECTION_TITLE}>1. Datos Generales y Ubicación</h2>
            <span className={SECTION_HINT}>Los campos con <span className="font-bold text-alert">*</span> son obligatorios para el registro diario</span>
          </div>

          <div className={GRID}>
            <div className={`${FIELD} ${col3}`}>
              <label className={PRMAU_LABEL} htmlFor="fecha">Fecha <span className="text-alert">*</span></label>
              <input className={PRMAU_INPUT} type="date" id="fecha" name="fecha" required value={form.fecha} onChange={handleFechaChange} />
              <span className={HELP}>Por defecto: fecha actual</span>
            </div>

            <div className={`${FIELD} ${col3}`}>
              <label className={PRMAU_LABEL} htmlFor="mesAtencion">Mes de Atención <span className="text-alert">*</span></label>
              <input className={PRMAU_INPUT} type="text" id="mesAtencion" name="mesAtencion" required value={form.mesAtencion} onChange={handleMesChange} />
              <span id="mesHelp" className={HELP_AUTO}>
                {mesEditadoManualmente ? "Editado manualmente" : "Autocalculado desde la fecha (editable)"}
              </span>
            </div>

            <div className={`${FIELD} ${col3}`}>
              <label className={PRMAU_LABEL} htmlFor="parroquia">Parroquia <span className="text-alert">*</span></label>
              <select className={PRMAU_INPUT} id="parroquia" name="parroquia" required value={form.parroquia} onChange={handleParroquiaChange}>
                <option value="">-- Seleccione parroquia --</option>
                {PARROQUIAS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              <span className={HELP}>Municipio Libertador</span>
            </div>

            <div className={`${FIELD} ${col3}`}>
              <label className={PRMAU_LABEL} htmlFor="eje">Eje Territorial <span className="text-alert">*</span></label>
              <select className={PRMAU_INPUT} id="eje" name="eje" required value={form.eje} onChange={(e) => setField("eje", e.target.value)}>
                <option value="">-- Seleccione o acepte sugerencia --</option>
                {EJES.map((ej) => <option key={ej} value={ej}>{ej}</option>)}
              </select>
              <span id="ejeSuggestion" className={HELP_AUTO}>{ejeSuggestionText}</span>
            </div>

            <div className={`${FIELD} ${col4}`}>
              <label className={PRMAU_LABEL} htmlFor="sector">Sector <span className="text-alert">*</span></label>
              <input className={PRMAU_INPUT} type="text" id="sector" name="sector" list="sectoresList" placeholder="Ej. Carretera Vieja, El Ciprés..." required value={form.sector} onChange={(e) => setField("sector", e.target.value)} />
              <datalist id="sectoresList">{SECTORES.map((s) => <option key={s} value={s}></option>)}</datalist>
              <span className={HELP}>Escriba o elija de la lista de referencia</span>
            </div>

            <div className={`${FIELD} ${col4}`}>
              <label className={PRMAU_LABEL} htmlFor="subCuenca">Sub Cuenca <span className="text-alert">*</span></label>
              <select className={PRMAU_INPUT} id="subCuenca" name="subCuenca" required value={form.subCuenca} onChange={handleSubCuencaChange}>
                <option value="">-- Seleccione sub cuenca --</option>
                {SUBCUENCAS.map((sc) => <option key={sc} value={sc}>{sc}</option>)}
              </select>
              <span className={HELP}>Vinculada a las microcuencas disponibles</span>
            </div>

            <div className={`${FIELD} ${col4}`}>
              <label className={PRMAU_LABEL} htmlFor="microCuenca">Micro Cuenca <span className="text-alert">*</span></label>
              <select className={PRMAU_INPUT} id="microCuenca" name="microCuenca" required value={form.microCuenca} onChange={(e) => setField("microCuenca", e.target.value)}>
                <option value="">-- Seleccione micro cuenca --</option>
                {microcuencas.map((mc) => <option key={mc} value={mc}>{mc}</option>)}
              </select>
              <span className={HELP}>Filtrada dinámicamente por sub cuenca</span>
            </div>
          </div>
        </section>

        <section className={SECTION_CARD} aria-labelledby="sec-2-title">
          <div className={SECTION_HEAD}>
            <h2 id="sec-2-title" className={SECTION_TITLE}>2. Unidad Hidrográfica y Gestión</h2>
            <span className={SECTION_HINT}>Identificación del cuerpo de agua, régimen de intervención y ente ejecutor</span>
          </div>

          <div className={GRID}>
            <div className={`${FIELD} ${col4}`}>
              <label className={PRMAU_LABEL} htmlFor="codigoCuerpo">Código del Cuerpo de Agua <span className="text-alert">*</span></label>
              <div className="flex gap-2">
                <input className={`${PRMAU_INPUT} min-w-0 flex-1`} type="text" id="codigoCuerpo" name="codigoCuerpo" list="codigosDemoList" placeholder="Ej. LIB-TOR-014" required value={form.codigoCuerpo} onChange={handleCodigoChange} />
                <button type="button" id="btnDemoCode" className={BTN_MINI} title="Cargar código de ejemplo" onClick={handleDemoCode}>Ejemplo</button>
              </div>
              <datalist id="codigosDemoList">
                <option value="LIB-TOR-014" label="Torrentera Los Unidos (Macarao)"></option>
                <option value="LIB-QBR-028" label="Quebrada Los Frailes (Antímano)"></option>
                <option value="LIB-TOR-052" label="Torrentera El Progreso (Sucre)"></option>
                <option value="LIB-QBR-071" label="Quebrada Los Gochos (Macarao)"></option>
                <option value="LIB-TOR-089" label="Torrentera El Futuro (Sucre)"></option>
              </datalist>
              <span className={HELP}>Al seleccionar o escribir un código conocido se autocompletan los datos</span>
            </div>

            <div className={`${FIELD} ${col4}`}>
              <label className={PRMAU_LABEL} htmlFor="tipoCuerpo">Tipo de Cuerpo de Agua <span className="text-alert">*</span></label>
              <select className={PRMAU_INPUT} id="tipoCuerpo" name="tipoCuerpo" required value={form.tipoCuerpo} onChange={(e) => setField("tipoCuerpo", e.target.value)}>
                <option value="">-- Seleccione tipo --</option>
                {TIPOS_CUERPO.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <span className={HELP}>Clasificación hidrográfica</span>
            </div>

            <div className={`${FIELD} ${col4}`}>
              <label className={PRMAU_LABEL} htmlFor="nombreCuerpo">Nombre del Cuerpo de Agua <span className="text-alert">*</span></label>
              <input className={PRMAU_INPUT} type="text" id="nombreCuerpo" name="nombreCuerpo" list="cuerposList" placeholder="Ej. Los Unidos, Los Frailes..." required value={form.nombreCuerpo} onChange={(e) => setField("nombreCuerpo", e.target.value)} />
              <datalist id="cuerposList">{CUERPOS_LIST.map((c) => <option key={c} value={c}></option>)}</datalist>
              <span className={HELP}>Nombre oficial o de referencia local</span>
            </div>

            <div className={`${FIELD} ${col6}`}>
              <label className={PRMAU_LABEL} htmlFor="regimenLimpieza">Régimen de Limpieza <span className="text-alert">*</span></label>
              <select className={PRMAU_INPUT} id="regimenLimpieza" name="regimenLimpieza" required value={form.regimenLimpieza} onChange={(e) => setField("regimenLimpieza", e.target.value)}>
                <option value="">-- Seleccione régimen --</option>
                {REGIMENES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <span className={HELP}>Periodicidad programada del mantenimiento</span>
            </div>

            <div className={`${FIELD} ${col6}`}>
              <span className={PRMAU_LABEL}>Ente Responsable de la Limpieza <span className="text-alert">*</span></span>
              <div className="flex flex-wrap gap-4 rounded-md border border-line bg-slate-50 px-3 py-2.5" role="radiogroup" aria-label="Ente responsable de la limpieza">
                {ENTES.map((ente) => {
                  const id = "ente" + ente.charAt(0) + ente.slice(1).toLowerCase();
                  return (
                    <div className="flex items-center gap-2 text-xs text-checkboxItem" key={ente}>
                      <input type="radio" id={id} name="enteResponsable" value={ente} required={ente === "CSML"} checked={form.enteResponsable === ente} onChange={(e) => setField("enteResponsable", e.target.value)} className="cursor-pointer" />
                      <label htmlFor={id} className="cursor-pointer font-semibold">{ente}</label>
                    </div>
                  );
                })}
              </div>
              <span className={HELP}>Seleccione la institución que ejecutó la labor</span>
            </div>
          </div>
        </section>

        <section className={SECTION_CARD} aria-labelledby="sec-3-title">
          <div className={SECTION_HEAD}>
            <h2 id="sec-3-title" className={SECTION_TITLE}>3. Trabajo Realizado</h2>
            <span className={SECTION_HINT}>Registre las cantidades ejecutadas en la jornada (use 0 si no aplicó la actividad)</span>
          </div>

          <div className={GRID}>
            <div className={`${FIELD} ${col4}`}>
              <label className={PRMAU_LABEL} htmlFor="acarreo">Acarreo (m³) <span className="text-alert">*</span></label>
              <input className={PRMAU_INPUT} type="number" id="acarreo" name="acarreo" step="0.01" min="0" placeholder="0.00" required value={form.acarreo} onChange={(e) => setField("acarreo", e.target.value)} />
              <span className={HELP}>Volumen evacuado / transportado</span>
            </div>

            <div className={`${FIELD} ${col4}`}>
              <label className={PRMAU_LABEL} htmlFor="acopio">Acopio (m³) <span className="text-alert">*</span></label>
              <div className="flex gap-2">
                <input className={`${PRMAU_INPUT} min-w-0 flex-1`} type="number" id="acopio" name="acopio" step="0.01" min="0" placeholder="0.00" required value={form.acopio} onChange={(e) => setField("acopio", e.target.value)} />
                <button type="button" id="btnIgualarAcopio" className={BTN_MINI} title="Copiar valor de Acarreo a Acopio" onClick={handleIgualarAcopio}>Igualar a Acarreo</button>
              </div>
              <span className={HELP}>Volumen acopiado en sitio o punto de transferencia</span>
            </div>

            <div className={`${FIELD} ${col4}`}>
              <label className={PRMAU_LABEL} htmlFor="desmalezamiento">Desmalezamiento (m²) <span className="text-alert">*</span></label>
              <input className={PRMAU_INPUT} type="number" id="desmalezamiento" name="desmalezamiento" step="0.01" min="0" placeholder="0.00" required value={form.desmalezamiento} onChange={(e) => setField("desmalezamiento", e.target.value)} />
              <span className={HELP}>Superficie de vegetación despejada</span>
            </div>

            <div className={`${FIELD} ${col6}`}>
              <label className={PRMAU_LABEL} htmlFor="rastrillado">Rastrillado (m²) <span className="text-alert">*</span></label>
              <input className={PRMAU_INPUT} type="number" id="rastrillado" name="rastrillado" step="0.01" min="0" placeholder="0.00" required value={form.rastrillado} onChange={(e) => setField("rastrillado", e.target.value)} />
              <span className={HELP}>Área de recolección de residuos livianos y sedimentos finos</span>
            </div>

            <div className={`${FIELD} ${col6}`}>
              <label className={PRMAU_LABEL} htmlFor="distanciaAtendida">Distancia Atendida (m) <span className="text-alert">*</span></label>
              <input className={PRMAU_INPUT} type="number" id="distanciaAtendida" name="distanciaAtendida" step="0.01" min="0" placeholder="0.00" required value={form.distanciaAtendida} onChange={(e) => setField("distanciaAtendida", e.target.value)} />
              <span className={HELP}>Longitud lineal intervenida del cauce</span>
            </div>
          </div>
        </section>

        <section className={SECTION_CARD} aria-labelledby="sec-4-title">
          <div className={SECTION_HEAD}>
            <h2 id="sec-4-title" className={SECTION_TITLE}>4. Población Beneficiada</h2>
            <span className={SECTION_HINT}>Valores estimados o verificados en el área de influencia del tramo atendido</span>
          </div>

          <div className={GRID}>
            <div className={`${FIELD} ${col4}`}>
              <label className={PRMAU_LABEL} htmlFor="viviendas">Viviendas <span className="text-alert">*</span></label>
              <input className={PRMAU_INPUT} type="number" id="viviendas" name="viviendas" step="1" min="0" placeholder="0" required value={form.viviendas} onChange={handleViviendasChange} />
              <span className={HELP}>Número entero de viviendas</span>
            </div>

            <div className={`${FIELD} ${col4}`}>
              <label className={PRMAU_LABEL} htmlFor="familias">Familias <span className="text-alert">*</span></label>
              <input className={PRMAU_INPUT} type="number" id="familias" name="familias" step="1" min="0" placeholder="0" required value={form.familias} onChange={handleFamiliasChange} />
              <span className={HELP}>Número entero de familias</span>
            </div>

            <div className={`${FIELD} ${col4}`}>
              <label className={PRMAU_LABEL} htmlFor="personas">Personas <span className="text-alert">*</span></label>
              <input className={PRMAU_INPUT} type="number" id="personas" name="personas" step="1" min="0" placeholder="0" required value={form.personas} onChange={handlePersonasChange} />
              <span className={HELP}>Habitantes beneficiados (no se sobrescribe si usted lo edita)</span>
            </div>

            <div className="col-span-12">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-lightblue px-4 py-3">
                <div className="text-xs text-ink">
                  <strong className="text-primary">Cálculo referencial orientativo (4 hab./familia o vivienda):</strong>{" "}
                  <span id="refCalcText">{referencia.text}</span>
                </div>
                <button type="button" id="btnAplicarRefPersonas" className={BTN_MINI} onClick={handleAplicarRefPersonas}>Aplicar referencia a Personas</button>
              </div>
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <label className="flex cursor-pointer items-start gap-2 text-xs text-ink" htmlFor="mantenerRepetitivos">
            <input type="checkbox" id="mantenerRepetitivos" name="mantenerRepetitivos" checked={mantenerRepetitivos} onChange={(e) => setMantenerRepetitivos(e.target.checked)} className="mt-0.5 cursor-pointer" />
            <span>Mantener datos repetitivos (Fecha, Parroquia, Ente) para facilitar cargas múltiples del mismo día</span>
          </label>

          <div className="flex flex-wrap gap-2">
            <button type="button" id="btnLimpiar" className={BTN_SECONDARY} onClick={handleLimpiar}>Limpiar</button>
            <button type="submit" id="btnGuardar" className={BTN_PRIMARY}>Guardar Registro Diario</button>
          </div>
        </div>
      </form>

      {feedback.visible && (
        <div id="feedbackBox" className={`rounded-xl border px-4 py-3 text-sm ${feedback.type === "error" ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-900"}`} role="status" aria-live="polite">
          <div className="mb-1 font-bold">{feedback.title}</div>
          <div dangerouslySetInnerHTML={{ __html: feedback.detailHtml }} />
        </div>
      )}

      <section className={SECTION_CARD} aria-labelledby="session-title">
        <div className={SECTION_HEAD}>
          <div>
            <h2 id="session-title" className={SECTION_TITLE}>Registros Cargados en la Sesión (Vista Previa)</h2>
            <p className={SECTION_HINT}>Simulación local en memoria para validar campos, cálculos y flujo de carga antes de conectar el backend</p>
          </div>
          <span id="sessionCountBadge" className="inline-flex items-center rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-white">
            {registrosSesion.length} {registrosSesion.length === 1 ? "registro" : "registros"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead>
              <tr>
                <th className={TH}>#</th>
                <th className={TH}>Fecha</th>
                <th className={TH}>Mes</th>
                <th className={TH}>Parroquia</th>
                <th className={TH}>Eje</th>
                <th className={TH}>Sector</th>
                <th className={TH}>Código</th>
                <th className={TH}>Tipo / Nombre</th>
                <th className={TH}>Sub / Micro Cuenca</th>
                <th className={TH}>Régimen</th>
                <th className={TH}>Ente</th>
                <th className={TH}>Acarreo (m³)</th>
                <th className={TH}>Acopio (m³)</th>
                <th className={TH}>Desmal. (m²)</th>
                <th className={TH}>Rastr. (m²)</th>
                <th className={TH}>Dist. (m)</th>
                <th className={TH}>Viv. / Fam. / Pers.</th>
                <th className={TH}>Acción</th>
              </tr>
            </thead>
            <tbody id="sessionTableBody">
              {registrosSesion.length === 0 ? (
                <tr>
                  <td colSpan="18" className="px-4 py-8 text-center text-sm text-muted">
                    Aún no se han guardado registros en esta sesión. Complete el formulario y pulse "Guardar Registro Diario".
                  </td>
                </tr>
              ) : (
                registrosSesion.map((r, idx) => (
                  <tr key={`${r.codigoCuerpo}-${r.fecha}-${idx}`} className="hover:bg-slate-50">
                    <td className={TD}><strong>{idx + 1}</strong></td>
                    <td className={TD}>{r.fecha}</td>
                    <td className={TD}>{r.mesAtencion}</td>
                    <td className={TD}>{r.parroquia}</td>
                    <td className={TD}>{r.eje}</td>
                    <td className={TD}>{r.sector}</td>
                    <td className={TD}><strong>{r.codigoCuerpo}</strong></td>
                    <td className={TD}>{r.tipoCuerpo} · {r.nombreCuerpo}</td>
                    <td className={TD}>{r.subCuenca} / {r.microCuenca}</td>
                    <td className={TD}>{r.regimenLimpieza}</td>
                    <td className={TD}><span className="inline-flex rounded bg-lightblue px-2 py-0.5 text-[10px] font-bold text-primary">{r.enteResponsable}</span></td>
                    <td className={TD}>{Number(r.acarreo).toFixed(2)}</td>
                    <td className={TD}>{Number(r.acopio).toFixed(2)}</td>
                    <td className={TD}>{Number(r.desmalezamiento).toFixed(2)}</td>
                    <td className={TD}>{Number(r.rastrillado).toFixed(2)}</td>
                    <td className={TD}>{Number(r.distanciaAtendida).toFixed(2)}</td>
                    <td className={TD}>{r.viviendas} / {r.familias} / {r.personas}</td>
                    <td className={TD}>
                      <button type="button" className="rounded border border-red-200 bg-red-50 px-2 py-1 text-[10px] font-semibold text-red-700 hover:bg-red-100" data-idx={idx} onClick={() => handleQuitar(idx)}>Quitar</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
