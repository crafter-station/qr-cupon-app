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
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-8 px-5 py-10">
      <header className="text-center">
        <h1 className="text-2xl font-semibold">{campaign.name}</h1>
        <p className="mt-2 text-muted">
          Pon tu correo de Luma para recibir tu código.
        </p>
      </header>
      <div className="rounded-2xl border border-border bg-card p-6">
        <ClaimForm slug={campaign.slug} />
      </div>
      <p className="text-center text-xs text-muted">
        Un código por persona registrada.
      </p>
    </main>
  );
}
