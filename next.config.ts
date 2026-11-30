import type { NextConfig } from "next";

// En desarrollo React necesita `eval` para sus mensajes de depuración.
const esDesarrollo = process.env.NODE_ENV === "development";

/*
 * Política sin nonces (ver la guía de CSP de Next): los nonces obligan a renderizar todo de forma
 * dinámica. `upgrade-insecure-requests` y HSTS quedan para cuando el despliegue tenga HTTPS.
 */
const politicaDeContenido = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${esDesarrollo ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** Cabeceras de seguridad (OWASP A02). */
const cabecerasDeSeguridad = [
  { key: "Content-Security-Policy", value: politicaDeContenido },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: cabecerasDeSeguridad }];
  },
  // El optimizador solo procesa las imágenes fijas de la web: guarda copias, y las fotos subidas
  // por las empresas deben dejar de verse apenas se les quita la aprobación (OWASP A01).
  images: { localPatterns: [{ pathname: "/images/**", search: "" }] },
  // Las imágenes las guarda la API; se sirven desde el mismo origen de la web.
  async rewrites() {
    const api = process.env.API_URL ?? "http://localhost:3000";
    return [{ source: "/uploads/:archivo", destination: `${api}/uploads/:archivo` }];
  },
  // Hasta 5 imágenes de 5 MB por envío del formulario de lugares turísticos.
  experimental: {
    serverActions: { bodySizeLimit: "26mb" },
    proxyClientMaxBodySize: "26mb",
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
