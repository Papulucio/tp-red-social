/**
 * Archivo: core/models/stats.model.ts
 * Propósito: tipa las respuestas de estadísticas y el rango de fechas que se envía al backend.
 * Miembros y comunicación:
 *  - PublicacionesPorUsuarioStat
 *  - ComentariosPorPeriodoStat
 *  - ComentariosPorPublicacionStat
 *  - IngresosPorUsuarioStat
 *  - ConteoPorFechaStat
 *  - StatsQuery
 * Se comunica con: stats.service.ts, que los usa en sus llamadas, y estadisticas.component.ts, que los muestra.
 */
// Estadística de publicaciones por usuario.
export interface PublicacionesPorUsuarioStat { // publicaciones por usuario
  usuarioId: string; // id del usuario
  nombreUsuario: string; // nombre de usuario
  nombre: string; // nombre completo
  cantidad: number; // cantidad de publicaciones
} // cierra la interfaz

// Estadística de comentarios por período.
export interface ComentariosPorPeriodoStat { // comentarios por período
  fecha: string; // fecha
  cantidad: number; // cantidad
} // cierra la interfaz

// Estadística de comentarios por publicación.
export interface ComentariosPorPublicacionStat { // comentarios por publicación
  publicacionId: string; // id de la publicación
  titulo: string; // título
  cantidad: number; // cantidad de comentarios
} // cierra la interfaz

// Estadística de ingresos por usuario.
export interface IngresosPorUsuarioStat { // ingresos por usuario
  usuarioId: string; // id del usuario
  nombreUsuario: string; // nombre de usuario
  nombre: string; // nombre completo
  cantidad: number; // cantidad de ingresos
} // cierra la interfaz

// Conteo genérico por fecha (visitas o me gusta).
export interface ConteoPorFechaStat { // conteo por fecha
  fecha: string; // fecha
  cantidad: number; // cantidad
} // cierra la interfaz

// Rango de fechas que reciben los endpoints de estadísticas.
export interface StatsQuery { // consulta por rango de fechas
  fechaInicio: string; // fecha de inicio
  fechaFin: string; // fecha de fin
} // cierra la interfaz
