"use client";

import { useEffect, useRef, useState } from "react";
import { esTelefonoValido, mascaraTelefono, MENSAJE_TELEFONO, mostrarTelefono } from "@/lib/telefono";
import { Field } from "./form-ui";

/** Teléfono (celular o fijo) con formato automático. Un valor incompleto impide enviar el formulario. */
export function CampoTelefono({
  id = "telefono",
  label = "Teléfono (opcional)",
  defaultValue,
  ayuda,
}: {
  id?: string;
  label?: string;
  defaultValue?: string | null;
  ayuda?: string;
}) {
  const [valor, setValor] = useState(() => mostrarTelefono(defaultValue ?? ""));
  const [revisado, setRevisado] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const invalido = valor !== "" && !esTelefonoValido(valor);
  const error = revisado && invalido;

  // La validación nativa bloquea el envío con nuestro mensaje.
  useEffect(() => {
    campo.current?.setCustomValidity(invalido ? MENSAJE_TELEFONO : "");
  }, [invalido]);

  function cambiar(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    // El cursor se mantiene según los dígitos que quedan a su derecha.
    let restantes = input.value.slice(input.selectionStart ?? input.value.length).replace(/\D/g, "").length;
    const nuevo = mascaraTelefono(input.value);
    let posicion = nuevo.length;
    while (restantes > 0 && posicion > 0) {
      if (/\d/.test(nuevo[--posicion])) restantes--;
    }
    // Se escribe en el DOM antes de actualizar el estado para que React no mueva el cursor.
    input.value = nuevo;
    input.setSelectionRange(posicion, posicion);
    setValor(nuevo);
  }

  return (
    <div className="flex flex-col gap-1">
      <Field
        ref={campo}
        id={id}
        label={label}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="+56 9 1234 5678 o +56 35 220 0000"
        value={valor}
        onChange={cambiar}
        onBlur={() => setRevisado(true)}
        onInvalid={() => setRevisado(true)}
        aria-invalid={error || undefined}
        aria-describedby={error || ayuda ? `${id}-nota` : undefined}
      />
      {error ? (
        <p id={`${id}-nota`} role="alert" className="text-sm text-red-700 dark:text-red-300">{MENSAJE_TELEFONO}</p>
      ) : (
        ayuda && <p id={`${id}-nota`} className="text-xs text-cafe-500">{ayuda}</p>
      )}
    </div>
  );
}
