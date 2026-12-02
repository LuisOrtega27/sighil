import { useState } from "react"
import { useFieldArray, useForm } from "react-hook-form"

import {
  CheckboxItem,
  FormCheckboxGrid,
  FormGroup,
  FormSectionMiniSubTitle,
  FormSectionSubTitle,
  FormSectionTitle,
  PrmauFormRow,
} from "../formPrimitives"
import { FormActions } from "./FormActions"
import { FormBody } from "./FormBody"
import { FormContainer } from "./FormContainer"
import { FormSection } from "./FormSection"
import { FormTabs } from "./FormTabs"
import { FormHeader } from "./FormHeader"
import { SubmitStatus } from "./SubmitStatus"
import { useFormSubmit } from "./useFormSubmit"

import { FaXmark } from "react-icons/fa6" 
import { submitSocioeconomico } from "../../api/prmau"

const tabList = [
    { 
        name: "1. Ubicación y Empadronador", 
        path: "#DGUI"
    },
    { 
        name: "2. Ocupantes (Censo)", 
        path: "#DOI"
    },
    { 
        name: "3. Fuerza de Trabajo", 
        path: "#FTJH"
    },
    { 
        name: "4. Situación de Riesgo", 
        path: "#SDR"
    },
]

const MAX_INTEGRANTES = 20

const createOcupante = () => ({
  apellidos_nombres: "",
  ci: "",
  parentesco: "",
  sexo: "M",
  anio_nac: "",
  nacionalidad: "Venezolano",
  estado_civil: "Soltero(a)",
  nivel_estudio: "Ninguno",
  trabaja: "si",
})

const OCUPANTE_FIELDS = [
  "apellidos_nombres",
  "ci",
  "parentesco",
  "sexo",
  "anio_nac",
  "nacionalidad",
  "estado_civil",
  "nivel_estudio",
  "trabaja",
]

/* Solo las filas con datos de identidad se envian al backend; sexo,
   nacionalidad, estado civil, nivel de estudio y trabaja traen valores por
   defecto y no deben contar como fila llena. */
const OCUPANTE_DATA_FIELDS = ["apellidos_nombres", "ci", "parentesco", "anio_nac"]

const hasValue = (value) => value !== undefined && value !== null && String(value).trim() !== ""

const hasOcupanteData = (row) => OCUPANTE_DATA_FIELDS.some((field) => hasValue(row?.[field]))

const normalizeOcupante = (row) =>
  Object.fromEntries(
    OCUPANTE_FIELDS.map((field) => [field, String(row?.[field] ?? "").trim()])
  )

