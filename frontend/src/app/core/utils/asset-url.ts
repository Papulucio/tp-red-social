/**
 * Archivo: core/utils/asset-url.ts
 * Propósito: convierte rutas de imagen relativas en URLs absolutas usando la URL del backend. (S1)
 * Miembros y comunicación:
 *  - urlImagen
 * Se comunica con: environment.ts y con componentes como app.ts:53, perfil.component.ts:67 y publicacion-card.component.ts:162.
 */
import { environment } from '../../../environments/environment';

// Construye la URL de una imagen; usada en app.ts:53, perfil.component.ts:67, mi-perfil.component.ts:62, compartir-dialog.component.ts:64, perfil-form-dialog.component.ts:64 y publicacion-card.component.ts:162. ((S1))
export function urlImagen(path: string | null | undefined): string { // recibe una ruta de imagen
  if (!path) { // si no hay ruta
    return ''; // devuelve vacío
  } // cierra el if
  if (path.startsWith('http://') || path.startsWith('https://')) { // si ya es una URL absoluta
    return path; // la devuelve tal cual
  } // cierra el if
  return `${environment.apiUrl}${path}`; // antepone la URL del backend; extra?do de frontend/src/environments/environment.ts:9
} // cierra la función
