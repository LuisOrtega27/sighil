import { FormTabs } from "../../../shared/components/FormTabs"
import { FormContainer } from "../components/FormContainer"
import { FormSection } from "../components/FormSection"
import {
    CheckboxItem,
    FormGroup,
    FormSectionSubTitle,
    FormSectionTitle,
    PrmauFormRow,
} from "../../../shared/components/formPrimitives"
import { FormBody } from "../components/FormBody"
import { FormActions } from "../components/FormActions"
import { FormHeader } from "../components/FormHeader"
import { PrmauGeoBase, PrmauNumericCodeField } from "../../../shared/components/PrmauGeoFields"
import { PrmauChoiceGrid } from "../components/PrmauChoiceGrid"
import { FormStatus } from "../../../shared/components/FormStatus"
import { useFormSubmit } from "../components/useFormSubmit"
import { usePrmauTabs } from "../components/usePrmauTabs"
import {
    ESTADO_FIJO,
    MUNICIPIO_FIJO,
    buildCodigoCatastral,
} from "../components/codigoCatastral"
import {
    codigoDeCatalogo,
    crearManejadorNumerico,
} from "../components/formUtils"
import { usePrmauParroquias } from "../components/usePrmauParroquias"

import { useForm, useWatch } from "react-hook-form"
import { useAuth } from "../../../context/auth";
import { submitVulnerabilidad } from "../../../api/prmau"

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

