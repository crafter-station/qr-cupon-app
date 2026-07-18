// Crea una campaña demo con datos. Uso: bun run scripts/seed-demo.ts
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL as string);
const slug = "demo-evento";

await sql`delete from campaigns where slug = ${slug}`;
const [c] = (await sql`
  insert into campaigns (name, slug) values ('Demo Evento', ${slug}) returning id
`) as { id: string }[];

const codes = Array.from(
  { length: 10 },
  (_, i) => `DEMO-${String(i + 1).padStart(3, "0")}`,
);
await sql`insert into codes (campaign_id, code) select ${c.id}, x from unnest(${codes}::text[]) as x`;

const guests = ["ana@luma.co", "beto@luma.co", "caro@luma.co"];
await sql`insert into guests (campaign_id, email) select ${c.id}, x from unnest(${guests}::text[]) as x`;

console.log(`✅ Campaña demo lista.
  slug:   ${slug}
  página: /c/${slug}
  invitados: ${guests.join(", ")}
  códigos: ${codes.length}`);
