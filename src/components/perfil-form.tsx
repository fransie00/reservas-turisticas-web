"use client";

import { useActionState } from "react";
import { actualizarPerfil } from "@/app/actions/auth";
import { CampoTelefono } from "./campo-telefono";
import { FormErrors, SubmitButton } from "./form-ui";

export function PerfilForm({ telefono }: { telefono: string | null }) {
  const [state, action, pending] = useActionState(actualizarPerfil, undefined);

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormErrors errors={state?.errors} />
      {state?.message && (
        <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
          {state.message}
        </p>
      )}
      <CampoTelefono defaultValue={state?.values?.telefono ?? telefono} />
      <SubmitButton pending={pending}>Guardar teléfono</SubmitButton>
    </form>
  );
}
