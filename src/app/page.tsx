import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-6 px-5 py-10 text-center">
      <h1 className="text-3xl font-semibold">Canje de códigos por QR</h1>
      <p className="text-muted">
        Crea una campaña, sube tus códigos y la lista de invitados de Luma, y
        comparte el QR. Cada persona registrada obtiene un código único al
        escanear.
      </p>
      <Link
        href="/admin"
        className="mx-auto rounded-xl bg-accent px-6 py-3 font-medium text-white"
      >
        Ir al panel de admin
      </Link>
    </main>
  );
}
