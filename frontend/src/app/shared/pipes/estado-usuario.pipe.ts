/**
 * Archivo: shared/pipes/estado-usuario.pipe.ts
 * Propósito: transforma el estado activo de un usuario en un texto legible.
 * Miembros y comunicación:
 *  - transform
 * Se comunica con: usuarios.component.html:238, que usa el pipe estadoUsuario.
 */
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ // decorador de pipe
  name: 'estadoUsuario', // nombre del pipe
  standalone: true, // pipe standalone
}) // cierra el decorador
// Clase del pipe de estado.
export class EstadoUsuarioPipe implements PipeTransform { // clase del pipe
  // Convierte el booleano activo en texto; usado en usuarios.component.html:238.
  transform(activo: boolean | null | undefined): string { // transforma el estado
    return activo === false ? 'Deshabilitado' : 'Activo'; // Deshabilitado si es false, si no Activo
  } // cierra el método
} // cierra la clase
