"use client";

import { useActionState } from "react";
import { type ActionState, loginAction } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    loginAction,
    {},
  );
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-2">
        <span className="text-sm text-muted">Token de admin</span>
        <input
          type="password"
          name="token"
          required
          autoFocus
          placeholder="••••••••"
          className="rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-accent"
        />
      </label>
      {state.error && <p className="text-sm text-red-400">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-xl bg-accent px-4 py-3 font-medium text-white disabled:opacity-50"
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
