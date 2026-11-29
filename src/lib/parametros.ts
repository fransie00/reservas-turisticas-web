/** Texto de un parámetro de la URL, recortado al máximo que admite la API. */
export function textoDeParametro(valor: string | string[] | undefined): string {
  return typeof valor === "string" ? valor.trim().slice(0, 80) : "";
}
