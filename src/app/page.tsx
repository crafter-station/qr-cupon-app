import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-14">
      <p className="eyebrow rise">Canje de códigos por QR</p>
      <h1
        className="mt-3 text-pretty text-3xl font-semibold leading-tight tracking-tight rise"
        style={{ animationDelay: "60ms" }}
      >
        Un código único por invitado, al escanear.
      </h1>
      <p
        className="mt-4 text-sm leading-relaxed text-muted rise"
        style={{ animationDelay: "120ms" }}
      >
        Crea una campaña, sube tus códigos y la lista de invitados de Luma, y
        comparte el QR.
      </p>
      <div className="mt-8 rise" style={{ animationDelay: "180ms" }}>
        <Link href="/admin" className="btn">
          Ir al panel de admin
        </Link>
      </div>
    </main>
  );
}
