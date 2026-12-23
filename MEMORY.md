# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~60 líneas: resume o elimina lo
que ya no aporte.

## Estado actual
- Auth por cookie `HttpOnly` + roles SH (1,5–9); `/me` restaura la sesión. Usuarios migrados a `usuarios_sistema`/`roles_sistema`/`sh_direccion_dept`.
- Autorización con CASL (`@casl/ability`, y `@casl/react` en frontend): habilidad por rol en `frontend/src/auth/ability.js` y espejo en `backend/src/lib/ability.js`. Frontend la expone por `AuthContext` (`ability`) y la usan guardas/menú/acciones; backend la aplica con middleware `can(action, subject)` en rutas (admin/users legacy, SIROH, PRMAU).
- SIROH EOH adaptado al esquema normalizado Postgres (`sh_*`): `backend/src/controllers/siroh.controller.js` mapea el payload legacy plano del form a `inspeccion_campo` + `sh_inspeccion_eoh` + `sh_obra`/`sh_obra_caract_obra` + `sh_inspeccion_eoh_hallazgos` + `sh_inspeccion_eoh_participantes`, y reconstruye el objeto legacy al leer. Guardado en dos pasos y regla de transcriptor (`id_usuario`+`finalizado`) se mantienen.
- SIROH incluye Dashboard (`/siroh/dashboard?sub=`) y Meteorología con subvista propia.
- PRMAU: vulnerabilidad física (`ficha_vf`) y socioeconómico (`ficha_se`) con `control_vfisica` (aún pendientes de migrar a PG).
- Perfil (datos + clave) y Administración (usuarios, roles, estatus, stats) sobre `usuarios_sistema`; `backend/src/lib/userMap.js` mapea columnas, cédula y estatus derivado de `(estado_activo, verificado)`.
- Backend con catálogos, SIROH, PRMAU y admin; esquemas/migraciones en `backend/database/`.
- Estilos con paleta institucional (`#0f2c59` / `#1d70b8` / `#f8fafc`) en `src/index.css`; SIROH/PRMAU usan `siroh.css`/`prmau.css`.
- Componentes compartidos en `components/`: `Modal` (+`ModalLoader`), `FormStatus`, `FormField`, `SectionCard`, `SectionPage`, `FormTabs`, `PrmauGeoFields`; primitivas de formulario solo en `formPrimitives.jsx`.
- Skill local `html-a-jsx` (`.agents/skills/html-a-jsx/SKILL.md`) para conversiones HTML→JSX fieles a convenciones del repo.
- Backend con adaptador `pg` en `backend/src/database.js` (transitorio; traduce `?`/`??`/backticks/`DATE_FORMAT`/`ANY(ARRAY)`). Módulos de usuarios y SIROH EOH ya operan sobre tablas PG reales.
- Postgres en localhost:5432 con clave alineada a `backend/.env`; MCP `postgres` conectado y verificado (v16.4, BD `imgrad_db`, usuario `postgres`).
- Schemas DDL migrados en `backend/database/postgres/schemas/` (extraídos con `pg_dump --schema-only`): `sh_direccion_dept.sql`, `roles_sistema.sql`, `usuarios_sistema.sql`, `inspectores_imgrad.sql`. Diagrama ERD de tablas `sh_*` en `backend/database/postgres/sh_tablas_relaciones.drawio`.
- Backup de `imgrad_db`: `backend/database/postgres/imgrad_db_2026-12-21.sql` (`--no-owner --no-privileges`, vía `docker exec mi_postgres_imgrad`). Datos de 31 tablas `public` verificados; extensiones se regeneran al restaurar. Ignorado en `.gitignore` (`backend/database/postgres/*.sql`). Guía: `GUIA_RESTAURACION_POSTGRES.md`.

