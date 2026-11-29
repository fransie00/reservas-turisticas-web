"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { IconoLupa } from "./icono-lupa";

const LISTADO = "/dashboard/cliente/empresas";

/** Buscador por nombre, propio de la sección Empresas turísticas. */
export function BuscadorEmpresas() {
  const router = useRouter();
  const valorUrl = useSearchParams().get("buscar") ?? "";
  const campo = useRef<HTMLInputElement>(null);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (campo.current && document.activeElement !== campo.current) campo.current.value = valorUrl;
  }, [valorUrl]);

  // Al salir de la sección se descarta la búsqueda pendiente.
  useEffect(() => () => clearTimeout(espera.current), []);

  function aplicar(valor: string) {
    clearTimeout(espera.current);
    const buscar = valor.trim();
    router.replace(buscar ? `${LISTADO}?${new URLSearchParams({ buscar })}` : LISTADO, { scroll: false });
  }

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        aplicar(campo.current?.value ?? "");
      }}
      className="flex max-w-md items-center gap-2 rounded-md border border-cafe-300 px-3 focus-within:border-primary dark:border-cafe-700"
    >
      <IconoLupa className="shrink-0 text-cafe-500" />
      <input
        ref={campo}
        type="search"
        aria-label="Buscar empresa por nombre"
        placeholder="Buscar empresa por nombre"
        maxLength={80}
        defaultValue={valorUrl}
        onChange={(e) => {
          const { value } = e.target;
          clearTimeout(espera.current);
          espera.current = setTimeout(() => aplicar(value), 350);
        }}
        className="w-full bg-transparent py-2 text-sm outline-none"
      />
    </form>
  );
}
