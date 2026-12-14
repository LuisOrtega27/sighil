# AGENTS.md

Guía para agentes de código (OpenCode, Claude Code, Cursor, etc.) que
trabajen en este repositorio.

## Visión general

SIGHIL — Sistema de gestión hidrológica municipal (Alcaldía del Municipio
Libertador / IMGRAD). Monorepo con dos proyectos independientes:

- `frontend/` — SPA en React (Vite + Tailwind).
- `backend/` — API REST en Express (MySQL + JWT).

## Rol
Actúa como desarrollador frontend senior que escribe código simple, claro y fácil de
entender.

## Comandos

Siempre ejecutarse desde el directorio correspondiente:

| Comando | Dónde | Qué hace |
|---|---|---|
| `npm run dev` | `frontend/` | Servidor de desarrollo Vite |
| `npm run lint` | `frontend/` | ESLint (debe pasar en 0 errores) |
| `npm run build` | `frontend/` | Build de producción (debe pasar) |
| `npm run dev` | `backend/` | Servidor Express con nodemon |

**Regla:** toda tarea que toque frontend se da por terminada solo después de
`npm run lint` **y** `npm run build` sin errores.

## Stack

Versiones según `frontend/package.json` y `backend/package.json` (mayor
declarada en cada una).

**Frontend:** Vite 8 · React 19 · react-router-dom 7 · Tailwind CSS v4
(`@import "tailwindcss"` + tokens en `@theme` de `src/index.css`) · ESLint
(preset de Vite: react-hooks + react-refresh, `allowConstantExport: true`) ·
react-hook-form 7 · react-icons 5 · react-toastify 11 · axios 1 (clientes en
`src/api/`) · Leaflet 1 (`siroh/CoordinateMapModal.jsx`).

- **Sesión:** en desarrollo los clientes de `src/api/` usan `/api` (ruta
  relativa) y `vite.config.js` lo proxya al backend indicado por `VITE_API_URL`.
  Así la cookie `HttpOnly` queda ligada al mismo host que la SPA y no se pierde
  al recargar. En producción se usa `VITE_API_URL` directamente.
- `GET /api/auth/me` es una consulta de sesión: devuelve `200` con `null` cuando
  no hay cookie válida (no un 401); `authRequired` sigue protegiendo el resto de
  endpoints.

- `react-toastify`: el CSS y el `<ToastContainer />` se importan una sola vez
  en `src/main.jsx`; los mensajes se emiten con `toast.success()` /
  `toast.error()` desde los componentes.
- Declaradas pero sin uso en `src/`: `dotenv` 18, `js-cookie` 3.

**Backend:** Express 5 · MySQL2 3 · JWT en cookies (`jsonwebtoken` 9 +
`cookie-parser` 1) · `bcryptjs` 3 · `dotenv` 18 · `pino` 10 · `cors` 2 ·
nodemon 1 (desarrollo).

## Rutas del frontend (`src/App.jsx`)

- `/` → `Home`
- `/login` → `Login`
- `/siroh` → `Siroh` (dashboard SIROH: territorial, geoportal, form de 7
  pestañas, meteorología, hidrología, morfometría)
- `/siroh-raw-Form` → `SirohRawForm` (versión plana del formulario)

## Backend (`backend/src/`)

Estructura: `routes/ → controllers/ → middlewares/ → lib/`, más `database.js`.

- Puerto: `PORT` de `.env` o `4001`; CORS solo permite `http://localhost:5173`.
- Endpoints: `/api/auth`, `/api/users`, `/api/profile` (protegido con
  `authRequired`).
- `usersRequest.http` en la raíz de `backend/` para probar requests.
- El `.env` existe y **no debe subirse** al repo (ver `.gitignore`).

## Convenciones del frontend (reglas duras)

1. **No eliminar los HTML originales** (`frontend/src/pages/*.html`):
   son la fuente de verdad de las migraciones a React y se conservan como
   referencia.
2. **Migración HTML → React** (patrón ya aplicado en `Login.jsx` y
   `Siroh.jsx` + `siroh/`):
   - Estilos → constantes Tailwind en `styles.js`; CSS propio solo para lo
     que Tailwind no cubre (animaciones, `:has()`, scroll-snap), en un
     `*.css` mínimo importado por el componente.
   - Marcado repetitivo → arrays en `options.js` + componentes helper en
     `helpers.jsx` (`Field`, `CheckItem`, `RadioItem`, `TabBtn`, ...).
   - Conservar **verbatim** ids, names, patterns, placeholders y textos del
     original (incluidos sus errores de tipeo).
3. **Nunca combinar utilidades Tailwind del mismo atributo** en una misma
   clase (ej. `bg-secondary` + `bg-success`): crear una constante aparte
   con color/padding propios; el orden en el CSS generado no es garantizable.
4. **Sin backend disponible:** los submits usan `e.preventDefault()` +
   `alert(...)` + comentario `// TODO(backend)`; las tablas vacías muestran
   una fila "Sin datos — pendiente de conexión con el backend."
5. **Iconos:** siempre usar la libreria de `react-icons` (no agregar CDN de Font Awesome).
6. El estado de las secciones SPA se alterna usando `react-router-dom`.
7. **Estilos** mantener siempre que sea posible los mismos colores tipo de letra, espaciados 
    y estilo propio del proyecto usando `tailwindcss`.
8. Tras cualquier cambio, verificar con `npm run lint` y `npm run build`.


## Trabajo pendiente / TODOs conocidos

- **Google Maps** (`siroh/Geoportal.jsx`): el loader de la API está
  adaptado, pero falta `initMap` y el mapa real (el JS original
  `js/services/google_maps_api/map.js` no existe); `model-viewer` y
  `extended-component-library` no se incluyen porque nada los usa.
- **Backend:** todas las tablas y submits del frontend están esperando
  endpoints (marcados `TODO(backend)` en el código).
- Búsqueda de TODOs: `grep -r "TODO(" frontend/src`.

**Limites**
1. Siempre: actualizar `MEMORY.md` al terminar cada tarea. 

## Memoria
- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones
tomadas.
- Al terminar una tarea, actualízalo: estado actual, decisiones importantes (con su
porqué) y errores a evitar.
- Mantenlo breve (máximo ~50 líneas): resume o elimina lo que ya no aporte.
- Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md` en lugar de
dejarlo en la memoria.
- No guardes nunca datos sensibles (claves, tokens, datos personales). 