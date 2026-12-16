/**
 * Archivo: auth/dto/login.dto.ts
 * Propósito: define y valida el cuerpo del login con identificador y contraseña. (S1)
 * Miembros y comunicación:
 *  - identificador
 *  - password
 * Se comunica con: auth.controller.ts:48, que lo recibe en el cuerpo; y auth.service.ts:75, que lo consume.
 */
import { IsNotEmpty, IsString } from 'class-validator';

// DTO de login; usado en auth.controller.ts:48 y auth.service.ts:75.
export class LoginDto { // clase de datos validada por class-validator
  @IsString() // valida que el valor sea string ((S1))
  @IsNotEmpty({ message: 'Ingresá tu correo o nombre de usuario' }) // valida que no esté vacío y define el mensaje de error
  identificador: string; // correo o nombre de usuario con el que se inicia sesión (S1)

  @IsString() // valida que el valor sea string
  @IsNotEmpty({ message: 'Ingresá tu contraseña' }) // valida que no esté vacío y define el mensaje de error
  password: string; // contraseña del usuario (S1)
} // cierra la clase
