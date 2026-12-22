import { useEffect, useMemo, useState } from 'react'
import { loginRequest, logoutRequest, meRequest, registerRequest } from '../api/auth';
import { getProfile } from '../api/profile';
import { defineAbilityFor, emptyAbility } from '../auth/ability';
import { AuthContext } from './auth';

export const AuthProvider = ({children})=>{
    const [user, setUser] = useState(null)
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    /* Mientras se valida la cookie no se debe redirigir a /login: al recargar
       la pagina el estado en memoria siempre arranca en false. */
    const [loading, setLoading] = useState(true)

    useEffect(()=>{
        let active = true

        const restoreSession = async ()=>{
            try {
                const {data} = await meRequest()
                if(active){
                    /* /me devuelve null cuando no hay sesion (no lanza 401). */
                    setUser(data)
                    setIsAuthenticated(Boolean(data))
                }
            } catch {
                // Sin cookie valida (o expirada): sesion limpia, sin ruido.
                if(active){
                    setUser(null)
                    setIsAuthenticated(false)
                }
            } finally {
                if(active) setLoading(false)
            }
        }

        restoreSession()
        return ()=>{ active = false }
    }, [])

    const signUp = async(user)=>{
        try {

            const {data} = await registerRequest(user)
            // El alta queda "pendiente": no se inicia sesion ni se guarda token.
            return data
        
        } catch (error) {
            console.log(error.response?.data ?? error)
            throw error
        }
    }
    
    const signIn = async (user)=>{
        try {

            const {data} = await loginRequest(user);
            setUser(data)
            setIsAuthenticated(true)
            return data

        } catch (error) {
            console.log(error.response?.data ?? error)
            throw error
        }
    }

    const signOut = async ()=>{
        try {
            await logoutRequest()
        } catch (error) {
            console.log(error.response?.data ?? error)
        }
        setUser(null)
        setIsAuthenticated(false)
    }

    /* Sincroniza el usuario en memoria con los datos ya guardados en la DB.
       Se usa despues de editar el perfil para que Home/TopNavbar no queden
       con los valores anteriores. */
    const refreshUser = async ()=>{
        try {
            const data = await getProfile()
            setUser(data)
            return data
        } catch (error) {
            console.log(error.response?.data ?? error)
            throw error
        }
    }

    // 1. El rol viene del usuario autenticado (restaurado por /me o por login).
    const role = user?.id_rol ?? null
    // 2. CASL: se construye la habilidad para ese rol (o una habilidad vacia si no hay sesion).
    // 3. Se memoiza por rol y se expone en el contexto para que guardas y UI consulten ability.can(...).
    const ability = useMemo(() => (role ? defineAbilityFor(role) : emptyAbility()), [role])

    return(
        <AuthContext.Provider value={{
            signUp,
            signIn,
            signOut,
            refreshUser,
            isAuthenticated,
            user,
            role,
            ability,
            loading
        }}>
            {children}
        </AuthContext.Provider>
    )
}
