---
name: codigo-catastral
description: Estandariza y valida el codigo catastral de PRMAU (ficha_vf/ficha_se) en este repo. Usar siempre que se toque cod_catastral, formularios PRMAU (vulnerabilidad/socioeconomico), catalogos geograficos (estado/municipio/parroquia/sector/manzana), migraciones o validaciones relacionadas con el codigo catastral, aunque el pedido no diga "skill". Aplica el formato canonico, segmentos, padding, longitudes y reglas de calculo.
---

# Codigo catastral (PRMAU)

Usa esta guia cuando haya que crear, revisar o modificar cualquier logica de `cod_catastral` en SIGHIL/PRMAU.

## Fuente de verdad en el repo

- Frontend (builder): `frontend/src/components/prmau/codigoCatastral.js`
- Form vulnerabilidad: `frontend/src/components/prmau/FormVulne.jsx` (usa `buildCodigoCatastral`)
- Form socioeconomico: `frontend/src/components/prmau/FormSocio.jsx` (usa `buildCodigoCatastralSocio`)
- Vista/listado: `frontend/src/components/prmau/ViewRegistrosVulneModal.jsx` (muestra `cod_catastral`)
- Backend (validacion/almacenado): `backend/src/controllers/prmau.controller.js` (`toText(..., 36)`, validacion de socio)
- Esquemas/migraciones: `backend/database/schemas/ficha_vf.sql`, `backend/database/schemas/ficha_se.sql`, `backend/database/migrations/006_ficha_se_ajustes.sql`

Si hay duda, alinea el comportamiento con `codigoCatastral.js` y con los formularios actuales.

## Formatos canonicos

Hay dos formatos. No mezclarlos.

### 1) Vulnerabilidad fisica (`ficha_vf`)

- Formato: `EE-MMM-PPP-U01-SSS-MMM-PPP`
- Ejemplo: `01-001-012-U01-001-003-000`
- Longitud total: **26** caracteres (incluye guiones)
- Segmentos:
  - `EE` Estado (2)
  - `MMM` Municipio (3)
  - `PPP` Parroquia (3)
  - `U01` Ambito/ambiente fijo (3, alfanumerico)
  - `SSS` Sector (3)
  - `MMM` Manzana (3)
  - `PPP` Parcela (3)

### 2) Socioeconomico (`ficha_se`)

- Formato: `EE-MMM-PPP-U01-SSS-MMM-PPP-SPP-NN-UU`
- Ejemplo: `01-001-012-U01-001-003-000-000-00-00`
- Longitud total: **36** caracteres (incluye guiones)
- Segmentos: los 7 de vulnerabilidad + 
  - `SPP` Subparcela (3)
  - `NN` Nivel (2)
  - `UU` Unidad (2)

## Reglas de normalizacion

- Segmentos numericos (`estado, municipio, parroquia, sector, manzana, parcela, subparcela, nivel, unidad`):
  - convertir a string y `trim()`
  - rechazar vacio
  - rechazar si excede el ancho del segmento
  - completar con ceros a la izquierda (`padStart(ancho, "0")`)
- `ambito`:
  - valor por defecto `U01`
  - **no** se rellena con ceros
  - debe tener longitud exacta 3; si no, el codigo queda invalido/vacio
- El codigo completo solo es valido cuando **todos** los segmentos son validos.
- El builder devuelve cadena vacia (`""`) si falta o es invalido algun segmento.
- En formularios, `cod_catastral` es de solo lectura y se calcula automaticamente.

## Valores fijos actuales (UI)

En los formularios PRMAU actuales:
- Estado fijo: `01` (DISTRITO CAPITAL)
- Municipio fijo: `001` (LIBERTADOR)
- Ambito fijo: `U01`

Parroquia/Sector/Manzana vienen de catalogos (campo `codigo`/`cod`); Parcela/Subparcela/Nivel/Unidad los ingresa el usuario.

## BD / backend

- `ficha_vf.cod_catastral`: `VARCHAR(36)` en schema actual (el valor de vulnerabilidad usa 26 chars; no truncar).
- `ficha_se.cod_catastral`: `VARCHAR(36)`.
- Backend guarda `cod_catastral` como texto (`toText(payload.cod_catastral, 36)`).
- Para socioeconomico, `cod_catastral` es requerido y debe ser valido (longitud/forma coherente con el formato de 36).

## Cambios seguros

- No cambiar el orden de segmentos ni los separadores `-`.
- No cambiar `U01` salvo requerimiento explicito del dominio.
- Si agregas un nuevo formato, define constante de longitud, builder y validacion en backend; actualiza formularios y docs.
- Mantener compatibilidad con valores existentes en BD (pueden venir nulos o con formatos previos); no "romper" lecturas.
- Al tocar frontend PRMAU, conservar `id/name/placeholder` y comportamiento actual salvo pedido.
- Verificar con `npm run lint` y `npm run build` en `frontend/` cuando se modifique UI/logica frontend.

## Ejemplos rapidos

- Vulnerabilidad valida: `01-001-002-U01-003-001-007` (26)
- Socioeconomico valida: `01-001-002-U01-003-001-007-001-02-03` (36)
- Invalida (segmento faltante): `01-001-002-U01-003-001-` -> no generar
- Invalida (ambito): `01-001-002-U1-003-001-007` -> no generar
