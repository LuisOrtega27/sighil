import {BrowserRouter, Route, Routes} from "react-router-dom"
import { Home } from "./pages/home/Home"
import { Login } from "./pages/login/Login"
import { Siroh, SIROH_ITEMS, SIROH_SECTION_ROUTES } from "./pages/siroh/Siroh"
import { SirohRawForm } from "./pages/siroh-raw-form/SirohRawForm"
import { Prmau, PRMAU_ITEMS, PRMAU_SECTION_ROUTES } from "./pages/prmau/Prmau"
import { AccessDenied } from "./pages/access-denied/AccessDenied"
import { Profile } from "./pages/profile/Profile"
import { Admin } from "./pages/admin/Admin"
import { AuthProvider } from "./context/AuthContext"
import { useAuth } from "./context/auth"
import { ModuleIndex, ProtectedRoute, SectionGuard } from "./ProtectedRoute"

function AppRoutes() {
  const {loading} = useAuth()

  if(loading) return <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300 text-sm">Verificando sesión…</div>

  return (
      <div className="max-w-full">
        <Routes>
          {/* 1. /login es publica. */}
          <Route path="/login" element={<Login/>}></Route>

          {/* 2. Rutas protegidas: ProtectedRoute exige sesion; si recibe `route` tambien exige ability.can('access','Route',{path}). */}
          <Route element={<ProtectedRoute/>}>
            <Route path="/" element={<Home/>}></Route>
          </Route>

          <Route element={<ProtectedRoute route="/perfil"/>}>
            <Route path="/perfil" element={<Profile/>}></Route>
          </Route>

          <Route element={<ProtectedRoute route="/administracion"/>}>
            <Route path="/administracion" element={<Admin/>}></Route>
          </Route>

          <Route element={<ProtectedRoute route="/siroh"/>}>
            <Route path="/siroh" element={<Siroh/>}>
              {/* 3. Indice/fallback: ModuleIndex redirige a la primera seccion permitida por CASL. */}
              <Route index element={<ModuleIndex items={SIROH_ITEMS} fallback="/siroh/geoportal"/>}/>
              {SIROH_SECTION_ROUTES.map(({ key, path, element }) => (
                <Route
                  key={key}
                  path={path}
                  /* 4. SectionGuard valida acceso por seccion SIROH (ability + key) antes de renderizar. */
                  element={<SectionGuard section={key}>{element}</SectionGuard>}
                />
              ))}
              <Route path="*" element={<ModuleIndex items={SIROH_ITEMS} fallback="/siroh/geoportal"/>}/>
            </Route>
          </Route>

          <Route element={<ProtectedRoute route="/siroh-raw-Form"/>}>
            <Route path="/siroh-raw-Form" element={<SirohRawForm/>}></Route>
          </Route>

          <Route element={<ProtectedRoute route="/prmau"/>}>
            <Route path="/prmau" element={<Prmau/>}>
              <Route index element={<ModuleIndex items={PRMAU_ITEMS} fallback="/prmau/vulnerabilidad"/>}/>
              {PRMAU_SECTION_ROUTES.map(({ key, path, element }) => (
                <Route key={key} path={path} element={element}/>
              ))}
              <Route path="*" element={<ModuleIndex items={PRMAU_ITEMS} fallback="/prmau/vulnerabilidad"/>}/>
            </Route>
          </Route>

          <Route element={<ProtectedRoute/>}>
            <Route path="/acceso-denegado" element={<AccessDenied/>}></Route>
          </Route>

        </Routes>
      </div>  
  )
}

function App() {

  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes/>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
