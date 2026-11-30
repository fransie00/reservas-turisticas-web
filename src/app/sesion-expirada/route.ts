import { NextResponse, type NextRequest } from "next/server";
import { apiFetch } from "@/lib/api";
import { leerToken, SESSION_COOKIE } from "@/lib/session";
import type { Usuario } from "@/lib/types";

/**
 * Borra la cookie solo si la sesión de verdad ya no sirve. Como es un GET, cualquier sitio puede
 * enlazarlo: sin esta comprobación podría cerrar la sesión de un usuario.
 */
export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return NextResponse.redirect(new URL("/login", request.url));

  const res = await apiFetch<Usuario>("/auth/profile", { token });
  if (res.ok && res.data.rol === leerToken(token).rol) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  // Si la API no pudo responder no se sabe nada: se conserva la sesión y no se redirige,
  // porque las páginas protegidas volverían a traer al usuario aquí.
  if (!res.ok && res.status !== 401) {
    return new NextResponse("No pudimos comprobar tu sesión. Vuelve a intentarlo en unos minutos.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Retry-After": "30" },
    });
  }

  const response = NextResponse.redirect(new URL("/login", request.url));
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
