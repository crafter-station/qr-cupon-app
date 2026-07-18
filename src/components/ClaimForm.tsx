"use client";

import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";

const MESSAGES: Record<string, string> = {
  not_registered:
    "Ese correo no está en la lista del evento. Usa el mismo con el que te registraste en Luma.",
  exhausted: "Ya no quedan códigos disponibles. Avísale al staff.",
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
      <div
        className="reveal flex flex-col items-center gap-7 text-center"
        aria-live="polite"
      >
        <p className="eyebrow">Tu código</p>
        <p className="max-w-full select-all break-all font-mono text-2xl leading-tight tracking-tight sm:text-[28px]">
          {code}
        </p>
        <div className="border border-ink bg-paper p-4">
          <QRCodeSVG
            value={code}
            size={196}
            level="M"
            fgColor="#0a0a0a"
            bgColor="#ffffff"
          />
        </div>
        <p className="max-w-xs text-sm text-muted">
          Muéstrale este código (o escanea el QR) al staff para canjearlo.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <label htmlFor="email" className="flex flex-col gap-2.5">
        <span className="eyebrow">Correo de Luma</span>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@correo.com…"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          className="field"
        />
      </label>

      {error && (
        <p
          className="border border-ink px-3 py-2.5 text-[13px] leading-snug"
          aria-live="polite"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        aria-busy={loading}
        className="btn w-full"
      >
        {loading ? "Validando…" : "Obtener mi código"}
      </button>
    </form>
  );
}
