# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~60 líneas: resume o elimina lo
que ya no aporte.

## Estado actual
- Auth por cookie `HttpOnly` + roles 1–5; `/me` restaura la sesión.
- Autorización con CASL (`@casl/ability`, y `@casl/react` en frontend): habilidad por rol en `frontend/src/auth/ability.js` y espejo en `backend/src/lib/ability.js`. Frontend la expone por `AuthContext` (`ability`) y la usan guardas/menú/acciones; backend la aplica con middleware `can(action, subject)` en rutas (admin/users legacy, SIROH, PRMAU).
- SIROH: fichas EOH con guardado en dos pasos, ver/editar y ficha plana.
- SIROH incluye Dashboard (`/siroh/dashboard?sub=`) y Meteorología con subvista propia.
- PRMAU: vulnerabilidad física (`ficha_vf`) y socioeconómico (`ficha_se`) con `control_vfisica`.
- Perfil (datos + clave) y Administración (usuarios, roles, estatus, stats).
- Backend con catálogos, SIROH, PRMAU y admin; esquemas/migraciones en `backend/database/`.
- Estilos con paleta institucional (`#0f2c59` / `#1d70b8` / `#f8fafc`) en `src/index.css`; SIROH/PRMAU usan `siroh.css`/`prmau.css`.
- Componentes compartidos en `components/`: `Modal` (+`ModalLoader`), `FormStatus`, `FormField`, `SectionCard`, `SectionPage`, `FormTabs`, `PrmauGeoFields`; primitivas de formulario solo en `formPrimitives.jsx`.
- Skill local `html-a-jsx` (`.agents/skills/html-a-jsx/SKILL.md`) para conversiones HTML→JSX fieles a convenciones del repo.
- Backend migrado de `mysql2` a `pg`: `backend/src/database.js` usa `POSTGRES_URL` y expone un adaptador temporal que traduce `?`/`??`/backticks a `$n`/comillas dobles y devuelve `[rows]` / `insertId` / `affectedRows` (los controladores siguen sin cambios).
- Postgres en localhost:5432 con clave alineada a `backend/.env`; MCP `postgres` conectado y verificado (v16.4, BD `imgrad_db`, usuario `postgres`).
- Backup de `imgrad_db`: `backend/database/postgres/imgrad_db_2026-12-21.sql` (pg_dump plano, `--no-owner --no-privileges`, vía `docker exec mi_postgres_imgrad` — `pg_dump` no está en el host). Verificado: datos de las 31 tablas `public` coinciden; datos de extensiones (`spatial_ref_sys`, `tiger.*`) se regeneran con `CREATE EXTENSION` al restaurar. Contiene hashes/personales: ignorado en `.gitignore` (`backend/database/postgres/*.sql`). Guía de restauración en otra PC: `GUIA_RESTAURACION_POSTGRES.md` (raíz).

## Decisiones (y por qué)
- Cookie `HttpOnly` + `SameSite=Lax` y proxy `/api` en dev: sesión de primera parte.
- `/me` responde `200` con `null` (no 401) para no ensuciar la restauración.
- Autorización: CASL centraliza reglas por rol (`frontend/src/auth/ability.js` + `backend/src/lib/ability.js`, mantener sincronizados). `permissions.js` conserva solo `ROLES`/`ROLE_LABELS`; `backend/src/lib/roles.js` conserva grupos de roles.
- El adaptador de `database.js` es transitorio; la migración real debe convertir los controladores a sintaxis nativa de `pg` y mapear las tablas antiguas (`usuarios`, `ficha_eoh`, `ficha_vf`, `ficha_se`, catálogos) a las normalizadas (`usuarios_sistema`, `roles_sistema`, `sh_*`).
- SIROH en dos pasos (`POST` crea fila; `PATCH` completa) por el flujo original.
- Transcriptor: `user_id` + `finalizado`; puede crear/cargar pero no editar fichas existentes (`ability.can('edit','SirohFicha')`).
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
- **Bloqueante tras migrar a Postgres:** los controladores consultan tablas que NO existen en `imgrad_db` (`usuarios`, `roles`, `ficha_eoh`, `ficha_vf`, `ficha_se`, catálogos). Solo están `usuarios_sistema`, `roles_sistema` y las `sh_*`. Verificado: `relation "usuarios" does not exist`.
- Si el shell tiene `POSTGRES_URL` exportado con clave vieja, `dotenv` no lo sobrescribe y `pg` falla con `password authentication failed`; en esa sesión hay que `env -u POSTGRES_URL` para probar.
- Alta EOH puede fallar: `INSERT INTO ficha_eoh (usuario_id)` no coincide con esquema (`user_id`).
- `GET /api/catalogos/parroquias` registrado dos veces (`getParroquias` y `getVulnManzanas`).
- Geoportal: API key de Google Maps hardcodeada como fallback (mover a `frontend/.env` y rotarla).
- Puertos por defecto desalineados (4001 backend / 4000 proxy) si faltan `.env`.

## Próximos pasos
- Definir el mapeo real de tablas/columnas y adaptar controladores a `pg` nativo (o crear vistas de compatibilidad en `imgrad_db`); luego retirar el adaptador de `database.js`.
- Conectar Dashboard SIROH a datos reales de `/api/siroh`.
- Corregir `INSERT` de `ficha_eoh` y la ruta duplicada de catálogos.
- Mover key de Maps a `frontend/.env`.
- Conectar Territorial, Meteorología, Hidrología y Morfometría al backend.
- Implementar `initMap` y el mapa real del Geoportal.
