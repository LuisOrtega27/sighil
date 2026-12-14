# AGENTS.md

Guía para agentes de código (OpenCode, Claude Code, Cursor, etc.) que
trabajen en este repositorio.

## Visión general

SIGHIL — Sistema de gestión hidrológica municipal (Alcaldía del Municipio
Libertador / IMGRAD). Monorepo npm con `workspaces` que agrupa dos proyectos:

- `frontend/` — SPA en React (Vite + Tailwind).
- `backend/` — API REST en Express (MySQL + JWT en cookies).

Módulos: **SIROH** (fichas EOH y secciones territorial/geoportal/meteorología/
hidrología/morfometría), **PRMAU** (vulnerabilidad física y socioeconómico),
**Perfil** y **Administración**.

## Rol

Actúa como desarrollador frontend senior que escribe código simple, claro y
fácil de entender.

## Comandos

| Comando | Dónde | Qué hace |
|---|---|---|
| `npm run dev` | raíz | Levanta API y SPA con `concurrently` |
| `npm run dev` | `frontend/` | Servidor de desarrollo Vite |
| `npm run lint` | `frontend/` | ESLint (debe pasar en 0 errores) |
| `npm run build` | `frontend/` | Build de producción (debe pasar) |
| `npm run dev` | `backend/` | Express con nodemon (`src/server.js`) |

**Regla:** toda tarea que toque frontend se da por terminada solo después de
`npm run lint` **y** `npm run build` sin errores.

## Stack

Versiones según `frontend/package.json` y `backend/package.json`.

**Frontend:** Vite 8 · React 19 · react-router-dom 7 · Tailwind CSS v4
(`@import "tailwindcss"` + tokens en `@theme` de `src/index.css`) · ESLint
(preset de Vite: react-hooks + react-refresh) · react-hook-form 7 ·
react-icons 5 · react-toastify 11 · axios 1 (clientes en `src/api/`) ·
Leaflet 1 (solo `siroh/CoordinateMapModal.jsx`).

- **Sesión:** cookie `token` `HttpOnly`, `SameSite=Lax`, `secure` en
  producción; con "recordarme" dura 30 días. Se inicia sesión con **correo o
  `username`** y solo si `estatus = activado`. El registro deja al usuario en
  `pendiente` con `rol_id NULL` (sin sesión).
- En desarrollo los clientes de `src/api/` usan `/api` (ruta relativa) y
  `vite.config.js` lo proxya al backend indicado por `VITE_API_URL`; así la
  cookie es de primera parte y sobrevive la recarga. En producción se usa
  `VITE_API_URL` directamente.
- `GET /api/auth/me` devuelve `200` con `null` cuando no hay cookie válida (no
  un 401); `authRequired` protege el resto de endpoints.
- El cliente axios aplica `trimDeep` a body, query y respuesta.
- `react-toastify`: CSS y `<ToastContainer />` se importan una sola vez en
  `src/main.jsx`; los mensajes se emiten con `toast.success()` /
  `toast.error()` desde los componentes.
- Declaradas pero sin uso en `src/`: `dotenv` 18, `js-cookie` 3.

**Backend:** Express 5 · MySQL2 3 · JWT en cookies (`jsonwebtoken` 9 +
`cookie-parser` 1) · `bcryptjs` 3 · `dotenv` 18 · `cors` 2 · nodemon 1.
Declarada sin uso: `pino` 10.

## Autenticación y roles

Roles (misma numeración en frontend y backend):

1. `administrador` — todo.
2. `editor` — crea y edita fichas.
3. `lector` — consulta.
4. `visitante` — solo Geoportal.
5. `transcriptor` — crea registros y completa una vez su propio borrador.

- Fuente de verdad frontend: `src/auth/permissions.js` (`ROLES`,
  `ROUTE_ACCESS`, `SIROH_SECTION_ACCESS`, `SIROH_EDIT_ACCESS`).
- Espejo backend: `src/lib/roles.js` (`ROLES`, `ROLES_ALTA`, `ROLES_CONSULTA`,
  `ROLES_TODOS`). **Mantener ambos sincronizados.**
- Guardas: `ProtectedRoute`, `SectionGuard` y `ModuleIndex` en
  `src/ProtectedRoute.jsx`.

## Rutas del frontend (`src/App.jsx`)

- `/login` → `Login`
- `/` → `Home` (cualquier sesión)
- `/perfil` → `Profile` (cualquier sesión)
- `/administracion` → `Admin` (solo administrador)
- `/siroh` → `Siroh` con rutas hijas: `territorial`, `geoportal`, `siroh`,
  `meteorologia` (`?sub=`), `hidrologia`, `morfometria`
- `/siroh-raw-Form` → `SirohRawForm` (versión plana del formulario)
- `/prmau` → `Prmau` con rutas hijas: `vulnerabilidad`, `socioeconomico`
  (`?control_vfisica=<id ficha_vf>`)
- `/acceso-denegado` → `AccessDenied`

## Backend (`backend/src/`)

Estructura: `routes/ → controllers/ → middlewares/ → lib/`, más `app.js`,
`server.js` y `database.js`.

- Puerto: `PORT` de `.env` o `4001`. Los `.env` de desarrollo alinean backend y
  proxy de Vite en `4000`; si faltan, los defaults (4001/4000) no coinciden.
- CORS: `CORS_ORIGINS` separado por comas (default
  `http://localhost:5173,http://172.16.110.154:5173`), `credentials: true`.
