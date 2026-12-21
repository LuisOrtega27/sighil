/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   prmau/PrmauChoiceGrid.jsx
   Grid de opciones (checkbox o radio) generado desde una lista de labels.
   Conserva el mismo marcado de CheckboxItem / RadioItem dentro de
   FormCheckboxGrid; `children` agrega campos extra al final del grid.
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

import {
  CheckboxItem,
  FormCheckboxGrid,
  RadioItem,
} from "../../../shared/components/formPrimitives";

export const PrmauChoiceGrid = ({
  inputName,
  registration,
  options,
  type = "checkbox",
  children,
}) => {
  const Item = type === "radio" ? RadioItem : CheckboxItem;

  return (
    <FormCheckboxGrid>
      {options.map((label) => (
        <Item
          key={label}
          {...registration}
          inputName={inputName}
          label={label}
        />
      ))}
      {children}
    </FormCheckboxGrid>
  );
};
