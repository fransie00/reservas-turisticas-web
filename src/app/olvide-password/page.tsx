import { OlvidePasswordForm } from "@/components/olvide-password-form";
import { Volver } from "@/components/volver";

export const metadata = { title: "Recuperar contraseña" };

export default function OlvidePasswordPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <Volver href="/login" />
      <h1 className="text-2xl font-bold">Recuperar contraseña</h1>
      <p className="text-sm text-cafe-600 dark:text-cafe-400">
        Escribe el email de tu cuenta y te enviaremos un enlace para crear una contraseña nueva.
      </p>
      <OlvidePasswordForm />
    </main>
  );
}
