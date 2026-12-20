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

## Decisiones (y por qué)
- Cookie `HttpOnly` + `SameSite=Lax` y proxy `/api` en dev: sesión de primera parte.
- `/me` responde `200` con `null` (no 401) para no ensuciar la restauración.
- Autorización: CASL centraliza reglas por rol (`frontend/src/auth/ability.js` + `backend/src/lib/ability.js`, mantener sincronizados). `permissions.js` conserva solo `ROLES`/`ROLE_LABELS`; `backend/src/lib/roles.js` conserva grupos de roles.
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

## Bugs conocidos / a verificar
- Alta EOH puede fallar: `INSERT INTO ficha_eoh (usuario_id)` no coincide con esquema (`user_id`).
- `GET /api/catalogos/parroquias` registrado dos veces (`getParroquias` y `getVulnManzanas`).
- Geoportal: API key de Google Maps hardcodeada como fallback (mover a `frontend/.env` y rotarla).
- Puertos por defecto desalineados (4001 backend / 4000 proxy) si faltan `.env`.

## Próximos pasos
- Conectar Dashboard SIROH a datos reales de `/api/siroh`.
- Corregir `INSERT` de `ficha_eoh` y la ruta duplicada de catálogos.
- Mover key de Maps a `frontend/.env`.
- Conectar Territorial, Meteorología, Hidrología y Morfometría al backend.
- Implementar `initMap` y el mapa real del Geoportal.

- `RegistroLimpiezas.jsx` y `SaneamientoHidrico.jsx` adaptados a Tailwind/tokens compartidos (`formStyles`); se eliminaron sus `.css` dedicados. No están cableados en rutas/menú.
-  integrado en SIROH: ruta  + item de menú "Diario de registro de limpiezas" (/) y permiso  agregado en  y espejo  (admin/editor/lector/transcriptor, como las otras secciones de consulta).
