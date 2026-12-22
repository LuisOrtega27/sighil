-- Schema de inspectores_imgrad (PostgreSQL 16.4, BD imgrad_db).
-- Extraido con pg_dump --schema-only --no-owner --no-privileges.
-- Dependencia externa: public.usuarios_sistema.

CREATE TABLE public.inspectores_imgrad (
    id_inspector integer NOT NULL,
    id_usuario integer NOT NULL,
    codigo_credencial character varying(50) NOT NULL
);

CREATE SEQUENCE public.inspectores_imgrad_id_inspector_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.inspectores_imgrad_id_inspector_seq OWNED BY public.inspectores_imgrad.id_inspector;

ALTER TABLE ONLY public.inspectores_imgrad ALTER COLUMN id_inspector SET DEFAULT nextval('public.inspectores_imgrad_id_inspector_seq'::regclass);

ALTER TABLE ONLY public.inspectores_imgrad
    ADD CONSTRAINT inspectores_imgrad_codigo_credencial_key UNIQUE (codigo_credencial);

ALTER TABLE ONLY public.inspectores_imgrad
    ADD CONSTRAINT inspectores_imgrad_id_usuario_key UNIQUE (id_usuario);

ALTER TABLE ONLY public.inspectores_imgrad
    ADD CONSTRAINT inspectores_imgrad_pkey PRIMARY KEY (id_inspector);

ALTER TABLE ONLY public.inspectores_imgrad
    ADD CONSTRAINT fk_inspector_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios_sistema(id_usuario);
