/**
 * Archivo: users/dto/create-user-admin.dto.ts
 * Propósito: DTO que valida la creación de usuarios desde el panel de administración, incluyendo el perfil.
 * Miembros y comunicación:
 *  - nombre
 *  - apellido
 *  - correo
 *  - nombreUsuario
 *  - password
 *  - fechaNacimiento
 *  - descripcion
 *  - perfil
 * Se comunica con: users.controller.ts:76, que lo recibe en el cuerpo del POST /usuarios.
 */
import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Perfil } from '../schemas/user.schema.js';

// DTO de creación de usuario por admin; usado en users.controller.ts:76.
export class CreateUserAdminDto { // clase con los campos y validaciones
  @IsString() // valida que sea string
  @MinLength(1) // mínimo 1 carácter
  @MaxLength(60) // máximo 60 caracteres
  nombre: string; // nombre (S4)

  @IsString() // valida que sea string
  @MinLength(1) // mínimo 1 carácter
  @MaxLength(60) // máximo 60 caracteres
  apellido: string; // apellido (S4)

  @IsEmail({}, { message: 'El correo no tiene un formato válido' }) // valida formato de email
  correo: string; // correo (S4)

  @IsString() // valida que sea string
  @Matches(/^[a-zA-Z0-9_.]{3,20}$/, { // valida formato del nombre de usuario
    message: // mensaje de error
      'El nombre de usuario debe tener entre 3 y 20 caracteres (letras, números, _ o .)', // texto del mensaje
  }) // cierra el objeto de mensaje
  nombreUsuario: string; // nombre de usuario (S4)

  @IsString() // valida que sea string
  @Matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/, { // valida complejidad de la contraseña
    message: // mensaje de error
      'La contraseña debe tener al menos 8 caracteres, una mayúscula y un número', // texto del mensaje
  }) // cierra el objeto de mensaje
  password: string; // contraseña (S4)

  @IsDateString({}, { message: 'La fecha de nacimiento no es válida' }) // valida que sea una fecha ISO válida
  fechaNacimiento: string; // fecha de nacimiento (S4)

  @IsOptional() // campo opcional
  @IsString() // valida que sea string
  @MaxLength(200) // máximo 200 caracteres
  descripcion?: string; // descripción opcional (S4)

  @IsEnum(Perfil, { message: 'El perfil debe ser usuario o administrador' }) // valida que el perfil sea usuario o administrador; extra?do de backend/src/users/schemas/user.schema.ts:17
  perfil: Perfil; // perfil del nuevo usuario; extra?do de backend/src/users/schemas/user.schema.ts:17 (S4)
} // cierra la clase
