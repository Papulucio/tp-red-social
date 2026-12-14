/**
 * Archivo: posts/dto/query-posts.dto.ts
 * Propósito: valida los filtros y la paginación al listar publicaciones.
 * Miembros y comunicación:
 *  - sort
 *  - userId
 *  - page
 *  - offset
 *  - limit
 * Se comunica con: posts.controller.ts:71, :51 y :57, que lo reciben por query; y posts.service.ts:92, :218 y :284, que lo consumen.
 */
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsMongoId,
  IsOptional,
  Max,
  Min,
} from 'class-validator';

// DTO de consulta de publicaciones; usado en posts.controller.ts:71, 51, 57 y posts.service.ts:92, 218, 284.
export class QueryPostsDto { // clase con filtros y paginación
  @IsOptional() // campo opcional
  @IsIn(['fecha', 'likes', 'guardados', 'compartidos'], { // valida que el orden esté entre los permitidos
    message: "El orden debe ser 'fecha', 'likes', 'guardados' o 'compartidos'", // mensaje de error
  }) // cierra el objeto de mensaje
  sort?: 'fecha' | 'likes' | 'guardados' | 'compartidos'; // criterio de orden

  @IsOptional() // campo opcional
  @IsMongoId({ message: 'El userId no es válido' }) // valida que sea un ObjectId de Mongo
  userId?: string; // filtra publicaciones por autor

  @IsOptional() // campo opcional
  @Type(() => Number) // convierte el valor a número
  @IsInt() // valida que sea entero
  @Min(1) // mínimo 1
  page?: number; // número de página

  @IsOptional() // campo opcional
  @Type(() => Number) // convierte el valor a número
  @IsInt() // valida que sea entero
  @Min(0) // mínimo 0
  offset?: number; // cantidad a saltear

  @IsOptional() // campo opcional
  @Type(() => Number) // convierte el valor a número
  @IsInt() // valida que sea entero
  @Min(1) // mínimo 1
  @Max(50) // máximo 50
  limit?: number; // cantidad por página
} // cierra la clase
