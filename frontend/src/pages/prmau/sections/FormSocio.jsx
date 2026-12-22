import { useEffect } from "react"
import { useFieldArray, useForm, useWatch } from "react-hook-form"
import { useSearchParams } from "react-router-dom"
import { useAuth } from "../../../context/auth"

import {
  CheckboxItem,
  FormCheckboxGrid,
  FormGroup,
  FormSectionMiniSubTitle,
  FormSectionSubTitle,
  FormSectionTitle,
  PrmauFormRow,
  RadioItem,
} from "../../../shared/components/formPrimitives"
import { FormTabs } from "../../../shared/components/FormTabs"
import { FormActions } from "../components/FormActions"
import { FormBody } from "../components/FormBody"
import { FormContainer } from "../components/FormContainer"
import { FormSection } from "../components/FormSection"
import { FormHeader } from "../components/FormHeader"
import { PrmauGeoBase, PrmauNumericCodeField } from "../../../shared/components/PrmauGeoFields"
import { PrmauChoiceGrid } from "../components/PrmauChoiceGrid"
import { FormStatus } from "../../../shared/components/FormStatus"
import { OcupanteSelect } from "../components/OcupanteSelect"
import { useFormSubmit } from "../components/useFormSubmit"
import { usePrmauTabs } from "../components/usePrmauTabs"
import { usePrmauParroquias } from "../components/usePrmauParroquias"
import {
  ESTADO_FIJO,
  MUNICIPIO_FIJO,
  buildCodigoCatastralSocio,
  LARGO_CODIGO_CATASTRAL_SOCIO,
} from "../components/codigoCatastral"
import { codigoDeCatalogo, crearManejadorNumerico } from "../components/formUtils"

import { FaXmark } from "react-icons/fa6" 
import { submitSocioeconomico } from "../../../api/prmau"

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

const AMBIENTE_FIJO = "U01"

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

const PARENTESCO_OPTIONS = [
  ["", "-- Seleccionar --"],
  ["Jefe(a) del hogar", "Jefe(a) del hogar"],
  ["Cónyuge", "Cónyuge"],
  ["Hijo(a)", "Hijo(a)"],
  ["Nieto(a)", "Nieto(a)"],
  ["Madre/Padre", "Madre/Padre"],
  ["Suegro(a)", "Suegro(a)"],
  ["Hermano(a)", "Hermano(a)"],
  ["Sobrino(a)", "Sobrino(a)"],
  ["Primo(a)", "Primo(a)"],
  ["Yerno/Nuera", "Yerno/Nuera"],
  ["Otro", "Otro"],
]
const SEXO_OPTIONS = [["M", "M"], ["F", "F"]]
const NACIONALIDAD_OPTIONS = [["Venezolano", "Venezolano"], ["Extranjero", "Extranjero"]]
const ESTADO_CIVIL_OPTIONS = [
  ["Soltero(a)", "Soltero(a)"],
  ["Casado(a)", "Casado(a)"],
  ["Concubino(a)", "Concubino(a)"],
  ["Otro", "Otro"],
]
const NIVEL_ESTUDIO_OPTIONS = [
  ["Ninguno", "Ninguno"],
  ["Básico", "Básico"],
  ["Diversificado", "Diversificado"],
  ["Universitario", "Universitario"],
]
const TRABAJA_OPTIONS = [["si", "si"], ["no", "no"]]

