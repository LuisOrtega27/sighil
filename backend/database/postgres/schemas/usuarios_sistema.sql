-- Schema de usuarios_sistema (PostgreSQL 16.4, BD imgrad_db).
-- Extraido con pg_dump --schema-only --no-owner --no-privileges.
-- Dependencias externas: public.roles_sistema y public.sh_direccion_dept.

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
    telefono character varying(30),
    usuario character varying(20),
    direccion_dept_id integer
);

CREATE SEQUENCE public.usuarios_sistema_id_usuario_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.usuarios_sistema_id_usuario_seq OWNED BY public.usuarios_sistema.id_usuario;

ALTER TABLE ONLY public.usuarios_sistema ALTER COLUMN id_usuario SET DEFAULT nextval('public.usuarios_sistema_id_usuario_seq'::regclass);

ALTER TABLE ONLY public.usuarios_sistema
    ADD CONSTRAINT usuarios_sistema_cedula_key UNIQUE (cedula);

ALTER TABLE ONLY public.usuarios_sistema
    ADD CONSTRAINT usuarios_sistema_correo_electronico_key UNIQUE (correo_electronico);

ALTER TABLE ONLY public.usuarios_sistema
    ADD CONSTRAINT usuarios_sistema_pkey PRIMARY KEY (id_usuario);

CREATE INDEX fki_fk_usuario_direccion_dept ON public.usuarios_sistema USING btree (direccion_dept_id);

ALTER TABLE ONLY public.usuarios_sistema
    ADD CONSTRAINT fk_usuario_direccion_dept FOREIGN KEY (direccion_dept_id) REFERENCES public.sh_direccion_dept(id);

ALTER TABLE ONLY public.usuarios_sistema
    ADD CONSTRAINT fk_usuario_rol FOREIGN KEY (id_rol) REFERENCES public.roles_sistema(id_rol);
