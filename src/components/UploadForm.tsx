"use client";

import { useActionState } from "react";
import {
  type ActionState,
  uploadCodesAction,
  uploadGuestsAction,
} from "@/app/admin/actions";

export function UploadForm({
  campaignId,
  kind,
  label,
  hint,
}: {
  campaignId: string;
  kind: "codes" | "guests";
  label: string;
  hint: string;
}) {
  const action = kind === "codes" ? uploadCodesAction : uploadGuestsAction;
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    action,
    {},
  );
  return (
    <form action={formAction} className="flex flex-col gap-3">
      <p className="text-sm text-muted">{hint}</p>
      <input type="hidden" name="campaignId" value={campaignId} />
      <input
        type="file"
        name="file"
        accept=".csv,text/csv"
        required
        className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-border file:px-3 file:py-2 file:text-foreground"
      />
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-xl border border-border px-4 py-2 text-sm font-medium hover:border-accent disabled:opacity-50"
      >
        {pending ? "Subiendo…" : label}
      </button>
      {state.error && <p className="text-sm text-red-400">{state.error}</p>}
      {state.ok && <p className="text-sm text-emerald-400">{state.ok}</p>}
    </form>
  );
}
