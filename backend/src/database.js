import { createPool } from "mysql2/promise"

import dotenv from "dotenv"

dotenv.config()

const pool = createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    // MySQL 8+ (caching_sha2_password) requires this when connecting without
    // TLS so the driver can fetch the server's RSA public key. Safe for local
    // dev; set DB_ALLOW_PUBLIC_KEY_RETRIEVAL=false to disable explicitly.
    allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== "false",
})

export default pool