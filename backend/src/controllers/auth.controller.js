import pool from "../database.js";
import bcrypt from "bcryptjs";

import createAccessToken from "../lib/jwt.js";
import { formatCi, normalizeCi, toPublicUser } from "../lib/userMap.js";

/* Opciones compartidas por todas las respuestas que escriben/borran la cookie.
   Con httpOnly el token no es legible desde JS (js-cookie ya no se usa). */
const cookieOptions = (remember = false) => ({
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    ...(remember ? { maxAge: 30 * 24 * 60 * 60 * 1000 } : {}),
});

const CI_PATTERN = /^\d{1,2}\.\d{3}\.\d{3}$/;
const PHONE_PATTERN = /^\d{4}-\d{7}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

const register = async (req,res)=>{
    const {nombre, apellido, direccion_id, ci, telefono, correo, contrasena} = req.body

    if (!nombre || !apellido || !direccion_id || !ci || !telefono || !correo || !contrasena) {
        return res.status(400).json({message: "Todos los campos son obligatorios"})
    }
    if (!CI_PATTERN.test(ci)) {
        return res.status(400).json({message: "La cédula debe tener el formato 00.000.000"})
    }
    if (!PHONE_PATTERN.test(telefono)) {
        return res.status(400).json({message: "El teléfono debe tener el formato 0000-0000000"})
    }
    if (!EMAIL_PATTERN.test(correo)) {
        return res.status(400).json({message: "Introduce un correo válido"})
    }
    if (contrasena.length < MIN_PASSWORD_LENGTH) {
        return res.status(400).json({message: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`})
    }

    const ciNumber = normalizeCi(ci);
    if (!ciNumber) return res.status(400).json({message: "La cédula es inválida"});

    try {
        const [found] = await pool.query(
            "SELECT id_usuario FROM usuarios_sistema WHERE cedula = ? OR correo_electronico = ?",
            [ciNumber, correo]
        );
        if(found.length) return res.status(409).json({message: "El usuario ya existe"});

        const passwordHash = await bcrypt.hash(contrasena, 10);
        /* Registro auto-servicio: queda pendiente de verificación y sin rol
           efectivo de operación (rol CIUDADANO=4) hasta que un admin lo revise. */
        await pool.query(
            `INSERT INTO usuarios_sistema
                (id_rol, cedula, nombres, apellidos, correo_electronico, password_hash, estado_activo, verificado, telefono, usuario, direccion_dept_id)
             VALUES (?, ?, ?, ?, ?, ?, true, false, ?, NULL, ?)`,
            [4, ciNumber, nombre, apellido, correo, passwordHash, telefono, direccion_id]
        );

        res.status(200).json({message: "Solicitud de registro enviada"})

    } catch (error) {
        console.log(error.message);
        if (error.code === "23505") {
            return res.status(409).json({message: "El usuario ya existe"});
        }
        res.status(500).json({message: "internal server error"})
    }
}

const login = async (req,res)=>{
    const {correo, contrasena, remember} = req.body;
    const identificador = typeof correo === "string" ? correo.trim() : "";

    if (!identificador || !contrasena) {
        return res.status(400).json({message: "Correo/usuario y contraseña son obligatorios"})
    }

    try {
        
        const [rows] = await pool.query(
            `SELECT id_usuario AS id,
                    id_rol AS rol_id,
                    nombres AS nombre,
                    apellidos AS apellido,
                    usuario AS username,
                    cedula::text AS ci,
                    correo_electronico AS correo,
                    telefono,
                    direccion_dept_id AS direccion_id,
                    CASE
                        WHEN estado_activo = false THEN 'desactivado'
                        WHEN verificado = true THEN 'activado'
                        ELSE 'pendiente'
                    END AS estatus,
                    password_hash
               FROM usuarios_sistema
              WHERE (correo_electronico = ? OR usuario = ?)
                AND estado_activo = true
                AND verificado = true`,
            [identificador, identificador]
        );
        const userFound = rows[0];
        if(!userFound) return res.status(401).json({message: "Usuario no encontrado o no activado"})
    
        const isMatch = await bcrypt.compare(contrasena, userFound.password_hash ?? "");
        if(!isMatch) return res.status(400).json({message: "Contraseña incorrecta"})
    
        const token = await createAccessToken({id: userFound.id})
    
        res.cookie("token", token, cookieOptions(remember));
        const { password_hash, ...safeUser } = userFound;
        res.status(200).json({ ...safeUser, ci: formatCi(safeUser.ci) ?? safeUser.ci })
        
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "internal server error"})
    }
}

/* Restaura la sesion al recargar: optionalAuth carga req.user si hay una
   cookie valida. Sin sesion devuelve null (200) para no generar un 401 en
   console al abrir la aplicacion. */
const me = (req,res)=>{
    if(!req.user) return res.status(200).json(null)

    res.status(200).json(toPublicUser(req.user))
}

const logout = (req, res)=>{
    res.clearCookie("token", cookieOptions());
    res.status(200).json({message: "logout successful"})
}

export { register, login, logout, me }
