"use client";

import { useActionState } from "react";
import { type ActionState, createCampaignAction } from "@/app/admin/actions";

export function CreateCampaignForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    createCampaignAction,
    {},
  );
  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row">
      <input
        type="text"
        name="name"
        required
        placeholder="Nombre de la oportunidad (ej. Hackathon Julio)"
        className="flex-1 rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-accent"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-xl bg-accent px-5 py-3 font-medium text-white disabled:opacity-50"
      >
        {pending ? "Creando…" : "Crear campaña"}
      </button>
      {state.error && (
        <p className="text-sm text-red-400 sm:hidden">{state.error}</p>
      )}
    </form>
  );
}
