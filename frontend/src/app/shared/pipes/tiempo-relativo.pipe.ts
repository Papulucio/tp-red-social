/**
 * Archivo: shared/pipes/tiempo-relativo.pipe.ts
 * Propósito: convierte una fecha en un texto relativo como 'hace 5 min'. (S4)
 * Miembros y comunicación:
 *  - transform
 * Se comunica con: publicacion-card.component.html:42, que usa el pipe tiempoRelativo.
 */
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ // decorador de pipe
  name: 'tiempoRelativo', // nombre del pipe (S4)
  standalone: true, // pipe standalone (S4)
}) // cierra el decorador
// Clase del pipe de tiempo relativo.
export class TiempoRelativoPipe implements PipeTransform { // clase del pipe
  // Convierte una fecha en texto relativo; usado en publicacion-card.component.html:42.
  transform(valor: string | Date | null | undefined): string { // transforma la fecha (S4)
    if (!valor) return ''; // sin valor devuelve vacío
    const fecha = valor instanceof Date ? valor : new Date(valor); // normaliza a Date
    if (Number.isNaN(fecha.getTime())) return ''; // si la fecha es inválida devuelve vacío

    const diffMs = Date.now() - fecha.getTime(); // diferencia en milisegundos
    const diffSeg = Math.max(0, Math.floor(diffMs / 1000)); // diferencia en segundos
    if (diffSeg < 60) return 'hace un momento'; // si es menos de un minuto
    const diffMin = Math.floor(diffSeg / 60); // diferencia en minutos
    if (diffMin < 60) return `hace ${diffMin} min`; // si es menos de una hora
    const diffHoras = Math.floor(diffMin / 60); // diferencia en horas
    if (diffHoras < 24) return `hace ${diffHoras} h`; // si es menos de un día
    const diffDias = Math.floor(diffHoras / 24); // diferencia en días
    if (diffDias < 7) return `hace ${diffDias} día${diffDias === 1 ? '' : 's'}`; // si es menos de una semana
    return fecha.toLocaleDateString('es-AR'); // si no, devuelve la fecha local
  } // cierra el método
} // cierra la clase