## Decisiones (y por qué)
- Cookie `HttpOnly` + `SameSite=Lax` y proxy `/api` en dev: sesión de primera parte.
- `/me` responde `200` con `null` (no 401) para no ensuciar la restauración.
- Autorización: CASL centraliza reglas por rol (`frontend/src/auth/ability.js` + `backend/src/lib/ability.js`, mantener sincronizados). `permissions.js` y `backend/src/lib/roles.js`: ADMIN=1, SH_ADMIN=5, EDITOR=6, LECTOR=7, TRANSCRIPTOR=8, VISITANTE=9 (1 y 5 son admin).
- Roles SH elegidos por el usuario; estatus derivado de bools: `activado`=(activo,verificado), `pendiente`=(activo,!verificado), `desactivado`=(!activo,false). El registro público queda con rol 4 (CIUDADANO) y pendiente.
- El adaptador de `database.js` es transitorio; la migración real debe convertir los controladores a sintaxis nativa de `pg` y mapear tablas legacy a las normalizadas (`sh_*`).
- SIROH EOH: se preserva el contrato del frontend (names legacy + `id`/`ficha_n`) y se traduce en el controlador al modelo normalizado. `inspeccion_campo` es la cabecera (id, usuario, `tipo_levantamiento='CUENCA_EOH'`, finalizado); `sh_inspeccion_eoh` guarda el detalle 1:1; hallazgos/características/participantes se reescriben por reemplazo (`DELETE`+`INSERT`) en cada PATCH. La obra (`sh_obra`) se reusa por nombre (case-insensitive) para no duplicar.
- SIROH en dos pasos (`POST` crea fila; `PATCH` completa) por el flujo original.
- Transcriptor: `id_usuario` + `finalizado` en `inspeccion_campo`; puede crear/cargar pero no editar fichas existentes (`ability.can('edit','SirohFicha')`).
- Socioeconómico referencia vulnerabilidad con `control_vfisica`; ocupantes en JSON.
- `trim` central en request/response (incluye filas MySQL).
- `Sidebar.jsx` es contenedor visual; cada página maneja rutas/submenús/acciones.
- Modales delegan overlay/Escape/backdrop/cabecera en `Modal`; mensajes de envío usan `FormStatus` (box/text) y campos de Perfil/Admin usan `FormField`.
- Formularios: `FormTabs` unifica tabs de SIROH/PRMAU/Morfometría; SIROH usa `SirohFormControls`/`SirohOptionsGroup`; PRMAU usa `PrmauChoiceGrid`, `PrmauGeoFields`, `usePrmauParroquias` y `OcupanteSelect`; `ESTADO_FIJO`/`MUNICIPIO_FIJO` viven en `codigoCatastral.js`.
- Dashboard SIROH: layout 100% Tailwind con constantes autocontenidas; se eliminó `dashboard.css`. Se conservan los `id` de los filtros (`db-*`).

## Aprendizajes y errores a evitar
- En `ficha_eoh` la columna es `user_id`, no `usuario_id`.
- No duplicar rutas en backend.
- No existe `siroh/styles.js`: constantes en `components/formStyles.js`.
- `react-refresh`: separar contexto (`context/auth.js`) del provider.
- No hardcodear la API key de Google Maps; usar `VITE_GMAPS_KEY`.
- Defaults de puerto desalineados (backend 4001 / proxy 4000) si faltan `.env`.
- No confiar en ids del cliente: usar `req.user`.
- `@casl/react` (v3) no exporta `AbilityContext` en esta versión; la habilidad se expone por `AuthContext`.
- MCP `postgres` (`opencode.json`): usar un wrapper `bash -lc` que lee `POSTGRES_URL` de `backend/.env`; el servicio no refresca sus variables de entorno con `service restart`/`stop`+`start`, así que `{env:POSTGRES_URL}` en los args se queda con el valor viejo. No hardcodear la URL (secretos fuera del repo). La caché de npx puede corromperse (reparar borrando su entrada `_npx`).
- Backup sin Docker: `choco install psql16` instala solo el cliente (incluye `pg_dump`, sin servidor); usar `pg_dump -d "$POSTGRES_URL"` con la URL de `backend/.env` (no imprimir la clave). Cliente 16.16 funciona contra server 16.4. `winget` falla aquí por prompt interactivo del source msstore; `choco` sí funciona.

## Bugs conocidos / a verificar
- **Bloqueante residual:** PRMAU (`ficha_vf`/`ficha_se`) y catálogos territoriales (`estados/municipios/parroquias/sectores`) siguen apuntando a tablas no migradas en `imgrad_db`; sus endpoints devolverán error/ vacío hasta migrarlos (catálogos territoriales ahora responden `[]` en vez de 500).
- Schema real vs. flujo EOH: `sh_inspeccion_eoh` exigía `coor_utm_n/e` NOT NULL y `inspeccion_campo` exigía `id_inspector/id_sitio/numero_ficha_control/fecha_hora_levantamiento` NOT NULL, incompatible con el alta en dos pasos. Se relajaron a nullable y se agregaron `inspeccion_campo.id_usuario/finalizado` y `sh_inspeccion_eoh.id_obra` (cambios aplicados en la BD local; **falta plasmarlos en un SQL de migración** en `backend/database/postgres/`).
- `sitio_fisico_inspeccionado` no existe en la BD actual (sí en el backup) y `inspeccion_campo.id_sitio` quedó sin FK; definir modelo de sitio/ubicación cuando se migre territorial.
- `GET /api/catalogos/parroquias` registrado dos veces (`getParroquias` y `getVulnManzanas`).
- Geoportal: API key de Google Maps hardcodeada como fallback (mover a `frontend/.env` y rotarla).
- Puertos por defecto desalineados (4001 backend / 4000 proxy) si faltan `.env`.

## Próximos pasos
- Plasmar en SQL de migración los `ALTER TABLE` aplicados para EOH (nullables + `id_usuario/finalizado/id_obra`).
- Migrar PRMAU (`ficha_vf`/`ficha_se`) y catálogos territoriales a esquema `sh_*`/PG.
- Conectar Dashboard SIROH a datos reales de `/api/siroh`.
- Corregir ruta duplicada de catálogos (`/parroquias`).
- Mover key de Maps a `frontend/.env`.
- Conectar Territorial, Meteorología, Hidrología y Morfometría al backend.