export const FormSocio = () => {

    /*  como funciona el codigo catastral?

        1. El codigo catastral debe ser de 36 caracteres en total (contando los guiones)
            01-001-012-U01-001-003-000-000-00-00

        2. el codigo esta estructurado como se ve en la siguiente tabla
            Estado (fijo) | Municipio (fijo) | Parroquia | Ambito (fijo) | Sector | Manzana | Parcela (usuario) | Sub-parcela (usuario) | Nivel (usuario) | Unidad (usuario)
            00            | 000              | 000       | U01           | 000    | 000     | 000               | 000                   | 00              | 00

        3. Se debe respetar el formato del codigo catastral. (maximo de caracteres y guiones)

        4. el campo `cod_catastral` es de solo lectura y se calcula solo: queda
           vacio mientras falte algun segmento y muestra el codigo completo
           (36 caracteres) cuando el usuario eligio Parroquia, ingreso Sector
           y Manzana (codigos numericos de 1 a 3 digitos) e ingreso Parcela,
           Sub-parcela, Nivel y Unidad. Estado, Municipio y Ambito son fijos.

    */ 
    const { user } = useAuth()
  const { activeTab, bodyRef, setSectionRef, goToTab } = usePrmauTabs("DGUI")
  const { parroquias, catalogError } = usePrmauParroquias()

  /* El modal "Ver registros" abre este formulario con el id de la ficha de
     vulnerabilidad: ?control_vfisica=N. Se usa como valor inicial del campo
     homonimo y se guarda en ficha_se.control_vfisica. */
  const [searchParams] = useSearchParams()
  const controlVfisicaInicial = searchParams.get("control_vfisica")?.trim().padStart(6,0) ?? ""

  const {
    register,
    control,
    handleSubmit: handleFormSubmit,
    setValue,
    reset,
  } = useForm({
    defaultValues: {
      n_control: "",
      control_vfisica: controlVfisicaInicial,
      n_hogar: "",
      total_hogares: "",
      parroquia: "",
      sector: "",
      manzana: "",
      parcela: "",
      subparcela: "",
      nivel: "",
      unidad: "",
      ocupantes: [createOcupante()],
    },
  })

  const [parroquiaId = "", sectorId = "", manzanaId = "", parcela = "", subparcela = "", nivel = "", unidad = ""] = useWatch({
    control,
    name: ["parroquia", "sector", "manzana", "parcela", "subparcela", "nivel", "unidad"],
  })

  /* Si la pagina cambia el id recibido (misma ruta, otro query), se refleja
     en el campo en lugar de conservar el valor anterior. */
  useEffect(() => {
    setValue("control_vfisica", controlVfisicaInicial)
  }, [controlVfisicaInicial, setValue])

  const parroquiaRegister = register("parroquia", { required: true })
  const sectorRegister = register("sector", {
    required: true,
    pattern: /^[0-9]{1,3}$/,
  })
  const manzanaRegister = register("manzana", {
    required: true,
    pattern: /^[0-9]{1,3}$/,
  })
  const parcelaRegister = register("parcela", {
    required: true,
    pattern: /^[0-9]{1,3}$/,
  })
  const subparcelaRegister = register("subparcela", {
    required: true,
    pattern: /^[0-9]{1,3}$/,
  })
  const nivelRegister = register("nivel", {
    required: true,
    pattern: /^[0-9]{1,2}$/,
  })
  const unidadRegister = register("unidad", {
    required: true,
    pattern: /^[0-9]{1,2}$/,
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: "ocupantes",
  })

  /* Al cambiar la parroquia se limpian sector y manzana para evitar que el
     codigo catastral quede armado con datos de otra ubicacion. */
  const handleParroquiaChange = (event) => {
    parroquiaRegister.onChange(event)
    setValue("sector", "")
    setValue("manzana", "")
  }

  const handleSectorChange = crearManejadorNumerico(sectorRegister, 3)
  const handleManzanaChange = crearManejadorNumerico(manzanaRegister, 3)
  const handleParcelaChange = crearManejadorNumerico(parcelaRegister, 3)
  const handleSubparcelaChange = crearManejadorNumerico(subparcelaRegister, 3)
  const handleNivelChange = crearManejadorNumerico(nivelRegister, 2)
  const handleUnidadChange = crearManejadorNumerico(unidadRegister, 2)

  const handleReset = () => {
    reset()
  }

  const codigoCatastral = buildCodigoCatastralSocio({
    estado: ESTADO_FIJO.codigo,
    municipio: MUNICIPIO_FIJO.codigo,
    parroquia: codigoDeCatalogo(parroquias, parroquiaId),
    ambito: AMBIENTE_FIJO,
    sector: sectorId,
    manzana: manzanaId,
    parcela,
    subparcela,
    nivel,
    unidad,
  })

  const { submitStatus, submitting, submitValues } = useFormSubmit({
    submit: submitSocioeconomico,
    buildPayload: (payload) => {
      const ocupantes = (Array.isArray(payload.ocupantes) ? payload.ocupantes : [])
        .filter(hasOcupanteData)
        .map(normalizeOcupante)

      return {
        ...payload,
        usuario_id: user.id_usuario,
        cod_catastral: codigoCatastral,
        ocupantes,
        n_ocupantes: ocupantes.length,
      }
    },
    successMessage: (res) => `Formulario socioeconómico enviado correctamente${res?.id ? ` (ID: ${res.id})` : ""}.`,
    errorMessage: "No se pudo enviar el formulario socioeconómico.",
  })

  const onSubmit = handleFormSubmit(submitValues)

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
        <form onSubmit={onSubmit} onReset={handleReset} className="flex min-h-0 flex-1 flex-col">

            <FormHeader title="REGISTRO SOCIOECONÓMICO (IMGRAD)"/>

            <FormTabs tabList={tabList} activeTab={activeTab} onTabChange={goToTab} hoverInactive/>

            <FormBody bodyRef={bodyRef}>

                {/* 1. */}
                <FormSection sectionName={"form-section-DGUI"} id={"DGUI"} sectionRef={setSectionRef}>
                    <FormSectionTitle text={"I. Datos Generales y Ubicación del Inmueble"}/>

                    <FormSectionSubTitle text={"Datos Generales"} />
                    <PrmauFormRow>

                        {/* <FormGroup {...register("n_control")} inputName={"n_control"} label={"Nº CONTROL:"}/> */}
                        <FormGroup {...register("n_hogar")} inputName={"n_hogar"} label={"Nº de Hogar:"}/>
                        <FormGroup {...register("total_hogares")} inputName={"total_hogares"} label={"Total"}/>
                        <FormGroup
                            {...register("control_vfisica", { pattern: /^[0-9]*$/ })}
                            inputName={"control_vfisica"}
                            label={"ID Ficha Vulnerabilidad"}
                            inputPlaceholder={"Ej. 12"}
                            inputMode="numeric"
                            isReadOnly
                        />

                    </PrmauFormRow>

                    <FormSectionSubTitle text={"Codigo Catastral"} />

                    {catalogError ? (
                        <p className="mb-2 text-xs font-bold text-siroh-alert-red">
                            No se pudieron cargar los catálogos geográficos.
                        </p>
                    ) : null}

                    <PrmauFormRow>
                        <PrmauGeoBase
                            parroquiaRegister={parroquiaRegister}
                            parroquias={parroquias}
                            parroquiaId={parroquiaId}
                            onParroquiaChange={handleParroquiaChange}
                        />
                        <FormGroup
                            inputName="ambito"
                            label={"Ámbito"}
                            value={AMBIENTE_FIJO}
                            isReadOnly
                        />
                    </PrmauFormRow>
                    <PrmauFormRow>
                        <PrmauNumericCodeField
                            inputName="sector"
                            label={"Sector"}
                            registerProps={sectorRegister}
                            value={sectorId}
                            onChange={handleSectorChange}
                        />
                        <PrmauNumericCodeField
                            inputName="manzana"
                            label={"Manzana"}
                            registerProps={manzanaRegister}
                            value={manzanaId}
                            onChange={handleManzanaChange}
                        />
                        <PrmauNumericCodeField
                            inputName="parcela"
                            label={"Parcela"}
                            registerProps={parcelaRegister}
                            value={parcela}
                            onChange={handleParcelaChange}
                        />
                        <PrmauNumericCodeField
                            inputName="subparcela"
                            label={"Sub-parcela"}
                            registerProps={subparcelaRegister}
                            value={subparcela}
                            onChange={handleSubparcelaChange}
                        />
                        <PrmauNumericCodeField
                            inputName="nivel"
                            label={"Nivel"}
                            registerProps={nivelRegister}
                            value={nivel}
                            onChange={handleNivelChange}
                            maxLength={2}
                            inputPlaceholder="01"
                            pattern="[0-9]{1,2}"
                        />
                        <PrmauNumericCodeField
                            inputName="unidad"
                            label={"Unidad"}
                            registerProps={unidadRegister}
                            value={unidad}
                            onChange={handleUnidadChange}
                            maxLength={2}
                            inputPlaceholder="01"
                            pattern="[0-9]{1,2}"
                        />
                    </PrmauFormRow>

                    <PrmauFormRow>
                        <FormGroup
                            inputName="cod_catastral"
                            label={"Código Catastral"}
                            value={codigoCatastral}
                            inputPlaceholder="01-001-012-U01-001-003-000-000-00-00"
                            maxLength={LARGO_CODIGO_CATASTRAL_SOCIO}
                            isReadOnly
                        />
                    </PrmauFormRow>

                    <FormSectionSubTitle text={"Datos del Empadronador"} />
                    <PrmauFormRow>
                        <FormGroup {...register("nombre_empadronador")} inputName={"nombre_empadronador"} label={"Nombre y Apellido del Empadronador"}/>
                        <FormGroup {...register("ci_empadronador")} inputName={"ci_empadronador"} label={"Cédula de Identidad (C.I.)"}/>
                    </PrmauFormRow>

                    <FormSectionSubTitle text={"Datos del Transcriptor"} />
                    <PrmauFormRow>
                        <FormGroup {...register("nombre_transcriptor")} inputName={"nombre_transcriptor"} inputPlaceholder={"Nombre del Transcriptor"} />
                        <FormGroup {...register("ci_transcriptor")} inputName={"ci_transcriptor"} inputPlaceholder={"Cedula del Transcriptor"} />
                    </PrmauFormRow>

                </FormSection>
                
                {/* 2. */}
                <FormSection sectionName={"form-section-DOI"} id={"DOI"} sectionRef={setSectionRef}>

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
                                    <OcupanteSelect registration={register(`${base}.parentesco`)} options={PARENTESCO_OPTIONS} />
                                </td>
                                <td> 
                                    <OcupanteSelect registration={register(`${base}.sexo`)} options={SEXO_OPTIONS} />
                                </td>
                                <td> <input {...register(`${base}.anio_nac`)} type="date"/> </td>
                                <td> 
                                    <OcupanteSelect registration={register(`${base}.nacionalidad`)} options={NACIONALIDAD_OPTIONS} />
                                </td>
                                <td>
                                    <OcupanteSelect registration={register(`${base}.estado_civil`)} options={ESTADO_CIVIL_OPTIONS} />
                                </td>
                                <td>
                                    <OcupanteSelect registration={register(`${base}.nivel_estudio`)} options={NIVEL_ESTUDIO_OPTIONS} />
                                </td>
                                <td>
                                    <OcupanteSelect registration={register(`${base}.trabaja`)} options={TRABAJA_OPTIONS} />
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
                <FormSection sectionName={"form-section-FTJH"} id={"FTJH"} sectionRef={setSectionRef}>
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
                    <PrmauChoiceGrid
                        inputName="ft_personas_trabajo_remunerado"
                        registration={register("ft_personas_trabajo_remunerado")}
                        options={[
                            "a- Una persona",
                            "b- Dos personas",
                            "c- Tres personas o más",
                            "d- Ninguno",
                        ]}
                        type="radio"
                    />

                    <FormSectionSubTitle text={"7. ¿Cuál fue el monto total del ingreso del hogar el mes pasado?"}/>
                    <PrmauChoiceGrid
                        inputName="ft_ingreso_hogar"
                        registration={register("ft_ingreso_hogar")}
                        options={[
                            "a- Menos de un salario mínimo",
                            "b- Un salario mínimo",
                            "c- De uno a dos salarios mínimos",
                            "d- De dos a cuatro salarios mínimos",
                            "e- Más de cuatro salarios mínimos",
                            "f- Ninguno",
                        ]}
                        type="radio"
                    />

                    <FormSectionSubTitle text={"8. ¿En la vivienda se realiza alguna(s) actividad(es) económica(s)?"}/>
                    <PrmauChoiceGrid
                        inputName="ft_actividad_economica_vivienda"
                        registration={register("ft_actividad_economica_vivienda")}
                        options={["a- Sí", "b- No"]}
                        type="radio"
                    />
                </FormSection>

                {/* 4. */}

                <FormSection sectionName={"form-section-SDR"} id={"SDR"} sectionRef={setSectionRef}>
                    <FormSectionTitle text={"IV. Situación de Riesgo"} />

                    <FormSectionSubTitle text={"Aspectos que pueden incidir en una situación de riesgo:"} />

                    <FormSectionMiniSubTitle text={"De la Vivienda"} />
                    <PrmauChoiceGrid
                        inputName="riesgo_vivienda"
                        registration={register("riesgo_vivienda")}
                        options={[
                            "¿Fisuras o grietas en las paredes?",
                            "¿Columnas fracturadas?",
                            "¿Vigas fracturadas?",
                            "Presencia en los alrededores de otras viviendas, calles, escaleras, muros, etc. en situación de riesgo que puedan afectarla",
                            "¿Hundimiento del piso?",
                        ]}
                        type="radio"
                    >
                        <FormGroup {...register("riesgo_vivienda_otros")} inputName={"riesgo_vivienda_otros"} label={"Otros (especificar):"} />
                    </PrmauChoiceGrid>

                    <FormSectionMiniSubTitle text={"Del Terreno"} />
                    <PrmauChoiceGrid
                        inputName="riesgo_terreno"
                        registration={register("riesgo_terreno")}
                        options={[
                            "¿Existen o han existido hundimientos del terreno?",
                            "¿Existen o han existido deslizamientos del terreno?",
                            "¿Está al borde, sobre o al pie de un talud?",
                            "¿Tiene botes de aguas en la cercanía (blancas y/o negras)?",
                            "¿Existen árboles o postes en la cercanía que estén inclinados?",
                        ]}
                        type="radio"
                    >
                        <FormCheckboxGrid>
                            <label>Drenajes o quebradas en la cercanía:</label>
                            <RadioItem {...register("drenajes_quebradas")} inputName={"drenajes_quebradas"} label={"A menos de 10 m."} />
                            <RadioItem {...register("drenajes_quebradas")} inputName={"drenajes_quebradas"} label={"de 10 a 20 m."} />
                            <RadioItem {...register("drenajes_quebradas")} inputName={"drenajes_quebradas"} label={"de 20 a 40 m."} />
                        </FormCheckboxGrid>
                    </PrmauChoiceGrid>

                    <FormSectionMiniSubTitle text={"Dictamen / Nivel de Riesgo Evaluado:"} />
                    <FormCheckboxGrid>
                        <RadioItem {...register("nivel_riesgo")} inputType="radio" inputName={"nivel_riesgo"} label={"Alto"} />
                        <RadioItem {...register("nivel_riesgo")} inputType="radio" inputName={"nivel_riesgo"} label={"Mediano"} />
                        <RadioItem {...register("nivel_riesgo")} inputType="radio" inputName={"nivel_riesgo"} label={"Bajo"} />
                        <CheckboxItem {...register("sin_riesgo_visible")} inputName={"sin_riesgo_visible"} label={"LA INSPECCIÓN VISUAL NO REFLEJA NINGÚN TIPO DE RIESGO"} />
                    </FormCheckboxGrid>

                    <FormStatus message={submitStatus.message} type={submitStatus.type} />

                    <FormActions disabled={submitting} submitDisabled={submitting || !codigoCatastral}/> {/* Submit BTN */}
                    
                </FormSection>

            </FormBody>


        </form>
        
    </FormContainer>
  )
}
