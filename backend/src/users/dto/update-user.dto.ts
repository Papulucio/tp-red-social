/**
 * Archivo: users/dto/update-user.dto.ts
 * Propósito: DTO con campos opcionales para actualizar el perfil de un usuario. (S5)
 * Miembros y comunicación:
 *  - nombre
 *  - apellido
 *  - descripcion
 *  - fechaNacimiento
 * Se comunica con: users.controller.ts:138, que lo recibe en el PATCH /usuarios/:id.
 */
import {
  IsDateString,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

// DTO de actualización con campos opcionales; usado en users.controller.ts:138.
export class UpdateUserDto { // clase con campos opcionales para actualizar
  @IsOptional() // campo opcional ((S5))
  @IsString() // valida que sea string
  @MaxLength(60) // máximo 60 caracteres
  nombre?: string; // nombre opcional (S5)

  @IsOptional() // campo opcional
  @IsString() // valida que sea string
  @MaxLength(60) // máximo 60 caracteres
  apellido?: string; // apellido opcional (S5)

  @IsOptional() // campo opcional
  @IsString() // valida que sea string
  @MaxLength(200, { message: 'La descripción no puede superar los 200 caracteres' }) // máximo 200 caracteres con mensaje
  descripcion?: string; // descripción opcional (S5)

  @IsOptional() // campo opcional
  @IsDateString({}, { message: 'La fecha de nacimiento no es válida' }) // valida que sea una fecha ISO válida
  fechaNacimiento?: string; // fecha de nacimiento opcional (S5)
} // cierra la clase
