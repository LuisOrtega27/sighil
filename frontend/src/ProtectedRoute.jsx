import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "./context/auth"
import { canAccessRoute, canAccessSirohSection } from "./auth/ability"

export const ProtectedRoute = ({ route }) => {
    // 1. Lee sesion + habilidad CASL desde el contexto (la habilidad ya viene calculada por rol).
    const {isAuthenticated, loading, ability} = useAuth()

    // 2. Mientras se restaura la sesion (/me) no se decide nada para evitar rebotes a /login.
    if(loading) return <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300 text-sm">Verificando sesión…</div>

    // 3. Sin sesion -> /login. Con sesion pero sin permiso CASL para la ruta -> /acceso-denegado.
    if(!isAuthenticated) return <Navigate to={"/login"} replace/>

    if(route && !canAccessRoute(ability, route)) return <Navigate to={"/acceso-denegado"} replace/>

    // 4. Autenticado y autorizado: renderiza las rutas hijas.
    return (
        <Outlet/>
    )
}

/* Guarda por seccion: la ruta raiz ya valido la sesion, aqui solo se
   comprueba el permiso del item del sidebar que declara cada pagina. */
export const SectionGuard = ({ section, children }) => {
    // 1. Reutiliza la habilidad CASL del contexto (no recalcula).
    const {ability} = useAuth()

    // 2. Bloquea la seccion si el rol no tiene acceso a esa key (SirohSection).
    if(!canAccessSirohSection(ability, section)) return <Navigate to={"/acceso-denegado"} replace/>

    // 3. Con permiso, muestra el contenido de la seccion.
    return children
}

/* Redireccion inicial de cada modulo a la primera seccion permitida. */
export const ModuleIndex = ({ items, fallback }) => {
    // 1. Busca la primera seccion del modulo permitida por CASL.
    const {ability} = useAuth()
    const first = items.find((item) => canAccessSirohSection(ability, item.key))

    // 2. Redirige ahi; si ninguna aplica, usa el fallback.
    return <Navigate to={first?.to ?? fallback} replace/>
}
