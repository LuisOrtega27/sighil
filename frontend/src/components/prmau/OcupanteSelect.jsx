/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   prmau/OcupanteSelect.jsx
   Select de la tabla de ocupantes de FormSocio a partir de una lista de
   pares [value, label].
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

export const OcupanteSelect = ({ registration, options }) => (
  <select {...registration}>
    {options.map(([value, label]) => (
      <option key={label} value={value}>
        {label}
      </option>
    ))}
  </select>
);
