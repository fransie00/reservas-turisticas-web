"use client";

import { useActionState } from "react";
import { restablecerPassword } from "@/app/actions/auth";
import { Field, FormErrors, SubmitButton } from "./form-ui";

export function RestablecerPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(restablecerPassword, undefined);

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormErrors errors={state?.errors} />
      <input type="hidden" name="token" value={token} />
      <Field id="password" label="Contraseña nueva (mínimo 8 caracteres)" type="password" autoComplete="new-password" minLength={8} maxLength={72} required />
      <Field id="confirmar" label="Confirmar contraseña" type="password" autoComplete="new-password" minLength={8} maxLength={72} required />
      <SubmitButton pending={pending}>Guardar contraseña</SubmitButton>
    </form>
  );
}
