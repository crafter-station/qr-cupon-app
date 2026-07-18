import { sql } from "./db";

export type Campaign = {
  id: string;
  name: string;
  slug: string;
  created_at: string;
};

export type CampaignStats = Campaign & {
  total_codes: number;
  used_codes: number;
  guests: number;
};

export type ClaimResult = {
  status: "ok" | "not_registered" | "exhausted" | "invalid_campaign";
  code: string | null;
};

function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const suffix = Math.random().toString(36).slice(2, 6);
  return base ? `${base}-${suffix}` : suffix;
}

export async function createCampaign(name: string): Promise<Campaign> {
  // reintenta si el slug colisiona (muy raro)
  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = slugify(name);
    const rows = (await sql`
      insert into campaigns (name, slug)
      values (${name}, ${slug})
      on conflict (slug) do nothing
      returning id, name, slug, created_at
    `) as Campaign[];
    if (rows.length > 0) return rows[0];
  }
  throw new Error("No se pudo generar un slug único");
}

export async function listCampaigns(): Promise<CampaignStats[]> {
  return (await sql`
    select c.id, c.name, c.slug, c.created_at,
           count(co.id)::int                                          as total_codes,
           count(co.id) filter (where co.used_by_email is not null)::int as used_codes,
           (select count(*) from guests g where g.campaign_id = c.id)::int as guests
    from campaigns c
    left join codes co on co.campaign_id = c.id
    group by c.id
    order by c.created_at desc
  `) as CampaignStats[];
}

export async function getCampaignStats(
  id: string,
): Promise<CampaignStats | null> {
  const rows = (await sql`
    select c.id, c.name, c.slug, c.created_at,
           count(co.id)::int                                          as total_codes,
           count(co.id) filter (where co.used_by_email is not null)::int as used_codes,
           (select count(*) from guests g where g.campaign_id = c.id)::int as guests
    from campaigns c
    left join codes co on co.campaign_id = c.id
    where c.id = ${id}
    group by c.id
  `) as CampaignStats[];
  return rows[0] ?? null;
}

export async function getCampaignBySlug(
  slug: string,
): Promise<Campaign | null> {
  const rows = (await sql`
    select id, name, slug, created_at from campaigns where slug = ${slug}
  `) as Campaign[];
  return rows[0] ?? null;
}

export async function insertCodes(
  campaignId: string,
  codes: string[],
): Promise<number> {
  if (codes.length === 0) return 0;
  const rows = (await sql`
    insert into codes (campaign_id, code)
    select ${campaignId}, x from unnest(${codes}::text[]) as x
    on conflict (campaign_id, code) do nothing
    returning id
  `) as { id: string }[];
  return rows.length;
}

export async function insertGuests(
  campaignId: string,
  emails: string[],
): Promise<number> {
  if (emails.length === 0) return 0;
  const rows = (await sql`
    insert into guests (campaign_id, email)
    select ${campaignId}, x from unnest(${emails}::text[]) as x
    on conflict (campaign_id, email) do nothing
    returning email
  `) as { email: string }[];
  return rows.length;
}

export async function claimCode(
  slug: string,
  email: string,
): Promise<ClaimResult> {
  const rows =
    (await sql`select * from claim_code(${slug}, ${email})`) as ClaimResult[];
  return rows[0];
}
