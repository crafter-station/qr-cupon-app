"use client";

import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";

const MESSAGES: Record<string, string> = {
  not_registered:
    "Ese correo no está en la lista del evento. Usa el mismo con el que te registraste en Luma.",
  exhausted: "Ya no quedan códigos disponibles 😔 Avísale al staff.",
  invalid_campaign: "Esta campaña no existe o fue eliminada.",
  bad_email: "Escribe un correo válido.",
  error: "Algo salió mal. Intenta de nuevo.",
};

export function ClaimForm({ slug }: { slug: string }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/claim", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, email }),
      });
      const data = (await res.json()) as {
        status: string;
        code: string | null;
      };
      if (data.status === "ok" && data.code) {
        setCode(data.code);
      } else {
        setError(MESSAGES[data.status] ?? MESSAGES.error);
      }
    } catch {
      setError(MESSAGES.error);
    } finally {
      setLoading(false);
    }
  }

  if (code) {
    return (
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-accent/15 text-2xl">
          🎉
        </div>
        <div>
          <p className="text-muted text-sm">Tu código</p>
          <p className="mt-1 select-all font-mono text-3xl font-bold tracking-wider break-all">
            {code}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4">
          <QRCodeSVG value={code} size={188} level="M" />
        </div>
        <p className="text-muted text-sm">
          Muéstrale este código (o el QR) al staff para canjearlo.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-2">
        <span className="text-sm text-muted">
          Correo con el que te registraste en Luma
        </span>
        <input
          type="email"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@correo.com"
          inputMode="email"
          autoComplete="email"
          className="rounded-xl border border-border bg-background px-4 py-3 text-base outline-none focus:border-accent"
        />
      </label>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="rounded-xl bg-accent px-4 py-3 font-medium text-white transition-opacity disabled:opacity-50"
      >
        {loading ? "Validando…" : "Obtener mi código"}
      </button>
    </form>
  );
}
