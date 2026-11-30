"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { DASHBOARD_POR_ROL } from "@/lib/roles";
import { createSession, deleteSession, getSessionToken } from "@/lib/session";
import type { AuthResponse, Usuario } from "@/lib/types";

export interface FormState {
  errors?: string[];
  message?: string;
  values?: Record<string, string>;
}

const texto = (formData: FormData, campo: string): string =>
  String(formData.get(campo) ?? "").trim();

export async function login(
  _prev: FormState | undefined,
  formData: FormData,
): Promise<FormState> {
  const email = texto(formData, "email");
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { errors: ["Ingresa tu email y contraseña"], values: { email } };
  }

  const res = await apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  if (!res.ok) return { errors: res.messages, values: { email } };

  await createSession(res.data.access_token);
  redirect(DASHBOARD_POR_ROL[res.data.usuario.rol]);
}

export async function register(
  _prev: FormState | undefined,
  formData: FormData,
): Promise<FormState> {
  const values = {
    nombre_completo: texto(formData, "nombre_completo"),
    rut: texto(formData, "rut"),
    email: texto(formData, "email"),
    telefono: texto(formData, "telefono"),
    rol: texto(formData, "rol") || "cliente",
  };
  const password = String(formData.get("password") ?? "");
  const confirmar = String(formData.get("confirmar") ?? "");

  if (password !== confirmar) {
    return { errors: ["Las contraseñas no coinciden"], values };
  }

  const res = await apiFetch<AuthResponse>("/auth/register", {
    method: "POST",
    body: {
      ...values,
      telefono: values.telefono || undefined,
      password,
    },
  });
  if (!res.ok) return { errors: res.messages, values };

  await createSession(res.data.access_token);
  redirect(DASHBOARD_POR_ROL[res.data.usuario.rol]);
}

/** Pide el correo con el enlace de recuperación. */
export async function olvidePassword(
  _prev: FormState | undefined,
  formData: FormData,
): Promise<FormState> {
  const email = texto(formData, "email");
  const res = await apiFetch<{ message: string }>("/auth/olvide-password", {
    method: "POST",
    body: { email },
  });
  if (!res.ok) return { errors: res.messages, values: { email } };
  return { message: res.data.message };
}

export async function restablecerPassword(
  _prev: FormState | undefined,
  formData: FormData,
): Promise<FormState> {
  const token = texto(formData, "token");
  const password = String(formData.get("password") ?? "");
  if (password !== String(formData.get("confirmar") ?? "")) {
    return { errors: ["Las contraseñas no coinciden"] };
  }

  const res = await apiFetch<{ message: string }>("/auth/restablecer-password", {
    method: "POST",
    body: { token, password },
  });
  if (!res.ok) return { errors: res.messages };

  // La API ya no acepta las sesiones anteriores.
  await deleteSession();
  redirect("/login?restablecida=1");
}

/** Edita el teléfono desde "Mi perfil". Vacío lo borra. */
export async function actualizarPerfil(
  _prev: FormState | undefined,
  formData: FormData,
): Promise<FormState> {
  const token = await getSessionToken();
  if (!token) redirect("/login");

  const values = { telefono: texto(formData, "telefono") };
  const res = await apiFetch<Usuario>("/auth/profile", { method: "PATCH", token, body: values });
  if (!res.ok) return { errors: res.messages, values };

  revalidatePath("/perfil");
  revalidatePath("/dashboard/empresa/perfil");
  return { message: "Teléfono guardado", values: { telefono: res.data.telefono ?? "" } };
}

export async function logout(): Promise<void> {
  // La API invalida el token; la cookie se borra aunque la API no responda.
  const token = await getSessionToken();
  if (token) await apiFetch("/auth/logout", { method: "POST", token });
  await deleteSession();
  redirect("/login");
}