- Middlewares: `authRequired` / `optionalAuth` / `roleRequired` y
  `trimRequest` + `trimResponse` (recorte central de body, query, params y
  respuestas, incluidas filas MySQL).
- Endpoints:

| Prefijo | Contenido |
|---|---|
| `/api/auth` | `register`, `login`, `logout`, `me` |
| `/api/admin` | usuarios (CRUD, rol, clave) y `stats` — solo admin |
| `/api/users` | legacy de usuarios, solo admin (reutiliza el controller de admin) |
| `/api/profile` | perfil y cambio de clave |
| `/api/catalogos` | cuencas, subcuencas, estados, municipios, parroquias, sectores |
| `/api/siroh` | inspecciones (buscar, ver, crear, actualizar) |
| `/api/prmau` | catálogos, vulnerabilidad y socioeconómico |

- Base de datos: `backend/database/schemas/*.sql` y
  `backend/database/migrations/*.sql` (idempotentes). Incluye `usuarios`,
  `roles`, `direcciones`, catálogos y `ficha_eoh` / `ficha_vf` / `ficha_se`.
- El `.env` existe y **no debe subirse** al repo.

## Integración actual

- **SIROH:** guardado en dos pasos sobre `ficha_eoh` — `POST` crea la fila y
  devuelve el `id`; `PATCH` completa los campos. El transcriptor solo puede
  completar una vez su propio borrador (`user_id` + `finalizado = 0`).
- **PRMAU:** vulnerabilidad → `ficha_vf`; socioeconómico → `ficha_se`, que
  referencia la ficha de vulnerabilidad con `control_vfisica` y guarda los
  ocupantes como JSON.
- **Administración:** estadísticas calculadas sobre `ficha_eoh`, `ficha_vf` y
  `ficha_se`.
- **Pendiente:** persistencia de Territorial, Meteorología, Hidrología y
  Morfometría; `initMap` y mapa real del Geoportal; catálogo de
  organizaciones (hoy responde `[]`); enlace "¿La olvidaste?".

## Convenciones del frontend (reglas duras)

1. **Migración HTML → React:** ya no quedan HTML originales en
   `frontend/src/pages/`; solo `frontend/index.html` (entry de Vite). No
   reintroducir HTML estático. Se conservan **verbatim** ids, names, patterns,
   placeholders y textos del original (incluidos sus errores de tipeo) en el
   JSX.
2. **Estilos:** tokens en `@theme` de `src/index.css`; constantes Tailwind
   compartidas en `components/formStyles.js`; primitivas en
   `components/formPrimitives.jsx` (`Field`, `CheckItem`, `RadioItem`,
   `SectionTitle`, ...). Cada módulo aporta sus `options.js` / `helpers.jsx`.
   CSS propio solo para lo que Tailwind no cubre (animaciones, `:has()`,
   scroll-snap) en un `*.css` mínimo.
3. **Nunca combinar utilidades Tailwind del mismo atributo** en una misma
   clase (ej. dos `bg-*`): crear una constante autocontenida; el orden en el
   CSS generado no es garantizable.
4. **Iconos:** siempre usar `react-icons` (no agregar CDN de Font Awesome).
5. El estado de las secciones SPA se alterna con `react-router-dom`; lo que
   deba compartirse o enlazarse vive en la URL (`?sub=`, `?edit=`,
   `?control_vfisica=`).
6. `react-refresh` exige separar hooks/contextos de los componentes: el
   contexto vive en `context/auth.js`; `eslint-disable
   react-refresh/only-export-components` solo para arrays de configuración
   estáticos.
7. **Backend seguro por defecto:** consultas parametrizadas; el `id` del
   usuario sale de `req.user`, nunca del cliente; las columnas internas se
   filtran en el servidor.
8. **No agregar dependencias ni frameworks.** No commitear `.env` ni
   secretos.
9. **Estilos** mantener siempre que sea posible los mismos colores, tipo de
   letra, espaciados y estilo propio del proyecto usando `tailwindcss`.
10. Tras cualquier cambio, verificar con `npm run lint` y `npm run build`.

## Trabajo pendiente / TODOs conocidos

- Persistencia real de Territorial, Meteorología, Hidrología y Morfometría.
- Google Maps (`siroh/Geoportal.jsx`): falta `initMap` y el mapa real; mover
  la API key a `VITE_GMAPS_KEY` (hoy hay un fallback hardcodeado).
- Catálogo de organizaciones y enlace "¿La olvidaste?".
- Bugs conocidos y a verificar: ver `MEMORY.md` (`usuario_id` en
  `ficha_eoh`, ruta duplicada en catálogos, key de Maps).
- Búsqueda de TODOs: `grep -r "TODO(" frontend/src`.

## Memoria

- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las
  decisiones tomadas.
- Al terminar una tarea, actualízalo: estado actual, decisiones importantes
  (con su porqué) y errores a evitar.
- Mantenlo breve (máximo ~60 líneas): resume o elimina lo que ya no aporte.
- Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md`
  en lugar de dejarlo en la memoria.
- No guardes nunca datos sensibles (claves, tokens, datos personales).


**Limites**
1. Siempre: respetar las reglas establecidas.
1. Pregunta: si surge un caso imprevisto, pregunta antes de actuar.
1. Nunca: agregar dependencias o frameworks.
1. Siempre: actualizar `MEMORY.md` al terminar cada tarea.
