-- Schema de sh_direccion_dept (PostgreSQL 16.4, BD imgrad_db).
-- Corresponde al catalogo de direcciones/departamentos (antes "direcciones_dept").
-- Extraido con pg_dump --schema-only --no-owner --no-privileges.

CREATE TABLE public.sh_direccion_dept (
    id integer NOT NULL,
    nombre character varying(50) NOT NULL
);

ALTER TABLE ONLY public.sh_direccion_dept
    ADD CONSTRAINT "SH_DIRECCION_DEPT_pkey" PRIMARY KEY (id);
