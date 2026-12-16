/**
 * Archivo: shared/pipes/truncar-texto.pipe.ts
 * Propósito: recorta un texto largo y agrega puntos suspensivos. (S4)
 * Miembros y comunicación:
 *  - transform
 * Se comunica con: publicacion-card.component.html:66, que usa el pipe truncarTexto.
 */
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ // decorador de pipe
  name: 'truncarTexto', // nombre del pipe (S4)
  standalone: true, // pipe standalone (S4)
}) // cierra el decorador
// Clase del pipe de truncado.
export class TruncarTextoPipe implements PipeTransform { // clase del pipe
  // Recorta el texto al l?mite indicado; usado en publicacion-card.component.html:66.
  transform(valor: string | null | undefined, limite = 120): string { // transforma el texto con límite por defecto 120 (S4)
    if (!valor) return ''; // sin valor devuelve vacío
    if (valor.length <= limite) return valor; // si cabe en el límite lo devuelve
    return `${valor.slice(0, limite).trimEnd()}…`; // si no, recorta y agrega puntos suspensivos
  } // cierra el método
} // cierra la clase
