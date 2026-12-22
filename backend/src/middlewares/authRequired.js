import jwt from "jsonwebtoken";
import dotenv from "dotenv"

import pool from "../database.js";
import { USER_SELECT } from "../lib/userMap.js";

dotenv.config()

const TOKEN_SECRET = process.env.TOKEN_SECRET;

/* Devuelve el usuario de la DB para un token valido; lanza si el token es
   invalido/expirado. Se comparte entre authRequired y optionalAuth. */
const getUserFromToken = async (token) => {
    const decoded = jwt.verify(token, TOKEN_SECRET);
    const userId = decoded.id_usuario ?? decoded.id;
    const [rows] = await pool.query(
        `${USER_SELECT} WHERE u.id_usuario = ?`,
        [userId]
    );
    const row = rows[0];
    if (!row) return null;
    /* password_hash se conserva para changePassword (profile) que compara la
       clave actual; no se expone en las respuestas porque los controllers
       construyen respuestas explícitas. */
    const [hashRows] = await pool.query(
        "SELECT password_hash FROM usuarios_sistema WHERE id_usuario = ?",
        [userId]
    );
    return { ...row, password_hash: hashRows[0]?.password_hash ?? null };
}

const authRequired = async (req,res,next)=>{

    try {
        const {token} = req.cookies
        if(!token) return res.status(401).json({message: "no cookie, user is not authorized"});

        let userFound;
        try {
            userFound = await getUserFromToken(token);
        } catch (error) {
            return res.status(401).json({message: "invalid or expired token"});
        }

        if(!userFound) return res.status(401).json({message: "user not found"});

        req.user = userFound;

        next()

    } catch (error) {
        console.log(error)
        res.status(500).json({message: "internal server error"})
    }
    
}

/* Para restaurar la sesion: sin cookie o con un token invalido no es un error,
   simplemente se continúa sin req.user (ver GET /api/auth/me). */
const optionalAuth = async (req,res,next)=>{
    try {
        const {token} = req.cookies
        if(!token) return next()

        try {
            const userFound = await getUserFromToken(token)
            if(userFound) req.user = userFound
        } catch {
            // Token invalido o expirado: se trata como sesion vacia.
        }

        next()
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "internal server error"})
    }
}

export default authRequired
export { optionalAuth }
