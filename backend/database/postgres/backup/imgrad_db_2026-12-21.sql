--
-- PostgreSQL database dump
--

-- Dumped from database version 16.4 (Debian 16.4-1.pgdg110+2)
-- Dumped by pg_dump version 16.4 (Debian 16.4-1.pgdg110+2)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: tiger; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA tiger;


--
-- Name: tiger_data; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA tiger_data;


--
-- Name: topology; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA topology;


--
-- Name: SCHEMA topology; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA topology IS 'PostGIS Topology schema';


--
-- Name: fuzzystrmatch; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS fuzzystrmatch WITH SCHEMA public;


--
-- Name: EXTENSION fuzzystrmatch; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION fuzzystrmatch IS 'determine similarities and distance between strings';


--
-- Name: postgis; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA public;


--
-- Name: EXTENSION postgis; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION postgis IS 'PostGIS geometry and geography spatial types and functions';


--
-- Name: postgis_tiger_geocoder; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS postgis_tiger_geocoder WITH SCHEMA tiger;


--
-- Name: EXTENSION postgis_tiger_geocoder; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION postgis_tiger_geocoder IS 'PostGIS tiger geocoder and reverse geocoder';


--
-- Name: postgis_topology; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS postgis_topology WITH SCHEMA topology;


--
-- Name: EXTENSION postgis_topology; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION postgis_topology IS 'PostGIS topology spatial types and functions';


