import { neon } from "@neondatabase/serverless";

// Driver HTTP de Neon. Cada llamada `sql` es una query.
// Las funciones de Postgres (claim_code) corren atómicas en un solo statement,
// así que no necesitamos manejar transacciones desde el cliente.
const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("Falta DATABASE_URL en el entorno.");
}

export const sql = neon(url);
