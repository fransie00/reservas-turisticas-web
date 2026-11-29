"use client";

import { useState } from "react";
import { OTRO, TIPOS_SERVICIO } from "@/lib/tipos-servicio";
import { Field } from "./form-ui";

/** Menú de tipo de servicio. Un valor guardado que no está en la lista se muestra como "Otro". */
export function TipoServicioCampo({ valor, className }: { valor?: string | null; className: string }) {
  const enLista = !!valor && TIPOS_SERVICIO.includes(valor);
  const [seleccion, setSeleccion] = useState(enLista ? valor : valor ? OTRO : "");

  return (
    <>
      <div className="flex flex-col gap-1">
        <label htmlFor="tipo" className="text-sm font-medium">Tipo de servicio</label>
        <select id="tipo" name="tipo" required value={seleccion} onChange={(e) => setSeleccion(e.target.value)} className={className}>
          <option value="" disabled>Selecciona un tipo</option>
          {[...TIPOS_SERVICIO, OTRO].map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>
      {seleccion === OTRO && (
        <Field
          id="tipo_otro"
          label="Especifica el tipo de servicio"
          defaultValue={enLista ? "" : (valor ?? "")}
          maxLength={80}
          // Rechaza un texto de solo espacios antes de enviar; la API lo vuelve a validar.
          pattern=".*\S.*"
          title="Escribe el tipo de servicio"
          required
        />
      )}
    </>
  );
}