export const FormVulne = () => {
    
    /*  como funciona el codigo catastral?
        
        1. El codigo catastral debe ser de 26 caracteres en total (contando los guiones)
            01-001-012-U01-001-003-000
            
        2. el codigo esta estructurado como se ve en la siguiente tabla
            Estado (fijo) | Municipio (fijo) | Parroquia | Ambiente (fijo) | Sector | Manzana | Parcela (usuario)
            00            | 000              | 000       | U01             | 000    | 000     | 000
        
        3. Se debe respetar el formato del codigo catastral. (maximo de caracterees y guiones)

        4. el campo debe permanecer readonly hasta que el usuario ingrese Parroquia, Sector, Manzana y Parcela. Sector y Manzana son codigos numericos de 1 a 3 digitos que escribe el usuario; la parcela tambien la ingresa el usuario (respetando el formato con los guiones y la cantidad de caracteres)

    */ 
   const {user} = useAuth();
    const { activeTab, bodyRef, setSectionRef, goToTab } = usePrmauTabs("DGSO")
    const { parroquias, catalogError } = usePrmauParroquias()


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

    const handleReset = () => {
        reset()
    }

    const codigoCatastral = buildCodigoCatastral({
        estado: ESTADO_FIJO.codigo,
        municipio: MUNICIPIO_FIJO.codigo,
        parroquia: codigoDeCatalogo(parroquias, parroquiaId),
        sector: sectorId,
        manzana: manzanaId,
        parcela,
    })

    
    const { submitStatus, submitting, submitValues } = useFormSubmit({
        submit: submitVulnerabilidad,
        buildPayload: (payload) => ({
            ...payload,
            usuario_id: user.id_usuario,
            cod_catastral: codigoCatastral,
        }),
        successMessage: (res) => `Formulario de vulnerabilidad enviado correctamente${res?.id ? ` (ID: ${res.id})` : ""}.`,
        errorMessage: "No se pudo enviar el formulario de vulnerabilidad.",
    })

    const onSubmit = handleFormSubmit(submitValues)

    // CONECCION CON LA BASE DE DATOS

  return (
    <FormContainer>
        
        <form onSubmit={onSubmit} onReset={handleReset} className="flex min-h-0 flex-1 flex-col">

            <FormHeader title="REGISTRO DE VULNERABILIDAD FÍSICA (IMGRAD)"/>

            <FormTabs tabList={tabList} activeTab={activeTab} onTabChange={goToTab} hoverInactive/> {/* Navegacion del formulario */}
            
            <FormBody bodyRef={bodyRef}>

                {/* 1. */}
                <FormSection sectionName={"form-section-DGSO"} id={"DGSO"} sectionRef={setSectionRef}>
                    <FormSectionTitle text="1. Datos Geográficos, Sociales y del Ocupante"/>
                    
                    <FormSectionSubTitle text={"Informacion del catastro"}/>

                    {catalogError ? (
                        <p className="mb-2 text-xs font-bold text-siroh-alert-red">
                            No se pudieron cargar los catálogos geográficos.
                        </p>
                    ) : null}


                    <PrmauFormRow>

                        {/* <FormGroup {...register("id")} inputName="id" label={"Nº CONTROL"} /> */}

                        <FormGroup {...register("fch_levan")} inputType={"date"} inputName="fch_levan" label={"Fecha Levantamiento"}/>

                    </PrmauFormRow>
                    
                    <PrmauFormRow>

                        <PrmauGeoBase
                            parroquiaRegister={parroquiaRegister}
                            parroquias={parroquias}
                            parroquiaId={parroquiaId}
                            onParroquiaChange={handleParroquiaChange}
                        />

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

                    <PrmauChoiceGrid
                        inputName="condicion_ocupante"
                        registration={register("condicion_ocupante")}
                        options={["Propietario", "Inquilino / Ausente"]}
                        type="radio"
                    />
                    
                </FormSection>

                {/* 2. */}
                <FormSection sectionName={"form-section-SPAA"} id={"SPAA"} sectionRef={setSectionRef}>
                    <FormSectionTitle text={"2. Situación de la Parcela y Amenazas Ambientales"}/>

                    <FormSectionSubTitle text={"Emplazamiento de la Parcela en el Terreno:"}/>
                    <PrmauChoiceGrid
                        inputName="emplazamiento_parcela"
                        registration={register("emplazamiento_parcela")}
                        options={[
                            "Al Borde del Talud",
                            "Sobre el Talud",
                            "Al Pie del Talud",
                        ]}
                    />

                    <FormSectionSubTitle text={"Factores de Riesgo e Inestabilidad del Entorno:"}/>
                    <PrmauChoiceGrid
                        inputName="factores_riesgo"
                        registration={register("factores_riesgo")}
                        options={[
                            "Deslizamientos o Derrumbes Recientes",
                            "Árboles y/o Postes Inclinados",
                            "Grietas y Hundimientos en Calles/Escaleras",
                            "Grietas y Hundimientos en el Terreno",
                            "Botes de Agua (Blanca y/o Servida)",
                            "Terreno Húmedo (Sobresaturado)",
                            "Socavación (Por Acción Humana)",
                            "Procesos Erosivos Activos",
                            "Cauces o Quebradas Adyacentes",
                            "Botaderos de Basura en las Cercanías",
                        ]}
                    />

                    <FormSectionSubTitle text={"Observaciones:"}/>
                    <PrmauFormRow>
                        <FormGroup {...register("obs_parcela")} inputType={"textarea"} inputName={"obs_parcela"} />
                    </PrmauFormRow>
                </FormSection>

                {/* 3. */}
                <FormSection sectionName={"form-section-CVDP"} id={"CVDP"} sectionRef={setSectionRef}>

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
                <FormSection sectionName={"form-section-TMSC"} id={"TMSC"} sectionRef={setSectionRef}>
                    <FormSectionTitle text={"4. Tipología de Materiales y Sistema Constructivo"}/>

                    <FormSectionSubTitle text={"Paredes"}/>
                    <PrmauChoiceGrid
                        inputName="paredes"
                        registration={register("paredes")}
                        options={[
                            "Zinc",
                            "Madera",
                            "Bahareque / Adobe",
                            "Cartón",
                            "Bloques Cemento / Arcilla",
                        ]}
                    >
                        <FormGroup {...register("paredes_otros")} inputName={"paredes_otros"} label={"Otros (especificar)"}/>
                    </PrmauChoiceGrid>
                    
                    <FormSectionSubTitle text={"Techo / Entre Piso"}/>
                    <PrmauChoiceGrid
                        inputName="techo"
                        registration={register("techo")}
                        options={[
                            "Paja / Bambú",
                            "Zinc y/o Acerolit",
                            "Tabelones",
                            "Losa Acero",
                            "Madera",
                        ]}
                    >
                        <FormGroup {...register("techo_otros")} inputName={"techo_otros"} label={"Otros (especificar)"}/>
                    </PrmauChoiceGrid>

                    
                    <FormSectionSubTitle text={"Columnas"}/>
                    <PrmauChoiceGrid
                        inputName="columnas"
                        registration={register("columnas")}
                        options={[
                            "Acero",
                            "Concreto Armado",
                            "Madera",
                            "Prefabricado",
                            "Ninguno",
                        ]}
                    >
                        <FormGroup {...register("columnas_otros")} inputName={"columnas_otros"} label={"Otros (especificar)"}/>
                    </PrmauChoiceGrid>
                    
                    <FormSectionSubTitle text={"Vigas"}/>
                    <PrmauChoiceGrid
                        inputName="vigas"
                        registration={register("vigas")}
                        options={[
                            "Acero",
                            "Concreto Armado",
                            "Madera",
                            "Prefabricado",
                            "Ninguno",
                        ]}
                    >
                        <FormGroup {...register("vigas_otros")} inputName={"vigas_otros"} label={"Otros (especificar)"}/>
                    </PrmauChoiceGrid>
                    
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
                <FormSection sectionName={"form-section-DEEE"} id={"DEEE"} sectionRef={setSectionRef}>
                    <FormSectionTitle text="5. Daños Estructurales, Equipamiento y Evaluación Final"/>

                    <FormSectionSubTitle text="Patologías y Daños Visibles en la Edificación"/>
                    <PrmauChoiceGrid
                        inputName="patologias"
                        registration={register("patologias")}
                        options={[
                            "Grietas Diagonales en Paredes",
                            "Grietas Horizontales en Paredes",
                            "Presencia de Humedad Activa",
                            "Filtraciones en Losas/Techos",
                            "Presenta Hundimientos en Pisos",
                            "Presenta Grietas en Pisos",
                            "Puertas/Ventanas Trabadas (Descuadre)",
                            "Desniveles Piso-Terreno / Columnas Expuestas",
                            "Fundaciones Visibles (Erosión)",
                            "Techo con Vigas en Ambos Sentidos",
                            "Vigas con Daño / Elementos Arqueados",
                            "Columnas con Espesor Adecuado (25x25cm)",
                            "Continuidad de Columnas en todos los Niveles",
                            "Columnas con Daños / Agrietamientos",
                            "Efecto de Columna Corta",
                        ]}
                    />
                    
                </FormSection>

                {/* 6 */}
                <FormSection sectionName={"form-section-ESES"} id={"ESES"} sectionRef={setSectionRef}>
                    <FormSectionTitle text={"6. Equipamientos y Servicios"} />

                    <FormSectionSubTitle text={"Tanque de almacenamiento"} />
                    <PrmauChoiceGrid
                        inputName="tanque_almacenamiento"
                        registration={register("tanque_almacenamiento")}
                        options={["Subterraneo", "Elevado", "Pozo septico"]}
                        type="radio"
                    />

                    <FormSectionSubTitle text={"Observaciones"} />
                    <PrmauFormRow>
                        <FormGroup {...register("obs_equipamientos")} inputType={"textarea"} inputName={"obs_equipamientos"} />
                    </PrmauFormRow>

                    <FormStatus message={submitStatus.message} type={submitStatus.type} />

                    <FormActions disabled={submitting} submitDisabled={submitting || !codigoCatastral}/> {/* Submit BTN */} 

                </FormSection>

            </FormBody>

            
        </form>
    </FormContainer>

  )
}
