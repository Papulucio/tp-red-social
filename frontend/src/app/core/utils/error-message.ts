/**
 * Archivo: core/utils/error-message.ts
 * Propósito: extrae un mensaje legible de un error, normalmente de una respuesta HTTP. (S1)
 * Miembros y comunicación:
 *  - extraerMensajeError
 * Se comunica con: los componentes que manejan errores de peticiones (por ejemplo publicaciones.component.ts:151 y estadisticas.component.ts:126).
 */
import { HttpErrorResponse } from '@angular/common/http';

// Extrae el mensaje de error; usado en los componentes al fallar una petición. ((S1))
export function extraerMensajeError( // recibe el error y un mensaje por defecto
  error: unknown, // si el error es HTTP (S1)
  porDefecto = 'Ocurrió un error inesperado. Intentá nuevamente.', // toma el mensaje del cuerpo (S1)
): string { // cierra el if
  if (error instanceof HttpErrorResponse) { // si el mensaje es una lista
    const mensaje = error.error?.message; // la une con punto y espacio
    if (Array.isArray(mensaje)) { // cierra el if
      return mensaje.join('. '); // si es un texto no vacío
    } // lo devuelve
    if (typeof mensaje === 'string' && mensaje.length > 0) { // cierra el if
      return mensaje; // si no hubo conexión
    } // devuelve un mensaje de red
    if (error.status === 0) { // cierra el if
      return 'No se pudo conectar con el servidor.'; // devuelve el mensaje por defecto
    } // cierra el if HTTP
    return porDefecto; // devuelve el mensaje por defecto
  } // cierra la función
  return porDefecto;
}
