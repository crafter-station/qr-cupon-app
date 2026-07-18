// Aplica db/schema.sql a Neon. Uso: bun run scripts/db-setup.ts
import { readFileSync } from "node:fs";
import { neonConfig, Pool } from "@neondatabase/serverless";

// bun expone WebSocket global; el driver lo necesita para el protocolo completo.
neonConfig.webSocketConstructor = WebSocket;

const url = process.env.DATABASE_URL;
if (!url) throw new Error("Falta DATABASE_URL");

const schema = readFileSync(
  new URL("../db/schema.sql", import.meta.url),
  "utf8",
);

const pool = new Pool({ connectionString: url });
try {
  await pool.query(schema);
  console.log("✅ Esquema aplicado a Neon");
} finally {
  await pool.end();
}
