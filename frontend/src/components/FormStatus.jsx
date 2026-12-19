/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   FormStatus.jsx
   Mensaje de estado de envio/guardado de formularios (SIROH y PRMAU).
   variant "box": recuadro con color de fondo (resultado de submit).
   variant "text": linea de texto con color (mensaje de guardado).
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

const BOX_SUCCESS = "mt-4 rounded-md bg-green-100 px-4 py-3 text-sm font-semibold text-green-800";
const BOX_ERROR = "mt-4 rounded-md bg-red-100 px-4 py-3 text-sm font-semibold text-red-800";
const TEXT_SUCCESS = "text-green-700";
const TEXT_ERROR = "text-red-600";

export const FormStatus = ({
  message,
  type = "success",
  variant = "box",
  className = "",
}) => {
  if (!message) return null;

  if (variant === "text") {
    const colorCls = type === "error" ? TEXT_ERROR : TEXT_SUCCESS;
    return <p className={`${className} ${colorCls}`}>{message}</p>;
  }

  return (
    <div className={type === "success" ? BOX_SUCCESS : BOX_ERROR}>{message}</div>
  );
};
