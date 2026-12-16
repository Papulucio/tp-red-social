/**
 * Archivo: stats/dto/stats-query.dto.ts
 * Propósito: valida el rango de fechas que reciben los endpoints de estadísticas. (S4)
 * Miembros y comunicación:
 *  - fechaInicio
 *  - fechaFin
 * Se comunica con: stats.controller.ts:31, :22, :28, :34, :40 y :48, que lo recibe por query; y stats.service.ts, que consume el rango.
 */
import { IsDateString } from 'class-validator';

// DTO de consulta de estadísticas; usado en stats.controller.ts:31, 22, 28, 34, 40 y 48.
export class StatsQueryDto { // clase con el rango de fechas
  @IsDateString({}, { message: 'fechaInicio debe ser una fecha válida' }) // valida que sea una fecha ISO válida ((S4))
  fechaInicio: string; // fecha de inicio del rango (S4)

  @IsDateString({}, { message: 'fechaFin debe ser una fecha válida' }) // valida que sea una fecha ISO válida
  fechaFin: string; // fecha de fin del rango (S4)
} // cierra la clase
