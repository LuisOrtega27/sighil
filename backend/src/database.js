import pg from "pg";
import dotenv from "dotenv";

/* Ruta absoluta a backend/.env (independiente del cwd) y `override: true`
   para que un POSTGRES_URL obsoleto exportado en el shell o el sistema no
   opaque la conexion configurada en el proyecto. */
dotenv.config({
    path: new URL("../.env", import.meta.url),
    override: true,
});

const { Pool } = pg;

/* Conexión única a PostgreSQL. La URL se toma de POSTGRES_URL (ver .env);
   el driver `pg` usa $1, $2... y devuelve { rows, rowCount }, mientras que
   los controladores fueron escritos contra mysql2 (`?`, `[rows]`, insertId).
   Para no tener que reescribir todos los controladores en este paso, el pool
   expone una capa delgada de compatibilidad que traduce la consulta y
   devuelve la misma forma que mysql2. */
const pool = new Pool({
    connectionString: process.env.POSTGRES_URL,
    ...(process.env.POSTGRES_SSL === "require"
        ? { ssl: { rejectUnauthorized: false } }
        : {}),
});

const quoteIdentifier = (value) => `"${String(value).replace(/"/g, '""')}"`;

const DATE_FORMAT_TOKENS = {
    "%Y": "YYYY",
    "%m": "MM",
    "%d": "DD",
    "%H": "HH24",
    "%i": "MI",
    "%s": "SS",
};

/* Traduce los placeholders y las palabras reservadas de MySQL que aparecen
   en las consultas del proyecto. Los valores de `??` son identificadores, no
   parámetros: se incrustan entre comillas dobles y NO cuentan para el $n. */
const toPostgres = (sql, params = []) => {
    let translated = "";
    const values = [];
    let cursor = 0;
    let inSingleQuote = false;
    let inDoubleQuote = false;

    for (let i = 0; i < sql.length; i += 1) {
        const char = sql[i];

        if (char === "'" && !inDoubleQuote) {
            inSingleQuote = !inSingleQuote;
            translated += char;
            continue;
        }
        if (char === '"' && !inSingleQuote) {
            inDoubleQuote = !inDoubleQuote;
            translated += char;
            continue;
        }
        if (inSingleQuote || inDoubleQuote) {
            translated += char;
            continue;
        }
        if (char === "`") {
            translated += '"';
            continue;
        }
        if (char === "?") {
            if (sql[i + 1] === "?") {
                translated += quoteIdentifier(params[cursor]);
                cursor += 1;
                i += 1;
            } else {
                values.push(params[cursor]);
                cursor += 1;
                translated += `$${values.length}`;
            }
            continue;
        }
        translated += char;
    }

    translated = translated
        .replace(/\bDATABASE\s*\(\s*\)/gi, "current_database()")
        .replace(
            /\bDATE_FORMAT\s*\(([^,]+?)\s*,\s*'([^']*)'\s*\)/gi,
            (_, expression, format) => {
                const pgFormat = format.replace(
                    /%[YmdHis]/g,
                    (token) => DATE_FORMAT_TOKENS[token] ?? token
                );
                return `to_char(${expression}, '${pgFormat}')`;
            }
        )
        .replace(
            /\bGROUP_CONCAT\s*\((.+?)\s+ORDER BY\s+(.+?)\s*\)/gi,
            (_, expression, order) =>
                `string_agg(${expression}::text, ',' ORDER BY ${order})`
        )
        .replace(/\bDATE\s*\(\s*([A-Za-z_][\w.]*)\s*\)/gi, "$1::date");

    return { sql: translated, values };
};

const commandOf = (sql) =>
    sql.replace(/^\s*--.*$/gm, "").trim().split(/\s+/)[0]?.toUpperCase() ?? "";

const query = async (text, params = []) => {
    const { sql, values } = toPostgres(text, params);
    const command = commandOf(sql);

    /* mysql2 expone el id generado en `insertId`; en Postgres se obtiene con
       RETURNING. Se usa `RETURNING *` porque la PK puede llamarse `id` o
       `id_usuario` según la tabla. */
    let finalSql = sql;
    if (command === "INSERT" && !/\bRETURNING\b/i.test(finalSql)) {
        finalSql = `${finalSql.replace(/;\s*$/, "")} RETURNING *`;
    }

    const result = await pool.query(finalSql, values);

    if (command === "SELECT" || command === "WITH" || command === "SHOW") {
        return [result.rows, result.fields];
    }

    const inserted = result.rows?.[0];
    const insertId = command === "INSERT"
        ? inserted?.id ?? inserted?.id_usuario ?? Object.values(inserted ?? {})[0] ?? null
        : null;

    return [
        {
            affectedRows: result.rowCount ?? 0,
            insertId,
            changedRows: result.rowCount ?? 0,
        },
        result.fields,
    ];
};

const client = { query };

export { toPostgres, client };
export default client;
