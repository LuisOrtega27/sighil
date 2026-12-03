import pool from "../database.js";
import bcrypt from "bcryptjs";


import createAccessToken from "../lib/jwt.js";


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

    try {
        // La consulta devuelve [rows]; una cuenta pendiente NO debe autenticarse.
        const [found] = await pool.query(
            "SELECT id FROM usuarios WHERE ci = ? OR correo = ?",
            [ci, correo]
        );
        if(found.length) return res.status(409).json({message: "El usuario ya existe"});

        const passwordHash = await bcrypt.hash(contrasena, 10);
        await pool.query(
            `INSERT INTO usuarios
                (rol_id, nombre, apellido, direccion_id, ci, correo, telefono, contrasena, estatus)
             VALUES (NULL, ?, ?, ?, ?, ?, ?, ?, 'pendiente')`,
            [nombre, apellido, direccion_id, ci, correo, telefono, passwordHash]
        );

        res.status(200).json({message: "Solicitud de registro enviada"})

    } catch (error) {
        console.log(error.message);
        res.status(500).json({message: error.message})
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
            `SELECT * FROM usuarios
              WHERE (correo = ? OR username = ?) AND estatus = 'activado'`,
            [identificador, identificador]
        );
        const userFound = rows[0];
        if(!userFound) return res.status(401).json({message: "Usuario no encontrado o no activado"})
    
        const isMatch = await bcrypt.compare(contrasena, userFound.contrasena);
        if(!isMatch) return res.status(400).json({message: "Contraseña incorrecta"})
    
        const token = await createAccessToken({id: userFound.id})
    
        res.cookie("token", token, cookieOptions(remember));
        res.status(200).json({
            id: userFound.id,
            rol_id: userFound.rol_id,
            nombre: userFound.nombre,
            apellido: userFound.apellido,
            username: userFound.username,
            ci: userFound.ci,
            correo: userFound.correo,
            telefono: userFound.telefono,
            direccion_id: userFound.direccion_id,
            estatus: userFound.estatus,
        })
        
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

    const {id, rol_id, nombre, apellido, username, ci, correo, telefono, direccion_id, estatus} = req.user
    res.status(200).json({id, rol_id, nombre, apellido, username, ci, correo, telefono, direccion_id, estatus})
}

const logout = (req,res)=>{
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
    })
    res.status(200).json({message: "User logout"});
}


export {
    register,
    login,
    me,
    logout
}
