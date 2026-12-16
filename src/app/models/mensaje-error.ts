import { HttpErrorResponse } from '@angular/common/http';

// Convierte el error de la API en un texto para mostrar al usuario.
// La API responde { error: '...' } o { errores: ['...', '...'] }.
export function mensajeError(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'No se pudo conectar con el servidor. Revisa que la API esté encendida.';
    const cuerpo = err.error;
    if (Array.isArray(cuerpo?.errores)) return cuerpo.errores.join('. ');
    if (typeof cuerpo?.error === 'string') return cuerpo.error;
  }
  return 'Ocurrió un error inesperado. Inténtalo de nuevo.';
}
