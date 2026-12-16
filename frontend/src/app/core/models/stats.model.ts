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
  usuarioId: string; // id del usuario (S4)
  nombreUsuario: string; // nombre de usuario (S4)
  nombre: string; // nombre completo (S4)
  cantidad: number; // cantidad de publicaciones (S4)
} // cierra la interfaz

// Estadística de comentarios por período.
export interface ComentariosPorPeriodoStat { // comentarios por período
  fecha: string; // fecha (S4)
  cantidad: number; // cantidad (S4)
} // cierra la interfaz

// Estadística de comentarios por publicación.
export interface ComentariosPorPublicacionStat { // comentarios por publicación
  publicacionId: string; // id de la publicación (S4)
  titulo: string; // título (S4)
  cantidad: number; // cantidad de comentarios (S4)
} // cierra la interfaz

// Estadística de ingresos por usuario.
export interface IngresosPorUsuarioStat { // ingresos por usuario
  usuarioId: string; // id del usuario (S4)
  nombreUsuario: string; // nombre de usuario (S4)
  nombre: string; // nombre completo (S4)
  cantidad: number; // cantidad de ingresos (S4)
} // cierra la interfaz

// Conteo genérico por fecha (visitas o me gusta).
export interface ConteoPorFechaStat { // conteo por fecha
  fecha: string; // fecha (S4)
  cantidad: number; // cantidad (S4)
} // cierra la interfaz

// Rango de fechas que reciben los endpoints de estadísticas.
export interface StatsQuery { // consulta por rango de fechas
  fechaInicio: string; // fecha de inicio (S4)
  fechaFin: string; // fecha de fin (S4)
} // cierra la interfaz
