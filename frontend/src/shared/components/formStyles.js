/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   formStyles.js
   Constantes Tailwind compartidas para formularios PRMAU y primitivas.
   Cada constante es autocontenida: nunca se combinan utilidades del mismo
   atributo (color/padding/borde) desde dos constantes distintas.
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

/* ---------- TITULOS ---------- */
export const PRMAU_SECTION_TITLE =
  "mb-5 border-b-2 border-secondary pb-1.5 text-base font-bold uppercase tracking-wide text-primary";
export const PRMAU_SECTION_SUBTITLE =
  "mt-4 mb-2.5 border-l-4 border-secondary bg-lightblue px-3 py-1.5 text-xs font-bold uppercase text-primary";
export const PRMAU_SECTION_MINI_SUBTITLE =
  "mt-3.5 mb-2.5 ml-4 border-l-4 border-orange-2 bg-lightorange px-3 py-1.5 text-[10.5px] font-bold uppercase text-orange";

/* ---------- FILAS Y CAMPOS ---------- */
export const PRMAU_FORM_ROW =
  "mb-3 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3 [fieldset>fieldset]:mb-0 [fieldset>fieldset]:gap-0 [fieldset>fieldset]:pl-8";
export const PRMAU_FORM_GROUP = "flex flex-col";
export const PRMAU_LABEL =
  "mb-1 text-xs font-semibold uppercase text-vul-label";
export const PRMAU_INPUT =
  "rounded-md border border-line bg-surface px-3 py-2 text-xs text-ink outline-none transition-colors focus:border-secondary focus:ring-1 focus:ring-secondary disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-60";
export const PRMAU_TEXTAREA = `${PRMAU_INPUT} h-52 resize-none`;

/* ---------- CHECKBOXES / RADIOS ---------- */
export const PRMAU_CB_ITEM =
  "flex items-center gap-2 text-xs uppercase text-checkboxItem";
export const PRMAU_CB_GRID =
  "grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3 p-1";
