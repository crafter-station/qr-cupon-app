// Smoke test de claim_code. Uso: bun run scripts/smoke.ts
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL as string);
const slug = `smoke-${Math.floor(performance.now())}`;

// Limpieza previa por si se re-corre
await sql`delete from campaigns where slug = ${slug}`;

const [camp] = (await sql`
  insert into campaigns (name, slug) values ('Smoke Test', ${slug}) returning id
`) as { id: string }[];

await sql`
  insert into codes (campaign_id, code)
  select ${camp.id}, x from unnest(array['CODE-A','CODE-B']) as x
`;
await sql`insert into guests (campaign_id, email) values (${camp.id}, 'ana@luma.co')`;

const claim = (email: string) =>
  sql`select * from claim_code(${slug}, ${email})` as unknown as Promise<
    { status: string; code: string | null }[]
  >;

const [r1] = await claim("ANA@luma.co "); // mayúsculas + espacio → debe normalizar
const [r2] = await claim("ana@luma.co"); // idempotente → mismo código
const [r3] = await claim("otro@nadie.com"); // no registrado
const [r4] = await claim("ana@luma.co"); // sigue idempotente

console.log("1 registrado          →", r1);
console.log("2 mismo correo (idem) →", r2);
console.log("3 no registrado       →", r3);

const ok =
  r1.status === "ok" &&
  r2.status === "ok" &&
  r1.code === r2.code &&
  r2.code === r4.code &&
  r3.status === "not_registered";

// Exhaustión: segundo invitado toma el otro código, un tercero se queda sin
await sql`insert into guests (campaign_id, email) values (${camp.id}, 'beto@luma.co'), (${camp.id}, 'caro@luma.co')`;
const [b] = await claim("beto@luma.co");
const [c] = await claim("caro@luma.co");
console.log("4 beto (2do código)   →", b);
console.log("5 caro (agotado)      →", c);
const okExhaust =
  b.status === "ok" && b.code !== r1.code && c.status === "exhausted";

await sql`delete from campaigns where slug = ${slug}`;

if (ok && okExhaust) {
  console.log(
    "\n✅ TODO OK: canje único, idempotente, valida Luma, y agota bien.",
  );
} else {
  console.error("\n❌ Algo falló arriba.");
  process.exit(1);
}
