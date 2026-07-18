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
      <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-6 py-14">
        <div className="rise">
          <p className="eyebrow">Panel</p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight">Admin</h1>
          <p className="mt-3 text-sm text-muted">
            Ingresa el token para continuar.
          </p>
        </div>
        <div className="rule my-8 rise" style={{ animationDelay: "60ms" }} />
        <div className="rise" style={{ animationDelay: "120ms" }}>
          <LoginForm />
        </div>
      </main>
    );
  }

  const campaigns = await listCampaigns();

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col px-6 py-14">
      <header className="flex items-baseline justify-between rise">
        <h1 className="text-2xl font-semibold tracking-tight">Campañas</h1>
        <form action={logoutAction}>
          <button
            type="submit"
            className="text-[13px] text-muted underline-offset-4 hover:text-ink hover:underline"
          >
            Salir
          </button>
        </form>
      </header>

      <section className="mt-8 rise" style={{ animationDelay: "60ms" }}>
        <p className="eyebrow mb-3">Nueva oportunidad</p>
        <CreateCampaignForm />
      </section>

      <div className="rule my-8" />

      <section className="rise" style={{ animationDelay: "120ms" }}>
        {campaigns.length === 0 ? (
          <p className="text-sm text-muted">
            Aún no hay campañas. Crea la primera arriba.
          </p>
        ) : (
          <ul className="border border-line">
            {campaigns.map((c) => {
              const remaining = c.total_codes - c.used_codes;
              return (
                <li key={c.id} className="border-b border-line last:border-b-0">
                  <Link
                    href={`/admin/${c.id}`}
                    className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-ink hover:text-paper"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium tracking-tight">
                        {c.name}
                      </p>
                      <p className="tnum mt-1 text-xs text-muted group-hover:text-paper">
                        {c.guests} invitados · {c.used_codes} canjeados ·{" "}
                        {remaining} disponibles
                      </p>
                    </div>
                    <span
                      aria-hidden
                      className="text-muted group-hover:text-paper"
                    >
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
