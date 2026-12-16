/**
 * Archivo: posts/dto/query-comments.dto.ts
 * Propósito: valida los parámetros offset y limit al pedir comentarios paginados.
 * Miembros y comunicación:
 *  - offset
 *  - limit
 * Se comunica con: posts.controller.ts:94, que lo recibe por query; y posts.service.ts:372, que lo consume en listComments.
 */
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

// DTO de paginación de comentarios; usado en posts.controller.ts:94 y posts.service.ts:372.
export class QueryCommentsDto { // clase con los parámetros de paginación
  @IsOptional() // campo opcional ((S3))
  @Type(() => Number) // convierte el valor de query a número
  @IsInt() // valida que sea entero
  @Min(0) // mínimo 0
  offset?: number; // cantidad de elementos a saltear (S3)

  @IsOptional() // campo opcional
  @Type(() => Number) // convierte el valor de query a número
  @IsInt() // valida que sea entero
  @Min(1) // mínimo 1
  @Max(50) // máximo 50
  limit?: number; // cantidad de comentarios por página (S3)
} // cierra la clase
