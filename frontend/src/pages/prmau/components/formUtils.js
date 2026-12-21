/* Utilidades compartidas por los formularios PRMAU. */

/* FormData -> objeto; los campos repetidos (checkboxes con el mismo name)
   se agrupan en arrays. */
export const formToPayload = (form) => {
    const fd = new FormData(form)
    const out = {}
    for (const [key, value] of fd.entries()) {
        if (!key) continue
        if (out[key] === undefined) out[key] = value
        else if (Array.isArray(out[key])) out[key].push(value)
        else out[key] = [out[key], value]
    }
    return out
}

/* Busca el codigo de catalogo por id (usado al armar el codigo catastral). */
export const codigoDeCatalogo = (lista, id) =>
    lista.find((item) => String(item.id) === String(id))?.codigo

/* Permite solo digitos y limita la longitud antes de delegar en react-hook-form. */
export const crearManejadorNumerico = (registerProps, maxLength) => (event) => {
    event.target.value = event.target.value.replace(/\D/g, "").slice(0, maxLength)
    registerProps.onChange(event)
}
