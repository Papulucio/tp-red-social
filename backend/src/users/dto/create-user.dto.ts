/**
 * Archivo: users/dto/create-user.dto.ts
 * Propósito: DTO base que valida la creación y el registro de usuarios. (S1)
 * Miembros y comunicación:
 *  - nombre
 *  - apellido
 *  - correo
 *  - nombreUsuario
 *  - password
 *  - fechaNacimiento
 *  - descripcion
 * Se comunica con: registro.dto.ts, que lo extiende; auth.controller.ts:39 y auth.service.ts:44, que lo usan en el registro; y users.service.ts:61, que consume sus datos.
 */
import {
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

// DTO base de creación de usuario; es extendido por registro.dto.ts:11 y usado en users.service.ts:61.
export class CreateUserDto { // clase con los campos y validaciones
  @IsString() // valida que sea string ((S1))
  @IsNotEmpty({ message: 'El nombre es obligatorio' }) // valida que no esté vacío
  @MaxLength(60) // máximo 60 caracteres
  nombre: string; // nombre (S1)

  @IsString() // valida que sea string
  @IsNotEmpty({ message: 'El apellido es obligatorio' }) // valida que no esté vacío
  @MaxLength(60) // máximo 60 caracteres
  apellido: string; // apellido (S1)

  @IsEmail({}, { message: 'El correo no tiene un formato válido' }) // valida formato de email
  correo: string; // correo (S1)

  @IsString() // valida que sea string
  @Matches(/^[a-zA-Z0-9_.]{3,20}$/, { // valida formato del nombre de usuario
    message: 'El nombre de usuario debe tener entre 3 y 20 caracteres (letras, números, punto o guion bajo)', // mensaje de error
  }) // cierra el objeto de mensaje
  nombreUsuario: string; // nombre de usuario (S1)

  @IsString() // valida que sea string
  @Matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/, { // valida complejidad de la contraseña
    message: 'La contraseña debe tener mínimo 8 caracteres, al menos 1 mayúscula y 1 número', // mensaje de error
  }) // cierra el objeto de mensaje
  password: string; // contraseña (S1)

  @IsDateString({}, { message: 'La fecha de nacimiento no es válida' }) // valida que sea una fecha ISO válida
  fechaNacimiento: string; // fecha de nacimiento (S1)

  @IsOptional() // campo opcional
  @IsString() // valida que sea string
  @MaxLength(200, { message: 'La descripción no puede superar los 200 caracteres' }) // máximo 200 caracteres con mensaje
  descripcion?: string; // descripción opcional (S1)
} // cierra la clase
