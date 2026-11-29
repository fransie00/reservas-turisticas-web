import { Suspense } from "react";
import { DashboardCargando } from "@/components/role-dashboard";
import { TarjetasLugares } from "@/components/tarjetas-lugares";
import { Volver } from "@/components/volver";
import { verifyRole } from "@/lib/dal";
import { obtenerEmpresaVerificada } from "@/lib/empresas";
import { listarLugares } from "@/lib/lugares";

export const metadata = { title: "Empresa turística" };

export default function EmpresaClientePage({ params }: PageProps<"/dashboard/cliente/empresas/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <Volver href="/dashboard/cliente/empresas">Ver todas las empresas</Volver>
      <Suspense fallback={<DashboardCargando />}>
        <EmpresaSeleccionada params={params} />
      </Suspense>
    </div>
  );
}

async function EmpresaSeleccionada({ params }: { params: Promise<{ id: string }> }) {
  await verifyRole("cliente");
  const empresa = await obtenerEmpresaVerificada((await params).id);
  if (!empresa.ok) {
    return <p role="alert" className="text-sm text-red-700 dark:text-red-300">No se pudo cargar la empresa: {empresa.error}</p>;
  }
  const lugares = await listarLugares({ empresa: empresa.data.id });

  return (
    <>
      <div>
        <p className="text-sm text-cafe-500">Empresa seleccionada</p>
        <h1 className="text-2xl font-bold">{empresa.data.nombre_comercial}</h1>
      </div>
      {!lugares.ok ? (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">No se pudieron cargar sus lugares: {lugares.error}</p>
      ) : lugares.data.length === 0 ? (
        <p className="text-cafe-500">Esta empresa aún no tiene lugares ni servicios disponibles.</p>
      ) : (
        <TarjetasLugares lugares={lugares.data} />
      )}
    </>
  );
}
