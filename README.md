# QR Cupón

App para **canjear códigos en un evento por QR**. El staff sube un CSV de códigos y
la lista de invitados exportada de Luma; proyecta un QR en el salón; cada asistente
lo escanea, pone su correo de Luma y recibe **un código único**. Un código usado no
se vuelve a entregar, ni siquiera con muchos escaneos al mismo tiempo.

## Cómo funciona

1. **Admin** (`/admin`, protegido por token): crea una campaña, sube el CSV de códigos
   y el export de invitados de Luma, y obtiene el link + QR.
2. **Asistente** (`/c/[slug]`, el QR): pone su correo. El servidor valida contra la
   lista de Luma y le asigna atómicamente el siguiente código libre.

El corazón es la función Postgres `claim_code(slug, email)`: toma el siguiente código
con `FOR UPDATE SKIP LOCKED LIMIT 1` y un índice único `(campaign_id, email)`, así que
el canje es **único, idempotente y a prueba de concurrencia**.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Neon Postgres (`@neondatabase/serverless`)
- `qrcode.react` para los QR
- Biome (lint/format)

## Setup

```bash
bun install
cp .env.example .env.local   # rellena DATABASE_URL y ADMIN_TOKEN
bun run db:setup             # crea tablas + función claim_code en Neon
bun run seed                 # (opcional) campaña demo con datos
bun run dev
```

Abre `http://localhost:3000` → `/admin` (entra con tu `ADMIN_TOKEN`).

## Formato de los CSV

- **Códigos**: una columna llamada `code`/`codigo`/`cupon`, o simplemente la primera
  columna. Un código por fila. Ver `examples/codigos-ejemplo.csv`.
- **Invitados (Luma)**: el export tal cual de Luma. Detecta automáticamente la columna
  de `email`/`correo`. Ver `examples/luma-ejemplo.csv`.

Los correos se normalizan (minúsculas, sin espacios). Volver a subir un CSV solo agrega
los nuevos (no duplica).

## Scripts

| Comando | Qué hace |
|---------|----------|
| `bun run dev` | Servidor de desarrollo |
| `bun run build` | Build de producción |
| `bun run db:setup` | Aplica `db/schema.sql` a Neon |
| `bun run db:smoke` | Prueba el canje (único, idempotente, agota) |
| `bun run seed` | Campaña demo `demo-evento` |
| `bun run lint` / `format` | Biome |

## Deploy (Vercel)

1. Sube el repo a GitHub y conéctalo en Vercel.
2. Variables de entorno: `DATABASE_URL`, `ADMIN_TOKEN`, `NEXT_PUBLIC_APP_URL`
   (tu dominio final, para que el QR apunte bien).
3. Deploy. Corre `bun run db:setup` una vez apuntando a tu DB de producción.
