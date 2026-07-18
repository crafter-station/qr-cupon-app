import Link from "next/link";
import { CreateCampaignForm } from "@/components/CreateCampaignForm";
import { LoginForm } from "@/components/LoginForm";
import { isAuthed } from "@/lib/auth";
import { listCampaigns } from "@/lib/queries";
import { logoutAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAuthed())) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-6 px-5 py-10">
        <div>
          <h1 className="text-2xl font-semibold">Panel de admin</h1>
          <p className="mt-2 text-sm text-muted">
            Ingresa el token para continuar.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <LoginForm />
        </div>
      </main>
    );
  }

  const campaigns = await listCampaigns();

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-5 py-10">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Campañas</h1>
        <form action={logoutAction}>
          <button
            type="submit"
            className="text-sm text-muted hover:text-foreground"
          >
            Salir
          </button>
        </form>
      </header>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="mb-3 text-sm font-medium text-muted">
          Nueva oportunidad
        </h2>
        <CreateCampaignForm />
      </section>

      <section className="flex flex-col gap-3">
        {campaigns.length === 0 && (
          <p className="text-sm text-muted">
            Aún no hay campañas. Crea la primera arriba.
          </p>
        )}
        {campaigns.map((c) => {
          const remaining = c.total_codes - c.used_codes;
          return (
            <Link
              key={c.id}
              href={`/admin/${c.id}`}
              className="flex items-center justify-between rounded-xl border border-border bg-card px-5 py-4 transition-colors hover:border-accent"
            >
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-xs text-muted">
                  {c.guests} invitados · {c.used_codes} canjeados · {remaining}{" "}
                  disponibles
                </p>
              </div>
              <span className="text-muted">→</span>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