--
-- Name: fn_norm_texto(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_norm_texto(p_texto text) RETURNS text
    LANGUAGE sql IMMUTABLE
    AS $$
    SELECT NULLIF(
        regexp_replace(
            UPPER(unaccent(TRIM(COALESCE(p_texto, '')))),
            '\s+', ' ', 'g'
        ),
        ''
    );
$$;


--
-- Name: fn_to_numeric(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_to_numeric(p_val text) RETURNS numeric
    LANGUAGE plpgsql IMMUTABLE
    AS $$
DECLARE
    v_limpio TEXT;
BEGIN
    IF p_val IS NULL THEN
        RETURN NULL;
    END IF;

    -- Quitar espacios y símbolos no numéricos excepto coma, punto y signo menos
    v_limpio := regexp_replace(TRIM(p_val), '[^0-9,.\-]', '', 'g');

    IF v_limpio = '' OR v_limpio IN ('-', '.', ',') THEN
        RETURN NULL;
    END IF;

    -- Si tiene coma y no tiene punto, reemplazar coma por punto
    IF position(',' IN v_limpio) > 0 AND position('.' IN v_limpio) = 0 THEN
        v_limpio := replace(v_limpio, ',', '.');
    -- Si tiene ambos (ej. 1.468,88), quitar miles (.) y cambiar coma decimal por punto
    ELSIF position(',' IN v_limpio) > 0 AND position('.' IN v_limpio) > 0 THEN
        v_limpio := replace(replace(v_limpio, '.', ''), ',', '.');
    END IF;

    RETURN v_limpio::numeric;
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$;


--
-- Name: fn_to_timestamp(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_to_timestamp(p_val text) RETURNS timestamp without time zone
    LANGUAGE plpgsql IMMUTABLE
    AS $_$
DECLARE
    v_txt TEXT;
    v_p1  INTEGER;
    v_p2  INTEGER;
    v_p3  INTEGER;
    v_m   TEXT[];
BEGIN
    v_txt := TRIM(COALESCE(p_val, ''));
    IF v_txt = '' THEN
        RETURN NULL;
    END IF;

    -- 1. Formato ISO YYYY-MM-DD...
    IF v_txt ~ '^\d{4}-\d{2}-\d{2}' THEN
        BEGIN
            RETURN left(v_txt, 19)::timestamp;
        EXCEPTION WHEN OTHERS THEN
            RETURN NULL;
        END;
    END IF;

    -- 2. Formato con barras: A/B/YYYY (con hora opcional)
    v_m := regexp_match(v_txt, '^(\d{1,2})/(\d{1,2})/(\d{4})(?:\s+(\d{1,2}:\d{2}(?::\d{2})?))?$');
    IF v_m IS NOT NULL THEN
        v_p1 := v_m[1]::integer;
        v_p2 := v_m[2]::integer;
        v_p3 := v_m[3]::integer;

        -- Si el primer número es mayor que 12, es DD/MM/YYYY
        IF v_p1 > 12 AND v_p2 BETWEEN 1 AND 12 THEN
            BEGIN
                RETURN (
                    make_date(v_p3, v_p2, v_p1)::timestamp +
                    COALESCE(NULLIF(v_m[4], '')::interval, '00:00:00'::interval)
                );
            EXCEPTION WHEN OTHERS THEN
                RETURN NULL;
            END;
        -- Si el segundo número es mayor que 12 (como "12/20/2025"), es MM/DD/YYYY
        ELSIF v_p2 > 12 AND v_p1 BETWEEN 1 AND 12 THEN
            BEGIN
                RETURN (
                    make_date(v_p3, v_p1, v_p2)::timestamp +
                    COALESCE(NULLIF(v_m[4], '')::interval, '00:00:00'::interval)
                );
            EXCEPTION WHEN OTHERS THEN
                RETURN NULL;
            END;
        -- Si ambos están entre 1 y 12, por defecto probamos MM/DD/YYYY y si falla DD/MM/YYYY
        ELSE
            BEGIN
                RETURN (
                    make_date(v_p3, v_p1, v_p2)::timestamp +
                    COALESCE(NULLIF(v_m[4], '')::interval, '00:00:00'::interval)
                );
            EXCEPTION WHEN OTHERS THEN
                BEGIN
                    RETURN (
                        make_date(v_p3, v_p2, v_p1)::timestamp +
                        COALESCE(NULLIF(v_m[4], '')::interval, '00:00:00'::interval)
                    );
                EXCEPTION WHEN OTHERS THEN
                    RETURN NULL;
                END;
            END;
        END IF;
    END IF;

    RETURN NULL;
END;
$_$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: catalogo_elementos_estructurales; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.catalogo_elementos_estructurales (
    id_catalogo integer NOT NULL,
    descripcion character varying(100) NOT NULL
);


--
-- Name: catalogo_elementos_estructurales_id_catalogo_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.catalogo_elementos_estructurales_id_catalogo_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: catalogo_elementos_estructurales_id_catalogo_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.catalogo_elementos_estructurales_id_catalogo_seq OWNED BY public.catalogo_elementos_estructurales.id_catalogo;


--
-- Name: catalogo_niveles_instruccion; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.catalogo_niveles_instruccion (
    id_catalogo integer NOT NULL,
    descripcion character varying(100) NOT NULL
);


--
-- Name: catalogo_niveles_instruccion_id_catalogo_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.catalogo_niveles_instruccion_id_catalogo_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: catalogo_niveles_instruccion_id_catalogo_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.catalogo_niveles_instruccion_id_catalogo_seq OWNED BY public.catalogo_niveles_instruccion.id_catalogo;


--
-- Name: catalogo_parentescos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.catalogo_parentescos (
    id_catalogo integer NOT NULL,
    descripcion character varying(50) NOT NULL
);


--
-- Name: catalogo_parentescos_id_catalogo_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.catalogo_parentescos_id_catalogo_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: catalogo_parentescos_id_catalogo_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.catalogo_parentescos_id_catalogo_seq OWNED BY public.catalogo_parentescos.id_catalogo;


--
-- Name: catalogo_situacion_laboral; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.catalogo_situacion_laboral (
    id_catalogo integer NOT NULL,
    descripcion character varying(100) NOT NULL
);


--
-- Name: catalogo_situacion_laboral_id_catalogo_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.catalogo_situacion_laboral_id_catalogo_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: catalogo_situacion_laboral_id_catalogo_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.catalogo_situacion_laboral_id_catalogo_seq OWNED BY public.catalogo_situacion_laboral.id_catalogo;


--
-- Name: catalogo_tipos_pared; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.catalogo_tipos_pared (
    id_catalogo integer NOT NULL,
    descripcion character varying(100) NOT NULL
);


--
-- Name: catalogo_tipos_pared_id_catalogo_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.catalogo_tipos_pared_id_catalogo_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: catalogo_tipos_pared_id_catalogo_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.catalogo_tipos_pared_id_catalogo_seq OWNED BY public.catalogo_tipos_pared.id_catalogo;


--
-- Name: catalogo_tipos_techo_entre_piso; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.catalogo_tipos_techo_entre_piso (
    id_catalogo integer NOT NULL,
    descripcion character varying(100) NOT NULL
);


--
-- Name: catalogo_tipos_techo_entre_piso_id_catalogo_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.catalogo_tipos_techo_entre_piso_id_catalogo_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: catalogo_tipos_techo_entre_piso_id_catalogo_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.catalogo_tipos_techo_entre_piso_id_catalogo_seq OWNED BY public.catalogo_tipos_techo_entre_piso.id_catalogo;


--
-- Name: edificacion_tipologia_materiales; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.edificacion_tipologia_materiales (
    id_tipologia integer NOT NULL,
    id_inmueble integer NOT NULL,
    id_material_pared integer,
    id_material_techo integer,
    id_material_entrepiso integer,
    danos_columnas_vigas boolean DEFAULT false,
    grietas_diagonales boolean DEFAULT false,
    humedad_severa boolean DEFAULT false,
    columna_corta boolean DEFAULT false
);


--
-- Name: edificacion_tipologia_materiales_id_tipologia_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.edificacion_tipologia_materiales_id_tipologia_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: edificacion_tipologia_materiales_id_tipologia_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.edificacion_tipologia_materiales_id_tipologia_seq OWNED BY public.edificacion_tipologia_materiales.id_tipologia;


--
-- Name: inmueble_edificacion; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inmueble_edificacion (
    id_inmueble integer NOT NULL,
    id_inspeccion integer NOT NULL,
    tipo_ocupacion character varying(50),
    cantidad_pisos integer DEFAULT 1,
    cantidad_personas integer DEFAULT 0,
    cantidad_familias integer DEFAULT 1,
    CONSTRAINT inmueble_edificacion_tipo_ocupacion_check CHECK (((tipo_ocupacion)::text = ANY (ARRAY[('Unifamiliar'::character varying)::text, ('Multifamiliar'::character varying)::text])))
);


--
-- Name: inmueble_edificacion_id_inmueble_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.inmueble_edificacion_id_inmueble_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: inmueble_edificacion_id_inmueble_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.inmueble_edificacion_id_inmueble_seq OWNED BY public.inmueble_edificacion.id_inmueble;


--
-- Name: inspeccion_campo; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inspeccion_campo (
    id_inspeccion integer NOT NULL,
    id_inspector integer NOT NULL,
    id_sitio integer NOT NULL,
    numero_ficha_control character varying(50) NOT NULL,
    fecha_hora_levantamiento timestamp without time zone NOT NULL,
    fecha_hora_sincronizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    nivel_riesgo character varying(20),
    estatus_caso character varying(30) DEFAULT 'PENDIENTE'::character varying,
    observaciones_generales text,
    tipo_levantamiento character varying(30) DEFAULT 'EDIFICACION_TERRENO'::character varying NOT NULL,
    CONSTRAINT inspeccion_campo_estatus_caso_check CHECK (((estatus_caso)::text = ANY (ARRAY[('PENDIENTE'::character varying)::text, ('EN_PROGRESO'::character varying)::text, ('COMPLETADO'::character varying)::text, ('CERRADO'::character varying)::text]))),
    CONSTRAINT inspeccion_campo_nivel_riesgo_general_check CHECK (((nivel_riesgo)::text = ANY (ARRAY[('Alto'::character varying)::text, ('Mediano'::character varying)::text, ('Bajo'::character varying)::text, ('Sin Riesgo'::character varying)::text]))),
    CONSTRAINT inspeccion_campo_tipo_levantamiento_check CHECK (((tipo_levantamiento)::text = ANY (ARRAY[('EDIFICACION_TERRENO'::character varying)::text, ('CUENCA_EOH'::character varying)::text])))
);


--
-- Name: inspeccion_campo_id_inspeccion_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.inspeccion_campo_id_inspeccion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: inspeccion_campo_id_inspeccion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.inspeccion_campo_id_inspeccion_seq OWNED BY public.inspeccion_campo.id_inspeccion;


--
-- Name: inspeccion_ciudadanos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inspeccion_ciudadanos (
    id_inspeccion integer NOT NULL,
    id_usuario integer NOT NULL,
    tipo_vinculo character varying(30) DEFAULT 'SOLICITANTE'::character varying NOT NULL,
    fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_ic_tipo_vinculo CHECK (((tipo_vinculo)::text = ANY (ARRAY[('PROPIETARIO'::character varying)::text, ('SOLICITANTE'::character varying)::text, ('COMUNIDAD'::character varying)::text, ('AFECTADO'::character varying)::text])))
);


--
-- Name: inspectores_imgrad; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inspectores_imgrad (
    id_inspector integer NOT NULL,
    id_usuario integer NOT NULL,
    codigo_credencial character varying(50) NOT NULL
);


--
-- Name: inspectores_imgrad_id_inspector_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.inspectores_imgrad_id_inspector_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: inspectores_imgrad_id_inspector_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.inspectores_imgrad_id_inspector_seq OWNED BY public.inspectores_imgrad.id_inspector;


--
-- Name: nucleo_familiar; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nucleo_familiar (
    id_nucleo integer NOT NULL,
    id_inmueble integer NOT NULL,
    numero_hogar integer DEFAULT 1,
    ingresos_totales_bs numeric(12,2) DEFAULT 0.00,
    ejecuta_actividad_economica boolean DEFAULT false,
    descripcion_actividad text
);


--
-- Name: nucleo_familiar_id_nucleo_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.nucleo_familiar_id_nucleo_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: nucleo_familiar_id_nucleo_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.nucleo_familiar_id_nucleo_seq OWNED BY public.nucleo_familiar.id_nucleo;


--
-- Name: ocupante_miembro_familiar; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ocupante_miembro_familiar (
    id_ocupante integer NOT NULL,
    id_nucleo integer NOT NULL,
    nombres character varying(100) NOT NULL,
    apellidos character varying(100) NOT NULL,
    cedula_identidad character varying(20),
    sexo character(1),
    fecha_nacimiento date,
    id_parentesco integer,
    tiempo_residencia_sector character varying(50),
    sabe_leer_escribir boolean DEFAULT true,
    id_nivel_instruccion integer,
    id_situacion_laboral integer,
    CONSTRAINT ocupante_miembro_familiar_sexo_check CHECK ((sexo = ANY (ARRAY['M'::bpchar, 'F'::bpchar])))
);


--
-- Name: ocupante_miembro_familiar_id_ocupante_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ocupante_miembro_familiar_id_ocupante_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ocupante_miembro_familiar_id_ocupante_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ocupante_miembro_familiar_id_ocupante_seq OWNED BY public.ocupante_miembro_familiar.id_ocupante;


--
-- Name: password_resets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.password_resets (
    id_reset integer NOT NULL,
    id_usuario integer NOT NULL,
    token_hash character varying(255) NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    usado boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: password_resets_id_reset_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.password_resets_id_reset_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: password_resets_id_reset_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.password_resets_id_reset_seq OWNED BY public.password_resets.id_reset;


--
-- Name: roles_sistema; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.roles_sistema (
    id_rol integer NOT NULL,
    nombre_rol character varying(50) NOT NULL,
    descripcion text
);


--
-- Name: roles_sistema_id_rol_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.roles_sistema_id_rol_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: roles_sistema_id_rol_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.roles_sistema_id_rol_seq OWNED BY public.roles_sistema.id_rol;


--
-- Name: sh_caracteristicas_obra; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sh_caracteristicas_obra (
    id_caracteristica integer NOT NULL,
    categoria character varying(100),
    codigo_caracteristica character varying(100),
    etiqueta character varying(255) NOT NULL
);


--
-- Name: sh_caracteristicas_obra_id_caracteristica_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.sh_caracteristicas_obra ALTER COLUMN id_caracteristica ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.sh_caracteristicas_obra_id_caracteristica_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: sh_catalogo_hallazgos_eoh; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sh_catalogo_hallazgos_eoh (
    id_hallazgo integer NOT NULL,
    categoria character varying(100),
    codigo_hallazgo character varying(100),
    etiqueta character varying(255) NOT NULL
);


--
-- Name: sh_catalogo_hallazgos_eoh_id_hallazgo_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.sh_catalogo_hallazgos_eoh ALTER COLUMN id_hallazgo ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.sh_catalogo_hallazgos_eoh_id_hallazgo_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: sh_cuencas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sh_cuencas (
    id integer NOT NULL,
    nombre character varying(150) NOT NULL,
    km2 numeric(12,4),
    has numeric(12,4)
);


--
-- Name: sh_cuencas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sh_cuencas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sh_cuencas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sh_cuencas_id_seq OWNED BY public.sh_cuencas.id;


--
-- Name: sh_inspeccion_eoh; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sh_inspeccion_eoh (
    id_inspeccion integer NOT NULL,
    subcuenca_id integer,
    cod_n_origen integer,
    coor_utm_n numeric(10,2) NOT NULL,
    coor_utm_e numeric(10,2) NOT NULL,
    huso integer DEFAULT 19 NOT NULL,
    altura_msnm numeric(8,2),
    tiempo_inspeccion_hrs numeric(5,2),
    centro_poblado character varying(255),
    altura_prom_vegetacion_m numeric(6,2),
    nivel_contaminacion character varying(50),
    nivel_colmatacion_frontal character varying(10),
    nivel_colmatacion_corte character varying(10),
    prueba_mortero character varying(50),
    ruta_boceto_url text,
    obs_entorno_fisico text,
    obs_metodologia text,
    fecha_transcripcion timestamp without time zone,
    altura_m numeric(12,2),
    base_m numeric(12,2),
    ancho_m numeric(12,2),
    longitud_m numeric(12,2),
    diametro_m numeric(12,2),
    area_m2 numeric(12,2),
    volumen_m3 numeric(12,2),
    CONSTRAINT chk_sh_eoh_colmatacion_corte CHECK (((nivel_colmatacion_corte IS NULL) OR ((nivel_colmatacion_corte)::text = ANY (ARRAY[('A'::character varying)::text, ('M'::character varying)::text, ('B'::character varying)::text, ('ALTO'::character varying)::text, ('MEDIO'::character varying)::text, ('BAJO'::character varying)::text])))),
    CONSTRAINT chk_sh_eoh_colmatacion_frontal CHECK (((nivel_colmatacion_frontal IS NULL) OR ((nivel_colmatacion_frontal)::text = ANY (ARRAY[('A'::character varying)::text, ('M'::character varying)::text, ('B'::character varying)::text, ('ALTO'::character varying)::text, ('MEDIO'::character varying)::text, ('BAJO'::character varying)::text]))))
);


--
-- Name: sh_inspeccion_eoh_hallazgos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sh_inspeccion_eoh_hallazgos (
    id_inspeccion integer NOT NULL,
    id_hallazgo integer NOT NULL
);


--
-- Name: sh_inspeccion_eoh_participantes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sh_inspeccion_eoh_participantes (
    id_participante integer NOT NULL,
    id_inspeccion integer NOT NULL,
    rol_participacion character varying(35) NOT NULL,
    nombre_completo character varying(150) NOT NULL,
    institucion character varying(150),
    telefono character varying(50),
    orden_en_ficha smallint DEFAULT 1 NOT NULL,
    CONSTRAINT chk_sh_part_rol CHECK (((rol_participacion)::text = ANY (ARRAY[('TECNICO_PRINCIPAL'::character varying)::text, ('TECNICO_APOYO'::character varying)::text, ('ORGANIZACION_PARTICIPANTE'::character varying)::text])))
);


--
-- Name: sh_inspeccion_eoh_participantes_id_participante_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sh_inspeccion_eoh_participantes_id_participante_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sh_inspeccion_eoh_participantes_id_participante_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sh_inspeccion_eoh_participantes_id_participante_seq OWNED BY public.sh_inspeccion_eoh_participantes.id_participante;


--
-- Name: sh_obra; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sh_obra (
    id_obra integer NOT NULL,
    nombre_obra character varying(255) NOT NULL,
    anio_construido integer,
    observaciones_obra text
);


--
-- Name: sh_obra_caract_obra; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sh_obra_caract_obra (
    id_obra integer NOT NULL,
    id_caracteristica integer NOT NULL,
    cantidad numeric(12,2)
);


--
-- Name: sh_obra_id_obra_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.sh_obra ALTER COLUMN id_obra ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.sh_obra_id_obra_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: sh_subcuencas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sh_subcuencas (
    id integer NOT NULL,
    cuenca_id integer NOT NULL,
    codigo character varying(50),
    nombre character varying(150) NOT NULL,
    abreviatura character varying(30),
    km2 numeric(12,4),
    has numeric(12,4)
);


--
-- Name: sh_subcuencas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sh_subcuencas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sh_subcuencas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sh_subcuencas_id_seq OWNED BY public.sh_subcuencas.id;


--
-- Name: sitio_fisico_inspeccionado; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sitio_fisico_inspeccionado (
    id_sitio integer NOT NULL,
    id_ubicacion integer NOT NULL,
    cod_edo character varying(10) NOT NULL,
    cod_mun character varying(10) NOT NULL,
    cod_prr character varying(10) NOT NULL,
    cod_sect character varying(10) NOT NULL,
    cod_amb character varying(10),
    cod_manz character varying(10),
    cod_par character varying(10),
    cod_sbp character varying(10),
    cod_niv character varying(10),
    cod_und character varying(10),
    latitud numeric(10,8),
    longitud numeric(11,8),
    geom_postgis public.geometry(Point,4326),
    sector_referencial character varying(150),
    referencia_ubicacion text,
    coor_utm_e numeric(10,2),
    coor_utm_n numeric(10,2),
    huso integer DEFAULT 19,
    CONSTRAINT chk_sitio_huso_valido CHECK (((huso IS NULL) OR ((huso >= 1) AND (huso <= 60))))
);


--
-- Name: sitio_fisico_inspeccionado_id_sitio_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sitio_fisico_inspeccionado_id_sitio_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sitio_fisico_inspeccionado_id_sitio_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sitio_fisico_inspeccionado_id_sitio_seq OWNED BY public.sitio_fisico_inspeccionado.id_sitio;


--
-- Name: solicitudes_ciudadanas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.solicitudes_ciudadanas (
    id_solicitud integer NOT NULL,
    id_usuario integer NOT NULL,
    id_inspeccion integer,
    tipo_solicitud character varying(50),
    descripcion text NOT NULL,
    estatus character varying(30) DEFAULT 'RECIBIDO'::character varying,
    fecha_hora_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT solicitudes_ciudadanas_estatus_check CHECK (((estatus)::text = ANY (ARRAY[('RECIBIDO'::character varying)::text, ('EN_REVISION'::character varying)::text, ('DERIVADO_INSPECCION'::character varying)::text, ('CERRADO'::character varying)::text]))),
    CONSTRAINT solicitudes_ciudadanas_tipo_solicitud_check CHECK (((tipo_solicitud)::text = ANY (ARRAY[('Petición'::character varying)::text, ('Queja'::character varying)::text, ('Reclamo'::character varying)::text, ('Sugerencia'::character varying)::text, ('Reporte de Riesgo'::character varying)::text])))
);


--
-- Name: solicitudes_ciudadanas_id_solicitud_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.solicitudes_ciudadanas_id_solicitud_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: solicitudes_ciudadanas_id_solicitud_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.solicitudes_ciudadanas_id_solicitud_seq OWNED BY public.solicitudes_ciudadanas.id_solicitud;


--
-- Name: terreno_condiciones_fisicas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.terreno_condiciones_fisicas (
    id_terreno_condicion integer NOT NULL,
    id_inmueble integer NOT NULL,
    talud_borde boolean DEFAULT false,
    talud_sobre boolean DEFAULT false,
    talud_pie boolean DEFAULT false,
    botes_agua boolean DEFAULT false,
    terreno_saturado boolean DEFAULT false,
    socavacion boolean DEFAULT false,
    procesos_erosivos boolean DEFAULT false,
    grietas_calles boolean DEFAULT false,
    arboles_inclinados boolean DEFAULT false,
    cauces_quebradas boolean DEFAULT false,
    botaderos_basura boolean DEFAULT false
);


--
-- Name: terreno_condiciones_fisicas_id_terreno_condicion_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.terreno_condiciones_fisicas_id_terreno_condicion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: terreno_condiciones_fisicas_id_terreno_condicion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.terreno_condiciones_fisicas_id_terreno_condicion_seq OWNED BY public.terreno_condiciones_fisicas.id_terreno_condicion;


--
-- Name: tmp_mapeo_ficha_obra; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tmp_mapeo_ficha_obra (
    cod_n bigint,
    id_obra integer,
    nombre_obra character varying(255)
);


--
-- Name: trazas_gps_recorrido; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.trazas_gps_recorrido (
    id_traza integer NOT NULL,
    id_inspector integer NOT NULL,
    latitud numeric(10,8) NOT NULL,
    longitud numeric(11,8) NOT NULL,
    fecha_hora_punto timestamp without time zone NOT NULL
);


--
-- Name: trazas_gps_recorrido_id_traza_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.trazas_gps_recorrido_id_traza_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: trazas_gps_recorrido_id_traza_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.trazas_gps_recorrido_id_traza_seq OWNED BY public.trazas_gps_recorrido.id_traza;


--
-- Name: ubicacion_territorial; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ubicacion_territorial (
    id_ubicacion integer NOT NULL,
    estado character varying(100) NOT NULL,
    municipio character varying(100) NOT NULL,
    parroquia character varying(100) NOT NULL,
    sector character varying(100) NOT NULL,
    urbanizacion_o_barrio character varying(150)
);


--
-- Name: ubicacion_territorial_id_ubicacion_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ubicacion_territorial_id_ubicacion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ubicacion_territorial_id_ubicacion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ubicacion_territorial_id_ubicacion_seq OWNED BY public.ubicacion_territorial.id_ubicacion;


--
-- Name: usuarios_sistema; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.usuarios_sistema (
    id_usuario integer NOT NULL,
    id_rol integer NOT NULL,
    cedula bigint NOT NULL,
    nombres character varying(100) NOT NULL,
    apellidos character varying(100) NOT NULL,
    correo_electronico character varying(150) NOT NULL,
    password_hash character varying(255) NOT NULL,
    estado_activo boolean DEFAULT true,
    verificado boolean DEFAULT false,
    telefono character varying(30)
);


--
-- Name: usuarios_sistema_id_usuario_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.usuarios_sistema_id_usuario_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: usuarios_sistema_id_usuario_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.usuarios_sistema_id_usuario_seq OWNED BY public.usuarios_sistema.id_usuario;


--
-- Name: catalogo_elementos_estructurales id_catalogo; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalogo_elementos_estructurales ALTER COLUMN id_catalogo SET DEFAULT nextval('public.catalogo_elementos_estructurales_id_catalogo_seq'::regclass);


--
-- Name: catalogo_niveles_instruccion id_catalogo; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalogo_niveles_instruccion ALTER COLUMN id_catalogo SET DEFAULT nextval('public.catalogo_niveles_instruccion_id_catalogo_seq'::regclass);


--
-- Name: catalogo_parentescos id_catalogo; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalogo_parentescos ALTER COLUMN id_catalogo SET DEFAULT nextval('public.catalogo_parentescos_id_catalogo_seq'::regclass);


--
-- Name: catalogo_situacion_laboral id_catalogo; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalogo_situacion_laboral ALTER COLUMN id_catalogo SET DEFAULT nextval('public.catalogo_situacion_laboral_id_catalogo_seq'::regclass);


--
-- Name: catalogo_tipos_pared id_catalogo; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalogo_tipos_pared ALTER COLUMN id_catalogo SET DEFAULT nextval('public.catalogo_tipos_pared_id_catalogo_seq'::regclass);


--
-- Name: catalogo_tipos_techo_entre_piso id_catalogo; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalogo_tipos_techo_entre_piso ALTER COLUMN id_catalogo SET DEFAULT nextval('public.catalogo_tipos_techo_entre_piso_id_catalogo_seq'::regclass);


--
-- Name: edificacion_tipologia_materiales id_tipologia; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.edificacion_tipologia_materiales ALTER COLUMN id_tipologia SET DEFAULT nextval('public.edificacion_tipologia_materiales_id_tipologia_seq'::regclass);


--
-- Name: inmueble_edificacion id_inmueble; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inmueble_edificacion ALTER COLUMN id_inmueble SET DEFAULT nextval('public.inmueble_edificacion_id_inmueble_seq'::regclass);


--
-- Name: inspeccion_campo id_inspeccion; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspeccion_campo ALTER COLUMN id_inspeccion SET DEFAULT nextval('public.inspeccion_campo_id_inspeccion_seq'::regclass);


--
-- Name: inspectores_imgrad id_inspector; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspectores_imgrad ALTER COLUMN id_inspector SET DEFAULT nextval('public.inspectores_imgrad_id_inspector_seq'::regclass);


--
-- Name: nucleo_familiar id_nucleo; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nucleo_familiar ALTER COLUMN id_nucleo SET DEFAULT nextval('public.nucleo_familiar_id_nucleo_seq'::regclass);


--
-- Name: ocupante_miembro_familiar id_ocupante; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocupante_miembro_familiar ALTER COLUMN id_ocupante SET DEFAULT nextval('public.ocupante_miembro_familiar_id_ocupante_seq'::regclass);


--
-- Name: password_resets id_reset; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.password_resets ALTER COLUMN id_reset SET DEFAULT nextval('public.password_resets_id_reset_seq'::regclass);


--
-- Name: roles_sistema id_rol; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles_sistema ALTER COLUMN id_rol SET DEFAULT nextval('public.roles_sistema_id_rol_seq'::regclass);


--
-- Name: sh_cuencas id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_cuencas ALTER COLUMN id SET DEFAULT nextval('public.sh_cuencas_id_seq'::regclass);


--
-- Name: sh_inspeccion_eoh_participantes id_participante; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_inspeccion_eoh_participantes ALTER COLUMN id_participante SET DEFAULT nextval('public.sh_inspeccion_eoh_participantes_id_participante_seq'::regclass);


--
-- Name: sh_subcuencas id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_subcuencas ALTER COLUMN id SET DEFAULT nextval('public.sh_subcuencas_id_seq'::regclass);


--
-- Name: sitio_fisico_inspeccionado id_sitio; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sitio_fisico_inspeccionado ALTER COLUMN id_sitio SET DEFAULT nextval('public.sitio_fisico_inspeccionado_id_sitio_seq'::regclass);


--
-- Name: solicitudes_ciudadanas id_solicitud; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.solicitudes_ciudadanas ALTER COLUMN id_solicitud SET DEFAULT nextval('public.solicitudes_ciudadanas_id_solicitud_seq'::regclass);


--
-- Name: terreno_condiciones_fisicas id_terreno_condicion; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.terreno_condiciones_fisicas ALTER COLUMN id_terreno_condicion SET DEFAULT nextval('public.terreno_condiciones_fisicas_id_terreno_condicion_seq'::regclass);


--
-- Name: trazas_gps_recorrido id_traza; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.trazas_gps_recorrido ALTER COLUMN id_traza SET DEFAULT nextval('public.trazas_gps_recorrido_id_traza_seq'::regclass);


--
-- Name: ubicacion_territorial id_ubicacion; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ubicacion_territorial ALTER COLUMN id_ubicacion SET DEFAULT nextval('public.ubicacion_territorial_id_ubicacion_seq'::regclass);


--
-- Name: usuarios_sistema id_usuario; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios_sistema ALTER COLUMN id_usuario SET DEFAULT nextval('public.usuarios_sistema_id_usuario_seq'::regclass);


--
-- Data for Name: catalogo_elementos_estructurales; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.catalogo_elementos_estructurales (id_catalogo, descripcion) FROM stdin;
1	Columnas de concreto armado
2	Vigas de concreto armado
3	Muros portantes
4	Estructura metálica
5	Puntales o soportes de madera
\.


--
-- Data for Name: catalogo_niveles_instruccion; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.catalogo_niveles_instruccion (id_catalogo, descripcion) FROM stdin;
1	Sin instrucción
2	Primaria incompleta
3	Primaria completa
4	Secundaria / Bachillerato incompleto
5	Secundaria / Bachillerato completo
6	Técnico superior universitario (TSU)
7	Universitario
8	Postgrado
\.


--
-- Data for Name: catalogo_parentescos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.catalogo_parentescos (id_catalogo, descripcion) FROM stdin;
1	Jefe / Jefa de hogar
2	Cónyuge / Pareja
3	Hijo / Hija
4	Padre / Madre
5	Hermano / Hermana
6	Otro familiar
7	No familiar
\.


--
-- Data for Name: catalogo_situacion_laboral; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.catalogo_situacion_laboral (id_catalogo, descripcion) FROM stdin;
1	Empleado fijo
2	Empleado contratado / Temporal
3	Trabajador por cuenta propia (Independiente)
4	Desempleado
5	Jubilado / Pensionado
6	Estudiante
7	Hogar / Labores del hogar
\.


--
-- Data for Name: catalogo_tipos_pared; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.catalogo_tipos_pared (id_catalogo, descripcion) FROM stdin;
1	Bloque de arcilla
2	Bloque de concreto
3	Bahareque tradicional
4	Madera
5	Zinc o lámina metálica
6	Prefabricado / Panel liviano
7	Tapia o adobe
\.


--
-- Data for Name: catalogo_tipos_techo_entre_piso; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.catalogo_tipos_techo_entre_piso (id_catalogo, descripcion) FROM stdin;
1	Placa de concreto armado
2	Acerolit o lámina metálica
3	Teja criolla sobre madera / machihembrado
4	Zinc
5	Asbesto
6	Plástico o material provisional
\.


--
-- Data for Name: edificacion_tipologia_materiales; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.edificacion_tipologia_materiales (id_tipologia, id_inmueble, id_material_pared, id_material_techo, id_material_entrepiso, danos_columnas_vigas, grietas_diagonales, humedad_severa, columna_corta) FROM stdin;
\.


--
-- Data for Name: inmueble_edificacion; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.inmueble_edificacion (id_inmueble, id_inspeccion, tipo_ocupacion, cantidad_pisos, cantidad_personas, cantidad_familias) FROM stdin;
\.


--
-- Data for Name: inspeccion_campo; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.inspeccion_campo (id_inspeccion, id_inspector, id_sitio, numero_ficha_control, fecha_hora_levantamiento, fecha_hora_sincronizacion, nivel_riesgo, estatus_caso, observaciones_generales, tipo_levantamiento) FROM stdin;
111	1	122	FICHA-TORRES-01	2026-12-07 17:38:33.240168	2026-12-07 17:38:33.240168	Alto	PENDIENTE	\N	EDIFICACION_TERRENO
112	1	123	FICHA-TORRES-02	2026-12-07 17:38:33.240168	2026-12-07 17:38:33.240168	Alto	PENDIENTE	\N	EDIFICACION_TERRENO
113	1	124	FICHA-TORRES-03	2026-12-07 17:38:33.240168	2026-12-07 17:38:33.240168	Mediano	PENDIENTE	\N	EDIFICACION_TERRENO
114	1	125	FICHA-TORRES-04	2026-12-07 17:38:33.240168	2026-12-07 17:38:33.240168	Mediano	PENDIENTE	\N	EDIFICACION_TERRENO
115	1	126	FICHA-TORRES-05	2026-12-07 17:38:33.240168	2026-12-07 17:38:33.240168	Bajo	PENDIENTE	\N	EDIFICACION_TERRENO
116	1	127	FICHA-TORRES-06	2026-12-07 17:38:33.240168	2026-12-07 17:38:33.240168	Bajo	PENDIENTE	\N	EDIFICACION_TERRENO
117	1	128	FICHA-TORRES-07	2026-12-07 17:38:33.240168	2026-12-07 17:38:33.240168	Sin Riesgo	PENDIENTE	\N	EDIFICACION_TERRENO
118	1	129	FICHA-TORRES-08	2026-12-07 17:38:33.240168	2026-12-07 17:38:33.240168	Sin Riesgo	PENDIENTE	\N	EDIFICACION_TERRENO
\.


--
-- Data for Name: inspeccion_ciudadanos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.inspeccion_ciudadanos (id_inspeccion, id_usuario, tipo_vinculo, fecha_registro) FROM stdin;
\.


--
-- Data for Name: inspectores_imgrad; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.inspectores_imgrad (id_inspector, id_usuario, codigo_credencial) FROM stdin;
1	3	SH-INSP-0003
2	4	SH-INSP-0004
3	5	SH-INSP-0005
4	6	SH-INSP-0006
5	7	SH-INSP-0007
6	8	SH-INSP-0008
7	9	SH-INSP-0009
8	10	SH-INSP-0010
9	11	SH-INSP-0011
10	12	SH-INSP-0012
11	13	SH-INSP-0013
\.


--
-- Data for Name: nucleo_familiar; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.nucleo_familiar (id_nucleo, id_inmueble, numero_hogar, ingresos_totales_bs, ejecuta_actividad_economica, descripcion_actividad) FROM stdin;
\.


--
-- Data for Name: ocupante_miembro_familiar; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ocupante_miembro_familiar (id_ocupante, id_nucleo, nombres, apellidos, cedula_identidad, sexo, fecha_nacimiento, id_parentesco, tiempo_residencia_sector, sabe_leer_escribir, id_nivel_instruccion, id_situacion_laboral) FROM stdin;
\.


--
-- Data for Name: password_resets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.password_resets (id_reset, id_usuario, token_hash, expires_at, usado, created_at) FROM stdin;
6	2	9ec4732c8802db02b86eb3ec1476b377b1f24e90ee24ca69fb02ab85eeb99357	2026-10-15 00:13:55.216+00	t	2026-10-14 04:13:55.218943+00
7	2	0e4fe924634f0fa7995d97388e0c3a07dba88ae74ab3bf50d6c245435893fb07	2026-10-16 23:11:22.419+00	f	2026-10-17 02:11:22.42067+00
8	2	54bc53da40505c3bdf7fb937d4b2cbcef912264af174a6284d44caf1b0688385	2026-10-16 23:14:18.18+00	f	2026-10-17 02:14:18.181723+00
9	2	cf6b2ea6d4fe1186b416708f5722109e32ef2bcdcfe0992b1bb70aed9b680e0e	2026-10-16 23:44:10.066+00	f	2026-10-17 02:44:10.069068+00
10	2	bde4645791f6beebba26e9077e52dd0ef9c7cdffb9827eefd0e7daf2275f3379	2026-10-16 23:44:56.749+00	f	2026-10-17 02:44:56.750454+00
11	2	2767c4ea3e107398a82eac76e5d0ecf3e3a9dca41205a863975a2bd7679ed477	2026-10-16 23:53:42.161+00	f	2026-10-17 02:53:42.164797+00
12	2	55a6cedd8f13b2ed816c6c7378d0eac0e30cf19f528ccd6e53f2f9332030b13f	2026-10-16 23:57:07.483+00	f	2026-10-17 02:57:07.48541+00
13	2	82c50a56460778f3116dd8d5605db9838092e64bd5fcd40c984699d6dbfce3df	2026-10-17 00:00:28.261+00	f	2026-10-17 03:00:28.262053+00
14	2	8612e58777c9c01386209eb35aaccb2eb907d5dfb6f752e48536686033bcaebf	2026-10-17 00:08:08.885+00	f	2026-10-17 03:08:08.887282+00
15	2	ca3b18a482c2696ecea77e07240ac9e6fd99d3f44a6897c5768bccf7b2e11196	2026-10-17 00:37:27.728+00	f	2026-10-17 03:37:27.729788+00
16	2	29aef2ceeabafb3f741efd1fd99611be9f087d1970bacae4847aa396d4b1da25	2026-10-17 00:40:52.786+00	f	2026-10-17 03:40:52.7867+00
17	2	dc59ab54235f5b78f3dc82daf9bea0423224b51a61c0110b951e8f8fa37daa0a	2026-10-17 04:50:39.754+00	t	2026-10-17 03:50:39.75667+00
18	2	f1695f6fb159ce8a3248612ae27e5334e5a69218540b72eeb0362d84adbdae1a	2026-10-17 04:51:35.891+00	t	2026-10-17 03:51:35.893753+00
\.


--
-- Data for Name: roles_sistema; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.roles_sistema (id_rol, nombre_rol, descripcion) FROM stdin;
1	ADMIN	Administrador general con privilegios absolutos sobre el sistema y gestión de personal.
2	INSPECTOR	Personal técnico operativo autorizado para levantamientos en campo mediante app Android.
3	USUARIO	Usuario institucional interno con permisos de consulta y generación de reportes.
4	CIUDADANO	Ciudadano registrado para el envío de solicitudes, reportes de riesgo y seguimiento de PQRS.
5	INSPECTOR_SH	Inspector o técnico de campo proveniente de SIGHIL (evaluación de obras hidráulicas y quebradas)
7	ADMIN_SH	Administrador o coordinador del módulo hidráulico y de quebradas (SIGHIL)
8	USUARIO_SH	Ciudadano o usuario final que consulta y sigue el estado de casos hidráulicos/quebradas
\.


--
-- Data for Name: sh_caracteristicas_obra; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sh_caracteristicas_obra (id_caracteristica, categoria, codigo_caracteristica, etiqueta) FROM stdin;
1	ELEMENTOS CONSTRUCCION	tipo_obra__con_arm	CONCRETO ARMADO
2	ELEMENTOS CONSTRUCCION	tipo_obra__con_prefab	CONCRETO PREFABRICADO
3	ELEMENTOS CONSTRUCCION	tipo_obra__con_cicl	CONCRETO CICLÓPEO
4	ELEMENTOS CONSTRUCCION	tipo_obra__ace_estruc	ACERO ESTRUCTURAL
5	ELEMENTOS CONSTRUCCION	tipo_obra__mampos	MAMPOSTERÍA
6	ELEMENTOS CONSTRUCCION	tipo_obra__madera	MADERA
7	ELEMENTOS CONSTRUCCION	tipo_obra__piedra	PIEDRA
8	ELEMENTOS CONSTRUCCION	tipo_obra__gavion	GAVIÓN
9	ELEMENTOS CONSTRUCCION	tipo_obra__tierra	TIERRA
10	CLASIFICACION OBRA	tipo_obra__capta	CAPTACIÓN
11	CLASIFICACION OBRA	tipo_obra__transp	TRANSPORTE
12	CLASIFICACION OBRA	tipo_obra__con_regu	CONTROL Y REGULACIÓN
13	CLASIFICACION OBRA	tipo_obra__distri	DISTRIBUCIÓN
14	CLASIFICACION OBRA	tipo_obra__reco	RECOLECCIÓN
15	CLASIFICACION OBRA	tipo_obra__trata	TRATAMIENTO
16	CLASIFICACION OBRA	tipo_obra__pro_mejo	PROTECCIÓN Y MEJORAS
17	CLASIFICACION OBRA	tipo_obra__trans_ene	TRANSFORMACIÓN DE ENERGÍA
18	FUNCION OBRA	tipo_obra__conten	CONTENCIÓN
19	FUNCION OBRA	tipo_obra__conduc	CONDUCCIÓN
20	FUNCION OBRA	tipo_obra__toma	TOMA
21	FUNCION OBRA	tipo_obra__con_flu	CONTROL FLUVIAL
22	FUNCION OBRA	tipo_obra__evacu	EVACUACIÓN
23	FUNCION OBRA	tipo_obra__espe	ESPECIALES
24	FUNCION OBRA	tipo_obra__drp	DIMENSIONES DE ROCAS DE PRÉSTAMO
25	FUNCION OBRA	tipo_obra__omc	OTROS MATERIALES CONSTRUCTIVOS
26	DISEÑO DE DIQUE	carac_obra__diseno_obra	GRAVEDAD
27	DISEÑO DE DIQUE	carac_obra__diseno_obra	ARCO
28	DISEÑO DE DIQUE	carac_obra__diseno_obra	CONTRAFUERTE
29	DISEÑO DE DIQUE	carac_obra__diseno_obra	MATERIALES SUELTOS
30	TIPO DE DIQUE	carac_obra__tipo_dique	VENTANA
31	TIPO DE DIQUE	carac_obra__tipo_dique	RANURA
32	TIPO DE DIQUE	carac_obra__tipo_dique	ENREJADO
33	TIPO DE DIQUE	carac_obra__tipo_dique	RASTRILLO
34	TIPO MURO	carac_obra__tipo_muro	HINCADO
35	TIPO MURO	carac_obra__tipo_muro	ANCLADO
36	TIPO MURO	carac_obra__tipo_muro	CONTRA FUERTE
37	TIPO MURO	carac_obra__tipo_muro	GRAVEDAD ARMADO
38	TIPO MURO	carac_obra__tipo_muro	GRAVEDAD
39	TIPO DE DESCANSO	carac_obra__tipo_descanso	PIE
40	TIPO DE DESCANSO	carac_obra__tipo_descanso	CORTE Y RELLENO
41	TIPO DE DESCANSO	carac_obra__tipo_descanso	CORTE BANQUETA
42	VERTEDEROS	carac_obra__vertederos	SIMPLE
43	VERTEDEROS	carac_obra__vertederos	MÚLTIPLE
44	VERTEDEROS	carac_obra__vertederos	MULTIPLE
45	CANALES	carac_obra__disenos__canales__rectangular	RECTANGULAR
46	CANALES	carac_obra__disenos__canales__trapezoidal	TRAPEZOIDAL
47	CANALES	carac_obra__disenos__canales__triangular	TRIANGULAR
48	CANALES	carac_obra__otros_canales	EMBAULADO
49	CANALES	carac_obra__otros_canales	OTROS DISEÑOS DE CANALES
50	DIQUES - CERRADOS	carac_obra__disenos__diques_cerrados__rectangular	RECTANGULAR
51	DIQUES - CERRADOS	carac_obra__disenos__diques_cerrados__trapezoidal	TRAPEZOIDAL
52	DIQUES - CERRADOS	carac_obra__disenos__diques_cerrados__circular	CIRCULAR
53	DIQUES - ABIERTOS	carac_obra__disenos__diques_abiertos__ranura	RANURA
54	DIQUES - ABIERTOS	carac_obra__disenos__diques_abiertos__rastrillo	RASTRILLO
55	DIQUES - ABIERTOS	carac_obra__disenos__diques_abiertos__enrejado	ENREJADO
56	ESTRUCTURAS AUXILIARES	carac_obra__mechi	MECHINALES
57	ESTRUCTURAS AUXILIARES	carac_obra__disp_ener	DISIPADOR DE ENERGÍA
58	ESTRUCTURAS AUXILIARES	carac_obra__malla_cont	MALLA DE CONTENCIÓN
59	ESTRUCTURAS AUXILIARES	carac_obra__alivi	ALIVIADEROS
60	ESTRUCTURAS AUXILIARES	carac_obra__peine_debas	PEINE DE DESBASTE
61	ESTRUCTURAS AUXILIARES	carac_obra__contradic	CONTRADIQUE
62	ESTRUCTURAS AUXILIARES	carac_obra__espigo	ESPIGONES
63	ESTRUCTURAS AUXILIARES	carac_obra__enroca	ENROCADO
\.


--
-- Data for Name: sh_catalogo_hallazgos_eoh; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sh_catalogo_hallazgos_eoh (id_hallazgo, categoria, codigo_hallazgo, etiqueta) FROM stdin;
1	COBERTURA VEGETAL	ent_fisi__arboreo	ARBOREO
2	COBERTURA VEGETAL	ent_fisi__arbustivos	ARBUSTIVOS
3	COBERTURA VEGETAL	ent_fisi__herbaceos	HERBACEOS
4	COBERTURA VEGETAL	ent_fisi__area_cult	AREA DE CULTIVO
5	COBERTURA VEGETAL	ent_fisi__sue_des	SUELOS DESNUDOS
6	COBERTURA VEGETAL	ent_fisi__area_ocu	AREA OCUPADA
7	RETIRO CUERPO AGUA	retiro_ocupada	AREA DE PROTECCION OCUPADA
8	RETIRO CUERPO AGUA	retiro_15m	AREA DE PROTECCION 15 M
9	RETIRO CUERPO AGUA	retiro_80m	AREA DE PROTECCION 80 M
10	RETIRO CUERPO AGUA	retiro_100m	AREA DE PROTECCION 100 M
11	FACTORES CONTAMINANTES	ent_fisi__agu_neg	AGUAS NEGRAS
12	FACTORES CONTAMINANTES	ent_fisi__escom	ESCOMBROS
13	FACTORES CONTAMINANTES	ent_fisi__basura	BASURA
14	FACTORES CONTAMINANTES	ent_fisi__resi_fore	RESIDUOS FORESTALES
15	FACTORES CONTAMINANTES	ent_fisi__prese_arbol_caido	PRESENCIA DE ARBOLES CAIDOS
16	ALTERACIONES CAUCE	ent_fisi__soca_marge	SOCAVACION DE LOS MARGENES
17	ALTERACIONES CAUCE	ent_fisi__flujo_turbu	FLUJOS TURBULENTOS
18	ALTERACIONES CAUCE	ent_fisi__sedim	SEDIMENTOS
19	ALTERACIONES CAUCE	ent_fisi__rocas	ROCAS
20	PRESENCIA VIVIENDAS	ent_fisi__a_la_mar	A LAS MARGENES
21	PRESENCIA VIVIENDAS	ent_fisi__dentro_cause	DENTRO DEL CAUCE
22	USOS SUELO	ent_fisi__agri	AGRICOLA
23	USOS SUELO	ent_fisi__indus	INDUSTRIAS
24	USOS SUELO	ent_fisi__comer	COMERCIOS
25	USOS SUELO	ent_fisi__urban	URBANA
26	VARIACION REGIMEN	variacion_permanente	R. PERMANENTE
27	VARIACION REGIMEN	variacion_intermitente	R. INTERMITENTE
28	VARIACION REGIMEN	variacion_efimero	R. EFIMERO
29	DAÑO ESTRUCTURAL	daños_estruc__ex_ace_su	EXPOSICION DEL ACERO SUPERFICIAL
30	DAÑO ESTRUCTURAL	daños_estruc__ero_estruc_inter	EROSION DE ESTRUCTURA INTERNA
31	DAÑO ESTRUCTURAL	daños_estruc__ero_cober_inter	EROSION DE COBERTURA INTERNO
32	DAÑO ESTRUCTURAL	daños_estruc__def_exce_alza	DEFORMACION EXCESIVA DEL ALZADO
33	DAÑO ESTRUCTURAL	daños_estruc__efec_sismi	EFECTO SISMICO
34	DAÑO ESTRUCTURAL	daños_estruc__desli_exter	DESLIZAMIENTO EXTERNO
35	DAÑO ESTRUCTURAL	daños_estruc__ruptu_fricc	RUPTURA POR FRICCION
36	DAÑO ESTRUCTURAL	daños_estruc__despla_profu	DESPLAZAMIENTO PROFUNDO
37	DAÑO ESTRUCTURAL	daños_estruc__desliza	DESLIZAMIENTO
38	DAÑO ESTRUCTURAL	daños_estruc__desplaza	DESPLAZAMIENTO
39	DAÑO ESTRUCTURAL	daños_estruc__sobre_paso	SOBRE PASO
40	DAÑO ESTRUCTURAL	daños_estruc__vuelco	VUELCO
41	DAÑO VISIBLE	daños_visivles__rup_es_cort	RUPTURA POR ESFUERZO CORTANTE
42	DAÑO VISIBLE	daños_visivles__rup_falla_cort	RUPTURA POR FALLA DE SOLAPE
43	DAÑO VISIBLE	daños_visivles__rup_esfu_raspan	RUPTURA POR ESFUERZO RASANTE
44	DAÑO VISIBLE	daños_visivles__fisu_capa_concre	FISURA EN LA CAPA DE CONCRETO
45	DAÑO VISIBLE	daños_visivles__super_giro_exce	SUPERFICIAL GIRO EXCESIVO
46	DAÑO VISIBLE	daños_visivles__eroci_superfi	EROSION DE SUPERFICIE
47	DAÑO VISIBLE	daños_visivles__socava_base	SOCAVACION DE LA BASE
48	DAÑO VISIBLE	daños_visivles__discon_concre	DISCONTINUIDAD DEL CONCRETO
49	DAÑO VISIBLE	daños_visivles__figu_exce	FISURACION EXCESIVA
50	DAÑO VISIBLE	daños_visivles__colma	COLMATADA
51	DAÑO VISIBLE	daños_visivles__carca	CARCAVAS
52	DAÑO VISIBLE	daños_visivles__asenta	ASENTAMIENTO
53	DAÑO FUNCIONAL	daños_funci__gene_duct	GENERACION DE DUCTOS
54	DAÑO FUNCIONAL	daños_funci__frac_comp	FRACTURAS DE COMPUERTAS
55	DAÑO FUNCIONAL	daños_funci__obst_alivi	OBSTRUCCION DE ALIVIADEROS
56	DAÑO FUNCIONAL	daños_funci__perme_cober_inter	PERMEABILIDAD DE COBERTURA INTERNA
57	DAÑO FUNCIONAL	daños_funci__sedi_alt_max_obra	SEDIMENTO A ALTURA MAXIMA DE LA OBRA
58	DAÑO FUNCIONAL	daños_funci__infil	INFILTRACION
59	DAÑO CONCRETO	daños_concr__desag	DESAGREGACION
60	DAÑO CONCRETO	daños_concr__disgr	DISGREGACION
61	DAÑO CONCRETO	daños_concr__cavit	CAVITACION
62	DAÑO ACERO	daños_acero__oxida	OXIDACION
63	DAÑO ACERO	daños_acero__corro	CORROSION
64	DAÑO ACERO	daños_acero__defor	DEFORMACION
\.


--
-- Data for Name: sh_cuencas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sh_cuencas (id, nombre, km2, has) FROM stdin;
1	GUAIRE	287.5800	28649.0000
2	TACAGUA	85.0600	8504.0000
\.


--
-- Data for Name: sh_inspeccion_eoh; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sh_inspeccion_eoh (id_inspeccion, subcuenca_id, cod_n_origen, coor_utm_n, coor_utm_e, huso, altura_msnm, tiempo_inspeccion_hrs, centro_poblado, altura_prom_vegetacion_m, nivel_contaminacion, nivel_colmatacion_frontal, nivel_colmatacion_corte, prueba_mortero, ruta_boceto_url, obs_entorno_fisico, obs_metodologia, fecha_transcripcion, altura_m, base_m, ancho_m, longitud_m, diametro_m, area_m2, volumen_m3) FROM stdin;
\.


--
-- Data for Name: sh_inspeccion_eoh_hallazgos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sh_inspeccion_eoh_hallazgos (id_inspeccion, id_hallazgo) FROM stdin;
\.


--
-- Data for Name: sh_inspeccion_eoh_participantes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sh_inspeccion_eoh_participantes (id_participante, id_inspeccion, rol_participacion, nombre_completo, institucion, telefono, orden_en_ficha) FROM stdin;
\.


--
-- Data for Name: sh_obra; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sh_obra (id_obra, nombre_obra, anio_construido, observaciones_obra) FROM stdin;
1	19 DE ABRIL	20	\N
2	ANDI APARICIO	10	\N
3	ASNO	20	confluencia entre el asno y quebrada genobeva
4	B-01	20	\N
5	CAROATA	30	posee muro de encausamiento para el control de crecida\n---\npresenta desecho solido a las margenes producido por la erosion
6	COLA DE PATO	45	conduce el caudal de la quebrada por debajo de la vialidad\n---\npasa por debajo de la vivienda de la señora marisela suarez
7	DESARENADOR LA CEBOLLA	26	espacio de desarenador\nobra auxiliar de rasaltos hidraulicos tiene un daño por desagresacion en el concreto
8	EL AMBULATORIO	20	sus aguas son recolectada por una alcantarilla y converge con la torrentera los cedritos
9	EL DESPERTAR	12	\N
10	EL FUTURO	20	continuacion de los disipadores de energia aguas arribas
11	EL LIMON	\N	\N
12	EL PUENTE	\N	\N
13	EMBAULADO PORVENIR CON MANUELITA	60	-colector tipo turbina con rejilla,canaletas laterales en la escalera principal\nficha fisica indica tener aliviaderos pero no dice cantidad
14	ERIKA	15	resalto hidraulico
15	ESCALERA A-1	20	\N
16	ESCALERA B	20	canal de agua tipo cuneta
17	ESCALERA JOSÉ FÉLIX RIBAS	10	\N
18	FEDERICO QUIROZ	\N	-ruptura de uno de los muros por un arbol.\n-tuberia rota en algun punto, ya que filtra ag
19	G-9	20	\N
20	GUAIRE	\N	cuneta rectangular adyacente a la escalera 7 descarga en la calle apure.\nsección de la obra discontinua, sin forma definida en todo el tramo
21	JUAN TERAN	40	A NIVEL DE COLUMNA TIENE PERDIDA DEL REVESTIMIENTO Y SE PUEDE OBSERVAR CARBONATACION A NIVEL DE LOS ESTRIBOS
22	LA SHELL	20	\N
23	LAS VIRGENES	20	ausencias de las rejas tipo turbina y es un punto de confluencia de varias canalizaciones
24	LA TORRENTERA E	10	\N
25	LEPD7 TORRENTERA ENTERA	60	\N
26	LIMON	\N	\N
27	LOS CEDROS	10	\N
28	LOS MOCHOS	\N	\N
29	MANGA JOVA	\N	CAVITACIÓN Y EROSIÓN DE LOSAS
30	MANGAS JOBAS	15	tuberia de pvc que tiene la funcion de conducir el agua hasta llegar al rio tacagua\ntubo de pvc
31	MANZANA 1	\N	\N
32	MANZANA 5	\N	\N
33	MARIANO GARCIA	\N	\N
34	QUEBRADA	\N	disipadores de 20cm.\nlongitud 50m de obra de alli en adelante es tipo cuneta\n---\nlos disipadores miden 1.50m
35	QUEBRADA AGUA SALADA	15	FRACTURAS EN LOSA DE TECHO,COLMATACIÓN
36	QUEBRADA ANAUCO	\N	FISURAS EN LOS MUROS\n---\nOBRA HIDRAULICA CON MUROS COLAPSADOS
37	QUEBRADA CARABALLO	\N	\N
38	QUEBRADA CAROATA	0	HUNDIMIENTO EN LAS LOSAS DE PISO DE DEL EDIFICIO DESLIZAMIENTO PROGRESIVO HACIA LA QDA. PERDIDA DE MATERIAL ESTRUCUTURAL EN LAS LOSAS DE A OBRA HIDRAULICA,SOCAVACIÓN DE LA LOSA.\nCACNALIZACIÓN AFECTADA POR RUPTURAS EN LAS OBRAS.
39	QUEBRADA CHACAITO	15	LA OBRA HIDRAULICA PRESENTA FRACTURAS EN MUROS Y LOSA.\nUN MUTO ANCLADO SOPORTA EL TALUD DERECHO (aG aRRIBAS)
40	QUEBRADA COTIZA	30	el embaulado inicia a la altura del puente cotiza, mientras que dese ese punto hacia aguas arriba la quebrada se encuentra en un cace natural\ndurante el recorrido se observaron 10 alcantarillas sobre la losa de techo embaulado
41	QUEBRADA EL CARMEN	\N	\N
42	QUEBRADA EL CEDRO	\N	-posee un espacio rectagular en la izquierda,sentido aguas abajo. - perdida de material estructural. -par de unn sistema que pasa por debajo de vialidad.
43	QUEBRADA EL ENCANTO	10	el embaulamiento solo esta en los primero  236 mts de la totalidad
44	QUEBRADA EL LIMON	\N	losa de piso esta deformada\n---\nsus muros miden alrededor de 1.5m, de esa altura sigue subiendo en ladrillo rojo alrededo
45	QUEBRADA EL POLVORIN	0	OBRA DEBAJO DE VIVIENDAS.
46	QUEBRADA EL ROSARIO	15	FRACTURAS Y EROSIÓN EN LOS MUROS Y LA LOSA\n---\nOBRA HIDRAULICA PRESENTA HISTORICO DE OBSTRUCCIÓN.
47	QUEBRADA GAMBOA	\N	DISTRIBUCIÓN CONTROLABA
48	QUEBRADA LA CHIQUINQUIRA	20	LIMPIEZA EN TRAMOS PARA EVITAR OBSTRUCCION SECCIONES DEL EMBAULADO SE ESCONDEN DEBAJO DE LAS VIVIENDAS.\n---\nSE PERDIO LA SECCION DEL EMBAULADO EN EL TRAMO PUNTO DE CONFLUENCIA CON OTRO AFLUENTE tUBERIA DE ASBESTO SE ENCUENTRA OBSTRUIDA EN UN PUNTO,TENIENDO COMO CONSECUENCIA QUE LAS AGUAS FLUYEN SOBRE EL EMBAULADO.
49	QUEBRADA LAS CUMBRE	40	\N
50	QUEBRADA LA SHELL	60	presenta desagregacion en daños del concreto.
51	QUEBRADA MACARAO	30	es un embaulado abierto con descarga de agua servida fuera de la obra hidráulica\nse encuentra una seccion erosionada y presentaq ruptura en el embaulado por desplazamiento y ruptura de la capa de concreto
52	QUEBRADA MACAYAPA	\N	FISURAS EN LA LOSA DE TECHO.\n---\nGRIETAS EN LA LOS MUROS.
53	QUEBRADA MARIPEREZ	\N	CAVITACION Y EROSION EN LOS MUROS Y LOSA DE PISO (OBSERVADO DESDE REJILLAS DE LIMPIEZA)\n---\nEL TRAMO DE LA OBRA HIDRAULICA SE POSICIONA DEBAJO DE LA VIVIENDA.
54	QUEBRADA MOROCHITO RODRIGUEZ	\N	OBRA HIDRAULICA CON DIRLTACIONES Y FRACTURAS EN VARIOS SECTORES DEL TRAMO.\n---\npendiente de 6mts erosión en la base
55	QUEBRADA SAN FRANCISCO	10	EXISTE 20 DISIPADORES DE ENERGIA UBICADO EN LA OBRA RECTANGUALR Y 7 EN LA OBRA TRAPEZOIDAL
56	SAN ANTONIO	40	se encuentra en las adyacencias una escalera con fuerte pendiente
57	SAN FRANCISCO	40	esta comprendida por 20 escalones de descanso y posteriormente de 7 escalones para un total de 28
58	SAN NICOLAS	10	se encuentra adyacent6e a una escalera y se une aql sistema de alcantarillado despues de 30 mts
59	SAN ONOFRE	\N	\N
60	SIN NOMBRE	\N	\N
61	TACAGUA	\N	Posee obras hidraulicas secundarias -resaltos hidraulicos que regulan la velocidad\naltura de 1.20-0.50 M ancho 3.20-1.20 M longitud 170 M
62	TORRENTERA CAMINO LOS ESPAÑOLES	15	\N
63	TORRENTERA EL PARQUE	15	Cuenta irregular por encima de la calle los tanques. No se observó presencia  de agua pero si,la colmatación de la estructura por lo que se presume que la cuneta,al caer las precipitaciones permite que fluya el agua pluvial de forma inadecuada.
64	TORRENTERA ENTERA	45	CONFLUYENTE  DE 2 TORRENTERA AGUA ARRIBA DENOMINADA LAS VIRGENES\n---\nfractura vertical en la pared izquierda agua abajo 1 escalon de resalto
65	TORRENTERA ENTERA ANDI APARICIO	10	\N
66	TORRENTERA EL CUJITO	\N	\N
67	TORRENTERA ENTERA FEDERICO QUIROZ	30	fisura vertical en el segundo disipado de energia.\n---\n-perdida total de la obra\n-perdida total de la escalera que se encontraba en paralelo.
68	TORRENTERA ENTERA GUAMO Y SOCA	20	tiene una obra auxiliar de colectores de agua pluvial por rejilla tipo turbina
69	TORRENTERA ENTERA GUAVINA	\N	cuneta de forma irregular adyacente a la escalera. la vialidad recibe el flujo en temporada de lluvias.\n\nobra con forma irregular en todo el tramo.
70	TORRENTERA ENTERA LA FILA	\N	los disipadores de energia varian en altitud, algunos tienen 1.40m y el minimo 0.50m\n\nmur
71	TORRENTERA ENTERA LA IGLESI	30	cuneta irregular descarga cobre la calle apure.\nforma irregular en todo el tramo de la obra.
72	TORRENTERA ENTERA LOS GOCHOS	3	\N
73	TORRENTERA ENTERA MIJARES	\N	descarga hacia la calle apure.\nfiltración por fisura.
74	TORRENTERA ENTERA SAN ANTONIO	40	\N
75	TORRENTERA ENTERA SANTA BARBARA	30	las aguas corren libremente por las Escaleras, ya que no se ejecuto una obra de captacion
76	TORRENTERA ENTERA VEREDA 1	30	las aguas corren libremente por las escaleras, ya que no realizaron una obra hidraulica p\n---\npequeña socavacion de la losa de piso
77	TORRENTERA ESTRELLA PARAÍSO	\N	EL EMBAULADO SUELE OBSTRUIRSE EN TEMPORADA DFE LLUVIA,ANEGANDO LA VIALIDAD Y LA E/S
78	TORRENTERA LA CEIBA	30	FISURAS EN MUROS Y LOSA
79	TORRENTERA LA CHARANGA	10	CUENTA MARGINAL DE FORMA IRREGULAR,NO TRANPORTA ADECUADAMENTE LAS DESCARGAS PLUVIALES QUE CONVERGEM EN EL BARRIO EL RINCON.
80	TORRENTERA LA TOMA	15	FRACTURA Y PERDIDA DE MATERIAL
81	TORRENTERA LA VAQUERA	\N	DSISGREGACIÓN EN EL CONCRETO Y DEFORMACIÓN EN EL ACERO. Fisuras en los muros.
82	TORRENTERA LOS HORNITOS	\N	FRACTURAS Y ABERTURAS EN LA LOSA DE TECHO.
83	TORRENTERA SANTA ISABELA	20	\N
84	TORRENTERA SUCRE	\N	LA OBRA HUDRAULICA PRESENTA FALLOS ESTRUCUTRALES EN LOS MUROS Y LOSA PRODUCTO DEL POCO MANTENIMIENTO Y FLUJOS TURBULENTOS EN TEMPORADA DE LLUVIAS,SEGUN LA COMUNIDAD.
85	TORRENTERA TIERRA BLANCA	\N	FISURAS EN LOS MUROS Y LOSA.
86	TRES AMIGOS	\N	CURSO NATURAL
\.


--
-- Data for Name: sh_obra_caract_obra; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sh_obra_caract_obra (id_obra, id_caracteristica, cantidad) FROM stdin;
44	19	\N
5	19	\N
20	19	\N
54	19	\N
16	19	\N
85	19	\N
82	11	\N
30	25	\N
21	14	\N
1	1	\N
51	1	\N
3	13	\N
40	11	\N
43	23	\N
52	19	\N
59	19	\N
45	1	\N
1	11	\N
77	1	\N
28	11	\N
50	11	\N
37	19	\N
71	11	\N
17	1	\N
20	11	\N
55	1	\N
43	21	\N
78	17	\N
17	19	\N
69	11	\N
10	8	\N
47	19	\N
49	1	\N
9	11	\N
7	1	\N
10	2	\N
3	1	\N
76	1	\N
52	1	\N
57	14	\N
50	1	\N
32	11	\N
24	19	\N
25	1	\N
16	10	\N
80	11	\N
7	11	\N
38	11	\N
33	11	\N
64	19	\N
3	11	\N
45	11	\N
79	1	\N
4	10	\N
39	11	\N
85	11	\N
49	19	\N
53	11	\N
5	14	\N
17	11	\N
38	19	\N
63	1	\N
53	1	\N
11	11	\N
46	11	\N
83	11	\N
57	21	\N
4	12	\N
85	2	\N
22	1	\N
81	1	\N
81	16	\N
8	19	\N
21	10	\N
62	11	\N
80	17	\N
35	19	\N
58	11	\N
6	11	\N
79	17	\N
73	1	\N
53	19	\N
21	11	\N
42	19	\N
31	19	\N
34	19	\N
1	19	\N
64	1	\N
43	1	\N
10	1	\N
5	10	\N
14	19	\N
8	11	\N
71	25	\N
84	1	\N
46	10	\N
29	1	\N
29	11	\N
81	19	\N
32	19	\N
72	11	\N
79	19	\N
42	11	\N
42	1	\N
10	14	\N
78	1	\N
15	1	\N
56	11	\N
57	12	\N
28	1	\N
54	1	\N
80	1	\N
25	12	\N
68	25	\N
25	19	\N
82	2	\N
19	11	\N
2	11	\N
48	1	\N
34	1	\N
27	13	\N
78	19	\N
16	11	\N
15	11	\N
39	1	\N
23	1	\N
77	11	\N
26	11	\N
44	11	\N
76	19	\N
10	11	\N
51	11	\N
7	18	\N
3	10	\N
11	19	\N
13	1	\N
54	17	\N
47	21	\N
23	12	\N
64	24	\N
49	11	\N
21	18	\N
9	19	\N
63	11	\N
69	25	\N
27	11	\N
6	14	\N
37	1	\N
8	1	\N
14	11	\N
58	1	\N
31	11	\N
61	11	\N
30	1	\N
40	1	\N
72	1	\N
33	19	\N
13	2	\N
43	2	\N
57	11	\N
64	11	\N
43	19	\N
54	11	\N
58	4	\N
26	19	\N
31	1	\N
30	19	\N
5	4	\N
74	1	\N
12	19	\N
74	11	\N
45	19	\N
48	19	\N
70	19	\N
51	19	\N
13	19	\N
48	11	\N
57	1	\N
62	1	\N
4	1	\N
68	1	\N
22	11	\N
57	19	\N
15	19	\N
79	11	\N
22	19	\N
63	19	\N
56	1	\N
67	11	\N
19	1	\N
6	19	\N
68	11	\N
70	11	\N
67	1	\N
62	19	\N
65	19	\N
38	1	\N
17	10	\N
52	11	\N
44	1	\N
47	7	\N
47	5	\N
71	19	\N
64	25	\N
47	11	\N
75	19	\N
16	1	\N
82	19	\N
81	11	\N
67	19	\N
6	10	\N
28	19	\N
34	11	\N
21	4	\N
72	19	\N
43	10	\N
61	19	\N
17	21	\N
59	11	\N
84	19	\N
20	25	\N
48	24	\N
35	1	\N
21	12	\N
63	17	\N
16	25	\N
55	19	\N
59	1	\N
65	11	\N
21	21	\N
36	11	\N
50	19	\N
36	19	\N
21	1	\N
49	10	\N
23	19	\N
9	1	\N
2	19	\N
4	19	\N
56	19	\N
11	1	\N
19	19	\N
5	1	\N
76	11	\N
10	10	\N
3	2	\N
75	11	\N
43	4	\N
29	19	\N
16	14	\N
24	12	\N
69	19	\N
27	19	\N
37	11	\N
84	11	\N
62	17	\N
65	1	\N
12	11	\N
40	19	\N
4	11	\N
13	13	\N
46	1	\N
68	19	\N
80	19	\N
83	17	\N
24	11	\N
58	19	\N
67	10	\N
78	11	\N
73	11	\N
83	19	\N
21	19	\N
32	1	\N
30	13	\N
73	19	\N
33	1	\N
35	11	\N
17	13	\N
14	1	\N
77	19	\N
43	11	\N
43	12	\N
10	19	\N
82	4	\N
72	10	\N
2	1	\N
17	2	\N
46	17	\N
25	11	\N
6	1	\N
36	1	\N
3	19	\N
7	19	\N
61	1	\N
46	19	\N
26	2	\N
30	12	\N
70	1	\N
83	1	\N
75	1	\N
74	19	\N
1	46	\N
2	50	\N
3	45	\N
4	45	\N
4	59	1.00
5	45	\N
5	50	\N
6	45	\N
9	45	\N
9	59	\N
10	45	\N
10	59	1.00
11	45	\N
12	45	\N
12	59	\N
13	45	\N
14	45	\N
15	59	1.00
16	59	1.00
17	45	\N
18	45	\N
18	59	\N
19	45	\N
21	32	\N
21	50	\N
22	42	\N
22	45	\N
24	35	\N
24	45	\N
25	41	\N
25	45	\N
26	45	\N
26	59	\N
27	42	\N
28	45	\N
28	59	\N
29	45	\N
31	45	\N
31	59	\N
32	45	\N
32	59	\N
33	45	\N
33	59	\N
34	45	\N
34	59	\N
36	45	\N
37	45	\N
38	45	\N
40	48	\N
43	50	\N
43	51	\N
44	45	\N
44	59	\N
49	50	\N
50	42	\N
50	45	\N
51	50	\N
52	45	\N
54	26	\N
54	32	\N
54	45	\N
55	50	\N
55	51	\N
56	45	\N
57	45	\N
57	50	\N
58	50	\N
59	45	\N
59	59	\N
61	45	\N
64	34	\N
64	35	\N
64	45	\N
65	50	\N
66	59	\N
67	45	\N
67	59	\N
70	45	\N
70	59	\N
72	50	\N
73	45	\N
74	50	\N
75	59	\N
76	45	\N
76	59	\N
78	45	\N
79	43	\N
79	44	\N
81	45	\N
83	45	\N
84	45	\N
85	45	\N
2	57	6.00
4	57	1.00
5	57	28.00
7	57	2.00
8	57	2.00
9	57	5.00
10	57	1.00
12	57	4.00
15	57	1.00
16	57	1.00
17	57	5.00
18	57	8.00
21	57	2.00
21	60	1.00
25	57	11.00
26	57	15.00
28	57	5.00
31	57	14.00
32	57	20.00
33	57	9.00
34	57	15.00
36	57	1.00
37	57	1.00
41	57	1.00
43	57	4.00
44	57	15.00
47	57	3.00
50	57	6.00
51	57	28.00
52	57	3.00
53	57	3.00
54	57	3.00
55	57	27.00
55	60	1.00
56	57	28.00
57	57	28.00
58	57	28.00
59	57	9.00
61	57	2.00
65	57	6.00
67	57	7.00
70	57	10.00
78	57	3.00
80	57	3.00
81	57	3.00
83	57	3.00
85	57	3.00
\.


--
-- Data for Name: sh_subcuencas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sh_subcuencas (id, cuenca_id, codigo, nombre, abreviatura, km2, has) FROM stdin;
2	1	19	CAROATA	CAR	14.6900	1468.8800
3	1	18	SAN MARTIN	SAN	3.1200	312.4000
4	1	17	ALGODONAL	ALG	8.2900	828.7000
5	1	16	LAS TORRES	TOR	2.3200	232.2100
6	1	15	LA PEDRERA	PED	5.4300	542.9700
7	1	14	MAMERA	MAM	17.4300	1743.0500
8	1	13	PEONIA	PEO	6.3300	632.5500
9	1	12	SABANETA	SAB	9.2600	926.2400
10	1	11	ADENTRO	ADE	18.4400	1843.8400
11	1	10	MACARAO	MAC	25.1800	2518.1800
12	1	09	GUAIRE	GUA	46.6600	4666.1200
13	1	08	LA HACIENDA	HAC	26.4900	2649.2200
14	1	07	JUAN TERAN	JUA	21.2700	2127.0000
15	1	06	EL VALLE	VAL	46.0800	4608.2300
16	1	05	CHACAITO	CHA	7.6100	761.0400
17	1	04	LA FLORIDA	FLO	2.4300	242.9600
18	1	03	MARIPEREZ	MAR	4.0400	403.8400
19	1	02	ANAUCO	ANA	15.7700	1576.9300
20	1	01	CATUCHE	CAT	5.7400	573.6500
21	2	05	TOPO	TOP	37.5800	3758.2700
22	2	04	TACAGUA ARRIBA	TAC	22.7800	2278.2100
23	2	03	EL ASNO	ASN	12.5600	1256.2000
24	2	02	EL LIMON	LIM	3.3700	336.6900
25	2	01	LAS TRINCHERAS	TRI	8.7700	876.5300
\.


--
-- Data for Name: sitio_fisico_inspeccionado; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sitio_fisico_inspeccionado (id_sitio, id_ubicacion, cod_edo, cod_mun, cod_prr, cod_sect, cod_amb, cod_manz, cod_par, cod_sbp, cod_niv, cod_und, latitud, longitud, geom_postgis, sector_referencial, referencia_ubicacion, coor_utm_e, coor_utm_n, huso) FROM stdin;
122	78	01	01	01	01	\N	\N	\N	\N	\N	\N	10.51280000	-66.94950000	0101000020E610000054E3A59BC4BC50C011C7BAB88D062540	\N	\N	724409.32	1162843.25	19
123	78	01	01	01	01	\N	\N	\N	\N	\N	\N	10.51360000	-66.95120000	0101000020E610000022FDF675E0BC50C082734694F6062540	\N	\N	724222.62	1162930.54	19
124	78	01	01	01	01	\N	\N	\N	\N	\N	\N	10.51190000	-66.94780000	0101000020E610000086C954C1A8BC50C012A5BDC117062540	\N	\N	724596.10	1162744.89	19
125	78	01	01	01	01	\N	\N	\N	\N	\N	\N	10.51450000	-66.95300000	0101000020E6100000A245B6F3FDBC50C08195438B6C072540	\N	\N	724024.90	1163028.82	19
126	78	01	01	01	01	\N	\N	\N	\N	\N	\N	10.51080000	-66.94620000	0101000020E61000006ADE718A8EBC50C0F697DD9387052540	\N	\N	724772.07	1162624.34	19
127	78	01	01	01	01	\N	\N	\N	\N	\N	\N	10.51520000	-66.95450000	0101000020E61000000C022B8716BD50C064CC5D4BC8072540	\N	\N	723860.17	1163105.20	19
128	78	01	01	01	01	\N	\N	\N	\N	\N	\N	10.51240000	-66.95240000	0101000020E6100000772D211FF4BC50C0D8F0F44A59062540	\N	\N	724092.10	1162796.92	19
129	78	01	01	01	01	\N	\N	\N	\N	\N	\N	10.51410000	-66.94880000	0101000020E6100000789CA223B9BC50C048BF7D1D38072540	\N	\N	724485.02	1162987.57	19
\.


--
-- Data for Name: solicitudes_ciudadanas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.solicitudes_ciudadanas (id_solicitud, id_usuario, id_inspeccion, tipo_solicitud, descripcion, estatus, fecha_hora_creacion) FROM stdin;
\.


--
-- Data for Name: spatial_ref_sys; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.spatial_ref_sys (srid, auth_name, auth_srid, srtext, proj4text) FROM stdin;
\.


--
-- Data for Name: terreno_condiciones_fisicas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.terreno_condiciones_fisicas (id_terreno_condicion, id_inmueble, talud_borde, talud_sobre, talud_pie, botes_agua, terreno_saturado, socavacion, procesos_erosivos, grietas_calles, arboles_inclinados, cauces_quebradas, botaderos_basura) FROM stdin;
\.


--
-- Data for Name: tmp_mapeo_ficha_obra; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tmp_mapeo_ficha_obra (cod_n, id_obra, nombre_obra) FROM stdin;
1	77	TORRENTERA ESTRELLA PARAÍSO
2	84	TORRENTERA SUCRE
3	82	TORRENTERA LOS HORNITOS
4	53	QUEBRADA MARIPEREZ
5	41	QUEBRADA EL CARMEN
6	37	QUEBRADA CARABALLO
7	7	DESARENADOR LA CEBOLLA
8	36	QUEBRADA ANAUCO
9	61	TACAGUA
10	36	QUEBRADA ANAUCO
11	36	QUEBRADA ANAUCO
12	42	QUEBRADA EL CEDRO
13	53	QUEBRADA MARIPEREZ
14	85	TORRENTERA TIERRA BLANCA
15	78	TORRENTERA LA CEIBA
16	81	TORRENTERA LA VAQUERA
17	86	TRES AMIGOS
18	52	QUEBRADA MACAYAPA
19	13	EMBAULADO PORVENIR CON MANUELITA
20	52	QUEBRADA MACAYAPA
98	2	ANDI APARICIO
21	54	QUEBRADA MOROCHITO RODRIGUEZ
22	25	LEPD7 TORRENTERA ENTERA
23	54	QUEBRADA MOROCHITO RODRIGUEZ
24	53	QUEBRADA MARIPEREZ
25	50	QUEBRADA LA SHELL
26	83	TORRENTERA SANTA ISABELA
27	47	QUEBRADA GAMBOA
28	50	QUEBRADA LA SHELL
29	80	TORRENTERA LA TOMA
99	43	QUEBRADA EL ENCANTO
30	63	TORRENTERA EL PARQUE
31	64	TORRENTERA ENTERA
32	62	TORRENTERA CAMINO LOS ESPAÑOLES
33	46	QUEBRADA EL ROSARIO
34	46	QUEBRADA EL ROSARIO
35	39	QUEBRADA CHACAITO
36	35	QUEBRADA AGUA SALADA
37	79	TORRENTERA LA CHARANGA
38	38	QUEBRADA CAROATA
39	45	QUEBRADA EL POLVORIN
40	48	QUEBRADA LA CHIQUINQUIRA
41	48	QUEBRADA LA CHIQUINQUIRA
42	24	LA TORRENTERA E
43	8	EL AMBULATORIO
44	30	MANGAS JOBAS
45	22	LA SHELL
46	6	COLA DE PATO
47	64	TORRENTERA ENTERA
48	6	COLA DE PATO
49	23	LAS VIRGENES
50	14	ERIKA
51	68	TORRENTERA ENTERA GUAMO Y SOCA
52	27	LOS CEDROS
53	3	ASNO
54	1	19 DE ABRIL
55	10	EL FUTURO
56	16	ESCALERA B
57	16	ESCALERA B
58	15	ESCALERA A-1
59	4	B-01
60	76	TORRENTERA ENTERA VEREDA 1
61	67	TORRENTERA ENTERA FEDERICO QUIROZ
62	70	TORRENTERA ENTERA LA FILA
63	76	TORRENTERA ENTERA VEREDA 1
64	75	TORRENTERA ENTERA SANTA BARBARA
66	67	TORRENTERA ENTERA FEDERICO QUIROZ
67	44	QUEBRADA EL LIMON
68	34	QUEBRADA
69	34	QUEBRADA
70	34	QUEBRADA
71	44	QUEBRADA EL LIMON
72	44	QUEBRADA EL LIMON
73	26	LIMON
74	59	SAN ONOFRE
75	28	LOS MOCHOS
76	33	MARIANO GARCIA
77	18	FEDERICO QUIROZ
78	44	QUEBRADA EL LIMON
79	32	MANZANA 5
80	9	EL DESPERTAR
81	31	MANZANA 1
82	12	EL PUENTE
83	19	G-9
84	60	SIN NOMBRE
85	20	GUAIRE
86	69	TORRENTERA ENTERA GUAVINA
87	71	TORRENTERA ENTERA LA IGLESI
88	73	TORRENTERA ENTERA MIJARES
89	11	EL LIMON
90	29	MANGA JOVA
96	43	QUEBRADA EL ENCANTO
97	65	TORRENTERA ENTERA ANDI APARICIO
100	72	TORRENTERA ENTERA LOS GOCHOS
101	17	ESCALERA JOSÉ FÉLIX RIBAS
102	21	JUAN TERAN
103	21	JUAN TERAN
104	55	QUEBRADA SAN FRANCISCO
105	49	QUEBRADA LAS CUMBRE
106	74	TORRENTERA ENTERA SAN ANTONIO
107	40	QUEBRADA COTIZA
108	57	SAN FRANCISCO
109	56	SAN ANTONIO
110	57	SAN FRANCISCO
111	58	SAN NICOLAS
112	51	QUEBRADA MACARAO
113	5	CAROATA
114	5	CAROATA
65	66	TORRENTERA EL CUJITO
\.


--
-- Data for Name: trazas_gps_recorrido; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.trazas_gps_recorrido (id_traza, id_inspector, latitud, longitud, fecha_hora_punto) FROM stdin;
\.


--
-- Data for Name: ubicacion_territorial; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ubicacion_territorial (id_ubicacion, estado, municipio, parroquia, sector, urbanizacion_o_barrio) FROM stdin;
1	Distrito Capital	Libertador	Coche	Las Mayas	Urbanización Coche - Sector Popular
2	DISTRITO CAPITAL	LIBERTADOR	CARICUAO	TACAGUA VIEJA. TUNEL EL AMOR	TACAGUA VIEJA. TUNEL EL AMOR
3	DISTRITO CAPITAL	LIBERTADOR	CATEDRAL	CANO AMARILLO	CANO AMARILLO
4	DISTRITO CAPITAL	LIBERTADOR	EL VALLE	C.C. LA BENDICION DE APURE	C.C. LA BENDICION DE APURE
5	DISTRITO CAPITAL	LIBERTADOR	LA VEGA	SAN FRANCISCO	SAN FRANCISCO
6	DISTRITO CAPITAL	LIBERTADOR	LA VEGA	SAN NICOLAS	SAN NICOLAS
7	DISTRITO CAPITAL	LIBERTADOR	MACARAO	PLAZA MIRANDA	PLAZA MIRANDA
8	DISTRITO CAPITAL	LIBERTADOR	SAN JUAN	BUCARES	BUCARES
9	DISTRITO CAPITAL	LIBERTADOR	SUCRE	MANGA JOVA BLANDIN	MANGA JOVA BLANDIN
10	DISTRITO_CAPITAL	LIBERTADOR	CARICUAO	TELARES DE PALO GRANDE	TELARES DE PALO GRANDE
11	DISTRITO_CAPITAL	LIBERTADOR	EL JUNQUITO	KM 9, LAS CUMBRES	KM 9, LAS CUMBRES
12	DISTRITO_CAPITAL	LIBERTADOR	EL PARAISO	E/S COTA 905	E/S COTA 905
13	DISTRITO_CAPITAL	LIBERTADOR	EL RECREO	AV. ANDRES BELLO,PARQUE ARISTIDES ROJAS	AV. ANDRES BELLO,PARQUE ARISTIDES ROJAS
14	DISTRITO_CAPITAL	LIBERTADOR	EL RECREO	BARRIO LA MANGUERA,TRANSVERSAL 3	BARRIO LA MANGUERA,TRANSVERSAL 3
15	DISTRITO_CAPITAL	LIBERTADOR	EL RECREO	BOULEVARD DEL HOYO DE LAS DELICIAS,EL BOSQUE,CHACAITO	BOULEVARD DEL HOYO DE LAS DELICIAS,EL BOSQUE,CHACAITO
16	DISTRITO_CAPITAL	LIBERTADOR	LA PASTORA	BARRIO ALBERTO CARNIVELI,CALLE LOS CASTILLOS,LOS HORNITOS	BARRIO ALBERTO CARNIVELI,CALLE LOS CASTILLOS,LOS HORNITOS
17	DISTRITO_CAPITAL	LIBERTADOR	LA PASTORA	LIDICE,CALLE EL ROSARIO	LIDICE,CALLE EL ROSARIO
18	DISTRITO_CAPITAL	LIBERTADOR	LA PASTORA	LOS ALTOS MECEDORES	LOS ALTOS MECEDORES
19	DISTRITO_CAPITAL	LIBERTADOR	LA PASTORA	LOS MECEDORES	LOS MECEDORES
20	DISTRITO_CAPITAL	LIBERTADOR	LA PASTORA	MECEDORES,VIEJOS DE LOS ESPANOLES	MECEDORES,VIEJOS DE LOS ESPANOLES
21	DISTRITO_CAPITAL	LIBERTADOR	LA PASTORA	PUERTA CARACAS	PUERTA CARACAS
22	DISTRITO_CAPITAL	LIBERTADOR	LA PASTORA	PUERTA CARACAS,CALLE EL PARQUE	PUERTA CARACAS,CALLE EL PARQUE
23	DISTRITO_CAPITAL	LIBERTADOR	LA PASTORA	PUERTA CARACAS,CALLE EL TANQUE	PUERTA CARACAS,CALLE EL TANQUE
24	DISTRITO_CAPITAL	LIBERTADOR	LA PASTORA	PUERTA CARACAS,CALLE LOS TANQUES	PUERTA CARACAS,CALLE LOS TANQUES
25	DISTRITO_CAPITAL	LIBERTADOR	LA PASTORA	PUERTA CARACAS,LA PASTORA	PUERTA CARACAS,LA PASTORA
26	DISTRITO_CAPITAL	LIBERTADOR	LA PASTORA	SAN ANTONIO,BRISAS COLORADAS,LOS FRAILES	SAN ANTONIO,BRISAS COLORADAS,LOS FRAILES
27	DISTRITO_CAPITAL	LIBERTADOR	LA VEGA	ANDI APARICIO	ANDI APARICIO
28	DISTRITO_CAPITAL	LIBERTADOR	LA VEGA	EL ENCANTO	EL ENCANTO
29	DISTRITO_CAPITAL	LIBERTADOR	LA VEGA	LOS CANGILONES DE LA VEGA	LOS CANGILONES DE LA VEGA
30	DISTRITO_CAPITAL	LIBERTADOR	LA VEGA	LOS ENCANTOS	LOS ENCANTOS
31	DISTRITO_CAPITAL	LIBERTADOR	LA VEGA	SAN FRANCISCO	SAN FRANCISCO
32	DISTRITO_CAPITAL	LIBERTADOR	LA VEGA	SAN NICOLAS	SAN NICOLAS
33	DISTRITO_CAPITAL	LIBERTADOR	MACARAO	LA CHARANGA,CALLE LA ACEQUIA	LA CHARANGA,CALLE LA ACEQUIA
34	DISTRITO_CAPITAL	LIBERTADOR	SAN BERNARDINO	BARRIO ANAUCO,LAS PALMITAS LOS LANOS	BARRIO ANAUCO,LAS PALMITAS LOS LANOS
35	DISTRITO_CAPITAL	LIBERTADOR	SAN BERNARDINO	BARRIO ANAUCO,LAS PALMITAS,LOS LLANOS	BARRIO ANAUCO,LAS PALMITAS,LOS LLANOS
36	DISTRITO_CAPITAL	LIBERTADOR	SAN BERNARDINO	BARRIO ANAUCOS,LAS PALMITAS,LOS LLANOS	BARRIO ANAUCOS,LAS PALMITAS,LOS LLANOS
37	DISTRITO_CAPITAL	LIBERTADOR	SAN BERNARDINO	CREMA PARAISO,PN WARAIRA REPANO,AV. COTA MIL,PROL. AV. NORTE 13	CREMA PARAISO,PN WARAIRA REPANO,AV. COTA MIL,PROL. AV. NORTE 13
38	DISTRITO_CAPITAL	LIBERTADOR	SAN JOSE	CALLE COTIZA	CALLE COTIZA
39	DISTRITO_CAPITAL	LIBERTADOR	SAN JOSE	LOS ALIADOS	LOS ALIADOS
40	DISTRITO_CAPITAL	LIBERTADOR	SAN JUAN	CC. BARRIO UNION	CC. BARRIO UNION
41	DISTRITO_CAPITAL	LIBERTADOR	SAN JUAN	CC. LA PLAZOLETA Y CC BARRIO UNION	CC. LA PLAZOLETA Y CC BARRIO UNION
42	DISTRITO_CAPITAL	LIBERTADOR	SANTA TERESA	EDIF. EL SILENCIO	EDIF. EL SILENCIO
43	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	BARRIO MARACAIBO	BARRIO MARACAIBO
44	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	BARRIO PORVENIR	BARRIO PORVENIR
45	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	BARRIO SANTA ISABELA	BARRIO SANTA ISABELA
46	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	CALLE MOROCHO RODRIGUEZ	CALLE MOROCHO RODRIGUEZ
47	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	C.C. AVANZAREMOS	C.C. AVANZAREMOS
48	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	C.C. ESFUERZO Y FUTURO	C.C. ESFUERZO Y FUTURO
49	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	C.C. ESFUERZO Y FUTURO, SECTOR JOSE MARIA VARGAS MZ 7	C.C. ESFUERZO Y FUTURO, SECTOR JOSE MARIA VARGAS MZ 7
50	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	C.C. FEDERICO QUIROZ	C.C. FEDERICO QUIROZ
51	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	C.C. JOSE MARIA VARGAS	C.C. JOSE MARIA VARGAS
52	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	C.C. PORVENIR	C.C. PORVENIR
53	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	C.C. RENACER DEL PUENTE	C.C. RENACER DEL PUENTE
54	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	C.C. SAN ONOFRE	C.C. SAN ONOFRE
55	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	COMUNA GERRERAS Y GUERROS DE OJO DE AGUA	COMUNA GERRERAS Y GUERROS DE OJO DE AGUA
56	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	EL RESPLANDOR,GATO NEGRO	EL RESPLANDOR,GATO NEGRO
57	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	GUAICAMACUTO	GUAICAMACUTO
58	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	GUARACARUMBO	GUARACARUMBO
59	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	LA CABULLA SECTOR C.C. VISECA	LA CABULLA SECTOR C.C. VISECA
60	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	LA FILA COMUNA CHAVEZ POR SIEMPRE	LA FILA COMUNA CHAVEZ POR SIEMPRE
61	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	MARIANO GARCIA	MARIANO GARCIA
62	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	PLAN DE MANZANO COMUNA CHAVEZ POR SIEMPRE	PLAN DE MANZANO COMUNA CHAVEZ POR SIEMPRE
63	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	SECTOR C.C. VISECA	SECTOR C.C. VISECA
64	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	SECTOR EL MAMON PLAN DE MANZANO	SECTOR EL MAMON PLAN DE MANZANO
65	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	SECTOR EL MAMON PLAN DE MANZANO COMUNA CHAVEZ POR SIEMPRE	SECTOR EL MAMON PLAN DE MANZANO COMUNA CHAVEZ POR SIEMPRE
66	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	SECTOR VISECA	SECTOR VISECA
67	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	SIN DATO EN FICHA FISICA	SIN DATO EN FICHA FISICA
68	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	UNA ESTRELLA JOSE GREGORIO HERNANDEZ	UNA ESTRELLA JOSE GREGORIO HERNANDEZ
83	NO ESPECIFICADO	NO ESPECIFICADO	NO ESPECIFICADO	NO ESPECIFICADO	\N
69	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	19 DE ABRIL	19 DE ABRIL
70	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	BARRIO EL FUTURO	BARRIO EL FUTURO
71	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	BARRIO MARACAIBO	BARRIO MARACAIBO
72	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	BARRIO MARACAIBO COLINDANTE CON CALLE ITALIA	BARRIO MARACAIBO COLINDANTE CON CALLE ITALIA
73	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	BLANDIN	BLANDIN
74	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	EL LIMON	EL LIMON
75	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	EL PEAJE	EL PEAJE
76	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	EL RESPLANDOR,PLAN BARRIO,GATO NEGRO	EL RESPLANDOR,PLAN BARRIO,GATO NEGRO
77	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	GUARACARUMBO	GUARACARUMBO
78	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	LAS TORRES	LAS TORRES
79	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	LOS CEDRITO	LOS CEDRITO
80	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	MANGAS JOBAS	MANGAS JOBAS
81	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	PLAN DE MANZANO	PLAN DE MANZANO
82	DISTRITO_CAPITAL	LIBERTADOR	SUCRE	SIMON BOLIVAR	SIMON BOLIVAR
\.


--
-- Data for Name: usuarios_sistema; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.usuarios_sistema (id_usuario, id_rol, cedula, nombres, apellidos, correo_electronico, password_hash, estado_activo, verificado, telefono) FROM stdin;
1	1	1	Administrador	IMGRAD Central	posytiv@gmail.com	$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy	t	t	\N
2	1	4820970	Luis	Marrero	posytiventas@gmail.com	$2b$10$T.V9cg9jFACD.JapKKFiSO0N58uZrZhZo0erB23Eq9oRP4hVojZ22	t	t	\N
3	5	9000000001	AYOVI	MENDOZA	ayovi.mendoza.1@sighil.local	MIGRACION_SIGHIL_PENDIENTE_CAMBIO	t	f	04127277006
4	5	9000000002	CARLOS	AYOVIS	carlos.ayovis.2@sighil.local	MIGRACION_SIGHIL_PENDIENTE_CAMBIO	t	f	\N
5	5	9000000004	KAXNOPECK	GUEDEXZ	kaxnopeck.guedexz.4@sighil.local	MIGRACION_SIGHIL_PENDIENTE_CAMBIO	t	f	04242301233
6	5	9000000006	JIRETH REBEKA JAIMES	VARGAS	jireth.rebeka.jaimes.vargas.6@sighil.local	MIGRACION_SIGHIL_PENDIENTE_CAMBIO	t	f	04129976120
7	5	9000000007	JULIO	RAMIREZ	julio.ramirez.7@sighil.local	MIGRACION_SIGHIL_PENDIENTE_CAMBIO	t	f	\N
8	5	9000000008	KAXNOPECK GUEDEXZ DEL	C	kaxnopeck.guedexz.del.c.8@sighil.local	MIGRACION_SIGHIL_PENDIENTE_CAMBIO	t	f	04143019630
9	5	9000000009	KAXNOPECK	GUEDEXZ	kaxnopeck.guedexz.9@sighil.local	MIGRACION_SIGHIL_PENDIENTE_CAMBIO	t	f	04243019630
10	5	9000000014	MICHELL	HERNANDEZ	michell.hernandez.14@sighil.local	MIGRACION_SIGHIL_PENDIENTE_CAMBIO	t	f	\N
11	5	9000000015	NERIO	LEAL	nerio.leal.15@sighil.local	MIGRACION_SIGHIL_PENDIENTE_CAMBIO	t	f	\N
12	5	9000000021	TATIANA	LAURO	tatiana.lauro.21@sighil.local	MIGRACION_SIGHIL_PENDIENTE_CAMBIO	t	f	00000000000
13	5	9000000024	WLEYMER	BRICENO	wleymer.briceno.24@sighil.local	MIGRACION_SIGHIL_PENDIENTE_CAMBIO	t	f	04245151273
\.


--
-- Data for Name: geocode_settings; Type: TABLE DATA; Schema: tiger; Owner: -
--

COPY tiger.geocode_settings (name, setting, unit, category, short_desc) FROM stdin;
\.


--
-- Data for Name: pagc_gaz; Type: TABLE DATA; Schema: tiger; Owner: -
--

COPY tiger.pagc_gaz (id, seq, word, stdword, token, is_custom) FROM stdin;
\.


--
-- Data for Name: pagc_lex; Type: TABLE DATA; Schema: tiger; Owner: -
--

COPY tiger.pagc_lex (id, seq, word, stdword, token, is_custom) FROM stdin;
\.


--
-- Data for Name: pagc_rules; Type: TABLE DATA; Schema: tiger; Owner: -
--

COPY tiger.pagc_rules (id, rule, is_custom) FROM stdin;
\.


--
-- Data for Name: topology; Type: TABLE DATA; Schema: topology; Owner: -
--

COPY topology.topology (id, name, srid, "precision", hasz) FROM stdin;
\.


--
-- Data for Name: layer; Type: TABLE DATA; Schema: topology; Owner: -
--

COPY topology.layer (topology_id, layer_id, schema_name, table_name, feature_column, feature_type, level, child_id) FROM stdin;
\.


--
-- Name: catalogo_elementos_estructurales_id_catalogo_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.catalogo_elementos_estructurales_id_catalogo_seq', 5, true);


--
-- Name: catalogo_niveles_instruccion_id_catalogo_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.catalogo_niveles_instruccion_id_catalogo_seq', 8, true);


--
-- Name: catalogo_parentescos_id_catalogo_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.catalogo_parentescos_id_catalogo_seq', 7, true);


--
-- Name: catalogo_situacion_laboral_id_catalogo_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.catalogo_situacion_laboral_id_catalogo_seq', 7, true);


--
-- Name: catalogo_tipos_pared_id_catalogo_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.catalogo_tipos_pared_id_catalogo_seq', 7, true);


--
-- Name: catalogo_tipos_techo_entre_piso_id_catalogo_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.catalogo_tipos_techo_entre_piso_id_catalogo_seq', 6, true);


--
-- Name: edificacion_tipologia_materiales_id_tipologia_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.edificacion_tipologia_materiales_id_tipologia_seq', 1, false);


--
-- Name: inmueble_edificacion_id_inmueble_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.inmueble_edificacion_id_inmueble_seq', 1, false);


--
-- Name: inspeccion_campo_id_inspeccion_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.inspeccion_campo_id_inspeccion_seq', 118, true);


--
-- Name: inspectores_imgrad_id_inspector_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.inspectores_imgrad_id_inspector_seq', 11, true);


--
-- Name: nucleo_familiar_id_nucleo_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.nucleo_familiar_id_nucleo_seq', 1, false);


--
-- Name: ocupante_miembro_familiar_id_ocupante_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.ocupante_miembro_familiar_id_ocupante_seq', 1, false);


--
-- Name: password_resets_id_reset_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.password_resets_id_reset_seq', 18, true);


--
-- Name: roles_sistema_id_rol_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.roles_sistema_id_rol_seq', 14, true);


--
-- Name: sh_caracteristicas_obra_id_caracteristica_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sh_caracteristicas_obra_id_caracteristica_seq', 63, true);


--
-- Name: sh_catalogo_hallazgos_eoh_id_hallazgo_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sh_catalogo_hallazgos_eoh_id_hallazgo_seq', 64, true);


--
-- Name: sh_cuencas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sh_cuencas_id_seq', 2, true);


--
-- Name: sh_inspeccion_eoh_participantes_id_participante_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sh_inspeccion_eoh_participantes_id_participante_seq', 127, true);


--
-- Name: sh_obra_id_obra_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sh_obra_id_obra_seq', 86, true);


--
-- Name: sh_subcuencas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sh_subcuencas_id_seq', 25, true);


--
-- Name: sitio_fisico_inspeccionado_id_sitio_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sitio_fisico_inspeccionado_id_sitio_seq', 129, true);


--
-- Name: solicitudes_ciudadanas_id_solicitud_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.solicitudes_ciudadanas_id_solicitud_seq', 1, false);


--
-- Name: terreno_condiciones_fisicas_id_terreno_condicion_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.terreno_condiciones_fisicas_id_terreno_condicion_seq', 1, false);


--
-- Name: trazas_gps_recorrido_id_traza_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.trazas_gps_recorrido_id_traza_seq', 1, false);


--
-- Name: ubicacion_territorial_id_ubicacion_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.ubicacion_territorial_id_ubicacion_seq', 83, true);


--
-- Name: usuarios_sistema_id_usuario_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.usuarios_sistema_id_usuario_seq', 13, true);


--
-- Name: topology_id_seq; Type: SEQUENCE SET; Schema: topology; Owner: -
--

SELECT pg_catalog.setval('topology.topology_id_seq', 1, false);


--
-- Name: catalogo_elementos_estructurales catalogo_elementos_estructurales_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalogo_elementos_estructurales
    ADD CONSTRAINT catalogo_elementos_estructurales_pkey PRIMARY KEY (id_catalogo);


--
-- Name: catalogo_niveles_instruccion catalogo_niveles_instruccion_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalogo_niveles_instruccion
    ADD CONSTRAINT catalogo_niveles_instruccion_pkey PRIMARY KEY (id_catalogo);


--
-- Name: catalogo_parentescos catalogo_parentescos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalogo_parentescos
    ADD CONSTRAINT catalogo_parentescos_pkey PRIMARY KEY (id_catalogo);


--
-- Name: catalogo_situacion_laboral catalogo_situacion_laboral_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalogo_situacion_laboral
    ADD CONSTRAINT catalogo_situacion_laboral_pkey PRIMARY KEY (id_catalogo);


--
-- Name: catalogo_tipos_pared catalogo_tipos_pared_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalogo_tipos_pared
    ADD CONSTRAINT catalogo_tipos_pared_pkey PRIMARY KEY (id_catalogo);


--
-- Name: catalogo_tipos_techo_entre_piso catalogo_tipos_techo_entre_piso_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalogo_tipos_techo_entre_piso
    ADD CONSTRAINT catalogo_tipos_techo_entre_piso_pkey PRIMARY KEY (id_catalogo);


--
-- Name: edificacion_tipologia_materiales edificacion_tipologia_materiales_id_inmueble_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.edificacion_tipologia_materiales
    ADD CONSTRAINT edificacion_tipologia_materiales_id_inmueble_key UNIQUE (id_inmueble);


--
-- Name: edificacion_tipologia_materiales edificacion_tipologia_materiales_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.edificacion_tipologia_materiales
    ADD CONSTRAINT edificacion_tipologia_materiales_pkey PRIMARY KEY (id_tipologia);


--
-- Name: inmueble_edificacion inmueble_edificacion_id_inspeccion_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inmueble_edificacion
    ADD CONSTRAINT inmueble_edificacion_id_inspeccion_key UNIQUE (id_inspeccion);


--
-- Name: inmueble_edificacion inmueble_edificacion_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inmueble_edificacion
    ADD CONSTRAINT inmueble_edificacion_pkey PRIMARY KEY (id_inmueble);


--
-- Name: inspeccion_campo inspeccion_campo_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspeccion_campo
    ADD CONSTRAINT inspeccion_campo_pkey PRIMARY KEY (id_inspeccion);


--
-- Name: inspeccion_ciudadanos inspeccion_ciudadanos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspeccion_ciudadanos
    ADD CONSTRAINT inspeccion_ciudadanos_pkey PRIMARY KEY (id_inspeccion, id_usuario);


--
-- Name: inspectores_imgrad inspectores_imgrad_codigo_credencial_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspectores_imgrad
    ADD CONSTRAINT inspectores_imgrad_codigo_credencial_key UNIQUE (codigo_credencial);


--
-- Name: inspectores_imgrad inspectores_imgrad_id_usuario_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspectores_imgrad
    ADD CONSTRAINT inspectores_imgrad_id_usuario_key UNIQUE (id_usuario);


--
-- Name: inspectores_imgrad inspectores_imgrad_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspectores_imgrad
    ADD CONSTRAINT inspectores_imgrad_pkey PRIMARY KEY (id_inspector);


--
-- Name: nucleo_familiar nucleo_familiar_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nucleo_familiar
    ADD CONSTRAINT nucleo_familiar_pkey PRIMARY KEY (id_nucleo);


--
-- Name: ocupante_miembro_familiar ocupante_miembro_familiar_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocupante_miembro_familiar
    ADD CONSTRAINT ocupante_miembro_familiar_pkey PRIMARY KEY (id_ocupante);


--
-- Name: password_resets password_resets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.password_resets
    ADD CONSTRAINT password_resets_pkey PRIMARY KEY (id_reset);


--
-- Name: roles_sistema roles_sistema_nombre_rol_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles_sistema
    ADD CONSTRAINT roles_sistema_nombre_rol_key UNIQUE (nombre_rol);


--
-- Name: roles_sistema roles_sistema_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles_sistema
    ADD CONSTRAINT roles_sistema_pkey PRIMARY KEY (id_rol);


--
-- Name: sh_caracteristicas_obra sh_caracteristicas_obra_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_caracteristicas_obra
    ADD CONSTRAINT sh_caracteristicas_obra_pkey PRIMARY KEY (id_caracteristica);


--
-- Name: sh_catalogo_hallazgos_eoh sh_catalogo_hallazgos_eoh_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_catalogo_hallazgos_eoh
    ADD CONSTRAINT sh_catalogo_hallazgos_eoh_pkey PRIMARY KEY (id_hallazgo);


--
-- Name: sh_cuencas sh_cuencas_nombre_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_cuencas
    ADD CONSTRAINT sh_cuencas_nombre_key UNIQUE (nombre);


--
-- Name: sh_cuencas sh_cuencas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_cuencas
    ADD CONSTRAINT sh_cuencas_pkey PRIMARY KEY (id);


--
-- Name: sh_inspeccion_eoh sh_inspeccion_eoh_cod_n_origen_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_inspeccion_eoh
    ADD CONSTRAINT sh_inspeccion_eoh_cod_n_origen_key UNIQUE (cod_n_origen);


--
-- Name: sh_inspeccion_eoh_hallazgos sh_inspeccion_eoh_hallazgos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_inspeccion_eoh_hallazgos
    ADD CONSTRAINT sh_inspeccion_eoh_hallazgos_pkey PRIMARY KEY (id_inspeccion, id_hallazgo);


--
-- Name: sh_inspeccion_eoh_participantes sh_inspeccion_eoh_participantes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_inspeccion_eoh_participantes
    ADD CONSTRAINT sh_inspeccion_eoh_participantes_pkey PRIMARY KEY (id_participante);


--
-- Name: sh_inspeccion_eoh sh_inspeccion_eoh_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_inspeccion_eoh
    ADD CONSTRAINT sh_inspeccion_eoh_pkey PRIMARY KEY (id_inspeccion);


--
-- Name: sh_obra_caract_obra sh_obra_caracteristicas_obra_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_obra_caract_obra
    ADD CONSTRAINT sh_obra_caracteristicas_obra_pkey PRIMARY KEY (id_obra, id_caracteristica);


--
-- Name: sh_obra sh_obra_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_obra
    ADD CONSTRAINT sh_obra_pkey PRIMARY KEY (id_obra);


--
-- Name: sh_subcuencas sh_subcuencas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_subcuencas
    ADD CONSTRAINT sh_subcuencas_pkey PRIMARY KEY (id);


--
-- Name: sitio_fisico_inspeccionado sitio_fisico_inspeccionado_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sitio_fisico_inspeccionado
    ADD CONSTRAINT sitio_fisico_inspeccionado_pkey PRIMARY KEY (id_sitio);


--
-- Name: solicitudes_ciudadanas solicitudes_ciudadanas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.solicitudes_ciudadanas
    ADD CONSTRAINT solicitudes_ciudadanas_pkey PRIMARY KEY (id_solicitud);


--
-- Name: terreno_condiciones_fisicas terreno_condiciones_fisicas_id_inmueble_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.terreno_condiciones_fisicas
    ADD CONSTRAINT terreno_condiciones_fisicas_id_inmueble_key UNIQUE (id_inmueble);


--
-- Name: terreno_condiciones_fisicas terreno_condiciones_fisicas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.terreno_condiciones_fisicas
    ADD CONSTRAINT terreno_condiciones_fisicas_pkey PRIMARY KEY (id_terreno_condicion);


--
-- Name: trazas_gps_recorrido trazas_gps_recorrido_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.trazas_gps_recorrido
    ADD CONSTRAINT trazas_gps_recorrido_pkey PRIMARY KEY (id_traza);


--
-- Name: ubicacion_territorial ubicacion_territorial_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ubicacion_territorial
    ADD CONSTRAINT ubicacion_territorial_pkey PRIMARY KEY (id_ubicacion);


--
-- Name: sh_caracteristicas_obra uq_sh_caract_cat_cod_etiq; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_caracteristicas_obra
    ADD CONSTRAINT uq_sh_caract_cat_cod_etiq UNIQUE (categoria, codigo_caracteristica, etiqueta);


--
-- Name: usuarios_sistema usuarios_sistema_cedula_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios_sistema
    ADD CONSTRAINT usuarios_sistema_cedula_key UNIQUE (cedula);


--
-- Name: usuarios_sistema usuarios_sistema_correo_electronico_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios_sistema
    ADD CONSTRAINT usuarios_sistema_correo_electronico_key UNIQUE (correo_electronico);


--
-- Name: usuarios_sistema usuarios_sistema_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios_sistema
    ADD CONSTRAINT usuarios_sistema_pkey PRIMARY KEY (id_usuario);


--
-- Name: idx_password_resets_token; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_password_resets_token ON public.password_resets USING btree (token_hash);


--
-- Name: idx_sh_eoh_part_inspeccion; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_sh_eoh_part_inspeccion ON public.sh_inspeccion_eoh_participantes USING btree (id_inspeccion);


--
-- Name: idx_sh_hallazgos_item; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_sh_hallazgos_item ON public.sh_inspeccion_eoh_hallazgos USING btree (id_hallazgo);


--
-- Name: idx_sh_inspeccion_eoh_subcuenca; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_sh_inspeccion_eoh_subcuenca ON public.sh_inspeccion_eoh USING btree (subcuenca_id);


--
-- Name: idx_sh_subcuencas_cuenca_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_sh_subcuencas_cuenca_id ON public.sh_subcuencas USING btree (cuenca_id);


--
-- Name: inspeccion_ciudadanos fk_ic_inspeccion; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspeccion_ciudadanos
    ADD CONSTRAINT fk_ic_inspeccion FOREIGN KEY (id_inspeccion) REFERENCES public.inspeccion_campo(id_inspeccion) ON DELETE CASCADE;


--
-- Name: inspeccion_ciudadanos fk_ic_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspeccion_ciudadanos
    ADD CONSTRAINT fk_ic_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios_sistema(id_usuario) ON DELETE CASCADE;


--
-- Name: inmueble_edificacion fk_inmueble_inspeccion; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inmueble_edificacion
    ADD CONSTRAINT fk_inmueble_inspeccion FOREIGN KEY (id_inspeccion) REFERENCES public.inspeccion_campo(id_inspeccion);


--
-- Name: sh_inspeccion_eoh_hallazgos fk_inspeccion_eoh_hallazgos_hallazgo; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_inspeccion_eoh_hallazgos
    ADD CONSTRAINT fk_inspeccion_eoh_hallazgos_hallazgo FOREIGN KEY (id_hallazgo) REFERENCES public.sh_catalogo_hallazgos_eoh(id_hallazgo);


--
-- Name: inspeccion_campo fk_inspeccion_inspector; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspeccion_campo
    ADD CONSTRAINT fk_inspeccion_inspector FOREIGN KEY (id_inspector) REFERENCES public.inspectores_imgrad(id_inspector);


--
-- Name: inspeccion_campo fk_inspeccion_sitio; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspeccion_campo
    ADD CONSTRAINT fk_inspeccion_sitio FOREIGN KEY (id_sitio) REFERENCES public.sitio_fisico_inspeccionado(id_sitio);


--
-- Name: inspectores_imgrad fk_inspector_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspectores_imgrad
    ADD CONSTRAINT fk_inspector_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios_sistema(id_usuario);


--
-- Name: edificacion_tipologia_materiales fk_mat_entrepiso; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.edificacion_tipologia_materiales
    ADD CONSTRAINT fk_mat_entrepiso FOREIGN KEY (id_material_entrepiso) REFERENCES public.catalogo_tipos_techo_entre_piso(id_catalogo);


--
-- Name: edificacion_tipologia_materiales fk_mat_pared; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.edificacion_tipologia_materiales
    ADD CONSTRAINT fk_mat_pared FOREIGN KEY (id_material_pared) REFERENCES public.catalogo_tipos_pared(id_catalogo);


--
-- Name: edificacion_tipologia_materiales fk_mat_techo; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.edificacion_tipologia_materiales
    ADD CONSTRAINT fk_mat_techo FOREIGN KEY (id_material_techo) REFERENCES public.catalogo_tipos_techo_entre_piso(id_catalogo);


--
-- Name: nucleo_familiar fk_nucleo_inmueble; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nucleo_familiar
    ADD CONSTRAINT fk_nucleo_inmueble FOREIGN KEY (id_inmueble) REFERENCES public.inmueble_edificacion(id_inmueble);


--
-- Name: sh_obra_caract_obra fk_obra_carac_caracteristica; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_obra_caract_obra
    ADD CONSTRAINT fk_obra_carac_caracteristica FOREIGN KEY (id_caracteristica) REFERENCES public.sh_caracteristicas_obra(id_caracteristica);


--
-- Name: sh_obra_caract_obra fk_obra_carac_obra; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_obra_caract_obra
    ADD CONSTRAINT fk_obra_carac_obra FOREIGN KEY (id_obra) REFERENCES public.sh_obra(id_obra);


--
-- Name: ocupante_miembro_familiar fk_ocupante_instruccion; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocupante_miembro_familiar
    ADD CONSTRAINT fk_ocupante_instruccion FOREIGN KEY (id_nivel_instruccion) REFERENCES public.catalogo_niveles_instruccion(id_catalogo);


--
-- Name: ocupante_miembro_familiar fk_ocupante_laboral; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocupante_miembro_familiar
    ADD CONSTRAINT fk_ocupante_laboral FOREIGN KEY (id_situacion_laboral) REFERENCES public.catalogo_situacion_laboral(id_catalogo);


--
-- Name: ocupante_miembro_familiar fk_ocupante_nucleo; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocupante_miembro_familiar
    ADD CONSTRAINT fk_ocupante_nucleo FOREIGN KEY (id_nucleo) REFERENCES public.nucleo_familiar(id_nucleo);


--
-- Name: ocupante_miembro_familiar fk_ocupante_parentesco; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ocupante_miembro_familiar
    ADD CONSTRAINT fk_ocupante_parentesco FOREIGN KEY (id_parentesco) REFERENCES public.catalogo_parentescos(id_catalogo);


--
-- Name: sh_inspeccion_eoh fk_sh_eoh_inspeccion_base; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_inspeccion_eoh
    ADD CONSTRAINT fk_sh_eoh_inspeccion_base FOREIGN KEY (id_inspeccion) REFERENCES public.inspeccion_campo(id_inspeccion) ON DELETE CASCADE;


--
-- Name: sh_inspeccion_eoh fk_sh_eoh_subcuenca; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_inspeccion_eoh
    ADD CONSTRAINT fk_sh_eoh_subcuenca FOREIGN KEY (subcuenca_id) REFERENCES public.sh_subcuencas(id) ON DELETE SET NULL;


--
-- Name: sh_inspeccion_eoh_hallazgos fk_sh_hallazgo_eoh; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_inspeccion_eoh_hallazgos
    ADD CONSTRAINT fk_sh_hallazgo_eoh FOREIGN KEY (id_inspeccion) REFERENCES public.sh_inspeccion_eoh(id_inspeccion) ON DELETE CASCADE;


--
-- Name: sh_inspeccion_eoh_participantes fk_sh_part_inspeccion; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_inspeccion_eoh_participantes
    ADD CONSTRAINT fk_sh_part_inspeccion FOREIGN KEY (id_inspeccion) REFERENCES public.inspeccion_campo(id_inspeccion) ON DELETE CASCADE;


--
-- Name: sh_subcuencas fk_sh_subcuenca_cuenca; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sh_subcuencas
    ADD CONSTRAINT fk_sh_subcuenca_cuenca FOREIGN KEY (cuenca_id) REFERENCES public.sh_cuencas(id) ON DELETE RESTRICT;


--
-- Name: sitio_fisico_inspeccionado fk_sitio_ubicacion; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sitio_fisico_inspeccionado
    ADD CONSTRAINT fk_sitio_ubicacion FOREIGN KEY (id_ubicacion) REFERENCES public.ubicacion_territorial(id_ubicacion);


--
-- Name: solicitudes_ciudadanas fk_solicitud_inspeccion; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.solicitudes_ciudadanas
    ADD CONSTRAINT fk_solicitud_inspeccion FOREIGN KEY (id_inspeccion) REFERENCES public.inspeccion_campo(id_inspeccion);


--
-- Name: solicitudes_ciudadanas fk_solicitud_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.solicitudes_ciudadanas
    ADD CONSTRAINT fk_solicitud_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios_sistema(id_usuario);


--
-- Name: terreno_condiciones_fisicas fk_terreno_inmueble; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.terreno_condiciones_fisicas
    ADD CONSTRAINT fk_terreno_inmueble FOREIGN KEY (id_inmueble) REFERENCES public.inmueble_edificacion(id_inmueble);


--
-- Name: edificacion_tipologia_materiales fk_tipologia_inmueble; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.edificacion_tipologia_materiales
    ADD CONSTRAINT fk_tipologia_inmueble FOREIGN KEY (id_inmueble) REFERENCES public.inmueble_edificacion(id_inmueble);


--
-- Name: trazas_gps_recorrido fk_traza_inspector; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.trazas_gps_recorrido
    ADD CONSTRAINT fk_traza_inspector FOREIGN KEY (id_inspector) REFERENCES public.inspectores_imgrad(id_inspector);


--
-- Name: usuarios_sistema fk_usuario_rol; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios_sistema
    ADD CONSTRAINT fk_usuario_rol FOREIGN KEY (id_rol) REFERENCES public.roles_sistema(id_rol);


--
-- Name: password_resets password_resets_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.password_resets
    ADD CONSTRAINT password_resets_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuarios_sistema(id_usuario) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

