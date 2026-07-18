"use client";

import { useActionState } from "react";
import { type ActionState, loginAction } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    loginAction,
    {},
  );
  return (
    <form action={action} className="flex flex-col gap-5">
      <label htmlFor="token" className="flex flex-col gap-2.5">
        <span className="eyebrow">Token de admin</span>
        <input
          id="token"
          type="password"
          name="token"
          required
          autoFocus
          autoComplete="off"
          spellCheck={false}
          placeholder="••••••••"
          className="field"
        />
      </label>
      {state.error && (
        <p
          className="border border-ink px-3 py-2.5 text-[13px]"
          aria-live="polite"
        >
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="btn w-full"
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