export const FormSocio = () => {

    /*  como funciona el codigo catastral?

        1. El codigo catastral debe ser de 36 caracteres en total (contando los guiones)
            01-001-012-U01-001-003-000-000-00-00
            
        2. el codigo esta estructurado como se ve en la siguiente tabla
            Estado (fijo) | Municipio | Parroquia | Ambiente (fijo) | Sector | Manzana | Parcela (usuario) | Sub-parcela (usuario) | Nivel (usuario) | Unidad (usuario)
            00            | 000       | 000       | U01             | 000    | 000     | 000               | 000                   | 00              | 00

        3. Se debe respetar el formato del codigo catastral. (maximo de caracterees y guiones)

        4. el campo debe permanecer readonly hasta que el usuario ingrese Municipio, Parroquia, Sector, Manzana y Parcela, el resto los debe ingresar el usuario (respetando el formato con los giones y cantidad de caracteres)

    */ 
    // eslint-disable-next-line no-unused-vars -- WIP: se conectará al código catastral de FormSocio.
    const [codCatastro, setCodCatastro] = useState(["01", "001", "012", "U01", "001", "003", "000", "000", "00", "00"]) 

  const {
    register,
    control,
    handleSubmit: handleFormSubmit,
    reset,
  } = useForm({
    defaultValues: {
      n_control: "94000",
      n_hogar: "",
      total_hogares: "",
      ocupantes: [createOcupante()],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: "ocupantes",
  })

  const { submitStatus, submitting, submitValues } = useFormSubmit({
    submit: submitSocioeconomico,
    buildPayload: (payload) => {
      const ocupantes = (Array.isArray(payload.ocupantes) ? payload.ocupantes : [])
        .filter(hasOcupanteData)
        .map(normalizeOcupante)

      return {
        ...payload,
        ocupantes,
        n_ocupantes: ocupantes.length,
      }
    },
    successMessage: (res) => `Formulario socioeconómico enviado correctamente${res?.id ? ` (ID: ${res.id})` : ""}.`,
    errorMessage: "No se pudo enviar el formulario socioeconómico.",
  })

  const onSubmit = handleFormSubmit(submitValues)

  const handleReset = () => {
    reset()
  }

  const agregarIntegrante = () => {
    if (fields.length >= MAX_INTEGRANTES) return
    append(createOcupante())
  }

  const eliminarIntegrante = (index) => {
    if (fields.length <= 1) return
    remove(index)
  }

  const ajustarCantidad = (cantidad) => {
    const n = Math.min(MAX_INTEGRANTES, Math.max(1, Number(cantidad) || 1))
    if (n === fields.length) return
    if (n < fields.length) {
      remove(Array.from({ length: fields.length - n }, (_, i) => fields.length - 1 - i))
    } else {
      append(Array.from({ length: n - fields.length }, createOcupante))
    }
  }

  return (
    <FormContainer>
        <form onSubmit={onSubmit} onReset={handleReset}>

            <FormHeader title="REGISTRO DE VULNERABILIDAD FÍSICA (IMGRAD)"/>

            <FormTabs tabList={tabList}/>

            <FormBody>

                {/* 1. */}
                <FormSection sectionName={"form-section-DGUI"} id={"DGUI"}>
                    <FormSectionTitle text={"I. Datos Generales y Ubicación del Inmueble"}/>

                    <FormSectionSubTitle text={"Datos Generales"} />
                    <PrmauFormRow>

                        <FormGroup {...register("n_control")} inputName={"n_control"} label={"Nº CONTROL:"}/>
                        <FormGroup {...register("n_hogar")} inputName={"n_hogar"} label={"Nº de Hogar:"}/>
                        <FormGroup {...register("total_hogares")} inputName={"total_hogares"} label={"Total"}/>

                    </PrmauFormRow>

                    <FormSectionSubTitle text={"Codigo Catastral"} />
                    <PrmauFormRow>
                        <FormGroup {...register("estado")} inputName={"estado"} label={"Estado (Edo.)"}/>
                        <FormGroup {...register("municipio")} inputName={"municipio"} label={"Municipio (Mun.)"}/>
                        <FormGroup {...register("parroquia")} inputName={"parroquia"} label={"Parroquia (Prr.)"}/>
                        <FormGroup {...register("sector")} inputName={"sector"} label={"Sector / Ámbitos (Amb. / Sect.)"}/>
                        <FormGroup {...register("manzana")} inputName={"manzana"} label={"Manzana / Comunidad (Manz.)"}/>
                    </PrmauFormRow>

                    <PrmauFormRow>
                        <FormGroup {...register("cod_catastral")} inputName={"cod_catastral"} label={"Código Catastral"}/>
                    </PrmauFormRow>

                    <FormSectionSubTitle text={"Datos del Empadronador"} />
                    <PrmauFormRow>
                        <FormGroup {...register("empadronador_nombre")} inputName={"empadronador_nombre"} label={"Nombre y Apellido del Empadronador"}/>
                        <FormGroup {...register("empadronador_ci")} inputName={"empadronador_ci"} label={"Cédula de Identidad (C.I.)"}/>
                    </PrmauFormRow>

                </FormSection>
                
                {/* 2. */}
                <FormSection sectionName={"form-section-DOI"} id={"DOI"} >

                    <FormSectionTitle text={"II. Datos de los Ocupantes del Inmueble"} />
                    
                    <table id="tablaOcupantes" className="table-fixed  w-full text-center text-xs border-2 border-blue-400">
                        
                        <thead>
                            <tr className="bg-siroh-border-muted text-vul-primary font-bold" >
                                <td className="border-x border-white">Nº</td>
                                <td className="border-x border-white">Apellidos y Nombres</td>
                                <td className="border-x border-white">Nº C.I.</td>
                                <td className="border-x border-white">Parentesco</td>
                                <td className="border-x border-white">Sexo</td>
                                <td className="border-x border-white">Año Nac.</td>
                                <td className="border-x border-white">Nacionalidad</td>
                                <td className="border-x border-white">Estado Civil</td>
                                <td className="border-x border-white">Nivel Estudio</td>
                                <td className="border-x border-white">¿Trabaja?</td>
                                <td className="border-x border-white">Acción</td>
                            </tr>
                        </thead>

                        <tbody className=" [&>input]:h-10 [&>input]:bg-black">
                            {fields.map((field, index) => {
                            const base = `ocupantes.${index}`
                            return (
                            <tr key={field.id} className="bg-white border-y border-blue-400 hover:bg-blue-100 h-10">
                                <td>{index + 1}</td>
                                <td> <input {...register(`${base}.apellidos_nombres`)} type="text" className="w-full" placeholder="Jefe(a) de hogar"/> </td>
                                <td> <input {...register(`${base}.ci`)} type="number" className="w-full" placeholder="C.I."/> </td>
                                <td> 
                                    <select {...register(`${base}.parentesco`)}>
                                        <option value="">-- Seleccionar --</option>
                                        <option value={"Jefe(a) del hogar"}>Jefe(a) del hogar</option>
                                        <option value={"Cónyuge"}>Cónyuge</option>
                                        <option value={"Hijo(a)"}>Hijo(a)</option>
                                        <option value={"Nieto(a)"}>Nieto(a)</option>
                                        <option value={"Madre/Padre"}>Madre/Padre</option>
                                        <option value={"Suegro(a)"}>Suegro(a)</option>
                                        <option value={"Hermano(a)"}>Hermano(a)</option>
                                        <option value={"Sobrino(a)"}>Sobrino(a)</option>
                                        <option value={"Primo(a)"}>Primo(a)</option>
                                        <option value={"Yerno/Nuera"}>Yerno/Nuera</option>
                                        <option value={"Otro"}>Otro</option>
                                    </select> 
                                </td>
                                <td> 
                                    <select {...register(`${base}.sexo`)}>
                                        <option value="M">M</option>
                                        <option value="F">F</option>
                                    </select> 
                                </td>
                                <td> <input {...register(`${base}.anio_nac`)} type="date"/> </td>
                                <td> 
                                    <select {...register(`${base}.nacionalidad`)}>
                                        <option value="Venezolano">Venezolano</option>
                                        <option value="Extranjero">Extranjero</option>
                                    </select>
                                </td>
                                <td>
                                    <select {...register(`${base}.estado_civil`)}>
                                        <option value="Soltero(a)">Soltero(a)</option>
                                        <option value="Casado(a)">Casado(a)</option>
                                        <option value="Concubino(a)">Concubino(a)</option>
                                        <option value="Otro">Otro</option>
                                    </select>
                                </td>
                                <td>
                                    <select {...register(`${base}.nivel_estudio`)}>
                                        <option value="Ninguno">Ninguno</option>
                                        <option value="Básico">Básico</option>
                                        <option value="Diversificado">Diversificado</option>
                                        <option value="Universitario">Universitario</option>
                                    </select>
                                </td>
                                <td>
                                    <select {...register(`${base}.trabaja`)}>
                                        <option value="si">si</option>
                                        <option value="no">no</option>
                                    </select>
                                </td>
                                <td>
                                    <button
                                        type="button"
                                        className="bg-siroh-alert-red cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 p-1"
                                        onClick={() => eliminarIntegrante(index)}
                                        disabled={fields.length <= 1}
                                        aria-label="Eliminar integrante"
                                    > <FaXmark className="mx-auto text-white font-bold"/> </button>
                                </td>
                            </tr>
                            )
                            })}
                        </tbody>
        
                    </table>

                    <div className="flex items-center gap-3 mt-8">
                        <button
                            type="button"
                            className="bg-siroh-success-green text-white font-bold p-2 rounded-md cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                            onClick={agregarIntegrante}
                            disabled={fields.length >= MAX_INTEGRANTES}
                        >+ Agregar Integrante</button>
                        <label className="text-xs font-medium text-vul-label uppercase flex items-center gap-2">
                            Nº de integrantes
                            <select
                                className="py-2 px-3 border-2 rounded-xs border-siroh-border-muted text-xs bg-white font-normal normal-case text-ink"
                                value={fields.length}
                                onChange={(e) => ajustarCantidad(e.target.value)}
                            >
                                {Array.from({ length: MAX_INTEGRANTES }, (_, i) => i + 1).map((n) => (
                                    <option key={n} value={n}>{n}</option>
                                ))}
                            </select>

                            <span className="text-xs font-medium text-vul-label uppercase flex items-center gap-2">/ 20</span>
                        </label>
                    </div>

                </FormSection>

                {/* 3. */}
                <FormSection sectionName={"form-section-FTJH"} id={"FTJH"}>
                    <FormSectionTitle text={"III. Fuerza de Trabajo Jefe(a) del Hogar"} />

                    <FormSectionSubTitle text={"1. ¿En cuál de estas situaciones se encuentra actualmente?"} />
                    <PrmauFormRow>
                        <CheckboxItem {...register("ft_situacion_actual")} inputType="radio" inputName={"ft_situacion_actual"} label={"a- Trabajando"}/>
                        <CheckboxItem {...register("ft_situacion_actual")} inputType="radio" inputName={"ft_situacion_actual"} label={"b- Sin trabajar"}/>
                        <CheckboxItem {...register("ft_situacion_actual")} inputType="radio" inputName={"ft_situacion_actual"} label={"c- Buscando trabajo por primera vez"}/>
                        <CheckboxItem {...register("ft_situacion_actual")} inputType="radio" inputName={"ft_situacion_actual"} label={"d- En quehaceres del hogar"}/>
                        <CheckboxItem {...register("ft_situacion_actual")} inputType="radio" inputName={"ft_situacion_actual"} label={"e- Estudiando"}/>
                        <CheckboxItem {...register("ft_situacion_actual")} inputType="radio" inputName={"ft_situacion_actual"} label={"f- Como pensionado o jubilado"}/>
                        <CheckboxItem {...register("ft_situacion_actual")} inputType="radio" inputName={"ft_situacion_actual"} label={"g- Otra situación (especifique):"}/>
                    </PrmauFormRow>

                    <FormSectionSubTitle text={"2. ¿Cuánto tiempo tiene sin trabajar?"} />
                    <PrmauFormRow>
                        <CheckboxItem {...register("ft_tiempo_sin_trabajar")} inputType="radio" inputName={"ft_tiempo_sin_trabajar"} label={"a- Hasta 3 meses"}/>
                        <CheckboxItem {...register("ft_tiempo_sin_trabajar")} inputType="radio" inputName={"ft_tiempo_sin_trabajar"} label={"b- De 4 a 6 meses"}/>
                        <CheckboxItem {...register("ft_tiempo_sin_trabajar")} inputType="radio" inputName={"ft_tiempo_sin_trabajar"} label={"c- De 7 a 12 meses"}/>
                        <CheckboxItem {...register("ft_tiempo_sin_trabajar")} inputType="radio" inputName={"ft_tiempo_sin_trabajar"} label={"d- Más de 1 año"}/>
                    </PrmauFormRow>

                    <FormSectionSubTitle text={"3. ¿Cuál es su ocupación en la empresa, organismo o negocio donde trabaja?"} />
                    <PrmauFormRow>
                        <FormGroup {...register("ft_ocupacion")} inputName={"ft_ocupacion"} label={""} inputPlaceholder={"Ej: Chofer, aprendiz de tornero, oficinista, maestra, etc."}/>
                    </PrmauFormRow>

                    <FormSectionSubTitle text={"4. ¿A qué se dedica la empresa, organismo o negocio donde trabaja?"} />
                    <PrmauFormRow>
                        <FormGroup {...register("ft_actividad_empresa")} inputName={"ft_actividad_empresa"} label={""} inputPlaceholder={"Ej: Transporte de pasajeros, fábrica, banco, educación, etc."}/>
                    </PrmauFormRow>

                    <FormSectionSubTitle text={"5. Salario promedio que recive de la empresa, organismo o negocio donde trabaja"} />
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("ft_ingreso_tipo")} inputType="radio" inputName={"ft_ingreso_tipo"} label={"a- Ingreso en Bs:"}/>
                        <FormGroup {...register("ft_ingreso_bs")} inputName={"ft_ingreso_bs"} inputPlaceholder={"Monto Bs."} />
                    </FormCheckboxGrid>
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("ft_ingreso_tipo")} inputType="radio" inputName={"ft_ingreso_tipo"} label={"b- No tuvo ingresos"}/>
                    </FormCheckboxGrid>

                    <FormSectionSubTitle text={"6. ¿Cuántas personas en su hogar tienen trabajo remunerado?"} />
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("ft_personas_trabajo_remunerado")} inputType="radio" inputName={"ft_personas_trabajo_remunerado"} label={"a- Una persona"}/>
                        <CheckboxItem {...register("ft_personas_trabajo_remunerado")} inputType="radio" inputName={"ft_personas_trabajo_remunerado"} label={"b- Dos personas"}/>
                        <CheckboxItem {...register("ft_personas_trabajo_remunerado")} inputType="radio" inputName={"ft_personas_trabajo_remunerado"} label={"c- Tres personas o más"}/>
                        <CheckboxItem {...register("ft_personas_trabajo_remunerado")} inputType="radio" inputName={"ft_personas_trabajo_remunerado"} label={"d- Ninguno"}/>
                    </FormCheckboxGrid>

                    <FormSectionSubTitle text={"7. ¿Cuál fue el monto total del ingreso del hogar el mes pasado?"}/>
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("ft_ingreso_hogar")} inputType="radio" inputName={"ft_ingreso_hogar"} label={"a- Menos de un salario mínimo"}/>
                        <CheckboxItem {...register("ft_ingreso_hogar")} inputType="radio" inputName={"ft_ingreso_hogar"} label={"b- Un salario mínimo"}/>
                        <CheckboxItem {...register("ft_ingreso_hogar")} inputType="radio" inputName={"ft_ingreso_hogar"} label={"c- De uno a dos salarios mínimos"}/>
                        <CheckboxItem {...register("ft_ingreso_hogar")} inputType="radio" inputName={"ft_ingreso_hogar"} label={"d- De dos a cuatro salarios mínimos"}/>
                        <CheckboxItem {...register("ft_ingreso_hogar")} inputType="radio" inputName={"ft_ingreso_hogar"} label={"e- Más de cuatro salarios mínimos"}/>
                        <CheckboxItem {...register("ft_ingreso_hogar")} inputType="radio" inputName={"ft_ingreso_hogar"} label={"f- Ninguno"}/>
                    </FormCheckboxGrid>

                    <FormSectionSubTitle text={"8. ¿En la vivienda se realiza alguna(s) actividad(es) económica(s)?"}/>
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("ft_actividad_economica_vivienda")} inputType="radio" inputName={"ft_actividad_economica_vivienda"} label={"a- Sí"} />
                        <CheckboxItem {...register("ft_actividad_economica_vivienda")} inputType="radio" inputName={"ft_actividad_economica_vivienda"} label={"b- No"} />
                    </FormCheckboxGrid>
                </FormSection>

                {/* 4. */}

                <FormSection sectionName={"form-section-SDR"} id={"SDR"}>
                    <FormSectionTitle text={"IV. Situación de Riesgo"} />

                    <FormSectionSubTitle text={"Aspectos que pueden incidir en una situación de riesgo:"} />

                    <FormSectionMiniSubTitle text={"De la Vivienda"} />
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("riesgo_vivienda")} inputName={"riesgo_vivienda"} label={"¿Fisuras o grietas en las paredes?"} />
                        <CheckboxItem {...register("riesgo_vivienda")} inputName={"riesgo_vivienda"} label={"¿Columnas fracturadas?"} />
                        <CheckboxItem {...register("riesgo_vivienda")} inputName={"riesgo_vivienda"} label={"¿Vigas fracturadas?"} />
                        <CheckboxItem {...register("riesgo_vivienda")} inputName={"riesgo_vivienda"} label={"Presencia en los alrededores de otras viviendas, calles, escaleras, muros, etc. en situación de riesgo que puedan afectarla"} />
                        <CheckboxItem {...register("riesgo_vivienda")} inputName={"riesgo_vivienda"} label={"¿Hundimiento del piso?"} />
                        <FormGroup {...register("riesgo_vivienda_otros")} inputName={"riesgo_vivienda_otros"} label={"Otros (especificar):"} />
                    </FormCheckboxGrid>

                    <FormSectionMiniSubTitle text={"Del Terreno"} />
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("riesgo_terreno")} inputName={"riesgo_terreno"} label={"¿Existen o han existido hundimientos del terreno?"} />
                        <CheckboxItem {...register("riesgo_terreno")} inputName={"riesgo_terreno"} label={"¿Existen o han existido deslizamientos del terreno?"} />
                        <CheckboxItem {...register("riesgo_terreno")} inputName={"riesgo_terreno"} label={"¿Está al borde, sobre o al pie de un talud?"} />
                        <CheckboxItem {...register("riesgo_terreno")} inputName={"riesgo_terreno"} label={"¿Tiene botes de aguas en la cercanía (blancas y/o negras)?"} />
                        <CheckboxItem {...register("riesgo_terreno")} inputName={"riesgo_terreno"} label={"¿Existen árboles o postes en la cercanía que estén inclinados?"} />

                        <FormCheckboxGrid>
                            <label>Drenajes o quebradas en la cercanía:</label>
                            <CheckboxItem {...register("drenajes_quebradas")} inputName={"drenajes_quebradas"} label={"A menos de 10 m."} />
                            <CheckboxItem {...register("drenajes_quebradas")} inputName={"drenajes_quebradas"} label={"de 10 a 20 m."} />
                            <CheckboxItem {...register("drenajes_quebradas")} inputName={"drenajes_quebradas"} label={"de 20 a 40 m."} />
                        </FormCheckboxGrid>
                    </FormCheckboxGrid>

                    <FormSectionMiniSubTitle text={"Dictamen / Nivel de Riesgo Evaluado:"} />
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("nivel_riesgo")} inputType="radio" inputName={"nivel_riesgo"} label={"Alto"} />
                        <CheckboxItem {...register("nivel_riesgo")} inputType="radio" inputName={"nivel_riesgo"} label={"Mediano"} />
                        <CheckboxItem {...register("nivel_riesgo")} inputType="radio" inputName={"nivel_riesgo"} label={"Bajo"} />
                        <CheckboxItem {...register("sin_riesgo_visible")} inputName={"sin_riesgo_visible"} label={"LA INSPECCIÓN VISUAL NO REFLEJA NINGÚN TIPO DE RIESGO"} />
                    </FormCheckboxGrid>

                    <FormSectionTitle text={"Firma del Empadronador"} />
                    <PrmauFormRow>
                        <FormGroup {...register("firma_empadronador")} inputName={"firma_empadronador"} inputPlaceholder={"Firma o Nombre del Evaluador"} />
                    </PrmauFormRow>

                    <SubmitStatus status={submitStatus} />

                    <FormActions disabled={submitting}/> {/* Submit BTN */} 
                    
                </FormSection>

            </FormBody>


        </form>
        
    </FormContainer>
  )
}
