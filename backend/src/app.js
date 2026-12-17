import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from "cookie-parser"

import authRoutes from "./routes/auth.route.js";
import userRoutes from "./routes/users.route.js";
import profileRoutes from "./routes/profile.route.js"
import catalogosRoutes from "./routes/catalogos.route.js";
import sirohRoutes from "./routes/siroh.route.js";
import prmauRoutes from "./routes/prmau.route.js";
import adminRoutes from "./routes/admin.route.js";

import authRequired from './middlewares/authRequired.js';
import { can } from './middlewares/roleRequired.js';
import { trimRequest, trimResponse } from './middlewares/trim.js';


dotenv.config();

const app = express();


// Configs
app.set('port', process.env.PORT || 4001);


// Middlewares
const allowedOrigins = (
    process.env.CORS_ORIGINS || "http://localhost:5173,http://172.16.110.154:5173"
)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            // Peticiones sin Origin (curl, server-to-server) se permiten.
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(null, false);
        },
        credentials: true,
    })
);
app.use(express.json());
/* Recorte central: entra limpio y sale limpio (incluye filas de la BD). */
app.use(trimRequest);
app.use(trimResponse);
app.use(cookieParser());
// app.use(express.urlencoded({ extended: true }));


// Routes
/* 1. /auth es publico (login/registro/me/logout); el resto exige sesion (authRequired en el montaje o dentro del router). */
app.use("/api/auth", authRoutes);
/* 2. /users es legacy: se protege con CASL igual que administracion (solo quien puede acceder a /administracion). */
app.use("/api/users", authRequired, can('access', { __caslSubjectType__: 'Route', path: '/administracion' }), userRoutes);
/* 3. /admin, /siroh y /prmau aplican authRequired + can(...) dentro de cada router; /profile solo exige sesion. */
app.use("/api/admin", adminRoutes);
app.use("/api/profile", authRequired, profileRoutes);
app.use("/api/catalogos", catalogosRoutes);
app.use("/api/siroh", sirohRoutes);
app.use("/api/prmau", prmauRoutes);

export default app;