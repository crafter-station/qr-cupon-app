import { notFound } from "next/navigation";
import { ClaimForm } from "@/components/ClaimForm";
import { getCampaignBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ClaimPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const campaign = await getCampaignBySlug(slug);
  if (!campaign) notFound();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-14">
      <div className="rise" style={{ animationDelay: "0ms" }}>
        <p className="eyebrow">Canje de códigos</p>
        <h1 className="mt-3 text-pretty text-2xl font-semibold leading-tight tracking-tight">
          {campaign.name}
        </h1>
        <p className="mt-3 text-sm text-muted">
          Pon tu correo de Luma para recibir tu código.
        </p>
      </div>

      <div className="rule my-8 rise" style={{ animationDelay: "60ms" }} />

      <div className="rise" style={{ animationDelay: "120ms" }}>
        <ClaimForm slug={campaign.slug} />
      </div>

      <p
        className="mt-8 text-center text-xs text-muted rise"
        style={{ animationDelay: "180ms" }}
      >
        Un código por persona registrada.
      </p>
    </main>
  );
}
