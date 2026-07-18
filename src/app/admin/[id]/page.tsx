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
    <div className="bg-paper px-4 py-5 text-center">
      <p className="tnum text-3xl font-semibold tracking-tight">{value}</p>
      <p className="eyebrow mt-1.5">{label}</p>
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
    <main className="mx-auto flex w-full max-w-2xl flex-col px-6 py-14">
      <header className="rise">
        <Link
          href="/admin"
          className="text-[13px] text-muted underline-offset-4 hover:text-ink hover:underline"
        >
          ← Campañas
        </Link>
        <h1 className="mt-4 text-pretty text-2xl font-semibold leading-tight tracking-tight">
          {c.name}
        </h1>
      </header>

      <section
        className="mt-8 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4 rise"
        style={{ animationDelay: "60ms" }}
      >
        <Stat label="Invitados" value={c.guests} />
        <Stat label="Códigos" value={c.total_codes} />
        <Stat label="Canjeados" value={c.used_codes} />
        <Stat label="Disponibles" value={remaining} />
      </section>

      <section
        className="mt-6 grid gap-6 sm:grid-cols-2 rise"
        style={{ animationDelay: "120ms" }}
      >
        <div className="card p-5">
          <p className="eyebrow mb-4">01 · Códigos</p>
          <UploadForm
            campaignId={c.id}
            kind="codes"
            label="Subir códigos"
            hint="CSV con los códigos (columna 'code' o la primera columna)."
          />
        </div>
        <div className="card p-5">
          <p className="eyebrow mb-4">02 · Invitados de Luma</p>
          <UploadForm
            campaignId={c.id}
            kind="guests"
            label="Subir invitados"
            hint="Export CSV de Luma. Solo se cargan los aceptados (approved)."
          />
        </div>
      </section>

      <section
        className="card mt-6 p-8 rise"
        style={{ animationDelay: "180ms" }}
      >
        <p className="eyebrow mb-6 text-center">
          03 · Comparte el QR en el salón
        </p>
        <CampaignShare url={url} slug={c.slug} />
      </section>
    </main>
  );
}
