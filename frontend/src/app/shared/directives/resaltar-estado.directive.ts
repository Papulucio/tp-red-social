/**
 * Archivo: shared/directives/resaltar-estado.directive.ts
 * Propósito: resalta visualmente una fila cuando el usuario está deshabilitado. (S4)
 * Miembros y comunicación:
 *  - appResaltarEstado
 *  - backgroundColor
 *  - opacity
 * Se comunica con: usuarios.component.html:190, que aplica la directiva a la fila de la tabla.
 */
import { Directive, HostBinding, Input } from '@angular/core';

@Directive({ // decorador de directiva
  selector: '[appResaltarEstado]', // selector con appResaltarEstado (S4)
  standalone: true, // directiva standalone (S4)
}) // cierra el decorador
// Clase de la directiva de resaltado.
export class ResaltarEstadoDirective { // clase de la directiva
  // Indica si se resalta; lo enlaza usuarios.component.html:190. ((S4))
  @Input() appResaltarEstado: boolean | null | undefined = true; // entrada del estado

  @HostBinding('style.backgroundColor') // enlaza el color de fondo del host
  // Devuelve el color de fondo según el estado; enlazado al style del host.
  get backgroundColor(): string | null { // getter del color
    return this.appResaltarEstado === false ? 'rgba(244, 67, 54, 0.08)' : null; // rojo suave si está deshabilitado
  } // cierra el getter

  @HostBinding('style.opacity') // enlaza la opacidad del host ((S4))
  // Devuelve la opacidad según el estado; enlazada al style del host.
  get opacity(): string | null { // getter de la opacidad
    return this.appResaltarEstado === false ? '0.85' : null; // reduce la opacidad si está deshabilitado
  } // cierra el getter
} // cierra la clase
