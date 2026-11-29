"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { TIPOS_SERVICIO } from "@/lib/tipos-servicio";

const CATALOGO = "/lugares";
const ESPERA_MS = 350;

/**
 * Filtro de la barra superior: escribir busca por palabra clave (`?buscar=`) y
 * elegir de la lista filtra por categoría (`?tipo=`). Los resultados salen en el catálogo.
 */
export function FiltroTipoServicio({ registrados }: { registrados: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [abierto, setAbierto] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);

  const enCatalogo = pathname === CATALOGO;
  const valorUrl = enCatalogo ? (params.get("tipo") ?? params.get("buscar") ?? "") : "";

  // Refleja la URL (p. ej. al limpiar el filtro) sin pisar lo que se está escribiendo.
  useEffect(() => {
    if (campo.current && document.activeElement !== campo.current) campo.current.value = valorUrl;
  }, [valorUrl]);

  // Si se cambió de sección, una búsqueda pendiente no debe traer de vuelta al catálogo.
  useEffect(() => {
    if (pathname !== CATALOGO) clearTimeout(espera.current);
  }, [pathname]);

  const opciones = [
    ...TIPOS_SERVICIO,
    ...registrados.filter((r) => !TIPOS_SERVICIO.some((t) => t.toLowerCase() === r.toLowerCase())),
  ];

  function aplicar(clave: "buscar" | "tipo", valor: string) {
    clearTimeout(espera.current);
    const texto = valor.trim();
    if (!texto && !enCatalogo) return;
    const destino = texto ? `${CATALOGO}?${new URLSearchParams({ [clave]: texto })}` : CATALOGO;
    if (enCatalogo) router.replace(destino, { scroll: false });
    else router.push(destino);
  }

  function elegir(tipo: string) {
    if (campo.current) campo.current.value = tipo;
    setAbierto(false);
    aplicar("tipo", tipo);
  }

  return (
    <form
      role="search"
      className="relative"
      onSubmit={(e) => {
        e.preventDefault();
        setAbierto(false);
        aplicar("buscar", campo.current?.value ?? "");
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setAbierto(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setAbierto(false);
      }}
    >
      <div className="flex items-center rounded-full border border-cafe-200 focus-within:border-primary dark:border-cafe-800">
        <input
          ref={campo}
          type="search"
          aria-label="Filtrar por tipo de servicio o palabra clave"
          placeholder="Tipo de servicio…"
          maxLength={80}
          defaultValue={valorUrl}
          onChange={(e) => {
            const { value } = e.target;
            clearTimeout(espera.current);
            espera.current = setTimeout(() => aplicar("buscar", value), ESPERA_MS);
          }}
          className="w-48 bg-transparent py-2 pl-4 pr-1 outline-none"
        />
        <button
          type="button"
          aria-label="Ver categorías"
          aria-expanded={abierto}
          aria-controls="categorias-servicio"
          // Safari no da el foco a los botones al hacer clic: sin esto la lista no se cerraría.
          onClick={(e) => {
            e.currentTarget.focus();
            setAbierto(!abierto);
          }}
          className="px-3 py-2"
        >
          ▾
        </button>
      </div>
      {abierto && (
        <ul id="categorias-servicio" className="absolute right-0 z-20 mt-1 max-h-72 w-64 overflow-y-auto rounded-lg border border-cafe-200 bg-background py-1 shadow-lg dark:border-cafe-800">
          {opciones.map((t) => (
            <li key={t}>
              <button
                type="button"
                // Evita que el campo pierda el foco (y la lista se cierre) antes del clic.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => elegir(t)}
                className="w-full px-4 py-2 text-left hover:bg-accent-soft hover:text-accent-soft-fg"
              >
                {t}
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
