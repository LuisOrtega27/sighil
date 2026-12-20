---
name: html-a-jsx
description: Convierte archivos o bloques HTML a JSX/React de forma segura y fiel. Usar siempre que el usuario pida traducir, migrar, convertir o pasar HTML a JSX/React, transformar markup estático a componentes, adaptar atributos HTML (class, for, style, onclick) a React, o integrar una maqueta HTML en este proyecto SIGHIL, aunque no lo pida como "skill". También aplica al revisar conversiones HTML→JSX para corregir diferencias de sintaxis o comportamiento.
---

# HTML a JSX

Usa esta guía para traducir HTML a JSX manteniendo el comportamiento, la semántica y las convenciones del proyecto.

## Antes de convertir

- Lee el HTML completo y el contexto donde se va a integrar (ruta, componente padre, estilos, datos, handlers).
- Identifica qué partes son estructura, qué partes son estado/interacción y qué partes son texto fijo.
- En este repo, revisa primero `AGENTS.md`, `frontend/src/index.css`, `frontend/src/components/formStyles.js` y `frontend/src/components/formPrimitives.jsx` para reutilizar patrones existentes.
- Si la conversión toca una pantalla existente, busca componentes similares en `frontend/src/pages/` o `frontend/src/components/` y sigue su estilo.

## Reglas del proyecto SIGHIL (prioridad alta)

- Conserva **verbatim** `id`, `name`, `value`, `pattern`, `placeholder`, textos visibles y mensajes del HTML original, incluidos errores de tipeo, salvo pedido explícito.
- No reintroduzcas HTML estático en `frontend/src/pages/` fuera del entry `frontend/index.html`.
- Usa Tailwind y utilidades/tokens del proyecto; reutiliza constantes de `components/formStyles.js` y primitivas de `components/formPrimitives.jsx` cuando aplique.
- No combines utilidades Tailwind del mismo atributo en una misma clase (ej. dos `bg-*`, dos `px-*`, dos `text-*`). Si necesitas variantes, crea constantes/clases autocontenidas.
- Usa `react-icons` para iconos; no agregues CDN de Font Awesome.
- Estado de secciones SPA: usa `react-router-dom` (`NavLink`, params/query) cuando corresponda; no inventes estado global innecesario.
- Si separas hooks/contextos, respeta la regla de `react-refresh` (contexto en `context/*.js`).
- No agregues dependencias ni frameworks.
- Al terminar cambios frontend, verifica con `npm run lint` y `npm run build`.

## Mapeo de sintaxis HTML → JSX

Aplica estas transformaciones de forma mecánica:

- `class` → `className`.
- `for` → `htmlFor`.
- Atributos con guiones no estándar DOM → camelCase cuando React lo exige (`tabindex` → `tabIndex`, `readonly` → `readOnly`, `maxlength` → `maxLength`, `colspan` → `colSpan`, etc.).
- `style="..."` string → objeto JS: `style={{ backgroundColor: "#fff" }}`. Prefiere Tailwind si el proyecto ya usa utilidades.
- Comentarios HTML `<!-- ... -->` → `{/* ... */}`.
- Etiquetas vacías deben cerrarse: `<img />`, `<input />`, `<br />`, `<hr />`.
- Texto con `<`, `>`, `&` problemáticos: usa entidades válidas o expresiones JS seguras.
- `onclick`, `onchange`, etc. en minúscula → `onClick`, `onChange`, y pasan funciones, no strings.
- Atributos booleanos: `disabled`/`checked`/`required` como booleanos JSX (`required`, `disabled={condicion}`).
- `value` fijo en inputs controlados requiere estado + `onChange`; si no hay lógica, usa `defaultValue`/`defaultChecked` según el caso.
- Listas repetidas: extrae datos a arrays y usa `.map()` con `key` estable (id real; evita índice si el orden puede cambiar).

## JavaScript embebido y comportamiento

- No copies `<script>` inline tal cual. Convierte la lógica a:
  - estado con `useState`/`useReducer`;
  - efectos con `useEffect` (solo para sincronización real con sistemas externos);
  - handlers (`handleSubmit`, `handleChange`, etc.).
- Reemplaza manipulación DOM (`document.querySelector`, `classList`, `innerHTML`) por estado/render declarativo.
- Reemplaza navegación por `<Link>`/`NavLink`/`useNavigate` cuando sea interna.
- Formularios: integra con el patrón del módulo (en este repo, muchas pantallas usan `react-hook-form` y toasts con `react-toastify`).
- Llamadas a API: usa clientes existentes en `frontend/src/api/` y maneja errores con mensajes claros.

## Conversión por tipo de bloque

### Markup estático
- Copia la estructura y traduce atributos.
- Mantén semántica (`header`, `main`, `nav`, `section`, `button`, `label`).

### Formularios
- Mantén `id`/`name`/`htmlFor` conectados.
- Conserva validaciones nativas (`required`, `pattern`, `maxLength`, `min`, `max`) si estaban en el HTML.
- Decide controlado/no controlado según necesidad real; no mezcles ambos para el mismo campo.

### Tablas/listas
- Conserva encabezados y orden.
- Extrae filas repetidas a datos cuando haya duplicación clara.

### Modales/menus/desplegables
- Modela apertura/cierre con estado.
- Soporta cierre por botón y, si ya existe patrón en el proyecto, por Escape/backdrop usando componentes compartidos (`Modal`).

## Accesibilidad y calidad

- Botones que ejecutan acciones deben ser `<button type="button">` (o `submit` en formularios).
- Enlaces de navegación deben ser `<a>`/`<Link>` con destino real.
- Imágenes: conserva `alt`; si es decorativa, `alt=""`.
- Inputs deben tener label asociado (`htmlFor`/`id`) o `aria-label` cuando no haya label visible.
- No uses `dangerouslySetInnerHTML` salvo que sea imprescindible y el contenido sea confiable/sanitizado.

## Flujo recomendado

1. **Inventario**: lista secciones, campos, ids, eventos y scripts del HTML.
2. **Destino**: decide si será página, componente, o fragmento dentro de uno existente.
3. **Estructura**: convierte markup a JSX válido.
4. **Comportamiento**: migra scripts a estado/handlers/efectos.
5. **Estilos**: mapea CSS a Tailwind/tokens del proyecto sin duplicar atributos.
6. **Integración**: conecta rutas, props, API y componentes compartidos.
7. **Verificación**: ejecuta lint/build y revisa casos clave.

## Checklist final

- [ ] JSX compila (sin atributos HTML inválidos en React).
- [ ] `id`, `name`, `pattern`, `placeholder` y textos preservados (si aplica la regla del proyecto).
- [ ] No hay utilidades Tailwind del mismo atributo duplicadas en una clase.
- [ ] Sin CDN de iconos; iconos vía `react-icons`.
- [ ] Sin manipulación DOM imperativa innecesaria.
- [ ] Inputs/labels y botones/enlaces con semántica correcta.
- [ ] `npm run lint` y `npm run build` pasan en `frontend/` (si se tocó frontend).

## Errores comunes a evitar

- Dejar `class` o `for` en JSX.
- Copiar handlers como strings (`onclick="..."`).
- Olvidar cerrar `<input>`/`img`.
- Usar `style` como string.
- Generar `key` inestable en listas dinámicas.
- Mezclar dos `bg-*`/`text-*`/`p-*` en la misma clase.
- Cambiar textos/ids del original y romper selectores, validaciones o pruebas.
