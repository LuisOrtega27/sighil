# Guía para restaurar `imgrad_db` en otra computadora

Backup de origen: `backend/database/postgres/imgrad_db_2026-12-21.sql`
(pg_dump plano de PostgreSQL 16.4, generado con `--no-owner --no-privileges`).

> El `.sql` **está ignorado por Git** (`backend/database/postgres/*.sql`).
> Llévalo explícitamente a la otra PC por un canal seguro (USB cifrado, etc.).
> Contiene `password_hash`, cédulas y correos: no subirlo a ningún repo remoto.

---

## 1. Requisitos previos

| Requisito | Por qué |
|---|---|
| **PostgreSQL 16.x** (el dump es de 16.4) | Un dump de 16 no restaura en 15 ni inferior. En 17+ suele funcionar, pero 16 es lo seguro. |
| **PostGIS 3.4.3** + `postgis_tiger_geocoder` + `postgis_topology` + `fuzzystrmatch` | El dump ejecuta `CREATE EXTENSION IF NOT EXISTS ...` (4 extensiones). Sin los archivos de extensión instalados, falla. |
| **Usuario superusuario** (`postgres`) | `CREATE EXTENSION postgis` requiere superusuario (no es extensión *trusted*). |
| **BD de destino ya creada y vacía** | El dump **no** incluye `CREATE DATABASE`. Puedes llamarla de otro modo, da igual. |
| **UTF-8** | El propio dump hace `SET client_encoding = 'UTF8'`. |
| **~200 MB libres** | El archivo pesa 106 KB, pero la BD restaurada crece a ~20 MB por `spatial_ref_sys` + índices. |
| **No editar el archivo** | Si un editor de Windows lo guarda con CRLF, las líneas `COPY ... FROM stdin` se corrompen. Copiar tal cual. |

**Lo que NO hay que preparar** (verificado en el dump): no trae `CREATE DATABASE`,
`CREATE ROLE`, `OWNER TO`, `GRANT` ni `REVOKE`. Cualquier superusuario puede
restaurarlo y será dueño de los objetos.

---

## 2. Opción A — Docker (recomendada, idéntica al entorno actual)

1. Copiar `imgrad_db_2026-12-21.sql` a la otra PC, p.ej.
   `C:\backup\imgrad_db_2026-12-21.sql`.
2. Instalar Docker y arrancar:

   ```bash
   docker pull postgis/postgis:16-3.4
   docker run -d --name mi_postgres_imgrad \
     -e POSTGRES_PASSWORD=LA_MISMA_CLAVE_QUE_EN.backend/.env \
     -e POSTGRES_DB=imgrad_db \
     -p 5432:5432 postgis/postgis:16-3.4
   ```

   > Usa la misma contraseña que en `backend/.env` para no tocar el proyecto;
   > si cambias la clave, actualiza el `.env` allá.

3. Esperar a que arranque:

   ```bash
   docker logs -f mi_postgres_imgrad
   ```

   Termina con `database system is ready to accept connections` (Ctrl+C para salir).

4. Copiar el dump dentro del contenedor y restaurar con aborto ante el primer error:

   ```bash
   docker cp C:\backup\imgrad_db_2026-12-21.sql mi_postgres_imgrad:/tmp/restore.sql
   docker exec mi_postgres_imgrad psql -U postgres -d imgrad_db -v ON_ERROR_STOP=1 -f /tmp/restore.sql
   ```

   Alternativa sin copiar (Bash):

   ```bash
   docker exec -i mi_postgres_imgrad psql -U postgres -d imgrad_db -v ON_ERROR_STOP=1 < backend/database/postgres/imgrad_db_2026-12-21.sql
   ```

5. Verificar (sección 4). Opcional: `docker exec mi_postgres_imgrad rm /tmp/restore.sql`.

---

## 3. Opción B — PostgreSQL instalado nativamente

1. Instalar PostgreSQL 16 + los paquetes de PostGIS/Tiger de esa versión
   (en Debian/Ubuntu: `postgresql-16-postgis-3`, `postgresql-contrib`).
2. Crear la BD vacía:

   ```bash
   createdb -U postgres imgrad_db
   ```

3. Restaurar:

   ```bash
   psql -U postgres -h localhost -d imgrad_db -v ON_ERROR_STOP=1 -f C:\backup\imgrad_db_2026-12-21.sql
   ```

---

## 4. Verificación (valores esperados de la BD original)

```sql
SELECT extname, extversion FROM pg_extension ORDER BY extname;
-- fuzzystrmatch 1.2 | plpgsql 1.0 | postgis 3.4.3
-- postgis_tiger_geocoder 3.4.3 | postgis_topology 3.4.3

SELECT count(*) FROM information_schema.tables WHERE table_schema='public';  -- 32
SELECT count(*) FROM public.usuarios_sistema;     -- 13
SELECT count(*) FROM public.roles_sistema;        -- 7
SELECT count(*) FROM public.catalogo_tipos_pared; -- 7
SELECT count(*) FROM public.spatial_ref_sys;      -- 8500
SELECT count(*) FROM tiger.pagc_lex;              -- 2938
```

Si `psql` terminó sin `ERROR:` y esos números coinciden, la restauración fue fiel.

---

## 5. Errores típicos

| Error | Causa / solución |
|---|---|
| `could not open extension control file "postgis.control"` | Falta PostGIS en el servidor destino → usar imagen `postgis/postgis:16-3.4`. |
| `permission denied to create extension "postgis"` | El usuario no es superusuario → usar `postgres`. |
| `relation "xxx" already exists` | BD de destino no vacía → crear una BD nueva. |
| `invalid byte sequence for encoding "UTF8"` | Archivo corrompido o editado con saltos de línea Windows → recopiarlo sin abrirlo. |
| `syntax error at or near "\."` | El archivo fue recortado al copiar → verificar que termine con `-- PostgreSQL database dump complete`. |

---

## 6. Después de restaurar

- Actualizar `backend/.env` → `POSTGRES_URL` con el nuevo host/puerto/clave
  (**no commitear**).
- Si usas el MCP en esa PC, su wrapper lee la URL desde `backend/.env`;
  reinicia el servicio/OpenCode para que tome el valor nuevo.
- Reiniciar el backend y probar un query simple.
- Borrar el `.sql` de `/tmp` y del USB después de verificar: contiene
  `password_hash`, cédulas y correos.
