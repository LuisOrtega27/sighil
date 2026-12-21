/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   PrmauGeoFields.jsx
   Campos compartidos por los formularios PRMAU (vulnerabilidad y
   socioeconomico): ubicacion fija + parroquia y campos numericos de codigo.
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

import { FormGroup } from "./formPrimitives";
import { FormSelect } from "../../pages/prmau/components/FormSelect";
import { ESTADO_FIJO, MUNICIPIO_FIJO } from "../../pages/prmau/components/codigoCatastral";

export const PrmauGeoBase = ({
  parroquiaRegister,
  parroquias,
  parroquiaId,
  onParroquiaChange,
}) => (
  <>
    <FormGroup
      inputName="estado"
      label={"Estado"}
      value={ESTADO_FIJO.nombre}
      isReadOnly
    />
    <FormGroup
      inputName="municipio"
      label={"Municipio"}
      value={MUNICIPIO_FIJO.nombre}
      isReadOnly
    />
    <FormSelect
      {...parroquiaRegister}
      inputName="parroquia"
      label="Parroquia"
      optionList={parroquias}
      value={parroquiaId}
      onChange={onParroquiaChange}
      required
    />
  </>
);

export const PrmauNumericCodeField = ({
  inputName,
  label,
  registerProps,
  value,
  onChange,
  maxLength = 3,
  inputPlaceholder = "001",
  pattern = "[0-9]{1,3}",
}) => (
  <FormGroup
    {...registerProps}
    inputName={inputName}
    label={label}
    value={value}
    onChange={onChange}
    maxLength={maxLength}
    inputMode="numeric"
    inputPlaceholder={inputPlaceholder}
    pattern={pattern}
    isRequired
  />
);
