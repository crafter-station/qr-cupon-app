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
      <label htmlFor="name" className="sr-only">
        Nombre de la campaña
      </label>
      <input
        id="name"
        type="text"
        name="name"
        required
        autoComplete="off"
        placeholder="Nombre de la oportunidad…"
        className="field flex-1"
      />
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="btn shrink-0"
      >
        {pending ? "Creando…" : "Crear campaña"}
      </button>
      {state.error && (
        <p
          className="border border-ink px-3 py-2.5 text-[13px] sm:hidden"
          aria-live="polite"
        >
          {state.error}
        </p>
      )}
    </form>
  );
}
