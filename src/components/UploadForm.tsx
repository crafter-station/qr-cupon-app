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
    <form action={formAction} className="flex flex-col gap-4">
      <p className="text-[13px] leading-snug text-muted">{hint}</p>
      <input type="hidden" name="campaignId" value={campaignId} />
      <label htmlFor={`file-${kind}`} className="sr-only">
        {label}
      </label>
      <input
        id={`file-${kind}`}
        type="file"
        name="file"
        accept=".csv,text/csv"
        required
        className="text-[13px] text-muted file:mr-3 file:h-9 file:border file:border-line file:bg-paper file:px-3 file:text-ink"
      />
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="btn btn-ghost h-11 w-full text-sm"
      >
        {pending ? "Subiendo…" : label}
      </button>
      {state.error && (
        <p
          className="border border-ink px-3 py-2.5 text-[13px]"
          aria-live="polite"
        >
          {state.error}
        </p>
      )}
      {state.ok && (
        <p
          className="border border-line px-3 py-2.5 text-[13px] text-muted"
          aria-live="polite"
        >
          {state.ok}
        </p>
      )}
    </form>
  );
}
