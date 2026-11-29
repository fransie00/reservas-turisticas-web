import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { Volver } from "@/components/volver";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <Volver href="/" />
      <h1 className="text-2xl font-bold">Iniciar sesión</h1>
      <Suspense fallback={null}>
        <AvisoRestablecida searchParams={searchParams} />
      </Suspense>
      <LoginForm />
      <p className="text-sm text-cafe-600 dark:text-cafe-400">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="font-medium text-accent hover:underline">
          Regístrate
        </Link>
      </p>
    </main>
  );
}

async function AvisoRestablecida({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  if (!(await searchParams).restablecida) return null;
  return (
    <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
      Contraseña actualizada. Inicia sesión con la nueva.
    </p>
  );
}
