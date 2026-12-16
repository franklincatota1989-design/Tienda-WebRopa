// Si el enlace de la imagen (Cloudinary) falla o ya no existe,
// se muestra la imagen de respaldo que vive dentro de la app.
export function sinImagen(evento: Event): void {
  const img = evento.target as HTMLImageElement;
  if (!img.src.endsWith('sin-imagen.svg')) img.src = 'sin-imagen.svg';
}
