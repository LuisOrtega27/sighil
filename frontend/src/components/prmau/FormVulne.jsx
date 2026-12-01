import { FormTabs } from "./FormTabs"
import { FormContainer } from "./FormContainer"
import { FormSection } from "./FormSection"
import {
    CheckboxItem,
    FormCheckboxGrid,
    FormGroup,
    FormSectionSubTitle,
    FormSectionTitle,
    PrmauFormRow,
} from "../formPrimitives"
import { FormBody } from "./FormBody"
import { FormActions } from "./FormActions"
import { FormHeader } from "./FormHeader"
import { FormSelect } from "./FormSelect"
import { SubmitStatus } from "./SubmitStatus"
import { useFormSubmit } from "./useFormSubmit"
import { buildCodigoCatastral } from "./codigoCatastral"

import { useEffect, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { getParroquias, getSectores } from "../../api/catalogos"
import { getVulnManzanas, submitVulnerabilidad } from "../../api/prmau"

// links de navegacion para el formalario
const tabList = [
    { 
        name: "1. Ubicación y Ocupante", 
        path: "#DGSO"
    },
    { 
        name: "2. Terreno y Parcela", 
        path: "#SPAA"
    },
    { 
        name: "3. Vivienda y Censo", 
        path: "#CVDP"
    },
    { 
        name: "4. Elementos Estructurales", 
        path: "#TMSC"
    },
    { 
        name: "5. Patologías y Diagnóstico", 
        path: "#DEEE"
    },
    { 
        name: "6. Equipamientos y Servicios", 
        path: "#ESES"
    },
]

/* Unicos registros existentes en los catalogos de la base de datos. */
const ESTADO_FIJO = { codigo: "01", nombre: "DISTRITO CAPITAL" }
const MUNICIPIO_FIJO = { codigo: "001", nombre: "LIBERTADOR" }

export const FormVulne = () => {
    
    /*  como funciona el codigo catastral?
        
        1. El codigo catastral debe ser de 26 caracteres en total (contando los guiones)
            01-001-012-U01-001-003-000
            
        2. el codigo esta estructurado como se ve en la siguiente tabla
            Estado (fijo) | Municipio | Parroquia | Ambiente (fijo) | Sector | Manzana | Parcela (usuario)
            00            | 000       | 000       | U01             | 000    | 000     | 000
        
        3. Se debe respetar el formato del codigo catastral. (maximo de caracterees y guiones)

        4. el campo debe permanecer readonly hasta que el usuario ingrese Municipio, Parroquia, Sector y Manzana. la parcela la debe ingresar el usuario (respetando el formato con los guiones y la cantidad de caracteres)

    */ 
    const [parroquias, setParroquias] = useState([])
    const [sectores, setSectores] = useState([])
    const [manzanas, setManzanas] = useState([])
    const [catalogError, setCatalogError] = useState(false)

    const {
        register,
        control,
        handleSubmit: handleFormSubmit,
        setValue,
        reset,
    } = useForm({
        defaultValues: {
            parroquia: "",
            sector: "",
            manzana: "",
            parcela: "",
        },
    })

    const [parroquiaId = "", sectorId = "", manzanaId = "", parcela = ""] = useWatch({
        control,
        name: ["parroquia", "sector", "manzana", "parcela"],
    })

    const parroquiaRegister = register("parroquia", { required: true })
    const sectorRegister = register("sector", { required: true })
    const manzanaRegister = register("manzana", { required: true })
    const parcelaRegister = register("parcela", {
        required: true,
        pattern: /^[0-9]{1,3}$/,
    })

    /* Estado y municipio son fijos: solo hay una fila de cada uno en la BD.
       Parroquia se carga una sola vez y alimenta la cascada sector/manzana. */
    useEffect(() => {
        let cancelled = false

        const loadParroquias = async () => {
            try {
                const data = await getParroquias()
                if (!cancelled) setParroquias(data)
            } catch {
                if (!cancelled) setCatalogError(true)
            }
        }

        loadParroquias()
        return () => { cancelled = true }
    }, [])

    useEffect(() => {
        if (!parroquiaId) return undefined;

        let cancelled = false

        const loadSectores = async () => {
            try {
                const data = await getSectores(parroquiaId)
                if (!cancelled) setSectores(data)
            } catch {
                if (!cancelled) setCatalogError(true)
            }
        }

        loadSectores()
        return () => { cancelled = true }
    }, [parroquiaId])

    useEffect(() => {
        if (!sectorId) return undefined;

        let cancelled = false

        const loadManzanas = async () => {
            try {
                const data = await getVulnManzanas(sectorId)
                if (!cancelled) setManzanas(data)
            } catch {
                if (!cancelled) setCatalogError(true)
            }
        }

        loadManzanas()
        return () => { cancelled = true }
    }, [sectorId])

    /* Al cambiar un nivel se limpian los niveles inferiores (seleccion y
       opciones) para evitar que el codigo catastral quede armado con datos
       de otra ubicacion. */
    const handleParroquiaChange = (event) => {
        parroquiaRegister.onChange(event)
        setValue("sector", "")
        setValue("manzana", "")
        setSectores([])
        setManzanas([])
    }

    const handleSectorChange = (event) => {
        sectorRegister.onChange(event)
        setValue("manzana", "")
        setManzanas([])
    }

    const handleParcelaChange = (event) => {
        event.target.value = event.target.value.replace(/\D/g, "").slice(0, 3)
        parcelaRegister.onChange(event)
    }

    const handleReset = () => {
        reset()
        setSectores([])
        setManzanas([])
    }

    const codigoDe = (lista, id) =>
        lista.find((item) => String(item.id) === String(id))?.codigo

    const codigoCatastral = buildCodigoCatastral({
        estado: ESTADO_FIJO.codigo,
        municipio: MUNICIPIO_FIJO.codigo,
        parroquia: codigoDe(parroquias, parroquiaId),
        sector: codigoDe(sectores, sectorId),
        manzana: codigoDe(manzanas, manzanaId),
        parcela,
    })

    const { submitStatus, submitting, submitValues } = useFormSubmit({
        submit: submitVulnerabilidad,
        buildPayload: (payload) => ({
            ...payload,
            cod_catastral: codigoCatastral,
        }),
        successMessage: (res) => `Formulario de vulnerabilidad enviado correctamente${res?.id ? ` (ID: ${res.id})` : ""}.`,
        errorMessage: "No se pudo enviar el formulario de vulnerabilidad.",
    })

    const onSubmit = handleFormSubmit(submitValues)

    // CONECCION CON LA BASE DE DATOS

  return (
    <FormContainer>
        
        <form onSubmit={onSubmit} onReset={handleReset} >

            <FormHeader title="REGISTRO DE VULNERABILIDAD FÍSICA (IMGRAD)"/>

            <FormTabs tabList={tabList}/> {/* Navegacion del formulario */}
            
            <FormBody>

                {/* 1. */}
                <FormSection sectionName={"form-section-DGSO"} id={"DGSO"} >
                    <FormSectionTitle text="1. Datos Geográficos, Sociales y del Ocupante"/>
                    
                    <FormSectionSubTitle text={"Informacion del catastro"}/>

                    {catalogError ? (
                        <p className="mb-2 text-xs font-bold text-siroh-alert-red">
                            No se pudieron cargar los catálogos geográficos.
                        </p>
                    ) : null}


                    <PrmauFormRow>

                        <FormGroup {...register("n_ficha")} inputName="n_ficha" label={"Nº CONTROL"}/>

                        <FormGroup {...register("fch_transcrip")} inputType={"date"} inputName="fch_transcrip" label={"Fecha"}/>
                        
                        <FormGroup {...register("fch_levan")} inputType={"date"} inputName="fch_levan" label={"Fecha Levantamiento"}/>

                    </PrmauFormRow>
                    
                    <PrmauFormRow>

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
                            onChange={handleParroquiaChange}
                            required
                        />

                        <FormSelect
                            {...sectorRegister}
                            inputName="sector"
                            label="Sector"
                            optionList={sectores}
                            value={sectorId}
                            onChange={handleSectorChange}
                            disabled={!parroquiaId}
                            required
                        />

                        <FormSelect
                            {...manzanaRegister}
                            inputName="manzana"
                            label="Manzana"
                            optionList={manzanas}
                            value={manzanaId}
                            disabled={!sectorId}
                            required
                        />

                        <FormGroup
                            {...parcelaRegister}
                            inputName="parcela"
                            label={"Parcela"}
                            value={parcela}
                            onChange={handleParcelaChange}
                            maxLength={3}
                            inputMode="numeric"
                            pattern="[0-9]{1,3}"
                            isRequired
                        />
                    </PrmauFormRow>

                    <PrmauFormRow>

                        <FormGroup
                            inputName="cod_catastral"
                            label={"Codigo Catastral"}
                            value={codigoCatastral}
                            inputPlaceholder="01-001-012-U01-001-003-000"
                            maxLength={26}
                            isReadOnly
                        />

                    </PrmauFormRow>

                    <FormSectionSubTitle text={"Informacion de la persona"}/>
                    <PrmauFormRow>
                        <FormGroup {...register("apellidos_nombres")} inputName="apellidos_nombres" label={"Apellidos y Nombres del Ocupante"}/>
                        <FormGroup {...register("cedula")} inputName="cedula" label={"Cédula de Identidad"}/>
                    </PrmauFormRow>
                    <PrmauFormRow>
                        <FormGroup {...register("tlf_celular")} inputName="tlf_celular" label={"Teléfono Celular"}/>
                        <FormGroup {...register("tlf_local")} inputName="tlf_local" label={"Teléfono Local"}/>
                    </PrmauFormRow>

                    <FormSectionSubTitle text={"Condicion"}/>

                    <FormCheckboxGrid>
                        {/* Hay que cambiar la base de datos */}
                        <CheckboxItem {...register("condicion_ocupante")} inputType="radio" inputName="condicion_ocupante" label={"Propietario"}/>
                        <CheckboxItem {...register("condicion_ocupante")} inputType="radio" inputName="condicion_ocupante" label={"Inquilino / Ausente"}/>
                    </FormCheckboxGrid>
                    
                </FormSection>

                {/* 2. */}
                <FormSection sectionName={"form-section-SPAA"} id={"SPAA"}>
                    <FormSectionTitle text={"2. Situación de la Parcela y Amenazas Ambientales"}/>

                    <FormSectionSubTitle text={"Emplazamiento de la Parcela en el Terreno:"}/>
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("emplazamiento_parcela")} inputName={"emplazamiento_parcela"} label={"Al Borde del Talud"}/>
                        <CheckboxItem {...register("emplazamiento_parcela")} inputName={"emplazamiento_parcela"} label={"Sobre el Talud"}/>
                        <CheckboxItem {...register("emplazamiento_parcela")} inputName={"emplazamiento_parcela"} label={"Al Pie del Talud"}/>
                    </FormCheckboxGrid>

                    <FormSectionSubTitle text={"Factores de Riesgo e Inestabilidad del Entorno:"}/>
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("factores_riesgo")} inputName={"factores_riesgo"} label={"Deslizamientos o Derrumbes Recientes"}/>
                        <CheckboxItem {...register("factores_riesgo")} inputName={"factores_riesgo"} label={"Árboles y/o Postes Inclinados"}/>
                        <CheckboxItem {...register("factores_riesgo")} inputName={"factores_riesgo"} label={"Grietas y Hundimientos en Calles/Escaleras"}/>
                        <CheckboxItem {...register("factores_riesgo")} inputName={"factores_riesgo"} label={"Grietas y Hundimientos en el Terreno"}/>
                        <CheckboxItem {...register("factores_riesgo")} inputName={"factores_riesgo"} label={"Botes de Agua (Blanca y/o Servida)"}/>
                        <CheckboxItem {...register("factores_riesgo")} inputName={"factores_riesgo"} label={"Terreno Húmedo (Sobresaturado)"}/>
                        <CheckboxItem {...register("factores_riesgo")} inputName={"factores_riesgo"} label={"Socavación (Por Acción Humana)"}/>
                        <CheckboxItem {...register("factores_riesgo")} inputName={"factores_riesgo"} label={"Procesos Erosivos Activos"}/>
                        <CheckboxItem {...register("factores_riesgo")} inputName={"factores_riesgo"} label={"Cauces o Quebradas Adyacentes"}/>
                        <CheckboxItem {...register("factores_riesgo")} inputName={"factores_riesgo"} label={"Botaderos de Basura en las Cercanías"}/>
                    </FormCheckboxGrid>

                    <FormSectionSubTitle text={"Observaciones:"}/>
                    <PrmauFormRow>
                        <FormGroup {...register("obs_parcela")} inputType={"textarea"} inputName={"obs_parcela"} />
                    </PrmauFormRow>
                </FormSection>

                {/* 3. */}
                <FormSection sectionName={"form-section-CVDP"} id={"CVDP"}>

                    <FormSectionTitle text={"2. Características de la Vivienda y Datos Poblacionales"}/>

                    <FormSectionSubTitle text={"Tipo de vivienda"}/>

                    <PrmauFormRow>
                        <PrmauFormRow>
                            <CheckboxItem {...register("tipo_vivienda")} inputType="radio" inputName={"tipo_vivienda"} label={"Unifamiliar"}/>
                            <CheckboxItem {...register("tipo_vivienda")} inputType="radio" inputName={"tipo_vivienda"} label={"Multifamiliar"}/>
                        </PrmauFormRow>
                        <FormGroup {...register("n_pisos")} inputType="number" inputName={"n_pisos"} label={"N° de Pisos"}/>
                        <FormGroup {...register("n_entradas_indep")} inputType="number" inputName={"n_entradas_indep"} label={"N° de Entradas Indep."}/>
                        <FormGroup {...register("n_familias")} inputType="number" inputName={"n_familias"} label={"N° de Familias"}/>
                    </PrmauFormRow>

                    <FormSectionSubTitle text={"Desglose Demográfico (N° Personas en la Vivienda: 3)"}/>
                    <PrmauFormRow>
                            <FormGroup {...register("n_lactantes")} inputType="number" inputName={"n_lactantes"} label={"Lactantes"}/>
                            <FormGroup {...register("n_ninos")} inputType="number" inputName={"n_ninos"} label={"Niños"}/>
                            <FormGroup {...register("n_adultos")} inputType="number" inputName={"n_adultos"} label={"Adultos"}/>
                            <FormGroup {...register("n_adultos_mayores")} inputType="number" inputName={"n_adultos_mayores"} label={"Adultos Mayores"}/>
                            <FormGroup {...register("n_discapacitados")} inputType="number" inputName={"n_discapacitados"} label={"Discapacitados"}/>
                            <FormGroup {...register("n_personas")} inputType="number" inputName={"n_personas"} label={"N° de personas"}/>
                    </PrmauFormRow>

                    <FormSectionSubTitle text={"Observaciones"}/>
                    <PrmauFormRow>
                        <FormGroup {...register("obs_vivienda")} inputType="textarea" inputName={"obs_vivienda"} />
                    </PrmauFormRow>
                    
                    
                </FormSection>

                {/* 4. */}
                <FormSection sectionName={"form-section-TMSC"} id={"TMSC"}>
                    <FormSectionTitle text={"4. Tipología de Materiales y Sistema Constructivo"}/>

                    <FormSectionSubTitle text={"Paredes"}/>
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("paredes")} inputName={"paredes"} label={"Zinc"}/>
                        <CheckboxItem {...register("paredes")} inputName={"paredes"} label={"Madera"}/>
                        <CheckboxItem {...register("paredes")} inputName={"paredes"} label={"Bahareque / Adobe"}/>
                        <CheckboxItem {...register("paredes")} inputName={"paredes"} label={"Cartón"}/>
                        <CheckboxItem {...register("paredes")} inputName={"paredes"} label={"Bloques Cemento / Arcilla"}/>
                        <FormGroup {...register("paredes_otros")} inputName={"paredes_otros"} label={"Otros (especificar)"}/>
                    </FormCheckboxGrid>
                    
                    <FormSectionSubTitle text={"Techo / Entre Piso"}/>
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("techo")} inputName={"techo"} label={"Paja / Bambú"}/>
                        <CheckboxItem {...register("techo")} inputName={"techo"} label={"Zinc y/o Acerolit"}/>
                        <CheckboxItem {...register("techo")} inputName={"techo"} label={"Tabelones"}/>
                        <CheckboxItem {...register("techo")} inputName={"techo"} label={"Losa Acero"}/>
                        <CheckboxItem {...register("techo")} inputName={"techo"} label={"Madera"}/>
                        <FormGroup {...register("techo_otros")} inputName={"techo_otros"} label={"Otros (especificar)"}/>
                    </FormCheckboxGrid>

                    
                    <FormSectionSubTitle text={"Columnas"}/>
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("columnas")} inputName={"columnas"} label={"Acero"}/>
                        <CheckboxItem {...register("columnas")} inputName={"columnas"} label={"Concreto Armado"}/>
                        <CheckboxItem {...register("columnas")} inputName={"columnas"} label={"Madera"}/>
                        <CheckboxItem {...register("columnas")} inputName={"columnas"} label={"Prefabricado"}/>
                        <CheckboxItem {...register("columnas")} inputName={"columnas"} label={"Ninguno"}/>
                        <FormGroup {...register("columnas_otros")} inputName={"columnas_otros"} label={"Otros (especificar)"}/>
                    </FormCheckboxGrid>
                    
                    <FormSectionSubTitle text={"Vigas"}/>
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("vigas")} inputName={"vigas"} label={"Acero"}/>
                        <CheckboxItem {...register("vigas")} inputName={"vigas"} label={"Concreto Armado"}/>
                        <CheckboxItem {...register("vigas")} inputName={"vigas"} label={"Madera"}/>
                        <CheckboxItem {...register("vigas")} inputName={"vigas"} label={"Prefabricado"}/>
                        <CheckboxItem {...register("vigas")} inputName={"vigas"} label={"Ninguno"}/>
                        <FormGroup {...register("vigas_otros")} inputName={"vigas_otros"} label={"Otros (especificar)"}/>
                    </FormCheckboxGrid>
                    
                    <FormSectionSubTitle text={"Observaciones:"}/>
                    <PrmauFormRow>
                        <FormGroup {...register("obs_materiales")} inputType={"textarea"} inputName={"obs_materiales"} />
                    </PrmauFormRow>
                    {/* <FormSectionSubTitle text={"Pisos / Acabados"}/>
                    <PrmauFormRow>
                        <FormGroup inputName={""} label={"Especificar tipología o estado físico de los pisos..."} />
                    </PrmauFormRow> */}
                    
                </FormSection>
                
                {/* 5. */}
                <FormSection sectionName={"form-section-DEEE"} id={"DEEE"}>
                    <FormSectionTitle text="5. Daños Estructurales, Equipamiento y Evaluación Final"/>

                    <FormSectionSubTitle text="Patologías y Daños Visibles en la Edificación"/>
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Grietas Diagonales en Paredes"}/>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Grietas Horizontales en Paredes"}/>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Presencia de Humedad Activa"}/>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Filtraciones en Losas/Techos"}/>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Presenta Hundimientos en Pisos"}/>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Presenta Grietas en Pisos"}/>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Puertas/Ventanas Trabadas (Descuadre)"}/>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Desniveles Piso-Terreno / Columnas Expuestas"}/>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Fundaciones Visibles (Erosión)"}/>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Techo con Vigas en Ambos Sentidos"}/>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Vigas con Daño / Elementos Arqueados"}/>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Columnas con Espesor Adecuado (25x25cm)"}/>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Continuidad de Columnas en todos los Niveles"}/>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Columnas con Daños / Agrietamientos"}/>
                        <CheckboxItem {...register("patologias")} inputName={"patologias"} label={"Efecto de Columna Corta"}/>
                    </FormCheckboxGrid>
                    
                </FormSection>

                {/* 6 */}
                <FormSection sectionName={"form-section-ESES"} id={"ESES"}>
                    <FormSectionTitle text={"6. Equipamientos y Servicios"} />

                    <FormSectionSubTitle text={"Tanque de almacenamiento"} />
                    <FormCheckboxGrid>
                        <CheckboxItem {...register("tanque_almacenamiento")} inputType="radio" inputName={"tanque_almacenamiento"} label={"Subterraneo"} />
                        <CheckboxItem {...register("tanque_almacenamiento")} inputType="radio" inputName={"tanque_almacenamiento"} label={"Elevado"} />
                        <CheckboxItem {...register("tanque_almacenamiento")} inputType="radio" inputName={"tanque_almacenamiento"} label={"Pozo septico"} />
                    </FormCheckboxGrid>

                    <FormSectionSubTitle text={"Observaciones"} />
                    <PrmauFormRow>
                        <FormGroup {...register("obs_equipamientos")} inputType={"textarea"} inputName={"obs_equipamientos"} />
                    </PrmauFormRow>

                    <SubmitStatus status={submitStatus} />

                    <FormActions disabled={submitting} submitDisabled={submitting || !codigoCatastral}/> {/* Submit BTN */} 

                </FormSection>

            </FormBody>

            
        </form>
    </FormContainer>

  )
}
