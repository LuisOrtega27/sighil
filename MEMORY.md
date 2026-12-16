# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~60 líneas: resume o elimina lo
que ya no aporte.

## Estado actual
- Auth por cookie `HttpOnly` + roles 1–5; `/me` restaura la sesión.
- SIROH: fichas EOH con guardado en dos pasos, ver/editar y ficha plana.
- SIROH incluye Dashboard (`/siroh/dashboard?sub=`) con sub-items en el menú lateral sincronizados con sus pestañas (datos mock) y Meteorología con subvista propia.
- PRMAU: vulnerabilidad física (`ficha_vf`) y socioeconómico (`ficha_se`),
  con navegación por pestañas horizontales compartida (`usePrmauTabs`).
- Perfil (datos + clave) y Administración (usuarios, roles, estatus, stats).
- Backend con catálogos, SIROH, PRMAU y admin; esquemas y migraciones en
  `backend/database/`.
- Estilos con paleta institucional (`#0f2c59` / `#1d70b8` / `#f8fafc`) en
  `src/index.css`; SIROH/PRMAU usan `siroh.css`/`prmau.css` mínimos.

## Decisiones (y por qué)
- Cookie `HttpOnly` + `SameSite=Lax` y proxy `/api` en dev: sesión de primera
  parte que sobrevive la recarga.
- `/me` responde `200` con `null` (no 401) para no ensuciar la restauración.
- Permisos en `auth/permissions.js` y `lib/roles.js`: una sola verdad, espejo
  frontend/backend.
- SIROH en dos pasos (`POST` crea fila y devuelve id; `PATCH` completa)
  porque el flujo original guardaba por partes.
- Transcriptor limitado con `user_id` + `finalizado`: completa una vez su
  propio borrador.
- Socioeconómico referencia la ficha de vulnerabilidad con `control_vfisica`;
  los ocupantes se guardan como JSON.
- `trim` central en request/response (incluye filas MySQL) para datos
  consistentes.
- `Sidebar.jsx` es solo contenedor visual (`children`/`footer`); cada página
  (`Siroh.jsx`, `Prmau.jsx`) maneja su lógica de rutas, submenús y acciones.
- Dashboard SIROH traducido a React (`siroh/Dashboard.jsx` + `dashboard.css`);
  datos mock locales y TODO de conexión a `/api/siroh`. Acceso: `CONSULTA`.
- Pendiente: persistencia de los 4 módulos cartográficos, `initMap`, catálogo
  de organizaciones.

## Aprendizajes y errores a evitar
- En `ficha_eoh` la columna es `user_id`, no `usuario_id`.
- No duplicar rutas; una misma ruta solo debe registrarse una vez.
- No existe `siroh/styles.js`: las constantes viven en `components/formStyles.js`.
- `react-refresh` obliga a separar el contexto (`context/auth.js`) del provider.
- No hardcodear la API key de Google Maps; usar `VITE_GMAPS_KEY`.
- Defaults de puerto desalineados: backend `4001` vs proxy Vite `4000`; los
  `.env` de desarrollo alinean ambos en `4000`.
- No confiar en ids del cliente: usar `req.user`.

## Bugs conocidos / a verificar
- Alta EOH puede fallar: `INSERT INTO ficha_eoh (usuario_id)` no coincide con
  el esquema (`user_id`).
- `GET /api/catalogos/parroquias` está registrado dos veces
  (`getParroquias` y `getVulnManzanas`); el segundo handler nunca se ejecuta.
- Geoportal: API key de Google Maps hardcodeada como fallback (mover a
  `frontend/.env` y rotarla).
- Puertos por defecto desalineados (4001 backend / 4000 proxy) si faltan los
  `.env`.

## Próximos pasos
- Conectar Dashboard SIROH a datos reales de `/api/siroh` (y definir agregaciones en backend).
- Corregir el `INSERT` de `ficha_eoh` y la ruta duplicada de catálogos.
- Mover la key de Maps a `frontend/.env`.
- Conectar Territorial, Meteorología, Hidrología y Morfometría al backend.
- Implementar `initMap` y el mapa real del Geoportal.
