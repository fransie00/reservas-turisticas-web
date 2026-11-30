/*
 * Vercel limita cada petición a una función a unos 4,5 MB. Las fotos se reducen en el navegador antes
 * de enviarlas. Es una ayuda para subirlas: la API sigue validando y reconstruyendo cada archivo.
 */

/** Para todas las fotos de un envío; deja margen para el resto del formulario. */
export const MAX_BYTES_ENVIO = 4_000_000;
const LADO_MAXIMO = 1920;
const CALIDADES = [0.85, 0.75, 0.65];

async function aJpeg(imagen: ImageBitmap, lado: number, calidad: number): Promise<Blob> {
  const escala = Math.min(1, lado / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.max(1, Math.round(imagen.width * escala));
  lienzo.height = Math.max(1, Math.round(imagen.height * escala));
  const dibujo = lienzo.getContext("2d");
  if (!dibujo) throw new Error("El navegador no permite procesar imágenes");
  // JPEG no tiene transparencia: sin fondo, las zonas transparentes quedarían negras.
  dibujo.fillStyle = "#fff";
  dibujo.fillRect(0, 0, lienzo.width, lienzo.height);
  dibujo.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  const blob = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, "image/jpeg", calidad));
  if (!blob) throw new Error("No se pudo reducir la imagen");
  return blob;
}

async function reducir(archivo: File, maximo: number): Promise<File> {
  if (archivo.size <= maximo) return archivo;
  const imagen = await createImageBitmap(archivo, { imageOrientation: "from-image" });
  try {
    // Primero baja la calidad y, si no basta, también el tamaño.
    for (let lado = LADO_MAXIMO; lado >= 480; lado = Math.round(lado * 0.75)) {
      for (const calidad of CALIDADES) {
        const blob = await aJpeg(imagen, lado, calidad);
        if (blob.size <= maximo) {
          const nombre = archivo.name.replace(/\.\w+$/, "") + ".jpg";
          return new File([blob], nombre, { type: "image/jpeg" });
        }
      }
    }
    throw new Error("No se pudo reducir la imagen");
  } finally {
    imagen.close();
  }
}

/** Deja las fotos de modo que juntas quepan en un envío. Las que ya caben no se tocan. */
export async function reducirImagenes(archivos: File[]): Promise<File[]> {
  const total = archivos.reduce((suma, a) => suma + a.size, 0);
  if (total <= MAX_BYTES_ENVIO) return archivos;
  const maximo = Math.floor(MAX_BYTES_ENVIO / archivos.length);
  const reducidas: File[] = [];
  // Una por una: decodificar varias fotos grandes a la vez gasta mucha memoria en un teléfono.
  for (const archivo of archivos) reducidas.push(await reducir(archivo, maximo));
  return reducidas;
}
