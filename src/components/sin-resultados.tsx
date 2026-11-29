import Link from "next/link";

export function SinResultados({ mensaje, href, accion }: { mensaje: string; href: string; accion: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-cafe-300 p-8 text-center dark:border-cafe-700">
      <p className="text-cafe-500">{mensaje}</p>
      <Link href={href} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover">{accion}</Link>
    </div>
  );
}
