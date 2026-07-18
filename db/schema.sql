-- QR Cupón — esquema y RPC de canje atómico
-- Ejecutar en Supabase: SQL Editor → pega todo → Run.

-- ─────────────────────────────────────────────────────────────
-- Tablas
-- ─────────────────────────────────────────────────────────────

create table if not exists campaigns (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  slug       text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists codes (
  id            uuid primary key default gen_random_uuid(),
  seq           bigserial,                       -- preserva el orden del CSV
  campaign_id   uuid not null references campaigns(id) on delete cascade,
  code          text not null,
  used_by_email text,
  used_at       timestamptz,
  created_at    timestamptz not null default now(),
  unique (campaign_id, code)
);

-- Un correo solo puede quedarse con UN código por campaña (idempotencia dura).
create unique index if not exists codes_one_per_email
  on codes (campaign_id, used_by_email)
  where used_by_email is not null;

-- Índice para tomar rápido el siguiente código libre.
create index if not exists codes_free_idx
  on codes (campaign_id, seq)
  where used_by_email is null;

create table if not exists guests (
  campaign_id uuid not null references campaigns(id) on delete cascade,
  email       text not null,                     -- guardado normalizado (lower/trim)
  created_at  timestamptz not null default now(),
  primary key (campaign_id, email)
);

-- ─────────────────────────────────────────────────────────────
-- Función: claim_code(slug, email)  →  (status, code)
--   status: ok | not_registered | exhausted | invalid_campaign
-- Un solo statement atómico desde el server (Neon direct connection).
-- ─────────────────────────────────────────────────────────────

create or replace function claim_code(p_slug text, p_email text)
returns table (status text, code text)
language plpgsql
as $$
declare
  v_campaign_id uuid;
  v_email       text := lower(trim(p_email));
  v_code        text;
begin
  -- 1. Campaña
  select id into v_campaign_id from campaigns where slug = p_slug;
  if v_campaign_id is null then
    return query select 'invalid_campaign'::text, null::text;
    return;
  end if;

  -- 2. ¿Está registrado en Luma?
  if not exists (
    select 1 from guests g where g.campaign_id = v_campaign_id and g.email = v_email
  ) then
    return query select 'not_registered'::text, null::text;
    return;
  end if;

  -- 3. ¿Ya reclamó? (idempotente: refrescar devuelve el mismo código)
  select c.code into v_code
  from codes c
  where c.campaign_id = v_campaign_id and c.used_by_email = v_email
  limit 1;
  if v_code is not null then
    return query select 'ok'::text, v_code;
    return;
  end if;

  -- 4. Toma atómica del siguiente código libre.
  begin
    update codes
       set used_by_email = v_email, used_at = now()
     where id = (
       select c.id from codes c
       where c.campaign_id = v_campaign_id and c.used_by_email is null
       order by c.seq
       for update skip locked
       limit 1
     )
    returning codes.code into v_code;
  exception when unique_violation then
    -- Carrera: el mismo correo reclamó en paralelo. Devuelve el existente.
    select c.code into v_code
    from codes c
    where c.campaign_id = v_campaign_id and c.used_by_email = v_email
    limit 1;
    return query select 'ok'::text, v_code;
    return;
  end;

  if v_code is null then
    return query select 'exhausted'::text, null::text;
  else
    return query select 'ok'::text, v_code;
  end if;
end;
$$;
