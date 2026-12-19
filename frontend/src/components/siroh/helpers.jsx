/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   siroh/helpers.jsx
   Componentes auxiliares propios de las secciones SIROH (opciones con
   imagen, botones de sub-pestana y fila vacia de tabla). Las primitivas de
   formulario (Field, FormRow, SectionTitle, SubTitle, CbGrid, CheckItem,
   RadioItem) viven en ../formPrimitives.
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

/* Opcion con imagen + nombre (canales / diques cerrados / abiertos) */
export const ImgCheckItem = ({ id, name, value, src, alt, label }) => (
  <div className="cb-item flex items-center gap-2 text-xs text-[#334155] cb-img">
    <input type="checkbox" id={id} name={name} value={value} className="cursor-pointer" />
    <label htmlFor={id} className="cursor-pointer">
      <img src={src} alt={alt} />
      <h3 className="text-sm font-bold">{label}</h3>
    </label>
  </div>
);

/* Opcion con imagen (radios de prueba de mortero): en el original estos
   radios NO se ocultaban (solo se ocultaban los checkbox con imagen) */
export const ImgRadioItem = ({ id, name, value, src, alt }) => (
  <div className="cb-item flex items-center gap-2 text-xs text-[#334155]">
    <input type="radio" id={id} name={name} value={value} className="cursor-pointer" />
    <label htmlFor={id} className="cursor-pointer">
      <img src={src} alt={alt} />
    </label>
  </div>
);

/* Fila de tabla "sin datos" (los originales se poblaban desde JS inexistente) */
export const EmptyRow = ({ colSpan, children }) => (
  <tr>
    <td colSpan={colSpan} className="border-b border-[#e2e8f0] px-3 py-2.5 text-left text-xs text-center text-[#64748b]">
      {children}
    </td>
  </tr>
);
