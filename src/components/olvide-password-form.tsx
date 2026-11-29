"use client";

import { useActionState } from "react";
import { olvidePassword } from "@/app/actions/auth";
import { Field, FormErrors, SubmitButton } from "./form-ui";

export function OlvidePasswordForm() {
  const [state, action, pending] = useActionState(olvidePassword, undefined);

  if (state?.message) {
    return (
      <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
        {state.message} Revisa también la carpeta de spam.
      </p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormErrors errors={state?.errors} />
      <Field id="email" label="Email" type="email" autoComplete="email" defaultValue={state?.values?.email} required />
      <SubmitButton pending={pending}>Enviar enlace</SubmitButton>
    </form>
  );
}
