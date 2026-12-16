/**
 * Archivo: shared/directives/imagen-fallback.directive.ts
 * Propósito: reemplaza una imagen rota por un SVG de relleno. (S4)
 * Miembros y comunicación:
 *  - appImagenFallback
 *  - onError
 * Se comunica con: las plantillas que usan img[appImagenFallback], como usuarios.component.html:196 y publicacion-card.component.html:26,75.
 */
import { Directive, HostListener, Input } from '@angular/core';

@Directive({ // decorador de directiva
  selector: 'img[appImagenFallback]', // selector img con appImagenFallback (S4)
  standalone: true, // directiva standalone (S4)
}) // cierra el decorador
// Clase de la directiva de imagen de relleno.
export class ImagenFallbackDirective { // clase de la directiva
  // URL por defecto del SVG de relleno; se puede sobrescribir desde la plantilla.
  @Input() appImagenFallback = // entrada con la imagen de relleno
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><rect width="100%" height="100%" fill="%23e0e0e0"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="14" fill="%23666">Sin imagen</text></svg>'; // SVG por defecto

  @HostListener('error', ['$event']) // escucha el evento error ((S4))
  // Reemplaza la imagen al fallar la carga; se dispara con el evento error del img.
  onError(event: Event): void { // maneja el error de carga (S4)
    const img = event.target as HTMLImageElement | null; // toma la imagen del evento
    if (!img || img.src === this.appImagenFallback) return; // si no hay imagen o ya es el relleno, sale
    img.src = this.appImagenFallback; // asigna la imagen de relleno
  } // cierra el método
} // cierra la clase
