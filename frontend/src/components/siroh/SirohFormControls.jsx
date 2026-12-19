/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   siroh/SirohFormControls.jsx
   Controles de formulario propios de SirohForm con el estilo repetido en
   todos sus inputs, selects y textareas.
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

const CONTROL_CLASS =
  "rounded border border-line bg-white px-2.5 py-2 text-[12.5px] outline-none";
const TEXTAREA_CLASS =
  "rounded border border-line bg-white px-2.5 py-2 text-[12.5px] outline-none min-h-50 resize-y";

export const SirohInput = (props) => (
  <input className={CONTROL_CLASS} {...props} />
);

export const SirohSelect = ({ children, ...props }) => (
  <select className={CONTROL_CLASS} {...props}>
    {children}
  </select>
);

export const SirohTextarea = (props) => (
  <textarea className={TEXTAREA_CLASS} {...props} />
);
