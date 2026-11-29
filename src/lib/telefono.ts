// Misma regla que la API (reserva-turistica-api/src/common/utils/telefono.util.ts)

export const MENSAJE_TELEFONO =
  "Usa el formato de celular (+56 9 XXXX XXXX) o de teléfono fijo de empresa (ej. +56 35 220 0000)";

/** Celular (9), Santiago (2) o fijo regional (código de área + 7 dígitos). */
const NACIONAL = /^(?:[29]\d{8}|(?:3[2-5]|4[1-5]|5[123578]|6[13457]|7[1235])\d{7})$/;

/** Separa el número sin +56 en grupos: 9 XXXX XXXX, 2 XXXX XXXX o XX XXX XXXX. */
function agrupar(nacional: string): string {
  const [a, b] = /^[29]/.test(nacional) ? [1, 5] : [2, 5];
  return ["+56", nacional.slice(0, a), nacional.slice(a, b), nacional.slice(b)].filter(Boolean).join(" ");
}

/** Formatea mientras se escribe: descarta lo que no sea número y antepone +56. */
export function mascaraTelefono(texto: string): string {
  const conMas = texto.trimStart().startsWith("+");
  let digitos = texto.replace(/\D/g, "");
  // Se está borrando (o escribiendo) el propio prefijo.
  if (conMas && "56".startsWith(digitos)) return `+${digitos}`;
  // Ningún código de área empieza con 56: siempre es el código de país.
  while (digitos.startsWith("56")) digitos = digitos.slice(2);
  return digitos ? agrupar(digitos.slice(0, 9)) : "";
}

export function esTelefonoValido(valor: string): boolean {
  if (!/^\s*\+?[\d\s]+$/.test(valor)) return false;
  const digitos = valor.replace(/\D/g, "");
  if (digitos.startsWith("56")) return NACIONAL.test(digitos.slice(2));
  return !valor.trim().startsWith("+") && NACIONAL.test(digitos);
}

/** Para mostrar. Un número guardado antes de validar, si no es válido, se deja tal cual. */
export const mostrarTelefono = (valor: string): string =>
  esTelefonoValido(valor) ? mascaraTelefono(valor) : valor;
