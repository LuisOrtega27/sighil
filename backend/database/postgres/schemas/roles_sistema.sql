-- Schema de roles_sistema (PostgreSQL 16.4, BD imgrad_db).
-- Extraido con pg_dump --schema-only --no-owner --no-privileges.

CREATE TABLE public.roles_sistema (
    id_rol integer NOT NULL,
    nombre_rol character varying(50) NOT NULL,
    descripcion text
);

CREATE SEQUENCE public.roles_sistema_id_rol_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.roles_sistema_id_rol_seq OWNED BY public.roles_sistema.id_rol;

ALTER TABLE ONLY public.roles_sistema ALTER COLUMN id_rol SET DEFAULT nextval('public.roles_sistema_id_rol_seq'::regclass);

ALTER TABLE ONLY public.roles_sistema
    ADD CONSTRAINT roles_sistema_nombre_rol_key UNIQUE (nombre_rol);

ALTER TABLE ONLY public.roles_sistema
    ADD CONSTRAINT roles_sistema_pkey PRIMARY KEY (id_rol);
