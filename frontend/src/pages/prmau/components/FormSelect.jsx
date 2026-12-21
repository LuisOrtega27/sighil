import { PRMAU_INPUT, PRMAU_LABEL } from "../../../shared/components/formStyles";

export const FormSelect = ({
  inputName,
  label,
  optionList = [],
  value = "",
  onChange,
  disabled = false,
  required = false,
  ...rest
}) => {
  const items = Array.isArray(optionList) ? optionList : [];

  return (
    <div className="flex flex-col">
      <label className={PRMAU_LABEL} htmlFor={inputName}>
        {label}
      </label>

      <select
        className={PRMAU_INPUT}
        name={inputName}
        id={inputName}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        {...rest}
      >
        <option value="">--{label}--</option>

        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.nombre}
          </option>
        ))}
      </select>
    </div>
  );
};
