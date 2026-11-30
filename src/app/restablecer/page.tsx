import Link from "next/link";
import { Suspense } from "react";
import { RestablecerPasswordForm } from "@/components/restablecer-password-form";
import { Volver } from "@/components/volver";
import { apiFetch } from "@/lib/api";
import { textoDeParametro } from "@/lib/parametros";

// El token va en la dirección: no debe salir en la cabecera Referer.
export const metadata = { title: "Contraseña nueva", referrer: "no-referrer" };

export default function RestablecerPage({ searchParams }: PageProps<"/restablecer">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <Volver href="/login" />
      <h1 className="text-2xl font-bold">Contraseña nueva</h1>
      <Suspense fallback={<p className="text-cafe-500">Cargando…</p>}>
        <Formulario searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Formulario({ searchParams }: Pick<PageProps<"/restablecer">, "searchParams">) {
  const token = textoDeParametro((await searchParams).token);

  // Solo consulta de qué cuenta es el enlace; no lo gasta.
  const cuenta = token
    ? await apiFetch<{ correo: string }>("/auth/restablecer-password/cuenta", { method: "POST", body: { token } })
    : undefined;
  // 400: enlace usado, vencido o inventado. Con otro fallo se muestra el formulario sin el aviso.
  const invalido = !token || cuenta?.status === 400;

  return (
    <>
      {invalido ? (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">Este enlace no es válido o ya venció.</p>
      ) : (
        <>
          {cuenta?.ok && (
            <p className="rounded-md border border-cafe-300 px-3 py-2 text-sm dark:border-cafe-700">
              Cambiarás la contraseña de la cuenta <strong className="block break-words">{cuenta.data.correo}</strong>
            </p>
          )}
          <RestablecerPasswordForm token={token} />
        </>
      )}
      <Link href="/olvide-password" className="text-sm text-accent hover:underline">Pedir un enlace nuevo</Link>
    </>
  );
}
