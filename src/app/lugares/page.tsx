import { DM_Sans, Fraunces } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { DashboardCargando } from "@/components/role-dashboard";
import { SinResultados } from "@/components/sin-resultados";
import { TarjetasLugares } from "@/components/tarjetas-lugares";
import { listarLugares } from "@/lib/lugares";
import { textoDeParametro } from "@/lib/parametros";

export const metadata = { title: "Lugares turísticos" };

const texto = DM_Sans({ subsets: ["latin"] });
const titulos = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });

export default function LugaresPage({ searchParams }: PageProps<"/lugares">) {
  return (
    <main className={`${texto.className} ${titulos.variable} w-full flex-1`}>
      <header className="bg-linear-to-br from-accent-soft to-background">
        <div className="mx-auto w-full max-w-6xl px-6 py-16 md:px-16">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-accent">Explora</p>
          <h1 className="font-display mt-4 max-w-3xl text-5xl font-semibold leading-[0.95] md:text-7xl">
            Reserva tu hora en los lugares que quieres conocer.
          </h1>
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl px-6 py-12 md:px-16">
        <Suspense fallback={<DashboardCargando />}>
          <Catalogo searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function Catalogo({ searchParams }: Pick<PageProps<"/lugares">, "searchParams">) {
  const params = await searchParams;
  const tipo = textoDeParametro(params.tipo);
  const buscar = textoDeParametro(params.buscar);
  const filtro = tipo || buscar;

  const res = await listarLugares({ tipo, buscar });
  if (!res.ok) {
    return <p role="alert" className="text-sm text-red-700 dark:text-red-300">No se pudo cargar el catálogo: {res.error}</p>;
  }
  if (res.data.length === 0) {
    return filtro ? (
      <SinResultados mensaje={`No se encontraron resultados para «${filtro}».`} href="/lugares" accion="Limpiar filtro" />
    ) : (
      <p className="text-cafe-500">Aún no hay lugares disponibles. Vuelve pronto.</p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {filtro && (
        <div className="flex flex-wrap items-center gap-3">
          <p role="status">{tipo ? "Categoría" : "Resultados para"}: <strong>{filtro}</strong></p>
          <Link href="/lugares" className="text-sm text-accent hover:underline">Limpiar filtro</Link>
        </div>
      )}
      <TarjetasLugares lugares={res.data} />
    </div>
  );
}
