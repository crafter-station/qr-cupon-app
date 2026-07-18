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
    <div className="flex flex-col items-center gap-6">
      <div ref={wrapRef} className="border border-ink bg-paper p-5">
        <QRCodeCanvas
          value={url}
          size={232}
          level="M"
          fgColor="#0a0a0a"
          bgColor="#ffffff"
        />
      </div>

      <div className="flex w-full items-stretch border border-line">
        <span
          className="flex-1 truncate px-3 py-2.5 font-mono text-xs text-muted"
          title={url}
        >
          {url}
        </span>
        <button
          type="button"
          onClick={copy}
          aria-label="Copiar enlace"
          className="btn h-auto shrink-0 border-l border-ink px-4 text-xs"
        >
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>

      <div className="flex w-full gap-3">
        <button
          type="button"
          onClick={download}
          className="btn btn-ghost h-11 flex-1 text-sm"
        >
          Descargar QR
        </button>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="btn btn-ghost h-11 flex-1 text-sm"
        >
          Abrir página
        </a>
      </div>
    </div>
  );
}
