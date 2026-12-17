import { createContext, useContext } from 'react'

/* El contexto y el hook viven aparte del provider para que el archivo .jsx
   solo exporte componentes (regla react-refresh/only-export-components).
   1. AuthProvider (AuthContext.jsx) calcula y expone `ability` (CASL) segun el rol del usuario autenticado.
   2. useAuth() entrega {user, role, ability, isAuthenticated, loading,...} a cualquier componente.
   3. Los componentes/guardas consumen ability (can/canAccess*) para decidir que mostrar o bloquear. */
export const AuthContext = createContext(null)

export const useAuth = ()=>{

    const context = useContext(AuthContext);

    if(!context) throw new Error("useAuth must be used within a an AuthProvider")
    else return context;
    
}
