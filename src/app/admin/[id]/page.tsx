import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CampaignShare } from "@/components/CampaignShare";
import { UploadForm } from "@/components/UploadForm";
import { isAuthed } from "@/lib/auth";
import { getBaseUrl } from "@/lib/base-url";
import { getCampaignStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-background px-4 py-3 text-center">
      <p className="text-2xl font-semibold">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}

export default async function CampaignDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await isAuthed())) redirect("/admin");
  const { id } = await params;
  const c = await getCampaignStats(id);
  if (!c) notFound();

  const base = await getBaseUrl();
  const url = `${base}/c/${c.slug}`;
  const remaining = c.total_codes - c.used_codes;

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-5 py-10">
      <header>
        <Link
          href="/admin"
          className="text-sm text-muted hover:text-foreground"
        >
          ← Campañas
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">{c.name}</h1>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Invitados Luma" value={c.guests} />
        <Stat label="Códigos totales" value={c.total_codes} />
        <Stat label="Canjeados" value={c.used_codes} />
        <Stat label="Disponibles" value={remaining} />
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-3 font-medium">1 · Códigos</h2>
          <UploadForm
            campaignId={c.id}
            kind="codes"
            label="Subir códigos"
            hint="CSV con los códigos (una columna 'code' o la primera columna)."
          />
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-3 font-medium">2 · Invitados de Luma</h2>
          <UploadForm
            campaignId={c.id}
            kind="guests"
            label="Subir invitados"
            hint="Export CSV de Luma (detecto la columna de email automáticamente)."
          />
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="mb-4 text-center font-medium">
          3 · Comparte el QR en el salón
        </h2>
        <CampaignShare url={url} slug={c.slug} />
      </section>
    </main>
  );
}
