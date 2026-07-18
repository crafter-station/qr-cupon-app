"use client";

import { QRCodeCanvas } from "qrcode.react";
import { useRef, useState } from "react";

export function CampaignShare({ url, slug }: { url: string; slug: string }) {
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  function copy() {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  function download() {
    const canvas = wrapRef.current?.querySelector("canvas");
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `qr-${slug}.png`;
    a.click();
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div ref={wrapRef} className="rounded-2xl bg-white p-4">
        <QRCodeCanvas value={url} size={220} level="M" />
      </div>
      <div className="flex w-full items-center gap-2 rounded-xl border border-border bg-background px-3 py-2">
        <span className="flex-1 truncate font-mono text-xs text-muted">
          {url}
        </span>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded-lg bg-border px-3 py-1.5 text-xs hover:bg-accent hover:text-white"
        >
          {copied ? "¡Copiado!" : "Copiar"}
        </button>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={download}
          className="rounded-xl border border-border px-4 py-2 text-sm hover:border-accent"
        >
          Descargar QR (PNG)
        </button>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="rounded-xl border border-border px-4 py-2 text-sm hover:border-accent"
        >
          Abrir página
        </a>
      </div>
    </div>
  );
}
