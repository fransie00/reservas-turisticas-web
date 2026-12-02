# Explora (frontend)

Frontend de **Explora**, plataforma para reservar experiencias turísticas. Consume la API de `reserva-turistica-api` (NestJS) y ofrece una vista distinta para cada rol: **cliente**, **empresa** y **administrador**.

## Stack

- **Next.js 16** (App Router, Server Actions, `cacheComponents`) y **React 19**
- **TypeScript 5** y **Tailwind CSS 4**
- **ESLint 9** con `eslint-config-next`
- **pnpm** (versión fijada en `package.json`)

> Esta versión de Next.js tiene cambios respecto a versiones anteriores. Ante la duda, consulta la documentación incluida en `node_modules/next/dist/docs/`.

## Puesta en marcha

Requisitos: Node 22 y pnpm, con la API corriendo (ver su README).

```bash
pnpm install
echo 'API_URL=http://localhost:3000' > .env.local
pnpm dev          # http://localhost:3001
```

| Comando | Descripción |
| --- | --- |
| `pnpm dev` | Desarrollo en el puerto 3001 |
| `pnpm build` | Compila para producción |
| `pnpm start` | Sirve la compilación |
| `pnpm lint` | Revisa el código con ESLint |

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `API_URL` | URL base de la API. Por defecto `http://localhost:3000`. Se usa solo en el servidor |

`.env.local` no se sube al repositorio.

## Funcionalidades por rol

- **Público:** inicio, registro, inicio de sesión y recuperación de contraseña (`/olvide-password` y `/restablecer`).
- **Cliente:** catálogo de lugares con búsqueda y filtro por tipo de servicio (`/lugares`), calendario de salidas, reserva con acompañantes (hasta 5 cupos por salida) e historial de reservas.
- **Empresa:** perfil de empresa, lugares con hasta 5 fotos, servicios, horarios reutilizables, aplicación de horarios a fechas, apertura/cierre de bloques y gestión de solicitudes (aceptar o rechazar con motivo).
- **Administrador:** listado de empresas y verificación para que aparezcan en el catálogo.
- **Todos los roles:** edición del perfil en `/perfil`.

Cada rol es redirigido a su panel (`DASHBOARD_POR_ROL` en `src/lib/roles.ts`): cliente a `/lugares`, empresa a `/dashboard/empresa` y administrador a `/dashboard/admin`.

## Arquitectura

- Las llamadas a la API se hacen **solo desde el servidor** (`src/lib/api.ts`, marcado con `server-only`); el navegador nunca ve el token.
- El JWT se guarda en la cookie `session_token` (`httpOnly`, `sameSite=lax`, `secure` en producción) con la misma vigencia del token.
- `src/proxy.ts` hace una redirección optimista según la cookie y el rol. La verificación real ocurre en `src/lib/dal.ts` (`verifySession`, `verifyRole`) y en la API.
- Las mutaciones usan Server Actions en `src/app/actions/`.
- `/sesion-expirada` borra la cookie solo si la API confirma que la sesión ya no sirve.
- Las fotos las guarda la API y se sirven desde el mismo origen mediante un rewrite de `/uploads/:archivo`. Antes de enviarlas se reducen en el navegador (`src/lib/imagenes.ts`); el límite es 5 MB por imagen y 26 MB por envío.

```
src/
  app/          rutas, layouts y acciones del servidor (actions/)
  components/   formularios, tarjetas, calendario y demás UI
  lib/          cliente de la API, sesión, tipos y utilidades (RUT, teléfono, formato)
  proxy.ts      redirecciones según sesión y rol
```

## Seguridad

Los comentarios del código usan la numeración **OWASP Top 10 2017**. Medidas aplicadas: cabeceras HTTP de seguridad (CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP y CORP), sin cabecera `X-Powered-By`, optimizador de imágenes desactivado, cookie de sesión `httpOnly` y verificación de rol en el servidor. HSTS y `upgrade-insecure-requests` quedan pendientes hasta contar con HTTPS en el despliegue.

## Despliegue

La web está pensada para desplegarse en Vercel. Define `API_URL` con la URL pública de la API y la API debe tener `WEB_URL` apuntando a esta web para que el enlace del correo de recuperación funcione.
